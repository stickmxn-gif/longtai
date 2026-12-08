// Web Audio SFX player with a global mute (sounds generated with Magnific, trimmed + loudness-normalised with ffmpeg)
const FILES = ['correct', 'wrong', 'tap', 'reveal', 'boat', 'tick']
const VOLUME = { correct: 0.75, wrong: 0.7, tap: 0.55, reveal: 0.85, boat: 0.5, tick: 0.6 }
const MUTE_KEY = 'longtai-muted'
const MUSIC_KEY = 'longtai-music-off'
const MUSIC_VOL = 0.34

let ctx = null
const buffers = {}
let loading = null
let muted = false
let musicOff = false
try {
  muted = localStorage.getItem(MUTE_KEY) === '1'
  musicOff = localStorage.getItem(MUSIC_KEY) === '1'
} catch {
  /* storage blocked */
}

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    ctx = new AC()
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

function loadAll() {
  if (loading) return loading
  const c = ensureCtx()
  if (!c) return Promise.resolve()
  loading = Promise.all(
    FILES.map((name) =>
      fetch(`/sfx/${name}.mp3`)
        .then((r) => r.arrayBuffer())
        .then((b) => c.decodeAudioData(b))
        .then((buf) => (buffers[name] = buf))
        .catch(() => {}),
    ),
  )
  return loading
}

if (typeof window !== 'undefined') {
  const unlock = () => {
    loadAll()
    if (ctx) ctx.resume().then(() => wanted && playMusic(wanted))
    window.removeEventListener('pointerdown', unlock)
    window.removeEventListener('keydown', unlock)
  }
  window.addEventListener('pointerdown', unlock)
  window.addEventListener('keydown', unlock)
}

export function play(name, { rate = 1, volume = 1 } = {}) {
  if (muted) return
  const c = ensureCtx()
  if (!c) return
  const buf = buffers[name]
  if (!buf) {
    loadAll().then(() => buffers[name] && play(name, { rate, volume }))
    return
  }
  const src = c.createBufferSource()
  src.buffer = buf
  src.playbackRate.value = rate
  const g = c.createGain()
  g.gain.value = (VOLUME[name] ?? 1) * volume
  src.connect(g).connect(c.destination)
  src.start()
}

export const isMuted = () => muted
export function setMuted(m) {
  muted = m
  try {
    localStorage.setItem(MUTE_KEY, m ? '1' : '0')
  } catch {
    /* storage blocked */
  }
}

// ── เพลงประกอบ (ลูปไร้รอยต่อด้วย AudioBufferSourceNode.loop) ──
// bgm_menu = หน้าเริ่ม/เลือกโหมด/ผลลัพธ์, bgm_play = ระหว่างเล่น (เจนด้วย Magnific แนวดนตรีปักษ์ใต้)
const tracks = {}
let wanted = null
let current = null // { name, src, gain }
let duckTimer = null

function loadTrack(name) {
  if (tracks[name]) return tracks[name]
  const c = ensureCtx()
  if (!c) return Promise.resolve(null)
  tracks[name] = fetch(`/sfx/${name}.mp3`)
    .then((r) => r.arrayBuffer())
    .then((b) => c.decodeAudioData(b))
    .catch(() => null)
  return tracks[name]
}

function stopCurrent(fade = 0.8) {
  if (!current || !ctx) return
  const { src, gain } = current
  const t = ctx.currentTime
  gain.gain.cancelScheduledValues(t)
  gain.gain.setValueAtTime(gain.gain.value, t)
  gain.gain.linearRampToValueAtTime(0, t + fade)
  try {
    src.stop(t + fade + 0.05)
  } catch {
    /* already stopped */
  }
  current = null
}

export function playMusic(name) {
  wanted = name
  if (musicOff) return
  if (current?.name === name) return
  const c = ctx // ไม่สร้าง context ก่อนมี gesture
  if (!c || c.state !== 'running') return
  loadTrack(name).then((buf) => {
    if (!buf || wanted !== name || musicOff || current?.name === name) return
    stopCurrent()
    const src = c.createBufferSource()
    src.buffer = buf
    src.loop = true
    const gain = c.createGain()
    gain.gain.setValueAtTime(0, c.currentTime)
    gain.gain.linearRampToValueAtTime(MUSIC_VOL, c.currentTime + 1.2)
    src.connect(gain).connect(c.destination)
    src.start()
    current = { name, src, gain }
  })
}

// ลดเสียงเพลงชั่วคราว (เช่น ตอนเผยผลลัพธ์ให้เสียงแฟนแฟร์เด่น)
export function duckMusic(level = 0.3, seconds = 2.5) {
  if (!current || !ctx) return
  const g = current.gain.gain
  const t = ctx.currentTime
  g.cancelScheduledValues(t)
  g.setValueAtTime(g.value, t)
  g.linearRampToValueAtTime(MUSIC_VOL * level, t + 0.25)
  clearTimeout(duckTimer)
  duckTimer = setTimeout(() => {
    if (!current || !ctx) return
    const t2 = ctx.currentTime
    current.gain.gain.cancelScheduledValues(t2)
    current.gain.gain.setValueAtTime(current.gain.gain.value, t2)
    current.gain.gain.linearRampToValueAtTime(MUSIC_VOL, t2 + 1)
  }, seconds * 1000)
}

export const isMusicOff = () => musicOff
export function setMusicOff(off) {
  musicOff = off
  try {
    localStorage.setItem(MUSIC_KEY, off ? '1' : '0')
  } catch {
    /* storage blocked */
  }
  if (off) stopCurrent(0.4)
  else {
    const c = ensureCtx()
    c?.resume().then(() => wanted && playMusic(wanted))
  }
}

// พักเสียงเมื่อสลับแอป/แท็บ (มือถือ)
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return
    if (document.hidden) ctx.suspend()
    else ctx.resume()
  })
}
