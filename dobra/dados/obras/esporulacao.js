// ESPORULAÇÃO (2013–2025): dados da letra (esporulacao_dados.js) e as edições prontas (esporulacao_edicoes.js).
import { ESPORULACAO as D } from './esporulacao_dados.js';
import { EDICOES_ESPORULACAO } from './esporulacao_edicoes.js';
export const ESPORULACAO = { ...D, edicoes: EDICOES_ESPORULACAO };
