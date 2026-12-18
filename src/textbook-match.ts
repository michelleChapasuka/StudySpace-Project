import type { Row } from './data'

export type TextbookSection = {
  title: string
  path: string
  page: number
  kind: 'section' | 'page'
  text?: string
}

export type SectionMatch = { section: TextbookSection; matched: string[]; confidence: 'Strong' | 'Possible'; score: number }
export type ReadingContext = { programme: 'refresher' | 'school'; levelLabel: string; week: number; topics: Row[] }
export type MatchableBook = { id: string; title: string; subject: string; sections: TextbookSection[] }
export type ReadingFit = 'Now' | 'Check' | 'Later'
export type SectionLevel = 'Introductory' | 'Developing' | 'Advanced' | 'Unclear'
export type ReadingChoice<T extends MatchableBook> = { book: T; match: SectionMatch; fit: ReadingFit; level: SectionLevel; reason: string; score: number }

const ignored = new Set([
  'and', 'the', 'for', 'from', 'with', 'into', 'using', 'through', 'about', 'their', 'these',
  'chapter', 'section', 'part', 'unit', 'page', 'introduction', 'overview', 'review', 'summary',
  'practice', 'application', 'applications', 'problem', 'problems', 'assessment', 'preparation',
  'final', 'basic', 'basics', 'advanced', 'high', 'school', 'science', 'scientific', 'concept', 'concepts',
  'mathematics', 'mathematic', 'maths', 'physics', 'physic', 'chemistry', 'biology'
])
const aliases: Record<string, string> = {
  indices: 'exponent', index: 'exponent', powers: 'exponent', exponent: 'exponent',
  factorisation: 'factor', factorization: 'factor', factoring: 'factor', factors: 'factor',
  radicals: 'root', roots: 'root',
  simultaneous: 'system', systems: 'system',
  graphs: 'graph', graphical: 'graph',
  equations: 'equation', inequalities: 'inequality',
  functions: 'function',
  derivatives: 'derivative', differentiation: 'derivative',
  integration: 'integral', integrals: 'integral',
  trigonometric: 'trigonometry',
  percentages: 'percent', percentage: 'percent',
  decimals: 'decimal', fractions: 'fraction',
  units: 'unit', measurements: 'measurement',
  atoms: 'atom', atomic: 'atom',
  molecules: 'molecule', molecular: 'molecule',
  organisms: 'organism', organelles: 'organelle', cells: 'cell',
  genes: 'gene', genetics: 'genetic',
  reactions: 'reaction',
  moles: 'mole', molar: 'mole'
}

function words(value: string): string[] {
  const words = value.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g, '').match(/[a-z][a-z0-9]+/g) || []
  return words.map(word => aliases[word] || (word.endsWith('s') && word.length > 4 && !word.endsWith('ss') ? word.slice(0, -1) : word)).filter(word => word.length > 2 && !ignored.has(word))
}

export function textbookTerms(value: string): string[] {
  return [...new Set(words(value))]
}

export function recommendTextbookSections(sections: TextbookSection[], topic: Row, limit = 3): SectionMatch[] {
  const wanted = textbookTerms(topic.title)
  if (!wanted.length) return []

  const matches = sections.flatMap(section => {
    if (/^(?:table of )?contents$|^index$|^preface$|^glossary$|^answer key$/i.test(section.title)) return []
    const titleTerms = new Set(textbookTerms(section.title))
    const pathTerms = new Set(textbookTerms(section.path))
    const textTerms = new Set(textbookTerms(section.text || ''))
    const inTitle = wanted.filter(word => titleTerms.has(word))
    const inPath = wanted.filter(word => !titleTerms.has(word) && pathTerms.has(word))
    const inText = wanted.filter(word => !titleTerms.has(word) && !pathTerms.has(word) && textTerms.has(word))
    const matched = [...inTitle, ...inPath, ...inText]
    if (!matched.length || (section.kind === 'page' && wanted.length > 1 && matched.length < 2)) return []
    const pageWords = section.kind === 'page' ? words(section.text || '') : []
    const frequency = section.kind === 'page' ? matched.reduce((sum, word) => sum + Math.min(4, pageWords.filter(item => item === word).length), 0) : 0
    const score = inTitle.length * 12 + inPath.length * 4 + inText.length * (section.kind === 'page' ? 3 : 2) + matched.length / wanted.length * 4 + frequency
    return [{ section, matched, score, confidence: matched.length >= 2 || wanted.length === 1 ? 'Strong' as const : 'Possible' as const }]
  })

  const chosen: SectionMatch[] = []
  for (const match of matches.sort((a, b) => b.score - a.score || a.section.page - b.section.page)) {
    if (chosen.some(item => item.section.page === match.section.page && item.section.path === match.section.path)) continue
    if (match.section.kind === 'page' && chosen.some(item => item.section.kind === 'page' && Math.abs(item.section.page - match.section.page) < 3)) continue
    chosen.push(match)
    if (chosen.length === limit) break
  }
  return chosen
}

