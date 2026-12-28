import { useEffect, useState, type ReactNode } from 'react'
import { CODE_CRITERIA, TASKS, taskById, type Task } from './content'
import { AskClaude, FeedbackView } from './Feedback'
import { Page } from './parts'
import { diffLine, parseReport, type Report } from './report'
import { addAttempt, changeAttempt, newAttempt, updatePractice, usePractice, type CodeAttempt } from './store'

const MAX_REPORT = 80_000

export function RepoTask({ open, onOpen, onBack, onWalkthrough }: { open?: string; onOpen: (id: string | undefined) => void; onBack: () => void; onWalkthrough: () => void }) {
  const { attempts } = usePractice()
  const attempt = attempts.find((a): a is CodeAttempt => a.id === open && a.kind === 'code')
  const [picked, setPicked] = useState(TASKS[0].id)
  if (attempt) return <Results key={attempt.id} attempt={attempt} onBack={onBack} onAgain={() => onOpen(undefined)} onWalkthrough={onWalkthrough} />
  const task = taskById(picked)!
  return (
    <Page
      title="Repo task"
      lead="A small TypeScript project with a ticket to solve, in your own editor. AI tools are allowed, so use them the way you would at work and check what they write."
      onBack={onBack}
    >
      <div className="task-picker" role="group" aria-label="Task">
        {TASKS.map((t) => (
          <button key={t.id} className={t.id === picked ? 'task-card picked' : 'task-card'} aria-pressed={t.id === picked} onClick={() => setPicked(t.id)}>
            <span className="chip">{t.kind}</span>
            <strong>{t.title}</strong>
            <span>
              {t.size} · aim for {t.minutes} minutes
            </span>
          </button>
        ))}
      </div>
      <TaskSteps key={task.id} task={task} onOpen={onOpen} />
    </Page>
  )
}

function TaskSteps({ task, onOpen }: { task: Task; onOpen: (id: string) => void }) {
  return (
    <ol className="steps">
      <Step title="Download the project">
        <p>Unzip it and open the folder in your editor.</p>
        <a className="button primary" href={`/practice/${task.id}.zip`} download>
          Download {task.id}.zip
        </a>
      </Step>
      <Step title="Set it up">
        <p>In a terminal, inside the folder. You need Git and Node 22.13 or newer.</p>
        <Command text="npm install" />
        <Command text="npm test" />
      </Step>
      <Step title="Solve the ticket">
        <blockquote className="ticket">
          {task.ticket.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </blockquote>
        <ul>
          {task.rules.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        <TaskClock task={task} />
      </Step>
      <Step title="Check your work">
        <p>This runs nine checks and writes a file called practice-report.md in the folder.</p>
        <Command text="npm run score" />
      </Step>
      <Step title="See your results here">
        <AddReport onOpen={onOpen} />
      </Step>
    </ol>
  )
}

const Step = ({ title, children }: { title: string; children: ReactNode }) => (
  <li className="step">
    <h3>{title}</h3>
    {children}
  </li>
)

function Command({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 1500)
    return () => clearTimeout(timer)
  }, [copied])
  return (
    <div className="command">
      <code>{text}</code>
      <button onClick={() => navigator.clipboard?.writeText(text).then(() => setCopied(true), () => {})} aria-label={`Copy ${text}`}>
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  )
}

const minutesSince = (from: number) => Math.floor((Date.now() - from) / 60_000)

function TaskClock({ task }: { task: Task }) {
  const { started } = usePractice()
  const from = started[task.id]
  const [, redraw] = useState(0)
  useEffect(() => {
    if (!from) return
    const timer = setInterval(() => redraw((n) => n + 1), 15_000)
    return () => clearInterval(timer)
  }, [from])
  const set = (at: number) => updatePractice((d) => ({ ...d, started: { ...d.started, [task.id]: at } }))
  return (
    <div className="practice-actions">
      {from ? (
        <>
          <span role="timer">
            <strong>{minutesSince(from)} min</strong> of about {task.minutes}
          </span>
          <button onClick={() => set(0)}>Reset the clock</button>
        </>
      ) : (
        <>
          <button onClick={() => set(Date.now())}>Start the clock</button>
          <span className="practice-hint">Optional. It keeps running if you close this page.</span>
        </>
      )}
    </div>
  )
}

