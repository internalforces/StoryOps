import { describe, expect, it } from 'vitest'
import { benchmarkCases } from '../data/evaluation'
import { seedDatabase } from '../data/seed'
import { inferContext, inspectContinuity, runEvaluation, searchLore, splitManuscript } from './continuity'

describe('continuity engine', () => {
  it('splits a manuscript into reviewable sentences', () => {
    expect(splitManuscript('첫 문장이다.\n둘째 문장이다.')).toHaveLength(2)
  })

  it('retrieves the relevant setting with its evidence', () => {
    const [result] = searchLore('월문이 한낮에 열렸다.', seedDatabase.lore)
    expect(result.lore.id).toBe('lore-moon-gate-time')
    expect(result.lore.evidenceEpisodeIds[0]).toBe('twilight-archive-ep-0002-canon')
  })

  it('returns structured conflicts and preserves review state', () => {
    const [issue] = inspectContinuity('월문은 한낮에 활짝 열렸다.', seedDatabase.lore)
    expect(issue.evidence.value).toBe('자정')
    const [reviewed] = inspectContinuity('월문은 한낮에 활짝 열렸다.', seedDatabase.lore, { [issue.id]: 'false_positive' })
    expect(reviewed.status).toBe('false_positive')
  })

  it('improves the same regression suite without rewriting the v1 baseline', () => {
    const legacy = runEvaluation(benchmarkCases, seedDatabase.lore, 'rule-v1')
    const result = runEvaluation(benchmarkCases, seedDatabase.lore, 'rule-v2')
    expect(legacy.passed).toBe(14)
    expect(legacy.contextIdentified).toBe(0)
    expect(result.total).toBe(70)
    expect(result.passed).toBe(70)
    expect(result.contextIdentified).toBe(30)
    expect(result.falsePositive).toBe(0)
    expect(result.falseNegative).toBe(0)
  })

  it('resolves aliases before judging a conflict', () => {
    const [issue] = inspectContinuity('달의 문은 한낮에 열렸다.', seedDatabase.lore)
    expect(issue.evidence.id).toBe('lore-moon-gate-time')
    expect(issue.outcome).toBe('conflict')
  })

  it('does not supply the annotated timeline when evaluating manuscript input', () => {
    const example = { ...benchmarkCases[0], context: { ...benchmarkCases[0].context, timeline: 'past' as const } }
    const annotated = runEvaluation([example], seedDatabase.lore, 'rule-v2', 'annotated')
    const manuscript = runEvaluation([example], seedDatabase.lore, 'rule-v2', 'manuscript')
    expect(annotated.rows[0].predictedOutcome).toBe('context_required')
    expect(manuscript.rows[0].predictedOutcome).toBe('conflict')
    expect(manuscript.passed).toBe(1)
  })

  it('uses only registered aliases for both manuscript search and judgment', () => {
    const example = { ...benchmarkCases[0], aliases: ['호박성'], sentence: '호박성은 한낮에 열렸다.' }
    const normal = { ...example, id: 'no-match', sentence: '호박성', expectedOutcome: 'consistent' as const }
    const gate = [seedDatabase.lore[0]]
    const annotated = runEvaluation([example, normal], gate, 'rule-v2', 'annotated')
    const manuscript = runEvaluation([example, normal], gate, 'rule-v2', 'manuscript')
    expect(annotated.rows[0].predictedOutcome).toBe('conflict')
    expect(manuscript.rows[0].predictedOutcome).toBe('consistent')
    expect(annotated.rows[1].retrievedRank).toBe(1)
    expect(manuscript.rows[1].retrievedRank).toBeNull()
    expect(manuscript.categories[0].falseNegative).toBe(1)
  })

  it('routes deceptive and uncertain statements to context review', () => {
    expect(inferContext('경비병은 일부러 거짓말했다.').reliability).toBe('deceptive')
    const [issue] = inspectContinuity('사기꾼은 기억나침반이 항상 북쪽을 향한다고 말했다.', seedDatabase.lore)
    expect(issue.outcome).toBe('context_required')
    expect(issue.contextReason).toContain('거짓말')
  })

  it('does not flag a stated transition as a current continuity error', () => {
    expect(inspectContinuity('봉인이 바뀌기 전 월문은 한낮에 열렸다.', seedDatabase.lore)).toHaveLength(0)
  })

  it('carries an explicit flashback cue into the following sentence', () => {
    const issues = inspectContinuity('그는 과거를 떠올렸다. 그 시절 월문은 한낮에 열렸다.', seedDatabase.lore)
    expect(issues[0].outcome).toBe('context_required')
  })

  it.each([
    '오전 회의가 끝났다. 월문은 한낮에 열렸다.',
    '잠시 동안 월문은 한낮에 열렸다.',
    '작전 회의가 끝난 뒤 월문은 한낮에 열렸다.',
    '봉인이 바뀌었다. 월문은 한낮에 열렸다.',
    '눈을 감기 전 윤슬의 검은 눈이 빛났다.',
  ])('does not suppress an unrelated conflict in %s', (text) => {
    expect(inspectContinuity(text, seedDatabase.lore).map(issue => issue.outcome)).toEqual(['conflict'])
  })

  it.each([
    ['옛 그림에는 윤슬의 푸른 눈이 그려져 있었다.', 'past'],
    ['예전 월문은 한낮에 열렸다.', 'past'],
    ['십 년 전 월문은 아침에 열렸다.', 'past'],
    ['병사는 진실을 숨기며 월문이 아침에 열린다고 말했다.', 'deceptive'],
    ['한 명은 월문이 아침에 열렸다고 했지만 다른 이는 자정이라고 했다.', 'uncertain'],
    ['그는 월문이 한낮에 열렸다 했다가 기억이 흐려졌다고 말을 바꿨다.', 'uncertain'],
  ])('recognizes a review cue without annotations in %s', (text, cue) => {
    const context = inferContext(text)
    expect(cue === 'past' ? context.timeline : context.reliability).toBe(cue)
    expect(inspectContinuity(text, seedDatabase.lore)[0]?.outcome).toBe('context_required')
  })

  it('separates changes from flashbacks and conflicting testimony in the public manuscripts', () => {
    const errors = benchmarkCases.filter(item => {
      const [issue] = inspectContinuity(item.sentence, seedDatabase.lore)
      return (issue?.outcome ?? 'consistent') !== item.expectedOutcome ||
        (issue && issue.evidence.id !== item.expectedLoreId)
    })
    expect(errors.map(item => item.id)).toEqual([])
  })
})
