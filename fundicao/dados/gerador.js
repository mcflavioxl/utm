// Gerador de frases do FUNDIÇÃO.EXE
// Monta frases novas a partir de moldes de chamada e resposta. As listas foram escritas
// para combinar entre si: qualquer sorteio dá uma frase com sentido. Toda frase gerada
// sai marcada como "gerada", para não ser confundida com letra do EP.

const CONTRASTE = {
  sujeitos: [
    ['A cidade', 'cinza'], ['O concreto', 'frio'], ['O mercado', 'vitrine'], ['O mapa', 'apagão'],
    ['O asfalto', 'muro'], ['O sistema', 'morno'], ['A manchete', 'silêncio'], ['O condomínio', 'muro'],
    ['O relógio deles', 'pressa'], ['A vitrine', 'vidro'],
  ],
  respostas: ['magma', 'lava', 'erupção', 'raiz', 'micélio', 'fornalha', 'tremor', 'constelação', 'mutirão', 'semente', 'enxame', 'maré'],
};

const CONDICIONAL = {
  se: ['Se a cidade esfria', 'Se o chão treme', 'Se fecham a porta', 'Se o mapa apaga a gente', 'Se a escola fecha',
    'Se a noite pesa', 'Se o caldeirão tá morno', 'Se cortam a luz', 'Se o sinal cai', 'Se a maré sobe'],
  entao: ['a gente ferve', 'a gente aglutina', 'a quebrada escreve', 'o verso vira lava', 'a rua ensina',
    'a rede segura', 'o beco acende', 'a roda gira', 'o mutirão chega', 'a raiz segura'],
};

const NAO_E = [
  ['Favela', ['cenário', 'rodapé', 'vitrine'], ['cidade', 'centro', 'território']],
  ['Rap', ['moda', 'enfeite', 'vitrine'], ['arquivo', 'escola', 'ferramenta']],
  ['Escola', ['depósito', 'vitrine'], ['forja', 'chão', 'ponte']],
  ['Saúde', ['mercadoria', 'favor'], ['direito', 'território']],
  ['Cultura', ['enfeite', 'evento'], ['postura', 'raiz', 'chão']],
  ['Fome', ['acaso', 'destino'], ['projeto deles', 'escolha deles']],
  ['Mutirão', ['ajuda'], ['tecnologia', 'política']],
  ['Periferia', ['margem', 'rodapé'], ['centro', 'motor']],
  ['Silêncio', ['paz', 'calma'], ['denúncia', 'aviso']],
  ['Magma', ['fogo à toa'], ['pressão acumulada']],
];

const LAUDO = {
  'Diagnóstico': ['desigualdade crônica', 'sede de justiça', 'febre coletiva', 'excesso de muro'],
  'Resultado': ['positivo pra luta', 'reagente à injustiça', 'acima da referência'],
  'Prognóstico': ['erupção', 'maré alta', 'vitória coletiva'],
  'Conduta': ['aglutinar', 'organizar a raiva', 'mutirão diário', 'repetir a dose'],
  'Amostra': ['a quebrada inteira', 'a rua inteira', 'chão de fábrica'],
  'Observação': ['material vivo', 'não esfria', 'resiste à pressão'],
};

const IMPERATIVO = {
  a: ['Esfria a cabeça', 'Fecha o caderno', 'Desliga a TV', 'Aperta o play', 'Junta os cacos', 'Lê o mapa',
    'Acende o beco', 'Abre a janela', 'Sobe o grave'],
  b: ['esquenta a luta', 'abre a roda', 'liga o bairro', 'solta a voz', 'monta a fornalha', 'reescreve a rota',
    'apaga o medo', 'chama a vizinhança', 'desce pro chão'],
};

const PISTAS = [
  ['fogo', /magma|lava|erup|fornalha|brasa|fogo|ferve|vulc|acende|caldeir|fusão|forja/i],
  ['cosmos', /constela|galáx|céu|estrela|órbita|eclipse|gravidade/i],
  ['natureza', /micélio|raiz|semente|enxame|fungo|hifa|esporo|floresta|maré/i],
  ['sismo', /tremor|treme|sism|abalo/i],
  ['coletivo', /mutirão|aglutina|rede|roda|junto|coletiv|vizinhan/i],
  ['cidade', /cidade|concreto|asfalto|mapa|condomínio|beco|bairro|favela|periferia/i],
  ['ciencia', /escola|caderno|laudo|diagnóstico|resultado|prognóstico|conduta|amostra|equação|ciência/i],
  ['corpo', /saúde|febre|dose|sede|fome/i],
  ['tempo', /relógio|tempo|pressa|noite|memória/i],
  ['luta', /luta|raiva|injustiça|muro|direito|denúncia/i],
  ['rua', /rap|rua|play|grave|voz|cultura/i],
];

export function temasDe(texto) {
  const t = PISTAS.filter(([, re]) => re.test(texto)).map(([k]) => k);
  return t.length ? t : ['luta'];
}

export const MOLDES = {
  contraste: (r) => { const [s, p] = r.de(CONTRASTE.sujeitos); return `${s} é ${p}, / a gente é ${r.de(CONTRASTE.respostas)}`; },
  condicional: (r) => `${r.de(CONDICIONAL.se)}, / ${r.de(CONDICIONAL.entao)}`,
  nao_e: (r) => { const [s, n, e] = r.de(NAO_E); return `${s} não é ${r.de(n)}, / é ${r.de(e)}`; },
  laudo: (r) => { const c = r.de(Object.keys(LAUDO)); return `${c}: / ${r.de(LAUDO[c])}`; },
  imperativo: (r) => `${r.de(IMPERATIVO.a)}, / ${r.de(IMPERATIVO.b)}`,
};

export function geraFrase(r, molde) {
  const nome = molde && MOLDES[molde] ? molde : r.de(Object.keys(MOLDES));
  const t = MOLDES[nome](r);
  return { t, faixa: null, gerada: true, molde: nome, temas: temasDe(t) };
}
