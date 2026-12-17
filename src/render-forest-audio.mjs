// Offline only. The checked-in loop lets iOS play the sound as ordinary media.
import { execFileSync } from 'node:child_process'
import { projectPath } from './catalog.mjs'

const rate = 44100
const samples = new Float32Array(rate * 48)
const tau = Math.PI * 2
let seed = 7642
function noise() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
  return seed / 2147483648 - 1
}

// Layers of wind through the canopy. Keep some rustle above the bass range
// so the breeze carries on small phone speakers.
let low = 0,
  mid = 0,
  high = 0,
  rumble = 0
for (let i = 0; i < samples.length; i++) {
  const phase = (tau * i) / samples.length
  const gust =
    0.55 + 0.23 * Math.sin(phase * 5) + 0.15 * Math.sin(phase * 13) + 0.07 * Math.cos(phase * 31)
  low += 0.048 * (noise() - low)
  rumble += 0.012 * (low - rumble)
  mid += (0.08 + 0.08 * gust) * (noise() - mid)
  high += 0.48 * (noise() - high)
  samples[i] = (low - rumble) * 0.15 + mid * (0.058 + 0.11 * gust) + high * (0.012 + 0.013 * gust)
}

// A few different calls, with a faint reflection from the trees.
function call(at, pitch, notes) {
  for (const [offset, length, start, sweep] of notes) {
    const first = Math.round((at + offset) * rate)
    let angle = 0
    for (let i = 0; i < length * rate; i++) {
      const t = i / (length * rate)
      angle +=
        (tau * pitch * (start + sweep * t + 0.14 * Math.sin(Math.PI * t) + 0.012 * Math.sin(22 * t))) /
        rate
      const wave = Math.sin(angle) + 0.085 * Math.sin(2 * angle)
      const value = 0.054 * wave * Math.sin(Math.PI * t) ** 1.6
      samples[first + i] += value
      samples[first + i + 3500] += value * 0.14
      samples[first + i + 5600] += value * 0.05
    }
  }
}
const lilt = [
  [0, 0.14, 0.85, 0.29],
  [0.19, 0.12, 1.08, -0.16],
  [0.35, 0.2, 1, -0.24],
]
const whistle = [
  [0, 0.23, 1, -0.14],
  [0.32, 0.09, 1.1, 0.1],
]
for (const [at, pitch, phrase] of [
  [0.19, 1840, lilt],
  [7.3, 2280, whistle],
  [14.7, 1750, lilt],
  [21.5, 1630, whistle],
  [32.7, 2080, lilt],
  [40.3, 1920, whistle],
  [41.5, 2360, whistle],
])
  call(at, pitch, phrase)
for (let i = 0; i < 1000; i++) {
  samples[i] *= i / 1000
  samples[samples.length - 1 - i] *= i / 1000
}
execFileSync(
  'ffmpeg',
  [
    '-v',
    'error',
    '-f',
    'f32le',
    '-ar',
    String(rate),
    '-ac',
    '1',
    '-i',
    'pipe:0',
    '-af',
    'volume=5dB',
    '-codec:a',
    'libmp3lame',
    '-b:a',
    '80k',
    '-y',
    projectPath('src/web/assets/forest.mp3'),
  ],
  { input: Buffer.from(samples.buffer) },
)
