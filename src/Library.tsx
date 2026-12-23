import { useEffect, useId, useMemo, useRef, useState } from 'react'
import type { Dispatch, FormEvent, SetStateAction } from 'react'
import {
  ArrowLeft, BookOpen, Check, ChevronLeft, ChevronRight, Eye, EyeOff, FileText,
  Link2, Pencil, Plus, ScanText, Search, Trash2, Users, X,
} from 'lucide-react'
import type { Character, Database, Episode, Lore, Visibility } from './types'
import { Dialog } from './ui'
import type { EntityKind } from './ui'
import {
  deleteEntity, entityLabels, episodeLabel, episodeTitle, generateEntityId, initialEntityForm,
  loreCategories, saveEntity, validateEntityForm, workOptions,
} from './entities'
import type { EditorTarget, EntityForm } from './entities'
import './library.css'

interface LibraryProps {
  database: Database
  workId: string
  onEdit: (kind: EntityKind, id?: string) => void
  onWork: (id: string) => void
  onInspect: (episode: Episode) => void
}

const PAGE_SIZE = 12
const numberFormat = new Intl.NumberFormat('ko-KR')
const normalize = (value?: string | null) => (value ?? '').normalize('NFC').trim().toLocaleLowerCase('ko-KR')
const matches = (query: string, ...fields: Array<string | null | undefined>) => fields.some(field => normalize(field).includes(normalize(query)))

function VisibilityLabel({ visibility }: { visibility: Visibility }) {
  const Icon = visibility === 'public' ? Eye : EyeOff
  return <span className="library-visibility"><Icon size={14} aria-hidden="true" />{visibility === 'public' ? '공개' : '비공개'}</span>
}

function EpisodeStateLabel({ state }: { state: Episode['state'] }) {
  return <span className={`library-state library-state-${state}`}><i aria-hidden="true" />{state === 'canon' ? '정본' : '초안'}</span>
}

function QueryField({ value, onChange, label }: { value: string; onChange: (value: string) => void; label: string }) {
  return <label className="library-search">
    <Search size={17} aria-hidden="true" />
    <input type="search" value={value} onChange={event => onChange(event.target.value)} placeholder={label} aria-label={label} />
  </label>
}

