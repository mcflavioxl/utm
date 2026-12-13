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
  constructor({ dpi = 300, escala = 1, pxmm = null, pb = false, semente = 1, W = 210, H = 297 } = {}) {
    this.W = W; this.H = H; this.dpi = dpi; this.escala = escala; this.pb = pb; this.semente = semente;
    this.pxmm = pxmm || (dpi / 25.4) * escala;
    this.muro = 0;          // story: faixas de "muro" (mm) em cima e embaixo, com o cartaz colado no meio
    this.w = Math.round(W * this.pxmm); this.h = Math.round(H * this.pxmm);
    this.K = new Float32Array(this.w * this.h);
    this.M = new Float32Array(this.w * this.h);
    this.vet = [];
    this.desreg = [0.8, 0.5];
    this.textura = 1;
    this.lpiFator = 1;      // molde de foto: retícula mais grossa ou mais fina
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
  compoe({ papel = PAPEL_BRANCO, acento = MAGMA, tinta = TINTA, vetor = true, luz = null, ciano = null, opaco = false } = {}) {
    if (this.pb) opaco = false;
    if (ciano && !this.pb) return this._compoeCiano({ ciano, vetor });
    if (luz && !this.pb) return this._compoeLuz({ luz, tinta, acento, vetor });
    let K = this.K.slice(), M = this.M;
    if (this.pb && this.I) { const I = this.I; for (let o = 0; o < K.length; o++) { const i = I[o]; if (i > 0) K[o] = K[o] * (1 - i) + (1 - K[o]) * i; } }
    if (vetor && this.vet.length) { M = M.slice(); this.rasterizaVetor(K, M, { pulaQR: opaco }); }
    if (this.pb) this._pb(K, M);
    if (this.muro) { if (M === this.M) M = M.slice(); this._muro(K, M, opaco ? 'luz' : 'tinta'); }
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
      // tinta: multiplica sobre o papel (riso). opaco: tinta clara cobre o papel escuro (serigrafia em papel preto)
      for (let c = 0; c < 3; c++) pal[i + c] = opaco
        ? Math.round((papel[c] * (1 - m) + acento[c] * m) * (1 - k) + tinta[c] * k)
        : Math.round(papel[c] * (1 - m * (1 - acento[c] / 255)) * (1 - k * (1 - tinta[c] / 255)));
    }
    // opaco: o QR sai positivo, num quadrado de tinta clara com os módulos no papel escuro
    if (opaco && vetor) for (const it of this.vet) {
      if (!it.qr) continue;
      const [qx, qy, ql] = it.qr;
      const mod = this.mascara([qx, qy, ql, ql], (ctx) => { ctx.beginPath(); for (const [rx, ry, rw, rh] of it.rets) ctx.rect(rx, ry, rw, rh); ctx.fill(); });
      for (let j = 0; j < mod.h; j++) for (let i = 0; i < mod.w; i++) idx[(mod.y0 + j) * this.w + mod.x0 + i] = Math.round((1 - mod.a[j * mod.w + i]) * 15) << 4;
    }
    return { tipo: 'indexado', w: this.w, h: this.h, idx, pal };
  }
}

