import type { Row } from './data'

export function milestonePhaseTopics(subject: string, endWeek: number, topics: Row[]) {
  return Array.from({ length: 4 }, (_, index) => endWeek - 3 + index)
    .map(week => topics.filter(topic => topic.subject === subject && Number(topic.week) === week)
      .sort((a, b) => Number(/^w\d+s\d+$/.test(b.id)) - Number(/^w\d+s\d+$/.test(a.id)))[0])
    .filter((topic): topic is Row => Boolean(topic))
}

export function milestoneReadiness(subject: string, endWeek: number, topics: Row[], sessions: Row[]) {
  const blockTopics = milestonePhaseTopics(subject, endWeek, topics)
  const missing = blockTopics.filter(topic => !sessions.some(session =>
    session.subject === subject && session.topic === topic.id && session.status === 'Completed'
  ))
  const incomplete = blockTopics.filter(topic => topic.status !== 'Completed')
  return { ready: blockTopics.length === 4 && missing.length === 0 && incomplete.length === 0, blockTopics, missingSessions: missing, incompleteTopics: incomplete }
}
