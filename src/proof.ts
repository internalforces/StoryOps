import type { ContinuityIssue } from './types'
import { splitManuscript } from './lib/continuity'

export const example = [
  '비가 그친 기록관에는 엷은 물안개가 남아 있었다.',
  '월문은 한낮에 활짝 열렸다.',
  '윤슬은 검은 눈으로 남쪽 탑의 창문을 열었다.',
  '바람이 종이 냄새를 몰고 왔다.',
  '해온의 먹제비는 폭우를 뚫고 날아올랐다.',
  '그 시절 기억나침반은 항상 북쪽을 향했다.',
  '윤슬은 아무 말 없이 기록을 덮었다.',
].join('\n')

export interface Finding {
  issue: ContinuityIssue
  number: number
}

interface Annotation {
  start: number
  end: number
  findings: Finding[]
}

function locate(issue: ContinuityIssue) {
  const { sentence, explanation, evidence } = issue
  const terms = [...evidence.conflictingTerms, ...(evidence.semanticPatterns ?? [])]
  // The engine may normalize aliases and punctuation. Only mark an expression
  // when it can be located verbatim in the original, otherwise mark the sentence.
  const term = terms.find(term => explanation.startsWith('“' + term + '”'))
  const start = term ? sentence.toLowerCase().indexOf(term.toLowerCase()) : -1
  return term && start >= 0 ? { start, end: start + term.length } : { start: 0, end: sentence.length }
}

// Preserve the engine's issue identity and review deduplication. Repeated
// occurrences can point to one finding, and a span can point to several.
export function annotate(text: string, issues: ContinuityIssue[]) {
  const bySentence = new Map<string, Finding[]>()
  const findings: Finding[] = []
  const spans: Annotation[] = []
  for (const issue of issues) {
    const group = bySentence.get(issue.sentence) ?? []
    group.push({ issue, number: 0 })
    bySentence.set(issue.sentence, group)
  }
  let offset = 0
  for (const sentence of splitManuscript(text)) {
    const position = text.indexOf(sentence, offset)
    offset = position + sentence.length
    const matches = bySentence.get(sentence)
    if (!matches) continue
    const ordered = matches.map(finding => ({ ...locate(finding.issue), finding }))
      .sort((a, b) => a.start - b.start)
    for (const { finding, start, end } of ordered) {
      if (!finding.number) {
        findings.push(finding)
        finding.number = findings.length
      }
      const prior = spans.at(-1)
      if (prior && prior.end > position + start) {
        prior.end = Math.max(prior.end, position + end)
        prior.findings.push(finding)
      } else {
        spans.push({ start: position + start, end: position + end, findings: [finding] })
      }
    }
  }

  let spanIndex = 0
  offset = 0
  const lines = text.split('\n').map(line => {
    const parts: { text: string; ending?: string; findings?: Finding[] }[] = []
    let cursor = 0
    while (spans[spanIndex]?.start < offset + line.length) {
      const span = spans[spanIndex++]
      parts.push({ text: line.slice(cursor, span.start - offset) })
      // Keep a following particle or verb ending attached to its Korean stem.
      // The matched term and review ID still refer to the original rule.
      const limit = Math.min(spans[spanIndex]?.start ?? text.length, offset + line.length)
      const ending = text.slice(span.end, limit).match(/^[가-힣]*[.!?。…]*/u)?.[0] ?? ''
      parts.push({ text: text.slice(span.start, span.end), ending, findings: span.findings })
      cursor = span.end - offset + ending.length
    }
    parts.push({ text: line.slice(cursor) })
    offset += line.length + 1
    return parts
  })
  return { lines, findings }
}
