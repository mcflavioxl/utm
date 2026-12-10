// Folha: duas tintas (preto K + magma M) como cobertura 0..1, compostas em multiplicação
// sobre o papel, com desregistro e textura de tinta, como numa risografia.
import { hash2, ruido } from './semente.js';
import { desenhaCmds, caixa } from './tipo.js';
import { desfoca } from './tratamentos.js';
import * as R from './tratamentos.js';

export const MAGMA = [255, 90, 31];
export const TINTA = [17, 17, 17];
export const PAPEL_BRANCO = [255, 255, 255];
export const PAPEL_CREME = [239, 235, 226];

let RASCUNHO = null;
function tela(w, h) {
  if (!RASCUNHO) RASCUNHO = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(8, 8) : document.createElement('canvas');
  if (RASCUNHO.width !== w) RASCUNHO.width = w;
  if (RASCUNHO.height !== h) RASCUNHO.height = h;
  return RASCUNHO;
}

export class Folha {
  constructor({ dpi = 300, escala = 1, pb = false, semente = 1, W = 210, H = 297 } = {}) {
    this.W = W; this.H = H; this.dpi = dpi; this.escala = escala; this.pb = pb; this.semente = semente;
    this.pxmm = (dpi / 25.4) * escala;
    this.w = Math.round(W * this.pxmm); this.h = Math.round(H * this.pxmm);
    this.K = new Float32Array(this.w * this.h);
    this.M = new Float32Array(this.w * this.h);
    this.vet = [];
    this.desreg = [0.8, 0.5];
    this.textura = 1;
    if (pb) {
      // P&B tem direção de arte própria: I = camada de inversão (o preto vira branco onde ela cobre)
      this.I = new Float32Array(this.w * this.h);
      this.pbTex = ['pontos', 'linhas', 'grao'][Math.floor(hash2(semente, 11, 5) * 3)];
      this.pbSombra = hash2(semente, 7, 3) < 0.6 ? 'solida' : 'contorno';
    }
  }

  ret(x, y, w, h) {
    const x0 = Math.max(0, Math.floor(x * this.pxmm)), y0 = Math.max(0, Math.floor(y * this.pxmm));
    const x1 = Math.min(this.w, Math.ceil((x + w) * this.pxmm)), y1 = Math.min(this.h, Math.ceil((y + h) * this.pxmm));
    return { x0, y0, w: Math.max(0, x1 - x0), h: Math.max(0, y1 - y0) };
  }

