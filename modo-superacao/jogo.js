/* MODO SUPERAÇÃO · tela, toque e desenho. A regra mora em regra.js. */
{
'use strict';
const { C, PALAVRA, Jogo } = REGRA;
const $ = s => document.querySelector(s);
const COR = { bas: '#0e0c0b', pap: '#efebe2', mag: '#ff5a1f', fun: '#d8321c', amb: '#ffc23d', luz: '#fff1cf' };
const palco = $('#palco'), cvA = $('#agua'), cv = $('#cv'), cx = cv.getContext('2d');
const agua = AGUA(cvA);
let W = 360, H = 640, S = 1, DPR = 1, PL = 460, qualidade = 1;
function mede() {
  const h = innerHeight, w = Math.min(innerWidth, h * .64);
  palco.style.width = w + 'px'; DPR = Math.min(2, devicePixelRatio || 1);
  S = w / 360; H = h / S; PL = H - Math.max(176, H * .29);
  cv.width = Math.round(w * DPR); cv.height = Math.round(h * DPR);
  cvA.width = Math.round(w * DPR * qualidade); cvA.height = Math.round(h * DPR * qualidade);
}
addEventListener('resize', () => { mede(); if (innerWidth > innerHeight && innerHeight <= 480) pausa(); }); mede();

/* ---------- estado da tela ---------- */
let J = null, modo = 'boa', fase = 'inicio', simT = 0, tremor = 0, tremorOn = true, parado = 0;
let gotas = [], cacos = [], marcas = [], aneis = [], gritos = [], avisos = {}, dicaAte = 0, qtPulo = 0, final = null, partida = 0;
const claro = b => b < 46 || (b >= 78.5 && b < 94) || (b >= 158 && b < 190);
const tinta = b => claro(b) ? COR.bas : COR.pap, fundo = b => claro(b) ? COR.pap : COR.bas;
const guarda = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
const rnd = (a, z) => a + Math.random() * (z - a);

/* ---------- mutantes: recortes prontos, um por cara ---------- */
const CARAS = 24, caras = [];
function fazCaras() {
  const q = S * DPR; caras.length = 0;
  for (let t = 0; t < 4; t++) for (let i = 0; i < 6; i++) {
    const c = document.createElement('canvas'); c.width = c.height = Math.ceil(36 * q); const x = c.getContext('2d'); x.scale(q, q); x.translate(18, 19); cara(x, t, i); caras.push(c);
  }
}
function olho(x, a, b, r) { x.fillStyle = COR.bas; x.beginPath(); x.arc(a, b, r + 1, 0, 7); x.fill(); x.fillStyle = COR.pap; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); x.fillStyle = COR.bas; x.beginPath(); x.arc(a, b - r * .35, r * .5, 0, 7); x.fill(); }
function cara(x, t, i) {
  x.lineCap = 'round'; x.strokeStyle = COR.bas;
  if (t === 1) { x.fillStyle = COR.bas; x.beginPath(); x.arc(0, 1, 8.6, .15, 2.99); x.fill(); x.strokeStyle = COR.mag; x.lineWidth = 1.2; for (const a of [.65, 1.2, 1.94, 2.5]) { x.beginPath(); x.moveTo(Math.cos(a) * 3, 1 + Math.sin(a) * 3); x.lineTo(Math.cos(a) * 7.6, 1 + Math.sin(a) * 7.6); x.stroke(); } }
  if (t === 2) { x.fillStyle = COR.bas; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * 8.5, -5.5, 4.4, 3.2, s * .8, 0, 7); x.fill(); x.fillStyle = COR.mag; x.beginPath(); x.ellipse(s * 9, -6, 2, 1.2, s * .8, 0, 7); x.fill(); x.fillStyle = COR.bas; } }
  if (t === 3) { x.lineWidth = 1.8; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * 3, -6); x.quadraticCurveTo(s * 5, -13, s * 9, -13.5); x.stroke(); x.fillStyle = COR.amb; x.beginPath(); x.arc(s * 9.4, -13.5, 2.1, 0, 7); x.fill(); x.lineWidth = 1.2; x.stroke(); x.lineWidth = 1.8; } }
  const O = [[[-3, -1.5, 2.3], [3, -1.5, 2.3]], [[0, -1.6, 3.4]], [[-4, 0, 1.9], [4, 0, 1.9], [0, -3.6, 1.9]], [[-3, -.6, 2.9], [3.4, -2, 1.7]], [[-2.7, -3.2, 1.7], [2.7, -3.2, 1.7], [-2.7, 1, 1.7], [2.7, 1, 1.7]], [[-3, -2, 1.8], [3, -2, 2.8]]][i];
  O.forEach(o => olho(x, ...o));
  if (t !== 1 && i !== 4) { x.strokeStyle = COR.bas; x.lineWidth = 1.4; x.beginPath(); if (i % 2) x.arc(0, 2.6, 2.3, .2, 2.9); else { x.moveTo(-2.4, 4); x.lineTo(2.4, 4 - (i === 2 ? 1 : 0)); } x.stroke(); }
}
let sPronto = 0;
function rosto(x, y, tp, id, esc) {
  if (sPronto !== S * DPR) { fazCaras(); sPronto = S * DPR; }
  const e = 36 * (esc || 1); cx.drawImage(caras[tp * 6 + id % 6], x - e / 2, y - e * .53, e, e);
}
const R0 = 7.6;
function irmandade(G, junto, b, pulso) {
  // uma mancha só: primeiro o contorno de todos, depois o corpo de todos
  const r = R0 + pulso * 1.1, n = G.length; if (!n) return;
  const elo = [], o = G.slice().sort((p, q) => p.x - q.x);
  if (!junto) for (let i = 0; i < n; i++) { let m = null, d0 = 86; for (let k = i + 1; k < Math.min(n, i + 7); k++) { const d = Math.hypot(o[k].x - o[i].x, (o[k].y - o[i].y) * 1.4); if (d < d0) { d0 = d; m = o[k]; } } if (m) elo.push([o[i], m, d0]); }
  const passa = (cor, mais) => {
    cx.fillStyle = cx.strokeStyle = cor; cx.lineCap = 'round';
    for (const [p, q, d] of elo) { const f = Math.max(1.5, 7 * (1 - d / 86)); cx.lineWidth = f + mais * 2; const s = Math.sin(b * 1.4 + p.id) * 5; cx.beginPath(); cx.moveTo(p.x, PL + p.y); cx.quadraticCurveTo((p.x + q.x) / 2, PL + (p.y + q.y) / 2 + s, q.x, PL + q.y); cx.stroke(); }
    cx.beginPath(); for (const m of G) { const g = r + mais + Math.max(0, .25 - (J.t - m.nasc)) * 26; cx.moveTo(m.x + g, PL + m.y); cx.arc(m.x, PL + m.y, g, 0, 7); } cx.fill();
  };
  passa(fundo(b), 4.6); passa(tinta(b), 2.6); if (tinta(b) !== COR.bas) passa(COR.bas, 1.4); passa(COR.mag, 0);
  cx.fillStyle = COR.fun; cx.beginPath(); for (const m of G) { cx.moveTo(m.x + 5, PL + m.y + 4.8); cx.ellipse(m.x, PL + m.y + 4.8, 5, 2.2, 0, 0, 7); } cx.fill();
  for (const m of G) { if (m.imune > J.t && Math.floor(J.t * 16) % 2) continue; rosto(m.x, PL + m.y, m.tp === 1 && !m.casca ? 0 : m.tp, m.id); }
}

