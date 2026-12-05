# Construye la versión web en un solo archivo (CSS, JS e imágenes en línea) -> web/index.html
import base64, re, os
s = open('src/index.html').read()
css = open('src/styles.css').read(); cfg = open('src/config.js').read(); app = open('src/app.js').read()
for f in os.listdir('src/img'):
    path = os.path.join('src/img', f)
    if not os.path.isfile(path) or not f.lower().endswith(('.jpg', '.jpeg', '.png', '.webp')): continue
    b = base64.b64encode(open(path, 'rb').read()).decode()
    mime = 'image/jpeg' if f.lower().endswith(('.jpg','.jpeg')) else ('image/png' if f.lower().endswith('.png') else 'image/webp')
    cfg = cfg.replace("'img/" + f + "'", "'data:" + mime + ";base64," + b + "'")
fav = 'data:image/svg+xml;base64,' + base64.b64encode(open('src/favicon.svg', 'rb').read()).decode()
s = s.replace('<link rel="icon" href="favicon.svg">', '<link rel="icon" href="' + fav + '">')
s = s.replace('src="favicon.svg"', 'src="' + fav + '"')
s = s.replace('<link rel="stylesheet" href="styles.css">', '<style>' + css + '</style>')
s = s.replace('<script src="config.js"></script>\n<script src="local.js"></script>\n<script src="app.js"></script>', '<script>' + cfg + '\nwindow.LOCAL_SIMS=null;</script>\n<script>' + app + '</script>')
assert 'src="app.js"' not in s and 'styles.css' not in s
os.makedirs('web', exist_ok=True); open('web/index.html', 'w').write(s); print(len(s))
