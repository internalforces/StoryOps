import { afterEach, describe, expect, it, vi } from 'vitest'
import { seedDatabase } from '../data/seed'
import { decodeDatabase, encodeDatabase, loadDatabase, saveDatabase, STORAGE_SCHEMA_VERSION } from './databaseStore'

function stubIndexedRead(value: unknown) {
  const transaction = {
    objectStore: () => ({ get: () => ({ result: value }) }),
    oncomplete: () => {},
  }
  const database = {
    transaction: () => {
      queueMicrotask(() => transaction.oncomplete())
      return transaction
    },
    close: vi.fn(),
  }
  const request = { result: database, onsuccess: () => {} }
  vi.stubGlobal('indexedDB', {
    open: () => {
      queueMicrotask(() => request.onsuccess())
      return request
    },
  })
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('versioned local workspace storage', () => {
  it('round-trips a schema-versioned database envelope', () => {
    const envelope = encodeDatabase(seedDatabase)
    expect(envelope.schemaVersion).toBe(STORAGE_SCHEMA_VERSION)
    expect(decodeDatabase(envelope).works[0].id).toBe(seedDatabase.works[0].id)
  })

  it('migrates a legacy raw database and initializes v2 lore fields', () => {
    const legacy = structuredClone(seedDatabase)
    delete legacy.lore[0].aliases
    delete legacy.lore[0].semanticPatterns
    const migrated = decodeDatabase(legacy)
    expect(migrated.lore[0].aliases).toEqual(seedDatabase.lore[0].aliases)
    expect(migrated.lore[0].semanticPatterns).toEqual(seedDatabase.lore[0].semanticPatterns)
  })

  it('preserves explicit rule removal and stable review IDs in a v2 envelope', () => {
    const edited = structuredClone(seedDatabase)
    edited.lore[0].aliases = []
    edited.lore[0].semanticPatterns = []
    edited.reviews['issue-lore-moon-gate-time-test'] = 'approved'
    const restored = decodeDatabase(encodeDatabase(edited))
    expect(restored).toEqual(edited)
  })

  it('restores untouched fields from the old form without replacing IDs or other data', () => {
    const old = {
      ...seedDatabase, episodes: [{ id: 'draft', number: 8, workId: 'work' }],
      lore: [{ id: 'lore-old', workId: 'work', subject: '월문' }],
    }
    const restored = decodeDatabase(old)
    expect(restored.episodes[0]).toMatchObject({ id: 'draft', content: '', synopsis: '' })
    expect(restored.lore[0]).toMatchObject({ id: 'lore-old', subject: '월문', statement: '', conflictingTerms: [] })
  })

  it('rejects corrupt storage instead of partially loading it', () => {
    expect(() => decodeDatabase({ works: [] })).toThrow('필수 데이터')
  })

  it('round-trips through the existing localStorage key when IndexedDB is blocked', async () => {
    const values = new Map<string, string>()
    vi.stubGlobal('indexedDB', {
      open: () => { throw new Error('blocked') },
    })
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
    })

    await saveDatabase(seedDatabase)
    expect(values.has('storyops-database-v1')).toBe(true)
    expect(await loadDatabase()).toEqual(seedDatabase)
  })

  it('restores newer fallback edits after an unsuccessful IndexedDB write', async () => {
    const indexed = encodeDatabase(seedDatabase)
    indexed.savedAt = '2026-01-01T00:00:00.000Z'
    const edited = structuredClone(seedDatabase)
    edited.works[0].title = '수정된 합성 작품'
    const fallback = encodeDatabase(edited)
    fallback.savedAt = '2026-01-01T00:00:01.000Z'
    stubIndexedRead(indexed)
    vi.stubGlobal('localStorage', { getItem: () => JSON.stringify(fallback) })

    expect(await loadDatabase()).toEqual(edited)
  })

  it('prefers the IndexedDB record when the fallback is older or invalid', async () => {
    const indexed = encodeDatabase(seedDatabase)
    indexed.savedAt = '2026-01-01T00:00:01.000Z'
    stubIndexedRead(indexed)
    const fallback = encodeDatabase(structuredClone(seedDatabase))
    fallback.savedAt = '2026-01-01T00:00:00.000Z'
    fallback.database.works[0].title = '이전 합성 작품'
    const getItem = vi.fn().mockReturnValueOnce(JSON.stringify(fallback)).mockReturnValueOnce('{invalid')
    vi.stubGlobal('localStorage', { getItem })

    expect(await loadDatabase()).toEqual(seedDatabase)
    expect(await loadDatabase()).toEqual(seedDatabase)
  })

  it('reports save failure when both storage options are blocked', async () => {
    vi.stubGlobal('indexedDB', undefined)
    vi.stubGlobal('localStorage', {
      setItem: () => { throw new Error('quota') },
    })

    await expect(saveDatabase(seedDatabase)).rejects.toThrow('quota')
  })
})