/* ---------- traço de gravura ---------- */
function dente(a, z, y, sem, sobe) { for (let x = a; x <= z; x += 9) cx.lineTo(x, y + (((x * 13 + sem * 37) % 17) / 17 - .5) * 3.6 * sobe); cx.lineTo(z, y); }
function bloco(a, z, y0, y1, cor, sem) {
  if (z - a < 1) return; cx.fillStyle = cor; cx.beginPath(); cx.moveTo(a, y0); dente(a, z, y0, sem, 1); cx.lineTo(z, y1);
  for (let x = z; x >= a; x -= 9) cx.lineTo(x, y1 + (((x * 7 + sem * 11) % 13) / 13 - .5) * 3.6); cx.lineTo(a, y1); cx.closePath(); cx.fill();
}
function texto(t, x, y, larg, alt, cor, borda) { // cabe na caixa, até duas linhas
  let L = t.split('|'); const F = p => cx.font = `400 ${p}px Anton, Impact, sans-serif`;
  F(20); if (L.length === 1 && cx.measureText(t).width > larg * 1.25 && t.includes(' ')) { const p = t.split(' '); let mel = 1e9, k = 1; for (let i = 1; i < p.length; i++) { const q = Math.max(cx.measureText(p.slice(0, i).join(' ')).width, cx.measureText(p.slice(i).join(' ')).width); if (q < mel) { mel = q; k = i; } } L = [p.slice(0, k).join(' '), p.slice(k).join(' ')]; }
  F(100); const w = Math.max(...L.map(l => cx.measureText(l).width)); const px = Math.min(100 * larg / w, alt / L.length / 1.12, 30); F(px);
  cx.textAlign = 'center'; cx.textBaseline = 'middle';
  L.forEach((l, i) => { const yy = y + (i - (L.length - 1) / 2) * px * 1.14; if (borda) { cx.lineJoin = 'round'; cx.strokeStyle = borda; cx.lineWidth = 7; cx.strokeText(l, x, yy); } cx.fillStyle = cor; cx.fillText(l, x, yy); });
  return px;
}
const faixaY = (t, y, b) => { const L = t.split('|'); texto(t, 180, y, 318, L.length > 1 ? 58 : 32, tinta(b), fundo(b)); };

