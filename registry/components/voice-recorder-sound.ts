export interface RecorderSource {
  /** How loud it is right now, from 0 to 1. */
  level: () => number;
  /** Stops listening for a moment, and gives the sound so far. */
  pause: () => Promise<Blob | undefined>;
  resume: () => void;
  /** Ends the recording, lets go of the microphone and gives the sound. */
  stop: () => Promise<Blob | undefined>;
  /** Ends the recording and throws the sound away. */
  cancel: () => void;
}

/** Asks for the microphone and starts to record. Fails with the errors of getUserMedia. */
export async function openRecorder(): Promise<RecorderSource> {
  // Browsers leave this out on pages without https.
  if (!navigator.mediaDevices || typeof MediaRecorder === "undefined") throw new DOMException("", "NotSupportedError");
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const context = new AudioContext();
  const analyser = context.createAnalyser();
  analyser.fftSize = 1024;
  context.createMediaStreamSource(stream).connect(analyser);
  const samples = new Float32Array(analyser.fftSize);

  // Safari records mp4, other browsers webm. The type of the sound says which.
  const recorder = new MediaRecorder(stream);
  const parts: Blob[] = [];
  recorder.addEventListener("dataavailable", ({ data }) => data.size > 0 && parts.push(data));
  recorder.start();
  const soFar = () => new Blob(parts, { type: recorder.mimeType });
  const next = (event: string) => new Promise((resolve) => recorder.addEventListener(event, resolve, { once: true }));

  // Without this the browser goes on showing that the page listens.
  function close() {
    stream.getTracks().forEach((track) => track.stop());
    if (context.state !== "closed") context.close();
  }

  return {
    level() {
      analyser.getFloatTimeDomainData(samples);
      const power = samples.reduce((sum, sample) => sum + sample * sample, 0) / samples.length;
      // The root makes quiet speech visible, the way ears hear it.
      return Math.min(Math.sqrt(Math.sqrt(power) * 3), 1);
    },
    async pause() {
      // A microphone that was pulled out has already stopped.
      if (recorder.state === "recording") {
        recorder.pause();
        const ready = next("dataavailable");
        recorder.requestData();
        await ready;
      }
      return soFar();
    },
    resume: () => recorder.state === "paused" && recorder.resume(),
    async stop() {
      if (recorder.state !== "inactive") {
        const ready = next("stop");
        recorder.stop();
        await ready;
      }
      close();
      return soFar();
    },
    cancel() {
      if (recorder.state !== "inactive") recorder.stop();
      close();
    },
  };
}

/** Makes a list of any length short enough to draw and to save. The loudest moment becomes 1. */
export function shorten(levels: number[], count = 100) {
  const loudest = Math.max(...levels, 0.1);
  const size = Math.max(levels.length / count, 1);
  return Array.from({ length: Math.min(levels.length, count) }, (_, index) => {
    const part = levels.slice(Math.floor(index * size), Math.max(Math.floor((index + 1) * size), Math.floor(index * size) + 1));
    return Math.round((Math.max(...part) / loudest) * 100) / 100;
  });
}
