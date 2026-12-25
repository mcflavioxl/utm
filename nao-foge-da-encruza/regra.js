/* NÃO FOGE DA ENCRUZA · regra (sem tela e sem som; roda no navegador e no Node).
   Cobrinha pelo avesso: cruzar o próprio rastro fecha a encruza e acende o que ficou dentro.
   Um passo = meia batida de Galactus (77 BPM). Quadra (x,z) tem as esquinas (x,z) e (x+1,z+1). */
(function (raiz) {
'use strict';
const C = { BPM: 77, P: 30 / 77, W: 6, H: 10, INI: 16, FIM: 316, PERDAO: .3 }; // INI e FIM em passos
const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // cima, direita, baixo, esquerda
const BAIRROS = [
  { n: 'Caxias', cap: 1, lata: 0 }, { n: 'Penha', cap: 1, lata: 2 }, { n: 'Manguinhos', cap: 2, lata: 2 }, { n: 'Maré', cap: 2, lata: 3 }, { n: 'Galáxia', cap: 3, lata: 3 },
];
const MODOS = {
  boa: { nome: 'De boa', meta: .7, faro: .4, passoCap: 2, folego: 99, capMais: 0, lata: 40 },
  pesado: { nome: 'Pesado', meta: .8, faro: .75, passoCap: 2, folego: 3, capMais: 1, lata: 24 },
};
function sorte(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const { W, H } = C, no = (x, z) => z * (W + 1) + x, ex = n => n % (W + 1), ez = n => Math.floor(n / (W + 1));
const dentro = (x, z) => x >= 0 && z >= 0 && x <= W && z <= H;
const aresta = (a, b) => a < b ? a * 100 + b : b * 100 + a;
// as duas quadras de cada lado de um pedaço de rua (-1 = fora do bairro)
function lados(a, b) { if (a > b) [a, b] = [b, a]; const x = ex(a), z = ez(a); const q = (x, z) => x < 0 || z < 0 || x >= W || z >= H ? -1 : z * W + x; return b === a + 1 ? [q(x, z - 1), q(x, z)] : [q(x - 1, z), q(x, z)]; }
// o que o rastro e o chão aceso cercam: água entrando de fora, só não passa rastro nem quadra acesa
function cercadas(acesa, rastro) {
  const V = new Uint8Array(W * H), F = []; const muro = new Set(rastro);
  const entra = q => { if (q >= 0 && !V[q] && !acesa[q]) { V[q] = 1; F.push(q); } };
  for (let x = 0; x < W; x++) { if (!muro.has(aresta(no(x, 0), no(x + 1, 0)))) entra(x); if (!muro.has(aresta(no(x, H), no(x + 1, H)))) entra((H - 1) * W + x); }
  for (let z = 0; z < H; z++) { if (!muro.has(aresta(no(0, z), no(0, z + 1)))) entra(z * W); if (!muro.has(aresta(no(W, z), no(W, z + 1)))) entra(z * W + W - 1); }
  while (F.length) { const q = F.pop(), x = q % W, z = Math.floor(q / W);
    if (x > 0 && !muro.has(aresta(no(x, z), no(x, z + 1)))) entra(q - 1); if (x < W - 1 && !muro.has(aresta(no(x + 1, z), no(x + 1, z + 1)))) entra(q + 1);
    if (z > 0 && !muro.has(aresta(no(x, z), no(x + 1, z)))) entra(q - W); if (z < H - 1 && !muro.has(aresta(no(x, z + 1), no(x + 1, z + 1)))) entra(q + W); }
  // só vale o pedaço que encosta no rastro (buraco de lata precisa ser cercado de novo)
  const R = [], T = new Uint8Array(W * H), bt = new Set(); rastro.forEach(r => lados(Math.floor(r / 100), r % 100).forEach(q => bt.add(q)));
  for (let q = 0; q < W * H; q++) { if (V[q] || acesa[q] || T[q]) continue; const g = [], P = [q]; T[q] = 1; let vale = false;
    while (P.length) { const k = P.pop(), x = k % W, z = Math.floor(k / W); g.push(k); if (bt.has(k)) vale = true; for (const [a, b] of DIR) { const i = x + a, j = z + b, m = j * W + i; if (i >= 0 && j >= 0 && i < W && j < H && !T[m] && !V[m] && !acesa[m]) { T[m] = 1; P.push(m); } } }
    if (vale) R.push(...g); }
  return R;
}
class Jogo {
  constructor(modo = 'boa', semente = 3) {
    this.modo = modo; this.M = MODOS[modo]; this.R = sorte(semente * 91 + 5); this.passo = 0; this.p = 0; this.t = 0;
    this.fila = []; this.total = 0; this.encruzas = 0; this.maior = 0; this.presos = 0; this.cortes = 0; this.folego = this.M.folego; this.fim = null; this.acesos = 0; this.lacos = []; this.nivel = -1; this.bairro(0);
  }
  avisa(q, d) { this.fila.push(Object.assign({ q }, d)); }
  bairro(n) {
    this.nivel = n; this.B = BAIRROS[Math.min(n, 4)]; this.acesa = new Uint8Array(W * H); this.no = no(3, H - 1); this.dir = 0; this.quer = null; this.rastro = []; this.nos = [this.no]; this.tonto = 0;
    this.caps = []; this.latas = []; this.pausa = n ? 6 : 0; this.desde = this.passo; this.nasc = [];
    const q = this.B.cap + this.M.capMais; for (let i = 0; i < q; i++) this.nasc.push({ em: this.passo + (n ? 10 : 56) + i * 14 });
    this.proxLata = this.B.lata ? this.passo + 24 : 1e9; this.avisa('bairro', { n, nome: this.B.n });
  }
  get meta() { return Math.ceil(W * H * this.M.meta); }
  get acesasN() { let s = 0; for (const a of this.acesa) s += a; return s; }
  pode(n, d) { return dentro(ex(n) + DIR[d][0], ez(n) + DIR[d][1]); }
  vai(n, d) { return no(ex(n) + DIR[d][0], ez(n) + DIR[d][1]); }
  // dedo ou tecla: vale para a próxima esquina, ou para a que acabou de passar
  vira(d) {
    if (this.fim) return;
    if (this.passo >= C.INI && this.p < C.PERDAO && d !== this.dir && d !== (this.dir + 2) % 4 && this.pode(this.no, d) && !this.tonto && !this.pausa) { this.dir = d; this.quer = null; this.avisa('vira', { tarde: true }); return; }
    this.quer = d; this.avisa('vira', {});
  }
  proxima() { // para onde vai na próxima esquina, se nada mudar
    const n = this.vai(this.no, this.dir); return this.escolhe(n, this.quer);
  }
  escolhe(n, q) {
    if (q !== null && this.pode(n, q)) return q;
    if (this.pode(n, this.dir)) return this.dir;
    const a = (this.dir + 1) % 4, b = (this.dir + 3) % 4; const pa = this.pode(n, a), pb = this.pode(n, b);
    if (pa && pb) { const x = ex(n), z = ez(n); const esp = d => DIR[d][0] > 0 ? W - x : DIR[d][0] < 0 ? x : DIR[d][1] > 0 ? H - z : z; return esp(a) >= esp(b) ? a : b; }
    return pa ? a : pb ? b : (this.dir + 2) % 4;
  }
  naLuz(n) { const x = ex(n), z = ez(n); for (const [a, b] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) { const i = x + a, j = z + b; if (i >= 0 && j >= 0 && i < W && j < H && this.acesa[j * W + i]) return true; } return false; }
  anda(dt) { // dt em segundos
    if (this.fim) return; this.t += dt; this.p += dt / C.P;
    while (this.p >= 1 && !this.fim) { this.p -= 1; this.passo++; this.esquina(); }
  }
  esquina() {
    if (this.passo > C.FIM) { this.fim = 'chegou'; this.total += 0; this.avisa('chegou', {}); return; }
    if (this.passo <= C.INI) return;
    if (this.pausa) { if (--this.pausa === 0) this.avisa('valendo', {}); return; }
    if (this.tonto) { this.tonto--; }
    else {
      const de = this.no, para = this.vai(de, this.dir), r = aresta(de, para), l = lados(de, para); const luz = l.some(q => q >= 0 && this.acesa[q]);
      const k = this.rastro.indexOf(r);
      if (k >= 0) { this.rastro.splice(k); this.nos.splice(k + 1); } // voltou por cima: enrola a linha
      else if (!luz) { if (!this.rastro.length) this.nos = [de]; this.rastro.push(r); }
      this.no = para; if (!luz && k < 0) this.nos.push(para); this.avisa('passo', { n: para });
      if (this.rastro.length && k < 0) { const c = cercadas(this.acesa, this.rastro); if (c.length) this.fecha(c, para); }
      if (this.quer !== null && !this.pode(para, this.quer)) { /* esquina sem essa rua: o pedido espera a próxima */ this.dir = this.escolhe(para, null); }
      else { this.dir = this.escolhe(para, this.quer); this.quer = null; }
    }
    if (this.fim || this.pausa) return;
    this.capitaes(); this.pasteuriza();
  }
  fecha(c, n) {
    for (const q of c) this.acesa[q] = 1; this.encruzas++; this.total += c.length; this.maior = Math.max(this.maior, c.length);
    this.lacos.push({ b: this.nivel, r: this.rastro.slice(), q: c.length }); const rr = this.rastro.slice(); this.rastro = []; this.nos = [n];
    let pr = 0; this.caps = this.caps.filter(k => { const x = ex(k.no), z = ez(k.no); let viz = 0, ac = 0; for (const [a, b] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) { const i = x + a, j = z + b; if (i >= 0 && j >= 0 && i < W && j < H) { viz++; ac += this.acesa[j * W + i]; } } if (ac === viz) { pr++; this.avisa('preso', { n: k.no }); this.nasc.push({ em: this.passo + 26 }); return false; } return true; });
    this.latas = this.latas.filter(l => { if (c.includes(l.q)) { this.avisa('amassa', { l: l.q }); pr++; return false; } return true; }); this.presos += pr;
    this.avisa('fecha', { c, n, r: rr, i: this.encruzas, pr });
    if (this.acesasN >= this.meta) { this.acesos++; this.avisa('aceso', { n: this.nivel }); this.bairro(this.nivel + 1); }
  }
  apanha(como) { this.rastro = []; this.nos = [this.no]; this.tonto = 2; this.cortes++; if (this.folego < 90) this.folego--; this.avisa('apanha', { n: this.no, folego: this.folego }); if (this.folego <= 0) { this.fim = 'caiu'; this.avisa('caiu', {}); } }
  opcoes(k) { const o = []; for (let d = 0; d < 4; d++) { if (!this.pode(k.no, d)) continue; const v = this.vai(k.no, d), l = lados(k.no, v).filter(q => q >= 0); if (l.length && l.every(q => this.acesa[q])) continue; o.push(d); } return o; }
  mira(k) {
    const o = this.opcoes(k); if (!o.length) { k.d = null; return; } const fr = o.filter(d => d !== (k.d0 + 2) % 4), L = fr.length ? fr : o; let d = L[Math.floor(this.R() * L.length)];
    if (this.rastro.length && this.R() < this.M.faro) { let m = 1e9; for (const q of L) { const v = this.vai(k.no, q); for (const n of this.nos) { const e = Math.abs(ex(v) - ex(n)) + Math.abs(ez(v) - ez(n)); if (e < m) { m = e; d = q; } } } }
    k.d = d;
  }
  capitaes() {
    this.nasc = this.nasc.filter(n => { if (n.em > this.passo) return true; const cand = [no(0, 0), no(W, 0), no(3, 0), no(0, 4), no(W, 4)].filter(c => Math.abs(ex(c) - ex(this.no)) + Math.abs(ez(c) - ez(this.no)) > 4 && !this.caps.some(k => k.no === c)); if (!cand.length) return true; const k = { no: cand[Math.floor(this.R() * cand.length)], d0: 2, d: null, id: this.passo, em: this.passo }; k.de = k.no; if (!this.opcoes(k).length) return true; this.mira(k); this.caps.push(k); this.avisa('capitao', { n: k.no }); return false; });
    if (this.passo % this.M.passoCap === 0) for (const k of this.caps) {
      k.de = k.no; k.em = this.passo; if (k.d !== null) { const o = this.opcoes(k); if (!o.includes(k.d)) this.mira(k); } if (k.d === null) { this.mira(k); continue; }
      k.no = this.vai(k.no, k.d); k.d0 = k.d; this.mira(k);
      const c = this.nos.indexOf(k.no); // pisou no rastro: corta; o pedaço perto de você fica
      if (this.rastro.length && c >= 0 && k.no !== this.no) { const f = this.rastro.splice(0, c); if (f.length) { this.nos.splice(0, c); this.cortes++; this.avisa('corta', { n: k.no, r: f }); } }
    }
    if (!this.tonto) for (const k of this.caps) if (k.no === this.no || (this.passo % this.M.passoCap === 0 && k.de === this.no && k.no === this.nos[this.nos.length - 2])) { this.apanha(); k.d0 = (k.d0 + 2) % 4; this.mira(k); break; }
  }
  pasteuriza() {
    if (this.passo >= this.proxLata && this.latas.length < this.B.lata) { const L = []; for (let q = 0; q < W * H; q++) { if (this.acesa[q] || this.latas.some(l => l.q === q)) continue; L.push(q); } if (L.length) { const q = L[Math.floor(this.R() * L.length)]; this.latas.push({ q, em: this.passo }); this.avisa('lata', { l: q }); } this.proxLata = this.passo + this.M.lata; }
    for (const l of this.latas) { const id = this.passo - l.em; if (id && id % 24 === 0) { const x = l.q % W, z = Math.floor(l.q / W), v = []; for (const [a, b] of DIR) { const i = x + a, j = z + b; if (i >= 0 && j >= 0 && i < W && j < H && this.acesa[j * W + i]) v.push(j * W + i); } if (v.length) { const q = v[Math.floor(this.R() * v.length)]; this.acesa[q] = 0; this.total--; this.avisa('apaga', { l: q, de: l.q }); } } }
  }
}
raiz.REGRA = { C, DIR, BAIRROS, MODOS, Jogo, cercadas, lados, no, ex, ez, aresta, sorte };
if (typeof module !== 'undefined') module.exports = raiz.REGRA;
})(typeof window !== 'undefined' ? window : globalThis);