function dBarra(e, y) {
  const t = tinta(e.b), f = fundo(e.b), M = C.MURO; let a = 0; const cheios = [];
  e.v.forEach(v => { cheios.push([a, v.a]); a = v.z; }); cheios.push([a, 360]);
  cheios.forEach(([p, z], i) => { bloco(p, z, y - M, y + M, t, e.id + i); cx.fillStyle = f; cx.globalAlpha = .9; if (p > 0) cx.fillRect(p + 4, y - M + 5, 2, M * 2 - 10); if (z < 360) cx.fillRect(z - 6, y - M + 5, 2, M * 2 - 10); cx.globalAlpha = 1; });
  if (e.t) { const g = cheios.reduce((p, q) => q[1] - q[0] > p[1] - p[0] ? q : p); const vip = e.v.some(v => v.vip); if (vip || g[1] - g[0] < 120) faixaY(e.t, y - M - 36, e.b); else texto(e.t, (Math.max(12, g[0]) + Math.min(348, g[1])) / 2, y + 1, Math.min(348, g[1]) - Math.max(12, g[0]) - 24, M * 2 - 6, f); }
  else { cx.strokeStyle = f; cx.lineWidth = 1.4; cheios.forEach(([p, z]) => { for (let x = p + 16; x < z - 12; x += 22) { cx.beginPath(); cx.moveTo(x, y - 7); cx.lineTo(x + 8, y + 7); cx.stroke(); } }); }
  for (const v of e.v) if (v.vip) { // o atalho: tapete, corda e placa
    const m = (v.a + v.z) / 2; cx.save(); cx.beginPath(); cx.rect(v.a, y - M, v.z - v.a, M * 2); cx.clip(); cx.strokeStyle = t; cx.lineWidth = 3; for (let x = v.a - 40; x < v.z + 20; x += 13) { cx.beginPath(); cx.moveTo(x, y + M); cx.lineTo(x + 34, y - M); cx.stroke(); } cx.restore();
    cx.fillStyle = f; cx.strokeStyle = t; cx.lineWidth = 3; cx.beginPath(); cx.rect(m - 34, y - 15, 68, 30); cx.fill(); cx.stroke(); texto('VIP', m, y + 1, 50, 25, t);
  }
}
function dGrade(e, y) {
  const t = tinta(e.b), f = fundo(e.b);
  for (let x = 0; x <= 360; x += 45) { cx.beginPath(); cx.moveTo(x - 5, y + 30); cx.lineTo(x - 4, y - 24); cx.lineTo(x - 7, y - 26); cx.lineTo(x, y - 40); cx.lineTo(x + 7, y - 26); cx.lineTo(x + 4, y - 24); cx.lineTo(x + 5, y + 30); cx.closePath(); cx.strokeStyle = f; cx.lineWidth = 3; cx.stroke(); cx.fillStyle = t; cx.fill(); cx.fillStyle = f; cx.fillRect(x - 1, y - 20, 1.6, 42); }
  if (e.t) faixaY(e.t, y - 64, e.b);
}
function dRejeito(e, y) {
  const t = tinta(e.b), f = fundo(e.b), r = e.r;
  const forma = k => { cx.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * 6.283; const q = r * k * (1 + .07 * Math.sin(a * 5 + e.id) + .045 * Math.sin(a * 9 + e.id * 2 + J.t * 1.6)); cx.lineTo(e.x + Math.cos(a) * q, y + Math.sin(a) * q); } cx.closePath(); };
  forma(1); cx.fillStyle = t; cx.fill(); cx.strokeStyle = f; cx.lineWidth = 1.8;
  for (let k = .82; k > .2; k -= .19) { forma(k); cx.setLineDash([9 + k * 14, 6 + (e.id % 3) * 3]); cx.lineDashOffset = J.t * 14 * k; cx.stroke(); } cx.setLineDash([]);
  cx.fillStyle = f; for (let i = 0; i < 5; i++) { const a = e.id + i * 1.9 + J.t * .3; cx.beginPath(); cx.arc(e.x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55, 2 + (i % 3), 0, 7); cx.fill(); }
}
function dRegia(e, y) {
  const t = tinta(e.b), f = fundo(e.b), r = 33 + Math.sin(J.t * 2) * 1;
  cx.save(); cx.translate(e.x, y); cx.rotate(Math.sin(J.t * .7 + e.id) * .12 - 1.3);
  cx.beginPath(); cx.arc(0, 0, r, .16, 6.12); cx.lineTo(3, 0); cx.closePath(); cx.fillStyle = f; cx.fill(); cx.strokeStyle = t; cx.lineWidth = 4.5; cx.stroke();
  cx.lineWidth = 1.7; for (let k = 1; k < 14; k++) { const a = .16 + k * .4257; cx.beginPath(); cx.moveTo(Math.cos(a) * 6, Math.sin(a) * 6); cx.lineTo(Math.cos(a) * r * .66, Math.sin(a) * r * .66); cx.lineTo(Math.cos(a + .11) * r * .93, Math.sin(a + .11) * r * .93); cx.moveTo(Math.cos(a) * r * .66, Math.sin(a) * r * .66); cx.lineTo(Math.cos(a - .11) * r * .93, Math.sin(a - .11) * r * .93); cx.stroke(); }
  cx.fillStyle = COR.amb; cx.strokeStyle = COR.bas; cx.lineWidth = 1.5; for (let k = 0; k < 8; k++) { cx.save(); cx.rotate(k * .785); cx.beginPath(); cx.ellipse(8, 0, 7, 3.6, 0, 0, 7); cx.fill(); cx.stroke(); cx.restore(); } cx.beginPath(); cx.arc(0, 0, 4, 0, 7); cx.fillStyle = COR.mag; cx.fill(); cx.stroke();
  cx.restore(); if (e.t) faixaY(e.t, y - 74, e.b);
}
function dComporta(e, y, b) {
  const t = tinta(e.b), f = fundo(e.b), M = 27; let dx = 0;
  if (!e.caiu && b > e.b - 1.2 && J.junto) dx = Math.sin(J.t * 70) * 1.6;
  if (e.caiu && e.ok) return;
  const ab = e.caiu ? Math.min(180, (b - e.b) * 260) : 0; // não aguentou: abre rangendo
  cx.save(); cx.translate(dx, 0);
  for (const s of [-1, 1]) { cx.save(); cx.translate(s * ab, 0); const a = s < 0 ? 0 : 180, z = a + 180; bloco(a, z, y - M, y + M, t, e.id + s);
    cx.fillStyle = f; for (let x = a + 14; x < z; x += 19) { cx.beginPath(); cx.arc(x, y - M + 6, 1.8, 0, 7); cx.arc(x, y + M - 6, 1.8, 0, 7); cx.fill(); } cx.fillRect(s < 0 ? 178.6 : 180, y - M, 1.4, 11); cx.fillRect(s < 0 ? 178.6 : 180, y + M - 11, 1.4, 11); cx.restore(); }
  if (!e.caiu) { const p = J.peso(), ok = p >= e.n;
    texto(e.t, 128, y + 1, 214, 34, f); cx.fillStyle = f; cx.beginPath(); cx.arc(300, y, 24, 0, 7); cx.fill(); cx.beginPath(); cx.arc(300, y, 20, -1.57, -1.57 + 6.283 * Math.min(1, p / e.n)); cx.strokeStyle = COR.mag; cx.lineWidth = 6; cx.stroke(); texto(String(e.n), 300, y + 1, 26, 24, t); if (ok) { cx.beginPath(); cx.arc(300, y, 27, 0, 7); cx.strokeStyle = COR.mag; cx.lineWidth = 3; cx.stroke(); } }
  cx.restore();
}
function dPreco(e, b) {
  const f = b - e.b; if (f < -3.2 || e.caiu) return; const t = tinta(b), g = fundo(b), R = C.RAIO_PRECO, k = Math.max(0, -f / 3.2);
  const trava = e.trava, pisca = trava && Math.floor(J.t * 12) % 2;
  cx.save(); cx.translate(e.x, PL);
  for (const [c, l] of [[g, 9], [t, 4]]) { cx.strokeStyle = c; cx.lineWidth = l; cx.setLineDash([18, 11]); cx.lineDashOffset = J.t * 30; cx.beginPath(); cx.arc(0, 0, R, 0, 7); cx.stroke(); cx.setLineDash([]); cx.beginPath(); cx.arc(0, 0, R + k * 120, 0, 7); cx.stroke(); }
  if (pisca) { cx.globalAlpha = .22; cx.fillStyle = t; cx.beginPath(); cx.arc(0, 0, R, 0, 7); cx.fill(); cx.globalAlpha = 1; }
  // o carimbo desce de cima
  const h = trava ? Math.pow(Math.max(0, -f), 2) * (PL - 60) + 0 : PL - 60; cx.translate(0, -h - 70); carimboCabo(t, g); cx.restore();
  if (e.t && f < -.7) faixaY(e.t, PL - 210, b);
}
function carimboCabo(t, g) {
  cx.fillStyle = g; cx.strokeStyle = t; cx.lineWidth = 4; cx.beginPath(); cx.rect(-13, -34, 26, 40); cx.fill(); cx.stroke(); cx.fillStyle = t; cx.beginPath(); cx.rect(-46, 4, 92, 30); cx.fill();
  let x = -36; for (const w of [3, 1, 2, 5, 1, 3, 2, 1, 4, 2, 3, 1, 2, 4]) { cx.fillStyle = g; cx.fillRect(x, 10, w, 18); x += w + 2.6; }
}
function dSolto(e, y) {
  const x = e.x + Math.sin(J.t * 2 + e.fase) * 5, p = .5 + .5 * Math.sin(J.t * 5 + e.fase), t = tinta(e.b), f = fundo(e.b);
  cx.strokeStyle = f; cx.lineWidth = 6; cx.beginPath(); cx.arc(x, y, 12.5 + p * 2, 0, 7); cx.stroke(); cx.strokeStyle = t; cx.lineWidth = 2; cx.stroke();
  cx.fillStyle = COR.amb; cx.beginPath(); cx.arc(x, y, 8, 0, 7); cx.fill(); cx.strokeStyle = COR.bas; cx.lineWidth = 2; cx.stroke(); rosto(x, y, e.tp, e.id, .92);
}
function oco(x, y, r, cor, lw) { cx.strokeStyle = cor; cx.lineWidth = lw || 1.8; cx.setLineDash([4, 3.4]); cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.stroke(); cx.setLineDash([]); }

