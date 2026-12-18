import { topics as defaultTopics, type Row } from './data.ts'
import { curatedOpenStaxSections, openStaxBookRank, openStaxSectionOrder } from './openstax-reading.ts'

export type TextbookSection = {
  title: string
  path: string
  page: number
  kind: 'section' | 'page'
  text?: string
}

export type SectionMatch = { section: TextbookSection; matched: string[]; confidence: 'Strong' | 'Possible'; evidence: 'heading' | 'text'; score: number }
export type ReadingContext = { programme: 'refresher' | 'school'; levelLabel: string; week: number; topics: Row[] }
export type MatchableBook = { id: string; title: string; subject: string; filename?: string; sections: TextbookSection[] }
export type ReadingFit = 'Now' | 'Check' | 'Later'
export type SectionLevel = 'Introductory' | 'Developing' | 'Advanced' | 'Unclear'
export type ReadingChoice<T extends MatchableBook> = { book: T; match: SectionMatch; fit: ReadingFit; level: SectionLevel; reason: string; score: number }

const ignored = new Set([
  'and', 'the', 'for', 'from', 'with', 'into', 'using', 'through', 'about', 'their', 'these',
  'chapter', 'section', 'part', 'unit', 'page', 'introduction', 'overview', 'review', 'summary',
  'practice', 'application', 'applications', 'problem', 'problems', 'assessment', 'preparation',
  'final', 'basic', 'basics', 'advanced', 'high', 'school', 'science', 'scientific', 'concept', 'concepts',
  'mathematics', 'mathematic', 'maths', 'physics', 'physic', 'chemistry', 'biology', 'biological'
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
  life: 'living', organization: 'organisation', organizational: 'organisation',
  macromolecules: 'molecule', macromolecule: 'molecule',
  heredity: 'genetic', traits: 'genetic', trait: 'genetic',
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

function topicConcepts(title: string): string[][] {
  return title.split(/\s*,\s*|\s+\b(?:and|versus|or)\b\s+|\//i).map(textbookTerms).filter(terms => terms.length > 0)
}

function supportsConcept(available: Set<string>, concept: string[]): boolean {
  return concept.filter(term => available.has(term)).length >= Math.min(2, concept.length)
}

function compactTextMatch(text: string, concepts: string[][], wanted: string[]): string[] {
  const tokens = words(text)
  const wantedSet = new Set(wanted)
  const positions = tokens.flatMap((term, index) => wantedSet.has(term) ? [{term, index}] : [])
  const minimum = wanted.length <= 2 ? wanted.length : 3
  for (let start = 0; start < positions.length; start++) {
    const terms = new Set<string>()
    let occurrences = 0
    for (let end = start; end < positions.length && positions[end].index - positions[start].index <= 35; end++) {
      terms.add(positions[end].term)
      occurrences++
    }
    if (terms.size < minimum) continue
    if (wanted.length === 1 && occurrences < 2) continue
    if (wanted.length > 2 && concepts.filter(concept => supportsConcept(terms, concept)).length < 2) continue
    return wanted.filter(term => terms.has(term))
  }
  return []
}

export function recommendTextbookSections(sections: TextbookSection[], topic: Row, limit = 3): SectionMatch[] {
  const concepts = topicConcepts(topic.title)
  const wanted = [...new Set(concepts.flat())]
  if (!wanted.length) return []

  const matches = sections.flatMap(section => {
    if (/^(?:table of )?contents$|^index$|^preface$|^glossary$|^answer key$/i.test(section.title)) return []
    const titleTerms = new Set(textbookTerms(section.title))
    const headingConcepts = concepts.filter(concept => supportsConcept(titleTerms, concept))
    const headingTerms = wanted.filter(term => titleTerms.has(term))
    // A shared word such as "characteristics" is not enough when its full concept is absent.
    if (!headingConcepts.length && headingTerms.length) return []
    const textTerms = headingConcepts.length ? [] : compactTextMatch(section.text || '', concepts, wanted)
    if (!headingConcepts.length && !textTerms.length) return []
    const matched = headingConcepts.length ? headingTerms : textTerms
    const score = headingConcepts.length * 20 + headingTerms.length * 8 + textTerms.length * 2
    return [{ section, matched, score, confidence: headingConcepts.length ? 'Strong' as const : 'Possible' as const, evidence: headingConcepts.length ? 'heading' as const : 'text' as const }]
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

function laterHeadingTopic(section: TextbookSection, topic: Row, context: ReadingContext): Row | null {
  const introduced = new Set(context.topics.filter(item => item.subject === topic.subject && Number(item.week) <= context.week).flatMap(item => textbookTerms(item.title)))
  const heading = new Set(textbookTerms(section.title))
  return context.topics.filter(item => item.subject === topic.subject && Number(item.week) > context.week)
    .find(item => topicConcepts(item.title).some(concept => concept.some(term => !introduced.has(term)) && supportsConcept(heading, concept))) || null
}

function advancedHeading(section: TextbookSection, topic: Row, stage: number): string | null {
  const heading = section.title.toLowerCase()
  const current = topic.title.toLowerCase()
  const cues: [RegExp, number, string][] = [
    [/\b(graduate|postgraduate|multivariable|tensor|eigenvalue|lagrangian|hamiltonian|quantum field|proteomics|transcriptomics)\b/i, 6, 'specialist university concepts'],
    [/\b(calculus|derivatives?|differentiation|integrals?|integration|differential equations?|quantum|relativity)\b/i, 4, 'later-stage concepts'],
    [/\badvanced\b/i, 5, 'advanced material']
  ]
  const relevant = cues.filter(([pattern, minimum]) => stage < minimum && !pattern.test(current))
  return relevant.find(([pattern]) => pattern.test(heading))?.[2] || null
}

function benchmarkSection(match: SectionMatch, topic: Row, context: ReadingContext): {fit: ReadingFit; level: SectionLevel; reason: string} {
  const section = match.section
  const wanted = textbookTerms(topic.title)
  const textWords = new Set(textbookTerms(section.text || ''))
  const bodyMatches = wanted.filter(word => textWords.has(word)).length
  const future = laterHeadingTopic(section, topic, context)
  const advanced = advancedHeading(section, topic, readingStage(context))
  const period = context.programme === 'school' ? 'block' : 'week'
  const heading = new Set(textbookTerms(section.title))
  const focus = topic.title.split(/\s*,\s*|\s+\b(?:and|versus|or)\b\s+|\//i)
    .find(part => supportsConcept(heading, textbookTerms(part)))?.trim().toLowerCase() || 'this topic'

  if (advanced) return {fit: 'Later', level: 'Advanced', reason: `This heading mixes the topic with ${advanced}. Save it for later.`}
  if (future) return {fit: 'Later', level: 'Advanced', reason: `This heading also covers ${future.title} from ${period} ${future.week}.`}
  if ((section.text || '').trim().length < 40) return {fit: 'Check', level: 'Unclear', reason: 'The heading fits, but there is too little readable text to check the pages.'}
  if (match.evidence === 'text') return {fit: 'Check', level: 'Developing', reason: 'Several topic ideas appear together on the opening pages, but the heading is broader. Check this page first.'}
  if (!bodyMatches) return {fit: 'Check', level: 'Developing', reason: 'The heading fits, but the opening pages do not clearly support the topic. Check this page first.'}
  return {fit: 'Now', level: 'Introductory', reason: `The heading and opening pages cover ${focus}.`}
}

function curatedMatch(section: TextbookSection, topicId: string, filename: string, week: number): SectionMatch {
  const order = openStaxSectionOrder(topicId, section.title)
  return { section, matched: [], confidence: 'Strong', evidence: 'heading', score: 100 - openStaxBookRank(filename, week) * 5 - Math.max(0, order) }
}

function curatedBenchmark(match: SectionMatch): {fit: ReadingFit; level: SectionLevel; reason: string} {
  if ((match.section.text || '').trim().length < 40) return {fit: 'Check', level: 'Unclear', reason: 'This section is listed for the topic, but its opening page could not be checked. Review the page before studying.'}
  return {fit: 'Now', level: 'Introductory', reason: `Read this section for ${match.section.title.replace(/^(?:chapter\s+)?\d+(?:\.\d+)*\s*/, '').toLowerCase()}. It covers part of the topic.`}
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
    const isOriginalTopic = defaultTopics.some(item => item.id === topic.id && item.title === topic.title)
    const curated = context.programme === 'refresher' && isOriginalTopic ? curatedOpenStaxSections(book.filename, topic.id, book.sections) : null
    const matches = curated === null ? recommendTextbookSections(book.sections, topic, 30) : curated.map(section => curatedMatch(section, topic.id, book.filename || '', context.week))
    const choices = matches.filter(match => {
      // A section solely about a later topic should not appear as a reading suggestion now.
      return curated !== null || match.evidence === 'heading' || (!laterHeadingTopic(match.section, topic, context) && !advancedHeading(match.section, topic, readingStage(context)))
    }).map(match => {
      return { book, match, ...(curated === null ? benchmarkSection(match, topic, context) : curatedBenchmark(match)), score: match.score }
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