  // desenha formas (em mm) e devolve a cobertura da região
  mascara(caixaMM, desenha) {
    const r = caixaMM ? this.ret(...caixaMM) : { x0: 0, y0: 0, w: this.w, h: this.h };
    if (r.w <= 0 || r.h <= 0) return { ...r, a: new Float32Array(0) };
    const cv = tela(r.w, r.h); const ctx = cv.getContext('2d', { willReadFrequently: true });
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, r.w, r.h);
    ctx.setTransform(this.pxmm, 0, 0, this.pxmm, -r.x0, -r.y0);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#fff'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.globalAlpha = 1;
    desenha(ctx, this);
    const d = ctx.getImageData(0, 0, r.w, r.h).data;
    const a = new Float32Array(r.w * r.h);
    for (let i = 0, j = 3; i < a.length; i++, j += 4) a[i] = d[j] / 255;
    return { ...r, a };
  }

  // contorno de texto (comandos em mm) como máscara
  mascaraCmds(cs, folga = 1, engorda = 0) {
    const b = caixa(cs);
    return this.mascara([b.x0 - folga, b.y0 - folga, b.x1 - b.x0 + 2 * folga, b.y1 - b.y0 + 2 * folga], (ctx) => {
      ctx.beginPath(); desenhaCmds(ctx, cs); ctx.fill('nonzero');
      if (engorda > 0) { ctx.lineWidth = engorda; ctx.lineJoin = 'miter'; ctx.stroke(); }
    });
  }

  // gravura numa caixa (mm) → luminância 0..1 da região
  imagem(img, cx, { modo = 'cobrir', foco = [0.5, 0.5], zoom = 1, giro = 0, espelho = false, fundo = '#fff' } = {}) {
    const [x, y, w, h] = cx; const r = this.ret(x, y, w, h);
    if (r.w <= 0 || r.h <= 0) return { ...r, a: new Float32Array(0) };
    const cv = tela(r.w, r.h); const ctx = cv.getContext('2d', { willReadFrequently: true });
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = fundo; ctx.fillRect(0, 0, r.w, r.h);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    const bx = x * this.pxmm - r.x0, by = y * this.pxmm - r.y0, bw = w * this.pxmm, bh = h * this.pxmm;
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    const t = giro * Math.PI / 180, c = Math.abs(Math.cos(t)), s0 = Math.abs(Math.sin(t));
    let s = modo === 'cobrir' ? Math.max((bw * c + bh * s0) / iw, (bw * s0 + bh * c) / ih) : Math.min(bw / iw, bh / ih);
    s *= zoom;
    const dw = iw * s, dh = ih * s;
    let dx, dy;
    const cxp = bx + bw / 2, cyp = by + bh / 2;
    if (modo === 'cobrir') {
      dx = -foco[0] * dw; dy = -foco[1] * dh;
      const ew = (bw * c + bh * s0), eh = (bw * s0 + bh * c);
      dx = Math.min(-ew / 2, Math.max(ew / 2 - dw, dx)); dy = Math.min(-eh / 2, Math.max(eh / 2 - dh, dy));
    } else { dx = -dw / 2; dy = -dh / 2; }
    ctx.save(); ctx.translate(cxp, cyp); if (t) ctx.rotate(t); if (espelho) ctx.scale(-1, 1);
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.restore();
    const d = ctx.getImageData(0, 0, r.w, r.h).data;
    const a = new Float32Array(r.w * r.h);
    for (let i = 0, j = 0; i < a.length; i++, j += 4) a[i] = d[j] / 255;
    return { ...r, a, escala: s };
  }

  // combina cobertura numa camada ('K' ou 'M')
  aplica(nome, m, { modo = 'soma', forca = 1, pb = null } = {}) {
    if (this.pb && nome === 'M') {
      if (modo === 'apaga') nome = 'I';
      else return this._pbM(m, pb || 'textura', forca);
    }
    const L = this[nome], W = this.w;
    for (let j = 0; j < m.h; j++) {
      let o = (m.y0 + j) * W + m.x0, i = j * m.w;
      for (let k = 0; k < m.w; k++, o++, i++) {
        const v = m.a[i] * forca;
        if (v <= 0) continue;
        if (modo === 'soma') L[o] = 1 - (1 - L[o]) * (1 - (v > 1 ? 1 : v));
        else if (modo === 'max') { if (v > L[o]) L[o] = v > 1 ? 1 : v; }
        else if (modo === 'apaga') L[o] *= 1 - (v > 1 ? 1 : v);
      }
    }
  }
  apaga(m, camadas = ['K', 'M']) { for (const c of camadas) this.aplica(c, m, { modo: 'apaga' }); }
  apagaRet(x, y, w, h, camadas = ['K', 'M']) {
    const r = this.ret(x, y, w, h);
    if (this.pb && camadas.includes('M')) camadas = camadas.map((c) => (c === 'M' ? 'I' : c));
    for (const c of camadas) { const L = this[c]; for (let j = 0; j < r.h; j++) L.fill(0, (r.y0 + j) * this.w + r.x0, (r.y0 + j) * this.w + r.x0 + r.w); }
  }

  // P&B: o que a estética pintaria em magma vira um gesto em preto
  //  textura  retícula grossa (pontos, linhas ou pontilhado, um por cartaz)
  //  chapado  inverte: área preta e o que estiver por cima sai branco
  //  contorno só o contorno da forma
  //  listras  listras diagonais largas
  //  linhasH  linhas horizontais (varredura)
  //  nada     some (fica papel)
  _pbM(m, dica, forca = 1) {
    if (dica === 'nada' || !m.a.length) return;
    if (dica === 'chapado') return this.aplica('I', m, { forca });
    if (dica !== 'contorno') m = R.desfoca(m, 0.35 * this.pxmm);   // devolve o tom a camadas que já vieram em grão
    let out;
    if (dica === 'contorno') {
      const b = R.desfoca(m, 0.45 * this.pxmm);
      out = R.curva(b, (v) => (v > 0.04 && v < 0.96 ? 1 : 0));
    } else if (dica === 'listras') out = R.linhas(R.curva(m, (v) => v * 0.5), this, { lpi: 8, ang: 45, fixo: true });
    else if (dica === 'linhasH') out = R.linhas(R.curva(m, (v) => v * 0.55), this, { lpi: 20, ang: 90, fixo: true });
    else if (this.pbTex === 'pontos') out = R.pontos(R.curva(m, (v) => v * 0.62), this, { lpi: 15, ang: 45, fixo: true });
    else if (this.pbTex === 'linhas') out = R.linhas(R.curva(m, (v) => v * 0.58), this, { lpi: 16, ang: 30, fixo: true });
    else out = R.grao(R.curva(m, (v) => v * 0.5), this, { tam: 0.3, semente: 77 });
    this.aplica('K', out, { forca });
  }

  // camada vetorial (sai como vetor no PDF): {cor: 'K'|'M', cmds} ou {cor, rets: [[x,y,w,h]]}
  vetor(item) {
    if (!item.caixa) {
      if (item.cmds) { const b = caixa(item.cmds); item.caixa = [b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0]; }
      else if (item.rets) {
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        for (const [x, y, w, h] of item.rets) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + w); y1 = Math.max(y1, y + h); }
        item.caixa = [x0, y0, x1 - x0, y1 - y0];
      }
    }
    this.vet.push(item);
  }

  rasterizaVetor(K, M, { pulaQR = false } = {}) {
    for (const it of this.vet) {
      if (it.soPDF || (pulaQR && it.qr)) continue;
      const [x, y, w, h] = it.caixa;
      const m = this.mascara([x - 0.5, y - 0.5, w + 1, h + 1], (ctx) => {
        ctx.beginPath();
        if (it.cmds) desenhaCmds(ctx, it.cmds);
        if (it.rets) for (const [rx, ry, rw, rh] of it.rets) ctx.rect(rx, ry, rw, rh);
        ctx.fill('nonzero');
      });
      const L = it.cor === 'M' && !this.pb ? M : K, f = it.forca ?? 1;
      for (let j = 0; j < m.h; j++) {
        let o = (m.y0 + j) * this.w + m.x0, i = j * m.w;
        for (let k = 0; k < m.w; k++, o++, i++) { const v = m.a[i] * f; if (v > 0) L[o] = 1 - (1 - L[o]) * (1 - v); }
      }
    }
  }

  // grade de ruído barata (calcula num passo grosso e interpola)
  _grade(passoMM, fn) {
    const p = passoMM * this.pxmm, gw = Math.ceil(this.w / p) + 2, gh = Math.ceil(this.h / p) + 2;
    const g = new Float32Array(gw * gh);
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) g[y * gw + x] = fn(x * passoMM, y * passoMM);
    return { g, gw, p };
  }
  _linhaGrade(G, y, out) {
    const fy = y / G.p, y0 = Math.floor(fy), ty = fy - y0, r0 = y0 * G.gw, r1 = r0 + G.gw;
    for (let x = 0; x < this.w; x++) {
      const fx = x / G.p, x0 = Math.floor(fx), tx = fx - x0;
      const a = G.g[r0 + x0], b = G.g[r0 + x0 + 1], c = G.g[r1 + x0], d = G.g[r1 + x0 + 1];
      out[x] = a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
    }
  }

  // P&B: o magma vira hachura preta (retícula de linhas a 45°)
  _pb(K, M) {
    const cel = 25.4 / 30, celpx = cel * this.pxmm, TAU = Math.PI * 2;
    const co = Math.cos(Math.PI / 4) / cel, si = Math.sin(Math.PI / 4) / cel;
    const inv = celpx / Math.PI / 1.1;
    for (let y = 0; y < this.h; y++) {
      const Y = (y + 0.5) / this.pxmm;
      for (let x = 0, o = y * this.w; x < this.w; x++, o++) {
        const m = M[o];
        if (m <= 0.004) continue;
        const d = m * 0.62;
        let v;
        if (celpx < 2.6) v = d * 0.9;
        else { const t = 0.5 - 0.5 * Math.cos(TAU * (((x + 0.5) / this.pxmm) * co + Y * si)); v = (d - t) * inv + 0.5; v = v < 0 ? 0 : v > 1 ? 1 : v; }
        K[o] = 1 - (1 - K[o]) * (1 - v);
      }
    }
  }

  /* compõe a folha.
     cor:  { tipo: 'indexado', w, h, idx (Uint8Array), pal (Uint8Array 256*3) }
     P&B:  { tipo: 'cinza', w, h, cinza (Uint8Array) } */
  compoe({ papel = PAPEL_BRANCO, acento = MAGMA, tinta = TINTA, vetor = true, luz = null } = {}) {
    if (luz && !this.pb) return this._compoeLuz({ luz, tinta, acento, vetor });
    let K = this.K.slice(), M = this.M;
    if (this.pb && this.I) { const I = this.I; for (let o = 0; o < K.length; o++) { const i = I[o]; if (i > 0) K[o] = K[o] * (1 - i) + (1 - K[o]) * i; } }
    if (vetor && this.vet.length) { M = M.slice(); this.rasterizaVetor(K, M); }
    if (this.pb) this._pb(K, M);
    const tx = this.textura * (this.pb ? 0.5 : 1), s = this.semente;
    const deriva = this._grade(12, (x, y) => ruido(x / 55, y / 55, s + 11));
    const mancha = this._grade(0.9, (x, y) => ruido(x / 2.2, y / 2.2, s + 23));
    const lD = new Float32Array(this.w), lM = new Float32Array(this.w);
    const fino = 1 / (0.085 * this.pxmm);
    const dx = Math.round(this.desreg[0] * this.pxmm), dy = Math.round(this.desreg[1] * this.pxmm);
    const n = this.w * this.h;
    if (this.pb) {
      const out = new Uint8Array(n);
      const pg = 0.299 * papel[0] + 0.587 * papel[1] + 0.114 * papel[2];
      const tg = (0.299 * tinta[0] + 0.587 * tinta[1] + 0.114 * tinta[2]) / 255;
      for (let y = 0; y < this.h; y++) {
        this._linhaGrade(deriva, y, lD); this._linhaGrade(mancha, y, lM);
        const fy = Math.floor(y * fino);
        for (let x = 0, o = y * this.w; x < this.w; x++, o++) {
          let k = K[o];
          if (k > 0) {
            const sp = hash2(Math.floor(x * fino), fy, s) > 0.955 ? 0.45 : 0;
            k *= 1 - tx * (sp + 0.07 * (lM[x] - 0.5) * 2 + 0.05 * lD[x]);
          }
          out[o] = Math.max(0, Math.min(255, Math.round(pg * (1 - k * (1 - tg)))));
        }
      }
      return { tipo: 'cinza', w: this.w, h: this.h, cinza: out };
    }
    const idx = new Uint8Array(n);
    for (let y = 0; y < this.h; y++) {
      this._linhaGrade(deriva, y, lD); this._linhaGrade(mancha, y, lM);
      const fy = Math.floor(y * fino), fy2 = Math.floor((y + 7) * fino), ym = y - dy;
      for (let x = 0, o = y * this.w; x < this.w; x++, o++) {
        let k = K[o];
        if (k > 0) {
          const sp = hash2(Math.floor(x * fino), fy, s) > 0.955 ? 0.45 : 0;
          k *= 1 - tx * (sp + 0.07 * (lM[x] - 0.5) * 2 + 0.05 * lD[x]);
        }
        let m = 0;
        const xm = x - dx;
        if (ym >= 0 && ym < this.h && xm >= 0 && xm < this.w) {
          m = M[ym * this.w + xm];
          if (m > 0) {
            const sp = hash2(Math.floor(x * fino) + 31, fy2, s + 5) > 0.95 ? 0.5 : 0;
            m *= 1 - tx * (sp + 0.09 * (0.5 - lM[x]) * 2 + 0.07 * (1 - lD[x]));
          }
        }
        const kq = k <= 0 ? 0 : k >= 1 ? 15 : Math.round(k * 15);
        const mq = m <= 0 ? 0 : m >= 1 ? 15 : Math.round(m * 15);
        idx[o] = (kq << 4) | mq;
      }
    }
    const pal = new Uint8Array(256 * 3);
    for (let kq = 0; kq < 16; kq++) for (let mq = 0; mq < 16; mq++) {
      const k = kq / 15, m = mq / 15, i = ((kq << 4) | mq) * 3;
      for (let c = 0; c < 3; c++) pal[i + c] = Math.round(papel[c] * (1 - m * (1 - acento[c] / 255)) * (1 - k * (1 - tinta[c] / 255)));
    }
    return { tipo: 'indexado', w: this.w, h: this.h, idx, pal };
  }
}

