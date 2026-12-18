import assert from 'node:assert/strict'
import { test } from 'node:test'
import { recommendTextbookSections, textbookTerms } from '../src/textbook-match.ts'

test('chapter suggestions favor the book section whose title matches the curriculum topic', () => {
  const topic = { id: 'w4s0', title: 'Linear equations, inequalities and simultaneous equations', subject: 'Mathematics', week: '4' }
  const sections = [
    { title: '1.1 Fractions', path: 'Chapter 1 › 1.1 Fractions', page: 22, kind: 'section' },
    { title: '2.2 Linear Equations', path: 'Chapter 2 Algebra › 2.2 Linear Equations', page: 74, kind: 'section' },
    { title: '2.3 Systems of Equations', path: 'Chapter 2 Algebra › 2.3 Systems of Equations', page: 89, kind: 'section' }
  ]
  const matches = recommendTextbookSections(sections, topic)
  assert.deepEqual(matches.map(match => match.section.page), [74, 89])
  assert.deepEqual(matches[0].matched, ['linear', 'equation'])
  assert.equal(matches[0].confidence, 'Strong')
  assert.deepEqual(recommendTextbookSections(sections, { ...topic, title: 'Photosynthesis' }), [])
})

test('synonyms and singular forms connect curriculum and textbook wording', () => {
  assert.deepEqual(textbookTerms('Indices, exponents, roots and scientific notation'), ['exponent', 'root', 'notation'])
  const matches = recommendTextbookSections([
    { title: 'Exponents and Radicals', path: 'Algebra › Exponents and Radicals', page: 31, kind: 'section' }
  ], { id: 'w2s0', title: 'Indices, exponents, roots and scientific notation' })
  assert.equal(matches[0].section.page, 31)
  assert.deepEqual(matches[0].matched, ['exponent', 'root'])
})

test('page-text fallback needs more than one shared word for a multi-part topic', () => {
  const topic = { id: 'p1', title: 'Cell membranes, diffusion and osmosis' }
  const sections = [
    { title: 'PDF page 5', path: 'PDF page 5', page: 5, kind: 'page', text: 'The cell is a basic unit of life.' },
    { title: 'PDF page 30', path: 'PDF page 30', page: 30, kind: 'page', text: 'Water moves through a membrane by osmosis. Osmosis across membranes occurs in cells.' },
    { title: 'PDF page 31', path: 'PDF page 31', page: 31, kind: 'page', text: 'Osmosis and diffusion at the cell membrane.' }
  ]
  const matches = recommendTextbookSections(sections, topic)
  assert.equal(matches.length, 1)
  assert.ok([30, 31].includes(matches[0].section.page))
  assert.ok(matches[0].matched.length >= 2)
})

test('a bookmarked chapter can match words found on its opening page', () => {
  const matches = recommendTextbookSections([
    { title: 'Motion Along a Straight Line', path: 'Physics › Motion Along a Straight Line', page: 42, kind: 'section', text: 'Displacement, speed and velocity describe motion. A straight-line journey has a distance and an average speed.' },
    { title: 'Forces', path: 'Physics › Forces', page: 90, kind: 'section', text: 'A force changes motion.' }
  ], { id: 'w2s1', title: 'Distance, displacement, speed and velocity' })
  assert.equal(matches[0].section.page, 42)
  assert.deepEqual(matches[0].matched, ['distance', 'displacement', 'speed', 'velocity'])
})
