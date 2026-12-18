import type { Row } from './data'

export type TextbookSection = {
  title: string
  path: string
  page: number
  kind: 'section' | 'page'
  text?: string
}

export type SectionMatch = { section: TextbookSection; matched: string[]; confidence: 'Strong' | 'Possible'; score: number }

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
