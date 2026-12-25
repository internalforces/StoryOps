import { seedDatabase } from '../data/seed'
import type { Database } from '../types'
import { isRecord, validatedDatabase } from './workspaceSchema'

export const STORAGE_SCHEMA_VERSION = 2
const DB_NAME = 'storyops-local'
const STORE_NAME = 'workspace'
const RECORD_KEY = 'active-database'
const LEGACY_KEY = 'storyops-database-v1'

export interface StorageEnvelope {
  schemaVersion: number
  savedAt: string
  database: Database
}

function isDatabase(value: unknown): value is Database {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Partial<Database>
  return Array.isArray(candidate.works)
    && Array.isArray(candidate.episodes)
    && Array.isArray(candidate.characters)
    && Array.isArray(candidate.lore)
    && candidate.reviews !== null
    && typeof candidate.reviews === 'object'
    && !Array.isArray(candidate.reviews)
}

export function encodeDatabase(database: Database): StorageEnvelope {
  return { schemaVersion: STORAGE_SCHEMA_VERSION, savedAt: new Date().toISOString(), database }
}

const BACKUP_FORMAT = 'storyops-workspace'

export function serializeBackup(database: Database): string {
  return JSON.stringify({ format: BACKUP_FORMAT, ...encodeDatabase(validatedDatabase(database)) })
}

export function parseBackup(contents: string): StorageEnvelope {
  let file: unknown
  try {
    file = JSON.parse(contents)
  } catch {
    throw new Error('JSON 파일을 읽을 수 없습니다.')
  }
  if (!isRecord(file) || file.format !== BACKUP_FORMAT || file.schemaVersion !== STORAGE_SCHEMA_VERSION) {
    throw new Error('지원하는 StoryOps 백업 파일을 선택하세요.')
  }
  if (typeof file.savedAt !== 'string' || !Number.isFinite(Date.parse(file.savedAt))) {
    throw new Error('백업 날짜가 올바르지 않습니다.')
  }
  // Only local migrations may fill in missing fields. A truncated backup must fail.
  return { schemaVersion: STORAGE_SCHEMA_VERSION, savedAt: file.savedAt, database: validatedDatabase(file.database) }
}

export function decodeDatabase(value: unknown): Database {
  if (!value || typeof value !== 'object') throw new Error('저장된 워크스페이스 형식이 올바르지 않습니다.')
  const envelope = value as Partial<StorageEnvelope>
  if (envelope.schemaVersion !== undefined && envelope.schemaVersion !== 1 && envelope.schemaVersion !== STORAGE_SCHEMA_VERSION) {
    throw new Error('지원하지 않는 저장 버전입니다.')
  }
  const candidate = envelope.database ?? value
  if (!isDatabase(candidate)) throw new Error('저장된 워크스페이스에 필수 데이터가 없습니다.')
  const isSyntheticDemo = candidate.source?.kind === 'synthetic'
  const usesExplicitRules = (envelope.schemaVersion ?? 0) >= 2
  return validatedDatabase({
    ...candidate,
    source: candidate.source ?? structuredClone(seedDatabase.source),
    // Empty controls in the original editor were absent until the first keystroke.
    works: candidate.works.map(item => ({
      ...item, title: item.title ?? '', genre: item.genre ?? '', logline: item.logline ?? '',
    })),
    characters: candidate.characters.map(item => ({
      ...item, name: item.name ?? '', role: item.role ?? '', description: item.description ?? '',
    })),
    episodes: candidate.episodes.map(item => ({
      ...item, state: item.state ?? 'draft', visibility: item.visibility ?? 'private', updatedAt: item.updatedAt ?? '',
      title: item.title ?? '', content: item.content ?? '', synopsis: item.synopsis ?? '',
    })),
    lore: candidate.lore.map((item) => {
      const demoDefault = isSyntheticDemo ? seedDatabase.lore.find((seed) => seed.id === item.id) : undefined
      return {
        ...item,
        category: item.category ?? '규칙',
        visibility: item.visibility ?? 'private',
        subject: item.subject ?? '',
        attribute: item.attribute ?? '',
        value: item.value ?? '',
        statement: item.statement ?? '',
        evidenceEpisodeIds: item.evidenceEpisodeIds ?? [],
        conflictingTerms: item.conflictingTerms ?? [],
        aliases: usesExplicitRules
          ? item.aliases ?? demoDefault?.aliases ?? []
          : item.aliases?.length ? item.aliases : demoDefault?.aliases ?? [],
        semanticPatterns: usesExplicitRules
          ? item.semanticPatterns ?? demoDefault?.semanticPatterns ?? []
          : item.semanticPatterns?.length ? item.semanticPatterns : demoDefault?.semanticPatterns ?? [],
      }
    }),
  })
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    let blocked = false
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => request.result.createObjectStore(STORE_NAME)
    request.onsuccess = () => {
      if (blocked) request.result.close()
      else resolve(request.result)
    }
    request.onerror = () => reject(request.error)
    request.onblocked = () => {
      blocked = true
      reject(new Error('IndexedDB 연결이 차단되었습니다.'))
    }
  })
}

