// ─────────────────────────────────────────────────────────────
//  ฉากทั้งหมดวาดด้วยโค้ด (SVG + CSS animation) — ไม่มีภาพฉากสำเร็จรูป
//  ท้องฟ้า / พระอาทิตย์ / เมฆ / นกนางนวล / เกาะหินปูน / ทะเล / คลื่น
//  เรือหัวโทง / ต้นมะพร้าว / ชายหาด / ปู / ปลา / แผนที่ล่องใต้ / ไอคอนโหมด
// ─────────────────────────────────────────────────────────────
import { useId } from 'react'
import { motion } from 'framer-motion'
import { STOPS } from './data.js'

export const INK = '#241812'
const SW = 3 // เส้นหนาหลัก

const PALETTES = {
  day: { sky: ['#6FD3EC', '#B8EEF2', '#FFF0C9'], sun: '#FFC93C', sea: ['#22BDB6', '#0F8F95', '#0B6875'], far: '#8FC5BE', near: '#D9C8A3' },
  sunset: { sky: ['#FF8F5A', '#FFB86B', '#FFE2A0'], sun: '#FFE066', sea: ['#2BAFB0', '#147E8C', '#0C5468'], far: '#C99A9A', near: '#D8B48F' },
  night: { sky: ['#1D2E5A', '#3D4E86', '#7C6FA6'], sun: '#FFF3C4', sea: ['#1B6E86', '#11506A', '#0B3550'], far: '#566C8E', near: '#7F7A92' },
}

// ── ชิ้นส่วนพื้นฐาน ──────────────────────────────────
function wavePath(w, period, amp, y, bottom) {
  let d = `M${-period * 2} ${y}`
  for (let x = -period * 2; x < w + period * 2; x += period) {
    d += ` q${period / 4} ${-amp} ${period / 2} 0 t${period / 2} 0`
  }
  return d + ` L${w + period * 2} ${bottom} L${-period * 2} ${bottom} Z`
}
function foamPath(w, period, amp, y) {
  let d = ''
  for (let x = -period * 2; x < w + period * 2; x += period) {
    const cx = x + period / 4
    d += `M${cx - period * 0.14} ${y - amp * 0.55} q${period * 0.14} ${-amp * 0.55} ${period * 0.28} 0 `
  }
  return d
}

export function WaveRow({ y, amp = 8, period = 64, fill, dur = 6, dir = 1, w = 390, bottom = 900, foam = true }) {
  return (
    <g className="wave-move" style={{ '--p': `${period * dir}px`, '--d': `${dur}s` }}>
      <path d={wavePath(w, period, amp, y, bottom)} fill={fill} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      {foam && <path d={foamPath(w, period, amp, y)} fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" opacity=".85" />}
    </g>
  )
}

function Cloud({ x, y, s = 1, dur = 60, delay = 0 }) {
  return (
    <g className="drift" style={{ '--d': `${dur}s`, animationDelay: `${delay}s` }}>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <path
          d="M8 44 C-4 44 -4 26 10 24 C10 10 30 2 42 12 C48 -2 74 -4 82 14 C96 8 112 20 106 34 C118 36 118 50 104 50 L12 50 C6 50 4 46 8 44 Z"
          fill="#fff" stroke={INK} strokeWidth={SW} strokeLinejoin="round"
        />
        <path d="M18 40 C30 42 46 41 60 40" stroke="#CFE9F0" strokeWidth={4} strokeLinecap="round" fill="none" />
        <path d="M36 16 C40 12 46 12 50 16" stroke="#fff" strokeWidth={3} fill="none" opacity=".9" />
      </g>
    </g>
  )
}

function Gull({ x, y, s = 1, delay = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="glide" style={{ animationDelay: `${delay}s` }}>
        <path className="flap" style={{ animationDelay: `${delay}s` }}
          d="M0 0 C5 -7 11 -7 14 0 C17 -7 23 -7 28 0" fill="none" stroke={INK} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </g>
  )
}

function Sun({ x, y, r = 40, color }) {
  const rays = Array.from({ length: 14 }, (_, i) => i * (360 / 14))
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r + 34} fill={color} opacity=".18" className="pulse" />
      <g className="spin" style={{ '--d': '50s' }}>
        {rays.map((a) => (
          <path key={a} d={`M-6 ${-r - 8} L0 ${-r - 26} L6 ${-r - 8} Z`} transform={`rotate(${a})`}
            fill={color} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
        ))}
      </g>
      <circle r={r} fill={color} stroke={INK} strokeWidth={SW} />
      <circle cx={-r * 0.3} cy={-r * 0.35} r={r * 0.22} fill="#fff" opacity=".55" />
      {/* หน้าตาพระอาทิตย์ */}
      <path d={`M${-r * 0.42} ${-r * 0.02} q6 -7 12 0`} stroke={INK} strokeWidth={2.6} fill="none" strokeLinecap="round" />
      <path d={`M${r * 0.12} ${-r * 0.02} q6 -7 12 0`} stroke={INK} strokeWidth={2.6} fill="none" strokeLinecap="round" />
      <ellipse cx={-r * 0.5} cy={r * 0.22} rx={7} ry={4} fill="#FF8C7A" opacity=".8" />
      <ellipse cx={r * 0.5} cy={r * 0.22} rx={7} ry={4} fill="#FF8C7A" opacity=".8" />
      <path d={`M${-r * 0.22} ${r * 0.24} q${r * 0.22} ${r * 0.24} ${r * 0.44} 0`} stroke={INK} strokeWidth={2.6} fill="#E8433A" strokeLinejoin="round" />
    </g>
  )
}

