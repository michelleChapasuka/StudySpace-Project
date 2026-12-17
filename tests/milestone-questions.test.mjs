import assert from 'node:assert/strict'
import { test } from 'node:test'
import { subjects, topics } from '../src/data.ts'
import { milestoneQuestions } from '../src/milestone-questions.ts'

test('each four-week refresher milestone tests the four covered topics in every subject', () => {
  for (const subject of subjects) for (let endWeek = 4; endWeek <= 24; endWeek += 4) {
    const questions = milestoneQuestions(subject, endWeek, topics)
    assert.equal(questions.length, 4, `${subject}, week ${endWeek}`)
    assert.deepEqual(questions.map(question => Number(topics.find(topic => topic.id === question.topic)?.week)), [endWeek - 3, endWeek - 2, endWeek - 1, endWeek])
    for (const question of questions) {
      assert.ok(question.prompt && question.explanation)
      assert.equal(question.options.length, 3)
      assert.ok(question.options.every(Boolean))
      assert.ok(Number.isInteger(question.correct) && question.correct >= 0 && question.correct < 3)
    }
  }
})

test('milestone questions reject other subjects and invalid weeks', () => {
  assert.deepEqual(milestoneQuestions('Spanish', 4, topics), [])
  assert.deepEqual(milestoneQuestions('Physics', 5, topics), [])
})