/* ---------- o quadro inteiro ---------- */
function quadro(b, dt) {
  const pulso = Math.pow(1 - (b % 1), 3) * (b < 212 ? 1 : .4);
  const F = J.forma(), larg = J.gente.length ? Math.max(...J.gente.map(m => Math.abs(m.x - J.cx))) : 0, junta = J.junto ? Math.max(0, Math.min(1, 1.7 - larg / (F.a + 14))) : 0;
  const obj = [], yde = e => PL + (b - e.b) * C.PPB;
  let vis = []; for (let i = Math.max(0, J.primeiro - 6); i < J.ev.length; i++) { const e = J.ev[i]; if (e.b > b + 6.5) break; if (!e.fora && b - e.b < 3) vis.push(e); }
  for (const e of vis) {
    let y = yde(e);
    if (e.k === 'comporta') { if (!e.caiu) { const lim = PL - (J.junto ? F.h : 56) - 36; e.vy = Math.min(y, lim); } else e.vy = (e.vy === undefined ? y : e.vy) + C.PPB / C.B * dt; y = e.vy; if (!e.caiu) obj.push({ k: 1, p: [y, 180, 181, 0], q: [0, 0, 0, 1] }); }
    e.ty = y;
    if (e.k === 'barra') { const v = e.v; obj.push({ k: 1, p: [y, v[0].a, v[0].z, v[1] ? v[1].a : 0], q: [v[1] ? v[1].z : 0, v[2] ? v[2].a : 0, v[2] ? v[2].z : 0, v.length] }); }
    if (e.k === 'grade') obj.push({ k: 2, p: [y, 0, 0, 0] });
    if (e.k === 'rejeito') obj.push({ k: 3, p: [y, e.x, e.r, 0] });
  }
  obj.sort((p, q) => Math.abs(p.p[0] - PL * .6) - Math.abs(q.p[0] - PL * .6));
  const an = aneis[0];
  if (agua) agua({ b, pl: PL, ppb: C.PPB, pulso, obj, sw: [J.cx, F.a, F.h, junta * .96], anel: an ? [an.x, an.r, Math.max(0, 1 - an.r / 260), 0] : [0, 0, 0, 0] });
  const q = S * DPR; cx.setTransform(q, 0, 0, q, 0, 0); cx.clearRect(0, 0, 360, H);
  if (!agua) { cx.fillStyle = fundo(b); cx.fillRect(0, 0, 360, H); }
  if (tremorOn && tremor > 0) { const f = tremor * tremor * 9; cx.translate(rnd(-f, f), rnd(-f, f)); }
  // marcas no rio
  for (const m of marcas) { const y = m.y + (b - m.b) * C.PPB; if (y > H + 60) { m.x9 = 1; continue; } cx.save(); cx.translate(m.x, y); cx.rotate(m.r); cx.strokeStyle = tinta(m.b); cx.lineWidth = 4; cx.strokeRect(-50, -17, 100, 34); texto('VENDIDO', 0, 1, 86, 27, tinta(m.b), fundo(m.b)); cx.restore(); }
  marcas = marcas.filter(m => !m.x9);
  for (const p of J.perdidos) { const id = J.t - p.t, y = PL + p.y + id * C.PPB / C.B * .8; if (y > H + 20) continue; oco(p.x + Math.sin(id * 3 + p.id) * 8, y, 7.5, tinta(b), 2.2); }
  const ordem = { regia: 0, solto: 1, rejeito: 2, grade: 3, barra: 4, comporta: 5 };
  vis.sort((p, q) => ordem[p.k] - ordem[q.k]);
  for (const e of vis) { const y = e.ty; if (e.k === 'preco' || y < -130 || y > H + 90) continue; ({ solto: dSolto, regia: dRegia, rejeito: dRejeito, grade: dGrade, barra: dBarra, comporta: dComporta })[e.k](e, y, b); }
  for (const e of vis) if (e.k === 'preco') dPreco(e, b);
  for (const a of aneis) { a.r += dt * 460; cx.globalAlpha = Math.max(0, 1 - a.r / 260); cx.strokeStyle = COR.amb; cx.lineWidth = 7; cx.beginPath(); cx.arc(a.x, PL, a.r, 0, 7); cx.stroke(); cx.globalAlpha = 1; } aneis = aneis.filter(a => a.r < 260);
  if (!final) irmandade(J.gente, J.junto, b, pulso); else dFinal(b, dt, pulso);
  for (const c of cacos) { c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 420 * dt; c.r += c.vr * dt; cx.save(); cx.translate(c.x, c.y); cx.rotate(c.r); cx.fillStyle = c.c; cx.beginPath(); cx.moveTo(-c.s, -c.s * .6); cx.lineTo(c.s * .8, -c.s); cx.lineTo(c.s, c.s * .7); cx.lineTo(-c.s * .5, c.s); cx.closePath(); cx.fill(); cx.restore(); } cacos = cacos.filter(c => c.y < H + 40);
  for (const g of gotas) { g.v -= dt; g.x += g.vx * dt; g.y += g.vy * dt; g.vx *= .95; g.vy = g.vy * .95 + 6; cx.fillStyle = g.c; const s = g.s * Math.max(0, g.v / g.v0); cx.fillRect(g.x - s, g.y - s, s * 2, s * 2); } gotas = gotas.filter(g => g.v > 0);
  for (const g of gritos) { g.v -= dt; const k = 1 - g.v / g.v0; cx.save(); cx.translate(g.x, g.y - k * 26); const e = k < .12 ? .6 + k * 4 : 1.08 - Math.min(.08, k); cx.scale(e, e); cx.globalAlpha = Math.min(1, g.v * 5); texto(g.t, 0, 0, g.l || 190, 34, g.c, COR.bas); cx.restore(); } gritos = gritos.filter(g => g.v > 0);
}
const VIZ = []; PALAVRA.forEach((p, i) => PALAVRA.forEach((q, k) => { if (k > i && Math.hypot(p[0] - q[0], p[1] - q[1]) < 1.2) VIZ.push([i, k]); }));
// diagonais só onde não há canto reto entre os dois
PALAVRA.forEach((p, i) => PALAVRA.forEach((q, k) => { const u = q[0] - p[0], v = q[1] - p[1]; if (k > i && Math.abs(Math.abs(u) - 1) < .1 && Math.abs(v) === 1 && !PALAVRA.some(w => (w[0] === p[0] && w[1] === q[1]) || (w[0] === q[0] && w[1] === p[1])) && !(Math.max(p[1], q[1]) === 2 && Math.min(p[1], q[1]) === 1)) VIZ.push([i, k]); }));
function dFinal(b, dt, pulso) { // cada um que chegou vira um ponto da palavra
  final.t += dt; const cor = tinta(b), esc = 300 / 24.3, x0 = 30 + esc / 2, y0 = H * .3;
  if (final.t > .2) faixaY('A GENTE FAZ O NOSSO', y0 - 46, b);
  for (let i = 0; i < PALAVRA.length; i++) { const [u, v] = PALAVRA[i], x = x0 + u * esc, y = y0 + v * esc * 1.04, m = J.gente[i], quando = .25 + i / PALAVRA.length * 5.33; if (!m || final.t < quando + .35) oco(x, y, 5.4, cor, 1.8); }
  // quem já chegou dá a mão pro vizinho: a letra fecha
  for (const [c, l] of [[COR.bas, 15.5], [COR.mag, 11.5]]) { cx.strokeStyle = c; cx.lineWidth = l; cx.lineCap = 'round'; cx.beginPath(); for (const [i, k] of VIZ) { const p = final.p[i], q = final.p[k]; if (p && q && p.ok && q.ok) { cx.moveTo(p.x, p.y); cx.lineTo(q.x, q.y); } } cx.stroke(); }
  J.gente.forEach((m, i) => {
    let alvo, quando = .25 + i / PALAVRA.length * 5.33;
    if (i < PALAVRA.length) alvo = [x0 + PALAVRA[i][0] * esc, y0 + PALAVRA[i][1] * esc * 1.04]; else { alvo = [40 + (i * 61.8) % 280, y0 + 9.6 * esc * 1.04 + 24 + (i * 17) % 44]; quando = 5.6; }
    if (!final.p[i]) final.p[i] = { x: m.x, y: PL + m.y, ok: 0 }; const p = final.p[i];
    if (final.t > quando) { const k = 1 - Math.exp(-dt * 13); p.x += (alvo[0] - p.x) * k; p.y += (alvo[1] - p.y) * k; if (!p.ok && Math.hypot(alvo[0] - p.x, alvo[1] - p.y) < 6) { p.ok = 1; p.s = 1; if (i % 2 === 0) SOM.nota([261.6, 311.1, 349.2, 392, 466.2][i % 5] * (1 + Math.floor(i / 23) * .5), .14, 'triangle', .1); } }
    else p.y += Math.sin(final.t * 3 + i) * .2;
    p.s = Math.max(0, (p.s || 0) - dt * 4); const r = (i < PALAVRA.length && p.ok ? 6 : 7) + p.s * 4 + pulso * .5;
    if (!(p.ok && i < PALAVRA.length)) { cx.fillStyle = COR.bas; cx.beginPath(); cx.arc(p.x, p.y, r + 2, 0, 7); cx.fill(); } cx.fillStyle = COR.mag; cx.beginPath(); cx.arc(p.x, p.y, r, 0, 7); cx.fill(); rosto(p.x, p.y, m.tp === 1 && !m.casca ? 0 : m.tp, m.id, r / 7.6);
  });
}

