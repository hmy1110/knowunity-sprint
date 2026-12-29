// Getting a microphone that really delivers sound, and a take the browser can
// play back. Nothing leaves the page: the take is only for the replay button.

export const MIC_OFF = 'Microphone access is off'
// [gap:v2-mic-fallback]
export const MIC_UNHEARD = 'We can’t hear your microphone'
/** Access was refused, as opposed to a mic that is allowed but silent, stuck or missing. */
export const isRefused = (error: unknown) => error instanceof DOMException && error.name === 'NotAllowedError'

const HANG_MS = 4000
const SILENCE_MS = 700
const stopAll = (stream: MediaStream) => stream.getTracks().forEach((track) => track.stop())

/** Asks for a microphone. Fails after 4 s if it is allowed but never answers. */
export async function requestMicStream(audio: MediaTrackConstraints | true = true): Promise<MediaStream> {
  const asked = navigator.mediaDevices.getUserMedia({ audio })
  asked.catch(() => {}) // A quick refusal can land before anything below awaits it.
  // While the browser's own prompt is up, wait as long as the person needs.
  const isGranted = await navigator.permissions
    ?.query({ name: 'microphone' as PermissionName })
    .then((status) => status.state === 'granted')
    .catch(() => false)
  if (!isGranted) return asked
  let timer: ReturnType<typeof setTimeout> | undefined
  const hang = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      // It may still answer later: don't leave that microphone open.
      asked.then(stopAll, () => {})
      reject(new Error('The microphone did not answer'))
    }, HANG_MS)
  })
  return Promise.race([asked, hang]).finally(() => clearTimeout(timer))
}

// A real microphone always has some noise. Nothing but zeros means a virtual
// device with no source, or a system that blocks the browser's microphone.
async function hasSignal(stream: MediaStream): Promise<boolean> {
  const context = new AudioContext()
  try {
    await Promise.race([context.resume(), new Promise((done) => setTimeout(done, 300))])
    if (context.state !== 'running') return true // Can't tell, so don't refuse it.
    const analyser = context.createAnalyser()
    const source = context.createMediaStreamSource(stream)
    source.connect(analyser)
    const data = new Float32Array(analyser.fftSize)
    for (const end = performance.now() + SILENCE_MS; performance.now() < end; ) {
      analyser.getFloatTimeDomainData(data)
      if (data.some((v) => v !== 0)) return true
      await new Promise((done) => setTimeout(done, 40))
    }
    return false
  } finally {
    void context.close()
  }
}

/** The default microphone, or the computer's own if the default is silent. Throws if neither works. */
export async function openMic(): Promise<MediaStream> {
  const stream = await requestMicStream()
  if (await hasSignal(stream)) return stream
  const usedId = stream.getAudioTracks()[0]?.getSettings().deviceId
  stopAll(stream)
  const inputs = (await navigator.mediaDevices.enumerateDevices()).filter(
    (d) => d.kind === 'audioinput' && d.deviceId !== usedId && d.deviceId !== 'default' && !/virtual/i.test(d.label),
  )
  const other = inputs.find((d) => /built-in|macbook/i.test(d.label)) ?? inputs[0]
  if (other) {
    const second = await requestMicStream({ deviceId: { exact: other.deviceId } })
    if (await hasSignal(second)) return second
    stopAll(second)
  }
  throw new Error('The microphone is silent')
}

const TAP = `registerProcessor('tap', class extends AudioWorkletProcessor {
  process(inputs) { if (inputs[0][0]) this.port.postMessage(inputs[0][0].slice()); return true }
})`

/**
 * Some browsers record a format they can't play (VS Code's has no Opus
 * decoder). For those, keeps the raw samples too and returns a WAV maker.
 */
export async function wavFallback(context: AudioContext, source: AudioNode, recorder: MediaRecorder): Promise<(() => Blob) | null> {
  if (new Audio().canPlayType(recorder.mimeType || 'audio/webm;codecs=opus')) return null
  const url = URL.createObjectURL(new Blob([TAP], { type: 'text/javascript' }))
  await context.audioWorklet.addModule(url).finally(() => URL.revokeObjectURL(url))
  const tap = new AudioWorkletNode(context, 'tap')
  const parts: Float32Array[] = []
  tap.port.onmessage = (event: MessageEvent<Float32Array>) => {
    if (recorder.state === 'recording') parts.push(event.data)
  }
  // It outputs silence; connected only so that the browser runs it.
  source.connect(tap).connect(context.destination)
  return () => toWav(parts, context.sampleRate)
}

function toWav(parts: Float32Array[], rate: number): Blob {
  const count = parts.reduce((sum, part) => sum + part.length, 0)
  const view = new DataView(new ArrayBuffer(44 + count * 2))
  const text = (at: number, value: string) => [...value].forEach((ch, i) => view.setUint8(at + i, ch.charCodeAt(0)))
  text(0, 'RIFF')
  view.setUint32(4, 36 + count * 2, true)
  text(8, 'WAVEfmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true) // PCM
  view.setUint16(22, 1, true) // mono
  view.setUint32(24, rate, true)
  view.setUint32(28, rate * 2, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  text(36, 'data')
  view.setUint32(40, count * 2, true)
  let at = 44
  for (const part of parts) for (const v of part) {
    view.setInt16(at, Math.max(-1, Math.min(1, v)) * 0x7fff, true)
    at += 2
  }
  return new Blob([view], { type: 'audio/wav' })
}
