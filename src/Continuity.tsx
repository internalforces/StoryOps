import { useEffect, useId, useMemo, useRef, useState, type Dispatch, type SetStateAction } from 'react'
import {
  ArrowUpRight, BookOpen, Check, ChevronDown, ChevronLeft, ChevronRight, CircleCheck, CircleHelp,
  FileText, LoaderCircle, Pencil, Save, ScanLine, Search, SquarePen, Undo2, X,
} from 'lucide-react'
import type { Database, Episode, Lore, ReviewState, Work } from './types'
import type { useDatabase } from './hooks/useDatabase'
import { episodeLabel, initialEntityForm, saveInspectionDraft } from './entities'
import { inspectContinuity } from './lib/continuity'
import { annotate, example, type Finding } from './proof'
import { Dialog, type View } from './ui'
import './continuity.css'

interface Props {
  database: Database
  setDatabase: Dispatch<SetStateAction<Database>>
  storageStatus: ReturnType<typeof useDatabase>['status']
  workId: string
  episode?: Episode | null
  onNavigate: (view: View) => void
  onDirty: (changed: boolean) => void
  onInspect: (episode: Episode | null) => void
}

const filters = [
  { id: 'all', label: '전체' },
  { id: 'conflict', label: '충돌' },
  { id: 'context_required', label: '문맥' },
] as const
const exampleEpisode = { number: 4, title: '한낮의 침입자' }
type Filter = typeof filters[number]['id']
type Mode = 'edit' | 'running' | 'review'

function hasRule(item: Lore) {
  return item.subject.trim() && (item.conflictingTerms.some(Boolean) || item.semanticPatterns?.some(Boolean))
}

function findingLabel({ issue, number }: Finding) {
  return `${number}번 ${issue.evidence.subject} · ${issue.evidence.attribute}`
}

