// LIRA · leitura do som do verso, sem inventar nada: as vogais do texto (em ordem) e a rima pela vogal tônica da última palavra.
// Regras de tonicidade do português escrito: acento agudo/circunflexo marca a tônica; til também, se não houver outro acento;
// sem acento, palavra terminada em a, e, o (+s), am, em, ens é paroxítona; as demais (i, u, r, l, z, x, n, im, um...) são oxítonas.
// "qu"/"gu" antes de e/i não contam o u; vogais seguidas só formam ditongo quando a segunda é i/u (ai, ei, oi, au, eu, ou, ui, iu) ou depois de til (ão, ãe, õe).

const BASE = { á: 'a', à: 'a', â: 'a', ã: 'a', é: 'e', ê: 'e', í: 'i', ó: 'o', ô: 'o', õ: 'o', ú: 'u', ü: 'u' };
const ACENTO = /[áéíóúâêô]/, TIL = /[ãõ]/, VOG = /[aeiouáàâãéêíóôõúü]/;
const base = (ch) => BASE[ch] || ch;

// separa a palavra em grupos vocálicos (sílabas pela vogal), já com a regra do qu/gu e dos ditongos
function grupos(p) {
  const w = p.toLowerCase().normalize('NFC'), gs = [];
  let i = 0;
  while (i < w.length) {
    if (!VOG.test(w[i])) { i++; continue; }
    if (w[i] === 'u' && i > 0 && (w[i - 1] === 'q' || w[i - 1] === 'g') && /[eéêií]/.test(w[i + 1] || '')) { i++; continue; }
    let j = i + 1;
    while (j < w.length && VOG.test(w[j])) {
      const ant = w[j - 1], cur = w[j];
      const ditongo = (TIL.test(ant) && /[oe]/.test(cur)) || (/[aeoáéóâêô]/.test(ant) && /[iu]/.test(cur)) || (ant === 'u' && cur === 'i') || (ant === 'i' && cur === 'u');
      if (!ditongo) break; j++;
    }
    gs.push({ s: w.slice(i, j), ini: i, fim: j }); i = j;
  }
  return { w, gs };
}

// índice do grupo tônico
function tonica(p) {
  const { w, gs } = grupos(p); if (!gs.length) return { w, gs, k: -1 };
  let k = gs.findIndex((g) => ACENTO.test(g.s));
  if (k < 0) k = gs.findIndex((g) => TIL.test(g.s));
  if (k < 0) k = /(a|e|o|as|es|os|am|em|ens)$/.test(w) && gs.length > 1 ? gs.length - 2 : gs.length - 1;
  return { w, gs, k };
}

// chave de rima da última palavra: vogal tônica (com til ou nasal antes de m/n + consoante) e a última vogal da palavra
// (assonância, como se rima no rap: "paráfrase" rima com "base", "cérebro" com "elétrico")
export function rimaChave(texto) {
  const ps = String(texto).toLowerCase().replace(/[^a-zà-ü\s-]/g, ' ').split(/[\s-]+/).filter((x) => VOG.test(x));
  if (!ps.length) return '';
  const { w, gs, k } = tonica(ps[ps.length - 1]); if (k < 0) return '';
  const g = gs[k], prox = w.slice(g.fim, g.fim + 2), nasal = TIL.test(g.s) || /^[mn][^aeiouáéíóúâêôãõ]/.test(prox) || (/^[mn]$/.test(prox) && k === gs.length - 1);
  const ton = [...g.s].map(base).join('') + (nasal ? '~' : '');
  const ult = k < gs.length - 1 ? base(gs[gs.length - 1].s[0]) : '';
  return ton + '-' + ult;
}

// letras A, B, C… para versos que rimam entre si (só quando há pelo menos dois com a mesma chave; os demais ficam sem letra)
export function familias(textos) {
  const ch = textos.map(rimaChave), cont = {}; ch.forEach((c) => { cont[c] = (cont[c] || 0) + 1; });
  const letra = {}; let n = 0;
  return ch.map((c) => { if (!c || cont[c] < 2) return ''; if (!letra[c]) letra[c] = String.fromCharCode(65 + n++); return letra[c]; });
}

// vogais do verso em ordem, com a tônica de cada palavra marcada: [{ v: 'a'|'e'|'i'|'o'|'u', ton: bool, pal: n }]
export function vogais(texto) {
  const out = [];
  String(texto).split(/\s+/).forEach((p, pal) => {
    const { gs, k } = tonica(p);
    gs.forEach((g, gi) => [...g.s].forEach((ch, ci) => { const v = base(ch); if ('aeiou'.includes(v)) out.push({ v, ton: gi === k && ci === 0, pal }); }));
  });
  return out;
}
export const ALTURA_VOGAL = { i: 2, e: 1, a: 0, o: -1, u: -2 };   // da vogal mais fechada e anterior (i) à mais fechada e posterior (u)