function AddReport({ onOpen }: { onOpen: (id: string) => void }) {
  const { started } = usePractice()
  const [over, setOver] = useState(false)
  const [pasting, setPasting] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  const add = (text: string) => {
    const report = parseReport(text)
    if (!report || !taskById(report.task)) return setProblem('That is not a practice report. Run "npm run score" in the project, then add the practice-report.md it writes.')
    if (text.length > MAX_REPORT) return setProblem('That report is too long. The change should be small: check that nothing extra ended up in the diff.')
    const from = started[report.task]
    const attempt: CodeAttempt = { ...newAttempt(), kind: 'code', task: report.task, report: text, ...(from ? { minutes: Math.max(1, minutesSince(from)) } : {}) }
    addAttempt(attempt)
    updatePractice((d) => ({ ...d, started: { ...d.started, [report.task]: 0 } }))
    onOpen(attempt.id)
  }
  const read = (file: File | undefined) => file?.text().then(add, () => setProblem('That file could not be read. Try pasting its text instead.'))

  return (
    <>
      <div
        className={over ? 'drop over' : 'drop'}
        onDragOver={(e) => {
          e.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setOver(false)
          void read(e.dataTransfer.files[0])
        }}
      >
        <p>Drop practice-report.md here</p>
        <div className="practice-actions">
          <label className="button primary">
            Choose the file
            <input
              type="file"
              accept=".md,text/markdown,text/plain"
              onChange={(e) => {
                void read(e.target.files?.[0])
                // So picking the same file again, after another run, still counts as a change.
                e.target.value = ''
              }}
            />
          </label>
          <button onClick={() => setPasting(!pasting)} aria-expanded={pasting}>
            Paste it instead
          </button>
        </div>
        {pasting && <textarea className="practice-input" rows={5} aria-label="Report text" placeholder="# Practice report: …" onChange={(e) => e.target.value.trim() && add(e.target.value)} />}
      </div>
      {problem && (
        <p className="error" role="alert">
          {problem}
        </p>
      )}
    </>
  )
}

function Results({ attempt, onBack, onAgain, onWalkthrough }: { attempt: CodeAttempt; onBack: () => void; onAgain: () => void; onWalkthrough: () => void }) {
  const task = taskById(attempt.task)!
  const report = parseReport(attempt.report)
  if (!report) return <Page title="Repo task results" lead="This report can no longer be read." onBack={onBack}><button onClick={onAgain}>Back to the task</button></Page>
  const all = report.passed === report.checks.length
  return (
    <Page title={task.title} lead={`${task.kind}${attempt.minutes ? ` · took ${attempt.minutes} min, aiming for ${task.minutes}` : ''}`} onBack={onBack}>
      <div className="practice-box">
        <h3 className={all ? 'verdict good' : 'verdict look'}>
          {report.passed} of {report.checks.length} checks passed
        </h3>
        <p className="practice-hint">{all ? 'Everything the checks can measure is in place. Next, read it the way a reviewer would.' : 'Start with the ones marked "Look at this", fix them, and run "npm run score" again.'}</p>
        <CheckList report={report} />
      </div>
      <div className="practice-box">
        <h3>Get Claude's view of your code</h3>
        <p className="practice-hint">Claude reads your diff and says what a reviewer would. It sees the ticket and the report, nothing else.</p>
        <AskClaude
          label="Review my change"
          again={!!attempt.feedback}
          missing={null}
          request={{ kind: 'code', ticket: task.ticket.join('\n\n'), report: attempt.report }}
          onFeedback={(feedback) => changeAttempt<CodeAttempt>(attempt.id, { feedback })}
        />
        {attempt.feedback && <FeedbackView feedback={attempt.feedback} criteria={CODE_CRITERIA} />}
      </div>
      <details className="practice-box">
        <summary>Your change, line by line</summary>
        <pre className="diff">
          {report.diff.split('\n').map((line, i) => (
            <span key={i} className={`diff-${diffLine(line)}`}>
              {line || ' '}
            </span>
          ))}
        </pre>
      </details>
      <div className="practice-actions">
        <button className="primary" onClick={onWalkthrough}>
          Next: explain it out loud
        </button>
        <button onClick={onAgain}>Add a newer report</button>
      </div>
    </Page>
  )
}

function CheckList({ report }: { report: Report }) {
  // What needs work comes first.
  const sorted = [...report.checks].sort((a, b) => Number(a.ok) - Number(b.ok))
  return (
    <ul className="checks">
      {sorted.map((c) => (
        <li key={c.label} className={c.ok ? 'check ok' : 'check look'}>
          <span className="check-mark">{c.ok ? 'Passed' : 'Look at this'}</span>
          <div>
            <strong>{c.label}</strong>
            {c.advice && <p>{c.advice}</p>}
            {c.details.length > 0 && <pre>{c.details.join('\n')}</pre>}
          </div>
        </li>
      ))}
    </ul>
  )
}
