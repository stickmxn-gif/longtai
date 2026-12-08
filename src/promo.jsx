// ภาพโปรโมท 4 แบบ (1080×1350) — ใช้ฉาก/ไอคอน/ตัวละครจริงของเกม เปิดที่ /promo.html?n=1..4 แล้วจับภาพด้วย headless Chrome
import { createRoot } from 'react-dom/client'
import { Scene, ModeIcon, WaveRow } from './scenes.jsx'
import { CATS, MODES, RANKS, QUESTIONS } from './data.js'
import './styles.css'
import './promo.css'

const n = Number(new URLSearchParams(location.search).get('n') || 1)

function Logo({ size = 1 }) {
  return (
    <div className="p-logo" style={{ fontSize: `${size}em` }}>
      <span className="p-logo-th">ล่องใต้</span>
      <span className="p-logo-en">QUEST</span>
    </div>
  )
}

function Footer({ dark }) {
  return (
    <div className={`p-foot ${dark ? 'dark' : ''}`}>
      <span className="p-chip">เล่นฟรีบนมือถือ</span>
      <span>3 โหมด • {QUESTIONS.length} คำถาม • 5 ระดับความใต้</span>
    </div>
  )
}

// ภาพที่ 1 — ฮีโร่: ฉากทะเลใต้ + บ่าวหรอยบนเรือ
function P1() {
  return (
    <div className="board p1">
      <div className="p1-scene"><Scene variant="day" mascot="/art/mascot.webp" /></div>
      <div className="p1-top">
        <div className="p-eyebrow"><span className="pill dark">GAME</span><span className="pill">ควิซปักษ์ใต้</span></div>
        <Logo size={1.15} />
        <div className="p-tag">คุณรู้จัก <span className="pill coral">คนใต้</span> ดีแค่ไหน?</div>
      </div>
      <div className="p1-bubble">แหลงใต้ได้ม้าย?<br /><b>บ่าวหรอย</b> พาล่องเรือเอง!</div>
      <div className="p1-cta"><span className="gbtn big">ออกเรือ! ▶</span></div>
      <Footer dark />
    </div>
  )
}

// ภาพที่ 2 — 5 ระดับความเป็นคนใต้
function P2() {
  return (
    <div className="board p2">
      <div className="rays" />
      <div className="p2-head">
        <div className="p-kicker">ทดสอบความเป็นคนใต้</div>
        <h1>คุณอยู่<span className="hl">ระดับไหน?</span></h1>
      </div>
      <div className="p2-grid">
        {[...RANKS].reverse().map((r) => (
          <div key={r.lv} className={`p2-card lv${r.lv}`} style={{ '--c': r.color }}>
            <div className="p2-img"><img src={r.img} alt="" /></div>
            <div className="p2-lv">LV.{r.lv}</div>
            <div className="p2-title">{r.title}</div>
            <div className="p2-en">{r.en}</div>
          </div>
        ))}
        <div className="p2-card ask">
          <div className="p2-q">?</div>
          <div className="p2-title">แล้วคุณล่ะ?</div>
          <div className="p2-en">PLAY TO FIND OUT</div>
        </div>
      </div>
      <Footer />
    </div>
  )
}

// ภาพที่ 3 — 3 โหมดเกม
function P3() {
  return (
    <div className="board p3">
      <svg className="p3-waves" viewBox="0 0 390 300" preserveAspectRatio="none">
        <WaveRow y={60} amp={8} fill="#1AA9A6" bottom={300} />
        <WaveRow y={140} amp={10} fill="#138E96" bottom={300} dir={-1} />
        <WaveRow y={220} amp={10} fill="#0E7A86" bottom={300} />
      </svg>
      <div className="p3-head">
        <div className="p-kicker light">ล่องใต้ QUEST</div>
        <h1>เลือกโหมด<br />ให้ <span className="hl">เผ็ด</span> ถึงใจ</h1>
      </div>
      <div className="p3-list">
        {MODES.map((m, i) => (
          <div key={m.id} className={`p3-card m${i}`}>
            <div className="p3-icon"><ModeIcon kind={m.icon} /></div>
            <div className="p3-txt">
              <div className="p3-tag">{m.tag} · <b>{m.en}</b></div>
              <div className="p3-name">{m.name}</div>
              <div className="p3-desc">{m.desc}</div>
            </div>
          </div>
        ))}
      </div>
      <img className="p3-mascot" src="/art/wink.webp" alt="" />
      <Footer dark />
    </div>
  )
}

// ภาพที่ 4 — ลองตอบหนึ่งข้อ
function P4() {
  const q = QUESTIONS.find((x) => x.id === 'l1')
  return (
    <div className="board p4">
      <div className="p4-scene"><Scene variant="sunset" showBoat={false} calm /></div>
      <div className="p4-head">
        <div className="p-kicker">ลองตอบดูซักข้อ!</div>
        <h1>แหลงใต้<br />เป็นม้าย?</h1>
      </div>
      <div className="p4-card">
        <div className="p4-top">
          <span className="pill" style={{ background: CATS.lang.color, color: '#fff' }}>{CATS.lang.label}</span>
          <span className="p4-num">ข้อ 1 / 12</span>
        </div>
        <div className="p4-q">{q.q}</div>
        <div className="p4-ans">
          {['ร้อน', 'อร่อย', 'หิว', 'เหนื่อย'].map((c, i) => (
            <div key={c} className="p4-a"><span className="p4-l">{'กขคง'[i]}</span>{c}</div>
          ))}
        </div>
      </div>
      <img className="p4-mascot" src="/art/think.webp" alt="" />
      <div className="p4-cats">
        {Object.values(CATS).map((c) => (
          <span key={c.label} className="pill" style={{ background: c.color, color: '#fff' }}>{c.label}</span>
        ))}
      </div>
      <div className="p4-cta">เฉลยอยู่ในเกม <b>ล่องใต้ QUEST</b></div>
      <Footer dark />
    </div>
  )
}

const P = [P1, P2, P3, P4][n - 1] || P1
createRoot(document.getElementById('root')).render(<P />)
