"""Prepara o acervo do FUNDIÇÃO.EXE.

Lê as gravuras baixadas do Project Gutenberg (espelho GITenberg, ver gut.py), recorta legendas e margens,
converte para cinza, grava acervo/<id>.jpg + acervo/mini/<id>.jpg e escreve dados/acervo.js.

Uso: python3 prepara_acervo.py <pasta_com_as_imagens_baixadas>
"""
import os, sys, json
import numpy as np
import cv2
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
ORIG = sys.argv[1] if len(sys.argv) > 1 else os.path.expanduser('~/fundicao/fontes/img')

# ---- obras (crédito simples: autor, obra, ano) ----
OBRAS = {
    'hamilton': ('William Hamilton', 'Observations on Mount Vesuvius', '1774', 35433),
    'trouvelot': ('Étienne Léopold Trouvelot', 'The Trouvelot Astronomical Drawings', '1882', 68394),
    'inferno': ('Gustave Doré', 'Inferno (A Divina Comédia)', '1861', 8789),
    'biblia': ('Gustave Doré', 'A Bíblia ilustrada', '1866', 8701),
    'blake_pl': ('William Blake', 'Ilustrações para O Paraíso Perdido', '1808', 64374),
    'blake_bib': ('William Blake', 'Aquarelas da Bíblia', 'c. 1800–1805', 64374),
    'gigantes': ('Gustave Doré e Albert Robida', 'Three Good Giants', '1887', 59235),
    'grandville': ('J. J. Grandville', 'Les fleurs animées', '1847', 54972),
    'euclides': ('John Casey', 'Os seis primeiros livros dos Elementos de Euclides', '1885', 21076),
    'hooke': ('Robert Hooke', 'Micrographia', '1665', 15491),
    'judd': ('John W. Judd', 'Volcanoes: What They Are and What They Teach', '1881', 67873),
    'milne': ('John Milne', 'Earthquakes and Other Earth Movements', '1886', 60007),
}

# id, obra, arquivo, título (pt), tipo, temas, recorte, extras
# tipo: vulcao ceu figura multidao micro diagrama instrumento flor ruina paisagem
# temas: fogo cosmos chao coletivo luta ciencia cidade corpo sismo tempo natureza noite
# recorte: None | 'bloco' (maior mancha: tira legenda e números) | 'apara' (corta margem branca) | (x0,y0,x1,y1) em fração
H = '35433_35433-h_images_plate%d.jpg'
T = '68394_68394-h_images_figure%02d.jpg'
I = '8789_8789-h_images_%s.jpg'
B = '64374_64374-h_images_ill_%03d.jpg'
G = '54972_54972-h_images_x-fleur-%d.jpg'
K = '15491_15491-h_images_scheme-%02d.png'
J = '67873_67873-h_images_%s.png'
M = '60007_60007-h_images_%s.jpg'
D1 = '8701_8701-h_images_%s.jpg'
D2 = '8702_8702-h_images_%s.jpg'
E = '21076_21076-h_images_%s.png'
GG = '59235_59235-h_images_%s.jpg'

