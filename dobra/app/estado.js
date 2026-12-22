// Estado do app e persistência. Tudo fica neste aparelho (localStorage); nada é enviado a lugar nenhum.
import { NOTAS } from '../dados/notas.js';
import { ESTROFE } from '../dados/letra.js';
import { PADRAO } from '../est/custom.js';

import { OBRA_ID } from '../dados/obra.js';
const CHAVE = 'dobra:v1' + (OBRA_ID === 'utm' ? '' : ':' + OBRA_ID);   // cada obra guarda as suas edições
export const clone = (o) => JSON.parse(JSON.stringify(o));
export const estado = {
  ed: null, salvas: [], estilos: [], sujo: false,
  prefs: { dpi: 150, vista: 'folha', aba: 'propostas', zoom: false, dpiExporta: 300, alvoEstilo: 'estilo' },
};

// invariantes da edição, no próprio objeto (os controles seguram referência a estado.ed)
export function conserta(ed) {
  ed.versao = Number.isInteger(ed.versao) ? ed.versao : 20;
  ed.nome = ed.nome || 'Sem nome'; ed.semente = Number.isFinite(ed.semente) ? ed.semente : 1;
  ed.estetica = ed.estetica || 'micrografia';
  ed.g = ed.g || {}; ed.g.poster = [].concat(ed.g.poster || []).filter(Boolean);
  ed.p2 = ed.p2 || []; ed.p4 = { destaque: null, v: [], ...(ed.p4 || {}) }; ed.p4.v = ed.p4.v || [];
  ed.p5 = { cit: [], cred: [], ...(ed.p5 || {}) }; ed.p8 = { pix: ['', '', ''], fim: '', ...(ed.p8 || {}) };
  while (ed.p8.pix.length < 3) ed.p8.pix.push('');
  ed.poster = { v: [], ...(ed.poster || {}) };
  ed.nota = NOTAS[ed.nota] ? ed.nota : Object.keys(NOTAS)[0];
  if (ed.estrofe && !ESTROFE(ed.estrofe)) delete ed.estrofe;   // estrofe inexistente volta para a automática
  if (!['nenhum', 'leve', 'medio'].includes(ed.enche)) delete ed.enche; if (ed.anel !== false) delete ed.anel; if (ed.cartaz !== false) delete ed.cartaz;
  if (ed.estetica_poster === ed.estetica || !ed.estetica_poster) delete ed.estetica_poster;
  if (ed.estetica === 'custom' || ed.estetica_poster === 'custom') ed.estilo = { ...PADRAO, ...(ed.estilo || {}) };
  // o pôster pode ter um estilo próprio diferente do das páginas (as duas "custom": só estilo_poster)
  if ((ed.estetica_poster || ed.estetica) === 'custom' && ed.estilo_poster) ed.estilo_poster = { ...PADRAO, ...ed.estilo_poster }; else delete ed.estilo_poster;
  return ed;
}
export const normaliza = (ed) => conserta(clone(ed));

export function carrega() {
  try {
    const j = JSON.parse(localStorage.getItem(CHAVE) || 'null'); if (!j) return false;
    if (j.ed) estado.ed = normaliza(j.ed);
    estado.salvas = Array.isArray(j.salvas) ? j.salvas : []; estado.estilos = Array.isArray(j.estilos) ? j.estilos : [];
    Object.assign(estado.prefs, j.prefs || {}); return true;
  } catch (e) { console.warn('estado salvo ilegível; começando do zero', e); return false; }
}
let t = 0;
export function grava() {
  clearTimeout(t);
  t = setTimeout(() => { try { localStorage.setItem(CHAVE, JSON.stringify({ ed: estado.ed, salvas: estado.salvas, estilos: estado.estilos, prefs: estado.prefs })); } catch (e) { console.warn('não consegui gravar neste aparelho', e); } }, 150);
}

// ── edições guardadas neste aparelho ─────────────────────────────────────────────────────────────────────────────
const MAX_SALVAS = 30, MAX_AUTO = 8;
export function guardaEdicao(nome, { auto = false } = {}) {
  const item = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), nome: nome || estado.ed.nome, quando: Date.now(), auto, ed: clone(estado.ed) };
  estado.salvas.unshift(item);
  let nAuto = 0; estado.salvas = estado.salvas.filter((x) => !x.auto || ++nAuto <= MAX_AUTO).slice(0, MAX_SALVAS);
  if (!auto) estado.sujo = false; grava(); return item;
}
// troca a edição atual; se havia alterações não guardadas, guarda um rascunho automático antes
export function abreEdicao(ed) {
  if (estado.sujo && estado.ed) guardaEdicao('Rascunho automático · ' + estado.ed.nome, { auto: true });
  estado.ed = normaliza(ed); estado.sujo = false; grava(); return estado.ed;
}
export function apagaSalva(id) { estado.salvas = estado.salvas.filter((x) => x.id !== id); grava(); }
export function guardaEstilo(nome, estilo) { estado.estilos.unshift({ id: Date.now().toString(36), nome, estilo: clone(estilo) }); estado.estilos = estado.estilos.slice(0, 40); grava(); }
export function apagaEstilo(id) { estado.estilos = estado.estilos.filter((x) => x.id !== id); grava(); }
