import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CATS, MODES, QUESTIONS, RANKS, STOPS, buildDeck, rankFor } from './data.js'
import { Scene, MapBoard, ModeIcon, LifeRing, Chili, CheckerStrip, INK } from './scenes.jsx'
import { play, isMuted, setMuted, playMusic, duckMusic, isMusicOff, setMusicOff } from './sound.js'
import { makeShareCard } from './share.js'

const LETTERS = ['ก', 'ข', 'ค', 'ง']
const YAY = ['หรอยแรง!', 'เก่งจังหู้!', 'ใต้แท้!', 'แหลงคล่อง!', 'ถูกเผง!']
const NAY = ['พลาดแล้วบ่าว!', 'ไม่หอนรู้เลยอ่ะ?', 'อุ๊ย ผิดแล้ว!', 'เกือบแล้วสาว!']
const pick = (a) => a[Math.floor(Math.random() * a.length)]
const spring = { type: 'spring', stiffness: 420, damping: 28 }

const bestKey = (id) => `longtai-best-${id}`
const getBest = (id) => {
  try {
    return JSON.parse(localStorage.getItem(bestKey(id)) || 'null')
  } catch {
    return null
  }
}

// ── ปุ่มแบบเกม (ขอบหนา เงาแข็ง กดยุบ) ─────────────────
function GameButton({ children, onClick, variant = 'primary', className = '', ...rest }) {
  return (
    <motion.button
      whileTap={{ y: 4, boxShadow: `0 0 0 ${INK}` }}
      className={`gbtn ${variant} ${className}`}
      onClick={(e) => {
        play('tap')
        onClick?.(e)
      }}
      {...rest}
    >
      {children}
    </motion.button>
  )
}

function MuteButton({ muted, toggle }) {
  return (
    <button className="icon-btn" onClick={toggle} aria-label={muted ? 'เปิดเสียง' : 'ปิดเสียง'}>
      <svg viewBox="0 0 24 24" width="20" height="20">
        <path d="M4 9h4l5-4v14l-5-4H4z" fill="#FFF4DF" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        {muted ? (
          <path d="M16 9l5 6M21 9l-5 6" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
        ) : (
          <path d="M16 9c1.5 1.6 1.5 4.4 0 6M18.5 6.5c3 3 3 8 0 11" stroke={INK} strokeWidth="2.2" fill="none" strokeLinecap="round" />
        )}
      </svg>
    </button>
  )
}

function MusicButton({ off, toggle }) {
  return (
    <button className={`icon-btn ${off ? 'off' : ''}`} onClick={toggle} aria-label={off ? 'เปิดเพลง' : 'ปิดเพลง'}>
      <svg viewBox="0 0 24 24" width="20" height="20">
        <path d="M9 17V6l10-2v11" fill="none" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
        <ellipse cx="6.5" cy="17.5" rx="3" ry="2.4" fill="#FFC93C" stroke={INK} strokeWidth="2" />
        <ellipse cx="16.5" cy="15.5" rx="3" ry="2.4" fill="#FFC93C" stroke={INK} strokeWidth="2" />
        {off && <path d="M3 3l18 18" stroke="#E8433A" strokeWidth="2.6" strokeLinecap="round" />}
      </svg>
    </button>
  )
}

function SoundButtons({ muted, toggleMute, musicOff, toggleMusic }) {
  return (
    <div className="sound-btns">
      <MusicButton off={musicOff} toggle={toggleMusic} />
      <MuteButton muted={muted} toggle={toggleMute} />
    </div>
  )
}

// ═══════════════════════ หน้าเริ่ม ═══════════════════════
// ตัดคำไทยเป็นกลุ่มอักษร (ไม่ให้วรรณยุกต์/สระลอยหลุดจากพยัญชนะ)
const graphemes = (t) =>
  typeof Intl !== 'undefined' && Intl.Segmenter ? [...new Intl.Segmenter('th', { granularity: 'grapheme' }).segment(t)].map((x) => x.segment) : [t]

