# Copilot Instructions — Entrenador (app de balonmano y deportes)

Lee esto antes de tocar código. Es una app que ya está en producción en GitHub Pages:
https://Sento-7.github.io/entrenador/ (repo `Sento-7/entrenador`, rama `main`).

## Qué es
App móvil en español para un entrenador: pestañas **Sesiones** (plan de hoy con
ejercicios cronometrados y notas), **Ejercicios** (biblioteca por categorías
Calentamiento/Táctico/Físico, con esquemas visuales arrastrables) y **Equipo**
(plantillas por categoría, asistencia, notas por jugador, resumen mensual).
Sin cuenta, sin backend, sin pagos: **todo vive en el teléfono**.

## Tecnología (no cambiar sin pedirlo)
- HTML + CSS + JavaScript **vainilla**, sin build, sin frameworks, sin dependencias.
- Archivos: `index.html` (estructura + modales), `styles.css` (todo el diseño),
  `app.js` (toda la lógica), `sw.js` (service worker), `manifest.webmanifest`, `icon.svg`.
- Herramienta disponible en este PC: Git y GitHub CLI (winget, ámbito usuario;
  refresca el PATH desde el registro si `gh`/`git` no aparecen). No hay Node.

## Datos (lo más delicado)
- Estado único en `localStorage['entrenador_local_v1']`. Esquema:
  `teams[]`, `currentTeamId`, `fixtures[]` (calendario de partidos), `drills[]` (con `board{pieces,arrows}`, `tags`, `positions`, `defRoles`, `video`, `fav`),
  `players[]` (`teamId`, `notes`, `returnDate`), `sessions[]` (`teamId`, `kind`
  entreno/partido, `match{rival,result,called}`, items con minutos/nota),
  `templates[]`, `attendance{sessionId:{playerId:'presente'|'tarde'|'ausente'}}`,
  `meta{lastBackupAt,hbAdded}`, `settings{liveTimer,timerSound,timerVibrate,theme,textSize,boardShapes,installDismissed}`. El giroscopio es interno (sin UI): detecta orientación para el modo horizontal automático de la pizarra y sacudida para deshacer; permiso iOS al abrir la pizarra (`ensureGyroPermission()`).
- **Migraciones obligatorias:** cualquier campo nuevo se añade en
  `migrateState()` con valores por defecto. Nunca rompas datos ya guardados
  en teléfonos reales. Las adiciones únicas a la biblioteca se protegen con
  una marca en `meta` para no resucitar ejercicios borrados por el usuario.
- `seed()` solo corre en la primera instalación.

## Convenciones del código
- UI siempre en **español** (con tildes), móvil primero (ancho máx. 520 px),
  objetivos táctiles ≥ 40 px, inputs de 16 px para evitar zoom en iOS.
- Render por funciones `render*()` llamadas desde `renderAll()`. Eventos por
  delegación con `data-action` en un único `handleAction()`; todo id usado en
  JS debe existir en `index.html`. Escapa texto de usuario con `esc()`.
- Paleta (ojo: los nombres de variables CSS `--blue*` son heredados; en realidad
  es azul de pista `#1d6fb8` + naranja resina `#ff8a3d` + ámbar para favoritos/conos).
  Tema oscuro con la clase `html.dark` (ajuste `theme: auto|claro|oscuro`).
- Esquemas: SVG con `viewBox="0 0 100 68"` (con zoom/`viewBox` dinámico en el
  editor), piezas `{type,x,y,label}` con tipos `jugador|rival|cono|balon`,
  flechas `{x1,y1,x2,y2,kind:paso|desplazamiento|tiro}`, pistas en
  `pitchLines()` (incl. Balonmano), formaciones rápidas de balonmano y modo
  horizontal a pantalla completa (`body.board-landscape`, salir con `exitBoardLandscape()`).
- El cronómetro en vivo respeta `settings.liveTimer` (⚙ en la cabecera).

## Protocolo QA: 10 revisores IA + Copilot (obligatorio en cada release)

Cada actualización pasa por este protocolo antes de publicar:
1. `python scripts/check.py` debe dar **TODO OK** (equilibrio de símbolos, todo
   `$('#id')` existe en HTML/plantillas, toda `data-action` tiene su `case`,
   manifest válido, sin recursos externos). En GitHub lo ejecuta además
   `.github/workflows/qa.yml` (con `node --check app.js`): no publicar con el
   chequeo en rojo.
2. **Copilot actúa como cazador de bugs**: busca errores de lógica, estados
   vacíos, rutas sin handler, problemas de migración con datos antiguos y
   regresiones visuales en claro/oscuro. Lista los fallos por severidad.
3. **10 revisores IA** (sesiones separadas, un rol por revisor) dan su opinión:
   lógica JS y migraciones · UX en iOS · UX en Android · accesibilidad ·
   navegación y menú · dominio de balonmano · datos locales y copias ·
   rendimiento/offline y service worker · formularios y edición ·
   producto (qué falta y qué sobra). Cada revisor entrega: bugs, falta, sobra
   y mejoras rápidas. Solo se aplica lo que coincida en el consenso o sea un
   bug confirmado; se deja constancia en el mensaje de commit.
4. Capturas en navegador de las vistas tocadas (Sesiones/Ejercicios/Equipo,
   pizarra, en vivo, menú) y prueba con datos antiguos migrados.

## Publicar (cada release)
1. Sube `CACHE` en `sw.js` (entrenador-vN) — si no, los móviles instalados
   seguirán viendo la versión antigua desde el caché.
2. `git add -A && git commit && git push origin main` → GitHub Pages despliega solo.
3. Verifica en vivo que el `app.js`/`styles.css` servido contiene tu cambio
   (con `?v=aleatorio` contra la caché del CDN).

## Comprobar antes de publicar
- Equilibrio de llaves/paréntesis y que todo `data-action` emitido tiene su
  `case` en `handleAction()` (los ids nuevos: o están en el HTML o se generan
  dinámicamente en un `render*()`).
- Abrir la app en Edge/Chrome headless y mirar captura: sin errores JS la
  sesión de hoy se renderiza al momento. Ojo: las capturas con
  `scrollIntoView` salen en blanco en headless; mejor capturar vistas completas.
- Servidor local de pruebas: `python -m http.server 8765` en esta carpeta.

## Privacidad
No añadir rastreadores, analítica, fuentes externas ni llamadas a servidores.
La única "salida" de datos es el archivo JSON de copia de seguridad
(exportar/importar/compartir) que el propio usuario descarga.
