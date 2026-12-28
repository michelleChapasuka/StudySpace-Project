export type WrittenAnswer = {
  id: string
  prompt: string
  modelAnswer: string
  rubric: string[]
  marks: number
  answer: string
}

export type SuggestedMark = { id: string; mark: number; feedback: string }

export function markingPrompt(answers: WrittenAnswer[]): string {
  const prompt = `Mark each written answer against its own marking points. Award at most one mark for each point, including equivalent correct wording. The model answer is a reference, not the only acceptable wording. Return JSON exactly like {"marks":[{"id":"question-id","mark":2,"feedback":"Brief reason tied to the marking points"}]}. Include every question ID once.\n\n${JSON.stringify(answers)}`
  if (prompt.length > 24000) throw new Error('These answers are too long for one AI marking request. Shorten them or mark this page yourself.')
  return prompt
}

export function readSuggestedMarks(text: string, answers: WrittenAnswer[]): SuggestedMark[] {
  const cleaned = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '')
  let value: unknown
  try { value = JSON.parse(cleaned) }
  catch { throw new Error('The model did not return usable marks. You can mark this page using the rubric.') }
  const marks = (value as {marks?: unknown})?.marks
  if (!Array.isArray(marks) || marks.length !== answers.length)
    throw new Error('The model did not mark every written answer. You can mark this page using the rubric.')
  const allowed = new Map(answers.map(answer => [answer.id, answer.marks]))
  const seen = new Set<string>()
  const result: SuggestedMark[] = []
  for (const item of marks) {
    const mark = item as Partial<SuggestedMark> | null
    if (!mark || typeof mark.id !== 'string' || !allowed.has(mark.id) || seen.has(mark.id) ||
      !Number.isInteger(mark.mark) || (mark.mark as number) < 0 || (mark.mark as number) > allowed.get(mark.id)! ||
      typeof mark.feedback !== 'string' || !mark.feedback.trim())
      throw new Error('The model returned an invalid mark. You can mark this page using the rubric.')
    seen.add(mark.id)
    result.push({ id: mark.id, mark: mark.mark as number, feedback: mark.feedback.trim().slice(0, 500) })
  }
  return result
}
