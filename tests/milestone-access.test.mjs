import assert from 'node:assert/strict'
import { test } from 'node:test'
import { topics } from '../src/data.ts'
import { milestoneReadiness } from '../src/milestone-access.ts'

test('a subject milestone requires four completed topics and four completed sessions', () => {
  const maths = topics.filter(topic => topic.subject === 'Mathematics' && Number(topic.week) <= 4).map(topic => ({ ...topic, status: 'Completed' }))
  const allTopics = [...maths, ...topics.filter(topic => topic.subject !== 'Mathematics' || Number(topic.week) > 4)]
  const sessions = maths.map((topic, index) => ({ id: String(index), subject: 'Mathematics', topic: topic.id, status: 'Completed' }))
  assert.equal(milestoneReadiness('Mathematics', 4, allTopics, sessions).ready, true)
  assert.equal(milestoneReadiness('Mathematics', 4, [...allTopics, { id: 'extra', subject: 'Mathematics', week: '1', status: 'Not started' }], sessions).ready, true)
  assert.equal(milestoneReadiness('Mathematics', 4, topics, sessions).ready, false)
  assert.equal(milestoneReadiness('Physics', 4, allTopics, sessions).ready, false)
  assert.deepEqual(milestoneReadiness('Mathematics', 4, allTopics, sessions.slice(0, 3)).missingSessions.map(topic => topic.week), ['4'])
  assert.equal(milestoneReadiness('Mathematics', 4, allTopics, [...sessions.slice(0, 3), { ...sessions[3], status: 'Unfinished' }]).ready, false)
})
