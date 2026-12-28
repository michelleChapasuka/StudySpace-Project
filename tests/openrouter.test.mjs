import assert from 'node:assert/strict'
import { test } from 'node:test'
import { askOpenRouter, isFreeTextChatModel, loadFreeModels, rankStudyModels } from '../src/openrouter.ts'

function model(id, description, extra = {}) {
  return {
    id, name: id, description, context_length: 32768,
    architecture: { input_modalities: ['text'], output_modalities: ['text'] },
    endpoints: ['/api/v1/chat/completions'], supported_parameters: ['max_tokens', 'reasoning'],
    pricing: { prompt: '0', completion: '0' }, ...extra
  }
}

const math = model('sample/math:free', 'Mathematics and calculus reasoning for students.')
const biology = model('sample/biology:free', 'Biology and molecular science education.')
const general = model('sample/instruct:free', 'General-purpose instruction-tuned model with reasoning.')

test('free text chat checks reject paid, media-only, router, and missing chat capabilities', () => {
  assert.equal(isFreeTextChatModel(math), true)
  assert.equal(isFreeTextChatModel(model('sample/image:free', 'Image generator', { architecture: { input_modalities: ['text'], output_modalities: ['image'] } })), false)
  assert.equal(isFreeTextChatModel(model('sample/vision:free', 'Image reader', { architecture: { input_modalities: ['image'], output_modalities: ['text'] } })), false)
  assert.equal(isFreeTextChatModel(model('sample/paid', 'Math', { pricing: { prompt: '0.01', completion: '0' } })), false)
  assert.equal(isFreeTextChatModel(model('sample/fee', 'Math', { pricing: { prompt: '0', completion: '0', request: '0.1' } })), false)
  assert.equal(isFreeTextChatModel(model('sample/override', 'Math', { pricing: { prompt: '0', completion: '0', overrides: [{ completion: '0.1' }] } })), false)
  assert.equal(isFreeTextChatModel(model('openrouter/auto', 'Math', { pricing: { prompt: '-1', completion: '-1' } })), false)
  assert.equal(isFreeTextChatModel(model('sample/no-chat:free', 'Math', { endpoints: ['/api/v1/images/generations'] })), false)
  assert.equal(isFreeTextChatModel(model('sample/tool-only:free', 'Math', { supported_parameters: ['tools'] })), false)
  assert.equal(isFreeTextChatModel(model('sample/no-context:free', 'Math', { context_length: undefined })), false)
})

test('subject ranking favors evidence and excludes code-focused generic models', () => {
  const coding = model('sample/coding:free', 'Reasoning model built for software engineering and coding agents.')
  const list = [general, biology, coding, math]
  assert.equal(rankStudyModels(list, 'Mathematics')[0].model.id, math.id)
  assert.equal(rankStudyModels(list, 'Biology')[0].model.id, biology.id)
  assert.equal(rankStudyModels(list, 'Chemistry')[0].model.id, biology.id)
  assert.ok(rankStudyModels(list, 'Chemistry').some(item => item.model.id === general.id))
  assert.ok(!rankStudyModels(list, 'Chemistry').some(item => item.model.id === coding.id))
  assert.ok(!rankStudyModels(list, 'History').some(item => item.model.id === biology.id))
  assert.ok(rankStudyModels(list, 'History').some(item => item.model.id === general.id))
})

test('catalog loading keeps only free text chat models', async () => {
  const fetched = []
  const fetcher = async (url, init) => {
    fetched.push({ url, init })
    return new Response(JSON.stringify({ data: [math, model('sample/paid', 'Math', { pricing: { prompt: '1', completion: '1' } })] }), { status: 200 })
  }
  const found = await loadFreeModels('test-key', fetcher)
  assert.deepEqual(found.map(item => item.id), [math.id])
  assert.equal(fetched[0].url, 'https://openrouter.ai/api/v1/models/user')
  assert.equal(fetched[0].init.headers.Authorization, 'Bearer test-key')
})

test('study request rechecks pricing and caps the provider at zero', async () => {
  const calls = []
  const fetcher = async (url, init) => {
    calls.push({ url, init })
    if (calls.length === 1) return new Response(JSON.stringify({ data: math }), { status: 200 })
    return new Response(JSON.stringify({ model: math.id, choices: [{ message: { content: 'First, isolate x.' } }] }), { status: 200 })
  }
  const answer = await askOpenRouter('test-key', [math], { modelId: math.id, subject: 'Mathematics', topic: 'Linear equations', question: 'Solve x + 2 = 5', excerpt: 'Subtract 2 from both sides.' }, fetcher)
  assert.equal(answer.text, 'First, isolate x.')
  assert.equal(calls[0].url, 'https://openrouter.ai/api/v1/model/sample/math%3Afree')
  assert.equal(calls[1].url, 'https://openrouter.ai/api/v1/chat/completions')
  const body = JSON.parse(calls[1].init.body)
  assert.equal(body.model, math.id)
  assert.equal(body.models, undefined)
  assert.deepEqual(body.provider.max_price, { prompt: 0, completion: 0, request: 0 })
  assert.match(body.messages[1].content, /Linear equations/)
  assert.match(body.messages[1].content, /Subtract 2 from both sides/)
})

test('study request stops if the selected model becomes paid', async () => {
  let calls = 0
  const fetcher = async () => {
    calls++
    return new Response(JSON.stringify({ data: model(math.id, math.description, { pricing: { prompt: '0.01', completion: '0.01' } }) }), { status: 200 })
  }
  await assert.rejects(askOpenRouter('test-key', [math], { modelId: math.id, subject: 'Mathematics', topic: '', question: 'Explain fractions', excerpt: '' }, fetcher), /no longer listed as a free/)
  assert.equal(calls, 1)
})

test('assessment and Spanish requests use their task instructions and keep the free provider cap', async () => {
  for (const purpose of ['assessment', 'spanish']) {
    const calls = []
    const fetcher = async (url, init) => {
      calls.push({ url, init })
      if (calls.length === 1) return new Response(JSON.stringify({ data: math }), { status: 200 })
      return new Response(JSON.stringify({ model: math.id, choices: [{ message: { content: purpose === 'assessment' ? '{"marks":[]}' : '¡Hola!' } }] }), { status: 200 })
    }
    await askOpenRouter('test-key', [math], { modelId: math.id, subject: 'Mathematics', topic: 'Practice', question: 'Learner input', excerpt: '', workspace: 'Current page: Assessments', purpose }, fetcher)
    const body = JSON.parse(calls[1].init.body)
    assert.match(body.messages[1].content, /Current page: Assessments/)
    assert.deepEqual(body.provider.max_price, { prompt: 0, completion: 0, request: 0 })
    if (purpose === 'assessment') assert.match(body.messages[0].content, /JSON object/)
    else assert.match(body.messages[0].content, /Spanish conversation partner/)
  }
})