function EmptyMessage({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return <div className="library-empty">
    <FileText size={28} strokeWidth={1.4} aria-hidden="true" />
    <strong>{title}</strong>
    <p>{children}</p>
    {action}
  </div>
}

function Pagination({ total, page, onPage, label }: { total: number; page: number; onPage: (page: number) => void; label: string }) {
  if (total <= 0) return null
  const pages = Math.ceil(total / PAGE_SIZE)
  const first = (page - 1) * PAGE_SIZE + 1
  return <div className="library-pagination" aria-label={label} role="group">
    <span>{numberFormat.format(first)}–{numberFormat.format(Math.min(total, page * PAGE_SIZE))} / 총 {numberFormat.format(total)}건</span>
    {pages > 1 && <div>
      <button className="icon-btn" type="button" disabled={page === 1} aria-label="이전 페이지" onClick={() => onPage(page - 1)}><ChevronLeft size={18} /></button>
      <span className="library-page-count">{page} / {pages}</span>
      <button className="icon-btn" type="button" disabled={page === pages} aria-label="다음 페이지" onClick={() => onPage(page + 1)}><ChevronRight size={18} /></button>
    </div>}
  </div>
}

function useMobileDetail() {
  const [detailOpen, setDetailOpen] = useState(false)
  const selectedButton = useRef<HTMLButtonElement | null>(null)
  const detailHeading = useRef<HTMLHeadingElement | null>(null)

  const showDetail = (button: HTMLButtonElement) => {
    selectedButton.current = button
    setDetailOpen(true)
  }
  const closeDetail = () => {
    setDetailOpen(false)
    requestAnimationFrame(() => selectedButton.current?.focus())
  }

  useEffect(() => {
    if (detailOpen && window.matchMedia('(max-width: 800px)').matches) {
      detailHeading.current?.focus({ preventScroll: true })
      detailHeading.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
    }
  }, [detailOpen])

  return { detailOpen, showDetail, closeDetail, detailHeading }
}

export function Library(props: LibraryProps) {
  return <WorkLibrary key={props.workId} {...props} />
}

function WorkLibrary({ database, workId, onEdit, onInspect }: LibraryProps) {
  const work = database.works.find(item => item.id === workId)
  const episodes = useMemo(() => database.episodes.filter(item => item.workId === workId)
    .sort((left, right) => right.number - left.number || (left.state === right.state ? (right.updatedAt ?? '').localeCompare(left.updatedAt ?? '') : left.state === 'draft' ? -1 : 1)), [database.episodes, workId])
  const [query, setQuery] = useState('')
  const [state, setState] = useState<'all' | Episode['state']>('all')
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const { detailOpen, showDetail, closeDetail, detailHeading } = useMobileDetail()
  const canonCount = episodes.filter(item => item.state === 'canon').length
  const results = episodes.filter(item => (state === 'all' || item.state === state) &&
    matches(query, String(item.number), `${item.number}화`, item.title, item.synopsis, item.id))
  const activePage = Math.max(1, Math.min(page, Math.ceil(results.length / PAGE_SIZE)))
  const visible = results.slice((activePage - 1) * PAGE_SIZE, activePage * PAGE_SIZE)
  const selected = visible.find(item => item.id === selectedId) ?? visible[0]

  const changeQuery = (value: string) => { setQuery(value); setPage(1) }
  const changeState = (value: typeof state) => { setState(value); setPage(1) }
  const canCreate = Boolean(workId)

  return <div className="library-workspace">
    <section className="surface library-work-strip" aria-label="선택한 작품">
      <div className="library-work-icon"><BookOpen size={25} strokeWidth={1.65} aria-hidden="true"/></div>
      <div className="library-work-summary">
        <div className="library-work-name"><h2>{work ? work.title || '작품명 미등록' : workId ? '미등록 작품' : '등록된 작품이 없습니다'}</h2>{work && <VisibilityLabel visibility={work.visibility} />}</div>
        {work?.genre && <span className="library-work-genre">{work.genre}</span>}
        <p>{work?.logline || (workId ? '작품 정보와 회차 원고를 관리하세요.' : '작품을 등록하고 첫 회차부터 기록해 보세요.')}</p>
        {workId && <code className="library-id-inline">{workId}</code>}
      </div>
      <div className="library-work-actions">
        {work && <button className="btn" onClick={() => onEdit('work', work.id)}><Pencil size={16} />작품 편집</button>}
        <button className="btn primary" onClick={() => onEdit('work')}><Plus size={18} />작품 추가</button>
      </div>
    </section>

    <div className={`library-split library-episode-split ${detailOpen ? 'library-detail-open' : ''}`}>
      <section className="surface library-index">
        <div className="library-toolbar">
          <div>
            <h2><FileText size={21} aria-hidden="true" />회차 목록 <span className="library-tally">{numberFormat.format(episodes.length)}</span></h2>
            <p>{numberFormat.format(new Set(episodes.map(item => item.number)).size)}개 회차 · {numberFormat.format(canonCount)}개 정본 · {numberFormat.format(episodes.length - canonCount)}개 초안</p>
          </div>
          <button className="btn primary" disabled={!canCreate} onClick={() => onEdit('episode')}><Plus size={17} />회차 추가</button>
        </div>
        <div className="library-index-tools">
          <QueryField value={query} onChange={changeQuery} label="회차 검색" />
          <div className="library-segment" aria-label="원고 상태 필터" role="group">
            {([
              ['all', '전체', episodes.length], ['canon', '정본', canonCount], ['draft', '초안', episodes.length - canonCount],
            ] as const).map(([value, label, count]) =>
              <button key={value} className={state === value ? 'is-selected' : ''} aria-pressed={state === value} onClick={() => changeState(value)}>{label} <span>{numberFormat.format(count)}</span></button>
            )}
          </div>
        </div>
        <div className="library-table-heading" aria-hidden="true"><span>회차</span><span>제목 / 개요</span><span>상태</span><span>공개 범위</span><span /></div>
        {visible.length > 0 ? <ul className="library-rows" aria-label="회차 검색 결과">
          {visible.map(episode => <li key={episode.id}>
            <button className={`library-episode-row ${selected?.id === episode.id ? 'library-row-active' : ''}`} aria-pressed={selected?.id === episode.id}
              onClick={event => { setSelectedId(episode.id); showDetail(event.currentTarget) }}>
              <span className="library-episode-number">{String(episode.number).padStart(2, '0')}<small>화</small></span>
              <span className="library-row-copy"><strong>{episodeTitle(episode)}</strong><span>{episode.synopsis || '개요 미등록'}</span></span>
              <EpisodeStateLabel state={episode.state} />
              <VisibilityLabel visibility={episode.visibility} />
              <ChevronRight className="library-row-chevron" size={16} aria-hidden="true" />
            </button>
          </li>)}
        </ul> : <EmptyMessage title={episodes.length ? '조건에 맞는 회차가 없습니다' : '아직 등록된 회차가 없습니다'}>
          {episodes.length ? '검색어 또는 원고 상태를 변경해 주세요.' : canCreate ? '회차 추가로 원고를 기록하세요.' : '작품을 먼저 추가해 주세요.'}
        </EmptyMessage>}
        <Pagination total={results.length} page={activePage} onPage={setPage} label="회차 목록 페이지" />
      </section>

      <aside className="surface library-detail" aria-label="선택한 회차 상세">
        <button className="btn library-mobile-back" onClick={closeDetail}><ArrowLeft size={17} />회차 목록으로</button>
        <div className="library-toolbar">
          <h2 ref={detailHeading} tabIndex={-1}><BookOpen size={20} aria-hidden="true" />회차 원고</h2>
          {selected && <button className="btn" onClick={() => onEdit('episode', selected.id)}><Pencil size={16} />회차 편집</button>}
        </div>
        {selected ? <div className="library-detail-body">
          <div className="library-detail-meta"><EpisodeStateLabel state={selected.state} /><VisibilityLabel visibility={selected.visibility} /></div>
          <h3 className="library-article-title">{episodeLabel(selected)}</h3>
          <section className="library-detail-block">
            <h4>회차 개요</h4>
            <p>{selected.synopsis || '등록된 개요가 없습니다.'}</p>
          </section>
          <section className="library-detail-block">
            <h4>본문 <span>{numberFormat.format(selected.content?.length ?? 0)}자</span></h4>
            <div className="library-manuscript">{selected.content || <span className="muted">등록된 본문이 없습니다. 회차 편집에서 원고를 입력할 수 있습니다.</span>}</div>
          </section>
          <dl className="library-definition">
            <dt>고유 ID</dt><dd><code>{selected.id}</code></dd>
            <dt>마지막 수정</dt><dd>{formatDate(selected.updatedAt)}</dd>
          </dl>
          <div className="library-detail-footer">
            <span>{selected.content?.trim() ? '이 버전의 원고로 설정을 검사합니다.' : '검사할 본문을 먼저 등록해 주세요.'}</span>
            <button className="btn primary" disabled={!selected.content?.trim()} onClick={() => onInspect(selected)}><ScanText size={17} />원고 검사</button>
          </div>
        </div> : <EmptyMessage title="선택한 회차가 없습니다">회차 목록에서 원고를 찾아 확인하세요.</EmptyMessage>}
      </aside>
    </div>
  </div>
}

function formatDate(value?: string) {
  const date = new Date(value ?? '')
  if (Number.isNaN(date.valueOf())) return value || '미등록'
  return new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

export function LoreBook(props: LibraryProps) {
  return <LoreIndex key={props.workId} {...props} />
}

function LoreIndex({ database, workId, onEdit }: LibraryProps) {
  const lore = useMemo(() => database.lore.filter(item => item.workId === workId), [database.lore, workId])
  const characters = useMemo(() => database.characters.filter(item => item.workId === workId), [database.characters, workId])
  const [tab, setTab] = useState<'lore' | 'character'>('lore')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<'all' | Lore['category']>('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const { detailOpen, showDetail, closeDetail, detailHeading } = useMobileDetail()

  const loreResults = lore.filter(item => (category === 'all' || category === item.category) &&
    matches(query, item.subject, item.attribute, item.value, item.statement, item.id, ...(item.aliases ?? []), ...(item.conflictingTerms ?? []), ...(item.semanticPatterns ?? [])))
  const characterResults = characters.filter(item => matches(query, item.name, item.role, item.description, item.id))
  const results = tab === 'lore' ? loreResults : characterResults
  const activePage = Math.max(1, Math.min(page, Math.ceil(results.length / PAGE_SIZE)))
  const visible = results.slice((activePage - 1) * PAGE_SIZE, activePage * PAGE_SIZE)
  const selected = visible.find(item => item.id === selectedId) ?? visible[0]
  const selectedLore = selected && 'category' in selected ? selected : null
  const selectedCharacter = selected && 'name' in selected ? selected : null

  const changeTab = (next: typeof tab) => { setTab(next); setQuery(''); setPage(1); setSelectedId(null) }
  const showRelatedLore = (item: Lore) => {
    setTab('lore')
    setCategory('all')
    setQuery('')
    setPage(Math.floor(lore.findIndex(record => record.id === item.id) / PAGE_SIZE) + 1)
    setSelectedId(item.id)
  }

  return <div className={`library-split library-lore-split ${detailOpen ? 'library-detail-open' : ''}`}>
    <section className="surface library-index">
      <div className="library-toolbar library-lore-toolbar">
        <h2><BookOpen size={21} aria-hidden="true" />세계관 색인</h2>
        <div className="library-add-actions">
          <button className="btn" disabled={!workId} onClick={() => onEdit('character')}><Plus size={17} />인물 추가</button>
          <button className="btn primary" disabled={!workId} onClick={() => onEdit('lore')}><Plus size={17} />설정 추가</button>
        </div>
      </div>
      <div className="library-index-tabs" role="group" aria-label="색인 유형">
        <button className={tab === 'lore' ? 'is-selected' : ''} aria-pressed={tab === 'lore'} onClick={() => changeTab('lore')}><BookOpen size={17} />설정 <span>{numberFormat.format(lore.length)}</span></button>
        <button className={tab === 'character' ? 'is-selected' : ''} aria-pressed={tab === 'character'} onClick={() => changeTab('character')}><Users size={17} />인물 <span>{numberFormat.format(characters.length)}</span></button>
      </div>
      <div className="library-index-tools">
        <QueryField value={query} onChange={value => { setQuery(value); setPage(1) }} label={tab === 'lore' ? '설정 검색' : '인물 검색'} />
        {tab === 'lore' && <div className="library-segment library-category-tabs" role="group" aria-label="설정 분류 필터">
          {(['all', ...loreCategories] as const).map(value =>
            <button className={category === value ? 'is-selected' : ''} aria-pressed={category === value} key={value} onClick={() => { setCategory(value); setPage(1) }}>{value === 'all' ? '전체' : value}</button>
          )}
        </div>}
      </div>
      {visible.length > 0 ? <ul className="library-rows" aria-label={tab === 'lore' ? '설정 검색 결과' : '인물 검색 결과'}>
        {visible.map(item => <li key={item.id}>
          <button className={`library-lore-row ${selected?.id === item.id ? 'library-row-active' : ''}`} aria-pressed={selected?.id === item.id}
            onClick={event => { setSelectedId(item.id); showDetail(event.currentTarget) }}>
            {'category' in item ? <>
              <span className="library-category-marker">{item.category}</span>
              <span className="library-row-copy"><strong>{item.subject || '대상 미등록'} · {item.attribute || '속성 미등록'}</strong><span>{item.statement || '설정 문장 미등록'}</span></span>
              <span className="library-evidence-count"><Link2 size={15} aria-hidden="true" />{item.evidenceEpisodeIds?.length ?? 0}</span>
            </> : <>
              <span className="library-category-marker library-person-marker">{item.name?.slice(0, 1) || '인물'}</span>
              <span className="library-row-copy"><strong>{item.name || '인물명 미등록'}</strong><span>{item.role || item.description || '설명 미등록'}</span></span>
            </>}
            <ChevronRight className="library-row-chevron" size={16} aria-hidden="true" />
          </button>
        </li>)}
      </ul> : <EmptyMessage title={query || category !== 'all' ? '조건에 맞는 항목이 없습니다' : tab === 'lore' ? '등록된 설정이 없습니다' : '등록된 인물이 없습니다'}
        action={!workId && <button className="btn primary" onClick={() => onEdit('work')}><Plus size={17}/>작품 추가</button>}>
        {query || category !== 'all' ? '검색어와 분류를 변경해 주세요.' : !workId ? '세계관을 등록할 작품을 먼저 만들어 주세요.' : tab === 'lore' ? '설정을 추가하고 판단 근거가 되는 회차를 연결하세요.' : '인물 추가로 등장인물과 역할을 기록하세요.'}
      </EmptyMessage>}
      <Pagination total={results.length} page={activePage} onPage={setPage} label="세계관 색인 페이지" />
    </section>
    <aside className="surface library-detail library-lore-detail" aria-label="세계관 상세">
      <button className="btn library-mobile-back" onClick={closeDetail}><ArrowLeft size={17} />색인으로</button>
      <div className="library-toolbar">
        <h2 ref={detailHeading} tabIndex={-1}>{tab === 'lore' ? <BookOpen size={20} /> : <Users size={20} />}{tab === 'lore' ? '설정 상세' : '인물 상세'}</h2>
        {selected && <button className="btn" onClick={() => onEdit(tab, selected.id)}><Pencil size={16} />{tab === 'lore' ? '설정 편집' : '인물 편집'}</button>}
      </div>
      {selectedLore ? <LoreDetail item={selectedLore} database={database} onEdit={onEdit} /> : selectedCharacter ? <CharacterDetail item={selectedCharacter} lore={lore} onLore={showRelatedLore} /> :
        <EmptyMessage title="표시할 항목이 없습니다">색인에서 항목을 찾아 확인할 수 있습니다.</EmptyMessage>}
    </aside>
  </div>
}

function LoreDetail({ item, database, onEdit }: { item: Lore; database: Database; onEdit: LibraryProps['onEdit'] }) {
  const episodeById = new Map(database.episodes.map(episode => [episode.id, episode]))
  const evidenceIds = item.evidenceEpisodeIds ?? []
  return <div className="library-detail-body library-lore-sheet">
    <div className="library-detail-meta"><span className="library-lore-kind">{item.category}</span><VisibilityLabel visibility={item.visibility} /></div>
    <h3 className="library-article-title">{item.subject || '대상 미등록'}</h3>
    <div className="library-canon-value"><span>{item.attribute || '속성 미등록'}</span><strong>{item.value || '미확정'}</strong></div>
    <blockquote className="library-canon-statement"><span><BookOpen size={18} />정본 설정</span><p>{item.statement || '설정 문장을 입력해 주세요.'}</p></blockquote>
    <section className="library-detail-block">
      <h4>검색과 판정 표현</h4>
      <dl className="library-patterns">
        <dt>별칭</dt><dd><PatternList values={item.aliases ?? []} /></dd>
        <dt>직접 충돌 표현</dt><dd><PatternList values={item.conflictingTerms ?? []} tone="warning" /></dd>
        <dt>간접·의미 패턴</dt><dd><PatternList values={item.semanticPatterns ?? []} tone="warning" /></dd>
      </dl>
    </section>
    <section className="library-detail-block">
      <h4>근거 회차 <span>{evidenceIds.length}개</span></h4>
      {evidenceIds.length > 0 ? <ul className="library-evidence-list">
        {evidenceIds.map(id => {
          const episode = episodeById.get(id)
          return <li key={id}>{episode ?
            <button onClick={() => onEdit('episode', id)}>
              <FileText size={17} aria-hidden="true"/>
              <span><strong>{episodeLabel(episode)}</strong><small>{episode.synopsis || episode.id}</small></span>
              <EpisodeStateLabel state={episode.state} />
              <ChevronRight size={16} aria-hidden="true"/>
            </button> : <div className="library-evidence-unresolved"><Link2 size={17}/><span><strong>연결된 회차가 없습니다</strong><code>{id}</code></span></div>}
          </li>
        })}
      </ul> : <p className="muted">아직 근거 회차가 연결되지 않았습니다.</p>}
    </section>
    <dl className="library-definition">
      <dt>고유 ID</dt><dd><code>{item.id}</code></dd>
    </dl>
  </div>
}

function PatternList({ values, tone }: { values: string[]; tone?: 'warning' }) {
  return values.length ? <ul className={`library-pattern-list ${tone === 'warning' ? 'library-pattern-warning' : ''}`}>
    {values.map((value, index) => <li key={`${index}-${value}`}>{value}</li>)}
  </ul> : <span className="muted">미등록</span>
}

function CharacterDetail({ item, lore, onLore }: { item: Character; lore: Lore[]; onLore: (item: Lore) => void }) {
  const related = item.name ? lore.filter(record => record.subject === item.name || record.aliases?.includes(item.name)) : []
  return <div className="library-detail-body library-character-sheet">
    <div className="library-character-heading">
      <div className="library-character-emblem" aria-hidden="true">{item.name?.slice(0, 1) || '인'}</div>
      <div><VisibilityLabel visibility={item.visibility}/><h3 className="library-article-title">{item.name || '인물명 미등록'}</h3><p>{item.role || '역할 미등록'}</p></div>
    </div>
    <section className="library-detail-block">
      <h4>인물 설명</h4>
      <p className="library-character-description">{item.description || '등록된 인물 설명이 없습니다.'}</p>
    </section>
    <section className="library-detail-block">
      <h4>관련 설정 <span>{related.length}개</span></h4>
      {related.length > 0 ? <ul className="library-evidence-list">
        {related.map(record => <li key={record.id}><button onClick={() => onLore(record)}><BookOpen size={18}/><span><strong>{record.attribute} · {record.value}</strong><small>{record.statement}</small></span><ChevronRight size={16}/></button></li>)}
      </ul> : <p className="muted">이 인물의 이름 또는 별칭으로 등록된 설정이 없습니다.</p>}
    </section>
    <dl className="library-definition"><dt>고유 ID</dt><dd><code>{item.id}</code></dd></dl>
  </div>
}

interface EditorProps {
  database: Database
  workId: string
  editor: EditorTarget
  setDatabase: Dispatch<SetStateAction<Database>>
  onClose: () => void
  onWork: (id: string) => boolean
}

export function EntityEditor({ database, workId, editor, setDatabase, onClose, onWork }: EditorProps) {
  const [form, setForm] = useState(() => initialEntityForm(database, editor, workId))
  const initialWorkId = useRef(form.workId)
  const [error, setError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const formId = useId()
  const label = entityLabels[editor.kind]
  const options = workOptions(database)
  const update = <K extends keyof EntityForm>(key: K, value: EntityForm[K]) => {
    setForm(current => ({ ...current, [key]: value }))
    setError(null)
  }
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const validation = validateEntityForm(editor.kind, form)
    if (validation) { setError(validation); return }
    const id = editor.id ?? generateEntityId(database, editor.kind, form)
    // Inserting the first registered work can change the active work even without an explicit selection.
    if (editor.kind === 'work' && !onWork(id)) return
    setDatabase(current => saveEntity(current, editor, form, id))
    if (editor.kind !== 'work' && form.workId !== workId && (!editor.id || form.workId !== initialWorkId.current)) onWork(form.workId)
    onClose()
  }
  const remove = () => {
    setDatabase(current => deleteEntity(current, editor))
    onClose()
  }

  return <Dialog title={`${label} ${editor.id ? '편집' : '추가'}`} onClose={onClose} wide={editor.kind === 'episode' || editor.kind === 'lore'}
    footer={<div className="library-editor-footer">
      {editor.id && <button className="btn danger" type="button" onClick={() => setDeleting(true)} disabled={deleting}><Trash2 size={16} />삭제</button>}
      <div className="library-save-actions"><button className="btn" onClick={onClose}>취소</button><button className="btn primary" form={formId} type="submit" disabled={deleting}><Check size={17}/>저장</button></div>
    </div>}>
    {deleting ? <div className="library-delete-confirm" role="alert">
      <strong>이 {label}{editor.kind === 'episode' ? '를' : '을'} 삭제할까요?</strong>
      <p>{editor.kind === 'work' ? '작품 정보만 삭제됩니다. 연결된 회차, 인물, 설정은 미등록 작품으로 남습니다.' : editor.kind === 'episode' ? '회차가 삭제되어도 다른 설정에 연결된 근거 ID는 보존됩니다.' : '삭제한 항목은 이 화면에서 복구할 수 없습니다.'}</p>
      <div><button className="btn" onClick={() => setDeleting(false)}>돌아가기</button><button className="btn danger" onClick={remove}>삭제 확인</button></div>
    </div> : <form className="library-editor" autoComplete="off" spellCheck={false} id={formId} onSubmit={save}>
      {editor.id && <p className="library-editor-id"><span>고유 ID</span><code>{editor.id}</code></p>}
      {error && <p className="library-form-error" role="alert">{error}</p>}
      {editor.kind !== 'work' && <label className="library-field wide"><span>연결 작품</span>
        <select required value={form.workId} onChange={event => update('workId', event.target.value)}>
          {!form.workId && <option value="">작품 선택</option>}
          {options.map(option => <option key={option.id} value={option.id}>{option.title}</option>)}
        </select>
      </label>}
      {editor.kind === 'work' && <>
        <TextField label="작품명" value={form.title} onChange={value => update('title', value)} required wide />
        <TextField label="장르" value={form.genre} onChange={value => update('genre', value)} />
        <VisibilityField value={form.visibility} onChange={value => update('visibility', value)} />
        <TextField label="한 줄 소개" value={form.logline} onChange={value => update('logline', value)} area wide />
      </>}
      {editor.kind === 'episode' && <>
        <label className="library-field"><span>회차 번호</span><input type="number" min={1} step={1} required value={form.number} onChange={event => update('number', event.target.value)} /></label>
        <label className="library-field"><span>원고 상태</span><select value={form.state} onChange={event => update('state', event.target.value as Episode['state'])}><option value="draft">초안</option><option value="canon">정본</option></select></label>
        <TextField label="제목" value={form.title} onChange={value => update('title', value)} required />
        <VisibilityField value={form.visibility} onChange={value => update('visibility', value)} />
        <TextField label="회차 개요" value={form.synopsis} onChange={value => update('synopsis', value)} area wide />
        <TextField label="본문" value={form.content} onChange={value => update('content', value)} area wide manuscript />
      </>}
      {editor.kind === 'character' && <>
        <TextField label="이름" value={form.name} onChange={value => update('name', value)} required />
        <TextField label="역할" value={form.role} onChange={value => update('role', value)} />
        <TextField label="설명" value={form.description} onChange={value => update('description', value)} area wide />
        <VisibilityField value={form.visibility} onChange={value => update('visibility', value)} />
      </>}
      {editor.kind === 'lore' && <>
        <label className="library-field"><span>분류</span><select value={form.category} onChange={event => update('category', event.target.value as Lore['category'])}>{loreCategories.map(category => <option key={category}>{category}</option>)}</select></label>
        <VisibilityField value={form.visibility} onChange={value => update('visibility', value)} />
        <TextField label="대상" value={form.subject} onChange={value => update('subject', value)} required wide />
        <TextField label="속성" value={form.attribute} onChange={value => update('attribute', value)} required />
        <TextField label="정본 값" value={form.value} onChange={value => update('value', value)} required />
        <TextField label="설정 문장" value={form.statement} onChange={value => update('statement', value)} area wide required />
        <div className="library-editor-section wide"><h3>검색 및 판정 규칙</h3><p>여러 표현은 쉼표로 구분해 입력합니다.</p></div>
        <TextField label="별칭" value={form.aliases} onChange={value => update('aliases', value)} wide />
        <TextField label="직접 충돌 표현" value={form.conflictingTerms} onChange={value => update('conflictingTerms', value)} wide />
        <TextField label="간접·의미 패턴" value={form.semanticPatterns} onChange={value => update('semanticPatterns', value)} wide />
        <EvidencePicker database={database} workId={form.workId} selected={form.evidenceEpisodeIds} onChange={value => update('evidenceEpisodeIds', value)} />
      </>}
    </form>}
  </Dialog>
}

function TextField({ label, value, onChange, wide, area, required, manuscript }: {
  label: string; value: string; onChange: (value: string) => void; wide?: boolean; area?: boolean; required?: boolean; manuscript?: boolean;
}) {
  return <label className={`library-field ${wide ? 'wide' : ''}`}>
    <span>{label}{required && <span className="library-required" aria-hidden="true"> *</span>}</span>
    {area ? <textarea className={manuscript ? 'library-manuscript-input' : ''} required={required} value={value} onChange={event => onChange(event.target.value)} rows={manuscript ? 9 : 3} />
      : <input required={required} value={value} onChange={event => onChange(event.target.value)} />}
    {manuscript && <small>{numberFormat.format(value.length)}자</small>}
  </label>
}

function VisibilityField({ value, onChange }: { value: Visibility; onChange: (value: Visibility) => void }) {
  return <label className="library-field"><span>공개 범위</span><select value={value} onChange={event => onChange(event.target.value as Visibility)}><option value="private">비공개</option><option value="public">공개</option></select></label>
}

function EvidencePicker({ database, workId, selected, onChange }: {
  database: Database; workId: string; selected: string[]; onChange: (ids: string[]) => void;
}) {
  const [query, setQuery] = useState('')
  const [manual, setManual] = useState('')
  const [allWorks, setAllWorks] = useState(false)
  const filteredEpisodes = database.episodes.filter(episode => (episode.workId === workId || allWorks) && matches(query, String(episode.number), `${episode.number}화`, episode.title, episode.id))
    .sort((left, right) => left.number - right.number || (left.state ?? '').localeCompare(right.state ?? ''))
  const episodeById = new Map(database.episodes.map(item => [item.id, item]))
  const selectedSet = new Set(selected)
  const toggle = (id: string) => onChange(selectedSet.has(id) ? selected.filter(value => value !== id) : [...selected, id])
  const addManual = () => {
    const ids = manual.split(',').map(value => value.trim()).filter(Boolean)
    if (ids.length) onChange([...new Set([...selected, ...ids])])
    setManual('')
  }

  return <fieldset className="library-evidence-picker wide">
    <legend>근거 회차 <span>{selected.length}개 연결</span></legend>
    <p>근거가 되는 회차를 고르세요. 여러 버전을 연결할 수 있습니다.</p>
    {selected.length > 0 && <ul className="library-selected-evidence">
      {selected.map(id => {
        const episode = episodeById.get(id)
        return <li key={id}><span>{episode ? `${episodeLabel(episode)} · ${episode.state === 'canon' ? '정본' : '초안'}` : id}</span><button type="button" className="icon-btn" aria-label={`근거 ${episode ? episodeLabel(episode) : id} 제거`} onClick={() => toggle(id)}><X size={15} /></button></li>
      })}
    </ul>}
    <div className="library-evidence-controls">
      <QueryField value={query} onChange={setQuery} label="근거 회차 검색" />
      <label className="library-check-label"><input type="checkbox" checked={allWorks} onChange={event => setAllWorks(event.target.checked)} />모든 작품</label>
    </div>
    <div className="library-evidence-options" aria-label="근거 회차 선택 목록" role="group">
      {filteredEpisodes.map(episode => <label key={episode.id}>
        <input type="checkbox" checked={selectedSet.has(episode.id)} onChange={() => toggle(episode.id)} />
        <span>{episodeLabel(episode)}<small>{episode.id}</small></span>
        <EpisodeStateLabel state={episode.state}/>
      </label>)}
      {!filteredEpisodes.length && <p>조건에 맞는 회차가 없습니다.</p>}
    </div>
    <details className="library-manual-evidence">
      <summary>근거 ID 직접 입력</summary>
      <div>
        <input value={manual} aria-label="근거 회차 ID" placeholder="회차 ID (쉼표로 구분)" onChange={event => setManual(event.target.value)}
          onKeyDown={event => { if (event.key === 'Enter' && !event.nativeEvent.isComposing) { event.preventDefault(); addManual() } }} />
        <button className="btn" type="button" onClick={addManual} disabled={!manual.trim()}><Plus size={16} />연결</button>
      </div>
    </details>
  </fieldset>
}