// ---------- luz (cyberpunk): as duas camadas viram neon sobre o fundo escuro ----------
Folha.prototype._compoeLuz = function ({ luz, tinta, acento, vetor }) {
  const K = this.K.slice(), M = this.M.slice();
  if (vetor && this.vet.length) this.rasterizaVetor(K, M, { pulaQR: true });
  if (this.muro) this._muro(K, M, 'luz');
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

// ---------- story: o cartaz colado num muro ----------
// borda rasgada do papel (em px, por coluna) e cobertura do muro num pixel (1 = muro, 0 = cartaz)
Folha.prototype._bordasMuro = function () {
  if (!this.muro) return null;
  if (this._bm) return this._bm;
  const s = this.semente, pm = this.pxmm, top = new Float32Array(this.w), bot = new Float32Array(this.w);
  for (let x = 0; x < this.w; x++) {
    const X = (x + 0.5) / pm, i = Math.floor(X / 0.7), t = X / 0.7 - i;
    const j1 = (hash2(i, 1, s + 91) - 0.5) * (1 - t) + (hash2(i + 1, 1, s + 91) - 0.5) * t;
    const j2 = (hash2(i, 2, s + 92) - 0.5) * (1 - t) + (hash2(i + 1, 2, s + 92) - 0.5) * t;
    top[x] = (this.muro + (ruido(X / 7, 1.5, s + 93) - 0.5) * 2.4 + j1 * 1.1) * pm;
    bot[x] = (this.H - this.muro + (ruido(X / 7, 4.5, s + 94) - 0.5) * 2.4 + j2 * 1.1) * pm;
  }
  this._bm = { top, bot, ate: Math.ceil((this.muro + 2.5) * pm), desde: Math.floor((this.H - this.muro - 2.5) * pm) };
  return this._bm;
};
const cobMuro = (B, x, y) => { const a = B.top[x] - y - 0.5, b = y + 0.5 - B.bot[x]; const v = (a > b ? a : b) + 0.5; return v <= 0 ? 0 : v >= 1 ? 1 : v; };
// tinta e P&B: o muro sai na tinta principal (chapado, com a textura da riso); luz: fica o fundo escuro
Folha.prototype._muro = function (K, M, modo) {
  const B = this._bordasMuro(), W = this.w;
  const linha = (y) => {
    for (let x = 0, o = y * W; x < W; x++, o++) {
      const c = cobMuro(B, x, y); if (c <= 0) continue;
      if (modo === 'tinta') K[o] = c + (1 - c) * K[o]; else K[o] *= 1 - c;
      M[o] *= 1 - c;
    }
  };
  for (let y = 0; y < Math.min(this.h, B.ate); y++) linha(y);
  for (let y = Math.max(0, B.desde); y < this.h; y++) linha(y);
};

// ---------- cianotipia: azul da prússia de cópia de contato ----------
// Uma tinta só: cada pixel vira uma exposição t (0 = papel, 1 = azul fechado), lida numa rampa de 256 tons.
// A emulsão é pincelada à mão: bordas irregulares, fios do pincel nas pontas, carga que acaba ao longo do traço.
// negativo: o que a estética pinta na tinta principal bloqueia a luz e sai branco (fotograma); o destaque sai azul-claro.
// positivo: o desenho sai azul sobre uma aguada clara (gasta pouca tinta na impressora).
Folha.prototype._compoeCiano = function ({ ciano, vetor }) {
  const K = this.K.slice(), M = this.M.slice();
  if (vetor && this.vet.length) this.rasterizaVetor(K, M, { pulaQR: true });
  const Wp = this.w, Hp = this.h, s = this.semente, pm = this.pxmm, Wmm = this.W;
  const neg = ciano.modo !== 'positivo';
  const ya = this.muro, yz = this.H - this.muro, I0 = 2.3;
  // bordas de cima e de baixo (px, por coluna)
  const yt = new Float32Array(Wp), yb = new Float32Array(Wp);
  for (let x = 0; x < Wp; x++) {
    const X = (x + 0.5) / pm;
    yt[x] = (ya + I0 + 2.6 * ruido(X / 40, 3.1, s + 41) + 0.9 * ruido(X / 3.2, 7.7, s + 42)) * pm;
    yb[x] = (yz - I0 - 2.6 * ruido(X / 40, 9.3, s + 43) - 0.9 * ruido(X / 3.2, 1.9, s + 44)) * pm;
  }
  // pinceladas horizontais, uma embaixo da outra. Cada uma começa num ponto e corre até acabar a carga:
  // na ponta onde começa, a borda é cheia; na ponta onde acaba, o pincel seco deixa fios que afinam.
  // O corpo da pincelada nunca passa de ~7 mm da borda: o texto começa a 8 mm e não pode cair no papel.
  const nb = Math.max(3, Math.round((yz - ya) / 50));
  const cortes = [], sent = [], offE = [], offD = [];
  for (let k = 1; k < nb; k++) cortes.push(ya + (yz - ya) * k / nb + (hash2(k, 5, s + 53) - 0.5) * 14);
  for (let k = 0; k < nb; k++) { sent.push(hash2(k, 9, s + 54) < 0.5); offE.push(hash2(k, 6, s + 59) * 2.6); offD.push(hash2(k, 7, s + 60) * 2.6); }
  const ondaC = (i, X) => cortes[i] + 5.2 * (ruido(X / 46, i * 3.7, s + 55) - 0.5);
  const cE = cortes.map((_, i) => ondaC(i, 0)), cD = cortes.map((_, i) => ondaC(i, Wmm));
  const RC = 2.2, SOB = 2.4, I1 = 1.8;
  // borda de uma ponta numa linha: a pincelada mais saliente entre as que cobrem a linha, com o canto arredondado
  const ponta = (Y, cs, off, seco) => {
    let melhor = Infinity, km = 0;
    for (let k = 0; k < nb; k++) {
      const t0 = k === 0 ? -1e9 : cs[k - 1] - SOB, t1 = k === nb - 1 ? 1e9 : cs[k] + SOB;
      if (Y < t0 || Y > t1) continue;
      const dist = Math.min(Y - t0, t1 - Y);
      const e = off[k] + (seco(k) ? 1.2 : 0) + (dist < RC ? RC - Math.sqrt(Math.max(0, RC * RC - (RC - dist) * (RC - dist))) : 0);
      if (e < melhor) { melhor = e; km = k; }
    }
    return [melhor, km];
  };
  const xl = new Float32Array(Hp), xr = new Float32Array(Hp), fl = new Float32Array(Hp), fr = new Float32Array(Hp), fid = new Float32Array(Hp);
  for (let y = 0; y < Hp; y++) {
    const Y = (y + 0.5) / pm, fio = Math.floor(Y / 0.22), vazio = hash2(fio, 17, s + 61) < 0.3;
    const [eE, kE] = ponta(Y, cE, offE, (k) => !sent[k]), [eD, kD] = ponta(Y, cD, offD, (k) => sent[k]);
    const tufo = (k, lado) => { const t = ruido(Y / 1.3, k * 7 + lado, s + 62), u = ruido(Y / 9, k * 3 + lado, s + 63); return Math.max(0, t - 0.38) / 0.62 * (0.4 + 0.6 * u) * (0.6 + 0.4 * hash2(fio, lado, s + 64)); };
    const wE = 1.2 * ruido(Y / 30, 2.2, s + 47), wD = 1.2 * ruido(Y / 30, 6.6, s + 49);
    xl[y] = (I1 + Math.min(eE + wE, 5)) * pm;
    xr[y] = (Wmm - I1 - Math.min(eD + wD, 5)) * pm;
    // fios secos: do corpo até perto da borda do papel
    fl[y] = !sent[kE] && !vazio ? tufo(kE, 1) * (xl[y] / pm - 0.5) * pm : 0;
    fr[y] = sent[kD] && !vazio ? tufo(kD, 2) * (Wmm - xr[y] / pm - 0.5) * pm : 0;
    fid[y] = fio;
  }
  // textura do traço: riscos ao longo da pincelada, que somem e voltam (grade fina na vertical, larga na horizontal)
  const gx = 3, gy = 0.16, nx = Math.ceil(Wmm / gx) + 2, ny = Math.ceil(this.H / gy) + 2, risco = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const X = i * gx, Y = j * gy;
    risco[j * nx + i] = 0.95 + 0.11 * (ruido(X / 40, Y / 0.7, s + 51) - 0.5) + 0.05 * (ruido(X / 11, Y / 0.32, s + 52) - 0.5);
  }
  const G = this._grade(1.2, (X, Y) => {
    let k = 0, sobre = 0;
    for (let i = 0; i < cortes.length; i++) {
      const d = Y - (cortes[i] + 5.2 * (ruido(X / 46, i * 3.7, s + 55) - 0.5));
      if (d > 0) k = i + 1;
      const a = 1 - Math.abs(d) / 2.4; if (a > sobre) sobre = a;
    }
    const p = sent[k] ? X / Wmm : 1 - X / Wmm;
    return (1 - 0.14 * p * p) * (0.9 + 0.1 * ruido(X / 24, Y / 24, s + 56)) * (0.97 + 0.06 * ruido(X / 6, Y / 6, s + 57)) + 0.08 * sobre;
  });
  const BM = this._bordasMuro();
  const lG = new Float32Array(Wp), lR = new Float32Array(Wp), idx = new Uint8Array(Wp * Hp);
  const mole = 1 / (0.26 * pm), fimPx = 1 / (9 * pm), pino = 1 / (0.2 * pm), lav = ciano.aguada ?? 0.13;
  for (let y = 0; y < Hp; y++) {
    this._linhaGrade(G, y, lG);
    // risco: interpola a grade anisotrópica nesta linha
    { const fy = ((y + 0.5) / pm) / gy, j0 = Math.min(ny - 2, Math.floor(fy)), ty = fy - j0, r0 = j0 * nx, r1 = r0 + nx;
      for (let x = 0; x < Wp; x++) { const fx = ((x + 0.5) / pm) / gx, i0 = Math.min(nx - 2, Math.floor(fx)), tx = fx - i0;
        const v0 = risco[r0 + i0] + (risco[r0 + i0 + 1] - risco[r0 + i0]) * tx, v1 = risco[r1 + i0] + (risco[r1 + i0 + 1] - risco[r1 + i0]) * tx;
        lR[x] = v0 + (v1 - v0) * ty; } }
    const yc = y + 0.5, a = xl[y], b = xr[y], fa = fl[y], fb = fr[y], py = Math.floor(y * pino);
    const muroAqui = BM && (y < BM.ate || y >= BM.desde);
    for (let x = 0, o = y * Wp; x < Wp; x++, o++) {
      const xc = x + 0.5;
      const vert = Math.min(yc - yt[x], yb[x] - yc) * mole;
      let D = 0;
      if (vert > 0) {
        const ex = xc - a < b - xc ? xc - a : b - xc;
        let c = ex * mole;
        if (c < 1) {   // fora do corpo: talvez um fio seco, que afina até a ponta e falha no caminho
          const dE = a - xc, dD = xc - b;
          let fv = 0;
          if (fa > 0 && dE > -1 && dE < fa) fv = 1 - dE / fa;
          if (fb > 0 && dD > -1 && dD < fb) fv = Math.max(fv, 1 - dD / fb);
          if (fv > 0) { const fx = ruido(xc / pm / 1.6, fid[y] * 1.7, s + 65); fv *= fx < 0.3 ? 0 : fx < 0.45 ? (fx - 0.3) / 0.15 : 1; c = Math.max(c, fv * 0.85); }
        }
        if (c > 0) {
          if (c > 1) c = 1;
          if (vert < 1) c *= vert;
          const fim = ex * fimPx;
          D = c * lG[x] * lR[x] * (0.82 + 0.18 * (fim > 1 ? 1 : fim < 0 ? 0 : fim));
          if (hash2(Math.floor(x * pino), py, s + 58) > 0.99995) D *= 0.25;   // furinho na emulsão
          if (D > 1) D = 1;
        }
      }
      const k = K[o], m = M[o];
      let t;
      if (neg) t = D * (1 - k) * (1 - 0.55 * m);
      else { const cont = 1 - (1 - k) * (1 - 0.5 * m); t = 1 - (1 - lav * D) * (1 - cont * (0.88 + 0.12 * D)); }
      if (muroAqui) { const cm = cobMuro(BM, x, y); if (cm > 0) { const tm = 0.86 + 0.14 * Math.min(1, lG[x] * lR[x]); t = cm * tm + (1 - cm) * t; } }
      idx[o] = t <= 0 ? 0 : t >= 1 ? 255 : Math.round(t * 255);
    }
  }
  // respingos de emulsão nas margens (longe do texto)
  const ng = 4 + Math.floor(hash2(1, 20, s) * 6);
  for (let i = 0; i < ng; i++) {
    const lado = Math.floor(hash2(i, 21, s) * 4), u = 0.06 + hash2(i, 22, s) * 0.88, v = 0.8 + hash2(i, 23, s) * 3.8;
    const X = lado === 0 || lado === 1 ? u * Wmm : lado === 2 ? v : Wmm - v;
    const Y = lado === 0 ? ya + v : lado === 1 ? yz - v : ya + 10 + u * (yz - ya - 20);
    const R0 = 0.22 + hash2(i, 24, s) ** 2 * 1.2;
    const g = this.mascara([X - 4.5, Y - 4.5, 9, 9], (ctx) => {
      ctx.beginPath(); ctx.arc(X, Y, R0, 0, Math.PI * 2); ctx.fill();
      for (let j = 0; j < 5; j++) {
        const an = hash2(i, 30 + j, s) * 6.283, dd = R0 + 0.4 + hash2(i, 40 + j, s) * 2.6, rj = 0.07 + hash2(i, 50 + j, s) * 0.28;
        ctx.beginPath(); ctx.arc(X + Math.cos(an) * dd, Y + Math.sin(an) * dd, rj, 0, Math.PI * 2); ctx.fill();
      }
    });
    for (let jj = 0; jj < g.h; jj++) for (let ii = 0; ii < g.w; ii++) {
      const v2 = g.a[jj * g.w + ii]; if (v2 <= 0) continue;
      const o = (g.y0 + jj) * Wp + g.x0 + ii, q = Math.round(v2 * 0.86 * 255);
      if (q > idx[o]) idx[o] = q;
    }
  }
  // QR sempre positivo: módulos azuis num quadrado claro (QR invertido falha em muitos leitores)
  if (vetor) for (const it of this.vet) {
    if (!it.qr) continue;
    const [qx, qy, ql] = it.qr;
    const mod = this.mascara([qx, qy, ql, ql], (ctx) => { ctx.beginPath(); for (const [rx, ry, rw, rh] of it.rets) ctx.rect(rx, ry, rw, rh); ctx.fill(); });
    for (let j = 0; j < mod.h; j++) for (let i = 0; i < mod.w; i++) idx[(mod.y0 + j) * Wp + mod.x0 + i] = Math.round(mod.a[j * mod.w + i] * 0.95 * 255);
  }
  return { tipo: 'indexado', w: Wp, h: Hp, idx, pal: rampa(ciano.rampa) };
};

