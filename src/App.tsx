import { useEffect, useRef, useState } from 'react'
import {
  BookOpen, ChartColumnIncreasing, Check, ChevronDown, CirclePlay, ClipboardCheck, Database as Storage,
  DatabaseBackup, FileUp, Layers, LoaderCircle, RefreshCcw, Search, ShieldCheck, TriangleAlert, Users, X,
} from 'lucide-react'
import { useDatabase } from './hooks/useDatabase'
import { Dialog, type EntityKind, type View } from './ui'
import { WorkspaceBackup } from './WorkspaceBackup'
import { DemoDialog } from './DemoDialog'
import { Continuity } from './Continuity'
import { EntityEditor, Library, LoreBook } from './Library'
import { Evaluation, Overview } from './Reports'
import { workOptions } from './entities'
import type { Episode } from './types'

const pages = [
  { id: 'continuity', label: '연속성 검사', short: '검사', icon: Search },
  { id: 'content', label: '작품과 회차', short: '원고', icon: Layers },
  { id: 'lore', label: '인물과 설정', short: '설정', icon: Users },
  { id: 'overview', label: '작업 현황', short: '현황', icon: ClipboardCheck },
  { id: 'evaluation', label: '평가 리포트', short: '평가', icon: ChartColumnIncreasing },
] as const
type Notice = { error?: boolean; message: string }
type Workspace = ReturnType<typeof useDatabase>

function currentPage() {
  return pages.find(page => '#' + page.id === location.hash) ?? pages[0]
}

export default function App() {
  const workspace = useDatabase()
  const [recovering, setRecovering] = useState(false)
  if (workspace.status === 'loading') {
    return <div className="app-loading" role="status"><BookOpen />저장한 작업을 불러오는 중…</div>
  }
  if (workspace.status === 'load-error') {
    return <main className="app-loading load-error">
      <TriangleAlert size={30} />
      <h1 role="alert">저장한 작업을 열 수 없습니다</h1>
      <p>기존 기록을 보호하기 위해 저장을 중지했습니다.<br />브라우저의 저장 권한을 확인한 뒤 다시 불러오세요.</p>
      <button className="btn primary" disabled={recovering} onClick={workspace.retryLoad}><RefreshCcw size={17} />다시 불러오기</button>
      <WorkspaceBackup workspace={workspace} busy={recovering} onBusy={setRecovering} />
    </main>
  }
  return <Studio workspace={workspace} />
}