/* ---------- acontecimentos ---------- */
const ESC = [261.6, 311.1, 349.2, 392, 466.2, 523.3, 622.3, 698.5];
let serie = 0, serieT = 0;
const espirra = (x, y, n, c, f) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = rnd(40, f || 200), t = rnd(.25, .6); gotas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, v: t, v0: t, s: rnd(1.5, 4), c }); } };
const grita = (t, x, y, c, v, l) => { gritos = gritos.filter(g => Math.abs(g.y - y) > 34).slice(-2); gritos.push({ t, x: Math.max(100, Math.min(260, x)), y, c, v: v || .9, v0: v || .9, l }); };
let queda = {}, quedaT = 0;
const PORQUE = { muro: 'Junta e mira na brecha', grade: 'Solta antes da grade', vip: 'O VIP cobra em gente', rejeito: 'Junta e desvia do rejeito', preco: 'Solta ou sai da mira', comporta: '' };
function ouve(f, b) {
  if (f.q === 'pega') { if (J.t - serieT > 1.2) serie = 0; serieT = J.t; SOM.nota(ESC[Math.min(7, serie++)], .16, 'triangle', .22); espirra(f.x, PL + f.y, 6, COR.amb, 130); qtPulo = 1; if (f.tp && !avisos['tp' + f.tp]) { avisos['tp' + f.tp] = 1; fala(['', 'Cascudo: aguenta uma pancada', 'Martelo: empurra por três', 'Antena: pega de longe'][f.tp], 1.6); } }
  if (f.q === 'regia') { [0, 3, 5].forEach((k, i) => setTimeout(() => SOM.nota(ESC[k], .3, 'triangle', .22), i * 70)); espirra(f.x, PL + f.y, 18, COR.amb); grita('+4', f.x, PL - 60, COR.amb); qtPulo = 1; }
  if (f.q === 'junta') SOM.nota(150, .12, 'sine', .3, 70);
  if (f.q === 'espalha') { SOM.sopro(.16, 900, .12, 2600); if (f.noTempo) { aneis.unshift({ x: f.x, r: 20 }); grita('NO TEMPO', f.x, PL - 78, COR.amb, .7, 130); if (!avisos.cx) { avisos.cx = 1; fala('Soltou na caixa: chama de longe', 2); } SOM.nota(523.3, .2, 'square', .06, 1046); } }
  if (f.q === 'perde') { espirra(f.x, PL + f.y, 5, COR.mag, 160); queda[f.como] = (queda[f.como] || 0) + 1; quedaT = J.t; tremor = Math.min(1, tremor + .16); qtPulo = -1; }
  if (f.q === 'casca') { espirra(f.x, PL + f.y, 7, tinta(b), 160); SOM.sopro(.08, 2400, .2); }
  if (f.q === 'mira') SOM.nota(880, .08, 'square', .08);
  if (f.q === 'carimbo') { const m = J.ev; marcas.push({ x: f.x, y: PL, b, r: rnd(-.25, .25) }); tremor = Math.min(1, tremor + .4); SOM.nota(95, .22, 'sine', .7, 42); SOM.sopro(.12, 500, .4); if (!f.q9 && f.q === 'carimbo') espirra(f.x, PL, 10, tinta(b), 240); }
  if (f.q === 'comporta') {
    tremor = 1; SOM.nota(80, .4, 'sine', .9, 32); SOM.sopro(.45, f.ok ? 700 : 260, .6, 120); const e = J.ev.find(e => e.k === 'comporta' && e.caiu && !e.visto); if (e) e.visto = 1; const y = e ? e.vy : PL - 80;
    if (f.ok) { parado = .07; for (let i = 0; i < 46; i++) cacos.push({ x: rnd(0, 360), y: y + rnd(-26, 26), vx: rnd(-150, 150), vy: rnd(-330, -20), r: rnd(0, 6), vr: rnd(-9, 9), s: rnd(5, 17), c: tinta(e.b) }); espirra(f.x, y, 26, COR.mag, 340); grita(f.ultima ? 'PASSOU TODO MUNDO' : 'ABRIU NO PESO', 180, PL - 150, COR.amb, 1.2, 240); }
    else { fala(J.junto || f.p >= f.n ? (f.p < f.n ? `Faltou gente: ${f.p} de ${f.n}` : 'Tem que segurar junto') : `Tem que segurar junto, com ${f.n}`, 2, 1); SOM.abafa(300, 1.4); }
  }
  if (f.q === 'chegou') { final = { t: 0, p: [] }; $('#pausa').style.visibility = 'hidden'; fala('', 0); }
  if (f.q === 'fim') { SOM.abafa(180, 6); fase = 'caindo'; setTimeout(fecha, 1500); grita('O RIO LEVOU', 180, PL - 60, COR.pap, 1.5, 260); }
}
function fala(t, s, ruim) { const d = $('#dica'); if (t) { d.firstElementChild.textContent = t; d.className = 'on' + (ruim ? ' ruim' : ''); dicaAte = performance.now() + s * 1000; } else d.className = ''; }
const AULA = { barra: 'Segura na brecha', grade: 'Solta pra passar na grade', comporta: 'Junta todo mundo e empurra', preco: 'Solta ou sai da mira', rejeito: 'Desvia do rejeito', vip: 'Passa pela brecha sem placa' };
function dicas(b) {
  if (quedaT && J.t - quedaT > .3) { const k = Object.keys(queda).sort((p, q) => queda[q] - queda[p])[0], n = queda[k]; if (PORQUE[k]) { grita('−' + n, 180, PL - 96, COR.pap, .9, 60 + String(n).length * 16); fala(PORQUE[k], 1.7, 1); } SOM.abafa(n > 3 ? 380 : 900, Math.min(1.6, .5 + n * .08)); SOM.nota(130, .25, 'sawtooth', .12, 60); queda = {}; quedaT = 0; }
  if (performance.now() < dicaAte) return;
  if (b > 1 && b < 6.6 && !avisos.j) return fala(b < 4.2 ? 'Segura o dedo na tela' : 'Arrasta pra levar a irmandade', .25);
  if (b > 7.4 && b < 11 && J.junto) return fala('Agora solta', .25);
  for (let i = J.primeiro; i < J.ev.length; i++) { const e = J.ev[i]; if (e.b > b + 3.4) break; if (e.b < b - .1) continue; const k = e.k === 'barra' && e.v.some(v => v.vip) ? 'vip' : e.k; if (!AULA[k]) continue; const c = avisos[k] = avisos[k] || new Set(); if (c.has(e.id) || c.size < (modo === 'boa' ? 2 : 1)) { c.add(e.id); return fala(AULA[k], .25); } }
  if (!avisos.cx && ((b > 21 && b < 24.5) || (b > 81 && b < 84))) return fala('Solta junto com a caixa e chama mais gente', .25);
  if (dicaAte) { dicaAte = 0; fala(''); }
}

