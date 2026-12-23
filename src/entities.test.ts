import { describe, expect, it } from 'vitest'
import { seedDatabase } from './data/seed'
import {
  deleteEntity, episodeLabel, episodeTitle, generateEntityId, initialEntityForm,
  saveEntity, saveInspectionDraft, workOptions,
} from './entities'
import { decodeDatabase, encodeDatabase } from './lib/databaseStore'

describe('entity management in the local workspace', () => {
  const activeWork = seedDatabase.works[0].id

  it('keeps episode IDs through number, state, and content changes', () => {
    const episode = seedDatabase.episodes[0]
    const editor = { kind: 'episode', id: episode.id } as const
    const form = initialEntityForm(seedDatabase, editor, activeWork)
    const updated = saveEntity(seedDatabase, editor, { ...form, number: '12', state: 'draft', content: '합성 원고 편집' }, episode.id)
    expect(updated.episodes[0]).toMatchObject({ id: episode.id, number: 12, state: 'draft', content: '합성 원고 편집' })
    expect(updated.episodes.slice(1)).toEqual(seedDatabase.episodes.slice(1))
  })

  it('allows additional versions without collisions', () => {
    const episode = seedDatabase.episodes[0]
    const editor = { kind: 'episode' } as const
    const form = { ...initialEntityForm(seedDatabase, editor, activeWork), title: episode.title, number: '1', state: 'canon' as const }
    const id = generateEntityId(seedDatabase, 'episode', form)
    const updated = saveEntity(seedDatabase, editor, form, id)
    expect(id).not.toBe(episode.id)
    expect(updated.episodes.length).toBe(seedDatabase.episodes.length + 1)
    expect(generateEntityId(updated, 'episode', form)).not.toBe(id)
  })

  it('keeps multiple and unresolved evidence IDs when editing lore', () => {
    const lore = seedDatabase.lore[0]
    const editor = { kind: 'lore', id: lore.id } as const
    const form = { ...initialEntityForm(seedDatabase, editor, activeWork), evidenceEpisodeIds: [seedDatabase.episodes[0].id, seedDatabase.episodes[1].id, 'unregistered'] }
    const updated = saveEntity(seedDatabase, editor, form, lore.id)
    expect(updated.lore[0].id).toBe(lore.id)
    expect(updated.lore[0].evidenceEpisodeIds).toEqual(form.evidenceEpisodeIds)
  })

  it('retains orphan records and lets them remain selectable after deleting a work', () => {
    const updated = deleteEntity(seedDatabase, { kind: 'work', id: activeWork })
    expect(updated.works).toEqual([])
    expect(updated.episodes).toEqual(seedDatabase.episodes)
    expect(workOptions(updated)).toEqual([{ id: activeWork, title: `미등록 작품 · ${activeWork}` }])
  })

  it('does not accidentally attach orphan evidence or old reviews to a new record', () => {
    const episode = seedDatabase.episodes[0]
    const withoutEpisode = deleteEntity(seedDatabase, { kind: 'episode', id: episode.id })
    const newEpisode = { ...initialEntityForm(withoutEpisode, { kind: 'episode' }, activeWork), number: '1', state: 'canon' as const }
    expect(generateEntityId(withoutEpisode, 'episode', newEpisode)).not.toBe(episode.id)

    const database = { ...seedDatabase, reviews: { 'issue-lore-새설정-abc123': 'approved' as const } }
    const newLore = { ...initialEntityForm(database, { kind: 'lore' }, activeWork), subject: '새설정' }
    expect(generateEntityId(database, 'lore', newLore)).not.toBe('lore-새설정')
  })

  it('formats scale-demo titles without repeating the episode number', () => {
    const episode = { ...seedDatabase.episodes[0], number: 120, title: '120화 · 초안 시나리오' }
    expect(episodeTitle(episode)).toBe('초안 시나리오')
    expect(episodeLabel(episode)).toBe('120화 · 초안 시나리오')
  })
})

describe('saving an inspection manuscript as a new draft', () => {
  const workId = seedDatabase.works[0].id
  const canon = initialEntityForm(seedDatabase, { kind: 'episode', id: seedDatabase.episodes[0].id }, workId)
  const content = '  새 원고\n\n  두 번째 문단\t \n'

  it('preserves the canon, evidence and decisions while adding a private copy with the exact text', () => {
    const original = structuredClone(seedDatabase)
    original.reviews['issue-synthetic-test'] = 'approved'
    const database = structuredClone(original)
    const result = saveInspectionDraft(database, { ...canon, content })
    if ('error' in result) throw new Error(result.error)

    expect(database).toEqual(original)
    expect(result.draft).toMatchObject({
      workId, number: 1, title: canon.title, visibility: 'private', state: 'draft', content,
    })
    expect(result.draft.id).not.toBe(original.episodes[0].id)
    const restored = decodeDatabase(encodeDatabase(result.database))
    expect(restored).toEqual({ ...original, episodes: [...original.episodes, result.draft] })
  })

  it('keeps earlier drafts and skips IDs reserved by missing evidence on repeated saves', () => {
    const database = structuredClone(seedDatabase)
    const existing = database.episodes[3]
    const reserved = existing.id + '-2'
    database.lore[0].evidenceEpisodeIds.push(reserved)
    const form = initialEntityForm(database, { kind: 'episode', id: existing.id }, workId)
    const first = saveInspectionDraft(database, { ...form, content })
    if ('error' in first) throw new Error(first.error)
    const second = saveInspectionDraft(first.database, { ...form, content: '다음 수정본' })
    if ('error' in second) throw new Error(second.error)

    expect(new Set([existing.id, reserved, first.draft.id, second.draft.id]).size).toBe(4)
    expect(second.database.episodes).toEqual([...database.episodes, first.draft, second.draft])
    expect(first.draft.content).toBe(content)
    expect(second.draft.content).toBe('다음 수정본')
  })

  it.each([
    { content: ' \n\t' }, { title: '  ' }, { workId: '' }, { workId: 'missing' },
    { number: '' }, { number: '0' }, { number: '2.5' }, { number: '9007199254740992' },
  ])('rejects invalid draft fields %o', invalid => {
    expect(saveInspectionDraft(seedDatabase, { ...canon, ...invalid })).toEqual({ error: expect.any(String) })
  })
})
