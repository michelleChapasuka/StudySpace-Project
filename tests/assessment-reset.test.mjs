import assert from 'node:assert/strict'
import { test } from 'node:test'
import { empty } from '../src/data.ts'
import { assessmentResetId, resetNonDiagnosticAssessments } from '../src/assessment-reset.ts'

test('the one-time reset removes non-diagnostic results and linked mistakes while preserving diagnostics and credentials', () => {
  const data = empty()
  data.assessments = [
    { id: 'diagnostic', scope: 'Diagnostic', subject: 'Mathematics' },
    { id: 'milestone', scope: 'Phase', subject: 'Mathematics' },
    { id: 'checkpoint', scope: 'School checkpoint', subject: 'Physics' },
    { id: 'external', scope: 'Certificate exam', subject: 'Biology' },
    { id: 'legacy', subject: 'Chemistry' }
  ]
  data.errors = [
    { id: 'diagnostic-error', assessmentId: 'diagnostic' },
    { id: 'milestone-error', assessmentId: 'milestone' },
    { id: 'checkpoint-error', assessmentId: 'checkpoint' },
    { id: 'unlinked-error', assessmentId: '' }
  ]
  data.credentials = [
    { id: 'linked-award', assessmentId: 'external', title: 'Award' },
    { id: 'unlinked-award', assessmentId: 'diagnostic', title: 'Diagnostic award' }
  ]

  const changes = resetNonDiagnosticAssessments(data, '2026-12-17T00:00:00.000Z')
  assert.deepEqual(changes.filter(change => change.kind === 'assessments').map(change => change.id), ['milestone', 'checkpoint', 'external', 'legacy'])
  assert.deepEqual(changes.filter(change => change.kind === 'errors').map(change => change.id), ['milestone-error', 'checkpoint-error'])
  assert.deepEqual(changes.filter(change => change.kind === 'credentials'), [
    { kind: 'credentials', id: 'linked-award', row: { id: 'linked-award', assessmentId: '', title: 'Award' } }
  ])
  assert.deepEqual(changes.at(-1), {
    kind: 'settings', id: assessmentResetId,
    row: { id: assessmentResetId, key: assessmentResetId, completedAt: '2026-12-17T00:00:00.000Z' }
  })

  const updated = structuredClone(data)
  for (const { kind, id, row } of changes) {
    updated[kind] = row
      ? [...updated[kind].filter(item => item.id !== id), row]
      : updated[kind].filter(item => item.id !== id)
  }
  assert.deepEqual(updated.assessments.map(row => row.id), ['diagnostic'])
  assert.deepEqual(updated.errors.map(row => row.id), ['diagnostic-error', 'unlinked-error'])
  assert.equal(updated.credentials.length, 2)
  updated.assessments.push({ id: 'new-milestone', scope: 'Phase' })
  assert.deepEqual(resetNonDiagnosticAssessments(updated), [])
  assert.equal(updated.assessments.at(-1).id, 'new-milestone')
})
