// Compositor: escolhe estética e gravuras para uma frase (a "proposta") e desenha a folha.
import { Folha, PAPEL_BRANCO, PAPEL_CREME } from './folha.js';
import * as T from './tipo.js';
import * as C from './comum.js';
import { rng, sementeNova } from './semente.js';
import * as EA from './estilos_a.js';
import * as EB from './estilos_b.js';
import * as EC from './estilos_c.js';
import * as ED from './estilos_d.js';
import { PALETAS, FAMILIAS, paletaPorId, paletasDa, opcoesCompor, amostra, defineMolde, temMolde } from './paletas.js';
import * as MO from './molde.js';
import { ACERVO } from '../dados/acervo.js';
import { FRASES, FAIXAS } from '../dados/frases.js';

export const ESTILOS = [EA.fundicao, EA.lambe, EA.xerox, EA.espiral, EA.estencil, EB.glitch, EB.oitobit, EB.micelio, EB.laudo, EB.carta, EC.neon, EC.fotograma, ED.molde];
// a estética Molde só entra no sorteio quando há um molde de foto
export const temLayout = () => !!(MOLDE_ATUAL && MOLDE_ATUAL.layout);
export const estilosSorteaveis = () => (temLayout() ? ESTILOS : ESTILOS.filter((e) => e.id !== 'molde'));
export const estiloPorId = (id) => ESTILOS.find((e) => e.id === id) || ESTILOS[0];
export const { FORMATOS, formatoPorId } = C;
export { FRASES, FAIXAS, ACERVO, PAPEL_BRANCO, PAPEL_CREME, PALETAS, FAMILIAS, paletaPorId, paletasDa, opcoesCompor, amostra };

// ---------- gravuras: acervo + importadas pela pessoa ----------
const IMPORTADAS = [];
export function registraImportada({ id, autor, obra, ano, tipo = 'figura', fundo = 'claro', url, w, h }) {
  const meta = { id, autor: autor || 'Autoria não informada', obra: obra || '', ano: ano || '', titulo: obra || 'Arte importada', tipo, temas: [], fundo, foco: [0.5, 0.5], importada: true, url, w, h };
  const i = IMPORTADAS.findIndex((m) => m.id === id);
  if (i >= 0) IMPORTADAS[i] = meta; else IMPORTADAS.push(meta);
  cache.delete(id);
  return meta;
}
export const todasArtes = () => ACERVO.concat(IMPORTADAS);
export const metaDe = (id) => todasArtes().find((m) => m.id === id);

const cache = new Map();
let BASE = '';
export function defineBase(b) { BASE = b; }
export function urlMini(id) { const m = metaDe(id); return m && m.importada ? m.url : `${BASE}acervo/mini/${id}.jpg`; }
export function imagem(id) {
  if (cache.has(id)) return cache.get(id);
  const m = metaDe(id);
  const url = m && m.importada ? m.url : `${BASE}acervo/${id}.jpg`;
  const p = new Promise((ok, erro) => {
    const im = new Image(); im.decoding = 'async';
    im.onload = () => ok(im); im.onerror = () => { cache.delete(id); erro(new Error('não carregou a gravura ' + id)); };
    im.src = url;
  });
  cache.set(id, p);
  return p;
}

// ---------- escolha das gravuras ----------
export function escolheArtes(est, frase, r, fixas = []) {
  const usadas = new Set(fixas.filter(Boolean));
  const out = [];
  est.papeis.forEach((papel, i) => {
    if (fixas[i]) { out.push(fixas[i]); return; }
    if (papel.opcional && r.chance(papel.pula ?? 0.2)) { out.push(null); return; }
    let cands = todasArtes().filter((m) => papel.tipos.includes(m.tipo) && !usadas.has(m.id) && (!papel.exige || m.fundo === papel.exige));
    if (!cands.length) cands = todasArtes().filter((m) => papel.tipos.includes(m.tipo) && !usadas.has(m.id));
    if (!cands.length) cands = todasArtes().filter((m) => !usadas.has(m.id));
    const temas = frase.temas || [];
    let melhor = null, mp = -1;
    for (const m of cands) {
      const pequena = !m.importada && Math.max(m.w, m.h) < 800;
      const p = 1 + 2.2 * (m.temas || []).filter((t) => temas.includes(t)).length + (papel.fundo && m.fundo === papel.fundo ? 1.6 : 0)
        + (m.importada ? 2 : 0) - (papel.grande && pequena ? 3.5 : 0) - (papel.cheia && m.tinta < 0.16 ? 2.5 : 0)
        - (papel.minTinta && m.tinta < papel.minTinta ? 6 : 0) - (papel.solta && !C.isolada(m) ? 6 : 0) + r() * 2.6;
      if (p > mp) { mp = p; melhor = m; }
    }
    out.push(melhor ? melhor.id : null);
    if (melhor) usadas.add(melhor.id);
  });
  return out;
}

export function proposta({ frase, estilo, artes, semente, paleta } = {}) {
  semente = semente || sementeNova();
  const r = rng(semente);
  const fr = frase || r.de(FRASES);
  const est = estilo ? estiloPorId(estilo) : r.de(estilosSorteaveis());
  const ids = escolheArtes(est, fr, r.filho(), artes || []);
  return { estilo: est.id, frase: fr, artes: ids, semente, paleta: paletaPorId(paleta || 'magma').id };
}

