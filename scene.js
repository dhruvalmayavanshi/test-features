// The 3D canvas. World units are the phone's own pixels, so the open page lines up with the text fields drawn over it.
const Scene3D = (() => {
  const DIST = 1400, S = { fade: 1 }; let renderer, camera, active = null, ok = false;
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const load = n => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = n + '.webp'; });
  const wrap = im => { const t = im instanceof HTMLCanvasElement ? new THREE.CanvasTexture(im) : new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; return t; };
  function sheetShadow(blur, order, sc) { const c = cv(256, 256), g = c.getContext('2d'); g.shadowColor = 'rgba(66,82,120,1)'; g.shadowBlur = blur; g.shadowOffsetX = 400; g.fillStyle = '#000'; g.fillRect(-400 + 62, 62, 132, 132); const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: wrap(c), transparent: true, depthTest: false, depthWrite: false })); m.renderOrder = order; sc.add(m); return m; }
  function init(canvas) {
    try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); renderer.setClearColor(0, 0); camera = new THREE.PerspectiveCamera(30, 1, 200, 3000); ok = true; } catch (err) { console.warn('The diary cannot be drawn', err); }
  }
  async function use(idea) { if (!ok) return false; if (!idea.scene) { const got = await Promise.all(idea.art.map(load)); if (got.some(i => !i)) return ok = false; idea.scene = new THREE.Scene(); idea.build(idea.scene, Object.fromEntries(idea.art.map((n, i) => [n, got[i]]))); } active = idea; return true; }
  function size(w, h, ratio) { if (!ok) return; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = 2 * Math.atan(h / 2 / DIST) * 180 / Math.PI; camera.position.set(0, 0, DIST); camera.updateProjectionMatrix(); }
  function render(t = 0) { if (!ok || !active) return; active.draw(t); renderer.domElement.style.opacity = S.fade; renderer.render(active.scene, camera); }
  return { S, init, use, size, render, kit: { cv, wrap, sheetShadow }, get ok() { return ok; }, zoom(z) { if (ok && camera.zoom !== z) { camera.zoom = z; camera.updateProjectionMatrix(); } }, sharp(q) { if (ok) renderer.setPixelRatio(q); } };
})();
