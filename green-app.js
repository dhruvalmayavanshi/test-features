{
const $ = id => document.getElementById(id), X = Scene3D, S = X.S, frame = $('frame'), stage = $('stage'), flow = $('flow'), sheet = $('sheet');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, touch = matchMedia('(pointer:coarse)').matches, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), BW = 252, BH = 352;
// state: home, profile, intro, gift, write (a step of the first visit), show (looking through), busy, land
// pages: me, year, p0 to p2 (the people), cal (the birthday reminder), note (from the founders), send (the address)
const SITE = document.body.classList.contains('site'), REAL = touch || SITE, OFF = REAL ? 24 : 0, each = (ids, fn) => ids.forEach(id => $(id) && fn($(id))); document.body.classList.toggle('real', REAL); // on a real phone, and on the website, the drawn status bar is left out and the page moves up into its place
let W = 360, H = 780, k = 1, state = 'home', page = 'me', opening = 'gift', pencil = 'rest', plan = 'one', kept = false, near1 = false, side = 1, run = 0, live = false, skip = null, typing = false, small = false, cap = 2.4, slow = 0, ratio = 2; window.SPEED = calm ? 40 : 1;

// ---------- who is looking, and what they are offered ----------
const FUND = 'Build an emergency fund', SPEND = 'Save before I spend', PAY = 'Save a little every payday', BACK = 'Get back to saving every month', EVERY = 'Save every month', WAY = 'Try one new way to invest', FIRST = 'Make my first investment';
const USERS = [ // name, suggestions about money, invested with us in 2026, products held. Sample values
  ['Never invested', [FIRST, PAY, FUND], 0, 0], ['Holds nothing, invested in 2026', [BACK, SPEND, FUND], 60000, 0], ['Holds nothing, older', [BACK, SPEND, FUND], 0, 0], ['Holds under ₹10,000 in total', [PAY, SPEND, FUND], 9600, 1],
  ['Holds ₹10,000 or more, no payment in the last 180 days', [BACK, FUND, WAY], 48000, 2], ['Holds ₹10 lakh or more', [EVERY, SPEND, WAY], 1500000, 3], ['Only FDs, only bonds, only gold or silver, or 70% to 99% in one product', [EVERY, FUND, WAY], 240000, 1], ['Balanced: no product at 70%', [EVERY, SPEND, FUND], 420000, 4]];
let user = 7; const HOME = 'Save for a home', rupees = n => '₹' + n.toLocaleString('en-IN'), round = n => { const s = Math.max(100, 10 ** (String(Math.round(n)).length - 2)); return Math.ceil(n / s) * s; }, clean = t => t.trim().replace(/\s+/g, ' ');
const fresh = () => ({ name: 'Dhruval Mayavanshi', phone: '98200 12345', city: 'Bengaluru', bd: 14, bm: 6, photo: null, want: '', amt: '', health: '', family: '', people: [], addr: '', done: {}, sent: false, opened: false, soon: false }), D = fresh();
const L = { t: 0, ty: 24, fy: 138 }, V = { sw: 1, own: 0, foil: 0, goal: 0, msg: 0, show: 0, at: 0, cal: 0, focus: '', page: 'me', note: '', tabs: [] };
const chipsFor = id => id === 'health' ? ['Walk every morning', 'Sleep 7 hours a night', 'Get a full health check-up'] : id === 'family' ? ['Eat dinner together', 'Call my parents every week', 'Take one trip together'] : id === 'want' ? [...USERS[user][1], HOME] : id === 'who' ? ['Mummy', 'Papa', 'Amma', 'Appa', 'Didi', 'Bhai'] : id === 'smile' ? ['Time together', 'Good food', 'Old songs', 'A long walk'] : id === 'memory' ? ['Our first trip', 'A festival at home', 'The day we met'] : id === 'wish' ? ['Plan a trip', 'Spend more Sundays', 'Start an FD in their name', 'Give a surprise'] : id === 'amt' ? (p => p ? [p, round(p * 1.1), round(p * 1.25)] : [10000, 25000, 50000])(USERS[user][2]) : [];
const money = () => plan === 'three' ? !!D.want.trim() : chipsFor('want').some(c => clean(D.want).startsWith(c)), now = () => D.people[V.at], person = () => page[0] === 'p' ? D.people[+page[1]] : null; // a goal amount is asked for only under one of our own suggestions, or always for wealth when the page has three parts
const order = () => ['me', 'year', ...D.people.map((_, i) => 'p' + i), ...(D.people.length ? ['cal'] : []), 'note', ...(D.sent ? [] : ['send'])];
const mode = key => D.sent ? 'show' : 'write', named1 = p => p?.who.trim() && p.up > .5; // everything can be changed until the diary goes to print
const todo = () => ['me', 'year', 'p0'].find(q => !D.done[q]) || (!D.done.cookie ? 'p0' : !D.done.note ? 'note' : !D.sent ? 'send' : ''), dated = p => !!(p?.m && p.d), after = i => D.people[i + 1] ? 'p' + (i + 1) : D.done.cookie || D.sent ? 'note' : 'cookie', lastPerson = () => { const i = D.people.length - 1; return D.sent && !dated(D.people[i]) ? ['p' + i, i] : ['cal', i]; };
const ahead = () => page === 'me' ? 'year' : page === 'year' ? 'p0' : page[0] === 'p' ? !D.sent || dated(D.people[+page[1]]) ? 'cal' : after(+page[1]) : page === 'cal' ? after(V.cal) : page === 'note' ? D.sent ? '' : 'send' : ''; // the page the right arrow leads to
const behind = () => page === 'year' ? 'me' : page === 'p0' ? 'year' : page[0] === 'p' ? 'p' + (page[1] - 1) : page === 'cal' ? 'p' + V.cal : page === 'note' ? lastPerson()[0] : page === 'send' ? 'note' : '';
const ready1 = () => page === 'year' ? !!D.want.trim() : page[0] === 'p' ? !!D.people[+page[1]]?.who.trim() : page === 'send' ? !!D.addr.trim() : !!ahead(); // is there enough on this page to go on

