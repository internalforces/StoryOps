import { describe, expect, it } from 'vitest'
import { seedDatabase } from './data/seed'
import { deleteEntity, episodeLabel, episodeTitle, generateEntityId, initialEntityForm, saveEntity, workOptions } from './entities'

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
