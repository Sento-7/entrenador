'use strict';
/* Entrenador — app local de sesiones, ejercicios y equipo.
   Sin cuenta, sin servidor, sin pagos: todo vive en localStorage de este teléfono. */

const LS_KEY = 'entrenador_local_v1';
const CATS = ['Calentamiento', 'Táctico', 'Físico'];
const STATUSES = ['borrador', 'lista', 'completada'];
const STATUS_LABEL = { borrador: 'Borrador', lista: 'Lista', completada: 'Completada' };

let state = null;
let currentDate = todayISO();
let drillCatFilter = 'Todos';
let drillSearch = '';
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
  const players = [
    ['p1','Martín Ruiz',1,'Portero'], ['p2','Lucía García',4,'Defensa'], ['p3','Sofía Moreno',5,'Defensa'],
    ['p4','Diego Navarro',7,'Mediocampista'], ['p5','Valentina Ortiz',8,'Mediocampista'], ['p6','Mario Cabrera',9,'Delantero'],
    ['p7','Carmen Aguilar',10,'Mediocampista'], ['p8','Alejandro Peña',11,'Extremo'], ['p9','Isabel Fuentes',14,'Defensa'],
    ['p10','Hugo Quintana',18,'Delantero'], ['p11','Paula Serrano',21,'Extremo'], ['p12','Andrés Molina',23,'Mediocampista'],
  ].map(([id, name, number, position]) => ({ id, name, number, position }));

  const attYesterday = {};
  players.forEach((p, i) => { attYesterday[p.id] = i === 5 ? 'ausente' : (i === 9 ? 'tarde' : 'presente'); });

  const sessions = [
    { id: 's-ayer', date: yesterday, title: 'Finalización y centros', start: '18:00', status: 'completada',
      notes: 'El equipo llegó puntual. Buen trabajo de remate de cabeza; repetir centros desde banda izquierda la próxima semana.',
      items: [
        { id: 'i-a1', drillId: 'd1', name: 'Trote progresivo y movilidad', cat: 'Calentamiento', minutes: 8, note: '' },
        { id: 'i-a2', drillId: 'd5', name: 'Ataque 3 contra 2 con portero', cat: 'Táctico', minutes: 15, note: 'Enfocar el pase final.' },
        { id: 'i-a3', drillId: 'd9', name: 'Core y estabilidad', cat: 'Físico', minutes: 8, note: '' },
      ] },
    { id: 's-hoy', date: today, title: 'Posesión y presión alta', start: '18:00', status: 'lista',
      notes: 'Llegar 10 minutos antes. Petos azules y blancos. Agua para todos: hace calor, hidratarse entre bloques.',
      items: [
        { id: 'i-h1', drillId: 'd2', name: 'Pases en cuadrado', cat: 'Calentamiento', minutes: 10, note: 'A dos toques desde el minuto 4.' },
        { id: 'i-h2', drillId: 'd4', name: 'Rondos 4 contra 2', cat: 'Táctico', minutes: 12, note: 'Presionar en pareja al recibir.' },
        { id: 'i-h3', drillId: 'd7', name: 'Circuito de fuerza', cat: 'Físico', minutes: 15, note: '' },
        { id: 'i-h4', drillId: 'd6', name: 'Partido 7 contra 7 dirigido', cat: 'Táctico', minutes: 20, note: 'Cerrar corrigiendo la presión.' },
      ] },
  ];

  return { drills, players, sessions, attendance: { 's-ayer': attYesterday } };
}

