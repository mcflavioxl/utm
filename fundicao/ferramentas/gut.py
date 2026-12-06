"""Ferramentas para ler livros ilustrados do Project Gutenberg espelhados no GitHub (GITenberg)."""
import subprocess, os, re, sys, json, html, urllib.request
BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fontes')
RAW = 'https://raw.githubusercontent.com/GITenberg/{repo}/master/{path}'
def clone(repo):
    d = os.path.join(BASE, 'r' + repo.split('_')[-1])
    if not os.path.isdir(d):
        subprocess.run(['git', 'clone', '-q', '--depth', '1', '--filter=blob:none', '--no-checkout',
                        f'https://github.com/GITenberg/{repo}', d], check=True, capture_output=True, timeout=180)
    return d
def arquivos(repo):
    d = clone(repo)
    out = subprocess.run(['git', '-C', d, 'ls-tree', '-r', '--name-only', 'HEAD'], capture_output=True, text=True, timeout=120).stdout
    return out.split('\n')
def baixa(repo, path, destino=None):
    destino = destino or os.path.join(BASE, 'img', repo.split('_')[-1] + '_' + path.replace('/', '_'))
    os.makedirs(os.path.dirname(destino), exist_ok=True)
    if not os.path.exists(destino):
        url = RAW.format(repo=repo, path=urllib.request.quote(path))
        data = urllib.request.urlopen(url, timeout=120).read()
        open(destino, 'wb').write(data)
    return destino
def html_principal(repo):
    fs = [f for f in arquivos(repo) if re.search(r'-h/.*\.html?$', f)] or [f for f in arquivos(repo) if f.endswith(('.htm', '.html'))]
    fs.sort(key=len)
    return fs[0] if fs else None
def imagens_com_legenda(repo):
    hp = html_principal(repo)
    txt = open(baixa(repo, hp), encoding='utf-8', errors='replace').read()
    pasta = os.path.dirname(hp)
    res = []
    for m in re.finditer(r'<img[^>]*?src="([^"]+)"[^>]*>', txt, re.I):
        src = m.group(1); tag = m.group(0)
        alt = re.search(r'alt="([^"]*)"', tag); alt = html.unescape(alt.group(1)) if alt else ''
        depois = re.sub(r'<[^>]+>', ' ', txt[m.end():m.end() + 600]); depois = html.unescape(re.sub(r'\s+', ' ', depois)).strip()[:160]
        antes = txt[max(0, m.start() - 300):m.start()]
        link = re.findall(r'<a[^>]*href="([^"]+\.(?:jpe?g|png|gif))"', antes, re.I)
        res.append(dict(src=os.path.normpath(os.path.join(pasta, src)), alt=alt, depois=depois, full=os.path.normpath(os.path.join(pasta, link[-1])) if link else ''))
    return hp, res
if __name__ == '__main__':
    repo = sys.argv[1]
    hp, imgs = imagens_com_legenda(repo)
    print('HTML:', hp, '| imagens:', len(imgs))
    for i, im in enumerate(imgs[:int(sys.argv[2]) if len(sys.argv) > 2 else 400]):
        print(f"{i:3d} {im['src']} {('FULL='+im['full']) if im['full'] else ''} | alt={im['alt'][:70]!r} | {im['depois'][:90]!r}")