// ---------- layout ----------
function layout() {
  const vw = innerWidth, vh = innerHeight, framed = !SITE && vw > 520; document.body.classList.toggle('framed', framed);
  if (framed) { H = 844; k = Math.floor(W * Math.min(1, (vh - 40) / H)) / W; } else if (vw > 520) { H = 844; k = vh / (H - OFF); } else { if (typing && touch) { if (vh < (H - OFF) * k * .85) { small = true; settle(160); return; } if (small) { small = false; document.activeElement?.blur(); } } k = vw / W; H = Math.ceil(Math.max(560, vh / k + OFF)); }
  frame.style.width = W * k + 'px'; frame.style.height = Math.floor(H * k) + 'px'; stage.style.height = H + 'px'; flow.classList.toggle('short', H < 700); stage.style.transform = `translateY(${framed ? 0 : -OFF * k}px) scale(${k})`; ratio = Math.min(cap, Math.max(1.5, (devicePixelRatio || 1) * k)); X.size(W, H, ratio);
  if (state === 'write' || state === 'show') { halt(B); const t = target(); Object.assign(B, t.B); Object.assign(L, t.L); Object.assign(U, t.U); place(); } if (!live && ready) snapHome();
}
const yOf = y => H / 2 - y, rectOf = el => { const a = el.getBoundingClientRect(), b = stage.getBoundingClientRect(); return { x: (a.left - b.left) / k, y: (a.top - b.top) / k, w: a.width / k, h: a.height / k, strip: el.classList.contains('strip') }; };
const hero = max => { const text = 100, gap = 30, h = Math.min(max, H - 88 - 36 - text - gap), top = Math.max(88, (H - text - gap - h) / 2); return { top, h, mid: top + text + gap + h / 2 }; };
const fin = max => { const text = 63, gap = 32, h = Math.min(max, H - 96 - text - gap), top = Math.max(56, (H - text - gap - h) / 2); return { top, h, mid: top + h / 2, words: top + h + gap }; };
function snap(card) { // the banner picture is a cut-out of the live 3D frame, so the hand-over is exact
  if (!X.ok) return; const r = rectOf(card), src = $('gl'), q = src.width / W, c = document.createElement('canvas'); c.width = r.w * q; c.height = r.h * q;
  c.getContext('2d').drawImage(src, r.x * q, r.y * q, r.w * q, r.h * q, 0, 0, c.width, c.height); card.querySelector('.shot').src = c.toDataURL('image/png');
}
function snapHome() { for (const id of ['home', 'profile']) { if ($(id).hidden || (id === 'profile' && !kept)) continue; const card = $(id + 'Card'); S.fade = 1; paint(); idea.dock(rectOf(card), D.done.year); X.sharp(4); X.render(); snap(card); X.sharp(ratio); card.querySelector('.shot').style.opacity = 1; } }

// ---------- motion ----------
const E = { io: t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, out: t => 1 - (1 - t) ** 3, in: t => t * t * t, back: t => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2, soft: t => .5 - Math.cos(t * Math.PI) / 2 };
const tweens = new Set(); let clock = 0, last = 0;
const to = (o, end, ms, ease = 'io', delay = 0, real = false) => new Promise(res => tweens.add({ o, end, ms, ease: E[ease], t: -delay, from: null, id: run, res, real }));
const wait = ms => to({}, {}, ms), hold = ms => to({}, {}, ms, 'io', 0, true), halt = o => { for (const w of tweens) if (w.o === o) tweens.delete(w); }; // hold is time to read, so it stays the same when motion is reduced
function tick(now) {
  if (!live) return; requestAnimationFrame(tick); const raw = Math.min(50, now - last || 16), d = raw * window.SPEED; last = now; clock += calm ? 0 : raw / 1000; const moving = tweens.size > 0;
  for (const w of [...tweens]) {
    if (w.id !== run) { tweens.delete(w); continue; } // an abandoned scene never resumes
    w.t += w.real && calm ? raw : d; if (w.t < 0) continue; if (!w.from) { w.from = {}; for (const p in w.end) w.from[p] = w.o[p]; }
    const t = Math.min(1, w.t / w.ms), e = w.ease(t); for (const p in w.end) w.o[p] = w.from[p] + (w.end[p] - w.from[p]) * e; if (t === 1) { tweens.delete(w); w.res(); }
  }
  sounds(); const pen = write1(d); fete.draw(d); applyClip(); const again = paint(); if (state === 'write' || state === 'show' || state === 'busy') { place(); if (touch) for (const q of [document.documentElement, document.body, frame, stage, flow]) if (q.scrollTop || q.scrollLeft) q.scrollTop = q.scrollLeft = 0; } // the browser must not pan the page away
  if ((state !== 'write' && state !== 'show') || moving || again || pen) X.render(clock);
  slow = raw > 30 ? slow + 1 : Math.max(0, slow - 1); if (slow > 25 && cap > 1.5) { cap = 1.5; slow = 0; layout(); X.render(clock); } // smoother on older phones
}
let nudge = 0; function write1(ms) { // the pencil follows the words. It rests on an empty line, and leaves when there is nothing to write
  const N = idea.pen, f = V.focus || (state === 'write' ? main() : ''), show = state === 'write' && f && pencil !== 'off' && (typing ? pencil === 'on' && f !== 'amt' && !(f === 'want' && V.goal > .5) : !P.get(f).trim() && f !== 'addr'), lean = f === 'amt' ? 1.05 : .66, q = Math.min(1, ms / 90), was = [N.x, N.y, N.a, N.r]; let [x, y] = show ? P.tip(f) : [N.x, N.y]; nudge *= Math.exp(-ms / 120); if (show && N.a < .02) { N.x = x + 70; N.y = y + 60; N.r = lean; }
  if (!show && N.a > .02) { x += 5; y += 5; } N.x += (x - N.x) * q; N.y += (y - N.y) * q; N.a = clamp(N.a + (show ? ms / 260 : -ms / 160), 0, 1); N.r += (lean + nudge * .06 - N.r) * q; return Math.abs(N.x - was[0]) + Math.abs(N.y - was[1]) + Math.abs(N.a - was[2]) * 50 + Math.abs(N.r - was[3]) * 50 > .05;
}
function start() { if (!live) { live = true; last = 0; requestAnimationFrame(tick); } }
const clip = { t: 0, r: 0, b: 0, l: 0, q: 14, sky: 1 }, FULL = { t: 0, r: 0, b: 0, l: 0, q: 0 }, crop = { b: 0 }, clipTo = r => ({ t: r.y, l: r.x, r: W - r.x - r.w, b: H - r.y - r.h, q: 14 });
function applyClip() { $('gl').style.clipPath = crop.b > .5 ? `inset(0 0 ${crop.b}px 0)` : ''; const c = clip, n = live && c.sky > .5 && c.t < 24; flow.style.clipPath = c.t || c.l || c.r || c.b ? `inset(${c.t}px ${c.r}px ${c.b}px ${c.l}px round ${c.q}px)` : 'none'; $('sky').style.opacity = c.sky;  }
const on = (id, yes) => $(id).classList.toggle('on', yes);



