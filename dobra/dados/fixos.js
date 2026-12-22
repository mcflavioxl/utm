// Dados fixos do EP e do site (nada daqui é inventado: faixas, andamentos e links vêm das letras e do repositório).
export const BASE = 'https://mcflavioxl.github.io/utm/';

import { OBRA, OBRA_ID } from './obra.js';
export { OBRA_ID };
const O = OBRA || {};
export const TITULO = O.titulo || 'UNDERGROUND TIPO MAGMA';
export const T1 = O.t1 || 'UNDERGROUND', T2 = O.t2 || 'TIPO MAGMA', SIGLA = O.sigla || 'UTM', ELEM_S = O.elem || 'U';
export const FORMATO = O.formato || 'EP · 6 FAIXAS', FORMATO_MIN = O.formatoMin || 'EP · 6 faixas', ANO_R = O.anoR || 'MMXXVI';
export const COLETIVO = O.coletivo || 'Coletivo Muntu';
export const LUGAR = O.lugar || 'Hell de Janeiro, Zona Norte';
export const MASTER = O.master ?? 'o mano Dabliueme';
export const BEATS = O.beats || '';
export const TIPO = O.tipo || 'EP';
export const LACRE = O.lacre || 'M', ROT_COLETIVO = O.rotColetivo || 'COLETIVO';
export const NUM_EXT = { 4: 'QUATRO', 5: 'CINCO', 6: 'SEIS', 7: 'SETE', 8: 'OITO', 9: 'NOVE', 10: 'DEZ' };
// mesmos nomes em caixa de título (Underground, Tipo Magma) e o tipo como se escreve no meio da frase (o EP, o disco)
const tc = (s) => s.toLowerCase().replace(/(^|\s)(\p{L})/gu, (m, a, b) => a + b.toUpperCase()).replace(/\bXl\b/g, 'XL').replace(/T\.rap\.ia/g, 'T.RAP.IA');
export const T1_T = tc(T1), T2_T = tc(T2), TITULO_T = tc(TITULO), TIPO_T = TIPO === 'EP' ? 'EP' : TIPO.toLowerCase();
// "do EP", "do disco", "da coletânea": o artigo segue o gênero do tipo (campo genero: 'f' na obra)
export const DO_TIPO = (O.genero === 'f' ? 'DA ' : 'DO ') + TIPO, DO_TIPO_T = (O.genero === 'f' ? 'da ' : 'do ') + TIPO_T;

// faixas do EP (bpm só onde a letra informa)
const FAIXAS_UTM = [
  { n: 1, r: 'I', t: 'Intro', tipo: 'instrumental', audio: 'intro' },
  { n: 2, r: 'II', t: 'NAC', nome: 'Não Adianta Concorrente', bpm: 99, audio: 'nac', v: 'nac' },
  { n: 3, r: 'III', t: 'Galactus', bpm: 77, audio: 'galactus', v: 'galactus' },
  { n: 4, r: 'IV', t: 'Underground Tipo Magma', bpm: 120, audio: 'utm', v: 'utm' },
  { n: 5, r: 'V', t: 'Runk Forever', tipo: 'instrumental' },
  { n: 6, r: 'VI', t: 'Irmandade de Mutantes', bpm: 90, audio: 'mutantes', v: 'irmandade' },
];

export const FAIXAS = O.faixas || FAIXAS_UTM;

// os 8 jogos no ar (+ a página de entrada). id = nome do QR no gerar_qr.py do repositório
export const JOGOS = [
  { id: 'jogo2', nome: 'Nosso Chão', pasta: 'nosso-chao/', faixa: 1 },
  { id: 'jogo5', nome: 'Na Neblina', pasta: 'na-neblina/', faixa: 2 },
  { id: 'jogo1', nome: 'Não Foge da Encruza', pasta: 'nao-foge-da-encruza/', faixa: 3 },
  { id: 'jogo3', nome: 'Cadê a Master?', pasta: 'cade-a-master/', faixa: 3 },
  { id: 'jogo6', nome: 'Mandar Obedecendo', pasta: 'mandar-obedecendo/', faixa: 3 },
  { id: 'jogo8', nome: 'Aglutina', pasta: 'aglutina/', faixa: 4 },
  { id: 'jogo7', nome: 'UTM: O Jogo', pasta: 'utm-o-jogo/', faixa: 4 },
  { id: 'jogo4', nome: 'Modo Superação', pasta: 'modo-superacao/', faixa: 6 },
];
// o gerador de cartazes do EP (FUNDIÇÃO.EXE), publicado em utm/fundicao/
export const CARTAZ = { id: 'cartaz', nome: 'Faça seu cartaz', pasta: 'fundicao/', app: 'FUNDIÇÃO.EXE' };
export const HUB = { id: 'jogos', nome: 'Todos os jogos', pasta: '' };
export const urlJogo = (j, versao) => `${BASE}${j.pasta}?utm_campaign=zine-v${String(versao).padStart(2, '0')}`;

export const CANAIS = [
  { id: 'spotify', nome: 'Spotify', verbo: 'OUVIR', url: 'https://open.spotify.com/artist/6lzspr5URtHufNYJkW7IH8' },
  { id: 'youtube', nome: 'YouTube', verbo: 'ASSISTIR', url: 'https://youtube.com/@flavioxl' },
  { id: 'instagram', nome: '@aintifada', verbo: 'SEGUIR', url: 'https://instagram.com/aintifada' },
];

// A chave Pix não fica no código (o repositório é público): digite uma vez no EDITOR e ela fica guardada só neste aparelho.
export const PIX_VAZIA = '(··) ·····-····';
const pixGuardada = () => { try { return (localStorage.getItem('dobra-pix') || '').trim(); } catch (e) { return ''; } };
export const guardaPix = (v) => { try { if (v.trim()) localStorage.setItem('dobra-pix', v.trim()); else localStorage.removeItem('dobra-pix'); return true; } catch (e) { return false; } };
export const PIX = { chave: pixGuardada() || PIX_VAZIA, tipo: 'CELULAR', banner: 'FORTALEÇA A ARTE INDEPENDENTE', arroba: '@aintifada' };
export const SEM_PRESSAO = (fim) => `Sem pressão: se hoje o bolso estiver leve, leve a zine e passe adiante. Isso também é ${fim}.`;

// frases fixas do pôster
const POSTER_UTM = {
  titulo: 'RAP DE ADULTO',
  vida: 'A VIDA É QUÂNTICA · BUSQUE AS REFERÊNCIAS',
  ordem: ['NOSSO SANGUE VEM DE ÁFRICA', 'TEM CONEXÃO QUE É MÁGICA', 'A LUTA COLETIVA SALVA', 'ESCOLHA BEM AS SUAS TÁTICAS'],
  carimbo: 'UNDERGROUND TIPO MAGMA',
};
export const POSTER = O.poster || POSTER_UTM;
