// Exportação: PNG (paleta de 256 tons ou cinza, 300 dpi) e PDF (imagem sem perda + texto e QR em vetor).
/* global fflate */
import { MAGMA, TINTA } from './folha.js';

const TAB = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc(bufs) { let c = 0xFFFFFFFF; for (const b of bufs) for (let i = 0; i < b.length; i++) c = TAB[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
const enc = new TextEncoder();
function u32(v) { return new Uint8Array([(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255]); }
function bloco(tipo, dados) { const t = enc.encode(tipo); return [u32(dados.length), t, dados, u32(crc([t, dados]))]; }

export function png(comp, dpi = 300, texto = '') {
  const { w, h } = comp, cinza = comp.tipo === 'cinza', src = cinza ? comp.cinza : comp.idx;
  const raw = new Uint8Array((w + 1) * h);
  for (let y = 0; y < h; y++) {
    const o = y * (w + 1);
    if (cinza) { // filtro Sub: comprime melhor tons contínuos
      raw[o] = 1; const r = y * w;
      raw[o + 1] = src[r];
      for (let x = 1; x < w; x++) raw[o + 1 + x] = (src[r + x] - src[r + x - 1]) & 255;
    } else { raw[o] = 0; raw.set(src.subarray(y * w, y * w + w), o + 1); }
  }
  const z = fflate.zlibSync(raw, { level: 6 });
  const ihdr = new Uint8Array(13); ihdr.set(u32(w), 0); ihdr.set(u32(h), 4); ihdr[8] = 8; ihdr[9] = cinza ? 0 : 3;
  const ppm = Math.round(dpi / 0.0254), phys = new Uint8Array(9); phys.set(u32(ppm), 0); phys.set(u32(ppm), 4); phys[8] = 1;
  const partes = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), ...bloco('IHDR', ihdr)];
  if (!cinza) partes.push(...bloco('PLTE', comp.pal));
  partes.push(...bloco('pHYs', phys));
  if (texto) partes.push(...bloco('tEXt', enc.encode('Software\0FUNDIÇÃO.EXE · ' + texto.normalize('NFD').replace(/[^\x20-\x7e]/g, ''))));
  partes.push(...bloco('IDAT', z), ...bloco('IEND', new Uint8Array(0)));
  return new Blob(partes, { type: 'image/png' });
}

const n3 = (v) => (Math.round(v * 1000) / 1000).toString();
function caminhoPDF(cs) {
  let s = '', cx = 0, cy = 0, sx = 0, sy = 0;
  for (const c of cs) {
    if (c.type === 'M') { s += `${n3(c.x)} ${n3(c.y)} m\n`; cx = sx = c.x; cy = sy = c.y; }
    else if (c.type === 'L') { s += `${n3(c.x)} ${n3(c.y)} l\n`; cx = c.x; cy = c.y; }
    else if (c.type === 'C') { s += `${n3(c.x1)} ${n3(c.y1)} ${n3(c.x2)} ${n3(c.y2)} ${n3(c.x)} ${n3(c.y)} c\n`; cx = c.x; cy = c.y; }
    else if (c.type === 'Q') {
      const c1x = cx + 2 / 3 * (c.x1 - cx), c1y = cy + 2 / 3 * (c.y1 - cy), c2x = c.x + 2 / 3 * (c.x1 - c.x), c2y = c.y + 2 / 3 * (c.y1 - c.y);
      s += `${n3(c1x)} ${n3(c1y)} ${n3(c2x)} ${n3(c2y)} ${n3(c.x)} ${n3(c.y)} c\n`; cx = c.x; cy = c.y;
    } else if (c.type === 'Z') { s += 'h\n'; cx = sx; cy = sy; }
  }
  return s;
}

// folha: 'A4' | 'A3'. O desenho é sempre A4 (210 × 297 mm); o A3 é o mesmo desenho ampliado (√2).
export function pdf(comp, vetores, { folha = 'A4', pb = false, acento = MAGMA, tinta = TINTA, titulo = 'Cartaz' } = {}) {
  const Wpt = folha === 'A3' ? 841.8898 : 595.2756, Hpt = folha === 'A3' ? 1190.5512 : 841.8898, k = Wpt / 210;
  const cinza = comp.tipo === 'cinza';
  const imgZ = fflate.zlibSync(cinza ? comp.cinza : comp.idx, { level: 6 });
  const cor = (it) => {
    const f = it.forca ?? 1;
    const base = it.cor === 'M' && !pb ? acento : tinta;
    if (pb) { const g = 1 - f * (1 - (0.299 * tinta[0] + 0.587 * tinta[1] + 0.114 * tinta[2]) / 255); return `${n3(g)} g\n`; }
    return base.map((v) => n3(1 - f * (1 - v / 255))).join(' ') + ' rg\n';
  };
  let cs = `q ${n3(k)} 0 0 ${n3(-k)} 0 ${n3(Hpt)} cm\nq 210 0 0 -297 0 297 cm /Im0 Do Q\n/GS1 gs\n`;
  for (const it of vetores) {
    cs += cor(it);
    if (it.cmds) cs += caminhoPDF(it.cmds);
    if (it.rets) for (const [x, y, w, h] of it.rets) cs += `${n3(x)} ${n3(y)} ${n3(w)} ${n3(h)} re\n`;
    cs += 'f\n';
  }
  cs += 'Q\n';
  const csZ = fflate.zlibSync(enc.encode(cs), { level: 6 });
  const partes = []; let len = 0; const offs = [];
  const put = (d) => { const b = typeof d === 'string' ? enc.encode(d) : d; partes.push(b); len += b.length; };
  const obj = (n, corpo, stream) => {
    offs[n] = len; put(`${n} 0 obj\n${corpo}\n`);
    if (stream) { put('stream\n'); put(stream); put('\nendstream\n'); }
    put('endobj\n');
  };
  const pdfStr = (s) => '(' + s.replace(/[\\()]/g, '\\$&').normalize('NFD').replace(/[^\x20-\x7e]/g, '') + ')';
  put('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  obj(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${n3(Wpt)} ${n3(Hpt)}] /Resources << /XObject << /Im0 5 0 R >> /ExtGState << /GS1 6 0 R >> >> /Contents 4 0 R >>`);
  obj(4, `<< /Length ${csZ.length} /Filter /FlateDecode >>`, csZ);
  let espaco = '/DeviceGray';
  if (!cinza) { let hex = ''; for (let i = 0; i < 768; i++) hex += comp.pal[i].toString(16).padStart(2, '0'); espaco = `[/Indexed /DeviceRGB 255 <${hex}>]`; }
  obj(5, `<< /Type /XObject /Subtype /Image /Width ${comp.w} /Height ${comp.h} /ColorSpace ${espaco} /BitsPerComponent 8 /Filter /FlateDecode /Length ${imgZ.length} >>`, imgZ);
  obj(6, '<< /Type /ExtGState /BM /Multiply >>');
  obj(7, `<< /Title ${pdfStr(titulo)} /Producer (FUNDICAO.EXE) /Creator (FUNDICAO.EXE - mcflavioxl.github.io/utm) >>`);
  const xref = len;
  let x = `xref\n0 8\n0000000000 65535 f \n`;
  for (let i = 1; i <= 7; i++) x += String(offs[i]).padStart(10, '0') + ' 00000 n \n';
  put(x + `trailer\n<< /Size 8 /Root 1 0 R /Info 7 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(partes, { type: 'application/pdf' });
}

export async function zip(arquivos) {
  const ent = {};
  for (const [nome, blob] of arquivos) ent[nome] = [new Uint8Array(await blob.arrayBuffer()), { level: 0 }];
  return new Blob([fflate.zipSync(ent)], { type: 'application/zip' });
}
