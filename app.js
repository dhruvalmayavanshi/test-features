{
const $ = id => document.getElementById(id), X = Scene3D, S = X.S, frame = $('frame'), stage = $('stage'), flow = $('flow'), sheet = $('sheet');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, touch = matchMedia('(pointer:coarse)').matches, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), BW = 252, BH = 352;
// state: home, profile, intro, write (the first page), show (looking through the diary), cookie, busy, land. page: 0 about me, 1 my 2027, 4 the founders' note, 2 long game, 3 birthday
const ORDER = [0, 1, 4, 2, 3], pair = () => page === 0 || page === 4; // how the pages follow one another, and the two that are read as a spread
let W = 360, H = 780, k = 1, state = 'home', page = 1, saved = false, kept = false, run = 0, live = false, skip = null, typing = false, small = false, cap = 2.4, slow = 0, ratio = 2; window.SPEED = calm ? 40 : 1;

// ---------- who is looking, and what they are offered ----------
const FUND = 'Build an emergency fund', SPEND = 'Save before I spend', PAY = 'Save a little every payday', BACK = 'Get back to saving every month', EVERY = 'Save every month without missing one', WAY = 'Try one new way to invest', FIRST = 'Make my first investment';
const USERS = [ // name, three suggestions, invested with us in 2026, products held. Sample values
  ['Never invested', [FIRST, PAY, FUND], 0, 0], ['Holds nothing, invested in 2026', [BACK, SPEND, FUND], 60000, 0], ['Holds nothing, older', [BACK, SPEND, FUND], 0, 0], ['Holds under ₹10,000 in total', [PAY, SPEND, FUND], 9600, 1],
  ['Holds ₹10,000 or more, no payment in the last 180 days', [BACK, FUND, WAY], 48000, 2], ['Holds ₹10 lakh or more', [EVERY, SPEND, WAY], 1500000, 3], ['Only FDs, only bonds, only gold or silver, or 70% to 99% in one product', [EVERY, FUND, WAY], 240000, 1], ['Balanced: no product at 70%', [EVERY, SPEND, FUND], 420000, 4]];
let user = 7, hasLong = 1, bday = 'later'; const rupees = n => '₹' + n.toLocaleString('en-IN'), round = n => { const s = Math.max(100, 10 ** (String(Math.round(n)).length - 2)); return Math.ceil(n / s) * s; }, clean = t => t.trim().replace(/\s+/g, ' ');
const D = { name: 'Dhruval', kin: '', phone: '', address: '', photo: null, wealth: '', amt: '', health: '', family: '', dream: '', when: '', letter: '', date: null, day: 0, cookie: -1, wrote: null, opened: false };
const L = { ty: 20, ta: 1, y0: 60, y1: 150, y2: 230, a0: 1, a1: 1, a2: 1, am: 1, nt: 0, sp: 1, dt: 24, d0: 0, d1: 0, d2: 0, b0: 1, b1: 1, b2: 1 }, V = { page: 1, own: 0, me: 1, let: 0, msg: 0, focus: '', done: false, note: '', env: 0 }, PARTS3 = ['wealth', 'health', 'family'], Z = { on: false, side: 1 }; // Z is the close view of About me: side 0 is the photo page, 1 the note page
const chipsFor = id => id === 'wealth' ? USERS[user][1] : id === 'health' ? ['Walk every morning', 'Sleep 7 hours a night', 'Get a full health check-up'] : id === 'family' ? ['Eat dinner together', 'Call my parents every week', 'Take one trip together'] : id === 'amt' ? (p => p ? [p, round(p * 1.1), round(p * 1.25)] : [10000, 25000, 50000])(USERS[user][2]) : [];
const COOKIES = ['See today with new eyes', 'Small steps still move you forward', 'Today’s problem is smaller than it looks', 'Someone is glad you called', 'Rest is part of the plan too', 'What you start today will feel easy by March', 'You have come further than you think'];