// เกาะหินปูน (Karst) — ตัวเกาะ, ริ้วหิน, รอยกัดเซาะใต้น้ำ, เรือนยอดไม้
function Karst({ x, y, w, h, fill, cap = '#4F9E57', streak = '#B79F78', flip = false, detail = true }) {
  const sx = flip ? -1 : 1
  const body = `M0 0 C${w * 0.06} ${-h * 0.35} ${w * 0.02} ${-h * 0.8} ${w * 0.18} ${-h * 0.94}
    C${w * 0.32} ${-h * 1.04} ${w * 0.62} ${-h * 1.02} ${w * 0.78} ${-h * 0.88}
    C${w * 0.95} ${-h * 0.72} ${w * 0.86} ${-h * 0.4} ${w * 0.94} ${-h * 0.18}
    C${w * 0.97} ${-h * 0.08} ${w * 0.9} ${-h * 0.03} ${w} 0 Z`
  const capD = `M${w * 0.1} ${-h * 0.82} C${w * 0.12} ${-h * 0.98} ${w * 0.24} ${-h * 1.06} ${w * 0.32} ${-h * 1.0}
    C${w * 0.38} ${-h * 1.12} ${w * 0.52} ${-h * 1.1} ${w * 0.56} ${-h * 1.02}
    C${w * 0.66} ${-h * 1.1} ${w * 0.82} ${-h * 1.0} ${w * 0.84} ${-h * 0.84}
    C${w * 0.74} ${-h * 0.78} ${w * 0.66} ${-h * 0.86} ${w * 0.58} ${-h * 0.8}
    C${w * 0.46} ${-h * 0.88} ${w * 0.36} ${-h * 0.76} ${w * 0.26} ${-h * 0.82}
    C${w * 0.2} ${-h * 0.74} ${w * 0.14} ${-h * 0.8} ${w * 0.1} ${-h * 0.82} Z`
  return (
    <g transform={`translate(${x} ${y}) scale(${sx} 1)`}>
      <path d={body} fill={fill} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      {detail && (
        <>
          {/* ริ้วหินปูนแนวตั้ง */}
          {[0.24, 0.38, 0.5, 0.64, 0.76].map((t, i) => (
            <path key={i} d={`M${w * t} ${-h * (0.74 - (i % 2) * 0.08)} C${w * (t - 0.03)} ${-h * 0.5} ${w * (t + 0.02)} ${-h * 0.3} ${w * (t - 0.01)} ${-h * (0.12 + (i % 3) * 0.04)}`}
              stroke={streak} strokeWidth={3} strokeLinecap="round" fill="none" opacity=".9" />
          ))}
          {/* รอยกัดเซาะเหนือน้ำ */}
          <path d={`M${w * 0.06} ${-h * 0.08} C${w * 0.3} ${-h * 0.16} ${w * 0.7} ${-h * 0.16} ${w * 0.94} ${-h * 0.08}`} stroke={INK} strokeWidth={2} fill="none" opacity=".5" />
          {/* เถาวัลย์ห้อย */}
          {[0.3, 0.6, 0.72].map((t, i) => (
            <path key={i} d={`M${w * t} ${-h * 0.82} q-3 ${h * 0.1} 2 ${h * (0.16 + i * 0.05)}`} stroke={cap} strokeWidth={2.4} fill="none" strokeLinecap="round" />
          ))}
        </>
      )}
      <path d={capD} fill={cap} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      {detail && [0.22, 0.4, 0.62, 0.74].map((t, i) => (
        <circle key={i} cx={w * t} cy={-h * (0.9 + (i % 2) * 0.06)} r={2.4} fill="#8FD07A" />
      ))}
    </g>
  )
}

