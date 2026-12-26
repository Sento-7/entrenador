# ⚡ Entrenador — sesiones, ejercicios y equipo

App móvil para un entrenador deportivo. Diseña sesiones con ejercicios cronometrados,
gestiona tu biblioteca de ejercicios y lleva la asistencia de tu plantilla.

**En español · Sin cuenta · Sin conexión · Sin pagos.** Todo se guarda solo en el
teléfono (`localStorage`): nada sale del dispositivo. Los pendientes (sesión de hoy
sin planificar, asistencia incompleta, jugadores con poca asistencia) se ven dentro
de la propia app.

## Las tres pestañas

- **Sesiones** — El plan de hoy (puedes moverte a otros días con ‹ › o tocando la
  fecha). Línea de tiempo con la hora de cada ejercicio según la hora de inicio,
  duración ajustable con −/+ de 5 en 5 minutos, notas por ejercicio y notas de la
  sesión que se guardan solas. Añade ejercicios desde tu biblioteca, reordena con
  ↑ ↓, duplica el plan para mañana o márcalo como completado.
- **Ejercicios** — Biblioteca por categorías: **Calentamiento**, **Táctico** y
  **Físico**. Busca por nombre, objetivo o material; filtra con las pastillas.
  Toca una tarjeta para ver las instrucciones paso a paso, editarlo o añadirlo
  a la sesión del día. Crea los tuyos con «+ Nuevo» (un paso por línea).
- **Equipo** — Plantilla con dorsal y posición, % de asistencia de cada jugador,
  registro de asistencia por sesión (VINO / TARDE / FALTA, o «Todos presentes»),
  historial por fecha y copia local (exportar/importar un archivo JSON por si
  cambias de teléfono).

En la parte superior de «Sesiones» verás la tarjeta verde de **Pendientes** con
todo lo que falta por hacer hoy.

## Pizarra mejorada y modo horizontal (v20)

- **Modo horizontal** en el editor de esquemas: pantalla completa con controles en columna lateral (intenta bloquear la orientación apaisada en Android); en el resto de navegadores basta girar el móvil.
- **Giroscopio interno**: la app analiza la inclinación del móvil sin mostrarla al usuario y actúa sola: en la pizarra, girar el móvil a horizontal activa el modo apaisado (y al volver a vertical, lo desactiva), y **sacudir** deshace el último movimiento. Si el sensor no da datos (p. ej. webview), el cambio de orientación del sistema activa igualmente el modo horizontal. El modo apaisado es **para toda la app** (clase interna `app-landscape`): sesiones a dos columnas (carga y plan en paralelo), ejercicios en rejilla, equipo en dos columnas y ajustes del modo en vivo; al volver a vertical todo regresa solo. La app se auto-repara si detecta mezcla de versiones en caché (limpia la caché y recarga sola) y el service worker sirve la carcasa **red primero** para que las actualizaciones lleguen al momento. En iPhone pide permiso la primera vez que se abre la pizarra.
- **Zoom** de la pista (🔍− / 🔍+ / ⤢) con el arrastre ajustado a la vista ampliada, y piezas con zona de agarre mayor.
- **Deshacer/rehacer**, **duplicar** pieza, **editar su dorsal** (Nº) y **borrar flechas** tocándolas (se iluminan en rojo al seleccionarlas).
- **Formaciones rápidas de balonmano** (solo en pista de balonmano): Ataque 6, Defensa 6-0, Defensa 5-1 y Contraataque aplican la disposición base para moverla después. **La pista es siempre de balonmano** (40×20, área de 6 m y línea de 9 m): los esquemas guardados de otros deportes se muestran sobre ella. El modo horizontal ya no usa pantalla completa ni bloqueo de orientación del sistema (que giraba de forma rara): es solo la clase interna `board-landscape`, que activa el giroscopio al girar de verdad o el botón manual, con un layout en vertical sensato mientras no giras.
- **Animación de ejecución por ejercicio**: al expandir un ejercicio, su esquema se convierte en una mini-demostración —el balón recorre los pases/tiros (flechas), los jugadores se desplazan por las flechas discontinuas con un fantasma naranja y botecito en las piezas—, con el **material del ejercicio en pastillas con icono** (balones, conos, petos, portería…). Los ejercicios sin esquema guardado reciben uno automático de ejemplo según su categoría. Se desactiva con `prefers-reduced-motion` del sistema. Al abrir un ejercicio, la demo aparece **la primera** (sin pulsar ningún botón extra) y la tarjeta se coloca sola en pantalla; después van material, pasos y adaptación.

## Menú principal (v15)

