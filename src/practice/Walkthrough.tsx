import { useEffect, useRef, useState } from 'react'
import { PARTS, TASKS, taskById } from './content'
import { AskClaude, FeedbackView, SelfScore } from './Feedback'
import { Clock, DictateOption, LiveVideo, Page, Playback, SaidBox } from './parts'
import { canShareScreen, mediaProblem, openScreen, record, recordings, stopTracks, writeDownSpeech, type Running } from './recordings'
import { addAttempt, changeAttempt, newAttempt, usePractice, type CodeAttempt, type WalkthroughAttempt } from './store'
import { clock, walkthroughLength } from './time'

const LIMIT = 240

const partAt = (seconds: number) => {
  const i = PARTS.findIndex((p) => seconds < p.until)
  return i < 0 ? PARTS.length - 1 : i
}

export function Walkthrough({ open, onOpen, onBack }: { open?: string; onOpen: (id: string | undefined) => void; onBack: () => void }) {
  const { attempts } = usePractice()
  const attempt = attempts.find((a): a is WalkthroughAttempt => a.id === open && a.kind === 'walkthrough')
  const latest = attempts.find((a): a is CodeAttempt => a.kind === 'code')
  const [taskId, setTaskId] = useState(latest?.task ?? TASKS[0].id)
  const [dictate, setDictate] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const [starting, setStarting] = useState(false)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [elapsed, setElapsed] = useState(0)
  const live = useRef<{ stream?: MediaStream; running?: Running; listening?: { stop: () => Promise<string> }; gone: boolean }>({ gone: false })

  useEffect(() => {
    const now = live.current
    now.gone = false
    return () => {
      now.gone = true
      now.running?.cancel()
      void now.listening?.stop()
      stopTracks(now.stream)
    }
  }, [])

  // While you show your editor this page is out of sight, so its tab says the time and the part.
  const part = partAt(elapsed)
  useEffect(() => {
    if (!stream) return
    const before = document.title
    return () => {
      document.title = before
    }
  }, [stream])
  useEffect(() => {
    if (stream) document.title = `${clock(elapsed)} ${PARTS[part].name}`
  }, [stream, elapsed, part])

  const begin = async () => {
    setStarting(true)
    setProblem(null)
    try {
      const opened = await openScreen()
      if (live.current.gone) return stopTracks(opened)
      live.current.stream = opened
      live.current.running = record(opened, (recording, seconds) => {
        const next: WalkthroughAttempt = { ...newAttempt(), kind: 'walkthrough', task: taskId, seconds, said: '', replies: [] }
        recordings.set(next.id, recording)
        addAttempt(next)
        void live.current.listening?.stop().then((said) => said && changeAttempt<WalkthroughAttempt>(next.id, { said }))
        live.current.listening = undefined
        live.current.running = undefined
        stopTracks(opened)
        setStream(null)
        onOpen(next.id)
      })
      if (dictate) live.current.listening = writeDownSpeech()
      setElapsed(0)
      setStream(opened)
    } catch (error) {
      stopTracks(live.current.stream)
      setProblem(mediaProblem(error, 'screen'))
    } finally {
      setStarting(false)
    }
  }

  if (stream)
    return (
      <div className="practice-page stage recording">
        <div className="stage-top">
          <span role="status">Recording your screen and microphone</span>
          <Clock seconds={LIMIT} up onDone={() => live.current.running?.stop()} onTick={setElapsed} className="stage-clock small" />
        </div>
        <Timeline at={part} />
        <p className="stage-say">{PARTS[part].say}</p>
        <div className="stage-body">
          <LiveVideo stream={stream} label="The screen you are sharing" />
          <div className="stage-side">
            <p>Switch to your editor and start talking. The time and the current part also show in the name of this browser tab.</p>
            <p className="practice-hint">Recording stops by itself at {clock(LIMIT)}.</p>
            <button className="primary" onClick={() => live.current.running?.stop()}>
              Stop and review
            </button>
          </div>
        </div>
      </div>
    )

  if (attempt) return <Review key={attempt.id} attempt={attempt} change={changeFor(attempt.id)} onBack={onBack} onAgain={() => onOpen(undefined)} />

  return (
    <Page title="Walkthrough" lead="Share your screen and explain your change out loud in 2 to 4 minutes, as if a senior engineer were watching. Then answer a few questions about it." onBack={onBack}>
      <div className="practice-box">
        <h3>Four parts, in this order</h3>
        <Timeline />
        <ul className="part-list">
          {PARTS.map((p) => (
            <li key={p.name}>
              <strong>{p.name}</strong> <span>{p.say}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="practice-box setup">
        <label className="practice-field">
          <strong>Which change are you explaining?</strong>
          <select className="practice-input" value={taskId} onChange={(e) => setTaskId(e.target.value)}>
            {TASKS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.kind}: {t.title}
              </option>
            ))}
          </select>
          <span>{attempts.some((a) => a.kind === 'code' && a.task === taskId) ? 'Your latest report for this task goes along, so the feedback is about your own code.' : 'You have not added a report for this task yet. You can still practice, but do the repo task first for the best feedback.'}</span>
        </label>
        <DictateOption checked={dictate} onChange={setDictate} />
        {(problem || !canShareScreen()) && (
          <p className="error" role="alert">
            {problem ?? 'This browser cannot record the screen. Open this page on a computer.'}
          </p>
        )}
        <div className="practice-actions">
          <button className="primary" onClick={begin} disabled={starting || !canShareScreen()}>
            {starting ? 'Pick what to share…' : 'Share my screen and start'}
          </button>
          <span className="practice-hint">Have your editor open on the diff first. Nothing is uploaded.</span>
        </div>
      </div>
    </Page>
  )
}

