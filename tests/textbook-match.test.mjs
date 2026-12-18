import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readingLevelLabel, recommendTextbookReadings, recommendTextbookSections, textbookTerms } from '../src/textbook-match.ts'
import { topics } from '../src/data.ts'
import { openStaxReadings, curatedOpenStaxSections } from '../src/openstax-reading.ts'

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

test('multiple books are compared by section content rather than the book title', () => {
  const current = topics.find(topic => topic.id === 'w4s0')
  const section = (title, page) => ({ title, path: title, page, kind: 'section', text: `${title} is explained with worked examples, practice and step-by-step solutions for this chapter.` })
  const books = [
    { id: 'school', title: 'High School Algebra', subject: 'Mathematics', sections: [section('Linear Equations', 35)] },
    { id: 'college', title: 'Advanced College Mathematics', subject: 'Mathematics', sections: [section('Linear Equations', 50), section('Advanced Linear Equations and Differential Equations', 140)] },
    { id: 'advanced', title: 'Basic Mathematics', subject: 'Mathematics', sections: [section('Differential Equations', 210)] },
    { id: 'physics', title: 'Physics', subject: 'Physics', sections: [section('Linear Equations', 1)] }
  ]
  const result = recommendTextbookReadings(books, current, { programme: 'refresher', levelLabel: '', week: 4, topics })
  assert.deepEqual(result.now.map(item => item.book.id).sort(), ['college', 'school'])
  assert.ok(result.now.every(item => item.level === 'Introductory'))
  assert.equal(result.later.some(item => item.book.id === 'college'), true)
  assert.equal(result.later.some(item => item.book.id === 'advanced'), false)
  assert.equal(result.unmatched.some(item => item.id === 'advanced'), true)
  assert.equal(result.now.some(item => item.book.id === 'physics'), false)
  assert.equal(readingLevelLabel({ programme: 'refresher', levelLabel: '', week: 4, topics }), 'Foundations')
})

test('a beginner section in an advanced book is usable while its calculus chapter waits', () => {
  const current = { id: 'fraction', title: 'Fractions and decimals', subject: 'Mathematics', week: '1' }
  const later = { id: 'calculus', title: 'Introduction to calculus', subject: 'Mathematics', week: '8' }
  const section = (title, page) => ({ title, path: title, page, kind: 'section', text: `${title} is explained here with examples and definitions for students learning this topic.` })
  const books = [
    { id: 'advanced-book', title: 'Advanced College Calculus', subject: 'Mathematics', sections: [section('Fractions and Decimals', 12), section('Calculus with Fractions and Decimals', 120)] }
  ]
  const result = recommendTextbookReadings(books, current, { programme: 'school', levelLabel: 'Grade 8', week: 1, topics: [current, later] })
  assert.equal(result.now[0].match.section.page, 12)
  assert.equal(result.now[0].level, 'Introductory')
  assert.equal(result.later[0].match.section.page, 120)
  assert.equal(result.later[0].level, 'Advanced')
  assert.equal(readingLevelLabel({ programme: 'school', levelLabel: 'Grade 8', week: 1, topics: [current] }), 'Grade 8')
})

test('sections without readable text are not given a confident level', () => {
  const topic = { id: 'fraction', title: 'Fractions and decimals', subject: 'Mathematics', week: '1' }
  const book = { id: 'scan', title: 'College Mathematics', subject: 'Mathematics', sections: [{ title: 'Fractions and Decimals', path: 'Fractions and Decimals', page: 8, kind: 'section' }] }
  const result = recommendTextbookReadings([book], topic, { programme: 'school', levelLabel: 'Grade 8', week: 1, topics: [topic] })
  assert.equal(result.now.length, 0)
  assert.equal(result.check[0].level, 'Unclear')
})

