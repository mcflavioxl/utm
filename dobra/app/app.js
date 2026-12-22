// DOBRA.EXE · zine de uma folha. Tudo roda neste aparelho: nada é enviado a lugar nenhum.
/* global fflate, qrcode */
import { h, $, $$, toast, botao, espera, emArtefato, capacidade } from './ui.js';
import { estado, carrega, grava, conserta, clone, normaliza, guardaEdicao, abreEdicao } from './estado.js';
import { carregaFontes, defineBaseAcervo } from '../motor/base.js';
import { renderEdicao } from '../motor/compositor.js';
import { EDICOES } from '../dados/edicoes.js';
import { sorteia } from '../motor/sorteio.js';
import { ACERVO } from '../dados/acervo.js';
import { validar, resumo } from '../motor/validador.js';
import * as EXP from './exportar.js';
import { montaEditor } from './editor.js';
import { abaPropostas, abaSortear, abaEsteticas, abaScript, abaExportar, listaValidacao } from './abas.js';
import { COMO_DOBRAR, AJUDA_INICIO, DICA_TESTE } from './textos.js';
import { OBRAS, OBRA_ID, trocaObra } from '../dados/obra.js';
import { TITULO } from '../dados/fixos.js';

const ABAS = [['propostas', 'PROPOSTAS'], ['editor', 'EDITOR'], ['sortear', 'SORTEAR'], ['esteticas', 'ESTÉTICAS'], ['script', 'SCRIPT'], ['exportar', 'EXPORTAR']];
const VISTAS = [['folha', 'FOLHA'], ['poster', 'PÔSTER'], ['leitura', 'LEITURA']];
const DPIS = [[100, '100 dpi · rápido'], [150, '150 dpi'], [200, '200 dpi'], [300, '300 dpi · nítido']];

// ── contexto compartilhado com as abas ─────────────────────────────────────────────────────────────
let cadeia = Promise.resolve();
const serial = (fn) => { const p = cadeia.then(fn); cadeia = p.catch(() => {}); return p; };   // um desenho de cada vez (memória e ordem)
let ultimo = null, timer = 0, rodando = false, pendente = false, agendado = false;
const ctx = {
  estado, base: './acervo/', lembra: new Map(), serial, grava,
  muda(o = {}) { conserta(estado.ed); estado.sujo = true; grava(); atualizaTopo(); if (!o.leve) agenda(); if (o.refaz) refazAba(); },
  refaz: () => refazAba(),
  vaiAba: (n) => vaiAba(n),
  abre(ed, aba) { abreEdicao(clone(ed)); ctx.ajustaPoster(); atualizaTopo(); if (aba) vaiAba(aba); else refazAba(); agenda(0); },
  ultimo: () => ultimo,
  renderPara: (ed, dpi) => serial(() => renderEdicao(ed, { pxmm: dpi / 25.4 })),
  // Arcanos pede quatro gravuras no pôster: completa com as mais leves e verticais que ainda estão livres
  ajustaPoster() {
    const ed = estado.ed; if ((ed.estetica_poster || ed.estetica) !== 'arcanos') return;
    const usados = new Set(Object.values(ed.g).flat().filter(Boolean)), cand = ACERVO.filter((a) => !a.excluir && !usados.has(a.id) && a.h / a.w >= 1.0).sort((a, b) => a.tinta - b.tinta);
    while (ed.g.poster.length < 4 && cand.length) ed.g.poster.push(cand.shift().id);
  },
};

