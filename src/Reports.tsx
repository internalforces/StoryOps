import { useMemo, useRef, useState } from 'react'
import {
  ArrowDown, ArrowRight, BookOpen, Check, ChevronRight, Database as DatabaseIcon,
  FileText, Info, ListChecks, RefreshCcw, ScanSearch, ShieldCheck, X,
} from 'lucide-react'
import { episodeTitle } from './entities'
import { benchmarkCases, failureModeLabels } from './data/evaluation'
import { runEvaluation, type EvaluationMode, type EvaluationResult } from './lib/continuity'
import type { Database, Episode, EvaluationFailureMode, EvaluationOutcome } from './types'
import type { View } from './ui'
import './reports.css'

type ReportProps = { database: Database; workId: string }
type OverviewProps = ReportProps & {
  onNavigate: (view: View) => void
  onInspect: (episode: Episode) => void
  onData: () => void
}

const count = (value: number) => value.toLocaleString('ko-KR')
const percent = (value: number) => `${Math.round(value * 100)}%`
const formatDate = (value: string) => {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '날짜 미상' : date.toLocaleDateString('ko-KR')
}

export function Overview({ database, workId, onNavigate, onInspect, onData }: OverviewProps) {
  const episodes = useMemo(
    () => database.episodes.filter((episode) => !workId || episode.workId === workId),
    [database.episodes, workId],
  )
  const lore = useMemo(
    () => database.lore.filter((item) => !workId || item.workId === workId),
    [database.lore, workId],
  )
  const characters = database.characters.filter((character) => !workId || character.workId === workId)
  const work = database.works.find((item) => item.id === workId)
  const episodeCount = new Set(episodes.map((episode) => JSON.stringify([episode.workId, episode.number]))).size
  const canon = episodes.filter((episode) => episode.state === 'canon').length
  const draft = episodes.length - canon
  const readyLore = lore.filter((item) => item.conflictingTerms.length > 0 || (item.semanticPatterns?.length ?? 0) > 0).length
  const linkedLore = lore.filter((item) => item.evidenceEpisodeIds.some((id) => episodes.some((episode) => episode.id === id))).length
  const reviews = Object.values(database.reviews)
  const approved = reviews.filter((status) => status === 'approved').length
  const rejected = reviews.filter((status) => status === 'false_positive').length
  const pending = reviews.filter((status) => status === 'pending').length
  const recent = [...episodes].sort((left, right) =>
    (right.updatedAt ?? '').localeCompare(left.updatedAt ?? '') || right.number - left.number).slice(0, 5)
  const legacy = useMemo(() => runEvaluation(benchmarkCases, lore, 'rule-v1'), [lore])
  const result = useMemo(() => runEvaluation(benchmarkCases, lore, 'rule-v2', 'manuscript'), [lore])
  const source = database.source

  return (
    <div className="report-layout overview-report">
      <section className="surface overview-main" aria-labelledby="manuscript-overview-title">
        <header className="report-section-head">
          <h2 id="manuscript-overview-title"><BookOpen size={20} aria-hidden="true" />원고 현황</h2>
          <button className="btn primary" onClick={() => onNavigate('continuity')}>
            <ScanSearch size={17} aria-hidden="true" /> 새 원고 검사하기
          </button>
        </header>

        <div className="overview-work">
          <div>
            <h3>{work?.title ?? '전체 작품'}</h3>
            {work?.logline && <p className="report-muted">{work.logline}</p>}
          </div>
          <button className="report-link" onClick={() => onNavigate('content')}>작품 관리 <ArrowRight size={15} aria-hidden="true" /></button>
        </div>

        <div className="manuscript-totals">
          <div><span>보관 중인 작품</span><strong>{count(database.works.length)}<small>편</small></strong></div>
          <div><span>회차</span><strong>{count(episodeCount)}<small>화</small></strong></div>
          <div><span>회차 버전</span><strong>{count(episodes.length)}<small>개</small></strong></div>
        </div>
        <div className="overview-version-labels">
          <span><i className="report-swatch canon" /> 정본 <b>{count(canon)}</b></span>
          <span><i className="report-swatch draft" /> 초안 <b>{count(draft)}</b></span>
        </div>
        <div className="version-distribution" role="img" aria-label={`정본 ${canon}개, 초안 ${draft}개`}>
          {canon > 0 && <span className="canon" style={{ flexGrow: canon }}/>}
          {draft > 0 && <span className="draft" style={{ flexGrow: draft }}/>}
        </div>

        <header className="report-section-head recent-head">
          <h2 id="recent-episode-title"><FileText size={19} aria-hidden="true" />최근 회차</h2>
          <button className="report-link" onClick={() => onNavigate('content')}>전체 회차 보기 <ChevronRight size={16} aria-hidden="true" /></button>
        </header>
        {recent.length > 0 ? <ol className="recent-episode-list" aria-labelledby="recent-episode-title">
          {recent.map((episode) => (
            <li key={episode.id}>
              <span className="recent-episode-number">{String(episode.number).padStart(2, '0')}<small>화</small></span>
              <div className="recent-episode-description">
                <strong>{episodeTitle(episode)}</strong>
                <p>{episode.synopsis || '개요 미등록'}</p>
              </div>
              <span className={`report-state ${episode.state}`}>{episode.state === 'canon' ? '정본' : '초안'}</span>
              <button className="report-inspect-button" aria-label={`${episode.number}화 ${episodeTitle(episode)} 검사하기`} title="이 회차 검사하기" onClick={() => onInspect(episode)}>
                <ScanSearch size={18} aria-hidden="true" /><span>검사</span>
              </button>
            </li>
          ))}
        </ol> : <div className="report-empty">
          <p>아직 회차가 없습니다.</p>
          <button className="btn" onClick={() => onNavigate('content')}>첫 회차 등록하기</button>
        </div>}
      </section>

      <aside className="surface overview-notes" aria-label="설정과 검사 상태">
        <section>
          <header className="report-section-head">
            <h2><BookOpen size={19} aria-hidden="true" />세계관 설정</h2>
            <button className="report-link" onClick={() => onNavigate('lore')}>관리 <ChevronRight size={15} aria-hidden="true" /></button>
          </header>
          <dl className="report-definition-list">
            <div><dt>인물</dt><dd>{count(characters.length)}명</dd></div>
            <div><dt>등록 설정</dt><dd>{count(lore.length)}개</dd></div>
            <div><dt>검사 표현 등록</dt><dd>{count(readyLore)} / {count(lore.length)}</dd></div>
            <div><dt>근거 회차 연결</dt><dd>{count(linkedLore)} / {count(lore.length)}</dd></div>
          </dl>
          {readyLore === 0 && <p className="report-note"><Info size={16} aria-hidden="true" />설정별 충돌 표현을 등록해야 후보를 검사할 수 있습니다.</p>}
        </section>

        <section>
          <header className="report-section-head">
            <h2><ListChecks size={19} aria-hidden="true" />검수 기록</h2>
            <span className="report-caption">전체 작품</span>
          </header>
          <dl className="report-definition-list">
            <div className="definition-total"><dt>저장된 기록</dt><dd>{count(reviews.length)}건</dd></div>
            <div><dt><i className="report-swatch approved" />승인 · 문맥 확인</dt><dd>{count(approved)}건</dd></div>
            <div><dt><i className="report-swatch neutral" />오탐 처리</dt><dd>{count(rejected)}건</dd></div>
            {pending > 0 && <div><dt><i className="report-swatch draft" />검토 대기 (저장 기록)</dt><dd>{count(pending)}건</dd></div>}
          </dl>
        </section>

        <section>
          <header className="report-section-head">
            <h2>검사 엔진 평가</h2>
            <button className="report-link" onClick={() => onNavigate('evaluation')}>리포트 <ChevronRight size={15} aria-hidden="true" /></button>
          </header>
          <div className="overview-engine-comparison">
            <div><span>rule-v1</span><strong>{legacy.passed}<small> / {legacy.total}</small></strong></div>
            <ArrowRight size={19} aria-hidden="true" />
            <div><span>rule-v2</span><strong>{result.passed}<small> / {result.total}</small></strong></div>
          </div>
          <p className="report-caption">원고 검사 조건 · 선택한 작품의 설정으로 통과한 합성 사례 수</p>
        </section>
      </aside>

      <section className="surface overview-source" aria-labelledby="source-overview-title">
        <header className="report-section-head">
          <div>
            <h2 id="source-overview-title"><DatabaseIcon size={20} aria-hidden="true" />원고 처리 현황</h2>
            <p className="report-caption">가져오기 시점의 기록 · {source.label}</p>
          </div>
          <button className="btn" onClick={onData}><DatabaseIcon size={16} aria-hidden="true" /> 데이터 관리</button>
        </header>
        <ol className="report-processing">
          <li>
            <span className="process-marker"><Check size={16} aria-hidden="true" /></span>
            <div><strong>분류 결과</strong><p>{count(source.uniqueEpisodes)}화 · {source.integrityWarnings === undefined ? '경고 기록 없음' : `경고 ${count(source.integrityWarnings)}건`}</p></div>
          </li>
          <li>
            <span className="process-marker"><Check size={16} aria-hidden="true" /></span>
            <div><strong>회차별 정리</strong><p>{count(source.episodeVersions)}개 버전 · 안정 ID</p></div>
          </li>
          <li>
            <span className="process-marker"><BookOpen size={15} aria-hidden="true" /></span>
            <div><strong>설정 연결</strong><p>{source.loreCandidates === undefined ? `현재 설정 ${count(database.lore.length)}개` : `${count(source.loreCandidates)}개 후보`}</p></div>
          </li>
          <li>
            <span className="process-marker"><ShieldCheck size={16} aria-hidden="true" /></span>
            <div><strong>사용자 검수</strong><p>기기에 저장 {count(approved + rejected)}건</p></div>
          </li>
        </ol>
        <div className="source-metadata">
          <span>참고 문서 <b>{count(source.referenceDocuments)}개</b></span>
          <span>인물 자료 <b>{count(source.characterAssets)}개</b></span>
          <span>가져온 날짜 <b>{formatDate(source.importedAt)}</b></span>
          {source.processingMs !== undefined && <span>생성 처리 시간 <b>{source.processingMs.toFixed(2)}ms</b></span>}
        </div>
      </section>
    </div>
  )
}