/* ---------------- Persistencia local ---------------- */
function loadState() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) { const s = seed(); localStorage.setItem(LS_KEY, JSON.stringify(s)); return s; }
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.drills) || !Array.isArray(parsed.players) || !Array.isArray(parsed.sessions)) throw new Error('datos inválidos');
    parsed.attendance = parsed.attendance || {};
    return parsed;
  } catch (_) {
    const s = seed();
    try { localStorage.setItem(LS_KEY, JSON.stringify(s)); } catch (e) {}
    return s;
  }
}
function save() {
  try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) { toast('Sin espacio en el teléfono para guardar'); }
}
function uid(prefix) { return prefix + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

/* ---------------- Consultas ---------------- */
const $ = (s) => document.querySelector(s);
const drillById = (id) => state.drills.find((d) => d.id === id);
const playerById = (id) => state.players.find((p) => p.id === id);
const sessionByDate = (date) => state.sessions.find((s) => s.date === date);
const sessionById = (id) => state.sessions.find((s) => s.id === id);
function sessionTotal(s) { return (s.items || []).reduce((a, it) => a + (Number(it.minutes) || 0), 0); }
function getAttendance(sessionId) { return state.attendance[sessionId] || {}; }
function markedCount(sessionId) { return Object.keys(getAttendance(sessionId)).length; }
function playerAttendancePct(playerId) {
  let total = 0, present = 0;
  Object.values(state.attendance).forEach((rec) => {
    if (playerId in rec) { total++; if (rec[playerId] === 'presente' || rec[playerId] === 'tarde') present++; }
  });
  return total ? Math.round((present / total) * 100) : null;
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
    const missing = state.players.length - markedCount(s.id);
    if (state.players.length && missing > 0)
      dues.push({ icon: '✓', text: `Asistencia de hoy sin completar: faltan ${missing} de ${state.players.length} jugadores.`, tab: 'equipo' });
  }
  state.players.forEach((p) => {
    const pct = playerAttendancePct(p.id);
    if (pct !== null && pct < 70) dues.push({ icon: '!', text: `${p.name} lleva solo ${pct}% de asistencia. Habla con él/ella.`, tab: 'equipo' });
  });
  if (!sessionByDate(addDaysISO(today, 1)))
    dues.push({ icon: '▦', text: 'Mañana aún no tiene sesión planificada.', tab: 'sesiones' });
  return dues;
}

function renderAlerts() {
  const box = $('#alertsBox');
  const dues = getDues();
  if (!dues.length) {
    box.innerHTML = `<div class="due-card"><h3>Todo al día</h3><div class="due-all">✓ Sin pendientes: la sesión está planificada y la asistencia, completa.</div></div>`;
    $('#badgeTeam').hidden = true; $('#badgeSessions').hidden = true;
    return;
  }
  box.innerHTML = `<div class="due-card"><h3>Pendientes · ${dues.length}</h3>` +
    dues.map((d) => `<button class="due-row" data-action="alert-goto" data-tab-target="${d.tab}"><span class="due-dot">${d.icon}</span><span>${esc(d.text)}</span><span class="chev">›</span></button>`).join('') +
    `</div>`;
  const todaySession = sessionByDate(todayISO());
  const needsTeam = todaySession && state.players.length && markedCount(todaySession.id) < state.players.length;
  const teamBadge = $('#badgeTeam'), sesBadge = $('#badgeSessions');
  teamBadge.hidden = !needsTeam;
  if (needsTeam) teamBadge.textContent = state.players.length - markedCount(todaySession.id);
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
      <button class="btn-primary" data-action="new-session">Crear sesión</button></div>`;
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
      <div class="tl-body">
        <h4>${esc(name)}</h4>
        <div class="tl-row">
          <span class="tag">${esc(cat)}</span>
          <span class="dur-control" aria-label="Duración">
            <button class="mini-btn" data-action="item-minus" data-item="${it.id}" aria-label="Quitar 5 minutos">−</button>
            <span class="dur-val">${esc(it.minutes)} min</span>
            <button class="mini-btn" data-action="item-plus" data-item="${it.id}" aria-label="Añadir 5 minutos">+</button>
          </span>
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
      <div class="session-title">${esc(s.title)}</div>
      <span class="status-pill ${esc(s.status)}">${STATUS_LABEL[s.status] || s.status}</span>
    </div>
    <div class="session-meta">
      <span class="meta-chip">Empieza <strong>${esc(s.start || '18:00')}</strong></span>
      <span class="meta-chip"><strong>${total}</strong> min en total</span>
      <span class="meta-chip">Termina <strong>${minsToTime(startMins + total)}</strong></span>
      <span class="meta-chip"><strong>${s.items.length}</strong> ejercicios</span>
    </div>
    <div class="status-row" role="group" aria-label="Estado de la sesión">
      ${STATUSES.map((st) => `<button class="status-btn ${s.status === st ? 'on' : ''}" data-action="session-status" data-status="${st}">${STATUS_LABEL[st]}</button>`).join('')}
    </div>

    ${s.items.length ? `<div class="timeline">${itemsHtml}</div>`
      : `<div class="empty" style="padding:22px 8px 6px"><p style="margin-bottom:12px">Esta sesión todavía no tiene ejercicios.</p></div>`}

    <div class="notes-area">
      <label for="sessionNotesInput">Notas de la sesión</label>
      <textarea class="notes-input" id="sessionNotesInput" rows="3" maxlength="600" placeholder="Material, observaciones, qué corregir… (se guarda solo)">${esc(s.notes || '')}</textarea>
    </div>

    <div class="session-actions">
      <button class="btn-primary grow" data-action="open-picker">+ Añadir ejercicio</button>
      <button class="btn-ghost" data-action="edit-session">Editar</button>
    </div>
    <div class="session-actions">
      <button class="btn-ghost grow" data-action="duplicate-tomorrow">Duplicar mañana</button>
      <button class="btn-danger-ghost" data-action="delete-session">Eliminar sesión</button>
    </div>
  </div>`;

  const notesEl = $('#sessionNotesInput');
  notesEl.addEventListener('input', () => { s.notes = notesEl.value; save(); });
}