function Palm({ x, y, h = 220, flip = false, delay = 0 }) {
  const s = flip ? -1 : 1
  const top = { x: 46, y: -h }
  const leaves = [
    'M0 0 C-30 -20 -70 -16 -96 12 C-70 -2 -36 -2 0 6 Z',
    'M0 0 C-20 -40 -60 -58 -92 -46 C-58 -38 -30 -24 0 6 Z',
    'M0 0 C10 -44 -6 -82 -30 -96 C-14 -66 -8 -36 0 6 Z',
    'M0 0 C30 -40 70 -50 98 -30 C66 -28 34 -14 0 6 Z',
    'M0 0 C36 -14 76 -2 96 28 C66 10 34 6 0 6 Z',
    'M0 0 C20 8 40 40 36 72 C26 44 12 24 0 6 Z',
  ]
  return (
    <g transform={`translate(${x} ${y}) scale(${s} 1)`}>
      <g className="sway" style={{ animationDelay: `${delay}s` }}>
        {/* ลำต้นโค้ง + ข้อปล้อง */}
        <path d={`M-10 0 C0 ${-h * 0.4} 20 ${-h * 0.8} ${top.x - 8} ${top.y} L${top.x + 8} ${top.y + 4} C34 ${-h * 0.78} 18 ${-h * 0.4} 12 0 Z`}
          fill="#B07A43" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        {Array.from({ length: 9 }, (_, i) => {
          const t = (i + 1) / 10
          const cx = 1 + t * t * 44 - 0
          const cy = -h * t
          return <path key={i} d={`M${cx - 10 + t * 2} ${cy} q10 5 ${20 - t * 4} 0`} stroke={INK} strokeWidth={2} fill="none" opacity=".75" />
        })}
        <g transform={`translate(${top.x} ${top.y})`}>
          {leaves.map((d, i) => (
            <g key={i}>
              <path d={d} fill={i % 2 ? '#3E9B4A' : '#56B85A'} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
            </g>
          ))}
          {/* ก้านกลางใบ */}
          <path d="M0 4 C-30 -6 -60 -6 -90 8 M0 4 C-24 -26 -54 -40 -86 -42 M0 4 C30 -24 60 -36 92 -28 M0 4 C34 -4 64 4 90 24" stroke="#2C6E36" strokeWidth={1.6} fill="none" />
          {/* มะพร้าว */}
          <circle cx={-6} cy={12} r={9} fill="#7A5230" stroke={INK} strokeWidth={2.4} />
          <circle cx={9} cy={14} r={9} fill="#8A5E36" stroke={INK} strokeWidth={2.4} />
          <circle cx={2} cy={24} r={8.5} fill="#6E482A" stroke={INK} strokeWidth={2.4} />
          <circle cx={-8} cy={9} r={2.4} fill="#fff" opacity=".5" />
        </g>
      </g>
    </g>
  )
}

function Crab({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="crab">
        <path d="M-16 4 l-8 6 M-14 8 l-6 8 M16 4 l8 6 M14 8 l6 8" stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
        <path d="M-14 -6 C-26 -10 -30 -22 -22 -26 C-18 -20 -14 -20 -12 -16" fill="#E8433A" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
        <path d="M14 -6 C26 -10 30 -22 22 -26 C18 -20 14 -20 12 -16" fill="#E8433A" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
        <ellipse rx={17} ry={11} fill="#F0563F" stroke={INK} strokeWidth={SW} />
        <path d="M-6 -10 v-8 M6 -10 v-8" stroke={INK} strokeWidth={2.2} />
        <circle cx={-6} cy={-19} r={3.6} fill="#fff" stroke={INK} strokeWidth={1.8} />
        <circle cx={6} cy={-19} r={3.6} fill="#fff" stroke={INK} strokeWidth={1.8} />
        <circle cx={-5.4} cy={-19} r={1.6} fill={INK} />
        <circle cx={6.6} cy={-19} r={1.6} fill={INK} />
        <path d="M-4 0 q4 4 8 0" stroke={INK} strokeWidth={2} fill="none" strokeLinecap="round" />
      </g>
    </g>
  )
}

function Starfish({ x, y, r = 12, rot = 0, color = '#FF8A5C' }) {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2
    const rr = i % 2 ? r * 0.45 : r
    return `${Math.cos(a) * rr},${Math.sin(a) * rr}`
  }).join(' ')
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <polygon points={pts} fill={color} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
      <circle r={2} fill="#FFD3B8" />
    </g>
  )
}

function Shell({ x, y, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-11 4 C-12 -8 -4 -14 0 -14 C4 -14 12 -8 11 4 Z" fill="#FFE6D6" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M0 -13 V3 M-5 -11 L-3 3 M5 -11 L3 3" stroke="#E8A48A" strokeWidth={1.6} />
      <rect x={-4} y={3} width={8} height={4} rx={2} fill="#FFE6D6" stroke={INK} strokeWidth={2} />
    </g>
  )
}

