// Janela para escolher uma gravura do acervo (75 fichas) com busca e filtros.
import { h } from './ui.js';
import { ACERVO } from '../dados/acervo.js';
import { NOME_TIPO } from './textos.js';

export const nivelTinta = (t) => (t <= 0.6 ? 'leve' : t <= 0.72 ? 'média' : 'pesada');
export const orientacao = (a) => (a.w / a.h >= 1.1 ? 'horizontal' : a.h / a.w >= 1.0 ? 'vertical' : 'quadrada');
const sem = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
let dlg = null;

// aoEscolher(id) é chamado ao clicar numa gravura; emUso: Set de ids já usados em outros lugares da edição
export function escolheGravura({ titulo, atual, emUso = new Set(), base, dica = '', aoEscolher }) {
  if (dlg) dlg.remove();
  const filtro = { q: '', o: '', t: '' }, grade = h('div', { class: 'sel-grade' }), cont = h('p', { class: 'sel-cont', 'aria-live': 'polite' });
  const lista = ACERVO.filter((a) => !a.excluir);
  const desenha = () => {
    const q = sem(filtro.q).trim(), itens = lista.filter((a) => (!q || sem(`${a.titulo} ${a.autor} ${a.obra} ${a.id}`).includes(q)) && (!filtro.o || orientacao(a) === filtro.o) && (!filtro.t || a.tipo === filtro.t));
    grade.replaceChildren(...itens.map((a) => {
      const uso = emUso.has(a.id) && a.id !== atual;
      return h('button', { type: 'button', class: 'sel-item' + (a.id === atual ? ' atual' : '') + (uso ? ' uso' : ''), 'aria-pressed': a.id === atual ? 'true' : 'false', title: `${a.titulo} · ${a.obra}, ${a.ano} · ${a.autor}`,
        onclick: () => { aoEscolher(a.id); dlg.close(); } },
        h('span', { class: 'sel-img' }, h('img', { src: `${base}mini/${a.id}.jpg`, alt: '', loading: 'lazy' })),
        h('span', { class: 'sel-nome' }, a.titulo),
        h('span', { class: 'sel-meta' }, `${a.autor} · ${a.ano}`),
        h('span', { class: 'sel-tags' }, `${orientacao(a)} · tinta ${nivelTinta(a.tinta)}`, uso ? ' · em uso' : ''));
    }));
    cont.textContent = `${itens.length} de ${lista.length} gravuras`;
  };
  const busca = h('input', { type: 'search', placeholder: 'Buscar por título, autor ou obra', 'aria-label': 'Buscar gravura', oninput: (e) => { filtro.q = e.target.value; desenha(); } });
  const sel = (rot, opcoes, k) => { const s = h('select', { 'aria-label': rot, onchange: (e) => { filtro[k] = e.target.value; desenha(); } }, h('option', { value: '' }, rot), opcoes.map(([v, t]) => h('option', { value: v }, t))); return s; };
  const tipos = [...new Set(lista.map((a) => a.tipo))].sort().map((t) => [t, NOME_TIPO[t] || t]);
  dlg = h('dialog', { class: 'seletor', 'aria-label': titulo },
    h('div', { class: 'sel-topo' },
      h('div', { class: 'sel-tit' }, h('h2', {}, titulo), h('button', { type: 'button', class: 'btn peq', onclick: () => dlg.close() }, 'FECHAR')),
      dica ? h('p', { class: 'sel-dica' }, dica) : null,
      h('div', { class: 'sel-filtros' }, busca, sel('Qualquer formato', [['vertical', 'Vertical'], ['horizontal', 'Horizontal'], ['quadrada', 'Quadrada']], 'o'), sel('Qualquer tipo', tipos, 't')), cont),
    grade);
  dlg.addEventListener('close', () => { dlg && dlg.remove(); dlg = null; });
  document.body.append(dlg); desenha(); dlg.showModal(); busca.focus();
}
