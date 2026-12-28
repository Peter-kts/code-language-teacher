// Recording the camera or the screen, all inside the browser. Nothing is uploaded: a recording is a
// blob in memory that goes away when the page reloads, unless you download it.

export interface Recording {
  url: string
  /** File ending for the download. */
  ext: 'webm' | 'mp4'
}

/** Recordings by attempt id. Outside React, so they survive switching to another section and back. */
export const recordings = new Map<string, Recording>()

/** Why a camera, microphone or screen could not be used, in words that say what to do. */
export function mediaProblem(error: unknown, what: 'camera' | 'screen'): string {
  const name = error instanceof Error ? error.name : ''
  if (name === 'NotAllowedError')
    return what === 'camera'
      ? 'The browser blocked the camera or microphone. Allow both for this page (the icon beside the address), then try again.'
      : 'Nothing was shared, or the microphone was blocked. Pick a window to share and allow the microphone, then try again.'
  if (name === 'NotFoundError') return what === 'camera' ? 'No camera or microphone was found. Plug one in, then try again.' : 'No microphone was found. Plug one in, then try again.'
  if (name === 'NotReadableError') return 'Another app is using the camera or microphone. Close it, then try again.'
  if (name === 'UnsupportedError') return (error as Error).message
  return `Recording could not start${error instanceof Error && error.message ? `: ${error.message}` : '.'}`
}

const unsupported = (message: string) => Object.assign(new Error(message), { name: 'UnsupportedError' })

export const canShareScreen = () => typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getDisplayMedia && 'MediaRecorder' in globalThis

export async function openCamera(): Promise<MediaStream> {
  if (!navigator.mediaDevices?.getUserMedia || !('MediaRecorder' in globalThis))
    throw unsupported('This browser cannot record here. Open the app over https in Firefox, Chrome, Edge or Safari.')
  return navigator.mediaDevices.getUserMedia({ video: true, audio: true })
}

/** The screen you pick, with your microphone as its sound. */
export async function openScreen(): Promise<MediaStream> {
  if (!canShareScreen()) throw unsupported('This browser cannot record the screen. Use Firefox, Chrome, Edge or Safari on a computer.')
  const screen = await navigator.mediaDevices.getDisplayMedia({ video: true })
  try {
    const mic = await navigator.mediaDevices.getUserMedia({ audio: true })
    return new MediaStream([...screen.getVideoTracks(), ...mic.getAudioTracks()])
  } catch (error) {
    stopTracks(screen)
    throw error
  }
}

export const stopTracks = (stream: MediaStream | null | undefined) => stream?.getTracks().forEach((t) => t.stop())

export interface Running {
  /** Finishes the recording; onDone gets it. */
  stop: () => void
  /** Drops the recording; onDone is never called. */
  cancel: () => void
}

/** Records a stream until stop() is called or the stream itself ends (the browser's "Stop sharing"). */
export function record(stream: MediaStream, onDone: (recording: Recording, seconds: number) => void): Running {
  const recorder = new MediaRecorder(stream)
  const chunks: Blob[] = []
  const startedAt = Date.now()
  let cancelled = false
  recorder.ondataavailable = (e) => {
    if (e.data.size) chunks.push(e.data)
  }
  recorder.onstop = () => {
    if (cancelled) return
    const type = recorder.mimeType
    onDone({ url: URL.createObjectURL(new Blob(chunks, { type })), ext: type.includes('mp4') ? 'mp4' : 'webm' }, Math.max(1, Math.round((Date.now() - startedAt) / 1000)))
  }
  recorder.start()
  const stop = () => {
    if (recorder.state !== 'inactive') recorder.stop()
  }
  stream.getVideoTracks()[0]?.addEventListener('ended', stop)
  return {
    stop,
    cancel: () => {
      cancelled = true
      stop()
    },
  }
}

// Browsers that can write down speech do it through this API, which TypeScript has no types for.
interface SpeechRecognitionLike {
  continuous: boolean
  lang: string
  onresult: (e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void
  onend: () => void
  onerror: (e: { error: string }) => void
  start: () => void
  stop: () => void
}
const Recognition = (globalThis as { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike })
const SpeechRecognitionClass = () => Recognition.SpeechRecognition ?? Recognition.webkitSpeechRecognition

export const canWriteDownSpeech = () => !!SpeechRecognitionClass()

/** Writes down speech until stop(), which resolves to the text ('' when nothing was understood). */
export function writeDownSpeech(): { stop: () => Promise<string> } {
  const Class = SpeechRecognitionClass()
  if (!Class) return { stop: async () => '' }
  const parts: string[] = []
  const listener = new Class()
  listener.continuous = true
  listener.lang = navigator.language || 'en-US'
  let over = false
  let finish: (() => void) | undefined
  const ended = new Promise<void>((resolve) => (finish = resolve))
  listener.onresult = (e) => {
    for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) parts.push(e.results[i][0].transcript.trim())
  }
  listener.onerror = (e) => {
    // A pause ("no-speech") is fine: onend starts it again. Anything else would only fail again.
    if (e.error !== 'no-speech') over = true
  }
  listener.onend = () => {
    if (over) return finish?.()
    try {
      listener.start()
    } catch {
      finish?.()
    }
  }
  try {
    listener.start()
  } catch {
    finish?.()
  }
  return {
    stop: async () => {
      over = true
      try {
        listener.stop()
      } catch {
        // It had already stopped.
      }
      // The last words arrive just after stop(), but never wait long for them.
      await Promise.race([ended, new Promise((r) => setTimeout(r, 1500))])
      return parts.join(' ')
    },
  }
}
