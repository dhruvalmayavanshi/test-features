// The gift wrapping, for the first time only: kraft paper with three flaps, a card and a sprig tucked in, and a black satin ribbon.
// It sits in the same group as the diary, so both move together. G holds how far each part has come undone (0 = wrapped).
const Wrap = kit => {
  const { quad, cv, tex, type } = kit, W = 270, H = 370, PI = Math.PI, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  const G = { on: 0, pull: 0, lean: 0, off: 0, lift: 0, left: 0, right: 0, top: 0, drop: 0, hint: 0 }, NECK = .56, SIDE = .2; // the flaps cross at NECK, and their upper edges start at SIDE
  let q = {}, img;
  const paperTex = (w, h, fn) => { const c = cv(w * 3, h * 3), g = c.getContext('2d'); g.scale(3, 3); fn(g); return tex(c); };
  const kraft = (g, dim = 0) => { g.drawImage(img['gf-kraft'], 0, 0, W, H); if (dim) { g.fillStyle = `rgba(40,22,6,${dim})`; g.fillRect(0, 0, W, H); } };
  const shine = g => { let s = g.createRadialGradient(W * .7, H * .16, 20, W * .6, H * .3, 330); s.addColorStop(0, 'rgba(255,240,214,.3)'); s.addColorStop(.45, 'rgba(255,240,214,0)'); s.addColorStop(1, 'rgba(24,12,2,.5)'); g.fillStyle = s; g.fillRect(0, 0, W, H); };
  const leftShape = g => { g.beginPath(); g.moveTo(0, H * SIDE); g.lineTo(W / 2, H * NECK); g.lineTo(W / 2, H); g.lineTo(0, H); g.closePath(); }, rightShape = g => { g.beginPath(); g.moveTo(W, H * SIDE); g.lineTo(W / 2, H * NECK); g.lineTo(W / 2, H); g.lineTo(W, H); g.closePath(); };
  const crease = (g, x, y, X, Y) => { g.lineWidth = 1; g.strokeStyle = 'rgba(70,40,12,.34)'; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); g.strokeStyle = 'rgba(255,238,210,.3)'; g.beginPath(); g.moveTo(x, y + 1); g.lineTo(X, Y + 1); g.stroke(); };
  function edges(g) { const e = (x, y, X, Y, a) => { const s = g.createLinearGradient(x, y, X, Y); s.addColorStop(0, a); s.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = s; g.fillRect(0, 0, W, H); }; e(0, 0, 7, 0, 'rgba(50,28,8,.4)'); e(W, 0, W - 6, 0, 'rgba(255,236,204,.34)'); e(0, H, 0, H - 9, 'rgba(40,20,4,.5)'); e(0, 0, 0, 5, 'rgba(255,236,204,.3)'); }
  // a flap is held along one side and folds over to the outside
  function flap(w, h, front, back, order, par) {
    const N = 22, geo = new THREE.PlaneGeometry(w, h, N, 1), a = new THREE.BufferAttribute(new Float32Array((N + 1) * 6), 3), b = a.clone(); geo.setAttribute('color', a); const g2 = geo.clone(); g2.setAttribute('position', geo.attributes.position); g2.setAttribute('color', b);
    const m = (map, side) => new THREE.MeshBasicMaterial({ map, side, vertexColors: true, transparent: true, depthTest: false, depthWrite: false }), f = new THREE.Mesh(geo, m(front, THREE.FrontSide)), k = new THREE.Mesh(g2, m(back, THREE.BackSide)), box = new THREE.Group(); f.renderOrder = k.renderOrder = order; f.frustumCulled = k.frustumCulled = false; box.add(f, k); par.add(box);
    return { box, f, k, fold(t, light) { const pos = geo.attributes.position, c = Math.sin(clamp(t) * PI) * .5; let x = 0, z = 0; for (let i = 0; i <= N; i++) { const u = i / N, r = clamp(t * PI + c * (u - .4) * 2, 0, PI); if (i) { x += Math.cos(r) * w / N; z += Math.sin(r) * w / N; } const n = Math.cos(r), F = mix(.42, 1, clamp(n * .9 + .1)) * light, K = mix(.5, 1, clamp(-n)) * light; for (const j of [0, 1]) { const v = j * (N + 1) + i; pos.setXYZ(v, x, (j ? -.5 : .5) * h, z); a.setXYZ(v, F, F, F); b.setXYZ(v, K, K * .985, K * .96); } } pos.needsUpdate = a.needsUpdate = b.needsUpdate = true; } };
  }
  function piece(name, x, y, w, h, order, px = .5, py = .5, crop) { // a cut-out picture that turns and grows around the point px, py
    const im = img[name]; let map; if (crop) { const c = cv(crop[2], crop[3]); c.getContext('2d').drawImage(im, ...crop, 0, 0, crop[2], crop[3]); map = tex(c); } else map = tex(im); const m = quad(w, h, map, order, q.g); m.geometry.translate((.5 - px) * w, (py - .5) * h, 0); m.position.set(x, y, 0); m.home = [x, y]; return m;
  }
  function build(par, images, name) {
    img = images; q.g = new THREE.Group(); par.add(q.g); const at = y => H / 2 - H * y;
    q.base = quad(W, H, paperTex(W, H, g => { kraft(g, .12); shine(g); edges(g); }), -5, q.g);
    const top = back => paperTex(H, W, g => { g.transform(0, -1, 1, 0, 0, W); kraft(g, back ? 0 : .07); if (!back) { shine(g); edges(g); crease(g, 0, 0, W * .27, H * .16); crease(g, W, 0, W * .73, H * .16); } });
    q.top = flap(H, W, top(false), top(true), 10, q.g); q.top.box.position.set(0, H / 2, 0); q.top.box.rotation.z = -PI / 2;
    q.shade = quad(W, H, paperTex(W, H, g => { g.save(); g.shadowColor = 'rgba(30,14,2,.85)'; g.shadowBlur = 40; g.shadowOffsetY = -3000 + -9; g.translate(0, 1000); leftShape(g); g.fill(); rightShape(g); g.fill(); g.restore(); }), 13, q.g);
    q.card = quad(132, 168, paperTex(132, 168, g => { g.shadowColor = 'rgba(30,14,2,.5)'; g.shadowBlur = 16; g.shadowOffsetX = -4; g.shadowOffsetY = 6; const s = g.createLinearGradient(0, 0, 132, 168); s.addColorStop(0, '#fbf6ea'); s.addColorStop(1, '#e6dcc8'); g.fillStyle = s; g.fillRect(12, 12, 108, 144); g.shadowColor = 'transparent'; g.strokeStyle = 'rgba(165,131,74,.5)'; g.lineWidth = .6; g.strokeRect(17, 17, 98, 134); type(g, 'For', 62, 27, 16, '400 11px "Circular Std"', '#7b6f5e', 'center'); const n = name || 'you'; let z = 28; g.font = `400 ${z}px "Great Vibes"`; const w = g.measureText(n).width; if (w > 74) z *= 74 / w; g.font = `400 ${z}px "Great Vibes"`; g.textAlign = 'center'; g.fillStyle = '#43573f'; g.fillText(n, 60, 68); }), 11, q.g);
    q.sprig = piece('gf-sprig', -2, at(.62), 140, 140 * img['gf-sprig'].height / img['gf-sprig'].width, 12, .56, 1);
    const half = (shape, left, back) => paperTex(W / 2, H, g => { g.save(); if (left) shape(g); else { g.translate(W / 2, 0); g.scale(-1, 1); g.translate(-W / 2, 0); shape(g); } g.clip(); kraft(g, back ? 0 : .02); if (!back) { shine(g); edges(g); g.lineWidth = 2.4; g.strokeStyle = 'rgba(255,238,210,.42)'; g.stroke(); const s = g.createLinearGradient(W / 2 - 8, 0, W / 2, 0); s.addColorStop(0, 'rgba(50,28,8,0)'); s.addColorStop(1, 'rgba(50,28,8,.34)'); if (left) { g.fillStyle = s; g.fillRect(0, 0, W / 2, H); } crease(g, left ? 0 : W, H, left ? W * .14 : W * .86, H * .9); } g.restore(); });
    q.left = flap(W / 2, H, half(leftShape, true), half(leftShape, true, true), 14, q.g); q.left.box.position.set(-W / 2, 0, 0); q.right = flap(W / 2, H, half(rightShape, false), half(rightShape, false, true), 15, q.g); q.right.box.position.set(W / 2, 0, 0); q.right.box.scale.x = -1;
    const y = at(NECK + .025), S = img['gf-strip'], bow = img['gf-bow'], bw = 146, bh = bw * bow.height / bow.width, u = bow.width, v = bow.height;
    q.bandShade = quad(W, 60, paperTex(W, 60, g => { const s = g.createLinearGradient(0, 0, 0, 60); [[0, 0], [.3, .3], [.6, .42], [1, 0]].forEach(([p, a]) => s.addColorStop(p, `rgba(24,10,0,${a})`)); g.fillStyle = s; g.fillRect(0, 0, W, 60); }), 16, q.g); q.bandShade.position.set(0, y - 5, 0);
    q.bandL = piece('gf-strip', -W / 2, y, W / 2 + 2, 30, 17, 0, .5, [0, 0, S.width / 2, S.height]); q.bandR = piece('gf-strip', W / 2, y, W / 2 + 2, 30, 17, 1, .5, [S.width / 2, 0, S.width / 2, S.height]);
    const T = img['gf-tail'], tw = 44, th = tw * T.height / T.width; q.tailL = piece('gf-tail', -3, y - 5, tw, th, 18, .42, .02); q.tailR = piece('gf-tail', 3, y - 5, tw, th, 18, .42, .02);
    q.loopL = piece('gf-bow', -5, y, bw * .46, bh, 19, 1, .51, [0, 0, u * .46, v]); q.loopR = piece('gf-bow', 5, y, bw * .46, bh, 19, 0, .51, [u * .54, 0, u * .46, v]); q.knot = piece('gf-bow', 0, y - .5, bw * .13, bh * .33, 20, .5, .5, [u * .435, v * .375, u * .13, v * .33]);
  }
  function draw(t, light) {
    q.g.visible = G.on > 0; if (!q.g.visible) return; const lit = m => m.material.color.setScalar(light), fade = (m, o) => { m.material.opacity = clamp(o); m.visible = o > .01; }, wob = Math.sin(t * 2.6) * G.hint, p = clamp(G.pull), o = G.off, put = (m, x, y, r = 0) => { m.position.set(m.home[0] + x, m.home[1] + y, 0); m.rotation.z = r; };
    q.g.position.set(0, -G.drop * 1100, 0); q.g.rotation.z = G.drop * -.12; for (const m of [q.base, q.card, q.sprig, q.bandL, q.bandR, q.tailL, q.tailR, q.loopL, q.loopR, q.knot]) lit(m);
    for (const [o, v, n] of [[q.top, G.top, 10], [q.left, G.left, 14], [q.right, G.right, 15]]) o.f.renderOrder = o.k.renderOrder = v > .82 ? -4 : n; // once open, a flap lies behind the diary
    q.top.fold(G.top, light); q.left.fold(G.left, light); q.right.fold(G.right, light); fade(q.shade, (1 - G.left * 3) * .7); fade(q.bandShade, 1 - o * 3);
    // the card and the sprig lift out of the pocket
    const l = G.lift; q.card.position.set(40 + l * 60, 76 + l * 220, 0); q.card.rotation.z = -.5 + l * .4; fade(q.card, 1 - clamp((l - .5) * 2)); q.sprig.position.set(q.sprig.home[0] - l * 90, q.sprig.home[1] + l * 250, 0); q.sprig.rotation.z = .25 + l * .45; fade(q.sprig, 1 - clamp((l - .5) * 2));
    // the loops run back into the knot while the tails grow longer, then everything slips away
    const k = 1 - p * .94; q.loopL.scale.set(k, mix(1, .55, p), 1); q.loopR.scale.set(k, mix(1, .55, p), 1); put(q.loopL, 0, -o * 60, p * .3); put(q.loopR, 0, -o * 60, -p * .3); fade(q.loopL, 1 - o * 4); fade(q.loopR, 1 - o * 4); put(q.knot, 0, -o * 90, 0); q.knot.scale.setScalar(1 - .25 * p); fade(q.knot, 1 - o * 4);
    q.tailL.scale.set(1, 1 + p * .5, 1); q.tailR.scale.set(-1, 1 + p * .85, 1); put(q.tailL, -o * 40, -o * 420, -.42 + p * .12 + wob * .03 - o * .5); put(q.tailR, o * 40 + G.lean * 14, -o * 460 - p * 8, .4 + wob * .075 + G.lean * .9 - p * .1 + o * .6); fade(q.tailL, 1 - clamp(o * 1.6 - .5)); fade(q.tailR, 1 - clamp(o * 1.6 - .5));
    put(q.bandL, -o * W * .62, 0, 0); put(q.bandR, o * W * .62, 0, 0); fade(q.bandL, 1 - clamp(o * 1.5 - .4)); fade(q.bandR, 1 - clamp(o * 1.5 - .4));
  }
  return { G, build, draw, group: () => q.g };
};
