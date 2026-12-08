// Paletas do FUNDIÇÃO.EXE
// Toda estética desenha em duas camadas: a principal (K) e a de destaque (M).
// A paleta decide a cor de cada camada e como elas se juntam:
//  - tinta: as cores se multiplicam sobre o papel, como risografia e lambe-lambe
//  - luz: as cores se somam sobre o fundo escuro, como neon e tela de CRT (cyberpunk)
// O P&B não depende da paleta: sai sempre preto no papel branco, com o destaque em hachura.

export const FAMILIAS = [
  { id: 'magma', nome: 'Magma', desc: 'preto + magma, a cor do EP' },
  { id: 'cores', nome: 'Cores', desc: 'duplas de tinta de risografia e papéis de lambe-lambe' },
  { id: 'cyber', nome: 'Cyberpunk', desc: 'neon no fundo escuro, com brilho e linhas de varredura' },
];

export const PALETAS = [
  { id: 'magma', familia: 'magma', nome: 'Magma', tinta: [17, 17, 17], acento: [255, 90, 31] },

  { id: 'mare', familia: 'cores', nome: 'Maré', desc: 'azul + rosa flúor', tinta: [36, 58, 128], acento: [255, 72, 176] },
  { id: 'mata', familia: 'cores', nome: 'Mata', desc: 'verde + amarelo', tinta: [24, 84, 62], acento: [255, 222, 0] },
  { id: 'ipe', familia: 'cores', nome: 'Ipê', desc: 'roxo + amarelo girassol', tinta: [80, 58, 146], acento: [255, 178, 20] },
  { id: 'anil', familia: 'cores', nome: 'Anil', desc: 'azul + laranja', tinta: [0, 92, 160], acento: [255, 110, 50] },
  { id: 'vinho', familia: 'cores', nome: 'Vinho', desc: 'bordô + verde-água', tinta: [104, 30, 62], acento: [70, 196, 186] },
  { id: 'grafica', familia: 'cores', nome: 'Gráfica', desc: 'preto + vermelho no papel amarelo', papel: [255, 222, 70], tinta: [17, 17, 17], acento: [228, 32, 52] },
  { id: 'pardo', familia: 'cores', nome: 'Pardo', desc: 'preto + magma no papel kraft', papel: [212, 184, 140], tinta: [26, 22, 20], acento: [255, 90, 31] },

  { id: 'neon', familia: 'cyber', nome: 'Neon', desc: 'ciano + magenta', luz: true, fundo: [9, 8, 18], tinta: [25, 240, 255], acento: [255, 43, 214] },
  { id: 'acido', familia: 'cyber', nome: 'Ácido', desc: 'verde ácido + violeta', luz: true, fundo: [6, 10, 9], tinta: [182, 255, 30], acento: [140, 92, 255] },
  { id: 'magmaneon', familia: 'cyber', nome: 'Magma neon', desc: 'ciano + magma', luz: true, fundo: [12, 9, 9], tinta: [30, 236, 255], acento: [255, 90, 31] },
];

export const paletaPorId = (id) => PALETAS.find((p) => p.id === id) || PALETAS[0];
export const paletasDa = (familia) => PALETAS.filter((p) => p.familia === familia);

// opções de composição da folha para uma paleta (papelUsuario vale quando a paleta não tem papel próprio)
export function opcoesCompor(paleta, papelUsuario) {
  const p = typeof paleta === 'string' ? paletaPorId(paleta) : paleta;
  if (p.luz) return { tinta: p.tinta, acento: p.acento, luz: { fundo: p.fundo, brilho: 0.42 } };
  return { tinta: p.tinta, acento: p.acento, papel: p.papel || papelUsuario };
}

// cor de fundo para miniaturas e amostras na interface
export function amostra(paleta, papelUsuario) {
  const p = typeof paleta === 'string' ? paletaPorId(paleta) : paleta;
  const css = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;
  return { fundo: css(p.luz ? p.fundo : (p.papel || papelUsuario)), c1: css(p.tinta), c2: css(p.acento) };
}