// ---------- layout ----------
function layout() {
  const vw = innerWidth, vh = innerHeight, framed = vw > 520; document.body.classList.toggle('framed', framed);
  if (framed) { H = 844; k = Math.floor(W * Math.min(1, (vh - 40) / H)) / W; } else { if (typing && touch) { if (vh < H * k * .85) { small = true; settle(160); return; } if (small) { small = false; document.activeElement?.blur(); } } k = vw / W; H = Math.ceil(Math.max(560, vh / k)); }
  frame.style.width = W * k + 'px'; frame.style.height = Math.floor(H * k) + 'px'; stage.style.height = H + 'px'; flow.classList.toggle('short', H < 700); stage.style.transform = `scale(${k})`; ratio = Math.min(cap, Math.max(1.5, (devicePixelRatio || 1) * k)); X.size(W, H, ratio);
  if (state === 'write' || state === 'show') { halt(B); const t = target(); Object.assign(B, t.B); Object.assign(L, t.L); Object.assign(U, t.U); place(); } if (!live && ready) snapHome();
}
const yOf = y => H / 2 - y, rectOf = el => { const a = el.getBoundingClientRect(), b = stage.getBoundingClientRect(); return { x: (a.left - b.left) / k, y: (a.top - b.top) / k, w: a.width / k, h: a.height / k, strip: el.classList.contains('strip') }; };
const hero = max => { const text = 100, gap = 30, h = Math.min(max, H - 88 - 36 - text - gap), top = Math.max(88, (H - text - gap - h) / 2); return { top, h, mid: top + text + gap + h / 2 }; };
const fin = max => { const text = 63, gap = 32, h = Math.min(max, H - 96 - text - gap), top = Math.max(56, (H - text - gap - h) / 2); return { top, h, mid: top + h / 2, words: top + h + gap }; };
function snap(card) { // the banner picture is a cut-out of the live 3D frame, so the hand-over is exact
  if (!X.ok) return; const r = rectOf(card), src = $('gl'), q = src.width / W, c = document.createElement('canvas'); c.width = r.w * q; c.height = r.h * q;
  c.getContext('2d').drawImage(src, r.x * q, r.y * q, r.w * q, r.h * q, 0, 0, c.width, c.height); card.querySelector('.shot').src = c.toDataURL('image/png');
}
function snapHome() { for (const id of ['home', 'profile']) { if ($(id).hidden || (id === 'profile' && !kept)) continue; const card = $(id + 'Card'); S.fade = 1; paint(); idea.dock(rectOf(card), saved); X.sharp(4); X.render(); snap(card); X.sharp(ratio); card.querySelector('.shot').style.opacity = 1; } }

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
  fete.draw(d); applyClip(); const fresh = paint(); if (state === 'write' || state === 'show' || state === 'busy') { place(); if (touch) for (const q of [document.documentElement, document.body, frame, stage, flow]) if (q.scrollTop || q.scrollLeft) q.scrollTop = q.scrollLeft = 0; } // the browser must not pan the page away
  if ((state !== 'write' && state !== 'show') || moving || fresh) X.render(clock);
  slow = raw > 30 ? slow + 1 : Math.max(0, slow - 1); if (slow > 25 && cap > 1.5) { cap = 1.5; slow = 0; layout(); X.render(clock); } // smoother on older phones
}
function start() { if (!live) { live = true; last = 0; requestAnimationFrame(tick); } }
const clip = { t: 0, r: 0, b: 0, l: 0, q: 14, sky: 1 }, FULL = { t: 0, r: 0, b: 0, l: 0, q: 0 }, crop = { b: 0 }, clipTo = r => ({ t: r.y, l: r.x, r: W - r.x - r.w, b: H - r.y - r.h, q: 14 });
function applyClip() { $('gl').style.clipPath = crop.b > .5 ? `inset(0 0 ${crop.b}px 0)` : ''; const c = clip, n = live && c.sky > .5 && c.t < 24; flow.style.clipPath = c.t || c.l || c.r || c.b ? `inset(${c.t}px ${c.r}px ${c.b}px ${c.l}px round ${c.q}px)` : 'none'; $('sky').style.opacity = c.sky; stage.classList.toggle('night', n); document.body.classList.toggle('dark', n); }
const on = (id, yes) => $(id).classList.toggle('on', yes);


