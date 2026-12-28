import { useRef, useState } from 'react'
import type { Feedback, FeedbackKind } from '../../server/practice.mjs'
import { loadPasscode, passcodeHeader, savePasscode } from '../chat/passcode'
import type { Criterion } from './content'

const WORDS = ['Not enough to judge', 'Not there', 'A little', 'Mostly there', 'Clearly there']

/** Score yourself from 1 to 4 on each row. */
export function SelfScore({ criteria, scores, onScore }: { criteria: Criterion[]; scores: Record<string, number>; onScore: (scores: Record<string, number>) => void }) {
  return (
    <>
      <p className="practice-hint">1 is not there, 4 is clearly there.</p>
      <ul className="score-list">
        {criteria.map(({ name, hint }) => (
          <li key={name} className="score-row self">
            <div className="score-name">
              <strong>{name}</strong>
              <span>{hint}</span>
            </div>
            <div className="score-picks" role="group" aria-label={`Your score for ${name}`}>
              {[1, 2, 3, 4].map((n) => (
                <button
                  key={n}
                  aria-pressed={scores[name] === n}
                  aria-label={`${n}: ${WORDS[n]}`}
                  title={WORDS[n]}
                  className={scores[name] === n ? 'score-pick picked' : 'score-pick'}
                  onClick={() => onScore({ ...scores, [name]: n })}
                >
                  {n}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

/** Everything Claude said: what to do about it first, then the score and reason for each row. */
export function FeedbackView({ feedback, criteria, self, questions = true }: { feedback: Feedback; criteria: Criterion[]; self?: Record<string, number>; questions?: boolean }) {
  return (
    <div className="feedback">
      <FeedbackNotes feedback={feedback} questions={questions} />
      <ul className="score-list">
        {criteria.map(({ name, hint }) => {
          const row = feedback.scores.find((s) => s.name === name)
          if (!row) return null
          return (
            <li key={name} className="score-row">
              <span className={`score-mark mark-${row.score}`} aria-hidden="true">
                {row.score || '?'}
              </span>
              <div className="score-why">
                <p>
                  <strong>{name}</strong> <span className={`mark-${row.score}`}>{WORDS[row.score]}</span>
                  {self?.[name] ? <span className="practice-hint">You gave it {self[name]}</span> : null}
                </p>
                {!self && <p className="practice-hint">{hint}</p>}
                <p>{row.why}</p>
                {row.quote && <blockquote>{row.quote}</blockquote>}
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function FeedbackNotes({ feedback, questions }: { feedback: Feedback; questions: boolean }) {
  return (
    <div className="notes">
      <div className="note note-good">
        <h4>Keep doing this</h4>
        <p>{feedback.strength}</p>
      </div>
      <div className="note note-fix">
        <h4>Change this next time</h4>
        <p>{feedback.fix}</p>
      </div>
      {feedback.claims.length > 0 && (
        <div className="note note-warn">
          <h4>Not backed up by your facts</h4>
          <List items={feedback.claims} />
        </div>
      )}
      {questions && feedback.questions.length > 0 && (
        <div className="note">
          <h4>An interviewer might ask next</h4>
          <List items={feedback.questions} />
        </div>
      )}
    </div>
  )
}

const List = ({ items }: { items: string[] }) => (
  <ul>
    {items.map((item) => (
      <li key={item}>{item}</li>
    ))}
  </ul>
)

export interface FeedbackRequest {
  kind: FeedbackKind
  said?: string
  question?: string
  questions?: string[]
  ticket?: string
  report?: string
  facts?: string
  seconds?: number
}

/** The button that asks Claude, with everything that can happen after pressing it. */
export function AskClaude({
  label,
  request,
  missing,
  onFeedback,
  again,
}: {
  label: string
  request: FeedbackRequest
  /** Why it can't be asked yet, or null when it can. */
  missing: string | null
  onFeedback: (feedback: Feedback) => void
  /** There is feedback already, so this asks for a fresh one. */
  again: boolean
}) {
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const [locked, setLocked] = useState(false)
  const [passcode, setPasscode] = useState('')
  const asking = useRef(false)

  const ask = async () => {
    if (asking.current) return
    asking.current = true
    setBusy(true)
    setProblem(null)
    try {
      const res = await fetch('/api/practice', {
        method: 'POST',
        headers: { 'content-type': 'application/json', ...passcodeHeader(loadPasscode()) },
        body: JSON.stringify(request),
      })
      if (res.status === 401) {
        setLocked(true)
        if (loadPasscode()) setProblem('That passcode was not accepted.')
        return
      }
      if (!res.ok) throw new Error((await res.text()) || `The server answered ${res.status}.`)
      if (!res.headers.get('content-type')?.includes('json')) throw new Error('The feedback service is not running here.')
      onFeedback(await res.json())
    } catch (error) {
      setProblem(error instanceof TypeError ? 'The server could not be reached. Check your connection and try again.' : (error as Error).message)
    } finally {
      asking.current = false
      setBusy(false)
    }
  }

  return (
    <div className="ask-claude">
      <div className="practice-actions">
        <button className="primary" onClick={ask} disabled={busy || missing !== null}>
          {busy ? 'Claude is reading…' : again ? `${label} again` : label}
        </button>
        <span className="practice-hint" role="status">
          {busy ? 'This usually takes less than a minute.' : missing}
        </span>
      </div>
      {locked && (
        <form
          className="practice-actions"
          onSubmit={(e) => {
            e.preventDefault()
            if (!passcode.trim()) return
            savePasscode(passcode.trim())
            setPasscode('')
            setLocked(false)
            ask()
          }}
        >
          <input className="practice-input" type="password" autoFocus aria-label="Chat passcode" placeholder="Enter the chat passcode" value={passcode} onChange={(e) => setPasscode(e.target.value)} />
          <button type="submit">Unlock</button>
        </form>
      )}
      {problem && (
        <p className="error" role="alert">
          {problem}
        </p>
      )}
    </div>
  )
}
