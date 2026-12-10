# FUNDIÇÃO.EXE

Gerador automático de cartazes do EP **Underground Tipo Magma** (FLVXL · Coletivo Muntu), em magma, em cores ou em neon (cyberpunk).
O nome vem da metáfora de fundição: o verso é o magma e a gravura antiga é o metal. O layout é o molde onde os dois se fundem.

**Endereço:** https://mcflavioxl.github.io/utm/fundicao/

## Como usar no celular
1. Abra o endereço no navegador.
2. Para ter o app na tela inicial: no iPhone, toque em Compartilhar e depois em "Adicionar à Tela de Início"; no Android, use o menu ⋮ e depois "Instalar app".
3. Depois da primeira visita, o app abre sem internet. As gravuras ficam guardadas conforme vão sendo usadas.

| Botão | O que faz |
|---|---|
| SORTEAR TUDO | Frase, estética e gravura novas |
| OUTRA VARIAÇÃO | Mesma frase e estética, outra composição (corte, posição, tratamento) |
| 6 PROPOSTAS | A mesma frase em seis estéticas diferentes; toque na que quiser levar |
| BAIXAR | PNG 300 dpi ou PDF, A4 ou A3, na cor escolhida ou em P&B (ou as duas) |

Logo abaixo da prévia fica a **cor**: MAGMA (preto + magma, o padrão), CORES (sete paletas) ou CYBERPUNK (três paletas de neon). Tocando numa bolinha, a paleta muda. SORTEAR TUDO e 6 PROPOSTAS sorteiam paletas dentro da família escolhida.

Abas:
- **FRASE**: escrever a sua (use `/` para quebrar a linha), sortear do banco ou gerar uma nova. A lista filtra por versos do EP, frases novas e tema.
- **ESTÉTICA**: escolher uma das onze estéticas.
- **ARTE**: trocar a gravura (o app escolhe sozinho se você não escolher). Também dá para usar uma imagem sua: você escreve autor, obra e ano, e o crédito entra no cartaz. A imagem importada fica só na sessão aberta, neste aparelho.
- **AJUSTES**: o rodapé (chamada, linha de créditos, assinatura e endereço do QR) e o papel da prévia (branco ou creme).

## Cores
Toda estética desenha em duas camadas, a principal e a de destaque. A paleta decide a cor de cada uma e como elas se juntam.

| Família | Paleta | Como é |
|---|---|---|
| Magma | Magma | preto + magma no papel branco ou creme (a cor do EP) |
| Cores | Maré | azul + rosa flúor |
| Cores | Mata | verde + amarelo |
| Cores | Ipê | roxo + amarelo girassol |
| Cores | Anil | azul + laranja |
| Cores | Vinho | bordô + verde-água |
| Cores | Gráfica | preto + vermelho no papel amarelo, como lambe-lambe de gráfica |
| Cores | Pardo | preto + magma no papel kraft |
| Cyberpunk | Neon | ciano + magenta no fundo escuro |
| Cyberpunk | Ácido | verde ácido + violeta no fundo escuro |
| Cyberpunk | Magma neon | ciano + magma no fundo escuro |

- **Magma e Cores** funcionam como tinta: as cores se multiplicam sobre o papel, como numa risografia. Onde as duas se cruzam aparece uma terceira cor.
- **Cyberpunk** funciona como luz: as cores se somam sobre o fundo escuro, com brilho de neon, linhas de varredura de tela e as duas cores separadas, como num monitor antigo. Para continuar legível, o QR fica num adesivo claro.
- O cyberpunk é feito para tela, post e gráfica; o fundo escuro gasta muita tinta na impressora de casa. Para imprimir em casa, use o P&B.
- O **P&B** não depende da cor: sai sempre preto no papel branco, com direção de arte própria (ver abaixo).
- Nas paletas Gráfica e Pardo o papel colorido faz parte do desenho. Dá para imprimir assim ou só com as tintas num papel dessa cor.

