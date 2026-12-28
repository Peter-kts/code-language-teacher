import { useEffect, useRef, useState } from 'react'
import { ANSWER_CRITERIA, QUESTIONS, type Question } from './content'
import { AskClaude, FeedbackView, SelfScore } from './Feedback'
import { Clock, DictateOption, LiveVideo, Page, Playback, SaidBox } from './parts'
import { mediaProblem, openCamera, record, recordings, stopTracks, writeDownSpeech, type Running } from './recordings'
import { addAttempt, changeAttempt, newAttempt, usePractice, type AnswerAttempt } from './store'
import { answerLength, clock } from './time'

const THINK_SECONDS = 60
const LIMITS = [90, 120, 180]

interface Asked {
  topic: string
  text: string
}
const pick = (q: Question): Asked => ({ topic: q.topic, text: q.ask[Math.floor(Math.random() * q.ask.length)] })

type Stage = { stream: MediaStream; queue: Asked[]; at: number; phase: 'think' | 'record' | 'saving' }

export function VideoAnswers({ open, onOpen, onBack }: { open: string[]; onOpen: (ids: string[]) => void; onBack: () => void }) {
  const [topic, setTopic] = useState('all')
  const [limit, setLimit] = useState(120)
  const [dictate, setDictate] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const [starting, setStarting] = useState(false)
  const [stage, setStage] = useState<Stage | null>(null)
  // What is running right now, for the buttons, the timers and leaving the page.
  const live = useRef<{ stream?: MediaStream; running?: Running; listening?: { stop: () => Promise<string> }; ids: string[]; quit: boolean; gone: boolean }>({ ids: [], quit: false, gone: false })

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

  const begin = async () => {
    setStarting(true)
    setProblem(null)
    try {
      const stream = await openCamera()
      if (live.current.gone) return stopTracks(stream)
      Object.assign(live.current, { stream, ids: [], quit: false })
      const picked = topic === 'all' ? QUESTIONS : QUESTIONS.filter((q) => q.topic === topic)
      setStage({ stream, queue: picked.map(pick), at: 0, phase: 'think' })
    } catch (error) {
      setProblem(mediaProblem(error, 'camera'))
    } finally {
      setStarting(false)
    }
  }

  const finish = () => {
    stopTracks(live.current.stream)
    setStage(null)
    if (live.current.ids.length) onOpen(live.current.ids)
  }

  const startRecording = () => {
    if (!stage || stage.phase !== 'think') return
    const { stream, queue, at } = stage
    const asked = queue[at]
    try {
      const running = record(stream, (recording, seconds) => {
        const attempt: AnswerAttempt = { ...newAttempt(), kind: 'answer', topic: asked.topic, question: asked.text, seconds, said: '' }
        recordings.set(attempt.id, recording)
        addAttempt(attempt)
        void live.current.listening?.stop().then((said) => said && changeAttempt<AnswerAttempt>(attempt.id, { said }))
        live.current.listening = undefined
        live.current.running = undefined
        live.current.ids = [...live.current.ids, attempt.id]
        if (live.current.quit || at + 1 >= queue.length) finish()
        else setStage({ stream, queue, at: at + 1, phase: 'think' })
      })
      live.current.running = running
      if (dictate) live.current.listening = writeDownSpeech()
      setStage({ ...stage, phase: 'record' })
    } catch (error) {
      stopTracks(stream)
      setStage(null)
      setProblem(mediaProblem(error, 'camera'))
    }
  }

  const stopRecording = () => {
    if (!live.current.running) return
    setStage((s) => s && { ...s, phase: 'saving' })
    live.current.running.stop()
  }

  const quit = () => {
    live.current.quit = true
    if (live.current.running) stopRecording()
    else finish()
  }

  if (stage) {
    const { queue, at, phase, stream } = stage
    const recording = phase !== 'think'
    return (
      <div className={recording ? 'practice-page stage recording' : 'practice-page stage'}>
        <div className="stage-top">
          <span>
            Question {at + 1} of {queue.length}
          </span>
          <button onClick={quit}>End here and review</button>
        </div>
        <h2 className="stage-question">{queue[at].text}</h2>
        <div className="stage-body">
          <LiveVideo stream={stream} label="Your camera" mirrored />
          <div className="stage-side">
            <p className="stage-phase" role="status">
              {phase === 'think' ? 'Think about your answer' : phase === 'record' ? 'Recording' : 'Saving…'}
            </p>
            {phase === 'think' && <Clock key={`think-${at}`} seconds={THINK_SECONDS} onDone={startRecording} className="stage-clock" />}
            {phase === 'record' && <Clock key={`record-${at}`} seconds={limit} onDone={stopRecording} className="stage-clock" />}
            <p className="practice-hint">
              {phase === 'think' ? 'Recording starts by itself when this reaches zero.' : 'One take. Aim to be done in 60 to 90 seconds.'}
            </p>
            {phase === 'think' ? (
              <button className="primary" onClick={startRecording}>
                I'm ready, start recording
              </button>
            ) : (
              <button className="primary" onClick={stopRecording} disabled={phase === 'saving'}>
                I'm done with this answer
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  if (open.length) return <Review key={open.join()} ids={open} onBack={onBack} onAgain={() => onOpen([])} />

  return (
    <Page
      title="Video answers"
      lead="You see a question, get one minute to think, and then the camera starts by itself. You get one take, like the real thing, so do this without AI and without a script."
      onBack={onBack}
    >
      <div className="practice-box setup">
        <label className="practice-field">
          <strong>Which questions?</strong>
          <select className="practice-input" value={topic} onChange={(e) => setTopic(e.target.value)}>
            <option value="all">All eight, one after the other (about 20 minutes)</option>
            {QUESTIONS.map((q) => (
              <option key={q.topic} value={q.topic}>
                Only: {q.topic}
              </option>
            ))}
          </select>
        </label>
        <fieldset className="practice-field">
          <legend>
            <strong>Longest answer</strong>
          </legend>
          <span>Recording stops here. Most interviewers hope for 60 to 90 seconds.</span>
          <div className="choice-row">
            {LIMITS.map((s) => (
              <button key={s} className={limit === s ? 'choice picked' : 'choice'} aria-pressed={limit === s} onClick={() => setLimit(s)}>
                {clock(s)}
              </button>
            ))}
          </div>
        </fieldset>
        <DictateOption checked={dictate} onChange={setDictate} />
        {problem && (
          <p className="error" role="alert">
            {problem}
          </p>
        )}
        <div className="practice-actions">
          <button className="primary" onClick={begin} disabled={starting}>
            {starting ? 'Waiting for your camera…' : 'Turn on camera and start'}
          </button>
          <span className="practice-hint">Your video stays in this tab. Nothing is uploaded.</span>
        </div>
      </div>
      <div className="practice-box">
        <h3>A shape that fits in 90 seconds</h3>
        <ol className="shape">
          <li>
            <strong>The situation</strong> <span>One sentence on the problem and who had it.</span>
          </li>
          <li>
            <strong>What you did</strong> <span>The decision you made, and the option you turned down.</span>
          </li>
          <li>
            <strong>What went wrong</strong> <span>One edge case, limit or failure.</span>
          </li>
          <li>
            <strong>How it ended</strong> <span>The result, and what you would do differently.</span>
          </li>
        </ol>
      </div>
    </Page>
  )
}

function Review({ ids, onBack, onAgain }: { ids: string[]; onBack: () => void; onAgain: () => void }) {
  const { attempts, facts } = usePractice()
  const [at, setAt] = useState(0)
  const shown = ids.map((id) => attempts.find((a) => a.id === id)).filter((a): a is AnswerAttempt => a?.kind === 'answer')
  const answer = shown[Math.min(at, shown.length - 1)]
  if (!answer)
    return (
      <Page title="Review your answers" lead="This answer is no longer saved." onBack={onBack}>
        <button onClick={onAgain}>Record a new one</button>
      </Page>
    )
  const change = (next: Partial<AnswerAttempt>) => changeAttempt<AnswerAttempt>(answer.id, next)
  const cover = QUESTIONS.find((q) => q.topic === answer.topic)?.cover ?? []
  return (
    <Page title={shown.length > 1 ? 'Review your answers' : 'Review your answer'} lead="Watch it, score yourself, then see if Claude agrees." onBack={onBack}>
      {shown.length > 1 && (
        <nav className="choice-row" aria-label="Answers">
          {shown.map((a, i) => (
            <button key={a.id} className={a === answer ? 'choice picked' : 'choice'} aria-pressed={a === answer} aria-label={`Answer ${i + 1}: ${a.topic}`} title={a.topic} onClick={() => setAt(i)}>
              {i + 1}
              {a.feedback ? ' ✓' : ''}
            </button>
          ))}
        </nav>
      )}
      <h3 className="review-question">{answer.question}</h3>
      <div className="review-grid">
        <div className="practice-box review-video">
          <Playback key={answer.id} id={answer.id} name={`answer-${at + 1}`} />
          <p>
            <strong>{clock(answer.seconds)}</strong> · {answerLength(answer.seconds)}
          </p>
          <h4>A strong answer covers</h4>
          <ul>
            {cover.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
        <div className="review-steps">
          <div className="practice-box">
            <h3>1. Score yourself</h3>
            <SelfScore criteria={ANSWER_CRITERIA} scores={answer.self} onScore={(self) => change({ self })} />
          </div>
          <div className="practice-box">
            <h3>2. Get Claude's view</h3>
            <SaidBox value={answer.said} onChange={(said) => change({ said })} />
            <AskClaude
              key={answer.id}
              label="Score my answer"
              again={!!answer.feedback}
              missing={answer.said.trim() ? null : 'Write what you said first.'}
              request={{ kind: 'answer', question: answer.question, said: answer.said, seconds: answer.seconds, facts }}
              onFeedback={(feedback) => change({ feedback })}
            />
            {answer.feedback && <FeedbackView feedback={answer.feedback} criteria={ANSWER_CRITERIA} self={answer.self} />}
          </div>
        </div>
      </div>
      <div className="practice-actions">
        {at + 1 < shown.length && (
          <button className="primary" onClick={() => setAt(at + 1)}>
            Next answer
          </button>
        )}
        <button onClick={onAgain}>Record new answers</button>
      </div>
    </Page>
  )
}