type Metric = {
  label: string
  hint: string
  value: (result: EvaluationResult) => string
}

const metrics: Metric[] = [
  { label: '전체 통과율', hint: '기대 판정과 일치한 사례 비율', value: (result) => percent(result.passRate) },
  { label: '충돌 재현율', hint: '기대 충돌 중 후보로 탐지한 비율', value: (result) => percent(result.recall) },
  { label: '충돌 오탐', hint: '정상 문장을 충돌 후보로 탐지', value: (result) => `${count(result.falsePositive)}건` },
  { label: '충돌 누락', hint: '충돌 문장을 탐지하지 못함', value: (result) => `${count(result.falseNegative)}건` },
  { label: '문맥 식별', hint: '문맥 필요 문장을 올바르게 분리', value: (result) => `${result.contextIdentified} / ${result.contextRequired}건` },
  { label: '문맥 미처리', hint: '문맥 필요 문장을 다르게 예측', value: (result) => `${count(result.contextRequired - result.contextIdentified)}건` },
  { label: '검색 Hit@5', hint: '기대 설정을 상위 5개 안에서 검색', value: (result) => percent(result.retrievalHitRate) },
  { label: 'MRR', hint: '기대 설정 순위의 역수 평균', value: (result) => result.meanReciprocalRank.toFixed(3) },
  { label: '실행 시간', hint: '전체 평가 1회에 걸린 시간', value: (result) => `${result.latencyMs.toFixed(2)}ms` },
  { label: '평가 비용', hint: '외부 API 사용 비용 (USD)', value: (result) => `$${result.estimatedCostUsd.toFixed(4)}` },
]