function Fish({ x, y, delay = 0, color = '#FFC93C' }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="fishjump" style={{ animationDelay: `${delay}s` }}>
        <path d="M-12 0 C-6 -8 8 -8 12 0 C8 8 -6 8 -12 0 Z M12 0 L20 -6 L20 6 Z" fill={color} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
        <circle cx={-5} cy={-1.5} r={1.8} fill={INK} />
      </g>
    </g>
  )
}

function Sparkle({ x, y, s = 1, delay = 0, color = '#fff' }) {
  return (
    <path className="twinkle" style={{ animationDelay: `${delay}s` }} transform={`translate(${x} ${y}) scale(${s})`}
      d="M0 -8 C1 -2 2 -1 8 0 C2 1 1 2 0 8 C-1 2 -2 1 -8 0 C-2 -1 -1 -2 0 -8 Z" fill={color} />
  )
}

// ── เรือหัวโทง (Longtail boat) ───────────────────────
export function LongtailBoat({ mascot, wake = true, small = false }) {
  const clip = 'hull' + useId().replace(/:/g, '')
  return (
    <g>
      {wake && (
        <g>
          <path className="wake" d="M240 96 C270 90 300 100 336 94 M232 104 C268 104 300 110 330 106" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" />
          <g className="spray">
            <circle cx={318} cy={92} r={6} fill="#fff" stroke={INK} strokeWidth={2} />
            <circle cx={330} cy={86} r={4} fill="#fff" stroke={INK} strokeWidth={2} />
            <circle cx={308} cy={86} r={3.5} fill="#fff" stroke={INK} strokeWidth={1.8} />
          </g>
        </g>
      )}
      {/* หางเรือ (เพลาใบจักร) */}
      <path d="M236 50 L318 96" stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <path d="M236 50 L318 96" stroke="#9AA4AE" strokeWidth={4} strokeLinecap="round" />
      <path d="M314 90 l8 -6 l-2 14 l8 2 l-12 4 Z" fill="#9AA4AE" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      {/* เครื่องยนต์ */}
      <rect x={218} y={30} width={34} height={24} rx={6} fill="#E8433A" stroke={INK} strokeWidth={SW} />
      <rect x={224} y={22} width={18} height={10} rx={3} fill="#4A5560" stroke={INK} strokeWidth={2.4} />
      <circle cx={244} cy={42} r={5} fill="#FFC93C" stroke={INK} strokeWidth={2} />
      <path d="M230 18 q4 -8 0 -14 M238 16 q4 -6 0 -12" stroke="#BFC6CC" strokeWidth={2.4} fill="none" strokeLinecap="round" className="smoke" />
      {/* ตัวเรือ */}
      <defs>
        <clipPath id={clip}>
          <path d="M6 4 C22 30 36 56 54 70 C100 100 200 100 246 78 L252 54 L62 56 C40 48 22 30 6 4 Z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <rect x={0} y={0} width={260} height={110} fill="#C98A4B" />
        {[66, 74, 82, 90].map((yy) => (
          <path key={yy} d={`M20 ${yy - 14} C100 ${yy + 6} 190 ${yy + 6} 252 ${yy - 10}`} stroke="#9E6533" strokeWidth={2} fill="none" />
        ))}
        <path d="M0 50 C80 62 180 62 260 50 L260 64 C180 74 80 74 0 62 Z" fill="#2E7BD6" />
        <path d="M0 62 C80 74 180 74 260 64 L260 69 C180 79 80 79 0 67 Z" fill="#fff" />
        <path d="M0 67 C80 79 180 79 260 69 L260 73 C180 83 80 83 0 71 Z" fill="#E8433A" />
      </g>
      <path d="M6 4 C22 30 36 56 54 70 C100 100 200 100 246 78 L252 54 L62 56 C40 48 22 30 6 4 Z" fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      {/* ป้ายชื่อเรือ */}
      {!small && (
        <g transform="translate(120 74)">
          <rect x={-30} y={-9} width={60} height={17} rx={4} fill="#FFF4DF" stroke={INK} strokeWidth={2} />
          <text y={4} textAnchor="middle" fontSize={10} fontWeight={700} fill={INK} fontFamily="Anuphan, sans-serif">ล่องใต้ ๑</text>
        </g>
      )}
      {/* มาสคอตบนเรือ */}
      {mascot && <image key={mascot} className="pose-pop" href={mascot} x={74} y={-92} width={150} height={150} />}
      {/* ผ้าแพรสามสีผูกหัวเรือ */}
      <g className="ribbon">
        <path d="M10 10 C-6 20 -12 34 -4 46" stroke="#E8433A" strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d="M12 12 C0 26 -2 40 8 50" stroke="#FFC93C" strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d="M14 14 C8 30 10 44 20 52" stroke="#3FA34D" strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d="M10 10 C-6 20 -12 34 -4 46 M12 12 C0 26 -2 40 8 50 M14 14 C8 30 10 44 20 52" stroke={INK} strokeWidth={1.2} fill="none" opacity=".5" />
      </g>
      {/* พวงมาลัยดาวเรือง */}
      {[[8, 8], [13, 15], [18, 22], [24, 29], [30, 36]].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r={4.4} fill={i % 2 ? '#FF9A2E' : '#FFC93C'} stroke={INK} strokeWidth={1.6} />
      ))}
      <circle cx={6} cy={4} r={3} fill="#E8433A" stroke={INK} strokeWidth={1.6} />
    </g>
  )
}