// ---------- the open book ----------
function lines(g, text, w0, indent = 0) { // same wrapping as the text field
  const out = []; for (const para of text.split('\n')) { let line = ''; let w = w0 - indent; for (const word of para.split(/(?<= )/)) { if (g.measureText((line + word).trimEnd()).width > w && line) { out.push(line); line = ''; w = w0; } let rest = word; while (g.measureText(rest.trimEnd()).width > w) { let n = rest.length; while (g.measureText(rest.slice(0, n)).width > w) n--; out.push(rest.slice(0, n)); rest = rest.slice(n); w = w0; } line += rest; } out.push(line); } return out;
}
let P = null; const idea = GreenBook(X, { hero, fin, to, wait, yOf, order, sky: () => clip.sky, foil: () => V.foil, wrapped: () => !D.opened && opening === 'gift', name: () => P.first(), reveal: () => to(clip, { sky: 0 }, 620, 'soft'), draw: new Proxy({}, { get: (_, n) => P.draw[n] }) }), B = idea.sheet, U = { end: 780, v: 0, vh: 90, c: 124 }; P = GreenPages(D, L, V, idea.type, lines); const IDS = Object.keys(P.F); let ready = false;
const seen = {}; function paint() { // a page is drawn again only when something on it has changed
  const p = USERS[user][2], f = V.focus, fk = f && P.F[f].k, l = [f, V.sw.toFixed(2), ...Object.values(L).map(v => v.toFixed(3))].join(), q = { cover: [V.foil.toFixed(3), D.name], me: [D.name, D.phone, D.city, D.bd, D.bm, D.photo?.src, D.sent, V.own.toFixed(3), fk === 'me' && l], year: [plan, D.health, D.family, D.want, D.amt, V.goal.toFixed(3), user, D.sent, fk === 'year' && l + V.fit], cal: [V.cal, JSON.stringify(D.people[V.cal]), V.show.toFixed(3)], duo: [V.msg.toFixed(3)], note: [V.msg.toFixed(3), D.name], send: [D.addr, D.name, fk === 'send' && l], }; V.note = p ? `You invested ${rupees(p)} in 2026` : '';
  D.people.forEach((o, i) => q['p' + i] = [o.who, D.sent, o.smile, o.memory, o.wish, o.up.toFixed(3), i === V.at && fk === 'p' && l]); V.page = page; V.tabs = tabList(); q.tabs = [page, JSON.stringify(V.tabs)]; let any = false; for (const n in q) { const v = q[n].join('|'); if (v !== seen[n]) { seen[n] = v; idea.paint(n); any = true; } } return any;
}
const tabList = () => [...(D.done.me ? [['me', 'About me'], ['year', '2027']] : []), ...D.people.map((p, i) => ['p' + i, p.who.trim(), p.up]).filter(q => q[1] && q[2] > .5)];
const BIG = 1.18, from0 = s => Math.max(24, 350 - 276 * s) + BW / 2 * s - 180, panTo = s => [BW * s - 18, from0(s)], pair = () => page === 'note';
const keyTop = () => { const v = window.visualViewport, h = v ? v.height * v.scale : innerHeight; return OFF + (small || h < innerHeight * .85 ? Math.max(290, Math.min(h, innerHeight) / k) : Math.max(310, Math.min(384, (H - OFF) - 300))); }; // where the phone's own keyboard starts: measured when the browser tells us, and a safe guess when it does not
function target() { // where the book, the words and the screen around them go next
  if (typing && V.focus) {
    const f = P.F[V.focus], end = !touch ? H - (f.num ? 216 : 335) : keyTop(), c = 72, low = end - c, s = 1.14, top = low - BH * s, ty = (Math.max(84, top + 26) - top) / s;
    return { B: { tabs: 0, x: 48 + BW / 2 * s - 180, s, fy: yOf(top + BH * s / 2) }, L: P.typing(V.focus, ty, (low - top) / s), U: { end, v: top < 62 ? 1 : 0, vh: 82, c } };
  }
  const all = pair() && !near1, a = H < 700 ? 112 : 126, b = H - 116, s = all ? .655 : Math.min(BIG, (b - a) / BH), mid = (a + b) / 2 - (all ? 10 : 0);
  return { B: { tabs: 1, s, fy: yOf(mid), x: all ? 6 + BW * 1.5 * s - 180 : pair() ? panTo(s)[side] : from0(s) }, L: { t: 0 }, U: { end: H, v: 0, vh: 82, c: 124 } };
}
function place() { // the live text fields and the controls follow the book
  const s = B.s, x = 180 + B.x - BW / 2 * s, y = H / 2 - B.fy - BH / 2 * s; sheet.style.transform = `translate(${x}px,${y}px) scale(${s})`; for (const id of IDS) { $(id).style.top = P.at(id) + 'px'; $(id).style.left = P.X(id) + 'px'; if (id === 'amt') $(id).style.width = 222 - P.X(id) + 'px'; $(id).style.opacity = id === V.focus && V.sw < 1 ? V.sw : ''; }
  $('head').style.top = Math.max(y - (page === 'note' && !near1 ? 100 : 84), 48) + 'px'; $('cta').style.top = U.end - (typing ? 58 : 92) + 'px'; $('ideas').style.top = U.end - 54 + 'px'; $('veil').style.opacity = U.v; $('veil').style.height = U.vh + 'px';
  const n = V.tabs.length, h = P.tabH(n) + P.TAB.gap; [...$('tabs').children].forEach((b, i) => Object.assign(b.style, { left: 180 + B.x + BW / 2 * s - 10 + 'px', top: y + (P.TAB.top + i * h) * s + 'px', height: h * s + 'px' })); // the buttons lie over the painted tabs
}
function settle(ms = 460) { const t = target(); halt(B); halt(L); halt(U); to(B, t.B, ms, 'io'); to(L, t.L, ms, 'io'); to(U, t.U, ms, 'io'); flow.classList.toggle('tight', typing); }
const main = () => page === 'year' ? 'want' : page[0] === 'p' ? now()?.up > .5 ? '' : 'who' : page === 'send' ? 'addr' : ''; // what this page is mostly for
function faceFields() { // only what can be changed on the page in view. A saved page stays as it was written
  const w = state === 'write', on = !w ? [] : page === 'me' ? ['city', 'dMe', 'mMe', 'shot'] : page === 'year' ? ['want', ...(money() ? ['amt'] : []), ...(plan === 'three' ? ['health', 'family'] : [])] : page[0] === 'p' ? now()?.up > .5 ? [...P.ASK3, 'rename'] : ['who'] : page === 'cal' ? ['dHer', 'mHer'] : page === 'send' ? ['addr'] : []; for (const el of sheet.children) el.hidden = !on.includes(el.id); if (page === 'cal') { const set = dated(D.people[V.cal]), box = (id, x, y, w, h) => Object.assign($(id).style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); set ? box('mHer', 26, 32, 150, 36) : box('mHer', 94, 112, 88, 100); set ? box('dHer', 26, 88, 200, 134) : box('dHer', 30, 112, 64, 100); }
}

// ---------- confetti ----------
const fete = { bits: [], a: 0, out: false,
  throw(q, w) {
    if (calm) return; const R = Math.random, tint = idea.bits; this.a = 1; this.out = false;
    this.bits = Array.from({ length: 72 }, (_, i) => { const u = i / 71 * 2 - 1, g = -Math.PI / 2 + u * 1.3 + (R() - .5) * .3, v = 420 + R() * 420; return { x: W / 2 + u * w * .42, y: q.top + 24 + Math.abs(u) * q.h * .22, vx: Math.cos(g) * v * .85, vy: Math.sin(g) * v, r: R() * 6.3, vr: (R() - .5) * 5, f: R() * 6.3, vf: 4 + R() * 5, k: i % 5, z: .75 + R() * .5, c: tint[i % 6], t: -R() * 180, life: 2500 + R() * 900 }; });
  },
  draw(ms) {
    if (!this.bits.length) return; const c = $('fete'), q = ratio, g = c.getContext('2d'), d = ms / 1000; if (c.width !== Math.round(W * q) || c.height !== Math.round(H * q)) { c.width = Math.round(W * q); c.height = Math.round(H * q); }
    g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, W, H); if (this.out) this.a = Math.max(0, this.a - ms / 260); this.bits = this.a ? this.bits.filter(b => b.t < b.life && b.y < H + 20) : [];
    for (const b of this.bits) {
      b.t += ms; if (b.t < 0) continue; const e = Math.exp(-2.3 * d); b.vx = b.vx * e + Math.sin(b.f * .6) * 26 * d; b.vy = b.vy * e + 230 * d; b.x += b.vx * d; b.y += b.vy * d; b.r += b.vr * d; b.f += b.vf * d;
      g.save(); g.globalAlpha = this.a * .9 * Math.min(1, b.t / 90, (b.life - b.t) / 700); g.translate(b.x, b.y); g.rotate(b.r); g.scale(b.z, b.z * (.2 + .8 * Math.abs(Math.cos(b.f)))); g.fillStyle = g.strokeStyle = b.c; g.beginPath();
      if (b.k === 0) { g.arc(0, 0, 2.6, 0, 7); g.fill(); } else if (b.k === 1) { g.lineWidth = 1.8; g.lineCap = 'round'; g.moveTo(-6, 0); g.bezierCurveTo(-3, -5, 2, 5, 6, 0); g.stroke(); } else { g.roundRect(-2.2, -4, 4.4, 8, .8); g.fill(); } g.restore();
    }
  } };

