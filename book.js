// The Stable diary as a book: a slim black leather cover, two leaves that turn and a last page, drawn on the 3D canvas.
// What is written on the pages comes from pages.js. B is the pose: x, fy and s place it, open, f1 and f2 turn the cover and the leaves, band is the elastic around a new diary.
const Book = (X, core) => {
  const { to, wait, yOf } = core, PI = Math.PI, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t), K = X.kit, cv = K.cv;
  const flat = (map, o = {}) => new THREE.MeshBasicMaterial({ map, transparent: true, depthTest: false, depthWrite: false, ...o });
  const quad = (w, h, mat, order, parent) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.renderOrder = order; parent.add(m); return m; };
  const drop = (m, x, y, w, h, o) => { m.position.set(x, y, 0); m.scale.set(w * 256 / 132, h * 256 / 132, 1); m.material.opacity = o * mix(.34, .5, clamp((w - 90) / 190)); m.visible = o > .003; };
  function type(g, text, x, top, lh, font, color, align = 'left', ls = '0px') { // same baseline as a line of text on the page
    g.font = font; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'alphabetic'; g.letterSpacing = ls; const m = g.measureText('Hg'), a = m.fontBoundingBoxAscent, d = m.fontBoundingBoxDescent; g.fillText(text, x, top + (lh - a - d) / 2 + a);
  }
  const sheetTex = (w, h) => { const c = cv(w * 4, h * 4), t = K.wrap(c); return { t, paint(fn) { const g = c.getContext('2d'); g.setTransform(4, 0, 0, 4, 0, 0); g.clearRect(0, 0, w, h); fn(g); t.needsUpdate = true; } }; };
  const path = ['M0 11.5556C0 6.10821 0 3.38454 1.69227 1.69227C3.38454 0 6.10821 0 11.5556 0H14.4444C19.8918 0 22.6155 0 24.3077 1.69227C26 3.38454 26 6.10821 26 11.5556V14.4444C26 19.8918 26 22.6155 24.3077 24.3077C22.6155 26 19.8918 26 14.4444 26H11.5556C6.10821 26 3.38454 26 1.69227 24.3077C0 22.6155 0 19.8918 0 14.4444V11.5556Z', 'M11.809 15.9356L14.5109 15.524C14.6069 15.5154 14.6828 15.5465 14.725 15.6108L17.4301 20.465C17.6295 20.7662 18.4123 20.6537 18.4176 19.8282V9.12067C18.4092 8.81836 18.1771 8.679 17.8732 8.99847L11.6254 15.4071C11.3142 15.7341 11.484 15.9635 11.8079 15.9367L11.809 15.9356Z', 'M10.0068 14.3355L10.4119 11.59C10.4203 11.4924 10.3897 11.4152 10.3264 11.3723L5.54931 8.62257C5.25284 8.41995 5.42705 7.6245 6.23836 7.61914H16.7135C17.011 7.62772 17.1482 7.86357 16.8338 8.17231L10.5269 14.5209C10.2051 14.8372 9.97935 14.6646 10.0057 14.3355H10.0068Z'].map(d => new Path2D(d)); // the icon from the design system: a tile and two arrows

  // The saved object lifts off, the profile comes in behind it, and it glides to its place on the banner. O is the object, e its place there
  async function settleOn(O, e) {
    to(O, { sway: 0 }, 320, 'soft'); to(O, { air: .6 }, 420, 'soft'); await wait(200); core.reveal();
    to(O, { fy: e.fy, rz: e.rz }, 980, 'io'); to(O, { x: e.x, s: e.s * 1.07 }, 980, 'io'); await wait(880); to(O, { air: 0 }, 260, 'soft'); await wait(100); await to(O, { s: e.s }, 220, 'soft');
  }

  const book = (() => {
    const BW = 252, BH = 352, NV = 30, RAD = 10, DEEP = 2.1, INKC = '#1c5f9e', GOLD = '#d8b777';
    const B = { x: 0, fy: 0, s: 1, rz: 0, rx: 0, ry: 0, open: 0, f0: 0, fa: 0, f1: 0, fn: 0, f2: 0, band: 1, tabs: 0, ink: 0, light: 1, sway: 0, air: 0 }; let r = {}, img, ink, stamp, noise, inked = -1; const gift = Wrap({ quad: (w, h, map, order, par) => quad(w, h, flat(map), order, par), cv, tex: K.wrap, type });
    const round = (g, x, y, w, h, l, q) => { g.beginPath(); g.roundRect(x, y, w, h, [l, q, q, l]); };
    // ----- a sheet that can bend: held at the spine, turned by a (0 to 1) and curled by c. Its light is worked out from the way each strip faces -----
    const L = (() => { const v = [.42, .12, .9], n = Math.hypot(...v); return v.map(q => q / n); })();
    function sheet(map, back, tone, order, par) {
      const geo = new THREE.PlaneGeometry(BW, BH, NV, 1), col = [0, 1].map(() => new THREE.BufferAttribute(new Float32Array((NV + 1) * 6), 3)); geo.setAttribute('color', col[0]); const g2 = geo.clone(); g2.setAttribute('color', col[1]); g2.setAttribute('position', geo.attributes.position); const m = o => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, alphaTest: .4, ...o });
      const f = new THREE.Mesh(geo, m({ map, side: THREE.FrontSide })), b = new THREE.Mesh(g2, m({ map: back, side: THREE.BackSide })); f.renderOrder = b.renderOrder = order; f.frustumCulled = b.frustumCulled = false; par.add(f, b); return { geo, col, f, b, tone };
    }
    function bend(o, t, c, z0, shadow = 0) {
      const pos = o.geo.attributes.position, nor = o.geo.attributes.normal; let x = 0, z = z0;
      for (let i = 0; i <= NV; i++) {
        const u = i / NV, w = clamp(t * PI + c * (u - .42) * 2, 0, PI), nx = -Math.sin(w), nz = Math.cos(w); if (i) { x += Math.cos(w) * BW / NV; z += Math.sin(w) * BW / NV; }
        const d = nx * L[0] + nz * L[2], F = o.tone(clamp(d), u, t), K2 = o.tone(clamp(-d * .55 + .42), u, t, 1), sh = 1 - shadow * (1 - ease(clamp(u * 1.5)));
        for (const j of [0, 1]) { const n = j * (NV + 1) + i; pos.setXYZ(n, x - BW / 2, (j ? -.5 : .5) * BH, z * DEEP); nor.setXYZ(n, nx, 0, nz); o.col[0]?.setXYZ(n, F[0] * sh, F[1] * sh, F[2] * sh); o.col[1]?.setXYZ(n, ...K2); }
      }
      pos.needsUpdate = nor.needsUpdate = true; for (const q of o.col) if (q) q.needsUpdate = true;
    }
    const paper = (d, u, t, back) => { const k = ease(clamp(d * 1.12)), gut = 1 - .13 * (1 - clamp(u * 14)); const v = back ? .93 : 1; return [mix(.36, 1, k) * gut * v, mix(.29, 1, k) * gut * v, mix(.22, 1, k) * gut * (back ? .99 : 1)]; }, lining = d => { const k = mix(.62, 1, clamp(d * 1.1)); return [k, k, k]; };
    function blankPage(g, flip) { // warm paper with the faint green and rose tint and fine waves of a printed document
      g.save(); if (flip) { g.translate(BW, 0); g.scale(-1, 1); } round(g, 0, 0, BW, BH, 1, RAD - 1); g.clip(); const w = g.createLinearGradient(0, 0, BW, 0); [[0, '#d7e2b8'], [.1, '#e6ebca'], [.26, '#f4eed8'], [.46, '#faecd9'], [.66, '#fae5d6'], [.86, '#f8e3d8'], [1, '#f6e3da']].forEach(q => w.addColorStop(...q)); g.fillStyle = w; g.fillRect(0, 0, BW, BH);
      const v = g.createLinearGradient(0, 0, BW, 0); [[0, 'rgba(120,160,70,.2)'], [.3, 'rgba(196,170,90,.17)'], [.5, 'rgba(226,150,96,.24)'], [.75, 'rgba(214,140,120,.13)'], [1, 'rgba(200,140,130,.09)']].forEach(q => v.addColorStop(...q)); g.strokeStyle = v; g.lineWidth = .45; for (let y = 3; y < BH; y += 3.4) { g.beginPath(); for (let x = 0; x <= BW; x += 3) g[x ? 'lineTo' : 'moveTo'](x, y + Math.sin(x * .19 + y * .05) * .9 + Math.sin(x * .031 + y * .02) * 2); g.stroke(); }
      const e = g.createRadialGradient(BW * .6, BH * .3, 60, BW * .5, BH * .5, 280); e.addColorStop(0, 'rgba(255,252,244,.3)'); e.addColorStop(1, 'rgba(120,84,52,.05)'); g.fillStyle = e; g.fillRect(0, 0, BW, BH); g.restore();
    }
    const foil = g => { const q = g.createLinearGradient(40, 40, 210, 320); [[0, '#e9cf97'], [.3, '#cda765'], [.5, '#f2deab'], [.72, '#c79f5c'], [1, '#e2c588']].forEach(v => q.addColorStop(...v)); return q; };
    const mark = (g, x, y, k) => { const p = new Path2D(), m = new DOMMatrix([k, 0, 0, k, x - 12 * k, y - 14.1 * k]); for (const q of path.slice(1)) p.addPath(q, m); g.fill(p, 'evenodd'); };
    function front(g, bump) { // leather, the fold beside the spine, and the gold. For the bump map the gold is pressed in
      g.save(); round(g, 0, 0, BW, BH, 3, RAD); g.clip(); g.drawImage(img['nd-leather'], 0, 0, BW, BH); if (!bump) { g.fillStyle = 'rgba(3,3,5,.62)'; g.fillRect(0, 0, BW, BH); } const w = g.createLinearGradient(0, 0, 26, 0); (bump ? [[0, 'rgba(0,0,0,.5)'], [.2, 'rgba(255,255,255,.12)'], [.52, 'rgba(0,0,0,0)'], [.7, 'rgba(0,0,0,.55)'], [.84, 'rgba(0,0,0,.1)'], [1, 'rgba(0,0,0,0)']] : [[0, 'rgba(0,0,0,.45)'], [.24, 'rgba(255,255,255,.07)'], [.5, 'rgba(0,0,0,0)'], [.68, 'rgba(0,0,0,.5)'], [.8, 'rgba(255,255,255,.08)'], [1, 'rgba(0,0,0,0)']]).forEach(q => w.addColorStop(...q)); g.fillStyle = w; g.fillRect(0, 0, 26, BH);
      const mid = 132, art = col => { type(g, 'Stable diary', mid, 38, 28, '500 19px Denton', col, 'center', '.3px'); type(g, '2027', mid + 1, 292, 20, '500 12px "Circular Std"', col, 'center', '2.4px'); };
      if (bump) { g.globalAlpha = .5; art('#000'); g.globalAlpha = 1; } else { g.save(); g.translate(0, .7); art('rgba(255,255,255,.16)'); g.restore(); art(foil(g)); }
      const cw = 158, ch = cw * img['nd-crest'].height / img['nd-crest'].width, k = cw / 600, x = mid - cw / 2, y = 91; g.globalAlpha = bump ? .4 : 1; if (bump) g.filter = 'brightness(0)'; g.drawImage(img['nd-crest'], x, y, cw, ch); g.filter = 'none'; g.globalAlpha = 1;
      if (!bump) { const cx = x + 299 * k, cy = y + 561 * k; g.fillStyle = '#191919'; g.beginPath(); g.arc(cx, cy, 11.6, 0, 7); g.fill(); g.strokeStyle = GOLD; g.lineWidth = .6; g.stroke(); g.fillStyle = foil(g); mark(g, cx, cy, .92); }
      if (!bump) { const q = g.createLinearGradient(0, 0, BW, BH * .7); q.addColorStop(.2, 'rgba(255,255,255,0)'); q.addColorStop(.62, 'rgba(255,255,255,.5)'); q.addColorStop(1, 'rgba(255,255,255,.12)'); g.strokeStyle = q; g.lineWidth = 1.4; round(g, .5, .5, BW - 1, BH - 1, 3, RAD); g.stroke(); } g.restore();
    }
    function drawStamp() { // an office stamp in blue ink, with the wavy lines of a cancelled letter
      const c = cv(480, 330), g = c.getContext('2d'); g.scale(3, 3); g.strokeStyle = g.fillStyle = INKC; g.lineCap = 'round'; for (let n = 0; n < 5; n++) { g.lineWidth = 1.1; g.beginPath(); for (let x = 98; x <= 154; x++) g[x === 98 ? 'moveTo' : 'lineTo'](x, 38 + n * 8 + Math.sin((x - 98) * .28) * 2.6); g.stroke(); }
      const M = 55; g.lineWidth = 2.6; for (let n = 0; n < 60; n++) { const w = n / 30 * PI; g.beginPath(); g.arc(M + Math.cos(w) * 49, M + Math.sin(w) * 49, 1.25, 0, 7); g.fill(); } g.lineWidth = 1; g.beginPath(); g.arc(M, M, 45, 0, 7); g.stroke(); g.beginPath(); g.arc(M, M, 26, 0, 7); g.fill(); g.lineWidth = 1; g.beginPath(); g.arc(M, M, 29, 0, 7); g.stroke();
      g.font = '500 10px "Circular Std"'; g.textAlign = 'center'; g.textBaseline = 'middle'; const ring = (t, at, dir) => [...t].forEach((ch, n) => { const w = at + dir * (n - (t.length - 1) / 2) * .218; g.save(); g.translate(M + Math.cos(w) * 37, M + Math.sin(w) * 37); g.rotate(w + dir * PI / 2); g.fillText(ch, 0, .5); g.restore(); }); ring('STABLE MONEY', -PI / 2, 1); ring('2027', PI / 2, -1);
      g.globalCompositeOperation = 'destination-out'; mark(g, M, M, 1.55); let q = 9; const Rn = () => (q = q * 16807 % 2147483647) / 2147483647; for (let n = 0; n < 420; n++) { g.globalAlpha = .2 + Rn() * .45; g.beginPath(); g.arc(Rn() * 160, Rn() * 110, Rn() * .9, 0, 7); g.fill(); }
      stamp = g.getImageData(0, 0, 480, 330); noise = new Float32Array(480 * 330); const grid = Array.from({ length: 41 * 29 }, Rn); for (let y = 0; y < 330; y++) for (let x = 0; x < 480; x++) { const X = x / 12, Y = y / 12, i = X | 0, j = Y | 0, fx = ease(X - i), fy = ease(Y - j), v = (a, b) => grid[b * 41 + a]; noise[y * 480 + x] = .62 * mix(mix(v(i, j), v(i + 1, j), fx), mix(v(i, j + 1), v(i + 1, j + 1), fx), fy) + .38 * Math.hypot(x - 165, y - 165) / 330; }
    }
    function press(t) { // the ink gathers from specks into the full mark, which the first page then prints
      if (inked === t) return; inked = t; const g = ink.getContext('2d'), d = g.createImageData(480, 330), a = stamp.data, o = d.data; if (t > 0) for (let i = 0; i < noise.length; i++) { const k = clamp((t * 1.15 - noise[i]) * 9); if (k) { const n = i * 4; o[n] = a[n]; o[n + 1] = a[n + 1]; o[n + 2] = a[n + 2]; o[n + 3] = a[n + 3] * k * .92; } } g.putImageData(d, 0, 0); paint(1);
    }
    // ----- the book: cover, five leaves and a last page. Leaf zero says whose diary it is, with the photos of About me on its back, the next has the note of About me, leaf one is the resolution with the founders on its back, then comes their note, leaf two the long game, the last page the birthday -----
    const LEFT = [-4.8, -4, -3.2, -2.4, -1.6, -.8], RIGHT = [1.3, .5, -.3, -1.1, -1.9]; let tx = {};
    function elastic() { const c = cv(40, 64), g = c.getContext('2d'), q = g.createLinearGradient(0, 0, 40, 0); [[0, '#3a2c16'], [.25, '#8d6d38'], [.5, '#b18d50'], [.75, '#7d5f2f'], [1, '#2e2210']].forEach(v => q.addColorStop(...v)); g.fillStyle = q; g.fillRect(0, 0, 40, 64); for (let y = 0; y < 64; y += 4) { g.fillStyle = 'rgba(0,0,0,.26)'; g.fillRect(0, y, 40, 1.6); g.fillStyle = 'rgba(255,236,190,.1)'; g.fillRect(0, y + 2, 40, 1); } const t = K.wrap(c); t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 9); return t; }
    const flip = fn => g => { g.save(); g.translate(BW, 0); g.scale(-1, 1); fn(g); g.restore(); }; // a left page is the back of a sheet
    function endpaper(g) { // the lining of the cover: charcoal paper with fine gold stripes and small magnolias
      round(g, 0, 0, BW, BH, RAD, 3); g.save(); g.clip(); g.fillStyle = '#1b1b1c'; g.fillRect(0, 0, BW, BH); g.globalAlpha = .3; g.drawImage(img['nd-leather'], 0, 0, BW, BH); g.globalAlpha = 1;
      const gap = 50; for (let x = -6, n = 0; x < BW + gap; x += gap, n++) { g.fillStyle = 'rgba(216,183,119,.075)'; g.fillRect(x, 0, 13, BH); g.fillStyle = 'rgba(216,183,119,.3)'; g.fillRect(x - 2.4, 0, .7, BH); g.fillRect(x + 14.7, 0, .7, BH); for (let y = n % 2 ? 26 : 62; y < BH; y += 72) { g.globalAlpha = .6; g.drawImage(img['nd-crest'], 178, 126, 244, 214, x + 24, y, 16, 14); g.globalAlpha = 1; } }
      const q = g.createLinearGradient(BW, 0, BW - 40, 0); q.addColorStop(0, 'rgba(0,0,0,.62)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, BW, BH); g.restore();
    }
    function paint(n) { // 0 about me, 1 my 2027, 2 long game, 3 birthday, 4 and 5 the backs of the leaves, 6 the tabs, 7 whose diary it is, 8 the endpaper
      if (!img) return; if (n === 8) tx[8].paint(flip(endpaper)); else if (n === 7) tx[7].paint(g => { blankPage(g); core.draw.owner(g); }); else if (n === 0) tx[0].paint(flip(g => { blankPage(g, true); core.draw.me(g, img); })); else if (n === 9) tx[9].paint(g => { blankPage(g); core.draw.details(g, img); }); else if (n === 4) tx[4].paint(flip(g => { blankPage(g, true); core.draw.founders(g, img); })); else if (n === 11) tx[11].paint(g => { blankPage(g); core.draw.words(g); }); else if (n === 12) tx[12].paint(flip(g => { blankPage(g, true); core.draw.quote(g, 0); })); else if (n === 10) tx[10].paint(flip(g => { blankPage(g, true); core.draw.quote(g, 2); })); else if (n === 6) tx[6].paint(g => core.draw.tabs(g)); else if (n < 4) tx[n].paint(g => { blankPage(g); core.draw[['', 'year', 'long', 'birthday'][n]](g, img); if (n === 1 && B.ink > 0) { g.save(); g.translate(204, 36); g.rotate(-.12); g.scale(.4, .4); g.drawImage(ink, -80, -55, 160, 110); g.restore(); } }); else tx[n].paint(flip(g => { blankPage(g, true); core.draw.quote(g, n - 4); }));
    }
    function build(sc, tex) {
      img = tex; r.s1 = K.sheetShadow(54, -9, sc); r.g = new THREE.Group(); sc.add(r.g); for (let n = 0; n < 6; n++) tx[n] = sheetTex(BW, BH); tx[6] = sheetTex(30, BH); tx[7] = sheetTex(BW, BH); tx[8] = sheetTex(BW, BH); tx[9] = sheetTex(BW, BH); for (let n = 10; n < 13; n++) tx[n] = sheetTex(BW, BH); ink = cv(480, 330); drawStamp();
      const cover = sheetTex(BW, BH), relief = sheetTex(BW, BH); cover.paint(g => front(g, false)); relief.paint(g => front(g, true)); relief.t.colorSpace = THREE.NoColorSpace;
      r.base = sheet(tx[3].t, tx[3].t, paper, 1, r.g); r.two = sheet(tx[2].t, tx[5].t, paper, 2, r.g); r.note = sheet(tx[11].t, tx[12].t, paper, 3, r.g); r.one = sheet(tx[1].t, tx[4].t, paper, 4, r.g); r.about = sheet(tx[9].t, tx[10].t, paper, 5, r.g); r.zero = sheet(tx[7].t, tx[0].t, paper, 6, r.g); r.lid = sheet(cover.t, tx[8].t, lining, 7, r.g);
      r.lid.f.material = new THREE.MeshPhongMaterial({ map: cover.t, bumpMap: relief.t, bumpScale: 1.5, specular: 0x2a2a2a, shininess: 11, transparent: true, alphaTest: .4, side: THREE.FrontSide }); r.lid.col = [null, r.lid.col[1]];
      r.sun = new THREE.SpotLight(0xfff8ee, 1, 0, .46, 1, 0); r.g.add(r.sun, r.sun.target); r.fill = new THREE.AmbientLight(0xffffff, .1); sc.add(r.fill); r.rim = new THREE.DirectionalLight(0xdfe6ff, .06); r.rim.position.set(-.7, .5, .5); sc.add(r.rim);
      r.band = quad(7, BH + 1, flat(elastic(), { depthTest: true }), 9, r.g); r.tabs = quad(30, BH, flat(tx[6].t, { depthTest: true }), 0, r.g); { const w = 40, h = w * tex['lg-clip'].height / tex['lg-clip'].width; r.clip = quad(w, h, flat(K.wrap(tex['lg-clip']), { depthTest: true, side: THREE.DoubleSide }), 8, r.g); r.clip.home = BH / 2 - 25 + h / 2; } gift.build(r.g, tex, core.name()); for (let n = 0; n < 13; n++) paint(n); press(0);
    }
    const pose = (cx, cy, h) => ({ x: cx, fy: cy, s: h / BH }), restPose = () => { const q = core.hero(334); return pose(0, yOf(q.mid), q.h); };
    function draw(t) {
      const m = B.sway, op = clamp(B.open), up = v => Math.sin(clamp(v) * PI); r.g.position.set(B.x, B.fy, 0); r.g.scale.setScalar(B.s); r.g.rotation.set(B.rx + Math.sin(t * .8) * .035 * m, B.ry + Math.sin(t * .6) * .075 * m, B.rz);
      const half = v => ease(clamp((.62 - v) / .3)), z = (n, v) => mix(RIGHT[n], LEFT[n + 1], ease(clamp((v - .3) / .4))); r.base.b.visible = false; for (const o of [r.base, r.two, r.note, r.one, r.about, r.zero]) o.f.visible = op > .004;
      const veil = v => .06 + .5 * up(v) * half(v), curl = v => up(v) * .42 * clamp((op - v) * 4); // a leaf that rests against the raised cover lies flat on it
      bend(r.base, 0, 0, -2.8, veil(B.f2)); bend(r.two, B.f2, up(B.f2) * .42, z(4, B.f2), veil(B.fn)); bend(r.note, B.fn, up(B.fn) * .42, z(3, B.fn), veil(B.f1)); bend(r.one, B.f1, up(B.f1) * .42, z(2, B.f1), veil(B.fa)); bend(r.about, B.fa, curl(B.fa), z(1, B.fa), veil(B.f0)); bend(r.zero, B.f0, curl(B.f0), z(0, B.f0), veil(op)); bend(r.lid, op, up(op) * .1, mix(2.1, LEFT[0], ease(clamp((op - .3) / .3))));
      r.sun.position.set(150 + Math.sin(t * .55) * 34 * m, 250 + Math.cos(t * .45) * 16 * m, 330); r.sun.target.position.set(66 + Math.sin(t * .55) * 14 * m, 104, 0); r.sun.intensity = 4.6 * B.light; r.fill.intensity = .055 * B.light;
      press(Math.round(clamp(B.ink) * 24) / 24);
      const e = B.band; r.band.visible = e > .01; r.band.material.opacity = clamp(e * 2.2); r.band.material.color.setScalar(.35 + .65 * B.light); r.band.position.set(108 + (1 - e) * 74, 0, 6); r.band.scale.set(1, 1 + Math.sin(e * PI) * .05, 1);
      { // the clip is part of the long game page: it follows the curve of that leaf, and the leaf in front of it covers it until it has passed
        const p = r.two.geo.attributes.position, n = 11, dx = p.getX(n + 1) - p.getX(n - 1), dz = p.getZ(n + 1) - p.getZ(n - 1), edge = r.note.geo.attributes.position.getX(NV), c = r.clip; c.material.opacity = clamp((-12 - edge) / 26); c.visible = op > .5 && c.material.opacity > .01; c.position.set(p.getX(n), c.home, p.getZ(n) + (dx > 0 ? .8 : -.8)); c.rotation.set(0, -Math.atan2(dz, dx), -.05);
      }
      r.tabs.visible = B.tabs > .01 && op > .5; r.tabs.position.set(BW / 2 + 15 - 6 - (1 - B.tabs) * 26, 0, -2.8 * DEEP - .7); // they slide out from under the last page, so they stay put while the leaves turn
      gift.draw(t, Math.min(1, .35 + .65 * B.light)); const seen = !gift.G.on || gift.G.left > .02 || gift.G.lift > .01; r.lid.f.visible = r.lid.b.visible = seen; if (!seen) r.band.visible = false;
      drop(r.s1, B.x + 6 * B.s, B.fy - (14 + B.air * 20) * B.s, BW * B.s, BH * B.s * .97, .62 * (1 - core.sky()) * clamp(B.air * 2)); r.s1.rotation.z = B.rz;
    }
    const base = saved => { Object.assign(gift.G, { on: !saved && core.wrapped() ? 1 : 0, pull: 0, lean: 0, off: 0, lift: 0, left: 0, right: 0, top: 0, drop: 0, hint: 0 }); Object.assign(B, { rz: 0, rx: 0, ry: 0, open: 0, f0: 0, fa: 0, f1: 0, fn: 0, f2: 0, ink: saved ? 1 : 0, band: saved ? 0 : 1, tabs: 0, light: 1, sway: 0, air: 0 }); }, dockP = q => q.strip ? { ...pose(q.x + q.w - 57 - 180, yOf(q.y + 60), 104), rz: -.15 } : ({ ...pose(q.x + q.w - 56 - 180, yOf(q.y + q.h / 2 - 1), q.h - 26), rz: -.05 });
    return {
      tall: 334, fin: 334, finW: 240, bits: ['#c39d58', '#e6cb8c', '#a37b3a', '#f3e3b4', '#d4b272', '#6f5a34'], art: ['nd-leather', 'nd-crest', 'dy-env', 'lg-clip', 'lg-seal', 'gf-kraft', 'gf-bow', 'gf-tail', 'gf-strip', 'gf-sprig', 'ab-me', 'fd-photo'], build, paint, draw, sheet: B, gift: gift.G,
      dock(q, saved) { base(saved); Object.assign(B, dockP(q)); }, rest(saved) { base(saved); Object.assign(B, restPose()); }, free: () => B.open > 0,
      rise() { B.light = .25; to(B, { light: 1 }, 1500, 'soft', 260); to(B, { ...restPose(), rz: 0 }, 980, 'io', 40); to(B, { sway: 1 }, 900, 'soft', 900); }, stamp: () => to(B, { ink: 1 }, 800, 'soft'),
      async unpack() { // the ribbon is loose: it slips away, the card and the sprig lift out, the paper opens and falls, and the diary is left
        const g = gift.G, s = B.s; to(g, { hint: 0, pull: 1 }, 240, 'out'); to(g, { off: 1 }, 820, 'in', 120); await wait(520); to(B, { sway: 0 }, 400, 'soft'); to(g, { lift: 1 }, 900, 'io'); await wait(360); to(g, { left: 1 }, 950, 'io'); await wait(170); to(g, { right: 1 }, 950, 'io'); await wait(430); to(B, { s: s * 1.05 }, 1100, 'soft'); await to(g, { top: 1 }, 950, 'io'); await wait(60); to(B, { s }, 900, 'io'); await to(g, { drop: 1 }, 760, 'in'); g.on = 0; to(B, { sway: 1 }, 700, 'soft'); await wait(420);
      },
      async unwrap(p, open) { // the elastic slips off, the book leans back a little, then the cover opens towards you
        to(B, { sway: 0 }, 380, 'soft'); if (B.band > .5) { await to(B, { band: .86 }, 260, 'out'); to(B, { band: 0 }, 420, 'in'); await wait(330); } to(B, { ry: .16, rx: -.05 }, 420, 'soft'); to(B, { s: p.s, fy: p.fy }, 1400, 'io'); await wait(260); to(B, { x: p.x, ry: 0, rx: 0, rz: 0 }, 1100, 'io'); await to(B, { open }, 1300, 'io');
      },
      turn(id, ms = 900, rest = 1) { // to a page: 0 about me, 1 the resolution, 4 the founders' note, 2 long game, 3 birthday, in that order. Leaves follow one another when more than one turns
        const p = [0, 1, 4, 2, 3].indexOf(id), end = { fa: p >= 1 ? rest : 0, f1: p >= 2 ? 1 : 0, fn: p >= 3 ? 1 : 0, f2: p >= 4 ? 1 : 0 }, go = Object.keys(end).filter(n => Math.abs(B[n] - end[n]) > .02); if (go.length && end[go[0]] < B[go[0]]) go.reverse(); return Promise.all(go.map((n, i) => to(B, { [n]: end[n] }, ms, 'io', i * 170)));
      },
      async wrap() { // the tabs go in, the pages fall back and the cover closes
        to(B, { tabs: 0 }, 240, 'io');        const f = core.fin(334), e = pose(0, yOf(f.mid), f.h); this.turn(0, 620); await wait(260); to(B, { f0: 0 }, 720, 'io'); await wait(260); to(B, { s: e.s, fy: e.fy, x: e.x }, 1200, 'io'); await wait(120); B.light = .6; to(B, { light: 1 }, 1200, 'soft', 200); await to(B, { open: 0 }, 1000, 'io');
      },
      land(q, quick) { to(B, { sway: 0 }, 260, 'soft'); return quick ? to(B, dockP(q), 980, 'io') : settleOn(B, dockP(q)); }
    };
  })();
  return Object.assign(book, { type });
};
