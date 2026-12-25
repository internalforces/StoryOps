import { useRef, useState } from 'react'
import { Download, FileUp } from 'lucide-react'
import type { useDatabase } from './hooks/useDatabase'
import { parseBackup, serializeBackup } from './lib/databaseStore'
import type { Database } from './types'

function downloadBackup(database: Database) {
  const blob = new Blob([serializeBackup(database)], { type: 'application/json' })
  const link = document.createElement('a')
  link.download = 'storyops-backup-' + new Date().toISOString().replace(/[:.]/g, '-') + '.json'
  link.href = URL.createObjectURL(blob)
  document.body.append(link)
  try {
    link.click()
  } finally {
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(link.href), 60_000)
  }
}

interface BackupProps {
  workspace: ReturnType<typeof useDatabase>
  busy: boolean
  onBusy: (busy: boolean) => void
  onComplete?: (message: string) => void
}

export function WorkspaceBackup({ workspace, busy, onBusy, onComplete }: BackupProps) {
  const input = useRef<HTMLInputElement>(null)
  const [error, setError] = useState('')
  const [progress, setProgress] = useState('')
  const recovering = workspace.status === 'load-error'

  function download() {
    setError('')
    try {
      downloadBackup(workspace.database)
    } catch (err) {
      setError(err instanceof Error ? err.message : '백업 파일을 만들지 못했습니다.')
    }
  }

  async function restore(file: File) {
    onBusy(true)
    setError('')
    setProgress('백업 파일을 확인하고 있습니다…')
    try {
      const { database, savedAt } = parseBackup(await file.text())
      const summary = [
        '작품 ' + database.works.length + '편',
        '회차 버전 ' + database.episodes.length + '개',
        '인물 ' + database.characters.length + '명',
        '설정 ' + database.lore.length + '개',
        '검수 ' + Object.keys(database.reviews).length + '건',
      ].join(' · ')
      const date = new Date(savedAt).toLocaleString('ko-KR')
      if (!window.confirm([date + ' 백업', summary, '',
        '모든 작품과 검수 기록을 이 백업으로 교체합니다. 검사 중인 원고와 저장하지 않은 변경 사항도 사라집니다. 복원할까요?',
      ].join('\n'))) return

      setProgress('백업을 복원하고 있습니다…')
      try {
        await workspace.restore(database)
      } catch {
        setError('백업을 저장하지 못했습니다. 기존 작업은 유지됩니다. 브라우저 저장 공간과 권한을 확인하세요.')
        return
      }
      onComplete?.('백업을 복원했습니다. ' + summary)
    } catch (err) {
      setError(err instanceof Error ? err.message : '백업 파일을 읽지 못했습니다.')
    } finally {
      onBusy(false)
      setProgress('')
    }
  }

  return <div className="backup-controls">
    {!recovering && <p className="data-copy">
      모든 작품의 본문과 검수 기록을 암호화하지 않은 JSON 파일로 저장합니다.
      검사창에서 편집 중인 내용은 먼저 초안으로 저장하세요.
    </p>}
    <div className="backup-actions">
      {!recovering && <button className="btn" disabled={busy} onClick={download}>
        <Download size={17} />백업 다운로드
      </button>}
      <button className="btn" disabled={busy || workspace.status === 'saving'} onClick={() => input.current?.click()}>
        <FileUp size={17} />백업 복원
      </button>
    </div>
    <input type="file" aria-label="백업 파일 선택" accept="application/json,.json" ref={input} hidden onChange={event => {
      const file = event.target.files?.[0]
      event.target.value = ''
      if (file) void restore(file)
    }} />
    {progress && <p className="data-copy" role="status">{progress}</p>}
    {error && <p className="data-error" role="alert">{error}</p>}
  </div>
}
