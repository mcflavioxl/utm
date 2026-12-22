// Notas de ciência e educação (p3). Cada fato foi conferido na fonte indicada; a conta do BPM é aritmética.
import { OBRA } from './obra.js';
const BASE = {
  'hooke-celula': {
    titulo: 'A cortiça e a palavra célula',
    texto: 'Em 1665, Robert Hooke publicou a Micrographia, livro de desenhos do que via ao microscópio. Na Observação XVIII, olhou uma fatia fina de cortiça e viu poros como os de um favo, que chamou de "células". Eram as paredes de células já mortas, mas o nome pegou. Olhar de perto, desenhar o que se vê e dar nome ao achado: a "busca ativa" do verso, mais de 350 anos antes.',
    fonte: 'UCMP, Univ. da Califórnia em Berkeley, "Robert Hooke (1635-1703)"; Natural History Museum, Londres.',
  },
  'sismo-ondas': {
    titulo: 'A onda P chega antes da S',
    texto: 'O sismógrafo registra o tremor do chão numa linha em zigue-zague, o sismograma. Num terremoto chegam primeiro as ondas P (primárias), que comprimem a rocha como o som, e depois as S (secundárias), que a sacodem de lado a pouco mais da metade da velocidade das P. O intervalo entre uma e outra, medido em várias estações, ajuda a localizar o epicentro: cada estação sente o mesmo tremor num tempo diferente.',
    fonte: 'USGS, "Seismographs: keeping track of earthquakes" e "Measuring Earthquakes".',
  },
  'basalto-chao': {
    titulo: 'O chão tem origem quente',
    texto: 'Entre os magmas, o basáltico é o mais quente: cerca de 1.200 °C e 45% a 55% de sílica. O riolítico fica entre 750 e 850 °C, com 65% a 75% de sílica. Quando o basalto esfria e o tempo trabalha a rocha, nasce solo: a terra roxa se forma sobre basaltos. "A gente faz o nosso chão" também é isto: nada do que pisamos começou frio.',
    fonte: 'Encyclopaedia Britannica, "magma"; eduCAPES, "Relação rocha-solo".',
  },
  'dominio-publico': {
    titulo: 'Domínio público: o baralho é de todos',
    texto: 'No Brasil, os direitos patrimoniais do autor duram 70 anos, contados de 1º de janeiro do ano seguinte à sua morte (Lei 9.610/1998, art. 41). Passado o prazo, a obra entra em domínio público e pode ser usada sem licença dos herdeiros. As gravuras desta zine são publicações antigas e cada uma leva crédito com obra, ano e autor. Citar a fonte é o que separa referência de roubo: busque as referências.',
    fonte: 'Lei nº 9.610/1998, art. 41 (planalto.gov.br).',
  },
  'bpm-conta': {
    titulo: 'BPM: a matemática da cadência',
    texto: 'BPM é batidas por minuto, e cada batida dura 60 ÷ BPM segundos: a 120 BPM, 0,5 s; a 99 BPM, cerca de 0,61 s; a 90 BPM, cerca de 0,67 s; a 77 BPM, cerca de 0,78 s. Num compasso de quatro tempos a 77 BPM, são 4 × 60 ÷ 77 ≈ 3,1 s. "A vida é matemática, estude as equação": o ritmo também é conta.',
    fonte: 'Cálculo direto (60 ÷ BPM). Andamentos conforme as letras do EP.',
  },
};
// cada obra pode trazer as próprias notas (ferramentas/fichas/<id>.py); elas vêm primeiro na lista
export const NOTAS = { ...((OBRA && OBRA.notas) || {}), ...BASE };
