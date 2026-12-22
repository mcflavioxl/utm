// Tempo das faixas (campo dur, em segundos, tirado da minutagem do vídeo do disco) e passo de um verso (vogais e tônicas).
// Só obra com minutagem tem tempo; a última faixa do vídeo não tem fim marcado, então sai sem número.
import { FAIXAS } from '../dados/fixos.js';
import { vogais } from '../motor/lira.js';

const seg = (s) => { const m = /^(\d+):(\d\d)/.exec(s || ''); return m ? +m[1] * 60 + +m[2] : null; };
export const DUR = FAIXAS.map((f) => f.dur || null), TEM_TEMPO = DUR.some(Boolean), MAIOR = Math.max(1, ...DUR.filter(Boolean));
export const INI = FAIXAS.map((f) => seg(f.info));
export const mmss = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
// 16 passos de um texto: 2 na vogal tônica, 1 nas outras, 0 no resto. repete = o desenho volta até completar a barra
export function passosDe(s, n = 16, repete = false) {
  const v = vogais(s).map((x) => (x.ton ? 2 : 1)); if (!v.length) return Array(n).fill(0);
  return Array.from({ length: n }, (_, i) => (repete ? v[i % v.length] : v[i] || 0));
}
