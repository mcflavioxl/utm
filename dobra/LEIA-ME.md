# DOBRA.EXE · gerador de zine do UNDERGROUND TIPO MAGMA e da coleção retroativa

Monta o zine de **uma folha A4 deitada** de uma obra do FLVXL (8 páginas dobradas, pôster no verso): o EP *Underground Tipo Magma* (2026), que abre por padrão, ou uma obra da coleção retroativa: o disco *Epístolas Urbanas* (2017) e as coletâneas *Esporulação* (2013–2025), *Por aqui ninguém se choca* (2017) e *Eu grito, mas tá inaudível* (2015–2018). Escolha em **OBRA**, no alto. Sai em preto, pensado para impressora caseira. O nome vem da dobra que transforma a folha em livreto; o `.EXE` é o sufixo da casa (MAGMA.EXE, SISMO.EXE, FUNDIÇÃO.EXE).

Todo texto vem dos bancos do projeto (versos da letra, citações da lista de referências, notas). Toda gravura é de domínio público e sai com crédito (obra, ano, autor). Toda edição leva os mesmos 13 QRs: os 8 jogos, a entrada, os três canais (Spotify, YouTube, Instagram @aintifada) e o bloco "Faça seu cartaz", que leva ao gerador de cartazes FUNDIÇÃO.EXE.

## Abrir