- Botón **☰** en la cabecera: hoja con el equipo y nivel actuales, accesos a las tres pestañas, **acciones rápidas** (nueva sesión, generar sesión, pizarra rápida, registro de partido, exportar copia, ajustes) y **saltos directos** a cada sección de *Sesiones* y *Equipo* (carga, plan, plantillas, asistencia, plantilla, meses, partidos, estadísticas, copia), para navegar la app sin hacer scroll infinito. Desde la v17 es una **pantalla completa que se abre al instante (sin deslizar)** con palabras cortas —*Hoy, Ejercicios, Equipo, Asistencia, Nueva, Generar, Pizarra, Partido, Copia, Ajustes, Semana, Objetivo, Plantillas, Jugadores, Mes, Datos*— y todo visible sin hacer scroll en el menú. Desde la v19 el menú es **de dos niveles**: al pulsar *Hoy*, *Ejercicios* o *Equipo* se abre su submenú (con botón «‹ Volver») con las secciones y filtros de esa parte —pulsar una cosa te mete en otra—; las acciones rápidas se mantienen en la raíz. Desde la v32 el menú ya no es un botón aparte: la app abre en la **página de Inicio** 🏠 (cuarta pestaña), que hace de menú principal con saludo, resumen de hoy, pendientes, objetivo y todos los accesos; la cabecera queda solo con la fecha.

## Objetivos por partido y niveles (v14)

- **Plan de objetivos por equipo** (*Sesiones*, tarjeta 🎯): elige el foco para el próximo partido (defensa colectiva, contraataque, tiro exterior, portero, posesión, pivote, extremos o forma física) y la app recomienda ejercicios concretos, sugiere qué trabajar **en el partido** (condiciones del partido de preparación) y permite añadir los recomendados a la sesión del día o crear el partido de preparación en el calendario. Muestra el progreso (sesiones y ejercicios del objetivo ya usados) y avisa cuando el partido se acerca.
- **Niveles por edad**: Prebenjamín, Benjamín, Alevín, Infantil, Cadete, Juvenil y Senior, cada uno con balón, formato de juego, duración de sesión, factor de duración e intensidad máxima. Cada equipo tiene su nivel (*Equipo → Personalizar equipo*, y selector al crear equipos). Cada ejercicio muestra su **adaptación al nivel del equipo actual** (duración y consignas), los de balonmano traen niveles mínimos recomendados, y el **generador de sesiones** filtra y escala duraciones según el nivel.

## Diseño «pista y resina» (v18, por GPT-5.6)