export function Continuity({ database, workId, episode, setDatabase, storageStatus, onNavigate, onDirty, onInspect }: Props) {
  const work = database.works.find(item => item.id === workId)
  const exampleWork = database.source.kind !== 'private-manifest' &&
    (workId === 'twilight-archive' || workId === 'twilight-archive-scale')
  const initialText = episode === undefined && exampleWork ? example : episode?.content ?? ''
  const [text, setText] = useState(initialText)
  const [mode, setMode] = useState<Mode>(initialText ? 'review' : 'edit')
  const [filter, setFilter] = useState<Filter>('all')
  const [choice, setChoice] = useState<string | null>()
  const [mobileResults, setMobileResults] = useState(false)
  const [picking, setPicking] = useState(false)
  const [draftOpen, setDraftOpen] = useState(false)
  const [draft, setDraft] = useState<Episode>()
  const [draftPending, setDraftPending] = useState(false)
  const [evidence, setEvidence] = useState<Episode>()
  const paper = useRef<HTMLDivElement>(null)
  const resultList = useRef<HTMLDivElement>(null)
  const editor = useRef<HTMLTextAreaElement>(null)
  const switcher = useRef<HTMLDivElement>(null)
  const lore = useMemo(() => database.lore.filter(item => item.workId === workId), [database.lore, workId])
  const canInspect = lore.some(hasRule)
  const reviewed = mode === 'review' && canInspect
  const running = mode === 'running'
  const { lines, findings } = useMemo(() =>
    reviewed ? annotate(text, inspectContinuity(text, lore)) : { lines: [], findings: [] },
  [text, lore, reviewed])
  const status = (id: string) => database.reviews[id] ?? 'pending'
  const visible = filter === 'all' ? findings : findings.filter(item => item.issue.outcome === filter)
  const active = choice === null ? undefined : visible.find(item => item.issue.id === choice) ?? visible[0]
  const index = active ? visible.indexOf(active) : -1
  const done = findings.filter(item => status(item.issue.id) !== 'pending').length
  const paragraphs = text.split(/\n+/).filter(line => line.trim()).length
  const source = draft ?? episode
  const isExample = !source && exampleWork && text === example
  const title = isExample ? `제${exampleEpisode.number}화. ${exampleEpisode.title}` : source ? episodeLabel(source) : '새 원고'
  const changed = text !== (draft?.content ?? initialText)

  function draftMessage() {
    if (!work) return '저장하려면 작품을 먼저 등록하세요.'
    if (draftPending) return storageStatus === 'error' ? '초안 저장 실패 · 다시 시도하세요.' : '초안 저장 중…'
    if (changed) return '저장하지 않은 변경 사항이 있습니다.'
    if (draft && database.episodes.includes(draft)) return '비공개 초안 저장됨'
    return reviewed ? '' : '원고는 자동으로 저장되지 않습니다.'
  }

  useEffect(() => {
    if (draftPending && storageStatus === 'saved') setDraftPending(false)
  }, [draftPending, storageStatus])

  useEffect(() => {
    onDirty(changed || draftPending)
  }, [changed, draftPending, onDirty])

  useEffect(() => {
    if (!running) return
    const timer = window.setTimeout(() => {
      setMode('review')
      setMobileResults(true)
    }, 0)
    return () => window.clearTimeout(timer)
  }, [running])

  useEffect(() => {
    if (!active) return
    if (window.matchMedia('(max-width: 859px)').matches) {
      const target = (mobileResults ? resultList : paper).current?.querySelector<HTMLElement>('[data-current="true"]')
      if (target?.getClientRects().length) {
        const { top, bottom } = target.getBoundingClientRect()
        if (top < 48 || bottom > window.innerHeight - 68) target.scrollIntoView({ block: 'center' })
      }
      return
    }
    // Scroll each reading pane only when the linked passage is out of view.
    for (const parent of [paper.current, resultList.current]) {
      const target = parent?.querySelector<HTMLElement>('[data-current="true"]')
      if (target && parent?.clientHeight) {
        const bounds = parent.getBoundingClientRect()
        const region = target.getBoundingClientRect()
        if (region.top < bounds.top || region.bottom > bounds.bottom) {
          parent.scrollTop += region.top - bounds.top - (parent === paper.current ? 62 : 0)
        }
      }
    }
  }, [active, mobileResults, filter])

  const showPane = (results: boolean) => {
    setMobileResults(results)
    if (window.matchMedia('(max-width: 859px)').matches && window.scrollY > 140) {
      switcher.current?.scrollIntoView({ block: 'start' })
    }
  }
  const run = () => {
    if (!canInspect || !text.trim() || running) return
    setChoice(undefined)
    setFilter('all')
    setMode('running')
    showPane(true)
    if (resultList.current) resultList.current.scrollTop = 0
  }
  const edit = () => {
    setMode('edit')
    showPane(false)
    window.requestAnimationFrame(() => editor.current?.focus())
  }
  const selectFinding = (item: Finding) => {
    if (filter !== 'all' && item.issue.outcome !== filter) setFilter('all')
    setChoice(item.issue.id)
    showPane(true)
  }
  const decide = (id: string, state: ReviewState) => {
    setDatabase(current => {
      const reviews = { ...current.reviews }
      if (state === 'pending') delete reviews[id]
      else reviews[id] = state
      return { ...current, reviews }
    })
  }

  return (
    <div className={'proof' + (mobileResults ? ' show-results' : '')}>
      <div className="proof-switcher" ref={switcher}>
        <button aria-pressed={!mobileResults} onClick={() => showPane(false)}>검사 원고</button>
        <button aria-pressed={mobileResults} onClick={() => showPane(true)}>검사 결과 {reviewed && findings.length}</button>
      </div>
      <section className="surface paper" aria-label="검사 원고">
        <header className="proof-bar">
          <h2><FileText />검사 원고</h2>
          <div className="proof-tools">
            <button className="btn" onClick={() => setPicking(true)}>회차 불러오기 <ChevronDown size={16} /></button>
            <button className="btn primary" aria-label="연속성 검사 실행" title="검사 실행 (Ctrl 또는 ⌘ + Enter)"
              disabled={running || !canInspect || !text.trim()} onClick={run}>
              {running ? <LoaderCircle className="spin" size={19} /> : <ScanLine size={19} />}검사 실행
            </button>
          </div>
        </header>
        <div className="paper-body" ref={paper}>
          <div className="paper-title">
            <h3>{title}</h3>
            {isExample && <span>합성 예시</span>}
          </div>
          {reviewed ? <div className="passage">
            {lines.map((line, i) => <p key={i}>
              <span className="line-number" aria-hidden="true">{i + 1}</span>
              <span>{line.map((part, k) => {
                if (!part.findings) return part.text
                const selected = part.findings.find(finding => finding === active)
                const lead = selected ?? part.findings[0]
                return <span className="annotation" key={k} data-current={!!selected}>
                  <button className={'highlight ' + lead.issue.outcome} onClick={() => selectFinding(lead)}
                    aria-label={part.text + (part.ending ?? '') + ' · ' + findingLabel(lead)}>
                    <span className="matched-term">{part.text}</span>{part.ending}<sup>{lead.number}</sup>
                  </button>
                  {part.findings.filter(item => item !== lead).map(item =>
                    <button className={'highlight extra ' + item.issue.outcome} key={item.issue.id}
                      onClick={() => selectFinding(item)} aria-label={findingLabel(item)}><sup>{item.number}</sup></button>)}
                </span>
              })}</span>
            </p>)}
          </div> : <>
            <textarea className="manuscript-input" value={text} ref={editor} aria-label="검사할 원고" spellCheck={false} autoComplete="off"
              placeholder="검사할 원고를 붙여 넣거나 회차를 불러오세요." readOnly={running}
              onChange={event => { setMode('edit'); setText(event.target.value) }}
              onKeyDown={event => {
                if ((event.metaKey || event.ctrlKey) && event.key === 'Enter' && !event.nativeEvent.isComposing) run()
              }} />
            {!canInspect && <button className="btn rule-link" onClick={() => onNavigate('lore')}>검사할 설정 등록하기 <ChevronRight size={16} /></button>}
          </>}
        </div>
        <footer className="paper-foot">
          <div>
            <div className="word-count"><span>{paragraphs.toLocaleString()}문단</span><span>{text.length.toLocaleString()}자</span>
              <span>설정 {lore.length}개</span>
            </div>
            <span className="scratch-note" role="status">{draftMessage()}</span>
          </div>
          <div className="paper-actions">
            {reviewed && <button className="btn" onClick={edit}><Pencil size={16} />원고 편집</button>}
            <button className="btn" aria-haspopup="dialog" disabled={running || !work || !text.trim() || draftPending}
              onClick={() => setDraftOpen(true)}><Save size={16} />초안으로 저장</button>
          </div>
        </footer>
      </section>
      <section className="surface results" aria-label="검사 결과" aria-busy={running}>
        <header className="proof-bar">
          <h2><ScanLine />검사 결과 {reviewed && <span>{findings.length}</span>}</h2>
          {findings.length > 0 && <div className="result-step">
            <button className="icon-btn" aria-label="이전 후보" disabled={!visible.length}
              onClick={() => selectFinding(visible[index <= 0 ? visible.length - 1 : index - 1])}><ChevronLeft /></button>
            <span role="status">{done} / {findings.length} 검수</span>
            <button className="icon-btn" aria-label="다음 후보" disabled={!visible.length}
              onClick={() => selectFinding(visible[(index + 1) % visible.length])}><ChevronRight /></button>
          </div>}
        </header>
        {findings.length ? <>
          <div className="filters" role="group" aria-label="검사 결과 필터">
            {filters.map(({ id, label }) => <button key={id} className={id} aria-pressed={filter === id}
              onClick={() => { setFilter(id); setChoice(undefined); if (resultList.current) resultList.current.scrollTop = 0 }}>
              {label} {id === 'all' ? findings.length : findings.filter(item => item.issue.outcome === id).length}
            </button>)}
          </div>
          <div className="finding-list" ref={resultList}>
            {visible.map(item => <IssueRow key={item.issue.id} finding={item} open={active === item}
              toggle={() => setChoice(active === item ? null : item.issue.id)}
              state={status(item.issue.id)} decide={state => decide(item.issue.id, state)}
              episodes={database.episodes} onEvidence={setEvidence} />)}
            {!visible.length && <p className="filtered-empty">이 유형의 후보가 없습니다.</p>}
          </div>
        </> : <div className="proof-empty" role="status">
          {!canInspect ? <><CircleHelp /><h3>검사할 설정이 필요합니다</h3>
            <p>대상과 직접 충돌 표현 또는 간접·의미 패턴을 등록하세요. 매니페스트에서 가져온 후보도 규칙을 입력해야 검사할 수 있습니다.</p>
            <button className="btn" onClick={() => onNavigate('lore')}>인물과 설정 열기</button></>
            : running ? <><LoaderCircle className="spin" /><h3>설정과 원고를 대조하는 중…</h3></>
            : !reviewed ? <><SquarePen /><h3>아직 검사하지 않았습니다</h3>
              <p>원고를 입력하고 검사를 실행하세요. 문장별로 관련 설정을 찾아 충돌 표현과 문맥을 대조합니다.</p>
              <button className="btn" onClick={edit}>원고 입력하기</button></>
            : <><CircleCheck /><h3>충돌 후보가 없습니다</h3>
              <p>현재 작품에 등록된 규칙에서 충돌 표현을 찾지 못했습니다.</p>
              <button className="btn" onClick={edit}>원고 편집</button></>}
        </div>}
      </section>
      {picking && <EpisodePicker episodes={database.episodes.filter(item => item.workId === workId)}
        onClose={() => setPicking(false)} onPick={item => { setPicking(false); onInspect(item) }} />}
      {draftOpen && work && <DraftDialog database={database} work={work} content={text}
        source={source ?? (isExample ? exampleEpisode : undefined)} onClose={() => setDraftOpen(false)}
        onSave={(updated, snapshot) => {
          setDatabase(updated)
          setDraft(snapshot)
          setDraftPending(true)
          setDraftOpen(false)
        }} />}
      {evidence && <Dialog title={episodeLabel(evidence)} onClose={() => setEvidence(undefined)}>
        <p className="muted">근거 회차 · {evidence.state === 'draft' ? '초안' : '정본'}</p>
        <p className="evidence-synopsis">{evidence.synopsis}</p>
        <p className="evidence-text">{evidence.content || '이 회차에는 저장된 본문이 없습니다.'}</p>
      </Dialog>}
    </div>
  )
}