// ── ฉากใหญ่ ─────────────────────────────────────────
export function Scene({ variant = 'day', showBoat = true, mascot, calm = false }) {
  const P = PALETTES[variant] || PALETTES.day
  const H = 430 // เส้นขอบฟ้า
  return (
    <svg className="scene" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={`sky-${variant}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={P.sky[0]} />
          <stop offset=".6" stopColor={P.sky[1]} />
          <stop offset="1" stopColor={P.sky[2]} />
        </linearGradient>
        <linearGradient id={`sea-${variant}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={P.sea[0]} />
          <stop offset=".5" stopColor={P.sea[1]} />
          <stop offset="1" stopColor={P.sea[2]} />
        </linearGradient>
        <pattern id="dots" width="10" height="10" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.1" fill="#C9A56A" />
          <circle cx="7" cy="7" r="0.9" fill="#E0BE85" />
        </pattern>
      </defs>

      <rect width="390" height={H + 4} fill={`url(#sky-${variant})`} />
      {/* แสงรัศมีแบบแถบ */}
      <g opacity=".14">
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d={`M300 150 L${-200 + i * 70} -40 L${-170 + i * 70} -40 Z`} fill="#fff" />
        ))}
      </g>
      {variant === 'night' &&
        Array.from({ length: 26 }, (_, i) => (
          <Sparkle key={i} x={(i * 97) % 390} y={20 + ((i * 53) % 300)} s={0.35 + (i % 3) * 0.15} delay={(i % 7) * 0.4} />
        ))}
      <Sun x={322} y={variant === 'sunset' ? 330 : 128} r={variant === 'night' ? 30 : 40} color={P.sun} />
      <Cloud x={0} y={86} s={0.9} dur={70} delay={-10} />
      <Cloud x={0} y={196} s={0.6} dur={90} delay={-50} />
      <Cloud x={0} y={40} s={0.55} dur={110} delay={-80} />
      {!calm && (
        <g className="fly" style={{ '--d': '26s' }}>
          <Gull x={0} y={220} s={0.9} />
          <Gull x={34} y={200} s={0.7} delay={0.3} />
          <Gull x={60} y={236} s={0.6} delay={0.6} />
        </g>
      )}

      {/* เกาะหินปูนไกล */}
      <Karst x={-30} y={H} w={130} h={120} fill={P.far} cap="#6FAE78" streak="#7FB0A8" detail={false} />
      <Karst x={150} y={H} w={70} h={66} fill={P.far} cap="#6FAE78" streak="#7FB0A8" detail={false} />
      {/* เกาะหินปูนใกล้ */}
      <Karst x={60} y={H + 2} w={96} h={190} fill={P.near} />
      <Karst x={420} y={H + 2} w={120} h={150} fill={P.near} flip />
      {/* ทะเล */}
      <rect y={H} width="390" height={844 - H} fill={`url(#sea-${variant})`} />
      <path d={`M0 ${H} H390`} stroke={INK} strokeWidth={SW} />
      {/* เงาสะท้อนเกาะ */}
      <path d={`M70 ${H + 6} h76 M82 ${H + 14} h52 M300 ${H + 8} h80 M316 ${H + 16} h50`} stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity=".35" />
      {/* แสงระยิบบนน้ำ */}
      {Array.from({ length: 10 }, (_, i) => (
        <path key={i} className="glint" style={{ animationDelay: `${i * 0.37}s` }}
          d={`M${236 + (i % 4) * 22 - (i % 2) * 8} ${H + 14 + i * 9} h${14 - (i % 3) * 3}`} stroke="#fff" strokeWidth={2.6} strokeLinecap="round" />
      ))}

      <WaveRow y={H + 52} amp={5} period={46} fill={P.sea[0]} dur={9} dir={-1} />
      <Fish x={110} y={H + 70} delay={1} />
      <WaveRow y={H + 112} amp={7} period={60} fill="#1AA9A6" dur={8} />
      {showBoat && (
        <g transform={`translate(70 ${H + 104})`}>
          <g className="bob">
            <LongtailBoat mascot={mascot} />
          </g>
        </g>
      )}
      <WaveRow y={H + 214} amp={9} period={78} fill="#138E96" dur={7} dir={-1} />
      <Fish x={300} y={H + 236} delay={3.4} color="#FF8A5C" />
      <WaveRow y={H + 300} amp={11} period={96} fill="#0E7A86" dur={9} />

      {/* ชายหาดมุมซ้ายล่าง */}
      <path d="M-10 844 L-10 742 C40 730 110 744 160 780 C190 802 200 830 204 844 Z" fill="#F4D394" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M-10 844 L-10 742 C40 730 110 744 160 780 C190 802 200 830 204 844 Z" fill="url(#dots)" opacity=".7" />
      <path d="M-10 750 C40 740 104 752 150 784" stroke="#fff" strokeWidth={3} fill="none" opacity=".8" strokeLinecap="round" />
      <Starfish x={36} y={800} rot={12} />
      <Shell x={112} y={806} s={0.9} />
      <Starfish x={150} y={826} r={8} rot={-20} color="#FFC93C" />
      <Crab x={74} y={778} />
      {/* ต้นมะพร้าว */}
      <Palm x={-38} y={800} h={190} />
      <Palm x={352} y={860} h={340} delay={1.2} />
      <Sparkle x={210} y={H + 40} s={0.9} delay={0.2} />
      <Sparkle x={352} y={H + 150} s={0.7} delay={1.1} />
    </svg>
  )
}

