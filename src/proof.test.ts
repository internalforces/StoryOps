import { describe, expect, it } from 'vitest'
import { seedDatabase } from './data/seed'
import { inspectContinuity } from './lib/continuity'
import { annotate, example } from './proof'

describe('manuscript annotations', () => {
  it('orders independent reviews by their printed position within one sentence', () => {
    const issues = inspectContinuity(example, seedDatabase.lore)
    const { findings, lines } = annotate(example, issues)
    expect(findings.map(item => item.issue.evidence.subject)).toEqual(['월문', '윤슬', '남쪽 탑', '먹제비', '기억나침반'])
    expect(findings.filter(item => item.issue.outcome === 'context_required')).toHaveLength(1)
    expect(lines[2].filter(part => part.findings).map(part => part.text)).toEqual(['검은 눈', '창문을 열'])
    expect(lines[2].filter(part => part.findings).map(part => part.ending)).toEqual(['으로', '었다.'])
    const statuses = { [findings[1].issue.id]: 'approved', [findings[2].issue.id]: 'false_positive' } as const
    const next = annotate(example, inspectContinuity(example, seedDatabase.lore, statuses))
    expect(next.findings.slice(1, 3).map(item => item.issue.status)).toEqual(['approved', 'false_positive'])
  })

  it('preserves spaces, short lines, repeated phrases and overlapping candidates', () => {
    const text = '네.\n\n  월문은 한낮에 열렸다.   월문은 한낮에 열렸다.  '
    const rule = seedDatabase.lore[0]
    const issues = inspectContinuity(text, [rule, { ...rule, id: 'second' }])
    const { findings, lines } = annotate(text, issues)
    expect(findings).toHaveLength(2)
    expect(lines.map(line => line.map(part => part.text + (part.ending ?? '')).join('')).join('\n')).toBe(text)
    expect(lines.flat().filter(part => part.findings).map(part => part.findings?.length)).toEqual([2, 2])
  })
})