/* ---------------- Ejercicios ---------------- */
function filteredDrills() {
  const q = drillSearch.trim().toLowerCase();
  return state.drills.filter((d) => {
    if (drillCatFilter !== 'Todos' && d.cat !== drillCatFilter) return false;
    if (!q) return true;
    return [d.name, d.objective, d.equipment, d.cat].join(' ').toLowerCase().includes(q);
  });
}
function renderDrills() {
  const chips = ['Todos', ...CATS];
  $('#catChips').innerHTML = chips.map((c) =>
    `<button class="chip ${drillCatFilter === c ? 'on' : ''}" data-action="cat-chip" data-cat="${esc(c)}">${esc(c)}</button>`).join('');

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
    return `<div class="cat-label" data-cat="${esc(cat)}"><span class="bar"></span>${esc(cat)}<span class="count">${inCat.length}</span></div>` +
      inCat.map(drillCardHtml).join('');
  }).join('');
}
function drillCardHtml(d) {
  const open = expandedDrill === d.id;
  return `<div class="drill-card ${open ? 'open' : ''}">
    <button class="drill-head" data-action="drill-toggle" data-id="${d.id}" aria-expanded="${open}">
      <span class="info">
        <h4>${esc(d.name)}</h4>
        ${d.objective ? `<p class="objective">${esc(d.objective)}</p>` : ''}
        <span class="tag-row">
          <span class="tag">${esc(d.duration)} min</span>
          <span class="tag int-${esc(d.intensity)}">Intensidad ${esc(d.intensity)}</span>
          ${d.equipment ? `<span class="tag">${esc(d.equipment)}</span>` : ''}
        </span>
      </span>
      <span class="drill-chevron">⌄</span>
    </button>
    ${open ? `<div class="drill-body">
      <ol>${(d.steps || []).map((st) => `<li>${esc(st)}</li>`).join('')}</ol>
      <div class="drill-actions">
        <button class="btn-primary" data-action="drill-add-current" data-id="${d.id}">Añadir a esta sesión</button>
        <button class="btn-ghost" data-action="drill-edit" data-id="${d.id}">Editar</button>
        <button class="btn-danger-ghost" data-action="drill-delete" data-id="${d.id}">Eliminar</button>
      </div>
    </div>` : ''}
  </div>`;
}