// บ่าวหรอยเปลี่ยนอารมณ์ + บทพูดวนไปเรื่อยๆ (แตะจอเพื่อแหย่ให้เปลี่ยนทันที)
const MOODS = [
  { img: 'mascot', tag: 'ยียวน', line: <>แหลงใต้ได้ม้าย? <b>บ่าวหรอย</b> พาล่องเรือเอง!</> },
  { img: 'love', tag: 'หลงรัก', line: <>ข้าวยำราดบูดู… <b>หรอยแรงหู้!</b></> },
  { img: 'think', tag: 'สงสัย', line: <>“<b>หลบบ้าน</b>” แปลว่าหนีออกจากบ้าน…จริงม้าย?</> },
  { img: 'oops', tag: 'ช็อก', line: <>หา! ไม่รู้จัก “<b>ขี้หมิ้น</b>”? ก็ขมิ้นนั่นแหละ!</> },
  { img: 'angry', tag: 'ของขึ้น', line: <>ใครว่าแกงเหลืองเผ็ด! <b>เผ็ดนิดเดียว</b>เอง!!</> },
  { img: 'wink', tag: 'หยอด', line: <>ตอบถูกหมด เดี๋ยวบ่าวเลี้ยง<b>หนมจีน</b>เอง</> },
  { img: 'happy', tag: 'ฟิน', line: <>พร้อมแล้วกด <b>ออกเรือ!</b> ไปล่องใต้กัน!</> },
  { img: 'sleepy', tag: 'ง่วง', line: <>ยังไม่ออกเรือ… บ่าว<b>หลับ</b>แล้วนะ zzz</> },
]

function TitleScreen({ onStart }) {
  const [mi, setMi] = useState(0)
  const mood = MOODS[mi]
  useEffect(() => {
    const t = setTimeout(() => setMi((i) => (i + 1) % MOODS.length), 3400)
    return () => clearTimeout(t)
  }, [mi])
  useEffect(() => {
    MOODS.forEach((m) => { const im = new Image(); im.src = `/art/${m.img}.webp` })
  }, [])
  const poke = (e) => {
    if (e.target.closest('button')) return
    play('tap', { rate: 1.2 })
    setMi((i) => (i + 1) % MOODS.length)
  }
  return (
    <motion.div className="screen title-screen" onClick={poke} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.04 }}>
      <Scene variant="day" mascot={`/art/${mood.img}.webp`} />
      <div className="title-top">
        <motion.div className="eyebrow" initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
          <span className="pill dark">GAME</span>
          <span className="pill">ควิซปักษ์ใต้</span>
        </motion.div>
        <motion.h1 className="logo" initial={{ scale: 0.4, rotate: -8, opacity: 0 }} animate={{ scale: 1, rotate: -3, opacity: 1 }} transition={{ ...spring, delay: 0.35 }}>
          <span className="logo-th" aria-label="ล่องใต้">
            {graphemes('ล่องใต้').map((g, i) => (
              <motion.span key={i} className="lt-drop" aria-hidden="true"
                initial={{ y: -90, opacity: 0, rotate: -20 }}
                animate={{ y: 0, opacity: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 420, damping: 13, delay: 0.45 + i * 0.09 }}>
                <span className="lt-wave" style={{ animationDelay: `${1.6 + i * 0.12}s` }}>{g}</span>
              </motion.span>
            ))}
          </span>
          <span className="logo-en" aria-label="QUEST">
            {'QUEST'.split('').map((c, i) => (
              <motion.span key={i} className="lt-flip" aria-hidden="true"
                initial={{ rotateX: 90, opacity: 0 }}
                animate={{ rotateX: 0, opacity: 1 }}
                transition={{ duration: 0.35, delay: 1.05 + i * 0.07 }}>{c}</motion.span>
            ))}
          </span>
        </motion.h1>
        <motion.p className="tagline" initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6 }}>
          คุณรู้จัก <span className="pill coral wiggle">คนใต้</span> ดีแค่ไหน?
        </motion.p>
      </div>
      <motion.div className="title-bottom" initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ ...spring, delay: 0.8 }}>
        <div className="speech-wrap">
          <AnimatePresence mode="wait">
            <motion.div
              key={mi}
              className="speech"
              initial={{ scale: 0.5, y: 10, opacity: 0, rotate: -4 }}
              animate={{ scale: 1, y: 0, opacity: 1, rotate: 0 }}
              exit={{ scale: 0.7, y: -6, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 520, damping: 22 }}
            >
              <span className="mood-tag">{mood.tag}</span>
              {mood.line}
            </motion.div>
          </AnimatePresence>
          <div className="mood-dots">
            {MOODS.map((_, i) => <i key={i} className={i === mi ? 'on' : ''} />)}
          </div>
        </div>
        <GameButton onClick={onStart} className="big blink-shadow">
          ออกเรือ! <span className="tri">▶</span>
        </GameButton>
        <div className="meta-row">
          <span>3 โหมด</span>•<span>{QUESTIONS.length} คำถาม</span>•<span>5 ระดับความใต้</span>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ═══════════════════════ เลือกโหมด ═══════════════════════