/* ---------- relógio ---------- */
let antes = 0, lentos = 0, contaQ = 0, demo = 0;
function roda(ag) {
  requestAnimationFrame(roda);
  const dt = Math.min(.05, (ag - antes) / 1000 || .016); antes = ag; tremor = Math.max(0, tremor - dt * 2.4);
  if (fase === 'inicio') return vitrine(dt);
  if (fase !== 'jogo' && fase !== 'caindo') return;
  // celular fraco: a água perde resolução antes de perder quadro
  contaQ++; if (dt > .026) lentos++; if (contaQ === 90) { if (lentos > 40 && qualidade > .5) { qualidade -= .25; mede(); } contaQ = lentos = 0; }
  const s = SOM.tempo(), b = s / C.B;
  if (parado > 0) parado -= dt; else if (fase === 'jogo') { let n = 0; while (J.t < s && !J.fim && n++ < 60) { J.passo(Math.min(1 / 90, Math.max(.0005, s - J.t))); while (J.fila.length) ouve(J.fila.shift(), J.batida); } }
  if (!final) dicas(b);
  quadro(parado > 0 ? J.batida : b, dt); painel(b, dt);
  if (final && (b >= C.FIM || final.t > 9.3)) fecha();
}
let ultN = -1; const mini = $('#mini').getContext('2d');
function palavra(c, larg, n, corOco, corCheio, x0, y0) { const e = larg / 24.3; c.strokeStyle = corCheio; c.lineWidth = e * .84; c.lineCap = 'round'; c.beginPath(); for (const [i, k] of VIZ) if (i < n && k < n) { c.moveTo(x0 + (PALAVRA[i][0] + .5) * e, y0 + (PALAVRA[i][1] + .5) * e); c.lineTo(x0 + (PALAVRA[k][0] + .5) * e, y0 + (PALAVRA[k][1] + .5) * e); } c.stroke(); PALAVRA.forEach(([u, v], i) => { const x = x0 + (u + .5) * e, y = y0 + (v + .5) * e; c.beginPath(); c.arc(x, y, e * (i < n ? .44 : .3), 0, 7); if (i < n) { c.fillStyle = corCheio; c.fill(); } else { c.strokeStyle = corOco; c.lineWidth = e * .11; c.stroke(); } }); }
function painel(b) {
  const n = J.gente.length; $('#linha').style.width = Math.min(100, b / C.FIM_JOGO * 100) + '%';
  if (n !== ultN) { ultN = n; $('#qt').textContent = n; mini.clearRect(0, 0, 336, 126); palavra(mini, 330, n, '#efebe2aa', COR.mag, 2, 0); }
  qtPulo *= .88; $('#qt').style.transform = `scale(${1 + Math.abs(qtPulo) * .28}) rotate(${qtPulo < 0 ? qtPulo * 8 : 0}deg)`; $('#qt').style.color = qtPulo < -.2 ? COR.pap : COR.mag;
}
function vitrine(dt) { // atrás do título, a irmandade mostra a regra sozinha
  if (!J || !J.demo) { J = new Jogo('boa', 6); J.demo = 1; J.ev = []; while (J.gente.length < 34) { const i = J.gente.length; J.entra(180, 0, [0, 0, 1, 0, 2, 0, 3][i % 7]); } }
  demo += dt; const c = (demo % 5.33) / 5.33; if (c < .5) J.aperta(180 + Math.sin(demo * 1.6) * 80); else J.solta(); J.passo(dt); J.fila.length = 0;
  const g = PL; PL = H * .49; J.gente.forEach(m => m.y *= 1); quadro(J.t / C.B % 40, dt); PL = g;
}

