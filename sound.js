// Quiet sounds made in the browser: a pencil on paper, a page turning, a letter pressed into cloth and a rubber stamp.
const Sound = (() => {
  let ctx, noise, out, next = 0; const api = { on: true }, R = (a, b) => a + Math.random() * (b - a);
  function setup(c) { const n = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = n.getChannelData(0); let low = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; low += (w - low) * .5; d[i] = w * .55 + low * .6; } const o = c.createGain(); o.gain.value = 1.7; o.connect(c.destination); return [n, o]; }
  function burst(c, o, at, len, peak, shape, attack = .25) { // a short piece of noise through a chain of filters
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = noise; s.playbackRate.value = R(.9, 1.1); let last = s; for (const [type, f, q, to] of shape) { const b = c.createBiquadFilter(); b.type = type; b.frequency.setValueAtTime(f, at); if (to) b.frequency.exponentialRampToValueAtTime(to, at + len); b.Q.value = q; last.connect(b); last = b; }
    g.gain.setValueAtTime(.0001, at); g.gain.linearRampToValueAtTime(peak, at + len * attack); g.gain.exponentialRampToValueAtTime(.0001, at + len); last.connect(g); g.connect(o); s.start(at, R(0, 1.5), len + .05);
  }
  function tone(c, o, at, f, to, len, peak) { const s = c.createOscillator(), g = c.createGain(); s.frequency.setValueAtTime(f, at); s.frequency.exponentialRampToValueAtTime(to, at + len); g.gain.setValueAtTime(peak, at); g.gain.exponentialRampToValueAtTime(.0001, at + len); s.connect(g); g.connect(o); s.start(at); s.stop(at + len + .02); }
  const play = { // each one draws itself on a clock, so it can also be measured without speakers
    scribble(c, o, t, n = 1) { let at = t; for (let i = 0; i < n * 2 + (Math.random() > .5 ? 1 : 0); i++) { const len = R(.035, .085), f = R(2300, 4200); burst(c, o, at, len, R(.1, .2), [['highpass', 900, .5], ['bandpass', f, .9, f * R(.75, 1.35)]], R(.2, .5)); burst(c, o, at, len, R(.03, .06), [['bandpass', R(420, 700), 1.1]]); at += len * R(.75, 1.1); } return at; },
    turn(c, o, t) { burst(c, o, t + .05, .5, .16, [['highpass', 300, .5], ['lowpass', 900, .6, 3800]], .6); burst(c, o, t + .5, .28, .1, [['bandpass', 2400, .6, 700]], .2); tone(c, o, t + .74, 120, 70, .09, .06); },
    press(c, o, t) { tone(c, o, t, R(170, 200), 80, .09, .2); burst(c, o, t, .03, .1, [['bandpass', 1500, .8]], .05); burst(c, o, t + .05, .1, .025, [['highpass', 5200, .7]], .3); },
    crack(c, o, t) { tone(c, o, t, 320, 110, .05, .16); let at = t; for (let i = 0; i < 9; i++) { burst(c, o, at, R(.012, .05), R(.12, .3) * (1 - i * .07), [['highpass', 1100, .6], ['bandpass', R(1800, 4600), 1.2]], .04); at += R(.012, .045); } for (let i = 0; i < 5; i++) burst(c, o, t + .28 + i * R(.05, .1), .02, R(.02, .05), [['bandpass', R(3000, 6000), 1.5]], .1); },
    stamp(c, o, t) { tone(c, o, t, 150, 52, .17, .5); burst(c, o, t, .06, .22, [['lowpass', 1400, .7]], .05); burst(c, o, t + .12, .09, .05, [['bandpass', 1900, .8]], .3); }
  };
  api.wake = () => { try { if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); [noise, out] = setup(ctx); } if (ctx.state === 'suspended') ctx.resume(); } catch {} }; // browsers allow sound only after a tap
  for (const n of Object.keys(play)) api[n] = arg => { if (!api.on || !ctx || ctx.state !== 'running') return; const t = ctx.currentTime + .005; if (n !== 'scribble') return void play[n](ctx, out, t); if (next > t + .12) return; next = play.scribble(ctx, out, Math.max(t, next), arg); };
  api.sample = async (n, len = 1, times = 1, gap = .11) => { const c = new OfflineAudioContext(1, 44100 * len, 44100), keep = noise; const [b, o] = setup(c); noise = b; for (let i = 0; i < times; i++) play[n](c, o, i * gap); const r = await c.startRendering(); noise = keep || b; return r.getChannelData(0); };
  return api;
})();