// ---------- the steps ----------
const homeCard = $('homeCard'), profileCard = $('profileCard'), PARTS = ['untie', 'sheet', 'cta', 'head', 'done', 'intro', 'ideas', 'tabs', 'cookie', 'count'], clear = () => { PARTS.forEach(i => on(i, false)); flow.classList.remove('tight'); };
function heading(title, sub) { const h = $('head'); h.textContent = title; if (sub) { const s = document.createElement('small'); s.textContent = sub; h.append(s); } on('head', true); }
async function open(card) {
  if (live || !ready) return; const again = card === profileCard; unveil(); fete.a = 0; fete.draw(1); run++; typing = near1 = false; V.focus = ''; V.foil = D.opened ? 1 : 0; V.own = D.done.me ? 1 : 0; V.msg = D.done.note ? 1 : 0; V.show = 0; V.goal = D.amt || (!D.done.year && money()) ? 1 : 0; tidy();
  const soon = D.people.findIndex(p => p.m && p.d && p.up > .5); if (D.soon && soon >= 0) V.cal = soon; const first = D.soon && soon >= 0 ? 'cal' : todo() || 'year'; page = first; state = 'intro'; if (first[0] === 'p') prepare(first); Sound.wake();
  L.t = 0; paint(); const r = rectOf(card); crop.b = r.strip ? H - r.y - r.h : 0; if (crop.b) to(crop, { b: 0 }, 620, 'io'); S.fade = 1; idea.dock(r, D.done.year); Object.assign(clip, clipTo(r), { sky: 0 }); applyClip(); X.render(); $('intro').style.top = hero(idea.tall).top + 'px';
  flow.hidden = false; card.querySelector('.shot').style.opacity = 0; start(); $('close').style.opacity = 1; topBar(); to(clip, { sky: 1 }, 260, 'soft'); to(clip, FULL, 680, 'io', 60); idea.rise(); const id = run;
  if (!D.opened) { if (opening === 'gift') await unbox(); else { await wait(760); D.opened = true; fillCards(); } intro('Your name goes on the cover', 'Fill in your diary and we’ll print it for you'); on('intro', true); await wait(650); await to(V, { foil: 1 }, 2600, 'soft'); keep(); await Promise.race([hold(1500), new Promise(f => skip = f)]); skip = null; on('intro', false); } else await wait(900);
  if (id !== run) return; state = mode(first); const t = target().B; state = 'intro'; Sound.turn(); await idea.unwrap(t, first); if (id === run) arrive();
}
const intro = (t, s) => { const rise = (q, n) => q.split(' ').map((w, i) => `<span style="transition-delay:${(n + i) * 38}ms">${w}</span>`).join(' '); $('intro').innerHTML = rise(t, 0) + ` <small>${rise(s, t.split(' ').length)}</small>`; };
async function unbox() { // the first time, the diary comes gift wrapped. The ribbon follows the finger, and past halfway it comes undone. A tap pulls it too
  const id = run, g = idea.gift, b = $('untie'); intro('A New Year gift for you', 'Pull the ribbon to open it'); await wait(560); on('intro', true); await wait(500); to(g, { hint: 1 }, 700, 'soft'); state = 'gift'; const q = hero(idea.tall); Object.assign(b.style, { top: q.mid - q.h * .56 + 'px', height: q.h * 1.12 + 'px' }); on('untie', true);
  await new Promise(done => { let from = null, moved = 0; const free = () => { b.onpointerdown = b.onpointermove = b.onpointerup = b.onpointercancel = b.onclick = null; on('untie', false); done(); };
    b.onpointerdown = e => { from = [e.clientX, e.clientY]; moved = 0; b.setPointerCapture?.(e.pointerId); halt(g); to(g, { hint: 0 }, 160, 'soft'); };
    b.onpointermove = e => { if (!from) return; const dx = (e.clientX - from[0]) / k, dy = (e.clientY - from[1]) / k; moved = Math.hypot(dx, dy); g.pull = clamp(moved / 150, 0, 1); g.lean = clamp(dx / 190, -.6, .6); if (g.pull >= 1) free(); };
    b.onpointerup = b.onpointercancel = () => { if (!from) return; from = null; if (moved > 70) free(); else if (moved > 8) { to(g, { pull: 0, lean: 0 }, 420, 'back'); to(g, { hint: 1 }, 700, 'soft', 500); } };
    b.onclick = () => { if (moved > 8) return; to(g, { pull: 1 }, 620, 'io').then(free); }; });
  if (id !== run) return new Promise(() => {}); state = 'intro'; D.opened = true; fillCards(); keep(); on('intro', false); await idea.unpack();
}
function prepare(key) { const i = +key[1]; if (!D.people[i]) D.people[i] = { id: key, who: '', smile: '', memory: '', wish: '', d: 0, m: 0, up: 0 }; V.at = i; }
function tidy() { D.people = D.people.filter(p => p.who.trim()); D.people.forEach((p, i) => { p.id = 'p' + i; }); V.at = Math.min(V.at, Math.max(0, D.people.length - 1)); V.cal = Math.min(V.cal, Math.max(0, D.people.length - 1)); } // a person who was never named is not kept
async function turnTo(key, first) { // the page turns to another one. What was written is already kept
  if (key === 'cookie') return cookie(); const id = run; leave(); keep(); fillCards(); clear(); if (S.fade < 1) to(S, { fade: 1 }, 420, 'soft'); if (key === 'cal') { V.show = 0; if (page[0] === 'p') V.cal = +page[1]; else if (page === 'note') V.cal = lastPerson()[1]; V.at = V.cal; } if (key[0] === 'p') prepare(key); page = key; state = mode(key); if (first) { faceFields(); focusOn(first); settle(1000); Sound.turn(); await idea.turn(key, 1000); if (id !== run) return; on('sheet', true); on('cta', true); refresh(); if (!typing) arrive(); return; } /* the page opens with its first question already being asked. The keyboard comes up with the tap that turned the page */ const t = target(); state = 'busy'; halt(B); halt(L); halt(U); to(B, t.B, 1000, 'io'); to(L, t.L, 300, 'io'); to(U, t.U, 300, 'io'); Sound.turn(); await idea.turn(key, 1000); if (id !== run) return; const at = D.people[+key[1]], n = D.people.length; D.people = D.people.filter(p => p === at || p.who.trim()); if (D.people.length !== n) tidyIds(); arrive();
}
const tidyIds = () => { V.at = Math.min(V.at, Math.max(0, D.people.length - 1)); V.cal = Math.min(V.cal, Math.max(0, D.people.length - 1)); };
function leave() { document.activeElement?.blur(); keys(null); typing = near1 = false; V.focus = ''; }
function arrive() {
  state = mode(page); if (page === 'cal') V.at = V.cal; faceFields(); refresh(); settle(260); place(); on('sheet', true); on('cta', true); on('tabs', true); titles(); if (B.tabs < 1) to(B, { tabs: 1 }, 520, 'out');
  if (page === 'me' && V.own < 1) to(V, { own: 1 }, 2600, 'soft', 150); if (page === 'cal' && dated(D.people[V.cal])) to(V, { show: 1 }, 2300, 'io', 200); if (page === 'note' && V.msg < 1) to(V, { msg: 1 }, 3000, 'soft');
}
function titles() { // most pages speak for themselves, so only a few have a line above them
  const c = D.people[V.cal]?.who.trim(), t = page === 'cal' ? !dated(D.people[V.cal]) ? null : D.soon ? [`${P.own(c)} birthday is in 7 days`] : ['We’ll remind you a week before'] : page === 'note' ? ['New Year wishes from our founders'] : page === 'me' && !D.done.me ? ['Your details are already here'] : null; t && !typing ? heading(...t) : on('head', false);
}
async function forward() { // the right arrow: on to the next page
  const key = ahead(); if (!key || !ready1()) return; const fresh1 = !D.done[page]; D.done[page] = true; if (page === 'year' && B.ink < .5) { const id = run; leave(); state = 'write'; settle(420); state = 'busy'; clear(); await wait(430); if (id !== run) return; Sound.stamp(); idea.stamp(); await wait(760); if (id !== run) return; } turnTo(key, key === 'year' && plan === 'three' && !D.want.trim() ? 'want' : '');
}
const FORTUNES = ['You’ve handled harder things than this', 'You already know the answer', 'One small step will make it clear', 'Yes, but give it a little time', 'Ask someone who loves you', 'Try it once more, a little differently', 'It matters less than it feels today', 'Say yes, and see what opens up'];
async function cookie() { // the diary steps back, people think of a question, and the cookie answers it
  const id = run; leave(); D.done[page] = true; keep(); fillCards(); clear(); state = 'busy'; const c = $('cookie'), t = $('head'); c.classList.remove('crack'); c.disabled = false; $('slip').textContent = FORTUNES[Math.floor(Math.random() * FORTUNES.length)]; $('crumbs').innerHTML = Array.from({ length: 14 }, (_, i) => { const x = (Math.random() - .5) * 190, z = 3 + Math.random() * 5; return `<u style="width:${z}px;height:${z * .8}px;--x:${x}px;--y:${70 + Math.random() * 90}px;animation-delay:${i * 14}ms"></u>`; }).join('');
  to(S, { fade: 0 }, 460, 'soft'); await wait(380); if (id !== run) return; state = 'cookie'; on('cookie', true); t.style.top = H / 2 - 236 + 'px'; heading('Think of a question on your mind', 'Then tap the cookie for an answer'); U.end = H; $('cta').style.top = H - 92 + 'px'; refresh(); on('cta', true);
}
$('cookie').onclick = () => { const c = $('cookie'); if (state !== 'cookie' || c.classList.contains('crack')) return; Sound.wake(); Sound.crack(); c.classList.add('crack'); c.disabled = true; heading('Here’s your answer'); };
const nearer = (on, s = side) => { near1 = on; side = s; refresh(); titles(); settle(520); };
function lookAt(key) { if ((state === 'write' || state === 'show') && !typing && key && key !== page && order().includes(key)) turnTo(key); }
function another() { if (D.people.length < 3) turnTo('p' + D.people.length); }
async function shut(printed) { // the cover closes with the name on it, and the diary goes to the profile
  document.activeElement?.blur(); keys(null); const first = !kept || printed, id = run; state = 'busy'; clear(); typing = false; $('close').style.opacity = 0; kept = true; D.soon = false; fillCards(); keep(); await idea.wrap(); if (id !== run) return;
  if (first) { const q = fin(idea.fin); $('done').innerHTML = D.sent ? 'We’re printing your diary<small>You’ll also find it in your profile</small>' : 'Your diary is saved<small>Add your address anytime and we’ll print it</small>'; $('done').style.top = q.words + 'px'; on('done', true); if (D.sent) fete.throw(q, 230); to(B, { sway: 1 }, 700, 'soft'); await Promise.race([hold(2400), new Promise(f => skip = f)]); skip = null; if (id !== run) return; on('done', false); }
  fete.out = true; $('home').hidden = $('nav').hidden = true; $('profile').hidden = false; $('profile').scrollTop = 0; topBar(); land(profileCard);
}
async function land(card, quick) {
  const r = rectOf(card); if (r.strip && !quick) to(crop, { b: H - r.y - r.h }, 1000, 'io', 180); state = 'land'; card.querySelector('.shot').style.opacity = 0; if (!quick) await idea.land(r); else { idea.land(r, true); to(clip, clipTo(r), 820, 'io', 160); await wait(1100); await to(clip, { sky: 0 }, 240, 'soft'); }
  X.sharp(4); X.render(clock); snap(card); X.sharp(ratio); const im = card.querySelector('.shot'); await im.decode?.().catch(() => {}); im.style.opacity = 1; still(); state = $('home').hidden ? 'profile' : 'home'; topBar();
}
const unveil = () => { U.v = crop.b = 0; $('veil').style.opacity = 0; flow.classList.remove('tight'); }; // the fade belongs to typing only, so it never outlives it
function still() { unveil(); live = false; $('gl').style.clipPath = ''; tweens.clear(); run++; skip = null; flow.hidden = true; clear(); }
function close() { // everything written so far is kept, and opening the diary again carries on from there
  if (live && D.done.note && (state === 'write' || state === 'show')) { tidy(); return shut(); }
  if (!live || state === 'land' || state === 'busy') return; run++; tweens.clear(); skip = null; document.activeElement?.blur(); keys(null); clear(); typing = false; V.focus = ''; tidy(); if (D.done.p0) kept = true; D.soon = false; fillCards(); keep(); unveil(); state = 'land'; $('close').style.opacity = 0; const card = $('home').hidden ? profileCard : homeCard;
  to(S, { fade: 0 }, S.fade ? 220 : 10, 'soft').then(() => { idea.rest(D.done.year); L.t = 0; S.fade = 0; to(S, { fade: 1 }, 220, 'soft'); land(card, true); });
}
const topBar = () => $('bar').classList.toggle('solid', state !== 'intro' && $($('home').hidden ? 'profile' : 'home').scrollTop > 6); $('home').onscroll = $('profile').onscroll = topBar;
function fillCards() { const s = D.soon && D.people.find(p => p.m && p.d && p.up > .5); profileCard.querySelector('b').textContent = s ? `${P.own(s.who.trim())} birthday is in 7 days` : D.sent || !kept ? 'See what you wrote' : 'Finish it and we’ll print it'; profileCard.parentElement.hidden = !kept; const a = homeCard.querySelector('.txt'), go = D.done.me || D.opened; a.children[0].textContent = kept ? 'Your 2027 diary is in your profile' : go ? 'Your diary is waiting for you' : opening === 'gift' ? 'A New Year gift with your name on it' : 'A 2027 diary with your name on it'; a.children[1].firstChild.textContent = (kept ? 'See what you wrote' : go ? 'Carry on writing' : opening === 'gift' ? 'Open your gift' : 'Open your diary') + ' '; each(['week', 'week2'], e => { e.disabled = !D.people.some(p => p.m && p.d && p.up > .5); }); }
function goTo(id) { if (live) return; for (const p of ['home', 'profile']) $(p).hidden = p !== id; $('nav').hidden = id !== 'home'; state = id; if (id === 'profile') $('profile').scrollTop = 0; topBar(); if (ready) snapHome(); }

