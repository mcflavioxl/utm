// Paletas do FUNDIÇÃO.EXE
// Toda estética desenha em duas camadas: a principal (K) e a de destaque (M).
// A paleta decide a cor de cada camada e como elas se juntam:
//  - tinta: as cores se multiplicam sobre o papel, como risografia e lambe-lambe
//  - luz: as cores se somam sobre o fundo escuro, como neon e tela de CRT (cyberpunk)
//  - ciano: uma tinta só, o azul da cianotipia (cópia de contato ao sol), com a emulsão pincelada à mão
//  - opaco: tinta clara por cima de papel escuro, como serigrafia em papel preto (só no molde de foto)
// A família "molde" tem uma paleta só, tirada de uma foto do usuário (ver molde.js).
// O P&B não depende da paleta: sai sempre preto no papel branco, com o destaque em hachura.

export const FAMILIAS = [
  { id: 'magma', nome: 'Magma', desc: 'preto + magma, a cor do EP' },
  { id: 'cores', nome: 'Cores', desc: 'duplas de tinta de risografia e papéis de lambe-lambe' },
  { id: 'cyber', nome: 'Cyberpunk', desc: 'neon no fundo escuro, com brilho e linhas de varredura' },
  { id: 'ciano', nome: 'Cianotipia', desc: 'azul da prússia de cópia ao sol, com a emulsão pincelada' },
  { id: 'molde', nome: 'Molde', desc: 'cores e textura tiradas de uma foto sua' },
];

// a paleta do molde (uma só, a da última foto); nula até o usuário mandar uma foto
let MOLDE = null;
export const defineMolde = (p) => { MOLDE = p || null; };
export const temMolde = () => !!MOLDE;

// rampas da cianotipia (exposição 0 = papel → 1 = azul fechado)
const PRUSSIA = [[0, [244, 241, 231]], [0.22, [184, 208, 222]], [0.5, [86, 134, 180]], [0.78, [30, 72, 132]], [1, [9, 33, 80]]];
const CHA = [[0, [232, 216, 186]], [0.25, [186, 176, 178]], [0.55, [112, 100, 124]], [0.8, [62, 52, 78]], [1, [33, 27, 44]]];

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

  { id: 'prussia', familia: 'ciano', nome: 'Prússia', desc: 'negativo: o desenho sai branco no azul', ciano: { modo: 'negativo', rampa: PRUSSIA } },
  { id: 'cha', familia: 'ciano', nome: 'Chá', desc: 'negativo virado no chá: violeta no papel amarelado', ciano: { modo: 'negativo', rampa: CHA } },
  { id: 'positiva', familia: 'ciano', nome: 'Positiva', desc: 'o desenho em azul numa aguada clara (gasta pouca tinta)', ciano: { modo: 'positivo', rampa: PRUSSIA, aguada: 0.13 } },
];

export const paletaPorId = (id) => (id === 'molde' && MOLDE) || PALETAS.find((p) => p.id === id) || PALETAS[0];
export const paletasDa = (familia) => (familia === 'molde' ? (MOLDE ? [MOLDE] : []) : PALETAS.filter((p) => p.familia === familia));

// opções de composição da folha para uma paleta (papelUsuario vale quando a paleta não tem papel próprio)
export function opcoesCompor(paleta, papelUsuario) {
  const p = typeof paleta === 'string' ? paletaPorId(paleta) : paleta;
  if (p.ciano) return { ciano: p.ciano };
  if (p.luz) return { tinta: p.tinta, acento: p.acento, luz: { fundo: p.fundo, brilho: 0.42 } };
  if (p.opaco) return { tinta: p.tinta, acento: p.acento, papel: p.papel, opaco: true };
  return { tinta: p.tinta, acento: p.acento, papel: p.papel || papelUsuario };
}

// cor de fundo para miniaturas e amostras na interface
export function amostra(paleta, papelUsuario) {
  const p = typeof paleta === 'string' ? paletaPorId(paleta) : paleta;
  const css = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;
  if (p.ciano) {
    const R = p.ciano.rampa, papel = R[0][1], meio = R[2][1], fundo = R[R.length - 1][1];
    return p.ciano.modo === 'positivo' ? { fundo: css(R[1][1]), c1: css(fundo), c2: css(meio) } : { fundo: css(fundo), c1: css(papel), c2: css(meio) };
  }
  return { fundo: css(p.luz ? p.fundo : (p.papel || papelUsuario)), c1: css(p.tinta), c2: css(p.acento) };
}