const severity = { high: '높음', medium: '보통', low: '낮음' }
function IssueRow({ finding, open, toggle, state, decide, episodes, onEvidence }: {
  finding: Finding; open: boolean; toggle: () => void; state: ReviewState
  decide: (state: ReviewState) => void; episodes: Episode[]; onEvidence: (episode: Episode) => void
}) {
  const { issue, number } = finding
  const { evidence, outcome } = issue
  const contextual = outcome === 'context_required'
  const approved = contextual ? '문맥 확인' : '오류 승인'
  return <article className={'finding ' + outcome} data-current={open}>
    <h3><button className="finding-toggle" aria-expanded={open} onClick={toggle}>
      <span className="marker">{number}</span>
      <span className="sr-only">{contextual ? '문맥 필요' : '충돌 후보'}</span>
      <span className="finding-title">{evidence.subject} · {evidence.attribute}</span>
      {state !== 'pending' && <span className="decision">{state === 'approved' ? approved : '오탐'}</span>}
      {open && state === 'pending' && <span className="finding-meta">
        <span className="severity"><span className="sr-only">심각도 </span>{severity[issue.severity]}</span>
        신뢰도 {Math.round(issue.score * 100)}%
      </span>}
      <ChevronDown size={18} />
    </button></h3>
    {open && <div className="comparison">
      <blockquote>{issue.sentence}</blockquote>
      <div className="detail-meta">
        {contextual && <span>문맥 필요</span>}심각도 {severity[issue.severity]} · 신뢰도 {Math.round(issue.score * 100)}%
      </div>
      <p>{issue.explanation}</p>
      <div className="proof-canon">
        <strong><BookOpen size={18} />정본 설정</strong>
        <p>{evidence.statement || evidence.value}</p>
        {[...new Set(evidence.evidenceEpisodeIds)].map(id => {
          const episode = episodes.find(item => item.id === id)
          return episode ? <button className="source-link" key={id} onClick={() => onEvidence(episode)}>
            {episodeLabel(episode)}{episode.state === 'draft' && ' (초안)'}<ArrowUpRight size={16} />
          </button> : <small key={id}>연결된 회차를 찾을 수 없습니다 · {id}</small>
        })}
        {!evidence.evidenceEpisodeIds.length && <small>연결된 근거 회차가 없습니다.</small>}
      </div>
      <div className="decision-controls">
        <button className={'btn' + (state !== 'false_positive' ? ' primary' : '')}
          aria-pressed={state === 'approved'} onClick={() => decide('approved')}><Check size={18} />{approved}</button>
        <button className={'btn' + (state === 'false_positive' ? ' primary' : '')}
          aria-pressed={state === 'false_positive'} onClick={() => decide('false_positive')}><X size={18} />오탐 처리</button>
        {state !== 'pending' && <button className="icon-btn" aria-label="판정 취소" title="판정 취소" onClick={() => decide('pending')}><Undo2 size={18} /></button>}
      </div>
    </div>}
  </article>
}

