// What the practice section remembers in this browser: every attempt, and the optional facts sheet.
// Recordings are never stored; they live in memory until the page reloads (see recordings.ts).

import { useSyncExternalStore } from 'react'
import type { Feedback } from '../../server/practice.mjs'

interface AttemptBase {
  id: string
  /** When it was finished, as an ISO date. */
  at: string
  /** Your own 1 to 4 scores, by criterion name. */
  self: Record<string, number>
  feedback?: Feedback
}
export interface AnswerAttempt extends AttemptBase {
  kind: 'answer'
  topic: string
  question: string
  seconds: number
  said: string
}
export interface CodeAttempt extends AttemptBase {
  kind: 'code'
  task: string
  /** The whole practice-report.md. */
  report: string
  minutes?: number
}
export interface WalkthroughAttempt extends AttemptBase {
  kind: 'walkthrough'
  task: string
  seconds: number
  said: string
  /** The follow-up questions Claude wrote about it, or none yet: then the task's own are used. */
  questions?: string[]
  /** What you typed under each follow-up question. */
  replies: string[]
  replyFeedback?: Feedback
}
export type Attempt = AnswerAttempt | CodeAttempt | WalkthroughAttempt

export interface PracticeData {
  /** Newest first. */
  attempts: Attempt[]
  facts: string
  /** When the clock was started for a task, in ms. */
  started: Record<string, number>
}

export const PRACTICE_KEY = 'clt.practice.v1'
const MAX_ATTEMPTS = 100

const empty = (): PracticeData => ({ attempts: [], facts: '', started: {} })

export function loadPractice(storage?: Pick<Storage, 'getItem'>): PracticeData {
  try {
    const saved = JSON.parse((storage ?? globalThis.localStorage)?.getItem(PRACTICE_KEY) ?? 'null')
    if (!saved || typeof saved !== 'object') return empty()
    return {
      attempts: Array.isArray(saved.attempts) ? saved.attempts.filter(isAttempt) : [],
      facts: typeof saved.facts === 'string' ? saved.facts : '',
      started: saved.started && typeof saved.started === 'object' ? saved.started : {},
    }
  } catch {
    return empty()
  }
}

function isAttempt(a: unknown): a is Attempt {
  if (!a || typeof a !== 'object') return false
  const { id, at, kind, self } = a as Record<string, unknown>
  return typeof id === 'string' && typeof at === 'string' && !!self && typeof self === 'object' && ['answer', 'code', 'walkthrough'].includes(kind as string)
}

/** Saves, letting go of the oldest attempts when the browser runs out of room. */
export function savePractice(data: PracticeData, storage?: Pick<Storage, 'setItem'>) {
  let attempts = data.attempts.slice(0, MAX_ATTEMPTS)
  for (;;) {
    try {
      ;(storage ?? globalThis.localStorage)?.setItem(PRACTICE_KEY, JSON.stringify({ ...data, attempts }))
      return
    } catch {
      // Blocked storage fails even when empty: the data then lasts until the page reloads.
      if (attempts.length === 0) return
      attempts = attempts.slice(0, Math.floor(attempts.length * 0.75))
    }
  }
}

/** The average of the rows that could be judged, or null when there are none. */
export function average(scores: number[]): number | null {
  const judged = scores.filter((s) => s > 0)
  return judged.length ? judged.reduce((a, b) => a + b, 0) / judged.length : null
}

/** An attempt's score out of 4: Claude's when there is one, or else your own. */
export function attemptScore(a: Attempt): { value: number; by: 'Claude' | 'you' } | null {
  const claude = a.feedback && average(a.feedback.scores.map((s) => s.score))
  if (claude) return { value: claude, by: 'Claude' }
  const own = average(Object.values(a.self))
  return own ? { value: own, by: 'you' } : null
}

// The live copy. It sits outside React so that feedback which lands after you switched to another
// section is still kept, and so typing here doesn't redraw the whole app.
let current: PracticeData | null = null
let saving: ReturnType<typeof setTimeout> | undefined
const listeners = new Set<() => void>()
const snapshot = () => (current ??= loadPractice())

function flush() {
  if (saving === undefined) return
  clearTimeout(saving)
  saving = undefined
  savePractice(snapshot())
}

export function updatePractice(change: (data: PracticeData) => PracticeData) {
  current = change(snapshot())
  listeners.forEach((l) => l())
  // Typing changes this on every key, so wait for a pause before writing it all out.
  clearTimeout(saving)
  saving = setTimeout(flush, 300)
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener('pagehide', flush)
  return () => {
    listeners.delete(listener)
  }
}

export const usePractice = () => useSyncExternalStore(subscribe, snapshot)

export const addAttempt = (attempt: Attempt) => updatePractice((d) => ({ ...d, attempts: [attempt, ...d.attempts] }))

export const changeAttempt = <T extends Attempt>(id: string, change: Partial<T>) =>
  updatePractice((d) => ({ ...d, attempts: d.attempts.map((a) => (a.id === id ? ({ ...a, ...change } as Attempt) : a)) }))

/** What every new attempt starts with. */
export const newAttempt = () => ({
  id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
  at: new Date().toISOString(),
  self: {},
})
