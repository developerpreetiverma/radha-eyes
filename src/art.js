// The painting, drawn with plain canvas paths. The eyes are redrawn every frame so they can look around and blink.
export const W = 1200, H = 1000
const P = (d) => new Path2D(d)
const make = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c.getContext('2d') }
let seed = 5; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const line = (g, x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach(([o, c]) => q.addColorStop(o, c)); return q }
const round = (g, x, y, r, ...s) => { const q = g.createRadialGradient(x, y, 0, x, y, r); s.forEach(([o, c]) => q.addColorStop(o, c)); return q }
function glow(g, x, y, r, rgb, a, sx = 1, sy = 1) { g.save(); g.translate(x, y); g.scale(sx, sy); g.fillStyle = round(g, 0, 0, r, [0, `rgba(${rgb},${a})`], [1, `rgba(${rgb},0)`]); g.fillRect(-r, -r, 2 * r, 2 * r); g.restore() }

function face(g) {
  g.fillStyle = line(g, 0, 0, 0, H, [0, '#7c2c0c'], [0.3, '#cf6a24'], [0.6, '#e08a3c'], [1, '#a5481a']); g.fillRect(0, 0, W, H)
  glow(g, 600, 250, 420, '255,214,120', 0.95, 1.1, 0.8); glow(g, 600, 760, 420, '255,206,122', 0.75, 1, 0.8)
  for (const s of [-1, 1]) {
    const x = 600 + s * 345
    glow(g, x, 545, 300, '92,24,10', 0.75, 1.15, 0.62); glow(g, x - s * 200, 520, 130, '120,38,14', 0.6, 0.6, 1.5)
    glow(g, x + s * 30, 800, 230, '255,190,110', 0.6, 1.3, 0.55); glow(g, x + s * 20, 400, 150, '240,150,76', 0.7, 1.7, 0.3)
    // eyebrow: hundreds of short hairs along a curve
    g.lineCap = 'round'
    for (let i = 0; i < 900; i++) {
      const k = R(), px = x + s * (-190 + k * 400), arch = 336 - Math.sin(Math.min(1, k * 1.28) * Math.PI * 0.62) * 78 + (k > 0.7 ? (k - 0.7) ** 2 * 520 : 0)
      const thick = 34 * Math.sin(Math.min(1, k * 1.15 + 0.12) * Math.PI) ** 0.6 * (1 - k * 0.55), y = arch + 52 + (R() - 0.5) * thick, l = 18 + R() * 22
      g.strokeStyle = `rgba(${(18 + R() * 26) | 0},${(6 + R() * 9) | 0},4,.9)`; g.lineWidth = 2 + R() * 2.4
      g.beginPath(); g.moveTo(px, y); g.lineTo(px + s * l, y - (0.62 - k * 0.95) * l); g.stroke()
    }
    // white dots painted above the brow, like a bride
    for (let i = 0; i < 13; i++) { const k = i / 12, dx = x + s * (-150 + k * 370), dy = 296 - Math.sin(k * 2.3) * 84 + k * k * 74; g.fillStyle = i % 3 ? '#fff4dc' : '#e0261f'; g.beginPath(); g.arc(dx, dy, i % 3 ? 6 : 9, 0, 7); g.fill() }
  }
  // the pendant on her forehead
  g.strokeStyle = '#ffd873'; g.lineWidth = 7; g.stroke(P('M760 0 L748 128'))
  g.fillStyle = '#ffd873'; g.beginPath(); g.arc(746, 150, 28, 0, 7); g.fill(); g.fillStyle = '#d4141c'; g.beginPath(); g.arc(746, 150, 18, 0, 7); g.fill()
  g.fillStyle = '#e01a20'; g.fill(P('M746 184 C768 214 768 240 746 250 C724 240 724 214 746 184Z')); g.fillStyle = '#fff3d0'; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; g.beginPath(); g.arc(746 + Math.cos(a) * 34, 150 + Math.sin(a) * 34, 5, 0, 7); g.fill() }
}

