import { seedDatabase } from '../data/seed'
import type { Database } from '../types'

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

export function decodeDatabase(value: unknown): Database {
  if (!value || typeof value !== 'object') throw new Error('저장된 워크스페이스 형식이 올바르지 않습니다.')
  const envelope = value as Partial<StorageEnvelope>
  const candidate = envelope.database ?? value
  if (!isDatabase(candidate)) throw new Error('저장된 워크스페이스에 필수 데이터가 없습니다.')
  const isSyntheticDemo = candidate.source?.kind === 'synthetic'
  const usesExplicitRules = (envelope.schemaVersion ?? 0) >= 2
  return {
    ...candidate,
    source: candidate.source ?? structuredClone(seedDatabase.source),
    // Empty controls in the original editor were absent until the first keystroke.
    episodes: candidate.episodes.map(item => ({
      ...item, title: item.title ?? '', content: item.content ?? '', synopsis: item.synopsis ?? '',
    })),
    lore: candidate.lore.map((item) => {
      const demoDefault = isSyntheticDemo ? seedDatabase.lore.find((seed) => seed.id === item.id) : undefined
      return {
        ...item,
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
  }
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
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readonly')
    const request = transaction.objectStore(STORE_NAME).get(RECORD_KEY)
    transaction.oncomplete = () => { database.close(); resolve(request.result) }
    transaction.onabort = () => { database.close(); reject(transaction.error) }
    transaction.onerror = () => { database.close(); reject(transaction.error ?? request.error) }
  })
}

async function writeIndexedDatabase(value: StorageEnvelope): Promise<void> {
  const database = await openDatabase()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite')
    transaction.objectStore(STORE_NAME).put(value, RECORD_KEY)
    transaction.oncomplete = () => { database.close(); resolve() }
    transaction.onabort = () => { database.close(); reject(transaction.error) }
    transaction.onerror = () => { database.close(); reject(transaction.error) }
  })
}

function savedTime(value: unknown): number {
  if (!value || typeof value !== 'object' || !('savedAt' in value)) return -Infinity
  const time = typeof value.savedAt === 'string' ? Date.parse(value.savedAt) : NaN
  return Number.isFinite(time) ? time : -Infinity
}

export async function loadDatabase(): Promise<Database | null> {
  let indexedValue: unknown
  let stored: Database | null = null
  try {
    if (typeof indexedDB !== 'undefined') {
      indexedValue = await readIndexedDatabase()
      if (indexedValue) stored = decodeDatabase(indexedValue)
    }
  } catch {
    // A blocked/private browser can still use the legacy local fallback.
  }
  try {
    const legacy = localStorage.getItem(LEGACY_KEY)
    if (legacy) {
      const fallback = JSON.parse(legacy)
      // A failed IndexedDB write may have left its previous record readable.
      // Recover a newer fallback so edits saved during that failure survive.
      if (!stored || savedTime(fallback) > savedTime(indexedValue)) return decodeDatabase(fallback)
    }
  } catch {
    // A valid IndexedDB record can still be used if localStorage is blocked.
  }
  return stored
}

export async function saveDatabase(database: Database): Promise<void> {
  const envelope = encodeDatabase(database)
  try {
    if (typeof indexedDB !== 'undefined') {
      await writeIndexedDatabase(envelope)
      return
    }
  } catch {
    // Preserve edits even if IndexedDB is unavailable.
  }
  localStorage.setItem(LEGACY_KEY, JSON.stringify(envelope))
}
