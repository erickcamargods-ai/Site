"""Gera as capas de compartilhamento (1200x630) das páginas institucionais
(início, Sobre, Atuação, Artigos, Contato), no mesmo estilo de gerar_capa.js.
Usa o Google Chrome instalado no Mac, sem Node. Textos e cores em capas_paginas.json.
Uso: python3 .ferramentas/gerar_capas_paginas.py [slug]   (sem slug, gera todas)"""
import json, os, re, subprocess, sys, tempfile, base64

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

# Mesmo CSS das capas dos artigos (gerar_capa.js), para as capas ficarem iguais.
CSS = re.search(r'const CSS=`(.*?)`;', open(os.path.join(AQUI, 'gerar_capa.js'), encoding='utf-8').read(), re.S).group(1)
CSS += """
.a.foto{background-color:#2b2420!important;background-repeat:no-repeat!important;background-size:auto 128%!important;background-position:42% 6%!important}
.a.foto::before{display:none}
.rod{display:flex;align-items:center;gap:28px}
.rede{display:inline-flex;align-items:center;gap:10px}
.rede svg{width:22px;height:22px;fill:currentColor}
"""
TIKTOK = re.search(r'<svg viewBox="0 0 24 24"[^>]*>(<path d="[^"]*"/>)</svg>',
                   open(os.path.join(RAIZ, 'contato', 'index.html'), encoding='utf-8').read()).group(1)

def html(c):
    longo = ' longo' if len(re.sub(r'<[^>]+>|&nbsp;', ' ', c['titulo'])) > 34 else ''
    arco = '<div class="a"></div>'
    if c.get('foto'):
        b64 = base64.b64encode(open(os.path.join(RAIZ, c['foto']), 'rb').read()).decode()
        arco = f'<div class="a foto" style="background-image:url(data:image/jpeg;base64,{b64})"></div>'
    rod = '<span>erickcamargo.adv.br</span>'
    if c.get('tiktok'):
        rod += f'<span class="rede"><svg viewBox="0 0 24 24">{TIKTOK}</svg>{c["tiktok"]}</span>'
    return ('<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" '
            'href="https://fonts.googleapis.com/css2?family=Marcellus&family=Hanken+Grotesk:wght@400;500&family=DM+Mono&display=block">'
            f'<style>{CSS}</style></head><body><div class="og {c["cor"]}"><div class="topo">ÉRICK CAMARGO<small>ADVOGADO</small></div>'
            f'<div class="meio"><div class="area">{c["area"]}</div><div class="t{longo}">{c["titulo"]}</div></div>'
            f'<div class="rod">{rod}</div>{arco}</div></body></html>')

lista = json.load(open(os.path.join(AQUI, 'capas_paginas.json'), encoding='utf-8'))
alvo = sys.argv[1] if len(sys.argv) > 1 else None
for c in lista:
    if alvo and c['slug'] != alvo:
        continue
    with tempfile.TemporaryDirectory() as tmp:
        f = os.path.join(tmp, 'capa.html')
        open(f, 'w', encoding='utf-8').write(html(c))
        out = os.path.join(RAIZ, 'assets', 'capas', c['slug'] + '.png')
        subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--window-size=1200,630',
                        '--virtual-time-budget=8000', f'--screenshot={out}', 'file://' + f],
                       check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        print('capa:', out)
