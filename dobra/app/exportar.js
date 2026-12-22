// Exportação do DOBRA.EXE: PDF da folha (frente + verso), PDF de leitura, PNGs e o pacote ZIP com o que a impressão e o repositório pedem.
import * as X from '../motor/exporta.js';
import { AC, credito } from '../motor/base.js';
import { idsGravuras } from '../motor/compositor.js';
import { TITULO, JOGOS, HUB, CANAIS, BASE } from '../dados/fixos.js';
import { COMO_DOBRAR, DICA_TESTE } from './textos.js';

export const slug = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'zine';
export const nomeBase = (ed) => `utm-zine-v${String(ed.versao).padStart(2, '0')}-${slug(ed.nome)}`;
const txt = (s) => new Blob([s], { type: 'text/plain;charset=utf-8' });
const LISTA = (itens) => itens.map((l) => l).join('\n');

// nome legível de um QR a partir da URL
export function nomeDoQR(url) {
  const c = CANAIS.find((x) => x.url === url); if (c) return c.nome;
  const j = JOGOS.find((x) => url.startsWith(BASE + x.pasta)); if (j) return j.nome;
  return url.startsWith(BASE) ? HUB.nome : url;
}

export function qrsTxt(r) {
  const ls = r.qrs.map((q, i) => `${String(i + 1).padStart(2, '0')}  ${q.pagina === 'poster' ? 'pôster ' : 'página ' + q.pagina}  ${nomeDoQR(q.url)}\n    ${q.url}`);
  return `QRs desta edição (${r.qrs.length}). Confira cada um com o celular antes de tirar a cópia.\n\n${LISTA(ls)}\n`;
}

export function dobrarTxt() {
  return `COMO DOBRAR\n\n${COMO_DOBRAR.map((p, i) => `${i + 1}. ${p}`).join('\n')}\n\n${DICA_TESTE}\n`;
}

export function creditosTxt(ed) {
  const ids = idsGravuras(ed), por = new Map();
  for (const id of ids) { const m = AC.get(id); if (m) por.set(id, m); }
  const ls = [...por.values()].map((m) => `- ${credito(m.id)}\n  "${m.titulo}". Digitalização: Project Gutenberg, ebook ${m.ebook} (https://www.gutenberg.org/ebooks/${m.ebook}).`);
  return `CRÉDITOS · ${TITULO} · zine V${String(ed.versao).padStart(2, '0')} "${ed.nome}"\n\nGRAVURAS (domínio público, tratadas em retícula para impressão em preto)\n${LISTA(ls)}\n\nObservações do acervo: as datas de Blake são aproximadas (o livro digitalizado não data os desenhos); a cópia digitalizada de Judd é a 6ª edição, com o ano da primeira no crédito; "Three Good Giants" credita Doré e Robida juntos, sem dizer quem fez cada gravura.\n\nFONTES: SIL Open Font License 1.1 (texto completo em fontes/LICENCAS-OFL.txt, no pacote do app).\nBIBLIOTECAS: fflate e qrcode-generator, licença MIT (vendor/LICENCAS.txt).\nQRs e textos: letra e referências do projeto, sem edição.\n`;
}

const FOLHA = { wmm: 297, hmm: 210 };
export function pdfFolha(ed, r) {
  return X.pdf([{ cv: r.frente.cv, ...FOLHA }, { cv: r.poster.cv, ...FOLHA }],
    { titulo: `${TITULO} · zine V${ed.versao} · ${ed.nome}`, assunto: 'Página 1: frente com as 8 páginas já na ordem da dobra. Página 2: pôster do verso. A4 deitado, escala 100%, virar pela borda curta.' });
}
export function pdfLeitura(ed, r) {
  const ps = []; for (let p = 1; p <= 8; p++) ps.push({ cv: r.pgs[p].cv, wmm: 74.25, hmm: 105 });
  ps.push({ cv: r.poster.cv, ...FOLHA });
  return X.pdf(ps, { titulo: `${TITULO} · zine V${ed.versao} · ${ed.nome} (leitura)`, assunto: 'Páginas 1 a 8 em ordem de leitura (74,25 × 105 mm) e o pôster. Para ler na tela; para imprimir use o PDF da folha.' });
}

// libera a memória dos canvases grandes (importante no celular)
export function libera(r) {
  if (!r) return; const lista = [r.frente && r.frente.cv, r.poster && r.poster.cv, ...Object.values(r.pgs || {}).map((p) => p && p.cv)];
  for (const cv of lista) if (cv) { cv.width = 1; cv.height = 1; }
}

// itens: { pdfFolha, pdfLeitura, pngFolha, pngPaginas, extras }
export async function pacote(ed, r, dpi, itens, aoProgresso = () => {}) {
  const base = nomeBase(ed), arq = [], cede = () => new Promise((ok) => setTimeout(ok, 30)), passo = async (t) => { aoProgresso(t); await cede(); };
  if (itens.pdfFolha) { await passo('PDF da folha…'); arq.push([`${base}_FOLHA.pdf`, pdfFolha(ed, r)]); }
  if (itens.pdfLeitura) { await passo('PDF de leitura…'); arq.push([`${base}_LEITURA.pdf`, pdfLeitura(ed, r)]); }
  if (itens.pngFolha) { await passo('PNG da frente…'); arq.push([`${base}_frente_${dpi}dpi.png`, X.png(r.frente.cv, dpi, base)]); await passo('PNG do pôster…'); arq.push([`${base}_poster_${dpi}dpi.png`, X.png(r.poster.cv, dpi, base)]); }
  if (itens.pngPaginas) for (let p = 1; p <= 8; p++) { await passo(`PNG da página ${p}…`); arq.push([`paginas/${base}_p${p}_${dpi}dpi.png`, X.png(r.pgs[p].cv, dpi, base)]); }
  if (itens.extras) {
    arq.push([`${base}_edicao.json`, txt(JSON.stringify(ed, null, 2) + '\n')], ['CREDITOS.txt', txt(creditosTxt(ed))], ['COMO_DOBRAR.txt', txt(dobrarTxt())], ['qrs.txt', txt(qrsTxt(r))]);
  }
  await passo('Montando o ZIP…'); return { nome: `${base}.zip`, blob: await X.zip(arq), arquivos: arq.map((a) => a[0]) };
}
