#!/usr/bin/env python3
"""QA estático de Entrenador. Uso: python scripts/check.py (desde la raíz del repo).
Sale con código 1 si encuentra problemas. Sin dependencias (solo stdlib)."""
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
FAIL = []


def check(cond, msg):
    print(("OK   " if cond else "FALLO") + " " + msg)
    if not cond:
        FAIL.append(msg)


def read(name):
    return (ROOT / name).read_text(encoding="utf-8")


html = read("index.html")
js = read("app.js")
css = read("styles.css")
sw = read("sw.js")

# 1) Equilibrio de símbolos
for name, text in [("app.js", js), ("styles.css", css)]:
    check(text.count("{") == text.count("}"), f"{name}: llaves equilibradas")
    check(text.count("(") == text.count(")"), f"{name}: paréntesis equilibrados")
    check(text.count("[") == text.count("]"), f"{name}: corchetes equilibrados")
check(js.count("`") % 2 == 0, "app.js: comillas invertidas equilibradas")

# 2) IDs usados en JS existen en el HTML o en plantillas JS (generados al renderizar)
used_ids = set(re.findall(r"\$\('#([A-Za-z0-9]+)'", js))
known_ids = set(re.findall(r'id="([A-Za-z0-9]+)"', html)) | set(re.findall(r'id="([A-Za-z0-9]+)"', js))
missing = used_ids - known_ids
check(not missing, f"IDs usados en JS presentes en HTML/plantillas (faltan: {sorted(missing) or 'ninguno'})")

# 2b) Modales abiertos/cerrados por nombre en JS deben existir (el bug de Inicio:
#     closeModal('menuModal') sobre un modal borrado rompía todos los botones).
modal_refs = set(re.findall(r"(?:openModal|closeModal)\('([A-Za-z0-9]+)'\)", js))
missing_modals = sorted(m for m in modal_refs if m not in known_ids)
check(not missing_modals, f"modales referenciados en JS existen (faltan: {missing_modals or 'ninguno'})")
check("menuModal" not in js and "menuModal" not in html, "sin referencias al antiguo menú modal (menuModal)")
check("renderMenuRoot" not in js and "renderMenuSub" not in js, "sin llamadas a funciones del antiguo menú (renderMenu*)")

# 2c) El script de rescate de index.html comprueba una función que debe existir en app.js
rescue_fns = set(re.findall(r"typeof\s+([A-Za-z0-9_]+)\s*===?\s*'function'", html))
rescue_missing = sorted(f for f in rescue_fns if f"function {f}(" not in js)
check(not rescue_missing, f"rescate: funciones comprobadas existen en app.js (faltan: {rescue_missing or 'ninguna'})")

# 3) Toda acción emitida tiene su `case` en handleAction
emitted = set(re.findall(r'data-action="([a-z-]+)"', html)) | set(re.findall(r'data-action="([a-z-]+)"', js))
handled = set(re.findall(r"case '([a-z-]+)':", js))
check(not (emitted - handled), f"acciones sin handler: {sorted(emitted - handled) or 'ninguna'}")
unused = handled - emitted
if unused:
    print("AVISO casos sin uso detectado por regex (puede ser falso positivo):", sorted(unused))

# 4) Manifest válido y con iconos existentes
try:
    man = json.loads(read("manifest.webmanifest"))
    check(bool(man.get("name")), "manifest: nombre presente")
    check(man.get("lang") == "es", "manifest: lang=es")
    for icon in man.get("icons", []):
        check((ROOT / icon.get("src", "")).exists(), f"manifest: icono {icon.get('src')} existe")
except Exception as e:
    check(False, f"manifest: JSON válido ({e})")

# 5) Service worker con caché versionada
check(bool(re.search(r"const\s+CACHE\s*=", sw)), "sw.js: define CACHE versionada")

# 6) Sin recursos externos (la app debe funcionar offline y sin dependencias)
ext_html = re.findall(r'(?:src|href)="(https?://[^"]+)"', html)
ext_css = re.findall(r"url\((https?://[^)]+)\)", css)
check(not ext_html, f"index.html sin recursos externos: {ext_html or 'ninguno'}")
check(not ext_css, f"styles.css sin recursos externos: {ext_css or 'ninguno'}")

# 7) Datos locales y metadatos básicos
check("entrenador_local_v1" in js, "localStorage: clave de datos presente")
check('name="viewport"' in html, "index.html: meta viewport")
check('name="theme-color"' in html, "index.html: meta theme-color")

# 8) Versiones sincronizadas: caché del SW, activos con ?v= y rescate
sw_ver = re.search(r"entrenador-v(\d+)", sw)
asset_vers = set(re.findall(r"\?v=(\d+)", html))
check(bool(sw_ver) and asset_vers == {sw_ver.group(1)},
      f"versiones sincronizadas (sw={sw_ver.group(1) if sw_ver else '?'} activos={sorted(asset_vers)})")

print()
if FAIL:
    print(f"RESULTADO: {len(FAIL)} FALLOS")
    sys.exit(1)
print("RESULTADO: TODO OK")
