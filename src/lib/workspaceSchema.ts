import type { Character, Database, DatabaseSource, Episode, Lore, Work } from '../types'

type Check = (value: unknown) => boolean
type Fields<T> = Record<keyof T, Check>
const text = (value: unknown): value is string => typeof value === 'string'
const id = (value: unknown) => text(value) && value.trim().length > 0
const list = (value: unknown) => Array.isArray(value) && value.every(id)
const oneOf = (...options: string[]) => (value: unknown) => text(value) && options.includes(value)
const count = (value: unknown) => typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
const optional = (check: Check) => (value: unknown) => value === undefined || check(value)
const visibility = oneOf('public', 'private')
const work: Fields<Work> = { id, title: text, genre: text, logline: text, visibility }
const episode: Fields<Episode> = {
  id, workId: id, visibility, title: text, number: value => count(value) && value !== 0,
  state: oneOf('draft', 'canon'), content: text, synopsis: text, updatedAt: text,
}
const character: Fields<Character> = { id, workId: id, name: text, role: text, description: text, visibility }
const lore: Fields<Lore> = {
  id, workId: id, visibility, category: oneOf('인물', '장소', '도구', '규칙', '연표'),
  subject: text, attribute: text, value: text, statement: text,
  aliases: optional(list), conflictingTerms: list, semanticPatterns: optional(list), evidenceEpisodeIds: list,
}
const source: Fields<DatabaseSource> = {
  kind: oneOf('synthetic', 'scale-demo', 'private-manifest'), label: text, importedAt: text,
  episodeVersions: count, uniqueEpisodes: count, referenceDocuments: count, characterAssets: count,
  loreCandidates: optional(count), integrityWarnings: optional(count),
  processingMs: optional(value => typeof value === 'number' && Number.isFinite(value) && value >= 0),
}
const review = oneOf('approved', 'false_positive', 'pending')

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

// Older forms also wrote unrelated form controls. Only domain fields travel in backups.
function record<T>(value: unknown, fields: Fields<T>, label: string): T {
  if (!isRecord(value)) throw new Error(label + ' 형식이 올바르지 않습니다.')
  const result: Record<string, unknown> = {}
  for (const key of Object.keys(fields) as (keyof T & string)[]) {
    if (!fields[key](value[key])) throw new Error(label + '에 잘못된 값이 있습니다. (' + key + ')')
    if (value[key] !== undefined) result[key] = value[key]
  }
  return result as T
}

function records<T extends { id: string }>(items: unknown, fields: Fields<T>, label: string): T[] {
  if (!Array.isArray(items)) throw new Error(label + ' 목록을 확인하세요.')
  const ids = new Set<string>()
  return items.map(item => {
    const parsed = record(item, fields, label)
    if (ids.has(parsed.id)) throw new Error('중복된 ' + label + ' ID가 있습니다.')
    ids.add(parsed.id)
    return parsed
  })
}

export function validatedDatabase(value: unknown): Database {
  if (!isRecord(value) || !isRecord(value.reviews)) throw new Error('작업 데이터 형식이 올바르지 않습니다.')
  const reviews: Database['reviews'] = {}
  for (const [key, state] of Object.entries(value.reviews)) {
    if (!key.startsWith('issue-') || !review(state)) throw new Error('검수 기록을 확인하세요.')
    reviews[key] = state as Database['reviews'][string]
  }
  return {
    works: records<Work>(value.works, work, '작품'),
    episodes: records<Episode>(value.episodes, episode, '회차'),
    characters: records<Character>(value.characters, character, '인물'),
    lore: records<Lore>(value.lore, lore, '설정'),
    reviews,
    source: record<DatabaseSource>(value.source, source, '출처'),
  }
}
