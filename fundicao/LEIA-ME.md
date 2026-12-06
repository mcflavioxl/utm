# FUNDIÇÃO.EXE

Gerador automático de cartazes do EP **Underground Tipo Magma** (FLVXL · Coletivo Muntu).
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
| BAIXAR | PNG 300 dpi ou PDF, A4 ou A3, cor ou P&B (ou as duas) |

Abas:
- **FRASE**: escrever a sua (use `/` para quebrar a linha), sortear do banco ou gerar uma nova. A lista filtra por versos do EP, frases novas e tema.
- **ESTÉTICA**: escolher uma das dez estéticas.
- **ARTE**: trocar a gravura (o app escolhe sozinho se você não escolher). Também dá para usar uma imagem sua: você escreve autor, obra e ano, e o crédito entra no cartaz. A imagem importada fica só na sessão aberta, neste aparelho.
- **AJUSTES**: o rodapé (chamada, linha de créditos, assinatura e endereço do QR) e o papel da prévia (branco ou creme).

## As dez estéticas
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
- **PDF**: a imagem vai sem perda, e os textos pequenos e o QR saem em vetor, nítidos em qualquer tamanho. Papel sempre branco.
- **Cor**: preto + magma, como numa risografia (desregistro e textura de tinta).
- **P&B**: o magma vira hachura preta, pronto para a impressora de casa.
- O A3 é o mesmo desenho do A4 ampliado. As margens têm 8 mm; imprima em tamanho real (100%).

## Arquivos
```
index.html, estilo.css, app.js      interface
motor/        folha (tintas e composição), tipo (texto em contorno), tratamentos (retículas, xerox, pixel),
              comum (cabeçalho, rodapé, QR, créditos), estilos_a/estilos_b (as dez estéticas),
              compositor (escolhe gravura e estética), exporta (PNG e PDF)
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
