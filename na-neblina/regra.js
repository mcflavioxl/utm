/* NA NEBLINA · regra (sem tela e sem som). Você enxerga pelo ouvido:
   o toque bate o tambor, o som corre na água e acende o que encontra. No tempo, ele vai longe.
   Unidade de tempo: batida (99 BPM). O rio anda V por batida. x vai de -6 a 6; z positivo = à frente. */
(function (raiz) {
'use strict';
const C = { BPM: 99, B: 60 / 99, V: 5, INTRO: 32, FIM: 160, CAIS: 163, CORRE: 26, LADO: 4.6, CANOA: .5, PEGA: 1.05 };
const MODOS = {
  boa: { nome: 'De boa', bom: .2, ok: .32, vista: 9, acende: 4.2, vao: [2.5, 1.95], anda: 2.7, minimo: 1, lanchas: [60, 92, 124] },
  pesado: { nome: 'Pesado', bom: .15, ok: .26, vista: 6, acende: 2.8, vao: [2.0, 1.5], anda: 3.7, minimo: 0, lanchas: [48, 68, 88, 104, 120, 140] },
};
function sorte(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const NG = 34;
function rio(modo, semente) {
  const M = MODOS[modo], R = sorte(semente), P = [], G = [], A = []; let c = 0; const linhas = [];
  for (let b = 10; b < C.FIM - 2; b += 2) {
    const p = Math.max(0, (b - C.INTRO) / (C.FIM - C.INTRO)), calmo = b < C.INTRO, g = calmo ? 2.9 : M.vao[0] + (M.vao[1] - M.vao[0]) * p, d = calmo ? 1.7 : M.anda;
    c += (R() * 2 - 1) * d; if (Math.abs(c) > 6 - g * .8) c = Math.sign(c) * (6 - g * .8) - Math.sign(c) * R() * 1.5; linhas.push({ b, c, g });
    if (calmo && b % 4) continue; const folga = Math.floor(b / 4) % 8 === 7; // respiro a cada oito compassos
    for (const l of [-1, 1]) { let x = c + l * (g + .55 + R() * .25), i = 0; while (Math.abs(x) < 7) { if (R() < (folga ? .3 : i ? .62 : .93)) { const r = .55 + R() * .75; P.push({ x: x + l * r * .4, z: (b + (R() - .5) * .5) * C.V, r, t: R() < .26 ? 1 : 0, s: R(), luz: 0 }); } x += l * (2 + R() * 1.1); i++; } }
  }
  const acha = b => linhas.reduce((p, q) => Math.abs(q.b - b) < Math.abs(p.b - b) ? q : p);
  for (let k = 0; k < NG; k++) { const b = k < 2 ? [17, 25][k] : 33 + (k - 2) * (157 - 33) / (NG - 3), l = acha(b); G.push({ x: Math.max(-5.4, Math.min(5.4, l.c + (R() * 2 - 1) * l.g * .55)), z: b * C.V, luz: 0, k }); }
  for (let z = -10; z < C.CAIS * C.V + 60; z += 3.4) for (const l of [-1, 1]) if (R() < .82) A.push({ x: l * (8.2 + R() * 5), z: z + R() * 2, h: 3.4 + R() * 2.8, s: R(), luz: 0 });
  const PP = P.filter(p => !G.some(g => Math.hypot(g.x - p.x, g.z - p.z) < p.r + 1.5)); PP.sort((a, b) => a.z - b.z); return { P: PP, G, A, linhas };
}
class Jogo {
  constructor(modo = 'boa', semente = 2) { this.modo = modo; this.M = MODOS[modo]; Object.assign(this, rio(modo, semente)); this.b = 0; this.x = 0; this.vx = 0; this.alvo = 0; this.casco = 3; this.garrafas = []; this.ondas = []; this.fila = []; this.seq = 0; this.maior = 0; this.bons = 0; this.toques = 0; this.batidas = 0; this.fim = null; this.imune = 0; this.farol = 0; this.fecha = 0; this.ult = -9; this.L = this.M.lanchas.map(b => ({ b, x: 0, trava: false, luz: 0, passou: false })); this.R = sorte(semente + 9); }
  avisa(q, d) { this.fila.push(Object.assign({ q }, d)); }
  z() { return this.b < C.FIM ? this.b * C.V : C.FIM * C.V + (C.CAIS - C.FIM) * C.V * (1 - Math.pow(1 - Math.min(1, (this.b - C.FIM) / 6), 2)); }
  zl(l) { return (l.b - this.b) * C.V * 2.6; }              // a lancha vem de frente
  leva(x) { this.alvo = Math.max(-6, Math.min(6, x)); }
  bate(b, x) { // toque: b = batida em que o dedo encostou
    if (this.fim) return; this.leva(x); this.toques++; const e = b - Math.round(b), a = Math.abs(e), M = this.M, cedo = b - this.ult < .42; this.ult = b;
    const nota = cedo ? 0 : a <= M.bom ? 2 : a <= M.ok ? 1 : 0; if (nota === 2) { this.seq++; this.bons++; this.maior = Math.max(this.maior, this.seq); } else if (nota === 0) this.seq = 0;
    this.ondas.push({ b, x: this.x, z: this.z(), ate: [13, 38, 64][nota], n: nota }); if (this.ondas.length > 4) this.ondas.shift();
    if (nota === 2 && this.seq % 16 === 0) { this.farol = this.b + 2; this.avisa('farol', {}); } this.avisa('tambor', { nota, seq: this.seq, e });
  }
  bateu(como, x) { if (this.b < this.imune) return; this.imune = this.b + 3; this.batidas++; this.seq = 0; this.fecha = this.b + 4; if (this.casco > this.M.minimo) this.casco--; this.avisa('bateu', { como, x, casco: this.casco }); if (this.casco <= 0) { this.fim = 'afundou'; this.avisa('afundou', {}); } }
  anda(db) {
    if (this.fim) return; const b0 = this.b; this.b += db; const b = this.b, z = this.z(), M = this.M;
    const quer = Math.max(-C.LADO, Math.min(C.LADO, (this.alvo - this.x) * 2.7)); this.vx += (quer - this.vx) * Math.min(1, db * 6); this.x += this.vx * db;
    this.ondas = this.ondas.filter(o => (b - o.b) * C.CORRE < o.ate + 24);
    const chega = (o, e) => { const r = (b - o.b) * C.CORRE, d = Math.hypot(e.x - o.x, e.z - o.z); return d <= r && d > r - C.CORRE * db - 3 && d < o.ate; }, claro = b < this.farol || b % 32 < 1 && b > 8;
    for (const L of [this.P, this.G, this.A]) for (const e of L) { const dz = e.z - z; if (dz < -14) continue; if (dz > 78) break; e.luz = Math.max(0, e.luz - db / M.acende); if (claro && dz > -2) e.luz = Math.max(e.luz, .8); for (const o of this.ondas) if (chega(o, e)) e.luz = 1; }
    if (b < C.FIM) {
      for (const p of this.P) { const dz = p.z - z; if (dz < -2) continue; if (dz > 3) break; if (Math.hypot(p.x - this.x, dz * .8) < p.r * .86 + C.CANOA) { this.bateu('pedra', p.x); this.x += Math.sign(this.x - p.x || 1) * db * 9; } }
      for (const g of this.G) if (!g.foi && Math.hypot(g.x - this.x, g.z - z) < C.PEGA + .35) { g.foi = true; this.garrafas.push(g.k); this.avisa('garrafa', { k: g.k, x: g.x }); } else if (!g.foi && g.z < z - 3) { g.foi = true; g.perdeu = true; }
    }
    for (const l of this.L) { const d = this.zl(l); if (d > 80 || l.passou) continue; if (!l.veio) { l.veio = true; l.x = this.x > 0 ? 3 : -3; this.avisa('lancha', {}); } if (d > 26) l.x += (this.x - l.x) * Math.min(1, db * 1.1); else if (!l.trava) { l.trava = true; this.avisa('trava', { x: l.x }); } if (d < 1.6 && d > -1.6 && Math.abs(l.x - this.x) < 1.5) this.bateu('lancha', l.x); if (d < -6) l.passou = true; }
    for (let q = Math.floor(b0) + 1; q <= b; q++) this.avisa('tempo', { b: q });
    if (b >= C.CAIS + 3.4) { this.fim = 'chegou'; this.avisa('chegou', {}); }
  }
}
raiz.REGRA = { C, MODOS, NG, Jogo, sorte }; if (typeof module !== 'undefined') module.exports = raiz.REGRA;
})(typeof window !== 'undefined' ? window : globalThis);