function Studio({ workspace }: { workspace: Workspace }) {
  const { database, setDatabase, status, retry } = workspace
  const [page, setPage] = useState(currentPage)
  const [work, setWork] = useState('')
  const [dataOpen, setDataOpen] = useState(false)
  const [demoOpen, setDemoOpen] = useState(false)
  const [editor, setEditor] = useState<{ kind: EntityKind; id?: string }>()
  const [notice, setNotice] = useState<Notice>()
  const [inspection, setInspection] = useState<{ key: number; episode?: Episode | null }>({ key: 0 })
  const [dirty, setDirty] = useState(false)
  const options = workOptions(database)
  const workId = options.find(({ id }) => id === work)?.id ?? options[0]?.id ?? ''
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    function syncPage() {
      setPage(currentPage())
      window.scrollTo(0, 0)
      heading.current?.focus({ preventScroll: true })
    }
    window.addEventListener('hashchange', syncPage)
    return () => window.removeEventListener('hashchange', syncPage)
  }, [])
  useEffect(() => { document.title = 'StoryOps · ' + page.label }, [page])

  useEffect(() => {
    if (!dirty && status !== 'saving' && status !== 'error') return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty, status])
  const navigate = (view: View) => {
    if (page.id !== view) location.hash = view
    else window.scrollTo(0, 0)
  }
  const edit = (kind: EntityKind, id?: string) => setEditor({ kind, id })
  const replaceInspection = (episode?: Episode | null) => {
    setDirty(false)
    setInspection(previous => ({ key: previous.key + 1, episode }))
  }
  const canReplace = () => !dirty || window.confirm('검사 중인 원고에서 저장하지 않은 변경 사항이 사라집니다. 계속할까요?')
  const selectWork = (id: string) => {
    if (id === workId) return true
    if (!canReplace()) return false
    setWork(id)
    replaceInspection()
    return true
  }
  const inspect = (episode: Episode | null) => {
    if (!canReplace()) return
    if (episode) setWork(episode.workId)
    replaceInspection(episode)
    navigate('continuity')
  }
  const libraryProps = { database, workId, onEdit: edit, onWork: selectWork, onInspect: inspect }
  const openData = () => setDataOpen(true)

  return (
    <>
      <a className="skip-link" href="#workspace" onClick={event => {
        event.preventDefault()
        heading.current?.focus()
      }}>본문으로 이동</a>
      <header className="site-header">
        <div className="wrap header-row">
          <a className="wordmark" href="#continuity" aria-label="StoryOps 연속성 검사">
            <img src={import.meta.env.BASE_URL + 'book.svg'} alt="" />StoryOps
          </a>
          <nav aria-label="주요 메뉴">
            {pages.map(({ id, label, short, icon: Icon }) =>
              <a key={id} href={'#' + id} aria-current={page.id === id ? 'page' : undefined} aria-label={label}>
                <Icon size={21} /><span>{label}</span><span className="mobile-label">{short}</span>
              </a>
            )}
          </nav>
          <div className="workspace-tools">
            <button className="demo-button" aria-haspopup="dialog" onClick={() => setDemoOpen(true)}>
              <CirclePlay size={19} />시연 영상
            </button>
            <span className="storage-state" role="status" title="작품과 검수 기록은 이 브라우저에 저장됩니다">
              {status === 'error' ? <><TriangleAlert /><span>저장 실패</span></> : status === 'saving'
                ? <><LoaderCircle className="spin" /><span>저장 중</span></> : <><ShieldCheck /><span>로컬 저장</span></>}
            </span>
            <button className="data-button" aria-label="데이터 관리" title="데이터 관리" onClick={openData}>
              <Storage size={21} /><ChevronDown size={16} />
            </button>
          </div>
        </div>
      </header>
      <div className="masthead">
        <div className="wrap">
          <h1 id="workspace" tabIndex={-1} ref={heading}>{page.label}</h1>
          {options.length ? <label className="work-switch">
            <BookOpen size={21} />
            <span>{options.find(({ id }) => id === workId)?.title}</span><ChevronDown size={18} />
            <select aria-label="작품 선택" value={workId} onChange={event => {
              if (event.target.value === '') edit('work')
              else selectWork(event.target.value)
            }}>
              {options.map(({ id, title }) => <option value={id} key={id}>{title}</option>)}
              <option value="">새 작품 추가…</option>
            </select>
          </label> : <button className="work-switch" onClick={() => edit('work')}><BookOpen size={20} />작품 추가</button>}
        </div>
      </div>
      <main className="wrap studio">
        {workspace.storage !== 'auto' && <div className="notice failure" role="alert">
          <TriangleAlert />일부 저장 기록을 읽지 못해 이전 버전일 수 있습니다. 이번에는 읽을 수 있는 저장소에만 변경을 저장합니다.
        </div>}
        {status === 'error' && <div className="notice failure" role="alert">
          <TriangleAlert />변경을 저장하지 못했습니다. 브라우저 저장 공간과 권한을 확인하세요.
          <button className="btn" onClick={retry}>다시 시도</button>
        </div>}
        {notice && <div className={'notice' + (notice.error ? ' failure' : '')} role={notice.error ? 'alert' : 'status'}>
          {notice.error ? <TriangleAlert /> : <Check />}<span>{notice.message}</span>
          <button className="icon-btn" aria-label="알림 닫기" onClick={() => setNotice(undefined)}><X /></button>
        </div>}
        <div hidden={page.id !== 'continuity'}>
          <Continuity key={JSON.stringify([workId, inspection.key])} database={database} workId={workId}
            episode={inspection.episode} setDatabase={setDatabase} storageStatus={status} onNavigate={navigate}
            onDirty={setDirty} onInspect={inspect} />
        </div>
        {page.id === 'content' && <Library key={workId} {...libraryProps} />}
        {page.id === 'lore' && <LoreBook key={workId} {...libraryProps} />}
        {page.id === 'overview' && <Overview database={database} workId={workId} onData={openData}
          onInspect={inspect} onNavigate={view => view === 'continuity' ? inspect(null) : navigate(view)} />}
        {page.id === 'evaluation' && <Evaluation key={workId} database={database} workId={workId} />}
      </main>
      {demoOpen && <DemoDialog onClose={() => setDemoOpen(false)} />}
      {editor && <EntityEditor editor={editor} database={database} setDatabase={setDatabase}
        workId={workId} onClose={() => setEditor(undefined)} onWork={selectWork} />}
      {dataOpen && <DataDialog workspace={workspace} onClose={() => setDataOpen(false)}
        onComplete={message => {
          setDataOpen(false)
          setWork('')
          replaceInspection()
          setNotice({ message })
          navigate('overview')
        }} />}
    </>
  )
}

