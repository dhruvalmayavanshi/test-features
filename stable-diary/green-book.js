// The green diary: cloth cover, cream pages, and as many leaves as the diary needs. core.order() lists the pages from front to back.
// B is the pose of the book, T how far each leaf has turned (0 to 1), N the pencil, in page coordinates.
const GreenBook = (X, core) => {
  const { to, wait, yOf } = core, PI = Math.PI, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t), K = X.kit, cv = K.cv;
  const BW = 252, BH = 352, NV = 30, RAD = 9, DEEP = 2.1, STEP = .6, KEYS = ['me', 'year', 'p0', 'p1', 'p2', 'cal', 'note', 'send'];
  const B = { x: 0, fy: 0, s: 1, rz: 0, rx: 0, ry: 0, open: 0, tabs: 0, ink: 0, light: 1, sway: 0, air: 0 }, T = Object.fromEntries(KEYS.map(k => [k, 0])), N = { x: 90, y: 200, r: .66, a: 0 };
  const flat = (map, o = {}) => new THREE.MeshBasicMaterial({ map, transparent: true, depthTest: false, depthWrite: false, ...o });
  const quad = (w, h, mat, order, parent) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.renderOrder = order; parent.add(m); return m; };
  function type(g, text, x, top, lh, font, color, align = 'left', ls = '0px') { // same baseline as a line of text on the page
    g.font = font; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'alphabetic'; g.letterSpacing = ls; const m = g.measureText('Hg'), a = m.fontBoundingBoxAscent, d = m.fontBoundingBoxDescent; g.fillText(text, x, top + (lh - a - d) / 2 + a);
  }
  const sheetTex = (w, h) => { const c = cv(w * 4, h * 4), t = K.wrap(c); return { t, paint(fn) { const g = c.getContext('2d'); g.setTransform(4, 0, 0, 4, 0, 0); g.clearRect(0, 0, w, h); fn(g); t.needsUpdate = true; } }; };
  let img, r = {}, tx = {}, leaf = {}, cloth, relief, ink, stamp, noise, inked = -1; const gift = Wrap({ quad: (w, h, map, order, par) => quad(w, h, flat(map), order, par), cv, tex: K.wrap, type });
  const round = (g, x, y, w, h, l, q) => { g.beginPath(); g.roundRect(x, y, w, h, [l, q, q, l]); }, flip = fn => g => { g.save(); g.translate(BW, 0); g.scale(-1, 1); fn(g); g.restore(); };

  // ----- cloth: threads over and under each other, a little uneven -----
  function weave() {
    let q = 11; const R = () => (q = q * 16807 % 2147483647) / 2147483647, S = 512, a = cv(S, S), b = cv(S, S), A = a.getContext('2d'), C = b.getContext('2d'), da = A.createImageData(S, S), db = C.createImageData(S, S), row = Array.from({ length: S / 4 }, () => R()), col = Array.from({ length: S / 4 }, () => R()), cell = new Float32Array(S / 4 * S / 4).map(R);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = x >> 2, j = y >> 2, over = (i + j) % 2, u = (x % 4 + .5) / 4, v = (y % 4 + .5) / 4, h = over ? Math.sin(v * PI) * (.75 + .25 * Math.sin(u * PI)) : Math.sin(u * PI) * (.75 + .25 * Math.sin(v * PI)), n = (over ? row[j] : col[i]) * .5 + cell[j * (S / 4) + i] * .5, l = .7 + h * .3 + (n - .5) * .3, o = (y * S + x) * 4; da.data[o] = 78 * l; da.data[o + 1] = 124 * l; da.data[o + 2] = 101 * l; da.data[o + 3] = 255; db.data[o] = db.data[o + 1] = db.data[o + 2] = 255 * clamp(h * .7 + n * .3); db.data[o + 3] = 255; }
    A.putImageData(da, 0, 0); C.putImageData(db, 0, 0); cloth = a; relief = b;
  }
  const fabric = (g, im, w, h) => { for (let y = 0; y < h; y += 128) for (let x = 0; x < w; x += 128) g.drawImage(im, x, y, 128, 128); };
  const foil = g => { const q = g.createLinearGradient(30, 40, 220, 330); [[0, '#f0d9a2'], [.28, '#cfa55c'], [.5, '#f8e8bd'], [.72, '#c99c50'], [1, '#ecd196']].forEach(v => q.addColorStop(...v)); return q; };
  const path = ['M11.809 15.9356L14.5109 15.524C14.6069 15.5154 14.6828 15.5465 14.725 15.6108L17.4301 20.465C17.6295 20.7662 18.4123 20.6537 18.4176 19.8282V9.12067C18.4092 8.81836 18.1771 8.679 17.8732 8.99847L11.6254 15.4071C11.3142 15.7341 11.484 15.9635 11.8079 15.9367L11.809 15.9356Z', 'M10.0068 14.3355L10.4119 11.59C10.4203 11.4924 10.3897 11.4152 10.3264 11.3723L5.54931 8.62257C5.25284 8.41995 5.42705 7.6245 6.23836 7.61914H16.7135C17.011 7.62772 17.1482 7.86357 16.8338 8.17231L10.5269 14.5209C10.2051 14.8372 9.97935 14.6646 10.0057 14.3355H10.0068Z'].map(d => new Path2D(d));
  const mark = (g, x, y, k) => { const p = new Path2D(), m = new DOMMatrix([k, 0, 0, k, x - 12 * k, y - 14.1 * k]); for (const q of path) p.addPath(q, m); g.fill(p, 'evenodd'); };
  function front(g, bump) { // the cover: cloth, the fold beside the spine, the crest, and the name that is pressed in with foil
    g.save(); round(g, 0, 0, BW, BH, 3, RAD); g.clip(); fabric(g, bump ? relief : cloth, BW, BH); const w = g.createLinearGradient(0, 0, 26, 0); (bump ? [[0, 'rgba(0,0,0,.4)'], [.5, 'rgba(0,0,0,0)'], [.7, 'rgba(0,0,0,.6)'], [.84, 'rgba(0,0,0,.1)'], [1, 'rgba(0,0,0,0)']] : [[0, 'rgba(8,30,20,.35)'], [.24, 'rgba(255,255,255,.1)'], [.5, 'rgba(0,0,0,0)'], [.68, 'rgba(6,28,18,.5)'], [.8, 'rgba(255,255,255,.12)'], [1, 'rgba(0,0,0,0)']]).forEach(q => w.addColorStop(...q)); g.fillStyle = w; g.fillRect(0, 0, 26, BH);
    const mid = 134, cw = 128, ch = cw * img['nd-crest'].height / img['nd-crest'].width, x = mid - cw / 2, y = 80, k = cw / 600; if (bump) { g.globalAlpha = .45; g.filter = 'brightness(0)'; } g.drawImage(img['nd-crest'], x, y, cw, ch); g.filter = 'none'; g.globalAlpha = 1;
    if (!bump) { const cx = x + 299 * k, cy = y + 561 * k; g.fillStyle = '#35594a'; g.beginPath(); g.arc(cx, cy, 9.6, 0, 7); g.fill(); g.strokeStyle = '#d8b777'; g.lineWidth = .6; g.stroke(); g.fillStyle = foil(g); mark(g, cx, cy, .76); }
    const line = (c, dy = 0) => type(g, 'Stable diary', mid, 36 + dy, 22, '500 16px Denton', c, 'center', '.3px'); if (bump) { g.globalAlpha = .5; line('#000'); } else { line('rgba(10,34,24,.55)', .8); line(foil(g));
      const f = core.foil(), n = core.name(); if (f > .005) { let s = 31; g.font = `500 ${s}px Denton`; g.letterSpacing = '0px'; const q = g.measureText(n).width; if (q > 190) s *= 190 / q; const big = `500 ${s}px Denton`, small = '500 21px Denton', all = []; for (const [txt, font, y] of [[n, big, 236], ['2027', small, 275]]) { g.font = font; const x0 = mid - g.measureText(txt).width / 2; [...txt].forEach((ch, i) => { g.font = font; all.push([ch, x0 + g.measureText(txt.slice(0, i)).width, y, font]); }); }
        all.forEach(([ch, x, y, font], i) => { const u = clamp((f * (all.length + 3) - i) / 3), press = clamp(u * 2.4), gold = clamp(u * 2 - .8), hot = Math.sin(clamp(u * 1.5 - .5) * PI); if (u < .01) return; // each letter is first pressed into the cloth, then the foil takes
          g.globalAlpha = press * .75; type(g, ch, x - .5, y - .9, 40, font, '#0d2a1e'); g.globalAlpha = press * .4; type(g, ch, x + .5, y + 1, 40, font, '#a9cdb8'); g.globalAlpha = press * (1 - gold) * .8; type(g, ch, x, y, 40, font, '#1f4434'); g.globalAlpha = gold; type(g, ch, x, y, 40, font, foil(g)); if (hot > .02 && u < 1) { g.globalAlpha = hot * .8; g.shadowColor = '#ffe9ad'; g.shadowBlur = 26; type(g, ch, x, y, 40, font, '#fff6d8'); g.shadowBlur = 0; g.shadowColor = 'transparent'; } g.globalAlpha = 1; }); }
      const e = g.createLinearGradient(0, 0, BW, BH * .7); e.addColorStop(.2, 'rgba(255,255,255,0)'); e.addColorStop(.62, 'rgba(255,255,255,.35)'); e.addColorStop(1, 'rgba(255,255,255,.08)'); g.strokeStyle = e; g.lineWidth = 1.2; round(g, .5, .5, BW - 1, BH - 1, 3, RAD); g.stroke(); } g.restore();
  }
  function board(g) { round(g, 0, 0, BW, BH, 2, RAD); g.clip(); fabric(g, cloth, BW, BH); g.fillStyle = 'rgba(8,34,22,.2)'; g.fillRect(0, 0, BW, BH); }
  function endpaper(g) { // the lining: pale green paper with fine gold stripes and small magnolias, with the cloth folded over its edge
    round(g, 0, 0, BW, BH, RAD, 2); g.save(); g.clip(); fabric(g, cloth, BW, BH); round(g, 5, 5, BW, BH - 10, 3, 0); g.clip(); g.fillStyle = '#cfdcc4'; g.fillRect(0, 0, BW, BH);
    const gap = 50; for (let x = -6, n = 0; x < BW + gap; x += gap, n++) { g.fillStyle = 'rgba(255,253,240,.3)'; g.fillRect(x, 0, 13, BH); g.fillStyle = 'rgba(168,130,64,.4)'; g.fillRect(x - 2.4, 0, .6, BH); g.fillRect(x + 14.7, 0, .6, BH); for (let y = n % 2 ? 26 : 62; y < BH; y += 72) { g.globalAlpha = .75; g.drawImage(img['nd-crest'], 178, 126, 244, 214, x + 24, y, 16, 14); g.globalAlpha = 1; } }
    const q = g.createLinearGradient(BW, 0, BW - 46, 0); q.addColorStop(0, 'rgba(60,64,36,.5)'); q.addColorStop(1, 'rgba(60,64,36,0)'); g.fillStyle = q; g.fillRect(0, 0, BW, BH); g.restore();
  }
  function blankPage(g, left) { // cream paper, with the fine waves of a printed document and a breath of green near the spine
    g.save(); if (left) { g.translate(BW, 0); g.scale(-1, 1); } round(g, 0, 0, BW, BH, 1, RAD - 2); g.clip(); const w = g.createLinearGradient(0, 0, BW, 0); [[0, '#dfe4c9'], [.07, '#eceddb'], [.2, '#f7f3e7'], [.55, '#fcf8ee'], [1, '#f8f1e3']].forEach(q => w.addColorStop(...q)); g.fillStyle = w; g.fillRect(0, 0, BW, BH);
    const v = g.createLinearGradient(0, 0, BW, 0); [[0, 'rgba(110,150,90,.11)'], [.3, 'rgba(150,164,104,.05)'], [.7, 'rgba(190,168,116,.05)'], [1, 'rgba(190,160,110,.045)']].forEach(q => v.addColorStop(...q)); g.strokeStyle = v; g.lineWidth = .45; for (let y = 3; y < BH; y += 3.6) { g.beginPath(); for (let x = 0; x <= BW; x += 3) g[x ? 'lineTo' : 'moveTo'](x, y + Math.sin(x * .19 + y * .05) * .9 + Math.sin(x * .031 + y * .02) * 2); g.stroke(); } g.restore();
  }
  function drawStamp() { // an office stamp, with the wavy lines of a cancelled letter
    const c = cv(480, 330), g = c.getContext('2d'); g.scale(3, 3); g.strokeStyle = g.fillStyle = '#2f6b52'; g.lineCap = 'round'; for (let n = 0; n < 5; n++) { g.lineWidth = 1.1; g.beginPath(); for (let x = 98; x <= 154; x++) g[x === 98 ? 'moveTo' : 'lineTo'](x, 38 + n * 8 + Math.sin((x - 98) * .28) * 2.6); g.stroke(); }
    const M = 55; g.lineWidth = 2.6; for (let n = 0; n < 60; n++) { const w = n / 30 * PI; g.beginPath(); g.arc(M + Math.cos(w) * 49, M + Math.sin(w) * 49, 1.25, 0, 7); g.fill(); } g.lineWidth = 1; for (const q of [45, 29]) { g.beginPath(); g.arc(M, M, q, 0, 7); g.stroke(); } g.beginPath(); g.arc(M, M, 26, 0, 7); g.fill();
    g.font = '500 10px "Circular Std"'; g.textAlign = 'center'; g.textBaseline = 'middle'; const ring = (t, at, dir) => [...t].forEach((ch, n) => { const w = at + dir * (n - (t.length - 1) / 2) * .218; g.save(); g.translate(M + Math.cos(w) * 37, M + Math.sin(w) * 37); g.rotate(w + dir * PI / 2); g.fillText(ch, 0, .5); g.restore(); }); ring('STABLE MONEY', -PI / 2, 1); ring('2027', PI / 2, -1);
    g.globalCompositeOperation = 'destination-out'; mark(g, M, M, 1.55); let q = 9; const Rn = () => (q = q * 16807 % 2147483647) / 2147483647; for (let n = 0; n < 420; n++) { g.globalAlpha = .2 + Rn() * .45; g.beginPath(); g.arc(Rn() * 160, Rn() * 110, Rn() * .9, 0, 7); g.fill(); }
    stamp = g.getImageData(0, 0, 480, 330); noise = new Float32Array(480 * 330); const grid = Array.from({ length: 41 * 29 }, Rn); for (let y = 0; y < 330; y++) for (let x = 0; x < 480; x++) { const X = x / 12, Y = y / 12, i = X | 0, j = Y | 0, fx = ease(X - i), fy = ease(Y - j), v = (a, b) => grid[b * 41 + a]; noise[y * 480 + x] = .62 * mix(mix(v(i, j), v(i + 1, j), fx), mix(v(i, j + 1), v(i + 1, j + 1), fx), fy) + .38 * Math.hypot(x - 165, y - 165) / 330; }
  }
  function press(t) { // the ink gathers from specks into the full mark
    if (inked === t) return; inked = t; const g = ink.getContext('2d'), d = g.createImageData(480, 330), a = stamp.data, o = d.data; if (t > 0) for (let i = 0; i < noise.length; i++) { const k = clamp((t * 1.15 - noise[i]) * 9); if (k) { const n = i * 4; o[n] = a[n]; o[n + 1] = a[n + 1]; o[n + 2] = a[n + 2]; o[n + 3] = a[n + 3] * k * .92; } } g.putImageData(d, 0, 0); paint('year');
  }
  function pencil() { // a green pencil with six sides, a sharpened tip and a gold end. The tip is at the top
    const w = 26, h = 214, c = cv(w * 4, h * 4), g = c.getContext('2d'); g.scale(4, 4); const m = w / 2, R = 5.4, body = 25; g.save(); g.shadowColor = 'rgba(0,0,0,0)';
    const grad = (...s) => { const q = g.createLinearGradient(m - R, 0, m + R, 0); s.forEach(([p, v]) => q.addColorStop(p, v)); return q; };
    g.beginPath(); g.moveTo(m, 2); g.lineTo(m + R, body + 1); g.lineTo(m - R, body + 1); g.closePath(); g.fillStyle = grad([0, '#b98a55'], [.3, '#e9c793'], [.55, '#f6dcb0'], [1, '#b58450']); g.fill(); g.beginPath(); g.moveTo(m, 1.4); g.lineTo(m + 1.75, 9); g.quadraticCurveTo(m, 10.2, m - 1.75, 9); g.closePath(); g.fillStyle = grad([.3, '#3a3a3c'], [.5, '#77777a'], [.7, '#29292b']); g.fill();
    g.beginPath(); g.moveTo(m - R, body); for (let i = 0; i < 3; i++) { const a = m - R + i * R * 2 / 3; g.quadraticCurveTo(a + R / 3, body - 4.5, a + R * 2 / 3, body); } g.lineTo(m + R, h - 20); g.lineTo(m - R, h - 20); g.closePath(); g.fillStyle = grad([0, '#1f4a37'], [.31, '#2f6a50'], [.33, '#4f9273'], [.5, '#5da382'], [.65, '#47866a'], [.67, '#2b5f48'], [1, '#17382a']); g.fill();
    g.save(); g.translate(m + .4, 118); g.rotate(PI / 2); type(g, 'Stable Money', 0, -4, 8, '500 5px "Circular Std"', 'rgba(240,217,162,.95)', 'center', '.5px'); g.restore();
    g.fillStyle = grad([0, '#8a6326'], [.3, '#e7c67f'], [.48, '#fff0c4'], [.7, '#c99c50'], [1, '#77531c']); g.fillRect(m - R - .2, h - 21, R * 2 + .4, 12); g.fillStyle = 'rgba(90,58,14,.4)'; for (const y of [18, 15, 12]) g.fillRect(m - R - .2, h - y, R * 2 + .4, .8); g.beginPath(); g.roundRect(m - R + .2, h - 9.4, R * 2 - .4, 6, [0, 0, 3, 3]); g.fillStyle = grad([0, '#c9beaa'], [.45, '#fbf6ea'], [1, '#b9ad96']); g.fill(); g.restore();
    const d = cv(w * 4 + 80, h * 4 + 80), s = d.getContext('2d'); s.filter = 'blur(11px) brightness(0)'; s.drawImage(c, 40, 40); return [c, d, w, h];
  }
  // ----- a sheet that can bend: held at the spine, turned by t and curled by c. Its light is worked out from the way each strip faces -----
  const L = (() => { const v = [.42, .12, .9], n = Math.hypot(...v); return v.map(q => q / n); })();
  function sheet(map, back, tone, par, w = BW, h = BH) {
    const geo = new THREE.PlaneGeometry(w, h, NV, 1), col = [0, 1].map(() => new THREE.BufferAttribute(new Float32Array((NV + 1) * 6), 3)); geo.setAttribute('color', col[0]); const g2 = geo.clone(); g2.setAttribute('color', col[1]); g2.setAttribute('position', geo.attributes.position); const m = o => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, alphaTest: .4, ...o });
    const f = new THREE.Mesh(geo, m({ map, side: THREE.FrontSide })), b = new THREE.Mesh(g2, m({ map: back, side: THREE.BackSide })); f.frustumCulled = b.frustumCulled = false; par.add(f, b); return { geo, col, f, b, tone, w, h };
  }
  function bend(o, t, c, z0, shadow = 0) {
    const pos = o.geo.attributes.position, nor = o.geo.attributes.normal; let x = 0, z = z0;
    for (let i = 0; i <= NV; i++) {
      const u = i / NV, w = clamp(t * PI + c * (u - .42) * 2, 0, PI), nx = -Math.sin(w), nz = Math.cos(w); if (i) { x += Math.cos(w) * o.w / NV; z += Math.sin(w) * o.w / NV; }
      const d = nx * L[0] + nz * L[2], F = o.tone(clamp(d), u), K2 = o.tone(clamp(-d * .55 + .42), u, 1), sh = 1 - shadow * (1 - ease(clamp(u * 1.5)));
      for (const j of [0, 1]) { const n = j * (NV + 1) + i; pos.setXYZ(n, x - BW / 2, (j ? -.5 : .5) * o.h, z * DEEP); nor.setXYZ(n, nx, 0, nz); o.col[0]?.setXYZ(n, F[0] * sh, F[1] * sh, F[2] * sh); o.col[1]?.setXYZ(n, ...K2); }
    }
    pos.needsUpdate = nor.needsUpdate = true; for (const q of o.col) if (q) q.needsUpdate = true;
  }
  const paper = (d, u, back) => { const k = ease(clamp(d * 1.12)), gut = 1 - .11 * (1 - clamp(u * 14)), v = back ? .96 : 1; return [mix(.5, 1, k) * gut * v, mix(.45, 1, k) * gut * v, mix(.36, 1, k) * gut * (back ? .98 : 1)]; }, lining = d => { const k = mix(.62, 1, clamp(d * 1.1)); return [k, k, k]; };

  function paint(n) {
    if (!img) return; tx[n] ??= n === 'tabs' ? sheetTex(30, BH) : sheetTex(BW, BH); const D = core.draw;
    tx[n].paint(n === 'cover' ? g => front(g) : n === 'relief' ? g => front(g, true) : n === 'end' ? flip(endpaper) : n === 'board' ? board : n === 'tabs' ? g => D.tabs(g) : n === 'duo' ? flip(g => { blankPage(g, true); D.duo(g, img); }) : n === 'blank' ? flip(g => { blankPage(g, true); g.globalAlpha = .13; g.drawImage(img['nd-crest'], 178, 126, 244, 214, 92, 144, 68, 60); }) : g => { blankPage(g); (n[0] === 'p' ? D.person : D[n])(g, img, +n[1]); if (n === 'year' && B.ink > 0) { g.save(); g.translate(204, 42); g.rotate(-.12); g.scale(.4, .4); g.drawImage(ink, -80, -55, 160, 110); g.restore(); } });
  }
  function build(sc, tex) {
    const satin = n => { const i = tex[n], c = cv(i.width, i.height), g = c.getContext('2d'); g.drawImage(i, 0, 0); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .85; g.drawImage(i, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(58,112,86,.62)'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'soft-light'; g.drawImage(i, 0, 0); g.globalCompositeOperation = 'destination-in'; g.drawImage(i, 0, 0); return c; };
    img = { ...tex, 'gf-bow': satin('gf-bow'), 'gf-tail': satin('gf-tail'), 'gf-strip': satin('gf-strip') }; weave(); ink = cv(480, 330); drawStamp();
    { const c = cv(256, 256), g = c.getContext('2d'); g.shadowColor = 'rgba(92,62,24,1)'; g.shadowBlur = 54; g.shadowOffsetX = 400; g.fillStyle = '#000'; g.fillRect(-400 + 62, 62, 132, 132); r.s1 = quad(1, 1, flat(K.wrap(c)), -9, sc); }
    r.g = new THREE.Group(); sc.add(r.g); for (const n of ['cover', 'relief', 'end', 'board', 'tabs', 'duo', 'blank', ...KEYS]) paint(n); tx.relief.t.colorSpace = THREE.NoColorSpace;
    r.board = quad(BW + 5, BH + 9, flat(tx.board.t, { depthTest: true, depthWrite: true, alphaTest: .4 }), 0, r.g); for (const k of KEYS) leaf[k] = sheet(tx[k].t, tx.blank.t, paper, r.g); r.lid = sheet(tx.cover.t, tx.end.t, lining, r.g, BW + 5, BH + 9);
    r.lid.f.material = new THREE.MeshPhongMaterial({ map: tx.cover.t, bumpMap: tx.relief.t, bumpScale: 1.1, specular: 0x1c1c18, shininess: 9, transparent: true, alphaTest: .4, side: THREE.FrontSide }); r.lid.col = [null, r.lid.col[1]];
    r.sun = new THREE.SpotLight(0xfff6e4, 1, 0, .6, 1, 0); r.g.add(r.sun, r.sun.target); r.fill = new THREE.AmbientLight(0xffffff, 1); sc.add(r.fill);
    r.tabs = quad(30, BH, flat(tx.tabs.t, { depthTest: true }), 0, r.g); r.clips = [['me', 23, 27, 17]].map(([k, j, w, down]) => { const h = w * tex['lg-clip'].height / tex['lg-clip'].width, m = quad(w, h, flat(K.wrap(tex['lg-clip']), { depthTest: true, side: THREE.DoubleSide }), 28, r.g); m.home = BH / 2 - down + h / 2; m.at = [k, j]; return m; });
    { const [c, d, w, h] = pencil(); r.pen = new THREE.Group(); r.g.add(r.pen); r.pen.shade = quad(w + 20, h + 20, flat(K.wrap(d)), 30, r.pen); r.pen.shade.position.set(7, -h / 2 - 5, 0); r.pen.body = quad(w, h, flat(K.wrap(c)), 31, r.pen); r.pen.body.position.set(0, -h / 2 + 1.5, 0); }
    gift.build(r.g, img, core.name()); press(0); named = core.name(); parts = img;
  }
  let named, parts; function rename() { if (!r.g || named === core.name()) return; named = core.name(); r.g.remove(gift.group()); gift.build(r.g, parts, named); } // the card on the gift carries the name too
  const pose = (cx, cy, h) => ({ x: cx, fy: cy, s: h / BH }), restPose = () => { const q = core.hero(334); return pose(0, yOf(q.mid), q.h); };
  function draw(t) {
    const m = B.sway, op = clamp(B.open), up = v => Math.sin(clamp(v) * PI), order = core.order(), n = order.length, left = i => -STEP * (n - i + 2), right = i => 1.3 - STEP * i, swap = v => ease(clamp((v - .3) / .4)); r.g.position.set(B.x, B.fy, 0); r.g.scale.setScalar(B.s); r.g.rotation.set(B.rx + Math.sin(t * .8) * .03 * m, B.ry + Math.sin(t * .6) * .06 * m, B.rz);
    const half = v => ease(clamp((.62 - v) / .3)), veil = v => .04 + .42 * up(v) * half(v), curl = v => up(v) * .42;
    for (const k of KEYS) { const o = leaf[k], i = order.indexOf(k); o.f.visible = o.b.visible = i >= 0 && op > .004; if (i < 0) continue; const v = clamp(T[k]), back = tx[order[i + 1] === 'note' ? 'duo' : 'blank'].t; if (o.b.material.map !== back) { o.b.material.map = back; } o.f.renderOrder = o.b.renderOrder = 1 + n - i; if (o.f.visible) bend(o, v, curl(v), mix(right(i), left(i + 1), swap(v)), veil(i ? T[order[i - 1]] : op)); }
    r.lid.f.renderOrder = r.lid.b.renderOrder = n + 3; bend(r.lid, op, up(op) * .08, mix(2.2, left(0), ease(clamp((op - .3) / .3)))); r.board.position.set(2.5, 0, (right(n) - .4) * DEEP);
    r.sun.position.set(-90 + Math.sin(t * .55) * 30 * m, 250, 360); r.sun.target.position.set(0, 20, 0); r.sun.intensity = 2.5 * B.light; r.fill.intensity = 1.35 * B.light; press(Math.round(clamp(B.ink) * 24) / 24);
    for (const c of r.clips) { const [k, j] = c.at, i = order.indexOf(k), o = leaf[k], prev = i > 0 ? leaf[order[i - 1]] : r.lid; c.visible = i >= 0 && op > .3; if (!c.visible) continue; // a clip bends with its page, and stays covered until the sheet above it has passed
      const p = o.geo.attributes.position, dx = p.getX(j + 1) - p.getX(j - 1), dz = p.getZ(j + 1) - p.getZ(j - 1), edge = prev.geo.attributes.position.getX(NV), flat0 = (j / NV - .5) * BW; c.material.opacity = clamp((flat0 + 30 - 12 - edge) / 26) * clamp((.62 - T[k]) / .2); c.visible = c.material.opacity > .01; c.position.set(p.getX(j), c.home, p.getZ(j) + (dx > 0 ? .8 : -.8)); c.rotation.set(0, -Math.atan2(dz, dx), k === 'me' ? .05 : -.05); }
    r.tabs.visible = B.tabs > .01 && op > .5; r.tabs.position.set(BW / 2 + 15 - 4 - (1 - B.tabs) * 26, 0, (right(n) - .8) * DEEP);
    r.pen.visible = N.a > .01; r.pen.position.set(N.x - BW / 2, BH / 2 - N.y, 0); r.pen.rotation.z = N.r; r.pen.body.material.opacity = clamp(N.a); r.pen.shade.material.opacity = clamp(N.a) * .34;
    gift.draw(t, .45 + .55 * B.light); const seen = !gift.G.on || gift.G.left > .02 || gift.G.lift > .01; r.lid.f.visible = r.lid.b.visible = r.board.visible = seen;
    const sw = BW * (1 + op) * B.s, sh = BH * B.s; r.s1.position.set(B.x - BW / 2 * op * B.s + 5 * B.s, B.fy - (11 + B.air * 16) * B.s, 0); r.s1.scale.set(sw * 256 / 132, sh * .98 * 256 / 132, 1); r.s1.rotation.z = B.rz; r.s1.material.opacity = (.5 - .16 * B.air) * mix(.7, 1, clamp(core.sky()));
  }
  const zero = () => { for (const k of KEYS) T[k] = 0; }, base = saved => { Object.assign(gift.G, { on: core.wrapped() ? 1 : 0, pull: 0, lean: 0, off: 0, lift: 0, left: 0, right: 0, top: 0, drop: 0, hint: 0 }); zero(); N.a = 0; Object.assign(B, { rz: 0, rx: 0, ry: 0, open: 0, ink: saved ? 1 : 0, tabs: 0, light: 1, sway: 0, air: 0 }); }, dockP = q => q.strip ? { ...pose(q.x + q.w - 57 - 180, yOf(q.y + 60), 104), rz: -.15 } : { ...pose(q.x + q.w - 56 - 180, yOf(q.y + q.h / 2 - 1), q.h - 26), rz: -.05 };
  return {
    type, tall: 334, fin: 334, bits: ['#c39d58', '#e6cb8c', '#4b7c65', '#f3e3b4', '#7fa58f', '#a37b3a'], art: ['nd-crest', 'lg-clip', 'gf-kraft', 'gf-bow', 'gf-tail', 'gf-strip', 'gf-sprig', 'ab-me', 'fd-photo'], build, rename, paint, draw, sheet: B, pen: N, leaves: T, gift: gift.G,
    dock(q, saved) { base(saved); Object.assign(B, dockP(q)); }, rest(saved) { base(saved); Object.assign(B, restPose()); },
    rise() { to(B, { ...restPose(), rz: 0 }, 980, 'io', 40); to(B, { sway: 1 }, 900, 'soft', 900); }, stamp: () => to(B, { ink: 1 }, 800, 'soft'),
    async unpack() { // the ribbon is loose: it slips away, the card and the sprig lift out, the paper opens and falls, and the diary is left
      const g = gift.G, s = B.s; to(g, { hint: 0, pull: 1 }, 240, 'out'); to(g, { off: 1 }, 820, 'in', 120); await wait(520); to(B, { sway: 0 }, 400, 'soft'); to(g, { lift: 1 }, 900, 'io'); await wait(360); to(g, { left: 1 }, 950, 'io'); await wait(170); to(g, { right: 1 }, 950, 'io'); await wait(430); to(B, { s: s * 1.05 }, 1100, 'soft'); await to(g, { top: 1 }, 950, 'io'); await wait(60); to(B, { s }, 900, 'io'); await to(g, { drop: 1 }, 760, 'in'); g.on = 0; to(B, { sway: 1 }, 700, 'soft'); await wait(300);
    },
    async unwrap(p, key) { // the book leans back a little, then the cover opens towards you, straight to a page
      to(B, { sway: 0 }, 380, 'soft'); to(B, { ry: .14, rx: -.05 }, 420, 'soft'); to(B, { s: p.s, fy: p.fy }, 1400, 'io'); await wait(260); to(B, { x: p.x, ry: 0, rx: 0, rz: 0 }, 1100, 'io'); wait(420).then(() => this.turn(key, 900)); await to(B, { open: 1 }, 1300, 'io'); await wait(key === 'me' ? 0 : 700);
    },
    turn(key, ms = 900) { const o = core.order(), at = o.indexOf(key), go = o.map((k, i) => [k, i < at ? 1 : 0]).filter(([k, v]) => Math.abs(T[k] - v) > .01); if (go.length && go[0][1] < T[go[0][0]]) go.reverse(); return Promise.all(go.map(([k, v], i) => to(T, { [k]: v }, ms, 'io', i * Math.min(150, 500 / go.length)))); },
    async wrap() { const f = core.fin(334), e = pose(0, yOf(f.mid), f.h); to(B, { tabs: 0 }, 240, 'io'); this.turn('me', 640); await wait(420); to(B, { s: e.s, fy: e.fy, x: e.x }, 1200, 'io'); await wait(160); await to(B, { open: 0 }, 1050, 'io'); },
    async land(q, quick) { // lifts off, the profile comes in behind it, and it glides to its place on the banner
      const e = dockP(q); to(B, { sway: 0 }, 300, 'soft'); if (quick) return to(B, e, 980, 'io'); to(B, { air: .6 }, 420, 'soft'); await wait(200); core.reveal(); to(B, { fy: e.fy, rz: e.rz }, 980, 'io'); to(B, { x: e.x, s: e.s * 1.07 }, 980, 'io'); await wait(880); to(B, { air: 0 }, 260, 'soft'); await wait(100); await to(B, { s: e.s }, 220, 'soft');
    }
  };
};