- Nueva paleta elegida para balonmano: **azul de las líneas de la pista** (#1d6fb8, con marino profundo #081c36) + **naranja resina** (#ff8a3d) de acento, sobre fondos claros azulados. Las variables CSS conservan sus nombres históricos (`--blue*`, `--accent`).
- **Ilustraciones de fondo** solo con CSS/SVG inline: arcos del área de 6 m y línea discontinua de 9 m en la cabecera, círculo central y línea central tenues recorriendo el fondo de la app, arco en la tarjeta de pendientes y de sesión, arcos en el modo en vivo y en las ventanas modales. Todo sutil, legible en claro y oscuro, y desactivado en la hoja imprimible.
- Icono de la app renovado: balón de balonmano (pentágono naranja y aro discontinuo) sobre degradado azul marino.

## Estilo balonmano (v13)

- La interfaz adopta motivos de pista de balonmano: balón con pentágono y costuras como icono en las categorías de ejercicios, logo de la app convertido en un balón de balonmano, arco de 9 m discontinuo en la cabecera y en el subrayado de títulos, arcos de área tenues en el modo en vivo, y el emoji ⚽ sustituido por 🤾 en partidos.

## Personalización de equipo (v12)

- **Logo por equipo**: sube una imagen desde *Equipo → Personalizar equipo*; se reduce y se guarda **solo en el teléfono**. Se muestra en la cabecera, en la tarjeta de la sesión y en las hojas imprimibles.
- **Colores de camiseta**: color de jugadores, color de franja/detalle y color de portero, con estilo (lisa, franja vertical/horizontal, banda diagonal o dos mitades). Los dorsales de plantilla, asistencia, convocatoria, marcador en vivo y registro posterior se tiñen según el puesto (el portero usa su color propio), y las piezas de jugador de los esquemas usan el color principal del equipo.

## Pulido de interfaz (v11)

- Acento voltio bajo la cabecera, tarjetas de ejercicio de la sesión con borde de color por categoría, navegación inferior con pastilla activa, asa superior en las ventanas modales, fondo con textura sutil de puntos, foco visible accesible y respeto a «reducir el movimiento» del sistema.

## Novedades (v9, pack «día de partido pro»)

- **Portero propio en vivo**: paradas y encajados por portero, con % de paradas en su ficha y en el panel de temporada.
- **Reloj de partido por periodos**: 1ª parte / descanso / 2ª parte con cuenta atrás, pitido al acabar y resultado al descanso guardado.
- **📋 Registro posterior sin hora**: para partidos no apuntados en el momento — marcador y totales por jugador (goles, fallos, pérdidas, 7m forzados, exclusiones, portero) sin cronología, que se suman a lo anotado en vivo.
- **Notas rápidas con marca de tiempo** en el modo en vivo (periodo y minuto, o ejercicio y tiempo).
- **Panel de estadísticas de la temporada**: goleadores, precisión, porteros y «a corregir» (pérdidas) por equipo.
- **Intervalos trabajo/descanso**: series × descanso por ejercicio en el cronómetro en vivo.
- **Checklist de sesión** (botiquín, balones, petos…) que también sale en la hoja imprimible.
- **Partido completo**: hora, lugar y nota de scouting en el calendario, con mensaje de convocatoria para compartir; informes imprimibles por jugador.
- **Jugador**: mano buena y fecha de nacimiento (edad en la ficha y aviso de cumpleaños).
- **Accesibilidad**: tamaño de texto grande y formas además de colores en los esquemas (⚙ Ajustes), y aviso para instalar la app en el móvil.

## Novedades (v6)

- **Marcador en vivo (partidos)** — En modo en vivo de un partido: marcador, goles y fallos por jugador, exclusiones de 2' con cuenta atrás, pérdidas de balón, 7 metros forzados, **asistencias y robos de balón**, paradas del portero rival y **registro de lanzamientos**: eliges lanzador y golpe (apoyo, suspensión, rosca, cadera, 7 m) y tocas en la pista dónde se lanza; queda marcado en verde/rojo/ámbar. Las estadísticas del jugador (goles, fallos, precisión) se suman en su ficha. **Flujo rápido (v40)**: las filas de jugador ya no llevan botones: eliges la acción en la barra («¿Qué ha pasado?» — Gol, Fallo, Pérdida, Robo, Asist. +, 7m +, 2′ excl.) y tocas al jugador; se repite el toque en la acción para cancelar. Sin acción elegida, tocar un jugador lo marca como lanzador (fila con borde naranja) para lanzar desde la pista. Las correcciones «− Robo»/«− Asist.» solo aparecen cuando el contador es mayor que 0.
- **Flechas en el editor de esquemas** — Modos **pase** (azul **punteada** con puntos redondos: viaja el balón), **desplazamiento** (oscura de guiones largos: corre el jugador) y **tiro** (ámbar continua): tocas origen y destino. Incluye los esquemas de ejemplo. El balón se dibuja más grande y siempre por encima de las demás piezas, para poder agarrarlo y moverlo aunque esté junto a un jugador.
- **Pizarra rápida** — Botón ✏️ en *Sesiones* para dibujar una jugada sin relacionarla con ningún ejercicio. La hoja del editor aprovecha casi todo el ancho (v40) y en horizontal la pista llena el alto disponible (ayuda en pastilla sobre la esquina de la pista y «Guardar esquema» en la columna de controles).
- **Filtros por puesto y defensa en Ejercicios** — Por puesto (portero, extremo, lateral, central, pivote) y por función defensiva (**avanzado, de dos, de tres, de último**), además de las etiquetas y el filtro de material.
- **Generador de sesiones** — Duración, foco (equilibrada/táctica/física/porteros) y material disponible: monta el plan con ejercicios de tu biblioteca.
- **Calendario de partidos** — Próximos rivales con aviso de «partido en 3 días», resultados y goles a favor/en contra en el resumen mensual.
- **Compartir ejercicios** — Exporta/importa solo la biblioteca (sin tocar el resto de tus datos).
- **Resumen por WhatsApp** — Texto del mes (asistencia, minutos y goles por jugador) listo para compartir/copiar.

## Novedades (v3)

- **Cronómetro en vivo** — Botón «▶ Entrenar ahora» en la sesión: cuenta atrás por ejercicio a pantalla completa, avance automático, vibración/pitido al terminar cada bloque y lista para saltar de ejercicio. Se activa/desactiva en **⚙ Ajustes** (también sonido, vibración y tema claro/oscuro/automático).
- **Ficha de jugador completa** — Minutos entrenados (total y del mes), racha de asistencia y fecha prevista de vuelta de lesión (con aviso en *Pendientes*).
- **Imprimir / compartir** — Hoja de sesión imprimible (plan + casillas de asistencia) y copia de seguridad compartible por WhatsApp/mensajería.
- **Ejercicios con etiquetas, material y vídeo** — Etiquetas buscables, filtro «solo con este material» y enlace opcional a un vídeo de ejemplo.
- **Carga semanal y vista de semana** — Minutos totales y % de intensidad alta de la semana por equipo, con semáforo de días.
- **Partidos y convocatoria** — Sesión de tipo *Partido* (rival y resultado) con lista de convocados; la asistencia solo se marca a ellos.
- **Dictado por voz** de las notas de sesión (botón 🎤, según navegador) y **atajos desde el icono** de la app instalada.

- **Biblioteca de balonmano** — 22 ejercicios específicos nuevos (7 de calentamiento, 8 tácticos y 7 físicos), todos con esquema en pista de balonmano (40×20, área de 6 m y línea de 9 m) y etiqueta «balonmano». En instalaciones ya existentes se añaden una sola vez sin duplicar.

## Novedades (v2)

- **Copia de seguridad reforzada** — En *Equipo*: exporta/importa un archivo JSON con todo (ejercicios, equipos, sesiones y asistencia). La app recuerda tu última copia y te avisa si nunca la has hecho. Importar muestra un resumen antes de restaurar.
- **Duplicar y plantillas** — Copia la sesión de cualquier día a hoy, cópiala a otra fecha, duplícala para mañana o guárdala como **plantilla** de tu equipo para reutilizarla cada semana.
- **Editor de esquemas** — Cada ejercicio puede tener un dibujo: elige pista (**Fútbol, Fútbol sala, Baloncesto o Voleibol**), añade jugadores, rivales, conos y balón, y **arrástralos con el dedo**. Incluye deshacer y borrar piezas. Los 9 ejercicios de ejemplo ya traen esquema.
- **Varios equipos** — Plantilla, sesiones y asistencia **separadas por equipo/categoría** (selector arriba; crea Infantil, Cadete, Juvenil…). La biblioteca de ejercicios es común.
- **Notas por jugador y resumen mensual** — Lesiones y observaciones en la ficha de cada jugador, su % total y del mes, y un resumen de asistencia por mes en *Equipo*.
- **Favoritos en Ejercicios** — Estrella ★ en cada ejercicio y filtro «★ Favoritos», además del buscador.

## Cómo usarla en tu teléfono

1. En el ordenador, entra en esta carpeta y ejecuta:
   `python -m http.server 8000`
2. En el móvil (misma Wi-Fi), abre `http://<IP-del-ordenador>:8000`.
3. En el navegador del móvil: «Añadir a pantalla de inicio» / «Instalar app».
   A partir de ahí funciona sin internet, como cualquier app.

También puedes abrir `index.html` directamente en el navegador del ordenador
para probar. Para guardarla en tu propio alojamiento, basta subir esta carpeta
tal cual: son archivos estáticos, sin build ni dependencias.

## Novedades (v42) — Modo foto de ficha/entreno

- **📷 Foto de la ficha (partidos)**: botón en la sesión del partido para fotografiar la hoja de estadísticas en papel. La foto se comprime y queda guardada en ese partido (con reintentos a menor tamaño si el teléfono va justo de espacio; la migración descarta fotos corruptas o gigantes). Al abrir el registro posterior, la foto se ve arriba (toca para ampliarla, con botón para quitarla) y, si el navegador permite leer texto de fotos (`TextDetector`, p. ej. Chrome en Android), la app rellena los números que reconoce por jugador **para revisarlos antes de guardar** — nunca guarda nada automáticamente. Si el navegador no puede leer fotos, la foto queda como guía para transcribir a mano.
- **📷 Foto del entreno**: en un día sin sesión, «Crear desde foto del entreno» fotografía la hoja del entreno; si hay lectura automática, crea la sesión con los ejercicios reconocidos de tu biblioteca (en el orden de la hoja y con los minutos escritos en ella, título desde la primera línea) y la foto queda visible en la sesión como guía. En una sesión existente, la foto se guarda como guía sin tocar sus ejercicios. Las copias de sesión no heredan fotos.

## Novedades (v68) — Ruleta con memoria, sesión desde el calendario y minutos de temporada

- **La ruleta recuerda** quién ha salido: la bolsa «sin repetir» se conserva entre aperturas del mismo día (p. ej. entre ejercicios); solo se rellena al agotarse o si cambian los asistentes marcados.
- **«🤾 Sesión» en el calendario de partidos**: crea la sesión de partido de ese día (rival, hora y scouting precargados) y salta a ella; si el día ya tiene sesión, avisa y te lleva allí.
- **Minutos jugados en partidos**: la plantilla muestra «🤾 N min en partidos» por jugador (suma de los cambios en vivo, cerrando el último tramo al final del partido), y el informe imprimible los incluye.

## Novedades (v67) — Perfil, cabecera sin cámara y nombres en vivo

- **👤 Sección de perfil** (toca la cabecera o el avatar): foto (comprimida en el teléfono, máx. 256px), nombre, rol, club y una nota sobre ti, guardados solo en el dispositivo. Tu foto o tus iniciales sustituyen al balón de la cabecera, tu nombre y rol salen en la tarjeta de Inicio, y el perfil muestra tus números (sesiones, ejercicios, jugadores y partidos). Todo se puede quitar/editar cuando quieras.
- **Cabecera bajo la cámara (iPhone)**: las reglas de móvil que encogían la cabecera perdían el margen de seguridad superior; ahora conservan `env(safe-area-inset-top)` (con fallback) y la app instalada añade un margen extra, así que el título nunca queda bajo la Dynamic Island.
- Los nombres de jugador en el modo en vivo ya no se cortan con «…» (se envuelven completos, igual que en asistencia).

## Novedades (v66) — Equipo resumido y ruleta en cada sesión

- En *Equipo*, **todas las secciones van plegadas** tras su botón (una sola abierta a la vez): 🎨 Personalizar, ✅ Asistencia (con el resumen «x/y marcados» en la propia barra), ⭳ Copia de seguridad, 👥 Plantilla, 🗂 Historial de asistencia, 📊 Resumen por meses, 🤾 Calendario de partidos y 📊 Estadísticas de la temporada. Las acciones rápidas de cada cabecera (Todos presentes, Ruleta/Pegar/+Jugador, Resumen WhatsApp, + Partido) quedan visibles con la sección cerrada.
- **La ruleta está en cada sesión**: botón 🎡 Ruleta en las acciones de cualquier sesión creada (entreno o partido), además de en la barra de Sesiones y en Plantilla. Sigue girando solo entre los VINO/TARDE de ese día.
- La barra de equipo de Sesiones envuelve en pantallas estrechas en vez de cortar botones.

## Novedades (v65) — Calendario, carga y objetivo plegados

- En *Sesiones*, el **calendario mensual**, la **carga de la semana** y el **plan de objetivos** quedan plegados tras su botón (título del mes, «📊 Carga de la semana», «🎯 Objetivo…»), igual que los pendientes: un toque abre, otro cierra, y el estado se conserva al redibujar. La navegación ‹ ›/Hoy del calendario sigue visible con la rejilla cerrada.
- La barra de equipo de Sesiones ahora **envuelve** en pantallas estrechas en vez de cortar el último botón.

## Novedades (v64) — Filtros de ejercicios plegados

- La pared de filtros de *Ejercicios* (material, categoría, puesto, defensa, orden y compartir/importar) queda **plegada tras el botón «🔍 Filtros»**: por defecto solo se ven la búsqueda y el botón, con una **pastilla contador** cuando hay filtros activos. Al tocarlo aparecen los filtros para buscar/afinar; al volver a tocarlo, la lista vuelve a respirar. El estado se conserva al redibujar.

## Novedades (v63) — Pendientes, historial y temporada anual, plegados

- **Pendientes** (Inicio y Sesiones), **Historial reciente** y **Temporada anual** ya no ocupan la pantalla siempre abiertos: se muestran como una **barra compacta con su botón** («📌 Pendientes (n) ⌄», «🗂 Historial reciente», «📅 Temporada anual») y **se abren al tocarla**. El contador de la barra inferior sigue avisando sin desplegar nada. El estado (abierto/cerrado) se conserva al redibujar.

## Novedades (v62) — Todos los botones, del mismo sistema

- Auditoría completa de botones en todas las pantallas y unificación en tres pisos: **52px** para acciones principales anchas (botones *wide* de guardar y controles principales del vivo) y para las tarjetas del menú de Inicio (antes 50/70/42px en la misma pantalla); **44px** para todo lo estándar (primario/fantasma/peligro, «Hoy», Salir, asistencia, estado, mini/icono, equipo, en vivo); **38px** para lo compacto (pequeños, chips y herramientas de la pizarra). Mismos radios (14/12, píldora solo en chips), mismas tipografías por piso (15px estándar, 14px asistencia/estado, 13.5px compacto) y foco visible consistente. Verificado midiendo cada tipo de botón en Inicio, Sesiones, Ejercicios, Equipo, pizarra y modo en vivo. Solo CSS: ninguna lógica cambia.

## Novedades (v61) — Semanal @tacticahandball: diez ejercicios de sus cortos

- Pasada semanal (jueves): de los vídeos publicados desde el 16-dic salen **diez ejercicios nuevos** con la etiqueta `tacticahandball` (h51–h60, migración `tactica3Added`): *Atacar al que flota o presiona arriba*, *2 contra 1 en continuidad: fija y pasa*, *3 contra 3 en medio campo: solo pivote o penetración*, *1 contra 1 en franjas: dos fintas máximo*, *Contraataque en 3 oleadas*, *Extremo rectificado: recepción, giro y decisión*, *El cruce bien hecho: arrastrar y recibir lanzado*, *Cuándo hacer el impar en defensa*, *Defender al pivote: detrás, al lado, nunca delante* y *Blocaje y palo corto: repartir la portería*. Los cortos de errores cadete, 3-3 y 4-2 ya estaban cubiertos por ejercicios anteriores y no se duplican. Los IDs de vídeos ya tratados quedan anotados en un comentario junto a la siembra en `app.js` para las siguientes pasadas.

## Novedades (v60) — Archivar jugadores y detalles de agenda

- **📦 Archivar jugador** (casilla en su ficha): deja de aparecer en la lista de asistencia, la convocatoria y la ruleta, sin borrar su historial. En *Plantilla* se ocultan por defecto y hay botón «Mostrar archivados (n)» para verlos y restaurarlos desmarcando la casilla al editarlos.
- **Inicio con lo siguiente**: si hoy no hay sesión, la tarjeta muestra el **próximo entrenamiento** (título, día y horario) cuando existe en los próximos días.
- **Hoy es festivo** en pendientes (de tu lista de festivos), para decidir entrenar o no.
- La **demo de cada ejercicio es tocable**: un toque abre su esquema en la pizarra para editarlo.
- El calendario mensual gana botón **Hoy** para volver al mes actual de un toque.

## Novedades (v59) — Buscador global, orden en la biblioteca y detalles de horario

- **🔍 Buscador global** (lupa en la cabecera): busca a la vez en **ejercicios, jugadores y sesiones** de tu equipo, con resultados agrupados; un toque lleva al ejercicio (abierto, con su demo), a la plantilla o a la sesión.
- **Orden en Ejercicios**: chips *Relevancia / A–Z / Más cortos / Más largos* para ordenar la biblioteca filtrada.
- **Próximo partido en Inicio**: el aviso del próximo partido (siete días) sube a los primeros pendientes para que no se pierda entre el resto.
- **Ruleta también desde Sesiones**: botón 🎡 en la barra del equipo de la pestaña Sesiones (sin cambiar de pestaña).
- **Minutos del horario**: una sesión con hora de inicio/fin y sin ejercicios muestra «60 min de horario» en vez de «0 min en total» (también en Inicio).

## Novedades (v58) — Interfaz ordenada: un solo sistema de botones

- Todos los botones comparten el mismo sistema (solo CSS, sin tocar la lógica): **altura estándar 44px** (primarios, fantasmas, peligro, «Hoy», Salir en vivo), **pequeños 38px** (`.btn-small`, chips y chips de tipo de tiro), **mini/icono 44×44** (‹ ›, ✎, ✕, +/− de ejercicios y del marcador en vivo), asistencia 44px. Mismo **radio** (14px estándar, 12px en pequeños/segmentados, píldora solo en chips), mismo **relleno interno y peso tipográfico** en toda la app, y foco visible consistente. El botón «Hoy» de la navegación por días ahora mide igual que los ‹ › que tiene al lado.

## Novedades (v57) — Calendario mensual real y temporada anual

- **Calendario mensual** en Sesiones: rejilla del mes (hoy, sesiones con punto azul, partidos en naranja, festivos en rojo) con botones de mes anterior/siguiente; tocar un día abre su sesión (o el día vacío para crearla). Los festivos salen de la lista guardada en la app.
- **Temporada anual** (tarjeta al final de Sesiones): eliges **desde/hasta** (por defecto el curso escolar sep–jun, desde hoy), **días de la semana** con chips, **hora de inicio y fin**, y la lista de **festivos** (una fecha por línea; botón «🇪🇸 Festivos nacionales» que calcula los festivos de España de esos años, Viernes Santo incluido y con traslado al lunes si caen en domingo — edítala con los de tu zona). Al pulsar «Añadir entrenamientos» se crean las sesiones de los días elegidos **saltando festivos y días que ya tengan sesión**, con el modo elegido: *Automático según plan* (si tu equipo lleva un plan de mejora, nacen con sus ejercicios rotando por semana; si no hay plan, vacías solo con el horario), *Vacías*, *Con una plantilla* o *Copia de una sesión*. La configuración se recuerda para la próxima vez.

## Novedades (v56) — Hora de inicio y fin en la sesión

- El formulario de sesión permite elegir **hora de inicio y hora de fin** (opcional), también **sin añadir ningún ejercicio todavía**: la sesión queda como bloque de entrenamiento 16:30–17:30 y los ejercicios se añaden cuando quieras. Si la hora de fin no es posterior a la de inicio, avisa y no guarda. El horario se muestra en la sesión, en Inicio y en la hoja impresa; sin hora de fin se sigue calculando desde la duración de los ejercicios como siempre.

## Novedades (v55) — Todo lo de lluvia: más juegos de mal tiempo a un toque

- Seis juegos más para días de lluvia/viento (h45–h50, migración `rain2Added`): *La diana de pases*, *Cuadro de bote: posesión botando*, *Porteros en cadena bajo techo*, *El tesoro de conos*, *Pase y cambio en corro* y *Rotaciones sin balón bajo techo*. Todos llevan las etiquetas `mal-tiempo`, `interior` y `lluvia` (los cinco de la v53 reciben también `lluvia`), pensados para gimnasio o zona techada y espacios pequeños.
- Nuevo chip **«🌧️ Mal tiempo»** en la biblioteca de Ejercicios y en el buscador del selector «Añadir a la sesión»: filtra los 11 juegos de lluvia de un toque; buscar «lluvia» o «mal-tiempo» también los encuentra.

## Novedades (v54) — La ruleta, solo con los que asisten ese día

- La ruleta gira únicamente entre los jugadores **marcados VINO o TARDE en la sesión del día seleccionado** (quedan fuera AVISO, falta y sin marcar). Si hay menos de dos, no abre y recuerda pasar lista primero.

## Novedades (v53) — Ruleta de jugador y juegos para mal tiempo

- **🎡 Ruleta de jugador** (botón en la cabecera de *Plantilla*): ruleta giratoria con los jugadores del equipo para elegir al azar quién demuestra un ejercicio, quién empieza o quién reparte. Con «Sin repetir» activado, el ganador sale de la ruleta hasta que han salido todos (y se vuelve a llenar sola).
- **Juegos para mal tiempo** (h40–h44, etiqueta `mal-tiempo`, migración `badWeatherAdded`): *El corro de pases*, *Globos en equipo*, *El espejo con balón*, *Circuito bajo techo* y *Mini-partido bajo techo* — calentamientos y partidillos de poco espacio para gimnasio o zona techada cuando llueve o hace viento.

## Novedades (v52) — Semanal @tacticahandball: cortos del extremo, el central y el pivote

- Primera pasada de la **revisión semanal** del canal @tacticahandball (jueves 10:00): de sus vídeos cortos salen tres ejercicios nuevos, con la etiqueta `tacticahandball` — *El extremo elige dónde lanzar mirando al portero* (h37), *El central decide antes de recibir* (h38, incluida la gestión del pasivo en cuatro pases) y *El pivote: posición, bloqueo y continuación* (h39). Los cortos de la 3-3 y la 4-2 repiten las ideas ya incorporadas en h34/h35, así que no se duplican. Migración de una sola vez: `tactica2Added`.

## Novedades (v51) — Aviso en asistencia + ejercicios del canal @tacticahandball

- **Asistencia**: nuevo botón **AVISO** para quien no viene hoy pero avisó (distinto de la falta sin avisar): pastilla «Hoy: no viene (avisó)», cuenta como marcado a efectos de «sin marcar» pero no como presente. Debajo del resumen, línea «⏳ Sin marcar: …» con los nombres que faltan por pasar.
- **Seis ejercicios tácticos nuevos** inspirados en el primer vídeo largo del canal **@tacticahandball** («Cómo atacar CUALQUIER defensa de balonmano (6:0, 5:1, 3:3 y 4:2)»): *Lee la defensa en 3 segundos*, *Atacar la 6-0: amenaza desde 9 m y fija*, *Atacar la 5-1: a la espalda del avanzado*, *Atacar la 3-3: extremo como segundo pivote*, *Atacar la 4-2: el central por el pasillo central* y *Recibir en carrera, atraer y luego pasar*. Llevan la etiqueta `tacticahandball` (búscalos por ahí) y llegan una sola vez por la migración `tacticaAdded`. Una automatización semanal revisa el canal (RSS de YouTube + Instagram @tacticahandball) y prepara nuevos ejercicios en este mismo formato.

## Novedades (v50) — Nombres legibles en la asistencia

- La fila de asistencia pasa a **dos líneas**: arriba avatar + nombre completo (ya sin corte con «…») + % histórico; abajo, la pastilla de hoy («✓ Hoy: vino», «⏰ Hoy: tarde», «✕ Hoy: falta» o «Sin marcar hoy») junto a los botones VINO/TARDE/FALTA. En pantallas estrechas los nombres de jugador se envuelven en varias líneas en vez de cortarse (también en la plantilla).

## Novedades (v49) — Buscador clasificado y asistencia de un vistazo

- **Buscador del selector «Añadir a la sesión» mejorado**: caja más grande con botón ✕ para limpiar, **chips de categoría** (Todos / Calentamiento / Táctico / Físico) que filtran también al buscar, resultados **agrupados por categoría con su contador** y cabecera «N resultados para …». Los nombres largos se ven **completos** (se envuelven en varias líneas, también en las tarjetas de la biblioteca).
- **Asistencia de hoy de un vistazo**: cada jugador lleva una pastilla con su estado de hoy — «✓ Hoy: vino», «⏰ Hoy: tarde», «✕ Hoy: falta» o «Sin marcar hoy» — y el resumen cuenta además los que faltan por pasar (o «✓ Lista completa»).

## Novedades (v48) — Balón agarrable y pase punteado

- **El balón se puede mover siempre**: en la pizarra se dibuja más grande, con área táctil mayor y **por encima de todas las piezas** (antes podía quedar tapado por un jugador y era inalcanzable al tacto).
- **Pase punteado**: la flecha de pase pasa a puntos redondos azules (viaja el balón), distinta del desplazamiento (guiones largos oscuros: corre el jugador) y del tiro (ámbar continua). Se aplica también a las demostraciones animadas de los ejercicios.

## Novedades (v47) — Sin excursiones al redibujar + pizarra en el formulario de ejercicio

- Al redibujar tras cualquier interacción, la página **mantiene su altura** durante el proceso (min-height temporal en `.phone`), así el navegador nunca la encoge ni la lleva arriba un instante antes de restaurarla: sin sube-y-baja que marea, la pantalla se queda quieta donde estabas.
- **Pizarra dentro de crear/editar ejercicio**: el formulario trae la sección «Esquema (pizarra)» con miniatura del dibujo actual, botón «✏️ Dibujar en la pizarra» (abre el editor en modo borrador y al guardar vuelves al formulario con el esquema puesto) y «Quitar esquema». Al guardar el ejercicio se guarda también su esquema; si no dibujas ninguno, sigue mostrándose la demostración automática como antes. El botón «✥ Esquema» de cada tarjeta sigue funcionando como antes (directo al ejercicio guardado).

## Novedades (v46) — Sin desliz al interactuar

- Quitado el `scroll-behavior: smooth` global, que hacía que casi cualquier interacción (marcar asistencia, sumar minutos, favorito…) **deslizara** la pantalla al restaurar la posición tras redibujar. `renderAll()` ahora restaura el scroll **al instante** en ventana, `documentElement` y `body` (el móvil puede desplazar en cualquiera de los tres), y el foco solo se devuelve con puntero fino (teclado/ratón), nunca en táctil. Los scrolls suaves puntuales (p. ej. saltar a una tarjeta de la página de Inicio) siguen pidiéndose de forma explícita.

## Novedades (v45) — Buscador en el selector y juegos de calentamiento

- **Buscador al añadir ejercicios a la sesión**: el selector «Añadir a la sesión» trae una caja de búsqueda (nombre, objetivo, material o etiquetas, sin importar mayúsculas ni tildes); al escribir, la lista se filtra al instante y un toque añade el ejercicio como siempre. Cerrar y reabrir limpia la búsqueda, y la caja solo aparece en ese modo (no en convocatoria ni en copiar sesión).
- **Seis juegos de calentamiento clásicos** (categoría Calentamiento, para todas las edades): **El cementerio**, **El pañuelo**, **La araña**, **10 pases**, **Policías y ladrones** y **La cadena**, adaptados al balonmano con balón (bote, pase y esquemas con piezas para la demostración animada). Llegan una sola vez por la migración `gamesAdded`, sin duplicarse ni resucitarse si los borras.

## Novedades (v43) — Categoría Colegios

- Nueva opción **Colegios** (5–11 años) en el nivel del equipo, que agrupa prebenjamín, benjamín y alevín: balón mini/talla 0-1, partidos cortos de 15′ y adaptación suave sin contacto. Un ejercicio recomendado para cualquiera de las tres categorías cuenta como adecuado para un equipo Colegios (y viceversa: lo marcado «colegios» sirve para las tres), tanto en la caja de adaptación de cada ejercicio como en el generador de sesiones. Aparece también como nombre aceptado al escribir los niveles recomendados de un ejercicio.

- **Arreglo al marcar asistencia**: la pantalla ya no salta arriba al pulsar VINO/TARDE/FALTA — `renderAll()` conserva la posición de scroll y devuelve el foco al mismo botón, para seguir marcando jugadores sin volver a bajar.

## Novedades (v41)

- **🔁 Repetir cada semana** (en la sesión): crea la misma sesión las próximas semanas (te pregunta cuántas, máx. 12), saltando las que ya tengan sesión. Las copias de partido (repetir, duplicar mañana o copiar a un día) nacen limpias: rival y convocados sí, marcador y estadísticas a cero, y checklist sin marcar.
- **🔁 Cambios en vivo**: acción «Cambio» en la barra del partido — tocar a un jugador lo manda al banquillo (fila atenuada con pastilla «Banquillo») y volver a tocarlo lo devuelve a pista. Cada fila suma sus **minutos jugados** según el reloj del partido, y los cambios quedan guardados en el partido (`stats.subs` con el minuto de cada movimiento). Al marcar gol en vivo suena el pitido y vibra si lo tienes activado en Ajustes.
- **Duplicar ejercicio** con un toque (botón junto a Editar; la copia se abre expandida).
- **Historial reciente** al final de Sesiones: las últimas 6 sesiones de tu equipo, un toque salta a ese día.
- **Chips rápidas de material** en Ejercicios (🔺 Conos, 🤾 Balones, 🦺 Petos, 🥅 Porterías): filtran al instante y se quitan con un segundo toque.
- **Inicio de un vistazo**: la sesión de hoy muestra la asistencia (`👥 X/Y`) y los minutos de la semana.
- **Convocatoria**: botones «✓ Convocar a todos» y «Vaciar» en el selector, y botón «📋 Convocatoria» en la sesión para compartirla por WhatsApp con dorsal y puesto de cada jugador.

## Privacidad

- Sin registro, sin contraseñas, sin rastreadores ni analítica.
- Los datos viven en `localStorage` de este navegador/teléfono.
- «Restablecer ejemplo» (en Equipo) vuelve a los datos de demostración.
- Exporta una copia desde Equipo antes de borrar datos del navegador.
