/* Som: a faixa, o relógio e os efeitos. O relógio é o do áudio; a tela só acompanha. */
(function () {
'use strict';
const B = 60 / 77;
let cx, filtro, ganho, efx, buf = null, src = null, t0 = 0, clk = 0, tocando = false, ligado = true, falhou = false, ultimo = 0, ini = 0;
const SOM = {
  carrega(url) {
    return fetch(url).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(a => {
      cx = cx || new (window.AudioContext || window.webkitAudioContext)();
      return new Promise((ok, er) => { const p = cx.decodeAudioData(a, ok, er); if (p && p.catch) p.catch(er); });
    }).then(b => { buf = b; }).catch(() => { falhou = true; });
  },
  destrava() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    cx = cx || new (window.AudioContext || window.webkitAudioContext)();
    if (!filtro) {
      filtro = cx.createBiquadFilter(); filtro.type = 'lowpass'; filtro.frequency.value = 20000; filtro.Q.value = .5;
      ganho = cx.createGain(); efx = cx.createGain(); efx.gain.value = .5; filtro.connect(ganho); ganho.connect(cx.destination); efx.connect(cx.destination);
    }
    return cx.resume();
  },
  toca(de) {
    SOM.para(); if (buf) { src = cx.createBufferSource(); src.buffer = buf; src.connect(filtro); }
    ini = cx.currentTime + .06; if (src) src.start(ini, de); t0 = ini - de; clk = de; tocando = true; ultimo = performance.now();
    filtro.frequency.cancelScheduledValues(0); filtro.frequency.setValueAtTime(20000, cx.currentTime);
  },
  para() { if (src) { try { src.stop(); } catch (e) {} src.disconnect(); src = null; } tocando = false; },
  // segundo da faixa que está saindo no alto-falante, sem tremer e sem pular na volta da pausa
  tempo() {
    if (!tocando) return clk;
    const ag = performance.now(), dt = Math.min(.1, (ag - ultimo) / 1000); ultimo = ag;
    if (cx.state !== 'running') return clk;
    const atraso = Math.min(.35, cx.outputLatency || cx.baseLatency || 0);
    const real = Math.max(0, cx.currentTime - t0 - atraso);
    clk += dt; const er = real - clk; if (Math.abs(er) > .08) clk = real; else clk += er * .08;
    return Math.max(0, clk);
  },
  estado: () => cx ? cx.state : 'sem', temFaixa: () => !!buf, falhou: () => falhou, dur: () => buf ? buf.duration : 0,
  liga(v) { ligado = v; if (ganho) { ganho.gain.value = v ? 1 : 0; efx.gain.value = v ? .5 : 0; } },
  ligado: () => ligado,
  // a pancada abafa a faixa por um tempo; ela volta sozinha
  abafa(f, s) { if (!filtro) return; const a = filtro.frequency, t = cx.currentTime; a.cancelScheduledValues(t); a.setValueAtTime(f, t); a.exponentialRampToValueAtTime(20000, t + s); },
  nota(f, d, tp, v, f2) { if (!efx || !ligado) return; const o = cx.createOscillator(), g = cx.createGain(), t = cx.currentTime; o.type = tp || 'triangle'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v || .2, t + .006); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(efx); o.start(t); o.stop(t + d + .02); },
  sopro(d, f, v, f2) { if (!efx || !ligado) return; if (!SOM.rd) { SOM.rd = cx.createBuffer(1, cx.sampleRate, cx.sampleRate); const a = SOM.rd.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
    const s = cx.createBufferSource(), q = cx.createBiquadFilter(), g = cx.createGain(), t = cx.currentTime; s.buffer = SOM.rd; q.type = 'bandpass'; q.Q.value = .8; q.frequency.setValueAtTime(f, t); if (f2) q.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(q); q.connect(g); g.connect(efx); s.start(t, Math.random() * .4, d + .05); },
};
window.SOM = SOM;
})();