const outcomeLabels: Record<EvaluationOutcome, string> = {
  conflict: '충돌',
  consistent: '정상',
  context_required: '문맥 필요',
}

function Outcome({ outcome }: { outcome: EvaluationOutcome }) {
  return <span className={`eval-outcome ${outcome}`}><i />{outcomeLabels[outcome]}</span>
}

function Prediction({ row }: { row: EvaluationResult['rows'][number] }) {
  return (
    <div className="eval-prediction">
      <Outcome outcome={row.predictedOutcome} />
      <span className={`prediction-detail ${row.passed ? 'correct' : 'incorrect'}`}>
        {row.passed ? <Check size={13} aria-hidden="true" /> : <X size={13} aria-hidden="true" />}
        {row.passed ? '일치' : '불일치'}
        {row.retrievedRank !== null && <span> · 검색 {row.retrievedRank}위</span>}
        {row.retrievedRank === null && <span> · {row.expectedLoreId ? '순위 밖' : '기준 없음'}</span>}
      </span>
    </div>
  )
}

function PassBar({ result, version }: { result: EvaluationResult; version: 'v1' | 'v2' }) {
  return <div className="eval-engine-bar">
    <span className={`engine-label ${version}`}>{result.engineId}</span>
    <div className="eval-bar-track" role="img" aria-label={`${result.engineId}, ${result.passed}건 통과, ${result.total - result.passed}건 실패`}>
      <span className={version} style={{ width: percent(result.passRate) }} />
    </div>
    <strong>{result.passed}<small> / {result.total}</small></strong>
  </div>
}

