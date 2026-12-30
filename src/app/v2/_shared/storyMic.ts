// For the stories only: a microphone that needs no permission and always
// "hears" the same made-up speech.

/** 32 bar heights, 0-1, shaped like a short spoken sentence. */
export const SAMPLE_BARS = [6, 18, 42, 70, 88, 61, 30, 12, 24, 55, 82, 96, 74, 45, 20, 8, 6, 28, 58, 79, 66, 90, 100, 72, 40, 22, 35, 60, 48, 26, 12, 6].map((v) => v / 100)

/** Use as a story's `beforeEach`; it puts the browser's own functions back afterwards. */
export function fakeMic(refuse = false) {
  const media = navigator.mediaDevices
  const { getUserMedia } = media
  const { getFloatTimeDomainData } = AnalyserNode.prototype
  const contexts: AudioContext[] = []
  media.getUserMedia = async () => {
    if (refuse) throw new DOMException('Refused by the story', 'NotAllowedError')
    const context = new AudioContext()
    contexts.push(context)
    return context.createMediaStreamDestination().stream
  }
  AnalyserNode.prototype.getFloatTimeDomainData = function (data) {
    const step = Math.floor(performance.now() / 70) % SAMPLE_BARS.length
    data.fill(0.005 + SAMPLE_BARS[step] * 0.16)
  }
  return () => {
    media.getUserMedia = getUserMedia
    AnalyserNode.prototype.getFloatTimeDomainData = getFloatTimeDomainData
    contexts.forEach((context) => void context.close())
  }
}