// ---------- the open book ----------
function lines(g, text, w0, indent = 0) { // same wrapping as the text field
  const out = []; for (const para of text.split('\n')) { let line = ''; let w = w0 - indent; for (const word of para.split(/(?<= )/)) { if (g.measureText((line + word).trimEnd()).width > w && line) { out.push(line); line = ''; w = w0; } let rest = word; while (g.measureText(rest.trimEnd()).width > w) { let n = rest.length; while (g.measureText(rest.slice(0, n)).width > w) n--; out.push(rest.slice(0, n)); rest = rest.slice(n); w = w0; } line += rest; } out.push(line); } return out;
}
let P = null; const idea = Book(X, { hero, fin, to, wait, yOf, sky: () => clip.sky, wrapped: () => !D.opened, name: () => D.name.trim(), reveal: () => to(clip, { sky: 0 }, 620, 'soft'), draw: new Proxy({}, { get: (_, n) => P.draw[n] }) }), B = idea.sheet, U = { end: 780, flat: 0, cut: 0, v: 0, vh: 90, c: 124 }; P = Pages(D, L, V, idea.type, lines); const IDS = Object.keys(P.F); let ready = false;
const seen = []; function paint() { // a page is drawn again only when something on it has changed
  const p = USERS[user][2]; V.note = p ? `You invested ${rupees(p)} in 2026` : ''; const f = V.focus, side = P.F[f]?.side, keys = [[D.name, D.photo?.src, P.F[f]?.p === 0 && !side && f, V.me.toFixed(2)], [...Object.values(L), D.wealth, D.amt, D.health, D.family, D.when, user, V.done, D.wrote ?? D.day, P.F[f]?.p === 1 && f], [D.name, V.let.toFixed(3), D.letter, D.dream, D.when, P.F[f]?.p === 2 && f], [D.date, D.day, V.env, D.name], [V.msg.toFixed(3)], [0], [V.page = page], [D.name, V.own.toFixed(2)], [0], [L.dt, L.d0, L.d1, L.d2, L.b0, L.b1, L.b2, D.kin, D.phone, D.address, side && f, V.me.toFixed(2)], [0], [V.msg.toFixed(3), D.name]].map(q => q.join('|')); let any = false; keys.forEach((q, n) => { if (q !== seen[n]) { seen[n] = q; idea.paint(n); any = true; } }); return any;
}
const BIG = 1.18, from0 = s => Math.max(24, 350 - 276 * s) + BW / 2 * s - 180, panTo = s => [BW * s - 18, from0(s)]; // BIG fills the width, tabs included. from0 keeps at least 24 of the left page in view, and the tabs 10 from the edge
// panTo: where the book sits when the left or the right page fills the screen
function target() { // where the book, the words on the first page and the screen around them go next
  if (typing && V.focus) {
    const f = P.F[V.focus], end = !touch ? H - (f.num ? 216 : 335) : small ? Math.max(300, innerHeight / k) : 384, c = chipsFor(V.focus).length ? 124 : 82, low = end - c, s = V.focus === 'amt' ? 1.08 : 1.14, base = low - BH * s, from = Math.max(66, base), top = f.p !== 1 && !f.side ? clamp((from + low) / 2 - (P.yOf(V.focus) + 10) * s, base, Math.max(base, 66)) : base;
    return { B: { tabs: 0, x: f.p === 0 && !f.side ? BW * s - 18 : 48 + BW / 2 * s - 180, s, fy: yOf(top + BH * s / 2) }, L: f.p === 1 ? P.typing(V.focus, low, top, s) : f.side ? P.aboutTyping(V.focus, low, top, s) : P.full(), U: { end, v: 1, flat: f.p === 1 || f.side ? 0 : 1, cut: f.p !== 1 && top + BH * s > low + 1 ? H - low : 0, vh: top >= 62 ? 56 : f.p === 1 || f.side ? 82 : 108, c } };
  }
  if (state === 'show' && pair() && Z.on) { const s = Math.min(BIG, (H - 246) / BH); return { B: { tabs: 1, s, fy: yOf((134 + H - 112) / 2), x: panTo(s)[Z.side] }, L: P.full(), U: { end: H, v: 0, flat: 0, cut: 0, vh: 90, c: 124 } }; }
  const show = state === 'show', all = show && pair(), a = 134, b = H - 112, s = all ? .655 : Math.min(BIG, (b - a) / BH), mid = (a + b) / 2 - (all ? 10 : 0); // looking through it leaves room on the right for the tabs
  return { B: { tabs: 1, s, fy: yOf(mid), x: all ? 6 + BW * 1.5 * s - 180 : from0(s) }, L: P.full(), U: { end: H, v: 0, flat: 0, cut: 0, vh: 90, c: 124 } };
}
function place() { // the live text fields and the controls follow the book
  const left = page === 0, x = 180 + B.x - BW / 2 * B.s - (left ? BW * B.s : 0), y = H / 2 - B.fy - BH / 2 * B.s; sheet.style.transform = `translate(${x}px,${y}px) scale(${B.s})`; for (const id of ['wealth', 'amt', 'health', 'family', 'kin', 'phone', 'address']) $(id).style.top = P.yOf(id) + 'px'; $('amt').style.pointerEvents = L.am > .5 ? '' : 'none';
  $('head').style.top = Math.max(y - (state === 'show' && pair() && !Z.on ? 84 : page === 2 && state !== 'write' ? 102 : state === 'write' ? 60 : 76), 50) + 'px'; $('cta').style.top = U.end - (typing ? 58 : 74) + 'px'; $('ideas').style.top = U.end - (typing ? 104 : 124) + 'px'; tabsAt(y); const v = $('veil').style, w = $('veil2').style; v.opacity = U.v; w.opacity = U.v * (1 - U.flat); crop.b = U.cut; /* About me and the letter end in a clean edge above the button */ v.height = U.vh + 'px'; w.top = U.end - U.c + 'px';
}
function tabsAt(y) { const s = B.s, x = 180 + B.x + BW / 2 * s; for (const b of $('tabs').children) { const i = P.TABS.findIndex(t => t[0] === +b.dataset.p); Object.assign(b.style, { left: x - 10 + 'px', top: y + (P.TAB.top + i * (P.TAB.h + P.TAB.gap)) * s + 'px', height: (P.TAB.h + P.TAB.gap) * s + 'px' }); } } // the buttons lie over the painted tabs
function settle(ms = 460) { const t = target(); halt(B); halt(L); halt(U); to(B, t.B, ms, 'io'); to(L, t.L, ms, 'io'); to(U, t.U, ms, 'io'); flow.classList.toggle('tight', typing); }
function faceFields() { const on = state === 'write' ? 1 : page; for (const el of sheet.children) el.hidden = +el.dataset.p !== on || (on === 2 && (el.id === 'open') === (V.let > .5)); } // only the page in view can be tapped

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
const homeCard = $('homeCard'), profileCard = $('profileCard'), PARTS = ['untie', 'sheet', 'cta', 'head', 'done', 'intro', 'ideas', 'tabs', 'cookie'], clear = () => { PARTS.forEach(i => on(i, false)); flow.classList.remove('tight'); };
function heading(title, sub) { $('head').innerHTML = title + (sub ? `<small>${sub}</small>` : ''); on('head', true); }
const cookieDue = () => kept && D.cookie !== D.day;
async function open(card) {
  if (live || !ready) return; const again = card === profileCard; unveil(); fete.a = 0; fete.draw(1); run++; state = 'intro'; typing = false; V.focus = ''; V.env = V.own = V.let = 0; V.msg = saved ? 1 : 0; Z.on = false; page = 1; Object.assign(L, P.full()); paint(); const r = rectOf(card); U.cut = 0; crop.b = r.strip ? H - r.y - r.h : 0; if (crop.b) to(crop, { b: 0 }, 620, 'io'); S.fade = 1; idea.dock(r, saved); Object.assign(clip, clipTo(r), { sky: 0 }); applyClip(); X.render(); $('intro').style.top = hero(idea.tall).top + 'px';
  flow.hidden = false; card.querySelector('.shot').style.opacity = 0; start(); $('close').style.opacity = 1; topBar(); to(clip, { sky: 1 }, 260, 'soft'); to(clip, FULL, 680, 'io', 60); idea.rise();
  if (!again) { if (!D.opened) await unbox(); else { intro('This year deserves its own diary', 'Write down what matters to you in 2027'); await wait(520); on('intro', true); await Promise.race([hold(2100), new Promise(f => skip = f)]); skip = null; on('intro', false); } state = 'write'; const t = target().B; state = 'intro'; halt(B); to(B, { light: 1 }, 500, 'soft'); await idea.unwrap(t, .72); await own(true); return write(); }
  await wait(900); if (cookieDue()) await cookie(); state = 'show'; const t = target().B; state = 'intro'; halt(B); to(B, { light: 1 }, 500, 'soft'); await idea.unwrap(t, 1); await own(false); show(1);
}
const intro = (t, s) => { const rise = (q, n) => q.split(' ').map((w, i) => `<span style="transition-delay:${(n + i) * 38}ms">${w}</span>`).join(' '); $('intro').innerHTML = rise(t, 0) + ` <small>${rise(s, t.split(' ').length)}</small>`; };
async function unbox() { // the first time, the diary comes gift wrapped. The ribbon follows the finger, and past halfway it comes undone. A tap pulls it too
  const id = run, g = idea.gift, b = $('untie'); intro('A gift for your 2027', 'Pull the ribbon to open it'); await wait(560); on('intro', true); await wait(500); to(g, { hint: 1 }, 700, 'soft'); state = 'gift'; const q = hero(idea.tall); Object.assign(b.style, { top: q.mid - q.h * .56 + 'px', height: q.h * 1.12 + 'px' }); on('untie', true);
  await new Promise(done => { let from = null, moved = 0; const free = () => { b.onpointerdown = b.onpointermove = b.onpointerup = b.onpointercancel = b.onclick = null; on('untie', false); done(); };
    b.onpointerdown = e => { from = [e.clientX, e.clientY]; moved = 0; b.setPointerCapture?.(e.pointerId); halt(g); to(g, { hint: 0 }, 160, 'soft'); };
    b.onpointermove = e => { if (!from) return; const dx = (e.clientX - from[0]) / k, dy = (e.clientY - from[1]) / k; moved = Math.hypot(dx, dy); g.pull = clamp(moved / 150, 0, 1); g.lean = clamp(dx / 190, -.6, .6); if (g.pull >= 1) free(); };
    b.onpointerup = b.onpointercancel = () => { if (!from) return; from = null; if (moved > 70) free(); else if (moved > 8) { to(g, { pull: 0, lean: 0 }, 420, 'back'); to(g, { hint: 1 }, 700, 'soft', 500); } };
    b.onclick = () => { if (moved > 8) return; to(g, { pull: 1 }, 620, 'io').then(free); }; });
  if (id !== run) return new Promise(() => {}); state = 'intro'; D.opened = true; fillCards(); keep(); on('intro', false); await idea.unpack();
}
async function own(first) { // the first page says whose diary it is, the name is written, and the page turns by itself. A tap turns it sooner
  const id = run; to(V, { own: 1 }, 1000, 'soft', 160); await Promise.race([hold(first ? 2500 : 1500), new Promise(f => skip = f)]); if (id !== run) return new Promise(() => {}); skip = null; to(B, { fa: first ? .69 : 1 }, 1250, 'io', 150); await to(B, { f0: first ? .7 : 1 }, 1250, 'io'); await wait(160);
}
async function cookie() { // one a day, before the diary opens
  const id = run; state = 'cookie'; $('slip').firstChild.textContent = COOKIES[D.day % COOKIES.length]; $('slip').lastChild.textContent = P.nice(P.today()); $('cookie').classList.remove('crack'); to(S, { fade: .0 }, 420, 'soft'); await wait(260); on('cookie', true); $('head').style.top = H / 2 - 210 + 'px'; heading('Today’s cookie', 'Tap to open it');
  await new Promise(f => $('cookie').onclick = f); if (id !== run) return new Promise(() => {}); $('cookie').onclick = null; D.cookie = D.day; fillCards(); keep(); on('head', false); $('cookie').classList.add('crack'); await hold(1100); $('cta').style.top = H - 74 + 'px'; say('next', 'Open my diary'); $('next').setAttribute('aria-disabled', 'false'); on('cta', true); await new Promise(f => go1 = f); go1 = null; on('cta', false); on('cookie', false); to(S, { fade: 1 }, 420, 'soft'); await wait(300);
}
let go1 = null;
function write() { state = 'write'; page = 1; clear(); faceFields(); halt(B); halt(L); halt(U); const t = target(), out = B.tabs; Object.assign(B, t.B, { tabs: out }); Object.assign(L, t.L); Object.assign(U, t.U); to(B, { tabs: 1 }, 560, 'out'); place(); on('sheet', true); on('tabs', true); on('cta', true); heading('What do you want from 2027?'); refresh(); }
function show(p) { state = 'show'; page = p; faceFields(); place(); on('sheet', p !== null); on('tabs', true); on('cta', true); refresh(); titles(); if (p === 0 && V.me < 1) to(V, { me: 1 }, 1500, 'soft'); if (p === 4 && V.msg < 1) to(V, { msg: 1 }, 3000, 'soft'); if (B.tabs < 1) to(B, { tabs: 1 }, 520, 'out'); }
const TITLES = { 4: ['A note from our founders', 'Tap a page to come closer'], 0: ['A little about you', 'Tap a page to come closer'], 1: ['Your 2027', 'Tap any line to change it'], 2: ['Your long game', 'Tap the letter to come closer'], 3: ['A page for your birthday', 'Something opens here on the day'] }, titles = () => heading(...(pair() && Z.on ? [TITLES[page][0], 'Swipe across to see the other page'] : page === 2 && V.let > .5 ? ['A letter to future you', 'Tap any line to change it'] : page === 3 && P.isToday() ? ['Happy birthday', 'Your envelope is ready to open'] : page === 3 && !D.date ? ['A page for your birthday', 'Add the date and something opens on the day'] : TITLES[page]));
async function saveFirst() {
  document.activeElement?.blur(); keys(null); state = 'busy'; typing = false; V.focus = ''; V.done = saved = true; D.wrote ??= D.day; keep(); clear(); const id = run; halt(B); halt(L); halt(U); state = 'write'; const t = target(); state = 'busy'; to(U, t.U, 420, 'io'); to(L, t.L, 520, 'io'); await to(B, t.B, 620, 'io'); if (id !== run) return; const y = H / 2 - B.fy - BH / 2 * B.s;
  $('head').style.top = Math.max(y - 58, 50) + 'px'; heading('Your first page is ready'); idea.stamp(); await wait(420); fete.throw({ top: y, h: BH * B.s }, 240); await hold(1500); if (id !== run) return; on('head', false); // now the rest of the diary comes into view
  // the page turns to a note from the founders
  state = 'show'; page = 4; Z.on = false; V.msg = 0; const t2 = target(); state = 'busy'; to(B, t2.B, 1100, 'io'); to(B, { open: 1, f0: 1 }, 900, 'io'); await idea.turn(4, 1150); if (id === run) show(4);
}
const beside = n => { const o = ORDER.filter(p => p !== 4 || saved); return o[o.indexOf(page) + n]; }; // the page before or after this one
function near(on, side = Z.side) { Z.on = on; Z.side = side; refresh(); titles(); settle(520); } // closer to one page of About me, or back to both
function read(yes) { V.let = Math.round(V.let); to(V, { let: yes ? 1 : 0 }, 620, 'io').then(() => { faceFields(); refresh(); titles(); }); } // the clipped letter comes closer, or goes back under its title
async function go(p) { // to another page of the diary. Before the first page is saved people can look around too, and coming back to it carries on the writing
  if (state === 'write' && !typing && p !== 1) state = 'show'; if (state !== 'show' || p === page || !ORDER.includes(p) || (p === 4 && !saved)) return; const back = !saved && p === 1, id = run, was = page; if (V.let) to(V, { let: 0 }, 300, 'io');
  document.activeElement?.blur(); keys(null); typing = false; V.focus = ''; for (const q of ['sheet', 'tabs', 'head', 'ideas']) on(q, false); page = p; Z.on = false; if (back) state = 'write'; faceFields(); refresh(); if (back) on('ideas', false); const t = target(); state = 'busy'; halt(B); to(L, t.L, 300, 'io'); to(U, t.U, 300, 'io'); flow.classList.remove('tight');
  to(B, t.B, 900, 'io'); if (!saved) to(B, back ? { open: .72, f0: .7 } : { open: 1, f0: 1 }, 900, 'io'); if (p === 0) V.me = 0; await idea.turn(p, 900, back ? .69 : 1); if (id !== run) return; if (!saved) await wait(160); if (id === run) back ? write() : show(p);
}
async function shut() {
  document.activeElement?.blur(); keys(null); const first = !kept, id = run; state = 'busy'; clear(); typing = false; $('close').style.opacity = 0; kept = true; fillCards(); keep(); await idea.wrap(); if (id !== run) return;
  if (first) { const q = fin(idea.fin); $('done').innerHTML = 'Your 2027 diary is ready<small>You’ll find it in your profile</small>'; $('done').style.top = q.words + 'px'; on('done', true); to(B, { sway: 1 }, 700, 'soft'); await Promise.race([hold(1700), new Promise(f => skip = f)]); skip = null; if (id !== run) return; on('done', false); }
  fete.out = true; $('home').hidden = true; $('nav').hidden = true; $('profile').hidden = false; $('profile').scrollTop = 0; topBar(); land(profileCard);
}
async function land(card, quick) {
  const r = rectOf(card); if (r.strip && !quick) to(crop, { b: H - r.y - r.h }, 1000, 'io', 180); state = 'land'; card.querySelector('.shot').style.opacity = 0; if (!quick) await idea.land(r); else { idea.land(r, true); to(clip, clipTo(r), 820, 'io', 160); await wait(1100); await to(clip, { sky: 0 }, 240, 'soft'); }
  X.sharp(4); X.render(clock); snap(card); X.sharp(ratio); const im = card.querySelector('.shot'); await im.decode?.().catch(() => {}); im.style.opacity = 1; still(); state = $('home').hidden ? 'profile' : 'home'; topBar();
}
const unveil = () => { U.v = U.cut = U.flat = crop.b = 0; $('veil').style.opacity = $('veil2').style.opacity = 0; flow.classList.remove('tight'); }; // the fades belong to typing only, so they never outlive it
function still() { unveil(); live = false; crop.b = 0; $('gl').style.clipPath = ''; stage.classList.remove('night'); document.body.classList.remove('dark'); tweens.clear(); run++; skip = go1 = null; flow.hidden = true; clear(); }
function close() { // once the first page is saved, the diary is kept in the profile whichever way it is closed
  if (!live || state === 'land' || state === 'busy') return; run++; tweens.clear(); skip = go1 = null; document.activeElement?.blur(); keys(null); clear(); typing = false; V.focus = ''; if (saved) kept = true; fillCards(); keep(); unveil(); state = 'land'; $('close').style.opacity = 0; const card = $('home').hidden ? profileCard : homeCard;
  to(S, { fade: 0 }, S.fade ? 220 : 10, 'soft').then(() => { idea.rest(saved); Object.assign(L, P.full()); S.fade = 0; to(S, { fade: 1 }, 220, 'soft'); land(card, true); });
}
const topBar = () => $('bar').classList.toggle('solid', state !== 'intro' && $($('home').hidden ? 'profile' : 'home').scrollTop > 6); $('home').onscroll = $('profile').onscroll = topBar;
function fillCards() { profileCard.querySelector('b').textContent = cookieDue() ? 'Today’s cookie is waiting' : D.wealth || D.health || D.family || 'Open my 2027'; profileCard.parentElement.hidden = !kept; const a = homeCard.querySelector('.txt'); a.children[0].textContent = kept ? 'Your 2027 diary is ready' : 'What do you want to achieve in 2027?'; a.children[1].firstChild.textContent = (kept ? 'Open it in your profile' : D.opened ? 'Start your diary' : 'Open your gift') + ' '; }
function goTo(id) { if (live) return; for (const p of ['home', 'profile']) $(p).hidden = p !== id; $('nav').hidden = id !== 'home'; state = id; if (id === 'profile') $('profile').scrollTop = 0; topBar(); if (ready) snapHome(); }