// sorteia uma paleta da família (evitando repetir a atual quando der)
// ---------- molde de foto ----------
let MOLDE_ATUAL = null;
export function usaMolde(m) { MOLDE_ATUAL = m || null; defineMolde(m ? MO.paletaDoMolde(m) : null); }
export const moldeAtual = () => MOLDE_ATUAL;
export const estiloDoMolde = (r) => (MOLDE_ATUAL ? (temLayout() && r.chance(0.5) ? 'molde' : MO.sorteiaEstilos(MOLDE_ATUAL, 1, r)[0]) : null);
export const { tiraMolde, leitura, coresDoMolde, modoDe, trocaPapel, pixelsDe } = MO;
export { temMolde };

export function sorteiaPaleta(familia, atual) {
  const l = paletasDa(familia);
  if (l.length <= 1) return l[0] ? l[0].id : 'magma';
  const r = rng(sementeNova()), outras = l.filter((p) => p.id !== atual);
  return r.de(outras).id;
}

// várias propostas diferentes entre si para a mesma frase (na família de cor escolhida)
export function propostas(n, { frase, estilos, artes, familia = 'magma' } = {}) {
  const r = rng(sementeNova());
  let lista = r.embaralha(estilos && estilos.length ? estilos : estilosSorteaveis().map((e) => e.id));
  if (familia === 'cyber' && !estilos) lista = ['neon', ...lista.filter((e) => e !== 'neon')];
  if (familia === 'ciano' && !estilos) lista = ['fotograma', ...lista.filter((e) => e !== 'fotograma')];
  if (familia === 'molde' && !estilos && MOLDE_ATUAL) lista = [...(temLayout() ? ['molde'] : []), ...MO.sorteiaEstilos(MOLDE_ATUAL, ESTILOS.length, r)];
  const pals = r.embaralha(paletasDa(familia).map((p) => p.id));
  const out = [];
  for (let i = 0; i < n; i++) out.push(proposta({ frase, estilo: lista[i % lista.length], artes, semente: sementeNova(), paleta: pals[i % pals.length] }));
  return out;
}

export const RODAPE_PADRAO = {
  chamada: 'OUÇA O EP',
  linha: 'Underground Tipo Magma · FLVXL · Coletivo Muntu · masterização: Dabliueme',
  assinatura: '@aintifada',
  url: 'https://open.spotify.com/artist/6lzspr5URtHufNYJkW7IH8',
};

// ---------- desenho ----------
export async function desenha(prop, { dpi = 60, escala = 1, pxmm = null, pb = false, rod = RODAPE_PADRAO, formato = 'cartaz' } = {}) {
  const est = estiloPorId(prop.estilo);
  const artes = [];
  for (let i = 0; i < est.papeis.length; i++) {
    const id = prop.artes[i];
    if (!id) { artes.push(null); continue; }
    const meta = metaDe(id);
    if (!meta) { artes.push(null); continue; }
    artes.push({ meta, img: await imagem(id) });
  }
  // papel obrigatório sem gravura: usa qualquer uma
  if (!artes[0]) {
    let id = escolheArtes(est, prop.frase, rng(prop.semente), [])[0];
    // o sorteio pode pular um papel opcional (a vinheta do Lambe): aqui ele é obrigatório
    if (!id) id = escolheArtes({ ...est, papeis: [{ ...est.papeis[0], opcional: false }] }, prop.frase, rng(prop.semente), [])[0];
    artes[0] = { meta: metaDe(id), img: await imagem(id) };
  }
  // daqui até o fim é síncrono: a geometria do formato vale só para este desenho
  const fm = C.defineFormato(formato);
  const f = new Folha({ dpi, escala, pxmm, pb, semente: prop.semente, H: fm.H });
  f.muro = fm.muro || 0;
  const r = rng((prop.semente ^ 0x9e3779b9) >>> 0);
  f.desreg = [r.entre(0.5, 1.1) * r.sinal(), r.entre(0.3, 0.8)];
  const pal = paletaPorId(prop.paleta);
  if (pal.ajuste) {   // molde de foto: grão, desregistro, retícula e contraste da referência
    f.textura = pal.ajuste.textura; f.lpiFator = pal.ajuste.lpi;
    f.desreg = f.desreg.map((v) => v * pal.ajuste.desreg);
  }
  const usadas = artes.filter(Boolean);
  const cx = {
    f, r, pb, frase: prop.frase, faixas: FAIXAS, rod: { ...RODAPE_PADRAO, ...rod },
    linhas: T.linhasDe(prop.frase.t).map(T.caixaAlta), paleta: paletaPorId(prop.paleta), molde: MOLDE_ATUAL,
    artes, artesUsadas: usadas,
    cab: C.cabecalho(prop.frase, FAIXAS),
  };
  C.MODO.pb = pb; C.MODO.contraste = pal.ajuste ? pal.ajuste.contraste : 1;
  try { est.desenha(cx); } finally { C.MODO.pb = false; C.MODO.contraste = 1; C.defineFormato('cartaz'); }
  return f;
}

export function nomeArquivo(prop, extra) {
  const base = T.linhasDe(prop.frase.t).join(' ').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 42) || 'cartaz';
  return `fundicao-${prop.estilo}-${base}${extra ? '-' + extra : ''}`;
}
