import type { Row } from './data'
import { milestoneQuestions, type MilestoneQuestion } from './milestone-questions.ts'
import { weekFourExtra } from './milestone-week4-extra.ts'

export type ChoiceQuestion = MilestoneQuestion & { kind: 'choice'; marks: 1 }
export type TheoryQuestion = {
  id: string
  topic: string
  kind: 'theory'
  prompt: string
  modelAnswer: string
  rubric: string[]
  marks: number
}
export type ExamQuestion = ChoiceQuestion | TheoryQuestion

function theoryFor(base: MilestoneQuestion, title: string, count: number): TheoryQuestion[] {
  const right = base.options[base.correct]
  const wrong = base.options.find((_, index) => index !== base.correct) || ''
  const examples: Omit<TheoryQuestion, 'id' | 'topic' | 'kind' | 'marks'>[] = [
    {
      prompt: `Answer this without choosing an option, and show your reasoning: ${base.prompt}`,
      modelAnswer: `${right}. ${base.explanation}`,
      rubric: ['Gives the correct answer or result', 'Explains the relevant rule or working']
    },
    {
      prompt: `What principle from “${title}” helps answer this question: ${base.prompt}`,
      modelAnswer: base.explanation,
      rubric: ['Names a relevant principle', 'Explains how it leads to the correct result']
    },
    {
      prompt: `A learner chose “${wrong}” for “${base.prompt}”. Explain the mistake and give the correct answer.`,
      modelAnswer: `The correct answer is ${right}. ${base.explanation}`,
      rubric: ['Identifies the incorrect choice as a mistake', 'Provides the correct answer', 'Uses a valid reason']
    },
    {
      prompt: `Create a similar example involving “${title}”, solve it, and explain how you checked it.`,
      modelAnswer: `One example is: ${base.prompt} The result is ${right}. ${base.explanation}`,
      rubric: ['Creates a relevant example', 'Solves the example correctly', 'Shows a reasonable check or explanation']
    },
    {
      prompt: `Write two useful facts about “${title}” and explain how one could be applied.`,
      modelAnswer: `A relevant result is ${right}. ${base.explanation} An application is the example in the question: ${base.prompt}`,
      rubric: ['States one correct fact', 'States a second correct fact', 'Explains an application']
    }
  ]
  return examples.slice(0, count).map((item, index) => ({
    ...item, id: `${base.id}-theory-${index + 1}`, topic: base.topic,
    kind: 'theory' as const, marks: item.rubric.length
  }))
}

export function milestoneExamQuestions(subject: string, endWeek: number, topics: Row[]): ExamQuestion[] {
  const bases = milestoneQuestions(subject, endWeek, topics)
  if (bases.length !== 4) return []
  const topicTitle = (id: string) => topics.find(topic => topic.id === id)?.title || id
  const extras = endWeek === 4 ? weekFourExtra(subject, bases.map(item => item.topic)) : []
  const questions: ExamQuestion[] = bases.flatMap((base, index) => [
    { ...base, kind: 'choice' as const, marks: 1 as const },
    ...extras.filter(item => item.topic === base.topic).map(item => ({ ...item, kind: 'choice' as const, marks: 1 as const })),
    ...theoryFor(base, topicTitle(base.topic), endWeek === 4 ? 5 : 4)
  ])
  if (endWeek === 4) for (const [index, pair] of [[bases[0], bases[1]], [bases[2], bases[3]]].entries()) {
    questions.push({
      id: `milestone-${subject}-4-synthesis-${index + 1}`,
      topic: pair[1].topic,
      kind: 'theory',
      prompt: `Connect what you learned in weeks ${index * 2 + 1} and ${index * 2 + 2}: how do “${topicTitle(pair[0].topic)}” and “${topicTitle(pair[1].topic)}” help you solve problems? Give one example from each.`,
      modelAnswer: `For ${topicTitle(pair[0].topic)}: ${pair[0].explanation} For ${topicTitle(pair[1].topic)}: ${pair[1].explanation}`,
      rubric: ['Explains an idea from the first week', 'Explains an idea from the second week', 'Gives relevant examples or a useful connection'],
      marks: 3
    })
  }
  return questions
}
