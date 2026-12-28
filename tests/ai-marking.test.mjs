import assert from 'node:assert/strict'
import { test } from 'node:test'
import { markingPrompt, readSuggestedMarks } from '../src/ai-marking.ts'

const answers = [{ id: 'q1', prompt: 'Explain the result', modelAnswer: 'Use the rule', rubric: ['Result', 'Reason'], marks: 2, answer: 'A valid explanation' }]

test('AI marking requests include the rubric and parse bounded marks', () => {
  assert.match(markingPrompt(answers), /Use the rule/)
  assert.deepEqual(readSuggestedMarks('```json\n{"marks":[{"id":"q1","mark":1,"feedback":"Reason is missing"}]}\n```', answers), [{ id: 'q1', mark: 1, feedback: 'Reason is missing' }])
  assert.throws(() => readSuggestedMarks('{"marks":[{"id":"q1","mark":3,"feedback":"Too high"}]}', answers), /invalid mark/)
  assert.throws(() => readSuggestedMarks('{"marks":[{"id":"other","mark":1,"feedback":"Wrong question"}]}', answers), /invalid mark/)
  assert.throws(() => readSuggestedMarks('{"marks":[]}', answers), /every written answer/)
})
