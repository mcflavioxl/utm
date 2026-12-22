// PROMPT-MESTRE para outras IAs montarem uma edição, e importação do JSON que elas devolvem.
import { ACERVO } from '../dados/acervo.js';
import { VERSOS, REFERENCIAS } from '../dados/conteudo.js';
import { FAIXA_DE } from '../dados/conteudo.js';
import { NOTAS } from '../dados/notas.js';
import { ESTROFES, FIXAS_POSTER } from '../dados/letra.js';
import { FAIXAS, TITULO, COLETIVO } from '../dados/fixos.js';
import { CREDENCIADOS, ESTETICAS_NOMES } from '../motor/sorteio.js';
import { PADRAO, OPCOES } from '../est/custom.js';

const faixaDe = (v) => { const n = FAIXA_DE[v.f]; const f = FAIXAS.find((x) => x.n === n); return f ? `${n}·${f.t}` : v.f; };
const orient = (a) => (a.w / a.h >= 1.1 ? 'horizontal' : a.h / a.w >= 1.0 ? 'vertical' : 'quadrada');

export function promptMestre(tema = '') {
  const nomes = Object.keys(ESTETICAS_NOMES);
  const exemplo = {
    versao: 20, nome: 'Nome curto da edição', estetica: 'ladrilho', semente: 2001,
    g: { capa: '<id>', p2: '<id>', p3: '<id>', p4: '<id>', p5: '<id>', p6: '<id>', p8: '<id>', poster: ['<id>'] },
    p2: ['v01', 'v02', 'v03', 'v04', 'v05'], estrofe: '<id da estrofe>', nota: '<id da nota>',
    p4: { destaque: 'v06', v: ['v07', 'v08', 'v09'] },
    p5: { cit: ['AUTOR DA CITAÇÃO', 'OUTRO AUTOR'], cred: ['NOME APROVADO', 'OUTRO NOME'] },
    p8: { pix: ['nome do R$ 1', 'nome do R$ 2', 'nome do R$ 5'], fim: 'palavra' },
    poster: { v: ['v10', 'v11', 'v12'] },
  };
  return `# PROMPT-MESTRE · DOBRA.EXE · zine de uma folha de ${TITULO} (FLVXL, ${COLETIVO})

Você vai montar UMA edição do zine escolhendo itens de bancos fechados. Não escreva letra, citação, nota nem crédito novos: use só os ids e nomes listados abaixo. O app confere tudo, e qualquer item fora dos bancos é recusado.

## A peça
Uma folha A4 deitada, dobrada em 8 páginas (1 capa, 2 versos, 3 nota de ciência, 4 refrão, 5 referências, 6 faixas e canais, 7 oito jogos com QR, 8 Pix poético e o bloco Faça seu cartaz), com um pôster A4 no verso. Impressão caseira em preto e branco. O app põe sozinho os 13 QRs (8 jogos, a página de entrada, Spotify, YouTube, Instagram e o gerador de cartazes FUNDIÇÃO.EXE) e os créditos das gravuras. Também desenha sozinho, nos espaços vazios das páginas, séries de emblemas e alguns versos do banco (sem repetir nenhum), e põe em volta do pôster um anel com moldura, emblemas e a ficha do EP (faixas e andamentos, os oito jogos e as referências da edição). Você não precisa escolher nada disso.

## Pedido desta edição
${tema.trim() || '(livre: proponha uma combinação coerente e diferente das edições anteriores)'}

## Formato da resposta
Responda SOMENTE com um bloco JSON, sem texto antes nem depois, neste formato (os valores abaixo são marcadores, troque pelos reais):
\`\`\`json
${JSON.stringify(exemplo, null, 2)}
\`\`\`

## Regras
- "estetica" é uma de: ${nomes.join(', ')}. Se for "custom", acrescente "estilo" com as opções da seção ESTILO PRÓPRIO; "estetica_poster" (opcional) deixa o pôster em outra estética.
- "versao": número inteiro de 20 a 99 (entra no endereço dos QRs). "semente": inteiro qualquer (muda a composição).
- Gravuras (campo "g"): ids da lista GRAVURAS, sem repetir nenhuma. Capa vertical e leve (tinta até 0,72); pôster horizontal e leve; p4 e p8 verticais. Quando a estética do pôster for "arcanos", "poster" tem 4 ids verticais; nas demais, 1 id.
- Versos: ids da lista VERSOS, sem repetir. p2: de 4 a 6 versos; p4.destaque: 1 verso curto (até uns 26 caracteres, vira título); p4.v: 3 a 4 versos; poster.v: 3 versos.
- Página 2: o primeiro verso de p2 vira a manchete; "estrofe" é um id da lista ESTROFES (versos seguidos da letra). Escolha uma estrofe que não contenha nenhum verso já usado em p2, p4 ou poster.v (a lista mostra os ids de cada uma). Evite ${[...FIXAS_POSTER].join(', ')}: é o refrão, já impresso no pôster.
- Citações (p5.cit): de 4 a 6 autores da lista CITAÇÕES (só os que têm trecho), escritos exatamente como na lista, com pelo menos um de cada eixo: luta, militância e literatura. p5.cred: de 3 a 6 nomes da lista NOMES APROVADOS, que saem nas linhas "Ler:" e "Ouvir:".
- Nota (p3): um id da lista NOTAS.
- Pix poético (p8.pix): três nomes curtos (até 24 letras) para R$ 1, R$ 2 e R$ 5, em crescendo e ligados ao tema da estética; "fim" é a palavra ou as palavras (até 3) que completam "Isso também é ___." na frase "Sem pressão: se hoje o bolso estiver leve, leve a zine e passe adiante." Esses nomes e a palavra final são os únicos textos livres; mantenha o sentido gentil.
- Português do Brasil. Não mude telefone, Pix, links nem a assinatura: são fixos e entram sozinhos.

## ESTILO PRÓPRIO (só se estetica = "custom")
"estilo": { ${Object.entries(OPCOES).map(([k, v]) => `"${k}": ${v.map((x) => `"${x}"`).join(' | ')}`).join('; ')}; "lpi": 24 a 90 (retícula de pontos e linhas); "pix": 0,3 a 1,2 (tamanho do pixel no tratamento bayer, em mm); "ganho": 0,5 a 1,0 (quanta tinta a imagem recebe); "espessura": 0,2 a 0,8 (traço dos filetes); "caixa": 1 (maiúsculas) ou 0 (caixa mista); "escala": 0,8 a 1,2 (tamanho do texto corrido) }.
Padrão: ${JSON.stringify(PADRAO)}.

## VERSOS (id | faixa | texto; "/" é quebra de linha da letra)
${VERSOS.map((v) => `${v.id} | ${faixaDe(v)} | ${v.t}`).join('\n')}

## ESTROFES (id | faixa | linhas da letra | versos do banco que contém)
${ESTROFES.map((e) => `${e.id} | ${e.f} | ${e.l.join(' / ')} | ${e.v.join(', ') || '—'}`).join('\n')}

## CITAÇÕES (autor | eixo | trecho | obra)
${REFERENCIAS.filter((r) => r.q).map((r) => `${r.a} | ${r.e} | ${r.q} | ${r.f}`).join('\n')}

## NOMES APROVADOS para "Também:"
${CREDENCIADOS.join(' · ')}

## NOTAS (id | título)
${Object.entries(NOTAS).map(([id, n]) => `${id} | ${n.titulo}`).join('\n')}

## GRAVURAS (id | título | tipo | formato | tinta 0 a 1)
${ACERVO.filter((a) => !a.excluir).map((a) => `${a.id} | ${a.titulo} | ${a.tipo} | ${orient(a)} | ${a.tinta}`).join('\n')}
`;
}

// aceita o JSON puro, ou dentro de um bloco ``` do chat
export function lerJSON(texto) {
  let t = String(texto || '').trim(); if (!t) return { erro: 'Cole o JSON que a IA devolveu.' };
  const bloco = t.match(/```(?:json)?\s*([\s\S]*?)```/i); if (bloco) t = bloco[1].trim();
  const i = t.indexOf('{'), j = t.lastIndexOf('}'); if (i < 0 || j <= i) return { erro: 'Não achei um objeto JSON no texto.' };
  try { const ed = JSON.parse(t.slice(i, j + 1)); if (typeof ed !== 'object' || Array.isArray(ed)) return { erro: 'O JSON precisa ser um objeto.' }; return { ed }; }
  catch (e) { return { erro: 'JSON inválido: ' + e.message }; }
}