O app usa módulos ES e **não abre com duplo clique** (file://). Duas formas:

- **GitHub Pages**: `https://mcflavioxl.github.io/utm/dobra/`.
- **No computador**: dentro da pasta, `python3 -m http.server 8000` e abra `http://localhost:8000/`.

Funciona no celular e, depois da primeira abertura, **sem internet** (service worker). As gravuras só ficam guardadas quando você as usa; o botão AJUDA, no topo, tem "GUARDAR TODAS AS GRAVURAS" (cerca de 17 MB) para ter o acervo inteiro offline. O app se atualiza em segundo plano: depois de publicar uma versão nova, feche e abra de novo para ela aparecer.

## Chave Pix

O repositório é público, então a chave **não está no código**. Digite uma vez em EDITOR → PIX POÉTICO: fica guardada só naquele aparelho e sai na página 8. Sem ela, o espaço sai em branco e o app avisa antes de imprimir.

## Obras

O seletor **OBRA**, no alto, troca a obra e recarrega o app. Também dá para abrir direto: `?obra=epistolas` ou `#obra=epistolas` no fim do endereço (sem nada, abre o UTM).

| O que muda com a obra | O que é o mesmo em todas |
|---|---|
| letra, estrofes da página 2, banco de versos, lista de faixas (de 4 a 8), frases do pôster e ficha do anel, título, tipo (EP ou disco), formato, ano em romanos, autoria, lugar, sigla dos selos, inicial do lacre, elemento da Tabela periódica, edições prontas e miniaturas; nas séries novas, também uma **estética exclusiva** | as dezesseis estéticas comuns e o estilo próprio, o acervo de gravuras, citações e notas de ciência, os 8 jogos, a entrada, os três canais, o Pix e o bloco "Faça seu cartaz" |

As edições guardadas ficam separadas por obra. O número da versão continua indo nos QRs (`utm_campaign=zine-vNN`), e as obras não repetem número: UTM usa V15 a V30; Epístolas, V31 a V46; Esporulação, V47 a V62; *Por aqui ninguém se choca*, V63 a V66; *Eu grito, mas tá inaudível*, V67 a V70.

**Epístolas Urbanas** (flávio XL & Dudu Foxx, lançado em 18/02/2017): 8 faixas e 226 linhas de letra das descrições do YouTube (antologia do projeto), com as correções de digitação aprovadas pelo Flávio em 21/12/2026; 55 estrofes de quatro versos seguidos; 67 versos no banco, cada um conferido contra a letra da sua faixa. As frases do pôster (POR ESSE PÃO PRA COMER, POR ESSE CHÃO PRA DORMIR, POR ME DEIXAR RESPIRAR, POR ME DEIXAR EXISTIR, DIAMANTE É PEDRA QUE TEM QUE SER LAPIDADA) também estão na letra. Créditos: beats de Dudu Foxx; "Babilônia parte um" com B. Makalé.

| Versão | Estética | Versão | Estética |
|---|---|---|---|
| V31 | Micrografia | V39 | Sessão de áudio |
| V32 | Sismograma | V40 | Caderno de rimas |
| V33 | Ladrilho | V41 | Cianotipia sonora |
| V34 | Arcanos | V42 | O Boletim |
| V35 | Sequenciador | V43 | Carta |
| V36 | Biossegurança | V44 | Cartilha |
| V37 | Sondagem | V45 | Tabela periódica (elemento Eu) |
| V38 | Bula | V46 | Tawantinsuyu sonoro |

**Esporulação** (flávio XL, 2013–2025): coletânea das faixas que voltaram em outra versão (remix, regravação, versão nova ou outro disco), escolhidas pelo padrão lírico. São 8 faixas e 322 linhas de letra da antologia, com as correções de digitação aprovadas pelo Flávio em 21/12/2026:

| Faixa | Linhagem | Beat |
|---|---|---|
| I · Limbo | gravada em 2013, publicada em 2019; *Brainiac* e *Nação XL* em 2025 | Peixe Kru |
| II · bicho homem | 2016; junglemix em 2017; *O Caminho*, Lounge Mix e *Embaçado* em 2023 | Intenzoo |
| III · sobre todas as coisas | 2016; *A Mala do Opalão* em 2020 | Cocão Santa Máfia |
| IV · o amanhã (ansiedade) | 2016; *A Mala do Opalão* em 2020 | Dudu Foxx |
| V · A Queda de Murdock | 2017; *Tempero Rústico* em 2022; remix em 2023; *Nação XL* em 2025 | Dudu Foxx |
| VI · Religio | versão 2 em 2018; outras versões sem data | — |
| VII · Sonhos | *E.R.V.A.* em 2018; remix em 2019 | Dudu Foxx (no *E.R.V.A.*) |
| VIII · Sobre o Tempo | 2019; *A Mala do Opalão* em 2020 | — |

As 37 estrofes e os 85 versos do banco foram escolhidos a dedo, pela construção (rima interna e multissilábica, paronomásia), pelos temas (território, ciência, paternidade, fé e militância, saúde mental, o próprio fazer do rap) e pelas referências. Nas edições prontas, a estrofe da página 2 foi escolhida à mão: duas por faixa, cada uma na estética que conversa com ela (as hemácias e os gametas de "Religio" na Micrografia, "remédios que vêm sem bula" na Bula). A V47 abre com o bolor azul da *Micrographia* de Hooke. Frases do pôster: SÃO AS PALAVRAS QUE ESCREVEM SOBRE MIM; TODA FAVELA É UMA PALESTINA, VIVÊNCIAS NÃO SE SIMULAM, NEURÔNIOS TÊM DEMÔNIOS, APRENDER É A REDENÇÃO. A lista de faixas traz os anos e o beat creditado de cada faixa; a ficha do pôster ("FAIXAS E LINHAGEM"), os anos. Elemento da Tabela periódica: Es.

**Acrescentar uma obra:** (1) gere `dados/obras/<id>_dados.js` com letra, estrofes, versos, faixas e pôster (modelo: `dados/obras/epistolas_dados.js`); (2) crie `dados/obras/<id>.js` e `dados/obras/<id>_edicoes.js`; (3) registre em `dados/obra.js` (lista `OBRAS`); (4) se o tipo da obra for feminino (coletânea, mixtape), ponha `genero: 'f'` nos dados, para o app escrever "da coletânea"; (5) sorteie uma edição por estética, guarde em `<id>_edicoes.js` com números novos e ponha as miniaturas em `propostas/`. Letra só verbatim da antologia ou confirmada pelo Flávio.

## As seis abas

| Aba | Para quê |
|---|---|
| PROPOSTAS | As edições prontas da obra escolhida (dezesseis no UTM, no Epístolas e no Esporulação; quatro nas séries novas), com miniatura da folha e do pôster. ABRIR carrega, EDITAR já vai ao editor. Edições guardadas aparecem abaixo. |
| EDITOR | Nome, número da versão (entra nos QRs como `utm_campaign=zine-vNN`) e semente; escolha de cada gravura; versos da página 2, refrão, nota, citações, Pix poético; e a seção DETALHES (enchimento dos vazios, anel do pôster, bloco "Faça seu cartaz"). |
| SORTEAR | Escolha a estética (ou qualquer uma) e o número da versão: sai uma rodada de seis edições novas, montadas só com o que existe nos bancos (gravuras sem repetir, versos da letra, citações e notas conferidas). Abra a que gostar e ajuste no EDITOR. |
| ESTÉTICAS | As dezesseis estéticas comuns, a exclusiva da obra (quando ela tem) e o **estilo próprio**: fonte, moldura, ornamento, tratamento da imagem, máscara, com seis predefinições (Cartaz de rua, Gravura clássica, Terminal 8-bit, Datilografado, Placa de ferro, Laboratório). Páginas e pôster podem ter estéticas diferentes. |
| SCRIPT | Prompt-mestre para pedir uma edição a outra IA (inclui bancos e regras) e campo para colar o JSON que ela devolve. O validador recusa verso, citação, nota ou gravura que não existem nos bancos. |
| EXPORTAR | Conferência antes de imprimir e download: pacote .zip, PDF da folha (frente e verso), PDF de leitura (páginas em ordem), PNGs, créditos, lista de QRs e o JSON da edição. |

Ao lado, a prévia: FOLHA, PÔSTER ou LEITURA, de 100 a 300 dpi, com "tamanho real". O painel de baixo mostra erros e avisos na hora (QR repetido, verso fora do banco, tinta pesada, gravura repetida) e a tinta estimada da folha e do pôster.

## As dezesseis propostas do UTM

| Versão | Estética | Ideia | Tinta (folha / pôster) |
|---|---|---|---|
| V15 | Micrografia | prancha de tratado do século XVII, "Observ." em romanos; organismos de microscópio nos vazios; pôster é a pulga de Hooke com chamadas A a D | 11% / 15% |
| V16 | Sismograma | um só traçado atravessa as páginas, bandeiras P, S e L; emblemas de sismologia nos vazios; pôster é um sismograma gigante | 12% / 13% |
| V17 | Ladrilho | mosaico de caixas de borda grossa e numerais enormes; quadradinhos-emblema de ladrilho nos vazios; pôster é uma grade com gravura de Doré | **25% / 28%** (a mais pesada: papel mais grosso) |
| V18 | Arcanos | cada página é uma carta de tarô, janela em arco com raios; símbolos de tarô nos vazios; pôster com quatro cartas | 14% / 18% |
| V19 | Sequenciador | moldura de máquina de batida, faixa de 16 passos, telas em pixel, pads e display de sete segmentos; botões, faders e pads nos vazios | 20% / 20% |
| V20 | Biossegurança | etiqueta de amostra de laboratório: faixas diagonais de aviso, "AMOSTRA 0N/08", cápsulas de capacidade; pôster com a pulga de Hooke e frases como etiquetas | **25% / 32%** (pesada: papel mais grosso) |
| V21 | Sondagem | perfil de furo de sondagem: coluna de estratos e régua de profundidade na borda, "CAMADA 0N"; pôster com a coluna das oito camadas | 18% / 21% |
| V22 | Bula | bula de remédio: tarja "LEIA ATENTAMENTE ANTES DE OUVIR", seções numeradas, serifa, cápsulas; a dose da faixa em fases de lua | 15% / 13% |
| V23 | Sessão de áudio | janela de programa de gravação: régua de compassos, faixa com forma de onda, painéis "FAIXA 0N"; pôster é a sessão inteira | 17% / 23% |
| V24 | Caderno de rimas | caderno de letrista: pauta, margem, furos de espiral, bordas rasgadas, fita crepe, tracinhos de contagem; pôster com a gravura colada | 14% / 14% |
| V25 | Cianotipia sonora | prancha de desenho técnico: carimbo "PRANCHA n/8", régua graduada, cotas em mm, hachura; capa invertida; pôster com a gravura cotada e lista de itens | 19% / 10% |
| V26 | O Boletim | jornal de bairro: filete grosso-fino, tarja de seção, fotos em retícula de pontos, índice "Nesta edição"; pôster é a primeira página | 16% / 18% |
| V27 | Carta | envelope com selo picotado, carimbo, correio aéreo e lacre; recados em manuscrito; pôster é a carta aberta com selo e P.S. | 13% / 9% |
| V28 | Cartilha | letras-bloco, pauta de caligrafia, lições "V de Versos" a "P de Pix"; pôster é o alfabeto A–Z em palavras dos versos, com ditado | 17% / 17% |
| V29 | Tabela periódica | ficha de elemento em cada página (Ra Rima, Zn Zine, Au Valor, Ge Griot, Be Beat, Co Coletivo, H Pix); pôster é a tabela de 118 casas | 14% / 17% |
| V30 | Tawantinsuyu sonoro | friso escalonado, chakana, janelas em trapézio, quipu (1 nó = 10 bpm); pôster é o muro de pedra com a porta trapezoidal | 16% / 16% |

Percentuais medidos no PDF a 300 dpi (pixels abaixo de 50% de cinza). Em nenhuma das dezesseis algum verso, gravura ou QR se repete.

## As estéticas exclusivas

Cada série nova tem uma estética que só ela usa, porque o desenho sai da letra ou da história daquela obra.

| Estética | Obra | Ideia |
|---|---|---|
| Gato (V63) | Por aqui ninguém se choca | a fiação da favela leva a letra e atravessa a dobra de uma página para a outra; o pôster é a rede inteira |
| Audiometria (V67) | Eu grito, mas tá inaudível | o exame é do ouvido da cidade: cada página tem um volume em decibéis e o tamanho da letra obedece |

## O que o app desenha sozinho

Depois que a estética desenha a folha, o app procura os **vazios** (áreas em branco grandes o bastante para um desenho) e os ocupa, sempre em traço:

- **Emblemas**: séries de pequenos desenhos próprios de cada estética (6 a 8 por estética: organismos de microscópio, sismologia, ladrilhos, símbolos de tarô, botões e pads), separados por losangos; em vazios pequenos entra um emblema só.
- **Motivos**: padrões da estética (cortes de rocha, ondas, truchet, hexágonos, raios e outros) quando o vazio é maior.
- **Versos**: até 2 por página, só do banco `dados/versos.js`, sem repetir nenhum verso da edição. Páginas já densas não recebem verso porque não sobra vazio (a V17 não recebeu nenhum).

No **pôster**, a arte é reduzida a 88% e ganha um anel: moldura própria de cada estética, friso no alto (quando há espaço), faixas laterais de emblemas e, embaixo, a **ficha do EP** com as faixas e o andamento (bpm só onde a faixa tem: II 99, III 77, IV 120, VI 90; I e V são instrumentais), os oito jogos e as referências da edição. O pôster continua sem QR.

Três chaves na seção DETALHES do EDITOR controlam isso (e entram no JSON da edição): `enche` (`"leve"`, `"medio"` ou `"nenhum"`; sem o campo vale `"cheio"`), `anel` (`false` devolve o pôster em tamanho cheio, sem ficha) e `cartaz` (`false` tira o bloco "Faça seu cartaz": a zine passa a ter 12 QRs e o espaço liberado é preenchido com ornatos ou versos). Menos enchimento é menos tinta.

## O que não muda em edição nenhuma

- Folha A4 deitada, grade 4 × 2 de 74,25 × 105 mm; fileira de cima girada 180° (páginas 5, 4, 3, 2), fileira de baixo 6, 7, 8 e capa; pontilhado de dobra e "CORTE AQUI" só nas duas colunas do meio.
- **Margem de 5 mm** limpa nas bordas da folha e do pôster (a impressora não cobre): o que passa dela é apagado. Nas dezesseis propostas só a V16 tem algo na faixa (pontas do traçado e da régua do sismograma; nenhum texto nem QR); V20 a V30 não passam dela.
- Pôster **sem QR**; nenhum QR aparece duas vezes no zine.
- Páginas 6 e 7: canais e oito jogos, em ordem fixa. Pix poético: só nomes já aprovados em edições anteriores (texto livre gera aviso para você conferir o sentido).
- Imprimir em **A4 deitado, frente e verso, virando pela borda curta, escala 100%**. Imprima uma folha de teste em papel comum antes da tiragem.

## Uma edição em JSON

```json
{
  "versao": 20, "nome": "Meu zine", "estetica": "ladrilho", "semente": 2001,
  "g":  { "capa": "id", "p2": "id", "p3": "id", "p4": "id", "p5": "id", "p6": "id", "p8": "id", "poster": "id" },
  "p2": ["v01", "v07", "v17", "v12", "v10", "v33"],
  "estrofe": "irm-2",
  "nota": "hooke-celula",
  "p4": { "destaque": "v37", "v": ["v47", "v46", "v42", "v43"] },
  "p5": { "cit": ["FRANTZ FANON", "LÉLIA GONZALEZ"], "cred": ["MANO BROWN", "GOG"] },
  "p8": { "pix": ["uma célula", "um tecido", "o corpo inteiro"], "fim": "ayni" },
  "poster": { "v": ["v18", "v25", "v29"] }
}
```

- `g.*`: ids de `dados/acervo.js`. `p2`, `p4`, `poster.v`: ids de `dados/versos.js` (o primeiro de `p2` vira a manchete da página 2). `estrofe` (opcional): id de `dados/letra.js`; sem ele, o app escolhe pela semente uma estrofe que não repete verso. `p5.cit`: autores de `dados/referencias.js` que têm trecho. `nota`: chave de `dados/notas.js`.
- `enche`, `anel` e `cartaz` (opcionais) são as chaves da seção DETALHES, descritas acima. `alfabeto` (opcional, só na Cartilha): `{ "A": "palavra", … }`; letra sem palavra fica com três pontos.
- `estetica_poster` (opcional) dá ao pôster uma estética diferente da das páginas; com `estetica: "custom"` o campo `estilo` guarda o estilo próprio.
- Os exemplos prontos estão em `dados/edicoes.js`.

## Acrescentar uma estética

1. Crie `est/minha.js` com `export default { desenha(ed, pxmm) { … return { pgs, poster }; } }`: `pgs` tem as páginas 1 a 8 (`pagina(pxmm)`, 74,25 × 105 mm) e `poster` é uma página de 297 × 210 mm. O arquivo `est/teste.js` é o esqueleto mínimo; `est/sequenciador.js` é um exemplo completo.
2. Use `gravura()` para imagens (tratamentos: pontos, linhas, limiar, bayer, xerox e outros em `motor/tratamentos.js`), `qr()` para os QRs e `credito()` para o crédito da gravura. As posições dos 13 QRs (8 jogos, entrada, 3 canais) vêm de `qrsJogos()` e `CANAIS`; o 13º, o do "Faça seu cartaz", é desenhado por `blocoCartaz()` em `motor/cartaz.js`, que cada estética chama na página 8.
3. Registre em `motor/compositor.js` (objeto `ESTETICAS`), em `motor/sorteio.js` (`ESTETICAS_NOMES`), em `app/textos.js` (`ESTETICAS_DESC`) e, para a miniatura da aba ESTÉTICAS, em `app/abas.js` (`VERSAO_DA`) com um `propostas/vNN_frente.jpg`.
4. Para o enchimento e o anel do pôster, dê tema à estética em `motor/enche.js` (`TEMAS`), emblemas em `motor/emblemas.js` ou `motor/emblemas2.js` (`EMB`) e estilo de anel em `motor/moldaposter.js` (`ESTILOS`); sem isso ela usa o tema da Micrografia.
5. Se a estética é de uma obra só, ponha o par em `motor/exclusivas.js`: ela some das outras obras, e a capa e o pôster dela não pedem gravura.

Para só variar fonte, moldura e tratamento, não precisa de código: use o **estilo próprio** na aba ESTÉTICAS.

## Arquivos

```
index.html, estilo.css, manifest.webmanifest, sw.js, icones/   o app (PWA)
app/      interface: abas, editor, seletor, exportar, prompt-mestre, estado
motor/    lira.js (vogais, sílaba tônica e rima do verso), mao.js (módulo de tinta à mão: tremor, pressão e falha de caneta, determinístico pela semente), desenho em mm, tratamentos de imagem, imposição da folha, validador, exportação; enche.js (vazios), ornatos.js (motivos), emblemas.js, moldaposter.js (anel do pôster), cartaz.js (bloco Faça seu cartaz)
est/      as estéticas (micrografia, sismograma, ladrilho, arcanos, sequenciador, biosseguranca, sondagem, bula, sessao, caderno, cianotipia, boletim, carta, cartilha, tabela, tawantinsuyu, custom, teste) e as exclusivas (gato, audiometria, esporada, comanda, mancha, mimeografo, vidro, mare); kit.js é a base comum das páginas 2 a 8, pele.js a das exclusivas e tempo.js lê a duração das faixas; prancha.js desenha a página 2 de todas
dados/    acervo, versos, letra (letra corrigida e estrofes), referências (com eixos), notas, fixos do EP, edições; obra.js (qual obra está aberta) e obras/ (letra, versos e edições de cada disco da coleção retroativa)
acervo/   75 gravuras tratadas em cinza (+ mini/)
propostas/  miniaturas das edições prontas e das predefinições de estilo
```

## O que mudou na versão 7

- **Duas obras novas**, com quatro edições cada: *Por aqui ninguém se choca* (V63 a V66) e *Eu grito, mas tá inaudível* (V67 a V70), cada uma com uma estética exclusiva.
- **Lista de faixas com tempo de verdade:** quando a obra traz a duração, a página 6 desenha cada faixa do tamanho dela, na linguagem da estética (cápsula de 1 minuto na Bula, nó no quipu, camada na Sondagem, cota na Cianotipia).
- **QR que não lia:** na página 6 da V33 e da V49, os QRs do Spotify e do YouTube estavam sem borda branca e o celular não reconhecia. Agora os 13 QRs de cada edição são lidos de verdade no teste, não só desenhados.
- **Gravura fora da moldura** nos pôsteres V16, V27, V32, V38 e V48: voltou ao lugar.
- **Legenda de QR cortada** na borda da folha em V31, V32, V47 e V48; **número em cima do rótulo do Pix** em V28, V44 e V60; **crédito em cima do endereço** na capa da V39 e da V55; índice da capa da V42; crédito preto sobre gravura escura nos pôsteres V23 e V55.
- **O que dizia sem ter:** "medido no áudio" saiu das obras sem medição (V35, V51), a legenda do quipu saiu dos pôsteres sem nós (V46, V62), e o gráfico do magma saiu do lado de nota que não fala dele (V33, V49).
- **Página 8:** o crédito da gravura não entra mais na moldura da Carta (V27, V43, V59) nem no canto do Tawantinsuyu (V30, V46, V62), onde o valor do Pix também ficava debaixo da barra; o bloco "Faça seu cartaz" foi centrado.
- **Entrelinha que enxerga cedilha e acento:** título de duas linhas não encosta mais uma na outra. Isso muda um pouco quase todas as edições; as miniaturas foram refeitas.
- **Caderno (V24, V40, V56 e V69):** a letra de mão pousa na linha da pauta, na folha e no pôster, e o que é datilografado virou papel colado, com a pauta tapada atrás. Antes a linha riscava o texto.
- **Cartilha (V28, V44, V60 e V65):** as palavras do alfabeto no pôster foram escolhidas à mão na letra de cada obra (A de ansiedade, P de Palestina, Z de Zaratustra), no lugar de "com", "que" e "tem"; a pauta de caligrafia segue o tamanho da letra. Em edição sorteada, o app escolhe sozinho, só palavra de peso. Campo opcional `alfabeto` no JSON da edição.
- **Texto comprido:** as páginas 4, as manchetes do Boletim, as pedras do Tawantinsuyu e as chamadas da Micrografia aguentam verso mais longo: diminuem o corpo em vez de passar do fio.

## O que mudou na versão 6

- **Várias obras** (`dados/obra.js`, `dados/obras/`): seletor OBRA no alto e *Epístolas Urbanas* com dezesseis edições prontas (V31 a V46). Os textos que eram fixos do EP passaram a vir da obra (título, tipo, formato, ano, autoria, sigla, lacre, elemento da tabela); no UTM esses textos continuam os mesmos.
- **Correções de digitação (21/12/2026)**: 18 linhas corrigidas nas duas obras retroativas (letra trocada, acento, crase, espaço, ortografia atual). Gíria, concordância de fala, caixa baixa de estilo e trocadilho ficam como estão. No Esporulação voltaram quatro versos e duas estrofes que tinham ficado de fora por erro de digitação, e a V62 passou a abrir com "somos o êxodo nordestino / índios na cidade que têm o mesmo destino".
- **Esporulação** (coletânea, V47 a V62): terceira obra no seletor. O artigo segue o tipo da obra ("da coletânea", "do disco", "do EP"). Com 7 ou 8 faixas, a informação de cada faixa (anos, participação) passa para a direita da linha nas estéticas do kit, e por isso "part. B. Makalé" agora aparece na lista do Epístolas. A ficha do pôster mostra os anos quando a obra traz a linhagem.
- **Listas de faixas de 4 a 8 itens** em todas as estéticas: corpo e passo se ajustam; na Micrografia e no Sismograma a coluna dos algarismos romanos ganha a largura do maior (VIII); Arcanos e Ladrilho passam a quatro colunas.
- **Correções que valem para o UTM também:** os nomes das faixas no pôster da Sessão de áudio cabem na célula (antes "UNDERGROUND TIPO MAGMA" e "IRMANDADE DE MUTANTES" eram cortados; miniatura da V23 refeita); a Bula não deixa um título alto empurrar a 4ª indicação para cima da linha de DIZERES; o ditado da Cartilha não invade a grade; a frase da caixa final da Cartilha cabe mesmo sem o " · "; a ficha do anel diz só "FAIXAS" quando a obra não tem bpm; o título "O CHÃO QUE A GENTE FAZ", que vem da letra do UTM, fica só no UTM (nas outras obras o Ladrilho usa "ASSENTAMENTO"); no Boletim, título curto não empurra mais a 4ª manchete sobre CITAÇÕES; na Micrografia, crédito longo de gravura quebra em duas linhas sem cobrir a autoria.

## O que mudou na versão 5 (dobra-app-v5)

- **Página 2 nova, em todas as estéticas** (`est/prancha.js`): o primeiro verso vira manchete, com o traço das suas vogais logo abaixo (i no alto, u embaixo, ponto na sílaba tônica), como um sismograma da voz; depois vem uma **estrofe inteira da letra** (versos seguidos, na ordem), com as famílias de rima (A, B…) na margem e o lugar da estrofe na faixa ("linhas 17–20 de 34"); embaixo, a gravura e os versos soltos, cada um com o seu traço e o nome da faixa. Nas cinco estéticas antigas a gravura delas continua no alto e o corpo da página vira a prancha; no Caderno de rimas a estrofe escreve na pauta.
- **Letra corrigida** (`dados/letra.js`, gerado do arquivo de letras do projeto): entram as correções do Flávio ("Vida convida à subversão", "Currículo da rua fermentando insurreição", "Maldade é contraxé nesse terreiro", "Pra eles pobre é só fetiche") e sai "Morre quem se afoga na preguiça". São 32 estrofes escolhidas, sempre versos seguidos; os 70 versos do banco foram conferidos contra a letra corrigida. A estrofe nunca repete verso usado em outro lugar da edição; o refrão (utm-7) só entra se for escolhido, porque as quatro frases já estão no pôster.
- **Rima e vogais calculadas do texto** (`motor/lira.js`): sílaba tônica pelas regras de acentuação do português; rima por assonância (vogal tônica e última vogal), do jeito que se rima no rap: "paráfrase" rima com "gaze", "cérebro" com "elétrico". Só ganha letra o verso que rima com outro da mesma estrofe.
- **Referências em três eixos: luta, militância, literatura** (mais ciência e hip-hop). Na página 5 das estéticas novas as citações vêm agrupadas por eixo, com obra e ano; o que não cabe sai em "Ler:" e "Ouvir:". Nas antigas, a fonte leva o eixo ("· luta"). Toda edição pronta tem pelo menos uma citação de cada eixo, e a ordem em rodízio garante isso mesmo quando só cabem três.
- **Citações conferidas de novo:** Fanon com o trecho completo ("dentro de uma relativa opacidade"); Biko com "nas mãos do opressor" (tradução livre do original); Milton Santos com a fonte certa (*Por uma outra globalização*, 2000); Freire como "escrito em 1968". Novas na literatura: Conceição Evaristo ("A gente combinamos de não morrer!", *Olhos d'água*, 2014) e Luiz Gama ("Se negro sou, ou sou bode / Pouco importa. O que isto pode?", "Quem sou eu?"); como leitura, sem citação: Cruz e Sousa, Maria Firmina dos Reis, Lima Barreto e Solano Trindade.
- **Correção:** referência sem citação no banco (Ailton Krenak, Abdias Nascimento) não vira mais aspas vazias na página 5 (acontecia nas V27 e V30); ela passa para os créditos. O sorteio só cita quem tem trecho.
- **Jogos e links:** conferidos de novo contra o repositório `mcflavioxl/utm` (11/12/2026): os mesmos oito jogos e a fundição; as mudanças recentes do repositório são só na FUNDIÇÃO.EXE.
- EDITOR: escolha da estrofe da página 2 (ou automática); citações agrupadas por eixo. SCRIPT: o prompt-mestre traz a lista de estrofes e o eixo de cada citação.

## O que mudou na versão 4 (dobra-app-v4)

- **Seis estéticas novas** (V25 a V30), refazendo as edições antigas V8 Cianotipia Sonora, V9 O Boletim, V10 Carta, V11 Cartilha, V12b Tabela Periódica do Rap de Adulto e V13 Tawantinsuyu Sonoro. Cada uma tem ficha na aba ESTÉTICAS e entra no sorteio.
- **Links conferidos**: os oito jogos e a fundição foram comparados com as pastas do repositório `mcflavioxl/utm` (nosso-chao, na-neblina, nao-foge-da-encruza, cade-a-master, mandar-obedecendo, aglutina, utm-o-jogo, modo-superacao, fundicao). Os QRs de cada folha foram lidos no PDF a 300 dpi (13 de 13 nas seis). Limite honesto: o site publicado não foi aberto daqui; confira os QRs com o celular antes da tiragem.
- Mesma regra de sempre: 8 jogos + entrada + Spotify, YouTube e Instagram + fundição, sem QR repetido e sem QR no pôster.

## O que mudou na versão 3 (dobra-app-v3)

- **Cinco estéticas novas** (V20 a V24), refazendo em linguagem de maior complexidade artística as edições antigas V3 Biossegurança, V4 Perfil de Sondagem, V5 Bula do Ouvinte, V6 Sessão de Áudio e V7b Caderno de Rimas. Cada uma tem a ficha própria na aba ESTÉTICAS e entra no sorteio.
- **Página 7 sem ambiguidade**: a grade tem oito jogos numerados mais a **entrada** (o hub), marcada com um colchete e o rótulo "Entrada". Os títulos dizem "oito jogos + entrada" (ou "oito pads + entrada" etc.), nunca "oito" com nove QRs. A moldura da entrada fica aberta à esquerda para não invadir a zona de silêncio do QR vizinho.
- **Tinta à mão** (`motor/mao.js`): ornamentos, emblemas, molduras e versos de enchimento passam por um módulo que treme o traço, varia a espessura como ponta de caneta e deixa falhas. É determinístico: a mesma semente dá a mesma folha. Limite honesto: os motivos continuam sendo desenhados por regra de código; o módulo tira a régua do traço, não inventa o desenho.
- **Detalhe de gravura**: vazios do pôster e das páginas podem receber um recorte ampliado de uma gravura da própria página (já creditada no rodapé). O app mede a tinta do recorte e refaz o foco se cair em papel branco ou em mancha preta.

## Créditos e licenças

- **Gravuras**: obras em domínio público, de livros digitalizados do Project Gutenberg (cada ficha de `dados/acervo.js` guarda o número do e-book). Autores: Gustave Doré (e Doré com Albert Robida), Étienne Léopold Trouvelot, Robert Hooke, John W. Judd, William Blake, J. J. Grandville, John Casey, John Milne, William Hamilton. Cuidados com as datas: em Blake, o livro não data os desenhos; "1808" é a série de *O Paraíso Perdido* e as aquarelas da Bíblia ficam como "c. 1800–1805", data aproximada. Em Judd, o ano impresso (1881) é o da primeira edição; a cópia digitalizada é a 6ª. Em Hamilton, 1774 é a edição digitalizada. *Three Good Giants* credita Doré e Robida juntos, sem dizer quem fez cada gravura.
- **Fontes**: SIL Open Font License 1.1, exceto Special Elite (Apache 2.0). Vêm do jsDelivr (pacotes @fontsource).
- **Bibliotecas**: fflate e qrcode-generator (MIT), do jsDelivr.
- Letras, citações e notas: do banco do projeto; as citações seguem a lista de referências do EP.