/* ---------------- Equipo y asistencia ---------------- */
function renderTeam() {
  const box = $('#teamBox');
  const s = sessionByDate(currentDate);
  const sortedPlayers = [...state.players].sort((a, b) => (Number(a.number) || 99) - (Number(b.number) || 99) || a.name.localeCompare(b.name));

  let attendanceHtml;
  if (!s) {
    attendanceHtml = `<div class="card empty"><div class="empty-icon">✓</div><h3>Sin sesión ese día</h3>
      <p>Crea primero la sesión en la pestaña «Sesiones» y luego marca aquí quién vino.</p>
      <button class="btn-primary" data-action="new-session">Crear sesión</button></div>`;
  } else {
    const rec = getAttendance(s.id);
    const marked = sortedPlayers.filter((p) => p.id in rec).length;
    const present = sortedPlayers.filter((p) => rec[p.id] === 'presente' || rec[p.id] === 'tarde').length;
    const pct = sortedPlayers.length ? Math.round((marked / sortedPlayers.length) * 100) : 0;
    attendanceHtml = `<div class="card">
      <div style="display:flex;align-items:flex-start;gap:10px">
        <div style="flex:1;min-width:0">
          <h3>Asistencia</h3>
          <p class="muted">${esc(fmtShort(s.date))} · ${esc(s.title)}</p>
        </div>
        <button class="btn-ghost" data-action="attendance-all" ${sortedPlayers.length ? '' : 'disabled'}>Todos presentes</button>
      </div>
      <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
      <p class="muted">${marked} de ${sortedPlayers.length} marcados · ${present} han venido</p>
      ${sortedPlayers.map((p) => {
        const v = rec[p.id] || '';
        const pp = playerAttendancePct(p.id);
        return `<div class="player-row">
          <div class="avatar">${p.number ? esc(p.number) : initials(p.name)}</div>
          <div class="player-info"><b>${esc(p.name)}</b><span>${esc(p.position || 'Sin posición')}</span></div>
          ${pp !== null ? `<span class="att-pct ${pp < 70 ? 'low' : ''}" title="Asistencia histórica">${pp}%</span>` : ''}
          <div class="att-btns" role="group" aria-label="Asistencia de ${esc(p.name)}">
            <button class="att-btn ${v === 'presente' ? 'on-presente' : ''}" data-action="attendance-set" data-player="${p.id}" data-val="presente">VINO</button>
            <button class="att-btn ${v === 'tarde' ? 'on-tarde' : ''}" data-action="attendance-set" data-player="${p.id}" data-val="tarde">TARDE</button>
            <button class="att-btn ${v === 'ausente' ? 'on-ausente' : ''}" data-action="attendance-set" data-player="${p.id}" data-val="ausente">FALTA</button>
          </div>
        </div>`;
      }).join('') || '<p class="muted" style="padding:10px 0">La plantilla está vacía. Añade jugadores abajo.</p>'}
    </div>`;
  }

  const rosterHtml = `<div class="card">
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
      <h3>Plantilla <span class="muted" style="font-weight:700">(${sortedPlayers.length})</span></h3>
      <button class="btn-primary" data-action="new-player">+ Jugador</button>
    </div>
    ${sortedPlayers.map((p) => {
      const pp = playerAttendancePct(p.id);
      return `<div class="player-row">
        <div class="avatar">${p.number ? esc(p.number) : initials(p.name)}</div>
        <div class="player-info"><b>${esc(p.name)}</b><span>${esc(p.position || 'Sin posición')}${pp !== null ? ' · ' + pp + '% de asistencia' : ''}</span></div>
        <div class="row-actions">
          <button class="mini-btn" data-action="player-edit" data-id="${p.id}" aria-label="Editar ${esc(p.name)}">✎</button>
          <button class="mini-btn" data-action="player-delete" data-id="${p.id}" aria-label="Eliminar ${esc(p.name)}" style="color:var(--absent)">✕</button>
        </div>
      </div>`;
    }).join('') || '<p class="muted" style="padding:10px 0">Todavía no hay jugadores. Toca «+ Jugador» para empezar.</p>'}
  </div>`;

  const history = [...state.sessions]
    .filter((x) => markedCount(x.id) > 0)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 8);
  const historyHtml = `<div class="card">
    <h3>Historial de asistencia</h3>
    ${history.map((x) => {
      const rec = getAttendance(x.id);
      const came = Object.values(rec).filter((v) => v === 'presente' || v === 'tarde').length;
      const d = parseISO(x.date);
      return `<div class="history-row">
        <div class="history-date"><b>${d.getDate()}</b><span>${new Intl.DateTimeFormat('es-ES', { month: 'short' }).format(d)}</span></div>
        <div class="player-info"><b>${esc(x.title)}</b><span>${came} de ${Object.keys(rec).length} vinieron</span></div>
        <span class="att-pct">${Object.keys(rec).length ? Math.round((came / Object.keys(rec).length) * 100) : 0}%</span>
      </div>`;
    }).join('') || '<p class="muted" style="padding:10px 0">Sin registros todavía. Marca la asistencia de una sesión y aparecerá aquí.</p>'}
  </div>`;

  box.innerHTML = `
    <div class="section-head"><div><h2>Equipo</h2><p class="muted">${esc(fmtLong(currentDate))}</p></div></div>
    ${attendanceHtml}
    <div class="section-title" style="margin-left:2px">Tu copia local</div>
    <div class="card">
      <p class="muted" style="margin-top:0;line-height:1.5">Todo se guarda solo en este teléfono, sin cuenta. Si cambias de móvil, exporta una copia y úsala abajo para restaurarla.</p>
      <div style="display:flex;flex-wrap:wrap;gap:8px">
        <button class="btn-ghost" data-action="export-data">Exportar copia</button>
        <button class="btn-ghost" data-action="import-data">Importar copia</button>
        <button class="btn-danger-ghost" data-action="reset-data">Restablecer ejemplo</button>
      </div>
    </div>
    <div class="section-title" style="margin-left:2px">Plantilla y registro</div>
    ${rosterHtml}
    ${historyHtml}`;
}