function DataDialog({ workspace, onClose, onComplete }: {
  workspace: Workspace; onClose: () => void; onComplete: (message: string) => void
}) {
  const [importing, setImporting] = useState(false)
  const [restoring, setRestoring] = useState(false)
  const busy = importing || restoring
  const [error, setError] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const confirmReplace = () => window.confirm('현재 브라우저의 작품, 회차, 설정, 검수 기록과 검사 중인 원고를 모두 교체합니다. 계속할까요?')
  const importFile = async (file: File) => {
    if (!confirmReplace()) return
    setError('')
    setImporting(true)
    try {
      const source = workspace.importPrivateManifest(await file.text())
      onComplete(`${source.uniqueEpisodes}개 회차 · ${source.episodeVersions}개 버전 · 설정 후보 ${source.loreCandidates ?? 0}개를 연결했습니다. 원문·파일명·해시는 저장하지 않았습니다.`)
    } catch (err) {
      setError(err instanceof Error ? err.message : '매니페스트 파일을 읽지 못했습니다.')
    } finally {
      setImporting(false)
    }
  }

  return <Dialog title="데이터 관리" onClose={() => { if (!busy) onClose() }}>
    <p className="source-label"><ShieldCheck size={20} />{workspace.database.source.label}</p>
    <WorkspaceBackup workspace={workspace} busy={busy} onBusy={setRestoring} onComplete={onComplete} />
    <p className="data-copy replace-warning">아래 작업은 현재 작품과 검수 기록을 모두 교체합니다.</p>
    <input type="file" aria-label="비공개 매니페스트 선택" accept="application/json,.json" ref={input} hidden onChange={event => {
      const file = event.target.files?.[0]
      event.target.value = ''
      if (file) void importFile(file)
    }} />
    {error && <p className="data-error" role="alert">{error} 파일을 확인한 뒤 다시 선택하세요.</p>}
    <div className="data-options">
      <button disabled={busy} onClick={() => input.current?.click()}>
        <FileUp /><span>{importing ? '파일을 읽고 있습니다…' : '비공개 매니페스트 가져오기'}
          <small>JSON에서 작품·회차 정보와 참고 문서 제목을 포함한 설정 후보를 가져옵니다. 원문은 제외합니다.</small>
        </span>
      </button>
      <button disabled={busy} onClick={() => {
        if (!confirmReplace()) return
        workspace.loadScaleDemo()
        onComplete('120화·240개 버전의 합성 데모를 불러왔습니다.')
      }}><Storage /><span>120화 규모 데모<small>초안과 정본을 포함한 240개 버전으로 시험합니다.</small></span></button>
      <button disabled={busy} onClick={() => {
        if (!confirmReplace()) return
        workspace.reset()
        onComplete('공개 합성 데모 데이터로 초기화했습니다.')
      }}><DatabaseBackup /><span>합성 데모 초기화<small>처음의 4개 회차와 5개 설정으로 돌아갑니다.</small></span></button>
    </div>
    <p className="data-copy"><RefreshCcw size={16} />이 사이트의 브라우저 데이터를 삭제하면 저장한 작업도 사라집니다.</p>
  </Dialog>
}
