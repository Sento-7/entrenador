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

En la parte superior de «Sesiones» verás la tarjeta azul de **Pendientes** con
todo lo que falta por hacer hoy.

## Cómo usarla en tu teléfono

1. En el ordenador, entra en esta carpeta y ejecuta:
   `python -m http.server 8000`
2. En el móvil (misma Wi-Fi), abre `http://<IP-del-ordenador>:8000`.
3. En el navegador del móvil: «Añadir a pantalla de inicio» / «Instalar app».
   A partir de ahí funciona sin internet, como cualquier app.

También puedes abrir `index.html` directamente en el navegador del ordenador
para probar. Para guardarla en tu propio alojamiento, basta subir esta carpeta
tal cual: son archivos estáticos, sin build ni dependencias.

## Privacidad

- Sin registro, sin contraseñas, sin rastreadores ni analítica.
- Los datos viven en `localStorage` de este navegador/teléfono.
- «Restablecer ejemplo» (en Equipo) vuelve a los datos de demostración.
- Exporta una copia desde Equipo antes de borrar datos del navegador.
