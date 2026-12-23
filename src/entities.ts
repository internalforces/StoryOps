import type { Character, Database, Episode, Lore, Visibility, Work } from './types'
import type { EntityKind } from './ui'

export const loreCategories: Lore['category'][] = ['인물', '장소', '도구', '규칙', '연표']

export type EditorTarget = { kind: EntityKind; id?: string }

export const entityLabels: Record<EntityKind, string> = {
  work: '작품',
  episode: '회차',
  character: '인물',
  lore: '설정',
}

export interface EntityForm {
  workId: string
  title: string
  genre: string
  logline: string
  visibility: Visibility
  number: string
  state: Episode['state']
  synopsis: string
  content: string
  name: string
  role: string
  description: string
  category: Lore['category']
  subject: string
  attribute: string
  value: string
  statement: string
  aliases: string
  conflictingTerms: string
  semanticPatterns: string
  evidenceEpisodeIds: string[]
}

export function workOptions(database: Database) {
  const options = [...database.works.map(({ id, title }) => ({ id, title: title || '작품명 미등록' }))]
  const known = new Set(options.map(({ id }) => id))
  for (const entity of [...database.episodes, ...database.characters, ...database.lore]) {
    if (!known.has(entity.workId)) {
      options.push({ id: entity.workId, title: `미등록 작품 · ${entity.workId}` })
      known.add(entity.workId)
    }
  }
  return options
}

export function initialEntityForm(database: Database, editor: EditorTarget, workId: string): EntityForm {
  const work = editor.kind === 'work' ? database.works.find(item => item.id === editor.id) : undefined
  const episode = editor.kind === 'episode' ? database.episodes.find(item => item.id === editor.id) : undefined
  const character = editor.kind === 'character' ? database.characters.find(item => item.id === editor.id) : undefined
  const lore = editor.kind === 'lore' ? database.lore.find(item => item.id === editor.id) : undefined
  const selectedWork = episode?.workId ?? character?.workId ?? lore?.workId ?? (workId || workOptions(database)[0]?.id || '')
  const existing = work ?? episode ?? character ?? lore
  const nextNumber = database.episodes.reduce((max, item) => item.workId === selectedWork ? Math.max(max, item.number) : max, 0) + 1

  return {
    workId: selectedWork,
    title: work?.title ?? episode?.title ?? '',
    genre: work?.genre ?? '',
    logline: work?.logline ?? '',
    visibility: existing?.visibility ?? 'private',
    number: String(episode?.number ?? nextNumber),
    state: episode?.state ?? 'draft',
    synopsis: episode?.synopsis ?? '',
    content: episode?.content ?? '',
    name: character?.name ?? '',
    role: character?.role ?? '',
    description: character?.description ?? '',
    category: lore?.category ?? '규칙',
    subject: lore?.subject ?? '',
    attribute: lore?.attribute ?? '',
    value: lore?.value ?? '',
    statement: lore?.statement ?? '',
    aliases: lore?.aliases?.join(', ') ?? '',
    conflictingTerms: lore?.conflictingTerms?.join(', ') ?? '',
    semanticPatterns: lore?.semanticPatterns?.join(', ') ?? '',
    evidenceEpisodeIds: lore?.evidenceEpisodeIds?.slice() ?? [],
  }
}

function slug(value: string) {
  return value.normalize('NFC').trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'new'
}

function uniqueId(base: string, used: Iterable<string>) {
  const ids = new Set(used)
  let id = base
  let suffix = 2
  while (ids.has(id)) id = `${base}-${suffix++}`
  return id
}

export function generateEntityId(database: Database, kind: EntityKind, form: EntityForm): string {
  switch (kind) {
    case 'work': return uniqueId(`work-${slug(form.title)}`, workOptions(database).map(item => item.id))
    case 'episode': return uniqueId(
      `${form.workId}-ep-${String(Number(form.number)).padStart(4, '0')}-${form.state}`,
      [...database.episodes.map(item => item.id), ...database.lore.flatMap(item => item.evidenceEpisodeIds ?? [])],
    )
    case 'character': return uniqueId(`character-${slug(form.name)}`, database.characters.map(item => item.id))
    case 'lore': return uniqueId(
      `lore-${slug(form.subject)}`,
      [
        ...database.lore.map(item => item.id),
        ...Object.keys(database.reviews).filter(id => id.startsWith('issue-')).map(id => id.slice(6, id.lastIndexOf('-'))),
      ],
    )
  }
}