// ── แผนที่ล่องใต้ (บอร์ดเกม) ────────────────────────
function smoothPath(pts) {
  if (pts.length < 2) return ''
  let d = `M${pts[0].x} ${pts[0].y}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2] || p2
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 }
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 }
    d += ` C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${p2.x} ${p2.y}`
  }
  return d
}

const LAND = `M150 0 L292 0 C290 60 296 110 300 160 C304 210 306 250 312 300 C318 350 330 400 334 440
  C340 480 346 520 336 560 C330 590 326 610 322 640 L200 640 C196 560 180 470 160 420
  C146 384 136 352 132 320 C124 280 108 250 112 214 C118 170 140 130 142 90 C144 50 148 20 150 0 Z`

export function MapBoard({ current = 0, results = [], moving = false }) {
  const done = STOPS.slice(0, current + 1)
  const prev = STOPS[Math.max(0, current - 1)]
  const cur = STOPS[current]
  return (
    <svg className="mapboard" viewBox="0 0 390 620" preserveAspectRatio="xMidYMid meet" aria-label="แผนที่เส้นทางล่องใต้">
      <defs>
        <pattern id="seaHatch" width="34" height="22" patternUnits="userSpaceOnUse">
          <path d="M4 12 q4 -5 8 0 t8 0" stroke="#7FE0D8" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </pattern>
        <pattern id="jungle" width="18" height="16" patternUnits="userSpaceOnUse">
          <circle cx="5" cy="6" r="4" fill="#7DBE5E" />
          <circle cx="13" cy="12" r="3.4" fill="#6AAE50" />
        </pattern>
      </defs>
      <rect width="390" height="620" fill="#22B5B0" />
      <rect width="390" height="620" fill="url(#seaHatch)" />
      {/* แผ่นดินด้ามขวาน */}
      <path d={LAND} fill="#F3E2B5" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <path d={LAND} fill="url(#jungle)" opacity=".55" transform="translate(195 310) scale(.8) translate(-195 -310)" />
      {/* ภูเขา: เขาหลวง */}
      <g transform="translate(250 226)">
        <path d="M-26 18 L-6 -16 L4 -2 L14 -22 L34 18 Z" fill="#8C9A7A" stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
        <path d="M-6 -16 L-1 -8 L4 -2 M14 -22 L19 -12" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" />
        <text x={4} y={32} textAnchor="middle" className="map-mini">เขาหลวง</text>
      </g>
      {/* ทะเลสาบสงขลา */}
      <path d="M268 370 C282 366 296 384 292 410 C290 428 278 434 272 420 C266 404 258 384 268 370 Z" fill="#5CC9D4" stroke={INK} strokeWidth={2.4} />
      <text x={280} y={448} textAnchor="middle" className="map-mini">ทะเลสาบ</text>
      {/* เกาะ: ภูเก็ต / สมุย / ลันตา + เกาะหินปูนอ่าวพังงา */}
      <path d="M62 214 C78 210 86 228 82 248 C78 266 64 266 60 250 C56 236 52 218 62 214 Z" fill="#F3E2B5" stroke={INK} strokeWidth={2.6} />
      <path d="M332 156 C344 152 352 162 348 172 C344 182 330 180 328 170 C326 162 326 158 332 156 Z" fill="#F3E2B5" stroke={INK} strokeWidth={2.4} />
      <text x={340} y={194} textAnchor="middle" className="map-mini">สมุย</text>
      <path d="M118 300 C124 298 128 310 124 322 C120 330 114 326 114 316 C114 306 114 302 118 300 Z" fill="#F3E2B5" stroke={INK} strokeWidth={2.2} />
      {[[100, 206], [92, 196], [108, 196]].map(([x, y], i) => (
        <path key={i} d={`M${x - 4} ${y + 6} C${x - 5} ${y - 2} ${x - 2} ${y - 7} ${x} ${y - 7} C${x + 3} ${y - 7} ${x + 5} ${y - 2} ${x + 4} ${y + 6} Z`} fill="#D9C8A3" stroke={INK} strokeWidth={1.8} />
      ))}
      {/* ชื่อทะเล */}
      <text x={34} y={430} className="map-sea" transform="rotate(-90 34 430)">ทะเลอันดามัน</text>
      <text x={364} y={70} className="map-sea" transform="rotate(90 364 70)">อ่าวไทย</text>
      {/* ชายแดน */}
      <path d="M196 600 L330 600" stroke={INK} strokeWidth={2} strokeDasharray="6 5" />
      <text x={262} y={616} textAnchor="middle" className="map-mini">มาเลเซีย</text>
      {/* เข็มทิศ */}
      <g transform="translate(46 560)">
        <circle r={22} fill="#FFF4DF" stroke={INK} strokeWidth={2.4} />
        <path d="M0 -18 L6 0 L0 18 L-6 0 Z" fill="#E8433A" stroke={INK} strokeWidth={1.8} />
        <path d="M0 0 L6 0 L0 18 Z" fill="#fff" />
        <text y={-26} textAnchor="middle" className="map-mini">N</text>
      </g>
      {/* เส้นทาง */}
      <path d={smoothPath(STOPS)} stroke="#FFF4DF" strokeWidth={4} fill="none" strokeDasharray="2 9" strokeLinecap="round" />
      <path d={smoothPath(done)} stroke={INK} strokeWidth={6.5} fill="none" strokeLinecap="round" />
      <path d={smoothPath(done)} stroke="#FFC93C" strokeWidth={3.5} fill="none" strokeLinecap="round" />
      {/* หมุดด่าน */}
      {STOPS.map((s, i) => {
        const r = results[i]
        const isCur = i === current
        const fill = r === true ? '#3FA34D' : r === false ? '#E8433A' : isCur ? '#FFC93C' : '#FFF4DF'
        const lx = s.side === 'l' ? s.x - 16 : s.x + 16
        const lw = s.name.replace(/[ัิ-ฺ็-๎]/g, '').length * 9.4 + 12
        return (
          <g key={s.name}>
            {isCur && <circle cx={s.x} cy={s.y} r={18} fill="none" stroke="#FFF4DF" strokeWidth={3} className="pin-pulse" />}
            <circle cx={s.x} cy={s.y} r={11.5} fill={fill} stroke={INK} strokeWidth={2.8} />
            <text x={s.x} y={s.y + 4} textAnchor="middle" className="pin-num" fill={r === undefined ? INK : '#fff'}>
              {r === true ? '✓' : r === false ? '✕' : i + 1}
            </text>
            <g transform={`translate(${lx} ${s.y})`}>
              <rect x={s.side === 'l' ? -lw : 0} y={-10} width={lw} height={20} rx={10}
                fill={isCur ? INK : '#FFF4DF'} stroke={INK} strokeWidth={2} />
              <text x={s.side === 'l' ? -5 : 5} y={4.5} textAnchor={s.side === 'l' ? 'end' : 'start'} className="pin-label" fill={isCur ? '#FFC93C' : INK}>
                {s.name}
              </text>
            </g>
          </g>
        )
      })}
      {/* เรือตัวผู้เล่น */}
      <motion.g
        initial={moving ? { x: prev.x, y: prev.y } : { x: cur.x, y: cur.y }}
        animate={{ x: cur.x, y: cur.y }}
        transition={{ duration: moving ? 1.1 : 0, ease: [0.45, 0, 0.2, 1] }}
      >
        <g transform="translate(-30 -44) scale(.24)">
          <g className="bob">
            <LongtailBoat small wake={false} />
          </g>
        </g>
      </motion.g>
    </svg>
  )
}

// ── ไอคอนโหมด (วาดด้วยโค้ด) ─────────────────────────
export function ModeIcon({ kind }) {
  if (kind === 'boat')
    return (
      <svg viewBox="-10 -10 340 130" className="mode-icon">
        <WaveRow y={96} amp={8} period={60} fill="#22BDB6" dur={5} w={340} bottom={130} />
        <g className="bob"><LongtailBoat small /></g>
      </svg>
    )
  if (kind === 'chili')
    return (
      <svg viewBox="0 0 120 120" className="mode-icon">
        <g className="shake">
          <path d="M30 40 C20 70 40 104 86 104 C64 92 56 70 62 46 Z" fill="#E8433A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d="M40 54 C38 70 46 86 62 94" stroke="#FF9A8A" strokeWidth={4} fill="none" strokeLinecap="round" />
          <path d="M28 40 C36 30 56 32 64 44 C58 38 48 36 40 40 Z" fill="#3FA34D" stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
          <path d="M46 34 C44 26 48 18 56 14" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
          {/* ไฟ */}
          <path className="flame" d="M84 70 C96 62 90 48 98 40 C100 54 112 58 104 74 C100 82 88 82 84 70 Z" fill="#FFC93C" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        </g>
        {/* นาฬิกาจับเวลา */}
        <g transform="translate(86 30)">
          <circle r={20} fill="#FFF4DF" stroke={INK} strokeWidth={4} />
          <rect x={-5} y={-30} width={10} height={8} rx={2} fill={INK} />
          <path d="M0 0 V-12" stroke={INK} strokeWidth={3.4} strokeLinecap="round">
            <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="3s" repeatCount="indefinite" />
          </path>
          <circle r={3} fill={INK} />
        </g>
      </svg>
    )
  return (
    <svg viewBox="0 0 120 120" className="mode-icon">
      <g className="spin-slow" style={{ transformOrigin: '60px 64px' }}>
        <circle cx={60} cy={64} r={40} fill="#E8433A" stroke={INK} strokeWidth={4} />
        {[0, 90, 180, 270].map((a) => (
          <path key={a} d="M60 24 A40 40 0 0 1 88 36 L76 48 A22 22 0 0 0 60 42 Z" transform={`rotate(${a} 60 64)`} fill="#fff" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        ))}
        <circle cx={60} cy={64} r={22} fill="#22BDB6" stroke={INK} strokeWidth={4} />
        <path d="M30 40 C34 36 40 32 46 30" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" opacity=".7" />
      </g>
      {[0, 1, 2].map((i) => (
        <path key={i} transform={`translate(${24 + i * 36} 104) scale(.9)`} d="M0 -6 C-4 -14 -16 -10 -12 0 L0 10 L12 0 C16 -10 4 -14 0 -6 Z" fill="#FF6B8A" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      ))}
    </svg>
  )
}

// ── ห่วงยาง (ไอคอนชีวิตใน HUD) ─────────────────────
export function LifeRing({ on = true }) {
  return (
    <svg viewBox="0 0 40 40" className={`life ${on ? '' : 'lost'}`}>
      <circle cx={20} cy={20} r={15} fill={on ? '#E8433A' : '#C9BFB0'} stroke={INK} strokeWidth={3} />
      {[0, 90, 180, 270].map((a) => (
        <path key={a} d="M20 5 A15 15 0 0 1 30.6 9.4 L26.4 13.6 A9 9 0 0 0 20 11 Z" transform={`rotate(${a} 20 20)`} fill="#fff" stroke={INK} strokeWidth={1.6} />
      ))}
      <circle cx={20} cy={20} r={8} fill="#FFF4DF" stroke={INK} strokeWidth={3} />
    </svg>
  )
}

// ── พริก (คอมโบ) ─────────────────────────────────────
export function Chili({ lit = true }) {
  return (
    <svg viewBox="0 0 30 30" className={`chili ${lit ? 'lit' : ''}`}>
      <path d="M8 9 C4 18 10 27 23 27 C17 23 15 17 17 11 Z" fill={lit ? '#E8433A' : '#D8CFC0'} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M7 9 C10 6 15 7 17 11 C15 9 11 8 9 10 Z" fill={lit ? '#3FA34D' : '#B8AE9F'} stroke={INK} strokeWidth={1.8} />
      <path d="M12 7 C12 4 14 2 16 1" stroke={INK} strokeWidth={2} fill="none" strokeLinecap="round" />
    </svg>
  )
}

// ── ลายผ้าขาวม้า (ใช้เป็นแถบตกแต่ง) ──────────────────
export function CheckerStrip({ className = '' }) {
  return (
    <svg className={`checker ${className}`} viewBox="0 0 120 12" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <pattern id="pakaoma" width="12" height="12" patternUnits="userSpaceOnUse">
          <rect width="12" height="12" fill="#FFF4DF" />
          <rect width="6" height="12" fill="#E8433A" opacity=".75" />
          <rect width="12" height="6" fill="#E8433A" opacity=".55" />
        </pattern>
      </defs>
      <rect width="120" height="12" fill="url(#pakaoma)" />
    </svg>
  )
}