// ---------- input ----------
const say = (id, t) => { $(id).textContent = t; }, field = () => $(V.focus) || $('wealth'), any = () => PARTS3.some(i => D[i].trim());
function refresh() { // the suggestions, the button and the page names
  const f = V.focus || (state === 'write' ? PARTS3.find(i => !D[i].trim()) : ''), list = typing ? chipsFor(f) : [], v = f === 'amt' ? D.amt.replace(/\D/g, '') : clean(D[f] || ''), key = f + user; if ($('ideas').dataset.key !== key || !list.length) { $('ideas').dataset.key = list.length ? key : ''; $('ideas').innerHTML = list.map(c => `<button type="button" data-v="${c}">${f === 'amt' ? c === USERS[user][2] ? 'Same as 2026' : rupees(c) : c}</button>`).join(''); $('ideas').scrollLeft = 0; } $('ideas').dataset.f = f || ''; $('ideas').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === v))); on('ideas', !!list.length);
  let t = '', ok = true; if (state === 'write') { const f = V.focus; if (!typing) t = any() ? 'Save my first page' : 'Start writing'; else t = f === 'amt' ? 'Continue' : !D[f].trim() ? 'Not now' : f === 'wealth' ? 'Next' : 'Continue'; } else if (typing) t = 'Done'; else if (pair() && Z.on) t = 'See both pages'; else if (page === 2 && V.let > .5) t = 'Put my letter back'; else t = !saved ? 'Write my first page' : kept ? 'Close my diary' : 'Keep it in my profile';
  if (state !== 'cookie') { say('next', t); $('next').setAttribute('aria-disabled', String(!ok)); } for (const b of $('tabs').children) b.setAttribute('aria-pressed', String(+b.dataset.p === page));
}
$('next').onclick = () => { if (go1) return go1(); if (state === 'write') { if (!typing) return any() ? saveFirst() : $('wealth').focus({ preventScroll: true }); if (V.focus === 'wealth' && D.wealth.trim()) $('amt').focus({ preventScroll: true }); else document.activeElement.blur(); /* wealth leads to its amount. Everything else goes back to the full page, so people choose what is next */ } else if (state === 'show') typing ? document.activeElement.blur() : pair() && Z.on ? near(false) : page === 2 && V.let > .5 ? read(false) : saved ? shut() : go(1); };
$('ideas').onclick = e => { const b = e.target.closest('button'), f = $('ideas').dataset.f; if (!b || !f) return; const v = b.getAttribute('aria-pressed') === 'true' ? '' : b.dataset.v; $(f).value = f === 'amt' && v ? Number(v).toLocaleString('en-IN') : v; take(f); };
function take(id) { // reads a field, tidies it and keeps the page in step
  const f = P.F[id], el = $(id); let v = el.value.replace(/\n/g, ' '); if (id === 'amt') { v = v.replace(/\D/g, '').replace(/^0+/, '').slice(0, 9); v = v ? '₹' + Number(v).toLocaleString('en-IN') : ''; } else if (id === 'when') v = v.replace(/\D/g, '').slice(0, 4); else if (id === 'phone') v = v.replace(/[^\d+ ]/g, '').slice(0, f.max); if (v !== el.value) el.value = v; const was = P.rows(id), had = !!D[id].trim(); D[id] = v; if (f.rows > 1) while (el.scrollHeight > (f.lh * f.rows + 4) / shrink(f) && el.value) D[id] = el.value = el.value.slice(0, -1);
  refresh(); if (P.rows(id) !== was || (id === 'wealth' && had !== !!v.trim()) || (id === 'amt' && !typing)) settle(260); keep();
}
const shrink = f => Math.min(1, parseFloat(P.font(f).match(/([\d.]+)px/)[1]) / 16); // iPhones zoom in on fields under 16px, so small fields are 16px and scaled down
for (const [id, f] of Object.entries(P.F)) { const z = shrink(f), el = document.createElement(f.rows > 1 ? 'textarea' : 'input'); Object.assign(el, { id, maxLength: f.max, autocomplete: 'off', spellcheck: false, placeholder: f.ph }); if (f.mid) el.style.textAlign = 'center'; el.dataset.p = f.p; el.setAttribute('aria-label', f.label); if (f.num) el.inputMode = id === 'phone' ? 'tel' : 'numeric'; el.enterKeyHint = id === 'wealth' ? 'next' : 'done'; Object.assign(el.style, { left: f.x + (f.side ? BW : 0) + 'px', top: (f.y || 0) + 'px', width: f.w / z + 'px', height: f.lh * f.rows / z + 'px', font: P.font(f).replace(/[\d.]+px/, q => parseFloat(q) / z + 'px'), lineHeight: f.lh / z + 'px', transform: z < 1 ? `scale(${z})` : '', transformOrigin: '0 0' });
  el.oninput = () => take(id); el.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('next').click(); } }; el.addEventListener('pointerdown', () => { if (touch && document.activeElement === el && !typing) el.onfocus(); });
  el.onfocus = () => { if (state !== 'write' && state !== 'show') return; V.focus = id; typing = true; if (f.p === 0) Z.side = f.side ? 1 : 0; caps = !el.value; layer = 'abc'; keys(f.num ? 'num' : 'abc'); refresh(); settle(); }; el.onblur = () => setTimeout(() => { if (IDS.includes(document.activeElement?.id) || !typing) return; keys(null); scrollTo(0, 0); typing = false; V.focus = ''; if (state === 'write' || state === 'show') { refresh(); settle(); } }, 30); sheet.append(el); }