function ModeScreen({ onPick, onBack }) {
  return (
    <motion.div className="screen mode-screen" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <Scene variant="day" showBoat={false} calm />
      <div className="veil" />
      <div className="mode-head">
        <button className="icon-btn" onClick={onBack} aria-label="กลับ">←</button>
        <div>
          <div className="kicker">STEP 1</div>
          <h2>เลือกโหมดเกม</h2>
        </div>
      </div>
      <div className="mode-list">
        {MODES.map((m, i) => {
          const best = getBest(m.id)
          return (
            <motion.button
              key={m.id}
              className={`mode-card m-${m.id}`}
              initial={{ x: 80, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ ...spring, delay: 0.08 + i * 0.09 }}
              whileHover={{ y: -3 }}
              whileTap={{ y: 3, boxShadow: `0 0 0 ${INK}` }}
              onClick={() => {
                play('tap')
                onPick(m)
              }}
            >
              <div className="mode-art">
                <ModeIcon kind={m.icon} />
              </div>
              <div className="mode-text">
                <div className="mode-tags">
                  <span className="pill tiny dark">{m.en}</span>
                  <span className="pill tiny">{m.tag}</span>
                </div>
                <div className="mode-name">{m.name}</div>
                <div className="mode-desc">{m.desc}</div>
                <div className="mode-best">
                  {best ? (
                    <>
                      สถิติ: <b>{best.correct} ข้อ</b> · {best.title}
                    </>
                  ) : (
                    'ยังไม่เคยเล่น — ลองเลย!'
                  )}
                </div>
              </div>
              <div className="mode-go">▶</div>
            </motion.button>
          )
        })}
      </div>
    </motion.div>
  )
}

// ═══════════════════════ แผนที่ระหว่างด่าน ═══════════════════════
function MapScreen({ idx, results, onDone }) {
  useEffect(() => {
    play('boat')
    const t = setTimeout(onDone, 1900)
    return () => clearTimeout(t)
  }, [onDone])
  const stop = STOPS[idx]
  return (
    <motion.div className="screen map-screen" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -30 }} onClick={onDone}>
      <div className="map-head">
        <motion.div className="stage-badge" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ ...spring, delay: 0.1 }}>
          ด่าน {idx + 1}/{STOPS.length}
        </motion.div>
        <motion.h2 initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
          {idx === 0 ? 'ออกเรือที่ ' : 'แล่นเรือสู่ '}
          <span className="pill coral">{stop.name}</span>
        </motion.h2>
      </div>
      <div className="map-wrap">
        <MapBoard current={idx} results={results} moving={idx > 0} />
      </div>
      <div className="map-foot">แตะเพื่อข้าม ▸</div>
    </motion.div>
  )
}

