# DentaCita — Semana III (Implementación de Requisitos HU-07 a HU-11)

Evolución incremental de **DentaCita** sobre la base de la Semana II, incorporando todos los requisitos levantados en `Actividad_Semana_III_DentaCita_GrupoI_ISW` (**HU-07 a HU-11**, **RF-01 a RF-05** y **RNF-01 a RNF-05**).

## Mejoras implementadas en esta Semana III
1. **HU-07 / RF-01 y RNF-02 (Consulta libre + código de 6 dígitos):**
   - Navegación de catálogo, especialistas y calendario sin inicio de sesión previo.
   - Verificación rápida mediante código de **6 dígitos** al confirmar, con temporizador de **10 minutos**, botón de simulación de expiración y bloqueo de reutilización (un solo uso).
2. **HU-08 / RF-02 y RNF-05 (Recordatorio 24 h y calendario `.ics`):**
   - Botón **"Agregar al calendario (.ics)"** que descarga un archivo `.ics` válido (con alerta `VALARM` 24 h antes) compatible con Google Calendar y Apple Calendar.
   - Vista previa del aviso automático programado exactamente 24 horas antes.
3. **HU-09 / RF-03 y RNF-01 (Especialistas por tratamiento y rendimiento):**
   - Lista de odontólogos habilitados por cada tratamiento con perfil breve (nombre, especialidad, experiencia y disponibilidad) filtrando el calendario por especialista.
   - Medición real del tiempo de consulta de disponibilidad (`<= 2.0 s`).
4. **HU-10 / RF-04 (Política automática de 12 horas):**
   - Si faltan **>= 12 horas**, permite cancelar o reprogramar y libera automáticamente el turno en la agenda del especialista.
   - Si faltan **< 12 horas** (incluye la cita de prueba `#DC-2047` programada a 5 horas), bloquea la acción y muestra el teléfono de recepción **(809) 555-0148**.
5. **HU-11 / RF-05 y RNF-03 (Barra de 3 pasos, validación en tiempo real y responsive 360 px):**
   - Indicador visual **Paso 1 de 3 / Paso 2 de 3 / Paso 3 de 3**.
   - Validación inmediata en rojo debajo de cada campo (nombre, correo y teléfono) manteniendo deshabilitado el botón de confirmación hasta que todo sea válido.
   - Diseño adaptable verificado desde **360 px** sin desplazamiento horizontal.
