import assert from 'node:assert/strict'
import { test } from 'node:test'
import { matchesSpanishAnswer, spanishLessons } from '../src/spanish-data.ts'

test('guided Spanish turns accept useful variants but reject unrelated responses', () => {
  const introduction = spanishLessons[0].turns[1]
  assert.equal(matchesSpanishAnswer('Me llamo Michelle.', introduction.answers), true)
  assert.equal(matchesSpanishAnswer('Soy Michelle.', introduction.answers), true)
  assert.equal(matchesSpanishAnswer('Tengo un café.', introduction.answers), false)
  const cafePrice = spanishLessons[2].turns[1]
  assert.equal(matchesSpanishAnswer('¿Cuánto cuesta?', cafePrice.answers), true)
  assert.equal(matchesSpanishAnswer('Quiero un café.', cafePrice.answers), false)
})

test('each lesson has a complete dialogue and unique progress key', () => {
  assert.equal(new Set(spanishLessons.map(lesson => lesson.id)).size, spanishLessons.length)
  for (const lesson of spanishLessons) {
    assert.ok(lesson.phrases.length >= 3)
    assert.ok(lesson.turns.length >= 3)
    assert.ok(lesson.turns.every(turn => turn.prompt && turn.english && turn.model && turn.reply && turn.answers.length))
  }
})
