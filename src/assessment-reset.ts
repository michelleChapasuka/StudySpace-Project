import type { Data, Kind, Row } from './data'

export const assessmentResetId = 'assessment-history-reset-v1'

type Change = { kind: Kind; id: string; row: Row | null }

export function resetNonDiagnosticAssessments(data: Data, completedAt = new Date().toISOString()): Change[] {
  if (data.settings.some(row => row.id === assessmentResetId)) return []

  const removed = data.assessments.filter(row => row.scope !== 'Diagnostic')
  const removedIds = new Set(removed.map(row => row.id))

  return [
    ...removed.map(row => ({ kind: 'assessments' as const, id: row.id, row: null })),
    ...data.errors.filter(row => removedIds.has(row.assessmentId)).map(row => ({ kind: 'errors' as const, id: row.id, row: null })),
    ...data.credentials.filter(row => removedIds.has(row.assessmentId)).map(row => ({ kind: 'credentials' as const, id: row.id, row: { ...row, assessmentId: '' } })),
    { kind: 'settings', id: assessmentResetId, row: { id: assessmentResetId, key: assessmentResetId, completedAt } }
  ]
}
