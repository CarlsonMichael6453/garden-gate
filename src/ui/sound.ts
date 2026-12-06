/**
 * Soft synthesized sounds — no audio assets, just a few shaped tones.
 *
 * Everything is quiet and rounded on purpose (sine/triangle waves, short
 * envelopes, low gains): a pop for planting, a droplet for watering, a
 * pluck for a new sprout, a small chime when something blooms. There is
 * no fail sound in this game, so there is no harsh sound either.
 *
 * The same tones are rendered as files in assets/sounds/ so a future
 * native build (which has no Web Audio) can bundle them instead.
 */

const SOUND_KEY = "koiflame.garden-gate.sound.v1";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let enabled = readSetting();

function readSetting(): boolean {
  try {
    return localStorage.getItem(SOUND_KEY) !== "off";
  } catch {
    return true;
  }
}

export function soundOn(): boolean {
  return enabled;
}

export function setSoundOn(on: boolean): void {
  enabled = on;
  try {
    localStorage.setItem(SOUND_KEY, on ? "on" : "off");
  } catch {
    // Private mode: the choice lasts for the session, which is fine.
  }
  if (on) playSound("tap");
}

function ensureCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AC =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  if (!ctx) {
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.85;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

interface ToneSpec {
  freq: number;
  end?: number;
  type?: OscillatorType;
  dur: number;
  gain: number;
  delay?: number;
}

function tone({ freq, end, type = "sine", dur, gain, delay = 0 }: ToneSpec): void {
  const ac = ensureCtx();
  if (!ac || !master) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (end) osc.frequency.exponentialRampToValueAtTime(Math.max(30, end), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur: number, gain: number, filterFreq: number, type: BiquadFilterType): void {
  const ac = ensureCtx();
  if (!ac || !master) return;
  const t0 = ac.currentTime;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = filterFreq;
  const g = ac.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter);
  filter.connect(g);
  g.connect(master);
  src.start(t0);
  src.stop(t0 + dur + 0.02);
}

export type SoundName = "tap" | "pop" | "droplet" | "sprout" | "bloom" | "snip" | "coin" | "rustle";

export function playSound(name: SoundName): void {
  if (!enabled) return;
  switch (name) {
    case "tap":
      tone({ freq: 620, end: 520, type: "triangle", dur: 0.05, gain: 0.1 });
      break;
    case "pop":
      tone({ freq: 330, end: 95, dur: 0.12, gain: 0.32 });
      break;
    case "droplet":
      tone({ freq: 880, end: 430, dur: 0.09, gain: 0.2 });
      tone({ freq: 990, end: 510, dur: 0.08, gain: 0.12, delay: 0.07 });
      break;
    case "sprout":
      tone({ freq: 540, type: "triangle", dur: 0.09, gain: 0.16 });
      tone({ freq: 810, type: "triangle", dur: 0.13, gain: 0.16, delay: 0.08 });
      break;
    case "bloom":
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) =>
        tone({ freq, type: "triangle", dur: 0.34, gain: 0.13, delay: i * 0.07 }),
      );
      break;
    case "snip":
      noise(0.05, 0.16, 2600, "bandpass");
      break;
    case "coin":
      tone({ freq: 1318.5, dur: 0.07, gain: 0.12 });
      tone({ freq: 1760, dur: 0.16, gain: 0.12, delay: 0.06 });
      break;
    case "rustle":
      noise(0.13, 0.1, 800, "lowpass");
      break;
  }
}