for (const [id, p, x, y, w, h, t] of [['shot', 0, 34, 126, 184, 184, 'Change the photo'], ['env', 3, 30, 72, 192, 142, 'Open the envelope'], ['open', 2, 34, 14, 188, 240, 'Read my letter']]) { const b = document.createElement('button'); b.type = 'button'; b.id = id; b.dataset.p = p; b.setAttribute('aria-label', t); Object.assign(b.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); sheet.append(b); }
for (const [id, x, y, w, h] of [['name', 34, 18, 184, 86], ['kin', 268, 56, 222, 84], ['phone', 268, 144, 222, 84], ['address', 268, 232, 222, 112]]) { const b = document.createElement('button'); b.type = 'button'; b.className = 'zone'; b.dataset.p = 0; b.dataset.f = id; b.setAttribute('aria-label', 'Change ' + P.F[id].label.toLowerCase()); Object.assign(b.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); b.onclick = () => $(id).focus({ preventScroll: true }); sheet.append(b); } // on the open spread the whole line can be tapped
{ const d = document.createElement('input'); Object.assign(d, { type: 'date', id: 'date' }); d.dataset.p = 3; d.setAttribute('aria-label', 'My birthday'); Object.assign(d.style, { left: '56px', top: '220px', width: '140px', height: '60px' }); sheet.append(d); d.onclick = () => { try { d.showPicker(); } catch {} }; d.onchange = () => { const v = d.value.split('-'); D.date = v.length === 3 ? [v[1] - 1, +v[2]] : null; V.env = 0; panel(); titles(); keep(); }; }
$('open').onclick = () => state === 'show' && read(true); $('env').onclick = () => { if (state !== 'show') return; if (!D.date) { try { $('date').showPicker(); } catch { $('date').focus(); } } else if (P.isToday()) to(V, { env: V.env > .5 ? 0 : 1 }, 700, 'io'); }; $('shot').onclick = () => state === 'show' && $('photo').click();
$('photo').onchange = e => { const f = e.target.files[0]; if (!f) return; const i = new Image(); i.onload = () => { D.photo = i; }; i.src = URL.createObjectURL(f); e.target.value = ''; };
for (const id of ['ideas', 'cta']) $(id).onmousedown = e => { if (typing) e.preventDefault(); }; // tapping these keeps the keyboard where it is
$('tabs').onclick = e => { const b = e.target.closest('button'); if (b) go(+b.dataset.p); }; $('close').onclick = close; homeCard.onclick = () => kept ? goTo('profile') : open(homeCard); profileCard.onclick = () => open(profileCard); $('toProfile').onclick = () => goTo('profile'); $('toHome').onclick = () => goTo('home'); flow.addEventListener('click', e => { if (skip && !e.target.closest('button')) skip(); });
let sx = null, sy = 0, bx = null, slid = false; flow.addEventListener('pointerdown', e => { sx = state === 'show' && (!typing || pair()) && !e.target.closest('#cta,#tabs,#close') ? e.clientX : null; sy = e.clientY; bx = null; slid = false; });
flow.addEventListener('pointermove', e => { // close up, About me slides under the finger from one page to the other
  if (sx === null || !pair() || !(Z.on || typing) || state !== 'show') return; const d = (e.clientX - sx) / k; if (bx === null) { if (Math.abs(d) < 8 || Math.abs(d) < Math.abs(e.clientY - sy) / k) return; halt(B); bx = B.x - d; slid = true; } const [l, r] = panTo(B.s), x = bx + d; B.x = x > l ? l + (x - l) * .25 : x < r ? r + (x - r) * .25 : x; X.render(clock); });