async function readIndexedDatabase(): Promise<unknown> {
  const database = await openDatabase()
  return new Promise<unknown>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readonly')
    const request = transaction.objectStore(STORE_NAME).get(RECORD_KEY)
    transaction.oncomplete = () => resolve(request.result)
    transaction.onabort = () => reject(transaction.error)
    transaction.onerror = () => reject(transaction.error ?? request.error)
  }).finally(() => database.close())
}

async function writeIndexedDatabase(value: StorageEnvelope): Promise<void> {
  const database = await openDatabase()
  return new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite')
    transaction.objectStore(STORE_NAME).put(value, RECORD_KEY)
    transaction.oncomplete = () => resolve()
    transaction.onabort = () => reject(transaction.error)
    transaction.onerror = () => reject(transaction.error)
  }).finally(() => database.close())
}

function savedTime(value: unknown): number {
  if (!value || typeof value !== 'object' || !('savedAt' in value)) return -Infinity
  const time = typeof value.savedAt === 'string' ? Date.parse(value.savedAt) : NaN
  return Number.isFinite(time) ? time : -Infinity
}

export type StorageTarget = 'auto' | 'indexed' | 'local'

interface LoadedWorkspace {
  database: Database
  storage: StorageTarget
  migrate: boolean
}

export async function loadDatabase(): Promise<LoadedWorkspace | null> {
  let indexedValue: unknown
  let indexed: Database | undefined
  let fallback: Database | undefined
  let localValue: unknown
  let indexedFailed = false
  let localFailed = false
  try {
    indexedValue = await readIndexedDatabase()
    if (indexedValue !== undefined) indexed = decodeDatabase(indexedValue)
  } catch {
    indexedFailed = true
  }
  try {
    const legacy = localStorage.getItem(LEGACY_KEY)
    if (legacy !== null) {
      localValue = JSON.parse(legacy)
      fallback = decodeDatabase(localValue)
    }
  } catch {
    localFailed = true
  }

  // A read failure is not evidence of an empty store. Never write back into
  // an unreadable store, even if it becomes available later in this session.
  if (fallback && (!indexed || savedTime(localValue) > savedTime(indexedValue))) {
    return { database: fallback, storage: indexedFailed ? 'local' : 'auto', migrate: !indexedFailed }
  }
  if (indexed) return { database: indexed, storage: localFailed ? 'indexed' : 'auto', migrate: false }
  if (indexedFailed || localFailed) throw new Error('저장한 작업을 불러오지 못했습니다.')
  return null
}

export async function saveDatabase(database: Database, storage: StorageTarget = 'auto'): Promise<void> {
  const envelope = encodeDatabase(database)
  if (storage !== 'local') {
    try {
      await writeIndexedDatabase(envelope)
      return
    } catch (error) {
      if (storage === 'indexed') throw error
    }
  }
  localStorage.setItem(LEGACY_KEY, JSON.stringify(envelope))
}