const changeFor = (id: string) => (next: Partial<WalkthroughAttempt>) => changeAttempt<WalkthroughAttempt>(id, next)

/** The four parts as a bar, each as wide as the time it gets. */
function Timeline({ at }: { at?: number }) {
  return (
    <ol className="timeline">
      {PARTS.map((p, i) => {
        const from = i ? PARTS[i - 1].until : 0
        return (
          <li key={p.name} style={{ flexGrow: p.until - from }} className={at === i ? 'now' : at !== undefined && i < at ? 'done' : undefined} aria-current={at === i ? 'step' : undefined}>
            <strong>{p.name}</strong>
            <span>
              {clock(from)} to {clock(p.until)}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

function Review({ attempt, change, onBack, onAgain }: { attempt: WalkthroughAttempt; change: (next: Partial<WalkthroughAttempt>) => void; onBack: () => void; onAgain: () => void }) {
  const { attempts, facts } = usePractice()
  const task = taskById(attempt.task)!
  const report = attempts.find((a): a is CodeAttempt => a.kind === 'code' && a.task === attempt.task)?.report
  const context = { ticket: task.ticket.join('\n\n'), report, facts }
  const questions = attempt.questions ?? task.followups
  const answered = questions.map((_, i) => attempt.replies[i] ?? '')
  return (
    <Page title="Review your walkthrough" lead={task.title} onBack={onBack}>
      <div className="review-grid">
        <div className="practice-box review-video">
          <Playback id={attempt.id} name="walkthrough" />
          <p>
            <strong>{clock(attempt.seconds)}</strong> · {walkthroughLength(attempt.seconds)}
          </p>
        </div>
        <div className="review-steps">
          <div className="practice-box">
            <h3>1. Score yourself</h3>
            <SelfScore criteria={PARTS} scores={attempt.self} onScore={(self) => change({ self })} />
          </div>
          <div className="practice-box">
            <h3>2. Get Claude's view</h3>
            <SaidBox value={attempt.said} onChange={(said) => change({ said })} />
            <AskClaude
              label="Score my walkthrough"
              again={!!attempt.feedback}
              missing={attempt.said.trim() ? null : 'Write what you said first.'}
              request={{ kind: 'walkthrough', said: attempt.said, seconds: attempt.seconds, ...context }}
              onFeedback={(feedback) =>
                // Once you have started answering, the questions stay as they are.
                change(answered.some((r) => r.trim()) || !feedback.questions.length ? { feedback } : { feedback, questions: feedback.questions.slice(0, 3), replies: [] })
              }
            />
            {attempt.feedback && <FeedbackView feedback={attempt.feedback} criteria={PARTS} self={attempt.self} questions={false} />}
          </div>
          <div className="practice-box">
            <h3>3. Answer the follow-up questions</h3>
            <p className="practice-hint">{attempt.questions ? 'Claude wrote these about your walkthrough.' : 'Common questions for this task. Once Claude has scored your walkthrough, it writes questions about yours.'} Say each answer out loud first, then type it.</p>
            {questions.map((q, i) => (
              <label key={q} className="practice-field">
                <strong>
                  {i + 1}. {q}
                </strong>
                <textarea
                  className="practice-input"
                  rows={3}
                  maxLength={3000}
                  value={answered[i]}
                  onChange={(e) => change({ replies: answered.map((r, j) => (j === i ? e.target.value : r)) })}
                />
              </label>
            ))}
            <AskClaude
              label="Score my follow-up answers"
              again={!!attempt.replyFeedback}
              missing={answered.some((r) => r.trim()) ? null : 'Answer at least one question first.'}
              request={{ kind: 'followups', questions, said: answered.map((r, i) => `${i + 1}. ${r.trim() || '(not answered)'}`).join('\n\n'), ...context }}
              onFeedback={(replyFeedback) => change({ replyFeedback })}
            />
            {attempt.replyFeedback && <FeedbackView feedback={attempt.replyFeedback} criteria={questions.map((q, i) => ({ name: `Question ${i + 1}`, hint: q }))} questions={false} />}
          </div>
        </div>
      </div>
      <div className="practice-actions">
        <button onClick={onAgain}>Record another walkthrough</button>
      </div>
    </Page>
  )
}
