// Original arrangements. Notes are MIDI pitches, with the bass first.
// No samples, streaming services or external audio files.
export const tracks = [
  {
    name: "Window Seat",
    style: "Soft jazz",
    bpm: 76,
    swing: 0.13,
    chords: [
      [38, 53, 60, 64, 69],
      [43, 53, 59, 64, 69],
      [36, 52, 59, 62, 67],
      [41, 52, 57, 60, 67],
      [35, 53, 57, 62, 65],
      [40, 50, 56, 60, 65],
      [33, 52, 55, 60, 64],
      [45, 55, 61, 64, 70],
    ],
    phrases: [
      [76, 0, 72, 74, 0, 69, 0, 0],
      [0, 71, 74, 0, 76, 0, 0, 79],
      [76, 0, 0, 74, 71, 0, 0, 0],
      [69, 0, 72, 0, 0, 67, 0, 0],
    ],
  },
  {
    name: "Sunday Market",
    style: "Bossa",
    bpm: 102,
    swing: 0.015,
    chords: [
      [41, 52, 57, 60, 67],
      [41, 51, 57, 60, 65],
      [34, 50, 57, 60, 65],
      [39, 49, 55, 60, 65],
      [33, 52, 55, 60, 64],
      [38, 48, 54, 57, 64],
      [43, 53, 58, 62, 69],
      [36, 52, 58, 62, 69],
    ],
    phrases: [
      [0, 72, 76, 77, 0, 72, 0, 69],
      [0, 0, 67, 69, 72, 0, 75, 0],
      [74, 0, 0, 72, 69, 70, 0, 0],
      [67, 0, 65, 0, 0, 0, 0, 0],
    ],
  },
  {
    name: "Monsoon Glass",
    style: "Ambient",
    bpm: 63,
    swing: 0,
    chords: [
      [38, 50, 57, 64, 65],
      [34, 53, 57, 60, 62],
      [41, 48, 55, 57, 64],
      [36, 50, 55, 60, 64],
      [38, 53, 57, 60, 64],
      [43, 50, 57, 58, 65],
      [34, 50, 53, 57, 60],
      [36, 48, 55, 62, 67],
    ],
    phrases: [
      [81, 0, 0, 0, 0, 76, 0, 0],
      [77, 0, 0, 74, 0, 0, 0, 0],
      [0, 72, 0, 0, 0, 0, 69, 0],
      [67, 0, 0, 0, 0, 0, 0, 0],
    ],
  },
];

export function arrange(ctx: AudioContext, index: number, output: GainNode) {
  const track = tracks[index],
    beat = 60 / track.bpm,
    ambient = index === 2,
    bossa = index === 1;
  const bus = ctx.createGain(),
    echo = ctx.createDelay(),
    wet = ctx.createGain();
  echo.delayTime.value = beat * 0.75;
  wet.gain.value = ambient ? 0.21 : 0.085;
  bus.connect(output);
  bus.connect(echo).connect(wet).connect(output);
  bus.gain.value = 0;
  bus.gain.linearRampToValueAtTime(0.9, ctx.currentTime + 0.6);
  const brush = ctx.createBuffer(
    1,
    Math.floor(ctx.sampleRate * 0.15),
    ctx.sampleRate,
  );
  const samples = brush.getChannelData(0);
  for (let i = 0; i < samples.length; i++)
    samples[i] = (Math.random() * 2 - 1) * Math.exp((-6 * i) / samples.length);
  const filter = ctx.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = 4600;
  filter.connect(bus);
  function note(
    pitch: number,
    at: number,
    level: number,
    duration: number,
    bass = false,
  ) {
    const frequency = 440 * 2 ** ((pitch - 69) / 12);
    const partials = bass
      ? [1, 0.14]
      : ambient
        ? [1, 0.12, 0.055]
        : bossa
          ? [1, 0.32, 0.13]
          : [1, 0.19, 0.075];
    partials.forEach((strength, i) => {
      const voice = ctx.createOscillator(),
        env = ctx.createGain();
      const attack = ambient && !bass ? 0.18 : 0.012;
      const end = at + duration / (1 + i * 0.55);
      voice.frequency.value = frequency * (i + 1) * (1 + i * 0.0006);
      env.gain.setValueAtTime(0, at);
      env.gain.linearRampToValueAtTime(level * strength, at + attack);
      env.gain.exponentialRampToValueAtTime(0.00001, end);
      voice.connect(env).connect(bus);
      voice.start(at);
      voice.stop(end + 0.01);
    });
  }
  function step(n: number, at: number) {
    const bar = Math.floor(n / 8),
      slot = n % 8,
      chord = track.chords[bar % 8];
    const time = at + (slot % 2) * beat * track.swing;
    if (slot === 0 || (!ambient && slot === 4))
      note(
        chord[0] + (slot === 4 && bossa ? 7 : 0),
        time,
        0.16,
        beat * (ambient ? 5 : 2.3),
        true,
      );
    if ((bossa ? [0, 3, 6] : ambient ? [0] : [0, 5]).includes(slot)) {
      chord
        .slice(1)
        .forEach((p, i) =>
          note(
            p,
            time + i * (ambient ? 0.095 : 0.012),
            slot === 0 ? 0.063 : 0.038,
            beat * (ambient ? 7 : bossa ? 1.55 : 2.85),
          ),
        );
    }
    const phrase = track.phrases[bar % 4];
    const melody =
      bar % 8 < 4
        ? phrase[slot]
        : slot === (bar % 3) * 2
          ? chord[2 + (bar % 3)] + 12
          : 0;
    if (melody && bar % 16 !== 15)
      note(melody, time, 0.085, beat * (ambient ? 4 : 1.9));
    if (!ambient) {
      const source = ctx.createBufferSource(),
        level = ctx.createGain();
      source.buffer = brush;
      level.gain.value = slot % 4 === 2 ? 0.038 : 0.012;
      source.connect(level).connect(filter);
      source.start(time);
    }
  }
  // Schedule against the audio clock so rendering the village cannot change tempo.
  let next = ctx.currentTime + 0.045,
    n = 0;
  function queue() {
    if (next < ctx.currentTime) next = ctx.currentTime + 0.02;
    while (next < ctx.currentTime + 0.55) {
      step(n++, next);
      next += beat / 2;
    }
  }
  queue();
  const timer = window.setInterval(queue, 120);
  return (seconds: number) => {
    clearInterval(timer);
    const level = bus.gain.value;
    bus.gain.cancelScheduledValues(ctx.currentTime);
    bus.gain.setValueAtTime(level, ctx.currentTime);
    bus.gain.linearRampToValueAtTime(0, ctx.currentTime + seconds);
    window.setTimeout(
      () => {
        bus.disconnect();
        wet.disconnect();
        filter.disconnect();
      },
      (seconds + 1) * 1000,
    );
  };
}