export function readingLevelLabel(context: ReadingContext): string {
  if (context.programme === 'school') return context.levelLabel || 'School programme'
  const phase = Math.min(5, Math.floor((Math.max(1, context.week) - 1) / 4))
  return ['Foundations', 'Core knowledge', 'Intermediate', 'Advanced high school', 'University preparation', 'Consolidation'][phase]
}

function readingStage(context: ReadingContext): number {
  if (context.programme === 'refresher') return Math.min(5, Math.ceil(Math.max(1, context.week) / 4))
  const label = context.levelLabel.toLowerCase()
  if (/\bjss\b/.test(label)) return 1
  if (/\bsss\s*[123]/.test(label)) return /\bsss\s*3/.test(label) ? 3 : 2
  if (/\b(?:as|a) level\b/.test(label)) return 4
  const number = Number(label.match(/\d+/)?.[0])
  if (!number) return 3
  if (/^s[1-6]$/i.test(context.levelLabel.trim())) return number <= 3 ? 1 : number <= 5 ? 2 : 3
  return number <= 9 ? 1 : number === 10 ? 2 : number <= 12 ? 3 : 4
}

function futureSignals(section: TextbookSection, topic: Row, context: ReadingContext): {heading: Row | null; text: Row | null} {
  const introduced = new Set(context.topics.filter(item => item.subject === topic.subject && Number(item.week) <= context.week).flatMap(item => textbookTerms(item.title)))
  const heading = new Set(textbookTerms(section.title))
  const body = new Set(textbookTerms(section.text || ''))
  const normalizedBody = (section.text || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ')
  const candidates = context.topics.filter(item => item.subject === topic.subject && Number(item.week) > context.week).map(item => {
    const novel = textbookTerms(item.title).filter(word => !introduced.has(word))
    const headingHits = novel.filter(word => heading.has(word)).length
    const bodyHits = novel.filter(word => body.has(word)).length
    const phrase = item.title.toLowerCase().replace(/^introduction to\s+/, '').replace(/[^a-z0-9]+/g, ' ').trim()
    return {topic: item, headingHits, textHits: bodyHits >= 2 || (phrase.split(' ').length >= 2 && normalizedBody.includes(phrase)) ? bodyHits + 1 : 0}
  }).sort((a, b) => b.headingHits - a.headingHits || b.textHits - a.textHits || Number(a.topic.week) - Number(b.topic.week))
  return {heading: candidates.find(item => item.headingHits > 0)?.topic || null, text: candidates.find(item => item.textHits > 0)?.topic || null}
}

function advancedSignals(section: TextbookSection, topic: Row, stage: number): {heading: string | null; text: string | null} {
  const heading = section.title.toLowerCase()
  const body = (section.text || '').toLowerCase()
  const current = topic.title.toLowerCase()
  const cues: [RegExp, number, string][] = [
    [/\b(graduate|postgraduate|multivariable|tensor|eigenvalue|lagrangian|hamiltonian|quantum field|proteomics|transcriptomics)\b/i, 6, 'specialist university concepts'],
    [/\b(calculus|derivatives?|differentiation|integrals?|integration|differential equations?|quantum|relativity)\b/i, 4, 'later-stage concepts'],
    [/\badvanced\b/i, 5, 'advanced material']
  ]
  const relevant = cues.filter(([pattern, minimum]) => stage < minimum && !pattern.test(current))
  return {
    heading: relevant.find(([pattern]) => pattern.test(heading))?.[2] || null,
    text: relevant.find(([pattern]) => pattern.test(body))?.[2] || null
  }
}

function benchmarkSection(match: SectionMatch, topic: Row, context: ReadingContext): {fit: ReadingFit; level: SectionLevel; reason: string} {
  const section = match.section
  const wanted = textbookTerms(topic.title)
  const titleWords = new Set(textbookTerms(section.title))
  const textWords = new Set(textbookTerms(section.text || ''))
  const direct = wanted.filter(word => titleWords.has(word)).length
  const bodyMatches = wanted.filter(word => textWords.has(word)).length
  const future = futureSignals(section, topic, context)
  const advanced = advancedSignals(section, topic, readingStage(context))
  const period = context.programme === 'school' ? 'block' : 'week'

  if (advanced.heading) return {fit: 'Later', level: 'Advanced', reason: `The section heading signals ${advanced.heading} beyond this stage.`}
  if (future.heading && direct < 2) return {fit: 'Later', level: 'Advanced', reason: `The section heading focuses on ${future.heading.title}, scheduled for ${period} ${future.heading.week}.`}
  if (future.heading) return {fit: 'Check', level: 'Developing', reason: `The heading mixes this topic with ${future.heading.title} from ${period} ${future.heading.week}. Read only the current part.`}
  if (advanced.text) return {fit: 'Check', level: 'Developing', reason: `The extracted pages mention ${advanced.text}. Check where the introductory material ends.`}
  if (future.text) return {fit: 'Check', level: 'Developing', reason: `The extracted pages also mention ${future.text.title} from ${period} ${future.text.week}. Check the section before reading.`}
  if ((section.text || '').trim().length < 40) return {fit: 'Check', level: 'Unclear', reason: 'This section has too little readable text to judge its level. Inspect the PDF before studying.'}
  if (direct >= 2 || (wanted.length === 1 && direct >= 1) || (direct >= 1 && bodyMatches >= 2)) {
    return {fit: 'Now', level: 'Introductory', reason: 'The heading and extracted pages focus on this topic without later-topic signals.'}
  }
  return {fit: 'Check', level: 'Developing', reason: 'The match is broad or comes mainly from page text. Check the examples against this week’s topic.'}
}

export function recommendTextbookReadings<T extends MatchableBook>(books: T[], topic: Row, context: ReadingContext): {
  now: ReadingChoice<T>[]
  check: ReadingChoice<T>[]
  later: ReadingChoice<T>[]
  unmatched: T[]
} {
  const now: ReadingChoice<T>[] = []
  const check: ReadingChoice<T>[] = []
  const later: ReadingChoice<T>[] = []
  const unmatched: T[] = []
  for (const book of books.filter(item => item.subject === topic.subject)) {
    const choices = recommendTextbookSections(book.sections, topic, 30).map(match => {
      return { book, match, ...benchmarkSection(match, topic, context), score: match.score }
    })
    if (!choices.length) { unmatched.push(book); continue }
    const byScore = (a: ReadingChoice<T>, b: ReadingChoice<T>) => b.score - a.score || a.match.section.page - b.match.section.page
    const ready = choices.filter(item => item.fit === 'Now').sort(byScore).slice(0, 2)
    now.push(...ready)
    check.push(...choices.filter(item => item.fit === 'Check').sort(byScore).slice(0, 2))
    later.push(...choices.filter(item => item.fit === 'Later').sort(byScore).slice(0, 1))
  }
  const sort = (a: ReadingChoice<T>, b: ReadingChoice<T>) => b.score - a.score || a.book.title.localeCompare(b.book.title)
  return { now: now.sort(sort), check: check.sort(sort), later: later.sort(sort), unmatched }
}