/* ---------- fluxo ---------- */
const telas = id => document.querySelectorAll('.screen').forEach(e => e.classList.toggle('on', e.id === id));
function comeca(m) {
  if (fase === 'indo') return; modo = m; fase = 'indo'; const eu = ++partida;
  Promise.resolve(SOM.destrava()).catch(() => {}).then(() => {
    if (eu !== partida) return; J = new Jogo(m, 6); final = null; gotas = []; cacos = []; marcas = []; aneis = []; gritos = []; avisos = {}; queda = {}; quedaT = 0; ultN = -1; tremor = 0; parado = 0;
    telas(''); $('#hud').classList.add('on'); $('#pausa').style.visibility = ''; fala(''); dicaAte = 0; SOM.toca(0); fase = 'jogo';
  });
}
function pausa() { if (fase !== 'jogo' || final) return; fase = 'pausa'; J.volta = SOM.tempo(); SOM.para(); J.junto = false; dedo = null; telas('pausado'); $('#dica').className = ''; }
function volta() { if (fase !== 'pausa') return; telas(''); fase = 'volta'; SOM.destrava(); const eu = partida; let k = 3; const bate = () => { if (eu !== partida || fase !== 'volta') return; if (k === 0) { fala(''); dicaAte = 0; SOM.toca(J.volta); fase = 'jogo'; return; } fala(String(k), 1); SOM.nota(k === 1 ? 784 : 523, .09, 'square', .1); k--; setTimeout(bate, C.B * 1000); }; quadro(J.batida, 0); bate(); }
function sair() { partida++; SOM.para(); fase = 'inicio'; J = null; final = null; $('#hud').classList.remove('on'); $('#dica').className = ''; telas('inicio'); recordes(); }
let res = null;
function fecha() {
  if (fase === 'fim' || (fase !== 'jogo' && fase !== 'caindo')) return; const eu = partida; fase = 'fim'; setTimeout(() => { if (eu === partida && fase === 'fim') SOM.para(); }, 6000);
  const n = J.fim === 'chegou' ? J.gente.length : 0, k = 'utm.superacao.' + modo, ant = +(guarda(k) || 0); if (n > ant) guarda(k, n);
  const M = C.META; res = { n, modo, comp: Math.floor(J.batida / 4) };
  const [t, f] = J.fim === 'levou' ? ['O rio levou', `Você foi até o compasso ${res.comp} de 57. Sozinho, ninguém atravessa.`] : n >= M ? ['A gente fez o nosso chão', n > M ? `Chão fechado, e ainda sobraram ${n - M} pra segurar a ponta.` : 'Chão fechado, sem um buraco.'] : n >= 40 ? ['Quase chão', `Faltaram ${M - n} pra fechar a palavra.`] : n >= 15 ? ['Chão com buraco', `Faltaram ${M - n}. Se espalha mais entre uma barreira e outra.`] : ['Faltou gente', `Faltaram ${M - n}. Solta o dedo sempre que o rio abrir.`];
  $('#oModo').textContent = `Modo Superação · ${J.M.nome.toLowerCase()}`; $('#oTit').textContent = t; $('#oFrase').textContent = f; $('#nC').textContent = n; $('#nP').textContent = J.mortos; $('#nT').textContent = J.chamadas;
  $('#oRec').textContent = n > ant ? 'Seu recorde neste aparelho.' : ant ? `Seu recorde neste modo: ${ant}.` : ''; res.t = t; res.p = J.mortos;
  const g = $('#grande').getContext('2d'); g.clearRect(0, 0, 960, 360); palavra(g, 900, n, '#efebe2', COR.mag, 10, 3);
  $('#hud').classList.remove('on'); $('#dica').className = ''; telas('over'); $('#over').scrollTop = 0;
}
function recordes() { const a = guarda('utm.superacao.boa'), p = guarda('utm.superacao.pesado'); $('#sBoa').textContent = a ? `Seu recorde: ${a}` : 'Pra conhecer o rio. 2 min e meio.'; if (p) $('#sPes').textContent = `Ficou sem ninguém, acabou. Seu recorde: ${p}`; }
function fazCard() {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1920; const x = c.getContext('2d'); x.fillStyle = COR.pap; x.fillRect(0, 0, 1080, 1920);
  x.lineCap = 'round'; for (let i = 0; i < 46; i++) { const u = i / 45; for (let y = 560; y < 1330; y += 22) { const e = Math.exp(-Math.pow((y - 945) / 260, 2)), X = y => { const ee = Math.exp(-Math.pow((y - 945) / 260, 2)); return 540 + (u - .5) * 1080 * (1 + ee * .9) + Math.sin(y * .006 + u * 9) * 14; }; x.lineWidth = 2 + 5 * Math.abs(Math.sin(i * 7.3 + y * .01)); x.strokeStyle = COR.bas; x.beginPath(); x.moveTo(X(y), y); x.lineTo(X(y + 18), y + 18); x.stroke(); } }
  x.fillStyle = COR.pap; x.fillRect(60, 700, 960, 470); x.strokeStyle = COR.bas; x.lineWidth = 8; x.strokeRect(60, 700, 960, 470); palavra(x, 860, res.n, COR.bas, COR.mag, 110, 772);
  const T = (t, px, X, y, cor, m) => { x.font = `400 ${px}px Anton, Impact, sans-serif`; x.fillStyle = cor; x.fillText(t, X, y, m || 920); };
  x.textBaseline = 'alphabetic'; for (const [d, cor] of [[12, COR.mag], [0, COR.bas]]) { T('MODO', 230, 76 + d, 300 + d, cor); T('SUPERAÇÃO', 210, 76 + d, 530 + d, cor); }
  T(res.n ? `${res.n} CHEGARAM COMIGO` : `FUI ATÉ O COMPASSO ${res.comp}`, 120, 76, 1470, COR.bas); x.font = '700 46px "Archivo Narrow", sans-serif'; x.fillText(`O rio levou ${res.p}. Modo ${REGRA.MODOS[res.modo].nome.toLowerCase()}.`, 78, 1546);
  x.fillStyle = COR.bas; x.fillRect(0, 1640, 1080, 280); T('IRMANDADE DE MUTANTES · FLVXL', 66, 76, 1745, COR.pap); x.font = '700 42px "Archivo Narrow", sans-serif'; x.fillStyle = COR.pap; x.fillText('mcflavioxl.github.io/utm · @aintifada', 78, 1820); return c.toDataURL('image/png');
}

