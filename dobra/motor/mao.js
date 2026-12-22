// DOBRA.EXE · tinta à mão: embrulha um contexto de canvas e refaz cada traço e cada preenchimento como tinta posta por uma mão —
// a linha treme em ondas lentas, engrossa e afina com a pressão, começa com um pingo e termina afinando; o círculo fechado
// "passa do ponto" e não encontra o começo. Nada muda em quem desenha: as funções de ornato/emblema chamam o mesmo ctx de sempre.
// O texto, a clipagem e as imagens passam direto. Tudo é determinístico (semente) e em milímetros (o ctx da página).
import { rng } from './semente.js';

const TAU = Math.PI * 2;
const ONDAS = [2, 3, 5, 8];          // harmônicos inteiros: o deslocamento é periódico e não deixa emenda nos caminhos fechados

export function mao(c, semente = 1, o = {}) {
  const cfg = { tremor: 0.05, pressao: 0.2, ponta: 0.55, sujo: 0.012, passo: 0.42, ...o };
  let sub = [], atual = null, n = 0, dash = [];
  const novo = () => { atual = { p: [], fecha: false, circ: null }; sub.push(atual); return atual; };
  const ult = () => (atual && atual.p.length ? atual.p[atual.p.length - 1] : null);
  const mv = (x, y) => { novo().p.push([x, y]); };
  const ln = (x, y) => { if (!atual) novo(); atual.p.push([x, y]); };
  function arco(x, y, rx, ry, rot, a0, a1, ccw, direto) {
    let d = a1 - a0; if (!ccw) { while (d < 0) d += TAU; if (d > TAU) d = TAU; } else { while (d > 0) d -= TAU; if (d < -TAU) d = -TAU; }
    const nn = Math.max(8, Math.ceil(Math.abs(d) * Math.max(rx, ry) / 0.14)), cr = Math.cos(rot), sr = Math.sin(rot);
    const pts = []; for (let i = 0; i <= nn; i++) { const a = a0 + d * i / nn, ex = rx * Math.cos(a), ey = ry * Math.sin(a); pts.push([x + ex * cr - ey * sr, y + ex * sr + ey * cr]); }
    const cheio = Math.abs(d) >= TAU - 1e-3 && !direto;
    if (!atual || direto || ult() === null) { novo(); } else if (ult()) { /* liga ao ponto anterior como o canvas faz */ }
    pts.forEach((q) => atual.p.push(q)); if (cheio && atual.p.length === pts.length && rx === ry) atual.circ = { x, y, r: rx, a0 };
  }
  function arcoPara(x1, y1, x2, y2, r) {                       // arcTo do canvas
    const p0 = ult(); if (!p0) { mv(x1, y1); return; }
    const [x0, y0] = p0, v1 = [x0 - x1, y0 - y1], v2 = [x2 - x1, y2 - y1], l1 = Math.hypot(...v1), l2 = Math.hypot(...v2);
    if (!l1 || !l2 || r <= 0) { ln(x1, y1); return; }
    const u1 = [v1[0] / l1, v1[1] / l1], u2 = [v2[0] / l2, v2[1] / l2], cosA = u1[0] * u2[0] + u1[1] * u2[1], ang = Math.acos(Math.max(-1, Math.min(1, cosA)));
    if (Math.abs(Math.sin(ang)) < 1e-4) { ln(x1, y1); return; }
    const t = r / Math.tan(ang / 2), a = [x1 + u1[0] * t, y1 + u1[1] * t], b = [x1 + u2[0] * t, y1 + u2[1] * t];
    const bis = [u1[0] + u2[0], u1[1] + u2[1]], lb = Math.hypot(...bis), dc = r / Math.sin(ang / 2), cc = [x1 + bis[0] / lb * dc, y1 + bis[1] / lb * dc];
    const aa = Math.atan2(a[1] - cc[1], a[0] - cc[0]), ab = Math.atan2(b[1] - cc[1], b[0] - cc[0]); let da = ab - aa; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
    ln(a[0], a[1]); const nn = Math.max(4, Math.ceil(Math.abs(da) * r / 0.14)); for (let i = 1; i <= nn; i++) { const q = aa + da * i / nn; ln(cc[0] + r * Math.cos(q), cc[1] + r * Math.sin(q)); }
  }
  function quad(cx, cy, x, y) { const p = ult() || [x, y], nn = 14; for (let i = 1; i <= nn; i++) { const t = i / nn, u = 1 - t; ln(u * u * p[0] + 2 * u * t * cx + t * t * x, u * u * p[1] + 2 * u * t * cy + t * t * y); } }
  function cub(a, b, d, e, x, y) { const p = ult() || [x, y], nn = 18; for (let i = 1; i <= nn; i++) { const t = i / nn, u = 1 - t; ln(u * u * u * p[0] + 3 * u * u * t * a + 3 * u * t * t * d + t * t * t * x, u * u * u * p[1] + 3 * u * u * t * b + 3 * u * t * t * e + t * t * t * y); } }
  const retang = (x, y, w, h) => { mv(x, y); ln(x + w, y); ln(x + w, y + h); ln(x, y + h); atual.fecha = true; };
  function rrCaminho(x, y, w, h, rd) {
    const r = Math.min(Array.isArray(rd) ? rd[0] : rd, w / 2, h / 2); if (!(r > 0)) return retang(x, y, w, h);
    mv(x + r, y); arcoPara(x + w, y, x + w, y + h, r); arcoPara(x + w, y + h, x, y + h, r); arcoPara(x, y + h, x, y, r); arcoPara(x, y, x + w, y, r); atual.fecha = true;
  }

  // ---- a mão -----------------------------------------------------------------------------------------------------------
  const compr = (p, fecha) => { let L = 0; for (let i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (fecha) L += Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1]); return L; };
  function amostra(p, fecha, passo) {                           // mantém os vértices (cantos continuam cantos) e enche os vãos
    const q = fecha ? [...p, p[0]] : p, out = [];
    for (let i = 0; i < q.length - 1; i++) { const [x0, y0] = q[i], [x1, y1] = q[i + 1], d = Math.hypot(x1 - x0, y1 - y0), k = Math.max(1, Math.round(d / passo)); for (let j = 0; j < k; j++) out.push([x0 + (x1 - x0) * j / k, y0 + (y1 - y0) * j / k]); }
    if (!fecha) out.push(q[q.length - 1]); return out;
  }
  function ruidos(r, L) {                                       // 3 canais periódicos em s∈[0,L): deslocamento x, y e espessura
    const amp = Math.min(cfg.tremor, L * 0.02), mk = (a) => ONDAS.map((k, i) => ({ k, a: a / (1 + i * 0.55) * (0.6 + 0.8 * r()), f: r() * TAU }));
    const X = mk(amp), Y = mk(amp), Wd = ONDAS.map((k, i) => ({ k: k + 2 + i, a: (0.5 + r()) / (1 + i * 0.5), f: r() * TAU }));
    const sm = (cs, s) => cs.reduce((u, w) => u + w.a * Math.sin(TAU * w.k * s / L + w.f), 0);
    return { dx: (s) => sm(X, s), dy: (s) => sm(Y, s), w: (s) => sm(Wd, s) / 2.2 };
  }
  function tracaCaminho(pts, fecha, lw, cor, r, circ) {
    const L = compr(pts, fecha); if (L < 0.02) { c.beginPath(); c.arc(pts[0][0], pts[0][1], lw / 2, 0, TAU); c.fillStyle = cor; c.fill(); return; }
    let pp = pts, ab = !fecha, extra = 0;
    if (circ) {                                                 // círculo à mão: não fecha, passa um pouco do ponto e o raio vai derivando
      const nn = Math.max(18, Math.ceil(TAU * circ.r / 0.3)), sob = 0.05 + 0.06 * r(), d0 = (r() - 0.5) * 0.04 * circ.r, el = 0.012 + 0.02 * r(), ph = r() * TAU, ar = circ.a0 + (r() - 0.5) * 0.8;
      pp = []; for (let i = 0; i <= nn * (1 + sob); i++) { const t = i / nn, a = ar + TAU * t, rr = circ.r * (1 + el * Math.sin(2 * a + ph) + d0 / circ.r * t); pp.push([circ.x + rr * Math.cos(a), circ.y + rr * Math.sin(a)]); }
      ab = true; extra = 1;
    }
    const q = amostra(pp, ab ? false : fecha, cfg.passo), Lq = compr(q, false) || 1, R = ruidos(r, ab ? Lq * 1.0 : L);
    const pos = [], ss = []; let s = 0;
    q.forEach((a, i) => { if (i) s += Math.hypot(a[0] - q[i - 1][0], a[1] - q[i - 1][1]); pos.push([a[0] + R.dx(s), a[1] + R.dy(s)]); ss.push(s); });
    const P = cfg.pressao, Pn = cfg.ponta, lj = c.lineJoin; c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = cor; c.fillStyle = cor; c.setLineDash([]);
    const m = pos.length; const aut = Math.max(0.35, Math.min(2.2, Lq * 0.1));
    for (let i = 0; i < m - 1; i++) {
      const s0 = ss[i]; let w = lw * (1 + P * R.w(s0));
      if (ab) { const e = Math.min(s0, Lq - s0) / aut; if (e < 1) w *= Pn + (1 - Pn) * (e * (2 - e)); if (s0 < aut * 0.25 && !extra) w *= 1.18; }
      c.lineWidth = Math.max(0.05, w); c.beginPath(); c.moveTo(pos[i][0], pos[i][1]); c.lineTo(pos[i + 1][0], pos[i + 1][1]); c.stroke();
    }
    if (ab) { c.beginPath(); c.arc(pos[0][0], pos[0][1], lw * (0.5 + 0.12 * r()), 0, TAU); c.fill(); }
    c.lineJoin = lj; c.restore();
  }
  function tracejado(p, fecha, d) {                             // quebra a polilinha em traços de comprimento d[0] / vão d[1]
    const q = fecha ? [...p, p[0]] : p, out = []; let on = true, resta = d[0], cur = [q[0]];
    for (let i = 1; i < q.length; i++) {
      let [x0, y0] = q[i - 1]; const [x1, y1] = q[i]; let dd = Math.hypot(x1 - x0, y1 - y0);
      while (dd > 1e-6) {
        const t = Math.min(dd, resta), ux = (x1 - x0) / dd; const nx = x0 + (x1 - x0) * t / dd, ny = y0 + (y1 - y0) * t / dd; void ux;
        if (on) cur.push([nx, ny]); dd -= t; resta -= t; x0 = nx; y0 = ny;
        if (resta <= 1e-6) { if (on) { out.push(cur); cur = []; } else cur = [[nx, ny]]; on = !on; resta = d[on ? 0 : 1 % d.length] || d[0]; if (on && !cur.length) cur = [[nx, ny]]; }
      }
    }
    if (on && cur.length > 1) out.push(cur); return out;
  }
  function preenche(p, r, cor) {                                // borda deslocada pela mesma ondulação (a tinta não "assenta" exata)
    if (p.length < 3) return; const L = compr(p, true), q = amostra(p, true, cfg.passo * 1.4), R = ruidos(r, L); let s = 0;
    c.save(); c.fillStyle = cor; c.beginPath();
    q.forEach((a, i) => { if (i) s += Math.hypot(a[0] - q[i - 1][0], a[1] - q[i - 1][1]); const x = a[0] + R.dx(s) * 0.35, y = a[1] + R.dy(s) * 0.35; i ? c.lineTo(x, y) : c.moveTo(x, y); });
    c.closePath(); c.fill(); c.restore();
  }
  function riscaTudo() {
    const cor = c.strokeStyle, w = c.lineWidth;
    sub.forEach((s) => {
      if (s.p.length < 2) return; const r = rng((semente * 7919 + (++n) * 131) >>> 0);
      if (dash.length) { tracejado(s.p, s.fecha, dash).forEach((t) => { if (t.length > 1) tracaCaminho(t, false, w, cor, r.filho(), null); }); }
      else tracaCaminho(s.p, s.fecha, w, cor, r, s.circ && !dash.length ? s.circ : null);
      if (r() < cfg.sujo) { const q = s.p[(r() * s.p.length) | 0]; c.save(); c.fillStyle = cor; c.beginPath(); c.arc(q[0] + (r() - 0.5) * 0.9, q[1] + (r() - 0.5) * 0.9, w * (0.4 + 0.5 * r()), 0, TAU); c.fill(); c.restore(); }
    });
  }
  const sobre = {
    beginPath() { sub = []; atual = null; },
    moveTo: mv, lineTo: ln, closePath() { if (atual) atual.fecha = true; },
    arc(x, y, r, a0, a1, ccw) { arco(x, y, r, r, 0, a0, a1, !!ccw); },
    ellipse(x, y, rx, ry, rot, a0, a1, ccw) { arco(x, y, rx, ry, rot, a0, a1, !!ccw); },
    arcTo: arcoPara, quadraticCurveTo: quad, bezierCurveTo: cub, rect: retang, roundRect: rrCaminho,
    setLineDash(d) { dash = Array.isArray(d) ? d.slice() : []; if (dash.length === 1) dash = [dash[0], dash[0]]; if (dash.length > 2) dash = dash.slice(0, 2); },
    stroke() { riscaTudo(); },
    fill() { sub.forEach((s) => preenche(s.p, rng((semente * 104729 + (++n) * 17) >>> 0), c.fillStyle)); },
    strokeRect(x, y, w, h) { const s = sub, a = atual; sub = []; atual = null; retang(x, y, w, h); riscaTudo(); sub = s; atual = a; },
    fillRect(x, y, w, h) { const s = sub, a = atual; sub = []; atual = null; retang(x, y, w, h); sub.forEach((q) => preenche(q.p, rng((semente * 104729 + (++n) * 17) >>> 0), c.fillStyle)); sub = s; atual = a; },
    clip() { c.beginPath(); sub.forEach((s) => { s.p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); if (s.fecha || s.p.length > 2) c.closePath(); }); c.clip(); },
  };
  return new Proxy(c, {
    get(t, k) { if (k in sobre) return sobre[k]; const v = t[k]; return typeof v === 'function' ? v.bind(t) : v; },
    set(t, k, v) { t[k] = v; return true; },
  });
}
// atalho: executa f(cm) com o ctx embrulhado e devolve o que f devolver
export function aMao(c, semente, o, f) { return f(mao(c, semente, o)); }