// ---------- input ----------
const field = () => $(V.focus) || $('want'), focusOn = id => { faceFields(); $(id).hidden = false; $(id).value = P.get(id); $(id).focus({ preventScroll: true }); };
function refresh() { // the suggestions, the buttons and the page names
  const f = V.focus, list = typing ? chipsFor(f) : [], v = f ? f === 'amt' ? D.amt.replace(/\D/g, '') : clean(P.get(f)) : '', key = f + user, box = $('ideas'); if (box.dataset.key !== key || !list.length) { box.dataset.key = list.length ? key : ''; box.innerHTML = list.map(c => `<button type="button" data-v="${c}">${f === 'amt' ? c === USERS[user][2] ? 'Same as 2026' : rupees(c) : c}</button>`).join(''); box.scrollLeft = 0; } box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === v))); on('ideas', !!list.length);
  const ck = state === 'cookie', last = page === 'send' && !typing, can = ck || (typing ? ['amt', 'health', 'family', ...P.ASK3].includes(f) || !!P.get(f).trim() : ready1() && (last || !!ahead())); $('next').classList.toggle('wide', last); $('next').disabled = !can; $('next').setAttribute('aria-label', last ? 'Print my diary' : typing ? 'Done' : 'Next page'); $('prev').disabled = !behind();
  const n3 = typing ? P.ASK3.indexOf(f) + 1 : 0; $('count').textContent = n3 ? n3 + ' of 3' : $('count').textContent; on('count', !!n3); const add = !ck && !typing && D.people.length < 3 && (page === 'note' || (D.sent && page[0] === 'p')); $('more').hidden = !add; const steps = ['me', 'year', ...(D.people.length ? D.people : [0]).map((_, i) => 'p' + i), ...(D.sent ? [] : ['cookie']), 'note', ...(D.sent ? [] : ['send'])], here = ck ? 'cookie' : page === 'cal' ? 'p' + V.cal : page; $('dots').innerHTML = add || last ? '' : steps.map(q => `<u class="${q === here ? 'on' : ''}"></u>`).join('');
  const t = tabList(); $('tabs').innerHTML = t.map(([k]) => `<button type="button" data-p="${k}" aria-pressed="${k === page}"></button>`).join(''); [...$('tabs').children].forEach((b, i) => b.setAttribute('aria-label', t[i][1]));
}
$('next').onclick = () => {
  if (state === 'cookie') { D.done.cookie = true; Sound.wake(); return turnTo('note'); } if ((state !== 'write' && state !== 'show') || $('next').disabled) return; stopHand();
  if (typing) { const f = V.focus; if (f === 'want') return money() && !D.amt ? focusOn('amt') : plan === 'three' ? document.activeElement.blur() : forward(); if (f === 'amt' && plan !== 'three') return forward(); if (f === 'who') { const p = now(); p.who = clean(p.who); p.up = .51; to(p, { up: 1 }, 760, 'io'); return focusOn('smile'); } const q = P.ASK3.indexOf(f); if (q >= 0 && q < 2) return focusOn(P.ASK3[q + 1]); return document.activeElement.blur(); }
  if (page[0] === 'p' && D.people[+page[1]].up < .5) { const p = now(); p.up = .51; to(p, { up: 1 }, 760, 'io'); return focusOn('smile'); } if (page === 'send') { D.sent = true; return shut(true); } forward();
};
$('prev').onclick = () => { if (state === 'cookie') { const id = run; clear(); state = 'busy'; to(S, { fade: 1 }, 420, 'soft').then(() => id === run && arrive()); return; } if (state === 'write' || state === 'show') lookAt(behind()); }; $('more').onclick = () => { if (state === 'write' || state === 'show') { D.done[page] = true; another(); } };
let hand = 0, rest1 = null; const stopHand = () => { hand++; if (rest1) { const [id, text] = rest1; rest1 = null; $(id).value = text; take(id); } }; // going on before a suggestion is fully written fills in the rest
function writeOut(id, text) { // a suggestion is written out letter by letter
  rest1 = null; const me = ++hand, t0 = performance.now(), ms = calm ? 0 : 20 / Math.max(1, window.SPEED); rest1 = [id, text]; const go = () => { if (me !== hand) return; if (V.focus !== id) return stopHand(); const n = ms ? Math.min(text.length, 1 + Math.floor((performance.now() - t0) / ms)) : text.length; if (n === text.length) rest1 = null; $(id).value = text.slice(0, n); take(id); if (n < text.length) requestAnimationFrame(go); }; go();
}
$('ideas').onclick = e => { const b = e.target.closest('button'), f = V.focus; if (!b || !f) return; const v = b.getAttribute('aria-pressed') === 'true' ? '' : b.dataset.v; if (!v) { hand++; rest1 = null; $(f).value = ''; return take(f); } writeOut(f, f === 'amt' ? '₹' + Number(v).toLocaleString('en-IN') : v); };
function take(id) { // reads a field, tidies it and keeps the page in step
  const f = P.F[id], el = $(id); let v = el.value.replace(/\n/g, ' '); if (id === 'amt') { v = v.replace(/\D/g, '').replace(/^0+/, '').slice(0, 9); v = v ? '₹' + Number(v).toLocaleString('en-IN') : ''; } if (v !== el.value) el.value = v; const was = P.rows(id), had = V.want1; P.set(id, v); if (f.rows > 1) while (el.scrollHeight > f.lh * f.rows + 6 && el.value) { el.value = el.value.slice(0, -1); P.set(id, el.value); }
  if (id === 'want') { const m = money(); if (m !== !!had) { V.want1 = m; to(V, { goal: m ? 1 : 0 }, 420, 'io'); if (!m) { D.amt = ''; $('amt').value = ''; } } } nudge = nudge > .5 ? -1 : 1; Sound.scribble(); refresh(); if (P.rows(id) !== was || id === 'want') settle(260); keep();
}
for (const [id, f] of Object.entries(P.F)) { const el = document.createElement(f.rows > 1 ? 'textarea' : 'input'); Object.assign(el, { id, maxLength: f.max, autocomplete: 'off', spellcheck: false, placeholder: f.tip || f.ph }); el.setAttribute('aria-label', f.label); if (f.num) el.inputMode = 'numeric'; el.enterKeyHint = 'done'; Object.assign(el.style, { left: f.x + 'px', width: f.w + 'px', height: f.lh * f.rows + 'px', font: P.font(f), lineHeight: f.lh + 'px' });
  el.oninput = () => take(id); el.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('next').click(); } else stopHand(); }; el.addEventListener('pointerdown', () => { if (touch && document.activeElement === el && !typing) el.onfocus(); });
  el.onfocus = () => { if (state !== 'write') return; el.value = P.get(id); V.want1 = money(); if (typing && V.focus && V.focus !== id && (P.PF.includes(id) || id === 'health' || id === 'family')) { V.sw = 0; to(V, { sw: 1 }, 420, 'soft', 60); } else V.sw = 1; V.focus = id; typing = true; const t = target(); if (L.t < .05) { L.ty = t.L.ty; L.fy = t.L.fy; } caps = !el.value; layer = 'abc'; keys(f.num ? 'num' : 'abc'); refresh(); titles(); settle(); on('tabs', false); }; el.onblur = () => setTimeout(() => { if (IDS.includes(document.activeElement?.id) || !typing) return; keys(null); scrollTo(0, 0); typing = false; if (state === 'write') { faceFields(); refresh(); settle(); titles(); on('tabs', true); to({}, {}, 440).then(() => { if (!typing) V.focus = ''; }); } else V.focus = ''; }, 30); sheet.append(el); }
