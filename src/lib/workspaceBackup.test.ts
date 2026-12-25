import { describe, expect, it } from 'vitest'
import { createScaleDemoDatabase } from '../data/scaleDemo'
import { seedDatabase } from '../data/seed'
import { parseBackup, serializeBackup } from './databaseStore'
import { parsePrivateManifest } from './privateManifest'

describe('workspace file backups', () => {
  it('preserves private text, versions, orphaned links, empty rules and independent reviews', () => {
    const database = createScaleDemoDatabase()
    database.episodes[1].visibility = 'private'
    database.episodes[1].content = '  첫 줄\n\n둘째 줄 🌙  '
    database.lore[0].evidenceEpisodeIds.push('deleted-episode')
    database.lore[0].aliases = []
    database.works = []
    database.reviews = { 'issue-one-a': 'approved', 'issue-two-a': 'false_positive' }
    const file = serializeBackup(database)
    expect(parseBackup(file).database).toEqual(database)
    expect(parseBackup(file).database.episodes).toHaveLength(240)
  })

  it('excludes unmodeled fields from old records and preserves the manifest boundary', () => {
    const database = parsePrivateManifest({
      schemaVersion: 1, work: { id: 'book', title: '작품' },
      episodes: [{ id: 'draft', episode: 1, state: 'draft', title: '첫 화', content: 'excluded-text' }],
    })
    const extra = { ...database, works: [{ ...database.works[0], path: 'excluded-path' }] }
    const file = serializeBackup(extra)
    expect(file).not.toContain('excluded-')
    expect(parseBackup(file).database).toEqual(database)
  })

  it('rejects non-backups, incompatible versions, missing text and duplicate records', () => {
    const data = JSON.parse(serializeBackup(seedDatabase))
    for (const bad of [
      null, seedDatabase, { schemaVersion: 1, work: { id: '1', title: 'test' } },
      { ...data, format: 'other' }, { ...data, schemaVersion: 99 }, { ...data, savedAt: 'unknown' },
      { ...data, database: { ...seedDatabase, episodes: [{ ...seedDatabase.episodes[0], content: undefined }] } },
      { ...data, database: { ...seedDatabase, lore: [...seedDatabase.lore, seedDatabase.lore[0]] } },
    ]) expect(() => parseBackup(JSON.stringify(bad))).toThrow()
    expect(() => parseBackup('{')).toThrow()
  })
})