// ── desenho da prévia ─────────────────────────────────────────────────────────────────────────────
const agenda = (ms = 250) => { clearTimeout(timer); agendado = true; timer = setTimeout(() => { agendado = false; desenha(); }, ms); };
function tinta(cv) {
  const w = 480, hh = Math.round(cv.height * w / cv.width), c = document.createElement('canvas'); c.width = w; c.height = hh;
  const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(cv, 0, 0, w, hh);
  const d = x.getImageData(0, 0, w, hh).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i]; return (1 - s / (d.length / 4) / 255) * 100;
}
const status = (t, erro = false) => { const el = $('#st'); if (el) { el.textContent = t; el.classList.toggle('erro', erro); } };
async function desenha() {
  if (rodando) { pendente = true; return; }
  rodando = true;
  do {
    pendente = false; const ed = normaliza(estado.ed), dpi = estado.prefs.dpi, t0 = performance.now(); status(`Desenhando a ${dpi} dpi…`); $('#mesa')?.classList.add('ocupada');
    try {
      const r = await serial(() => renderEdicao(ed, { pxmm: dpi / 25.4 }));
      if (pendente) { EXP.libera(r); continue; }
      const medidas = { qrs: r.qrs.length, repetidos: r.repetidos, tintaFrente: tinta(r.frente.cv), tintaPoster: tinta(r.poster.cv) };
      const val = validar(ed, medidas); if (ultimo) EXP.libera(ultimo.r);
      ultimo = { r, ed, val, medidas, dpi }; pinta(); painelValida();
      status(`${((performance.now() - t0) / 1000).toFixed(1)} s · ${r.frente.cv.width}×${r.frente.cv.height} px`); if (estado.prefs.aba === 'exportar') refazAba();
    } catch (e) {
      console.error(e); status('Não consegui desenhar: ' + (e.message || e), true);
      const v = validar(ed); if (!v.some((x) => x.nivel === 'erro')) v.unshift({ nivel: 'erro', msg: 'Falha ao desenhar: ' + (e.message || e) }); painelValida(v);
    }
    $('#mesa')?.classList.remove('ocupada');
  } while (pendente);
  rodando = false;
}

