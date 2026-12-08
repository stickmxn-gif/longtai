// การ์ดผลลัพธ์สำหรับแชร์ — วาดด้วย Canvas ทั้งใบ (ฉากทะเล/คลื่น/เกาะ วาดจากโค้ด) ขนาด 1080×1350
const INK = '#241812'

function loadImg(src) {
  return new Promise((res, rej) => {
    const im = new Image()
    im.onload = () => res(im)
    im.onerror = rej
    im.src = src
  })
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function wave(ctx, y, amp, period, fill, phase = 0) {
  ctx.beginPath()
  ctx.moveTo(-20, 1400)
  for (let x = -20; x <= 1100; x += 6) ctx.lineTo(x, y + Math.sin((x + phase) / period * Math.PI * 2) * amp)
  ctx.lineTo(1100, 1400)
  ctx.closePath()
  ctx.fillStyle = fill
  ctx.fill()
  ctx.lineWidth = 6
  ctx.strokeStyle = INK
  ctx.stroke()
}

function karst(ctx, x, y, w, h, fill, cap) {
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.bezierCurveTo(x + w * 0.06, y - h * 0.35, x + w * 0.02, y - h * 0.8, x + w * 0.18, y - h * 0.94)
  ctx.bezierCurveTo(x + w * 0.32, y - h * 1.04, x + w * 0.62, y - h * 1.02, x + w * 0.78, y - h * 0.88)
  ctx.bezierCurveTo(x + w * 0.95, y - h * 0.72, x + w * 0.86, y - h * 0.4, x + w, y)
  ctx.closePath()
  ctx.fillStyle = fill
  ctx.fill()
  ctx.lineWidth = 6
  ctx.strokeStyle = INK
  ctx.stroke()
  ctx.beginPath()
  ctx.ellipse(x + w * 0.48, y - h * 0.93, w * 0.38, h * 0.12, 0, 0, Math.PI * 2)
  ctx.fillStyle = cap
  ctx.fill()
  ctx.stroke()
}

function wrapText(ctx, text, maxW) {
  // ตัดบรรทัดภาษาไทยด้วย Intl.Segmenter (ถ้ามี) ไม่ให้คำขาดกลาง
  const seg = typeof Intl !== 'undefined' && Intl.Segmenter ? [...new Intl.Segmenter('th', { granularity: 'word' }).segment(text)].map((s) => s.segment) : text.split('')
  const lines = []
  let line = ''
  for (const w of seg) {
    if (ctx.measureText(line + w).width > maxW && line) {
      lines.push(line)
      line = w.trimStart()
    } else line += w
  }
  if (line) lines.push(line)
  return lines
}

export async function makeShareCard({ rank, mode, correct, total, score, bestStreak }) {
  try {
    await document.fonts.load('700 80px Anuphan')
    await document.fonts.load('800 60px "Bricolage Grotesque"')
  } catch {
    /* ignore */
  }
  const W = 1080
  const H = 1350
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'

  // ท้องฟ้ายามเย็น
  const g = ctx.createLinearGradient(0, 0, 0, 800)
  g.addColorStop(0, '#FF8F5A')
  g.addColorStop(0.6, '#FFB86B')
  g.addColorStop(1, '#FFE2A0')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)
  // แสงรัศมี
  ctx.save()
  ctx.translate(W / 2, 520)
  for (let i = 0; i < 24; i++) {
    ctx.rotate((Math.PI * 2) / 24)
    if (i % 2) continue
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(-60, -1100)
    ctx.lineTo(60, -1100)
    ctx.closePath()
    ctx.fillStyle = 'rgba(255,255,255,.16)'
    ctx.fill()
  }
  ctx.restore()
  // พระอาทิตย์
  ctx.beginPath()
  ctx.arc(860, 230, 90, 0, Math.PI * 2)
  ctx.fillStyle = '#FFE066'
  ctx.fill()
  ctx.lineWidth = 7
  ctx.strokeStyle = INK
  ctx.stroke()
  karst(ctx, 20, 900, 260, 330, '#D8B48F', '#4F9E57')
  karst(ctx, 820, 900, 240, 250, '#D8B48F', '#4F9E57')
  wave(ctx, 900, 0, 200, '#2BAFB0')
  wave(ctx, 1010, 14, 170, '#1AA9A6', 30)
  wave(ctx, 1130, 18, 220, '#138E96', 90)
  wave(ctx, 1250, 20, 260, '#0E7A86', 10)

  // การ์ดหลัก
  const cx = 90
  const cy = 90
  const cw = W - 180
  const ch = 1060
  rr(ctx, cx + 16, cy + 18, cw, ch, 48)
  ctx.fillStyle = INK
  ctx.fill()
  rr(ctx, cx, cy, cw, ch, 48)
  ctx.fillStyle = '#FFF4DF'
  ctx.fill()
  ctx.lineWidth = 8
  ctx.strokeStyle = INK
  ctx.stroke()
  // แถบลายผ้าขาวม้า
  ctx.save()
  rr(ctx, cx, cy, cw, ch, 48)
  ctx.clip()
  for (let x = cx; x < cx + cw; x += 36) {
    ctx.fillStyle = 'rgba(232,67,58,.75)'
    ctx.fillRect(x, cy, 18, 40)
  }
  ctx.fillStyle = 'rgba(232,67,58,.45)'
  ctx.fillRect(cx, cy, cw, 20)
  ctx.restore()
  ctx.beginPath()
  ctx.moveTo(cx, cy + 40)
  ctx.lineTo(cx + cw, cy + 40)
  ctx.lineWidth = 6
  ctx.stroke()

  ctx.textAlign = 'center'
  ctx.fillStyle = INK
  ctx.font = '700 40px Anuphan'
  ctx.fillText('ระดับความเป็นคนใต้ของฉัน', W / 2, cy + 110)

  // วงแสงหลังตัวละคร
  ctx.beginPath()
  ctx.arc(W / 2, cy + 370, 220, 0, Math.PI * 2)
  ctx.fillStyle = rank.color
  ctx.fill()
  ctx.lineWidth = 7
  ctx.stroke()
  try {
    const im = await loadImg(rank.img)
    const s = Math.min(440 / im.width, 440 / im.height)
    ctx.drawImage(im, W / 2 - (im.width * s) / 2, cy + 370 - (im.height * s) / 2, im.width * s, im.height * s)
  } catch {
    /* image failed */
  }

  // ป้ายเลเวล
  rr(ctx, W / 2 - 110, cy + 600, 220, 60, 30)
  ctx.fillStyle = INK
  ctx.fill()
  ctx.fillStyle = '#FFC93C'
  ctx.font = '800 34px "Bricolage Grotesque"'
  ctx.fillText(`LV.${rank.lv} / 5`, W / 2, cy + 642)

  ctx.fillStyle = INK
  ctx.font = '700 92px Anuphan'
  ctx.fillText(rank.title, W / 2, cy + 760)
  ctx.font = '800 30px "Bricolage Grotesque"'
  ctx.fillStyle = rank.color
  ctx.fillText(rank.en, W / 2, cy + 806)
  ctx.fillStyle = INK
  ctx.font = '500 38px Anuphan'
  wrapText(ctx, rank.line, cw - 120).forEach((l, i) => ctx.fillText(l, W / 2, cy + 868 + i * 48))

  // แถบสถิติ
  const stats = [
    [`${correct}${total ? '/' + total : ''}`, 'ตอบถูก'],
    [score.toLocaleString('th-TH'), 'คะแนน'],
    [`x${bestStreak}`, 'คอมโบ'],
  ]
  const sw = (cw - 120) / 3
  stats.forEach(([v, l], i) => {
    const x = cx + 60 + sw * i
    rr(ctx, x + 8, cy + 930, sw - 16, 100, 24)
    ctx.fillStyle = '#fff'
    ctx.fill()
    ctx.lineWidth = 5
    ctx.strokeStyle = INK
    ctx.stroke()
    ctx.fillStyle = INK
    ctx.font = '800 44px "Bricolage Grotesque"'
    ctx.fillText(v, x + sw / 2, cy + 985)
    ctx.font = '600 26px Anuphan'
    ctx.fillText(l, x + sw / 2, cy + 1017)
  })

  // ท้ายการ์ด
  ctx.fillStyle = '#FFF4DF'
  ctx.font = '800 54px "Bricolage Grotesque"'
  ctx.lineWidth = 10
  ctx.strokeStyle = INK
  ctx.strokeText('ล่องใต้ QUEST', W / 2, 1238)
  ctx.fillText('ล่องใต้ QUEST', W / 2, 1238)
  ctx.font = '700 32px Anuphan'
  ctx.lineWidth = 8
  const sub = `คุณรู้จักคนใต้ดีแค่ไหน? · โหมด${mode.name}`
  ctx.strokeText(sub, W / 2, 1292)
  ctx.fillText(sub, W / 2, 1292)

  return new Promise((res) => c.toBlob((b) => res(b), 'image/png'))
}