/* ---------- mão ---------- */
let dedo = null; const px = e => (e.clientX - palco.getBoundingClientRect().left) / S;
cv.addEventListener('pointerdown', e => { if (fase !== 'jogo' || final) return; e.preventDefault(); dedo = e.pointerId; try { cv.setPointerCapture(dedo); } catch (_) {} J.aperta(px(e)); if (J.batida > 1) avisos.j = 1; });
cv.addEventListener('pointermove', e => { if (e.pointerId === dedo && fase === 'jogo') J.aperta(px(e)); });
const tira = e => { if (e.pointerId === dedo) { dedo = null; if (J && fase === 'jogo') J.solta(); } }; addEventListener('pointerup', tira); addEventListener('pointercancel', tira);
addEventListener('contextmenu', e => { if (e.target === cv) e.preventDefault(); });
const tec = {}; let tx = 180;
addEventListener('keydown', e => { if (['ArrowLeft', 'ArrowRight', ' '].includes(e.key) && fase === 'jogo') { e.preventDefault(); tec[e.key] = 1; } if ((e.key === 'Escape' || e.key === 'p') && !e.repeat) fase === 'jogo' ? pausa() : volta(); });
addEventListener('keyup', e => { delete tec[e.key]; if (fase === 'jogo' && dedo === null && !Object.keys(tec).length) J.solta(); });
setInterval(() => { const d = (tec.ArrowRight ? 1 : 0) - (tec.ArrowLeft ? 1 : 0); if (fase === 'jogo' && (d || tec[' '])) { if (!J.junto) tx = 180; tx = Math.max(20, Math.min(340, tx + d * 8)); J.aperta(tx); avisos.j = 1; } }, 16);
$('#startBtn').onclick = () => comeca('boa'); $('#bPesado').onclick = () => comeca('pesado'); $('#againBtn').onclick = () => comeca(modo); $('#bDeNovo').onclick = () => comeca(modo);
$('#pausa').onclick = pausa; $('#bVolta').onclick = volta; $('#bSai').onclick = sair; $('#bModos').onclick = sair;
$('#bSom').onclick = e => { SOM.liga(!SOM.ligado()); e.target.textContent = 'Som: ' + (SOM.ligado() ? 'ligado' : 'desligado'); };
$('#bTremor').onclick = e => { tremorOn = !tremorOn; guarda('utm.superacao.tremor', tremorOn ? 1 : 0); e.target.textContent = 'Tremor: ' + (tremorOn ? 'ligado' : 'desligado'); };
if (guarda('utm.superacao.tremor') === '0' || matchMedia('(prefers-reduced-motion:reduce)').matches) { tremorOn = false; $('#bTremor').textContent = 'Tremor: desligado'; }
$('#shareBtn').onclick = () => { $('#cardImg').src = fazCard(); telas('card'); }; $('#bFecha').onclick = () => telas('over');
document.addEventListener('visibilitychange', () => { if (document.hidden) pausa(); });
document.fonts.load('20px Anton').catch(() => {});
SOM.carrega('mutantes.mp3').then(() => { $('#startBtn').disabled = $('#bPesado').disabled = false; recordes(); if (SOM.falhou()) $('#sBoa').textContent = 'A faixa não carregou. Dá pra jogar sem som.'; });
if (/github\.io$/.test(location.hostname)) { const s = document.createElement('script'); s.src = '../contador.js'; document.body.append(s); }
// para os testes: anda a partida com um piloto, sem som, e desenha só o último quadro
window.__MS = { get J() { return J; }, get fase() { return fase; }, SOM, foto(m, b, piloto) {
  if (fase !== 'teste' || modo !== m || J.batida > b) { modo = m; J = new Jogo(m, 6); final = null; gotas = []; cacos = []; marcas = []; aneis = []; gritos = []; avisos = {}; queda = {}; telas(''); $('#hud').classList.add('on'); fase = 'teste'; }
  while (J.batida < b && !J.fim) { piloto(J); J.passo(1 / 60); while (J.fila.length) ouve(J.fila.shift(), J.batida); const r = b - J.batida; if (r < 1.2) { dicas(J.batida); quadro(J.batida, 1 / 60); painel(J.batida); } }
  if (final) { for (let i = 0; i < (b - J.batida) * 40; i++) quadro(J.batida + i / 40, 1 / 60); }
} };
requestAnimationFrame(roda);
}
