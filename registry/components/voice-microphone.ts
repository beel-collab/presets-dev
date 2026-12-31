export interface VoiceSource {
  /** How loud it is right now, from 0 to 1. */
  level: () => number;
  /** Ends the recording and returns the sound. */
  stop: () => Promise<Blob | undefined>;
  /** Ends the recording and throws the sound away. */
  cancel: () => void;
}

/** Asks for the microphone and starts to record. Fails with the errors of getUserMedia. */
export async function openMicrophone(): Promise<VoiceSource> {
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
  recorder.ondataavailable = ({ data }) => data.size > 0 && parts.push(data);
  recorder.start(1000);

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
    stop: () =>
      new Promise((resolve) => {
        const finish = () => {
          close();
          resolve(new Blob(parts, { type: recorder.mimeType }));
        };
        // A microphone that was pulled out has already stopped.
        if (recorder.state === "inactive") return finish();
        recorder.onstop = finish;
        recorder.stop();
      }),
    cancel() {
      recorder.ondataavailable = null;
      if (recorder.state !== "inactive") recorder.stop();
      close();
    },
  };
}