function DraftDialog({ database, work, content, source, onClose, onSave }: {
  database: Database; work: Work; content: string; source?: Pick<Episode, 'number' | 'title'>
  onClose: () => void; onSave: (updated: Database, draft: Episode) => void
}) {
  const formId = useId()
  const [form, setForm] = useState(() => ({
    ...initialEntityForm(database, { kind: 'episode' }, work.id),
    ...source && { number: String(source.number), title: source.title },
    content,
  }))
  const [error, setError] = useState('')
  return <Dialog title="초안으로 저장" onClose={onClose}
    footer={<div className="library-save-actions">
      <button className="btn" onClick={onClose}>취소</button>
      <button className="btn primary" form={formId} type="submit"><Check size={17} />저장</button>
    </div>}>
    <form id={formId} className="library-editor" autoComplete="off" spellCheck={false} onSubmit={event => {
      event.preventDefault()
      const result = saveInspectionDraft(database, form)
      if ('error' in result) return setError(result.error)
      onSave(result.database, result.draft)
    }} onChange={() => setError('')}>
      <p className="wide muted">저장할 때마다 이 기기의 「{work.title}」에 새 비공개 초안을 추가합니다. 기존 정본과 초안은 그대로 유지됩니다.</p>
      {error && <p role="alert" className="library-form-error">{error}</p>}
      <label className="library-field"><span>회차 번호</span>
        <input type="number" required min={1} step={1} value={form.number}
          onChange={event => setForm({ ...form, number: event.target.value })} /></label>
      <label className="library-field"><span>제목</span>
        <input required value={form.title} onChange={event => setForm({ ...form, title: event.target.value })} /></label>
    </form>
  </Dialog>
}