LISTA = [
    ('hamilton-portici', 'hamilton', H % 1, 'Erupção do Vesúvio em 1767, vista de Portici', 'vulcao', 'fogo noite chao', 'bloco', {}),
    ('hamilton-torre', 'hamilton', H % 2, 'A grande erupção do Vesúvio em 1767', 'vulcao', 'fogo noite luta', 'bloco', {}),
    ('hamilton-etna', 'hamilton', H % 4, 'O Etna visto de Taormina', 'paisagem', 'chao fogo natureza', 'bloco', {}),
    ('hamilton-stromboli', 'hamilton', H % 5, 'Stromboli, nas ilhas Lípari', 'vulcao', 'fogo chao', 'bloco', {}),

    ('trouvelot-manchas', 'trouvelot', T % 1, 'Grupo de manchas solares', 'ceu', 'cosmos fogo', None, {}),
    ('trouvelot-protuberancias', 'trouvelot', T % 2, 'Protuberâncias solares', 'ceu', 'cosmos fogo', None, {'canal': 'r'}),
    ('trouvelot-eclipse', 'trouvelot', T % 3, 'Eclipse total do Sol', 'ceu', 'cosmos noite tempo', None, {}),
    ('trouvelot-aurora', 'trouvelot', T % 4, 'Aurora boreal', 'ceu', 'cosmos noite natureza', None, {}),
    ('trouvelot-marte', 'trouvelot', T % 8, 'O planeta Marte', 'ceu', 'cosmos', None, {}),
    ('trouvelot-jupiter', 'trouvelot', T % 9, 'O planeta Júpiter', 'ceu', 'cosmos', None, {}),
    ('trouvelot-saturno', 'trouvelot', T % 10, 'O planeta Saturno', 'ceu', 'cosmos', None, {}),
    ('trouvelot-cometa', 'trouvelot', T % 11, 'O grande cometa de 1881', 'ceu', 'cosmos noite tempo', None, {}),
    ('trouvelot-meteoros', 'trouvelot', T % 12, 'Os meteoros de novembro', 'ceu', 'cosmos noite fogo', None, {}),
    ('trouvelot-via-lactea', 'trouvelot', T % 13, 'Parte da Via Láctea', 'ceu', 'cosmos noite coletivo', None, {}),
    ('trouvelot-hercules', 'trouvelot', T % 14, 'Aglomerado de estrelas em Hércules', 'ceu', 'cosmos coletivo', None, {}),
    ('trouvelot-orion', 'trouvelot', T % 15, 'A grande nebulosa de Órion', 'ceu', 'cosmos noite', None, {}),

    ('inferno-03', 'inferno', I % '03-035', 'Inferno, canto III: as almas no Aqueronte', 'multidao', 'coletivo luta', 'bloco', {}),
    ('inferno-14', 'inferno', I % '14-147', 'Inferno, canto XIV: a chuva de fogo', 'multidao', 'fogo coletivo', 'bloco', {}),
    ('inferno-17', 'inferno', I % '17-171', 'Inferno, canto XVII: Gerião', 'figura', 'noite luta', 'bloco', {}),
    ('inferno-21', 'inferno', I % '21-201', 'Inferno, canto XXI', 'figura', 'luta', 'bloco', {}),
    ('inferno-22', 'inferno', I % '22-215', 'Inferno, canto XXII', 'figura', 'luta noite', 'bloco', {}),
    ('inferno-25', 'inferno', I % '25-239', 'Inferno, canto XXV', 'figura', 'corpo luta', 'bloco', {}),
    ('inferno-31a', 'inferno', I % '31-291', 'Inferno, canto XXXI: o gigante', 'figura', 'luta corpo', 'bloco', {}),
    ('inferno-31b', 'inferno', I % '31-293', 'Inferno, canto XXXI: os gigantes', 'figura', 'luta coletivo', 'bloco', {}),
    ('inferno-34', 'inferno', I % '34-323', 'Inferno, canto XXXIV', 'figura', 'noite', 'bloco', {}),

    ('biblia-diluvio', 'biblia', D1 % '004', 'O dilúvio', 'multidao', 'luta natureza coletivo', 'bloco', {}),
    ('biblia-babel', 'biblia', D1 % '006', 'A confusão das línguas', 'multidao', 'cidade coletivo', 'bloco', {}),
    ('biblia-lo', 'biblia', D1 % '008', 'A fuga de Ló', 'paisagem', 'fogo noite', 'bloco', {}),
    ('biblia-josue', 'biblia', D2 % '020', 'Josué detém o Sol', 'multidao', 'luta cosmos coletivo', 'bloco', {}),

    ('blake-anjos-rebeldes', 'blake_pl', B % 5, 'A queda dos anjos rebeldes', 'figura', 'luta cosmos', 'bloco', {}),
    ('blake-promessa', 'blake_pl', B % 1, 'A promessa da redenção', 'figura', 'cosmos', 'bloco', {}),
    ('blake-davi', 'blake_bib', B % 19, 'Davi e Golias', 'figura', 'luta corpo', 'bloco', {}),
    ('blake-babilonia', 'blake_bib', B % 20, 'O rei da Babilônia no inferno', 'figura', 'luta fogo', 'bloco', {}),
    ('blake-ezequiel', 'blake_bib', B % 21, 'A visão de Ezequiel', 'figura', 'cosmos', 'bloco', {}),
    ('blake-anjo', 'blake_bib', B % 26, 'O anjo do Apocalipse', 'figura', 'cosmos luta fogo', 'bloco', {}),
    ('blake-dragao', 'blake_bib', B % 27, 'O anjo prendendo o dragão', 'figura', 'luta', 'bloco', {}),

    ('gigante-moinhos', 'gigantes', GG % '132', 'O gigante engolidor de moinhos', 'figura', 'luta corpo', None, {}),
    ('gigante-cidade', 'gigantes', GG % 'a', 'Gigante sobre a cidade', 'figura', 'cidade luta', 'apara', {}),
    ('gigante-noite', 'gigantes', GG % 'g', 'Gigante entre o povo', 'figura', 'coletivo noite', 'apara', {}),

    ('grandville-soleil', 'grandville', G % 20, 'Soleil (girassol)', 'flor', 'natureza fogo', 'bloco', {}),
    ('grandville-chardon', 'grandville', G % 24, 'Chardon (cardo)', 'flor', 'natureza luta', 'bloco', {}),
    ('grandville-capucine', 'grandville', G % 26, 'Capucine (capuchinha)', 'flor', 'natureza', 'bloco', {}),
    ('grandville-belle-de-nuit', 'grandville', G % 16, 'Belle de nuit (bonina)', 'flor', 'natureza noite', 'bloco', {}),
    ('grandville-tabac', 'grandville', G % 4, 'Tabac (tabaco)', 'flor', 'natureza fogo', 'bloco', {}),
    ('grandville-immortelle', 'grandville', G % 14, 'Immortelle (sempre-viva)', 'flor', 'natureza tempo', 'bloco', {}),

    ('euclides-i1', 'euclides', E % 'f012', 'Proposição I.1', 'diagrama', 'ciencia', 'apara', {}),
    ('euclides-circulos', 'euclides', E % 'f013', 'Círculos (Livro I)', 'diagrama', 'ciencia', 'apara', {}),
    ('euclides-triangulo', 'euclides', E % 'f024', 'Triângulo (Livro I)', 'diagrama', 'ciencia', 'apara', {}),
    ('euclides-reta', 'euclides', E % 'f039', 'Construção com círculos', 'diagrama', 'ciencia', 'apara', {}),
    ('euclides-tangente', 'euclides', E % 'f150', 'Tangentes ao círculo', 'diagrama', 'ciencia', 'apara', {}),
    ('euclides-raios', 'euclides', E % 'f250', 'Círculo e raios', 'diagrama', 'ciencia cosmos', 'apara', {}),

    ('hooke-microscopio', 'hooke', K % 1, 'O microscópio de Hooke', 'instrumento', 'ciencia', 'apara', {}),
    ('hooke-agulha', 'hooke', K % 2, 'A ponta de uma agulha e o fio de uma navalha', 'micro', 'ciencia', 'apara', {}),
    ('hooke-cortica', 'hooke', K % 11, 'Os poros da cortiça', 'micro', 'ciencia natureza coletivo', 'apara', {}),
    ('hooke-bolor', 'hooke', K % 12, 'Bolor azul e cogumelos', 'micro', 'natureza coletivo chao', 'apara', {}),
    ('hooke-mosca', 'hooke', K % 24, 'A cabeça de uma mosca', 'micro', 'corpo ciencia', 'apara', {}),
    ('hooke-formiga', 'hooke', K % 32, 'Uma formiga', 'micro', 'coletivo luta corpo', 'apara', {}),
    ('hooke-pulga', 'hooke', K % 34, 'Uma pulga', 'micro', 'corpo ciencia', 'apara', {}),
    ('hooke-piolho', 'hooke', K % 35, 'Um piolho', 'micro', 'corpo ciencia', 'apara', {}),
    ('hooke-acaros', 'hooke', K % 36, 'Ácaros (prancha XXXVI)', 'micro', 'corpo noite', 'apara', {}),
    ('hooke-lua', 'hooke', K % 38, 'A Lua e as estrelas fixas', 'ceu', 'cosmos ciencia', 'apara', {}),

    ('judd-rochas', 'judd', J % 'frontispiece', 'Lâminas de rochas ígneas ao microscópio', 'micro', 'fogo chao ciencia', 'apara', {}),
    ('judd-stromboli', 'judd', J % 'fig04', 'As crateras do Stromboli em erupção', 'vulcao', 'fogo luta', 'apara', {}),
    ('judd-vesuvio', 'judd', J % 'fig05', 'O Vesúvio em erupção, 1872', 'vulcao', 'fogo chao', 'apara', {}),
    ('judd-cristais', 'judd', J % 'fig07', 'Cavidades minúsculas em cristais', 'micro', 'ciencia chao', 'apara', {}),
    ('judd-cascata', 'judd', J % 'fig18', 'Cascata de lava na ilha Bourbon', 'vulcao', 'fogo natureza', 'apara', {}),
    ('judd-corrente', 'judd', J % 'fig22', 'Corrente de lava do Vesúvio, 1858', 'vulcao', 'fogo chao', 'apara', {}),
    ('judd-torre', 'judd', J % 'fig25', 'Lava resfriada sobre um respiradouro (Havaí)', 'vulcao', 'fogo chao tempo', 'apara', {}),
    ('judd-cone', 'judd', J % 'fig37', 'Experimento: como nasce um cone vulcânico', 'diagrama', 'fogo ciencia', 'apara', {}),

    ('milne-sismoscopio', 'milne', M % 'i_p014', 'Sismoscópio chinês de Chôko', 'instrumento', 'sismo ciencia tempo', 'apara', {}),
    ('milne-sismografo', 'milne', M % 'i_p039', 'Sismógrafo com relógio', 'instrumento', 'sismo ciencia tempo', 'apara', {}),
    ('milne-registros', 'milne', M % 'i_p060', 'Registros de um tremor em três estações', 'diagrama', 'sismo ciencia', 'apara', {}),
    ('milne-mare', 'milne', M % 'i_p169', 'Registro do marégrafo de São Francisco', 'diagrama', 'sismo tempo', 'apara', {}),
    ('milne-moinho', 'milne', M % 'i_p116', 'Moinho derrubado por um terremoto (Califórnia, 1868)', 'ruina', 'sismo cidade', 'apara', {}),
    ('milne-curvas', 'milne', M % 'i_p256', 'Curvas de intensidade sísmica', 'diagrama', 'sismo tempo ciencia', 'apara', {}),
]

