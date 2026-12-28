import type { Active, Data, Kind, Row } from './data'
import type { Textbook } from './textbook-store'

type ContextInput = { data: Data; topics: Row[]; books: Textbook[]; page: string; question: string; active: Active | null; programme: string }

const sections: { name: string; kind: Kind; fields: string[] }[] = [
  { name: 'Curriculum', kind: 'topics', fields: ['title', 'subject', 'week', 'status', 'objectives'] },
  { name: 'Study Planner', kind: 'plans', fields: ['title', 'subject', 'topic', 'date', 'start', 'minutes', 'type', 'status', 'notes'] },
  { name: 'Study Timer and sessions', kind: 'sessions', fields: ['subject', 'topic', 'date', 'elapsed', 'type', 'status', 'notes'] },
  { name: 'Journal', kind: 'journal', fields: ['title', 'subject', 'topic', 'date', 'concepts', 'definitions', 'formulas', 'discoveries', 'questions', 'mistakes', 'attention', 'notes'] },
  { name: 'Assessments', kind: 'assessments', fields: ['title', 'subject', 'topic', 'topicsAssessed', 'date', 'scope', 'max', 'mark', 'difficulty', 'markingMethod', 'notes'] },
  { name: 'Assessment mistakes', kind: 'errors', fields: ['title', 'topic', 'incorrect', 'correct', 'explanation', 'gap', 'date'] },
  { name: 'Revision', kind: 'reviews', fields: ['subject', 'topic', 'date', 'status', 'notes'] },
  { name: 'Resources', kind: 'resources', fields: ['title', 'subject', 'topic', 'provider', 'providerTopic', 'type', 'status', 'notes'] },
  { name: 'Goals', kind: 'goals', fields: ['title', 'type', 'subject', 'target', 'date', 'notes'] },
  { name: 'Tasks', kind: 'tasks', fields: ['title', 'date', 'status', 'notes'] },
  { name: 'Certificates', kind: 'credentials', fields: ['title', 'issuer', 'subject', 'type', 'date', 'notes'] },
  { name: 'Spanish Lessons and study preferences', kind: 'settings', fields: ['id', 'completed', 'weeklyMin', 'weeklyMax', 'timerMode', 'focusMinutes', 'breakMinutes'] }
]

function safe(value: string, max = 320): string {
  return value.replace(/\b(?:sk-or-v1-|sk-|hf_)[a-z0-9_-]{12,}\b/gi, '[key redacted]')
    .replace(/\s+/g, ' ').trim().slice(0, max)
}

function describe(row: Row, fields: string[], topicNames: Map<string, string>): string {
  return fields.flatMap(field => {
    const value = row[field]
    if (!value) return []
    return `${field}: ${safe(field === 'topic' ? topicNames.get(value) || value : value, field === 'notes' || field === 'concepts' ? 450 : 250)}`
  }).join(' | ')
}

function sorted(rows: Row[], fields: string[], question: string): Row[] {
  const terms = [...new Set((question.toLowerCase().match(/[a-z0-9]{3,}/g) || []).filter(word => !['what', 'this', 'that', 'with', 'from', 'have', 'about', 'could', 'should', 'study'].includes(word)))]
  return [...rows].sort((a, b) => {
    const score = (row: Row) => {
      const text = fields.map(field => row[field] || '').join(' ').toLowerCase()
      return terms.reduce((total, term) => total + (text.includes(term) ? 1 : 0), 0)
    }
    return score(b) - score(a) || (b.date || '').localeCompare(a.date || '')
  })
}

export function buildWorkspaceContext({ data, topics, books, page, question, active, programme }: ContextInput): string {
  const topicNames = new Map(topics.map(topic => [topic.id, topic.title]))
  const lines = [`Programme: ${safe(programme, 100)}. Current page: ${safe(page, 50)}.`,
    `Overview and analytics: ${topics.length} curriculum topics; ${data.plans.length} planned activities; ${data.sessions.length} study sessions; ${data.journal.length} journal entries; ${data.assessments.length} assessments; ${data.reviews.length} reviews; ${data.goals.length} goals; ${data.tasks.length} tasks.`]
  const subjects = [...new Set(topics.map(topic => topic.subject).filter(Boolean))]
  lines.push(`Subject progress: ${subjects.map(subject => {
    const own = topics.filter(topic => topic.subject === subject)
    return `${safe(subject, 40)} ${own.filter(topic => topic.status === 'Completed').length}/${own.length} topics complete`
  }).join('; ') || 'No subjects yet'}.`)
  if (active) lines.push(`Active study timer: ${safe(active.subject, 40)}; ${safe(topicNames.get(active.topic) || active.topic, 100)}; ${safe(active.type, 60)}.`)
  for (const section of sections) {
    const rows = section.kind === 'topics' ? topics : data[section.kind]
    const budget = section.name === page || (page === 'Study Timer' && section.kind === 'sessions') ? 3600 : 1250
    const selected = sorted(rows, section.fields, question)
    const shown: string[] = []
    let used = 0
    for (const row of selected) {
      const detail = describe(row, section.fields, topicNames)
      if (!detail || used + detail.length > budget) continue
      shown.push(detail)
      used += detail.length
      if (shown.length >= (section.name === page ? 14 : 6)) break
    }
    lines.push(`${section.name} (${rows.length} records${rows.length > shown.length ? `; ${rows.length - shown.length} not shown` : ''}):${shown.length ? '\n- ' + shown.join('\n- ') : ' none'}`)
  }
  lines.push(`Uploaded textbook metadata (${books.length} books; PDF contents are not included): ${books.slice(0, 12).map(book => `${safe(book.title, 90)} [${safe(book.subject, 40)}]`).join('; ') || 'none'}.`)
  return lines.join('\n\n')
}