function EpisodePicker({ episodes, onClose, onPick }: {
  episodes: Episode[]; onClose: () => void; onPick: (episode: Episode | null) => void
}) {
  const [query, setQuery] = useState('')
  const draftCounts = new Map<number, number>()
  const matches = episodes.map(item => {
    if (item.state === 'canon') return { item, label: '정본' }
    const version = (draftCounts.get(item.number) ?? 0) + 1
    draftCounts.set(item.number, version)
    return { item, label: `초안 ${version}` }
  }).filter(({ item, label }) => [episodeLabel(item), item.synopsis, item.id, label].join(' ').includes(query.trim()))
    .reverse().sort((a, b) => b.item.number - a.item.number)
  return <Dialog title="회차 불러오기" onClose={onClose}>
    <label className="episode-query"><Search size={18} />
      <input type="search" aria-label="불러올 회차 검색" placeholder="회차 번호, 제목, 개요 또는 상태" value={query}
        onChange={event => setQuery(event.target.value)} /></label>
    <div className="picker-list">
      {!query && <button className="blank-sheet" onClick={() => onPick(null)}><SquarePen size={17} />새 원고 입력</button>}
      {matches.map(({ item, label }) => <button key={item.id} onClick={() => onPick(item)}>
        <span>{episodeLabel(item)}{!item.content && <small>본문 없음 · 직접 입력</small>}</span>
        {label}<ChevronRight size={16} />
      </button>)}
      {!matches.length && <p>{episodes.length ? '검색 결과가 없습니다.' : '등록된 회차가 없습니다.'}</p>}
    </div>
  </Dialog>
}