const modeLabels = { manuscript: '원고 검사', annotated: '문맥 제공' } as const

export function Evaluation({ database, workId }: ReportProps) {
  const [runId, setRunId] = useState(0)
  const [mode, setMode] = useState<EvaluationMode>('manuscript')
  const [filter, setFilter] = useState<'all' | EvaluationFailureMode>('all')
  const [failuresOnly, setFailuresOnly] = useState(false)
  const casesHeading = useRef<HTMLHeadingElement>(null)
  const lore = useMemo(
    () => database.lore.filter((item) => !workId || item.workId === workId),
    [database.lore, workId],
  )
  const evaluation = useMemo(() => {
    const legacy = runEvaluation(benchmarkCases, lore, 'rule-v1')
    const manuscript = runEvaluation(benchmarkCases, lore, 'rule-v2', 'manuscript')
    const annotated = runEvaluation(benchmarkCases, lore, 'rule-v2', 'annotated')
    return { legacy, manuscript, annotated }
  // Re-run both engines on demand, even when the settings did not change.
  }, [lore, runId])
  const { legacy } = evaluation
  const result = evaluation[mode]
  const work = database.works.find((item) => item.id === workId)
  const expectedLoreIds = new Set(benchmarkCases.flatMap((testCase) => testCase.expectedLoreId ?? []))
  const missingLoreCount = [...expectedLoreIds].filter((id) => !lore.some((item) => item.id === id)).length
  const visibleRows = result.rows.filter((row) =>
    (filter === 'all' || row.failureMode === filter) && (!failuresOnly || !row.passed),
  )
  const legacyRows = new Map(legacy.rows.map((row) => [row.id, row]))
  const legacyCategories = new Map(legacy.categories.map((category) => [category.failureMode, category]))

  return (
    <div className="report-layout evaluation-report">
      <section className="surface eval-comparison" aria-labelledby="engine-comparison-title">
        <header className="report-section-head">
          <div>
            <h2 id="engine-comparison-title">엔진 비교</h2>
            <p className="report-caption">공개 합성 회귀 테스트 · {result.categories.length}개 유형 · {result.total}건</p>
          </div>
          <button className="btn primary" onClick={() => setRunId((id) => id + 1)}>
            <RefreshCcw size={17} aria-hidden="true" /> 평가 다시 실행
          </button>
        </header>
        <div className="eval-modes" role="group" aria-label="rule-v2 평가 조건">
          {(['manuscript', 'annotated'] as const).map(input =>
            <button key={input} className="btn" aria-pressed={mode === input} onClick={() => setMode(input)}>
              {modeLabels[input]} <span>{evaluation[input].passed}/{evaluation[input].total}</span>
            </button>
          )}
        </div>
        <div className="evaluation-context">
          <Info size={18} aria-hidden="true" />
          <div>
            <strong>{work?.title ?? '전체 작품'} · 설정 {count(lore.length)}개 사용</strong>
            <p aria-live="polite">{mode === 'manuscript'
              ? '검사창처럼 문장에서 문맥을 추론하고 작품에 등록한 별칭만 사용합니다.'
              : 'rule-v2에 사례별 시점, 발화 유형, 기억 신뢰도와 별칭을 추가로 제공합니다.'}</p>
            <p>합성 사례의 결과로 실제 작품의 정확도를 추정할 수 없습니다.</p>
            {missingLoreCount > 0 && <p className="evaluation-warning" role="status">이 작품에는 평가셋이 참조하는 설정 {missingLoreCount}개가 없습니다. 결과 해석에 주의하세요.</p>}
          </div>
        </div>
        <div className="eval-overall-pass" aria-live="polite">
          <h3>전체 통과 결과 · {modeLabels[mode]}</h3>
          <PassBar result={legacy} version="v1" />
          <PassBar result={result} version="v2" />
          {runId > 0 && <p className="report-caption">평가 재실행 완료 · {runId}회</p>}
        </div>
        <table className="eval-metrics-table">
          <caption className="sr-only">rule-v1과 rule-v2 평가 지표 비교</caption>
          <thead><tr><th scope="col">평가 지표</th><th scope="col">rule-v1</th><th scope="col">rule-v2</th></tr></thead>
          <tbody>{metrics.map((metric) => (
            <tr key={metric.label}>
              <th scope="row"><span>{metric.label}</span><small>{metric.hint}</small></th>
              <td>{metric.value(legacy)}</td><td className="v2-metric">{metric.value(result)}</td>
            </tr>
          ))}</tbody>
        </table>
      </section>
      <section className="surface eval-types" aria-labelledby="category-title">
        <header className="report-section-head">
          <div>
            <h2 id="category-title">유형별 통과 결과</h2>
            <p className="report-caption">유형을 선택하면 아래 문장별 결과를 볼 수 있습니다.</p>
          </div>
          <div className="eval-legend"><span><i className="report-swatch v1" />rule-v1</span><span><i className="report-swatch v2" />rule-v2</span></div>
        </header>
        <ol className="eval-category-list">
          {result.categories.map((category) => {
            const old = legacyCategories.get(category.failureMode)!
            return <li key={category.failureMode}>
              <button
                type="button"
                className={`eval-category-link ${filter === category.failureMode ? 'chosen' : ''}`}
                onClick={() => {
                  setFilter(category.failureMode)
                  setFailuresOnly(false)
                  casesHeading.current?.focus({ preventScroll: true })
                  casesHeading.current?.closest('section')?.scrollIntoView({ block: 'start' })
                }}
              >
                <span className="eval-category-title"><strong>{failureModeLabels[category.failureMode]}</strong><ArrowDown size={15} aria-hidden="true" /></span>
                <span className="eval-category-bars">
                  <span className="eval-bar-track" aria-hidden="true"><i className="v1" style={{ width: percent(old.passRate) }} /></span>
                  <span><span className="sr-only">rule-v1 통과 </span>{old.passed}/{old.total}</span>
                  <span className="eval-bar-track" aria-hidden="true"><i className="v2" style={{ width: percent(category.passRate) }} /></span>
                  <b><span className="sr-only">rule-v2 통과 </span>{category.passed}/{category.total}</b>
                </span>
                <span className="eval-category-errors">오탐 {old.falsePositive} → {category.falsePositive} · 누락 {old.falseNegative} → {category.falseNegative} · 문맥 미처리 {old.contextMisses} → {category.contextMisses}</span>
              </button>
            </li>
          })}
        </ol>
        <p className="eval-method-note">rule-v2는 시간축, 화자, 기억 신뢰도를 판정에 반영하며 별칭과 간접 표현을 설정 검색에 사용합니다.</p>
      </section>
      <section className="surface eval-cases" id="evaluation-cases" aria-labelledby="case-title">
        <header className="report-section-head">
          <div>
            <h2 ref={casesHeading} id="case-title" tabIndex={-1}>문장별 결과 <span className="case-count">{visibleRows.length}건</span></h2>
            <p className="report-caption">{modeLabels[mode]} 조건에서 기대 판정과 두 엔진의 예측을 대조합니다.</p>
          </div>
          <div className="eval-case-controls">
            <label className="failures-filter"><input type="checkbox" checked={failuresOnly} onChange={(event) => setFailuresOnly(event.target.checked)} /> v2 불일치만</label>
            <label className="eval-select"><span className="sr-only">평가 유형 필터</span>
              <select value={filter} onChange={(event) => setFilter(event.target.value as 'all' | EvaluationFailureMode)}>
                <option value="all">전체 유형</option>
                {Object.entries(failureModeLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
          </div>
        </header>
        <table className="eval-cases-table" role="table">
          <caption className="sr-only">평가 문장별 기대 판정과 실제 예측</caption>
          <thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">평가 사례 · 문장</th><th scope="col" role="columnheader">기대 판정</th><th scope="col" role="columnheader">rule-v1 예측</th><th scope="col" role="columnheader">rule-v2 예측</th></tr></thead>
          <tbody role="rowgroup">{visibleRows.map((row) => {
            const oldRow = legacyRows.get(row.id)!
            return <tr key={row.id} role="row">
              <th scope="row" role="rowheader">
                <span className="case-label">{row.label}<span>{row.id}</span></span>
                <p>{row.sentence}</p>
              </th>
              <td role="cell" data-label="기대 판정"><Outcome outcome={row.expectedOutcome}/></td>
              <td role="cell" data-label="rule-v1"><Prediction row={oldRow}/></td>
              <td role="cell" data-label="rule-v2"><Prediction row={row}/></td>
            </tr>
          })}</tbody>
        </table>
        {visibleRows.length === 0 && <div className="report-empty">
          <Check size={22} aria-hidden="true" /><p>선택한 조건에 해당하는 불일치 문장이 없습니다.</p>
          <button className="btn" onClick={() => { setFailuresOnly(false); setFilter('all') }}>전체 결과 보기</button>
        </div>}
      </section>
    </div>
  )
}