// rampa de cor em luz linear (para os meios-tons não ficarem sujos)
const linear = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const srgb = (v) => { const c = v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055; return Math.round(Math.max(0, Math.min(1, c)) * 255); };
export function rampa(paradas) {
  const pal = new Uint8Array(768);
  for (let i = 0; i < 256; i++) {
    const t = i / 255; let j = 0;
    while (j < paradas.length - 2 && t > paradas[j + 1][0]) j++;
    const [t0, c0] = paradas[j], [t1, c1] = paradas[j + 1], u = Math.max(0, Math.min(1, (t - t0) / (t1 - t0)));
    for (let c = 0; c < 3; c++) pal[i * 3 + c] = srgb(linear(c0[c]) + (linear(c1[c]) - linear(c0[c])) * u);
  }
  return pal;
}

export function imageData(comp) {
  const n = comp.w * comp.h, out = new Uint8ClampedArray(n * 4);
  if (comp.tipo === 'cinza') { for (let i = 0, j = 0; i < n; i++, j += 4) { const g = comp.cinza[i]; out[j] = out[j + 1] = out[j + 2] = g; out[j + 3] = 255; } }
  else if (comp.tipo === 'rgb') { const c = comp.rgb; for (let i = 0, j = 0, q = 0; i < n; i++, j += 4, q += 3) { out[j] = c[q]; out[j + 1] = c[q + 1]; out[j + 2] = c[q + 2]; out[j + 3] = 255; } }
  else { const p = comp.pal; for (let i = 0, j = 0; i < n; i++, j += 4) { const q = comp.idx[i] * 3; out[j] = p[q]; out[j + 1] = p[q + 1]; out[j + 2] = p[q + 2]; out[j + 3] = 255; } }
  return new ImageData(out, comp.w, comp.h);
}