function krishna(g) {
  g.lineCap = g.lineJoin = 'round'
  glow(g, 600, 560, 400, '255,226,140', 0.75, 0.75, 1.25)
  // flute
  g.strokeStyle = '#6b3410'; g.lineWidth = 21; g.stroke(P('M560 442 L905 352')); g.strokeStyle = '#f0b356'; g.lineWidth = 12; g.stroke(P('M560 439 L905 349'))
  g.fillStyle = '#4a1f08'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(735 + i * 25, 393.5 - i * 6.5, 3.6, 0, 7); g.fill() }
  g.strokeStyle = '#d4141c'; g.lineWidth = 8; g.stroke(P('M880 345 L886 368')); g.lineWidth = 4; g.stroke(P('M884 366 C892 400 880 424 890 452')); g.fillStyle = '#ffd34d'; g.beginPath(); g.arc(890, 462, 11, 0, 7); g.fill()
  const skin = line(g, 400, 0, 800, 0, [0, '#0d3f74'], [0.35, '#2f8fca'], [0.6, '#3fa6dc'], [1, '#0f4a86'])
  const limb = (d, w) => { for (const [k, c] of [[1, '#0b3566'], [0.86, '#1c6fab'], [0.55, '#3a9bd3'], [0.22, '#7cc6ec']]) { g.strokeStyle = c; g.lineWidth = w * k; g.stroke(P(d)) } }
  // both arms reach for the flute; the left one goes round in front of him
  limb('M524 596 C462 630 424 690 430 744 C438 776 490 772 540 752', 66)
  limb('M706 596 C770 612 830 650 850 694 C856 640 830 520 800 412', 56)
  limb('M800 418 C790 398 792 384 806 372', 44)
  g.strokeStyle = '#0b3566'; g.lineWidth = 4; g.stroke(P('M786 366 L784 392 M799 362 L799 390 M812 360 L814 388')); g.lineCap = 'butt'
  // back: wide shoulders, narrow waist
  g.fillStyle = skin; g.fill(P('M562 500 C548 540 516 552 492 572 C470 600 480 660 498 724 C512 790 516 850 506 930 L702 930 C692 850 702 790 720 724 C738 660 744 604 722 572 C694 548 660 540 646 500Z'))
  g.lineCap = 'round'
  glow(g, 552, 650, 80, '140,222,255', 0.7, 0.75, 1.35); glow(g, 664, 650, 80, '140,222,255', 0.7, 0.75, 1.35)
  g.strokeStyle = 'rgba(6,34,76,.7)'; g.lineWidth = 9; g.stroke(P('M604 560 C599 680 608 780 604 890')); g.lineWidth = 5; g.stroke(P('M524 634 C550 676 560 706 554 742 M686 630 C660 676 650 706 656 742'))
  // armlets and bangles
  for (const d of ['M432 648 L486 690', 'M792 610 L758 658', 'M790 478 L846 466', 'M786 456 L840 444']) { g.strokeStyle = '#7a3c08'; g.lineWidth = 21; g.stroke(P(d)); g.strokeStyle = '#ffd34d'; g.lineWidth = 13; g.stroke(P(d)) }
  // yellow shawl over one shoulder
  g.fillStyle = line(g, 480, 540, 760, 1000, [0, '#ffe06a'], [0.5, '#f5a81c'], [1, '#c8690c'])
  g.fill(P('M660 520 C704 524 730 544 738 574 C726 690 650 800 600 940 L508 930 C566 810 636 690 660 520Z')); g.fill(P('M738 574 C770 660 772 800 800 1000 L716 1000 C722 860 716 720 716 640Z'))
  g.strokeStyle = 'rgba(150,64,6,.75)'; g.lineWidth = 6; for (let i = 0; i < 5; i++) g.stroke(P(`M${672 + i * 13} ${534 + i * 8} C${658 + i * 12} 690 ${596 + i * 13} 800 ${524 + i * 17} 934`))
  g.strokeStyle = '#d4141c'; g.lineWidth = 9; g.stroke(P('M658 522 C634 690 564 810 506 930')); g.stroke(P('M740 580 C772 664 774 800 802 1000'))
  // cloth at the waist, pearls at the neck
  g.fillStyle = line(g, 0, 880, 0, 1000, [0, '#ffd34d'], [1, '#d97d10']); g.fill(P('M500 884 C560 920 650 920 710 884 C742 920 752 960 756 1000 L456 1000 C460 960 472 920 500 884Z')); g.strokeStyle = '#d4141c'; g.lineWidth = 12; g.stroke(P('M500 890 C560 926 650 926 712 890 M470 962 C550 1000 660 1000 742 962'))
  g.fillStyle = '#fff3d0'; for (let i = 0; i < 15; i++) { const k = i / 14; g.beginPath(); g.arc(544 + k * 118, 528 + Math.sin(k * Math.PI) * 38, 7, 0, 7); g.fill() }
  // hair, curl by curl
  g.fillStyle = '#120a0a'; g.fill(P('M604 226 C524 224 486 280 492 350 C462 396 474 452 506 484 C520 528 572 546 604 540 C640 548 690 526 700 484 C734 448 740 394 714 350 C722 278 684 226 604 226Z'))
  for (let i = 0; i < 260; i++) { const a = R() * 6.28, d = Math.sqrt(R()), x = 604 + Math.cos(a) * d * 118, y = 392 + Math.sin(a) * d * 146, r = 9 + R() * 14; g.strokeStyle = R() < 0.35 ? 'rgba(112,72,64,.75)' : 'rgba(40,20,22,.9)'; g.lineWidth = 3.4; g.beginPath(); g.arc(x, y, r, a, a + 3.6); g.stroke() }
  for (let i = 0; i < 70; i++) { const a = -0.5 + i / 70 * 4.15, x = 604 + Math.cos(a) * (112 + R() * 20), y = 398 + Math.sin(a) * (140 + R() * 26); g.strokeStyle = i % 4 ? '#140b0b' : '#4a2c28'; g.lineWidth = 7; g.beginPath(); g.arc(x, y, 9 + R() * 9, a, a + 4.4); g.stroke() } // loose curls
  // crown band
  g.strokeStyle = '#7a3c08'; g.lineWidth = 34; g.stroke(P('M494 338 C540 300 668 298 714 336')); g.strokeStyle = '#ffd34d'; g.lineWidth = 24; g.stroke(P('M494 336 C540 298 668 296 714 334'))
  for (let i = 0; i < 9; i++) { const k = i / 8; g.fillStyle = i % 2 ? '#e01a20' : '#16a06a'; g.beginPath(); g.arc(506 + k * 196, 330 - Math.sin(k * Math.PI) * 25, 7.5, 0, 7); g.fill() }
  g.strokeStyle = '#ffd34d'; g.lineWidth = 9; g.stroke(P('M720 372 C748 384 748 424 722 430'))
  // peacock feather
  g.save(); g.translate(556, 306); g.rotate(-0.52)
  g.strokeStyle = '#c99a3a'; g.lineWidth = 7; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -120); g.stroke()
  for (let i = 0; i < 200; i++) { const a = (i / 200) * 6.28, l = 92 + R() * 22; g.strokeStyle = ['#0f7a4c', '#2bb673', '#8fce4a', '#0b5a4a'][i % 4]; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -150); g.quadraticCurveTo(Math.cos(a) * l * 0.5, -150 + Math.sin(a) * l * 0.7, Math.cos(a + 0.12) * l * 0.76, -158 + Math.sin(a + 0.12) * l * 1.12); g.stroke() }
  for (const [rx, ry, c] of [[46, 60, '#c98b1e'], [38, 50, '#17a0a8'], [27, 35, '#1547b8'], [15, 20, '#0a1244']]) { g.fillStyle = c; g.beginPath(); g.ellipse(0, -160, rx, ry, 0, 0, 7); g.fill() }
  g.restore()
}

