// Small pieces the practice pages share.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { canWriteDownSpeech, recordings } from './recordings'
import { clock } from './time'

/** Counts down to zero, or up to a limit, and says once when it gets there. */
export function Clock({ seconds, up = false, onDone, onTick, className }: { seconds: number; up?: boolean; onDone: () => void; onTick?: (elapsed: number) => void; className: string }) {
  const [elapsed, setElapsed] = useState(0)
  const callbacks = useRef({ onDone, onTick })
  callbacks.current = { onDone, onTick }
  useEffect(() => {
    // From the real clock, so a busy or hidden tab can't make a minute longer.
    const from = Date.now()
    const timer = setInterval(() => {
      const now = Math.min(seconds, Math.floor((Date.now() - from) / 1000))
      setElapsed(now)
      callbacks.current.onTick?.(now)
      if (now >= seconds) {
        clearInterval(timer)
        callbacks.current.onDone()
      }
    }, 200)
    return () => clearInterval(timer)
  }, [seconds])
  return (
    <span className={className} role="timer">
      {clock(up ? elapsed : seconds - elapsed)}
    </span>
  )
}

/** A live picture of what is being recorded. Muted, so you don't hear yourself. */
export function LiveVideo({ stream, label, mirrored }: { stream: MediaStream; label: string; mirrored?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    if (ref.current) ref.current.srcObject = stream
  }, [stream])
  return <video ref={ref} className={mirrored ? 'practice-video mirrored' : 'practice-video'} autoPlay muted playsInline aria-label={label} />
}

/** Playback and download, or a note when the page has reloaded since. */
export function Playback({ id, name }: { id: string; name: string }) {
  const recording = recordings.get(id)
  if (!recording) return <p className="practice-gone">The recording is gone. Recordings are only kept until the page reloads, unless you download them.</p>
  return (
    <div>
      <video className="practice-video" src={recording.url} controls playsInline />
      <a className="practice-link" href={recording.url} download={`${name}.${recording.ext}`}>
        Download the recording
      </a>
    </div>
  )
}

/** What was said, typed up (or written down by the browser), because Claude reads text and not video. */
export function SaidBox({ value, onChange, rows = 6 }: { value: string; onChange: (value: string) => void; rows?: number }) {
  return (
    <label className="practice-field">
      <strong>What you said</strong>
      <span>Claude reads text, not video. Play it back and type what you said, rough notes included. Keep it honest: write what you said, not what you wish you had said.</span>
      <textarea className="practice-input" rows={rows} maxLength={12_000} value={value} onChange={(e) => onChange(e.target.value)} placeholder="We had a bug where…" />
    </label>
  )
}

/** Offers to write down speech, in browsers that can. */
export function DictateOption({ checked, onChange }: { checked: boolean; onChange: (on: boolean) => void }) {
  if (!canWriteDownSpeech()) return null
  return (
    <label className="practice-check">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>
        <strong>Write down what I say</strong>
        <span>Saves typing it up afterwards. Your browser does this, and it may send the sound to its maker's servers.</span>
      </span>
    </label>
  )
}

export function Page({ title, lead, onBack, children }: { title: string; lead: ReactNode; onBack: () => void; children: ReactNode }) {
  return (
    <div className="practice-page">
      <button className="practice-back" onClick={onBack}>
        ← Overview
      </button>
      <h2>{title}</h2>
      <p className="practice-lead">{lead}</p>
      {children}
    </div>
  )
}
