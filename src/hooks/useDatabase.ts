import { useEffect, useRef, useState } from 'react'
import { seedDatabase } from '../data/seed'
import { createScaleDemoDatabase } from '../data/scaleDemo'
import { loadDatabase, saveDatabase } from '../lib/databaseStore'
import { parsePrivateManifest } from '../lib/privateManifest'
import type { Database } from '../types'

type DatabaseStatus = 'loading' | 'saving' | 'saved' | 'error'

export function useDatabase() {
  const [database, setDatabase] = useState<Database>(() => structuredClone(seedDatabase))
  const [hydrated, setHydrated] = useState(false)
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
      if (saved) setDatabase(saved)
      setHydrated(true)
    })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!hydrated) return
    let active = true
    // Queue writes so an earlier IndexedDB transaction or fallback cannot
    // finish after a newer edit and replace it with an older snapshot.
    writes.current = writes.current
      .then(() => saveDatabase(database))
      .then(
        () => {
          if (active) setCompletion({ database, attempt, status: 'saved' })
        },
        () => {
          if (active) setCompletion({ database, attempt, status: 'error' })
        },
      )
    return () => { active = false }
  }, [database, hydrated, attempt])

  const status: DatabaseStatus = !hydrated
    ? 'loading'
    : completion?.database === database && completion.attempt === attempt
      ? completion.status
      : 'saving'

  const retry = () => setAttempt((current) => current + 1)
  const reset = () => setDatabase(structuredClone(seedDatabase))
  const loadScaleDemo = () => setDatabase(createScaleDemoDatabase())
  const importPrivateManifest = (contents: string) => {
    const imported = parsePrivateManifest(contents)
    setDatabase(imported)
    return imported.source
  }
  return { database, setDatabase, reset, loadScaleDemo, importPrivateManifest, status, retry }
}
