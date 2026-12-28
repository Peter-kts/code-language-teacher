// Types for practice.mjs, so the browser code (TypeScript) can import them.
import type { IncomingMessage, ServerResponse } from 'node:http'

export type FeedbackKind = 'answer' | 'code' | 'walkthrough' | 'followups'
export interface Score {
  name: string
  /** 1 to 4, or 0 when there was not enough to judge. */
  score: number
  why: string
  quote: string
}
export interface Feedback {
  scores: Score[]
  strength: string
  fix: string
  claims: string[]
  questions: string[]
}

export const LIMITS: { text: number; facts: number; report: number }
export const RUBRICS: Record<FeedbackKind, { names: string[]; guide: string }>
export function feedbackSchema(names: string[]): Record<string, unknown>
export function handlePractice(req: IncomingMessage, res: ServerResponse): Promise<void>
export function tidyFeedback(reply: Feedback, names: string[], evidence: string): Feedback
