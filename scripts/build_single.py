#!/usr/bin/env python3
"""Genera entrenador.html: la app entera en UN solo archivo (CSS/JS/icono inline).
Sirve para compartirla por WhatsApp, USB o correo sin necesidad de enlace.
La versión instalable (PWA) sigue siendo la de GitHub Pages."""
import base64
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
html = (ROOT / "index.html").read_text(encoding="utf-8")
css = (ROOT / "styles.css").read_text(encoding="utf-8")
js = (ROOT / "app.js").read_text(encoding="utf-8")

assert "</script" not in js.lower(), "app.js contiene </script> literal"
assert "</style" not in css.lower(), "styles.css contiene </style> literal"

html = re.sub(r'<link rel="stylesheet" href="styles\.css(?:\?v=\d+)?">',
              lambda m: "<style>\n" + css + "\n</style>", html)
html = re.sub(r'<script src="app\.js(?:\?v=\d+)?"></script>',
              lambda m: "<script>\n" + js + "\n</script>", html)

svg_b64 = base64.b64encode((ROOT / "icon.svg").read_bytes()).decode()
html = html.replace('href="icon.svg"', f'href="data:image/svg+xml;base64,{svg_b64}"')

png_b64 = base64.b64encode((ROOT / "icon-180.png").read_bytes()).decode()
html = html.replace('href="icon-180.png"', f'href="data:image/png;base64,{png_b64}"')

html = re.sub(r'\s*<link rel="manifest"[^>]*>', "", html)

header = "<!-- Entrenador: archivo único para compartir. Ábrelo en el navegador del móvil (mejor desde el enlace de instalación para tenerlo como app). -->\n"
out = ROOT / "entrenador.html"
out.write_text(header + html, encoding="utf-8")
print(f"Generado {out} ({out.stat().st_size // 1024} KB)")
if len(sys.argv) > 1 and sys.argv[1] == "--check":
    assert "renderHome" in out.read_text(encoding="utf-8")
    print("OK: contiene el código de la app")