for (const [id, x, y, w, h, t] of [['shot', 158, 12, 78, 94, 'Update the photo'], ['rename', 26, 28, 200, 50, 'Change the name']]) { const b = document.createElement('button'); b.type = 'button'; b.id = id; b.setAttribute('aria-label', t); Object.assign(b.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); sheet.append(b); }
for (const [id, x, y, w, h, me, day] of [['dMe', 188, 188, 42, 54, 1, 1], ['mMe', 140, 188, 48, 54, 1, 0], ['dHer', 118, 256, 46, 62, 0, 1], ['mHer', 164, 256, 60, 62, 0, 0]]) { // the phone's own pickers for the day and the month
  const s = document.createElement('select'); s.id = id; s.setAttribute('aria-label', (me ? 'My birthday, ' : 'Their birthday, ') + (day ? 'day' : 'month')); s.innerHTML = `<option value="0">${day ? 'Day' : 'Month'}</option>` + (day ? Array.from({ length: 31 }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`) : P.MON.map((m, i) => `<option value="${i + 1}">${m}</option>`)).join(''); Object.assign(s.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); sheet.append(s);
  s.onfocus = s.onpointerdown = () => { s.value = me ? day ? D.bd : D.bm : now()?.[day ? 'd' : 'm'] || 0; }; s.onchange = () => { const v = +s.value; if (me) { if (v) D[day ? 'bd' : 'bm'] = v; D.bd = Math.min(D.bd, P.LEN[D.bm - 1]); } else { const p = now(); p[day ? 'd' : 'm'] = v; if (p.m) p.d = Math.min(p.d, P.LEN[p.m - 1]); if (dated(p) && page === 'cal') { faceFields(); titles(); if (V.show < 1) to(V, { show: 1 }, 2300, 'io', 100); } } Sound.scribble(3); refresh(); keep(); }; }
$('rename').onclick = () => { const p = now(); if (state !== 'write' || !p) return; to(p, { up: 0 }, 420, 'io'); p.up = .49; focusOn('who'); };
$('shot').onclick = () => $('photo').click(); $('photo').onchange = e => { const f = e.target.files[0]; if (!f) return; const i = new Image(); i.onload = () => { D.photo = i; }; i.src = URL.createObjectURL(f); e.target.value = ''; };
for (const id of ['ideas', 'cta']) $(id).onmousedown = e => { if (typing) e.preventDefault(); }; // tapping these keeps the keyboard where it is
$('tabs').onclick = e => { const b = e.target.closest('button'); if (b) lookAt(b.dataset.p); }; $('close').onclick = close; homeCard.onclick = () => kept ? goTo('profile') : open(homeCard); profileCard.onclick = () => open(profileCard); $('toProfile').onclick = () => goTo('profile'); $('toHome').onclick = () => goTo('home'); flow.addEventListener('click', e => { if (skip && !e.target.closest('button')) skip(); });
let sx = null, sy = 0, bx = null; flow.addEventListener('pointerdown', e => { sx = (state === 'show' || state === 'write') && !typing && !e.target.closest('#cta,#tabs,#close,#sound,select') ? e.clientX : null; sy = e.clientY; bx = null; });
flow.addEventListener('pointermove', e => { if (sx === null || !pair() || !near1) return; const d = (e.clientX - sx) / k; if (bx === null) { if (Math.abs(d) < 8 || Math.abs(d) < Math.abs(e.clientY - sy) / k) return; halt(B); bx = B.x - d; } const [l, r] = panTo(B.s), x = bx + d; B.x = x > l ? l + (x - l) * .25 : x < r ? r + (x - r) * .25 : x; X.render(clock); }); // close up, the note slides from one page to the other
addEventListener('pointercancel', () => { if (bx !== null) settle(300); sx = bx = null; });
addEventListener('pointerup', e => { if (sx === null) return; const d = e.clientX - sx, r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / k, inside = Math.abs((e.clientY - r.top) / k - (H / 2 - B.fy)) < BH / 2 * B.s, spine = 180 + B.x - BW / 2 * B.s; sx = null;
  if (bx !== null) { bx = null; return Math.abs(d) / k > 46 ? nearer(true, d < 0 ? 1 : 0) : settle(300); } if (pair() && !near1 && Math.abs(d) < 8 && inside && !e.target.closest('button')) return nearer(true, x > spine ? 1 : 0);
  if (Math.abs(d) < 8 && pair() && near1) return nearer(false); if (Math.abs(d) > 44 && Math.abs(d) > Math.abs(e.clientY - sy) * 1.4) d < 0 ? ready1() && page !== 'send' && forward() : lookAt(behind()); else if (Math.abs(d) < 8 && inside && x < spine) lookAt(behind()); }); // swipe to turn the page, or tap the part of the page that peeks in

// ---------- options beside the phone ----------
function panel() { for (const [ids, v] of [[['user', 'user2'], user], [['opening', 'dOpening'], opening], [['pencil', 'dPencil'], pencil], [['plan', 'dPlan'], plan], [['dSound'], +Sound.on], [['dName'], D.name]]) each(ids, e => { e.value = v; }); $('sound').setAttribute('aria-pressed', Sound.on); }
function reset() { still(); keys(null); document.activeElement?.blur(); for (const q in D) delete D[q]; Object.assign(D, fresh(), named ? { name: named } : {}); $('debug').hidden = true; idea.rename(); kept = typing = near1 = false; page = 'me'; Object.assign(V, { own: 0, foil: 0, goal: 0, msg: 0, show: 0, at: 0, cal: 0, focus: '' }); L.t = 0; S.fade = clip.sky = 1; for (const id of IDS) $(id).value = P.get(id); fillCards(); panel(); goTo('home'); $('home').scrollTop = 0; reveal(); snapHome(); keep(); }
function reveal() { const h = $('home'), c = rectOf(homeCard); h.scrollTop += Math.max(0, c.y + c.h - (H - 92)); }
function week() { if (live || !D.people.some(p => p.m && p.d && p.up > .5)) return; kept = true; D.soon = true; fillCards(); goTo('profile'); } // jumps to a week before the birthday that was added
each(['user', 'user2'], s => { s.innerHTML = USERS.map((u, i) => `<option value="${i}">${i + 1}. ${u[0]}</option>`).join(''); s.onchange = () => { user = +s.value; reset(); }; }); const pencil1 = v => { pencil = v; panel(); keep(); }; each(['pencil', 'dPencil'], s => { s.onchange = () => pencil1(s.value); }); // rest: it lies on an empty page and goes away when typing starts
let named = ''; const open1 = v => { opening = v; reset(); }; const shape = () => { V.plan = plan; P.shape(); const f = P.F.want, el = $('want'); el.maxLength = f.max; Object.assign(el.style, { height: f.lh * f.rows + 'px', font: P.font(f), lineHeight: f.lh + 'px' }); }; each(['plan', 'dPlan'], s => { s.onchange = () => { plan = s.value; shape(); reset(); }; }); each(['opening', 'dOpening'], s => { s.onchange = () => open1(s.value); }); $('dSound').onchange = e => { Sound.on = e.target.value === '1'; panel(); };
const debug = yes => { $('debug').hidden = !yes; if (yes) { panel(); fillCards(); $('debugX').focus({ preventScroll: true }); } else $('toDebug').focus({ preventScroll: true }); }; $('toDebug').onclick = () => debug(true); $('debugX').onclick = () => debug(false); $('debug').onclick = e => { if (e.target.id === 'debug') debug(false); }; addEventListener('keydown', e => { if (e.key === 'Escape' && !$('debug').hidden) debug(false); });
$('dName').onchange = e => { named = clean(e.target.value); reset(); }; $('dName').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); }; // a new name starts the diary again, as it is pressed on the cover and written on the gift
$('sound').onclick = () => { Sound.on = !Sound.on; panel(); Sound.wake(); if (Sound.on) Sound.scribble(3); };
let landed = 0, wrote = 0; function sounds() { // the letters pressed on the cover and the details that write themselves are heard too
  const n = P.first().length + 4, f = V.foil <= 0 || V.foil >= 1 ? 0 : Math.floor(V.foil * (n + 3) - .8); if (f > landed && f <= n) Sound.press(); landed = f; const w = V.own > 0 && V.own < 1 && page === 'me' ? Math.floor(V.own * 34) : 0; if (w > wrote && (V.own * 4.4) % 1 < .8) Sound.scribble(); wrote = w; }
each(['week', 'week2'], b => { b.onclick = week; }); each(['restart', 'restart2'], b => { b.onclick = reset; });
function version(black) { still(); $('debug').hidden = true; state = $('home').hidden ? 'profile' : 'home'; let f = $('other'); if (black && !f) { f = document.createElement('iframe'); f.id = 'other'; f.title = 'Black diary, the earlier version'; f.src = 'black.html'; document.body.append(f); } if (f) f.hidden = !black; if (!black) { layout(); snapHome(); } } each(['ver', 'ver2'], b => { b.onclick = () => version(true); }); addEventListener('message', e => { if (e.data === 'green-diary') version(false); });

// ---------- the keyboards from the design system, drawn on computers ----------
let caps = true, layer = 'abc';
const WORDS = 'and buy build car children emergency every family finish first for fund gold holiday home invest loan money month more my new off parents pay retirement salary save spend start steady stop the to trip wedding with year'.split(' ');
function guess() { // three words that fit what is being typed
  const w = field().value.slice(0, field().selectionStart).split(/\s/).pop(), low = w.toLowerCase(), hit = low ? WORDS.filter(x => x.startsWith(low) && x !== low) : [], rest = !field().value.trim() ? ['save', 'spend', 'start'] : ['for', 'my', 'and', 'to'];
  return [...hit, ...rest.filter(x => x !== low && !hit.includes(x))].slice(0, 3).map(x => (low ? w[0] !== low[0] : caps) ? x[0].toUpperCase() + x.slice(1) : x);
}
function bar() { const b = $('keys').querySelector('.sug'); if (b) b.innerHTML = guess().map(w => `<button type="button" tabindex="-1" data-w="${w}">${w}</button>`).join('<i></i>'); }
function keys(kind) {
  const K = $('keys'); if (!kind || touch) { K.classList.remove('on'); return; }
  const icon = n => `<img src="k-${n}.svg" alt="" draggable="false">`, key = (v, c = '', l = v) => `<button type="button" tabindex="-1" data-k="${v}" class="${c}">${l}</button>`, row = (s, c = '') => `<div class="${c}">${[...s].map(q => key(caps && layer === 'abc' ? q.toUpperCase() : q)).join('')}</div>`;
  if (kind === 'num') { K.className = 'on num'; K.innerHTML = ['123', '456', '789'].map(r => row(r)).join('') + `<div>${key('Clear', 'clear')}${key('0')}${key('del', '', icon('back'))}</div>`; return; }
  const abc = layer === 'abc', end = `<div class="r4">${key('layer', 'g', abc ? '123' : 'ABC')}${key(' ', 'sp', 'space')}${key('Go', 'g')}</div>`, del = key('del', 'g ic', icon('del'));
  K.className = 'on abc'; K.innerHTML = '<div class="sug"></div>' + (abc ? row('qwertyuiop') + row('asdfghjkl', 'r2') + `<div class="r3">${key('caps', (caps ? '' : 'g ') + 'ic', icon('shift'))}${row('zxcvbnm')}${del}</div>` : row('1234567890') + row('-/:;()₹@"%') + `<div class="r3"><b></b>${row(".,?!'")}${del}</div>`) + end + `<div class="foot">${icon('emoji')}${icon('mic')}<i></i></div>`; bar();
}
$('keys').onpointerdown = e => {
  e.preventDefault(); const b = e.target.closest('button'), f = document.activeElement; if (!b || !IDS.includes(f?.id)) return; let q = b.dataset.k; 
  if (q === 'Go') return $('next').click(); if (q === 'caps') { caps = !caps; return keys('abc'); } if (q === 'layer') { layer = layer === 'abc' ? '123' : 'abc'; return keys('abc'); }
  let a = f.selectionStart; const z = f.selectionEnd; if (b.dataset.w) { a = f.value.slice(0, a).search(/\S*$/); q = b.dataset.w + ' '; }
  if (q === 'Clear') f.value = ''; else if (q === 'del') f.setRangeText('', a === z ? Math.max(0, a - 1) : a, z, 'end'); else if (f.value.length - (z - a) + q.length <= P.F[f.id].max + 4) f.setRangeText(q, a, z, 'end');
  f.dispatchEvent(new Event('input')); if (!P.F[f.id].num) { const c = !f.value; if (c !== caps || (q === ' ' && layer !== 'abc')) { caps = c; if (q === ' ') layer = 'abc'; keys('abc'); } }
};
for (const id of IDS) $(id).addEventListener('input', bar);
const now1 = () => ({ green: 1, d: { ...D, photo: null }, user, kept, named, opening, pencil, plan }), keep = () => { window.claude?.hot?.snapshot?.(now1); if (SITE) try { localStorage.setItem('stable-diary', JSON.stringify(now1())); } catch {} }; // what was written is still there after the page is closed or updated
const fonts = Promise.all(['500 21px Denton', '400 82px "Great Vibes"', '500 23px Caveat', '400 13px "Circular Std"', '500 22px "Circular Std"'].map(f => document.fonts.load(f, 'Ag₹'))).catch(() => {});
async function boot(d) {
  if (d?.green && Array.isArray(d.d?.people)) { user = USERS[d.user] ? d.user : 7; named = d.named || ''; opening = d.opening === 'cover' ? 'cover' : 'gift'; pencil = ['on', 'off'].includes(d.pencil) ? d.pencil : 'rest'; plan = d.plan === 'three' ? 'three' : 'one'; Object.assign(D, d.d, { photo: null }); kept = !!d.kept; for (const p of D.people) { p.smile ??= ''; p.memory ??= ''; } for (const p of D.people) p.up = p.up > .5 ? 1 : 0; V.foil = D.opened ? 1 : 0; V.own = D.done.me ? 1 : 0; tidy(); }
  X.init($('gl')); await fonts; shape(); paint(); await X.use(idea); ready = true; layout(); fillCards(); panel(); goTo('home'); reveal(); snapHome(); addEventListener('resize', layout); window.visualViewport?.addEventListener('resize', () => { if (typing && touch) settle(200); }); window.ready = true;
}
if (SITE) { let d; try { d = JSON.parse(localStorage.getItem('stable-diary')); } catch {} boot(d); } else window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);
}