// ═══════════════════════ ควิซ ═══════════════════════
function QuizScreen({ mode, onFinish, onQuit, sound }) {
  const [deck, setDeck] = useState(() => buildDeck(mode))
  const [idx, setIdx] = useState(0)
  const [phase, setPhase] = useState(mode.id === 'voyage' ? 'map' : 'ask') // map | ask | reveal
  const [picked, setPicked] = useState(null)
  const [results, setResults] = useState([])
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const [lives, setLives] = useState(mode.lives ?? 0)
  const [gain, setGain] = useState(null)
  const [cheer, setCheer] = useState('')
  const [shake, setShake] = useState(0)
  const limit = mode.perQ ?? mode.seconds
  const [time, setTime] = useState(limit)
  const [delta, setDelta] = useState(null) // blitz +2 / -3
  const tickRef = useRef(0)
  const finished = useRef(false)

  const q = deck[idx]
  const correct = results.filter(Boolean).length

  const finish = useCallback(
    (extra = {}) => {
      if (finished.current) return
      finished.current = true
      onFinish({ results: extra.results ?? results, score: extra.score ?? score, bestStreak: extra.bestStreak ?? bestStreak })
    },
    [onFinish, results, score, bestStreak],
  )

  // ── ตัวจับเวลา ──
  useEffect(() => {
    if (phase !== 'ask') return
    const id = setInterval(() => {
      setTime((t) => Math.max(0, +(t - 0.1).toFixed(2)))
    }, 100)
    return () => clearInterval(id)
  }, [phase, idx])

  useEffect(() => {
    if (phase !== 'ask') return
    if (time <= 3.05 && time > 0 && Math.ceil(time) !== tickRef.current) {
      tickRef.current = Math.ceil(time)
      play('tick', { volume: 0.7 })
    }
    if (time <= 0) {
      if (mode.id === 'blitz') finish()
      else answer(-1)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [time, phase])

  function answer(i) {
    if (phase !== 'ask') return
    const ok = i === q.answer
    setPicked(i)
    setPhase('reveal')
    const nr = [...results, ok]
    setResults(nr)
    let ns = score
    let nb = bestStreak
    if (ok) {
      const st = streak + 1
      const timeBonus = mode.id === 'blitz' ? 0 : Math.round((time / limit) * 50)
      const pts = 100 + timeBonus + Math.min(st - 1, 5) * 20
      ns = score + pts
      nb = Math.max(bestStreak, st)
      setStreak(st)
      setBestStreak(nb)
      setScore(ns)
      setGain(pts)
      setCheer(st >= 3 ? `คอมโบเผ็ด x${st}!` : pick(YAY))
      play('correct', { rate: 1 + Math.min(st - 1, 5) * 0.04 })
      if (mode.id === 'blitz') {
        setTime((t) => Math.min(t + 2, 99))
        setDelta('+2')
      }
    } else {
      setStreak(0)
      setGain(null)
      setCheer(i === -1 ? 'หมดเวลาแล้ว!' : pick(NAY))
      setShake((s) => s + 1)
      play('wrong')
      if (mode.id === 'blitz') {
        setTime((t) => Math.max(0, t - 3))
        setDelta('−3')
      }
      if (mode.id === 'survive') setLives((l) => l - 1)
    }
    if (mode.id === 'blitz') {
      setTimeout(() => next(nr, ns, nb), ok ? 520 : 900)
    }
  }

  function next(nr = results, ns = score, nb = bestStreak) {
    if (mode.id === 'voyage' && idx + 1 >= mode.count) return finish({ results: nr, score: ns, bestStreak: nb })
    if (mode.id === 'survive' && lives <= 0) return finish({ results: nr, score: ns, bestStreak: nb })
    if (mode.id === 'blitz' && time <= 0) return
    let n = idx + 1
    if (n >= deck.length) {
      if (mode.id === 'blitz') {
        setDeck((d) => [...d, ...buildDeck(mode)])
      } else return finish({ results: nr, score: ns, bestStreak: nb })
    }
    setIdx(n)
    setPicked(null)
    setGain(null)
    setDelta(null)
    tickRef.current = 0
    if (mode.id !== 'blitz') setTime(limit)
    setPhase(mode.id === 'voyage' ? 'map' : 'ask')
  }

  const startAsk = useCallback(() => setPhase((p) => (p === 'map' ? 'ask' : p)), [])

  if (phase === 'map') {
    return <MapScreen key={`map-${idx}`} idx={idx} results={results} onDone={startAsk} />
  }
  if (!q) return null

  const cat = CATS[q.cat]
  const pct = Math.max(0, Math.min(1, time / (mode.id === 'blitz' ? mode.seconds : limit)))
  const danger = time <= 5
  const lastOk = results[results.length - 1]
  const showSheet = phase === 'reveal' && mode.id !== 'blitz'

  return (
    <motion.div className="screen quiz-screen" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <Scene variant="day" showBoat={false} calm />
      <div className="veil soft" />

      {/* ── HUD ── */}
      <div className="hud">
        <button className="icon-btn" onClick={onQuit} aria-label="ออกจากเกม">✕</button>
        <div className="hud-mid">
          <div className="hud-stage">
            {mode.id === 'voyage' ? (
              <>
                ด่าน {idx + 1}/{mode.count} · <b>{STOPS[idx].name}</b>
              </>
            ) : mode.id === 'blitz' ? (
              <>
                เผ็ดด่วน · ถูก <b>{correct}</b> ข้อ
              </>
            ) : (
              <>
                ข้อที่ {idx + 1} · ถูก <b>{correct}</b>
              </>
            )}
          </div>
          <div className={`timer ${danger ? 'danger' : ''}`}>
            <motion.div className="timer-fill" animate={{ width: `${pct * 100}%` }} transition={{ duration: 0.1, ease: 'linear' }} />
            <span className="timer-num">{Math.ceil(time)}s</span>
            <AnimatePresence>
              {delta && (
                <motion.span key={delta + idx} className={`delta ${delta.startsWith('+') ? 'up' : 'down'}`} initial={{ y: 6, opacity: 0 }} animate={{ y: -18, opacity: 1 }} exit={{ opacity: 0 }}>
                  {delta}
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </div>
        <SoundButtons {...sound} />
      </div>
      <div className="hud2">
        <div className="score-chip">
          <span className="coin">฿</span>
          <motion.b key={score} initial={{ scale: 1.5 }} animate={{ scale: 1 }}>
            {score.toLocaleString('th-TH')}
          </motion.b>
        </div>
        <div className="combo" title="คอมโบ">
          {Array.from({ length: 5 }, (_, i) => (
            <motion.span key={i} animate={i < streak ? { scale: [1, 1.4, 1], rotate: [0, -12, 0] } : {}} transition={{ duration: 0.35 }}>
              <Chili lit={i < streak} />
            </motion.span>
          ))}
        </div>
        {mode.id === 'survive' && (
          <div className="lives">
            {Array.from({ length: mode.lives }, (_, i) => (
              <motion.span key={i} animate={i >= lives ? { scale: [1, 1.5, 0.9], rotate: [0, 30, 0] } : {}}>
                <LifeRing on={i < lives} />
              </motion.span>
            ))}
          </div>
        )}
        {mode.id === 'voyage' && (
          <div className="dots">
            {Array.from({ length: mode.count }, (_, i) => (
              <span key={i} className={`dot ${results[i] === true ? 'ok' : results[i] === false ? 'no' : i === idx ? 'cur' : ''}`} />
            ))}
          </div>
        )}
      </div>

      {/* ── คำถาม ── */}
      <div className="quiz-body">
        <AnimatePresence mode="wait">
          <motion.div
            key={q.id + idx}
            className="qcard"
            initial={{ x: 120, rotate: 6, opacity: 0 }}
            animate={{ x: 0, rotate: 0, opacity: 1 }}
            exit={{ x: -140, rotate: -8, opacity: 0 }}
            transition={spring}
          >
            <motion.div className="qcard-inner" key={shake} animate={shake ? { x: [0, -10, 10, -6, 6, 0] } : {}} transition={{ duration: 0.4 }}>
              <div className="qcard-top">
                <span className="pill tiny" style={{ background: cat.color, color: '#fff' }}>
                  {cat.label}
                </span>
                <span className="qno">{cat.en}</span>
              </div>
              <div className="qtext">{q.q}</div>
              <motion.img
                key={phase === 'reveal' ? (lastOk ? 'h' : 'o') : 'n'}
                className="peek"
                src={phase === 'reveal' ? (lastOk ? '/art/happy.webp' : '/art/oops.webp') : '/art/mascot.webp'}
                alt=""
                initial={{ y: 30, scale: 0.6, rotate: -10 }}
                animate={{ y: 0, scale: 1, rotate: 0 }}
                transition={spring}
              />
            </motion.div>
          </motion.div>
        </AnimatePresence>

        <div className="answers">
          {q.choices.map((c, i) => {
            const state = phase === 'reveal' ? (i === q.answer ? 'right' : i === picked ? 'wrong' : 'fade') : ''
            return (
              <motion.button
                key={q.id + idx + i}
                className={`ans ${state}`}
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1, ...(state === 'right' ? { scale: [1, 1.06, 1] } : {}) }}
                transition={{ ...spring, delay: phase === 'ask' ? 0.05 + i * 0.05 : 0 }}
                whileTap={phase === 'ask' ? { y: 3, boxShadow: `0 0 0 ${INK}` } : {}}
                onClick={() => answer(i)}
                disabled={phase !== 'ask'}
              >
                <span className="ans-letter">{LETTERS[i]}</span>
                <span className="ans-text">{c}</span>
                {state === 'right' && <span className="ans-mark">✓</span>}
                {state === 'wrong' && <span className="ans-mark">✕</span>}
              </motion.button>
            )
          })}
        </div>
      </div>

      {/* ── ป้ายเด้ง ถูก/ผิด ── */}
      <AnimatePresence>
        {phase === 'reveal' && (
          <motion.div
            key={'cheer' + idx}
            className={`cheer ${lastOk ? 'ok' : 'no'}`}
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: lastOk ? -4 : 4 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={spring}
          >
            {cheer}
            {gain && <small>+{gain}</small>}
          </motion.div>
        )}
      </AnimatePresence>
      {phase === 'reveal' && lastOk && <Burst key={'b' + idx} />}

      {/* ── แผ่นเฉลย ── */}
      <AnimatePresence>
        {showSheet && (
          <motion.div className={`sheet ${lastOk ? 'ok' : 'no'}`} initial={{ y: '110%' }} animate={{ y: 0 }} exit={{ y: '110%' }} transition={{ ...spring, delay: 0.25 }}>
            <CheckerStrip className="sheet-strip" />
            <div className="sheet-title">{lastOk ? 'ถูกต้อง! ✓' : `เฉลย: ${q.choices[q.answer]}`}</div>
            <p className="sheet-why">{q.why}</p>
            <GameButton onClick={() => next()} variant={lastOk ? 'primary' : 'coral'} className="wide">
              {mode.id === 'voyage' && idx + 1 >= mode.count
                ? 'ถึงปลายทางแล้ว ดูผลเลย ▶'
                : mode.id === 'survive' && lives <= 0
                  ? 'ห่วงยางหมดแล้ว ดูผล ▶'
                  : 'ไปต่อ ▶'}
            </GameButton>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

// อนุภาคระเบิดตอนตอบถูก (เหรียญ/ประกาย วาดด้วย CSS)
function Burst() {
  const parts = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        a: (i / 16) * Math.PI * 2,
        d: 80 + Math.random() * 70,
        c: ['#FFC93C', '#FF6B4A', '#22BDB6', '#3FA34D', '#fff'][i % 5],
        s: 8 + Math.random() * 8,
      })),
    [],
  )
  return (
    <div className="burst">
      {parts.map((p, i) => (
        <motion.span
          key={i}
          style={{ background: p.c, width: p.s, height: p.s }}
          initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
          animate={{ x: Math.cos(p.a) * p.d, y: Math.sin(p.a) * p.d, scale: 0.2, opacity: 0, rotate: 180 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
        />
      ))}
    </div>
  )
}

// ═══════════════════════ ผลลัพธ์ ═══════════════════════
function ResultScreen({ mode, data, onReplay, onModes }) {
  const correct = data.results.filter(Boolean).length
  const total = mode.id === 'voyage' ? mode.count : data.results.length
  const rank = rankFor(mode, correct)
  const [stage, setStage] = useState(0) // 0 = วัดระดับ, 1 = เผยผล
  const [meter, setMeter] = useState(0)
  const [card, setCard] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    play('reveal')
    duckMusic(0.25, 2.4)
    const start = performance.now()
    let raf
    const loop = (t) => {
      const k = Math.min(1, (t - start) / 1500)
      const e = 1 - Math.pow(1 - k, 3)
      setMeter(Math.round(e * rank.pct))
      if (k < 1) raf = requestAnimationFrame(loop)
      else setTimeout(() => setStage(1), 250)
    }
    raf = requestAnimationFrame(loop)
    // บันทึกสถิติ
    try {
      const prev = getBest(mode.id)
      if (!prev || correct > prev.correct) localStorage.setItem(bestKey(mode.id), JSON.stringify({ correct, title: rank.title }))
    } catch {
      /* ignore */
    }
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function share() {
    setBusy(true)
    const blob = await makeShareCard({ rank, mode, correct, total: mode.id === 'voyage' ? total : 0, score: data.score, bestStreak: data.bestStreak })
    setBusy(false)
    if (!blob) return
    setCard({ blob, url: URL.createObjectURL(blob) })
  }
  async function nativeShare() {
    const file = new File([card.blob], 'longtai-quest.png', { type: 'image/png' })
    const text = `ฉันได้ระดับ “${rank.title}” ใน ล่องใต้ QUEST — คุณรู้จักคนใต้ดีแค่ไหน?`
    try {
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], text })
      else if (navigator.share) await navigator.share({ text, url: location.href })
    } catch {
      /* cancelled */
    }
  }

  return (
    <motion.div className="screen result-screen" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <Scene variant="sunset" showBoat={false} />
      <div className="veil warm" />
      <AnimatePresence mode="wait">
        {stage === 0 ? (
          <motion.div key="m" className="measure" exit={{ scale: 0.6, opacity: 0 }}>
            <img src="/art/mascot.webp" alt="" className="measure-mascot" />
            <div className="measure-label">กำลังวัดระดับความใต้…</div>
            <div className="thermo">
              <div className="thermo-fill" style={{ width: `${meter}%` }} />
              <span>{meter}%</span>
            </div>
          </motion.div>
        ) : (
          <motion.div key="r" className="result" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="result-kicker">ระดับความเป็นคนใต้ของคุณ</div>
            <div className="hero">
              <svg viewBox="-100 -100 200 200" className="rays spin" style={{ '--d': '24s' }} aria-hidden="true">
                {Array.from({ length: 16 }, (_, i) => (
                  <path key={i} d="M0 0 L-12 -100 L12 -100 Z" transform={`rotate(${i * 22.5})`} fill={i % 2 ? rank.color : '#FFF4DF'} opacity=".9" />
                ))}
              </svg>
              <motion.img
                src={rank.img}
                alt={rank.title}
                className="hero-img"
                initial={{ scale: 0, rotate: -25, y: 40 }}
                animate={{ scale: 1, rotate: 0, y: 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 14 }}
              />
              <motion.div className="lv-badge" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ ...spring, delay: 0.4 }}>
                LV.{rank.lv}
              </motion.div>
            </div>
            <motion.div className="rank-card" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ ...spring, delay: 0.25 }}>
              <h2 className="rank-title">
                {rank.title}
              </h2>
              <div className="rank-en" style={{ color: rank.color }}>{rank.en}</div>
              <p className="rank-line">{rank.line}</p>
              <div className="ladder">
                {RANKS.map((r) => (
                  <div key={r.lv} className={`rung ${r.lv === rank.lv ? 'on' : r.lv < rank.lv ? 'past' : ''}`}>
                    <img src={r.img} alt="" />
                  </div>
                ))}
              </div>
              <div className="stats">
                <div><b>{correct}{mode.id === 'voyage' ? `/${total}` : ''}</b><span>ตอบถูก</span></div>
                <div><b>{data.score.toLocaleString('th-TH')}</b><span>คะแนน</span></div>
                <div><b>x{data.bestStreak}</b><span>คอมโบสูงสุด</span></div>
              </div>
            </motion.div>
            <motion.div className="rank-tip" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...spring, delay: 0.6 }}>
              <img src="/art/mascot.webp" alt="" />
              <p>
                <b>บ่าวหรอยแนะนำ:</b> {rank.tip}
              </p>
            </motion.div>
            <div className="result-actions">
              <GameButton onClick={share} className="wide" disabled={busy}>
                {busy ? 'กำลังทำการ์ด…' : 'แชร์การ์ดผลลัพธ์ ↗'}
              </GameButton>
              <div className="row2">
                <GameButton variant="ghost" onClick={onReplay}>เล่นอีกรอบ</GameButton>
                <GameButton variant="ghost" onClick={onModes}>เปลี่ยนโหมด</GameButton>
              </div>
            </div>
            <Confetti />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {card && (
          <motion.div className="modal" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setCard(null)}>
            <motion.div className="modal-box" initial={{ scale: 0.7, y: 40 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.8, opacity: 0 }} transition={spring} onClick={(e) => e.stopPropagation()}>
              <img src={card.url} alt="การ์ดผลลัพธ์" />
              <div className="row2">
                <a className="gbtn primary" href={card.url} download="longtai-quest.png" onClick={() => play('tap')}>บันทึกรูป ⤓</a>
                {typeof navigator !== 'undefined' && navigator.share && (
                  <GameButton variant="coral" onClick={nativeShare}>แชร์ ↗</GameButton>
                )}
              </div>
              <button className="modal-close" onClick={() => setCard(null)} aria-label="ปิด">✕</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

function Confetti() {
  const bits = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => ({
        x: Math.random() * 100,
        d: 2.2 + Math.random() * 2,
        delay: Math.random() * 0.6,
        c: ['#FFC93C', '#FF6B4A', '#22BDB6', '#3FA34D', '#8A5CD0', '#fff'][i % 6],
        r: Math.random() * 360,
        w: 6 + Math.random() * 6,
      })),
    [],
  )
  return (
    <div className="confetti" aria-hidden="true">
      {bits.map((b, i) => (
        <motion.i
          key={i}
          style={{ left: `${b.x}%`, background: b.c, width: b.w, height: b.w * 1.6 }}
          initial={{ y: -40, rotate: b.r, opacity: 1 }}
          animate={{ y: 900, rotate: b.r + 540, opacity: [1, 1, 0] }}
          transition={{ duration: b.d, delay: b.delay, ease: 'easeIn' }}
        />
      ))}
    </div>
  )
}