export function validateEntityForm(kind: EntityKind, form: EntityForm): string | null {
  if (kind !== 'work' && !form.workId) return '연결할 작품을 선택해 주세요.'
  if ((kind === 'work' || kind === 'episode') && !form.title.trim()) return '제목을 입력해 주세요.'
  if (kind === 'episode' && (!Number.isSafeInteger(Number(form.number)) || Number(form.number) < 1)) return '회차 번호는 1 이상의 정수여야 합니다.'
  if (kind === 'character' && !form.name.trim()) return '인물 이름을 입력해 주세요.'
  if (kind === 'lore' && (!form.subject.trim() || !form.attribute.trim() || !form.value.trim() || !form.statement.trim())) return '대상, 속성, 정본 값, 설정 문장을 입력해 주세요.'
  return null
}

function upsert<T extends { id: string }>(records: T[], entity: T, existing: boolean) {
  return existing ? records.map(item => item.id === entity.id ? { ...item, ...entity } : item) : [...records, entity]
}

const terms = (value: string) => value.split(',').map(item => item.trim()).filter(Boolean)

export function saveEntity(database: Database, editor: EditorTarget, form: EntityForm, id: string): Database {
  const existing = Boolean(editor.id)
  const visibility = form.visibility

  switch (editor.kind) {
    case 'work': {
      const entity: Work = { id, title: form.title.trim(), genre: form.genre, logline: form.logline, visibility }
      return { ...database, works: upsert(database.works, entity, existing) }
    }
    case 'episode': {
      const entity: Episode = {
        id, workId: form.workId, visibility,
        number: Number(form.number), title: form.title.trim(), state: form.state,
        synopsis: form.synopsis, content: form.content, updatedAt: new Date().toISOString(),
      }
      return { ...database, episodes: upsert(database.episodes, entity, existing) }
    }
    case 'character': {
      const entity: Character = { id, workId: form.workId, visibility, name: form.name.trim(), role: form.role, description: form.description }
      return { ...database, characters: upsert(database.characters, entity, existing) }
    }
    case 'lore': {
      const entity: Lore = {
        id, workId: form.workId, visibility, category: form.category,
        subject: form.subject.trim(), attribute: form.attribute.trim(),
        value: form.value.trim(), statement: form.statement.trim(),
        aliases: terms(form.aliases), conflictingTerms: terms(form.conflictingTerms), semanticPatterns: terms(form.semanticPatterns),
        evidenceEpisodeIds: [...new Set(form.evidenceEpisodeIds)],
      }
      return { ...database, lore: upsert(database.lore, entity, existing) }
    }
  }
}

export function saveInspectionDraft(database: Database, form: EntityForm): { database: Database; draft: Episode } | { error: string } {
  if (!database.works.some(work => work.id === form.workId)) return { error: '저장할 작품을 선택해 주세요.' }
  if (!form.content.trim()) return { error: '저장할 원고를 입력해 주세요.' }
  const error = validateEntityForm('episode', form)
  if (error) return { error }

  const draft: EntityForm = { ...form, state: 'draft', visibility: 'private' }
  const id = generateEntityId(database, 'episode', draft)
  const updated = saveEntity(database, { kind: 'episode' }, draft, id)
  return { database: updated, draft: updated.episodes.at(-1)! }
}

export function deleteEntity(database: Database, editor: EditorTarget): Database {
  if (!editor.id) return database
  switch (editor.kind) {
    case 'work': return { ...database, works: database.works.filter(item => item.id !== editor.id) }
    case 'episode': return { ...database, episodes: database.episodes.filter(item => item.id !== editor.id) }
    case 'character': return { ...database, characters: database.characters.filter(item => item.id !== editor.id) }
    case 'lore': return { ...database, lore: database.lore.filter(item => item.id !== editor.id) }
  }
}

export function episodeTitle(episode: Episode) {
  const title = episode.title?.trim() ?? ''
  const prefix = new RegExp(`^(?:제\\s*)?0*${episode.number}\\s*화(?:\\s*[.·:：–—-]\\s*|\\s+)`)
  return title.replace(prefix, '').trim() || title || '제목 미등록'
}

export function episodeLabel(episode: Episode) {
  const title = episodeTitle(episode)
  return title === `${episode.number}화` ? title : `${episode.number}화 · ${title}`
}
