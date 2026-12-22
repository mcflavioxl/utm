// Exportação: PNG em cinza (com dpi), PDF de várias páginas em cinza (sem perdas) e ZIP.
/* global fflate */
const TAB = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc(bufs) { let c = 0xFFFFFFFF; for (const b of bufs) for (let i = 0; i < b.length; i++) c = TAB[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
const enc = new TextEncoder();
const u32 = (v) => new Uint8Array([(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255]);
const bloco = (tipo, dados) => { const t = enc.encode(tipo); return [u32(dados.length), t, dados, u32(crc([t, dados]))]; };

// canvas → { w, h, a: Uint8Array (cinza) }
export function cinza(cv) {
  const w = cv.width, h = cv.height, d = cv.getContext('2d').getImageData(0, 0, w, h).data, a = new Uint8Array(w * h);
  for (let i = 0, j = 0; j < a.length; i += 4, j++) a[j] = (d[i] * 77 + d[i + 1] * 151 + d[i + 2] * 28) >> 8;
  return { w, h, a };
}
// filtro "Up" do PNG (cada linha menos a anterior): comprime bem as retículas e as áreas brancas
function filtraUp(g) {
  const { w, h, a } = g, raw = new Uint8Array((w + 1) * h);
  for (let y = 0; y < h; y++) {
    const o = y * (w + 1), r = y * w; raw[o] = 2;
    if (y === 0) raw.set(a.subarray(0, w), o + 1); else for (let x = 0; x < w; x++) raw[o + 1 + x] = (a[r + x] - a[r - w + x]) & 255;
  }
  return raw;
}

export function png(cv, dpi = 300, texto = '') {
  const g = cinza(cv), z = fflate.zlibSync(filtraUp(g), { level: 6 });
  const ihdr = new Uint8Array(13); ihdr.set(u32(g.w), 0); ihdr.set(u32(g.h), 4); ihdr[8] = 8; ihdr[9] = 0;
  const ppm = Math.round(dpi / 0.0254), phys = new Uint8Array(9); phys.set(u32(ppm), 0); phys.set(u32(ppm), 4); phys[8] = 1;
  const partes = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), ...bloco('IHDR', ihdr), ...bloco('pHYs', phys)];
  if (texto) partes.push(...bloco('tEXt', enc.encode('Software\0DOBRA.EXE ' + texto.normalize('NFD').replace(/[^\x20-\x7e]/g, ''))));
  partes.push(...bloco('IDAT', z), ...bloco('IEND', new Uint8Array(0)));
  return new Blob(partes, { type: 'image/png' });
}

const n3 = (v) => (Math.round(v * 1000) / 1000).toString();
const MM = 72 / 25.4;
// paginas: [{ cv, wmm, hmm }] → PDF com uma imagem em cinza por página
export function pdf(paginas, { titulo = 'Zine', assunto = '' } = {}) {
  const partes = []; let len = 0; const offs = [];
  const put = (d) => { const b = typeof d === 'string' ? enc.encode(d) : d; partes.push(b); len += b.length; };
  const obj = (n, corpo, stream) => { offs[n] = len; put(`${n} 0 obj\n${corpo}\n`); if (stream) { put('stream\n'); put(stream); put('\nendstream\n'); } put('endobj\n'); };
  const pdfStr = (s) => '(' + s.replace(/[\\()]/g, '\\$&').normalize('NFD').replace(/[^\x20-\x7e]/g, '') + ')';
  const np = paginas.length, kids = paginas.map((_, i) => `${3 + i * 3} 0 R`).join(' '), info = 3 + np * 3;
  put('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, `<< /Type /Pages /Kids [${kids}] /Count ${np} >>`);
  paginas.forEach((p, i) => {
    const g = cinza(p.cv), z = fflate.zlibSync(filtraUp(g), { level: 6 }), W = p.wmm * MM, H = p.hmm * MM, b = 3 + i * 3;
    const cs = enc.encode(`q ${n3(W)} 0 0 ${n3(H)} 0 0 cm /Im0 Do Q\n`);
    obj(b, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${n3(W)} ${n3(H)}] /Resources << /XObject << /Im0 ${b + 2} 0 R >> >> /Contents ${b + 1} 0 R >>`);
    obj(b + 1, `<< /Length ${cs.length} >>`, cs);
    obj(b + 2, `<< /Type /XObject /Subtype /Image /Width ${g.w} /Height ${g.h} /ColorSpace /DeviceGray /BitsPerComponent 8 /Filter /FlateDecode /DecodeParms << /Predictor 15 /Colors 1 /BitsPerComponent 8 /Columns ${g.w} >> /Length ${z.length} >>`, z);
  });
  obj(info, `<< /Title ${pdfStr(titulo)} /Subject ${pdfStr(assunto)} /Producer (DOBRA.EXE) /Creator (DOBRA.EXE - zine de uma folha) >>`);
  const xref = len; let x = `xref\n0 ${info + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= info; i++) x += String(offs[i]).padStart(10, '0') + ' 00000 n \n';
  put(x + `trailer\n<< /Size ${info + 1} /Root 1 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(partes, { type: 'application/pdf' });
}

export async function zip(arquivos) {
  const ent = {};
  for (const [nome, blob] of arquivos) ent[nome] = [new Uint8Array(await blob.arrayBuffer()), { level: 0 }];
  return new Blob([fflate.zipSync(ent)], { type: 'application/zip' });
}
export async function blobParaB64(blob) {
  const b = new Uint8Array(await blob.arrayBuffer()); let s = ''; const passo = 0x8000;
  for (let i = 0; i < b.length; i += passo) s += String.fromCharCode.apply(null, b.subarray(i, i + passo));
  return btoa(s);
}
