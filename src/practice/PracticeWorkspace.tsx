import { useEffect, useRef, useState } from 'react'
import { RepoTask } from './RepoTask'
import { VideoAnswers } from './VideoAnswers'
import { Walkthrough } from './Walkthrough'
import { taskById } from './content'
import { recordings } from './recordings'
import { parseReport } from './report'
import { attemptScore, updatePractice, usePractice, type Attempt } from './store'
import { clock } from './time'

export type PracticePage = 'home' | Attempt['kind']
/** Which page shows, and which finished attempts it is open on. */
export interface PracticeView {
  page: PracticePage
  open: string[]
}
export const PRACTICE_HOME: PracticeView = { page: 'home', open: [] }

export const PRACTICE_PAGES: { id: PracticePage; label: string }[] = [
  { id: 'home', label: 'Overview' },
  { id: 'answer', label: '1 Video' },
  { id: 'code', label: '2 Repo' },
  { id: 'walkthrough', label: '3 Walkthrough' },
]

const STEPS: { kind: Attempt['kind']; title: string; what: string; time: string; ai: boolean; start: string }[] = [
  { kind: 'answer', title: 'Video answers', what: 'Answer interview questions on camera. One minute to think, one take each.', time: '20 min', ai: false, start: 'Start answering' },
  { kind: 'code', title: 'Repo task', what: 'Fix a bug or add a small feature in a real TypeScript project, in your own editor.', time: '45 to 60 min', ai: true, start: 'Pick a task' },
  { kind: 'walkthrough', title: 'Walkthrough', what: 'Record your screen, explain your change, then answer "why did you do it this way?"', time: '10 min', ai: false, start: 'Explain my change' },
]

/** Practice for a remote technical interview: video answers, a repo task, and explaining it. */
export function PracticeWorkspace({ view, setView }: { view: PracticeView; setView: (view: PracticeView) => void }) {
  const go = (page: PracticePage, open: string[] = []) => setView({ page, open })
  const home = () => go('home')
  const ref = useRef<HTMLElement>(null)
  // A new page starts at its top.
  useEffect(() => {
    ref.current?.scrollTo({ top: 0 })
  }, [view])
  return (
    <main className="pane practice" ref={ref}>
      {view.page === 'home' && <Home go={go} />}
      {view.page === 'answer' && <VideoAnswers open={view.open} onOpen={(ids) => go('answer', ids)} onBack={home} />}
      {view.page === 'code' && <RepoTask open={view.open[0]} onOpen={(id) => go('code', id ? [id] : [])} onBack={home} onWalkthrough={() => go('walkthrough')} />}
      {view.page === 'walkthrough' && <Walkthrough open={view.open[0]} onOpen={(id) => go('walkthrough', id ? [id] : [])} onBack={home} />}
    </main>
  )
}

function Home({ go }: { go: (page: PracticePage, open?: string[]) => void }) {
  const { attempts } = usePractice()
  return (
    <div className="practice-page">
      <h2>Interview practice</h2>
      <p className="practice-lead">Three parts that copy a remote technical interview. Do them in order the first time, or jump to the one you want to work on.</p>
      <ol className="practice-cards">
        {STEPS.map((step, i) => {
          const done = attempts.filter((a) => a.kind === step.kind)
          return (
            <li key={step.kind} className="practice-card">
              <span className="card-number" aria-hidden="true">
                {i + 1}
              </span>
              <h3>{step.title}</h3>
              <p>{step.what}</p>
              <p className="card-facts">
                <span className="chip">{step.time}</span>
                <span className={step.ai ? 'chip chip-yes' : 'chip chip-no'}>{step.ai ? 'AI allowed' : 'No AI'}</span>
              </p>
              <p className="card-state">{done.length ? `Done ${done.length === 1 ? 'once' : `${done.length} times`}${lastScore(done)}` : 'Not started yet'}</p>
              <button className="primary" onClick={() => go(step.kind)}>
                {step.start}
              </button>
            </li>
          )
        })}
      </ol>
      <Facts />
      <History attempts={attempts} go={go} />
    </div>
  )
}

function lastScore(done: Attempt[]) {
  const latest = done.map(resultText).find(Boolean)
  return latest ? `. Latest: ${latest}` : ''
}

function resultText(a: Attempt): string {
  if (a.kind === 'code') {
    const report = parseReport(a.report)
    return report ? `${report.passed} of ${report.checks.length} checks` : ''
  }
  const score = attemptScore(a)
  return score ? `${score.value.toFixed(1)} of 4 by ${score.by}` : ''
}

function Facts() {
  const { facts } = usePractice()
  return (
    <details className="practice-box">
      <summary>Your facts {facts.trim() ? '' : '(optional)'}</summary>
      <label className="practice-field">
        <span>
          List what is true about your experience: projects, your part in them, what you have and have not used. Claude then points out anything you say that goes further than this. It is saved only in this
          browser, and sent along when you ask Claude to score something you said.
        </span>
        <textarea
          className="practice-input"
          rows={7}
          maxLength={8000}
          value={facts}
          onChange={(e) => updatePractice((d) => ({ ...d, facts: e.target.value }))}
          placeholder={'5 years of React\nUsed Postgres at work, never tuned it\nMy AI agent setup is a personal project'}
        />
      </label>
    </details>
  )
}

const NAMES: Record<Attempt['kind'], string> = { answer: 'Video answer', code: 'Repo task', walkthrough: 'Walkthrough' }

function History({ attempts, go }: { attempts: Attempt[]; go: (page: PracticePage, open?: string[]) => void }) {
  const [sure, setSure] = useState(false)
  if (attempts.length === 0) return null
  return (
    <section className="practice-box">
      <h3>Your attempts</h3>
      <ul className="attempts">
        {attempts.map((a) => (
          <li key={a.id}>
            <button className="attempt" onClick={() => go(a.kind, [a.id])}>
              <span className="attempt-kind">{NAMES[a.kind]}</span>
              <span className="attempt-title">{a.kind === 'answer' ? a.question : (taskById(a.task)?.title ?? a.task)}</span>
              <span className="attempt-score">{resultText(a) || (a.kind === 'code' ? '' : `${clock(a.seconds)}, not scored`)}</span>
              <time dateTime={a.at}>{new Date(a.at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</time>
            </button>
          </li>
        ))}
      </ul>
      <div className="practice-actions">
        {sure ? (
          <>
            <span>This deletes all attempts and their scores. Your facts stay.</span>
            <button
              onClick={() => {
                for (const { url } of recordings.values()) URL.revokeObjectURL(url)
                recordings.clear()
                updatePractice((d) => ({ ...d, attempts: [] }))
              }}
            >
              Delete them
            </button>
            <button onClick={() => setSure(false)}>Keep them</button>
          </>
        ) : (
          <button onClick={() => setSure(true)}>Clear attempts…</button>
        )}
      </div>
    </section>
  )
}