flow.addEventListener('click', e => { if (slid) { e.stopPropagation(); e.preventDefault(); slid = false; } }, true); addEventListener('pointercancel', () => { if (bx !== null) settle(300); sx = bx = null; });
addEventListener('pointerup', e => { if (sx === null) return; const d = e.clientX - sx;
  if (pair() && (Z.on || typing)) { if (bx !== null) { const side = Math.abs(d) / k > 46 ? d < 0 ? 1 : 0 : Z.side, moved = side !== Z.side; bx = null; if (moved) { if (typing) { Z.side = side; Z.on = true; document.activeElement?.blur(); titles(); } else near(true, side); } else settle(300); } sx = null; return; }
  if (pair() && Math.abs(d) < 8 && !e.target.closest('button')) { const r = stage.getBoundingClientRect(), y = (e.clientY - r.top) / k; if (Math.abs(y - (H / 2 - B.fy)) < BH / 2 * B.s) near(true, (e.clientX - r.left) / k > 180 + B.x - BW / 2 * B.s ? 1 : 0); sx = null; return; }
  if (Math.abs(d) > 44 && Math.abs(d) > Math.abs(e.clientY - sy) * 1.4) go(beside(d < 0 ? 1 : -1)); else if (Math.abs(d) < 8) { const x = (e.clientX - stage.getBoundingClientRect().left) / k, y = (e.clientY - stage.getBoundingClientRect().top) / k, spine = 180 + B.x - BW / 2 * B.s; if (Math.abs(y - (H / 2 - B.fy)) < BH / 2 * B.s && page > 0 && x < spine) go(beside(-1)); } sx = null; }); // swipe to turn the page, tap one side of the open diary to come closer, or tap the part of the next page that peeks in

