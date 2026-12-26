'use strict';
/* Entrenador — app local de sesiones, ejercicios y equipo.
   Sin cuenta, sin servidor, sin pagos: todo vive en localStorage de este teléfono. */

const LS_KEY = 'entrenador_local_v1';
const CATS = ['Calentamiento', 'Táctico', 'Físico'];
const SPORTS = ['Fútbol', 'Fútbol sala', 'Baloncesto', 'Balonmano', 'Voleibol'];
const POSITIONS = ['Portero', 'Extremo', 'Extremo izq.', 'Extremo der.', 'Lateral', 'Lateral izq.', 'Lateral der.', 'Central', 'Pivote'];
const DEF_ROLES = [
  { id: 'avanzado', label: 'Avanzado' },
  { id: 'dos', label: 'De dos' },
  { id: 'tres', label: 'De tres' },
  { id: 'ultimo', label: 'De último' },
];
const SHOT_TYPES = ['Apoyo', 'Suspensión', 'Rosca', 'Cadera', 'Rápido'];
const SHOT_SITUATIONS = ['Posicional', 'Contraataque', '7 metros'];
const CHECKLIST_ITEMS = ['Botiquín', 'Balones hinchados y contados', 'Petos', 'Agua para el equipo', 'Conos y material', 'Pizarra y rotuladores'];
const CAT_COLORS = { Calentamiento: '#EA580C', 'Táctico': '#1D6FB8', 'Físico': '#123E6E' };
const LEVELS = [
  { id: 'prebenjamin', name: 'Prebenjamín', ages: '5-7 años', ball: 'mini / talla 0', format: '3×3 o 4×4 en campo pequeño', session: '30-45 min', period: 15, factor: 0.5, maxInt: 'Baja', adapt: 'Sin contacto: prohibido robar directo, se juega a pasar y correr. Explicaciones cortas con ejemplo y mucho juego.' },
  { id: 'benjamin', name: 'Benjamín', ages: '8-9 años', ball: 'talla 0', format: '4×4 o 5×5 en medio campo', session: '45-60 min', period: 15, factor: 0.7, maxInt: 'Media', adapt: 'Primer contacto suave y pase obligatorio antes de tirar. Rotar por todos los puestos.' },
  { id: 'alevin', name: 'Alevín', ages: '10-11 años', ball: 'talla 1', format: '5×5 o 6×6', session: '60 min', period: 20, factor: 0.85, maxInt: 'Media', adapt: 'Introducir defensa 6-0 suave, finta y tiro tras apoyos. Nada de cargas de contacto.' },
  { id: 'colegios', name: 'Colegios', ages: '5-11 años', ball: 'mini / talla 0-1', format: '3×3 a 5×5 en campo pequeño', session: '45-60 min', period: 15, factor: 0.6, maxInt: 'Baja', adapt: 'Grupo escolar (prebenjamín a alevín): sin contacto, pase obligatorio antes de tirar con los más pequeños, rotar por todos los puestos y explicaciones cortas con ejemplo.' },
  { id: 'infantil', name: 'Infantil', ages: '12-13 años', ball: 'talla 1 (femenino 1/2)', format: '6×6 hacia 7×7', session: '60-75 min', period: 25, factor: 1, maxInt: 'Alta', adapt: 'Defensa 6-0 y bases de la 5-1, contraataque con primer pase seguro.' },
  { id: 'cadete', name: 'Cadete', ages: '14-15 años', ball: 'talla 2', format: '7×7 reglamentario', session: '75 min', period: 30, factor: 1, maxInt: 'Alta', adapt: 'Reglas completas: superioridades, 7 metros y defensa 5-1/4-2 con ayudas.' },
  { id: 'juvenil', name: 'Juvenil', ages: '16-18 años', ball: 'talla 2 (masc. 2/3)', format: '7×7 reglamentario', session: '75-90 min', period: 30, factor: 1.1, maxInt: 'Alta', adapt: 'Carga alta dosificada, análisis de partidos y trabajo específico por puesto.' },
  { id: 'senior', name: 'Senior', ages: '19+ años', ball: 'talla 3 (2 femenino)', format: '7×7 reglamentario', session: '90-120 min', period: 30, factor: 1, maxInt: 'Alta', adapt: 'Sin adaptación: versión completa del ejercicio con toda la intensidad.' },
];
const COLEGIOS_LEVELS = ['prebenjamin', 'benjamin', 'alevin', 'colegios'];
function levelMatches(drillLevels, lvlId) {
  if (!lvlId) return true;
  const lv = Array.isArray(drillLevels) ? drillLevels : [];
  if (!lv.length) return true;
  if (lv.includes(lvlId)) return true;
  if (lvlId === 'colegios') return lv.some((x) => COLEGIOS_LEVELS.includes(x));
  if (COLEGIOS_LEVELS.includes(lvlId) && lv.includes('colegios')) return true;
  return false;
}
const OBJECTIVES = [
  { id: 'defensa', name: 'Defensa colectiva', icon: '🛡️', focus: 'tactico', drills: ['h10', 'h6', 'h19', 'h9'], tip: 'Partido condicionado: defender con la propuesta (p. ej. 5-1) 10 minutos seguidos; punto extra por cada 3 recuperaciones.' },
  { id: 'contraataque', name: 'Contraataque', icon: '⚡', focus: 'tactico', drills: ['h11', 'h17', 'h2', 'h1'], tip: 'Oleadas tras robo: pase largo al extremo y tiro antes del repliegue; cronometra la primera oleada.' },
  { id: 'tiro', name: 'Tiro exterior', icon: '🎯', focus: 'tactico', drills: ['h18', 'h3', 'h17', 'h16'], tip: 'Concurso de tiro por equipos desde 9 m tras finta: cuenta aciertos y premia el tiro en suspensión.' },
  { id: 'portero', name: 'Portero', icon: '🧤', focus: 'porteros', drills: ['h4', 'h13', 'h3'], tip: 'Series específicas desde extremo y 6 m apuntando el % de paradas del portero.' },
  { id: 'posesion', name: 'Posesión sin pérdidas', icon: '🔁', focus: 'tactico', drills: ['h14', 'h2', 'h15', 'h7'], tip: 'Partido con máximo 3 botes y objetivo de 8 pases seguidos antes de tirar.' },
  { id: 'pivote', name: 'Juego con pivote', icon: '🔒', focus: 'tactico', drills: ['h12', 'h9', 'h15'], tip: 'Bloqueos con el tronco firme y continuaciones: el pivote toca balón en cada ataque o se repite la jugada.' },
  { id: 'extremo', name: 'Extremos', icon: '↗️', focus: 'tactico', drills: ['h13', 'h11', 'h17'], tip: 'Finalización desde el ángulo: en el partido condicionado, el gol de extremo vale doble.' },
  { id: 'fisico', name: 'Forma física', icon: '💪', focus: 'fisico', drills: ['h16', 'h22', 'h19', 'h8'], tip: 'Partido continuo 3×3 minutos con superioridad para forzar ritmo alto sostenido.' },
];
function normEs(s) {
  return String(s || '').toLowerCase().replace(/á/g, 'a').replace(/é/g, 'e').replace(/í/g, 'i').replace(/ó/g, 'o').replace(/ú/g, 'u').replace(/ñ/g, 'n').trim();
}
function matchPeriodSecs(levelId) {
  const lvl = LEVELS.find((l) => l.id === levelId) || LEVELS[LEVELS.length - 1];
  return (lvl.period || 30) * 60;
}
function matchBreakSecs(levelId) {
  const idx = LEVELS.findIndex((l) => l.id === levelId);
  return idx >= 0 && idx < 2 ? 300 : 600;
}
function levelAdaptation(drill, levelId) {
  const lvl = LEVELS.find((l) => l.id === levelId) || LEVELS[LEVELS.length - 1];
  const minutes = Math.max(2, Math.round((Number(drill.duration) || 10) * lvl.factor));
  let txt = `${lvl.format} · Balón ${lvl.ball} · Sesiones de ${lvl.session}. ${lvl.adapt}`;
  if (lvl.maxInt === 'Baja' && drill.intensity !== 'Baja') txt += ' Hazlo en versión suave, sin versión competitiva.';
  else if (lvl.maxInt === 'Media' && drill.intensity === 'Alta') txt += ' Baja la intensidad: a ritmo técnico y sin contacto.';
  return { minutes, text: txt, level: lvl };
}
function ballIcon(color, size) {
  const c = color || '#1D6FB8';
  const sz = size || 22;
  return `<svg class="cat-ball-svg" viewBox="0 0 40 40" width="${sz}" height="${sz}" aria-hidden="true"><circle cx="20" cy="20" r="16" fill="#ffffff" stroke="${c}" stroke-width="2.4"/><polygon points="20,13 26.7,17.8 24.1,25.6 15.9,25.6 13.3,17.8" fill="${c}"/><path d="M20 13V5M26.7 17.8 34 15.5M24.1 25.6 29 32M15.9 25.6 11 32M13.3 17.8 6 15.5" stroke="${c}" stroke-width="1.8" fill="none"/></svg>`;
}
const STATUSES = ['borrador', 'lista', 'completada'];
const STATUS_LABEL = { borrador: 'Borrador', lista: 'Lista', completada: 'Completada' };

let state = null;
let currentDate = todayISO();
let drillCatFilter = 'Todos';
let drillSearch = '';
let materialFilter = '';
let posFilter = 'Todos';
let pickerCatFilter = 'Todos';
let drillSort = 'relevancia';
let filtersOpen = false;
let showArchivedPlayers = false;
let teamOpenSection = null;
let duesOpen = false;
let monthOpen = false;
let loadOpen = false;
let planOpen = false;
let historyOpen = false;
let annualOpen = false;
let defFilter = 'Todos';
let importMode = 'full';
let expandedDrill = null;

/* ---------------- Fechas ---------------- */
function toISODate(d) {
  const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
function todayISO() { return toISODate(new Date()); }
function parseISO(iso) { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); }
function addDaysISO(iso, n) { const d = parseISO(iso); d.setDate(d.getDate() + n); return toISODate(d); }
function fmtLong(iso) {
  return new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }).format(parseISO(iso));
}
function fmtShort(iso) {
  return new Intl.DateTimeFormat('es-ES', { weekday: 'short', day: 'numeric', month: 'short' }).format(parseISO(iso));
}
function timeToMins(t) { const [h, m] = (t || '18:00').split(':').map(Number); return (h || 0) * 60 + (m || 0); }
function minsToTime(total) {
  total = ((total % 1440) + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

/* ---------------- Biblioteca de balonmano (22 ejercicios) ----------------
   Se usa en los datos de ejemplo y en una migración única para instalaciones
   ya existentes (meta.hbAdded): no se reañaden si el entrenador los borra. */
function handballDrillsSeed() {
  const bp = (type, x, y, label) => ({ id: uid('bp'), type, x, y, label: label ?? null });
  const bd = (specs) => ({ sport: 'Balonmano', pieces: specs.map((s) => bp(s[0], s[1], s[2], s[3])) });
  const D = (id, name, cat, duration, intensity, equipment, objective, tags, steps, board, fav) =>
    ({ id, name, cat, duration, intensity, equipment, objective, tags: ['balonmano', ...tags], positions: [], defRoles: [], levels: [], steps, board: bd(board), fav: !!fav, video: '' });
  return [
    D('h1', 'Trote con balón y pase en movimiento', 'Calentamiento', 8, 'Baja', 'Balones y conos', 'Entrar en calor pasando y recibiendo en movimiento', ['pase', 'desplazamiento'],
      ['Formar parejas y trotar alrededor del campo pasando el balón sin parar.', 'Al aviso, subir el ritmo dos vueltas y mantener los pases.', 'Cambiar de pareja a mitad de ejercicio.', 'Terminar con movilidad de hombros y codos en marcha, sin contacto con los defensores.'],
      [['cono', 8, 8], ['cono', 92, 8], ['cono', 92, 60], ['cono', 8, 60], ['jugador', 30, 34, 1], ['jugador', 55, 22, 2], ['jugador', 72, 44, 3], ['balon', 42, 28]]),
    D('h2', 'Rueda de pase y sigue (3 contra 0)', 'Calentamiento', 10, 'Media', 'Balones, conos y petos', 'Ritmo de pase, desplazamiento y apoyo sin oposición', ['pase', 'ritmo'],
      ['Tres filas avanzan hacia la portería contraria pasándose el balón.', 'Quien pasa sigue corriendo y recibe de vuelta por delante.', 'Al llegar a la línea de tiro, lanzamiento suave y vuelta trotaando.', 'Repetir cambiando la fila de salida cada 3 minutos.'],
      [['jugador', 12, 20, 1], ['jugador', 12, 34, 2], ['jugador', 12, 48, 3], ['jugador', 45, 27, 1], ['jugador', 45, 41, 2], ['balon', 28, 27]]),
    D('h3', 'Finta y apoyos 1 contra 0 con tiro', 'Calentamiento', 10, 'Media', 'Balones y portería', 'Calentar el tiro tras finta y el trabajo de pies', ['tiro', 'finta'],
      ['Cada jugador sale desde 9 metros, finta a un lado y penetra.', 'Penetrar hasta el borde del área de 6 m y tirar en suspensión.', 'Recoger el balón y volver a la fila trotaando por fuera.', 'Primero con una finta conocida; luego libre.'],
      [['jugador', 25, 34, 1], ['jugador', 55, 28, 2], ['jugador', 55, 42, 3], ['rival', 94, 34, 'P'], ['balon', 40, 31]]),
    D('h4', 'Porteros: calentamiento de tiro progresivo', 'Calentamiento', 8, 'Media', 'Balones y una portería', 'Activar al portero de menos a más: colocación, manos y reflejos', ['portero', 'tiro'],
      ['Tiros suaves dirigidos al cuerpo desde 9 metros, 1 minuto.', 'Subir la potencia y variar ángulos: arriba, abajo y esquinas.', 'Incluir tiros en suspensión fintando el brazo.', 'Cerrar con 5 tiros sorpresa a media distancia.'],
      [['jugador', 45, 18, 1], ['jugador', 50, 34, 2], ['jugador', 45, 50, 3], ['rival', 94, 34, 'P'], ['balon', 70, 34]]),
    D('h5', 'Pilla-pilla con pase: nadie se queda sin tocar', 'Calentamiento', 8, 'Alta', 'Un balón y petos', 'Calentar con juego, atención y pase bajo presión', ['juego', 'pase'],
      ['Dos jugadores con peto persiguen; el resto se salva pasándose el balón.', 'Si el balón toca el suelo, los perseguidores cambian.', 'Para esquivar, solo valen pases: nada de correr con el balón más de 3 pasos.', 'Cambiar de perseguidores cada 2 minutos.'],
      [['jugador', 25, 20, 1], ['jugador', 40, 48, 2], ['jugador', 62, 25, 3], ['jugador', 75, 50, 4], ['rival', 48, 34, 1], ['rival', 68, 38, 2], ['balon', 52, 36]]),
    D('h6', 'Desplazamientos defensivos y movilidad', 'Calentamiento', 8, 'Baja', 'Sin material', 'Preparar la posición básica defensiva y la movilidad articular', ['defensa', 'movilidad'],
      ['Movilidad de tobillos, cadera y hombros en círculo.', 'Desplazamientos laterales de lado a lado en posición básica, 30 segundos.', 'Pasos cruzados hacia delante y atrás hasta tocar cada línea.', 'Giros y caídas controladas al suelo con recuperación rápida.'],
      [['jugador', 20, 34, 1], ['jugador', 35, 34, 2], ['jugador', 50, 34, 3], ['jugador', 65, 34, 4], ['jugador', 80, 34, 5]]),
    D('h7', 'Pase en tríos en movimiento', 'Calentamiento', 10, 'Media', 'Balones y conos', 'Pasar, recibir y seguir avanzando en grupo', ['pase', 'tríos'],
      ['Tríos en fila: pase, desplazamiento sin balón y recepción por delante.', 'El tercer jugador abre el campo y recibe en carrera.', 'Avanzar 20 metros y volver cambiando el sentido del pase.', 'Añadir una finta antes de pasar en la última vuelta.'],
      [['jugador', 15, 34, 1], ['jugador', 32, 22, 2], ['jugador', 32, 46, 3], ['jugador', 58, 34, 1], ['jugador', 75, 22, 2], ['balon', 23, 28]]),
    D('h8', 'Superioridad 3 contra 2 con portero', 'Táctico', 15, 'Alta', 'Petos, balones y portería', 'Decidir en superioridad: fijar defensor y asistir al libre', ['superioridad', 'ataque'],
      ['Tres atacantes contra dos defensores y portero, salida desde el centro.', 'Fijar a un defensor y jugar con el compañero desmarcado.', 'Finalizar en menos de 8 segundos o perder el turno.', 'Rotar roles cada 3 minutos y contar aciertos.'],
      [['jugador', 16, 34, 1], ['jugador', 38, 16, 2], ['jugador', 38, 52, 3], ['rival', 62, 24, 1], ['rival', 62, 44, 2], ['rival', 94, 34, 'P'], ['balon', 52, 34]], true),
    D('h9', 'Circulación contra defensa 6-0', 'Táctico', 18, 'Alta', 'Petos, balones y portería', 'Mover la defensa cerrada hasta encontrar el hueco', ['ataque posicional', 'defensa 6-0'],
      ['Seis atacantes contra defensa 6-0 en su zona.', 'Circulación rápida de balón y cambios de ritmo para desplazarla.', 'Penetración tras finta y pase al pivote o al extremo libre.', 'Tras el gol, saque desde el centro y sigue el ataque.'],
      [['jugador', 30, 16, 1], ['jugador', 30, 34, 2], ['jugador', 30, 52, 3], ['jugador', 52, 34, 4], ['rival', 74, 12, 1], ['rival', 74, 26, 2], ['rival', 78, 34, 3], ['rival', 74, 44, 4], ['rival', 74, 56, 5], ['rival', 95, 34, 'P'], ['balon', 41, 25]], true),
    D('h10', 'Defensa activa 5-1: robo y basculación', 'Táctico', 15, 'Alta', 'Petos y un balón', 'Defender adelantado: presionar al balón y recuperarlo', ['defensa 5-1', 'robo'],
      ['Cinco defensores en línea y uno adelantado que presiona al balón.', 'El adelantado persigue y fuerza el pase hacia una banda.', 'La línea bascula y cierra el lado del balón sin huecos.', 'Al recuperar, salida rápida en contraataque.'],
      [['rival', 25, 34, 1], ['rival', 42, 20, 2], ['rival', 42, 48, 3], ['jugador', 58, 34, 1], ['jugador', 66, 14, 2], ['jugador', 66, 27, 3], ['jugador', 66, 41, 4], ['jugador', 66, 54, 5], ['jugador', 50, 30, 6], ['balon', 36, 30]], true),
    D('h11', 'Contraataque tras robo: primera oleada', 'Táctico', 12, 'Alta', 'Balones y portería', 'Salir en velocidad tras recuperar, antes de que se ordenen', ['contraataque', 'transición'],
      ['Se provoca un robo o se simula la recuperación en defensa.', 'Primer pase largo a un extremo que corre solo.', 'El segundo jugador apoya por el centro sin tocar el balón.', 'Tiro antes de que el defensor de repliegue llegue al área.'],
      [['jugador', 30, 34, 1], ['jugador', 38, 18, 2], ['jugador', 52, 34, 3], ['jugador', 78, 14, 4], ['rival', 84, 40, 1], ['rival', 94, 34, 'P'], ['balon', 62, 24]]),
    D('h12', 'Pase y bloqueo con el pivote (2 contra 2)', 'Táctico', 15, 'Media', 'Petos, balones y portería', 'Usar al pivote como pantalla y como receptor en el área', ['pivote', 'bloqueo'],
      ['El pivote se coloca con el tronco firme y los brazos pegados para frenar al defensor, sin empujar.', 'El atacante rodea el bloqueo y recibe para tirar o al pivote.', 'Si el defensor cambia, el pivote se desmarca hacia portería.', 'Alternar bloqueo frontal y lateral, hombro con hombro, cada repetición.'],
      [['jugador', 40, 34, 1], ['jugador', 62, 34, 2], ['rival', 56, 40, 1], ['rival', 70, 28, 2], ['rival', 94, 34, 'P'], ['balon', 48, 28]]),
    D('h13', 'Extremo: finalización desde el ángulo 1 contra 1', 'Táctico', 12, 'Media', 'Balones y una portería', 'Tirar desde el ángulo ganando el palo largo', ['extremo', 'tiro'],
      ['El extremo recibe en la esquina y encara al portero.', 'Finta de tiro a un lado y entrada en diagonal con dos apoyos.', 'Variar: tiro tras bote corto y tiro en suspensión lateral.', 'El portero cierra el primer palo; el extremo busca el segundo.'],
      [['jugador', 78, 56, 1], ['jugador', 88, 34, 2], ['rival', 94, 34, 'P'], ['rival', 82, 44, 1], ['balon', 83, 47]]),
    D('h14', 'Posesión 5 contra 2 con fintas', 'Táctico', 12, 'Media', 'Petos y un balón', 'Mantener el balón con pases rápidos y fintas corporales', ['posesión', 'pase'],
      ['Cinco jugadores por fuera de un cuadrado, dos defienden dentro.', 'Prohibido quedarse quieto: tras pasar, fintar y ofrecerse.', 'Si los defensores recuperan, cambian con dos atacantes.', 'Subir la exigencia: máximo dos toques por jugador.'],
      [['jugador', 50, 10, 1], ['jugador', 90, 34, 2], ['jugador', 50, 58, 3], ['jugador', 10, 34, 4], ['jugador', 86, 12, 5], ['rival', 42, 29, 1], ['rival', 58, 39, 2], ['balon', 50, 20]]),
    D('h15', 'Partido reducido 5 contra 5 con objetivo', 'Táctico', 20, 'Alta', 'Campo reducido, petos y porterías', 'Transferir al juego real en espacio reducido', ['partido reducido', 'juego'],
      ['Campo de 20×25 m, equipos de 5 con porteros.', 'El gol tras tres pases seguidos vale doble.', 'Prohibido botar más de dos veces: prima el pase rápido.', 'Parar cada 4 minutos para corregir la defensa en superioridad local.'],
      [['jugador', 12, 34, 1], ['jugador', 30, 18, 2], ['jugador', 30, 50, 3], ['jugador', 45, 34, 4], ['rival', 88, 34, 1], ['rival', 70, 18, 2], ['rival', 70, 50, 3], ['rival', 55, 34, 4], ['balon', 50, 34]]),
    D('h16', 'Circuito específico: salto, tiro y defensa', 'Físico', 15, 'Alta', 'Balones, conos y petos', 'Fuerza y potencia específica en acciones de partido', ['circuito', 'potencia'],
      ['Cuatro estaciones: tiro tras salto, desplazamiento defensivo, apoyos con tiro y trabajo de pies.', '40 segundos por estación y 20 de transición.', 'Tres vueltas completas cuidando la técnica del tiro.', 'Anotar saltos limpios por jugador en cada vuelta.'],
      [['jugador', 20, 16, 1], ['cono', 20, 34], ['jugador', 20, 52, 2], ['jugador', 55, 34, 3], ['cono', 80, 20], ['cono', 80, 48]]),
    D('h17', 'Intervalos con tiro: 30 metros y lanzamiento', 'Físico', 12, 'Alta', 'Balones, conos y portería', 'Velocidad con tiro en fatiga, como en transición', ['resistencia', 'tiro'],
      ['Salida en velocidad desde la línea defensiva con balón.', '30 metros a fondo, finta y tiro en suspensión.', 'Vuelta al trote recuperando por fuera del carril.', '8 repeticiones; la técnica del tiro debe mantenerse.'],
      [['jugador', 12, 34, 1], ['jugador', 48, 34, 2], ['rival', 94, 34, 'P'], ['cono', 30, 20], ['cono', 30, 48], ['balon', 34, 34]]),
    D('h18', 'Saltos con tiro en suspensión', 'Físico', 10, 'Alta', 'Balones y portería', 'Potencia de salto aplicada al lanzamiento', ['salto', 'tiro'],
      ['Desde 9 metros: dos apoyos, salto y tiro en el aire.', 'Series de 6 lanzamientos con pausa corta entre series.', 'Primero sin defensor; luego con un defensor estático que molesta.', 'Parar si baja la altura de salto: calidad antes que cantidad.'],
      [['jugador', 48, 34, 1], ['jugador', 62, 26, 2], ['jugador', 62, 42, 3], ['rival', 94, 34, 'P'], ['balon', 56, 34]]),
    D('h19', 'Circuito defensivo: desplazamiento y recuperación', 'Físico', 12, 'Alta', 'Conos y petos', 'Agilidad defensiva: pasos laterales, caída y vuelta', ['defensa', 'agilidad'],
      ['Recorrido en zigzag con pasos laterales en posición básica.', 'Al llegar al cono central, caída a un lado y recuperación.', 'Trabajo por parejas: uno ataca con balón estático, otro defiende.', 'Series de 30 segundos con 30 de descanso.'],
      [['cono', 15, 34], ['cono', 38, 14], ['cono', 38, 54], ['cono', 62, 34], ['jugador', 50, 34, 1], ['rival', 85, 34, 1]]),
    D('h20', 'Fuerza de tiro con balón medicinal', 'Físico', 10, 'Media', 'Balones medicinales de 1-2 kg', 'Potencia de hombro y tronco para lanzar más fuerte', ['fuerza', 'medicinal'],
      ['Por parejas, pases con balón medicinal rotando el tronco.', 'Lanzamientos contra la pared simulando el gesto de tiro.', 'Trabajo de core entre series: plancha con giro.', 'Controlar el hombro: parar si aparece dolor.'],
      [['jugador', 30, 24, 1], ['jugador', 30, 44, 2], ['balon', 55, 34], ['jugador', 75, 24, 3], ['jugador', 75, 44, 4]]),
    D('h21', 'Hombro preventivo y core del lanzador', 'Físico', 8, 'Baja', 'Gomas elásticas y colchonetas', 'Prevenir lesiones de hombro y fortalecer el tronco', ['prevención', 'core'],
      ['Rotaciones externas con goma, por lado, 12 repeticiones.', 'Plancha lateral y puente con una pierna, 30 segundos.', 'Curl-up lento controlando la respiración.', 'Estirar hombro y antebrazo al finalizar.'],
      [['jugador', 28, 24, 1], ['jugador', 50, 24, 2], ['jugador', 72, 24, 3], ['jugador', 28, 44, 4], ['jugador', 50, 44, 5], ['jugador', 72, 44, 6]]),
    D('h22', 'Resistencia específica 3 contra 2 continuo', 'Físico', 14, 'Alta', 'Petos, balones y dos porterías', 'Aguantar esfuerzos de superioridad seguidos, ritmo de partido', ['resistencia', 'superioridad'],
      ['Tres atacantes contra dos defensores, salida continua.', 'Tras tirar, el equipo recupera corriendo a defender al otro lado.', 'Bloques de 3 minutos con 2 de pausa activa.', 'Controlar que el tiro llegue con técnica, no solo con prisas.'],
      [['jugador', 15, 34, 1], ['jugador', 35, 18, 2], ['jugador', 35, 50, 3], ['rival', 60, 26, 1], ['rival', 60, 42, 2], ['balon', 47, 34]]),
  ];
}

function handballExtraSeed() {
  const bp = (type, x, y, label) => ({ id: uid('bp'), type, x, y, label: label ?? null });
  const bd = (specs) => ({ sport: 'Balonmano', pieces: specs.map((s) => bp(s[0], s[1], s[2], s[3])) });
  const D = (id, name, cat, duration, intensity, equipment, objective, tags, steps, board, fav) =>
    ({ id, name, cat, duration, intensity, equipment, objective, tags: ['balonmano', ...tags], positions: [], defRoles: [], levels: [], steps, board: bd(board), fav: !!fav, video: '' });
  return [
    D('h23', 'Defensa 4-2: dos avanzados y ayudas', 'Táctico', 15, 'Alta', 'Petos, balones y portería', 'Presionar a dos con el balón y cerrar las líneas de pase al pivote', ['defensa 4-2', 'presión'],
      ['Dos defensores avanzados salen a los laterales con balón.', 'Los intermedios cierran la línea de pase al pivote sin perder al extremo.', 'Al recibir el pivote entre líneas, cae el compañero más cercano a ayudar.', 'Tras robo, primer pase largo y contraataque; si no, repliegue ordenado.'],
      [['jugador', 95, 34, 'P'], ['jugador', 38, 16, 1], ['jugador', 38, 52, 2], ['jugador', 58, 24, 3], ['jugador', 58, 44, 4], ['jugador', 74, 24, 5], ['jugador', 74, 44, 6], ['rival', 20, 16, 1], ['rival', 22, 52, 2], ['rival', 34, 34, 3], ['balon', 28, 30]]),
    D('h24', 'Defensa 3-3: dos líneas y ayudas', 'Táctico', 15, 'Alta', 'Petos, balones y portería', 'Tres avanzados presionan y tres de atrás cubren con ayudas escalonadas', ['defensa 3-3', 'presión'],
      ['Tres defensores avanzados presionan a los tres primeros pases.', 'Los tres de atrás no saltan a la vez: uno sale y los otros cubren.', 'El último hombre protege el centro y habla con el portero.', 'Cambiar quién salta en cada repetición para no ser previsibles.'],
      [['jugador', 95, 34, 'P'], ['jugador', 36, 14, 1], ['jugador', 36, 34, 2], ['jugador', 36, 54, 3], ['jugador', 64, 20, 4], ['jugador', 64, 48, 5], ['jugador', 74, 34, 6], ['rival', 20, 16, 1], ['rival', 22, 34, 2], ['rival', 20, 52, 3], ['balon', 27, 28]]),
  ];
}
function handballGamesSeed() {
  const bp = (type, x, y, label) => ({ id: uid('bp'), type, x, y, label: label ?? null });
  const bd = (specs) => ({ sport: 'Balonmano', pieces: specs.map((s) => bp(s[0], s[1], s[2], s[3])) });
  const D = (id, name, cat, duration, intensity, equipment, objective, tags, steps, board, fav) =>
    ({ id, name, cat, duration, intensity, equipment, objective, tags: ['balonmano', ...tags], positions: [], defRoles: [], levels: [], steps, board: bd(board), fav: !!fav, video: '' });
  return [
    D('h25', 'El cementerio', 'Calentamiento', 10, 'Media', 'Balones, conos y petos', 'Cruzar el centro con balón esquivando a los guardianes del cementerio', ['juego', 'persecución'],
      ['Delimitar con conos una franja central (el cementerio) y colocar dentro a 2 guardianes con peto y balón.', 'El resto cruza de un lado a otro botando el balón, sin entrar corriendo a lo bestia.', 'Si un guardián te toca dentro del cementerio, te quedas dentro ayudando a pillar (sin robar el balón, solo tocar).', 'Cuando solo quede una persona fuera, empieza otra ronda y cambian los guardianes. Con los más pequeños, bote obligatorio en todo el cruce.'],
      [['cono', 35, 8], ['cono', 65, 8], ['cono', 35, 60], ['cono', 65, 60], ['rival', 50, 34, 'G'], ['rival', 44, 22, 2], ['jugador', 15, 18, 1], ['jugador', 15, 34, 2], ['jugador', 15, 50, 3], ['jugador', 85, 34, 4], ['balon', 12, 34]]),
    D('h26', 'El pañuelo', 'Calentamiento', 10, 'Media', 'Un pañuelo o peto, balones y conos', 'Reacción al número, carrera con balón y vuelta a la fila', ['juego', 'velocidad'],
      ['Dos equipos en filas frente a frente, cada jugador con un número, y el pañuelo en el centro.', 'El entrenador grita un número: los dos jugadores con ese número corren, cogen el pañuelo y vuelven botando a su fila.', 'Si te tocan antes de llegar a tu fila, punto para el otro equipo; si llegas con el pañuelo, punto para el tuyo.', 'Dificultad extra: al volver, hay que pasar el balón a un compañero de la fila antes de sentarse.'],
      [['jugador', 15, 10, 1], ['jugador', 15, 24, 2], ['jugador', 15, 38, 3], ['jugador', 15, 52, 4], ['jugador', 85, 10, 1], ['jugador', 85, 24, 2], ['jugador', 85, 38, 3], ['jugador', 85, 52, 4], ['cono', 50, 34], ['balon', 47, 34]]),
    D('h27', 'La araña', 'Calentamiento', 8, 'Alta', 'Balones, conos y petos', 'Agilidad y cambio de ritmo cruzando la tela con balón', ['juego', 'persecución', 'agilidad'],
      ['Una araña en el centro de la zona (con peto) y el resto fuera, cada uno con su balón.', 'Al aviso, a cruzar la tela botando; la araña intenta tocar a quien cruza, sin robar el balón.', 'Quien es tocado se convierte en araña ayudante dentro de la zona, moviéndose sin agarrarse a nadie para evitar caídas.', 'Cuando no quede nadie fuera, acaba la ronda: se anota el tiempo y cambia la araña principal.'],
      [['cono', 30, 10], ['cono', 70, 10], ['cono', 30, 58], ['cono', 70, 58], ['rival', 50, 34, 'A'], ['rival', 42, 26, 2], ['jugador', 14, 20, 1], ['jugador', 14, 48, 2], ['jugador', 86, 24, 3], ['jugador', 86, 46, 4], ['balon', 12, 34]]),
    D('h28', '10 pases', 'Calentamiento', 12, 'Media', 'Balones, petos y conos', 'Posesión en equipo: diez pases seguidos valen punto', ['juego', 'posesión', 'pase'],
      ['Dos equipos con petos dentro de un cuadrado de conos; un equipo tiene el balón y el otro defiende.', 'Hay que completar 10 pases seguidos sin que el rival intercepte; al conseguirlos, punto y se vuelve a empezar.', 'Con el balón solo valen 3 pasos y no se puede pasar a quien acaba de pasar, para mover a todo el equipo.', 'Si el defensor intercepta, cambia la posesión y la cuenta de pases vuelve a cero.'],
      [['cono', 8, 8], ['cono', 92, 8], ['cono', 92, 60], ['cono', 8, 60], ['jugador', 25, 20, 1], ['jugador', 50, 14, 2], ['jugador', 75, 24, 3], ['jugador', 30, 48, 4], ['jugador', 68, 46, 5], ['rival', 38, 34, 1], ['rival', 62, 36, 2], ['rival', 50, 52, 3], ['balon', 50, 34]]),
    D('h29', 'Policías y ladrones', 'Calentamiento', 10, 'Alta', 'Balones, conos y petos', 'Rescatar conos cruzando con balón mientras la policía patrulla', ['juego', 'persecución'],
      ['Dos bases con conos a cada lado (comisaría y caja) y un montón de conos en la caja.', 'Los ladrones cruzan botando a coger un cono y llevarlo a su base; los policías patrullan el centro con su balón.', 'Si un policía te toca mientras cruzas, vuelves a tu base sin el cono (tocar el hombro, sin empujar ni quitar el balón de las manos).', 'Gana el equipo que rescata más conos en el tiempo dado; luego cambian los roles.'],
      [['cono', 8, 12], ['cono', 8, 56], ['cono', 92, 12], ['cono', 92, 56], ['rival', 45, 34, 1], ['rival', 58, 26, 2], ['jugador', 16, 34, 1], ['jugador', 16, 20, 2], ['jugador', 84, 44, 3], ['balon', 30, 34]]),
    D('h30', 'La cadena', 'Calentamiento', 8, 'Alta', 'Petos y balones', 'Cazar en cadena: el último eslabón se suma y la cadena crece', ['juego', 'persecución'],
      ['Una persona con peto es el primer eslabón y persigue al resto, que se reparte por el campo botando su balón.', 'Al que toca se le suma a la cadena agarrándose de la mano; la cadena caza junta, despacio y sin estirar los brazos a lo bestia.', 'Para cazar, la cadena toca a la vez con la mano libre; el objetivo es quien cruza botando el balón.', 'Cuando no quede nadie suelto, se acaba: el último cazado empieza la siguiente cadena.'],
      [['rival', 48, 34, 1], ['rival', 54, 36, 2], ['jugador', 20, 16, 1], ['jugador', 24, 52, 2], ['jugador', 78, 18, 3], ['jugador', 82, 48, 4], ['jugador', 60, 56, 5], ['balon', 30, 30]]),
  ];
}
function handballTacticaSeed() {
  const bp = (type, x, y, label) => ({ id: uid('bp'), type, x, y, label: label ?? null });
  const bd = (specs) => ({ sport: 'Balonmano', pieces: specs.map((s) => bp(s[0], s[1], s[2], s[3])) });
  const D = (id, name, cat, duration, intensity, equipment, objective, tags, steps, board, fav) =>
    ({ id, name, cat, duration, intensity, equipment, objective, tags: ['balonmano', 'tacticahandball', ...tags], positions: [], defRoles: [], levels: [], steps, board: bd(board), fav: !!fav, video: '' });
  const list = [
    D('h31', 'Lee la defensa en 3 segundos', 'Táctico', 12, 'Media', 'Balones, petos y conos', 'Contar a los adelantados, anunciar la defensa y elegir la primera acción en 3 segundos', ['lectura', 'ataque', 'decisión'],
      ['El equipo atacante circula el balón con calma mientras la defensa cambia sin avisar entre 6-0, 5-1, 4-2 y 3-3.', 'Al silbato, el central grita la defensa que ve contando cuántos hay adelantados y el equipo tiene 3 segundos para ejecutar la primera acción correcta.', 'Si la anuncian mal, la posesión se repite desde el saque; si aciertan, el ataque sigue hasta el tiro.', 'Rotar quién lee (central y laterales) y cambiar de defensa en cada ataque, para no seguir atacando a la defensa anterior.'],
      [['jugador', 30, 16, 1], ['jugador', 24, 34, 2], ['jugador', 30, 52, 3], ['jugador', 52, 34, 4], ['rival', 74, 12, 1], ['rival', 78, 34, 2], ['rival', 74, 56, 3], ['balon', 40, 26]]),
    D('h32', 'Atacar la 6-0: amenaza desde 9 m y fija', 'Táctico', 15, 'Media', 'Balones, petos, conos y portería', 'Romper el muro 6-0 amenazando desde fuera, fijando a dos defensores y pasando al que queda libre', ['ataque', '6-0', 'fijación'],
      ['El lateral recibe en carrera hacia dentro y amenaza el tiro de 9 m: si el defensor no sale, tira; si sale, el hueco a su espalda es del pivote, colocado entre dos defensores y pegado a uno.', 'El central ataca de verdad el espacio entre los dos centrales defensivos hasta obligarles a cerrarse sobre él.', 'En ese momento el lateral contrario queda solo: pase del central a su lateral, que penetra o lanza según le llegue la ayuda.', 'Si la 6-0 nunca sale y no hay lanzadores de 9 m, usar cruces para obligar a dos defensores a decidir a la vez quién sigue a quién.'],
      [['jugador', 30, 10, 1], ['jugador', 46, 24, 2], ['jugador', 30, 58, 3], ['jugador', 58, 44, 4], ['jugador', 62, 24, 5], ['jugador', 50, 34, 'P'], ['rival', 74, 10, 1], ['rival', 78, 26, 2], ['rival', 78, 44, 3], ['rival', 74, 58, 4], ['balon', 52, 20]]),
    D('h33', 'Atacar la 5-1: a la espalda del avanzado', 'Táctico', 15, 'Media', 'Balones, petos y conos', 'No pelearse con el avanzado: pivote a su espalda y balón de lateral a lateral hasta que llegue tarde', ['ataque', '5-1', 'pivote'],
      ['El pivote se mueve sin balón a la espalda del adelantado y gana esa posición antes de recibir.', 'El balón viaja de lateral a lateral sin pasar siempre por el central: el avanzado corre más que el balón y en cada viaje llega un poco más tarde.', 'Cuando llegue tarde, el lateral penetra entre el avanzado y la línea obligándole a elegir: pararte a ti o vigilar al pivote.', 'Variante: un extremo o lateral entra sin balón como segundo pivote, para que cinco defensores tengan que controlar a dos pivotes.'],
      [['jugador', 28, 12, 1], ['jugador', 42, 28, 2], ['jugador', 28, 56, 3], ['jugador', 55, 42, 4], ['jugador', 52, 50, 'P'], ['rival', 46, 34, 1], ['rival', 72, 14, 2], ['rival', 76, 34, 3], ['rival', 72, 54, 4], ['balon', 35, 20]]),
    D('h34', 'Atacar la 3-3: extremo como segundo pivote', 'Táctico', 15, 'Alta', 'Balones, petos y conos', 'Ocupar el espacio entre líneas con el extremo y decidir según lo que haga su defensor', ['ataque', '3-3', 'extremo'],
      ['El extremo entra sin balón entre las dos líneas y se coloca como segundo pivote, en el hueco que dejan solo tres defensores atrás.', 'Si su defensor NO le sigue: un pivote bloquea al adelantado y el lateral penetra dentro; si ayuda el de atrás, pase al pivote solo; si nadie sale, suspensión.', 'Si su defensor SÍ le sigue: se vacía la zona exterior y el lateral penetra por ese pasillo libre; si le ayudan desde dentro, otra vez aparece el pivote.', 'Prohibido dormir el balón con pases horizontales: cada pase busca el hueco entre líneas.'],
      [['jugador', 28, 10, 1], ['jugador', 44, 26, 2], ['jugador', 28, 58, 3], ['jugador', 56, 40, 4], ['jugador', 50, 34, 'P'], ['rival', 40, 16, 1], ['rival', 52, 30, 2], ['rival', 40, 52, 3], ['balon', 36, 22]]),
    D('h35', 'Atacar la 4-2: el central por el pasillo central', 'Táctico', 15, 'Media', 'Balones, petos, conos y portería', 'Penetrar entre los dos adelantados con el central y liberar a los laterales con bloqueos', ['ataque', '4-2', 'bloqueo'],
      ['Los dos adelantados suelen caer sobre los laterales: el pasillo entre ambos lo ocupa el central, que penetra con decisión hacia el centro.', 'Un defensor de la línea tendrá que salir a pararlo y quedarán tres atrás: el pivote ocupa el hueco y recibe a su espalda.', 'Recurso lateral: un lateral entra como segundo pivote sin balón; si su adelantado le sigue, ya no es una 4-2, sino una 5-1 con un lado vacío.', 'Recurso bloqueo: el pivote sale y bloquea por dentro a un adelantado para que el lateral lance de 9 m.'],
      [['jugador', 24, 10, 1], ['jugador', 44, 34, 2], ['jugador', 24, 58, 3], ['jugador', 56, 48, 4], ['jugador', 52, 34, 'P'], ['rival', 38, 20, 1], ['rival', 38, 48, 2], ['rival', 72, 18, 3], ['rival', 76, 34, 4], ['rival', 72, 50, 5], ['balon', 36, 30]]),
    D('h36', 'Recibir en carrera, atraer y luego pasar', 'Táctico', 12, 'Media', 'Balones, petos y conos', 'Evitar los tres errores: recibir parado, pasar sin atraer a nadie y un pivote que espera quieto', ['ataque', 'fijación', 'pivote'],
      ['Condición de recepción: prohibido recibir parado; cada receptor entra en carrera atacando ya un hueco.', 'Condición de pase: antes de soltar el balón hay que atraer a un defensor hacia ti (penetrar o fintar); si pasas sin atraer a nadie, la posesión se repite.', 'Condición de pivote: debe bloquear, cambiar de posición o marcar una línea de pase clara; si espera quieto, su defensor queda libre para ayudar y se ataca en inferioridad.', 'Contra 6-0 y 5-1 alternando cada 3 minutos; el entrenador para el juego en cada error y se reanuda desde el fallo.'],
      [['jugador', 28, 16, 1], ['jugador', 40, 34, 2], ['jugador', 28, 52, 3], ['jugador', 52, 44, 4], ['jugador', 54, 34, 'P'], ['rival', 70, 16, 1], ['rival', 76, 34, 2], ['rival', 70, 52, 3], ['balon', 34, 26]]),
  ];
  const meta = {
    h32: { levels: ['infantil', 'cadete', 'juvenil', 'senior'], positions: ['Lateral', 'Central', 'Pivote'], defRoles: ['dos', 'ultimo'] },
    h33: { levels: ['infantil', 'cadete', 'juvenil', 'senior'], positions: ['Pivote', 'Central', 'Lateral', 'Extremo'], defRoles: ['avanzado'] },
    h34: { levels: ['cadete', 'juvenil', 'senior'], positions: ['Extremo', 'Lateral', 'Pivote'], defRoles: ['avanzado', 'tres'] },
    h35: { levels: ['cadete', 'juvenil', 'senior'], positions: ['Central', 'Pivote', 'Lateral'], defRoles: ['avanzado', 'dos'] },
    h36: { levels: ['infantil', 'cadete', 'juvenil', 'senior'], positions: ['Central', 'Pivote'], defRoles: [] },
  };
  list.forEach((d) => { const m = meta[d.id]; if (m) { d.levels = m.levels; d.positions = m.positions; d.defRoles = m.defRoles; } });
  return list;
}
function handballTactica2Seed() {
  const bp = (type, x, y, label) => ({ id: uid('bp'), type, x, y, label: label ?? null });
  const bd = (specs) => ({ sport: 'Balonmano', pieces: specs.map((s) => bp(s[0], s[1], s[2], s[3])) });
  const D = (id, name, cat, duration, intensity, equipment, objective, tags, steps, board, fav) =>
    ({ id, name, cat, duration, intensity, equipment, objective, tags: ['balonmano', 'tacticahandball', ...tags], positions: [], defRoles: [], levels: [], steps, board: bd(board), fav: !!fav, video: '' });
  const list = [
    D('h37', 'El extremo elige dónde lanzar mirando al portero', 'Táctico', 12, 'Media', 'Balones, conos y portería', 'Elegir palo corto, cruzado con rosca o vaselina según cómo se coloque el portero, ganando ángulo hacia dentro', ['extremo', 'tiro', 'portero'],
      ['El extremo recibe en carrera cerca de la línea de fondo y salta hacia dentro al lanzar: desde dentro se ve mucha más portería que pegado a la línea.', 'El entrenador-portero varía su posición en cada repetición y el extremo decide el tipo de tiro antes de saltar.', 'Si el portero tapa el palo corto, tiro cruzado (con rosca si hace falta); si sale a reducir el ángulo y pierde altura, vaselina; si se va al palo largo, palo corto y fuerte.', 'Repetir por ambos lados y contar aciertos cambiando la señal del portero cada dos lanzamientos.'],
      [['jugador', 30, 10, 1], ['jugador', 44, 34, 2], ['jugador', 14, 58, 2], ['rival', 96, 34, 'P'], ['balon', 36, 22], ['cono', 20, 8], ['cono', 20, 60]]),
    D('h38', 'El central decide antes de recibir', 'Táctico', 12, 'Media', 'Balones, petos y conos', 'Leer la defensa antes del pase, fijar entre los dos centrales y tener la jugada elegida para el pasivo', ['central', 'lectura', 'fijación'],
      ['Antes de recibir, el central escanea: cuenta a los adelantados y ya sabe qué va a hacer con el balón.', 'Si la defensa está cerrada (6-0), circula y fija; si está abierta (5-1), pide jugar con dos pivotes ocupando la espalda del adelantado.', 'Su arma es la fijación: ataca el hueco entre los dos centrales para obligar a ayudar; si el lateral ayuda sobre él, pase a su lateral, que queda solo.', 'Con el brazo del árbitro levantado (pasivo) solo quedan cuatro pases: practicar secuencias de cuatro pases que acaben en tiro antes del quinto.'],
      [['jugador', 34, 12, 1], ['jugador', 42, 34, 2], ['jugador', 34, 56, 3], ['jugador', 62, 34, 4], ['rival', 68, 16, 1], ['rival', 76, 34, 2], ['rival', 68, 52, 3], ['balon', 38, 28]]),
    D('h39', 'El pivote: posición, bloqueo y continuación', 'Táctico', 12, 'Media', 'Balones, petos, conos y portería', 'Ocupar el hueco correcto sin balón, bloquear al defensor del lateral y continuar girando hacia portería', ['pivote', 'bloqueo', 'continuación'],
      ['El pivote trabaja sin balón: ocupa el hueco entre los dos centrales (o entre central y lateral), nunca pegado a un defensor, y llega a esa posición antes de recibir.', 'Bloquea al defensor del lateral para dejarle lanzar de 9 m o penetrar con ventaja.', 'Tras el bloqueo, gira hacia portería (continuación) y ofrece el pase a la espalda del defensor que ha salido al bloqueo.', 'Si nadie ayuda al bloqueo, recibe entre líneas, gira de cara y descarga al lado contrario antes de que cierre la defensa.'],
      [['jugador', 30, 12, 1], ['jugador', 40, 34, 2], ['jugador', 30, 56, 3], ['jugador', 58, 46, 4], ['rival', 68, 20, 1], ['rival', 74, 40, 2], ['rival', 68, 52, 3], ['balon', 36, 26]]),
  ];
  const meta = {
    h37: { levels: ['infantil', 'cadete', 'juvenil', 'senior'], positions: ['Extremo'], defRoles: [] },
    h38: { levels: ['infantil', 'cadete', 'juvenil', 'senior'], positions: ['Central', 'Lateral'], defRoles: [] },
    h39: { levels: ['infantil', 'cadete', 'juvenil', 'senior'], positions: ['Pivote', 'Lateral'], defRoles: ['dos', 'ultimo'] },
  };
  list.forEach((d) => { const m = meta[d.id]; if (m) { d.levels = m.levels; d.positions = m.positions; d.defRoles = m.defRoles; } });
  return list;
}
function handballBadWeatherSeed() {
  const bp = (type, x, y, label) => ({ id: uid('bp'), type, x, y, label: label ?? null });
  const bd = (specs) => ({ sport: 'Balonmano', pieces: specs.map((s) => bp(s[0], s[1], s[2], s[3])) });
  const D = (id, name, cat, duration, intensity, equipment, objective, tags, steps, board, fav) =>
    ({ id, name, cat, duration, intensity, equipment, objective, tags: ['balonmano', 'mal-tiempo', 'interior', ...tags], positions: [], defRoles: [], levels: [], steps, board: bd(board), fav: !!fav, video: '' });
  const list = [
    D('h40', 'El corro de pases', 'Calentamiento', 8, 'Media', 'Balones y petos', 'Calentamiento bajo techo con pases rápidos y atención en un corro pequeño', ['juego', 'pase', 'rondo'],
      ['Círculo con un jugador al centro (con peto) y el resto fuera pasándose el balón a un toque, sin parar de moverse.', 'Hay que pasar de un lado al otro sin que el del medio intercepte; si toca el balón, cambia con quien perdió el pase.', 'Solo vale un toque y dos pasos con el balón: todo pasa rápido y en muy poco espacio, ideal bajo techo.', 'Añadir que tras recibir hay que mirar al otro lado antes de pasar.'],
      [['jugador', 24, 14, 1], ['jugador', 50, 8, 2], ['jugador', 76, 14, 3], ['jugador', 82, 38, 4], ['jugador', 64, 56, 5], ['jugador', 36, 56, 6], ['rival', 50, 34, 1], ['balon', 38, 24]]),
    D('h41', 'Globos en equipo', 'Calentamiento', 10, 'Baja', 'Globos o pelotas blandas', 'Golpear y pasar en grupo manteniendo los globos en el aire sin correr', ['juego', 'globos', 'coordinación'],
      ['Dos equipos separados por una línea (o una red imaginaria) y un globo o pelota blanda por equipo.', 'Hay que mantener el globo en el aire pasándolo de compañero en compañero con dos manos; cada pase vale y el equipo cuenta su racha.', 'Si el globo cae al suelo, la racha vuelve a cero: objetivo común, sin persecuciones ni choques.', 'Para subir la dificultad: máximo dos toques por jugador y sin que el mismo pase dos veces seguidas.'],
      [['jugador', 24, 16, 1], ['jugador', 28, 52, 2], ['jugador', 50, 34, 3], ['rival', 72, 16, 1], ['rival', 76, 52, 2], ['balon', 50, 20], ['balon', 62, 44]]),
    D('h42', 'El espejo con balón', 'Calentamiento', 8, 'Baja', 'Balones', 'Movilidad, coordinación y bote propio frente a frente en muy poco espacio', ['espejo', 'movilidad', 'bote'],
      ['Parejas frente a frente a un palmo de distancia: uno es el líder y mueve balón y cuerpo (bote bajo, bote alto, pase por la espalda, movilidad de hombros).', 'El compañero-espejo copia cada gesto a la vez, mirando el balón del líder.', 'Sin desplazarse del sitio: todo el calentamiento de manos, pies y tronco en una baldosa por persona.', 'Cambiar de líder cada minuto y terminar con 20 segundos de bote rápido con ambas manos.'],
      [['jugador', 38, 34, 1], ['rival', 62, 34, 1], ['jugador', 38, 14, 2], ['rival', 62, 14, 2], ['balon', 36, 30]]),
    D('h43', 'Circuito bajo techo', 'Físico', 15, 'Media', 'Balones, conos y colchonetas si hay', 'Entrenamiento completo bajo techo en estaciones cortas y sin salir del gimnasio', ['circuito', 'estaciones'],
      ['Montar 4 estaciones en las esquinas: pases contra la pared, slalom de bote entre conos, movilidad en el suelo (colchoneta) y tiro suave a una diana o portería pequeña.', '45 segundos por estación y descanso caminando al cambiar; dos vueltas completas.', 'Todo con balón o peso corporal: nada de carreras largas ni material que se moje.', 'La última estación manda parar antes de tiempo si el suelo está resbaladizo en las entradas.'],
      [['cono', 12, 12], ['cono', 30, 12], ['cono', 48, 12], ['jugador', 20, 34, 1], ['jugador', 50, 50, 2], ['jugador', 80, 24, 3], ['balon', 26, 30]]),
    D('h44', 'Mini-partido bajo techo', 'Táctico', 15, 'Alta', 'Balones, petos y porterías pequeñas o conos', 'Partidillo reducido y seguro cuando llueve o hace viento: sin contacto y con pase obligatorio antes de tirar', ['partidillo', 'mini'],
      ['Marcar dos porterías pequeñas con conos en una pista cubierta o zona techada de 3x3 o 4x4.', 'Regla de oro: hay que dar al menos un pase antes de tirar y nada de contacto ni robos directos; se defiende cortando líneas de pase.', 'Goles cortos y rápidos: a los 3 minutos cambian los equipos o un jugador rota a árbitro-contador de pases.', 'Si aparece viento fuerte o lluvia lateral, ni se sale: todo el partido queda bajo techo.'],
      [['jugador', 30, 16, 1], ['jugador', 44, 30, 2], ['jugador', 58, 16, 3], ['rival', 62, 52, 1], ['rival', 48, 44, 2], ['rival', 72, 40, 3], ['cono', 8, 29], ['cono', 8, 39], ['cono', 92, 29], ['cono', 92, 39], ['balon', 50, 34]]),
  ];
  const meta = {
    h44: { levels: ['infantil', 'cadete', 'juvenil', 'senior'], positions: [], defRoles: [] },
  };
  list.forEach((d) => { const m = meta[d.id]; if (m) { d.levels = m.levels; d.positions = m.positions; d.defRoles = m.defRoles; } });
  return list;
}
function handballRainSeed() {
  const bp = (type, x, y, label) => ({ id: uid('bp'), type, x, y, label: label ?? null });
  const bd = (specs) => ({ sport: 'Balonmano', pieces: specs.map((s) => bp(s[0], s[1], s[2], s[3])) });
  const D = (id, name, cat, duration, intensity, equipment, objective, tags, steps, board, fav) =>
    ({ id, name, cat, duration, intensity, equipment, objective, tags: ['balonmano', 'mal-tiempo', 'interior', 'lluvia', ...tags], positions: [], defRoles: [], levels: [], steps, board: bd(board), fav: !!fav, video: '' });
  const list = [
    D('h45', 'La diana de pases', 'Calentamiento', 10, 'Media', 'Balones, conos y petos', 'Precisión de pase derribando conos bajo techo por relevos', ['diana', 'precisión', 'relevos'],
      ['Dos equipos en fila y una diana de conos al fondo del gimnasio o de la zona techada.', 'Por turnos, cada jugador avanza botando hasta la línea cercana y lanza el balón buscando derribar un cono-diana.', 'Si derriba, suma para su equipo, recoge el balón y lo pasa al siguiente de la fila; si falla, el cono se queda donde está.', 'Gana el equipo que derriba más conos en el tiempo dado; con lluvia fuera, todo el juego queda dentro.'],
      [['cono', 92, 18], ['cono', 92, 34], ['cono', 92, 50], ['jugador', 16, 18, 1], ['jugador', 16, 34, 2], ['jugador', 16, 50, 3], ['rival', 30, 26, 1], ['rival', 30, 44, 2], ['balon', 24, 30]]),
    D('h46', 'Cuadro de bote: posesión botando', 'Calentamiento', 10, 'Alta', 'Balones, conos y petos', 'Mantener la posesión botando en un cuadrado pequeño resistiendo a dos defensores', ['bote', 'posesión', 'rondo'],
      ['Cuadrado de 8×8 m con conos: 4 atacantes con balón dentro y 2 defensores con peto.', 'Los atacantes se pasan y botan sin salir del cuadro; con el balón solo valen tres botes y tres pasos.', 'El defensor roba tocando el balón (sin empujar al jugador); si roba, cambia con quien perdió el balón.', 'Perfecto bajo techo: apenas hay desplazamientos y todo el trabajo es de manos, bote y desmarque corto.'],
      [['cono', 22, 10], ['cono', 78, 10], ['cono', 22, 58], ['cono', 78, 58], ['jugador', 32, 22, 1], ['jugador', 68, 22, 2], ['jugador', 32, 46, 3], ['jugador', 68, 46, 4], ['rival', 48, 30, 1], ['rival', 54, 42, 2], ['balon', 40, 34]]),
    D('h47', 'Porteros en cadena bajo techo', 'Calentamiento', 12, 'Media', 'Balones y una portería pequeña o conos', 'Calentar al portero en poco espacio con lanzamientos suaves y progresivos desde cerca', ['portero', 'tiro'],
      ['Dos lanzadores a 5-6 m de una portería pequeña (o dos conos) lanzan suave al cuerpo del portero, que devuelve el balón a mano.', 'Subir la potencia y variar ángulos: arriba, abajo y esquinas, siempre empezando muy suave.', 'Cada 6 lanzamientos rota el lanzador y el portero cambia de lado si hay dos porterías.', 'Con pelotas blandas si el espacio es muy reducido o el techo está cerca.'],
      [['rival', 96, 34, 'P'], ['jugador', 55, 18, 1], ['jugador', 55, 50, 2], ['balon', 62, 34], ['cono', 97, 28], ['cono', 97, 40]]),
    D('h48', 'El tesoro de conos', 'Calentamiento', 10, 'Alta', 'Conos y balones', 'Relevo bajo techo llevando conos a tu base sin dejar de botar', ['relevo', 'juego'],
      ['Dos bases en los extremos de la zona techada y un tesoro de conos en el centro.', 'Al aviso, un jugador de cada equipo sale botando, coge un cono del centro y vuelve botando a su base para entregarlo al siguiente.', 'Sin saltos ni empujones: el bote tiene que seguir vivo en todo el recorrido; si se escapa el balón, se vuelve a empezar desde la base.', 'Cuenta los conos de cada base al terminar el tiempo y cambian los relevistas.'],
      [['cono', 50, 28], ['cono', 50, 34], ['cono', 50, 40], ['jugador', 12, 24, 1], ['jugador', 12, 44, 2], ['rival', 88, 24, 1], ['rival', 88, 44, 2], ['balon', 20, 34]]),
    D('h49', 'Pase y cambio en corro', 'Calentamiento', 8, 'Baja', 'Balones y petos', 'Atención y pase rápido en corro cambiando de sitio al silbato, sin apenas espacio', ['corro', 'pase', 'atención'],
      ['Círculo con un balón por grupo pequeño: pases a un toque cada vez más rápidos, siempre al compañero de al lado o al de enfrente.', 'Al silbato, todos cambian de sitio en dos pasos con el balón en la mano y el pase sigue sin parar.', 'Si el pase cae al suelo, el grupo cuenta un error y sale otro balón de reserva sin perseguirlo lejos.', 'Ideal para días de lluvia: todo ocurre en un corro y nadie se desplaza más de dos pasos.'],
      [['jugador', 24, 14, 1], ['jugador', 50, 8, 2], ['jugador', 76, 14, 3], ['jugador', 82, 38, 4], ['jugador', 64, 56, 5], ['jugador', 36, 56, 6], ['jugador', 18, 38, 7], ['balon', 38, 24]]),
    D('h50', 'Rotaciones sin balón bajo techo', 'Táctico', 15, 'Baja', 'Balones, petos y conos', 'Estudiar las rotaciones contra 6-0 y 5-1 caminando, perfectas para un día de lluvia sin poder correr', ['rotaciones', 'táctica', '6-0', '5-1'],
      ['Conos marcan a los defensores (sin defensores vivos al principio): el equipo camina las rotaciones a velocidad de paseo.', 'Contra la 6-0: amenaza desde 9 m, el central fija a dos y el lateral contrario queda libre; caminar la secuencia hasta el tiro imaginario.', 'A la señal cambia la foto a 5-1: pivote a la espalda del avanzado y balón de lateral a lateral sin pasar siempre por el central.', 'Al final, hacerlo con defensores vivos pero a trote suave y sin contacto, solo para comprobar que la rotación sale.'],
      [['jugador', 30, 12, 1], ['jugador', 44, 30, 2], ['jugador', 30, 56, 3], ['jugador', 56, 42, 4], ['jugador', 54, 34, 'P'], ['rival', 72, 14, 1], ['rival', 80, 34, 2], ['rival', 72, 54, 3], ['balon', 34, 24]]),
  ];
  const meta = {
    h50: { levels: ['infantil', 'cadete', 'juvenil', 'senior'], positions: ['Central', 'Pivote', 'Lateral'], defRoles: ['avanzado', 'dos', 'ultimo'] },
  };
  list.forEach((d) => { const m = meta[d.id]; if (m) { d.levels = m.levels; d.positions = m.positions; d.defRoles = m.defRoles; } });
  return list;
}
/* Semana @tacticahandball: vídeos ya tratados (no duplicar en futuras pasadas):
   largo V4chQJaAy7E (h31-h36) · cortos 68plCNQ7m9Q (h37), lufXvQlySaM (h38), _hGd_8JrhsI (h39),
   qQ68TLN1QY4 y BTNLwqgcZyA (cubiertos por h34/h35), 9DawyG7bQ5E (cubierto por h36),
   CZxM2dySkRE (h51), zfvLJwXLwtw (h52-h54), BeEsxXW-NQA (h55), TxUNd6Km8zM (h56),
   DAqUgkiTDO4 (h57), wCxl2wSe6Qk (h58), 1VLb-f2Cv1A (h59), uZueNallh6M (h60). */
function handballTactica3Seed() {
  const bp = (type, x, y, label) => ({ id: uid('bp'), type, x, y, label: label ?? null });
  const bd = (specs) => ({ sport: 'Balonmano', pieces: specs.map((s) => bp(s[0], s[1], s[2], s[3])) });
  const D = (id, name, cat, duration, intensity, equipment, objective, tags, steps, board, fav) =>
    ({ id, name, cat, duration, intensity, equipment, objective, tags: ['balonmano', 'tacticahandball', ...tags], positions: [], defRoles: [], levels: [], steps, board: bd(board), fav: !!fav, video: '' });
  const list = [
    D('h51', 'Atacar al que flota o presiona arriba', 'Táctico', 15, 'Media', 'Balones, petos y conos', 'Usar el espacio a la espalda: recibir en movimiento, desmarque en profundidad y bloqueo del pivote al adelantado', ['ataque', 'presión', 'flotación'],
      ['Contra la flotación, el receptor recoge el balón en movimiento amenazando el lanzamiento: si el defensor sale tarde, tiro; si sale rápido, penetración a su espalda.', 'Contra la presión adelantada, el lateral se desmarca en profundidad y el compañero le mete un pase por encima al espacio libre.', 'El pivote bloquea por dentro al defensor más adelantado, convirtiendo la presión en un dos contra uno para el lateral.', 'Traducir al ejercicio: 6 contra 5 con un defensor que flota entre líneas y otro que salta a presionar por turnos, anotando cada vez que se explota su espalda.'],
      [['jugador', 28, 12, 1], ['jugador', 44, 30, 2], ['jugador', 28, 56, 3], ['jugador', 54, 44, 4], ['jugador', 52, 34, 'P'], ['rival', 48, 22, 1], ['rival', 74, 18, 2], ['rival', 78, 38, 3], ['balon', 36, 22]]),
    D('h52', '2 contra 1 en continuidad: fija y pasa', 'Táctico', 10, 'Media', 'Balones, petos y conos', 'Atacar fijando al defensor y pasar en el momento justo mientras el defensor aprende a temporizar', ['2x1', 'continuidad', 'fijación'],
      ['Dos atacantes avanzan en continuidad: el que lleva el balón ataca al defensor y le fija antes de pasar.', 'El compañero se mantiene abierto en línea de pase, sin adelantarse, para recibir tras la fijación.', 'El defensor no se tira a robar: temporiza, aguanta sobre las piernas y espera el pase para saltar a la línea.', 'Cambiar los roles cada 3 minutos y contar cuántas continuidades acaban en tiro cómodo.'],
      [['jugador', 18, 20, 1], ['jugador', 18, 48, 2], ['rival', 55, 34, 1], ['rival', 95, 34, 'P'], ['balon', 28, 30]]),
    D('h53', '3 contra 3 en medio campo: solo pivote o penetración', 'Táctico', 12, 'Media', 'Balones, petos y conos', 'Atacar en medio campo buscando gol tras pase al pivote o tras penetración, sin lanzamientos lejanos cómodos', ['3x3', 'pivote', 'penetración'],
      ['3 contra 3 en medio campo con dos porterías pequeñas o una a portería reglamentaria según el espacio.', 'Solo vale gol tras pase al pivote (con el pivote girado o descargando) o tras penetración hasta el borde del área.', 'El tiro exterior sin ventaja no suma: si el último pase no crea superioridad, la posesión continúa.', 'Defensa activa cortando líneas de pase al pivote; cambiar atacantes cada 3 minutos.'],
      [['jugador', 22, 16, 1], ['jugador', 30, 34, 2], ['jugador', 22, 52, 3], ['jugador', 52, 40, 'P'], ['rival', 62, 20, 1], ['rival', 66, 38, 2], ['rival', 62, 54, 3], ['balon', 34, 28]]),
    D('h54', '1 contra 1 en franjas: dos fintas máximo', 'Táctico', 10, 'Alta', 'Balones, petos y conos', 'Decidir rápido en el uno contra uno: máximo dos fintas y el defensor sin cruzar los pies', ['1x1', 'fintas', 'defensa'],
      ['Franjas del campo delimitadas con conos: el atacante parte de una y debe superar a su defensor antes de la siguiente línea.', 'Máximo dos fintas por acción: a la segunda, o penetras o el turno acaba y se repite.', 'El defensor trabaja sin cruzar los pies (desplazamientos laterales cortos) y sin empujar; roba solo si toca el balón.', 'Anotar duelos ganados por cada uno y cambiar roles cada minuto.'],
      [['jugador', 24, 34, 1], ['rival', 48, 38, 1], ['rival', 95, 34, 'P'], ['balon', 32, 32], ['cono', 36, 10], ['cono', 36, 58], ['cono', 64, 10], ['cono', 64, 58]]),
    D('h55', 'Contraataque en 3 oleadas', 'Táctico', 15, 'Alta', 'Balones, petos, conos y portero', 'Desplegarse tras recuperar en tres oleadas con funciones claras hasta llegar al posicional', ['contraataque', 'oleadas', 'transición'],
      ['Primera oleada: los extremos salen al robo y buscan el pase largo del portero (o del recuperador) nada más recuperar.', 'Segunda oleada: central y laterales llegan por el centro a toda velocidad antes de que la defensa se organice.', 'Tercera oleada: el pivote llega el último a su hueco entre defensores y el ataque pasa a posicional sin perder ritmo.', 'Si la primera oleada no tiene superioridad clara, no forzar: abrir y esperar a la segunda oleada.'],
      [['jugador', 12, 10, 1], ['jugador', 12, 58, 2], ['jugador', 30, 34, 3], ['jugador', 38, 18, 4], ['jugador', 44, 44, 5], ['jugador', 62, 34, 'P'], ['rival', 84, 20, 1], ['rival', 86, 48, 2], ['balon', 20, 20]]),
    D('h56', 'Extremo rectificado: recepción, giro y decisión', 'Táctico', 12, 'Media', 'Balones, conos y portería', 'Para el diestro en el extremo derecho: recibir y batir abriendo ángulo, girar en el aire y decidir contra el portero', ['extremo', 'tiro', 'giro'],
      ['Bloque 1, recepción y batida: recibir con el balón ya en la mano derecha y saltar con la izquierda hacia dentro para abrir el ángulo, no quedarse pegado a la línea.', 'Bloque 2, giro en el aire: brazo armado alto y tronco rotado hacia portería, con conos marcando palo corto y palo largo como referencias.', 'Bloque 3, con portero y decisión: mirar al portero en el aire; si cierra el corto, lanzar al largo; si espera el largo, palo corto.', 'Repetir también al otro lado con el tiempo (zurdos al izquierdo) cambiando el pie de batida.'],
      [['jugador', 28, 56, 1], ['jugador', 40, 34, 2], ['rival', 96, 34, 'P'], ['balon', 32, 50], ['cono', 92, 26], ['cono', 92, 42]]),
    D('h57', 'El cruce bien hecho: arrastrar y recibir lanzado', 'Táctico', 12, 'Media', 'Balones, petos y conos', 'Cruzar arrastrando al defensor para que el compañero reciba lanzado y aparezca el hueco en el cambio', ['cruce', 'fijación'],
      ['Un cruce no es cambiarse de sitio: es arrastrar a tu defensor para que tu compañero llegue lanzado a recibir.', 'El que tiene el balón ataca el espacio entre dos defensores y fija al par del compañero que va a cruzar.', 'El que cruza pasa por la espalda a toda velocidad y recibe justo cuando el defensor tiene que decidir.', 'Si los defensores cambian de oponente, el hueco aparece en el cambio: pase de vuelta al primero, que continúa penetrando hacia dentro.'],
      [['jugador', 26, 18, 1], ['jugador', 34, 40, 2], ['jugador', 52, 26, 3], ['rival', 58, 22, 1], ['rival', 62, 44, 2], ['balon', 30, 28]]),
    D('h58', 'Cuándo hacer el impar en defensa', 'Táctico', 15, 'Media', 'Balones, petos y conos', 'Salir a ayudar al compañero solo cuando el pase rival es lento o bombeado, cubriendo el hueco por dentro', ['defensa', 'ayudas', 'impar'],
      ['El impar es salir a un atacante que no es el tuyo: se lee en el pase del central al lateral antes de que llegue.', 'Si el pase es lento o bombeado, el exterior salta a la línea de pase a interceptarlo y su compañero de dos tapa el hueco por dentro.', 'Si el pase es rápido y tenso, no se salta: se mantiene la posición, porque salir tarde deja solo al extremo en el ángulo.', 'Practicarlo en 6 contra 6 con consigna: el entrenador premia cada impar bien temporizado y para el juego si genera gol fácil.'],
      [['jugador', 24, 12, 1], ['jugador', 38, 30, 2], ['jugador', 24, 56, 3], ['jugador', 52, 44, 4], ['rival', 66, 16, 1], ['rival', 72, 34, 2], ['rival', 66, 52, 3], ['rival', 86, 30, 4], ['balon', 32, 24]]),
    D('h59', 'Defender al pivote: detrás, al lado, nunca delante', 'Táctico', 12, 'Media', 'Balones, petos y conos', 'Colocarse según llegue el balón: por detrás si está lejos, al lado del balón si se acerca, jamás por delante', ['defensa', 'pivote'],
      ['Con el balón lejos, defender al pivote por detrás: así ves al pivote y al balón a la vez.', 'Cuando el balón se acerca y el brazo del pasador se arma en la línea de pase, colocarse al lado del balón del pivote.', 'Nunca por delante: si te pones delante, te bombean el balón por encima y el pivote se queda solo ante el portero.', 'Ejercicio en 6 contra 6 condicionado: punto doble si el pivote recibe solo por un error de colocación del defensor.'],
      [['jugador', 28, 14, 1], ['jugador', 40, 34, 2], ['jugador', 28, 54, 3], ['jugador', 60, 30, 'P'], ['rival', 64, 24, 1], ['rival', 70, 38, 2], ['rival', 60, 52, 3], ['rival', 78, 34, 'PV'], ['balon', 36, 26]]),
    D('h60', 'Blocaje y palo corto: repartir la portería', 'Táctico', 12, 'Media', 'Balones, conos y portería', 'Ante el tiro de 9 m, el defensor cierra el palo largo con el blocaje y el portero se queda el corto', ['defensa', 'blocaje', 'portero'],
      ['En cada tiro de 9 m, el defensor que sale al lanzador hace el blocaje (brazos arriba, cuerpo entre balón y portería) cerrando el palo largo.', 'El portero se coloca para el palo corto, sabiendo que el largo lo tapa el blocaje: así se reparten toda la portería.', 'Si el defensor salta tarde o se aparta, el lanzador puede elegir dónde meterla: repetir la acción hasta que salga bien sincronizada.', 'Añadir que portero y defensor se hablen antes del tiro: «yo corto, tú largo» debe oírse en cada repetición.'],
      [['jugador', 36, 20, 1], ['jugador', 44, 44, 2], ['rival', 68, 34, 1], ['rival', 95, 34, 'P'], ['balon', 42, 28]]),
  ];
  const meta = {
    h51: { levels: ['infantil', 'cadete', 'juvenil', 'senior'], positions: ['Central', 'Lateral', 'Pivote'], defRoles: ['avanzado', 'dos'] },
    h53: { levels: ['infantil', 'cadete', 'juvenil', 'senior'], positions: ['Lateral', 'Central', 'Pivote'], defRoles: ['dos', 'ultimo'] },
    h55: { levels: ['cadete', 'juvenil', 'senior'], positions: ['Extremo', 'Central', 'Pivote', 'Portero'], defRoles: [] },
    h56: { levels: ['infantil', 'cadete', 'juvenil', 'senior'], positions: ['Extremo'], defRoles: [] },
    h57: { levels: ['cadete', 'juvenil', 'senior'], positions: ['Central', 'Lateral'], defRoles: ['dos', 'ultimo'] },
    h58: { levels: ['cadete', 'juvenil', 'senior'], positions: ['Lateral', 'Extremo'], defRoles: ['avanzado', 'dos', 'tres'] },
    h59: { levels: ['infantil', 'cadete', 'juvenil', 'senior'], positions: [], defRoles: ['ultimo', 'dos'] },
    h60: { levels: ['cadete', 'juvenil', 'senior'], positions: ['Lateral', 'Portero'], defRoles: ['dos', 'ultimo'] },
  };
  list.forEach((d) => { const m = meta[d.id]; if (m) { d.levels = m.levels; d.positions = m.positions; d.defRoles = m.defRoles; } });
  return list;
}
function applyHandballLevels(list) {
  const from = (id) => LEVELS.slice(LEVELS.findIndex((l) => l.id === id)).map((l) => l.id);
  const minMap = { h8: 'alevin', h9: 'infantil', h10: 'infantil', h12: 'infantil', h13: 'alevin', h15: 'infantil', h16: 'cadete', h17: 'cadete', h18: 'alevin', h19: 'infantil', h20: 'infantil', h22: 'cadete', h23: 'cadete', h24: 'cadete' };
  (list || []).forEach((d) => { if (minMap[d.id]) d.levels = from(minMap[d.id]); });
}
function applyHandballPositions(list) {
  const posMap = {
    h3: ['Lateral', 'Central'], h4: ['Portero'], h7: ['Central'], h8: ['Central', 'Lateral'],
    h9: ['Central', 'Lateral', 'Extremo', 'Pivote'], h11: ['Extremo'], h12: ['Pivote', 'Central'],
    h13: ['Extremo'], h16: ['Lateral'], h17: ['Extremo', 'Lateral'], h18: ['Lateral'],
    h20: ['Lateral', 'Central'], h22: ['Central', 'Lateral'],
  };
  const defMap = {
    h6: ['dos', 'ultimo'], h10: ['avanzado', 'dos'], h19: ['avanzado', 'dos', 'ultimo'],
    h23: ['avanzado', 'dos'], h24: ['avanzado', 'dos', 'tres'],
  };
  const arrowMap = {
    h8: [{ x1: 38, y1: 16, x2: 56, y2: 34, kind: 'paso' }, { x1: 16, y1: 34, x2: 38, y2: 34, kind: 'desplazamiento' }],
    h10: [{ x1: 50, y1: 30, x2: 66, y2: 22, kind: 'desplazamiento' }, { x1: 42, y1: 20, x2: 42, y2: 34, kind: 'paso' }],
    h12: [{ x1: 40, y1: 28, x2: 62, y2: 34, kind: 'paso' }, { x1: 44, y1: 36, x2: 84, y2: 36, kind: 'tiro' }],
  };
  (list || []).forEach((d) => {
    if (posMap[d.id]) d.positions = posMap[d.id];
    if (defMap[d.id]) d.defRoles = defMap[d.id];
    if (arrowMap[d.id] && d.board) d.board.arrows = arrowMap[d.id].map((a) => ({ id: uid('ar'), ...a }));
  });
}

/* ---------------- Datos de ejemplo (primera vez) ---------------- */
function seed() {
  const today = todayISO(), yesterday = addDaysISO(today, -1);
  const drills = [
    { id: 'd1', name: 'Trote progresivo y movilidad', cat: 'Calentamiento', duration: 8, intensity: 'Baja', equipment: 'Conos', objective: 'Activar el cuerpo y preparar articulaciones', steps: [
      'Trote muy suave durante 2 minutos rodeando el campo.',
      'Movilidad de cadera, tobillos y hombros: 8 repeticiones por lado.',
      'Subir el ritmo poco a poco en las dos últimas vueltas.',
      'Terminar con 4 aceleraciones cortas de 20 metros.'] },
    { id: 'd2', name: 'Pases en cuadrado', cat: 'Calentamiento', duration: 10, intensity: 'Media', equipment: 'Balones y conos', objective: 'Entrar en contacto con el balón y calentar el pase', steps: [
      'Formar un cuadrado de 8×8 m, un jugador por esquina.',
      'Pasar y seguir: quien pasa, corre a la esquina siguiente.',
      'A los 3 minutos, jugar a dos toques.',
      'Cambiar el sentido de circulación y repetir.'] },
    { id: 'd3', name: 'Saltos y reacción', cat: 'Calentamiento', duration: 6, intensity: 'Alta', equipment: 'Sin material', objective: 'Despertar piernas y reflejos', steps: [
      'En parejas, frente a frente a 3 metros.',
      'Saltos laterales y de tijera 30 segundos.',
      'A la señal, sprint de 10 metros y vuelta caminando.',
      'Repetir 4 rondas con descansos cortos.'] },
    { id: 'd4', name: 'Rondos 4 contra 2', cat: 'Táctico', duration: 12, intensity: 'Media', equipment: 'Petos y un balón', objective: 'Posesión, apoyo y lectura del juego', steps: [
      'Cuadrado de 7×7 m: 4 jugadores por fuera, 2 dentro que defienden.',
      'Los de fuera deben mantener el balón con pases rápidos.',
      'Si los defensas recuperan, cambian con los dos últimos que perdieron.',
      'Limitar a dos toques cuando el grupo lo domine.'] },
    { id: 'd5', name: 'Ataque 3 contra 2 con portero', cat: 'Táctico', duration: 15, intensity: 'Alta', equipment: 'Portería, portero y balones', objective: 'Finalizar y decidir en superioridad', steps: [
      'Dos grupos salen desde el centro: 3 atacantes contra 2 defensores.',
      'El ataque debe finalizar en menos de 8 segundos.',
      'El defensor que recupera contraataca hacia el cono contrario.',
      'Rotar roles cada 3 minutos y contar goles.'] },
    { id: 'd6', name: 'Partido 7 contra 7 dirigido', cat: 'Táctico', duration: 20, intensity: 'Alta', equipment: 'Campo reducido y petos', objective: 'Transferir lo trabajado al juego real', steps: [
      'Campo de 40×30 m, dos equipos de 7.',
      'Dos toques máximo; si hay gol tras 3 pases, vale doble.',
      'Parar 30 segundos cada 5 minutos para corregir la presión.',
      'Relajar el ritmo los dos últimos minutos.'] },
    { id: 'd7', name: 'Circuito de fuerza', cat: 'Físico', duration: 15, intensity: 'Alta', equipment: 'Cargando peso corporal o mochilas', objective: 'Fuerza de tren inferior y tronco', steps: [
      'Cuatro estaciones: sentadillas, flexiones, zancadas y puente de glúteo.',
      '40 segundos de trabajo y 20 de descanso por estación.',
      'Completar 3 vueltas al circuito.',
      'Respirar con calma entre vueltas y mantener la técnica.'] },
    { id: 'd8', name: 'Intervalos 30/30', cat: 'Físico', duration: 12, intensity: 'Alta', equipment: 'Conos', objective: 'Resistencia a la intensidad del partido', steps: [
      'Carrera continua suave 2 minutos para entrar en tiempo.',
      '30 segundos rápidos y 30 segundos suaves, 8 repeticiones.',
      'Marcar un recorrido de ida y vuelta de 40 metros.',
      'Terminar andando y estirando 2 minutos.'] },
    { id: 'd9', name: 'Core y estabilidad', cat: 'Físico', duration: 8, intensity: 'Media', equipment: 'Colchonetas', objective: 'Equilibrio y control del tronco', steps: [
      'Plancha frontal 30 segundos y lateral 20 por lado.',
      'Curl-up lento, 12 repeticiones controlando la respiración.',
      'Puente a una pierna alternando cada 5 segundos.',
      'Cerrar con estiramientos suaves de todo el cuerpo.'] },
  ];
  // Esquemas visuales de ejemplo: un dibujo por ejercicio (se edita arrastrando piezas).
  const bp = (type, x, y, label) => ({ id: uid('bp'), type, x, y, label: label ?? null });
  const bd = (sport, specs) => ({ sport, pieces: specs.map(([t, x, y, l]) => bp(t, x, y, l)) });
  const boards = {
    d1: bd('Fútbol', [['cono',10,10],['cono',90,10],['cono',90,58],['cono',10,58],['jugador',25,52,1],['jugador',42,56,2],['jugador',58,56,3],['jugador',75,52,4],['balon',50,34]]),
    d2: bd('Fútbol', [['jugador',15,15,1],['jugador',85,15,2],['jugador',85,53,3],['jugador',15,53,4],['balon',50,34]]),
    d3: bd('Fútbol', [['jugador',30,18,1],['jugador',30,50,2],['jugador',70,18,3],['jugador',70,50,4],['balon',50,34]]),
    d4: bd('Fútbol', [['jugador',50,9,1],['jugador',91,34,2],['jugador',50,59,3],['jugador',9,34,4],['rival',40,29,1],['rival',60,39,2],['balon',50,34]]),
    d5: bd('Fútbol', [['jugador',14,34,1],['jugador',34,18,2],['jugador',34,50,3],['rival',66,25,1],['rival',66,43,2],['rival',93,34,3],['balon',49,34]]),
    d6: bd('Fútbol', [['jugador',8,34,1],['jugador',24,14,2],['jugador',24,54,3],['jugador',38,34,4],['rival',92,34,1],['rival',76,14,2],['rival',76,54,3],['rival',62,34,4],['balon',50,34]]),
    d7: bd('Fútbol', [['jugador',20,14,1],['jugador',80,14,2],['jugador',80,54,3],['jugador',20,54,4],['cono',50,14],['cono',50,54],['cono',50,34]]),
    d8: bd('Fútbol', [['cono',15,34],['cono',32,34],['cono',50,34],['cono',68,34],['cono',85,34],['jugador',15,52,1],['jugador',85,16,2]]),
    d9: bd('Fútbol sala', [['jugador',28,24,1],['jugador',50,24,2],['jugador',72,24,3],['jugador',28,44,4],['jugador',50,44,5],['jugador',72,44,6]]),
  };
  drills.forEach((d) => { if (boards[d.id]) d.board = boards[d.id]; if (d.id === 'd4' || d.id === 'd5') d.fav = true; });
  if (boards.d4) boards.d4.arrows = [
    { id: uid('ar'), x1: 50, y1: 10, x2: 88, y2: 30, kind: 'paso' },
    { id: uid('ar'), x1: 12, y1: 34, x2: 42, y2: 34, kind: 'desplazamiento' },
  ];
  if (boards.d5) boards.d5.arrows = [{ id: uid('ar'), x1: 38, y1: 50, x2: 82, y2: 38, kind: 'tiro' }];
  const tagMap = {
    d1: ['movilidad', 'activación'], d2: ['pase', 'calentamiento'], d3: ['velocidad', 'reacción'],
    d4: ['posesión', 'presión'], d5: ['finalización', 'superioridad'], d6: ['partido', 'táctica'],
    d7: ['fuerza'], d8: ['resistencia', 'intervalos'], d9: ['core', 'equilibrio'],
  };
  drills.forEach((d) => { d.tags = tagMap[d.id] || []; d.video = ''; });
  drills.push(...handballDrillsSeed());
  drills.push(...handballExtraSeed());
  applyHandballPositions(drills);
  applyHandballLevels(drills);

  const players = [
    ['p1','Martín Ruiz',1,'Portero'], ['p2','Lucía García',4,'Defensa'], ['p3','Sofía Moreno',5,'Defensa'],
    ['p4','Diego Navarro',7,'Mediocampista'], ['p5','Valentina Ortiz',8,'Mediocampista'], ['p6','Mario Cabrera',9,'Delantero'],
    ['p7','Carmen Aguilar',10,'Mediocampista'], ['p8','Alejandro Peña',11,'Extremo'], ['p9','Isabel Fuentes',14,'Defensa'],
    ['p10','Hugo Quintana',18,'Delantero'], ['p11','Paula Serrano',21,'Extremo'], ['p12','Andrés Molina',23,'Mediocampista'],
  ].map(([id, name, number, position]) => ({ id, name, number, position, teamId: 't1', notes: '' }));
  // Notas de ejemplo (se editan en la ficha de cada jugador)
  const pById = (id) => players.find((p) => p.id === id);
  pById('p6').notes = 'Molestia en la rodilla izquierda. Revisar antes de forzar en los cambios de ritmo.';
  pById('p10').notes = 'Vuelve tras lesión de tobillo: minutos controlados.';
  pById('p6').returnDate = addDaysISO(today, 3);
  pById('p2').birth = '2008-12-18';
  pById('p11').dominant = 'Zurdo';
  pById('p8').dominant = 'Diestro';
  pById('p8').birth = '2010-03-02';
  pById('p2').notes = 'Capitana del equipo.';
  // Segundo equipo de ejemplo (categoría Juvenil), con su propia plantilla
  players.push(
    { id: 'p13', name: 'Pablo León', number: 2, position: 'Defensa', teamId: 't2', notes: '' },
    { id: 'p14', name: 'Nerea Vidal', number: 6, position: 'Mediocampista', teamId: 't2', notes: 'Refuerzo nuevo este mes.' },
    { id: 'p15', name: 'Bruno Sanz', number: 9, position: 'Delantero', teamId: 't2', notes: '' },
    { id: 'p16', name: 'Alba Ferrer', number: 10, position: 'Mediocampista', teamId: 't2', notes: '' },
    { id: 'p17', name: 'Iker Mendieta', number: 1, position: 'Portero', teamId: 't2', notes: '' },
    { id: 'p18', name: 'Sara Ibáñez', number: 7, position: 'Extremo', teamId: 't2', notes: 'Percibe beca de transporte: avisar con tiempo si entrena fuera.' },
  );

  const attYesterday = {};
  players.filter((p) => p.teamId === 't1').forEach((p, i) => { attYesterday[p.id] = i === 5 ? 'ausente' : (i === 9 ? 'tarde' : 'presente'); });
  const attJuvYesterday = { p13: 'presente', p14: 'presente', p15: 'tarde', p16: 'presente', p17: 'presente', p18: 'ausente' };

  const sessions = [
    { id: 's-ayer-juv', date: yesterday, teamId: 't2', title: 'Control y pase', start: '17:00', status: 'completada',
      notes: 'Grupo juvenil: mucho trabajo de control orientado. Buena actitud.',
      items: [
        { id: 'i-j1', drillId: 'd2', name: 'Pases en cuadrado', cat: 'Calentamiento', minutes: 10, note: '' },
        { id: 'i-j2', drillId: 'd9', name: 'Core y estabilidad', cat: 'Físico', minutes: 8, note: 'Al final, suave.' },
      ] },
    { id: 's-ayer', date: yesterday, teamId: 't1', title: 'Finalización y centros', start: '18:00', status: 'completada',
      notes: 'El equipo llegó puntual. Buen trabajo de remate de cabeza; repetir centros desde banda izquierda la próxima semana.',
      items: [
        { id: 'i-a1', drillId: 'd1', name: 'Trote progresivo y movilidad', cat: 'Calentamiento', minutes: 8, note: '' },
        { id: 'i-a2', drillId: 'd5', name: 'Ataque 3 contra 2 con portero', cat: 'Táctico', minutes: 15, note: 'Enfocar el pase final.' },
        { id: 'i-a3', drillId: 'd9', name: 'Core y estabilidad', cat: 'Físico', minutes: 8, note: '' },
      ] },
    { id: 's-hoy', date: today, teamId: 't1', title: 'Posesión y presión alta', start: '18:00', status: 'lista',
      notes: 'Llegar 10 minutos antes. Petos azules y blancos. Agua para todos: hace calor, hidratarse entre bloques.',
      items: [
        { id: 'i-h1', drillId: 'd2', name: 'Pases en cuadrado', cat: 'Calentamiento', minutes: 10, note: 'A dos toques desde el minuto 4.' },
        { id: 'i-h2', drillId: 'd4', name: 'Rondos 4 contra 2', cat: 'Táctico', minutes: 12, note: 'Presionar en pareja al recibir.' },
        { id: 'i-h3', drillId: 'd7', name: 'Circuito de fuerza', cat: 'Físico', minutes: 15, note: '' },
        { id: 'i-h4', drillId: 'd6', name: 'Partido 7 contra 7 dirigido', cat: 'Táctico', minutes: 20, note: 'Cerrar corrigiendo la presión.' },
      ] },
    { id: 's-partido', date: addDaysISO(today, 2), teamId: 't1', kind: 'partido', title: 'Partido de liga', start: '11:00', status: 'lista',
      notes: 'Comida del equipo a las 9:30 en el vestuario. Llevar botellas de agua.',
      match: { rival: 'C.D. Rival', result: '', called: ['p1', 'p2', 'p3', 'p4', 'p5', 'p7', 'p8', 'p9', 'p10', 'p11', 'p12'], stats: { scoreFor: 0, scoreAgainst: 0, shots: [], excl: {} } },
      items: [
        { id: 'i-p1', drillId: 'd2', name: 'Pases en cuadrado', cat: 'Calentamiento', minutes: 8, note: 'Calentamiento prepartido, suave.' },
      ] },
  ];

  const templates = sessions.filter((s) => s.teamId === 't1' && s.kind !== 'partido').map((s) => ({
    id: uid('tpl'), name: 'Plantilla: ' + s.title, teamId: s.teamId, start: s.start, notes: s.notes,
    items: JSON.parse(JSON.stringify(s.items)),
  }));

  return {
    teams: [
      { id: 't1', name: 'Equipo principal', level: 'senior', plan: null, logo: null, playerColor: '#0B845F', playerColor2: '#B7E733', gkColor: '#F59E0B', pattern: 'lisa' },
      { id: 't2', name: 'Juvenil', level: 'juvenil', plan: null, logo: null, playerColor: '#2563EB', playerColor2: '#FFFFFF', gkColor: '#DC2626', pattern: 'franja-v' },
    ],
    currentTeamId: 't1',
    drills, players, sessions, templates,
    fixtures: [
      { id: 'fx1', date: addDaysISO(today, -4), rival: 'C.B. Ejemplo', home: true, result: '24-21', time: '12:30', place: 'Pabellón Municipal', scout: 'Defensa 6-0 muy cerrada.' },
      { id: 'fx2', date: addDaysISO(today, 5), rival: 'C.D. Rival', home: false, result: '', time: '11:00', place: 'Pabellón del rival', scout: 'Su lateral izquierdo tira mucho desde 9 m.' },
    ],
    attendance: { 's-ayer': attYesterday, 's-ayer-juv': attJuvYesterday },
    meta: { lastBackupAt: null, hbAdded: true, onboarded: false },
    settings: { liveTimer: true, timerSound: true, timerVibrate: true, theme: 'auto', textSize: 'normal', boardShapes: false, installDismissed: false, gyro: false },
  };
}

/* ---------------- Persistencia local ---------------- */
/* Migración suave: añade campos nuevos sin borrar los datos guardados. */
function validDateStr(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}
function sanitizeItems(arr) {
  if (!Array.isArray(arr)) return [];
  return arr.filter((it) => it && typeof it === 'object').map((it) => ({
    ...it,
    id: it.id || uid('i'),
    drillId: String(it.drillId || ''),
    name: String(it.name || 'Ejercicio'),
    cat: CATS.includes(it.cat) ? it.cat : 'Táctico',
    minutes: Math.max(1, Math.round(Number(it.minutes) || 10)),
    cycles: Math.max(1, Math.round(Number(it.cycles) || 1)),
    rest: Math.max(0, Math.round(Number(it.rest) || 0)),
    note: String(it.note || ''),
  }));
}
function migrateState(st) {
  ['teams', 'drills', 'players', 'sessions', 'templates', 'fixtures'].forEach((c) => {
    if (Array.isArray(st[c])) st[c] = st[c].filter((x) => x && typeof x === 'object');
  });
  st.teams = (Array.isArray(st.teams) && st.teams.length) ? st.teams : [{ id: 't1', name: 'Primer equipo', logo: null, playerColor: '#0B845F', playerColor2: '#B7E733', gkColor: '#F59E0B', pattern: 'lisa' }];
  st.teams.forEach((t) => {
    if (t.logo === undefined) t.logo = null;
    if (t.logo && (t.logo.length > 400000 || !/^data:image\/(png|jpe?g|webp);base64,/i.test(t.logo))) t.logo = null;
    if (!t.playerColor) t.playerColor = '#0B845F';
    if (!t.playerColor2) t.playerColor2 = '#B7E733';
    if (!t.gkColor) t.gkColor = '#F59E0B';
    if (!t.pattern) t.pattern = 'lisa';
    if (!t.level) t.level = /juvenil/i.test(t.name || '') ? 'juvenil' : 'senior';
    if (t.plan === undefined) t.plan = null;
  });
  if (!st.teams.some((t) => t.id === st.currentTeamId)) st.currentTeamId = st.teams[0].id;
  /* IDs únicos ANTES de sanear referencias, remapeando claves de asistencia si una sesión cambia de id */
  ['teams', 'drills', 'players', 'sessions', 'templates', 'fixtures'].forEach((coll) => {
    const seen = new Set();
    (st[coll] || []).forEach((x) => {
      if (!x.id || seen.has(x.id)) {
        const oldId = x.id;
        x.id = uid(coll[0]);
        if (coll === 'sessions' && oldId && st.attendance && st.attendance[oldId] && !st.attendance[x.id]) st.attendance[x.id] = st.attendance[oldId];
      }
      seen.add(x.id);
    });
  });
  (st.players || []).forEach((p) => { if (!p.teamId) p.teamId = st.teams[0].id; if (p.notes === undefined) p.notes = ''; });
  (st.sessions || []).forEach((s) => {
    if (!s.teamId) s.teamId = st.teams[0].id;
    if (!s.kind) s.kind = 'entreno';
    if (s.match === undefined) s.match = null;
    if (!validDateStr(s.date)) s.date = todayISO();
    s.title = String(s.title || 'Entrenamiento');
    if (!STATUSES.includes(s.status)) s.status = 'borrador';
    s.items = sanitizeItems(s.items);
    if (!s.checklist || typeof s.checklist !== 'object') s.checklist = {};
    if (s.photoFicha === undefined) s.photoFicha = null;
    if (s.photoFicha && (s.photoFicha.length > 900000 || !/^data:image\/(png|jpe?g|webp);base64,/i.test(s.photoFicha))) s.photoFicha = null;
    if (s.photoFichaAt === undefined) s.photoFichaAt = null;
    if (s.end === undefined) s.end = '';
    if (s.end && !/^\d{2}:\d{2}$/.test(s.end)) s.end = '';
    if (s.photoPlan === undefined) s.photoPlan = null;
    if (s.photoPlan && (s.photoPlan.length > 900000 || !/^data:image\/(png|jpe?g|webp);base64,/i.test(s.photoPlan))) s.photoPlan = null;
    if (s.photoPlanAt === undefined) s.photoPlanAt = null;
    if (s.match) {
      s.match.called = (Array.isArray(s.match.called) ? s.match.called : []).filter((id) => (st.players || []).some((p) => p.id === id));
      if (!s.match.stats) s.match.stats = { scoreFor: 0, scoreAgainst: 0, shots: [], excl: {}, totals: {}, gk: {}, assistTotals: {}, steals: {} };
      const stt = s.match.stats;
      if (!Array.isArray(stt.shots)) stt.shots = [];
      if (!stt.excl || typeof stt.excl !== 'object') stt.excl = {};
      if (!stt.totals || typeof stt.totals !== 'object') stt.totals = {};
      if (!stt.gk || typeof stt.gk !== 'object') stt.gk = {};
      if (!stt.assistTotals || typeof stt.assistTotals !== 'object') stt.assistTotals = {};
      if (!stt.steals || typeof stt.steals !== 'object') stt.steals = {};
      if (typeof stt.scoreFor !== 'number') stt.scoreFor = 0;
      if (typeof stt.scoreAgainst !== 'number') stt.scoreAgainst = 0;
    }
  });
  (st.drills || []).forEach((d) => {
    if (d.fav === undefined) d.fav = false;
    if (d.board === undefined) d.board = null;
    if (!Array.isArray(d.tags)) d.tags = [];
    if (!Array.isArray(d.positions)) d.positions = [];
    if (!Array.isArray(d.defRoles)) d.defRoles = [];
    if (!Array.isArray(d.levels)) d.levels = [];
    if (!d.video) d.video = '';
    if (!CATS.includes(d.cat)) d.cat = 'Táctico';
    d.duration = Math.max(1, Math.round(Number(d.duration) || 10));
    if (!Array.isArray(d.steps)) d.steps = [];
    d.steps = d.steps.map((x) => String(x)).filter(Boolean);
    if (!d.name) d.name = 'Ejercicio';
  });
  st.fixtures = Array.isArray(st.fixtures) ? st.fixtures : [];
  st.fixtures.forEach((f) => { if (!f.time) f.time = ''; if (!f.place) f.place = ''; if (!f.scout) f.scout = ''; });
  (st.players || []).forEach((p) => { if (p.dominant === undefined) p.dominant = ''; if (p.birth === undefined) p.birth = ''; if (p.archived === undefined) p.archived = false; });
  (st.players || []).forEach((p) => { if (p.returnDate === undefined) p.returnDate = ''; });
  st.settings = Object.assign({ liveTimer: true, timerSound: true, timerVibrate: true, theme: 'auto', textSize: 'normal', boardShapes: false, installDismissed: false, gyro: false, holidays: [], annualCfg: null, profile: { name: '', role: 'Entrenador/a', club: '', photo: null, bio: '' } }, st.settings || {});
  if (!Array.isArray(st.settings.holidays)) st.settings.holidays = [];
  if (!st.settings.profile || typeof st.settings.profile !== 'object') st.settings.profile = { name: '', role: 'Entrenador/a', club: '', photo: null, bio: '' };
  st.settings.profile.name = String(st.settings.profile.name || '').slice(0, 50);
  st.settings.profile.role = String(st.settings.profile.role || 'Entrenador/a').slice(0, 30);
  st.settings.profile.club = String(st.settings.profile.club || '').slice(0, 60);
  st.settings.profile.bio = String(st.settings.profile.bio || '').slice(0, 200);
  if (st.settings.profile.photo && (st.settings.profile.photo.length > 400000 || !/^data:image\/(png|jpe?g|webp);base64,/i.test(st.settings.profile.photo))) st.settings.profile.photo = null;
  if (st.settings.profile.photo === undefined) st.settings.profile.photo = null;
  st.templates = Array.isArray(st.templates) ? st.templates : [];
  if (!st.attendance || typeof st.attendance !== 'object' || Array.isArray(st.attendance)) st.attendance = {};
  st.meta = st.meta || { lastBackupAt: null };
  if (!st.meta.hbAdded) {
    const have = new Set((st.drills || []).map((d) => d.id));
    handballDrillsSeed().forEach((hd) => { if (!have.has(hd.id)) st.drills.push(hd); });
    st.meta.hbAdded = true;
  }
  if (!st.meta.posAdded) {
    applyHandballPositions(st.drills || []);
    st.meta.posAdded = true;
  }
  if (!st.meta.levelsAdded) {
    applyHandballLevels(st.drills || []);
    st.meta.levelsAdded = true;
  }
  if (!st.meta.hb2Added) {
    const have2 = new Set((st.drills || []).map((d) => d.id));
    handballExtraSeed().forEach((hd) => { if (!have2.has(hd.id)) st.drills.push(hd); });
    applyHandballPositions(st.drills || []);
    applyHandballLevels(st.drills || []);
    st.meta.hb2Added = true;
  }
  if (!st.meta.gamesAdded) {
    const haveG = new Set((st.drills || []).map((d) => d.id));
    handballGamesSeed().forEach((g) => { if (!haveG.has(g.id)) st.drills.push(g); });
    st.meta.gamesAdded = true;
  }
  if (!st.meta.tacticaAdded) {
    const haveT = new Set((st.drills || []).map((d) => d.id));
    handballTacticaSeed().forEach((g) => { if (!haveT.has(g.id)) st.drills.push(g); });
    st.meta.tacticaAdded = true;
  }
  if (!st.meta.tactica2Added) {
    const haveT2 = new Set((st.drills || []).map((d) => d.id));
    handballTactica2Seed().forEach((g) => { if (!haveT2.has(g.id)) st.drills.push(g); });
    st.meta.tactica2Added = true;
  }
  if (!st.meta.badWeatherAdded) {
    const haveB = new Set((st.drills || []).map((d) => d.id));
    handballBadWeatherSeed().forEach((g) => { if (!haveB.has(g.id)) st.drills.push(g); });
    st.meta.badWeatherAdded = true;
  }
  if (!st.meta.rain2Added) {
    const haveR = new Set((st.drills || []).map((d) => d.id));
    handballRainSeed().forEach((g) => { if (!haveR.has(g.id)) st.drills.push(g); });
    (st.drills || []).forEach((d) => { if (['h40', 'h41', 'h42', 'h43', 'h44'].includes(d.id) && Array.isArray(d.tags) && !d.tags.includes('lluvia')) d.tags.push('lluvia'); });
    st.meta.rain2Added = true;
  }
  if (!st.meta.tactica3Added) {
    const haveT3 = new Set((st.drills || []).map((d) => d.id));
    handballTactica3Seed().forEach((g) => { if (!haveT3.has(g.id)) st.drills.push(g); });
    st.meta.tactica3Added = true;
  }
  if (!st.meta.shapesV2) { st.settings.boardShapes = true; st.meta.shapesV2 = true; }
  if (st.meta.onboarded === undefined) st.meta.onboarded = true;
  st.templates.forEach((t) => { t.items = sanitizeItems(t.items); if (!t.name) t.name = 'Plantilla'; });
  ['teams', 'drills', 'players', 'sessions', 'templates', 'fixtures'].forEach((coll) => {
    const seen = new Set();
    (st[coll] || []).forEach((x) => {
      if (!x || typeof x !== 'object') return;
      if (!x.id || seen.has(x.id)) x.id = uid(coll[0]);
      seen.add(x.id);
    });
  });
  const teamIds = new Set(st.teams.map((t) => t.id));
  st.players.forEach((p) => { if (p.teamId && !teamIds.has(p.teamId)) p.teamId = st.teams[0].id; });
  st.sessions.forEach((s) => { if (s.teamId && !teamIds.has(s.teamId)) s.teamId = st.teams[0].id; });
  st.templates.forEach((t) => { if (t.teamId && !teamIds.has(t.teamId)) t.teamId = st.teams[0].id; });
  const sessSeen = new Set();
  st.sessions = (st.sessions || []).filter((s) => {
    const k = s.date + '|' + s.teamId;
    if (sessSeen.has(k)) {
      delete st.attendance[s.id];
      st.meta.droppedSessions = st.meta.droppedSessions || [];
      st.meta.droppedSessions.push(s);
      if (st.meta.droppedSessions.length > 5) st.meta.droppedSessions = st.meta.droppedSessions.slice(-5);
      return false;
    }
    sessSeen.add(k);
    return true;
  });
  const playerIds = new Set(st.players.map((p) => p.id));
  const sessionIds = new Set(st.sessions.map((s) => s.id));
  Object.keys(st.attendance).forEach((sid) => {
    if (!sessionIds.has(sid)) { delete st.attendance[sid]; return; }
    Object.keys(st.attendance[sid]).forEach((pid) => { if (!playerIds.has(pid)) delete st.attendance[sid][pid]; });
  });
  Object.keys(st.attendance).forEach((sid) => {
    const rec = st.attendance[sid];
    if (!rec || typeof rec !== 'object') { delete st.attendance[sid]; return; }
    Object.keys(rec).forEach((pid) => { if (!['presente', 'tarde', 'ausente'].includes(rec[pid])) delete rec[pid]; });
  });
  return st;
}
function emptyState(keepSettings) {
  return {
    teams: [{ id: 't1', name: 'Primer equipo', logo: null, playerColor: '#0B845F', playerColor2: '#B7E733', gkColor: '#F59E0B', pattern: 'lisa', level: 'senior', plan: null }],
    currentTeamId: 't1',
    drills: [], players: [], sessions: [], templates: [], fixtures: [],
    attendance: {},
    meta: { lastBackupAt: null, hbAdded: true, posAdded: true, levelsAdded: true, hb2Added: true, shapesV2: true, onboarded: true },
    settings: keepSettings || { liveTimer: true, timerSound: true, timerVibrate: true, theme: 'auto', textSize: 'normal', boardShapes: true, installDismissed: false, gyro: false },
  };
}
function loadState() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) { const s = migrateState(seed()); localStorage.setItem(LS_KEY, JSON.stringify(s)); return s; }
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.drills) || !Array.isArray(parsed.players) || !Array.isArray(parsed.sessions)) throw new Error('datos inválidos');
    parsed.attendance = parsed.attendance || {};
    return migrateState(parsed);
  } catch (_) {
    try {
      const rawBad = localStorage.getItem(LS_KEY);
      if (rawBad) {
        localStorage.setItem(LS_KEY + '_corrupto_' + Date.now(), rawBad);
        const corruptKeys = Object.keys(localStorage).filter((k) => k.startsWith(LS_KEY + '_corrupto_')).sort();
        while (corruptKeys.length > 2) localStorage.removeItem(corruptKeys.shift());
      }
    } catch (e) {}
    const s = migrateState(seed());
    try { localStorage.setItem(LS_KEY, JSON.stringify(s)); } catch (e) {}
    return s;
  }
}
function save() {
  try { localStorage.setItem(LS_KEY, JSON.stringify(state)); return true; }
  catch (e) { toast('Sin espacio en el teléfono para guardar'); return false; }
}
function uid(prefix) { return prefix + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

/* ---------------- Consultas ---------------- */
const $ = (s) => document.querySelector(s);
const drillById = (id) => state.drills.find((d) => d.id === id);
const playerById = (id) => state.players.find((p) => p.id === id);
const currentTeam = () => state.teams.find((t) => t.id === state.currentTeamId) || state.teams[0];
const teamPlayers = () => state.players.filter((p) => p.teamId === currentTeam().id);
const sessionByDate = (date, teamId) =>
  state.sessions.find((s) => s.date === date && s.teamId === (teamId || currentTeam().id));
const sessionById = (id) => state.sessions.find((s) => s.id === id);
function sessionTotal(s) { return (s.items || []).reduce((a, it) => a + (Number(it.minutes) || 0), 0); }
function cloneSessionForDate(src, date) {
  const c = { ...JSON.parse(JSON.stringify(src)), id: uid('s'), date, status: 'borrador',
    items: (src.items || []).map((it) => ({ ...it, id: uid('i') })) };
  if (c.kind === 'partido') {
    const rival = (src.match && src.match.rival) || '';
    const called = (src.match && Array.isArray(src.match.called)) ? [...src.match.called] : [];
    c.match = { rival, result: '', called };
  }
  delete c.checklist;
  delete c.photoFicha;
  delete c.photoFichaAt;
  delete c.photoPlan;
  delete c.photoPlanAt;
  return c;
}
function getAttendance(sessionId) { return state.attendance[sessionId] || {}; }
function markedCount(sessionId) { return Object.keys(getAttendance(sessionId)).length; }
function sessionPlayers(s) {
  if (s && s.kind === 'partido' && s.match && Array.isArray(s.match.called) && s.match.called.length)
    return s.match.called.map(playerById).filter((p) => p && !p.archived);
  return teamPlayers().filter((p) => !p.archived);
}
function weekLoad(teamId, refISO) {
  const ref = refISO || todayISO();
  const dow = (parseISO(ref).getDay() + 6) % 7;
  const monday = addDaysISO(ref, -dow);
  const days = Array.from({ length: 7 }, (_, i) => addDaysISO(monday, i));
  const sess = state.sessions.filter((s) => s.teamId === teamId && days.includes(s.date));
  let total = 0, alta = 0;
  sess.forEach((s) => (s.items || []).forEach((it) => {
    const m = Number(it.minutes) || 0; total += m;
    const d = drillById(it.drillId);
    if (d && d.intensity === 'Alta') alta += m;
  }));
  return { monday, days, sess, total, alta, pct: total ? Math.round((alta / total) * 100) : 0 };
}
function playerStats(pid) {
  const monthKey = currentDate.slice(0, 7);
  let totalMin = 0, monthMin = 0, goals = 0, missed = 0, shots = 0, turnovers = 0, sevensForced = 0, gkSaves = 0, gkAgainst = 0, assists = 0, steals = 0, matchMin = 0;
  state.sessions.forEach((s) => {
    const rec = getAttendance(s.id);
    if (rec[pid] === 'presente' || rec[pid] === 'tarde') {
      const m = sessionTotal(s); totalMin += m;
      if (s.date.startsWith(monthKey)) monthMin += m;
    }
    if (s.kind === 'partido' && s.match) {
      const a = matchPlayerAgg(s, pid);
      goals += a.g; missed += a.f; shots += a.shots; turnovers += a.pe; sevensForced += a.si;
      gkSaves += a.gkS; gkAgainst += a.gkA; assists += a.ast; steals += a.rob;
      matchMin += storedMatchMinutes(s, pid);
    }
  });
  let streak = 0;
  const marked = state.sessions.filter((s) => pid in getAttendance(s.id)).sort((a, b) => b.date.localeCompare(a.date));
  for (const s of marked) {
    const v = getAttendance(s.id)[pid];
    if (v === 'presente' || v === 'tarde') streak++; else break;
  }
  return { totalMin, monthMin, streak, goals, missed, shots, turnovers, sevensForced, gkSaves, gkAgainst, assists, steals, matchMin, totalPct: playerAttendancePct(pid), monthPct: playerPctInMonth(pid, monthKey) };
}
function playerAttendancePct(playerId) {
  let total = 0, present = 0;
  Object.values(state.attendance).forEach((rec) => {
    if (playerId in rec) { total++; if (rec[playerId] === 'presente' || rec[playerId] === 'tarde') present++; }
  });
  return total ? Math.round((present / total) * 100) : null;
}
function matchPlayerAgg(s, pid) {
  const a = { g: 0, f: 0, p: 0, pe: 0, si: 0, excl: 0, gkS: 0, gkA: 0, shots: 0, ast: 0, rob: 0 };
  if (!s || !s.match) return a;
  const st = matchStats(s);
  (st.shots || []).forEach((sh) => {
    if (sh.pid !== pid) return;
    if (sh.outcome === 'gol') { a.g++; a.shots++; }
    else if (sh.outcome === 'fallo') { a.f++; a.shots++; }
    else if (sh.outcome === 'parada') { a.p++; a.shots++; }
    else if (sh.outcome === 'perdida') a.pe++;
    else if (sh.outcome === 'siete') { a.si++; }
  });
  const t = (st.totals && st.totals[pid]) || {};
  a.g += t.g || 0; a.f += t.f || 0; a.pe += t.pe || 0; a.si += t.si || 0; a.excl += t.excl || 0;
  a.ast += t.ast || 0; a.rob += t.rob || 0;
  if (st.assistTotals) a.ast += st.assistTotals[pid] || 0;
  if (st.steals) a.rob += st.steals[pid] || 0;
  a.shots += (t.g || 0) + (t.f || 0) + (t.p || 0);
  if (st.excl) a.excl += st.excl[pid] || 0;
  if (st.gk && st.gk[pid]) { a.gkS = st.gk[pid].saves || 0; a.gkA = st.gk[pid].against || 0; }
  return a;
}
function playerPctInMonth(playerId, monthKey) {
  let total = 0, present = 0;
  state.sessions.forEach((s) => {
    if (!monthKey || s.date.startsWith(monthKey)) {
      const rec = getAttendance(s.id);
      if (playerId in rec) { total++; if (rec[playerId] === 'presente' || rec[playerId] === 'tarde') present++; }
    }
  });
  return total ? Math.round((present / total) * 100) : null;
}
function teamMonthlySummary() {
  const byMonth = {};
  state.sessions.filter((s) => s.teamId === currentTeam().id).forEach((s) => {
    const rec = getAttendance(s.id);
    const marked = Object.keys(rec).length;
    if (!marked) return;
    const key = s.date.slice(0, 7);
    if (!byMonth[key]) byMonth[key] = { sessions: 0, marked: 0, present: 0, gf: 0, ga: 0, matches: 0 };
    byMonth[key].sessions++;
    byMonth[key].marked += marked;
    byMonth[key].present += Object.values(rec).filter((v) => v === 'presente' || v === 'tarde').length;
    if (s.kind === 'partido' && s.match) {
      let gf = null, ga = null;
      if (s.match.stats) { gf = s.match.stats.scoreFor; ga = s.match.stats.scoreAgainst; }
      else {
        const mm = /^(\d+)\s*-\s*(\d+)$/.exec((s.match.result || '').trim());
        if (mm) { gf = Number(mm[1]); ga = Number(mm[2]); }
      }
      if (gf !== null) { byMonth[key].matches++; byMonth[key].gf += gf; byMonth[key].ga += ga; }
    }
  });
  return Object.entries(byMonth)
    .map(([key, v]) => ({ key, ...v, pct: v.marked ? Math.round((v.present / v.marked) * 100) : 0 }))
    .sort((a, b) => b.key.localeCompare(a.key));
}
function fmtMonth(key) {
  const [y, m] = key.split('-').map(Number);
  return new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric' }).format(new Date(y, m - 1, 1));
}
function esc(text) {
  return String(text ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';
}

/* ---------------- Avisos dentro de la app ("pendientes") ---------------- */
function getDues() {
  const dues = [];
  const today = todayISO();
  const s = sessionByDate(today);
  if (!s) dues.push({ icon: '⚑', text: 'La sesión de hoy aún no tiene plan. Toca para crearla.', tab: 'sesiones' });
  else if (!s.items.length) dues.push({ icon: '⚑', text: 'Hoy hay sesión, pero todavía sin ejercicios.', tab: 'sesiones' });
  else {
    const tpCount = sessionPlayers(s).length;
    const missing = tpCount - markedCount(s.id);
    if (tpCount && missing > 0)
      dues.push({ icon: '✓', text: `Asistencia de hoy sin completar: faltan ${missing} de ${tpCount} jugadores.`, tab: 'equipo' });
  }
  if ((state.settings.holidays || []).includes(today)) dues.push({ icon: '🎉', text: 'Hoy es festivo. ¿Entrenáis igual? Revísalo en el calendario.', tab: 'sesiones' });
  const nextFx = (state.fixtures || []).filter((f) => f.date >= today).sort((a, b) => a.date.localeCompare(b.date))[0];
  if (nextFx && nextFx.date <= addDaysISO(today, 7))
    dues.push({ icon: '🤾', text: `Próximo partido ${nextFx.home ? 'contra' : 'en casa de'} ${nextFx.rival} el ${fmtShort(nextFx.date)}${nextFx.time ? ' a las ' + nextFx.time : ''}.`, tab: 'equipo' });
  if (!state.meta.lastBackupAt)
    dues.push({ icon: '⭳', text: 'Aún no has hecho copia de seguridad. Tus datos solo viven en este teléfono.', tab: 'equipo' });
  else if (Date.now() - new Date(state.meta.lastBackupAt).getTime() > 45 * 24 * 60 * 60 * 1000)
    dues.push({ icon: '⭳', text: 'Hace más de 45 días que no haces copia de seguridad.', tab: 'equipo' });
  teamPlayers().forEach((p) => {
    const pct = playerAttendancePct(p.id);
    if (pct !== null && pct < 70) dues.push({ icon: '!', text: `${p.name} lleva solo ${pct}% de asistencia. Habla con él/ella.`, tab: 'equipo' });
  });
  teamPlayers().forEach((p) => {
    if (p.returnDate && p.returnDate <= addDaysISO(today, 2))
      dues.push({ icon: '✚', text: `${p.name} vuelve de lesión el ${fmtShort(p.returnDate)}: tenlo en cuenta en la sesión.`, tab: 'equipo' });
  });
  const wlNow = weekLoad(currentTeam().id, today);
  if (wlNow.total >= 90 && wlNow.pct >= 60)
    dues.push({ icon: '!', text: `Carga alta esta semana: ${wlNow.alta} de ${wlNow.total} min son de intensidad alta. Vigila la fatiga del equipo.`, tab: 'sesiones' });
  const planNow = currentTeam().plan;
  if (planNow && planNow.matchDate && planNow.matchDate >= today && planNow.matchDate <= addDaysISO(today, 3)) {
    const o = OBJECTIVES.find((x) => x.id === planNow.objectiveId);
    if (o) dues.push({ icon: '🎯', text: `Objetivo del partido: ${o.name}. El partido es el ${fmtShort(planNow.matchDate)}.`, tab: 'sesiones' });
  }
  teamPlayers().forEach((p) => {
    if (!p.birth) return;
    const b = parseISO(p.birth);
    const now = new Date();
    const todayD = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let next = new Date(now.getFullYear(), b.getMonth(), b.getDate());
    if (next < todayD) next = new Date(now.getFullYear() + 1, b.getMonth(), b.getDate());
    const days = Math.round((next - todayD) / 86400000);
    if (days <= 7) dues.push({ icon: '🎂', text: `Cumpleaños: ${p.name} cumple ${next.getFullYear() - b.getFullYear()} años el ${fmtShort(toISODate(next))}. ¡Felicítalo!`, tab: 'equipo' });
  });
  if (!sessionByDate(addDaysISO(today, 1)))
    dues.push({ icon: '▦', text: 'Mañana aún no tiene sesión planificada.', tab: 'sesiones' });
  return dues;
}

function renderAlerts() {
  const box = $('#alertsBox');
  const dues = getDues();
  const standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone;
  const installHtml = (!standalone && !state.settings.installDismissed)
    ? `<div class="card" style="margin-bottom:14px;border-color:var(--accent-dark)"><b>📲 Instala la app en tu móvil</b><p class="muted" style="margin:6px 0 10px;line-height:1.5">En Android: menú del navegador → «Instalar aplicación». En iPhone: Compartir → «Añadir a pantalla de inicio». Así abres Entrenador con su icono y funciona sin conexión.</p>${deferredInstallPrompt ? '<button class="btn-primary btn-small" data-action="install-app" style="margin-right:8px">📲 Instalar app</button>' : ''}<button class="btn-ghost btn-small" data-action="dismiss-install">Entendido, no mostrar más</button></div>` : '';
  if (!dues.length) {
    box.innerHTML = installHtml + `<div class="due-card"><h3>Todo al día</h3><div class="due-all">✓ Sin pendientes: la sesión está planificada y la asistencia, completa.</div></div>`;
    $('#badgeTeam').hidden = true; $('#badgeSessions').hidden = true;
    return;
  }
  box.innerHTML = installHtml + `<div class="due-card"><button class="dues-toggle" data-action="toggle-dues" aria-expanded="${duesOpen}"><span style="font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:#dceBFF;font-weight:800">Pendientes · ${dues.length}</span><span class="dues-chev ${duesOpen ? 'open' : ''}">⌄</span></button>` +
    (duesOpen ? dues.map((d) => `<button class="due-row" data-action="alert-goto" data-tab-target="${d.tab}"><span class="due-dot">${d.icon}</span><span>${esc(d.text)}</span><span class="chev">›</span></button>`).join('') : '') +
    `</div>`;
  const todaySession = sessionByDate(todayISO());
  const tpCount = todaySession ? sessionPlayers(todaySession).length : teamPlayers().length;
  const needsTeam = todaySession && tpCount && markedCount(todaySession.id) < tpCount;
  const teamBadge = $('#badgeTeam'), sesBadge = $('#badgeSessions');
  teamBadge.hidden = !needsTeam;
  if (needsTeam) teamBadge.textContent = tpCount - markedCount(todaySession.id);
  sesBadge.hidden = !!todaySession;
  sesBadge.textContent = '!';
}

/* ---------------- Sesiones ---------------- */
function renderSessions() {
  $('#dateInput').value = currentDate;
  $('#dateMain').textContent = currentDate === todayISO() ? 'Hoy' : fmtLong(currentDate);
  $('#dateSub').textContent = fmtShort(currentDate) + ' · toca para cambiar';
  $('#headerDate').textContent = fmtShort(todayISO());

  const box = $('#sessionBox');
  const s = sessionByDate(currentDate);
  if (!s) {
    box.innerHTML = `<div class="card empty">
      <div class="empty-icon" aria-hidden="true">▦</div>
      <h3>Sin sesión para esta fecha</h3>
      <p>Planifica el entrenamiento de ${esc(fmtLong(currentDate))}: añade ejercicios con sus minutos y notas.</p>
      <button class="btn-primary" data-action="new-session">Crear sesión</button>
      <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;justify-content:center"><button class="btn-ghost" data-action="open-copy">Usar plantilla o copiar otro día</button><button class="btn-ghost" data-action="plan-photo">📷 Crear desde foto del entreno</button></div></div>`;
    return;
  }

  const total = sessionTotal(s);
  const startMins = timeToMins(s.start);
  let cursor = startMins;
  const itemsHtml = s.items.map((it, idx) => {
    const live = drillById(it.drillId);
    const name = live ? live.name : it.name;
    const cat = live ? live.cat : it.cat;
    const from = minsToTime(cursor); cursor += Number(it.minutes || 0);
    return `<div class="tl-item">
      <div class="tl-time"><b>${from}</b><span>${esc(it.minutes)} min</span></div>
      <div class="tl-dot" data-cat="${esc(cat)}" aria-hidden="true"></div>
      <div class="tl-body" data-cat="${esc(cat)}">
        <h4>${esc(name)}</h4>
        <div class="tl-row">
          <span class="tag">${esc(cat)}</span>
          <span class="dur-control" aria-label="Duración">
            <button class="mini-btn" data-action="item-minus" data-item="${it.id}" aria-label="Quitar 5 minutos">−</button>
            <span class="dur-val">${esc(it.minutes)} min</span>
            <button class="mini-btn" data-action="item-plus" data-item="${it.id}" aria-label="Añadir 5 minutos">+</button>
          </span>
          <label class="intv-label" title="Series × descanso entre series">x<input class="intv-input" data-cycles="${it.id}" type="number" min="1" max="20" inputmode="numeric" value="${it.cycles || 1}" aria-label="Series"> · <input class="intv-input" data-rest="${it.id}" type="number" min="0" max="600" step="10" inputmode="numeric" value="${it.rest || 0}" aria-label="Segundos de descanso">″</label>
          <span class="tl-actions">
            <button class="mini-btn" data-action="item-up" data-item="${it.id}" ${idx === 0 ? 'disabled style="opacity:.35"' : ''} aria-label="Subir">↑</button>
            <button class="mini-btn" data-action="item-down" data-item="${it.id}" ${idx === s.items.length - 1 ? 'disabled style="opacity:.35"' : ''} aria-label="Bajar">↓</button>
            <button class="mini-btn" data-action="item-delete" data-item="${it.id}" aria-label="Quitar ejercicio" style="color:var(--absent)">✕</button>
          </span>
        </div>
        <input class="tl-note" data-note-item="${it.id}" value="${esc(it.note || '')}" maxlength="120" placeholder="Nota de este ejercicio… (se guarda sola)" aria-label="Nota del ejercicio">
      </div>
    </div>`;
  }).join('');

  box.innerHTML = `<div class="card session-card">
    <div class="session-top">
      ${currentTeam().logo ? `<img src="${esc(currentTeam().logo)}" class="session-logo" alt="">` : ''}
      <div class="session-title">${esc(s.title)}</div>
      <span class="status-pill ${esc(s.status)}">${STATUS_LABEL[s.status] || s.status}</span>
    </div>
    <div class="session-meta">
      ${s.end ? `<span class="meta-chip">🕐 <strong>${esc(s.start || '18:00')}–${esc(s.end)}</strong></span>` : `<span class="meta-chip">Empieza <strong>${esc(s.start || '18:00')}</strong></span>`}
      ${s.end && !s.items.length ? `<span class="meta-chip"><strong>${Math.max(0, timeToMins(s.end) - startMins)}</strong> min de horario</span>` : `<span class="meta-chip"><strong>${total}</strong> min en total</span>`}
      ${s.end ? '' : `<span class="meta-chip">Termina <strong>${minsToTime(startMins + total)}</strong></span>`}
      <span class="meta-chip"><strong>${s.items.length}</strong> ejercicios</span>
      ${s.kind === 'partido' && s.match ? `<span class="meta-chip">🤾 Contra <strong>${esc(s.match.rival || '—')}</strong></span>${s.match.result ? `<span class="meta-chip">Resultado <strong>${esc(s.match.result)}</strong></span>` : ''}` : ''}
      ${currentTeam().level ? `<span class="meta-chip">Nivel <strong>${esc((LEVELS.find((l) => l.id === currentTeam().level) || {}).name || '')}</strong></span>` : ''}
    </div>
    ${s.photoPlan ? `<div style="margin-top:12px"><img class="session-plan-photo" src="${esc(s.photoPlan)}" data-action="session-photo-zoom" alt="Foto del entreno en papel" tabindex="0"><p class="muted small" style="margin:4px 0 0">📷 Foto del entreno · toca la foto para ampliarla y comprobar los ejercicios.</p></div>` : ''}
    ${state.settings.liveTimer && s.items.length ? `<div style="margin-top:10px"><button class="btn-primary" data-action="start-live">▶ Entrenar ahora</button></div>` : ''}
    ${s.kind === 'partido' ? `<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn-ghost btn-small" data-action="open-squad">👥 Convocatoria (${(s.match && s.match.called || []).length} jugadores)</button><button class="btn-ghost btn-small" data-action="open-retro">📋 Registro posterior (sin hora)</button><button class="btn-ghost btn-small" data-action="ficha-photo">📷 ${s.photoFicha ? 'Foto de la ficha ✓' : 'Foto de la ficha'}</button></div>` : ''}
    <div class="status-row" role="group" aria-label="Estado de la sesión">
      ${STATUSES.map((st) => `<button class="status-btn ${s.status === st ? 'on' : ''}" data-action="session-status" data-status="${st}" aria-pressed="${s.status === st}">${STATUS_LABEL[st]}</button>`).join('')}
    </div>

    ${s.items.length ? `<div class="timeline">${itemsHtml}</div>`
      : `<div class="empty" style="padding:22px 8px 6px"><p style="margin-bottom:12px">Esta sesión todavía no tiene ejercicios.</p></div>`}

    <div class="notes-area">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px">
        <label for="sessionNotesInput" style="margin:0">Notas de la sesión</label>
        <button class="btn-ghost btn-small" id="dictBtn" data-action="dictar-notas">🎤 Dictar</button>
      </div>
      <textarea class="notes-input" id="sessionNotesInput" rows="3" maxlength="600" placeholder="Material, observaciones, qué corregir… (se guarda solo)">${esc(s.notes || '')}</textarea>
    </div>

    <div class="notes-area">
      <label>Checklist de la sesión</label>
      ${CHECKLIST_ITEMS.map((c) => `<label class="check-row"><input type="checkbox" class="checklist-input" data-checklist="${esc(c)}" ${s.checklist && s.checklist[c] ? 'checked' : ''}> ${esc(c)}</label>`).join('')}
    </div>
    <div class="session-actions">
      ${state.settings.liveTimer && s.items.length ? `<button class="btn-primary grow" data-action="start-live">▶ Entrenar ahora</button>` : ''}
      <button class="${state.settings.liveTimer && s.items.length ? 'btn-ghost grow' : 'btn-primary grow'}" data-action="open-picker">+ Añadir ejercicio</button>
      <button class="btn-ghost" data-action="edit-session">Editar</button>
    </div>
    <div class="session-actions">
      <button class="btn-ghost grow" data-action="open-copy">Copiar de otro día / plantilla</button>
      <button class="btn-ghost grow" data-action="save-template">Guardar como plantilla</button>
      <button class="btn-ghost" data-action="share-session">📤 Compartir</button>
      <button class="btn-ghost" data-action="print-session">🖨 Imprimir</button>
      ${s.kind === 'partido' ? '<button class="btn-ghost" data-action="share-squad">📋 Convocatoria</button>' : ''}
      <button class="btn-ghost" data-action="plan-photo">📷 Foto del entreno</button>
      <button class="btn-ghost" data-action="open-roulette">🎡 Ruleta</button>
    </div>
    <div class="session-actions">
      <button class="btn-ghost grow" data-action="duplicate-tomorrow">Duplicar mañana</button>
      <button class="btn-ghost grow" data-action="session-repeat">🔁 Repetir cada semana</button>
      <button class="btn-ghost grow" data-action="open-copy-date">Copiar a un día…</button>
      <button class="btn-danger-ghost" data-action="delete-session">Eliminar</button>
    </div>
  </div>`;

  const notesEl = $('#sessionNotesInput');
  notesEl.addEventListener('input', () => { s.notes = notesEl.value; save(); });
}

/* ---------------- Semana y carga ---------------- */
function renderLoad() {
  const box = $('#loadBox');
  if (!box) return;
  const wl = weekLoad(currentTeam().id, currentDate);
  const letters = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  const withSession = new Set([...wl.sess.map((s) => s.date), ...(state.fixtures || []).map((f) => f.date)]);
  box.innerHTML = `<div class="card" style="margin-bottom:14px">
    <div style="display:flex;align-items:center;gap:10px">
      <button class="dues-toggle" style="flex:1;width:auto" data-action="toggle-load" aria-expanded="${loadOpen}"><b style="font-size:16px">📊 Carga de la semana</b><span class="dues-chev ${loadOpen ? 'open' : ''}">⌄</span></button>
      <span style="display:flex;gap:8px;align-items:center"><span class="muted" style="text-transform:capitalize">${esc(fmtShort(wl.monday))} – ${esc(fmtShort(wl.days[6]))}</span><button class="btn-ghost btn-small" data-action="open-generator">✨ Generar</button></span>
    </div>
    ${loadOpen ? `<div class="week-strip">${wl.days.map((dte, i) => `<div class="week-day ${withSession.has(dte) ? 'has' : ''} ${dte === todayISO() ? 'today' : ''}"><span>${letters[i]}</span><b>${parseISO(dte).getDate()}</b></div>`).join('')}</div>
    ${wl.total ? `<div class="session-meta" style="margin:0">
      <span class="meta-chip"><strong>${wl.total}</strong> min en total</span>
      <span class="meta-chip">Intensidad alta: <strong>${wl.alta}</strong> min (${wl.pct}%)</span>
      <span class="meta-chip"><strong>${wl.sess.length}</strong> sesiones</span>
    </div>
    <div class="load-bar"><i style="width:${Math.min(100, wl.pct)}%${wl.pct >= 60 ? ';background:var(--amber)' : ''}"></i></div>`
    : '<p class="muted" style="margin:0">Sin sesiones esta semana para este equipo. Crea una o copia una plantilla.</p>'}` : ''}
  </div>`;
}

/* ---------------- Plan de objetivos ---------------- */
function recommendedDrillsFor(objectiveId) {
  const obj = OBJECTIVES.find((o) => o.id === objectiveId);
  if (!obj) return [];
  return obj.drills.map(drillById).filter(Boolean);
}
function addDrillsToCurrentSession(drillIds, titleIfNew, noteIfNew) {
  const s = ensureSessionForCurrentDate();
  const wasEmpty = !s.items.length;
  if (wasEmpty && titleIfNew) { s.title = titleIfNew; if (noteIfNew) s.notes = noteIfNew; }
  let added = 0;
  (drillIds || []).forEach((id) => {
    const d = drillById(id);
    if (!d || s.items.some((it) => it.drillId === id)) return;
    const ad = levelAdaptation(d, currentTeam().level);
    s.items.push({ id: uid('i'), drillId: d.id, name: d.name, cat: d.cat, minutes: ad.minutes, note: '' });
    added++;
  });
  if (s.status === 'completada') s.status = 'lista';
  save();
  return added;
}
function openPlanModal() {
  const plan = currentTeam().plan;
  const nextFx = (state.fixtures || []).filter((f) => f.date >= todayISO()).sort((a, b) => a.date.localeCompare(b.date))[0];
  $('#planObjective').value = (plan && plan.objectiveId) || 'defensa';
  $('#planMatchDate').value = (plan && plan.matchDate) || (nextFx ? nextFx.date : addDaysISO(todayISO(), 5));
  $('#planNote').value = (plan && plan.note) || '';
  openModal('planModal');
}
function renderPlan() {
  const box = $('#planBox');
  if (!box) return;
  const t = currentTeam();
  const plan = t.plan;
  if (!plan) {
    box.innerHTML = `<div class="card" style="margin-bottom:14px">
      <div style="display:flex;align-items:center;gap:10px">
        <button class="dues-toggle" style="flex:1;width:auto" data-action="toggle-plan" aria-expanded="${planOpen}"><b>🎯 Plan de objetivos</b><span class="dues-chev ${planOpen ? 'open' : ''}">⌄</span></button>
        <button class="btn-primary btn-small" data-action="open-plan">Crear plan</button>
      </div>
      ${planOpen ? `<p class="muted small" style="margin:10px 0 0;line-height:1.5">Di qué quieres mejorar para el próximo partido y la app te recomienda entrenamientos y un partido de preparación, adaptados al nivel de este equipo (${esc((LEVELS.find((l) => l.id === t.level) || {}).name || 'Senior')}).</p>` : ''}
    </div>`;
    return;
  }
  const obj = OBJECTIVES.find((o) => o.id === plan.objectiveId) || OBJECTIVES[0];
  const recs = recommendedDrillsFor(obj.id);
  const nextFx = (state.fixtures || []).filter((f) => f.date >= todayISO()).sort((a, b) => a.date.localeCompare(b.date))[0];
  const lvl = LEVELS.find((l) => l.id === t.level) || LEVELS[LEVELS.length - 1];
  const since = state.sessions.filter((s) => s.teamId === t.id && s.date >= (plan.startedAt || '0000-01-01'));
  const usedRec = new Set();
  since.forEach((s) => (s.items || []).forEach((it) => { if (recs.some((d) => d.id === it.drillId)) usedRec.add(it.drillId); }));
  box.innerHTML = `<div class="card plan-card" style="margin-bottom:14px">
    <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start">
      <button class="dues-toggle" style="flex:1;width:auto" data-action="toggle-plan" aria-expanded="${planOpen}">
        <span style="min-width:0;text-align:left">
          <span class="plan-kicker" style="display:block">🎯 OBJETIVO PARA EL PRÓXIMO PARTIDO</span>
          <span class="plan-obj">${esc(obj.icon)} ${esc(obj.name)}</span>
        </span>
        <span class="dues-chev ${planOpen ? 'open' : ''}">⌄</span>
      </button>
      <button class="mini-btn" data-action="open-plan" aria-label="Editar plan">✎</button>
    </div>
    ${planOpen ? `<p class="muted small" style="margin:4px 0 0">${nextFx ? `Próximo partido: ${esc(nextFx.rival)} el ${esc(fmtShort(nextFx.date))}` : (plan.matchDate ? `Partido objetivo: ${esc(fmtShort(plan.matchDate))}` : 'Sin partido en el calendario')}</p>
    ${plan.note ? `<p class="muted small" style="margin:4px 0 0">${esc(plan.note)}</p>` : ''}
    <p class="muted small" style="margin:6px 0 0">Nivel ${esc(lvl.name)} · ${since.length} sesiones desde el plan · ${usedRec.size}/${recs.length} ejercicios recomendados ya usados</p>
    <p class="plan-tip">💡 <b>Para el partido:</b> ${esc(obj.tip)}</p>
    <div style="margin-top:10px">${recs.map((d) => {
      const ad = levelAdaptation(d, lvl.id);
      return `<div class="plan-rec"><span class="pinfo"><b>${esc(d.name)}</b><span>${ad.minutes} min para ${esc(lvl.name)} · ${esc(d.cat)}</span></span><button class="btn-ghost btn-small" data-action="plan-add-drill" data-id="${d.id}">+ Añadir</button></div>`;
    }).join('') || '<p class="muted small">No quedan esos ejercicios en tu biblioteca.</p>'}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
      <button class="btn-primary btn-small" data-action="plan-train-today">🏋️ Entrenar este día con el objetivo</button>
      <button class="btn-ghost btn-small" data-action="plan-match">🤾 Crear partido de preparación</button>
      <button class="btn-ghost btn-small" data-action="share-plan">📤 Compartir plan</button>
      <button class="btn-danger-ghost btn-small" data-action="delete-plan">Borrar plan</button>
    </div>` : ''}
  </div>`;
}

const DEFAULT_HEADER_LOGO = document.getElementById('headerLogo') ? document.getElementById('headerLogo').innerHTML : '';
function profileInitials(name) {
  return ((String(name || '').trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('')) || '?').toUpperCase();
}
function renderHeaderProfile() {
  const el = $('#headerLogo');
  if (!el) return;
  const pr = (state.settings && state.settings.profile) || {};
  if (pr.photo) el.innerHTML = `<img src="${esc(pr.photo)}" alt="" style="width:100%;height:100%;object-fit:cover;display:block">`;
  else if (pr.name) el.innerHTML = `<div class="header-avatar">${esc(profileInitials(pr.name))}</div>`;
  else el.innerHTML = DEFAULT_HEADER_LOGO;
}
function renderProfileAvatar() {
  const el = $('#profileAvatar');
  if (!el) return;
  const pr = (state.settings && state.settings.profile) || {};
  el.innerHTML = pr.photo ? `<img src="${esc(pr.photo)}" alt="">` : esc(profileInitials(pr.name || ''));
  const rm = $('#profilePhotoRemoveBtn');
  if (rm) rm.hidden = !pr.photo;
}
function openProfile() {
  const pr = state.settings.profile || { name: '', role: 'Entrenador/a', club: '', photo: null, bio: '' };
  $('#profileName').value = pr.name || '';
  $('#profileRole').value = pr.role || 'Entrenador/a';
  $('#profileClub').value = pr.club || '';
  $('#profileBio').value = pr.bio || '';
  renderProfileAvatar();
  const st = $('#profileStats');
  if (st) st.innerHTML = `<span class="meta-chip"><strong>${state.sessions.length}</strong> sesiones</span><span class="meta-chip"><strong>${state.drills.length}</strong> ejercicios</span><span class="meta-chip"><strong>${teamPlayers().length}</strong> jugadores</span><span class="meta-chip"><strong>${state.sessions.filter((s) => s.kind === 'partido').length}</strong> partidos</span>`;
  openModal('profileModal');
}
function renderHome() {
  const box = $('#homeBox');
  if (!box) return;
  const t = currentTeam();
  const lvl = (LEVELS.find((l) => l.id === t.level) || {}).name || '';
  const s = sessionByDate(currentDate);
  const dues = getDues();
  const wk = weekLoad(t.id, currentDate);
  const attNow = s ? getAttendance(s.id) : {};
  const attPresent = s ? sessionPlayers(s).filter((p) => attNow[p.id] === 'presente' || attNow[p.id] === 'tarde').length : 0;
  const attTotal = s ? sessionPlayers(s).length : 0;
  const obj = t.plan && OBJECTIVES.find((o) => o.id === t.plan.objectiveId);
  const nextSess = [...state.sessions].filter((x) => x.teamId === t.id && x.date > currentDate).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 1)[0];
  const h = new Date().getHours();
  const greet = h < 12 ? 'Buenos días' : (h < 20 ? 'Buenas tardes' : 'Buenas noches');
  box.innerHTML = `
    <div class="card home-hero" style="margin-bottom:14px">
      <div class="home-greet">${greet} 👋</div>
      <p class="muted small" style="color:#dceBFF;margin:5px 0 0">${(state.settings.profile && state.settings.profile.name) ? esc(state.settings.profile.name) + (state.settings.profile.role ? ' · ' + esc(state.settings.profile.role) : '') + ' · ' : ''}${esc(t.name)}${lvl ? ' · Nivel ' + esc(lvl) : ''} · ${esc(fmtLong(currentDate))}</p>
      ${s ? `<div class="home-today"><b>${esc(s.title)}</b><span>${esc(s.start || '')}${s.end ? '–' + esc(s.end) : ''} · ${s.items.length} ejercicios · ${s.end && !s.items.length ? Math.max(0, timeToMins(s.end) - timeToMins(s.start || '18:00')) + ' min de horario' : sessionTotal(s) + ' min'}${attTotal ? ` · 👥 ${attPresent}/${attTotal}` : ''}${wk.total ? ` · Semana ${wk.total} min` : ''}</span></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
          ${state.settings.liveTimer && s.items.length ? '<button class="btn-primary btn-small" data-action="start-live">▶ Entrenar ahora</button>' : ''}
          <button class="btn-ghost btn-small" data-action="menu-goto" data-tab="sesiones">Ver sesión</button>
          <button class="btn-ghost btn-small" data-action="menu-goto" data-tab="equipo" data-target="#attendanceCard">✅ Asistencia</button>
        </div>`
      : `<div class="home-today"><b>Hoy aún no hay sesión</b><span>Crea el entreno o genera uno en un toque.${nextSess ? '<br>📅 Siguiente: ' + esc(nextSess.title) + ' · ' + esc(fmtShort(nextSess.date)) + (nextSess.start ? ' ' + esc(nextSess.start) + (nextSess.end ? '–' + esc(nextSess.end) : '') : '') : ''}</span></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
          <button class="btn-primary btn-small" data-action="quick-new-session">➕ Nueva sesión</button>
          <button class="btn-ghost btn-small" data-action="quick-generator">✨ Generar</button>
        </div>`}
    </div>
    ${dues.length ? `<div class="card" style="margin-bottom:14px"><button class="dues-toggle" data-action="toggle-dues" aria-expanded="${duesOpen}"><b>📌 Pendientes (${dues.length})</b><span class="dues-chev ${duesOpen ? 'open' : ''}">⌄</span></button>${duesOpen ? dues.slice(0, 3).map((d) => `<button class="home-due" data-action="menu-goto" data-tab="${esc(d.tab)}"><span>${esc(d.icon)}</span><span>${esc(d.text)}</span><span class="chev">›</span></button>`).join('') : ''}</div>` : ''}
    ${obj ? `<div class="card" style="margin-bottom:14px;border-top:5px solid var(--accent-dark)"><b>🎯 Objetivo: ${esc(obj.name)}</b><p class="muted small" style="margin:6px 0 0;line-height:1.5">${esc(obj.tip)}</p></div>` : ''}
    <div class="menu-section" style="margin-top:2px">Ir a</div>
    <div class="menu-main-grid">
      <button class="menu-btn" data-action="menu-goto" data-tab="sesiones"><span class="menu-ico">📅</span><span>Hoy</span></button>
      <button class="menu-btn" data-action="menu-goto" data-tab="ejercicios"><span class="menu-ico">🏋️</span><span>Ejercicios</span></button>
      <button class="menu-btn" data-action="menu-goto" data-tab="equipo"><span class="menu-ico">👥</span><span>Equipo</span></button>
      <button class="menu-btn" data-action="menu-goto" data-tab="equipo" data-target="#attendanceCard"><span class="menu-ico">✅</span><span>Asistencia</span></button>
    </div>
    <div class="menu-section">Acciones</div>
    <div class="menu-actions-grid">
      <button class="menu-act" data-action="quick-new-session"><span class="menu-ico">➕</span><span>Nueva</span></button>
      <button class="menu-act" data-action="quick-generator"><span class="menu-ico">✨</span><span>Generar</span></button>
      <button class="menu-act" data-action="quick-board"><span class="menu-ico">✏️</span><span>Pizarra</span></button>
      <button class="menu-act" data-action="quick-retro"><span class="menu-ico">📋</span><span>Partido</span></button>
      <button class="menu-act" data-action="quick-export"><span class="menu-ico">⭳</span><span>Copia</span></button>
      <button class="menu-act" data-action="quick-settings"><span class="menu-ico">⚙️</span><span>Ajustes</span></button>
    </div>
    <div class="menu-section">Sesiones</div>
    <div class="menu-links2">
      <button class="menu-link2" data-action="menu-goto" data-tab="sesiones" data-target="#loadBox">📊 Semana</button>
      <button class="menu-link2" data-action="menu-goto" data-tab="sesiones" data-target="#planBox">🎯 Objetivo</button>
      <button class="menu-link2" data-action="menu-goto" data-tab="sesiones" data-target="#templatesBox">▦ Plantillas</button>
      <button class="menu-link2" data-action="menu-goto" data-tab="sesiones" data-target="#sessionBox">📅 Sesión</button>
    </div>
    <div class="menu-section">Equipo</div>
    <div class="menu-links2">
      <button class="menu-link2" data-action="menu-goto" data-tab="equipo" data-target="#rosterCard">👥 Jugadores</button>
      <button class="menu-link2" data-action="menu-goto" data-tab="equipo" data-target="#teamMonthlyCard">🗓 Mes</button>
      <button class="menu-link2" data-action="menu-goto" data-tab="equipo" data-target="#fixturesCard">🤾 Partidos</button>
      <button class="menu-link2" data-action="menu-goto" data-tab="equipo" data-target="#teamStatsCard">📊 Datos</button>
      <button class="menu-link2" data-action="menu-goto" data-tab="equipo" data-target="#backupCard">⭳ Copia</button>
      <button class="menu-link2" data-action="menu-goto" data-tab="equipo" data-target="#attendanceCard">✅ Asistencia</button>
    </div>`;
}

/* ---------------- Plantillas ---------------- */
function renderTemplates() {
  const box = $('#templatesBox');
  if (!box) return;
  const tpls = state.templates.filter((t) => !t.teamId || t.teamId === currentTeam().id);
  box.innerHTML = `<div class="section-title">Plantillas <span class="count">${tpls.length}</span></div>
  <div class="card" style="padding:6px 16px">
    ${tpls.map((t) => `<div class="tpl-row">
      <div class="player-info"><b>${esc(t.name)}</b><span>${t.items.length} ejercicios · ${sessionTotal(t)} min · ${esc(t.start || '18:00')}</span></div>
      <button class="btn-primary btn-small" data-action="template-use" data-id="${t.id}">Usar</button>
      <button class="mini-btn" data-action="template-rename" data-id="${t.id}" aria-label="Renombrar plantilla">✎</button>
      <button class="mini-btn" data-action="template-delete" data-id="${t.id}" aria-label="Borrar plantilla" style="color:var(--absent)">✕</button>
    </div>`).join('') || '<p class="muted" style="padding:12px 0">Todavía no hay plantillas. Abre una sesión y pulsa «Guardar como plantilla» para reutilizarla cada semana sin montarla desde cero.</p>'}
  </div>`;
}
function textOn(hex) {
  const h = String(hex || '#0B845F').replace('#', '');
  const r = parseInt(h.slice(0, 2), 16) || 0, g = parseInt(h.slice(2, 4), 16) || 0, b = parseInt(h.slice(4, 6), 16) || 0;
  return ((0.299 * r + 0.587 * g + 0.114 * b) / 255) > 0.62 ? '#12211B' : '#FFFFFF';
}
function jerseyStyle(p) {
  const t = state.teams.find((x) => x.id === (p && p.teamId)) || currentTeam();
  const isGk = p && p.position === 'Portero';
  const c1 = isGk ? (t.gkColor || '#F59E0B') : (t.playerColor || '#0B845F');
  const c2 = t.playerColor2 || '#B7E733';
  let bg = c1;
  if (!isGk) {
    if (t.pattern === 'franja-v') bg = `linear-gradient(90deg,${c1} 0 38%,${c2} 38% 62%,${c1} 62% 100%)`;
    else if (t.pattern === 'franja-h') bg = `linear-gradient(180deg,${c1} 0 62%,${c2} 62% 82%,${c1} 82% 100%)`;
    else if (t.pattern === 'diagonal') bg = `linear-gradient(135deg,${c1} 0 58%,${c2} 58% 86%,${c1} 86% 100%)`;
    else if (t.pattern === 'mitad') bg = `linear-gradient(90deg,${c1} 0 50%,${c2} 50% 100%)`;
  }
  return `background:${bg};color:${textOn(c1)}`;
}
/* Selector de color arrastrable para las camisetas */
let kitPickerState = null;
function hexToHsv(hex) {
  const h = String(hex || '#000000').replace('#', '');
  const r = parseInt(h.slice(0, 2), 16) / 255, g = parseInt(h.slice(2, 4), 16) / 255, b = parseInt(h.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let hue = 0;
  if (d) {
    if (max === r) hue = ((g - b) / d) % 6;
    else if (max === g) hue = (b - r) / d + 2;
    else hue = (r - g) / d + 4;
    hue *= 60;
    if (hue < 0) hue += 360;
  }
  return { h: Math.round(hue), s: max ? Math.round((d / max) * 100) : 0, v: Math.round(max * 100) };
}
function hsvToHex(h, s, v) {
  s /= 100; v /= 100;
  const c = v * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = v - c;
  let r = 0, g = 0, b = 0;
  if (h < 60) { r = c; g = x; } else if (h < 120) { r = x; g = c; }
  else if (h < 180) { g = c; b = x; } else if (h < 240) { g = x; b = c; }
  else if (h < 300) { r = x; b = c; } else { r = c; b = x; }
  const to = (n) => Math.round((n + m) * 255).toString(16).padStart(2, '0');
  return '#' + to(r) + to(g) + to(b);
}
function renderKitMarkers() {
  if (!kitPickerState) return;
  const { h, s, v } = kitPickerState;
  const sv = $('#kpSv');
  if (sv) sv.style.background = `linear-gradient(to top,#000,transparent),linear-gradient(90deg,#fff,hsl(${h},100%,50%))`;
  const m1 = $('#kpSvMarker');
  if (m1) { m1.style.left = s + '%'; m1.style.top = (100 - v) + '%'; }
  const m2 = $('#kpHueMarker');
  if (m2) { m2.style.left = '50%'; m2.style.top = (h / 360 * 100) + '%'; }
  const hueEl = $('#kpHue');
  if (hueEl) hueEl.setAttribute('aria-valuenow', String(Math.round(h)));
}
function kitApplyLive() {
  if (!kitPickerState) return;
  const hex = hsvToHex(kitPickerState.h, kitPickerState.s, kitPickerState.v);
  currentTeam()[kitPickerState.field] = hex;
  document.querySelectorAll('.kit-swatch').forEach((b) => {
    const col = currentTeam()[b.dataset.field] || '#000000';
    b.style.background = col;
    b.style.color = textOn(col);
    b.textContent = col.toUpperCase();
  });
  document.querySelectorAll('[data-kit-preview]').forEach((el) => {
    const fake = el.dataset.kitPreview === 'gk'
      ? { position: 'Portero', teamId: currentTeam().id }
      : { position: 'Central', teamId: currentTeam().id };
    el.style.cssText = `width:52px;height:52px;border-radius:16px;font-size:19px;${jerseyStyle(fake)}`;
  });
  const kpHex = $('#kpHex');
  if (kpHex && document.activeElement !== kpHex) kpHex.value = hex.toUpperCase();
  renderKitMarkers();
}
function openKitPicker(field, title, hex) {
  const hsv = hexToHsv(hex || currentTeam()[field]);
  kitPickerState = { field, h: hsv.h, s: hsv.s, v: hsv.v, orig: currentTeam()[field] };
  $('#kpTitle').textContent = title || 'Color';
  $('#kitPicker').hidden = false;
  kitApplyLive();
}
function initKitPickerDrag() {
  /* Delegación: el selector se crea al renderizar Equipo, así que no se
     enlaza directamente a los elementos (no existían al arrancar). */
  document.addEventListener('change', (e) => {
    if (e.target.id !== 'kpHex' || !kitPickerState) return;
    let v = e.target.value.trim();
    if (!v.startsWith('#')) v = '#' + v;
    if (!/^#[0-9a-fA-F]{6}$/.test(v)) { toast('Color no válido'); e.target.value = hsvToHex(kitPickerState.h, kitPickerState.s, kitPickerState.v).toUpperCase(); return; }
    Object.assign(kitPickerState, hexToHsv(v));
    kitApplyLive();
    save();
  });
  document.addEventListener('keydown', (e) => {
    if (!kitPickerState) return;
    const svT = e.target.closest ? e.target.closest('#kpSv') : null;
    const hueT = e.target.closest ? e.target.closest('#kpHue') : null;
    if (!svT && !hueT) return;
    const step = e.shiftKey ? 10 : 2;
    let used = true;
    if (svT) {
      if (e.key === 'ArrowLeft') kitPickerState.s = Math.max(0, kitPickerState.s - step);
      else if (e.key === 'ArrowRight') kitPickerState.s = Math.min(100, kitPickerState.s + step);
      else if (e.key === 'ArrowUp') kitPickerState.v = Math.min(100, kitPickerState.v + step);
      else if (e.key === 'ArrowDown') kitPickerState.v = Math.max(0, kitPickerState.v - step);
      else used = false;
    } else {
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') kitPickerState.h -= 5;
      else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') kitPickerState.h += 5;
      else used = false;
    }
    if (used) { e.preventDefault(); kitPickerState.h = (kitPickerState.h + 360) % 360; kitApplyLive(); }
  });
  document.addEventListener('pointerdown', (e) => {
    const sv = e.target.closest ? e.target.closest('#kpSv') : null;
    const hue = e.target.closest ? e.target.closest('#kpHue') : null;
    const el = sv || hue;
    if (!el || !kitPickerState) return;
    e.preventDefault();
    try { el.setPointerCapture(e.pointerId); } catch (err) {}
    const move = (ev) => {
      if (!kitPickerState) return;
      const r = el.getBoundingClientRect();
      if (sv) {
        kitPickerState.s = Math.round(Math.max(0, Math.min(100, ((ev.clientX - r.left) / r.width) * 100)));
        kitPickerState.v = Math.round(100 - Math.max(0, Math.min(100, ((ev.clientY - r.top) / r.height) * 100)));
      } else {
        kitPickerState.h = Math.round(Math.max(0, Math.min(100, ((ev.clientY - r.top) / r.height) * 100)) * 360) % 360;
      }
      kitApplyLive();
    };
    const up = () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      save();
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    move(e);
  });
}
function applyTeamColors() {
  const t = currentTeam();
  document.documentElement.style.setProperty('--jersey', t.playerColor || '#0B845F');
}
function renderTeamSelectors() {
  applyTeamColors();
  const hl = $('#headerLogo');
  if (hl) {
    const t = currentTeam();
    const pr = (state.settings && state.settings.profile) || {};
    if (pr.photo) {
      hl.innerHTML = `<img src="${esc(pr.photo)}" alt="" class="team-logo-img">`;
      hl.classList.toggle('has-logo', true);
    } else if (pr.name) {
      hl.innerHTML = `<div class="header-avatar">${esc(profileInitials(pr.name))}</div>`;
      hl.classList.toggle('has-logo', false);
    } else {
      hl.innerHTML = t.logo
        ? `<img src="${esc(t.logo)}" alt="" class="team-logo-img">`
        : ballIcon('#123E6E', 34);
      hl.classList.toggle('has-logo', !!t.logo);
    }
  }
  document.querySelectorAll('.team-select').forEach((sel) => {
    sel.innerHTML = state.teams.map((t) =>
      `<option value="${t.id}" ${t.id === state.currentTeamId ? 'selected' : ''}>${esc(t.name)}</option>`).join('');
  });
}

/* ---------------- Ejercicios ---------------- */
function filteredDrills() {
  const q = drillSearch.trim().toLowerCase();
  const terms = materialFilter.toLowerCase().split(',').map((t) => t.trim()).filter(Boolean);
  const list = state.drills.filter((d) => {
    if (drillCatFilter === '★ Favoritos' && !d.fav) return false;
    if (drillCatFilter === '🌧️ Mal tiempo' && !(d.tags || []).includes('mal-tiempo')) return false;
    if (drillCatFilter !== 'Todos' && drillCatFilter !== '★ Favoritos' && drillCatFilter !== '🌧️ Mal tiempo' && d.cat !== drillCatFilter) return false;
    if (posFilter !== 'Todos' && !(d.positions || []).includes(posFilter)) return false;
    if (defFilter !== 'Todos' && !(d.defRoles || []).includes(defFilter)) return false;
    if (terms.length && !terms.every((t) => (d.equipment || '').toLowerCase().includes(t))) return false;
    if (!q) return true;
    return [d.name, d.objective, d.equipment, d.cat, (d.tags || []).join(' ')].join(' ').toLowerCase().includes(q);
  });
  if (drillSort === 'az') list.sort((a, b) => a.name.localeCompare(b.name, 'es'));
  else if (drillSort === 'corto') list.sort((a, b) => (Number(a.duration) || 0) - (Number(b.duration) || 0));
  else if (drillSort === 'largo') list.sort((a, b) => (Number(b.duration) || 0) - (Number(a.duration) || 0));
  return list;
}
function renderDrills() {
  const chips = ['Todos', '★ Favoritos', '🌧️ Mal tiempo', ...CATS];
  $('#catChips').innerHTML = chips.map((c) =>
    `<button class="chip ${drillCatFilter === c ? 'on' : ''}" data-action="cat-chip" data-cat="${esc(c)}" aria-pressed="${drillCatFilter === c}">${esc(c)}</button>`).join('');
  $('#posChips').innerHTML = '<span class="muted" style="align-self:center;font-weight:800;font-size:13px">Puesto:</span>' +
    ['Todos', ...POSITIONS].map((p) => `<button class="chip ${posFilter === p ? 'on' : ''}" data-action="pos-chip" data-pos="${esc(p)}" aria-pressed="${posFilter === p}">${esc(p)}</button>`).join('');
  $('#defChips').innerHTML = '<span class="muted" style="align-self:center;font-weight:800;font-size:13px">Defensa:</span>' +
    [{ id: 'Todos', label: 'Todas' }, ...DEF_ROLES].map((r) => `<button class="chip ${defFilter === r.id ? 'on' : ''}" data-action="def-chip" data-def="${esc(r.id)}" aria-pressed="${defFilter === r.id}">${esc(r.label)}</button>`).join('');

  const activeFilters = (drillCatFilter !== 'Todos' ? 1 : 0) + (posFilter !== 'Todos' ? 1 : 0) + (defFilter !== 'Todos' ? 1 : 0) + (materialFilter.trim() ? 1 : 0) + (drillSort !== 'relevancia' ? 1 : 0);
  const fb = $('#filtersBox'); if (fb) fb.hidden = !filtersOpen;
  const tb = $('#filtersToggleBtn'); if (tb) { tb.setAttribute('aria-expanded', String(filtersOpen)); const ch = tb.querySelector('.dues-chev'); if (ch) ch.classList.toggle('open', filtersOpen); }
  const fc = $('#filtersCount'); if (fc) { fc.textContent = activeFilters ? String(activeFilters) : ''; fc.style.display = activeFilters ? '' : 'none'; }
  const list = filteredDrills();
  $('#drillsCount').textContent = `${state.drills.length} ejercicios guardados · ${list.length} visibles`;

  if (!list.length) {
    $('#drillsBox').innerHTML = `<div class="card empty"><div class="empty-icon">⌕</div><h3>Sin resultados</h3>
      <p>Prueba con otra búsqueda o crea un ejercicio nuevo.</p>
      <button class="btn-primary" data-action="new-drill">+ Nuevo ejercicio</button></div>`;
    return;
  }

  $('#drillsBox').innerHTML = CATS.map((cat) => {
    const inCat = list.filter((d) => d.cat === cat);
    if (!inCat.length) return '';
    return `<div class="cat-label" data-cat="${esc(cat)}">${ballIcon(CAT_COLORS[cat])}${esc(cat)}<span class="count">${inCat.length}</span></div>` +
      inCat.map(drillCardHtml).join('');
  }).join('');
}
function drillCardHtml(d) {
  const open = expandedDrill === d.id;
  const lvlCur = LEVELS.find((l) => l.id === currentTeam().level) || LEVELS[LEVELS.length - 1];
  const adapt = levelAdaptation(d, lvlCur.id);
  const levelOk = levelMatches(d.levels, lvlCur.id);
  return `<div class="drill-card ${open ? 'open' : ''}">
   <div class="drill-head-wrap">
    <button class="drill-head" data-action="drill-toggle" data-id="${d.id}" aria-expanded="${open}">
      <span class="info">
        <h4>${esc(d.name)}</h4>
        ${d.objective ? `<p class="objective">${esc(d.objective)}</p>` : ''}
        <span class="tag-row">
          <span class="tag">${esc(d.duration)} min</span>
          <span class="tag int-${esc(d.intensity)}">Intensidad ${esc(d.intensity)}</span>
          ${d.equipment ? `<span class="tag">${esc(d.equipment)}</span>` : ''}
          ${(d.tags || []).slice(0, 3).map((t) => `<span class="tag tag-soft">#${esc(t)}</span>`).join('')}
          ${(d.positions || []).map((p) => `<span class="tag">${esc(p)}</span>`).join('')}
          ${(d.defRoles || []).map((r) => `<span class="tag tag-soft">Def: ${esc((DEF_ROLES.find((x) => x.id === r) || {}).label || r)}</span>`).join('')}
          ${d.levels && d.levels.length ? `<span class="tag tag-soft">🎂 ${esc((LEVELS.find((l) => l.id === d.levels[0]) || {}).name || '')}–${esc((LEVELS.find((l) => l.id === d.levels[d.levels.length - 1]) || {}).name || '')}</span>` : ''}
        </span>
      </span>
      <span class="drill-chevron">⌄</span>
    </button>
    <button class="fav-btn ${d.fav ? 'on' : ''}" data-action="drill-fav" data-id="${d.id}" aria-label="${d.fav ? 'Quitar de favoritos' : 'Marcar favorito'}">${d.fav ? '★' : '☆'}</button>
   </div>
    ${open ? `<div class="drill-body">
      ${(() => {
        const demoB = demoBoard(d);
        const anim = !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        const hasOwn = d.board && d.board.pieces && d.board.pieces.length;
        return `<div class="board-preview board-demo" data-action="open-board" data-id="${d.id}" role="button" tabindex="0" aria-label="Abrir el esquema de ${esc(d.name)} en la pizarra" title="Toca para editar el esquema">${boardSVG(demoB.sport, demoB.pieces, null, demoB.arrows, 1, null, 0, 0, anim)}${anim ? '<div class="demo-caption">▶ Así se ejecuta · toca para editar</div>' : ''}</div>` +
          (hasOwn ? '' : '<p class="muted small" style="margin:2px 16px 10px">Esquema automático de ejemplo: pulsa <b>✥ Esquema</b> para dibujar el tuyo con tus piezas y material.</p>');
      })()}
      <div class="material-row"><span class="material-label">Material:</span>${equipmentTokens(d).length ? equipmentTokens(d).map((t) => `<span class="tag">${materialIcon(t)} ${esc(t)}</span>`).join('') : '<span class="tag">Sin material</span>'}</div>
      <ol>${(d.steps || []).map((st) => `<li>${esc(st)}</li>`).join('')}</ol>
      ${levelOk
        ? `<div class="adapt-box"><b>Adaptación ${esc(lvlCur.name)}:</b> ${esc(adapt.text)} <span class="tag">${adapt.minutes} min</span></div>`
        : `<div class="adapt-box">⚠️ No recomendado para <b>${esc(lvlCur.name)}</b>: mejor desde ${esc((LEVELS.find((l) => l.id === d.levels[0]) || {}).name || '')}.</div>`}
      <div class="drill-actions">
        <button class="btn-primary" data-action="drill-add-current" data-id="${d.id}">Añadir a esta sesión</button>
        ${d.video ? `<a class="btn-ghost" href="${esc(d.video)}" target="_blank" rel="noopener">▶ Ver ejemplo</a>` : ''}
        <button class="btn-ghost" data-action="open-board" data-id="${d.id}">✥ Esquema</button>
        <button class="btn-ghost" data-action="drill-edit" data-id="${d.id}">Editar</button>
        <button class="btn-ghost" data-action="drill-duplicate" data-id="${d.id}">Duplicar</button>
        <button class="btn-danger-ghost" data-action="drill-delete" data-id="${d.id}">Eliminar</button>
      </div>
    </div>` : ''}
  </div>`;
}

/* ---------------- Esquemas visuales (editor con piezas) ---------------- */
let boardState = null;   // { drillId, sport, pieces, selected, history }
let drillDraftBoard = null; // esquema en curso dentro del formulario de ejercicio (aun no guardado en la ficha)
let boardManualLockUntil = 0;
let dragPieceId = null;
let dragRect = null;

function pitchLines(sport) {
  const base = '<rect x="2" y="2" width="96" height="64" rx="2" class="pitch-bg"/><rect x="2" y="2" width="96" height="64" rx="2" class="pl"/>';
  if (sport === 'Fútbol sala')
    return base +
      '<line x1="50" y1="2" x2="50" y2="66" class="pl"/><circle cx="50" cy="34" r="7" class="pl"/>' +
      '<path d="M2 20h13v28H2" class="pl"/><path d="M98 20H85v28h13" class="pl"/>' +
      '<circle cx="50" cy="34" r="0.8" fill="#1d6fb8"/>';
  if (sport === 'Baloncesto')
    return base +
      '<line x1="50" y1="2" x2="50" y2="66" class="pl"/><circle cx="50" cy="34" r="6" class="pl"/>' +
      '<rect x="2" y="24" width="17" height="20" class="pl"/><rect x="81" y="24" width="17" height="20" class="pl"/>' +
      '<path d="M19 8v52M19 8a26 26 0 0 1 0 52" class="pl"/><path d="M81 8v52M81 8a26 26 0 0 0 0 52" class="pl"/>' +
      '<circle cx="6" cy="34" r="1.4" class="pl"/><circle cx="94" cy="34" r="1.4" class="pl"/>';
  if (sport === 'Voleibol')
    return base +
      '<line x1="50" y1="2" x2="50" y2="66" class="pl pl-thick"/>' +
      '<line x1="35" y1="2" x2="35" y2="66" class="pl"/><line x1="65" y1="2" x2="65" y2="66" class="pl"/>' +
      '<line x1="2" y1="14" x2="98" y2="14" class="pl" stroke-dasharray="2 2"/><line x1="2" y1="54" x2="98" y2="54" class="pl" stroke-dasharray="2 2"/>';
  if (sport === 'Balonmano')
    return base +
      '<line x1="50" y1="2" x2="50" y2="66" class="pl"/>' +
      '<path d="M2 19 A15 15 0 0 1 2 49" class="pl"/><path d="M98 19 A15 15 0 0 0 98 49" class="pl"/>' +
      '<path d="M2 11.5 A22.5 22.5 0 0 1 2 56.5" class="pl" stroke-dasharray="2.2 1.8"/><path d="M98 11.5 A22.5 22.5 0 0 0 98 56.5" class="pl" stroke-dasharray="2.2 1.8"/>' +
      '<rect x="1" y="29" width="2.5" height="10" class="pl"/><rect x="96.5" y="29" width="2.5" height="10" class="pl"/>';
  // Fútbol (por defecto)
  return base +
    '<line x1="50" y1="2" x2="50" y2="66" class="pl"/><circle cx="50" cy="34" r="9" class="pl"/><circle cx="50" cy="34" r="0.8" fill="#1d6fb8"/>' +
    '<path d="M2 18h14v32H2" class="pl"/><path d="M2 27h6v14H2" class="pl"/><circle cx="11" cy="34" r="0.8" fill="#1d6fb8"/>' +
    '<path d="M98 18H84v32h14" class="pl"/><path d="M98 27H92v14h6" class="pl"/><circle cx="89" cy="34" r="0.8" fill="#1d6fb8"/>';
}
function pieceSVG(p, selected, animated, idx) {
  let shape = '';
  if (p.type === 'rival')
    shape = (state.settings.boardShapes
      ? `<rect x="-4.2" y="-4.2" width="8.4" height="8.4" rx="1.4" class="pc-riv"/>`
      : `<circle r="4.2" class="pc-riv"/>`) + `${p.label ? `<text y="1.5" class="pc-num pc-text-riv">${esc(p.label)}</text>` : ''}`;
  else if (p.type === 'cono')
    shape = '<polygon points="0,-3.9 -3.8,3.1 3.8,3.1" class="pc-cono"/>';
  else if (p.type === 'balon')
    shape = '<circle r="3.4" class="pc-balon"/><circle r="1.2" fill="#1d6fb8"/>';
  else
    shape = `<circle r="4.2" class="pc-jug"/>${p.label ? `<text y="1.5" class="pc-num pc-text-jug">${esc(p.label)}</text>` : ''}`;
  const kindLabel = p.type === 'jugador' ? 'Jugador' : (p.type === 'rival' ? 'Rival' : (p.type === 'cono' ? 'Cono' : 'Balón'));
  const inner = animated && (p.type === 'jugador' || p.type === 'rival')
    ? `<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -1.1;0 0" dur="2.6s" begin="${((idx || 0) % 4) * 0.35}s" repeatCount="indefinite"/>${shape}</g>`
    : shape;
  return `<g class="piece-g" tabindex="0" role="button" aria-label="${kindLabel}${p.label ? ' ' + esc(p.label) : ''}" data-piece="${p.id}" transform="translate(${p.x} ${p.y})">${selected ? '<circle r="5.8" class="piece-sel-ring"/>' : ''}<circle r="${p.type === 'balon' ? 10 : 8}" class="piece-hit"/>${inner}</g>`;
}
function demoPathPoints(pieces, arrows) {
  const flow = (arrows || []).filter((a) => a.kind === 'paso' || a.kind === 'tiro');
  let pts = [];
  if (flow.length) {
    flow.forEach((a) => { if (!pts.length) pts.push([a.x1, a.y1]); pts.push([a.x2, a.y2]); });
  } else {
    pts = (pieces || []).filter((p) => p.type === 'jugador' || p.type === 'rival').map((p) => [p.x, p.y]);
  }
  return pts.length >= 2 ? 'M' + pts.map((p) => `${p[0]} ${p[1]}`).join('L') : null;
}
function demoBoard(d) {
  if (d.board && d.board.pieces && d.board.pieces.length) {
    const base = { sport: 'Balonmano', pieces: JSON.parse(JSON.stringify(d.board.pieces)), arrows: JSON.parse(JSON.stringify(d.board.arrows || [])) };
    if (/cono/i.test(d.equipment || '') && !base.pieces.some((p) => p.type === 'cono')) {
      base.pieces.push({ id: 'demo-cono1', type: 'cono', x: 88, y: 12, label: null }, { id: 'demo-cono2', type: 'cono', x: 88, y: 56, label: null });
    }
    return base;
  }
  const J = (x, y, l) => ({ id: 'demoJ' + x + '-' + y, type: 'jugador', x, y, label: l });
  const R = (x, y, l) => ({ id: 'demoR' + x + '-' + y, type: 'rival', x, y, label: l });
  const B = { id: 'demo-bal', type: 'balon', x: 50, y: 34, label: null };
  if (d.cat === 'Calentamiento')
    return { sport: 'Balonmano', pieces: [J(18, 16, 1), J(18, 52, 2), J(50, 16, 3), J(50, 52, 4), B],
      arrows: [{ id: 'da1', x1: 18, y1: 16, x2: 50, y2: 16, kind: 'paso' }, { id: 'da2', x1: 50, y1: 52, x2: 18, y2: 52, kind: 'paso' }] };
  if (d.cat === 'Físico')
    return { sport: 'Balonmano', pieces: [J(20, 16, 1), J(20, 52, 2), J(50, 34, 3), { id: 'demo-c1', type: 'cono', x: 80, y: 16, label: null }, { id: 'demo-c2', type: 'cono', x: 80, y: 52, label: null }, B],
      arrows: [{ id: 'da1', x1: 20, y1: 16, x2: 50, y2: 34, kind: 'desplazamiento' }] };
  return { sport: 'Balonmano', pieces: [J(24, 16, 1), J(28, 34, 2), J(24, 52, 3), R(62, 22, 1), R(62, 44, 2), R(94, 34, 'P'), B],
    arrows: [{ id: 'da1', x1: 28, y1: 34, x2: 62, y2: 44, kind: 'paso' }, { id: 'da2', x1: 62, y1: 44, x2: 86, y2: 38, kind: 'tiro' }] };
}
function equipmentTokens(d) {
  return String(d.equipment || '').split(/,\s*|\s+y\s+/).map((t) => t.trim()).filter(Boolean);
}
function materialIcon(t) {
  const s = String(t).toLowerCase();
  if (s.includes('balón') || s.includes('balon')) return '🤾';
  if (s.includes('cono')) return '🔺';
  if (s.includes('peto')) return '🦺';
  if (s.includes('portería') || s.includes('porteria')) return '🥅';
  if (s.includes('colchoneta')) return '🟦';
  if (s.includes('medicinal')) return '🏋️';
  if (s.includes('goma')) return '〰️';
  return '🧱';
}
function boardSVG(sport, pieces, selectedId, arrows, zoom, selectedArrowId, panX, panY, animated) {
  const mid = 'arr' + Math.random().toString(36).slice(2, 8);
  const conf = {
    paso: ['p', '#1d6fb8', 'stroke-dasharray="0.1 2.6" stroke-linecap="round"'],
    desplazamiento: ['d', '#334155', 'stroke-dasharray="4 2"'],
    tiro: ['t', '#d97706', ''],
  };
  const z = zoom || 1;
  const w = 100 / z, h = 68 / z;
  const vx = Math.max(0, Math.min(100 - w, 50 - w / 2 + (panX || 0)));
  const vy = Math.max(0, Math.min(68 - h, 34 - h / 2 + (panY || 0)));
  const defs = '<defs>' + Object.values(conf).map(([k, c]) =>
    `<marker id="${mid}-${k}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`).join('') + '</defs>';
  const arrowEls = (arrows || []).map((a) => {
    const c = conf[a.kind] || conf.paso;
    const sel = selectedArrowId === a.id;
    return `<line x1="${a.x1}" y1="${a.y1}" x2="${a.x2}" y2="${a.y2}" class="arrow-hit" data-arrow="${a.id}"/>` +
      `<line x1="${a.x1}" y1="${a.y1}" x2="${a.x2}" y2="${a.y2}" stroke="${sel ? '#DC2626' : c[1]}" stroke-width="${sel ? 1.6 : (a.kind === 'tiro' ? 1.1 : (a.kind === 'paso' ? 1.3 : 0.9))}" ${sel ? '' : c[2]} marker-end="url(#${mid}-${c[0]})"/>`;
  }).join('');
  const demoPieces = animated ? (pieces || []).filter((p) => p.type !== 'balon') : (pieces || []);
  let demoEls = '';
  if (animated) {
    const pathD = demoPathPoints(pieces, arrows);
    if (pathD) demoEls += `<circle r="2" class="pc-balon"><animateMotion dur="4s" repeatCount="indefinite" path="${pathD}"/></circle>`;
    (arrows || []).filter((a) => a.kind === 'desplazamiento').forEach((a, i) => {
      demoEls += `<circle r="1.4" fill="#ff8a3d" opacity="0.65"><animateMotion dur="2.4s" begin="${i * 0.8}s" repeatCount="indefinite" path="M${a.x1} ${a.y1}L${a.x2} ${a.y2}"/></circle>`;
    });
  }
  const orderedPieces = [...demoPieces].sort((a, b) => ((a.type === 'balon' ? 1 : 0) - (b.type === 'balon' ? 1 : 0)));
  return `<svg viewBox="${vx} ${vy} ${w} ${h}" class="board-svg" role="group" aria-label="Esquema de balonmano">${defs}${pitchLines('Balonmano')}${arrowEls}${orderedPieces.map((p, i) => pieceSVG(p, p.id === selectedId, animated, i)).join('')}${demoEls}</svg>`;
}
function boardPushHistory() {
  boardState.dirty = true;
  boardState.redo = [];
  boardState.history.push(JSON.stringify({ sport: boardState.sport, pieces: boardState.pieces, arrows: boardState.arrows }));
  if (boardState.history.length > 40) boardState.history.shift();
}
function selectPieceVisual(pid) {
  boardState.selected = pid;
  boardState.selectedArrow = null;
  document.querySelectorAll('.piece-sel-ring').forEach((r) => r.remove());
  if (pid) {
    const g = document.querySelector(`[data-piece="${pid}"]`);
    if (g) {
      const ring = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      ring.setAttribute('r', '5.8');
      ring.setAttribute('class', 'piece-sel-ring');
      g.insertBefore(ring, g.firstChild);
    }
  }
  const del = $('#boardDeleteBtn'); if (del) del.disabled = !pid;
  const dup = $('#boardDupBtn'); if (dup) dup.disabled = !pid;
  const lab = $('#boardLabelBtn'); if (lab) lab.disabled = !pid;
}
function renderBoard() {
  $('#boardStage').innerHTML = boardSVG(boardState.sport, boardState.pieces, boardState.selected, boardState.arrows, boardState.zoom, boardState.selectedArrow, boardState.panX, boardState.panY);
  const saveBtn = $('#boardSaveBtn');
  if (saveBtn) saveBtn.textContent = boardState.drillId ? 'Guardar esquema' : 'Cerrar pizarra (sin guardar)';
  $('#boardUndoBtn').disabled = !boardState.history.length;
  const redoBtn = $('#boardRedoBtn');
  if (redoBtn) redoBtn.disabled = !boardState.redo.length;
  const dupBtn = $('#boardDupBtn');
  if (dupBtn) dupBtn.disabled = !boardState.selected;
  const labBtn = $('#boardLabelBtn');
  if (labBtn) labBtn.disabled = !boardState.selected;
  $('#boardDeleteBtn').disabled = !boardState.selected && !boardState.selectedArrow && !boardState.arrowStart;
  $('#boardSport').value = boardState.sport;
  const presets = $('#boardPresets');
  if (presets) presets.hidden = boardState.sport !== 'Balonmano';
  const landBtn = $('#boardLandBtn');
  if (landBtn) {
    const land = document.body.classList.contains('board-landscape');
    landBtn.classList.toggle('on', land);
    landBtn.innerHTML = land ? '🖥 Vertical' : '🖥 Horizontal';
  }
  document.querySelectorAll('.board-mode').forEach((b) => {
    const on = b.dataset.mode === boardState.mode;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', String(on));
  });
  const hints = {
    mover: 'Toca una pieza y arrástrala con el dedo para moverla. Toca una flecha para seleccionarla y borrarla.',
    paso: 'Modo pase: toca el origen y luego el destino de la flecha.',
    desplazamiento: 'Modo desplazamiento: toca el origen y luego el destino (línea discontinua).',
    tiro: 'Modo tiro: toca desde dónde se lanza y hacia dónde va el balón.',
  };
  $('#boardHint').textContent = (boardState.arrowStart ? 'Origen marcado: ahora toca el destino. ' : '') + (hints[boardState.mode] || hints.mover);
}
function openBoardEditor(drill) {
  exitBoardLandscape();
  ensureGyroPermission();
  boardState = {
    drillId: drill ? drill.id : null,
    sport: 'Balonmano',
    pieces: (drill && drill.board) ? JSON.parse(JSON.stringify(drill.board.pieces || [])) : [],
    arrows: (drill && drill.board) ? JSON.parse(JSON.stringify(drill.board.arrows || [])) : [],
    selected: null,
    selectedArrow: null,
    mode: 'mover',
    arrowStart: null,
    zoom: 1,
    panX: 0,
    panY: 0,
    dirty: false,
    history: [],
    redo: [],
  };
  $('#boardTitle').textContent = drill ? 'Esquema: ' + drill.name : '✏️ Pizarra rápida';
  renderBoard();
  openModal('boardModal');
}
function boardAddPiece(type) {
  boardPushHistory();
  const same = boardState.pieces.filter((p) => p.type === type).length;
  const spots = [[50, 34], [28, 20], [72, 48], [28, 48], [72, 20], [50, 14], [50, 54], [15, 34], [85, 34]];
  const zNow = boardState.zoom || 1, wNow = 100 / zNow, hNow = 68 / zNow;
  const vxNow = Math.max(0, Math.min(100 - wNow, 50 - wNow / 2 + (boardState.panX || 0)));
  const vyNow = Math.max(0, Math.min(68 - hNow, 34 - hNow / 2 + (boardState.panY || 0)));
  const [sx, sy] = spots[same % spots.length];
  const x = Math.round(Math.max(vxNow + 4, Math.min(vxNow + wNow - 4, sx)) * 10) / 10;
  const y = Math.round(Math.max(vyNow + 4, Math.min(vyNow + hNow - 4, sy)) * 10) / 10;
  boardState.pieces.push({ id: uid('bp'), type, x, y, label: (type === 'jugador' || type === 'rival') ? same + 1 : null });
  boardState.selected = null;
  renderBoard();
}
function boardSnapshot() {
  return JSON.stringify({ sport: boardState.sport, pieces: boardState.pieces, arrows: boardState.arrows });
}
function boardApplySnap(txt) {
  const parsed = JSON.parse(txt);
  boardState.sport = parsed.sport;
  boardState.pieces = parsed.pieces;
  boardState.arrows = parsed.arrows || [];
  boardState.selected = null;
  boardState.selectedArrow = null;
  boardState.arrowStart = null;
}
function boardUndo() {
  if (!boardState.history.length) return;
  boardState.redo.push(boardSnapshot());
  boardApplySnap(boardState.history.pop());
  renderBoard();
}
function boardRedo() {
  if (!boardState.redo.length) return;
  boardState.history.push(boardSnapshot());
  boardApplySnap(boardState.redo.pop());
  renderBoard();
}
function applyBoardPreset(name) {
  const P = (type, x, y, label) => [type, x, y, label];
  const presets = {
    ataque: [
      P('jugador', 5, 34, 'P'), P('jugador', 26, 12, 1), P('jugador', 30, 34, 2), P('jugador', 26, 56, 3),
      P('jugador', 48, 20, 4), P('jugador', 48, 48, 5), P('jugador', 70, 34, 6),
      P('rival', 76, 14, 1), P('rival', 80, 26, 2), P('rival', 82, 34, 3), P('rival', 80, 44, 4), P('rival', 76, 56, 5),
      P('rival', 95, 34, 'P'), P('balon', 56, 34),
    ],
    def60: [
      P('jugador', 5, 34, 'P'), P('jugador', 20, 8, 1), P('jugador', 22, 22, 2), P('jugador', 23, 34, 3),
      P('jugador', 22, 46, 4), P('jugador', 20, 60, 5), P('jugador', 34, 34, 6),
      P('rival', 48, 18, 1), P('rival', 54, 34, 2), P('rival', 48, 50, 3), P('balon', 44, 34),
    ],
    def51: [
      P('jugador', 5, 34, 'P'), P('jugador', 38, 34, 6), P('jugador', 22, 12, 1), P('jugador', 24, 26, 2),
      P('jugador', 25, 34, 3), P('jugador', 24, 44, 4), P('jugador', 22, 56, 5),
      P('rival', 52, 16, 1), P('rival', 56, 34, 2), P('rival', 52, 52, 3), P('balon', 46, 32),
    ],
    contra: [
      P('jugador', 6, 34, 'P'), P('jugador', 24, 34, 1), P('jugador', 48, 14, 2), P('jugador', 48, 54, 3), P('jugador', 66, 34, 4),
      P('rival', 84, 40, 1), P('rival', 95, 34, 'P'), P('balon', 58, 30),
    ],
  };
  if (!presets[name]) return;
  boardPushHistory();
  boardState.pieces = presets[name].map(([type, x, y, label]) => ({ id: uid('bp'), type, x, y, label: label ?? null }));
  boardState.arrows = [];
  boardState.selected = null;
  boardState.selectedArrow = null;
  boardState.arrowStart = null;
  renderBoard();
  toast('Formación aplicada. Mueve las piezas a tu gusto.');
}
function exitBoardLandscape() {
  if (!document.body.classList.contains('board-landscape')) return;
  document.body.classList.remove('board-landscape');
  if (boardState) renderBoard();
}
function boardCoords(e) {
  const svg = $('#boardStage svg');
  if (!svg) return null;
  const rect = dragRect || svg.getBoundingClientRect();
  const vb = svg.viewBox.baseVal;
  const fx = (e.clientX - rect.left) / rect.width;
  const fy = (e.clientY - rect.top) / rect.height;
  const x = Math.min(97, Math.max(3, vb.x + fx * vb.width));
  const y = Math.min(64, Math.max(4, vb.y + fy * vb.height));
  return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
}
function onBoardMove(e) {
  if (!dragPieceId || !boardState) return;
  const c = boardCoords(e);
  const p = boardState.pieces.find((x) => x.id === dragPieceId);
  if (!c || !p) return;
  if (!boardState._dragMoved) { boardPushHistory(); boardState._dragMoved = true; }
  p.x = c.x; p.y = c.y;
  const g = $('#boardStage').querySelector(`[data-piece="${dragPieceId}"]`);
  if (g) g.setAttribute('transform', `translate(${c.x} ${c.y})`);
}
function onBoardUp() {
  window.removeEventListener('pointermove', onBoardMove);
  window.removeEventListener('pointerup', onBoardUp);
  dragPieceId = null;
  dragRect = null;
  if (boardState) renderBoard();
}

/* ---------------- Ruleta de jugador ---------------- */
let roulettePlayers = [], roulettePool = [], rouletteRotation = 0, rouletteSpinning = false, roulettePoolKey = '';
function rouletteFinalRotation(current, idx, n) {
  const seg = Math.PI * 2 / n;
  const TAU = Math.PI * 2;
  const cur = ((current % TAU) + TAU) % TAU;
  const target = (((-Math.PI / 2) - (idx * seg + seg / 2)) % TAU + TAU) % TAU;
  const delta = ((target - cur) % TAU + TAU) % TAU;
  return current + TAU * 5 + delta;
}
function drawRouletteWheel() {
  const cv = $('#rouletteCanvas');
  if (!cv || !roulettePlayers.length) return;
  const ctx = cv.getContext('2d');
  const W = cv.width, cx = W / 2, cy = W / 2, R = W / 2 - 8;
  const cols = ['#1d6fb8', '#ff8a3d', '#123e6e', '#f4a259', '#2f80ed', '#e76f51'];
  const n = roulettePlayers.length, seg = Math.PI * 2 / n;
  ctx.clearRect(0, 0, W, W);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  roulettePlayers.forEach((p, i) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, R, i * seg, (i + 1) * seg);
    ctx.closePath();
    ctx.fillStyle = cols[i % cols.length];
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.85)';
    ctx.lineWidth = 3;
    ctx.stroke();
    const faded = roulettePool.length && !roulettePool.includes(p.id);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(i * seg + seg / 2);
    ctx.globalAlpha = faded ? 0.35 : 1;
    ctx.fillStyle = '#fff';
    ctx.font = '700 ' + Math.max(15, Math.min(30, Math.floor(seg * R * 0.5))) + 'px system-ui, sans-serif';
    ctx.fillText((p.name.split(/\s+/)[0] || p.name).slice(0, 14), R * 0.62, 0);
    ctx.restore();
  });
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, 46, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#123e6e';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.font = '38px system-ui';
  ctx.fillText('🎡', cx, cy + 2);
}
function openRoulette() {
  const sess = sessionByDate(currentDate);
  const rec = sess ? getAttendance(sess.id) : {};
  const attending = sessionPlayers(sess).filter((p) => rec[p.id] === 'presente' || rec[p.id] === 'tarde');
  if (attending.length < 2) {
    toast(sess
      ? `Hoy solo hay ${attending.length} marcado(s) VINO/TARDE. Pasa lista primero en la asistencia.`
      : 'No hay sesión este día: abre una sesión con asistencia y pasa lista primero.');
    return;
  }
  roulettePlayers = attending;
  const poolKey = attending.map((p) => p.id).sort().join(',');
  if (roulettePoolKey !== poolKey) { roulettePool = roulettePlayers.map((p) => p.id); roulettePoolKey = poolKey; }
  else {
    roulettePool = roulettePool.filter((id) => attending.some((p) => p.id === id));
    if (!roulettePool.length) roulettePool = roulettePlayers.map((p) => p.id);
  }
  rouletteRotation = 0;
  rouletteSpinning = false;
  const cv = $('#rouletteCanvas');
  if (cv) { cv.style.transition = 'none'; cv.style.transform = 'rotate(0deg)'; }
  drawRouletteWheel();
  const res = $('#rouletteResult');
  if (res) res.textContent = `Hoy asisten ${attending.length}. Toca Girar para elegir jugador al azar.`;
  openModal('rouletteModal');
}
function spinRoulette() {
  if (rouletteSpinning || !roulettePlayers.length) return;
  const fair = !!($('#rouletteFair') || {}).checked;
  let pool = roulettePlayers.filter((p) => roulettePool.includes(p.id));
  if (!pool.length) { roulettePool = roulettePlayers.map((p) => p.id); pool = roulettePlayers; }
  const winner = pool[Math.floor(Math.random() * pool.length)];
  const idx = roulettePlayers.indexOf(winner);
  rouletteRotation = rouletteFinalRotation(rouletteRotation, idx, roulettePlayers.length);
  rouletteSpinning = true;
  const res = $('#rouletteResult');
  if (res) res.textContent = 'Girando…';
  const cv = $('#rouletteCanvas');
  if (cv) {
    cv.style.transition = 'transform 4.2s cubic-bezier(.12,.8,.08,1)';
    cv.style.transform = 'rotate(' + rouletteRotation + 'rad)';
  }
  setTimeout(() => {
    rouletteSpinning = false;
    if (fair) {
      roulettePool = roulettePool.filter((id) => id !== winner.id);
      if (!roulettePool.length) roulettePool = roulettePlayers.map((p) => p.id);
      drawRouletteWheel();
      if (cv) cv.style.transform = 'rotate(' + rouletteRotation + 'rad)';
    }
    if (res) res.innerHTML = '🎉 Le ha tocado a <b>' + esc(winner.name) + '</b>' + (fair ? ' · quedan ' + roulettePool.length + ' en la ruleta' : '');
    try { if (navigator.vibrate) navigator.vibrate(120); } catch (e) {}
    liveBeep();
  }, 4400);
}

/* ---------------- Equipo y asistencia ---------------- */
function renderTeam() {
  const box = $('#teamBox');
  const s = sessionByDate(currentDate);
  const allSortedPlayers = [...teamPlayers()].sort((a, b) => (Number(a.number) || 99) - (Number(b.number) || 99) || a.name.localeCompare(b.name));
  const archivedCount = allSortedPlayers.filter((p) => p.archived).length;
  const sortedPlayers = showArchivedPlayers ? allSortedPlayers : allSortedPlayers.filter((p) => !p.archived);
  const attPlayers = [...sessionPlayers(s)].sort((a, b) => (Number(a.number) || 99) - (Number(b.number) || 99) || a.name.localeCompare(b.name));
  const secOpen = (k) => teamOpenSection === k;
  const secToggle = (key, label, extra = '') => `<button class="dues-toggle" style="flex:1;width:auto" data-action="toggle-team-section" data-sec="${key}" aria-expanded="${secOpen(key)}"><b>${label}</b>${extra}<span class="dues-chev ${secOpen(key) ? 'open' : ''}">⌄</span></button>`;

  let attendanceHtml;
  if (!s) {
    attendanceHtml = `<div class="card empty"><div class="empty-icon">✓</div><h3>Sin sesión ese día</h3>
      <p>Crea primero la sesión en la pestaña «Sesiones» y luego marca aquí quién vino.</p>
      <button class="btn-primary" data-action="new-session">Crear sesión</button></div>`;
  } else {
    const rec = getAttendance(s.id);
    const marked = attPlayers.filter((p) => p.id in rec).length;
    const present = attPlayers.filter((p) => rec[p.id] === 'presente' || rec[p.id] === 'tarde').length;
    const pct = attPlayers.length ? Math.round((marked / attPlayers.length) * 100) : 0;
    attendanceHtml = `<div class="card" id="attendanceCard">
      <div style="display:flex;align-items:flex-start;gap:10px">
        ${secToggle('attendance', `✅ Asistencia · ${marked}/${attPlayers.length} marcados`, `<span class="muted small" style="font-weight:700">${esc(fmtShort(s.date))} · ${esc(s.title)}${s.kind === 'partido' ? ' · Solo convocados' : ''}</span>`)}
        <button class="btn-ghost" data-action="attendance-all" ${attPlayers.length ? '' : 'disabled'}>Todos presentes</button>
      </div>
      ${secOpen('attendance') ? `<div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
      <p class="muted">${marked} de ${attPlayers.length} marcados · ${present} han venido${attPlayers.length && marked < attPlayers.length ? ` · <b>${attPlayers.length - marked} sin marcar</b>` : (attPlayers.length ? ' · <b>✓ Lista completa</b>' : '')}</p>
      ${attPlayers.length && marked < attPlayers.length ? `<p class="muted small" style="margin-top:-4px">⏳ Sin marcar: ${attPlayers.filter((p) => !(p.id in rec)).map((p) => esc(p.name)).join(', ')}</p>` : ''}
      ${attPlayers.map((p) => {
        const v = rec[p.id] || '';
        const pp = playerAttendancePct(p.id);
        return `<div class="player-row att-row">
          <div class="att-row-top">
            <div class="avatar" style="${jerseyStyle(p)}">${p.number ? esc(p.number) : initials(p.name)}</div>
            <div class="player-info"><b>${esc(p.name)}</b><span>${esc(p.position || 'Sin posición')}</span></div>
            ${pp !== null ? `<span class="att-pct ${pp < 70 ? 'low' : ''}" title="Asistencia histórica">${pp}%</span>` : ''}
          </div>
          <div class="att-row-bottom">
            ${v === 'presente' ? '<span class="att-today">✓ Hoy: vino</span>' : (v === 'tarde' ? '<span class="att-today t-late">⏰ Hoy: tarde</span>' : (v === 'ausente' ? '<span class="att-today t-absent">✕ Hoy: falta</span>' : (v === 'aviso' ? '<span class="att-today t-aviso">Hoy: no viene (avisó)</span>' : '<span class="att-today t-pending">Sin marcar hoy</span>')))}
            <div class="att-btns" role="group" aria-label="Asistencia de ${esc(p.name)}">
              <button class="att-btn ${v === 'presente' ? 'on-presente' : ''}" data-action="attendance-set" data-player="${p.id}" data-val="presente" aria-pressed="${v === 'presente'}">VINO</button>
              <button class="att-btn ${v === 'tarde' ? 'on-tarde' : ''}" data-action="attendance-set" data-player="${p.id}" data-val="tarde" aria-pressed="${v === 'tarde'}">TARDE</button>
              <button class="att-btn ${v === 'ausente' ? 'on-ausente' : ''}" data-action="attendance-set" data-player="${p.id}" data-val="ausente" aria-pressed="${v === 'ausente'}">FALTA</button>
              <button class="att-btn ${v === 'aviso' ? 'on-aviso' : ''}" data-action="attendance-set" data-player="${p.id}" data-val="aviso" aria-pressed="${v === 'aviso'}">AVISO</button>
            </div>
          </div>
        </div>`;
      }).join('') || '<p class="muted" style="padding:10px 0">La plantilla está vacía. Añade jugadores abajo.</p>'}` : ''}
    </div>`;
  }

  const rosterHtml = `<div class="card" id="rosterCard">
    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
      ${secToggle('roster', `👥 Plantilla (${sortedPlayers.length})`)}
      <button class="btn-ghost btn-small" data-action="open-roulette">🎡 Ruleta</button>
      <button class="btn-ghost btn-small" data-action="paste-players">Pegar lista</button>
      <button class="btn-primary" data-action="new-player">+ Jugador</button>
    </div>
    ${secOpen('roster') ? `${archivedCount ? `<button class="btn-ghost btn-small" data-action="toggle-archived" style="margin:8px 0">${showArchivedPlayers ? 'Ocultar archivados' : 'Mostrar archivados (' + archivedCount + ')'}</button>` : ''}
    ${sortedPlayers.map((p) => {
      const pp = playerAttendancePct(p.id);
      const mm = playerSeasonMatchMinutes(p.id);
      return `<div class="player-row"${p.archived ? ' style="opacity:.65"' : ''}>
        <div class="avatar" style="${jerseyStyle(p)}">${p.number ? esc(p.number) : initials(p.name)}</div>
        <div class="player-info"><b>${esc(p.name)}</b><span>${esc(p.position || 'Sin posición')}${p.dominant ? ' · ' + esc(p.dominant) : ''}${pp !== null ? ' · ' + pp + '% de asistencia' : ''}${mm ? ' · 🤾 ' + mm + ' min en partidos' : ''}${p.archived ? ' · 📦 Archivado' : ''}</span>${p.notes ? `<span class="player-note">${esc(p.notes)}</span>` : ''}${p.returnDate ? `<span class="player-note">✚ Vuelve el ${esc(fmtShort(p.returnDate))}</span>` : ''}</div>
        <div class="row-actions">
          <button class="mini-btn" data-action="print-player" data-id="${p.id}" aria-label="Imprimir informe de ${esc(p.name)}">📄</button>
          <button class="mini-btn" data-action="player-edit" data-id="${p.id}" aria-label="Editar ${esc(p.name)}">✎</button>
          <button class="mini-btn" data-action="player-delete" data-id="${p.id}" aria-label="Eliminar ${esc(p.name)}" style="color:var(--absent)">✕</button>
        </div>
      </div>`;
    }).join('') || '<p class="muted" style="padding:10px 0">Todavía no hay jugadores. Toca «+ Jugador» para empezar.</p>'}` : ''}
  </div>`;

  const history = [...state.sessions]
    .filter((x) => x.teamId === currentTeam().id && markedCount(x.id) > 0)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 8);
  const historyHtml = `<div class="card">
    ${secToggle('history', '🗂 Historial de asistencia')}
    ${secOpen('history') ? history.map((x) => {
      const rec = getAttendance(x.id);
      const came = Object.values(rec).filter((v) => v === 'presente' || v === 'tarde').length;
      const d = parseISO(x.date);
      return `<div class="history-row">
        <div class="history-date"><b>${d.getDate()}</b><span>${new Intl.DateTimeFormat('es-ES', { month: 'short' }).format(d)}</span></div>
        <div class="player-info"><b>${esc(x.title)}</b><span>${came} de ${Object.keys(rec).length} vinieron</span></div>
        <span class="att-pct">${Object.keys(rec).length ? Math.round((came / Object.keys(rec).length) * 100) : 0}%</span>
      </div>`;
    }).join('') || '<p class="muted" style="padding:10px 0">Sin registros todavía. Marca la asistencia de una sesión y aparecerá aquí.</p>' : ''}
  </div>`;

  const monthly = teamMonthlySummary();
  const monthlyHtml = `<div class="card" id="teamMonthlyCard">
    <div style="display:flex;align-items:center;gap:10px">
      ${secToggle('monthly', '📊 Resumen por meses')}
      <button class="btn-ghost btn-small" data-action="share-monthly">📤 Resumen WhatsApp</button>
    </div>
    ${secOpen('monthly') ? monthly.map((m) => `<div class="month-row">
      <div class="month-top"><b>${esc(fmtMonth(m.key))}</b><span class="muted">${m.sessions} sesiones · ${m.present}/${m.marked} asistencias</span><span class="att-pct ${m.pct < 70 ? 'low' : ''}">${m.pct}%</span></div>
      <div class="month-bar"><i style="width:${m.pct}%"></i></div>
      ${m.matches ? `<p class="muted small" style="margin:6px 0 0">🤾 ${m.matches} ${m.matches === 1 ? 'partido' : 'partidos'} · ${m.gf}-${m.ga} en goles</p>` : ''}
    </div>`).join('') || '<p class="muted" style="padding:10px 0">Sin datos todavía. Marca asistencias y aquí verás el porcentaje de cada mes.</p>' : ''}
  </div>`;
  const fixturesSorted = [...(state.fixtures || [])].sort((a, b) => a.date.localeCompare(b.date));
  const fixturesHtml = `<div class="card" id="fixturesCard">
    <div style="display:flex;align-items:center;gap:10px">
      ${secToggle('fixtures', '🤾 Calendario de partidos')}
      <button class="btn-primary btn-small" data-action="fixture-add">+ Partido</button>
    </div>
    ${secOpen('fixtures') ? fixturesSorted.map((f) => {
      const d = parseISO(f.date);
      return `<div class="history-row">
        <div class="history-date"><b>${d.getDate()}</b><span>${new Intl.DateTimeFormat('es-ES', { month: 'short' }).format(d)}</span></div>
        <div class="player-info"><b>${f.home ? 'vs' : '@'} ${esc(f.rival)}</b><span>${f.result ? 'Resultado: ' + esc(f.result) : 'Todavía sin jugar'}${f.time ? ' · ' + esc(f.time) : ''}${f.place ? ' · ' + esc(f.place) : ''}</span>${f.scout ? `<span class="player-note">Scouting: ${esc(f.scout)}</span>` : ''}</div>
        <button class="btn-ghost btn-small" data-action="fixture-create-session" data-id="${f.id}">🤾 Sesión</button>
        <button class="mini-btn" data-action="fixture-share" data-id="${f.id}" aria-label="Compartir partido">📤</button>
        <button class="mini-btn" data-action="fixture-result" data-id="${f.id}" aria-label="Poner resultado">✎</button>
        <button class="mini-btn" data-action="fixture-delete" data-id="${f.id}" aria-label="Borrar partido" style="color:var(--absent)">✕</button>
      </div>`;
    }).join('') || '<p class="muted" style="padding:10px 0">Sin partidos en el calendario. Añade el próximo rival.</p>' : ''}
  </div>`;
  const aggMap = {};
  state.sessions.filter((s) => s.teamId === currentTeam().id && s.kind === 'partido').forEach((s) => {
    teamPlayers().forEach((p) => {
      const a = matchPlayerAgg(s, p.id);
      const cur = aggMap[p.id] || { p, g: 0, f: 0, pe: 0, si: 0, shots: 0, gkS: 0, gkA: 0, ast: 0, rob: 0 };
      cur.g += a.g; cur.f += a.f; cur.pe += a.pe; cur.si += a.si; cur.shots += a.shots; cur.gkS += a.gkS; cur.gkA += a.gkA; cur.ast += a.ast; cur.rob += a.rob;
      aggMap[p.id] = cur;
    });
  });
  const aggList = Object.values(aggMap).filter((a) => a.g || a.shots || a.gkS || a.gkA);
  const topGoals = [...aggList].sort((a, b) => b.g - a.g).slice(0, 5);
  const topPrec = [...aggList].filter((a) => a.shots >= 5).sort((a, b) => (b.g / b.shots) - (a.g / a.shots)).slice(0, 5);
  const topAst = [...aggList].filter((a) => a.ast > 0).sort((a, b) => b.ast - a.ast).slice(0, 5);
  const topRob = [...aggList].filter((a) => a.rob > 0).sort((a, b) => b.rob - a.rob).slice(0, 5);
  const gkList = aggList.filter((a) => a.gkS + a.gkA > 0).sort((a, b) => b.gkS - a.gkS);
  const statLine = (a, txt) => `<div class="history-row" style="padding:8px 4px"><div class="player-info"><b>${esc(a.p.name)}</b><span>${txt}</span></div></div>`;
  const statsHtml = `<div class="card" id="teamStatsCard">${secToggle('stats', '📊 Estadísticas de la temporada')}
    ${secOpen('stats') ? (aggList.length ? `
    <p class="muted small" style="font-weight:800;margin:12px 0 2px">🤾 Máximos goleadores</p>${topGoals.map((a) => statLine(a, `${a.g} goles · ${a.shots} lanzamientos`)).join('')}
    ${topAst.length ? `<p class="muted small" style="font-weight:800;margin:12px 0 2px">🎯 Máximos asistentes</p>${topAst.map((a) => statLine(a, `${a.ast} asistencias`)).join('')}` : ''}
    ${topPrec.length ? `<p class="muted small" style="font-weight:800;margin:12px 0 2px">🎯 Mejor precisión (mín. 5 lanzamientos)</p>${topPrec.map((a) => statLine(a, `${Math.round((a.g / a.shots) * 100)}% · ${a.g}/${a.shots}`)).join('')}` : ''}
    ${topRob.length ? `<p class="muted small" style="font-weight:800;margin:12px 0 2px">🛡️ Más robos de balón</p>${topRob.map((a) => statLine(a, `${a.rob} robos`)).join('')}` : ''}
    ${gkList.length ? `<p class="muted small" style="font-weight:800;margin:12px 0 2px">🧤 Porteros</p>${gkList.map((a) => statLine(a, `${a.gkS} paradas · ${a.gkA} encajados · ${Math.round((a.gkS / (a.gkS + a.gkA)) * 100)}% paradas`)).join('')}` : ''}
    ${aggList.some((a) => a.pe) ? `<p class="muted small" style="font-weight:800;margin:12px 0 2px">⚠️ A corregir</p>${[...aggList].sort((a, b) => b.pe - a.pe).slice(0, 3).filter((a) => a.pe).map((a) => statLine(a, `${a.pe} pérdidas · ${a.si} 7m forzados`)).join('')}` : ''}
    ` : '<p class="muted" style="padding:10px 0">Todavía no hay estadísticas de partidos. Registra un partido (en vivo o posterior) y aparecerán aquí.</p>') : ''}
  </div>`;
  const backupLine = state.meta.lastBackupAt
    ? 'Última copia: ' + new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(state.meta.lastBackupAt))
    : 'Todavía no has hecho ninguna copia. Haz la primera hoy.';

  box.innerHTML = `
    <div class="section-head"><div><h2>Equipo</h2><p class="muted">${esc(fmtLong(currentDate))}</p></div></div>
    <div class="card" style="margin-bottom:14px">
      <label for="teamSelectTeam" style="font-size:12px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)">Equipo / categoría</label>
      <select id="teamSelectTeam" class="team-select" style="width:100%;margin:8px 0 10px" aria-label="Equipo actual"></select>
      <div style="display:flex;flex-wrap:wrap;gap:8px">
        <button class="btn-ghost btn-small" data-action="new-team">+ Nuevo equipo</button>
        <button class="btn-ghost btn-small" data-action="rename-team">Renombrar</button>
        <button class="btn-danger-ghost btn-small" data-action="delete-team">Eliminar equipo</button>
      </div>
      <p class="muted small" style="margin:10px 0 0">Plantilla, sesiones y asistencia de <b>${esc(currentTeam().name)}</b>, separadas por categoría.</p>
    </div>
    <div class="card" id="customCard" style="margin-bottom:14px">
      ${secToggle('custom', '🎨 Personalizar equipo')}
      ${secOpen('custom') ? `<div style="margin-top:12px">
      <div style="display:flex;gap:14px;align-items:center">
        ${currentTeam().logo ? `<img src="${esc(currentTeam().logo)}" class="team-logo-preview" alt="Logo de ${esc(currentTeam().name)}">` : `<div class="team-logo-placeholder" aria-hidden="true">${esc(initials(currentTeam().name))}</div>`}
        <div style="flex:1;min-width:0">
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn-ghost btn-small" data-action="upload-logo">🖼 Subir logo</button>
            ${currentTeam().logo ? `<button class="btn-danger-ghost btn-small" data-action="remove-logo">Quitar logo</button>` : ''}
          </div>
          <p class="muted small" style="margin:8px 0 0;line-height:1.5">El logo se ve en la cabecera, en las sesiones y en los informes imprimibles. Se guarda solo en este teléfono.</p>
        </div>
      </div>
      <div class="kit-row">
        <label>Camiseta jugadores<button type="button" class="kit-swatch" data-action="kit-open" data-field="playerColor" data-title="Camiseta jugadores" style="background:${esc(currentTeam().playerColor || '#0B845F')};color:${textOn(currentTeam().playerColor || '#0B845F')}">${esc((currentTeam().playerColor || '#0B845F').toUpperCase())}</button></label>
        <label>Franja / detalle<button type="button" class="kit-swatch" data-action="kit-open" data-field="playerColor2" data-title="Franja / detalle" style="background:${esc(currentTeam().playerColor2 || '#B7E733')};color:${textOn(currentTeam().playerColor2 || '#B7E733')}">${esc((currentTeam().playerColor2 || '#B7E733').toUpperCase())}</button></label>
        <label>Camiseta portero<button type="button" class="kit-swatch" data-action="kit-open" data-field="gkColor" data-title="Camiseta portero" style="background:${esc(currentTeam().gkColor || '#F59E0B')};color:${textOn(currentTeam().gkColor || '#F59E0B')}">${esc((currentTeam().gkColor || '#F59E0B').toUpperCase())}</button></label>
      </div>
      <div id="kitPicker" class="kit-picker" hidden>
        <div class="kp-head"><b id="kpTitle">Color</b><input class="kp-hex" id="kpHex" value="#000000" maxlength="7" aria-label="Código hexadecimal del color"></div>
        <div class="kp-body">
          <div class="kp-sv" id="kpSv" tabindex="0" role="group" aria-label="Saturación y brillo del color. Flechas para ajustar."><div class="kp-sv-marker" id="kpSvMarker"></div></div>
          <div class="kp-hue" id="kpHue" tabindex="0" role="slider" aria-label="Tono del color" aria-valuemin="0" aria-valuemax="360" aria-valuenow="220" aria-orientation="vertical"><div class="kp-hue-marker" id="kpHueMarker"></div></div>
        </div>
        <div class="kp-swatches">
          ${['#0B2447', '#1D6FB8', '#0B845F', '#DC2626', '#FF8A3D', '#FACC15', '#FFFFFF', '#111827', '#7C3AED', '#EC4899'].map((c) => `<button type="button" class="kp-preset" data-action="kit-preset" data-color="${c}" style="background:${c}" aria-label="Color ${c}"></button>`).join('')}
        </div>
        <button type="button" class="btn-ghost wide" data-action="kit-picker-cancel">Cancelar</button>
        <button type="button" class="btn-primary wide" data-action="kit-picker-done">Listo</button>
      </div>
      <label style="display:block;font-size:12px;font-weight:800;color:var(--blue-dark);margin-top:12px">Estilo de la camiseta de jugadores
        <select id="teamPattern" class="team-pattern-select" style="display:block;width:100%;margin-top:6px;border:1.5px solid var(--line);border-radius:12px;padding:11px 8px;font-size:15px;font-family:inherit;background:#f4faf4;color:var(--ink);font-weight:700">
          ${[['lisa', 'Lisa (un solo color)'], ['franja-v', 'Franja vertical central'], ['franja-h', 'Franja horizontal abajo'], ['diagonal', 'Banda diagonal'], ['mitad', 'Dos mitades']].map(([v, l]) => `<option value="${v}" ${currentTeam().pattern === v ? 'selected' : ''}>${l}</option>`).join('')}
        </select>
      </label>
      <label style="display:block;font-size:12px;font-weight:800;color:var(--blue-dark);margin-top:12px">Nivel del equipo (adaptaciones por edad)
        <select id="teamLevel" class="team-level-select" style="display:block;width:100%;margin-top:6px;border:1.5px solid var(--line);border-radius:12px;padding:11px 8px;font-size:15px;font-family:inherit;background:#f4faf4;color:var(--ink);font-weight:700">
          ${LEVELS.map((l) => `<option value="${l.id}" ${currentTeam().level === l.id ? 'selected' : ''}>${esc(l.name)} (${esc(l.ages)}) · balón ${esc(l.ball)}</option>`).join('')}
        </select>
      </label>
      <div class="kit-preview">
        <span class="avatar" data-kit-preview="player" style="${jerseyStyle({ position: 'Central', teamId: currentTeam().id })}">10</span>
        <span class="avatar" data-kit-preview="gk" style="${jerseyStyle({ position: 'Portero', teamId: currentTeam().id })}">1</span>
        <span>Así se verán los dorsales de jugadores y porteros en la plantilla, la asistencia, el marcador en vivo y las piezas de los esquemas.</span>
      </div></div>` : ''}
    </div>
    ${attendanceHtml}
    <div class="card" id="backupCard">
      ${secToggle('backup', '⭳ Copia de seguridad')}
      ${secOpen('backup') ? `<p class="muted" style="margin:8px 0 4px;line-height:1.5">${esc(backupLine)}</p>
      <p class="muted" style="margin:0 0 12px;line-height:1.5">Todo vive solo en este teléfono: si se borran los datos del navegador se pierde todo. Guarda de vez en cuando un archivo de copia (ejercicios, equipos, sesiones y asistencia) y restauralo cuando lo necesites.</p>
      <div style="display:flex;flex-wrap:wrap;gap:8px">
        <button class="btn-primary btn-small" data-action="export-data">⭳ Exportar copia</button>
        <button class="btn-ghost" data-action="share-backup">Compartir copia</button>
        <button class="btn-ghost" data-action="import-data">Importar copia</button>
        <button class="btn-danger-ghost" data-action="reset-data">Restablecer ejemplo</button>
      </div>` : ''}
    </div>
    ${rosterHtml}
    ${historyHtml}
    ${monthlyHtml}
    ${fixturesHtml}
    ${statsHtml}`;
}

/* ---------------- Calendario mensual y temporada anual ---------------- */
let monthCursorISO = todayISO().slice(0, 7) + '-01';
let annualWeekdays = null;
const MONTH_NAMES_ES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
function easterSundayISO(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return y + '-' + String(month).padStart(2, '0') + '-' + String(day).padStart(2, '0');
}
function spainHolidaysForYear(y) {
  const fixed = [[1, 1], [1, 6], [5, 1], [8, 15], [10, 12], [11, 1], [12, 6], [12, 8], [12, 25]];
  const out = new Set();
  fixed.forEach(([mm, dd]) => {
    let iso = y + '-' + String(mm).padStart(2, '0') + '-' + String(dd).padStart(2, '0');
    if (parseISO(iso).getDay() === 0) iso = addDaysISO(iso, 1);
    out.add(iso);
  });
  out.add(addDaysISO(easterSundayISO(y), -2));
  return [...out].sort();
}
function parseHolidayList(text) {
  const out = new Set();
  String(text || '').split(/[\s,;]+/).forEach((tok) => {
    tok = tok.trim();
    if (!tok) return;
    if (/^\d{4}-\d{2}-\d{2}$/.test(tok) && validDateStr(tok)) { out.add(tok); return; }
    const m = tok.match(/^(\d{1,2})[\/\-.](\d{1,2})(?:[\/\-.](\d{4}))?$/);
    if (m) {
      const iso = (m[3] ? Number(m[3]) : new Date().getFullYear()) + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0');
      if (validDateStr(iso)) out.add(iso);
    }
  });
  return [...out].sort();
}
function renderMonth() {
  const box = $('#monthBox');
  if (!box || !state) return;
  const cur = parseISO(monthCursorISO);
  const y = cur.getFullYear(), mo = cur.getMonth();
  const firstDow = (new Date(y, mo, 1).getDay() + 6) % 7;
  const dim = new Date(y, mo + 1, 0).getDate();
  const ym = monthCursorISO.slice(0, 7);
  const sessMap = {};
  state.sessions.filter((s) => s.teamId === currentTeam().id && s.date.startsWith(ym)).forEach((s) => { sessMap[s.date] = s; });
  const hol = new Set(state.settings.holidays || []);
  let cells = '';
  for (let i = 0; i < firstDow; i++) cells += '<span></span>';
  for (let d = 1; d <= dim; d++) {
    const iso = y + '-' + String(mo + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
    const s = sessMap[iso];
    const isHol = hol.has(iso);
    cells += `<button class="month-day ${iso === todayISO() ? 'today' : ''} ${s ? 'has-sess' : ''} ${s && s.kind === 'partido' ? 'partido' : ''} ${isHol ? 'holiday' : ''}" data-action="month-day" data-date="${iso}" aria-label="${iso}${s ? ' · ' + esc(s.title) : ''}${isHol ? ' · Festivo' : ''}"><b>${d}</b>${s ? '<i class="mdot"></i>' : ''}</button>`;
  }
  box.innerHTML = `<div class="card month-card">
    <div style="display:flex;align-items:center;gap:8px">
      <button class="mini-btn" data-action="month-prev" aria-label="Mes anterior">‹</button>
      <button class="dues-toggle" style="flex:1;justify-content:center;width:auto" data-action="toggle-month" aria-expanded="${monthOpen}"><b style="text-transform:capitalize">📅 ${MONTH_NAMES_ES[mo]} ${y}</b><span class="dues-chev ${monthOpen ? 'open' : ''}">⌄</span></button>
      <span style="display:flex;gap:6px"><button class="mini-btn" style="width:auto;padding:0 12px;font-size:13px" data-action="month-today" aria-label="Ir al mes actual">Hoy</button><button class="mini-btn" data-action="month-next" aria-label="Mes siguiente">›</button></span>
    </div>
    ${monthOpen ? `<div class="month-grid month-head" style="margin-top:8px"><span>L</span><span>M</span><span>X</span><span>J</span><span>V</span><span>S</span><span>D</span></div>
    <div class="month-grid">${cells}</div>
    <p class="muted small" style="margin:6px 0 0">${Object.keys(sessMap).length} sesiones este mes · punto azul = entrenamiento, naranja = partido, número rojo = festivo. Toca un día para abrirlo.</p>` : ''}
  </div>`;
}
function annualDefaults() {
  const cfg = (state.settings && state.settings.annualCfg) || {};
  const now = new Date();
  const y = now.getFullYear(), m = now.getMonth();
  const seasonStart = m >= 8 ? y + '-09-01' : (y - 1) + '-09-01';
  const seasonEnd = m >= 8 ? (y + 1) + '-06-30' : y + '-06-30';
  return {
    from: cfg.from || (seasonStart > todayISO() ? seasonStart : todayISO()),
    to: cfg.to || seasonEnd,
    start: cfg.start || '16:30',
    end: cfg.end || '17:30',
    mode: cfg.mode || 'auto',
    templateId: cfg.templateId || '',
    sourceId: cfg.sourceId || '',
    weekdays: Array.isArray(cfg.weekdays) ? cfg.weekdays : [1, 3],
  };
}
function saveAnnualCfgFromDOM() {
  const g = (id) => { const el = document.getElementById(id); return el ? el.value : ''; };
  if (!g('annualFrom') && !g('annualTo')) return;
  state.settings.annualCfg = { from: g('annualFrom'), to: g('annualTo'), start: g('annualStart') || '16:30', end: g('annualEnd') || '', weekdays: [...annualWeekdays], mode: g('annualMode') || 'auto', templateId: g('annualTemplate') || '', sourceId: g('annualSource') || '' };
  const holEl = $('#annualHolidays');
  if (holEl) state.settings.holidays = parseHolidayList(holEl.value);
  save();
}
function renderAnnual() {
  const box = $('#annualBox');
  if (!box || !state) return;
  const cfg = annualDefaults();
  if (annualWeekdays === null) annualWeekdays = new Set(cfg.weekdays);
  const tpls = state.templates.filter((t) => !t.teamId || t.teamId === currentTeam().id);
  const srcs = [...state.sessions].filter((s) => s.teamId === currentTeam().id && s.kind === 'entreno').sort((a, b) => b.date.localeCompare(a.date)).slice(0, 15);
  const dayBtn = ([v, l]) => `<button class="chip ${annualWeekdays.has(v) ? 'on' : ''}" data-action="annual-weekday" data-day="${v}" aria-pressed="${annualWeekdays.has(v)}">${l}</button>`;
  box.innerHTML = `<div class="card" id="annualCard">
    <button class="dues-toggle" data-action="toggle-annual" aria-expanded="${annualOpen}"><b style="font-size:16px">📅 Temporada anual</b><span class="dues-chev ${annualOpen ? 'open' : ''}">⌄</span></button>
    ${annualOpen ? `<p class="muted small">Crea de una vez todos los entrenamientos de la temporada: elige días y horario, los festivos se saltan solos y, si hay plan de mejora, las sesiones nacen con sus ejercicios; si no, vacías para rellenar luego.</p>
    <div class="form-row">
      <label>Desde<input type="date" id="annualFrom" value="${cfg.from}"></label>
      <label>Hasta<input type="date" id="annualTo" value="${cfg.to}"></label>
    </div>
    <div class="form-row">
      <label>Empieza<input type="time" id="annualStart" value="${cfg.start}"></label>
      <label>Termina<input type="time" id="annualEnd" value="${cfg.end}"></label>
    </div>
    <span style="display:block;font-size:13px;font-weight:800;color:var(--blue-dark);margin-bottom:6px">Días de entreno</span>
    <div class="chips" style="margin-bottom:12px">${[[1, 'L'], [2, 'M'], [3, 'X'], [4, 'J'], [5, 'V'], [6, 'S'], [0, 'D']].map(dayBtn).join('')}</div>
    <label>Modo
      <select id="annualMode">
        <option value="auto" ${cfg.mode === 'auto' ? 'selected' : ''}>Automático según plan</option>
        <option value="vacia" ${cfg.mode === 'vacia' ? 'selected' : ''}>Vacías (solo horario)</option>
        <option value="plantilla" ${cfg.mode === 'plantilla' ? 'selected' : ''}>Con una plantilla</option>
        <option value="copia" ${cfg.mode === 'copia' ? 'selected' : ''}>Copia de una sesión</option>
      </select>
    </label>
    <div id="annualTemplateWrap" ${cfg.mode === 'plantilla' ? '' : 'hidden'}><label>Plantilla<select id="annualTemplate">${tpls.map((t) => `<option value="${t.id}" ${t.id === cfg.templateId ? 'selected' : ''}>${esc(t.name)}</option>`).join('') || '<option value="">Sin plantillas</option>'}</select></label></div>
    <div id="annualSourceWrap" ${cfg.mode === 'copia' ? '' : 'hidden'}><label>Sesión a copiar<select id="annualSource">${srcs.map((s) => `<option value="${s.id}" ${s.id === cfg.sourceId ? 'selected' : ''}>${esc(fmtShort(s.date))} · ${esc(s.title)}</option>`).join('') || '<option value="">Sin sesiones</option>'}</select></label></div>
    <label>Festivos (una fecha por línea: 2026-10-12 o 12/10/2026)<textarea id="annualHolidays" rows="4">${esc((state.settings.holidays || []).join('\n'))}</textarea></label>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn-ghost" data-action="annual-fill-holidays">🇪🇸 Festivos nacionales</button>
      <button class="btn-primary grow" data-action="annual-create">📅 Añadir entrenamientos</button>
    </div>` : ''}
  </div>`;
}
function createAnnualSessions() {
  const g = (id) => { const el = document.getElementById(id); return el ? el.value : ''; };
  const from = g('annualFrom'), to = g('annualTo');
  const start = g('annualStart') || '16:30', end = g('annualEnd') || '';
  if (!validDateStr(from) || !validDateStr(to) || to < from) { toast('Revisa las fechas de la temporada'); return; }
  const days = Math.round((parseISO(to) - parseISO(from)) / 86400000) + 1;
  if (days > 370) { toast('El periodo es demasiado largo (máx. 370 días)'); return; }
  if (end && end <= start) { toast('La hora de fin tiene que ser después de la de inicio'); return; }
  if (!annualWeekdays.size) { toast('Elige al menos un día de entreno'); return; }
  const mode = g('annualMode') || 'auto';
  const tpl = mode === 'plantilla' ? state.templates.find((t) => t.id === g('annualTemplate')) : null;
  if (mode === 'plantilla' && !tpl) { toast('Elige una plantilla'); return; }
  const srcSess = mode === 'copia' ? state.sessions.find((s) => s.id === g('annualSource')) : null;
  if (mode === 'copia' && !srcSess) { toast('Elige la sesión a copiar'); return; }
  const holidays = parseHolidayList(g('annualHolidays'));
  state.settings.holidays = holidays;
  const plan = currentTeam().plan && OBJECTIVES.find((o) => o.id === currentTeam().plan.objectiveId);
  const blockMins = end ? Math.max(10, timeToMins(end) - timeToMins(start)) : 60;
  let created = 0, skippedExist = 0, skippedHol = 0, withPlan = 0, idx = 0;
  for (let d = from; d <= to; d = addDaysISO(d, 1)) {
    if (!annualWeekdays.has(parseISO(d).getDay())) continue;
    if (holidays.includes(d)) { skippedHol++; continue; }
    if (sessionByDate(d)) { skippedExist++; continue; }
    if (mode === 'copia') {
      state.sessions.push(cloneSessionForDate(srcSess, d));
    } else if (mode === 'plantilla') {
      state.sessions.push({ id: uid('s'), teamId: currentTeam().id, date: d, title: tpl.name || 'Entrenamiento', start, end, kind: 'entreno', status: 'borrador', notes: '', items: (tpl.items || []).map((it) => ({ ...it, id: uid('i') })), checklist: {}, match: null });
    } else {
      const items = [];
      if (mode === 'auto' && plan) {
        const pool = (plan.drills || []).map(drillById).filter(Boolean);
        if (pool.length) {
          let total = 0, guard = 0;
          const off = idx % pool.length;
          while (total < blockMins && guard < 30) {
            const dr = pool[(off + guard) % pool.length];
            guard++;
            let mins = Number(dr.duration) || 10;
            if (total + mins > blockMins) mins = Math.max(5, blockMins - total);
            items.push({ id: uid('i'), drillId: dr.id, name: dr.name, minutes: mins });
            total += mins;
          }
          if (items.length) withPlan++;
        }
      }
      state.sessions.push({ id: uid('s'), teamId: currentTeam().id, date: d, title: 'Entrenamiento', start, end, kind: 'entreno', status: 'borrador', notes: '', items, checklist: {}, match: null });
    }
    created++;
    idx++;
  }
  state.settings.annualCfg = { from, to, start, end, weekdays: [...annualWeekdays], mode, templateId: g('annualTemplate') || '', sourceId: g('annualSource') || '' };
  save(); renderAll();
  toast(created
    ? `Temporada creada: ${created} entrenamiento${created === 1 ? '' : 's'}${withPlan ? ` (${withPlan} con ejercicios del plan)` : ''}${skippedHol ? ` · ${skippedHol} festivos saltados` : ''}${skippedExist ? ` · ${skippedExist} ya existían` : ''}`
    : 'Nada creado: esos días ya tenían sesión o son festivos');
}
function renderGlobalSearch() {
  const box = $('#searchResults');
  if (!box) return;
  const raw = ($('#globalSearch') || {}).value || '';
  const qq = normEs(raw);
  if (!qq) {
    box.innerHTML = '<p class="muted small">Escribe para buscar en ejercicios, jugadores y sesiones de tu equipo.</p>';
    return;
  }
  const hitD = state.drills.filter((d) => normEs([d.name, d.objective, d.equipment, (d.tags || []).join(' ')].join(' ')).includes(qq)).slice(0, 8);
  const hitP = teamPlayers().filter((p) => normEs(p.name).includes(qq)).slice(0, 8);
  const hitS = state.sessions.filter((s) => s.teamId === currentTeam().id && normEs(s.title).includes(qq)).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);
  const sec = (title, html) => html ? `<div class="cat-label">${title} <span class="count">${html.split('picker-item').length - 1}</span></div>` + html : '';
  const chev = '<span style="font-size:20px;color:var(--muted);flex:none">›</span>';
  const htmlD = hitD.map((d) => `<button class="picker-item" data-action="search-go-drill" data-id="${d.id}"><span class="info"><b>${esc(d.name)}</b><span>${esc(d.cat)} · ${esc(d.duration)} min${d.equipment ? ' · ' + esc(d.equipment) : ''}</span></span>${chev}</button>`).join('');
  const htmlP = hitP.map((p) => `<button class="picker-item" data-action="search-go-player" data-id="${p.id}"><span class="avatar" style="width:38px;height:38px;border-radius:12px;font-size:14px;${jerseyStyle(p)}">${p.number ? esc(p.number) : initials(p.name)}</span><span class="info"><b>${esc(p.name)}</b><span>${esc(p.position || '')}</span></span>${chev}</button>`).join('');
  const htmlS = hitS.map((s) => `<button class="picker-item" data-action="search-go-session" data-id="${s.id}"><span class="info"><b>${esc(s.title)}</b><span>${esc(fmtShort(s.date))} · ${s.items.length} ejercicios · ${sessionTotal(s)} min</span></span>${chev}</button>`).join('');
  box.innerHTML = (hitD.length || hitP.length || hitS.length)
    ? sec('Ejercicios', htmlD) + sec('Jugadores', htmlP) + sec('Sesiones', htmlS)
    : `<p class="muted">Sin resultados para «${esc(raw)}».</p>`;
}
function renderHistory() {
  const box = $('#historyBox');
  if (!box) return;
  const list = state.sessions.filter((s) => s.teamId === currentTeam().id && s.date <= todayISO())
    .sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  box.innerHTML = list.length ? `<div class="card" style="padding:6px 16px;margin-bottom:14px"><button class="dues-toggle" data-action="toggle-history" aria-expanded="${historyOpen}"><b>🗂 Historial reciente (${list.length})</b><span class="dues-chev ${historyOpen ? 'open' : ''}">⌄</span></button>${historyOpen ? list.map((s) => `<button class="home-due" data-action="goto-date" data-date="${s.date}"><span>📅</span><span><b>${esc(fmtShort(s.date))}</b> · ${esc(s.title)}<br><span class="muted small">${s.items.length} ejercicios · ${sessionTotal(s)} min${s.status === 'completada' ? ' · ✅ hecha' : ''}</span></span><span class="chev">›</span></button>`).join('') : ''}</div>` : '';
}

/* ---------------- Render general ---------------- */
function renderAll() {
  const de = document.documentElement;
  const sy = Math.max(window.scrollY || 0, de.scrollTop || 0, (document.body && document.body.scrollTop) || 0);
  const ae = document.activeElement;
  const sig = ae && ae.dataset && ae.dataset.action ? { a: ae.dataset.action, id: ae.dataset.id || '', player: ae.dataset.player || '', val: ae.dataset.val || '', item: ae.dataset.item || '' } : null;
  const phoneEl = document.querySelector('.phone');
  const prevMinH = phoneEl ? phoneEl.style.minHeight : '';
  if (phoneEl && sy > 0) phoneEl.style.minHeight = de.scrollHeight + 'px'; // la pagina no se encoge al redibujar: sin excursion arriba/abajo
  renderHeaderProfile();
  renderTeamSelectors(); renderAlerts(); renderLoad(); renderPlan(); renderHome(); renderMonth(); renderSessions(); renderTemplates(); renderHistory(); renderAnnual(); renderDrills(); renderTeam(); renderTeamSelectors();
  if (sy > 0) {
    const prevSB = de.style.scrollBehavior;
    de.style.scrollBehavior = 'auto';
    try { window.scrollTo({ top: sy, left: 0, behavior: 'instant' }); } catch (e) { window.scrollTo(0, sy); }
    de.scrollTop = sy;
    if (document.body) document.body.scrollTop = sy;
    de.style.scrollBehavior = prevSB;
  }
  if (phoneEl) phoneEl.style.minHeight = prevMinH;
  if (sig && window.matchMedia && window.matchMedia('(pointer:fine)').matches) {
    const cand = [...document.querySelectorAll(`[data-action="${sig.a}"]`)].find((el) => (el.dataset.id || '') === sig.id && (el.dataset.player || '') === sig.player && (el.dataset.val || '') === sig.val && (el.dataset.item || '') === sig.item);
    if (cand) { try { cand.focus({ preventScroll: true }); } catch (e) { cand.focus(); } }
  }
}

function switchTab(tab) {
  if (recognition && dictating) { try { recognition.stop(); } catch (e) {} dictating = false; }
  document.querySelectorAll('.nav-btn').forEach((b) => {
    const on = b.dataset.tab === tab;
    b.classList.toggle('active', on);
    if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
  document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === 'tab-' + tab));
  window.scrollTo({ top: 0 });
}

/* ---------------- Modales y formularios ---------------- */
let lastFocusedEl = null;
const FORM_FIELDS = {
  drillModal: ['drillName', 'drillCat', 'drillDuration', 'drillIntensity', 'drillEquipment', 'drillObjective', 'drillTags', 'drillPositions', 'drillDefRoles', 'drillLevels', 'drillVideo', 'drillSteps'],
  playerModal: ['playerName', 'playerNumber', 'playerPosition', 'playerNotes', 'playerReturn', 'playerDominant', 'playerBirth'],
  sessionModal: ['sessionTitle', 'sessionStart', 'sessionEnd', 'sessionWhen', 'sessionKind', 'sessionRival', 'sessionResult', 'sessionNotes'],
};
let formSnapshots = {};
function drillBoardSig() {
  return drillDraftBoard ? drillDraftBoard.pieces.length + ':' + (drillDraftBoard.arrows || []).length : '0';
}
function snapshotForm(modalId) {
  const ids = FORM_FIELDS[modalId] || [];
  formSnapshots[modalId] = ids.map((id) => { const el = document.getElementById(id); return el ? el.value : ''; }).join('|') + (modalId === 'drillModal' ? '|board:' + drillBoardSig() : '');
}
function isFormDirty(modalId) {
  const ids = FORM_FIELDS[modalId];
  if (!ids || !(modalId in formSnapshots)) return false;
  return (ids.map((id) => { const el = document.getElementById(id); return el ? el.value : ''; }).join('|') + (modalId === 'drillModal' ? '|board:' + drillBoardSig() : '')) !== formSnapshots[modalId];
}
function shouldBlockClose(modalId) {
  if (modalId === 'boardModal')
    return !!(boardState && boardState.drillId && boardState.dirty && !confirm('Tienes cambios sin guardar en el esquema. ¿Descartar?'));
  if (FORM_FIELDS[modalId] && isFormDirty(modalId))
    return !confirm('Tienes cambios sin guardar. ¿Descartar?');
  return false;
}
function openModal(id) {
  const el = document.getElementById(id);
  if (!el) return false;
  if (el.hidden) lastFocusedEl = document.activeElement;
  el.hidden = false;
  const f = el.querySelector('button,input,select,textarea,[tabindex="0"]');
  if (f) setTimeout(() => { try { f.focus(); } catch (e) {} }, 30);
}
function closeModal(id) {
  const el = document.getElementById(id);
  if (!el) return true;
  if (shouldBlockClose(id)) return false;
  if (id === 'boardModal') exitBoardLandscape();
  el.hidden = true;
  if (lastFocusedEl && document.contains(lastFocusedEl)) lastFocusedEl.focus();
  return true;
}
function closeAllModals() { document.querySelectorAll('.modal-backdrop').forEach((m) => { m.hidden = true; }); }

let toastTimer = null;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

function renderDrillDraftBoard() {
  const box = $('#drillBoardPreview');
  if (!box) return;
  const b = drillDraftBoard && drillDraftBoard.pieces && drillDraftBoard.pieces.length ? drillDraftBoard : null;
  box.innerHTML = b
    ? `<div class="board-preview" style="margin:0">${boardSVG(b.sport || 'Balonmano', b.pieces, null, b.arrows || [], 1, null, 0, 0, false)}</div>`
    : '<p class="muted small" style="margin:0">Sin esquema todavía: al guardar se mostrará una demostración automática según la categoría.</p>';
  const rm = $('#drillBoardRemoveBtn');
  if (rm) rm.hidden = !b;
}
function openBoardForDraft() {
  openBoardEditor({ id: '__draft__', name: ($('#drillName').value || '').trim() || 'este ejercicio', board: drillDraftBoard });
}
function openDrillForm(drill) {
  $('#drillModalTitle').textContent = drill ? 'Editar ejercicio' : 'Nuevo ejercicio';
  $('#drillId').value = drill ? drill.id : '';
  $('#drillName').value = drill ? drill.name : '';
  $('#drillCat').value = drill ? drill.cat : (CATS.includes(drillCatFilter) ? drillCatFilter : 'Calentamiento');
  $('#drillDuration').value = drill ? drill.duration : 10;
  $('#drillIntensity').value = drill ? drill.intensity : 'Media';
  $('#drillEquipment').value = drill ? (drill.equipment || '') : '';
  $('#drillObjective').value = drill ? (drill.objective || '') : '';
  $('#drillTags').value = drill ? (drill.tags || []).join(', ') : '';
  $('#drillPositions').value = drill ? (drill.positions || []).join(', ') : '';
  $('#drillDefRoles').value = drill ? (drill.defRoles || []).map((r) => (DEF_ROLES.find((x) => x.id === r) || {}).label || r).join(', ') : '';
  $('#drillLevels').value = drill ? (drill.levels || []).map((l) => (LEVELS.find((x) => x.id === l) || {}).name || l).join(', ') : '';
  $('#drillVideo').value = drill ? (drill.video || '') : '';
  $('#drillSteps').value = drill ? (drill.steps || []).join('\n') : '';
  drillDraftBoard = (drill && drill.board && drill.board.pieces && drill.board.pieces.length) ? JSON.parse(JSON.stringify(drill.board)) : null;
  renderDrillDraftBoard();
  snapshotForm('drillModal');
  openModal('drillModal');
  setTimeout(() => $('#drillName').focus(), 60);
}

function openPlayerForm(player) {
  $('#playerModalTitle').textContent = player ? 'Editar jugador' : 'Nuevo jugador';
  $('#playerId').value = player ? player.id : '';
  $('#playerName').value = player ? player.name : '';
  $('#playerNumber').value = player && player.number ? player.number : '';
  $('#playerPosition').value = player ? (player.position || '') : '';
  $('#playerNotes').value = player ? (player.notes || '') : '';
  $('#playerReturn').value = player ? (player.returnDate || '') : '';
  $('#playerDominant').value = player ? (player.dominant || '') : '';
  $('#playerBirth').value = player ? (player.birth || '') : '';
  $('#playerArchived').checked = !!(player && player.archived);
  const info = $('#playerInfoLine');
  if (player) {
    let ageTxt = '';
    if (player.birth) {
      const b = parseISO(player.birth);
      const nw = parseISO(currentDate);
      let age = nw.getFullYear() - b.getFullYear();
      if (nw < new Date(nw.getFullYear(), b.getMonth(), b.getDate())) age--;
      ageTxt += `\nEdad: ${age} años`;
    }
    if (player.dominant) ageTxt += `\nMano buena: ${player.dominant}`;
    const st = playerStats(player.id);
    info.hidden = st.totalPct === null && st.totalMin === 0;
    info.textContent = info.hidden ? '' :
      `Asistencia: ${st.totalPct === null ? '—' : st.totalPct + '%'} total · ${st.monthPct === null ? '—' : st.monthPct + '%'} este mes\nMinutos entrenados: ${st.totalMin} en total · ${st.monthMin} este mes\nRacha: ${st.streak} ${st.streak === 1 ? 'sesión' : 'sesiones'} seguidas viniendo` +
      (st.shots ? `\nGoles: ${st.goals} · Fallos: ${st.missed} · Precisión: ${Math.round((st.goals / st.shots) * 100)}%` : '') +
      ((st.turnovers || st.sevensForced) ? `\nPérdidas: ${st.turnovers} · 7m forzados: ${st.sevensForced}` : '') +
      ((st.assists || st.steals) ? `\nAsistencias: ${st.assists} · Robos de balón: ${st.steals}` : '') + ageTxt;
  } else info.hidden = true;
  snapshotForm('playerModal');
  openModal('playerModal');
  setTimeout(() => $('#playerName').focus(), 60);
}

function openSessionForm(session) {
  $('#sessionModalTitle').textContent = session ? 'Editar sesión' : 'Nueva sesión';
  $('#sessionId').value = session ? session.id : '';
  $('#sessionTitle').value = session ? session.title : '';
  $('#sessionStart').value = session ? (session.start || '18:00') : '18:00';
  $('#sessionEnd').value = session ? (session.end || '') : '';
  $('#sessionWhen').value = session ? session.date : currentDate;
  $('#sessionNotes').value = session ? (session.notes || '') : '';
  $('#sessionKind').value = (session && session.kind) || 'entreno';
  $('#sessionRival').value = (session && session.match && session.match.rival) || '';
  $('#sessionResult').value = (session && session.match && session.match.result) || '';
  toggleMatchFields();
  snapshotForm('sessionModal');
  openModal('sessionModal');
  setTimeout(() => $('#sessionTitle').focus(), 60);
}

function toggleMatchFields() {
  const sel = $('#sessionKind');
  if (sel) $('#matchFields').hidden = sel.value !== 'partido';
}
function ensureSessionForCurrentDate() {
  let s = sessionByDate(currentDate);
  if (!s) {
    s = { id: uid('s'), date: currentDate, teamId: currentTeam().id, title: 'Entrenamiento', start: '18:00', end: '', status: 'borrador', notes: '', items: [] };
    state.sessions.push(s);
  }
  return s;
}
function addDrillToSession(drill, dateIso) {
  const s = (dateIso && sessionByDate(dateIso)) || ensureSessionForCurrentDate();
  s.items.push({ id: uid('i'), drillId: drill.id, name: drill.name, cat: drill.cat, minutes: Number(drill.duration) || 10, note: '' });
  if (s.status === 'completada') s.status = 'lista';
  save();
}

function applySessionContent(source, label) {
  const target = ensureSessionForCurrentDate();
  const wasEmpty = !target.items.length;
  if (wasEmpty) {
    target.title = source.title || target.title;
    target.start = source.start || target.start;
    target.notes = source.notes || '';
  } else if (!confirm(`Esta fecha ya tiene una sesión («${target.title}»). ¿Añadirle los ${source.items.length} ejercicios de ${label}?`)) {
    return false;
  }
  source.items.forEach((it) => target.items.push({ id: uid('i'), drillId: it.drillId, name: it.name, cat: it.cat, minutes: it.minutes, note: it.note || '' }));
  if (target.status === 'completada') target.status = 'lista';
  save();
  return true;
}
function renderPicker(mode) {
  const searchBox = $('#pickerSearchBox');
  if (searchBox) searchBox.hidden = !!mode;
  const chipsBox = $('#pickerCatChips');
  if (chipsBox) chipsBox.hidden = !!mode;
  document.querySelectorAll('[data-action="picker-cat"]').forEach((c) => c.classList.toggle('on', c.dataset.cat === pickerCatFilter));
  const pqTop = normEs(($('#pickerSearch') || {}).value || '');
  const clearBtn = $('#pickerSearchClear');
  if (clearBtn) clearBtn.hidden = !pqTop;
  if (mode === 'squad') {
    $('#pickerTitle').textContent = 'Convocatoria del partido';
    const s = sessionByDate(currentDate);
    if (!s || s.kind !== 'partido') { $('#pickerList').innerHTML = '<p class="muted">Este día no es un partido.</p>'; return; }
    if (!s.match) s.match = { rival: '', result: '', called: [] };
    const called = new Set(s.match.called || []);
    const players = [...teamPlayers()].filter((p) => !p.archived).sort((a, b) => (Number(a.number) || 99) - (Number(b.number) || 99) || a.name.localeCompare(b.name));
    $('#pickerList').innerHTML = `<p class="muted small">${called.size} convocados · toca un jugador para añadirlo o quitarlo. La asistencia solo se marcará a los convocados.</p><div style="display:flex;gap:8px;margin-bottom:10px"><button class="btn-ghost grow" data-action="squad-all">✓ Convocar a todos</button><button class="btn-ghost grow" data-action="squad-none">Vaciar</button></div>` +
      players.map((p) => `<button class="picker-item" data-action="squad-toggle" data-id="${p.id}"><span class="avatar" style="width:38px;height:38px;border-radius:12px;font-size:14px;${jerseyStyle(p)}">${p.number ? esc(p.number) : initials(p.name)}</span><span class="info"><b>${esc(p.name)}</b><span>${esc(p.position || '')}</span></span><span class="plus-badge" style="${called.has(p.id) ? '' : 'background:#fff;color:var(--blue);border:2px solid var(--blue)'}">${called.has(p.id) ? '✓' : '+'}</span></button>`).join('');
    return;
  }
  if (mode === 'copy') {
    $('#pickerTitle').textContent = 'Copiar de otro día o plantilla';
    const tpls = state.templates.filter((t) => !t.teamId || t.teamId === currentTeam().id);
    const sess = state.sessions.filter((s) => s.teamId === currentTeam().id && s.date !== currentDate).sort((a, b) => b.date.localeCompare(a.date));
    $('#pickerList').innerHTML =
      (tpls.length ? '<div class="cat-label">' + ballIcon() + 'Plantillas</div>' + tpls.map((t) =>
        `<button class="picker-item" data-action="template-use-picker" data-id="${t.id}"><span class="info"><b>${esc(t.name)}</b><span>${t.items.length} ejercicios · ${sessionTotal(t)} min</span></span><span class="plus-badge">+</span></button>`).join('') : '') +
      (sess.length ? '<div class="cat-label">' + ballIcon() + 'Sesiones de otros días</div>' + sess.slice(0, 12).map((s) =>
        `<button class="picker-item" data-action="copy-from-session" data-id="${s.id}"><span class="info"><b>${esc(s.title)}</b><span>${esc(fmtShort(s.date))} · ${s.items.length} ejercicios · ${sessionTotal(s)} min</span></span><span class="plus-badge">+</span></button>`).join('') : '') +
      (!tpls.length && !sess.length ? '<p class="muted">No hay plantillas ni sesiones de otros días para copiar. Crea primero una sesión y guárdala como plantilla.</p>' : '');
    return;
  }
  $('#pickerTitle').textContent = 'Añadir a la sesión';
  const pq = pqTop;
  const inPickedCat = (d) => pickerCatFilter === 'Todos' || (pickerCatFilter === '🌧️ Mal tiempo' ? (d.tags || []).includes('mal-tiempo') : d.cat === pickerCatFilter);
  const itemBtn = (d, withEquipment) => `<button class="picker-item" data-action="picker-add" data-id="${d.id}"><span class="info"><b>${esc(d.name)}</b><span>${esc(d.duration)} min · ${esc(d.intensity)}${withEquipment && d.equipment ? ' · ' + esc(d.equipment) : (d.objective ? ' · ' + esc(d.objective) : '')}</span></span><span class="plus-badge">+</span></button>`;
  if (pq) {
    const hits = state.drills.filter((d) => inPickedCat(d) && normEs([d.name, d.objective, d.equipment, d.cat, (d.tags || []).join(' ')].join(' ')).includes(pq));
    const groups = CATS.map((cat) => ({ cat, list: hits.filter((d) => d.cat === cat) })).filter((g) => g.list.length);
    $('#pickerList').innerHTML = hits.length
      ? `<p class="muted small" style="margin-bottom:8px">${hits.length} resultado${hits.length === 1 ? '' : 's'} para «${esc(pq)}»${pickerCatFilter !== 'Todos' ? ' en ' + esc(pickerCatFilter) : ''}</p>` +
        groups.map((g) => `<div class="cat-label" data-cat="${esc(g.cat)}">${ballIcon(CAT_COLORS[g.cat])}${esc(g.cat)} <span class="count">${g.list.length}</span></div>` + g.list.map((d) => itemBtn(d, true)).join('')).join('')
      : `<p class="muted">Sin resultados para «${esc(pq)}»${pickerCatFilter !== 'Todos' ? ' en ' + esc(pickerCatFilter) : ''}. Prueba con otra palabra o pulsa «Todos».</p><button class="btn-ghost" data-action="picker-search-clear">Limpiar búsqueda</button>`;
    return;
  }
  const browseHtml = (pickerCatFilter === '🌧️ Mal tiempo' ? CATS : CATS.filter((cat) => pickerCatFilter === 'Todos' || cat === pickerCatFilter)).map((cat) => {
    const inCat = state.drills.filter((d) => d.cat === cat && inPickedCat(d));
    if (!inCat.length) return '';
    return `<div class="cat-label" data-cat="${esc(cat)}">${ballIcon(CAT_COLORS[cat])}${esc(cat)} <span class="count">${inCat.length}</span></div>` +
      inCat.map((d) => itemBtn(d, false)).join('');
  }).join('');
  $('#pickerList').innerHTML = browseHtml || (pickerCatFilter !== 'Todos'
    ? `<p class="muted">No hay ejercicios en ${esc(pickerCatFilter)} todavía.</p>`
    : '<p class="muted">No hay ejercicios guardados. Crea el primero en la pestaña «Ejercicios».</p>');
}

/* ---------------- Ajustes y tema ---------------- */
/* ---------------- Giroscopio: inclinación del móvil ---------------- */
let gyroActive = false, gyroLandscapeApplied = false, gyroLandSince = null;
let appLandSince = null, appPortSince = null, lastGyroAt = 0;
let gyroBeta = null, gyroGamma = null, gyroState = '', lastGyroUi = 0;
let lastAccel = null, lastShakeAt = 0;
function classifyTilt(beta, gamma) {
  if (beta == null || gamma == null) return '';
  const ab = Math.abs(beta), ag = Math.abs(gamma);
  if (ab < 12 && ag < 12) return 'Plano (sobre la mesa)';
  if (ag > 60) return gamma > 0 ? 'Horizontal' : 'Horizontal (al revés)';
  if (ag > 30) return gamma > 0 ? 'Inclinado a la derecha' : 'Inclinado a la izquierda';
  if (beta > 100) return 'Inclinado hacia atrás';
  if (beta < 70 && beta >= 45) return 'Inclinado hacia adelante';
  if (ab <= 45) return 'Casi plano';
  return 'En vertical';
}
function setAppLandscape(on) {
  const has = document.body.classList.contains('app-landscape');
  if (on === has) return;
  document.body.classList.toggle('app-landscape', on);
  if (on && boardState && !$('#boardModal').hidden) {
    document.body.classList.add('board-landscape');
    gyroLandscapeApplied = true;
    renderBoard();
  }
}
function onGyroEvent(e) {
  if (e.beta == null && e.gamma == null) return;
  gyroBeta = e.beta; gyroGamma = e.gamma;
  gyroState = classifyTilt(e.beta, e.gamma);
  const now = Date.now();
  lastGyroAt = now;
  const agAbs = Math.abs(e.gamma || 0);
  if (agAbs > 72) {
    appPortSince = null;
    if (!appLandSince) appLandSince = now;
    else if (now - appLandSince > 400) setAppLandscape(true);
  } else if (agAbs < 42) {
    appLandSince = null;
    if (!appPortSince) appPortSince = now;
    else if (now - appPortSince > 400) setAppLandscape(false);
  } else {
    appLandSince = null; appPortSince = null;
  }
  if (now - lastGyroUi > 120) { lastGyroUi = now; /* interno: sin mostrar datos al usuario */ }
  if (boardState && !$('#boardModal').hidden && Date.now() >= boardManualLockUntil) {
    /* Histéresis + confirmación sostenida: evita que el modo entre y salga
       sin parar cuando el móvil se sujeta inclinado cerca del umbral. */
    const ag = Math.abs(e.gamma || 0);
    if (ag > 72) {
      if (!gyroLandSince) gyroLandSince = now;
      else if (now - gyroLandSince > 350 && !document.body.classList.contains('board-landscape')) {
        document.body.classList.add('board-landscape');
        gyroLandscapeApplied = true;
        renderBoard();
        toast('Móvil en horizontal: pizarra apaisada');
      }
    } else if (ag < 42) {
      gyroLandSince = null;
      if (gyroLandscapeApplied && document.body.classList.contains('board-landscape')) {
        document.body.classList.remove('board-landscape');
        gyroLandscapeApplied = false;
        renderBoard();
      }
    } else {
      gyroLandSince = null;
    }
  }
}
function onMotionEvent(e) {
  const acc = e.accelerationIncludingGravity;
  if (!acc) return;
  const now = Date.now();
  if (lastAccel && now - lastShakeAt > 1200 && boardState && !$('#boardModal').hidden) {
    const delta = Math.abs(acc.x - lastAccel.x) + Math.abs(acc.y - lastAccel.y) + Math.abs(acc.z - lastAccel.z);
    if (delta > 36) {
      lastShakeAt = now;
      boardUndo();
      toast('Sacudida: último movimiento deshecho');
    }
  }
  lastAccel = { x: acc.x || 0, y: acc.y || 0, z: acc.z || 0 };
}
function attachGyro() {
  if (gyroActive) return;
  window.addEventListener('deviceorientation', onGyroEvent);
  window.addEventListener('devicemotion', onMotionEvent);
  gyroActive = true;
}
function applyTheme() {
  const t = state.settings.theme;
  let dark = false;
  if (t === 'oscuro') dark = true;
  else if (t === 'auto') {
    const h = new Date().getHours();
    dark = (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) || h >= 20 || h < 7;
  }
  document.documentElement.classList.toggle('dark', dark);
}
function applyTextSize() {
  document.documentElement.classList.toggle('text-lg', state.settings.textSize === 'grande');
}
function openSettings() {
  $('#setLiveTimer').checked = !!state.settings.liveTimer;
  $('#setTimerSound').checked = !!state.settings.timerSound;
  $('#setTimerVibrate').checked = !!state.settings.timerVibrate;
  $('#setBoardShapes').checked = !!state.settings.boardShapes;
  $('#setTextSize').value = state.settings.textSize || 'normal';
  $('#setTheme').value = state.settings.theme || 'auto';
  openModal('settingsModal');
}

/* ---------------- Cronómetro en vivo ---------------- */
let live = null, liveWakeLock = null, liveAudioCtx = null;
let fichaMode = 'match', fichaTargetId = null;
let deferredInstallPrompt = null;
let recognition = null, dictating = false;
function fmtClock(sec) {
  sec = Math.max(0, Math.round(sec));
  return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
}
function resumeAudio() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    liveAudioCtx = liveAudioCtx || new AC();
    if (liveAudioCtx.state === 'suspended') liveAudioCtx.resume();
  } catch (e) {}
}
function liveBeep() {
  if (!state.settings.timerSound) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    liveAudioCtx = liveAudioCtx || new AC();
    const o = liveAudioCtx.createOscillator(), g = liveAudioCtx.createGain();
    o.type = 'sine'; o.frequency.value = 880;
    g.gain.setValueAtTime(0.18, liveAudioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, liveAudioCtx.currentTime + 0.35);
    o.connect(g); g.connect(liveAudioCtx.destination);
    o.start(); o.stop(liveAudioCtx.currentTime + 0.4);
  } catch (e) {}
}
function liveGoalCelebrate() {
  liveBeep();
  try { if (state.settings.timerVibrate && navigator.vibrate) navigator.vibrate(90); } catch (e) {}
}
function stopLiveTimer() { if (live && live.timer) { clearInterval(live.timer); live.timer = null; } }
function renderLiveTimes() {
  if (!live) return;
  const t = $('#liveTime');
  t.textContent = fmtClock(live.remaining);
  t.classList.toggle('low', live.remaining <= 10);
  const pct = live.totalSec ? 100 - (live.remaining / live.totalSec) * 100 : 0;
  $('#liveBarFill').style.width = `${Math.min(100, Math.max(0, pct))}%`;
  updateLiveExclusions();
}
function renderLive() {
  const s = sessionById(live.sessionId);
  if (!s) return;
  const it = s.items[live.index];
  if (!it) return;
  $('#liveTitle').textContent = s.title;
  const cyc = it.cycles || 1;
  $('#liveCount').textContent = `Ejercicio ${live.index + 1} de ${s.items.length}` + (cyc > 1 ? ` · Serie ${live.cycle}/${cyc}` : '') + (live.phase === 'rest' ? ' · Descanso' : '');
  $('#liveName').textContent = live.phase === 'rest' ? 'Descanso entre series' : ((drillById(it.drillId) || {}).name || it.name);
  $('#liveNote').textContent = live.phase === 'rest' ? 'Recupera aire: la siguiente serie empieza al acabar la cuenta.' : (it.note || '');
  const mini = $('#liveBoardMini');
  if (mini) {
    const bd = (drillById(it.drillId) || {}).board;
    const hasBoard = bd && bd.pieces && bd.pieces.length;
    mini.innerHTML = hasBoard ? boardSVG(bd.sport, bd.pieces, null, bd.arrows) : '';
    mini.hidden = !hasBoard;
  }
  const stepsEl = $('#liveSteps');
  if (stepsEl) {
    const st = (drillById(it.drillId) || {}).steps || [];
    stepsEl.innerHTML = st.map((x) => `<li>${esc(x)}</li>`).join('');
    stepsEl.hidden = !st.length;
  }
  const ann = $('#liveAnnouncer');
  if (ann) ann.textContent = `Ejercicio ${live.index + 1} de ${s.items.length}: ${(drillById(it.drillId) || {}).name || it.name}`;
  $('#livePauseBtn').textContent = live.running ? '⏸ Pausa' : (live.remaining < live.totalSec ? '▶ Seguir' : '▶ Empezar');
  $('#liveList').innerHTML = s.items.map((x, i) =>
    `<button class="live-item ${i === live.index ? 'current' : ''} ${i < live.index ? 'done' : ''}" data-action="live-jump" data-idx="${i}"><span>${i < live.index ? '✓' : (i + 1) + '.'}</span><span style="flex:1">${esc((drillById(x.drillId) || {}).name || x.name)}</span><span>${esc(x.minutes)} min</span></button>`).join('');
  renderLiveMatch(s);
  renderLiveTimes();
}
function liveStepTo(i, autoplay) {
  const s = sessionById(live.sessionId);
  if (!s) return;
  if (i >= s.items.length) { finishLive(true); return; }
  if (i < 0) i = 0;
  const wasRunning = live.running;
  stopLiveTimer();
  live.index = i;
  live.remaining = (Number(s.items[i].minutes) || 1) * 60;
  live.totalSec = live.remaining;
  live.workSec = live.remaining;
  live.cycle = 1;
  live.phase = 'work';
  live.running = false;
  if (autoplay || wasRunning) {
    live.running = true;
    live.endAt = Date.now() + live.remaining * 1000;
    live.timer = setInterval(liveTick, 200);
  }
  renderLive();
}
function liveTick() {
  if (!live) return;
  live.remaining = Math.max(0, (live.endAt - Date.now()) / 1000);
  if (live.remaining <= 0) {
    if (state.settings.timerVibrate && navigator.vibrate) navigator.vibrate([180, 90, 180]);
    liveBeep();
    stopLiveTimer();
    const sNow = sessionById(live.sessionId);
    const itNow = sNow && sNow.items[live.index];
    if (live.phase === 'rest') {
      live.cycle++;
      live.phase = 'work';
      live.remaining = live.workSec;
      live.totalSec = live.workSec;
      live.running = true;
      live.endAt = Date.now() + live.remaining * 1000;
      live.timer = setInterval(liveTick, 200);
      renderLive();
      return;
    }
    if (itNow && (itNow.cycles || 1) > live.cycle) {
      if (itNow.rest > 0) {
        live.phase = 'rest';
        live.remaining = itNow.rest;
        live.totalSec = itNow.rest;
      } else {
        live.cycle++;
        live.remaining = live.workSec;
        live.totalSec = live.workSec;
      }
      live.running = true;
      live.endAt = Date.now() + live.remaining * 1000;
      live.timer = setInterval(liveTick, 200);
      renderLive();
      return;
    }
    liveStepTo(live.index + 1, true);
    return;
  }
  renderLiveTimes();
}
function toggleLivePause() {
  if (!live) return;
  if (live.running) {
    live.remaining = Math.max(0, (live.endAt - Date.now()) / 1000);
    stopLiveTimer(); live.running = false;
  } else {
    resumeAudio();
    live.endAt = Date.now() + live.remaining * 1000;
    live.timer = setInterval(liveTick, 200);
    live.running = true;
  }
  renderLive();
}
function requestWakeLock() {
  if (!('wakeLock' in navigator) || (liveWakeLock && !liveWakeLock.released)) return;
  navigator.wakeLock.request('screen').then((w) => {
    liveWakeLock = w;
    if (w.addEventListener) w.addEventListener('release', () => { if (liveWakeLock === w) liveWakeLock = null; });
  }).catch(() => {});
}
function startLive() {
  resumeAudio();
  const s = sessionByDate(currentDate);
  if (!s || !s.items.length) { toast('Esta sesión no tiene ejercicios'); return; }
  const perSecs = matchPeriodSecs(currentTeam().level);
  live = { sessionId: s.id, index: 0, remaining: (Number(s.items[0].minutes) || 1) * 60, totalSec: 0, running: false, timer: null, endAt: 0, pendingShot: null, pendingAction: null, lastShooter: null, shotType: 'Suspensión', shotSituation: 'Posicional', exclusions: {}, cycle: 1, phase: 'work', workSec: (Number(s.items[0].minutes) || 1) * 60, matchClock: { period: '1', remaining: perSecs, duration: perSecs, running: false, timer: null, endAt: 0 } };
  live.totalSec = live.remaining;
  $('#liveView').hidden = false;
  document.body.style.overflow = 'hidden';
  requestWakeLock();
  renderLive();
}
function finishLive(completed) {
  const s = live && sessionById(live.sessionId);
  stopLiveTimer();
  stopMatchClock();
  $('#liveView').hidden = true;
  document.body.style.overflow = '';
  if (liveWakeLock) { liveWakeLock.release().catch(() => {}); liveWakeLock = null; }
  const wasCompleted = completed;
  live = null;
  if (wasCompleted && s) { s.status = 'completada'; save(); }
  renderAll();
  if (wasCompleted) {
    const cierre = prompt('Cierre de la sesión (qué funcionó, incidencias, carga percibida 1-5):');
    if (cierre && cierre.trim() && s) {
      s.notes = (s.notes ? s.notes.trim() + '\n' : '') + '✓ Cierre: ' + cierre.trim();
      save();
      renderSessions();
    }
    toast('¡Sesión completada! 🎉');
  }
}

/* ---------------- Marcador en vivo (solo partidos) ---------------- */
function matchStats(s) {
  if (!s.match) s.match = { rival: '', result: '', called: [] };
  if (!s.match.stats) s.match.stats = { scoreFor: 0, scoreAgainst: 0, shots: [], excl: {}, totals: {}, gk: {} };
  if (!s.match.stats.totals) s.match.stats.totals = {};
  if (!s.match.stats.gk) s.match.stats.gk = {};
  if (!s.match.stats.assistTotals) s.match.stats.assistTotals = {};
  if (!s.match.stats.steals) s.match.stats.steals = {};
  if (!Array.isArray(s.match.stats.subs)) s.match.stats.subs = [];
  return s.match.stats;
}
function syncMatchResult(s) {
  const st = matchStats(s);
  s.match.result = `${st.scoreFor}-${st.scoreAgainst}`;
}
function matchElapsedSecs() {
  if (!live || !live.matchClock) return 0;
  const mc = live.matchClock;
  const dur = Number(mc.duration) || 0;
  const inPeriod = dur - Math.max(0, Number(mc.remaining) || 0);
  if (mc.period === '1') return Math.max(0, inPeriod);
  if (mc.period === 'descanso') return dur;
  return dur + Math.max(0, inPeriod);
}
function playerOnPitch(s, pid) {
  const st = matchStats(s);
  let on = true;
  (st.subs || []).forEach((ev) => { if (ev.pid === pid) on = !!ev.on; });
  return on;
}
function playerMatchMinutes(s, pid, elapsedNow) {
  const st = matchStats(s);
  let on = true, last = 0, total = 0;
  (st.subs || []).forEach((ev) => {
    if (ev.pid !== pid) return;
    if (ev.on && !on) { on = true; last = Number(ev.at) || 0; }
    else if (!ev.on && on) { total += Math.max(0, (Number(ev.at) || 0) - last); on = false; }
  });
  if (on) total += Math.max(0, (Number(elapsedNow) || 0) - last);
  return Math.floor(total / 60);
}
function storedMatchMinutes(s, pid) {
  const st = matchStats(s);
  let on = true, last = 0, total = 0;
  (st.subs || []).forEach((ev) => {
    if (ev.pid !== pid) return;
    if (ev.on && !on) { on = true; last = Number(ev.at) || 0; }
    else if (!ev.on && on) { total += Math.max(0, (Number(ev.at) || 0) - last); on = false; }
  });
  const team = state.teams.find((t) => t.id === s.teamId);
  const fullSecs = 2 * matchPeriodSecs(team ? team.level : 'senior');
  const endSecs = s.status === 'completada' ? fullSecs : (st.subs && st.subs.length ? Math.max(...st.subs.map((e) => Number(e.at) || 0)) : 0);
  if (on) total += Math.max(0, endSecs - last);
  return Math.floor(total / 60);
}
function playerSeasonMatchMinutes(pid) {
  let tot = 0;
  state.sessions.filter((s) => s.kind === 'partido' && s.match && s.teamId === currentTeam().id).forEach((s) => { tot += storedMatchMinutes(s, pid); });
  return tot;
}
function liveToggleSub(pid) {
  const sess = live && sessionById(live.sessionId);
  if (!sess || sess.kind !== 'partido') return;
  const st = matchStats(sess);
  const nowOn = playerOnPitch(sess, pid);
  const at = matchElapsedSecs();
  st.subs.push({ pid, on: !nowOn, at });
  save(); renderLive();
  const nm = (playerById(pid) || {}).name || 'Jugador';
  const min = Math.floor(at / 60);
  toast(nowOn ? `🔁 ${nm} al banquillo (${min}′)` : `🔁 Entra ${nm} (${min}′)`);
}
function liveShotSVG(s) {
  const st = matchStats(s);
  const marks = st.shots.filter((sh) => sh.x != null).map((sh) => {
    const col = sh.outcome === 'gol' ? '#1d6fb8' : (sh.outcome === 'fallo' ? '#dc2626' : '#d97706');
    return `<g transform="translate(${sh.x} ${sh.y})"><circle r="2.1" fill="${col}" stroke="#ffffff" stroke-width="0.6"/></g>`;
  }).join('');
  const pend = live && live.pendingShot
    ? `<g transform="translate(${live.pendingShot.x} ${live.pendingShot.y})"><circle r="3.2" fill="none" stroke="#65a30d" stroke-width="0.9" stroke-dasharray="1.6 1.2"/></g>` : '';
  return `<svg viewBox="0 0 100 68" class="board-svg" role="img" aria-label="Pista de lanzamiento">${pitchLines('Balonmano')}${marks}${pend}</svg>`;
}
function updateLiveExclusions() {
  if (!live || !live.exclusions) return;
  Object.entries(live.exclusions).forEach(([pid, rem]) => {
    const chip = document.querySelector(`[data-excl="${pid}"]`);
    if (chip) chip.textContent = '⏱ ' + fmtClock(rem);
  });
}
function renderLiveMatch(s) {
  const panel = $('#liveMatchPanel');
  if (!panel) return;
  if (!s || s.kind !== 'partido') { panel.innerHTML = ''; return; }
  const st = matchStats(s);
  const counts = {};
  st.shots.forEach((sh) => {
    counts[sh.pid] = counts[sh.pid] || { g: 0, f: 0, p: 0, pe: 0, si: 0 };
    if (sh.outcome === 'gol') counts[sh.pid].g++;
    else if (sh.outcome === 'fallo') counts[sh.pid].f++;
    else if (sh.outcome === 'parada') counts[sh.pid].p++;
    else if (sh.outcome === 'perdida') counts[sh.pid].pe++;
    else if (sh.outcome === 'siete') counts[sh.pid].si++;
  });
  const shooter = live.lastShooter ? playerById(live.lastShooter) : null;
  const playerRows = sessionPlayers(s).map((p) => {
    const c = counts[p.id] || { g: 0, f: 0, p: 0, pe: 0, si: 0 };
    const ast = (st.assistTotals && st.assistTotals[p.id]) || 0;
    const rob = (st.steals && st.steals[p.id]) || 0;
    const excl = live.exclusions && live.exclusions[p.id];
    const exclCount = (st.excl && st.excl[p.id]) || 0;
    const onPitch = playerOnPitch(s, p.id);
    const minsPlayed = playerMatchMinutes(s, p.id, matchElapsedSecs());
    return `<div class="live-player-row live-player-tap ${live.lastShooter === p.id ? 'shooter' : ''} ${onPitch ? '' : 'bench'}" data-action="live-player-tap" data-id="${p.id}" tabindex="0" role="button" aria-label="${esc(p.name)}${live.pendingAction ? ': apuntar la acción elegida' : ': marcar como lanzador'}${onPitch ? '' : ' (en el banquillo)'}">
      <span class="avatar" style="width:38px;height:38px;border-radius:12px;font-size:14px;${jerseyStyle(p)}">${p.number ? esc(p.number) : initials(p.name)}</span>
      <span class="pinfo"><b>${esc(p.name)}</b><span>Goles ${c.g} · Fallos ${c.f} · Paradas rivales ${c.p}${c.pe ? ` · Pérdidas ${c.pe}` : ''}${c.si ? ` · 7m forzados ${c.si}` : ''}${ast ? ` · Asist. ${ast}` : ''}${rob ? ` · Robos ${rob}` : ''}${exclCount >= 2 ? ` · <span style="color:#fbbf24;font-weight:900">⚠️ Excl. ${exclCount}</span>` : (exclCount ? ` · Excl. ${exclCount}` : '')}${minsPlayed ? ` · ${minsPlayed} min` : ''}</span></span>
      ${onPitch ? '' : '<span class="bench-pill">Banquillo</span>'}
      ${excl ? `<span class="live-excl-chip" data-excl="${p.id}">⏱ ${fmtClock(excl)}</span>` : ''}
      ${rob ? `<button class="live-pbtn" data-action="live-player-robo-minus" data-id="${p.id}" aria-label="Quitar robo a ${esc(p.name)}">− Robo</button>` : ''}
      ${ast ? `<button class="live-pbtn" data-action="live-player-asist-minus" data-id="${p.id}" aria-label="Quitar asistencia a ${esc(p.name)}">− Asist.</button>` : ''}
    </div>`;
  }).join('');
  const mc = live.matchClock;
  const PICK_ACTIONS = [['gol', '🤾 Gol', 'el gol'], ['fallo', 'Fallo', 'el fallo'], ['perdida', 'Pérdida', 'la pérdida'], ['robo', 'Robo', 'el robo'], ['asist', 'Asist. +', 'la asistencia'], ['siete', '7m +', 'el 7m forzado'], ['excl', '2′ excl.', 'la exclusión de 2′'], ['cambio', '🔁 Cambio', 'el cambio']];
  const picked = PICK_ACTIONS.find((a) => a[0] === live.pendingAction);
  panel.innerHTML = `<div class="live-match-card">
    <div class="live-clock">
      <div><div class="lbl" id="liveClockLabel">${periodLabel(mc.period)}</div><div class="live-clock-time" id="liveClockTime">${fmtClock(mc.remaining)}</div></div>
      <div class="live-clock-btns">
        <button class="live-pbtn" data-action="live-clock-toggle">${mc.running ? '⏸ Pausa reloj' : '▶ Reloj'}</button>
        <button class="live-pbtn" data-action="live-clock-phase">${mc.period === '1' ? 'Al descanso →' : (mc.period === 'descanso' ? '2ª parte →' : 'Finalizar partido')}</button>
      </div>
    </div>
    <div class="live-score-row">
      <div class="live-score-team"><div class="lbl">Nosotros</div><div class="live-score-num">${st.scoreFor}</div>
        <div class="live-score-btns"><button class="live-mini-btn" data-action="live-score" data-team="home" data-delta="-1" aria-label="Quitar gol">−</button><button class="live-mini-btn" data-action="live-score" data-team="home" data-delta="1" aria-label="Sumar gol">+</button></div></div>
      <div class="live-vs">VS</div>
      <div class="live-score-team"><div class="lbl">${esc(s.match.rival || 'Rival')}</div><div class="live-score-num">${st.scoreAgainst}</div>
        <div class="live-score-btns"><button class="live-mini-btn" data-action="live-score" data-team="away" data-delta="-1" aria-label="Quitar gol rival">−</button><button class="live-mini-btn" data-action="live-score" data-team="away" data-delta="1" aria-label="Sumar gol rival">+</button></div></div>
    </div>
    ${st.shots.length ? `<div style="display:flex;align-items:center;gap:10px;margin-top:10px"><button class="live-pbtn" data-action="live-shot-undo">↩ Quitar último lanzamiento</button><span style="font-size:12.5px;color:#a9d8bc">${st.shots.length} registrado${st.shots.length === 1 ? '' : 's'}</span></div>` : ''}
    <p style="margin:14px 0 0;font-size:13.5px;color:#cdeeda;line-height:1.5">🎯 Lanzamientos: toca un jugador (queda como lanzador), elige el golpe y toca en la pista dónde lanza. Luego marca si fue gol, fallo o parada. ¿Un gol rápido sin pasar por la pista? Elige «🤾 Gol» abajo y toca al jugador.</p>
    <div class="live-type-chips">${SHOT_TYPES.filter((t) => t !== 'Rápido').map((t) => `<button class="live-type-chip ${live.shotType === t ? 'on' : ''}" data-action="live-shot-type" data-type="${esc(t)}">${esc(t)}</button>`).join('')}</div>
    <div class="live-type-chips" style="margin-top:2px">${SHOT_SITUATIONS.map((st2) => `<button class="live-type-chip ${live.shotSituation === st2 ? 'on' : ''}" data-action="live-shot-situation" data-situation="${esc(st2)}">${esc(st2)}</button>`).join('')}</div>
    <div id="liveShotStage">${liveShotSVG(s)}</div>
    ${live.pendingShot
      ? `<p style="margin:10px 0 0;font-weight:800">Lanzamiento de ${esc(shooter ? shooter.name : '')} (${esc(live.pendingShot.type)}): ¿qué pasó?</p>
         <div class="live-outcome-row"><button class="live-pbtn gol" data-action="live-shot-outcome" data-outcome="gol">🤾 Gol</button><button class="live-pbtn" data-action="live-shot-outcome" data-outcome="fallo">Fallo</button><button class="live-pbtn" data-action="live-shot-outcome" data-outcome="parada">🧤 Parada</button></div>`
      : `<p style="margin:8px 0 0;font-size:13px;color:#a9d8bc">Lanzador: <b style="color:#fff">${esc(shooter ? shooter.name : 'ninguno — toca un jugador abajo')}</b></p>`}
    <div class="live-pickbar" role="group" aria-label="Elige qué ha pasado">
      <span class="live-pick-title">${picked ? 'Ahora toca al jugador: ' + picked[2] : '¿Qué ha pasado? Elige y toca al jugador'}</span>
      <div class="live-pick-btns">${PICK_ACTIONS.map(([k, label]) => `<button class="live-pbtn ${k === 'gol' ? 'gol' : ''} ${live.pendingAction === k ? 'on' : ''}" data-action="live-pick-action" data-pick="${k}" aria-pressed="${live.pendingAction === k}">${label}</button>`).join('')}</div>
      <span class="live-pick-hint">${picked ? 'Toca un jugador para apuntar ' + picked[2] + '. Toca la acción elegida otra vez para cancelar.' : 'Sin elegir acción, tocar un jugador lo marca como lanzador para lanzar desde la pista.'}</span>
    </div>
    <div>${playerRows}</div>
    ${sessionPlayers(s).filter((p) => p.position === 'Portero').map((p) => {
      const g = (st.gk && st.gk[p.id]) || { saves: 0, against: 0 };
      const tot = g.saves + g.against;
      return `<div class="live-player-row">
        <span class="avatar" style="width:38px;height:38px;border-radius:12px;font-size:14px;${jerseyStyle(p)}">${p.number ? esc(p.number) : initials(p.name)}</span>
        <span class="pinfo"><b>🧤 ${esc(p.name)}</b><span>Paradas ${g.saves} · Encajados ${g.against}${tot ? ` · ${Math.round((g.saves / tot) * 100)}% paradas` : ''}</span></span>
        <div class="live-player-actions">
          <button class="live-pbtn" data-action="live-gk-against" data-id="${p.id}">Encajado +1</button>${g.against ? `<button class="live-mini-btn" data-action="live-gk-against-minus" data-id="${p.id}" aria-label="Quitar encajado">−</button>` : ''}
          <button class="live-pbtn gol" data-action="live-gk-save" data-id="${p.id}">🧤 Parada +1</button>${g.saves ? `<button class="live-mini-btn" data-action="live-gk-save-minus" data-id="${p.id}" aria-label="Quitar parada">−</button>` : ''}
        </div>
      </div>`;
    }).join('')}
    <button class="live-pbtn" style="margin-top:12px" data-action="live-reset-stats">Reiniciar marcador y estadísticas</button>
  </div>`;
}
function liveQuickShot(pid, outcome) {
  const s = sessionById(live.sessionId);
  if (!s) return;
  const st = matchStats(s);
  st.shots.push({ pid, type: 'Rápido', situation: 'Posicional', x: null, y: null, outcome });
  if (outcome === 'gol') { st.scoreFor++; liveGoalCelebrate(); }
  syncMatchResult(s);
  live.lastShooter = pid;
  save(); renderLive();
}
function liveRegisterOutcome(outcome) {
  if (!live || !live.pendingShot) return;
  const s = sessionById(live.sessionId);
  if (!s) return;
  const st = matchStats(s);
  st.shots.push({ pid: live.pendingShot.pid, type: live.pendingShot.type, situation: live.pendingShot.situation || 'Posicional', x: live.pendingShot.x, y: live.pendingShot.y, outcome });
  if (outcome === 'gol') { st.scoreFor++; liveGoalCelebrate(); }
  syncMatchResult(s);
  live.pendingShot = null;
  save(); renderLive();
}
function liveExcludePlayer(pid) {
  if (!live) return;
  if (live.exclusions[pid]) { toast(((playerById(pid) || {}).name || 'Ese jugador') + ' ya está excluido'); return; }
  const sess = sessionById(live.sessionId);
  let disqualified = false;
  if (sess && sess.kind === 'partido') {
    const st = matchStats(sess);
    st.excl[pid] = (st.excl[pid] || 0) + 1;
    save();
    if (st.excl[pid] >= 3) {
      disqualified = true;
      toast('⚠️ Tercera exclusión de ' + ((playerById(pid) || {}).name || '') + ': descalificación (no vuelve)');
      if (state.settings.timerVibrate && navigator.vibrate) navigator.vibrate([220, 80, 220]);
    }
  }
  if (disqualified) { renderLive(); return; }
  live.exclusions[pid] = 120;
  live.lastShooter = pid;
  renderLive();
  toast('Exclusión 2:00 para ' + ((playerById(pid) || {}).name || ''));
}

/* ---------------- Generador de sesiones y compartir texto ---------------- */
function shuffleArr(a) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function generatePlan(duration, focus, material) {
  const terms = (material || '').toLowerCase().split(',').map((t) => t.trim()).filter(Boolean);
  let pool = state.drills.filter((d) => !terms.length || terms.every((t) => (d.equipment || '').toLowerCase().includes(t)));
  const lvlId = currentTeam().level;
  if (lvlId) pool = pool.filter((d) => levelMatches(d.levels, lvlId));
  if (pool.length < 4) pool = [...state.drills];
  const lvlFactor = (LEVELS.find((l) => l.id === lvlId) || {}).factor || 1;
  if (focus === 'porteros') {
    const score = (d) => ((d.tags || []).includes('portero') || (d.tags || []).includes('tiro') || (d.positions || []).includes('Portero')) ? 2 : 0;
    pool = [...pool].sort((a, b) => score(b) - score(a));
  }
  const allocs = {
    general: [0.2, 0.5, 0.3], tactico: [0.15, 0.65, 0.2],
    fisico: [0.2, 0.25, 0.55], porteros: [0.15, 0.85, 0],
  }[focus] || [0.2, 0.5, 0.3];
  const cats = ['Calentamiento', 'Táctico', 'Físico'];
  let mins = allocs.map((a) => Math.round(duration * a));
  mins[1] = duration - mins[0] - mins[2];
  if (mins[1] < 0) { mins[1] = 0; mins[2] = duration - mins[0]; }
  const used = new Set();
  const items = [];
  cats.forEach((cat, ci) => {
    let need = mins[ci];
    const arr = focus === 'porteros' && cat === 'Táctico' ? pool.filter((d) => d.cat === cat && !used.has(d.id)) : shuffleArr(pool.filter((d) => d.cat === cat && !used.has(d.id)));
    let idx = 0;
    while (need > 0 && idx < arr.length) {
      const d = arr[idx++];
      let m = Math.min(Math.max(2, Math.round((Number(d.duration) || 10) * lvlFactor)), need);
      if (need - m > 0 && need - m < 4) m = need;
      items.push({ id: uid('i'), drillId: d.id, name: d.name, cat: d.cat, minutes: m, note: '' });
      used.add(d.id);
      need -= m;
    }
  });
  const totalItems = items.reduce((a, it) => a + (Number(it.minutes) || 0), 0);
  if (items.length && totalItems !== duration) {
    const last = items[items.length - 1];
    last.minutes = Math.max(1, last.minutes + (duration - totalItems));
  }
  return items;
}
function copyTextFallback(text) {
  const done = () => toast('Texto copiado: pégalo donde quieras');
  const textareaFallback = () => {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand && document.execCommand('copy');
      ta.remove();
      if (ok) done(); else toast('No se ha podido copiar');
    } catch (e) { toast('No se ha podido copiar'); }
  };
  if (navigator.clipboard && navigator.clipboard.writeText)
    navigator.clipboard.writeText(text).then(done).catch(textareaFallback);
  else textareaFallback();
}
function shareText(title, text) {
  if (navigator.share) navigator.share({ title, text }).catch((e) => { if (e && e.name !== 'AbortError') copyTextFallback(text); });
  else copyTextFallback(text);
}
function shareMonthlySummary() {
  const monthKey = currentDate.slice(0, 7);
  const monthly = teamMonthlySummary().find((m) => m.key === monthKey);
  const lines = [
    `🤾 ${currentTeam().name} — ${fmtMonth(monthKey)}`,
    monthly ? `Asistencia del equipo: ${monthly.pct}% en ${monthly.sessions} sesiones` : 'Asistencia del equipo: sin datos este mes',
  ];
  teamPlayers().slice().sort((a, b) => a.name.localeCompare(b.name)).forEach((p) => {
    const st = playerStats(p.id);
    lines.push(`• ${p.name}: asistencia ${st.totalPct === null ? '—' : st.totalPct + '%'}, ${st.monthMin} min${st.goals ? `, ${st.goals} goles` : ''}${st.assists ? `, ${st.assists} asistencias` : ''}${st.turnovers ? `, ${st.turnovers} pérdidas` : ''}`);
  });
  shareText('Resumen del mes — ' + currentTeam().name, lines.join('\n'));
}
function downloadDrillsFile(data) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  a.download = 'entrenador-ejercicios.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  toast('Archivo de ejercicios guardado');
}
function shareDrills() {
  const data = { app: 'Entrenador', type: 'ejercicios', exportedAt: new Date().toISOString(), drills: state.drills };
  const file = new File([JSON.stringify(data, null, 2)], 'entrenador-ejercicios.json', { type: 'application/json' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    navigator.share({ title: 'Ejercicios de Entrenador', files: [file] })
      .catch((e) => { if (e && e.name !== 'AbortError') downloadDrillsFile(data); });
  } else {
    downloadDrillsFile(data);
  }
}

/* ---------------- Reloj de partido, registro posterior e informe ---------------- */
function periodLabel(p) {
  return { 1: '1ª parte', descanso: 'Descanso', 2: '2ª parte', final: 'Final del partido' }[p] || '';
}
function stopMatchClock() {
  if (!live || !live.matchClock) return;
  if (live.matchClock.timer) { clearInterval(live.matchClock.timer); live.matchClock.timer = null; }
  live.matchClock.running = false;
}
function renderLiveClock() {
  if (!live || !live.matchClock) return;
  const t = $('#liveClockTime');
  if (t) t.textContent = fmtClock(live.matchClock.remaining);
  const l = $('#liveClockLabel');
  if (l) l.textContent = periodLabel(live.matchClock.period);
}
function matchClockTick() {
  if (!live || !live.matchClock) return;
  const mc = live.matchClock;
  mc.remaining = Math.max(0, (mc.endAt - Date.now()) / 1000);
  if (live.exclusions && (mc.period === '1' || mc.period === '2')) {
    let expiredAny = false;
    Object.entries(live.exclusions).forEach(([pid, rem]) => {
      const nr = rem - 0.2;
      if (nr <= 0) { delete live.exclusions[pid]; expiredAny = true; }
      else live.exclusions[pid] = nr;
    });
    if (expiredAny) {
      if (state.settings.timerVibrate && navigator.vibrate) navigator.vibrate([120, 60, 120]);
      liveBeep();
      toast('Exclusión cumplida: el jugador puede volver');
    }
    updateLiveExclusions();
  }
  if (mc.remaining <= 0) {
    stopMatchClock();
    if (state.settings.timerVibrate && navigator.vibrate) navigator.vibrate([200, 90, 200]);
    liveBeep();
    toast(mc.period === 'descanso' ? 'Descanso terminado: a la 2ª parte' : 'Fin del periodo');
    renderLive();
    return;
  }
  renderLiveClock();
}
function toggleMatchClock() {
  if (!live || !live.matchClock || live.matchClock.period === 'final') return;
  const mc = live.matchClock;
  if (mc.running) {
    mc.remaining = Math.max(0, (mc.endAt - Date.now()) / 1000);
    stopMatchClock();
  } else {
    mc.endAt = Date.now() + mc.remaining * 1000;
    mc.timer = setInterval(matchClockTick, 200);
    mc.running = true;
  }
  renderLive();
}
function advanceMatchClock() {
  if (!live || !live.matchClock) return;
  const s = sessionById(live.sessionId);
  const mc = live.matchClock;
  stopMatchClock();
  if (mc.period === '1') {
    const st = matchStats(s);
    st.half = `${st.scoreFor}-${st.scoreAgainst}`;
    save();
    mc.period = 'descanso'; mc.remaining = matchBreakSecs(currentTeam().level); mc.duration = mc.remaining;
  } else if (mc.period === 'descanso') {
    mc.period = '2'; mc.remaining = matchPeriodSecs(currentTeam().level); mc.duration = mc.remaining;
  } else if (mc.period === '2') {
    mc.period = 'final'; mc.remaining = 0;
    const st = matchStats(s);
    toast(`¡Final del partido! ${st.scoreFor}-${st.scoreAgainst}`);
  }
  renderLive();
}
function openRetro() {
  const s = sessionByDate(currentDate);
  if (!s || s.kind !== 'partido') { toast('Este día no es un partido'); return; }
  const st = matchStats(s);
  const fb = $('#retroFichaBox');
  if (fb) fb.innerHTML = s.photoFicha ? `<div style="margin-bottom:12px"><img id="retroFichaImg" src="${esc(s.photoFicha)}" data-action="ficha-zoom" alt="Foto de la ficha del partido" tabindex="0"><div style="display:flex;gap:8px;margin-top:6px;align-items:center"><span class="muted small" style="flex:1">Foto de la ficha · toca la foto para ampliarla y copiar los números.</span><button class="btn-ghost btn-small" data-action="ficha-remove">Quitar foto</button></div></div>` : '';
  const ob = $('#retroOcrBox');
  if (ob) ob.innerHTML = '';
  $('#retroScoreFor').value = st.scoreFor || 0;
  $('#retroScoreAgainst').value = st.scoreAgainst || 0;
  const players = sessionPlayers(s);
  const fld = (pid, f, label) => `<label>${label}<input class="retro-input" data-retro="${pid}" data-field="${f}" type="number" min="0" inputmode="numeric" value="${(st.totals[pid] || {})[f] || 0}"></label>`;
  // (retro inputs ya llevan inputmode numeric)
  $('#retroList').innerHTML = players.map((p) =>
    `<div class="retro-row"><span class="avatar" style="width:36px;height:36px;border-radius:11px;font-size:13px;${jerseyStyle(p)}">${p.number ? esc(p.number) : initials(p.name)}</span><span class="retro-name">${esc(p.name)}</span>${fld(p.id, 'g', 'Goles')}${fld(p.id, 'f', 'Fallos')}${fld(p.id, 'p', 'Paradas')}${fld(p.id, 'pe', 'Pérdidas')}${fld(p.id, 'si', '7m forz.')}${fld(p.id, 'excl', 'Excl.')}${fld(p.id, 'ast', 'Asist.')}${fld(p.id, 'rob', 'Robos')}</div>`).join('')
    || '<p class="muted small">Sin convocados: elige primero la convocatoria.</p>';
  const gks = players.filter((p) => p.position === 'Portero');
  $('#retroGkList').innerHTML = gks.length ? gks.map((p) => {
    const g = st.gk[p.id] || {};
    return `<div class="retro-row"><span class="avatar" style="width:36px;height:36px;border-radius:11px;font-size:13px;${jerseyStyle(p)}">${p.number ? esc(p.number) : initials(p.name)}</span><span class="retro-name">🧤 ${esc(p.name)}</span><label>Paradas<input class="retro-gk-input" data-gk="${p.id}" data-field="saves" type="number" min="0" inputmode="numeric" value="${g.saves || 0}"></label><label>Encajados<input class="retro-gk-input" data-gk="${p.id}" data-field="against" type="number" min="0" inputmode="numeric" value="${g.against || 0}"></label></div>`;
  }).join('') : '<p class="muted small">Ningún convocado es portero.</p>';
  openModal('retroModal');
  tryOcrFicha(s);
}
function normText(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
}
function parseFichaOcr(text, players) {
  const lines = String(text || '').split(/\n+/);
  const FIELDS = ['g', 'f', 'p', 'pe', 'si', 'excl', 'ast', 'rob'];
  const out = {};
  (players || []).forEach((p) => {
    const parts = normText(p.name).split(/\s+/).filter((w) => w.length >= 4);
    if (!parts.length) return;
    let best = null;
    lines.forEach((L) => {
      const nl = normText(L);
      if (!parts.some((part) => nl.includes(part))) return;
      let nums = (L.match(/\d+/g) || []).map(Number);
      if (p.number && nums.length >= 3 && nums[0] === Number(p.number)) nums = nums.slice(1);
      if (nums.length >= 2 && (!best || nums.length > best.length)) best = nums;
    });
    if (best) {
      const rec = {};
      best.slice(0, 8).forEach((v, i) => { if (v > 0) rec[FIELDS[i]] = v; });
      if (Object.keys(rec).length) out[p.id] = rec;
    }
  });
  return out;
}
function parsePlanOcr(text, drills) {
  const lines = String(text || '').split(/\n+/).map((l) => l.trim()).filter(Boolean);
  const hits = [];
  (drills || []).forEach((d) => {
    const nameN = normText(d.name);
    const tokens = nameN.split(/\s+/).filter((w) => w.length >= 4);
    if (!tokens.length) return;
    let bestIdx = -1, bestScore = 0, bestLine = '';
    lines.forEach((L, i) => {
      const nl = normText(L);
      let score = 0;
      if (nameN && nl.includes(nameN)) score = 100;
      else tokens.forEach((t) => { if (nl.includes(t)) score++; });
      const need = tokens.length >= 3 ? 2 : 1;
      if (score > bestScore && (score === 100 || score >= need)) { bestScore = score; bestIdx = i; bestLine = L; }
    });
    if (bestIdx >= 0) hits.push({ drill: d, idx: bestIdx, line: bestLine });
  });
  hits.sort((a, b) => a.idx - b.idx);
  const seen = new Set(), items = [];
  hits.forEach((h) => {
    if (seen.has(h.drill.id)) return;
    seen.add(h.drill.id);
    const nums = (h.line.match(/\d+/g) || []).map(Number).filter((n) => n >= 3 && n <= 60);
    const mins = nums.length ? nums[nums.length - 1] : (Number(h.drill.duration) || 10);
    items.push({ id: uid('i'), drillId: h.drill.id, name: h.drill.name, minutes: mins });
  });
  return items;
}
function prefillRetroFromOcr(recMap) {
  let n = 0;
  Object.entries(recMap || {}).forEach(([pid, rec]) => {
    Object.entries(rec).forEach(([field, v]) => {
      const inp = document.querySelector(`.retro-input[data-retro="${pid}"][data-field="${field}"]`);
      if (inp && (!inp.value || Number(inp.value) === 0)) { inp.value = v; n++; }
    });
  });
  return n;
}
async function ocrImageText(dataUrl) {
  if (!dataUrl || !('TextDetector' in window)) return null;
  try {
    const img = new Image();
    img.src = dataUrl;
    await new Promise((res, rej) => { img.onload = res; img.onerror = rej; });
    const det = new TextDetector();
    const results = await det.detect(img);
    return results.map((r) => r.rawValue || '').join('\n').trim() || null;
  } catch (e) { return null; }
}
async function tryOcrFicha(s) {
  const box = $('#retroOcrBox');
  if (!box || !s.photoFicha) return;
  if (!('TextDetector' in window)) {
    box.innerHTML = '<p class="muted small" style="margin-bottom:12px">📷 Tu navegador no lee el texto de las fotos automáticamente. Usa la foto como guía y escribe los números tú mismo.</p>';
    return;
  }
  box.innerHTML = '<p class="muted small" style="margin-bottom:12px">🔎 Leyendo la foto…</p>';
  const text = await ocrImageText(s.photoFicha);
  if (!box.isConnected || $('#retroModal')?.hidden) return;
  if (!text) {
    box.innerHTML = '<p class="muted small" style="margin-bottom:12px">🔎 No he podido leer la foto automáticamente. Escríbelos tú mirándola.</p>';
    return;
  }
  const n = prefillRetroFromOcr(parseFichaOcr(text, sessionPlayers(s)));
  box.innerHTML = n
    ? `<p class="small" style="margin-bottom:12px;background:var(--blue-light);border-radius:10px;padding:8px 10px">✅ He rellenado <b>${n}</b> números desde la foto. <b>Revísalos</b> antes de guardar.</p>`
    : '<p class="muted small" style="margin-bottom:12px">🔎 He leído la foto pero no he reconocido números por jugador. Escríbelos tú mirándola.</p>';
}
function attachPhotoToSession(sess, file, field, atField, done) {
  const prev = sess[field] || null, prevAt = sess[atField] || null;
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    let ok = false;
    [[1000, 0.72], [800, 0.65], [640, 0.55]].forEach(([max, q]) => {
      if (ok) return;
      const scale = Math.min(1, max / Math.max(img.width || 1, img.height || 1));
      const cv = document.createElement('canvas');
      cv.width = Math.max(1, Math.round(img.width * scale));
      cv.height = Math.max(1, Math.round(img.height * scale));
      const cx = cv.getContext('2d');
      cx.fillStyle = '#ffffff';
      cx.fillRect(0, 0, cv.width, cv.height);
      cx.drawImage(img, 0, 0, cv.width, cv.height);
      sess[field] = cv.toDataURL('image/jpeg', q);
      sess[atField] = new Date().toISOString();
      if (save()) ok = true;
    });
    URL.revokeObjectURL(url);
    if (!ok) { sess[field] = prev; sess[atField] = prevAt; }
    done(ok, false);
  };
  img.onerror = () => { URL.revokeObjectURL(url); done(false, true); };
  img.src = url;
}
function buildPlayerPrint(p) {
  const st = playerStats(p.id);
  const byMonth = {};
  state.sessions.forEach((s) => {
    const rec = getAttendance(s.id);
    if (!(p.id in rec)) return;
    const k = s.date.slice(0, 7);
    byMonth[k] = byMonth[k] || { marked: 0, present: 0, mins: 0 };
    byMonth[k].marked++;
    if (rec[p.id] === 'presente' || rec[p.id] === 'tarde') { byMonth[k].present++; byMonth[k].mins += sessionTotal(s); }
  });
  const rows = Object.entries(byMonth).sort((a, b) => a[0].localeCompare(b[0])).map(([k, v]) =>
    `<tr><td style="text-transform:capitalize">${esc(fmtMonth(k))}</td><td>${v.present}/${v.marked}</td><td>${v.marked ? Math.round((v.present / v.marked) * 100) : 0}%</td><td>${v.mins} min</td></tr>`).join('');
  let ageTxt = '';
  if (p.birth) {
    const b = parseISO(p.birth); const nw = new Date();
    let age = nw.getFullYear() - b.getFullYear();
    if (nw < new Date(nw.getFullYear(), b.getMonth(), b.getDate())) age--;
    ageTxt = ` · <b>Edad:</b> ${age} años`;
  }
  $('#printSheet').innerHTML =
    `${currentTeam().logo ? `<img src="${esc(currentTeam().logo)}" style="height:46px;vertical-align:middle;margin-right:10px" alt="">` : ''}<h1 style="display:inline">${esc(p.name)}</h1>` +
    `<p><b>Equipo:</b> ${esc(currentTeam().name)} · <b>Dorsal:</b> ${p.number ?? '—'} · <b>Posición:</b> ${esc(p.position || '—')}${p.dominant ? ` · <b>Mano buena:</b> ${esc(p.dominant)}` : ''}${ageTxt}</p>` +
    `<p><b>Asistencia total:</b> ${st.totalPct === null ? '—' : st.totalPct + '%'} · <b>Minutos entrenados:</b> ${st.totalMin} · <b>Racha:</b> ${st.streak} sesiones</p>` +
    `<p><b>Partidos:</b> ${st.goals} goles · ${st.missed} fallos · precisión ${st.shots ? Math.round((st.goals / st.shots) * 100) + '%' : '—'} · ${st.turnovers} pérdidas · ${st.sevensForced} 7m forzados · ${st.assists} asistencias · ${st.steals} robos${(st.gkSaves + st.gkAgainst) ? ` · 🧤 ${st.gkSaves} paradas (${Math.round((st.gkSaves / (st.gkSaves + st.gkAgainst)) * 100)}%)` : ''}${st.matchMin ? ` · 🤾 ${st.matchMin} min jugados en partidos` : ''}</p>` +
    (p.notes ? `<h2>Notas del jugador</h2><p>${esc(p.notes)}</p>` : '') +
    (p.returnDate ? `<p><b>Vuelta prevista de lesión:</b> ${esc(fmtShort(p.returnDate))}</p>` : '') +
    `<h2>Asistencia mes a mes</h2><table><thead><tr><th>Mes</th><th>Asistencias</th><th>%</th><th>Minutos</th></tr></thead><tbody>${rows || '<tr><td colspan="4">Sin registros</td></tr>'}</tbody></table>`;
}

/* ---------------- Hoja imprimible ---------------- */
function buildPrintSheet(s) {
  const total = sessionTotal(s);
  const start = timeToMins(s.start);
  let cur = start;
  const rows = (s.items || []).map((it) => {
    const d = drillById(it.drillId);
    const from = minsToTime(cur); cur += Number(it.minutes || 0);
    return `<tr><td>${from}</td><td><b>${esc(d ? d.name : it.name)}</b></td><td>${esc(it.minutes)} min</td><td>${esc(d ? d.cat : it.cat)}</td><td>${esc(it.note || '')}</td></tr>`;
  }).join('');
  const players = [...sessionPlayers(s)].sort((a, b) => (Number(a.number) || 99) - (Number(b.number) || 99));
  let rosterRows = '';
  for (let i = 0; i < players.length; i += 2) {
    const cell = (p) => `<span class="chk"></span>${p ? esc((p.number ? '#' + p.number + ' ' : '') + p.name) : ''}`;
    rosterRows += `<tr><td>${cell(players[i])}</td><td>${cell(players[i + 1])}</td></tr>`;
  }
  $('#printSheet').innerHTML =
    `${currentTeam().logo ? `<img src="${esc(currentTeam().logo)}" style="height:46px;vertical-align:middle;margin-right:10px" alt="">` : ''}<h1 style="display:inline">${esc(s.title)}</h1>` +
    `<p><b>Equipo:</b> ${esc(currentTeam().name)} · <b>Fecha:</b> ${esc(fmtLong(s.date))} · <b>Hora:</b> ${esc(s.start || '')} – ${s.end ? esc(s.end) : minsToTime(start + total)} · <b>Duración:</b> ${total} min` +
    (s.kind === 'partido' && s.match ? ` · <b>Partido contra:</b> ${esc(s.match.rival || '—')}${s.match.result ? ' · <b>Resultado:</b> ' + esc(s.match.result) : ''}` : '') + `</p>` +
    `<h2>Plan de la sesión</h2><table><thead><tr><th>Hora</th><th>Ejercicio</th><th>Duración</th><th>Tipo</th><th>Nota</th></tr></thead><tbody>${rows || '<tr><td colspan="5">Sin ejercicios</td></tr>'}</tbody></table>` +
    (s.notes ? `<h2>Notas</h2><p>${esc(s.notes)}</p>` : '') +
    (s.checklist && Object.keys(s.checklist).length ? `<h2>Checklist</h2>${CHECKLIST_ITEMS.map((c) => `<p>${s.checklist[c] ? '☑' : '☐'} ${esc(c)}</p>`).join('')}` : '') +
    `<h2>Asistencia</h2><table><tbody>${rosterRows}</tbody></table>`;
}

/* ---------------- Copia de seguridad (descargar / compartir) ---------------- */
function backupBlobString() {
  const copy = { ...state, meta: { ...state.meta, lastBackupAt: new Date().toISOString() } };
  return JSON.stringify(copy, null, 2);
}
function markBackupDone() {
  state.meta.lastBackupAt = new Date().toISOString();
  save(); renderTeam(); renderAlerts();
}
function downloadBackup() {
  const blob = new Blob([backupBlobString()], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `entrenador-copia-${todayISO()}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  markBackupDone();
}
function shareBackup() {
  const text = backupBlobString();
  const file = new File([text], `entrenador-copia-${todayISO()}.json`, { type: 'application/json' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    navigator.share({ title: 'Copia de Entrenador', text: 'Copia de seguridad de la app Entrenador', files: [file] })
      .then(() => { markBackupDone(); toast('Copia compartida'); })
      .catch((e) => { if (e && e.name !== 'AbortError') downloadBackup(); });
  } else {
    downloadBackup();
    toast('Copia guardada. Compártela desde tus descargas si quieres.');
  }
}

/* ---------------- Dictado por voz de las notas ---------------- */
function startDictation() {
  const ta = $('#sessionNotesInput');
  if (!ta) return;
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Rec) { toast('Este navegador no permite dictado por voz'); return; }
  if (dictating && recognition) { try { recognition.stop(); } catch (e) {} return; }
  recognition = new Rec();
  recognition.lang = 'es-ES';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  const btn = $('#dictBtn');
  recognition.onresult = (e) => {
    const txt = Array.from(e.results).map((r) => r[0].transcript).join(' ');
    if (txt) {
      ta.value = (ta.value ? ta.value.trim() + ' ' : '') + txt;
      const s = sessionByDate(currentDate);
      if (s) { s.notes = ta.value; save(); }
    }
  };
  recognition.onend = () => { dictating = false; if (btn) btn.textContent = '🎤 Dictar'; };
  recognition.onerror = () => { toast('No se ha podido dictar. Prueba de nuevo.'); };
  dictating = true;
  if (btn) btn.textContent = '⏹ Escuchando…';
  try { recognition.start(); } catch (e) { dictating = false; if (btn) btn.textContent = '🎤 Dictar'; }
}

/* ---------------- Acciones ---------------- */
function handleAction(action, el) {
  const id = el.dataset.id;
  const s = sessionByDate(currentDate);

  switch (action) {
    case 'prev-day': currentDate = addDaysISO(currentDate, -1); renderAll(); break;
    case 'next-day': currentDate = addDaysISO(currentDate, 1); renderAll(); break;
    case 'go-today': currentDate = todayISO(); renderAll(); break;
    case 'goto-date': currentDate = el.dataset.date; renderAll(); switchTab('sesiones'); break;
    case 'toggle-filters': filtersOpen = !filtersOpen; renderDrills(); break;
    case 'sort-chip': {
      drillSort = el.dataset.sort;
      document.querySelectorAll('[data-action="sort-chip"]').forEach((c) => c.classList.toggle('on', c.dataset.sort === drillSort));
      renderDrills();
      break;
    }
    case 'open-search': {
      const inp = $('#globalSearch');
      if (inp) inp.value = '';
      renderGlobalSearch();
      openModal('searchModal');
      setTimeout(() => { const i2 = $('#globalSearch'); if (i2) i2.focus(); }, 60);
      break;
    }
    case 'search-go-drill': {
      const d = drillById(id);
      if (!d) break;
      closeModal('searchModal');
      switchTab('ejercicios');
      drillSearch = d.name; drillCatFilter = 'Todos'; posFilter = 'Todos'; defFilter = 'Todos'; materialFilter = '';
      const mf = $('#materialFilter'); if (mf) mf.value = '';
      const ds = $('#drillSearch'); if (ds) ds.value = d.name;
      expandedDrill = d.id;
      renderDrills();
      setTimeout(() => { const c = document.querySelector(`[data-action="drill-toggle"][data-id="${d.id}"]`); if (c) c.scrollIntoView({ block: 'start' }); }, 80);
      break;
    }
    case 'search-go-player':
      closeModal('searchModal');
      switchTab('equipo');
      setTimeout(() => { const n = $('#rosterCard'); if (n) n.scrollIntoView({ block: 'start' }); }, 80);
      break;
    case 'search-go-session': {
      const s2 = sessionById(id);
      if (!s2) break;
      closeModal('searchModal');
      currentDate = s2.date;
      renderAll();
      switchTab('sesiones');
      setTimeout(() => { const n = $('#sessionBox'); if (n) n.scrollIntoView({ block: 'start' }); }, 80);
      break;
    }
    case 'month-prev': { const d = parseISO(monthCursorISO); monthCursorISO = toISODate(new Date(d.getFullYear(), d.getMonth() - 1, 1)); renderMonth(); break; }
    case 'month-next': { const d = parseISO(monthCursorISO); monthCursorISO = toISODate(new Date(d.getFullYear(), d.getMonth() + 1, 1)); renderMonth(); break; }
    case 'month-today': monthCursorISO = todayISO().slice(0, 7) + '-01'; renderMonth(); break;
    case 'toggle-month': monthOpen = !monthOpen; renderMonth(); break;
    case 'toggle-load': loadOpen = !loadOpen; renderLoad(); break;
    case 'toggle-plan': planOpen = !planOpen; renderPlan(); break;
    case 'month-day': {
      currentDate = el.dataset.date;
      monthCursorISO = currentDate.slice(0, 7) + '-01';
      renderAll();
      setTimeout(() => { const n = $('#sessionBox'); if (n) n.scrollIntoView({ block: 'start' }); }, 80);
      break;
    }
    case 'annual-weekday': {
      const dv = Number(el.dataset.day);
      if (annualWeekdays.has(dv)) annualWeekdays.delete(dv); else annualWeekdays.add(dv);
      el.classList.toggle('on', annualWeekdays.has(dv));
      el.setAttribute('aria-pressed', String(annualWeekdays.has(dv)));
      saveAnnualCfgFromDOM();
      break;
    }
    case 'annual-fill-holidays': {
      const fromY = parseInt((($('#annualFrom') || {}).value || '2026').slice(0, 4), 10) || new Date().getFullYear();
      const toY = parseInt((($('#annualTo') || {}).value || String(fromY)).slice(0, 4), 10) || fromY;
      const merged = new Set(parseHolidayList(($('#annualHolidays') || {}).value || ''));
      for (let y = Math.min(fromY, toY); y <= Math.max(fromY, toY); y++) spainHolidaysForYear(y).forEach((d) => merged.add(d));
      const ta = $('#annualHolidays');
      if (ta) ta.value = [...merged].sort().join('\n');
      saveAnnualCfgFromDOM();
      toast('Festivos nacionales añadidos: ' + merged.size + ' fechas');
      break;
    }
    case 'annual-create': createAnnualSessions(); break;
    case 'alert-goto': switchTab(el.dataset.tabTarget); break;
    case 'new-session': openSessionForm(null); break;
    case 'edit-session': if (s) openSessionForm(s); break;
    case 'delete-session':
      if (s && confirm(`¿Eliminar la sesión «${s.title}» del ${fmtShort(s.date)}? También se borra su asistencia.`)) {
        state.sessions = state.sessions.filter((x) => x.id !== s.id);
        delete state.attendance[s.id]; save(); renderAll(); toast('Sesión eliminada');
      } break;
    case 'session-status':
      if (s) { s.status = el.dataset.status; save(); renderAll(); } break;
    case 'duplicate-tomorrow': {
      if (!s) break;
      const tomorrow = addDaysISO(s.date, 1);
      if (sessionByDate(tomorrow) && !confirm(`Ya hay una sesión el ${fmtShort(tomorrow)}. ¿Sustituirla por la copia?`)) break;
      const existing = sessionByDate(tomorrow);
      if (existing) { state.sessions = state.sessions.filter((x) => x.id !== existing.id); delete state.attendance[existing.id]; }
      state.sessions.push(cloneSessionForDate(s, tomorrow));
      save(); currentDate = tomorrow; renderAll(); toast('Sesión copiada a mañana');
      break;
    }
    case 'session-repeat': {
      if (!s) break;
      const ans = prompt('¿Cuántas semanas seguidas repito esta sesión (misma hora y ejercicios)?', '4');
      const n = Math.min(12, Math.max(1, parseInt(ans || '', 10) || 0));
      if (!n) break;
      let created = 0, skipped = 0;
      for (let i = 1; i <= n; i++) {
        const d = addDaysISO(s.date, 7 * i);
        if (sessionByDate(d)) { skipped++; continue; }
        state.sessions.push(cloneSessionForDate(s, d));
        created++;
      }
      save(); renderAll();
      toast(created
        ? `Repetida en ${created} semana${created === 1 ? '' : 's'}${skipped ? ` (${skipped} ya tenían sesión, saltadas)` : ''}`
        : 'Esas semanas ya tenían sesión');
      break;
    }
    case 'open-picker': { const ps = $('#pickerSearch'); if (ps) ps.value = ''; pickerCatFilter = 'Todos'; renderPicker(); openModal('pickerModal'); break; }
    case 'picker-cat': pickerCatFilter = el.dataset.cat; renderPicker(); break;
    case 'picker-search-clear': { const inp = $('#pickerSearch'); if (inp) inp.value = ''; renderPicker(); if (inp) inp.focus(); break; }
    case 'picker-add': {
      const d = drillById(id);
      if (d && s) { addDrillToSession(d, s.date); closeModal('pickerModal'); renderAll(); toast(`«${d.name}» añadido a la sesión`); }
      break;
    }
    case 'item-plus': case 'item-minus': {
      const it = s && s.items.find((x) => x.id === el.dataset.item);
      if (it) { it.minutes = Math.max(1, (Number(it.minutes) || 0) + (action === 'item-plus' ? 5 : -5)); save(); renderSessions(); renderAlerts(); }
      break;
    }
    case 'item-up': case 'item-down': {
      if (!s) break;
      const idx = s.items.findIndex((x) => x.id === el.dataset.item);
      const swap = action === 'item-up' ? idx - 1 : idx + 1;
      if (idx < 0 || swap < 0 || swap >= s.items.length) break;
      [s.items[idx], s.items[swap]] = [s.items[swap], s.items[idx]];
      save(); renderSessions(); break;
    }
    case 'item-delete': {
      if (!s) break;
      s.items = s.items.filter((x) => x.id !== el.dataset.item);
      save(); renderAll(); toast('Ejercicio retirado de la sesión'); break;
    }

    case 'cat-chip': drillCatFilter = el.dataset.cat; renderDrills(); break;
    case 'material-chip': {
      materialFilter = (materialFilter.trim() === el.dataset.material ? '' : el.dataset.material);
      $('#materialFilter').value = materialFilter;
      document.querySelectorAll('[data-action="material-chip"]').forEach((c) => c.classList.toggle('on', c.dataset.material === materialFilter));
      renderDrills();
      break;
    }
    case 'new-drill': openDrillForm(null); break;
    case 'drill-toggle': {
      expandedDrill = expandedDrill === id ? null : id;
      renderDrills();
      if (expandedDrill) {
        const card = document.querySelector(`[data-action="drill-toggle"][data-id="${id}"]`);
        if (card) card.scrollIntoView({ block: 'start' });
      }
      break;
    }
    case 'drill-edit': { const d = drillById(id); if (d) openDrillForm(d); break; }
    case 'drill-board-open': openBoardForDraft(); break;
    case 'drill-board-remove': drillDraftBoard = null; renderDrillDraftBoard(); toast('Esquema quitado'); break;
    case 'drill-duplicate': {
      const d = drillById(id);
      if (!d) break;
      const copy = { ...JSON.parse(JSON.stringify(d)), id: uid('d'), fav: false };
      copy.name = (d.name + ' (copia)').slice(0, 70);
      const idx = state.drills.findIndex((x) => x.id === d.id);
      state.drills.splice(idx + 1, 0, copy);
      expandedDrill = copy.id;
      save(); renderDrills();
      toast('Ejercicio duplicado: «' + copy.name + '»');
      break;
    }
    case 'drill-delete': {
      const d = drillById(id);
      if (d && confirm(`¿Eliminar «${d.name}» de tu biblioteca? Las sesiones que lo usan conservarán su nombre.`)) {
        state.drills = state.drills.filter((x) => x.id !== d.id);
        if (expandedDrill === d.id) expandedDrill = null;
        save(); renderAll(); toast('Ejercicio eliminado');
      } break;
    }
    case 'drill-add-current': {
      const d = drillById(id);
      if (d) { addDrillToSession(d, currentDate); renderAll(); toast(`«${d.name}» añadido · ${fmtShort(currentDate)}`); }
      break;
    }

    case 'paste-players': {
      const txt = prompt('Pega los nombres separados por comas o saltos de línea:');
      if (txt === null) break;
      const names = txt.split(/[\n,]/).map((x) => x.trim()).filter(Boolean);
      if (!names.length) { toast('No se han encontrado nombres'); break; }
      let nextNum = teamPlayers().reduce((mx, p) => Math.max(mx, Number(p.number) || 0), 0) + 1;
      names.forEach((nm) => {
        state.players.push({ id: uid('p'), teamId: currentTeam().id, name: nm.slice(0, 60), number: nextNum <= 99 ? nextNum++ : null, position: '', notes: '', returnDate: '', dominant: '', birth: '' });
      });
      save(); renderAll();
      toast(names.length + (names.length === 1 ? ' jugador añadido' : ' jugadores añadidos'));
      break;
    }
    case 'new-player': openPlayerForm(null); break;
    case 'toggle-archived': showArchivedPlayers = !showArchivedPlayers; renderTeam(); break;
    case 'toggle-team-section': teamOpenSection = (teamOpenSection === el.dataset.sec ? null : el.dataset.sec); renderTeam(); break;
    case 'toggle-dues': duesOpen = !duesOpen; renderHome(); renderAlerts(); break;
    case 'toggle-history': historyOpen = !historyOpen; renderHistory(); break;
    case 'toggle-annual': annualOpen = !annualOpen; renderAnnual(); break;
    case 'player-edit': { const p = playerById(id); if (p) openPlayerForm(p); break; }
    case 'player-delete': {
      const p = playerById(id);
      if (p && confirm(`¿Quitar a ${p.name} de la plantilla? Se borrará también su asistencia registrada.`)) {
        state.players = state.players.filter((x) => x.id !== p.id);
        Object.values(state.attendance).forEach((rec) => delete rec[p.id]);
        state.sessions.forEach((s) => {
          if (!s.match) return;
          if (Array.isArray(s.match.called)) s.match.called = s.match.called.filter((x) => x !== p.id);
          const st = s.match.stats;
          if (st) {
            if (Array.isArray(st.shots)) st.shots = st.shots.filter((sh) => sh.pid !== p.id);
            if (st.totals) delete st.totals[p.id];
            if (st.gk) delete st.gk[p.id];
            if (st.excl) delete st.excl[p.id];
            if (st.assistTotals) delete st.assistTotals[p.id];
            if (st.steals) delete st.steals[p.id];
          }
        });
        save(); renderAll(); toast(`${p.name} retirado de la plantilla`);
      } break;
    }

    case 'attendance-set': {
      if (!s) break;
      if (!state.attendance[s.id]) state.attendance[s.id] = {};
      const pid = el.dataset.player, val = el.dataset.val;
      if (state.attendance[s.id][pid] === val) delete state.attendance[s.id][pid];
      else state.attendance[s.id][pid] = val;
      save(); renderAll(); break;
    }
    case 'open-roulette': openRoulette(); break;
    case 'open-profile': openProfile(); break;
    case 'profile-photo': $('#profileFile').click(); break;
    case 'profile-photo-remove': {
      if (!state.settings.profile) state.settings.profile = { name: '', role: 'Entrenador/a', club: '', photo: null, bio: '' };
      state.settings.profile.photo = null;
      save(); renderProfileAvatar(); renderHeaderProfile();
      toast('Foto de perfil eliminada');
      break;
    }
    case 'roulette-spin': spinRoulette(); break;
    case 'attendance-all': {
      if (!s) break;
      if (!state.attendance[s.id]) state.attendance[s.id] = {};
      sessionPlayers(s).forEach((p) => { state.attendance[s.id][p.id] = 'presente'; });
      save(); renderAll(); toast('Todos marcados como presentes'); break;
    }

    case 'export-data': downloadBackup(); toast('Copia guardada en tu teléfono'); break;
    case 'share-backup': shareBackup(); break;
    case 'import-data': importMode = 'full'; $('#importFile').click(); break;
    case 'reset-data':
      if (confirm('¿Restablecer los datos de ejemplo? Se perderá todo lo que hayas guardado.')) {
        const prevState = state;
        state = migrateState(seed());
        if (!save()) { state = prevState; save(); toast('Sin espacio para restablecer'); return; }
        currentDate = todayISO(); expandedDrill = null;
        renderAll(); toast('Datos de ejemplo restablecidos');
      } break;

    case 'new-team': {
      const name = (prompt('Nombre del nuevo equipo o categoría (ej. Infantil, Cadete, Juvenil, Senior…):') || '').trim();
      if (!name) break;
      if (state.teams.some((t) => t.name.toLowerCase() === name.toLowerCase())) { toast('Ya existe un equipo con ese nombre'); break; }
      const lvlOpts = LEVELS.map((l, i) => `${i + 1}. ${l.name}`).join('  ');
      const lvlAns = prompt('Nivel del equipo (número o nombre):\n' + lvlOpts, String(LEVELS.length));
      if (lvlAns === null) break;
      let lvl = LEVELS[LEVELS.length - 1];
      const ln = parseInt(lvlAns, 10);
      if (ln >= 1 && ln <= LEVELS.length) lvl = LEVELS[ln - 1];
      else { const f = LEVELS.find((l) => normEs(l.name) === normEs(lvlAns)); if (f) lvl = f; }
      const t = { id: uid('t'), name, level: lvl.id, plan: null, logo: null, playerColor: '#0B845F', playerColor2: '#B7E733', gkColor: '#F59E0B', pattern: 'lisa' };
      state.teams.push(t); state.currentTeamId = t.id; save(); renderAll();
      toast(`Equipo «${name}» creado y activado`);
      break;
    }
    case 'rename-team': {
      const t = currentTeam();
      const name = (prompt('Nuevo nombre del equipo:', t.name) || '').trim();
      if (name && name !== t.name) { t.name = name; save(); renderAll(); }
      break;
    }
    case 'delete-team': {
      if (state.teams.length === 1) { toast('Debe quedar al menos un equipo'); break; }
      const t = currentTeam();
      const nP = state.players.filter((p) => p.teamId === t.id).length;
      const nS = state.sessions.filter((x) => x.teamId === t.id).length;
      if (!confirm(`¿Eliminar el equipo «${t.name}»? Se borran ${nP} jugadores, ${nS} sesiones y su asistencia. No se puede deshacer.`)) break;
      state.sessions.filter((x) => x.teamId === t.id).forEach((x) => delete state.attendance[x.id]);
      state.players = state.players.filter((p) => p.teamId !== t.id);
      state.sessions = state.sessions.filter((x) => x.teamId !== t.id);
      state.templates = state.templates.filter((x) => x.teamId !== t.id);
      state.teams = state.teams.filter((x) => x.id !== t.id);
      state.currentTeamId = state.teams[0].id;
      save(); renderAll(); toast(`Equipo «${t.name}» eliminado`);
      break;
    }

    case 'save-template': {
      if (!s || !s.items.length) { toast('Añade ejercicios primero y luego guarda la plantilla'); break; }
      const name = (prompt('Nombre de la plantilla:', s.title) || '').trim();
      if (!name) break;
      state.templates.push({ id: uid('tpl'), name, teamId: currentTeam().id, start: s.start, notes: s.notes, items: JSON.parse(JSON.stringify(s.items)) });
      save(); renderTemplates(); toast('Plantilla guardada para este equipo');
      break;
    }
    case 'template-use': case 'template-use-picker': {
      const tpl = state.templates.find((t) => t.id === id);
      if (tpl && applySessionContent(tpl, `la plantilla «${tpl.name}»`)) {
        closeModal('pickerModal'); renderAll(); toast('Plantilla aplicada a ' + fmtShort(currentDate));
      }
      break;
    }
    case 'template-rename': {
      const tpl = state.templates.find((t) => t.id === id);
      if (!tpl) break;
      const name = (prompt('Nuevo nombre de la plantilla:', tpl.name) || '').trim();
      if (name) { tpl.name = name; save(); renderTemplates(); }
      break;
    }
    case 'template-delete': {
      const tpl = state.templates.find((t) => t.id === id);
      if (tpl && confirm(`¿Borrar la plantilla «${tpl.name}»?`)) {
        state.templates = state.templates.filter((t) => t.id !== id);
        save(); renderTemplates(); toast('Plantilla eliminada');
      }
      break;
    }
    case 'open-copy': renderPicker('copy'); openModal('pickerModal'); break;
    case 'copy-from-session': {
      const src = sessionById(id);
      if (src && applySessionContent(src, `la sesión del ${fmtShort(src.date)}`)) {
        closeModal('pickerModal'); renderAll(); toast('Sesión copiada a ' + fmtShort(currentDate));
      }
      break;
    }
    case 'open-copy-date':
      if (!s) break;
      $('#copyDateInput').value = addDaysISO(s.date, 1);
      $('#copySummary').textContent = `«${s.title}» · ${s.items.length} ejercicios · ${sessionTotal(s)} min`;
      openModal('copyModal');
      break;
    case 'copy-to-date-confirm': {
      const targetDate = $('#copyDateInput').value;
      if (!s || !targetDate) break;
      if (targetDate === s.date) { toast('Elige otro día'); break; }
      const existing = sessionByDate(targetDate);
      if (existing && !confirm(`Ya hay una sesión el ${fmtShort(targetDate)} («${existing.title}»). ¿Sustituirla por la copia?`)) break;
      if (existing) { state.sessions = state.sessions.filter((x) => x.id !== existing.id); delete state.attendance[existing.id]; }
      state.sessions.push(cloneSessionForDate(s, targetDate));
      save(); closeModal('copyModal'); currentDate = targetDate; renderAll(); toast('Sesión copiada al ' + fmtShort(targetDate));
      break;
    }

    case 'drill-fav': {
      const d = drillById(id);
      if (d) { d.fav = !d.fav; save(); renderDrills(); }
      break;
    }
    case 'open-board': { const d = drillById(id); if (d) openBoardEditor(d); break; }
    case 'board-add': if (boardState) boardAddPiece(el.dataset.type); break;
    case 'board-undo': if (boardState) boardUndo(); break;
    case 'board-zoom': {
      if (!boardState) break;
      const dir = Number(el.dataset.dir);
      if (dir === 0) { boardState.zoom = 1; boardState.panX = 0; boardState.panY = 0; }
      else boardState.zoom = Math.min(2.6, Math.max(1, boardState.zoom + dir * 0.35));
      renderBoard();
      break;
    }
    case 'board-landscape': {
      /* Sin pantalla completa ni bloqueo del sistema: una sola clase interna.
         El giroscopio la activa solo al girar el móvil de verdad. */
      gyroLandscapeApplied = false;
      boardManualLockUntil = Date.now() + 8000;
      ensureGyroPermission();
      if (document.body.classList.contains('board-landscape')) {
        exitBoardLandscape();
      } else {
        document.body.classList.add('board-landscape');
        toast('Modo horizontal: gira el móvil para verlo grande');
        renderBoard();
      }
      break;
    }
    case 'board-redo': if (boardState) boardRedo(); break;
    case 'board-duplicate': {
      if (!boardState || !boardState.selected) break;
      const src = boardState.pieces.find((p) => p.id === boardState.selected);
      if (!src) break;
      boardPushHistory();
      const copy = { ...src, id: uid('bp'), x: Math.min(95, src.x + 5), y: Math.min(62, src.y + 4) };
      boardState.pieces.push(copy);
      boardState.selected = copy.id;
      renderBoard();
      break;
    }
    case 'board-label': {
      if (!boardState || !boardState.selected) break;
      const piece = boardState.pieces.find((p) => p.id === boardState.selected);
      if (!piece) break;
      const ans = prompt('Número o letra visible en la pieza (déjalo vacío para quitarlo):', piece.label || '');
      if (ans === null) break;
      boardPushHistory();
      piece.label = ans.trim().slice(0, 3) || null;
      renderBoard();
      break;
    }
    case 'board-preset': if (boardState) applyBoardPreset(el.dataset.preset); break;
    case 'board-mode':
      if (boardState) {
        if (boardState.arrowStart) boardState.history.pop();
        boardState.mode = el.dataset.mode; boardState.arrowStart = null; renderBoard();
      }
      break;
    case 'board-delete':
      if (boardState && boardState.arrowStart) { boardState.arrowStart = null; renderBoard(); }
      else if (boardState && boardState.selectedArrow) {
        boardPushHistory();
        boardState.arrows = boardState.arrows.filter((a) => a.id !== boardState.selectedArrow);
        boardState.selectedArrow = null; renderBoard();
      }
      else if (boardState && boardState.selected) {
        boardPushHistory();
        boardState.pieces = boardState.pieces.filter((p) => p.id !== boardState.selected);
        boardState.selected = null; renderBoard();
      }
      break;
    case 'board-clear':
      if (boardState && (boardState.pieces.length || boardState.arrows.length) && confirm('¿Vaciar el esquema? Podrás deshacer con «Deshacer».')) {
        boardPushHistory(); boardState.pieces = []; boardState.arrows = []; boardState.arrowStart = null; boardState.selected = null; boardState.selectedArrow = null; renderBoard();
      }
      break;
    case 'board-save': {
      if (boardState && boardState.drillId === '__draft__') {
        drillDraftBoard = { sport: boardState.sport, pieces: JSON.parse(JSON.stringify(boardState.pieces)), arrows: JSON.parse(JSON.stringify(boardState.arrows || [])) };
        exitBoardLandscape();
        boardState = null; closeModal('boardModal');
        renderDrillDraftBoard();
        toast('Esquema añadido al ejercicio');
        break;
      }
      const d = boardState && drillById(boardState.drillId);
      const wasQuick = boardState && !boardState.drillId;
      if (d) { d.board = { sport: boardState.sport, pieces: JSON.parse(JSON.stringify(boardState.pieces)), arrows: JSON.parse(JSON.stringify(boardState.arrows || [])) }; save(); }
      exitBoardLandscape();
      boardState = null; closeModal('boardModal'); renderDrills();
      toast(wasQuick ? 'Pizarra cerrada (sin guardar)' : 'Esquema guardado');
      break;
    }
    case 'open-quickboard': openBoardEditor(null); break;

    case 'pos-chip': posFilter = el.dataset.pos; renderDrills(); break;
    case 'def-chip': defFilter = el.dataset.def; renderDrills(); break;

    case 'live-score': {
      const sess = live && sessionById(live.sessionId);
      if (sess && sess.kind === 'partido') {
        const st = matchStats(sess);
        const delta = Number(el.dataset.delta) || 0;
        if (el.dataset.team === 'home') st.scoreFor = Math.max(0, st.scoreFor + delta);
        else st.scoreAgainst = Math.max(0, st.scoreAgainst + delta);
        syncMatchResult(sess); save(); renderLive();
      }
      break;
    }
    case 'live-shot-undo': {
      const sess = live && sessionById(live.sessionId);
      if (!sess || sess.kind !== 'partido') break;
      const st = matchStats(sess);
      const last = st.shots.pop();
      if (!last) break;
      if (last.outcome === 'gol') st.scoreFor = Math.max(0, st.scoreFor - 1);
      syncMatchResult(sess); save(); renderLive();
      const nm = (playerById(last.pid) || {}).name;
      const lbl = { gol: 'gol', fallo: 'fallo', parada: 'parada', perdida: 'pérdida', siete: '7m forzado' }[last.outcome] || last.outcome;
      toast('Lanzamiento retirado' + (nm ? ': ' + lbl + ' de ' + nm : ''));
      break;
    }
    case 'live-pick-action': {
      if (!live) break;
      const pick = el.dataset.pick;
      live.pendingAction = (live.pendingAction === pick ? null : pick);
      renderLive();
      break;
    }
    case 'live-player-tap': {
      if (!live) break;
      const sess = sessionById(live.sessionId);
      if (!sess || sess.kind !== 'partido') break;
      live.lastShooter = id;
      const act = live.pendingAction;
      if (!act) { renderLive(); break; }
      live.pendingAction = null;
      if (act === 'gol' || act === 'fallo' || act === 'perdida' || act === 'siete') liveQuickShot(id, act);
      else if (act === 'robo' || act === 'asist') {
        const st = matchStats(sess);
        if (act === 'asist') st.assistTotals[id] = (st.assistTotals[id] || 0) + 1;
        else st.steals[id] = (st.steals[id] || 0) + 1;
        save(); renderLive();
      } else if (act === 'excl') liveExcludePlayer(id);
      else if (act === 'cambio') liveToggleSub(id);
      break;
    }
    case 'live-player-asist-minus': case 'live-player-robo-minus': {
      const sess = live && sessionById(live.sessionId);
      if (!sess || sess.kind !== 'partido') break;
      const st = matchStats(sess);
      if (action === 'live-player-asist-minus') st.assistTotals[id] = Math.max(0, (st.assistTotals[id] || 0) - 1);
      else st.steals[id] = Math.max(0, (st.steals[id] || 0) - 1);
      save(); renderLive();
      break;
    }
    case 'live-shot-type': if (live) { live.shotType = el.dataset.type; renderLive(); } break;
    case 'live-shot-situation': if (live) { live.shotSituation = el.dataset.situation; renderLive(); } break;
    case 'live-shot-outcome': liveRegisterOutcome(el.dataset.outcome); break;
    case 'live-reset-stats': {
      const sess = live && sessionById(live.sessionId);
      if (sess && confirm('¿Reiniciar marcador y estadísticas de este partido?')) {
        sess.match.stats = { scoreFor: 0, scoreAgainst: 0, shots: [], excl: {} };
        sess.match.result = '';
        live.exclusions = {}; live.pendingShot = null; live.pendingAction = null;
        save(); renderLive();
      }
      break;
    }

    case 'open-generator': openModal('genModal'); break;
    case 'generate-session': {
      const duration = Number($('#genDuration').value) || 60;
      const focus = $('#genFocus').value;
      const plan = generatePlan(duration, focus, $('#genMaterial').value);
      const matTerms = $('#genMaterial').value.split(',').map((t) => t.trim()).filter(Boolean);
      if (matTerms.length) {
        const cntMat = state.drills.filter((d) => matTerms.every((t) => (d.equipment || '').toLowerCase().includes(t.toLowerCase()))).length;
        if (cntMat < 4) toast('Poco material disponible: se han añadido ejercicios variados');
      }
      if (!plan.length) { toast('No hay ejercicios suficientes en tu biblioteca'); break; }
      const existing = sessionByDate(currentDate);
      if (existing && existing.items.length && !confirm(`Ya hay una sesión este día («${existing.title}» con ${existing.items.length} ejercicios). ¿Sustituirla por la generada?`)) break;
      const labels = { general: 'equilibrada', tactico: 'táctica', fisico: 'física', porteros: 'de porteros y tiro' };
      if (existing) {
        existing.items = plan; existing.status = 'borrador';
      } else {
        const t = ensureSessionForCurrentDate();
        t.title = 'Sesión generada (' + (labels[focus] || 'equilibrada') + ')';
        t.items = plan;
      }
      save(); closeModal('genModal'); renderAll();
      toast('Sesión generada: ' + plan.length + ' ejercicios en ' + duration + ' min');
      break;
    }

    case 'fixture-add': {
      const rival = (prompt('Rival del próximo partido:') || '').trim();
      if (!rival) break;
      const dateAns = prompt('Fecha del partido (AAAA-MM-DD):', addDaysISO(todayISO(), 3));
      if (dateAns === null) break;
      const date = dateAns.trim();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { toast('Fecha no válida'); break; }
      let time = (prompt('Hora (HH:MM):', '12:00') || '').trim();
      if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) { toast('Hora no válida: se guarda sin hora'); time = ''; }
      const place = (prompt('Lugar / pabellón:') || '').trim();
      const home = confirm('¿El partido es en casa? Aceptar = en casa · Cancelar = fuera');
      const scout = (prompt('Nota del rival (scouting, opcional):') || '').trim();
      state.fixtures.push({ id: uid('fx'), date, rival, home, result: '', time, place, scout });
      save(); renderAll(); toast('Partido añadido al calendario');
      break;
    }
    case 'fixture-result': {
      const f = (state.fixtures || []).find((x) => x.id === id);
      if (!f) break;
      const r = prompt('Resultado (ej. 28-24). Déjalo vacío si aún no se ha jugado:', f.result || '');
      if (r !== null) { f.result = r.trim(); save(); renderTeam(); renderLoad(); }
      break;
    }
    case 'fixture-delete': {
      const f = (state.fixtures || []).find((x) => x.id === id);
      if (f && confirm(`¿Borrar el partido contra ${f.rival} del ${fmtShort(f.date)}?`)) {
        state.fixtures = state.fixtures.filter((x) => x.id !== id);
        save(); renderTeam(); renderLoad(); toast('Partido eliminado');
      }
      break;
    }

    case 'share-monthly': shareMonthlySummary(); break;
    case 'share-drills': shareDrills(); break;
    case 'import-drills': importMode = 'drills'; $('#importFile').click(); break;

    case 'live-clock-toggle': toggleMatchClock(); break;
    case 'live-clock-phase': advanceMatchClock(); break;
    case 'live-gk-save': case 'live-gk-against':
    case 'live-gk-save-minus': case 'live-gk-against-minus': {
      const sess = live && sessionById(live.sessionId);
      if (!sess || sess.kind !== 'partido') break;
      const st = matchStats(sess);
      if (!st.gk[id]) st.gk[id] = { saves: 0, against: 0 };
      if (action === 'live-gk-save') st.gk[id].saves++;
      else if (action === 'live-gk-save-minus') st.gk[id].saves = Math.max(0, st.gk[id].saves - 1);
      else if (action === 'live-gk-against') { st.gk[id].against++; st.scoreAgainst++; syncMatchResult(sess); }
      else { st.gk[id].against = Math.max(0, st.gk[id].against - 1); st.scoreAgainst = Math.max(0, st.scoreAgainst - 1); syncMatchResult(sess); }
      save(); renderLive();
      break;
    }
    case 'live-note': {
      const sess = live && sessionById(live.sessionId);
      if (!sess) break;
      const txt = prompt('Nota rápida para la sesión:');
      if (!txt || !txt.trim()) break;
      let stamp = '';
      if (sess.kind === 'partido' && live.matchClock) {
        const mc = live.matchClock;
        stamp = `[${periodLabel(mc.period)} ${fmtClock(Math.max(0, (mc.duration || 1800) - mc.remaining))}]`;
      } else {
        const it = sess.items[live.index];
        const elapsed = it ? Math.max(0, (Number(it.minutes) || 0) * 60 - live.remaining) : 0;
        stamp = `[Ejercicio ${live.index + 1} · ${fmtClock(elapsed)}]`;
      }
      sess.notes = (sess.notes ? sess.notes.trim() + '\n' : '') + stamp + ' ' + txt.trim();
      save();
      toast('Nota guardada en la sesión');
      break;
    }
    case 'open-retro': openRetro(); break;
    case 'ficha-photo': {
      if (!s || s.kind !== 'partido') { toast('La foto de la ficha es para partidos'); break; }
      fichaMode = 'match'; fichaTargetId = s.id;
      $('#fichaFile').click();
      break;
    }
    case 'plan-photo': fichaMode = 'plan'; fichaTargetId = null; $('#fichaFile').click(); break;
    case 'ficha-remove': {
      const sess = sessionByDate(currentDate);
      if (!sess) break;
      sess.photoFicha = null; sess.photoFichaAt = null;
      save(); openRetro(); toast('Foto de la ficha eliminada');
      break;
    }
    case 'ficha-zoom': case 'session-photo-zoom': el.classList.toggle('expanded'); break;
    case 'retro-save': {
      const sess = sessionByDate(currentDate);
      if (!sess || sess.kind !== 'partido') break;
      const st = matchStats(sess);
      st.scoreFor = Math.max(0, Number($('#retroScoreFor').value) || 0);
      st.scoreAgainst = Math.max(0, Number($('#retroScoreAgainst').value) || 0);
      const totals = {};
      document.querySelectorAll('.retro-input').forEach((inp) => {
        const v = Number(inp.value) || 0;
        if (v > 0) { totals[inp.dataset.retro] = totals[inp.dataset.retro] || {}; totals[inp.dataset.retro][inp.dataset.field] = v; }
      });
      st.totals = totals;
      const gk = {};
      document.querySelectorAll('.retro-gk-input').forEach((inp) => {
        const v = Number(inp.value) || 0;
        if (v > 0) { gk[inp.dataset.gk] = gk[inp.dataset.gk] || { saves: 0, against: 0 }; gk[inp.dataset.gk][inp.dataset.field === 'saves' ? 'saves' : 'against'] = v; }
      });
      st.gk = gk;
      syncMatchResult(sess);
      save(); closeModal('retroModal'); renderAll();
      toast('Registro del partido guardado');
      break;
    }
    case 'print-player': {
      const p = playerById(id);
      if (p) { buildPlayerPrint(p); window.print(); }
      break;
    }
    case 'fixture-create-session': {
      const f = (state.fixtures || []).find((x) => x.id === id);
      if (!f) break;
      const existing = sessionByDate(f.date);
      if (existing) { toast('Ese día ya tiene sesión: ' + existing.title); currentDate = f.date; renderAll(); switchTab('sesiones'); break; }
      state.sessions.push({ id: uid('s'), teamId: currentTeam().id, date: f.date, title: f.home ? `Partido vs ${f.rival}` : `Partido en casa de ${f.rival}`, start: f.time || '18:00', end: '', kind: 'partido', status: 'borrador', notes: f.scout ? 'Scouting: ' + f.scout : '', items: [], checklist: {}, match: { rival: f.rival, result: '', called: [], stats: { scoreFor: 0, scoreAgainst: 0, shots: [], excl: {}, totals: {}, gk: {}, assistTotals: {}, steals: {} } } });
      save(); currentDate = f.date; renderAll(); switchTab('sesiones');
      toast('Sesión de partido creada para el ' + fmtShort(f.date));
      break;
    }
    case 'fixture-share': {
      const f = (state.fixtures || []).find((x) => x.id === id);
      if (!f) break;
      const lines = [
        `🤾 Partido: ${currentTeam().name} ${f.home ? 'vs' : 'en casa de'} ${f.rival}`,
        `📅 ${fmtLong(f.date)}${f.time ? ' a las ' + f.time : ''}`,
        f.place ? `📍 ${f.place}` : null,
        f.result ? `Resultado: ${f.result}` : '¡A por todas! 💪',
      ].filter(Boolean);
      shareText('Partido — ' + f.rival, lines.join('\n'));
      break;
    }
    case 'install-app': {
      if (!deferredInstallPrompt) break;
      const p = deferredInstallPrompt;
      deferredInstallPrompt = null;
      p.prompt();
      p.userChoice.then(() => {
        state.settings.installDismissed = true;
        save(); renderAlerts();
      }).catch(() => {});
      break;
    }
    case 'dismiss-install':
      state.settings.installDismissed = true;
      save(); renderAlerts();
      break;

    case 'upload-logo': $('#logoFile').click(); break;
    case 'remove-logo':
      if (confirm('¿Quitar el logo de este equipo?')) {
        currentTeam().logo = null;
        save(); renderAll(); toast('Logo eliminado');
      }
      break;

    case 'open-plan': openPlanModal(); break;
    case 'save-plan': {
      const t = currentTeam();
      const existing = t.plan || {};
      t.plan = {
        objectiveId: $('#planObjective').value,
        matchDate: $('#planMatchDate').value || '',
        note: $('#planNote').value.trim(),
        startedAt: existing.startedAt || todayISO(),
      };
      save(); closeModal('planModal'); renderAll();
      const o = OBJECTIVES.find((x) => x.id === t.plan.objectiveId);
      toast('Objetivo guardado: ' + (o ? o.name : ''));
      break;
    }
    case 'delete-plan':
      if (confirm('¿Borrar el plan de objetivos de este equipo?')) {
        currentTeam().plan = null;
        save(); renderAll(); toast('Plan eliminado');
      }
      break;
    case 'plan-add-drill': {
      const d = drillById(id);
      if (!d) break;
      const added = addDrillsToCurrentSession([id]);
      renderAll();
      toast(added ? `«${d.name}» añadido al ${fmtShort(currentDate)}` : 'Ese ejercicio ya está en la sesión');
      break;
    }
    case 'plan-train-today': {
      const plan = currentTeam().plan;
      const obj = plan && OBJECTIVES.find((o) => o.id === plan.objectiveId);
      if (!obj) break;
      const added = addDrillsToCurrentSession(obj.drills, 'Objetivo: ' + obj.name, obj.tip);
      renderAll();
      toast(added ? `${added} ejercicios del objetivo añadidos a esta sesión` : 'Los ejercicios del objetivo ya están en esta sesión');
      break;
    }
    case 'plan-match': {
      const plan = currentTeam().plan;
      const obj = plan && OBJECTIVES.find((o) => o.id === plan.objectiveId);
      if (!obj) break;
      const rival = (prompt('Rival del partido de preparación:', 'Rival de preparación') || '').trim();
      if (!rival) break;
      let date = plan.matchDate || '';
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) date = addDaysISO(todayISO(), 3);
      state.fixtures.push({ id: uid('fx'), date, rival, home: true, result: '', time: '', place: '', scout: `Objetivo: ${obj.name}. ${obj.tip}` });
      save(); renderAll();
      toast('Partido de preparación creado para el ' + fmtShort(date));
      break;
    }

    case 'menu-goto': {
      switchTab(el.dataset.tab || 'sesiones');
      const sel = el.dataset.target;
      if (sel) setTimeout(() => { const n = document.querySelector(sel); if (n) n.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 80);
      break;
    }
    case 'quick-new-session': {
      currentDate = todayISO();
      switchTab('sesiones');
      renderAll();
      const s = sessionByDate(currentDate);
      if (s) toast('Hoy ya hay sesión: ' + s.title);
      else openSessionForm(null);
      break;
    }
    case 'quick-generator': switchTab('sesiones'); openModal('genModal'); break;
    case 'quick-board': openBoardEditor(null); break;
    case 'quick-retro': {
      currentDate = todayISO();
      renderAll();
      const s = sessionByDate(currentDate);
      if (s && s.kind === 'partido') openRetro();
      else { switchTab('sesiones'); toast('Hoy no hay partido. Abre el día del partido y toca «Registro posterior».'); }
      break;
    }
    case 'quick-export': downloadBackup(); toast('Copia guardada en tu teléfono'); break;
    case 'quick-settings': openSettings(); break;

    case 'kit-open':
      openKitPicker(el.dataset.field, el.dataset.title, currentTeam()[el.dataset.field]);
      break;
    case 'kit-preset':
      if (kitPickerState) { Object.assign(kitPickerState, hexToHsv(el.dataset.color)); kitApplyLive(); save(); }
      break;
    case 'kit-picker-cancel':
      if (kitPickerState) { currentTeam()[kitPickerState.field] = kitPickerState.orig; save(); }
      $('#kitPicker').hidden = true;
      renderAll();
      toast('Color sin cambios');
      break;
    case 'kit-picker-done':
      save();
      $('#kitPicker').hidden = true;
      renderAll();
      toast('Color guardado');
      break;

    case 'welcome-example':
      state.meta.onboarded = true;
      save();
      closeModal('welcomeModal');
      break;
    case 'welcome-empty': {
      const lib = state.drills;
      const keep = state.settings;
      state = emptyState(keep);
      state.drills = lib;
      state.meta.onboarded = true;
      save();
      closeModal('welcomeModal');
      renderAll();
      toast('Empezado vacío: añade tu primer jugador en Equipo');
      break;
    }
    case 'goto-asistencia':
      switchTab('equipo');
      setTimeout(() => { const n = document.querySelector('#attendanceCard'); if (n) n.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 80);
      break;
    case 'share-session': {
      if (!s) break;
      const tot = sessionTotal(s);
      let cur = timeToMins(s.start);
      const lines = [
        `📅 ${s.title} — ${fmtLong(s.date)} ${s.start || ''} (${tot} min)`,
        `Equipo: ${currentTeam().name}`,
        '',
        ...s.items.map((it) => { const from = minsToTime(cur); cur += Number(it.minutes || 0); return `${from} · ${(drillById(it.drillId) || {}).name || it.name} (${it.minutes} min)${it.note ? ' — ' + it.note : ''}`; }),
        s.notes ? `\n📝 ${s.notes}` : null,
      ].filter((x) => x !== null);
      shareText('Sesión: ' + s.title, lines.join('\n'));
      break;
    }
    case 'share-squad': {
      if (!s || s.kind !== 'partido') break;
      const called = sessionPlayers(s);
      const lines = [
        `📋 Convocatoria — ${s.title}`,
        `🆚 ${currentTeam().name}${s.match && s.match.rival ? ' vs ' + s.match.rival : ''} · ${fmtLong(s.date)}${s.start ? ' ' + s.start : ''}`,
        '',
        ...(called.length ? called.map((p) => `• ${p.number ? '#' + p.number + ' ' : ''}${p.name}${p.position ? ' (' + p.position + ')' : ''}`) : ['Sin convocados todavía']),
      ];
      shareText('Convocatoria: ' + s.title, lines.join('\n'));
      break;
    }
    case 'reset-empty': {
      if (!confirm('¿Empezar de cero? Se borrarán ejercicios, jugadores, sesiones, equipos y asistencia de este teléfono.\n\nConsejo: exporta antes una copia (Equipo → Exportar copia) por si la necesitas.')) break;
      const libKeep = state.drills;
      state = emptyState(state.settings);
      state.drills = libKeep;
      save();
      currentDate = todayISO();
      expandedDrill = null;
      applyTheme(); applyTextSize();
      renderAll();
      toast('Empezado de cero: añade tu primer equipo y jugador');
      break;
    }
    case 'share-plan': {
      const plan = currentTeam().plan;
      const obj = plan && OBJECTIVES.find((o) => o.id === plan.objectiveId);
      if (!obj) break;
      const nextFx = (state.fixtures || []).filter((f) => f.date >= todayISO()).sort((a, b) => a.date.localeCompare(b.date))[0];
      const lines = [
        `🎯 Objetivo (${currentTeam().name}): ${obj.name}`,
        plan.matchDate ? `🗓 Partido: ${fmtLong(plan.matchDate)}` : (nextFx ? `🗓 Próximo partido: ${nextFx.rival} el ${fmtShort(nextFx.date)}` : null),
        plan.note ? `📝 ${plan.note}` : null,
        `💡 ${obj.tip}`,
      ].filter(Boolean);
      shareText('Plan de objetivos — ' + currentTeam().name, lines.join('\n'));
      break;
    }

    case 'open-settings': openSettings(); break;
    case 'save-settings':
      state.settings.liveTimer = $('#setLiveTimer').checked;
      state.settings.timerSound = $('#setTimerSound').checked;
      state.settings.timerVibrate = $('#setTimerVibrate').checked;
      state.settings.theme = $('#setTheme').value;
      state.settings.boardShapes = $('#setBoardShapes').checked;
      state.settings.textSize = $('#setTextSize').value;
      save(); applyTheme(); applyTextSize(); closeModal('settingsModal'); renderAll();
      toast('Ajustes guardados');
      break;

    case 'start-live': startLive(); break;
    case 'live-pause': toggleLivePause(); break;
    case 'live-next': if (live) { if (state.settings.timerVibrate && navigator.vibrate) navigator.vibrate(60); liveStepTo(live.index + 1, live.running); } break;
    case 'live-prev': if (live) liveStepTo(live.index - 1, live.running); break;
    case 'live-jump': if (live) liveStepTo(Number(el.dataset.idx), live.running); break;
    case 'live-exit': finishLive(false); toast('Entrenamiento en vivo cerrado'); break;

    case 'print-session':
      if (s) { buildPrintSheet(s); window.print(); }
      break;
    case 'dictar-notas': startDictation(); break;

    case 'open-squad': renderPicker('squad'); openModal('pickerModal'); break;
    case 'squad-all': case 'squad-none': {
      const sess = sessionByDate(currentDate);
      if (!sess || sess.kind !== 'partido') break;
      if (!sess.match) sess.match = { rival: '', result: '', called: [] };
      sess.match.called = (action === 'squad-all') ? teamPlayers().map((p) => p.id) : [];
      save(); renderPicker('squad'); renderSessions(); renderTeam();
      toast(action === 'squad-all' ? 'Todos convocados' : 'Convocatoria vaciada');
      break;
    }
    case 'squad-toggle': {
      const sess = sessionByDate(currentDate);
      if (!sess || sess.kind !== 'partido') break;
      if (!sess.match) sess.match = { rival: '', result: '', called: [] };
      if (!Array.isArray(sess.match.called)) sess.match.called = [];
      const pid = id;
      sess.match.called = sess.match.called.includes(pid)
        ? sess.match.called.filter((x) => x !== pid)
        : [...sess.match.called, pid];
      save(); renderPicker('squad'); renderSessions(); renderTeam();
      break;
    }

    case 'close-modal':
      if (el.dataset.target === 'boardModal') exitBoardLandscape();
      closeModal(el.dataset.target);
      break;
  }
}

document.addEventListener('click', (e) => {
  const backdrop = e.target.classList && e.target.classList.contains('modal-backdrop') ? e.target : null;
  if (backdrop) { closeModal(backdrop.id); return; }
  const nav = e.target.closest('.nav-btn');
  if (nav) { switchTab(nav.dataset.tab); return; }
  const actEl = e.target.closest('[data-action]');
  if (actEl) handleAction(actEl.dataset.action, actEl);
});

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const t = e.target.closest && e.target.closest('[data-action="live-player-tap"], [data-action="open-board"], [data-action="open-profile"]');
  if (t && e.target === t) { e.preventDefault(); handleAction(t.dataset.action, t); }
});

document.addEventListener('change', (e) => {
  if (e.target.id === 'fichaFile' && e.target.files && e.target.files[0]) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!/^image\//.test(file.type) || file.size > 15 * 1024 * 1024) { toast('Elige una foto válida (máx. 15 MB)'); return; }
    if (fichaMode === 'plan') {
      let sess = sessionByDate(currentDate);
      let created = false;
      if (!sess) {
        sess = { id: uid('s'), teamId: currentTeam().id, date: currentDate, title: 'Entreno desde foto', start: '18:00', kind: 'entreno', status: 'borrador', notes: '', items: [], checklist: {}, match: null };
        state.sessions.push(sess);
        created = true;
      }
      attachPhotoToSession(sess, file, 'photoPlan', 'photoPlanAt', async (ok, isErr) => {
        if (!ok) {
          if (created) state.sessions = state.sessions.filter((x) => x.id !== sess.id);
          toast(isErr ? 'No se ha podido usar esa foto' : 'Sin espacio para guardar la foto: exporta una copia y borra fotos antiguas');
          renderAll();
          return;
        }
        if (sess.items.length) { renderAll(); toast('Foto del entreno guardada como guía'); return; }
        const text = await ocrImageText(sess.photoPlan);
        if (text) {
          const items = parsePlanOcr(text, state.drills);
          if (items.length) {
            sess.items = items;
            if (created) {
              const fl = String(text).split(/\n+/).map((x) => x.trim()).find((x) => /[a-záéíóúñ]{4,}/i.test(x));
              if (fl && fl.length >= 4) sess.title = fl.slice(0, 60);
            }
            save(); renderAll(); switchTab('sesiones');
            toast(`Entreno creado desde la foto: ${items.length} ejercicio${items.length === 1 ? '' : 's'}. Revisa el orden.`);
            return;
          }
        }
        renderAll(); switchTab('sesiones');
        toast('Foto guardada. Añade los ejercicios mirando la foto.');
      });
      return;
    }
    const sess = sessionById(fichaTargetId) || sessionByDate(currentDate);
    if (!sess || sess.kind !== 'partido') { toast('Primero abre un partido'); return; }
    attachPhotoToSession(sess, file, 'photoFicha', 'photoFichaAt', (ok, isErr) => {
      if (!ok) { toast(isErr ? 'No se ha podido usar esa foto' : 'Sin espacio para guardar la foto: exporta una copia y borra fotos antiguas'); return; }
      toast('Foto de la ficha guardada');
      renderAll();
      openRetro();
    });
    return;
  }
  if (e.target.id === 'profileFile' && e.target.files && e.target.files[0]) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!/^image\//.test(file.type) || file.size > 8 * 1024 * 1024) { toast('Elige una imagen válida (máx. 8 MB)'); return; }
    if (!state.settings.profile) state.settings.profile = { name: '', role: 'Entrenador/a', club: '', photo: null, bio: '' };
    const pr = state.settings.profile;
    const prevPhoto = pr.photo || null;
    const objUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const max = 256;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round(img.width * scale));
        cv.height = Math.max(1, Math.round(img.height * scale));
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        let dataUrl = cv.toDataURL('image/png');
        if (dataUrl.length > 350000) dataUrl = cv.toDataURL('image/jpeg', 0.82);
        pr.photo = dataUrl;
        if (!save()) { pr.photo = prevPhoto; toast('Sin espacio para guardar la foto'); URL.revokeObjectURL(objUrl); return; }
        renderProfileAvatar(); renderHeaderProfile();
        toast('Foto de perfil guardada');
      } catch (err) { toast('No se ha podido usar esa imagen'); }
      URL.revokeObjectURL(objUrl);
    };
    img.onerror = () => { toast('No se ha podido usar esa imagen'); URL.revokeObjectURL(objUrl); };
    img.src = objUrl;
    return;
  }
  if (e.target.id === 'annualMode') {
    const tw = $('#annualTemplateWrap'), sw2 = $('#annualSourceWrap');
    if (tw) tw.hidden = e.target.value !== 'plantilla';
    if (sw2) sw2.hidden = e.target.value !== 'copia';
    saveAnnualCfgFromDOM();
    return;
  }
  if (e.target.closest && e.target.closest('#annualCard')) { saveAnnualCfgFromDOM(); return; }
  if (e.target.id === 'logoFile' && e.target.files && e.target.files[0]) {
    const file = e.target.files[0];
    if (!/^image\//.test(file.type) || file.size > 8 * 1024 * 1024) {
      toast('Elige una imagen válida (máx. 8 MB)');
      e.target.value = '';
      return;
    }
    const objUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const max = 256;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round(img.width * scale));
        cv.height = Math.max(1, Math.round(img.height * scale));
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        let dataUrl = cv.toDataURL('image/png');
        if (dataUrl.length > 350000) dataUrl = cv.toDataURL('image/jpeg', 0.82);
        const prevLogo = currentTeam().logo;
        currentTeam().logo = dataUrl;
        if (!save()) { currentTeam().logo = prevLogo; toast('Sin espacio para guardar el logo'); URL.revokeObjectURL(objUrl); return; }
        renderAll();
        toast('Logo guardado para ' + currentTeam().name);
      } catch (err) { toast('No se ha podido usar esa imagen'); }
      URL.revokeObjectURL(objUrl);
    };
    img.onerror = () => { toast('No se ha podido leer la imagen'); URL.revokeObjectURL(objUrl); };
    img.src = objUrl;
    e.target.value = '';
    return;
  }
  if (e.target.classList && e.target.classList.contains('team-color-input')) {
    currentTeam()[e.target.dataset.field] = e.target.value;
    save(); renderAll();
    return;
  }
  if (e.target.classList && e.target.classList.contains('team-pattern-select')) {
    currentTeam().pattern = e.target.value;
    save(); renderAll();
    return;
  }
  if (e.target.classList && e.target.classList.contains('team-level-select')) {
    currentTeam().level = e.target.value;
    save(); renderAll();
    return;
  }
  if (e.target.classList && e.target.classList.contains('team-select')) {
    state.currentTeamId = e.target.value; save(); renderAll(); return;
  }
  if (e.target.classList && e.target.classList.contains('intv-input')) {
    const sess = sessionByDate(currentDate);
    const it = sess && sess.items.find((x) => x.id === (e.target.dataset.cycles || e.target.dataset.rest));
    if (it) {
      if (e.target.dataset.cycles) it.cycles = Math.max(1, parseInt(e.target.value, 10) || 1);
      else it.rest = Math.max(0, parseInt(e.target.value, 10) || 0);
      save();
    }
    return;
  }
  if (e.target.classList && e.target.classList.contains('checklist-input')) {
    const sess = sessionByDate(currentDate);
    if (sess) {
      if (!sess.checklist) sess.checklist = {};
      sess.checklist[e.target.dataset.checklist] = e.target.checked;
      save();
    }
    return;
  }
  if (e.target.id === 'dateInput' && e.target.value) { currentDate = e.target.value; renderAll(); }
  if (e.target.classList && e.target.classList.contains('tl-note')) {
    const s = sessionByDate(currentDate);
    const it = s && s.items.find((x) => x.id === e.target.dataset.noteItem);
    if (it) { it.note = e.target.value; save(); }
  }
});

$('#drillSearch').addEventListener('input', (e) => { drillSearch = e.target.value; renderDrills(); });
$('#globalSearch').addEventListener('input', () => { renderGlobalSearch(); });
$('#pickerSearch').addEventListener('input', () => { renderPicker(); });
$('#materialFilter').addEventListener('input', (e) => { materialFilter = e.target.value; document.querySelectorAll('[data-action="material-chip"]').forEach((c) => c.classList.toggle('on', c.dataset.material === materialFilter.trim())); renderDrills(); });
$('#sessionKind').addEventListener('change', toggleMatchFields);

/* Editor de esquemas: arrastrar piezas con dedo o ratón */
$('#boardStage').addEventListener('touchmove', (e) => { if (boardState) e.preventDefault(); }, { passive: false });
$('#boardStage').addEventListener('pointerdown', (e) => {
  if (!boardState) return;
  if (boardState.mode && boardState.mode !== 'mover') {
    const c = boardCoords(e);
    if (!c) return;
    e.preventDefault();
    if (!boardState.arrowStart) {
      boardPushHistory();
      boardState.arrowStart = c;
    } else {
      boardState.arrows.push({ id: uid('ar'), x1: boardState.arrowStart.x, y1: boardState.arrowStart.y, x2: c.x, y2: c.y, kind: boardState.mode });
      boardState.arrowStart = null;
    }
    renderBoard();
    return;
  }
  if (boardState.mode === 'mover' && (boardState.zoom || 1) > 1.01 && !e.target.closest('.piece-g') && !e.target.closest('.arrow-hit')) {
    const svgEl = $('#boardStage svg');
    if (svgEl && e.target.closest('#boardStage')) {
      e.preventDefault();
      const rect = svgEl.getBoundingClientRect();
      const vb = svgEl.viewBox.baseVal;
      try { svgEl.setPointerCapture(e.pointerId); } catch (err) {}
      const startX = e.clientX, startY = e.clientY, spx = boardState.panX || 0, spy = boardState.panY || 0;
      const maxPanX = (100 - vb.width) / 2, maxPanY = (68 - vb.height) / 2;
      const mv = (ev) => {
        boardState.panX = Math.max(-maxPanX, Math.min(maxPanX, spx + ((ev.clientX - startX) / rect.width) * vb.width));
        boardState.panY = Math.max(-maxPanY, Math.min(maxPanY, spy + ((ev.clientY - startY) / rect.height) * vb.height));
        const nvx = Math.max(0, Math.min(100 - vb.width, 50 - vb.width / 2 + boardState.panX));
        const nvy = Math.max(0, Math.min(68 - vb.height, 34 - vb.height / 2 + boardState.panY));
        svgEl.setAttribute('viewBox', `${nvx} ${nvy} ${vb.width} ${vb.height}`);
      };
      const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); };
      window.addEventListener('pointermove', mv);
      window.addEventListener('pointerup', up);
      return;
    }
  }
  const ag = e.target.closest('.arrow-hit');
  if (ag) {
    e.preventDefault();
    boardState.selectedArrow = ag.dataset.arrow;
    boardState.selected = null;
    renderBoard();
    return;
  }
  const g = e.target.closest('.piece-g');
  if (!g) return;
  e.preventDefault();
  const pid = g.dataset.piece;
  if (boardState.selected !== pid) selectPieceVisual(pid);
  boardState._dragMoved = false;
  dragPieceId = pid;
  const svgNow = $('#boardStage svg');
  dragRect = svgNow ? svgNow.getBoundingClientRect() : null;
  try { g.setPointerCapture(e.pointerId); } catch (err) {}
  window.addEventListener('pointermove', onBoardMove);
  window.addEventListener('pointerup', onBoardUp);
});
$('#boardStage').addEventListener('keydown', (e) => {
  const g = e.target.closest ? e.target.closest('.piece-g') : null;
  if (!g || !boardState) return;
  const pid = g.dataset.piece;
  const p = boardState.pieces.find((x) => x.id === pid);
  if (!p) return;
  if (e.key === 'Delete' || e.key === 'Backspace') {
    e.preventDefault();
    boardPushHistory();
    boardState.pieces = boardState.pieces.filter((x) => x.id !== pid);
    boardState.selected = null;
    renderBoard();
    toast('Pieza borrada');
    return;
  }
  const step = e.shiftKey ? 0.5 : 2;
  let dx = 0, dy = 0;
  if (e.key === 'ArrowLeft') dx = -step;
  else if (e.key === 'ArrowRight') dx = step;
  else if (e.key === 'ArrowUp') dy = -step;
  else if (e.key === 'ArrowDown') dy = step;
  else return;
  e.preventDefault();
  if (!boardState._keyHist || Date.now() - boardState._keyHist > 700) { boardPushHistory(); boardState._keyHist = Date.now(); }
  p.x = Math.max(3, Math.min(97, p.x + dx));
  p.y = Math.max(4, Math.min(64, p.y + dy));
  g.setAttribute('transform', `translate(${p.x} ${p.y})`);
});
$('#boardSport').addEventListener('change', (e) => {
  if (!boardState) return;
  boardPushHistory();
  boardState.sport = e.target.value;
  renderBoard();
});
window.addEventListener('orientationchange', () => {
  /* Respaldo si el sensor no da datos (permiso denegado / sin giroscopio): */
  setTimeout(() => { if (Date.now() - lastGyroAt > 1500) setAppLandscape(window.innerWidth > window.innerHeight); }, 120);
});
document.addEventListener('keydown', (e) => {
  const open = [...document.querySelectorAll('.modal-backdrop:not([hidden])')];
  const modal = open[open.length - 1];
  if (e.key === 'Escape' && modal) { closeModal(modal.id); return; }
  if (e.key !== 'Tab' || !modal) return;
  const f = [...modal.querySelectorAll('button,input,select,textarea,[tabindex="0"]')].filter((el) => !el.disabled && el.getClientRects().length);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  renderAlerts();
});
window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  state.settings.installDismissed = true;
  save(); renderAlerts();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (gyroActive) {
      window.removeEventListener('deviceorientation', onGyroEvent);
      window.removeEventListener('devicemotion', onMotionEvent);
      gyroActive = false;
    }
  } else {
    if (!gyroActive) attachGyro();
    if (live) requestWakeLock();
    if (navigator.serviceWorker && navigator.serviceWorker.controller) {
      navigator.serviceWorker.getRegistration().then((r) => { if (r) r.update(); }).catch(() => {});
    }
    if (typeof handleAccionParam === 'function') handleAccionParam();
  }
});
function ensureGyroPermission() {
  if (gyroActive) return;
  const reqs = [];
  if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function')
    reqs.push(DeviceOrientationEvent.requestPermission().then((r) => r === 'granted').catch(() => false));
  if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function')
    reqs.push(DeviceMotionEvent.requestPermission().then((r) => r === 'granted').catch(() => false));
  if (!reqs.length) { attachGyro(); return; }
  Promise.all(reqs).then((res) => { if (res.some(Boolean)) attachGyro(); });
}

/* Marcador en vivo: tocar la pista registra dónde va el lanzamiento */
$('#liveMatchPanel').addEventListener('click', (e) => {
  const stage = e.target.closest('#liveShotStage');
  if (!stage || !live) return;
  if (!live.lastShooter) { toast('Toca primero un jugador de la lista (será el lanzador)'); return; }
  const svg = stage.querySelector('svg');
  if (!svg) return;
  const rect = svg.getBoundingClientRect();
  const x = Math.min(97, Math.max(3, ((e.clientX - rect.left) / rect.width) * 100));
  const y = Math.min(64, Math.max(4, ((e.clientY - rect.top) / rect.height) * 68));
  live.pendingShot = { pid: live.lastShooter, type: live.shotType || 'Suspensión', situation: live.shotSituation || 'Posicional', x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
  renderLive();
});

$('#drillForm').addEventListener('submit', (e) => {
  e.preventDefault();
  if (!$('#drillName').value.trim()) { toast('El ejercicio necesita un nombre'); $('#drillName').focus(); return; }
  const steps = $('#drillSteps').value.split('\n').map((s) => s.trim()).filter(Boolean);
  if (!steps.length) { toast('Añade al menos un paso'); return; }
  const video = $('#drillVideo').value.trim();
  if (video && !/^https?:\/\//i.test(video)) { toast('El enlace al vídeo debe empezar por http:// o https://'); return; }
  const data = {
    name: $('#drillName').value.trim(),
    cat: $('#drillCat').value,
    duration: Math.max(1, Number($('#drillDuration').value) || 10),
    intensity: $('#drillIntensity').value,
    equipment: $('#drillEquipment').value.trim(),
    objective: $('#drillObjective').value.trim(),
    tags: $('#drillTags').value.split(',').map((t) => t.trim()).filter(Boolean),
    positions: $('#drillPositions').value.split(',').map((t) => t.trim()).filter(Boolean)
      .map((t) => POSITIONS.find((p) => p.toLowerCase() === t.toLowerCase()) || null).filter(Boolean),
    defRoles: $('#drillDefRoles').value.split(',').map((t) => t.trim()).filter(Boolean)
      .map((t) => {
        const norm = t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
        const found = DEF_ROLES.find((r) => r.id === norm || r.label.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '') === norm);
        return found ? found.id : null;
      }).filter(Boolean),
    levels: $('#drillLevels').value.split(',').map((t) => t.trim()).filter(Boolean)
      .map((t) => { const f = LEVELS.find((l) => l.id === normEs(t) || normEs(l.name) === normEs(t)); return f ? f.id : null; }).filter(Boolean),
    video,
    steps,
    board: drillDraftBoard && drillDraftBoard.pieces && drillDraftBoard.pieces.length ? JSON.parse(JSON.stringify(drillDraftBoard)) : null,
  };
  const existingId = $('#drillId').value;
  if (existingId) {
    const d = drillById(existingId);
    if (d) Object.assign(d, data);
    toast('Ejercicio actualizado');
  } else {
    state.drills.push({ id: uid('d'), ...data });
    toast('Ejercicio guardado en tu biblioteca');
  }
  save(); closeAllModals(); renderAll();
});

$('#profileForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const prevPhoto = (state.settings.profile && state.settings.profile.photo) || null;
  state.settings.profile = {
    name: $('#profileName').value.trim(),
    role: $('#profileRole').value || 'Entrenador/a',
    club: $('#profileClub').value.trim(),
    bio: $('#profileBio').value.trim(),
    photo: prevPhoto,
  };
  save(); renderHeaderProfile(); renderAll();
  closeModal('profileModal');
  toast('Perfil guardado');
});

$('#playerForm').addEventListener('submit', (e) => {
  e.preventDefault();
  if (!$('#playerName').value.trim()) { toast('El jugador necesita un nombre'); $('#playerName').focus(); return; }
  const numVal = $('#playerNumber').value;
  if (numVal !== '') {
    const dup = state.players.find((p) => p.teamId === currentTeam().id && String(p.number) === String(Number(numVal)) && p.id !== $('#playerId').value);
    if (dup) { toast('Ese dorsal ya lo lleva ' + dup.name); $('#playerNumber').focus(); return; }
  }
  const data = {
    name: $('#playerName').value.trim(),
    number: $('#playerNumber').value === '' ? null : Math.max(0, Number($('#playerNumber').value) || 0),
    position: $('#playerPosition').value.trim(),
    notes: $('#playerNotes').value.trim(),
    returnDate: $('#playerReturn').value || '',
    dominant: $('#playerDominant').value || '',
    birth: $('#playerBirth').value || '',
    archived: $('#playerArchived').checked,
  };
  const existingId = $('#playerId').value;
  if (existingId) {
    const p = playerById(existingId);
    if (p) Object.assign(p, data);
    toast('Jugador actualizado');
  } else {
    state.players.push({ id: uid('p'), teamId: currentTeam().id, ...data });
    toast('Jugador añadido a la plantilla');
  }
  save(); closeAllModals(); renderAll();
});

$('#sessionForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const existingId = $('#sessionId').value;
  const title = $('#sessionTitle').value.trim();
  if (!title) { toast('La sesión necesita un título'); $('#sessionTitle').focus(); return; }
  const start = $('#sessionStart').value || '18:00';
  const end = ($('#sessionEnd').value || '').trim();
  if (end && end <= start) { toast('La hora de fin tiene que ser después de la de inicio'); $('#sessionEnd').focus(); return; }
  const notes = $('#sessionNotes').value;
  const sessDate = $('#sessionWhen').value || currentDate;
  if (!validDateStr(sessDate)) { toast('Fecha no válida'); return; }
  const kind = $('#sessionKind').value;
  if (kind === 'partido' && !$('#sessionRival').value.trim() && !confirm('Partido sin rival indicado. ¿Guardar igual?')) return;
  if (existingId) {
    const s = sessionById(existingId);
    if (!s) return;
    const clash = sessionByDate(sessDate);
    if (clash && clash.id !== s.id) { toast('Ya hay una sesión ese día (' + clash.title + ')'); return; }
    if (s.kind === 'partido' && kind !== 'partido' && s.match && ((s.match.called || []).length || (s.match.stats && (s.match.stats.shots || []).length))) {
      if (!confirm('Al cambiar a entrenamiento se perderán la convocatoria y las estadísticas del partido. ¿Continuar?')) return;
    }
    s.title = title; s.start = start; s.end = end; s.notes = notes; s.date = sessDate;
    s.kind = kind;
    s.match = s.kind === 'partido'
      ? { ...(s.match || {}), rival: $('#sessionRival').value.trim(), result: $('#sessionResult').value.trim(), called: (s.match && s.match.called) || [] }
      : null;
    if (s.match && s.match.stats) {
      const mm = /^(\d+)\s*-\s*(\d+)$/.exec(s.match.result || '');
      if (mm) { s.match.stats.scoreFor = Number(mm[1]); s.match.stats.scoreAgainst = Number(mm[2]); }
    }
    currentDate = sessDate;
    toast('Sesión actualizada');
  } else {
    if (sessionByDate(sessDate)) { toast('Ya hay una sesión ese día'); return; }
    state.sessions.push({ id: uid('s'), date: sessDate, teamId: currentTeam().id, title, start, end, notes, status: 'borrador', items: [],
      kind,
      match: kind === 'partido' ? { rival: $('#sessionRival').value.trim(), result: $('#sessionResult').value.trim(), called: [], stats: { scoreFor: 0, scoreAgainst: 0, shots: [], excl: {}, totals: {}, gk: {}, assistTotals: {}, steals: {} } } : null });
    currentDate = sessDate;
    toast('Sesión creada · añade tus ejercicios');
  }
  save(); closeAllModals(); renderAll();
});

$('#importFile').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  if (file.size > 3 * 1024 * 1024) { toast('El archivo es demasiado grande (máx. 3 MB)'); e.target.value = ''; return; }
  const reader = new FileReader();
  reader.onerror = () => { toast('No se ha podido leer el archivo'); e.target.value = ''; };
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      if (importMode === 'drills') {
        const list = Array.isArray(parsed) ? parsed : parsed.drills;
        if (!Array.isArray(list) || !list.length) throw new Error('sin ejercicios');
        const valid = list.filter((d) => d && typeof d.name === 'string' && Array.isArray(d.steps));
        if (!valid.length) throw new Error('sin ejercicios válidos');
        if (!confirm(`Se importarán ${valid.length} ejercicios a tu biblioteca (los que ya existan se guardarán como nuevos). ¿Continuar?`)) { e.target.value = ''; return; }
        valid.forEach((d) => {
          const copy = JSON.parse(JSON.stringify(d));
          if (!copy.id || state.drills.some((x) => x.id === copy.id)) copy.id = uid('d');
          if (!Array.isArray(copy.tags)) copy.tags = [];
          if (!Array.isArray(copy.positions)) copy.positions = [];
          if (!Array.isArray(copy.defRoles)) copy.defRoles = [];
          if (copy.fav === undefined) copy.fav = false;
          if (copy.board === undefined) copy.board = null;
          if (!copy.video) copy.video = '';
          state.drills.push(copy);
        });
        save(); renderAll();
        toast(valid.length + ' ejercicios importados');
        return;
      }
      if (!parsed || !Array.isArray(parsed.drills) || !Array.isArray(parsed.players) || !Array.isArray(parsed.sessions)) throw new Error('formato no válido');
      parsed.attendance = parsed.attendance || {};
      migrateState(parsed);
      const summary = `${parsed.drills.length} ejercicios, ${parsed.players.length} jugadores, ${parsed.sessions.length} sesiones y ${(parsed.teams || []).length} equipos`;
      if (!confirm(`Este archivo contiene: ${summary}.\nSe sustituirán TODOS los datos actuales de la app. ¿Continuar?`)) { e.target.value = ''; return; }
      const prevState = state;
      state = parsed;
      if (!save()) { state = prevState; save(); toast('Sin espacio para restaurar la copia'); e.target.value = ''; return; }
      expandedDrill = null; currentDate = todayISO(); renderAll();
      toast('Copia restaurada correctamente');
    } catch (_) { toast('Ese archivo no es una copia válida de la app'); }
    e.target.value = '';
  };
  reader.readAsText(file);
});

/* ---------------- Arranque ---------------- */
state = loadState();
if (!sessionByDate(currentDate) && !state.sessions.length) currentDate = todayISO();
applyTheme();
applyTextSize();
initKitPickerDrag();
if (!(typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function')) attachGyro();
try {
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  if (mq.addEventListener) mq.addEventListener('change', applyTheme);
  else if (mq.addListener) mq.addListener(applyTheme);
} catch (e) {}
renderAll();
function handleAccionParam() {
  try {
    const accion = new URLSearchParams(location.search).get('accion');
    if (accion === 'nueva') {
      const s0 = sessionByDate(currentDate);
      if (!s0) setTimeout(() => openSessionForm(null), 250);
      else toast('Hoy ya hay sesión: ' + s0.title);
    } else if (accion === 'asistencia') switchTab('equipo');
    else if (accion === 'ejercicios') switchTab('ejercicios');
  } catch (e) {}
}
handleAccionParam();
if (!state.meta.onboarded) openModal('welcomeModal');

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    const busy = live || document.querySelector('.modal-backdrop:not([hidden])');
    if (busy) { toast('Nueva versión lista: recarga la app cuando termines'); return; }
    if (hadController && !sessionStorage.getItem('entrenador_updated')) {
      sessionStorage.setItem('entrenador_updated', '1');
      location.reload();
    }
  });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' })
    .then((r) => r.update())
    .catch(() => {});
}
