# DentaCita — Semana II (MVP Base en HTML, CSS y JavaScript)

Prototipo funcional de la **Semana II** de **DentaCita** basado en el diseño de Figma y alineado con las 6 Historias de Usuario iniciales (**HU-01 a HU-06**).

## Estructura del proyecto
- `index.html`: Estructura principal, navegación desktop y barra inferior móvil.
- `css/styles.css`: Paleta de colores, tarjetas, calendario y diseño adaptable fiel al prototipo de Figma.
- `js/app.js`: Flujo completo del wizard de reserva, bloqueo/liberación automática de turnos y persistencia en `localStorage`.
- `evidencias/semana-2/`: Carpeta preparada para guardar tus capturas del sistema funcionando.

## Cómo ejecutarlo
1. Descomprime la carpeta en tu computadora.
2. Haz doble clic en `index.html` para abrirlo directamente en Chrome, Edge o Firefox (no requiere servidor ni instalaciones para esta Semana II).

## Pruebas recomendadas para evidencia de Semana II
1. **HU-01 (Catálogo):** Entra a *Servicios*, prueba el buscador y los filtros por categoría, y selecciona un tratamiento.
2. **HU-02 (Calendario y bloqueo):**
   - Selecciona el **24 de noviembre de 2026** y observa que `10:30 AM` y `11:30 AM` están bloqueados.
   - Selecciona el **26 de noviembre de 2026** para probar el aviso *"Sin turnos disponibles"* y el botón para saltar al próximo día libre.
3. **HU-03 (Resumen y confirmación):** Elige un horario libre, escribe una nota opcional de síntomas y confirma para ver el comprobante.
4. **HU-04 (Inicio):** Regresa a *Inicio* y verifica la tarjeta dinámica de tu próxima cita y el contador anual.
5. **HU-05 (Autogestión):** En *Mis Citas*, prueba **Reprogramar** una cita y **Cancelar** otra, luego vuelve al calendario para confirmar que el turno cancelado quedó disponible otra vez.
6. **HU-06 (Historial y Clínica):** Revisa la pestaña *Pasadas* en *Mis Citas* y la sección *Clínica* (o el botón *Hablar con soporte*).
