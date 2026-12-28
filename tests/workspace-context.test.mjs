import assert from 'node:assert/strict'
import { test } from 'node:test'
import { empty } from '../src/data.ts'
import { buildWorkspaceContext } from '../src/workspace-context.ts'

test('workspace context covers every area, prioritizes the question, and excludes raw keys and attachments', () => {
  const data = empty()
  const dummyKey = ['sk', 'or', 'v1', 'abcdefghijklmnopqrstuvwxyz123456'].join('-')
  data.journal = [
    { id: 'old', title: 'Cell notes', notes: `Stored key ${dummyKey} in my notes`, attachment: 'data:secret' },
    { id: 'new', title: 'Fractions', notes: 'I struggled with mixed fractions.' }
  ]
  data.assessments = [{ id: 'a', title: 'Fractions check', subject: 'Mathematics', mark: '7', max: '10' }]
  data.settings = [{ id: 'spanish-lessons-v1', completed: 'greetings' }]
  const context = buildWorkspaceContext({ data, topics: [{ id: 't', title: 'Fractions', subject: 'Mathematics', status: 'In progress' }], books: [], page: 'Journal', question: 'How did I do with fractions?', active: null, programme: 'Refresher' })
  for (const section of ['Overview and analytics', 'Curriculum', 'Study Planner', 'Study Timer', 'Journal', 'Assessments', 'Revision', 'Resources', 'Goals', 'Certificates', 'Spanish Lessons']) assert.match(context, new RegExp(section))
  assert.ok(context.indexOf('Fractions') < context.indexOf('Cell notes'))
  assert.ok(!context.includes(dummyKey))
  assert.doesNotMatch(context, /data:secret/)
  assert.match(context, /\[key redacted\]/)
})