## As onze estéticas
| Estética | Como é |
|---|---|
| Fundição | Duas gravuras fundidas em preto e magma, com recorte rasgado ou de tesoura. O verso sai em desregistro de riso |
| Lambe | Cartaz de rua tipográfico: tipos de madeira gastos, faixas chapadas e uma vinheta |
| Xerox | Fanzine punk: fotocópia rasgada, fita crepe, verso em tarjas recortadas |
| Espiral | A gravura num disco de vinil em sulcos, com o verso girando em espiral em volta |
| Estêncil | Molde vazado em duas camadas, spray e letras de estêncil |
| Glitch | Sinal corrompido: faixas deslocadas, canal magma fora do lugar, linhas de varredura |
| 8-bit | Tela de jogo antigo: pixel grosso, pontilhado ordenado e pôr do sol em magma. O placar mostra só a faixa e o BPM reais |
| Micélio | A gravura numa placa de cultura, com hifas de magma crescendo pelo papel |
| Laudo | Laudo de laboratório: amostra na lâmina, campos datilografados, carimbo magma, verso no "resultado" |
| Carta celeste | A gravura num planisfério com grade, constelação em magma |
| Neon | Cyberpunk: a gravura vira holograma em linhas de varredura, sobre uma grade em perspectiva, com moldura de HUD e o verso com as cores separadas. Funciona em qualquer cor, mas foi pensada para as paletas de neon |

Todas as estéticas levam o mesmo cabeçalho (faixa e BPM, quando o verso é do EP) e o mesmo rodapé, com chamada, créditos das gravuras e QR.

## Banco de frases (`dados/frases.js`)
- **70 versos do EP**, copiados da letra e marcados com a faixa. Os de NAC seguem a sua correção ("Vida convida à subversão", "Currículo da rua fermentando insurreição", "Maldade é contraxé nesse terreiro"). O de Galactus também ("Pra eles pobre é só fetiche"). Os demais saíram do arquivo de letras do projeto, que tinha erros em NAC; vale conferir antes de imprimir.
- **102 frases novas**, escritas para cartaz e separadas por tema: fogo, céu, chão, coletivo, luta, ciência, cidade, corpo, tremor, tempo, micélio, noite e rua. Não são letra do EP, e o app avisa isso.
- **Gerador** (`dados/gerador.js`): monta frases com cinco moldes de chamada e resposta (contraste, condicional, "não é… é…", laudo e imperativo). As listas foram escritas para combinar entre si. A frase gerada sai marcada como "gerada".

Para pôr ou tirar frases, edite `dados/frases.js`. Cada linha é `F('texto / com quebra', faixa ou null, 'temas')`.

## Gravuras (75, em domínio público)
No cartaz o crédito é simples: autor, obra e ano. As imagens vêm de livros digitalizados do Project Gutenberg, baixados pelo espelho GITenberg no GitHub.

| Autor | Obra | Ano | Gravuras | Fonte |
|---|---|---|---|---|
| William Hamilton | Observations on Mount Vesuvius, Mount Etna, and other Volcanos | 1774 | 4 | https://www.gutenberg.org/ebooks/35433 |
| Étienne Léopold Trouvelot | The Trouvelot Astronomical Drawings | 1882 | 12 | https://www.gutenberg.org/ebooks/68394 |
| Gustave Doré | Inferno (A Divina Comédia) | 1861 | 9 | https://www.gutenberg.org/ebooks/8789 |
| Gustave Doré | A Bíblia ilustrada | 1866 | 4 | https://www.gutenberg.org/ebooks/8701 e /8702 |
| William Blake | Ilustrações para O Paraíso Perdido | 1808 | 2 | https://www.gutenberg.org/ebooks/64374 |
| William Blake | Aquarelas da Bíblia | c. 1800–1805 | 5 | https://www.gutenberg.org/ebooks/64374 |
| Gustave Doré e Albert Robida | Three Good Giants | 1887 | 3 | https://www.gutenberg.org/ebooks/59235 |
| J. J. Grandville | Les fleurs animées | 1847 | 6 | https://www.gutenberg.org/ebooks/54972 |
| John Casey | Os seis primeiros livros dos Elementos de Euclides | 1885 | 6 | https://www.gutenberg.org/ebooks/21076 |
| Robert Hooke | Micrographia | 1665 | 10 | https://www.gutenberg.org/ebooks/15491 |
| John W. Judd | Volcanoes: What They Are and What They Teach | 1881 | 8 | https://www.gutenberg.org/ebooks/67873 |
| John Milne | Earthquakes and Other Earth Movements | 1886 | 6 | https://www.gutenberg.org/ebooks/60007 |

