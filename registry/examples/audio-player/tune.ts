const rate = 22050;

const notes = new Map<number, Float32Array>();

/** One soft note, like a small wooden bar. */
function ring(pitch: number) {
  const known = notes.get(pitch);
  if (known) return known;
  const note = Float32Array.from({ length: 1.8 * rate }, (_, index) => {
    const time = index / rate;
    const turn = 2 * Math.PI * pitch * time;
    const wave = Math.sin(turn) + 0.35 * Math.sin(2 * turn) * Math.exp(-time * 6) + 0.12 * Math.sin(4 * turn) * Math.exp(-time * 14);
    return wave * Math.min(time * 200, 1) * Math.exp(-time * 2.6);
  });
  notes.set(pitch, note);
  return note;
}

function add(samples: Float32Array, start: number, pitch: number, volume: number, length = 1.8) {
  const from = Math.floor(start * rate);
  const note = ring(pitch);
  const end = Math.min(length * rate, note.length, samples.length - from);
  for (let index = 0; index < end; index++) samples[from + index] += note[index] * volume * Math.min((end - index) / 400, 1);
}

/** Puts the samples into a WAV file. */
function write(samples: Float32Array, times = 1) {
  const size = samples.length * 2 * times;
  const head = new DataView(new ArrayBuffer(44));
  const sound = new Int16Array(samples.length);
  const word = (at: number, letters: string) => [...letters].forEach((letter, index) => head.setUint8(at + index, letter.charCodeAt(0)));
  word(0, "RIFF");
  head.setUint32(4, 36 + size, true);
  word(8, "WAVEfmt ");
  head.setUint32(16, 16, true);
  head.setUint16(20, 1, true);
  head.setUint16(22, 1, true);
  head.setUint32(24, rate, true);
  head.setUint32(28, rate * 2, true);
  head.setUint16(32, 2, true);
  head.setUint16(34, 16, true);
  word(36, "data");
  head.setUint32(40, size, true);
  const loudest = samples.reduce((most, sample) => Math.max(most, Math.abs(sample)), 0.01);
  samples.forEach((sample, index) => (sound[index] = (sample / loudest) * 24000));
  return new Blob([head, ...Array<Int16Array<ArrayBuffer>>(times).fill(sound)], { type: "audio/wav" });
}

const scale = (note: number) => 220 * 2 ** (note / 12);

/** A short, calm tune, made from numbers. Four chords, with a melody that comes and goes. key moves it up or down. */
export function makeTune({ key = 0, beat = 0.42, bars = 12 } = {}) {
  const chords = [[0, 7, 12, 16], [-4, 3, 8, 15], [-7, 5, 9, 12], [-5, 2, 7, 14]];
  const melody = [16, 19, 21, 19, 24, 21, 19, 16, 14, 16, 19, 12];
  const pitch = (note: number) => scale(note + key);
  const samples = new Float32Array(Math.ceil((bars * 4 * beat + 2) * rate));
  for (let bar = 0; bar < bars; bar++) {
    const swell = 0.35 + 0.65 * Math.sin((Math.PI * (bar + 0.5)) / bars) ** 1.5;
    const chord = chords[bar % 4];
    add(samples, bar * 4 * beat, pitch(chord[0] - 12), 0.9 * swell);
    for (let step = 0; step < 8; step++) {
      add(samples, (bar * 4 + step / 2) * beat, pitch(chord[(step * 3) % 4]), (step % 2 ? 0.25 : 0.45) * swell);
      if (bar > 1 && bar < 11 && (step * 5 + bar) % 7 < 3) add(samples, (bar * 4 + step / 2) * beat, pitch(melody[(bar * 3 + step) % 12]), 0.6 * swell);
    }
  }
  return write(samples);
}

/** A few seconds with the rhythm of somebody who speaks. times repeats it, for a long recording. */
export function makeNote(seconds: number, seed: number, times = 1) {
  const samples = new Float32Array(seconds * rate);
  let next = seed;
  const chance = () => (next = (next * 16807) % 2147483647) / 2147483647;
  for (let at = 0.15; at < seconds - 0.4; at += 0.13 + chance() * 0.12 + (chance() > 0.86 ? 0.45 : 0)) {
    add(samples, at, scale([0, 3, 5, 7, 10, 12][Math.floor(chance() * 6)] + (seed % 5)), 0.3 + chance() * 0.7, 0.35);
  }
  return write(samples, times);
}