MAX = 2000


def cinza(caminho, canal):
    im = Image.open(caminho)
    if im.mode == 'P':
        im = im.convert('RGBA')
    if im.mode in ('RGBA', 'LA'):
        fundo = Image.new('RGBA', im.size, (255, 255, 255, 255))
        fundo.alpha_composite(im.convert('RGBA'))
        im = fundo.convert('RGB')
    if canal == 'r' and im.mode == 'RGB':
        return np.asarray(im)[:, :, 0].astype(np.float32)
    return np.asarray(im.convert('L')).astype(np.float32)


def recorta(a, modo):
    h, w = a.shape
    if modo is None:
        return a
    if isinstance(modo, tuple):
        x0, y0, x1, y1 = modo
        return a[int(y0 * h):int(y1 * h), int(x0 * w):int(x1 * w)]
    tinta = (a < 200).astype(np.uint8)
    if modo == 'apara':
        ys, xs = np.nonzero(tinta)
        if len(xs) == 0:
            return a
        p = int(0.02 * max(w, h))
        return a[max(0, ys.min() - p):min(h, ys.max() + p + 1), max(0, xs.min() - p):min(w, xs.max() + p + 1)]
    # 'bloco': a maior mancha contínua (gravura), sem legenda nem números de prancha
    k = max(3, int(0.012 * max(w, h)))
    m = cv2.morphologyEx(tinta * 255, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_RECT, (k, k)))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    if n <= 1:
        return a
    i = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
    x, y, bw, bh = st[i, 0], st[i, 1], st[i, 2], st[i, 3]
    return a[y:y + bh, x:x + bw]