Notas honestas:
- O Public Domain Image Archive não abre a partir do ambiente onde o app foi montado. Por isso o acervo próprio veio do Gutenberg. Imagens de lá (ou de outro acervo) entram pelo botão de importar.
- Blake: o livro de 1925 não data os desenhos. "1808" é a série de O Paraíso Perdido do museu de Boston; as aquarelas da Bíblia estão como "c. 1800–1805", data aproximada.
- Judd: a cópia digitalizada é a 6ª edição; o ano no crédito (1881) é o da primeira. Hamilton: 1774 é a edição digitalizada.
- Three Good Giants credita Doré e Robida juntos, sem dizer quem fez cada gravura.

## O que sai
- **PNG**: 300 dpi, papel branco ou creme. A4 tem 2480 × 3508 px e A3 tem 3508 × 4961 px. No celular, o A3 sai em 260 dpi para caber na memória.
- **PDF**: a imagem vai sem perda, e os textos pequenos e o QR saem em vetor, nítidos em qualquer tamanho. O papel é branco ou o da paleta. No cyberpunk o PDF leva só a imagem, já com o brilho.
- **Cor**: a paleta escolhida, com desregistro e textura de tinta (ou brilho e varredura, no cyberpunk).
- **P&B**: tem desenho próprio, de gravura e xerox, pronto para a impressora de casa. O que seria magma vira um gesto em preto, conforme a estética: faixas invertidas (preto com letra branca), letras só no contorno, verso com sombra sólida separada por um filete branco, listras largas, varredura horizontal ou retícula grossa (pontos, linhas ou pontilhado, sorteada por cartaz). As gravuras ganham mais contraste e retícula mais grossa, para não virarem cinza.
- O A3 é o mesmo desenho do A4 ampliado. As margens têm 8 mm; imprima em tamanho real (100%).

## Arquivos
```
index.html, estilo.css, app.js      interface
motor/        folha (tintas, luz e composição), paletas (as cores), tipo (texto em contorno),
              tratamentos (retículas, xerox, pixel), comum (cabeçalho, rodapé, QR, créditos),
              estilos_a/estilos_b/estilos_c (as onze estéticas), compositor (escolhe gravura, estética e cor),
              exporta (PNG e PDF)
dados/        frases.js (banco), gerador.js (frases novas), acervo.js (fichas das gravuras)
acervo/       gravuras tratadas em cinza (+ miniaturas em acervo/mini)
fontes/       Anton, Archivo Narrow, Big Shoulders, IBM Plex Mono, Silkscreen, Pixelify Sans (OFL)
vendor/       opentype.js, fflate, qrcode-generator (MIT)
ferramentas/  prepara_acervo.py e gut.py (refazem o acervo), teste.html (teste do motor)
sw.js, manifest.webmanifest, icones/  para funcionar como app no celular e sem internet
```

## Atualizar pelo navegador
Abra a pasta `fundicao` no GitHub, depois **Add file → Upload files**, arraste o arquivo novo (por exemplo `dados/frases.js`) e clique em **Commit changes**. O site se atualiza em alguns minutos. O app guarda uma cópia para uso sem internet; se a versão nova não aparecer, feche e abra de novo.

## Licenças
- Gravuras: domínio público.
- Fontes: SIL Open Font License (ver `fontes/LICENCA-OFL.txt`).
- Bibliotecas: MIT (ver `vendor/LICENCAS.txt`).