// ═══════════════════════ โปสเตอร์คอนเซปต์ (เดสก์ท็อป) ═══════════════════════
function Poster() {
  return (
    <aside className="poster">
      <div className="poster-top">
        <span className="pill dark">GAME</span>
        <span className="pill">ควิซปักษ์ใต้</span>
        <span className="pill outline">2026</span>
      </div>
      <h1 className="poster-title">
        คุณรู้จัก
        <br />
        <span className="pill coral huge">คนใต้</span>
        <br />
        ดีแค่ไหน<span className="q">?</span>
      </h1>
      <p className="poster-blurb">
        ล่องเรือหัวโทงไปกับ <b>“บ่าวหรอย”</b> หนุ่มใต้หัวโตโพกผ้าขาวม้า ผ่าน 12 ด่านจากชุมพรถึงนราธิวาส ตอบคำถามเรื่อง
        <span className="pill tiny" style={{ background: CATS.lang.color, color: '#fff' }}>แหลงใต้</span>
        <span className="pill tiny" style={{ background: CATS.food.color, color: '#fff' }}>อาหาร</span>
        <span className="pill tiny" style={{ background: CATS.place.color, color: '#fff' }}>ถิ่นที่</span>
        <span className="pill tiny" style={{ background: CATS.culture.color, color: '#fff' }}>ประเพณี</span>
        แล้วมาดูกันว่าคุณ “ใต้” แค่ไหน
      </p>
      <div className="poster-modes">
        {MODES.map((m) => (
          <div key={m.id} className="pm">
            <ModeIcon kind={m.icon} />
            <div>
              <b>{m.name}</b>
              <span>{m.en}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="poster-ladder">
        {RANKS.map((r) => (
          <div key={r.lv} className="pl">
            <img src={r.img} alt="" />
            <span>LV.{r.lv}</span>
            <b>{r.title}</b>
          </div>
        ))}
      </div>
      <img src="/art/mascot.webp" alt="บ่าวหรอย มาสคอต" className="poster-mascot" />
      <svg className="poster-waves" viewBox="0 0 800 120" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 50 Q50 20 100 50 T200 50 T300 50 T400 50 T500 50 T600 50 T700 50 T800 50 V120 H0Z" fill="#22BDB6" stroke={INK} strokeWidth="4" />
        <path d="M0 80 Q60 56 120 80 T240 80 T360 80 T480 80 T600 80 T720 80 T840 80 V120 H0Z" fill="#0E7A86" stroke={INK} strokeWidth="4" />
      </svg>
    </aside>
  )
}

// ═══════════════════════ แอป ═══════════════════════
export default function App() {
  const [screen, setScreen] = useState('title')
  const [mode, setMode] = useState(MODES[0])
  const [run, setRun] = useState(0)
  const [data, setData] = useState(null)
  const [muted, setMutedState] = useState(isMuted())
  const toggleMute = () => {
    setMuted(!muted)
    setMutedState(!muted)
    if (muted) play('tap')
  }
  const [musicOff, setMusicOffState] = useState(isMusicOff())
  const toggleMusic = () => {
    setMusicOff(!musicOff)
    setMusicOffState(!musicOff)
  }
  const sound = { muted, toggleMute, musicOff, toggleMusic }
  // เปลี่ยนเพลงตามหน้า: เล่นอยู่ = bgm_play, ที่เหลือ = bgm_menu (เริ่มจริงหลังแตะครั้งแรก)
  useEffect(() => {
    playMusic(screen === 'quiz' ? 'bgm_play' : 'bgm_menu')
  }, [screen])
  const onFinish = useCallback((d) => {
    setData(d)
    setScreen('result')
  }, [])

  return (
    <div className="stage">
      <Poster />
      <div className="phone">
        <div className="phone-notch" />
        <div className="app">
          {screen !== 'quiz' && (
            <div className="global-mute">
              <SoundButtons {...sound} />
            </div>
          )}
          <AnimatePresence mode="wait">
            {screen === 'title' && <TitleScreen key="t" onStart={() => setScreen('modes')} />}
            {screen === 'modes' && (
              <ModeScreen
                key="m"
                onBack={() => setScreen('title')}
                onPick={(m) => {
                  setMode(m)
                  setRun((r) => r + 1)
                  setScreen('quiz')
                }}
              />
            )}
            {screen === 'quiz' && (
              <QuizScreen key={'q' + run} mode={mode} onFinish={onFinish} onQuit={() => setScreen('modes')} sound={sound} />
            )}
            {screen === 'result' && data && (
              <ResultScreen
                key={'r' + run}
                mode={mode}
                data={data}
                onReplay={() => {
                  setRun((r) => r + 1)
                  setScreen('quiz')
                }}
                onModes={() => setScreen('modes')}
              />
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
