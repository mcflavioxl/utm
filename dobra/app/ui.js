// Ajudantes de DOM. Sem framework: só elementos, escritos à mão.
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export function h(tag, attrs = {}, ...filhos) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'value' || k === 'checked' || k === 'disabled' || k === 'selected' || k === 'readOnly' || k === 'src' || k === 'alt' || k === 'type' || k === 'min' || k === 'max' || k === 'step' || k === 'maxLength' || k === 'rows' || k === 'placeholder' || k === 'title' || k === 'href' || k === 'download' || k === 'htmlFor' || k === 'id' || k === 'name' || k === 'loading' || k === 'open') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const f of filhos.flat(9)) { if (f == null || f === false) continue; el.append(f.nodeType ? f : document.createTextNode(String(f))); }
  return el;
}

let _id = 0;
export const uid = (p = 'c') => `${p}${++_id}`;

// rótulo + controle numa linha
export function campo(rotulo, controle, dica) {
  const id = uid(); const alvo = controle.matches?.('input,select,textarea') ? controle : controle.querySelector?.('input,select,textarea');
  if (alvo && !alvo.id) alvo.id = id;
  return h('div', { class: 'campo' }, h('label', { htmlFor: alvo ? alvo.id : id }, rotulo), controle, dica ? h('small', { class: 'dica' }, dica) : null);
}

// opcoes: [[valor, texto, grupo?], ...]
export function selecao(opcoes, valor, aoMudar, attrs = {}) {
  const s = h('select', attrs), grupos = new Map();
  for (const [v, t, g] of opcoes) {
    const o = h('option', { value: v }, t);
    if (g) { if (!grupos.has(g)) { const og = h('optgroup', { label: g }); grupos.set(g, og); s.append(og); } grupos.get(g).append(o); } else s.append(o);
  }
  s.value = valor ?? ''; s.addEventListener('change', () => aoMudar(s.value)); return s;
}

export function numero(valor, { min, max, step = 1 }, aoMudar) {
  const i = h('input', { type: 'number', value: valor, min, max, step });
  i.addEventListener('change', () => { let v = Number(i.value); if (!Number.isFinite(v)) v = min; v = Math.min(max, Math.max(min, v)); i.value = v; aoMudar(v); }); return i;
}

export function faixa(valor, { min, max, step }, aoMudar, fmt = (v) => v) {
  const lido = h('output', {}, fmt(valor)), r = h('input', { type: 'range', min, max, step, value: valor });
  r.addEventListener('input', () => { lido.textContent = fmt(Number(r.value)); aoMudar(Number(r.value)); });
  return h('div', { class: 'faixa' }, r, lido);
}

export function botao(texto, aoClicar, { primario = false, pequeno = false, titulo = '', desligado = false, classe = '' } = {}) {
  return h('button', { type: 'button', class: ['btn', primario && 'prim', pequeno && 'peq', classe].filter(Boolean).join(' '), title: titulo, disabled: desligado, onclick: aoClicar }, texto);
}

export function secao(titulo, filhos, { aberta = true, acoes = null, chave = titulo, lembra = null } = {}) {
  const abertoAntes = lembra ? lembra.has(chave) ? lembra.get(chave) : aberta : aberta;
  const d = h('details', { class: 'secao', open: abertoAntes }, h('summary', {}, h('span', { class: 'tit' }, titulo), acoes ? h('span', { class: 'acoes' }, acoes) : null), h('div', { class: 'corpo' }, filhos));
  if (lembra) d.addEventListener('toggle', () => lembra.set(chave, d.open));
  const sum = d.querySelector('summary'); if (acoes) acoes.addEventListener?.('click', (e) => e.stopPropagation()); return d;
}

export function aviso(txt, tipo = '') { return h('p', { class: 'aviso ' + tipo }, txt); }

// pequenas mensagens flutuantes (feedback de copiar, salvar...)
let tTimer = 0;
export function toast(msg) {
  let t = $('#toast'); if (!t) { t = h('div', { id: 'toast', role: 'status', 'aria-live': 'polite' }); document.body.append(t); }
  t.textContent = msg; t.classList.add('on'); clearTimeout(tTimer); tTimer = setTimeout(() => t.classList.remove('on'), 2600);
}

export async function copia(texto) {
  try { await navigator.clipboard.writeText(texto); toast('Copiado.'); return true; }
  catch { const ta = h('textarea', { value: texto, style: 'position:fixed;left:-999px' }); document.body.append(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch {} ta.remove(); toast(ok ? 'Copiado.' : 'Não consegui copiar; selecione e copie à mão.'); return ok; }
}

// Dentro do claude.ai o app roda como artefato: baixar e pedir ao Claude passam pelas capacidades da página (claude.use)
export const emArtefato = typeof window !== 'undefined' && !!window.claude && typeof window.claude.use === 'function';
const CAPS = {};
export function capacidade(nome) {
  if (!(nome in CAPS)) CAPS[nome] = emArtefato ? Promise.resolve().then(() => window.claude.use(nome)).catch(() => null) : Promise.resolve(null);
  return CAPS[nome];
}
const MSG_BAIXA = { declined: 'Download cancelado.', rate_limited: 'Já há um download esperando confirmação; tente de novo em instantes.', too_large: 'Arquivo grande demais para este destino; tente em 150 dpi.',
  host_unavailable: 'Este app do Claude não salva arquivos: abra o DOBRA.EXE no navegador ou no computador para baixar.', rejected_extension: 'Este formato não pode ser baixado daqui.' };
export async function baixa(blob, nome) {
  if (emArtefato) {
    const dl = await capacidade('downloads');
    if (!dl) { toast('Este visualizador não deixa baixar arquivos. Abra o DOBRA.EXE no claude.ai, no navegador.'); return false; }
    try { await dl.save({ filename: nome, data: blob }); toast('Arquivo entregue: ' + nome); return true; }
    catch (e) { toast(MSG_BAIXA[e && e.code] || 'Não deu para baixar agora' + (e && e.message ? ': ' + e.message : '.')); return false; }
  }
  const url = URL.createObjectURL(blob), a = h('a', { href: url, download: nome }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000); return true;
}

export const espera = (ms = 0) => new Promise((r) => setTimeout(r, ms));
export const quadro = () => new Promise((r) => requestAnimationFrame(() => r()));
