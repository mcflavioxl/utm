// Epístolas Urbanas (2017): dados da letra (epistolas_dados.js) e as edições prontas (epistolas_edicoes.js).
import { EPISTOLAS as D } from './epistolas_dados.js';
import { EDICOES_EPISTOLAS } from './epistolas_edicoes.js';
export const EPISTOLAS = { ...D, edicoes: EDICOES_EPISTOLAS };
