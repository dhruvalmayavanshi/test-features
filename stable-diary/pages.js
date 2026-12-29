// What is written on each page. D holds the answers, L where things on the first page are, V.focus the field being typed in (the live text field shows that one, so the page leaves it out).
// Page coordinates: 252 wide, 352 high.
const Pages = (D, L, V, type, lines) => {
  const DARK = '#1f1e1c', GREY = '#6b6156', FAINT = 'rgba(94,82,66,.62)', RULE = 'rgba(94,82,66,.36)', BODY = '400 16px "Circular Std"', clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pen = document.createElement('canvas').getContext('2d');
  // every field: page, place, size, example. The year page moves its fields, so their y comes from L
  const F = {
    name: { p: 0, mid: 1, x: 30, y: 44, w: 192, lh: 52, rows: 1, max: 14, ph: 'My name', label: 'My name', font: '400 42px "Great Vibes"' },
    kin: { p: 0, side: 1, x: 22, y: 98, w: 208, lh: 21, rows: 2, max: 56, ph: 'Add their names', label: 'Family' },
    phone: { p: 0, side: 1, x: 22, y: 186, w: 208, lh: 21, rows: 1, max: 14, num: 1, ph: 'Add my number', label: 'Phone' },
    address: { p: 0, side: 1, x: 22, y: 274, w: 208, lh: 20, rows: 3, max: 80, ph: 'Add my address', label: 'Address' },
    wealth: { p: 1, x: 22, w: 208, lh: 21, rows: 2, max: 60, ph: 'Save for a home', label: 'Wealth' },
    amt: { p: 1, x: 22, w: 208, lh: 21, rows: 1, max: 14, num: 1, ph: 'Add an amount if you like', label: 'Amount for 2027' },
    health: { p: 1, x: 22, w: 208, lh: 21, rows: 2, max: 60, ph: 'Walk every morning', label: 'Health' },
    family: { p: 1, x: 22, w: 208, lh: 21, rows: 2, max: 60, ph: 'Eat dinner together', label: 'Family' },
    dream: { p: 2, x: 37, y: 110, w: 178, lh: 22, rows: 1, max: 24, ph: 'A home of my own', label: 'My long game', font: '500 15px Denton' },
    when: { p: 2, x: 37, y: 158, w: 80, lh: 22, rows: 1, max: 4, num: 1, ph: 'Year', label: 'Opens in', font: '500 15px Denton' },
    letter: { p: 2, x: 48, y: 206, w: 156, lh: 20, rows: 5, max: 110, ph: 'Write a few lines to yourself', label: 'My letter', font: '500 13.5px Denton' }
  };
  const ME3 = ['kin', 'phone', 'address']; // the three lines of About me. d moves them, b is their strength and dt the place of the small title
  const gapText = s => 32 + 8 * s, gapLine = s => 3 + 6 * s, gapNext = s => 7 + 15 * s; // under the heading, between the words and their line, and down to the next field. s runs from tight (0) to open (1)
  const font = f => f.font || (f.p === 0 ? '400 15px "Circular Std"' : f.p === 1 ? '400 14px "Circular Std"' : BODY), rows = id => { const f = F[id]; pen.font = font(f); return D[id].trim() ? clamp(lines(pen, D[id], f.w).length, 1, f.rows) : 1; }, yOf = id => id === 'wealth' ? L.y0 + gapText(L.sp) : id === 'health' ? L.y1 + gapText(L.sp) : id === 'family' ? L.y2 + gapText(L.sp) : id === 'amt' ? L.y0 + gapText(L.sp) + rows('wealth') * 21 + gapNext(L.sp) : F[id].side ? F[id].y + L['d' + ME3.indexOf(id)] : F[id].y;
  const label = (g, t, x, y) => type(g, t, x, y, 15, '400 11.5px "Circular Std"', GREY);
  function field(g, id, a = 1) { // the answer, or an example in a lighter ink, over one line
    const f = F[id], y = yOf(id), n = rows(id), v = D[id].trim(), al = g.globalAlpha, under = f.p === 1 ? gapLine(L.sp) : f.p ? 6 : 8; g.globalAlpha = al * a; g.strokeStyle = f.p < 2 ? 'rgba(94,82,66,.22)' : RULE; g.lineWidth = .8; if (((f.p && f.p !== 2) || f.side) && (!v || V.focus === id)) { g.beginPath(); g.moveTo(f.x, y + n * f.lh + under); g.lineTo(f.x + f.w, y + n * f.lh + under); g.stroke(); }
    if (V.focus !== id) { g.font = font(f); g.letterSpacing = '0px'; if (v) lines(g, v, f.w).slice(0, f.rows).forEach((t, i) => type(g, t.trimEnd(), f.mid ? f.x + f.w / 2 : f.x, y + i * f.lh, f.lh, font(f), DARK, f.mid ? 'center' : 'left')); else type(g, f.ph, f.mid ? f.x + f.w / 2 : f.x, y, f.lh, font(f), f.p < 2 ? 'rgba(94,82,66,.5)' : FAINT, f.mid ? 'center' : 'left'); } g.globalAlpha = al;
  }
  const foot = (g, t) => type(g, t, 126, 324, 16, '500 11.5px Denton', 'rgba(94,82,66,.8)', 'center', '.2px');
  const today = () => new Date(2027, 0, 1 + D.day), nice = d => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }), long = n => new Date(2027, 0, 1 + n).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }), birthday = () => { if (!D.date) return null; const [m, d] = D.date, t = today(), q = new Date(t.getFullYear(), m, d); return q < t ? new Date(t.getFullYear() + 1, m, d) : q; }, isToday = () => birthday()?.getTime() === today().getTime();
  function photo(g, im, x, y, w, h, r, a, note) { // a printed photo with a white border, dropped on the page
    if (a < .01) return; g.save(); g.globalAlpha *= Math.min(1, a * 1.6); g.translate(x, y - (1 - a) * 26); g.rotate(r + (1 - a) * r * 1.6); g.scale(1.12 - .12 * a, 1.12 - .12 * a); g.save(); g.shadowColor = 'rgba(70,46,20,.42)'; g.shadowBlur = 20; g.shadowOffsetY = 8; g.shadowOffsetX = 2; g.fillStyle = '#fffdf7'; g.fillRect(-w / 2, -h / 2, w, h); g.restore();
    const m = 7, W = w - m * 2, H = h - m - 25, s = Math.max(W / im.width, H / im.height); g.save(); g.beginPath(); g.rect(-w / 2 + m, -h / 2 + m, W, H); g.clip(); g.drawImage(im, -im.width * s / 2, -h / 2 + m + (H - im.height * s) / 2, im.width * s, im.height * s); g.restore(); if (note) type(g, note, 0, h / 2 - 23, 20, '500 15.5px Caveat', '#8a6a4a', 'center'); g.restore();
  }
  function tape(g, x, y, w, h, r, a) { // checked paper tape with torn ends
    if (a < .01) return; g.save(); g.globalAlpha *= a * .94; g.translate(x, y); g.rotate(r); g.scale(1.3 - .3 * a, 1.3 - .3 * a); g.beginPath(); g.moveTo(-w / 2, -h / 2); g.lineTo(w / 2, -h / 2); for (let i = 1; i <= 6; i++) g.lineTo(w / 2 + (i % 2 ? 2.6 : 0), -h / 2 + h * i / 6); g.lineTo(-w / 2, h / 2); for (let i = 5; i >= 0; i--) g.lineTo(-w / 2 - (i % 2 ? 2.6 : 0), -h / 2 + h * i / 6); g.closePath(); g.shadowColor = 'rgba(60,40,16,.3)'; g.shadowBlur = 5; g.shadowOffsetY = 2; g.fillStyle = '#43573f'; g.fill(); g.shadowColor = 'transparent'; g.clip();
    for (let i = -w / 2; i < w / 2; i += 9) { g.fillStyle = 'rgba(20,34,18,.42)'; g.fillRect(i, -h, 4, h * 2); g.fillStyle = 'rgba(226,196,132,.6)'; g.fillRect(i + 6, -h, .7, h * 2); } for (let i = -h / 2 + 1; i < h / 2; i += 9) { g.fillStyle = 'rgba(20,34,18,.34)'; g.fillRect(-w, i, w * 2, 4); g.fillStyle = 'rgba(226,196,132,.55)'; g.fillRect(-w, i + 6, w * 2, .7); } g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(-w, -h, w * 2, h * 1.3); g.restore();
  }
  // a draft, to be approved or rewritten by Saurabh and Harish
  const NOTE = ['Most people keep their hopes in their head. You wrote yours down, and that is how a good year begins.', 'Take it one small step at a time. We’ll be with you all the way.'];
  const draw = {
    owner(g) { // the first page: whose diary this is. The name is written on the line, from left to right
      const c = 126, INK = '#43573f'; type(g, 'THIS', c - 6, 74, 36, '500 32px Denton', INK, 'center', '.4px'); type(g, 'belongs to', c + 6, 158, 40, '500 37px Denton', INK, 'center', '-.6px'); g.save(); g.translate(c - 4, 154); g.rotate(-.06); g.font = '400 82px "Great Vibes"'; g.letterSpacing = '0px'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = INK; g.fillText('Diary', 0, 0); g.restore();
      const star = (x, y, s) => { g.fillStyle = '#c8a052'; g.beginPath(); g.moveTo(x, y - s); g.quadraticCurveTo(x, y, x + s * .8, y); g.quadraticCurveTo(x, y, x, y + s); g.quadraticCurveTo(x, y, x - s * .8, y); g.quadraticCurveTo(x, y, x, y - s); g.fill(); }; star(42, 100, 7.5); star(218, 196, 5);
      g.strokeStyle = 'rgba(67,87,63,.7)'; g.lineWidth = .9; g.beginPath(); g.moveTo(44, 252); g.lineTo(208, 252); g.stroke(); const t = D.name.trim(); if (!t || V.own < .01) return; let s = 40; g.font = `400 ${s}px "Great Vibes"`; g.letterSpacing = '0px'; const w = g.measureText(t).width; if (w > 150) g.font = `400 ${s *= 150 / w}px "Great Vibes"`; const W = Math.min(150, w) + 28; g.save(); g.beginPath(); g.rect(c - W / 2, 200, W * V.own, 70); g.clip(); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#1f3f6b'; g.fillText(t, c, 245); g.restore();
    },
    // About me: the name and one taped photo on the left, and a plain written page on the right, set like the resolution. V.me brings the pieces in one after another
    me(g, img) {
      const t = (a, b) => { const v = clamp((V.me - a) / (b - a), 0, 1); return 1 - (1 - v) ** 3; }; g.save(); g.globalAlpha = t(.05, .4); type(g, 'This is me,', 126, 24, 22, '500 19px Caveat', '#8a6a4a', 'center'); field(g, 'name'); g.restore(); photo(g, D.photo || img['ab-me'], 126, 218, 182, 174, -.045, t(.25, .7)); tape(g, 122, 130, 62, 18, -.09, t(.55, .85));
    },
    details(g) {
      const t = (a, b) => { const v = clamp((V.me - a) / (b - a), 0, 1); return 1 - (1 - v) ** 3; }; g.save(); g.globalAlpha = t(.15, .5); type(g, 'About me', 22, L.dt, 20, '400 13px "Circular Std"', GREY);
      ME3.forEach((id, i) => { const a = L['b' + i] * t(.25 + i * .15, .65 + i * .15); g.save(); g.globalAlpha = a; g.translate(0, (1 - a) * 10); type(g, F[id].label, 22, yOf(id) - 38, 30, '500 24px Denton', DARK); field(g, id); g.restore(); }); g.restore();
    },
    year(g) {
      const al = g.globalAlpha; g.globalAlpha = L.ta; type(g, long(D.wrote ?? D.day), 22, L.ty, 20, '400 13px "Circular Std"', GREY); ['wealth', 'health', 'family'].forEach((id, i) => { const a = L['a' + i]; if (a < .01) return; g.globalAlpha = a; type(g, F[id].label, 22, L['y' + i], 30, '500 24px Denton', DARK); field(g, id); if (!i && L.am > .01) { field(g, 'amt', L.am); if (L.nt > .01 && V.note) { g.globalAlpha = a * L.nt; type(g, V.note, 22, yOf('amt') + 26 + gapLine(L.sp), 18, '400 12.5px "Circular Std"', GREY); } } });
      g.globalAlpha = al;
    },
    // The letter from the long game campaign, filled in, clipped to the top of the page. V.let brings it closer to read or change
    long(g, img) {
      const o = V.let, m = (a, b) => a + (b - a) * o, GOLD = '#b08a4e', t = 1 - o; if (t > .01) { g.save(); g.globalAlpha = t; const INK = '#43573f', a = '400 33px "Great Vibes"', b = '500 25px Denton'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = INK; g.letterSpacing = '0px'; g.font = a; const wa = g.measureText('My').width; g.font = b; const wb = g.measureText('long game').width, gap = 9, x0 = 128 - (wa + gap + wb) / 2; g.fillText('long game', x0 + wa + gap, 300); g.font = a; g.fillText('My', x0, 300); g.restore(); }
      g.save(); g.translate(m(128, 126), m(134, 179)); g.rotate(m(-.065, 0)); const z = m(.76, 1); g.scale(z, z); g.translate(-126, -179);
      const x = 19, y = 16, w = 214, h = 315, r = 3.6, edge = () => { g.beginPath(); const nx = 24, ny = 34, sx = w / nx, sy = h / ny; g.moveTo(x, y); for (let i = 0; i < nx; i++) { g.lineTo(x + sx * (i + .5) - r, y); g.arc(x + sx * (i + .5), y, r, Math.PI, 0, true); } g.lineTo(x + w, y); for (let i = 0; i < ny; i++) { g.lineTo(x + w, y + sy * (i + .5) - r); g.arc(x + w, y + sy * (i + .5), r, -Math.PI / 2, Math.PI / 2, true); } g.lineTo(x + w, y + h); for (let i = nx - 1; i >= 0; i--) { g.lineTo(x + sx * (i + .5) + r, y + h); g.arc(x + sx * (i + .5), y + h, r, 0, Math.PI, true); } g.lineTo(x, y + h); for (let i = ny - 1; i >= 0; i--) { g.lineTo(x, y + sy * (i + .5) + r); g.arc(x, y + sy * (i + .5), r, Math.PI / 2, -Math.PI / 2, true); } g.closePath(); };
      g.save(); g.shadowColor = 'rgba(74,50,22,.42)'; g.shadowBlur = 26; g.shadowOffsetX = 3; g.shadowOffsetY = 12; edge(); g.fillStyle = '#fdfcf7'; g.fill(); g.restore(); const s = g.createLinearGradient(x, y, x + w, y + h); s.addColorStop(0, 'rgba(255,255,255,.5)'); s.addColorStop(1, 'rgba(214,196,160,.24)'); edge(); g.fillStyle = s; g.fill();
      const line = (X, Y, W, col) => { g.strokeStyle = col; g.lineWidth = .9; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + W, Y); g.stroke(); }, caps = (q, Y) => type(g, q.toUpperCase(), 37, Y, 12, '500 7px "Circular Std"', GOLD, 'left', '.9px'); let d = 21; const hi = `Dear ${D.name.trim() || 'me'},`; g.font = `500 ${d}px Denton`; const wide = g.measureText(hi).width; if (wide > 174) d *= 174 / wide; type(g, hi, 37, 41, 28, `500 ${d}px Denton`, DARK); caps('A letter to future you', 72); line(37, 89, 108, 'rgba(60,50,40,.4)');
      caps('My long game', 98); field(g, 'dream'); caps('Opens in', 146); field(g, 'when');
      const bx = 37, by = 197, bw = 178, bh = 116, q = 6; g.strokeStyle = 'rgba(40,34,28,.75)'; g.lineWidth = .8; g.beginPath(); g.moveTo(bx + q, by); g.lineTo(bx + bw - q, by); g.arc(bx + bw, by, q, Math.PI, Math.PI / 2, true); g.lineTo(bx + bw, by + bh - q); g.arc(bx + bw, by + bh, q, -Math.PI / 2, Math.PI, true); g.lineTo(bx + q, by + bh); g.arc(bx, by + bh, q, 0, -Math.PI / 2, true); g.lineTo(bx, by + q); g.arc(bx, by, q, Math.PI / 2, 0, true); g.stroke(); field(g, 'letter');
      const e = img['lg-seal'], S = 42; g.save(); g.shadowColor = 'rgba(70,44,10,.4)'; g.shadowBlur = 9; g.shadowOffsetY = 4; g.drawImage(e, 126 - S / 2, y + h - S * .62, S, S * e.height / e.width); g.restore(); g.restore();
    },
    birthday(g, img) {
      type(g, 'My birthday', 22, 20, 28, '500 21px Denton', DARK); const e = img['dy-env'], w = 184, h = w * e.height / e.width, x = 34, y = 76, o = V.env; g.save(); g.shadowColor = 'rgba(80,56,24,.34)'; g.shadowBlur = 16; g.shadowOffsetY = 7; g.fillStyle = '#efe8d8'; g.fillRect(x + 1, y + 1, w - 2, h - 2); g.restore(); g.drawImage(e, x, y, w, h);
      if (o > .01) { const t = y + 40 - 34 * o, H = 176 * o; g.save(); g.globalAlpha = Math.min(1, o * 3); g.shadowColor = 'rgba(80,56,24,.4)'; g.shadowBlur = 18; g.shadowOffsetY = 8; g.fillStyle = '#fffaf0'; g.fillRect(26, t, 200, H); g.restore(); g.save(); g.beginPath(); g.rect(26, t, 200, H); g.clip(); g.strokeStyle = '#b08d50'; g.lineWidth = .7; g.strokeRect(31, t + 5, 190, 166); type(g, 'Happy birthday,', 126, t + 24, 26, '500 19px Denton', '#5b4526', 'center'); type(g, D.name.trim() || 'from all of us', 126, t + 49, 26, '500 19px Denton', '#5b4526', 'center'); ['We hope this year brings', 'you closer to the things', 'you wrote in this diary.'].forEach((q, i) => type(g, q, 126, t + 90 + i * 20, 20, '400 13px "Circular Std"', GREY, 'center')); g.restore(); }
      else { const b = birthday(); type(g, b ? isToday() ? 'It’s today' : 'Sealed until' : 'When is your birthday?', 126, 226, 18, '400 12.5px "Circular Std"', GREY, 'center'); type(g, b ? isToday() ? 'Tap the envelope to open it' : nice(b) : 'Add my birthday', 126, 246, 28, b ? isToday() ? '500 15px "Circular Std"' : '500 21px Denton' : '500 15px "Circular Std"', DARK, 'center'); if (!b) { g.strokeStyle = RULE; g.lineWidth = .8; g.beginPath(); g.moveTo(66, 276); g.lineTo(186, 276); g.stroke(); } }
      foot(g, 'Another year, another page');
    },
    // the note after the first page is saved: a taped photo of the founders on the left, their words on the right. V.msg brings it in line by line
    founders(g, img) { const t = (a, b) => { const v = clamp((V.msg - a) / (b - a), 0, 1); return 1 - (1 - v) ** 3; }; photo(g, img['fd-photo'], 126, 178, 196, 238, -.04, t(0, .35), 'Saurabh and Harish'); tape(g, 122, 60, 66, 18, -.08, t(.2, .4)); },
    words(g) {
      if (V.msg < .01) return; const t = (a, b) => { const v = clamp((V.msg - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, INK = '#33412f', put = (q, y, font, col, a) => { g.save(); g.globalAlpha = a; type(g, q, 24, y + (1 - a) * 5, 25, font, col); g.restore(); };
      let y = 34; put(`Dear ${D.name.trim() || 'friend'},`, y, '500 21px Denton', DARK, t(.22, .4)); y += 38; const font = '500 15.5px Denton'; let n = 0; for (const q of NOTE) { g.font = font; g.letterSpacing = '0px'; for (const s of lines(g, q, 206)) { put(s.trimEnd(), y, font, INK, t(.3 + n * .05, .48 + n * .05)); y += 23; n++; } y += 11; }
      g.save(); g.globalAlpha = t(.78, .96); g.font = '400 27px "Great Vibes"'; g.letterSpacing = '0px'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = '#1f3f6b'; g.fillText('Saurabh and Harish', 24, y + 26); type(g, 'Founders, Stable Money', 24, y + 36, 18, '400 11.5px "Circular Std"', GREY); g.restore();
    },
    quote(g, n) { const t = [['Small steps,', 'taken often,', 'go a long way'], ['Good things', 'are worth', 'the wait'], ['One page', 'at a time']][n]; t.forEach((q, i) => type(g, q, 104, 134 + i * 28, 28, '500 20px Denton', 'rgba(91,69,38,.78)', 'center')); }
  };
  const TABS = [[2, 'Long game'], [1, 'Resolution'], [3, 'Birthday'], [0, 'About me']], TAB = { top: 16, h: 78, gap: 2 }; // page and name, from the top down
  draw.tabs = g => TABS.forEach(([n, t], i) => { // paper dividers that stick out of the side. The open one is as bright as its page
    const y = TAB.top + i * (TAB.h + TAB.gap), on = V.page === n, w = on ? 28.5 : 26, h = TAB.h, s = 7; const edge = () => { g.beginPath(); g.moveTo(0, y); g.lineTo(6, y); g.bezierCurveTo(9, y, 9, y + s * .5, 12, y + s * .6); g.lineTo(w - 5, y + s * .9); g.quadraticCurveTo(w, y + s, w, y + s + 5); g.lineTo(w, y + h - s - 5); g.quadraticCurveTo(w, y + h - s, w - 5, y + h - s * .9); g.lineTo(12, y + h - s * .6); g.bezierCurveTo(9, y + h - s * .5, 9, y + h, 6, y + h); g.lineTo(0, y + h); };
    edge(); g.fillStyle = on ? '#f7e8dc' : '#d9c8b7'; g.fill(); let q = g.createLinearGradient(5, 0, 16, 0); q.addColorStop(0, on ? 'rgba(70,46,24,.16)' : 'rgba(50,32,16,.5)'); q.addColorStop(1, 'rgba(70,46,24,0)'); g.fillStyle = q; g.fill(); q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, 'rgba(255,255,255,.22)'); q.addColorStop(.5, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(70,46,24,.12)'); g.fillStyle = q; g.fill();
    g.save(); g.translate(17.5, y + h / 2); g.rotate(Math.PI / 2); type(g, t, 0, -7, 14, '500 10px "Circular Std"', on ? DARK : 'rgba(43,34,24,.72)', 'center', '.1px'); g.restore();
  });

  // where everything on the first page rests, and where it goes while one part is typed
  const T3 = ['wealth', 'health', 'family'], more = () => D.amt || V.focus === 'amt' || (D.wealth.trim() && !V.done) ? 1 : 0, block = (i, s, add) => gapText(s) + rows(T3[i]) * 21 + (add && !i ? gapNext(s) + 21 : 0) + gapLine(s), fitTo = (room, size) => clamp((room - size(0)) / (size(1) - size(0)), 0, 1); // the spacing opens up as far as the room allows. The amount joins in once there is something under Wealth
  function full() { const add = more(), size = s => block(0, s, add) + block(1, s) + block(2, s), room = 326 - 52, sp = fitTo(room - 46, size), h = [0, 1, 2].map(i => block(i, sp, add)), sum = size(sp), gap = clamp((room - sum) / 2.3, 6, 22), y0 = 52 + clamp((room - sum - gap * 2) / 2, 0, 14); return { ty: 24, ta: 1, y0, y1: y0 + h[0] + gap, y2: y0 + h[0] + h[1] + gap * 2, a0: 1, a1: 1, a2: 1, am: add, nt: 0, sp, dt: 24, d0: 0, d1: 0, d2: 0, b0: 1, b1: 1, b2: 1 }; }
  function aboutTyping(id, low, top, s) { // the same idea on About me: its small title stays at the top, and only the line being written is in view
    const i = ME3.indexOf(id), dt = (Math.max(86, top + 26) - top) / s, from = dt + 22, h = 38 + rows(id) * F[id].lh + 8, y = from + Math.max(3, ((low - top) / s - from - h) * .4); return { ...full(), dt, ['d' + i]: y + 38 - F[id].y, b0: +(i === 0), b1: +(i === 1), b2: +(i === 2) };
  }
  function typing(id, low, top, s) { // the date stays at the top of the page. The part being written sits below it, with more open paper under it than over it
    const i = Math.max(0, T3.indexOf(id)), amt = id === 'amt', add = !i && (amt || D.amt || D.wealth.trim()) ? 1 : 0, size = q => block(i, q, add) + (amt && V.note ? 24 : 0), ty = (Math.max(86, top + 26) - top) / s, from = ty + 22, room = (low - top) / s - from, sp = fitTo(room - 14, size), y = from + Math.max(3, (room - size(sp)) * .4), o = full();
    return { ...o, ty, ta: 1, ['y' + i]: y, a0: +(i === 0), a1: +(i === 1), a2: +(i === 2), am: add, nt: amt ? 1 : 0, sp };
  }
  return { F, draw, TABS, TAB, rows, yOf, font, full, typing, aboutTyping, today, nice, isToday, birthday };
};