test('unrelated biology chapters do not appear from shared foundation words', () => {
  const current = topics.find(topic => topic.id === 'w1s3')
  const examples = [
    ['Fungi', '24.1 Characteristics of Fungi', 'Fungi are living organisms with biological characteristics. Their cells have organelles and different functions.'],
    ['Macromolecules', '3.1 Synthesis of Biological Macromolecules', 'The characteristics of living organisms reflect biological organisation and cellular molecules.'],
    ['Mendel', '12.2 Characteristics and Traits', 'Living organisms inherit biological characteristics. Genes and chromosomes explain these traits.'],
    ['Protists', '23.2 Characteristics of Protists', 'Protists are living organisms with biological characteristics and diverse cells.']
  ]
  const books = examples.map(([id, title, text], index) => ({ id, title: id, subject: 'Biology', sections: [{ title, path: title, page: 98 + index, kind: 'section', text }] }))
  const result = recommendTextbookReadings(books, current, { programme: 'refresher', levelLabel: '', week: 1, topics })
  assert.deepEqual(result.now, [])
  assert.deepEqual(result.check, [])
  assert.deepEqual(result.later, [])
  assert.equal(result.unmatched.length, 4)
})

test('foundation biology chapters in an advanced book remain useful', () => {
  const current = topics.find(topic => topic.id === 'w1s3')
  const section = (title, page, text) => ({ title, path: title, page, kind: 'section', text })
  const book = { id: 'college-biology', title: 'Advanced College Biology', subject: 'Biology', sections: [
    section('1.1 Characteristics of Life', 11, 'Living organisms share characteristics such as growth, reproduction and response to their environment.'),
    section('1.2 Levels of Organization', 18, 'Biological organisation begins with cells, then tissues, organs and organ systems in an organism.'),
    section('24.1 Characteristics of Fungi', 653, 'Fungi are living organisms with biological characteristics and specialized cells.')
  ] }
  const result = recommendTextbookReadings([book], current, { programme: 'refresher', levelLabel: '', week: 1, topics })
  assert.deepEqual(result.now.map(item => item.match.section.page), [11, 18])
  assert.match(result.now[0].reason, /characteristics of living organisms/)
  assert.match(result.now[1].reason, /biological organisation/)
  assert.deepEqual(result.check, [])
  assert.deepEqual(result.later, [])
})

test('the supplied OpenStax books use verified sections instead of shared words', () => {
  const section = (title, page) => ({ title, path: title, page, kind: 'section', text: `${title}. This section explains the main ideas with definitions and examples for learners.` })
  const cases = [
    ['w1s0', 'intermediate-algebra-2e_-_WEB.pdf', 'Mathematics', section('1.3 Fractions', 53), section('11.4 Partial Fractions', 1053)],
    ['w1s1', 'college-physics-2e_-_WEB.pdf', 'Physics', section('1.2 Physical Quantities and Units', 35), section('11.6 Gauge Pressure, Absolute Pressure, and Pressure Measurement', 475)],
    ['w1s2', 'chemistry-2e_-_WEB.pdf', 'Chemistry', section('1.2 Phases and Classification of Matter', 27), section('1.4 Measurements', 39)],
    ['w1s3', 'Concepts-Biology_-_WEB.pdf', 'Biology', section('1.1 Themes and Concepts of Biology', 21), section('24.1 Characteristics of Fungi', 500)]
  ]
  for (const [id, filename, subject, correct, wrong] of cases) {
    const topic = topics.find(item => item.id === id)
    const book = { id: filename, filename, title: filename, subject, sections: [correct, wrong] }
    const result = recommendTextbookReadings([book], topic, { programme: 'refresher', levelLabel: '', week: 1, topics })
    assert.deepEqual(result.now.map(item => item.match.section.page), [correct.page], id)
    assert.deepEqual(result.check, [], id)
    assert.deepEqual(result.later, [], id)
    assert.match(result.now[0].reason, /part of the topic/)
  }
})

test('verified OpenStax entries cover each learning topic through week 22', () => {
  for (const topic of topics.filter(item => Number(item.week) <= 22)) {
    assert.ok(openStaxReadings[topic.id]?.length, topic.id)
  }
  const sections = [
    { title: '1.1 Themes and Concepts of Biology', path: 'Chapter 1 › 1.1 Themes and Concepts of Biology', page: 21, kind: 'section' },
    { title: '24.1 Characteristics of Fungi', path: 'Chapter 24 › 24.1 Characteristics of Fungi', page: 500, kind: 'section' }
  ]
  assert.deepEqual(curatedOpenStaxSections('Concepts-Biology_-_WEB.pdf', 'w1s3', sections)?.map(item => item.page), [21])
  assert.equal(curatedOpenStaxSections('another-book.pdf', 'w1s3', sections), null)
})