/* ---------------- Render general ---------------- */
function renderAll() { renderAlerts(); renderSessions(); renderDrills(); renderTeam(); }

function switchTab(tab) {
  document.querySelectorAll('.nav-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === 'tab-' + tab));
  window.scrollTo({ top: 0 });
}

/* ---------------- Modales y formularios ---------------- */
function openModal(id) { document.getElementById(id).hidden = false; }
function closeModal(id) { document.getElementById(id).hidden = true; }
function closeAllModals() { document.querySelectorAll('.modal-backdrop').forEach((m) => { m.hidden = true; }); }

let toastTimer = null;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

function openDrillForm(drill) {
  $('#drillModalTitle').textContent = drill ? 'Editar ejercicio' : 'Nuevo ejercicio';
  $('#drillId').value = drill ? drill.id : '';
  $('#drillName').value = drill ? drill.name : '';
  $('#drillCat').value = drill ? drill.cat : (drillCatFilter !== 'Todos' ? drillCatFilter : 'Calentamiento');
  $('#drillDuration').value = drill ? drill.duration : 10;
  $('#drillIntensity').value = drill ? drill.intensity : 'Media';
  $('#drillEquipment').value = drill ? (drill.equipment || '') : '';
  $('#drillObjective').value = drill ? (drill.objective || '') : '';
  $('#drillSteps').value = drill ? (drill.steps || []).join('\n') : '';
  openModal('drillModal');
  setTimeout(() => $('#drillName').focus(), 60);
}

function openPlayerForm(player) {
  $('#playerModalTitle').textContent = player ? 'Editar jugador' : 'Nuevo jugador';
  $('#playerId').value = player ? player.id : '';
  $('#playerName').value = player ? player.name : '';
  $('#playerNumber').value = player && player.number ? player.number : '';
  $('#playerPosition').value = player ? (player.position || '') : '';
  openModal('playerModal');
  setTimeout(() => $('#playerName').focus(), 60);
}

function openSessionForm(session) {
  $('#sessionModalTitle').textContent = session ? 'Editar sesión' : 'Nueva sesión';
  $('#sessionId').value = session ? session.id : '';
  $('#sessionTitle').value = session ? session.title : '';
  $('#sessionStart').value = session ? (session.start || '18:00') : '18:00';
  $('#sessionWhen').value = session ? session.date : currentDate;
  $('#sessionNotes').value = session ? (session.notes || '') : '';
  openModal('sessionModal');
  setTimeout(() => $('#sessionTitle').focus(), 60);
}

function ensureSessionForCurrentDate() {
  let s = sessionByDate(currentDate);
  if (!s) {
    s = { id: uid('s'), date: currentDate, title: 'Entrenamiento', start: '18:00', status: 'borrador', notes: '', items: [] };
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

function renderPicker() {
  $('#pickerList').innerHTML = CATS.map((cat) => {
    const inCat = state.drills.filter((d) => d.cat === cat);
    if (!inCat.length) return '';
    return `<div class="cat-label" data-cat="${esc(cat)}"><span class="bar"></span>${esc(cat)}</div>` +
      inCat.map((d) => `<button class="picker-item" data-action="picker-add" data-id="${d.id}">
        <span class="info"><b>${esc(d.name)}</b><span>${esc(d.duration)} min · ${esc(d.intensity)}${d.objective ? ' · ' + esc(d.objective) : ''}</span></span>
        <span class="plus-badge">+</span></button>`).join('');
  }).join('') || '<p class="muted">No hay ejercicios guardados. Crea el primero en la pestaña «Ejercicios».</p>';
}

/* ---------------- Acciones ---------------- */
function handleAction(action, el) {
  const id = el.dataset.id;
  const s = sessionByDate(currentDate);

  switch (action) {
    case 'prev-day': currentDate = addDaysISO(currentDate, -1); renderAll(); break;
    case 'next-day': currentDate = addDaysISO(currentDate, 1); renderAll(); break;
    case 'go-today': currentDate = todayISO(); renderAll(); break;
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
      state.sessions.push({ ...JSON.parse(JSON.stringify(s)), id: uid('s'), date: tomorrow, status: 'borrador',
        items: s.items.map((it) => ({ ...it, id: uid('i') })) });
      save(); currentDate = tomorrow; renderAll(); toast('Sesión copiada a mañana');
      break;
    }
    case 'open-picker': renderPicker(); openModal('pickerModal'); break;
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
    case 'new-drill': openDrillForm(null); break;
    case 'drill-toggle': expandedDrill = expandedDrill === id ? null : id; renderDrills(); break;
    case 'drill-edit': { const d = drillById(id); if (d) openDrillForm(d); break; }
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

    case 'new-player': openPlayerForm(null); break;
    case 'player-edit': { const p = playerById(id); if (p) openPlayerForm(p); break; }
    case 'player-delete': {
      const p = playerById(id);
      if (p && confirm(`¿Quitar a ${p.name} de la plantilla? Se borrará también su asistencia registrada.`)) {
        state.players = state.players.filter((x) => x.id !== p.id);
        Object.values(state.attendance).forEach((rec) => delete rec[p.id]);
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
    case 'attendance-all': {
      if (!s) break;
      if (!state.attendance[s.id]) state.attendance[s.id] = {};
      state.players.forEach((p) => { state.attendance[s.id][p.id] = 'presente'; });
      save(); renderAll(); toast('Todos marcados como presentes'); break;
    }

    case 'export-data': {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `entrenador-copia-${todayISO()}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);
      toast('Copia guardada en tu teléfono');
      break;
    }
    case 'import-data': $('#importFile').click(); break;
    case 'reset-data':
      if (confirm('¿Restablecer los datos de ejemplo? Se perderá todo lo que hayas guardado.')) {
        state = seed(); save(); currentDate = todayISO(); expandedDrill = null;
        renderAll(); toast('Datos de ejemplo restablecidos');
      } break;

    case 'close-modal': closeModal(el.dataset.target); break;
  }
}

document.addEventListener('click', (e) => {
  const backdrop = e.target.classList && e.target.classList.contains('modal-backdrop') ? e.target : null;
  if (backdrop) { backdrop.hidden = true; return; }
  const nav = e.target.closest('.nav-btn');
  if (nav) { switchTab(nav.dataset.tab); return; }
  const actEl = e.target.closest('[data-action]');
  if (actEl) handleAction(actEl.dataset.action, actEl);
});

document.addEventListener('change', (e) => {
  if (e.target.id === 'dateInput' && e.target.value) { currentDate = e.target.value; renderAll(); }
  if (e.target.classList && e.target.classList.contains('tl-note')) {
    const s = sessionByDate(currentDate);
    const it = s && s.items.find((x) => x.id === e.target.dataset.noteItem);
    if (it) { it.note = e.target.value; save(); }
  }
});

$('#drillSearch').addEventListener('input', (e) => { drillSearch = e.target.value; renderDrills(); });

$('#drillForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const steps = $('#drillSteps').value.split('\n').map((s) => s.trim()).filter(Boolean);
  if (!steps.length) { toast('Añade al menos un paso'); return; }
  const data = {
    name: $('#drillName').value.trim(),
    cat: $('#drillCat').value,
    duration: Math.max(1, Number($('#drillDuration').value) || 10),
    intensity: $('#drillIntensity').value,
    equipment: $('#drillEquipment').value.trim(),
    objective: $('#drillObjective').value.trim(),
    steps,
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

$('#playerForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const data = {
    name: $('#playerName').value.trim(),
    number: $('#playerNumber').value === '' ? null : Math.max(0, Number($('#playerNumber').value) || 0),
    position: $('#playerPosition').value.trim(),
  };
  const existingId = $('#playerId').value;
  if (existingId) {
    const p = playerById(existingId);
    if (p) Object.assign(p, data);
    toast('Jugador actualizado');
  } else {
    state.players.push({ id: uid('p'), ...data });
    toast('Jugador añadido a la plantilla');
  }
  save(); closeAllModals(); renderAll();
});

$('#sessionForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const existingId = $('#sessionId').value;
  const title = $('#sessionTitle').value.trim();
  const start = $('#sessionStart').value || '18:00';
  const notes = $('#sessionNotes').value;
  if (existingId) {
    const s = sessionById(existingId);
    if (s) { s.title = title; s.start = start; s.notes = notes; }
    toast('Sesión actualizada');
  } else {
    if (sessionByDate(currentDate)) { toast('Ya hay una sesión este día'); return; }
    state.sessions.push({ id: uid('s'), date: currentDate, title, start, notes, status: 'borrador', items: [] });
    toast('Sesión creada · añade tus ejercicios');
  }
  save(); closeAllModals(); renderAll();
});

$('#importFile').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      if (!parsed || !Array.isArray(parsed.drills) || !Array.isArray(parsed.players) || !Array.isArray(parsed.sessions)) throw new Error('formato no válido');
      parsed.attendance = parsed.attendance || {};
      if (!confirm('Vas a sustituir los datos actuales por los de este archivo. ¿Continuar?')) return;
      state = parsed; save(); expandedDrill = null; currentDate = todayISO(); renderAll();
      toast('Copia restaurada correctamente');
    } catch (_) { toast('Ese archivo no es una copia válida de la app'); }
    e.target.value = '';
  };
  reader.readAsText(file);
});

/* ---------------- Arranque ---------------- */
state = loadState();
if (!sessionByDate(currentDate) && !state.sessions.length) currentDate = todayISO();
renderAll();

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