// ---------- options beside the phone ----------
function setLong() { D.dream = hasLong ? 'A home of my own' : ''; D.when = hasLong ? '2033' : ''; D.letter = hasLong ? 'I want my dream home by 2033, and I will be moving in with my family' : ''; } function setBirthday() { const t = P.today(); D.date = bday === 'none' ? null : bday === 'today' ? [t.getMonth(), t.getDate()] : [5, 14]; V.env = 0; }
function fill() { for (const id of IDS) $(id).value = D[id]; }
function panel() { $('user').value = $('user2').value = user; $('userNo').textContent = user + 1; $('longOn').value = hasLong; $('bday').value = !D.date ? 'none' : P.isToday() ? 'today' : 'later'; for (const id of ['today', 'today2']) $(id).textContent = id === 'today' ? `Next day (now ${P.nice(P.today())})` : 'Next day'; }
function reset() { still(); keys(null); document.activeElement?.blur(); Object.assign(D, { name: 'Dhruval', kin: '', phone: '', address: '', photo: null, wealth: '', amt: '', health: '', family: '', day: 0, cookie: -1, wrote: null, opened: false }); setLong(); setBirthday(); fill(); saved = kept = V.done = typing = false; V.focus = ''; S.fade = clip.sky = 1; U.v = 0; Object.assign(L, P.full()); fillCards(); panel(); goTo('home'); $('home').scrollTop = 0; reveal(); snapHome(); keep(); }
function reveal() { const h = $('home'), c = rectOf(homeCard); h.scrollTop += Math.max(0, c.y + c.h - (H - ($('pick').offsetParent ? 146 : 92))); }
function nextDay() { D.day++; V.env = 0; fillCards(); panel(); keep(); if (!live) kept ? goTo('profile') : snapHome(); }
$('user').innerHTML = $('user2').innerHTML = USERS.map((u, i) => `<option value="${i}">${i + 1}. ${u[0]}</option>`).join(''); $('user').onchange = $('user2').onchange = e => { user = +e.target.value; reset(); }; $('longOn').onchange = e => { hasLong = +e.target.value; setLong(); fill(); keep(); if (!live) snapHome(); }; $('bday').onchange = e => { bday = e.target.value; setBirthday(); keep(); }; $('today').onclick = $('today2').onclick = nextDay; $('restart').onclick = $('restart2').onclick = reset;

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
  e.preventDefault(); const b = e.target.closest('button'), f = document.activeElement; if (!b || !IDS.includes(f.id)) return; let q = b.dataset.k; 
  if (q === 'Go') return $('next').click(); if (q === 'caps') { caps = !caps; return keys('abc'); } if (q === 'layer') { layer = layer === 'abc' ? '123' : 'abc'; return keys('abc'); }
  let a = f.selectionStart; const z = f.selectionEnd; if (b.dataset.w) { a = f.value.slice(0, a).search(/\S*$/); q = b.dataset.w + ' '; }
  if (q === 'Clear') f.value = ''; else if (q === 'del') f.setRangeText('', a === z ? Math.max(0, a - 1) : a, z, 'end'); else if (f.value.length - (z - a) + q.length <= P.F[f.id].max + 4) f.setRangeText(q, a, z, 'end');
  f.dispatchEvent(new Event('input')); if (!P.F[f.id].num) { const c = !f.value; if (c !== caps || (q === ' ' && layer !== 'abc')) { caps = c; if (q === ' ') layer = 'abc'; keys('abc'); } }
};
for (const id of IDS) $(id).addEventListener('input', bar);
const keep = () => window.claude?.hot?.snapshot?.(() => ({ d: { ...D, photo: null }, user, hasLong, bday, saved, kept })); // a new version of this page keeps what was written
const fonts = Promise.all(['500 21px Denton', '400 82px "Great Vibes"', '500 23px Caveat', '400 13px "Circular Std"', '500 22px "Circular Std"'].map(f => document.fonts.load(f, 'Ag₹'))).catch(() => {});
async function boot(d) {
  if (d?.d) { user = USERS[d.user] ? d.user : 7; hasLong = d.hasLong ?? 1; bday = d.bday || 'later'; Object.assign(D, d.d, { photo: null }); saved = kept = V.done = !!d.saved; } else { setLong(); setBirthday(); } fill(); Object.assign(L, P.full());
  intro('A gift for your 2027', 'Pull the ribbon to open it');
  X.init($('gl')); await fonts; await X.use(idea); ready = true; layout(); fillCards(); panel(); goTo('home'); reveal(); snapHome(); addEventListener('resize', layout); window.ready = true;
}
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);
}
