import assert from 'node:assert/strict'
import { test } from 'node:test'
import { empty } from '../src/data.ts'
import { planStudyReset } from '../src/study-reset.ts'
import { programmeChanges } from '../src/school.ts'

function fixture() {
  const data = empty()
  data.topics = [
    { id: 'ref-topic', status: 'Completed', completedAt: '2026-01-01' },
    { id: 'school-topic', workspace: 'school-1', status: 'Completed', completedAt: '2026-01-01' }
  ]
  data.sessions = [{ id: 'ref-time' }, { id: 'school-time', workspace: 'school-1' }]
  data.plans = [{ id: 'completed-plan', status: 'Completed' }, { id: 'future-plan', status: 'Scheduled' }]
  data.assessments = [
    { id: 'diagnostic', scope: 'Diagnostic' },
    { id: 'regular', scope: 'Topic', mark: '60' },
    { id: 'upcoming', scope: 'Certificate exam', mark: '' },
    { id: 'checkpoint', workspace: 'school-1', scope: 'School checkpoint' }
  ]
  data.errors = [{ id: 'diagnostic-error', assessmentId: 'diagnostic' }, { id: 'regular-error', assessmentId: 'regular' }]
  data.credentials = [{ id: 'award', assessmentId: 'regular', attachment: 'data:application/pdf;base64,YQ==', filename: 'award.pdf' }]
  data.journal = [{ id: 'note', attachment: 'data:text/plain;base64,YQ==', filename: 'note.txt' }]
  data.settings = [{ id: 'preferences' }, { id: 'spanish-lessons-v1' }, { id: 'school-1', tier: 'school' }]
  return data
}

const progress = { mode: 'progress', diagnostics: false, lessons: false, documents: false, notesAndPlans: false }
const get = (changes, kind, id) => changes.find(change => change.kind === kind && change.id === id)

test('progress reset clears time and topic status while preserving diagnostics and documents', () => {
  const changes = planStudyReset(fixture(), '', progress)
  assert.equal(get(changes, 'topics', 'ref-topic').row.status, 'Not started')
  assert.equal(get(changes, 'topics', 'ref-topic').row.completedAt, '')
  assert.equal(get(changes, 'sessions', 'ref-time').row, null)
  assert.equal(get(changes, 'plans', 'completed-plan').row, null)
  assert.equal(get(changes, 'plans', 'future-plan'), undefined)
  assert.equal(get(changes, 'assessments', 'regular').row, null)
  assert.equal(get(changes, 'assessments', 'upcoming'), undefined)
  assert.equal(get(changes, 'assessments', 'diagnostic'), undefined)
  assert.equal(get(changes, 'errors', 'regular-error').row, null)
  assert.equal(get(changes, 'errors', 'diagnostic-error'), undefined)
  assert.equal(get(changes, 'credentials', 'award').row.assessmentId, '')
  assert.ok(get(changes, 'credentials', 'award').row.attachment)
  assert.equal(get(changes, 'journal', 'note'), undefined)
  assert.equal(get(changes, 'settings', 'spanish-lessons-v1'), undefined)
  assert.equal(get(changes, 'topics', 'school-topic'), undefined)
})

test('optional choices include diagnostics, lessons and document attachments', () => {
  const changes = planStudyReset(fixture(), '', { ...progress, diagnostics: true, lessons: true, documents: true })
  assert.equal(get(changes, 'assessments', 'diagnostic').row, null)
  assert.equal(get(changes, 'errors', 'diagnostic-error').row, null)
  assert.equal(get(changes, 'settings', 'spanish-lessons-v1').row, null)
  assert.equal(get(changes, 'journal', 'note').row.attachment, '')
  assert.equal(get(changes, 'credentials', 'award').row.attachment, '')
  assert.equal(changes.filter(change => change.kind === 'credentials' && change.id === 'award').length, 1)
})

test('school progress reset keeps checkpoint attempts unless selected', () => {
  const basic = planStudyReset(fixture(), 'school-1', progress)
  assert.equal(get(basic, 'topics', 'school-topic').row.status, 'Not started')
  assert.equal(get(basic, 'sessions', 'school-time').row, null)
  assert.equal(get(basic, 'assessments', 'checkpoint'), undefined)
  assert.equal(get(basic, 'sessions', 'ref-time'), undefined)
  const included = planStudyReset(fixture(), 'school-1', { ...progress, diagnostics: true })
  assert.equal(get(included, 'assessments', 'checkpoint').row, null)
})

test('everything reset includes all programmes, preferences and credentials', () => {
  const data = fixture()
  const changes = planStudyReset(data, '', { ...progress, mode: 'everything' })
  assert.equal(changes.length, Object.values(data).reduce((sum, rows) => sum + rows.length, 0))
  assert.ok(changes.every(change => change.row === null))
})

test('Spanish lesson progress is stored separately for each school programme', () => {
  const first = programmeChanges([{ kind: 'settings', id: 'spanish-lessons-v1', row: { id: 'spanish-lessons-v1', completed: 'lesson-1' } }], 'school-1')[0]
  const second = programmeChanges([{ kind: 'settings', id: 'spanish-lessons-v1', row: { id: 'spanish-lessons-v1', completed: 'lesson-2' } }], 'school-2')[0]
  assert.equal(first.id, 'school-1-spanish-lessons-v1')
  assert.equal(second.id, 'school-2-spanish-lessons-v1')
  assert.equal(first.row.workspace, 'school-1')
})