// ---------- luz (cyberpunk): as duas camadas viram neon sobre o fundo escuro ----------
Folha.prototype._compoeLuz = function ({ luz, tinta, acento, vetor }) {
  const K = this.K.slice(), M = this.M.slice();
  if (vetor && this.vet.length) this.rasterizaVetor(K, M, { pulaQR: true });
  const W = this.w, Hh = this.h, s = this.semente;
  // brilho: camadas reduzidas (~3 px/mm) e desfocadas em dois raios
  const fat = Math.max(1, Math.round(this.pxmm / 3));
  const gw = Math.ceil(W / fat) + 1, gh = Math.ceil(Hh / fat) + 1, pxg = this.pxmm / fat;
  const brilhoDe = (L) => {
    const g = new Float32Array(gw * gh);
    for (let y = 0; y < Hh; y++) { const r = ((y / fat) | 0) * gw; for (let x = 0, o = y * W; x < W; x++, o++) g[r + ((x / fat) | 0)] += L[o]; }
    const n = fat * fat; for (let i = 0; i < g.length; i++) g[i] /= n;
    const a = desfoca({ w: gw, h: gh, a: g }, 1.1 * pxg).a, b = desfoca({ w: gw, h: gh, a: g }, 4.2 * pxg).a;
    for (let i = 0; i < g.length; i++) g[i] = Math.min(1, a[i] * 0.6 + b[i] * 0.6);
    return g;
  };
  const gK = brilhoDe(K), gM = brilhoDe(M);
  const amostraG = (G, fx, fy) => {
    let x0 = Math.floor(fx), y0 = Math.floor(fy);
    x0 = x0 < 0 ? 0 : x0 > gw - 2 ? gw - 2 : x0; y0 = y0 < 0 ? 0 : y0 > gh - 2 ? gh - 2 : y0;
    let tx = fx - x0, ty = fy - y0; tx = tx < 0 ? 0 : tx > 1 ? 1 : tx; ty = ty < 0 ? 0 : ty > 1 ? 1 : ty;
    const r = y0 * gw + x0, a = G[r], b = G[r + 1], c = G[r + gw], d = G[r + gw + 1];
    return a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
  };
  const dx = Math.round(this.desreg[0] * this.pxmm * 1.4), dy = Math.round(this.desreg[1] * this.pxmm * 0.6);
  const per = 0.45 * this.pxmm, fino = 1 / (0.085 * this.pxmm), br = luz.brilho ?? 0.42;
  const idx = new Uint8Array(W * Hh);
  for (let y = 0; y < Hh; y++) {
    const sv = per < 1.6 ? 0.82 : (Math.floor(y / per) % 2 ? 0.6 : 1);
    const fy = (y + 0.5) / fat - 0.5, ym = y - dy, fym = (ym + 0.5) / fat - 0.5, hy = Math.floor(y * fino);
    for (let x = 0, o = y * W; x < W; x++, o++) {
      let k = K[o];
      if (k > 0 && hash2(Math.floor(x * fino), hy, s) > 0.965) k *= 0.55;
      const xm = x - dx;
      const m = ym >= 0 && ym < Hh && xm >= 0 && xm < W ? M[ym * W + xm] : 0;
      const kk = 1 - (1 - k * sv) * (1 - br * amostraG(gK, (x + 0.5) / fat - 0.5, fy));
      const mm = 1 - (1 - m * sv) * (1 - br * amostraG(gM, (xm + 0.5) / fat - 0.5, fym));
      idx[o] = ((kk >= 1 ? 15 : Math.round(kk * 15)) << 4) | (mm >= 1 ? 15 : Math.round(mm * 15));
    }
  }
  // QR num adesivo claro com módulos escuros (QR invertido falha em muitos leitores)
  if (vetor) for (const it of this.vet) {
    if (!it.qr) continue;
    const [qx, qy, ql] = it.qr;
    const mod = this.mascara([qx, qy, ql, ql], (ctx) => { ctx.beginPath(); for (const [rx, ry, rw, rh] of it.rets) ctx.rect(rx, ry, rw, rh); ctx.fill(); });
    for (let j = 0; j < mod.h; j++) for (let i = 0; i < mod.w; i++) {
      const q = Math.round((1 - mod.a[j * mod.w + i]) * 15);
      idx[(mod.y0 + j) * W + mod.x0 + i] = (q << 4) | q;
    }
  }
  const pal = new Uint8Array(256 * 3), f = luz.fundo;
  for (let kq = 0; kq < 16; kq++) for (let mq = 0; mq < 16; mq++) {
    const k = kq / 15, m = mq / 15, i = ((kq << 4) | mq) * 3;
    for (let c = 0; c < 3; c++) pal[i + c] = Math.round(255 * (1 - (1 - f[c] / 255) * (1 - k * tinta[c] / 255) * (1 - m * acento[c] / 255)));
  }
  return { tipo: 'indexado', w: W, h: Hh, idx, pal };
};

export function imageData(comp) {
  const n = comp.w * comp.h, out = new Uint8ClampedArray(n * 4);
  if (comp.tipo === 'cinza') { for (let i = 0, j = 0; i < n; i++, j += 4) { const g = comp.cinza[i]; out[j] = out[j + 1] = out[j + 2] = g; out[j + 3] = 255; } }
  else { const p = comp.pal; for (let i = 0, j = 0; i < n; i++, j += 4) { const q = comp.idx[i] * 3; out[j] = p[q]; out[j + 1] = p[q + 1]; out[j + 2] = p[q + 2]; out[j + 3] = 255; } }
  return new ImageData(out, comp.w, comp.h);
}