const SHAPE = 'M-196 34 C-150 -26 -70 -86 20 -84 C104 -80 158 -30 206 -34 C172 22 100 80 6 82 C-84 82 -150 58 -196 34Z' // nose side is on the left
function eye(g, side, look, shut) {
  g.save(); g.translate(600 + side * 345, 545); g.scale(side, 1)
  const shape = P(SHAPE)
  g.save(); g.clip(shape)
  g.fillStyle = line(g, 0, -90, 0, 90, [0, '#b98d78'], [0.35, '#fff3e2'], [1, '#e9c4a4']); g.fillRect(-220, -110, 450, 220)
  glow(g, -186, 32, 46, '222,92,74', 0.9); glow(g, 200, -20, 80, '170,86,60', 0.7)
  const x = 8 + side * look.x * 62, y = -6 + look.y * 26
  g.fillStyle = round(g, x, y, 80, [0, '#120502'], [0.42, '#120502'], [0.5, '#7a3a10'], [0.72, '#c0722a'], [0.9, '#5c2609'], [1, '#1d0a04']); g.beginPath(); g.arc(x, y, 80, 0, 7); g.fill()
  g.lineWidth = 2.4; for (let i = 0; i < 64; i++) { const a = i / 64 * 6.283, r = 70 - (i * 37 % 11); g.strokeStyle = i % 2 ? 'rgba(255,190,96,.5)' : 'rgba(70,24,6,.55)'; g.beginPath(); g.moveTo(x + Math.cos(a) * 38, y + Math.sin(a) * 38); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.stroke() }
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x + side * 26, y - 28, 17, 21, 0.3, 0, 7); g.fill(); g.globalAlpha = 0.65; g.beginPath(); g.arc(x - side * 24, y + 32, 9, 0, 7); g.fill(); g.globalAlpha = 1
  g.fillStyle = line(g, 0, -90, 0, -14, [0, 'rgba(38,8,4,.8)'], [1, 'rgba(38,8,4,0)']); g.fillRect(-220, -110, 450, 110)
  g.restore()
  // the lid slides down over the eye
  const low = (px) => 34 + (82 - 34) * Math.sin(Math.PI * Math.min(1, Math.max(0, (px + 196) / 402))) - (px > 100 ? (px - 100) * 0.6 : 0)
  const high = (px) => { const k = (px + 196) / 402; return 34 - 122 * Math.sin(Math.PI * Math.min(1, k) ** 0.86) - k * 62 + k * k * 0 }
  const rim = []; for (let i = 0; i <= 30; i++) { const px = -196 + i * 13.4; rim.push([px, high(px) + (low(px) - high(px)) * shut]) }
  if (shut > 0.01) {
    g.save(); g.clip(shape); g.beginPath(); g.moveTo(-230, -140); rim.forEach(([a, b]) => g.lineTo(a, b)); g.lineTo(240, -140); g.closePath()
    g.fillStyle = line(g, 0, -90, 0, 80, [0, '#8a3412'], [0.6, '#d47a35'], [1, '#a9481a']); g.fill(); g.restore()
  }
  g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#0d0403'; g.lineWidth = 17
  if (shut < 0.5) { g.stroke(P('M-196 34 C-150 -26 -70 -86 20 -84 C104 -80 158 -30 206 -34')) }
  if (shut > 0.05) { g.lineWidth = 15; g.save(); g.clip(P('M-240 -120 L260 -120 L260 130 L-240 130Z')); g.beginPath(); rim.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.stroke(); g.restore() }
  g.lineWidth = 11; g.stroke(P('M-196 34 C-150 58 -84 82 6 82 C100 80 172 22 206 -34 C232 -52 254 -66 280 -74')); g.lineWidth = 18; g.stroke(P('M190 -28 C224 -44 250 -62 272 -78'))
  for (let i = 0; i < 34; i++) { // lashes, longer towards the corner
    const k = 0.12 + (i / 34) * 0.88, [a, b] = rim[Math.min(30, Math.round(k * 30))], l = (10 + k * k * 46) * (0.75 + 0.25 * ((i * 7) % 5) / 4), up = 1 - shut * 1.7; g.lineWidth = 2.5 + k * 2
    g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a + l * 0.55 * k, b - l * 0.35 * up, a + l * (0.1 + k * 0.95), b - l * 0.86 * up); g.stroke()
  }
  g.strokeStyle = 'rgba(80,20,6,.75)'; g.lineWidth = 8; g.stroke(P('M-170 -28 C-110 -96 -40 -128 30 -124 C110 -118 160 -74 214 -78'))
  g.restore()
}

const still = make(), front = make(), page = make()
face(still); krishna(front)
export const canvas = page.canvas
export function paint(look, shut) {
  page.globalCompositeOperation = 'copy'; page.drawImage(still.canvas, 0, 0); page.globalCompositeOperation = 'source-over'
  eye(page, -1, look, shut); eye(page, 1, look, shut)
  page.drawImage(front.canvas, 0, 0)
}
