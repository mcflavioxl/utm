/* MODO SUPERAÇÃO · regra do jogo (sem tela e sem som; roda no navegador e no Node).
   Tudo é função da batida da faixa: 90 BPM, 57 compassos, grade começando em 0 s.
   x vai de 0 a 360. y é a distância até a linha da irmandade (negativo = rio acima). */
(function (raiz) {
'use strict';
// a palavra do final: cada ponto é uma pessoa que chegou
const LETRAS = [
  ['.....', '.....', '.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'],
  ['.....', '.....', '#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  ['.##.#', '#..#.', '.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  ['.....', '.....', '.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
];
const PALAVRA = [];
LETRAS.forEach((l, q) => { for (let i = 0; i < 5; i++) for (let j = 0; j < 9; j++) if (l[j][i] === '#') PALAVRA.push([q * 6.4 + i, j]); });
const C = {
  BPM: 90, B: 60 / 90, COMPASSOS: 57, FIM_JOGO: 212, FIM: 226,
  PPB: 118,            // px que o rio anda por batida
  LARG: 360, META: PALAVRA.length, // pontos da palavra CHÃO
  INICIO: 5, PEGA: 25, PEGA_ANTENA: 42, PEGA_CHAMADA: 70,
  JANELA: .16,         // batidas de folga da CHAMADA (~107 ms)
  JUNTA_LARG: 32, RAIO_PRECO: 56, MURO: 17,
};
const MODOS = {
  boa:    { nome: 'DE BOA', vao: 1.12, peso: 1, soltos: .8, minimo: 1, teto: .4, extra: false },
  pesado: { nome: 'PESADO', vao: .86, peso: 1.25, soltos: 1, minimo: 0, teto: .65, extra: true },
};
const NOMES = ['comum', 'cascudo', 'martelo', 'antena'];
function sorte(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- a fase: [compasso, tipo, dados] ---------- */
const FASE = [
  [4, 'barra', { v: [[110, 140]], t: 'IRMANDADE DE MUTANTES' }],
  [6, 'barra', { v: [[255, 124]], t: 'VEJA SUA POSIÇÃO' }],
  [8, 'grade', { t: 'ANALISA POR ONDE ANDA' }],
  [10, 'barra', { v: [[78, 112]], t: 'NÃO ESPERE MUITO APOIO' }],
  [11, 'grade', {}],
  [13, 'comporta', { n: 12, t: 'SUSTENTANDO A PORRA TODA' }],
  [15, 'preco', { t: 'VÊ SE NÃO SE VENDA' }],
  [16, 'barra', { v: [[290, 106]], t: 'O VALOR NÃO É CIFRÃO' }],
  [17, 'preco', {}],
  [18, 'grade', {}],
  [19, 'comporta', { n: 22, t: 'FORJA NOSSA OBSESSÃO' }],
  [20, 'regia', { x: 180, t: 'TEM VITÓRIA-RÉGIA|EM RIO DE MINERAÇÃO' }],
  [21, 'rejeito', { x: 70, r: 46 }],
  [21.5, 'rejeito', { x: 296, r: 42 }],
  [22, 'regia', { x: 90 }],
  [22.5, 'rejeito', { x: 214, r: 48 }],
  [24, 'barra', { v: [[108, 156, 1], [304, 88]], t: 'ARMADILHAS|DE ASCENSÃO' }],
  [26, 'grade', { t: 'PIQUE TIPO MESTRE YODA' }],
  [27, 'barra', { v: [[80, 100]], t: 'JÁ PASSEI DAS ILUSÃO' }],
  [28, 'preco', {}],
  [29, 'rejeito', { x: 60, r: 44 }], [29, 'rejeito', { x: 300, r: 44 }],
  [30, 'barra', { v: [[236, 98]], t: 'PORQUE DOR AMADURECE' }],
  [31, 'grade', {}],
  [32, 'comporta', { n: 32, t: 'SER PELO SEU FILHO É SER PELA REVOLUÇÃO' }],
  [34, 'barra', { v: [[56, 88], [254, 150, 1]], t: '' }],
  [35, 'preco', {}],
  [36, 'barra', { v: [[196, 96]], t: 'FUGINDO DOS ASSÉDIOS' }],
  [37, 'grade', {}],
  [38, 'barra', { v: [[300, 96]], t: 'SER GRIOT É FARDO' }],
  [39, 'preco', {}],
  [40, 'regia', { x: 250, t: 'E AINDA QUE A GENTE VENÇA|NÓS SOMOS MOLDADOS PELA AUSÊNCIA' }],
  [41.5, 'regia', { x: 110 }],
  [43, 'rejeito', { x: 180, r: 58 }],
  [44, 'barra', { v: [[180, 130, 1], [40, 74], [320, 74]], t: '' }],
  [45, 'grade', { t: 'ESTUDE ADEQUAÇÃO' }],
  [46, 'barra', { v: [[92, 92]], t: 'ANTES DE TER O SIM HAVIA O NÃO' }],
  [47, 'rejeito', { x: 250, r: 52 }], [47.5, 'rejeito', { x: 86, r: 50 }],
  [48, 'grade', {}],
  [49, 'barra', { v: [[270, 92]], t: 'VAI JOGAR O JOGO NO MODO SUPERAÇÃO' }],
  [50, 'preco', {}],
  [52, 'comporta', { n: 44, t: 'NÃO FOGE DA ENCRUZA', ultima: 1 }],
];
const EXTRA = [ // só no PESADO
  [9, 'rejeito', { x: 262, r: 40 }], [12, 'rejeito', { x: 110, r: 42 }], [14, 'grade', {}],
  [16.5, 'grade', {}], [25, 'preco', {}], [27.5, 'grade', {}], [30.5, 'preco', {}],
  [33, 'rejeito', { x: 120, r: 46 }], [36.5, 'grade', {}], [38.5, 'barra', { v: [[90, 100]], t: '' }],
  [42, 'preco', {}], [46.5, 'barra', { v: [[260, 100]], t: '' }], [49.5, 'grade', {}], [51, 'barra', { v: [[100, 100]], t: '' }],
];

function montaFase(modo, semente) {
  const M = MODOS[modo], R = sorte(semente), ev = [];
  for (const [c, k, d] of M.extra ? FASE.concat(EXTRA) : FASE) {
    const o = Object.assign({ k, b: c * 4 + (k === 'comporta' ? 1 : 0), id: 0 }, d);
    if (k === 'barra') o.v = d.v.map(([x, w, vip]) => { const l = Math.min(w * (vip ? 1 : M.vao), 200); return { a: Math.max(8, x - l / 2), z: Math.min(352, x + l / 2), vip: !!vip }; });
    if (k === 'comporta') o.n = Math.round(d.n * M.peso);
    if (k === 'preco') { o.x = 180; o.trava = false; }
    ev.push(o);
  }
  const duros = ev.filter(e => e.k !== 'regia').map(e => e.b);
  const livre = b => duros.every(q => Math.abs(q - b) > .62);
  // soltos: a maioria nas beiras, onde só quem se espalha alcança
  const desenhos = [
    () => [[30, 0], [330, 0]], () => [[46, 0], [140, .25], [226, .5], [318, .75]],
    () => [[24, 0], [24, .3], [336, .15], [336, .45]], () => [[180, 0], [60, .3], [300, .3]],
    () => [[330, 0], [270, .2], [210, .4], [150, .6]], () => [[36, 0], [96, .2], [156, .4]],
  ];
  let dv = 0, tipo = 0;
  const poe = (b, x, t) => ev.push({ k: 'solto', b, x, tp: t, fase: R() * 6.28, id: 0 });
  [150, 180, 210].forEach((x, i) => poe(6 + i * .3, x, 0));       // aula: vem no meio
  [40, 110, 250, 320].forEach((x, i) => poe(10 + i * .1, x, 0));  // aula: vem nas beiras
  for (let b = 13; b < 205; b++) {
    if (!livre(b) || !livre(b + .5)) continue;
    const c = Math.floor(b / 4), farto = (c >= 20 && c < 24) || (c >= 40 && c < 43);
    dv += (farto ? .42 : .29) * M.soltos;
    if (dv < 1) continue; dv -= 1;
    const g = desenhos[Math.floor(R() * desenhos.length)]();
    for (const [x, d] of g) { tipo++; poe(b + d, x + (R() - .5) * 14, tipo % 7 === 0 ? 1 : tipo % 9 === 0 ? 2 : tipo % 11 === 0 ? 3 : 0); }
  }
  ev.sort((p, q) => p.b - q.b); ev.forEach((e, i) => e.id = i);
  return ev;
}

class Jogo {
  constructor(modo = 'boa', semente = 6) {
    this.modo = modo; this.M = MODOS[modo]; this.R = sorte(semente * 77 + 1);
    this.ev = montaFase(modo, semente); this.gente = []; this.perdidos = []; this.fila = [];
    this.t = 0; this.junto = false; this.alvo = 180; this.cx = 180; this.chamada = -9;
    this.maior = 0; this.pegos = 0; this.chamadas = 0; this.nid = 0; this.fim = null; this.mortos = 0;
    this.primeiro = 0;
    for (let i = 0; i < C.INICIO; i++) this.entra(180 + (i - 2) * 16, 0, i === 4 ? 1 : 0);
  }
  get batida() { return this.t / C.B; }
  peso() { let p = 0; for (const m of this.gente) p += m.tp === 2 ? 3 : 1; return p; }
  y(e) { return (this.batida - e.b) * C.PPB; }
  avisa(q, d) { this.fila.push(Object.assign({ q }, d)); }
  entra(x, y, tp) {
    const i = this.nid++;
    const m = { id: i, tp, x, y, vx: 0, vy: 0, casca: tp === 1, imune: 0, fx: (i * .61803 + .5) % 1, fy: (i * .7548) % 1, k: .85 + .3 * ((i * .4142) % 1), nasc: this.t };
    this.gente.push(m); this.maior = Math.max(this.maior, this.gente.length); return m;
  }
  sai(m, como, e) {
    if (m.fora) return false;
    // nenhuma pancada leva a irmandade inteira: passou do teto, quem sobrou se segura
    if (e) { if (e.n0 === undefined) { e.n0 = this.gente.length; e.q = 0; } if (e.n0 > 5 && e.q >= Math.ceil(e.n0 * this.M.teto)) { m.imune = this.t + .5; return false; } }
    if (m.imune > this.t) return false;
    if (m.casca) { m.casca = false; m.imune = this.t + .9; this.avisa('casca', { x: m.x, y: m.y }); return false; }
    if (this.gente.filter(g => !g.fora).length <= this.M.minimo) { m.imune = this.t + .9; return false; }
    m.fora = true; this.mortos++;
    this.perdidos.push({ x: m.x, y: m.y, t: this.t, tp: m.tp, id: m.id, como });
    if (e) e.q++; this.avisa('perde', { x: m.x, y: m.y, como }); return true;
  }
  aperta(x) { this.alvo = Math.max(14, Math.min(346, x)); if (!this.junto) { this.junto = true; this.avisa('junta', {}); } }
  solta() {
    if (!this.junto) return; this.junto = false;
    const b = this.batida, n = Math.round((b - 1) / 2) * 2 + 1; // caixa nos tempos 2 e 4
    const noTempo = Math.abs(b - n) <= C.JANELA && this.t - this.apertou > .25;
    if (noTempo) { this.chamada = b; this.chamadas++; }
    this.avisa('espalha', { noTempo, x: this.cx });
  }
  forma() { // meia largura e meia altura da irmandade junta
    const n = Math.max(1, this.gente.length), r = 6 * Math.sqrt(n), a = Math.min(C.JUNTA_LARG, r);
    return { a, h: Math.min(78, n * 36 / a) };
  }
  passo(dt) {
    if (this.fim) return;
    this.t += dt; const b = this.batida, G = this.gente, n = G.length, F = this.forma();
    if (this.junto && !this._ap) { this.apertou = this.t; } this._ap = this.junto;
    this.cx += ((this.junto ? this.alvo : 180) - this.cx) * Math.min(1, dt * 13);
    // a grade à frente: espalhado, cada um acha a sua faixa
    let grade = null;
    for (let i0 = this.primeiro; i0 < this.ev.length; i0++) { const e = this.ev[i0]; if (e.b > b + 1.6) break; if (e.k === 'grade' && !e.passou && e.b > b - .9) { grade = e; break; } }
    for (let i = 0; i < n; i++) {
      const m = G[i]; let tx, ty;
      if (this.junto) { const r = Math.sqrt((i + .5) / n), th = i * 2.39996; tx = this.alvo + Math.cos(th) * r * F.a * .92; ty = Math.sin(th) * r * F.h * .92; }
      else {
        tx = 24 + m.fx * 312; ty = (m.fy - .5) * 104;
        if (grade) tx = Math.round((tx - 22.5) / 45) * 45 + 22.5 + (m.fy - .5) * 9;
        tx += Math.sin(this.t * 1.7 + m.id) * (grade ? 1 : 6); ty += Math.cos(this.t * 1.3 + m.id * 2) * 5;
      }
      const w = (this.junto ? 15 : 11) * m.k; // mola com amortecimento crítico
      m.vx += (w * w * (tx - m.x) - 2 * w * m.vx) * dt; m.vy += (w * w * (ty - m.y) - 2 * w * m.vy) * dt;
      m.x += m.vx * dt; m.y += m.vy * dt; m.x = Math.max(8, Math.min(352, m.x));
    }
    const chama = b - this.chamada < 1.1;
    let limpa = false;
    while (this.primeiro < this.ev.length && b - this.ev[this.primeiro].b > 3) this.primeiro++;
    for (let i0 = this.primeiro; i0 < this.ev.length; i0++) {
      const e = this.ev[i0];
      if (e.b > b + 7) break;
      if (e.fora || b - e.b > 3) continue;
      const y = this.y(e);
      if (e.k === 'solto') {
        let perto = 1e9, quem = null;
        const ex = e.x + Math.sin(this.t * 2 + e.fase) * 5;
        for (const m of G) { const d = Math.hypot(m.x - ex, m.y - y) - (m.tp === 3 ? C.PEGA_ANTENA - C.PEGA : 0); if (d < perto) { perto = d; quem = m; } }
        if (quem && perto < (chama ? C.PEGA_CHAMADA : C.PEGA)) { e.fora = true; this.pegos++; this.entra(ex, y, e.tp); this.avisa('pega', { x: ex, y, tp: e.tp, n: G.length }); }
      } else if (e.k === 'regia') {
        for (const m of G) if (Math.hypot(m.x - e.x, m.y - y) < 40) { e.fora = true; for (let i = 0; i < 4; i++) { this.pegos++; this.entra(e.x + (i - 1.5) * 12, y, i === 3 ? 1 : 0); } this.avisa('regia', { x: e.x, y, n: G.length }); break; }
      } else if (e.k === 'rejeito') {
        for (const m of G) if (Math.hypot(m.x - e.x, m.y - y) < e.r * .86) limpa = this.sai(m, 'rejeito', e) || limpa;
      } else if (e.k === 'barra') {
        for (const m of G) {
          if (Math.abs(y - m.y) > C.MURO + 3) continue;
          const v = e.v.find(v => m.x > v.a - 1 && m.x < v.z + 1);
          if (!v) { if (m.casca || m.imune > this.t) { const q = e.v.reduce((p, v) => { const c = (v.a + v.z) / 2; return Math.abs(c - m.x) < Math.abs(p - m.x) ? c : p; }, 1e4); m.x += Math.max(-9, Math.min(9, q - m.x)); } limpa = this.sai(m, 'muro', e) || limpa; }
          else if (v.vip) { m.casca = false; m.imune = 0; limpa = this.sai(m, 'vip', e) || limpa; }
        }
        if (y > 90 && !e.passou) { e.passou = true; this.avisa('passou', { k: 'barra' }); }
      } else if (e.k === 'grade') {
        for (const m of G) { if (Math.abs(y - m.y) > 12) continue; const d = Math.abs((m.x + 22.5) % 45 - 22.5); if (m.x > 10 && m.x < 350 && d < 7) limpa = this.sai(m, 'grade', e) || limpa; }
        if (this.junto && !e.bateu && Math.abs(y) < 8 && n > 3) { // junto não cabe: quem está na ponta da largura fica
          e.bateu = true; const fora = G.filter(m => Math.abs(m.x - this.cx) > 13); fora.forEach((m, i) => { if (i % 5 < 3) limpa = this.sai(m, 'grade', e) || limpa; });
        }
        if (y > 90 && !e.passou) { e.passou = true; this.avisa('passou', { k: 'grade' }); }
      } else if (e.k === 'preco') {
        if (!e.trava && b >= e.b - 1) { e.trava = true; e.x = this.junto ? this.cx : 60 + this.R() * 240; this.avisa('mira', { x: e.x }); }
        if (!e.trava) e.x = this.junto ? this.cx : 180 + Math.sin(this.t * 2.2) * 110;
        if (b >= e.b && !e.caiu) {
          e.caiu = true; let q = 0;
          const teto = this.junto ? 99 : 1 + (n > 24 ? 1 : 0);
          for (const m of G) if (q < teto && Math.hypot(m.x - e.x, m.y) < C.RAIO_PRECO && (!this.junto || this.R() < .55)) { if (this.sai(m, 'preco', e)) { q++; limpa = true; } }
          this.avisa('carimbo', { x: e.x, q });
        }
      } else if (e.k === 'comporta' && !e.caiu && b >= e.b) {
        e.caiu = true; const p = this.peso(), ok = this.junto && p >= e.n; e.ok = ok;
        if (!ok) { const q = Math.ceil(n * (this.junto ? .25 : .35)); for (let i = 0; i < q; i++) limpa = this.sai(G[n - 1 - i], 'comporta', e) || limpa; }
        this.avisa('comporta', { ok, x: this.cx, p, n: e.n, ultima: e.ultima });
      }
    }
    if (limpa) this.gente = G.filter(m => !m.fora);
    if (!this.gente.length) { this.fim = 'levou'; this.avisa('fim', {}); }
    else if (b >= C.FIM_JOGO) { this.fim = 'chegou'; this.avisa('chegou', { n: this.gente.length }); }
  }
}
raiz.REGRA = { C, PALAVRA, MODOS, NOMES, FASE, EXTRA, Jogo, sorte };
if (typeof module !== 'undefined') module.exports = raiz.REGRA;
})(typeof window !== 'undefined' ? window : globalThis);