function rotulo(cv, texto, cls) { cv.className = cls; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', texto); return cv; }
function pinta() {
  const mesa = $('#mesa'); if (!mesa) return; if (!ultimo) { mesa.replaceChildren(h('p', { class: 'vazio' }, 'Desenhando…')); return; }
  const { r } = ultimo, v = estado.prefs.vista; mesa.classList.toggle('um', !!estado.prefs.zoom); mesa.dataset.vista = v;
  if (v === 'folha') mesa.replaceChildren(rotulo(r.frente.cv, 'Frente da folha: as oito páginas na ordem da dobra', 'folha'));
  else if (v === 'poster') mesa.replaceChildren(rotulo(r.poster.cv, 'Pôster do verso da folha', 'folha'));
  else mesa.replaceChildren(h('div', { class: 'leitura' }, [1, 2, 3, 4, 5, 6, 7, 8].map((p) => h('figure', {}, rotulo(r.pgs[p].cv, `Página ${p}`, 'pag'), h('figcaption', {}, p === 1 ? 'p. 1 · capa' : 'p. ' + p)))));
}
function painelValida(lista) {
  const el = $('#valida'); if (!el || (!ultimo && !lista)) return; const val = lista || ultimo.val, n = resumo(val), m = ultimo && ultimo.medidas;
  const resumoTxt = [n.erros ? `${n.erros} erro(s)` : 'sem erros', n.avisos ? `${n.avisos} aviso(s)` : 'sem avisos', m ? `${m.qrs} QRs` : null, m ? `tinta ${m.tintaFrente.toFixed(0)}% / ${m.tintaPoster.toFixed(0)}%` : null].filter(Boolean).join(' · ');
  const aberto = el.dataset.aberto === '1', btn = h('button', { type: 'button', class: 'valida-btn' + (n.erros ? ' erro' : ''), 'aria-expanded': String(aberto), onclick: () => { el.dataset.aberto = aberto ? '0' : '1'; painelValida(lista); } }, h('span', { class: 'tag ' + (n.erros ? 'erro' : n.avisos ? 'aviso' : 'ok') }, n.erros ? 'ERRO' : n.avisos ? 'AVISO' : 'OK'), h('span', {}, resumoTxt), h('span', { class: 'seta', 'aria-hidden': 'true' }, aberto ? '−' : '+'));
  el.replaceChildren(...(aberto ? [btn, listaValidacao(val)] : [btn]));
}

// ── casca da interface ───────────────────────────────────────────────────────────────────────────
const pf = estado.prefs;
function atualizaTopo() {
  const c = $('#chip'); if (c) c.textContent = `V${String(estado.ed.versao).padStart(2, '0')} · ${estado.ed.nome}`;
  const s = $('#sujo'); if (s) s.hidden = !estado.sujo;
}
function constroi(aba) {
  if (aba === 'editor') return montaEditor(ctx); if (aba === 'sortear') return abaSortear(ctx); if (aba === 'esteticas') return abaEsteticas(ctx);
  if (aba === 'script') return abaScript(ctx); if (aba === 'exportar') return abaExportar(ctx); return abaPropostas(ctx);
}
function refazAba() { const c = $('#conteudo'); if (!c) return; const sc = c.scrollTop; c.replaceChildren(constroi(pf.aba)); c.scrollTop = sc; }
function vaiAba(nome) {
  if (!ABAS.some((a) => a[0] === nome)) nome = 'propostas'; pf.aba = nome; grava();
  $$('.aba-btn').forEach((b) => { const on = b.dataset.aba === nome; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
  const c = $('#conteudo'); c.setAttribute('aria-labelledby', 'tab-' + nome); c.replaceChildren(constroi(nome)); c.scrollTop = 0;
}
function trocaVista(v) { pf.vista = v; grava(); $$('.seg-vista button').forEach((b) => { const on = b.dataset.v === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }); pinta(); }

function abreAjuda() {
  const d = h('dialog', { class: 'ajuda', 'aria-label': 'Ajuda' },
    h('div', { class: 'sel-topo' }, h('div', { class: 'sel-tit' }, h('h2', {}, 'COMO USAR'), botao('FECHAR', () => d.close(), { pequeno: true }))),
    h('div', { class: 'ajuda-corpo' }, h('p', {}, AJUDA_INICIO),
      h('h3', {}, 'Dobrar'), h('ol', { class: 'passos' }, COMO_DOBRAR.map((p) => h('li', {}, p))), h('p', { class: 'dica' }, DICA_TESTE),
      h('h3', {}, 'Sem internet'), h('p', {}, 'Depois da primeira visita o app abre sem internet, mas as gravuras só ficam guardadas quando você as usa. Para ter todas (cerca de 17 MB):'), botao('GUARDAR TODAS AS GRAVURAS', guardaAcervo, { pequeno: true }), h('p', { class: 'dica', id: 'offl', 'aria-live': 'polite' }),
      h('h3', {}, 'Seus dados'), h('p', {}, 'As edições guardadas e os estilos ficam só neste navegador. Nada é enviado. Para levar para outro aparelho, baixe o JSON da edição (aba EXPORTAR) e importe na aba SCRIPT.')));
  d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal();
}
async function guardaAcervo() {
  const el = $('#offl'); if (!('caches' in window)) { el.textContent = 'Este navegador não guarda arquivos para uso sem internet.'; return; }
  try { const c = await caches.open('dobra-acervo-v1'), urls = ACERVO.filter((a) => !a.excluir).flatMap((a) => [`${ctx.base}${a.id}.jpg`, `${ctx.base}mini/${a.id}.jpg`]); let ok = 0;
    for (const u of urls) { try { if (!(await c.match(u))) await c.add(u); ok++; } catch { /* segue */ } if (ok % 10 === 0) el.textContent = `${ok} de ${urls.length} arquivos…`; await espera(0); }
    el.textContent = ok === urls.length ? 'Pronto: as gravuras estão guardadas neste aparelho.' : `Guardei ${ok} de ${urls.length}. Tente de novo com internet melhor.`; } catch (e) { el.textContent = 'Não consegui guardar: ' + e.message; }
}

function monta(raiz) {
  const tab = (id, t) => h('button', { type: 'button', role: 'tab', class: 'aba-btn', id: 'tab-' + id, dataset: { aba: id }, 'aria-selected': 'false', 'aria-controls': 'conteudo', tabIndex: -1, onclick: () => vaiAba(id) }, t);
  const abas = h('div', { class: 'abas', role: 'tablist', 'aria-label': 'Seções do app' }, ABAS.map(([i, t]) => tab(i, t)));
  abas.addEventListener('keydown', (e) => { const bs = $$('.aba-btn'), i = bs.findIndex((b) => b === document.activeElement); if (i < 0 || !['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return; e.preventDefault(); const j = e.key === 'Home' ? 0 : e.key === 'End' ? bs.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + bs.length) % bs.length; bs[j].focus(); bs[j].click(); });
  const seg = h('div', { class: 'seg seg-vista', role: 'group', 'aria-label': 'O que mostrar na prévia' }, VISTAS.map(([v, t]) => h('button', { type: 'button', dataset: { v }, class: v === pf.vista ? 'on' : '', 'aria-pressed': String(v === pf.vista), onclick: () => trocaVista(v) }, t)));
  const dpi = h('select', { 'aria-label': 'Resolução da prévia', onchange: (e) => { pf.dpi = Number(e.target.value); grava(); agenda(0); } }, DPIS.map(([v, t]) => h('option', { value: v, selected: v === pf.dpi }, t)));
  const zoom = h('label', { class: 'check zoom' }, h('input', { type: 'checkbox', checked: !!pf.zoom, onchange: (e) => { pf.zoom = e.target.checked; grava(); pinta(); } }), ' tamanho real');
  raiz.replaceChildren(
    h('header', { class: 'topo' },
      h('div', { class: 'marca' }, h('h1', {}, 'DOBRA', h('span', {}, '.EXE')), h('p', {}, 'zine de uma folha · ' + TITULO)),
      h('label', { class: 'obra' }, h('span', {}, 'OBRA'), h('select', { 'aria-label': 'Obra do zine', onchange: (e) => trocaObra(e.target.value) },
        OBRAS.filter((o) => !o.espera || o.id === OBRA_ID).map((o) => h('option', { value: o.id, selected: o.id === OBRA_ID }, `${o.nome} (${o.ano})`)))),
      h('div', { class: 'atual' }, h('span', { class: 'chip-ed', id: 'chip' }), h('span', { class: 'sujo', id: 'sujo', hidden: true }, 'alterada'),
        botao('SALVAR', () => { guardaEdicao(); atualizaTopo(); toast('Edição guardada neste aparelho.'); if (pf.aba === 'propostas') refazAba(); }, { pequeno: true, classe: 'claro' }), botao('AJUDA', abreAjuda, { pequeno: true, classe: 'claro' }))),
    h('main', { class: 'app' },
      h('section', { class: 'painel', 'aria-label': 'Controles' }, abas, h('div', { class: 'conteudo', id: 'conteudo', role: 'tabpanel', tabIndex: 0 })),
      h('section', { class: 'vista', 'aria-label': 'Prévia' }, h('div', { class: 'barra' }, seg, dpi, zoom, h('span', { class: 'st', id: 'st', role: 'status' })), h('div', { class: 'mesa', id: 'mesa' }, h('p', { class: 'vazio' }, 'Desenhando…')), h('div', { class: 'valida', id: 'valida' }))));
  atualizaTopo(); vaiAba(pf.aba);
}

// ── partida ───────────────────────────────────────────────────────────────────────────────────────
async function achaAcervo() {
  for (const b of ['./acervo/', '../fundicao/acervo/']) { try { const r = await fetch(`${b}mini/hooke-pulga.jpg`, { method: 'HEAD' }); if (r.ok) return b; } catch { /* tenta o próximo */ } }
  return './acervo/';
}
function falha(e) {
  console.error(e); const f = $('#falha'); if (f) { f.hidden = false; const p = f.querySelector('.detalhe'); if (p) p.textContent = String(e && e.message || e); }
}
(async function partida() {
  try {
    if (typeof fflate === 'undefined' || typeof qrcode === 'undefined') throw new Error('As bibliotecas (fflate e qrcode) não carregaram. Sem internet? No computador, use a pasta vendor/.');
    await carregaFontes('./fontes/'); ctx.base = await achaAcervo(); defineBaseAcervo(ctx.base);
    carrega(); if (!estado.ed) estado.ed = normaliza(EDICOES[0] || sorteia({ semente: 1001, versao: 31 }));   // obra sem edição pronta: começa por uma sorteada ctx.ajustaPoster();
    if (!['propostas', 'editor', 'sortear', 'esteticas', 'script', 'exportar'].includes(pf.aba)) pf.aba = 'propostas';
    document.documentElement.classList.add('pronto'); monta($('#raiz')); agenda(0);
    window.__dobraPronto = true; $('#falha')?.setAttribute('hidden', '');
    if (!emArtefato) { try { if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('./sw.js').catch(() => {}); } catch (e) { /* moldura sem service worker */ } }
    else { capacidade('downloads'); capacidade('sample'); }   // já pede as capacidades da página, para o clique não esperar
  } catch (e) { falha(e); }
})();
window.DOBRA = { estado, ctx, desenha, get ultimo() { return ultimo; }, ocupado: () => agendado || rodando || pendente };   // para testes