def foco(a):
    s = cv2.resize(a, (64, int(64 * a.shape[0] / a.shape[1])), interpolation=cv2.INTER_AREA)
    gx = cv2.Sobel(s, cv2.CV_32F, 1, 0); gy = cv2.Sobel(s, cv2.CV_32F, 0, 1)
    g = np.hypot(gx, gy) + 1e-3
    ys, xs = np.mgrid[0:s.shape[0], 0:s.shape[1]]
    fx = float((g * xs).sum() / g.sum() / s.shape[1]); fy = float((g * ys).sum() / g.sum() / s.shape[0])
    return [round(min(.75, max(.25, fx)), 3), round(min(.75, max(.25, fy)), 3)]


def main():
    saida = []
    for (id_, obra, arq, titulo, tipo, temas, modo, extra) in LISTA:
        caminho = os.path.join(ORIG, arq)
        a = recorta(cinza(caminho, extra.get('canal')), modo)
        h, w = a.shape
        esc = min(1.0, MAX / max(w, h))
        im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'L')
        if esc < 1:
            im = im.resize((int(w * esc), int(h * esc)), Image.LANCZOS)
        im.save(os.path.join(RAIZ, 'acervo', id_ + '.jpg'), quality=90, optimize=True, progressive=True)
        mini = im.copy(); mini.thumbnail((240, 240), Image.LANCZOS)
        mini.save(os.path.join(RAIZ, 'acervo', 'mini', id_ + '.jpg'), quality=80, optimize=True)
        arr = np.asarray(im).astype(np.float32) / 255
        media = float(arr.mean())
        tinta = float((arr < .5).mean())
        autor, nome, ano, ebook = OBRAS[obra]
        saida.append(dict(id=id_, autor=autor, obra=nome, ano=ano, titulo=titulo, tipo=tipo, temas=temas.split(),
                          w=im.size[0], h=im.size[1], fundo='escuro' if media < .42 else 'claro',
                          tinta=round(tinta, 3), media=round(media, 3), foco=foco(arr), ebook=ebook))
        print(f'{id_:28s} {im.size} media={media:.2f}')
    js = '// Acervo do FUNDIÇÃO.EXE — gravuras em domínio público (Project Gutenberg).\n' \
         '// Gerado por ferramentas/prepara_acervo.py. Crédito no cartaz: autor, obra, ano.\n' \
         'export const ACERVO = ' + json.dumps(saida, ensure_ascii=False, indent=0).replace('\n', '') + ';\n'
    js = js.replace('}, {', '},\n{')
    open(os.path.join(RAIZ, 'dados', 'acervo.js'), 'w', encoding='utf-8').write(js)
    print(len(saida), 'gravuras')


if __name__ == '__main__':
    main()
