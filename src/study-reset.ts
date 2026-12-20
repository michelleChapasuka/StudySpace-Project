import { collections, type Data, type Kind, type Row } from './data.ts'

export type ResetOptions = {
  mode: 'progress' | 'everything'
  diagnostics: boolean
  lessons: boolean
  documents: boolean
  notesAndPlans: boolean
}

export type ResetChange = { kind: Kind; id: string; row: Row | null }

const diagnostic = (row: Row) => row.scope === 'Diagnostic' || row.scope === 'School checkpoint'
const inProgramme = (row: Row, workspace: string) => (row.workspace || '') === workspace

export function planStudyReset(data: Data, workspace: string, options: ResetOptions): ResetChange[] {
  if (options.mode === 'everything')
    return collections.flatMap(kind => data[kind].map(row => ({ kind, id: row.id, row: null })))

  const changes: ResetChange[] = []
  const rows = <K extends Kind>(kind: K) => data[kind].filter(row => inProgramme(row, workspace))
  for (const row of rows('topics')) {
    if (row.status !== 'Not started' || row.completedAt)
      changes.push({ kind: 'topics', id: row.id, row: { ...row, status: 'Not started', completedAt: '' } })
  }
  for (const row of rows('sessions')) changes.push({ kind: 'sessions', id: row.id, row: null })
  for (const row of rows('reviews')) changes.push({ kind: 'reviews', id: row.id, row: null })

  const removedAssessments = rows('assessments').filter(row => diagnostic(row) ? options.diagnostics : row.mark !== '' && row.mark != null)
  const removedIds = new Set(removedAssessments.map(row => row.id))
  const preservedIds = new Set(rows('assessments').filter(row => !removedIds.has(row.id)).map(row => row.id))
  for (const row of removedAssessments) changes.push({ kind: 'assessments', id: row.id, row: null })
  for (const row of rows('errors'))
    if (!row.assessmentId || !preservedIds.has(row.assessmentId)) changes.push({ kind: 'errors', id: row.id, row: null })

  for (const row of rows('plans'))
    if (options.notesAndPlans || row.status === 'Completed') changes.push({ kind: 'plans', id: row.id, row: null })
  if (options.notesAndPlans)
    for (const kind of ['journal', 'goals', 'tasks'] as const)
      for (const row of rows(kind)) changes.push({ kind, id: row.id, row: null })

  if (options.lessons)
    for (const row of rows('settings'))
      if (row.id === 'spanish-lessons-v1' || row.id.endsWith('-spanish-lessons-v1'))
        changes.push({ kind: 'settings', id: row.id, row: null })

  for (const row of rows('credentials')) {
    if (removedIds.has(row.assessmentId) || (options.documents && row.attachment))
      changes.push({ kind: 'credentials', id: row.id, row: { ...row, ...(removedIds.has(row.assessmentId) ? { assessmentId: '' } : {}), ...(options.documents ? { attachment: '', filename: '' } : {}) } })
  }
  if (options.documents && !options.notesAndPlans)
    for (const row of rows('journal'))
      if (row.attachment) changes.push({ kind: 'journal', id: row.id, row: { ...row, attachment: '', filename: '' } })

  return changes
}
