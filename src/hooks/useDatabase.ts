import { useEffect, useRef, useState } from 'react'
import { seedDatabase } from '../data/seed'
import { createScaleDemoDatabase } from '../data/scaleDemo'
import { loadDatabase, saveDatabase, type StorageTarget } from '../lib/databaseStore'
import { parsePrivateManifest } from '../lib/privateManifest'
import type { Database } from '../types'

type DatabaseStatus = 'loading' | 'load-error' | 'saving' | 'saved' | 'error'

export function useDatabase() {
  const [database, setDatabase] = useState<Database>(() => structuredClone(seedDatabase))
  const [readAttempt, setReadAttempt] = useState(0)
  const [loadState, setLoadState] = useState<'loading' | 'load-error' | 'ready'>('loading')
  const [storage, setStorage] = useState<StorageTarget>('auto')
  const [attempt, setAttempt] = useState(0)
  const [completion, setCompletion] = useState<{
    database: Database
    attempt: number
    status: 'saved' | 'error'
  } | null>(null)
  const writes = useRef<Promise<void>>(Promise.resolve())

  useEffect(() => {
    let active = true
    void loadDatabase().then((saved) => {
      if (!active) return
      if (saved) {
        setDatabase(saved.database)
        setStorage(saved.storage)
        if (!saved.migrate) setCompletion({ database: saved.database, attempt: 0, status: 'saved' })
      }
      setLoadState('ready')
    }, () => {
      if (active) setLoadState('load-error')
    })
    return () => { active = false }
  }, [readAttempt])

  const status: DatabaseStatus = loadState !== 'ready'
    ? loadState
    : completion?.database === database && completion.attempt === attempt
      ? completion.status
      : 'saving'

  useEffect(() => {
    if (status !== 'saving') return
    let active = true
    // Queue writes so an earlier IndexedDB transaction or fallback cannot
    // finish after a newer edit and replace it with an older snapshot.
    writes.current = writes.current
      .then(() => saveDatabase(database, storage))
      .then(
        () => {
          if (active) setCompletion({ database, attempt, status: 'saved' })
        },
        () => {
          if (active) setCompletion({ database, attempt, status: 'error' })
        },
      )
    return () => { active = false }
  }, [database, status, storage, attempt])

  const retryLoad = () => {
    setLoadState('loading')
    setReadAttempt(current => current + 1)
  }
  const retry = () => setAttempt((current) => current + 1)
  const restore = async (replacement: Database) => {
    // Keep the current editor and its unsaved manuscript until the write succeeds.
    await writes.current
    await saveDatabase(replacement, storage)
    setDatabase(replacement)
    setCompletion({ database: replacement, attempt, status: 'saved' })
    setLoadState('ready')
  }
  const reset = () => setDatabase(structuredClone(seedDatabase))
  const loadScaleDemo = () => setDatabase(createScaleDemoDatabase())
  const importPrivateManifest = (contents: string) => {
    const imported = parsePrivateManifest(contents)
    setDatabase(imported)
    return imported.source
  }
  return { database, setDatabase, reset, loadScaleDemo, importPrivateManifest, status, retry, retryLoad, storage, restore }
}
