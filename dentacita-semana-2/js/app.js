/* =========================================================================
   DentaCita — Lógica de Aplicación (Semana III)
   Continuidad de Semana II (HU-01 a HU-06) + Mejoras del Trabajo Grupal Semana III:
   - HU-07 / RF-01 & RNF-02: Consulta libre sin sesión + verificación por código de 6 dígitos
     (expiración 10 min y un solo uso).
   - HU-08 / RF-02 & RNF-05: Descarga de calendario .ics válida + recordatorio programado 24h antes.
   - HU-09 / RF-03 & RNF-01: Selección de especialista por tratamiento con perfil breve y agenda propia
     + medición de tiempo de respuesta (<= 2.0 s).
   - HU-10 / RF-04: Política de 12 horas para cancelar/reprogramar (bloqueo + teléfono recepción si < 12h).
   - HU-11 / RF-05 & RNF-03: Barra de progreso de 3 pasos + validación en tiempo real + responsive 360px.
   ========================================================================= */

const STORAGE_KEY = "dentacita_semana3_state_v1";
const RECEPTION_PHONE = "(809) 555-0148";
const CLINIC_LOCATION = "Clínica DentaCita, Santiago de los Caballeros";
const CANCEL_LIMIT_HOURS = 12;
const OTP_TTL_SECONDS = 600; // 10 minutos exactos (RF-01)

// Equipo de especialistas con perfil breve y tratamientos habilitados (HU-09 / RF-03)
const SPECIALISTS = [
  {
    id: "carolina",
    name: "Dra. Carolina Martínez",
    initials: "CM",
    specialty: "Odontología general y profilaxis",
    experience: "9 años de experiencia",
    bio: "Especializada en prevención, limpiezas ultrasónicas y atención prioritaria sin dolor.",
    services: ["limpieza", "revision", "urgencia"],
    busySlots: {
      "2026-11-20": ["8:00 AM", "2:00 PM"],
      "2026-11-23": ["9:00 AM"],
      "2026-11-24": ["11:30 AM"],
      "2026-11-25": ["8:00 AM", "10:30 AM"],
      "2026-11-26": ["8:00 AM", "9:00 AM", "10:30 AM", "11:30 AM", "2:00 PM", "3:30 PM"], // Día lleno
      "2026-11-27": ["3:30 PM"]
    }
  },
  {
    id: "laura",
    name: "Dra. Laura Méndez",
    initials: "LM",
    specialty: "Odontología general y estética",
    experience: "11 años de experiencia",
    bio: "Enfocada en diagnóstico integral, blanqueamiento clínico y rehabilitación estética.",
    services: ["limpieza", "revision", "blanqueamiento"],
    busySlots: {
      "2026-11-20": ["9:00 AM", "11:30 AM"],
      "2026-11-23": ["2:00 PM", "3:30 PM"],
      "2026-11-24": ["8:00 AM", "9:00 AM"],
      "2026-11-25": ["11:30 AM"],
      "2026-11-26": ["8:00 AM", "2:00 PM"],
      "2026-11-27": ["10:30 AM"]
    }
  },
  {
    id: "andres",
    name: "Dr. Andrés Valdez",
    initials: "AV",
    specialty: "Ortodoncia y urgencias dentales",
    experience: "10 años de experiencia",
    bio: "Experto en ortodoncia correctiva, alineadores transparentes y manejo de dolor agudo.",
    services: ["ortodoncia", "urgencia"],
    busySlots: {
      "2026-11-20": ["10:30 AM"],
      "2026-11-23": ["8:00 AM", "10:30 AM"],
      "2026-11-24": ["2:00 PM"],
      "2026-11-25": ["9:00 AM", "3:30 PM"],
      "2026-11-26": ["8:00 AM", "9:00 AM", "10:30 AM", "11:30 AM", "2:00 PM", "3:30 PM"], // Día lleno
      "2026-12-08": ["9:00 AM"]
    }
  },
  {
    id: "patricia",
    name: "Dra. Patricia Gómez",
    initials: "PG",
    specialty: "Ortodoncia y estética dental",
    experience: "7 años de experiencia",
    bio: "Atención personalizada en brackets estéticos, contención y diseño de sonrisa.",
    services: ["ortodoncia", "blanqueamiento"],
    busySlots: {
      "2026-11-20": ["3:30 PM"],
      "2026-11-24": ["10:30 AM", "3:30 PM"],
      "2026-11-25": ["8:00 AM"],
      "2026-11-26": ["11:30 AM", "3:30 PM"],
      "2026-11-27": ["8:00 AM", "9:00 AM"]
    }
  }
];

// Catálogo de servicios odontológicos (HU-01 + HU-09)
const SERVICES = [
  {
    id: "limpieza",
    name: "Limpieza dental",
    category: "Preventivo",
    durationMin: 45,
    duration: "45 min",
    price: "RD$ 2,500",
    shortDesc: "Cuida tu sonrisa con una limpieza profesional.",
    fullDesc: "Eliminación de placa bacteriana, sarro superficial y pulido dental completo para mantener encías sanas.",
    icon: "sparkle",
    badgeClass: "icon-badge-blue"
  },
  {
    id: "revision",
    name: "Revisión general",
    category: "Preventivo",
    durationMin: 30,
    duration: "30 min",
    price: "RD$ 1,500",
    shortDesc: "Prevención y diagnóstico para una boca sana.",
    fullDesc: "Evaluación integral de piezas dentales, encías y plan preventivo personalizado según tu historial.",
    icon: "stethoscope",
    badgeClass: "icon-badge-green"
  },
  {
    id: "ortodoncia",
    name: "Ortodoncia revisión",
    category: "Especialidad",
    durationMin: 45,
    duration: "45 min",
    price: "RD$ 3,000",
    shortDesc: "Control y ajuste de alineación dental.",
    fullDesc: "Seguimiento mensual de brackets o alineadores transparentes con ajuste de arcos y evaluación de progreso.",
    icon: "sparkle",
    badgeClass: "icon-badge-blue"
  },
  {
    id: "urgencia",
    name: "Urgencia dental",
    category: "Urgencia",
    durationMin: 30,
    duration: "30 min",
    price: "RD$ 2,800",
    shortDesc: "Atención oportuna cuando más la necesitas.",
    fullDesc: "Evaluación rápida y alivio inmediato ante dolor agudo, inflamación, fractura dental o desprendimiento.",
    icon: "heart",
    badgeClass: "icon-badge-red"
  },
  {
    id: "blanqueamiento",
    name: "Blanqueamiento",
    category: "Estética",
    durationMin: 60,
    duration: "60 min",
    price: "RD$ 8,500",
    shortDesc: "Aclara el tono de tu sonrisa de forma segura.",
    fullDesc: "Sesión clínica de blanqueamiento supervisado con protección gingival para resultados uniformes.",
    icon: "sparkle",
    badgeClass: "icon-badge-purple"
  }
];

const MORNING_SLOTS = ["8:00 AM", "9:00 AM", "10:30 AM", "11:30 AM"];
const AFTERNOON_SLOTS = ["2:00 PM", "3:30 PM"];
const ALL_SLOTS = [...MORNING_SLOTS, ...AFTERNOON_SLOTS];

const MONTHS_ES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
];
const MONTHS_SHORT_ES = [
  "ene", "feb", "mar", "abr", "may", "jun",
  "jul", "ago", "sep", "oct", "nov", "dic"
];
const DAYS_ES = [
  "Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"
];

// Utilidades de fecha y hora
function pad2(n) {
  return String(n).padStart(2, "0");
}

function toISODate(year, monthIndex, day) {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

function parseISODate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function parseSlotTo24h(timeStr) {
  // Ej. "10:30 AM" -> { hours: 10, minutes: 30 }
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(String(timeStr || "").trim());
  if (!match) return { hours: 9, minutes: 0 };
  let h = parseInt(match[1], 10);
  const m = parseInt(match[2], 10);
  const mer = match[3].toUpperCase();
  if (mer === "PM" && h !== 12) h += 12;
  if (mer === "AM" && h === 12) h = 0;
  return { hours: h, minutes: m };
}

function format24hToSlot(dateObj) {
  let h = dateObj.getHours();
  const m = dateObj.getMinutes();
  const mer = h >= 12 ? "PM" : "AM";
  h = h % 12;
  if (h === 0) h = 12;
  return `${h}:${pad2(m)} ${mer}`;
}

function getAppointmentDateTime(isoDate, timeStr) {
  const d = parseISODate(isoDate);
  const { hours, minutes } = parseSlotTo24h(timeStr);
  d.setHours(hours, minutes, 0, 0);
  return d;
}

function getHoursUntilAppointment(appt) {
  const target = getAppointmentDateTime(appt.date, appt.time);
  const now = new Date();
  return (target.getTime() - now.getTime()) / (1000 * 60 * 60);
}

function canModifyWithin12hPolicy(appt) {
  // RF-04: Permitir solo si faltan >= 12 horas
  return getHoursUntilAppointment(appt) >= CANCEL_LIMIT_HOURS;
}

function getReminderDateTimeLabel(isoDate, timeStr) {
  const apptDt = getAppointmentDateTime(isoDate, timeStr);
  const remDt = new Date(apptDt.getTime() - 24 * 60 * 60 * 1000);
  const isoRem = toISODate(remDt.getFullYear(), remDt.getMonth(), remDt.getDate());
  return `${formatLongDate(isoRem)} a las ${timeStr}`;
}

function formatLongDate(iso) {
  const d = parseISODate(iso);
  return `${DAYS_ES[d.getDay()]} ${d.getDate()} de ${MONTHS_ES[d.getMonth()].toLowerCase()} de ${d.getFullYear()}`;
}

function formatMediumDate(iso) {
  const d = parseISODate(iso);
  return `${DAYS_ES[d.getDay()]}, ${d.getDate()} de ${MONTHS_ES[d.getMonth()].toLowerCase()}`;
}

function formatShortCardDate(iso) {
  const d = parseISODate(iso);
  return `${d.getDate()} ${MONTHS_SHORT_ES[d.getMonth()]} ${d.getFullYear()}`;
}

function getMonthDayBox(iso) {
  const d = parseISODate(iso);
  return {
    month: MONTHS_SHORT_ES[d.getMonth()].toUpperCase(),
    day: d.getDate()
  };
}

function getServiceById(id) {
  return SERVICES.find(s => s.id === id) || SERVICES[0];
}

function getSpecialistById(id) {
  return SPECIALISTS.find(sp => sp.id === id) || SPECIALISTS[0];
}

function getSpecialistsForService(serviceId) {
  return SPECIALISTS.filter(sp => sp.services.includes(serviceId));
}

function getMinBookableDateISO() {
  // Permite probar fechas futuras reales y mantiene noviembre 2026 si el reloj es anterior
  const now = new Date();
  const todayIso = toISODate(now.getFullYear(), now.getMonth(), now.getDate());
  return todayIso < "2026-11-20" ? "2026-11-20" : todayIso;
}

function getDefaultFutureDateISO(daysAhead) {
  const base = new Date();
  const target = new Date(base.getFullYear(), base.getMonth(), base.getDate() + daysAhead);
  // Si cae fin de semana, mover a lunes
  while (target.getDay() === 0 || target.getDay() === 6) {
    target.setDate(target.getDate() + 1);
  }
  return toISODate(target.getFullYear(), target.getMonth(), target.getDate());
}

// Datos iniciales: incluye 1 cita a menos de 12h (para demostrar bloqueo RF-04) y 3 citas > 12h
function getInitialData() {
  // Cita de prueba dentro de 5 horas (siempre < 12h al abrir la app -> demuestra bloqueo RF-04)
  const soonDt = new Date(Date.now() + 5 * 60 * 60 * 1000);
  soonDt.setMinutes(0, 0, 0);
  const soonIso = toISODate(soonDt.getFullYear(), soonDt.getMonth(), soonDt.getDate());
  const soonTime = format24hToSlot(soonDt);

  // Fechas futuras >= 12h garantizadas (si estamos antes de nov 2026 usa Figma; si no, fechas próximas reales)
  const todayIso = toISODate(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());
  const useRealFuture = todayIso >= "2026-11-23";

  const date1 = useRealFuture ? getDefaultFutureDateISO(3) : "2026-11-24";
  const date2 = useRealFuture ? getDefaultFutureDateISO(10) : "2026-12-08";
  const date3 = useRealFuture ? getDefaultFutureDateISO(20) : "2027-01-15";

  return {
    // HU-07: Por defecto el usuario puede consultar en modo "Consulta libre" (sin sesión obligatoria)
    sessionVerified: false,
    patient: {
      firstName: "Sofía",
      fullName: "Sofía Martínez",
      email: "sofia.martinez@correo.com",
      phone: "809-555-0192"
    },
    usedOtpCodes: [], // RNF-02: Registro de códigos de un solo uso ya consumidos
    appointments: [
      {
        id: "#DC-2048",
        serviceId: "limpieza",
        serviceName: "Limpieza dental",
        duration: "45 min",
        durationMin: 45,
        price: "RD$ 2,500",
        date: date1,
        time: "10:30 AM",
        specialistId: "carolina",
        dentist: "Dra. Carolina Martínez",
        dentistSpecialty: "Odontología general y profilaxis",
        location: CLINIC_LOCATION,
        shortLocation: "Clínica Centro",
        status: "Confirmada",
        notes: "",
        reminderScheduled: true
      },
      {
        id: "#DC-2047",
        serviceId: "urgencia",
        serviceName: "Urgencia dental",
        duration: "30 min",
        durationMin: 30,
        price: "RD$ 2,800",
        date: soonIso,
        time: soonTime,
        specialistId: "andres",
        dentist: "Dr. Andrés Valdez",
        dentistSpecialty: "Ortodoncia y urgencias dentales",
        location: CLINIC_LOCATION,
        shortLocation: "Clínica Centro",
        status: "Confirmada",
        notes: "Cita próxima (< 12 h) para probar la política automática de cancelación RF-04.",
        reminderScheduled: true
      },
      {
        id: "#DC-2049",
        serviceId: "ortodoncia",
        serviceName: "Ortodoncia revisión",
        duration: "45 min",
        durationMin: 45,
        price: "RD$ 3,000",
        date: date2,
        time: "3:30 PM",
        specialistId: "andres",
        dentist: "Dr. Andrés Valdez",
        dentistSpecialty: "Ortodoncia y urgencias dentales",
        location: CLINIC_LOCATION,
        shortLocation: "Clínica Centro",
        status: "Confirmada",
        notes: "",
        reminderScheduled: true
      },
      {
        id: "#DC-2050",
        serviceId: "blanqueamiento",
        serviceName: "Blanqueamiento",
        duration: "60 min",
        durationMin: 60,
        price: "RD$ 8,500",
        date: date3,
        time: "9:00 AM",
        specialistId: "laura",
        dentist: "Dra. Laura Méndez",
        dentistSpecialty: "Odontología general y estética",
        location: CLINIC_LOCATION,
        shortLocation: "Clínica Centro",
        status: "Confirmada",
        notes: "",
        reminderScheduled: true
      },
      {
        id: "#DC-1982",
        serviceId: "revision",
        serviceName: "Revisión general",
        duration: "30 min",
        durationMin: 30,
        price: "RD$ 1,500",
        date: "2026-08-14",
        time: "9:00 AM",
        specialistId: "laura",
        dentist: "Dra. Laura Méndez",
        dentistSpecialty: "Odontología general y estética",
        location: CLINIC_LOCATION,
        shortLocation: "Clínica Centro",
        status: "Completada",
        notes: "Control semestral sin novedades.",
        reminderScheduled: true
      }
    ]
  };
}

function loadPersistedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getInitialData();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.appointments)) return getInitialData();
    if (!Array.isArray(parsed.usedOtpCodes)) parsed.usedOtpCodes = [];
    return parsed;
  } catch {
    return getInitialData();
  }
}

function savePersistedState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
}

let appData = loadPersistedState();

const defaultCalDate = parseISODate(getDefaultFutureDateISO(3));

// Estado de interfaz, flujo Wizard, validación y OTP
const uiState = {
  view: "inicio", // inicio | servicios | calendario | resumen | confirmacion | mis-citas | clinica
  searchQuery: "",
  categoryFilter: "Todos",
  appointmentsTab: "proximas",
  calendarYear: defaultCalDate.getFullYear(),
  calendarMonth: defaultCalDate.getMonth(),
  selectedServiceId: "limpieza",
  selectedSpecialistId: "carolina",
  selectedDate: toISODate(defaultCalDate.getFullYear(), defaultCalDate.getMonth(), defaultCalDate.getDate()),
  selectedTime: null,
  reschedulingId: null,
  lastConfirmedAppt: null,
  wasReschedule: false,
  pendingCancelId: null,
  lastQueryMs: 1.2,
  // Estado del formulario (HU-11 validación en tiempo real)
  formValues: {
    fullName: "",
    email: "",
    phone: "",
    notes: ""
  },
  formTouched: {
    fullName: false,
    email: false,
    phone: false
  },
  // Estado de verificación OTP de 6 dígitos (HU-07 / RF-01 / RNF-02)
  otp: {
    active: false,
    code: null,
    expiresAt: null,
    channel: "correo",
    destination: "",
    error: "",
    inputValue: "",
    expired: false
  }
};

let otpTimerInterval = null;

function clearOtpTimer() {
  if (otpTimerInterval) {
    clearInterval(otpTimerInterval);
    otpTimerInterval = null;
  }
}

function resetOtpState() {
  clearOtpTimer();
  uiState.otp = {
    active: false,
    code: null,
    expiresAt: null,
    channel: "correo",
    destination: "",
    error: "",
    inputValue: "",
    expired: false
  };
}

// ================= ICONOS Y UTILIDADES =================
function getIconSvg(type) {
  if (type === "stethoscope") {
    return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 3v5a5 5 0 0 0 10 0V3"/><path d="M9 13v3a4 4 0 0 0 8 0v-2"/><circle cx="17" cy="12" r="2"/></svg>`;
  }
  if (type === "heart") {
    return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 12.572l-7.5 7.428l-7.5-7.428a5 5 0 1 1 7.5-6.566a5 5 0 1 1 7.5 6.572"/><path d="M8 12h2l1.5-2.5l2 5l1.5-2.5h1.5"/></svg>`;
  }
  return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z"/></svg>`;
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.remove("hidden");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toast.classList.add("hidden");
  }, 3800);
}

// ================= DISPONIBILIDAD POR ESPECIALISTA + RNF-01 =================
function isWeekdayBookable(iso) {
  if (iso < getMinBookableDateISO()) return false;
  const d = parseISODate(iso);
  const dow = d.getDay();
  return dow !== 0 && dow !== 6;
}

function getOccupiedSlotsForSpecialistDate(specialistId, iso) {
  const sp = getSpecialistById(specialistId);
  const occupied = new Set((sp.busySlots && sp.busySlots[iso]) || []);

  // También agregar día completamente lleno de demostración (26 de cada mes hábil si es del mes actual o nov 2026)
  if (iso.endsWith("-26") && (specialistId === "carolina" || specialistId === "andres")) {
    ALL_SLOTS.forEach(s => occupied.add(s));
  }

  appData.appointments.forEach(appt => {
    if (
      appt.status === "Confirmada" &&
      appt.date === iso &&
      appt.specialistId === specialistId
    ) {
      if (uiState.reschedulingId && appt.id === uiState.reschedulingId) return;
      occupied.add(appt.time);
    }
  });
  return occupied;
}

function queryFreeSlotsMeasured(specialistId, iso) {
  const t0 = performance.now();
  let free = [];
  if (isWeekdayBookable(iso)) {
    const occupied = getOccupiedSlotsForSpecialistDate(specialistId, iso);
    free = ALL_SLOTS.filter(slot => !occupied.has(slot));
  }
  const elapsed = Math.max(0.2, performance.now() - t0);
  uiState.lastQueryMs = Number(elapsed.toFixed(1));
  updatePerformanceBadge();
  return free;
}

function updatePerformanceBadge() {
  const badge = document.getElementById("perf-metric-footer");
  if (badge) {
    badge.textContent = `RNF-01: ${uiState.lastQueryMs} ms (<= 2000 ms)`;
  }
}

function findNextAvailableDate(specialistId, fromIso) {
  const start = parseISODate(fromIso);
  for (let offset = 1; offset <= 60; offset++) {
    const candidate = new Date(start.getFullYear(), start.getMonth(), start.getDate() + offset);
    const iso = toISODate(candidate.getFullYear(), candidate.getMonth(), candidate.getDate());
    if (isWeekdayBookable(iso)) {
      const occ = getOccupiedSlotsForSpecialistDate(specialistId, iso);
      if (ALL_SLOTS.some(s => !occ.has(s))) return iso;
    }
  }
  return null;
}

// ================= GENERADOR DE ARCHIVO .ICS REAL (HU-08 / RF-02) =================
function formatICSDateLocal(dateObj) {
  return (
    dateObj.getFullYear() +
    pad2(dateObj.getMonth() + 1) +
    pad2(dateObj.getDate()) +
    "T" +
    pad2(dateObj.getHours()) +
    pad2(dateObj.getMinutes()) +
    "00"
  );
}

function escapeICSText(text) {
  return String(text || "")
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");
}

function downloadAppointmentICS(apptId) {
  const appt =
    appData.appointments.find(a => a.id === apptId) ||
    (uiState.lastConfirmedAppt && uiState.lastConfirmedAppt.id === apptId ? uiState.lastConfirmedAppt : null);
  if (!appt) return;

  const service = getServiceById(appt.serviceId);
  const startDt = getAppointmentDateTime(appt.date, appt.time);
  const durationMin = appt.durationMin || service.durationMin || 45;
  const endDt = new Date(startDt.getTime() + durationMin * 60 * 1000);
  const stampDt = new Date();

  const uid = `dentacita-${appt.id.replace(/[^a-zA-Z0-9]/g, "")}-${Date.now()}@dentacita.do`;
  const descriptionLines = [
    `Comprobante: ${appt.id}`,
    `Tratamiento: ${appt.serviceName} (${appt.duration})`,
    `Especialista: ${appt.dentist}`,
    `Teléfono recepción: ${RECEPTION_PHONE}`,
    appt.notes ? `Notas del paciente: ${appt.notes}` : "Recuerda llegar 10 minutos antes."
  ].join("\n");

  const icsContent = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//DentaCita//Gestion de Citas Odontologicas//ES",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${formatICSDateLocal(stampDt)}`,
    `DTSTART:${formatICSDateLocal(startDt)}`,
    `DTEND:${formatICSDateLocal(endDt)}`,
    `SUMMARY:${escapeICSText(`DentaCita: ${appt.serviceName} - ${appt.dentist}`)}`,
    `DESCRIPTION:${escapeICSText(descriptionLines)}`,
    `LOCATION:${escapeICSText(appt.location || CLINIC_LOCATION)}`,
    "STATUS:CONFIRMED",
    "BEGIN:VALARM",
    "TRIGGER:-PT24H",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeICSText(`Recordatorio 24h: tienes ${appt.serviceName} con ${appt.dentist}`)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");

  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `DentaCita-${appt.id.replace("#", "")}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  showToast(`Archivo DentaCita-${appt.id.replace("#", "")}.ics descargado (incluye alerta 24 h antes).`);
}

function getGoogleCalendarUrl(appt) {
  const service = getServiceById(appt.serviceId);
  const startDt = getAppointmentDateTime(appt.date, appt.time);
  const endDt = new Date(startDt.getTime() + (appt.durationMin || service.durationMin || 45) * 60 * 1000);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `DentaCita: ${appt.serviceName} (${appt.dentist})`,
    dates: `${formatICSDateLocal(startDt)}/${formatICSDateLocal(endDt)}`,
    details: `Comprobante ${appt.id}. Especialista: ${appt.dentist}. Recepción: ${RECEPTION_PHONE}.`,
    location: appt.location || CLINIC_LOCATION
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

// ================= VALIDACIÓN EN TIEMPO REAL (HU-11 / RF-05) =================
function validateField(name, value) {
  const val = String(value || "").trim();
  if (name === "fullName") {
    if (!val) return "Ingresa tu nombre completo.";
    if (val.length < 4) return "El nombre debe tener al menos 4 caracteres.";
    if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'.-]+$/.test(val)) return "Usa solo letras y espacios en el nombre.";
    if (val.split(/\s+/).length < 2) return "Escribe tu nombre y al menos un apellido.";
    return "";
  }
  if (name === "email") {
    if (!val) return "Ingresa tu correo electrónico para recibir el código.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val)) return "Formato de correo inválido (ej. nombre@correo.com).";
    return "";
  }
  if (name === "phone") {
    if (!val) return "Ingresa tu número de teléfono de contacto.";
    const digits = val.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 15) return "Ingresa un número válido de al menos 10 dígitos (ej. 809-555-0192).";
    return "";
  }
  return "";
}

function isBookingFormValid() {
  return (
    !validateField("fullName", uiState.formValues.fullName) &&
    !validateField("email", uiState.formValues.email) &&
    !validateField("phone", uiState.formValues.phone)
  );
}

// ================= VERIFICACIÓN OTP DE 6 DÍGITOS (HU-07 / RF-01 / RNF-02) =================
function generateSixDigitOtp() {
  let code = "";
  let attempts = 0;
  do {
    code = String(Math.floor(100000 + Math.random() * 900000));
    attempts++;
  } while (appData.usedOtpCodes.includes(code) && attempts < 20);
  return code;
}

function startOtpVerification(channel = "correo") {
  clearOtpTimer();
  const code = generateSixDigitOtp();
  const destination = channel === "telefono" ? uiState.formValues.phone.trim() : uiState.formValues.email.trim();
  uiState.otp = {
    active: true,
    code,
    expiresAt: Date.now() + OTP_TTL_SECONDS * 1000,
    channel,
    destination,
    error: "",
    inputValue: "",
    expired: false
  };

  otpTimerInterval = setInterval(() => {
    if (!uiState.otp.active || uiState.view !== "resumen") {
      clearOtpTimer();
      return;
    }
    const remainingSec = Math.max(0, Math.ceil((uiState.otp.expiresAt - Date.now()) / 1000));
    const timerEl = document.getElementById("otp-countdown-text");
    if (timerEl) {
      const mm = pad2(Math.floor(remainingSec / 60));
      const ss = pad2(remainingSec % 60);
      timerEl.textContent = remainingSec > 0 ? `Expira en ${mm}:${ss}` : "Código vencido";
    }
    if (remainingSec <= 0 && !uiState.otp.expired) {
      uiState.otp.expired = true;
      uiState.otp.error = "El código de 6 dígitos venció (límite de 10 minutos). Solicita uno nuevo.";
      clearOtpTimer();
      render();
    }
  }, 1000);

  showToast(`Código de verificación de 6 dígitos enviado a ${destination}.`);
  render();
}

function simulateOtpExpiration() {
  if (!uiState.otp.active) return;
  clearOtpTimer();
  uiState.otp.expiresAt = Date.now() - 1000;
  uiState.otp.expired = true;
  uiState.otp.error = "El código de 6 dígitos ha vencido (10 minutos cumplidos). No puede utilizarse; solicita uno nuevo.";
  render();
}

function verifyOtpAndFinalizeBooking() {
  const entered = String(uiState.otp.inputValue || "").trim();

  if (!/^\d{6}$/.test(entered)) {
    uiState.otp.error = "Debes ingresar los 6 dígitos numéricos del código.";
    render();
    return;
  }

  // RNF-02: Verificar que el código no haya sido usado anteriormente
  if (appData.usedOtpCodes.includes(entered)) {
    uiState.otp.error = "Este código ya fue utilizado anteriormente (seguridad de un solo uso · RNF-02).";
    render();
    return;
  }

  // RF-01: Verificar vigencia de 10 minutos
  if (uiState.otp.expired || Date.now() > uiState.otp.expiresAt) {
    uiState.otp.expired = true;
    uiState.otp.error = "El código ha expirado. Solicita un nuevo código de 6 dígitos.";
    render();
    return;
  }

  if (entered !== uiState.otp.code) {
    uiState.otp.error = "El código ingresado no coincide. Verifica los 6 dígitos e intenta de nuevo.";
    render();
    return;
  }

  // Código válido -> marcarlo como usado (RNF-02: un solo uso) y guardar la cita
  appData.usedOtpCodes.push(entered);
  appData.sessionVerified = true;

  const fullName = uiState.formValues.fullName.trim();
  const email = uiState.formValues.email.trim();
  const phone = uiState.formValues.phone.trim();
  const notes = uiState.formValues.notes.trim();

  appData.patient.fullName = fullName;
  appData.patient.firstName = fullName.split(/\s+/)[0] || "Sofía";
  appData.patient.email = email;
  appData.patient.phone = phone;

  const service = getServiceById(uiState.selectedServiceId);
  const specialist = getSpecialistById(uiState.selectedSpecialistId);

  if (uiState.reschedulingId) {
    const appt = appData.appointments.find(a => a.id === uiState.reschedulingId);
    if (appt) {
      appt.date = uiState.selectedDate;
      appt.time = uiState.selectedTime;
      appt.specialistId = specialist.id;
      appt.dentist = specialist.name;
      appt.dentistSpecialty = specialist.specialty;
      appt.notes = notes;
      appt.reminderScheduled = true;
      uiState.lastConfirmedAppt = { ...appt };
      uiState.wasReschedule = true;
    }
    uiState.reschedulingId = null;
    resetOtpState();
    savePersistedState();
    showToast("Identidad verificada. Cita reprogramada y turno anterior liberado.");
    navigateTo("confirmacion");
  } else {
    const newCode = `#DC-${Math.floor(2051 + Math.random() * 7900)}`;
    const newAppt = {
      id: newCode,
      serviceId: service.id,
      serviceName: service.name,
      duration: service.duration,
      durationMin: service.durationMin,
      price: service.price,
      date: uiState.selectedDate,
      time: uiState.selectedTime,
      specialistId: specialist.id,
      dentist: specialist.name,
      dentistSpecialty: specialist.specialty,
      location: CLINIC_LOCATION,
      shortLocation: "Clínica Centro",
      status: "Confirmada",
      notes,
      reminderScheduled: true
    };
    appData.appointments.push(newAppt);
    uiState.lastConfirmedAppt = newAppt;
    uiState.wasReschedule = false;
    resetOtpState();
    savePersistedState();
    showToast(`Código verificado. Cita ${newCode} confirmada con recordatorio 24 h antes.`);
    navigateTo("confirmacion");
  }
}

// ================= CONSULTAS DE CITAS =================
function getUpcomingAppointments() {
  return appData.appointments
    .filter(a => a.status === "Confirmada")
    .sort((a, b) => getAppointmentDateTime(a.date, a.time) - getAppointmentDateTime(b.date, b.time));
}

function getPastAppointments() {
  return appData.appointments
    .filter(a => a.status !== "Confirmada")
    .sort((a, b) => b.date.localeCompare(a.date));
}

function countActiveAndCompletedThisYear() {
  const yearPrefix = `${new Date().getFullYear()}-`;
  return appData.appointments.filter(
    a => a.date.startsWith(yearPrefix) && a.status !== "Cancelada"
  ).length || appData.appointments.filter(a => a.status !== "Cancelada").length;
}

// ================= NAVEGACIÓN =================
function navigateTo(view) {
  if (view !== "resumen") {
    resetOtpState();
  }
  uiState.view = view;
  if (view !== "calendario" && view !== "resumen") {
    uiState.reschedulingId = null;
  }
  updateNavActiveState();
  renderSessionPill();
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function updateNavActiveState() {
  const activeKey =
    uiState.view === "calendario" || uiState.view === "resumen" || uiState.view === "confirmacion"
      ? "servicios"
      : uiState.view;

  document.querySelectorAll("[data-nav]").forEach(el => {
    if (el.classList.contains("brand")) return;
    el.classList.toggle("active", el.dataset.nav === activeKey);
  });
}

function renderSessionPill() {
  const container = document.getElementById("session-pill-container");
  if (!container) return;
  if (appData.sessionVerified) {
    container.innerHTML = `
      <button type="button" id="btn-toggle-session" class="session-pill verified" title="Identidad verificada por código OTP. Clic para volver a modo consulta libre.">
        <span class="session-dot"></span>
        <span>${escapeHtml(appData.patient.firstName)} · Verificada</span>
      </button>
    `;
  } else {
    container.innerHTML = `
      <button type="button" id="btn-toggle-session" class="session-pill" title="HU-07 / RF-01: Puedes consultar servicios y horarios sin iniciar sesión.">
        <span class="session-dot"></span>
        <span>Consulta libre (sin sesión)</span>
      </button>
    `;
  }
  const btn = document.getElementById("btn-toggle-session");
  if (btn) {
    btn.addEventListener("click", () => {
      appData.sessionVerified = !appData.sessionVerified;
      savePersistedState();
      renderSessionPill();
      showToast(
        appData.sessionVerified
          ? "Modo paciente verificado activado."
          : "Modo consulta libre activado: navega horarios sin iniciar sesión (RF-01)."
      );
      if (uiState.view === "inicio") render();
    });
  }
}

function startBookingForService(serviceId) {
  uiState.reschedulingId = null;
  uiState.selectedServiceId = serviceId;

  const eligibleSpecialists = getSpecialistsForService(serviceId);
  uiState.selectedSpecialistId = eligibleSpecialists[0].id;

  // Asegurar fecha válida dentro de rango
  if (!isWeekdayBookable(uiState.selectedDate)) {
    uiState.selectedDate = getDefaultFutureDateISO(3);
  }
  const d = parseISODate(uiState.selectedDate);
  uiState.calendarYear = d.getFullYear();
  uiState.calendarMonth = d.getMonth();

  const free = queryFreeSlotsMeasured(uiState.selectedSpecialistId, uiState.selectedDate);
  uiState.selectedTime = free.length > 0 ? free[0] : null;
  navigateTo("calendario");
}

function startReschedule(apptId) {
  const appt = appData.appointments.find(a => a.id === apptId);
  if (!appt) return;

  // RF-04: Validar política de 12 horas antes de permitir reprogramar
  if (!canModifyWithin12hPolicy(appt)) {
    openPolicyBlockedModal(appt, "reprogramar");
    return;
  }

  uiState.reschedulingId = appt.id;
  uiState.selectedServiceId = appt.serviceId;
  uiState.selectedSpecialistId = appt.specialistId || getSpecialistsForService(appt.serviceId)[0].id;
  uiState.selectedDate = appt.date;
  uiState.selectedTime = appt.time;
  const d = parseISODate(appt.date);
  uiState.calendarYear = d.getFullYear();
  uiState.calendarMonth = d.getMonth();
  navigateTo("calendario");
}

function prepareReviewStep() {
  const existingAppt = uiState.reschedulingId
    ? appData.appointments.find(a => a.id === uiState.reschedulingId)
    : null;

  uiState.formValues = {
    fullName: appData.sessionVerified ? appData.patient.fullName : uiState.formValues.fullName || appData.patient.fullName,
    email: appData.sessionVerified ? appData.patient.email : uiState.formValues.email || appData.patient.email,
    phone: appData.sessionVerified ? appData.patient.phone : uiState.formValues.phone || appData.patient.phone,
    notes: existingAppt ? existingAppt.notes : ""
  };
  uiState.formTouched = { fullName: false, email: false, phone: false };
  resetOtpState();
  navigateTo("resumen");
}

// ================= COMPONENTE STEPPER 3 PASOS (HU-11 / RF-05) =================
function renderWizardStepper(currentStep) {
  const steps = [
    { num: 1, title: "Servicio", sub: "Elige tratamiento" },
    { num: 2, title: "Especialista y horario", sub: "Doctor, fecha y hora" },
    { num: 3, title: "Verificación y confirmación", sub: "Datos + código 6 dígitos" }
  ];
  return `
    <div class="wizard-stepper" aria-label="Progreso de reserva">
      <div class="stepper-top-meta">
        <span class="stepper-step-badge">Paso ${currentStep} de 3</span>
        <span class="stepper-security-hint">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          HTTPS / TLS 1.2+ · Sin registro previo
        </span>
      </div>
      <div class="stepper-steps">
        ${steps
          .map(s => {
            const cls = s.num < currentStep ? "done" : s.num === currentStep ? "active" : "";
            const icon = s.num < currentStep ? "&check;" : s.num;
            return `
              <div class="stepper-item ${cls}">
                <span class="stepper-num">${icon}</span>
                <div>
                  <span class="stepper-label">${s.title}</span>
                  <span class="stepper-sub">${s.sub}</span>
                </div>
              </div>
            `;
          })
          .join("")}
      </div>
    </div>
  `;
}

// ================= RENDER DE PANTALLAS =================
function render() {
  const root = document.getElementById("app-root");
  switch (uiState.view) {
    case "inicio":
      root.innerHTML = renderHomeView();
      break;
    case "servicios":
      root.innerHTML = renderServiciosView();
      break;
    case "calendario":
      root.innerHTML = renderCalendarioView();
      break;
    case "resumen":
      root.innerHTML = renderResumenView();
      break;
    case "confirmacion":
      root.innerHTML = renderConfirmacionView();
      break;
    case "mis-citas":
      root.innerHTML = renderMisCitasView();
      break;
    case "clinica":
      root.innerHTML = renderClinicaView();
      break;
    default:
      root.innerHTML = renderHomeView();
  }
  updatePerformanceBadge();
  attachViewListeners();
}

/* ---------- 1. INICIO (HU-04 + indicadores Semana III) ---------- */
function renderHomeView() {
  const upcoming = getUpcomingAppointments();
  const nextAppt = upcoming[0] || null;
  const yearlyCount = countActiveAndCompletedThisYear();
  const progressPct = Math.min(100, Math.round((yearlyCount / 6) * 100));

  const nextCardHtml = nextAppt
    ? (() => {
        const box = getMonthDayBox(nextAppt.date);
        const modifiable = canModifyWithin12hPolicy(nextAppt);
        const hrsLeft = Math.max(0, getHoursUntilAppointment(nextAppt));
        return `
          <div class="card">
            <div class="appt-status-row">
              <span class="status-dot-label">
                <span class="status-dot"></span>
                Cita confirmada
              </span>
              <span class="code-pill">${escapeHtml(nextAppt.id)}</span>
            </div>

            <div class="appt-main-info">
              <div class="date-box">
                <span class="date-box-month">${box.month}</span>
                <span class="date-box-day">${box.day}</span>
              </div>
              <div class="appt-details">
                <h3>${escapeHtml(nextAppt.serviceName)}</h3>
                <p class="appt-dentist">${escapeHtml(nextAppt.dentist)}</p>
                <div class="appt-meta">
                  <span class="meta-item">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
                    ${escapeHtml(nextAppt.time)}
                  </span>
                  <span class="meta-item">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                    ${escapeHtml(nextAppt.shortLocation || "Clínica Centro")}
                  </span>
                </div>
              </div>
            </div>

            ${
              !modifiable
                ? `
                  <div class="policy-inline-warn">
                    <strong>Política de 12 horas (RF-04):</strong> Faltan aprox. ${hrsLeft.toFixed(1)} h para esta cita. Para cambios o cancelaciones de último minuto llama a recepción al <strong>${RECEPTION_PHONE}</strong>.
                  </div>
                `
                : ""
            }

            <div class="appt-actions-row">
              <button type="button" class="btn ${modifiable ? "btn-primary" : "btn-locked"}" data-reschedule="${nextAppt.id}">
                ${modifiable ? "Reprogramar cita" : "Reprogramar (bloqueado < 12h)"}
              </button>
              <button type="button" class="btn ${modifiable ? "btn-outline-danger" : "btn-locked"}" data-cancel="${nextAppt.id}">
                ${modifiable ? "Cancelar cita" : "Cancelar (bloqueado < 12h)"}
              </button>
            </div>

            <div class="appt-extra-bar">
              <span>Recordatorio automático 24 h antes activo</span>
              <button type="button" class="link-action" data-download-ics="${nextAppt.id}">Descargar .ics</button>
            </div>
          </div>
        `;
      })()
    : `
      <div class="empty-state">
        <div class="icon-badge icon-badge-blue" style="margin: 0 auto;">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
        </div>
        <h3>No tienes citas próximas agendadas</h3>
        <p>Consulta horarios libres sin iniciar sesión y reserva en menos de 3 minutos.</p>
        <button type="button" class="btn btn-primary" data-go="servicios">Agendar nueva cita</button>
      </div>
    `;

  const doctorName = nextAppt ? nextAppt.dentist : "Dra. Laura Méndez";
  const doctorSpec = nextAppt ? nextAppt.dentistSpecialty : "Odontología general y estética";
  const quickServices = [
    getServiceById("limpieza"),
    getServiceById("revision"),
    getServiceById("urgencia")
  ];

  return `
    <div class="container">
      ${
        !appData.sessionVerified
          ? `
            <div class="info-banner">
              <span><strong>Consulta libre activa (HU-07 / RF-01):</strong> Explora tratamientos, especialistas y horarios disponibles sin crear cuenta. Solo te pediremos un código de 6 dígitos al confirmar.</span>
              <button type="button" class="btn btn-primary btn-sm" data-go="servicios">Ver horarios</button>
            </div>
          `
          : ""
      }

      <div class="page-header">
        <div>
          <span class="eyebrow">MI SALUD DENTAL</span>
          <h1 class="page-title">Buenos días, ${escapeHtml(appData.patient.firstName)}</h1>
          <p class="page-subtitle">Tu próxima sonrisa comienza con una cita.</p>
        </div>
        <button type="button" class="btn btn-primary" data-go="servicios">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
          Agendar nueva cita
        </button>
      </div>

      <div class="section-header">
        <h2 class="section-title">Tu próxima cita</h2>
        <button type="button" class="link-action" data-go="mis-citas">Ver todas (${upcoming.length})</button>
      </div>

      <div class="home-grid">
        <div>${nextCardHtml}</div>

        <div class="home-side">
          <div class="card">
            <div class="stat-card-top">
              <div>
                <span class="stat-label">Citas este año</span>
                <p class="stat-number">${yearlyCount}</p>
              </div>
              <span class="icon-badge icon-badge-green" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>
              </span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width: ${progressPct}%;"></div>
            </div>
            <p class="stat-hint">¡Muy bien! Mantienes tus controles al día.</p>
          </div>

          <div class="card">
            <div class="doctor-row">
              <span class="avatar-circle" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>
              </span>
              <div>
                <p class="doctor-name">${escapeHtml(doctorName)}</p>
                <p class="doctor-spec">${escapeHtml(doctorSpec)}</p>
              </div>
            </div>
            <p class="doctor-note">Tu especialista asignado para la próxima consulta.</p>
          </div>
        </div>
      </div>

      <div class="section-header">
        <div>
          <h2 class="section-title">Servicios para ti</h2>
          <p class="section-subtitle">Elige el cuidado que necesitas y compara especialistas habilitados.</p>
        </div>
        <button type="button" class="link-action" data-go="servicios">Ver servicios</button>
      </div>

      <div class="services-quick-grid">
        ${quickServices
          .map(
            s => `
            <button type="button" class="service-quick-card" data-pick-service="${s.id}">
              <span class="icon-badge ${s.badgeClass}">${getIconSvg(s.icon)}</span>
              <h4>${escapeHtml(s.name)}</h4>
              <p>${escapeHtml(s.shortDesc)}</p>
              <span class="service-quick-arrow" aria-hidden="true">&rsaquo;</span>
            </button>
          `
          )
          .join("")}
      </div>

      <div class="support-banner">
        <div class="support-left">
          <span class="support-icon" aria-hidden="true">
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          </span>
          <div>
            <h4>Estamos para ayudarte</h4>
            <p>Resuelve tus dudas o gestiona cambios con menos de 12 h llamando al ${RECEPTION_PHONE}.</p>
          </div>
        </div>
        <button type="button" class="btn btn-outline-primary" data-go="clinica">Hablar con soporte</button>
      </div>
    </div>
  `;
}

/* ---------- 2. CATALOGO DE SERVICIOS (Paso 1 de 3 — HU-01 + HU-11) ---------- */
function renderServiciosView() {
  const categories = ["Todos", "Preventivo", "Especialidad", "Urgencia", "Estética"];
  const q = uiState.searchQuery.trim().toLowerCase();

  const filtered = SERVICES.filter(s => {
    const specialists = getSpecialistsForService(s.id);
    const matchesCat = uiState.categoryFilter === "Todos" || s.category === uiState.categoryFilter;
    const matchesQ =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.fullDesc.toLowerCase().includes(q) ||
      specialists.some(sp => sp.name.toLowerCase().includes(q));
    return matchesCat && matchesQ;
  });

  return `
    <div class="container">
      <div class="breadcrumb">
        <button type="button" data-go="inicio">Inicio</button>
        <span>&rsaquo;</span>
        <span class="current">Servicios</span>
      </div>

      ${renderWizardStepper(1)}

      <div class="page-header">
        <div>
          <span class="eyebrow">CATÁLOGO DE TRATAMIENTOS · CONSULTA LIBRE</span>
          <h1 class="page-title">Servicios dentales</h1>
          <p class="page-subtitle">Selecciona tu tratamiento para ver los especialistas habilitados y sus turnos libres.</p>
        </div>
      </div>

      <div class="filter-bar">
        <div class="search-box">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
          <input
            type="text"
            id="service-search-input"
            class="search-input"
            placeholder="Buscar limpieza, ortodoncia, doctor..."
            value="${escapeHtml(uiState.searchQuery)}"
          />
        </div>

        <div class="filter-pills">
          ${categories
            .map(
              cat => `
              <button type="button" class="filter-pill ${uiState.categoryFilter === cat ? "active" : ""}" data-cat="${cat}">
                ${cat}
              </button>
            `
            )
            .join("")}
        </div>
      </div>

      ${
        filtered.length === 0
          ? `
            <div class="empty-state">
              <h3>No encontramos tratamientos con "${escapeHtml(uiState.searchQuery)}"</h3>
              <p>Prueba con otra palabra clave o selecciona la categoría "Todos".</p>
              <button type="button" id="btn-clear-search" class="btn btn-outline-primary">Mostrar todos los servicios</button>
            </div>
          `
          : `
            <div class="catalog-grid">
              ${filtered
                .map(s => {
                  const docs = getSpecialistsForService(s.id);
                  return `
                    <article class="service-catalog-card">
                      <div class="service-card-top">
                        <div class="service-card-title-group">
                          <span class="icon-badge ${s.badgeClass}">${getIconSvg(s.icon)}</span>
                          <div>
                            <h3>${escapeHtml(s.name)}</h3>
                            <span class="service-category-tag">${escapeHtml(s.category)}</span>
                          </div>
                        </div>
                        <span class="price-badge">${escapeHtml(s.price)}</span>
                      </div>

                      <p class="service-desc">${escapeHtml(s.fullDesc)}</p>

                      <div class="service-meta-row">
                        <span class="meta-item">
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
                          Duración: <strong>${escapeHtml(s.duration)}</strong>
                        </span>
                        <span class="meta-item">
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>
                          ${docs.length} especialistas habilitados
                        </span>
                      </div>

                      <button type="button" class="btn btn-primary btn-block" data-pick-service="${s.id}">
                        Elegir especialista y horario &rsaquo;
                      </button>
                    </article>
                  `;
                })
                .join("")}
            </div>
          `
      }
    </div>
  `;
}

/* ---------- 3. ESPECIALISTA, CALENDARIO Y HORARIO (Paso 2 de 3 — HU-02 + HU-09 + RNF-01) ---------- */
function renderCalendarioView() {
  const service = getServiceById(uiState.selectedServiceId);
  const eligibleSpecialists = getSpecialistsForService(service.id);
  if (!eligibleSpecialists.some(sp => sp.id === uiState.selectedSpecialistId)) {
    uiState.selectedSpecialistId = eligibleSpecialists[0].id;
  }
  const activeSpecialist = getSpecialistById(uiState.selectedSpecialistId);

  const year = uiState.calendarYear;
  const month = uiState.calendarMonth;
  const firstDayOfMonth = new Date(year, month, 1);
  const startOffset = (firstDayOfMonth.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  let dayCellsHtml = "";
  for (let i = 0; i < startOffset; i++) {
    dayCellsHtml += `<span></span>`;
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const iso = toISODate(year, month, day);
    const bookable = isWeekdayBookable(iso);
    const occ = bookable ? getOccupiedSlotsForSpecialistDate(activeSpecialist.id, iso) : null;
    const freeCount = bookable ? ALL_SLOTS.filter(s => !occ.has(s)).length : 0;
    const isFull = bookable && freeCount === 0;
    const isSelected = uiState.selectedDate === iso;

    if (!bookable) {
      dayCellsHtml += `<button type="button" class="cal-day disabled" disabled>${day}</button>`;
    } else if (isFull) {
      dayCellsHtml += `
        <button type="button" class="cal-day full-day ${isSelected ? "selected" : ""}" data-date="${iso}" title="Sin turnos disponibles">
          <span>${day}</span>
          <span class="cal-dot full"></span>
        </button>
      `;
    } else {
      dayCellsHtml += `
        <button type="button" class="cal-day ${isSelected ? "selected" : ""}" data-date="${iso}" title="${freeCount} turnos disponibles">
          <span>${day}</span>
          <span class="cal-dot avail"></span>
        </button>
      `;
    }
  }

  const freeSlotsForSelected = queryFreeSlotsMeasured(activeSpecialist.id, uiState.selectedDate);
  const occupiedSet = getOccupiedSlotsForSpecialistDate(activeSpecialist.id, uiState.selectedDate);
  const nextFreeIso =
    freeSlotsForSelected.length === 0
      ? findNextAvailableDate(activeSpecialist.id, uiState.selectedDate)
      : null;

  const renderSlotBtn = slot => {
    const isBusy = occupiedSet.has(slot);
    const isSel = !isBusy && uiState.selectedTime === slot;
    return `
      <button
        type="button"
        class="slot-btn ${isSel ? "selected" : ""}"
        data-slot="${slot}"
        ${isBusy ? 'disabled title="Turno ocupado"' : ""}
      >${slot}</button>
    `;
  };

  const rescheduleAppt = uiState.reschedulingId
    ? appData.appointments.find(a => a.id === uiState.reschedulingId)
    : null;

  return `
    <div class="container">
      <div class="breadcrumb">
        <button type="button" data-go="inicio">Inicio</button>
        <span>&rsaquo;</span>
        <button type="button" data-go="servicios">Servicios</button>
        <span>&rsaquo;</span>
        <span class="current">Especialista, Calendario y Horario</span>
      </div>

      ${renderWizardStepper(2)}

      ${
        rescheduleAppt
          ? `
            <div class="reschedule-banner">
              <span>
                <strong>Reprogramando cita ${escapeHtml(rescheduleAppt.id)}:</strong>
                ${escapeHtml(rescheduleAppt.serviceName)} (actualmente ${formatShortCardDate(rescheduleAppt.date)} · ${escapeHtml(rescheduleAppt.time)}). El turno original se liberará automáticamente al confirmar.
              </span>
              <button type="button" class="link-action" data-go="mis-citas">Cancelar cambio</button>
            </div>
          `
          : ""
      }

      <div class="page-header">
        <div>
          <span class="eyebrow">AGENDA TU VISITA · ESPECIALISTAS PARA ${escapeHtml(service.name.toUpperCase())}</span>
          <h1 class="page-title">Elige especialista, fecha y hora</h1>
          <p class="page-subtitle">Solo mostramos odontólogos habilitados para este tratamiento y sus horarios libres en tiempo real.</p>
        </div>
      </div>

      <!-- Selector de especialista con perfil breve (HU-09 / RF-03) -->
      <section class="specialist-section" aria-label="Selección de especialista">
        <div class="section-header" style="margin-bottom: 10px;">
          <h2 class="section-title">1. Especialistas habilitados (${eligibleSpecialists.length})</h2>
          <span class="perf-inline">Consulta en ${uiState.lastQueryMs} ms · RNF-01</span>
        </div>

        <div class="specialist-grid">
          ${eligibleSpecialists
            .map(sp => {
              const isSelected = sp.id === activeSpecialist.id;
              const occ = getOccupiedSlotsForSpecialistDate(sp.id, uiState.selectedDate);
              const count = isWeekdayBookable(uiState.selectedDate)
                ? ALL_SLOTS.filter(s => !occ.has(s)).length
                : 0;
              return `
                <button type="button" class="specialist-card ${isSelected ? "selected" : ""}" data-specialist="${sp.id}">
                  <div class="specialist-card-top">
                    <div class="specialist-id">
                      <span class="avatar-circle">${escapeHtml(sp.initials)}</span>
                      <div>
                        <p class="specialist-name">${escapeHtml(sp.name)}</p>
                        <p class="specialist-spec">${escapeHtml(sp.specialty)}</p>
                      </div>
                    </div>
                    <span class="avail-chip ${count === 0 ? "zero" : ""}">
                      ${count > 0 ? `${count} libres hoy` : "Sin cupo ese día"}
                    </span>
                  </div>
                  <p class="specialist-bio">${escapeHtml(sp.bio)}</p>
                  <div class="specialist-foot">
                    <span>${escapeHtml(sp.experience)}</span>
                    <strong>${isSelected ? "Seleccionado &check;" : "Ver su agenda &rsaquo;"}</strong>
                  </div>
                </button>
              `;
            })
            .join("")}
        </div>
      </section>

      <div class="calendar-layout">
        <!-- Calendario mensual filtrado por especialista -->
        <div class="card">
          <div class="calendar-header">
            <button type="button" class="cal-nav-btn" id="btn-prev-month" aria-label="Mes anterior">&lsaquo;</button>
            <h2 class="calendar-month-title">${MONTHS_ES[month]} de ${year}</h2>
            <button type="button" class="cal-nav-btn" id="btn-next-month" aria-label="Mes siguiente">&rsaquo;</button>
          </div>

          <div class="calendar-weekdays">
            <span>L</span><span>M</span><span>M</span><span>J</span><span>V</span><span>S</span><span>D</span>
          </div>

          <div class="calendar-days">
            ${dayCellsHtml}
          </div>

          <div class="calendar-legend">
            <div class="legend-group">
              <span class="legend-item"><span class="legend-dot avail"></span>Disponible</span>
              <span class="legend-item"><span class="legend-dot full"></span>Sin turnos</span>
              <span class="legend-item"><span class="legend-dot unavail"></span>No disponible</span>
            </div>
            <span>Agenda de: <strong>${escapeHtml(activeSpecialist.name)}</strong></span>
          </div>
        </div>

        <!-- Columna derecha: Servicio + Horarios del especialista -->
        <div class="calendar-side">
          <div class="card">
            <div class="chosen-service-head">
              <span class="chosen-service-label">SERVICIO Y ESPECIALISTA</span>
              ${
                rescheduleAppt
                  ? ""
                  : `<button type="button" class="link-action" data-go="servicios">Cambiar</button>`
              }
            </div>
            <div class="chosen-service-body">
              <span class="icon-badge ${service.badgeClass}">${getIconSvg(service.icon)}</span>
              <div>
                <h4>${escapeHtml(service.name)}</h4>
                <p class="chosen-service-sub">
                  <span>${escapeHtml(service.duration)}</span>
                  <span>·</span>
                  <span>${escapeHtml(activeSpecialist.name)}</span>
                </p>
              </div>
            </div>
          </div>

          <div class="card">
            <h3 class="slots-heading">Horarios disponibles</h3>
            <p class="slots-date-label">${formatMediumDate(uiState.selectedDate)}</p>

            ${
              freeSlotsForSelected.length === 0
                ? `
                  <div class="no-slots-alert">
                    <h4>Sin turnos disponibles</h4>
                    <p>${escapeHtml(activeSpecialist.name)} no tiene cupos libres este día. Puedes cambiar de especialista arriba o saltar al próximo día libre.</p>
                    ${
                      nextFreeIso
                        ? `<button type="button" class="btn btn-primary btn-sm" id="btn-jump-next-free" data-jump-date="${nextFreeIso}">
                            Ir al próximo día libre (${formatMediumDate(nextFreeIso)})
                          </button>`
                        : ""
                    }
                  </div>
                `
                : `
                  <div class="slot-group-label">Mañana</div>
                  <div class="slots-grid">
                    ${MORNING_SLOTS.map(renderSlotBtn).join("")}
                  </div>

                  <div class="slot-group-label">Tarde</div>
                  <div class="slots-grid">
                    ${AFTERNOON_SLOTS.map(renderSlotBtn).join("")}
                  </div>
                `
            }
          </div>

          <div>
            <button
              type="button"
              id="btn-continue-review"
              class="btn btn-primary btn-block"
              ${!uiState.selectedTime || freeSlotsForSelected.length === 0 ? "disabled" : ""}
            >
              Continuar a verificación &rsaquo;
            </button>
            <p class="continue-hint"><span>&check;</span> Sin crear cuenta: solo confirmarás con un código de 6 dígitos</p>
          </div>
        </div>
      </div>
    </div>
  `;
}

/* ---------- 4A. RESUMEN, VALIDACIÓN EN TIEMPO REAL Y CÓDIGO OTP 6 DÍGITOS (Paso 3 de 3) ---------- */
function renderResumenView() {
  const service = getServiceById(uiState.selectedServiceId);
  const specialist = getSpecialistById(uiState.selectedSpecialistId);
  const existingAppt = uiState.reschedulingId
    ? appData.appointments.find(a => a.id === uiState.reschedulingId)
    : null;

  const errName = uiState.formTouched.fullName ? validateField("fullName", uiState.formValues.fullName) : "";
  const errEmail = uiState.formTouched.email ? validateField("email", uiState.formValues.email) : "";
  const errPhone = uiState.formTouched.phone ? validateField("phone", uiState.formValues.phone) : "";

  const nameValid = !validateField("fullName", uiState.formValues.fullName);
  const emailValid = !validateField("email", uiState.formValues.email);
  const phoneValid = !validateField("phone", uiState.formValues.phone);
  const formValid = nameValid && emailValid && phoneValid;

  const remainingSec = uiState.otp.active
    ? Math.max(0, Math.ceil((uiState.otp.expiresAt - Date.now()) / 1000))
    : 0;
  const countdownLabel =
    remainingSec > 0
      ? `Expira en ${pad2(Math.floor(remainingSec / 60))}:${pad2(remainingSec % 60)}`
      : "Código vencido";

  return `
    <div class="container">
      <div class="breadcrumb">
        <button type="button" data-go="inicio">Inicio</button>
        <span>&rsaquo;</span>
        <button type="button" data-go="servicios">Servicios</button>
        <span>&rsaquo;</span>
        <button type="button" data-go="calendario">Especialista y Horario</button>
        <span>&rsaquo;</span>
        <span class="current">Verificación y Confirmación</span>
      </div>

      ${renderWizardStepper(3)}

      <div class="page-header">
        <div>
          <span class="eyebrow">CONFIRMACIÓN RÁPIDA SIN REGISTRO (RF-01 & RF-05)</span>
          <h1 class="page-title">${existingAppt ? "Confirma tu reprogramación" : "Verifica tus datos y confirma"}</h1>
          <p class="page-subtitle">Validamos tus datos al instante y te enviamos un código de 6 dígitos para asegurar tu turno.</p>
        </div>
      </div>

      <div class="review-layout">
        <div class="card">
          <h3 class="section-title" style="margin-bottom: 16px;">Datos del paciente y notas</h3>

          <form id="confirm-booking-form" novalidate>
            <div class="form-group">
              <label for="patient-name" class="form-label">Nombre completo</label>
              <input
                type="text"
                id="patient-name"
                class="form-control ${errName ? "is-invalid" : uiState.formTouched.fullName && nameValid ? "is-valid" : ""}"
                placeholder="Ej. Sofía Martínez"
                value="${escapeHtml(uiState.formValues.fullName)}"
              />
              <span id="err-fullName" class="${errName ? "field-error" : "field-ok"}">
                ${errName ? escapeHtml(errName) : uiState.formTouched.fullName && nameValid ? "Nombre válido" : ""}
              </span>
            </div>

            <div class="form-group">
              <label for="patient-email" class="form-label">Correo electrónico</label>
              <input
                type="email"
                id="patient-email"
                class="form-control ${errEmail ? "is-invalid" : uiState.formTouched.email && emailValid ? "is-valid" : ""}"
                placeholder="Ej. sofia.martinez@correo.com"
                value="${escapeHtml(uiState.formValues.email)}"
              />
              <span id="err-email" class="${errEmail ? "field-error" : "field-ok"}">
                ${errEmail ? escapeHtml(errEmail) : uiState.formTouched.email && emailValid ? "Correo electrónico válido" : ""}
              </span>
            </div>

            <div class="form-group">
              <label for="patient-phone" class="form-label">Teléfono de contacto</label>
              <input
                type="tel"
                id="patient-phone"
                class="form-control ${errPhone ? "is-invalid" : uiState.formTouched.phone && phoneValid ? "is-valid" : ""}"
                placeholder="Ej. 809-555-0192"
                value="${escapeHtml(uiState.formValues.phone)}"
              />
              <span id="err-phone" class="${errPhone ? "field-error" : "field-ok"}">
                ${errPhone ? escapeHtml(errPhone) : uiState.formTouched.phone && phoneValid ? "Teléfono válido" : ""}
              </span>
            </div>

            <div class="form-group">
              <label for="patient-notes" class="form-label">
                <span>Notas o síntomas</span>
                <span class="optional">(opcional)</span>
              </label>
              <textarea
                id="patient-notes"
                class="form-control"
                placeholder="Ej. Sensibilidad al frío en muela inferior derecha..."
              >${escapeHtml(uiState.formValues.notes)}</textarea>
            </div>

            <div class="policy-banner" style="margin-bottom: 16px;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="flex-shrink:0;margin-top:2px;"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              <span><strong>Política de cambios (HU-10 / RF-04):</strong> Puedes cancelar o reprogramar gratis hasta <strong>12 horas antes</strong> de tu cita. Con menos de 12 horas deberás llamar a recepción al ${RECEPTION_PHONE}.</span>
            </div>

            ${
              !uiState.otp.active
                ? `
                  <div style="display: flex; gap: 10px; flex-wrap: wrap;">
                    <button type="button" class="btn btn-outline-neutral" data-go="calendario">Volver</button>
                    <button
                      type="submit"
                      id="btn-request-otp"
                      class="btn btn-primary"
                      style="flex: 1;"
                      ${formValid ? "" : "disabled"}
                    >
                      Enviar código de 6 dígitos para confirmar
                    </button>
                  </div>
                `
                : ""
            }
          </form>

          <!-- Panel de verificación de código de 6 dígitos (HU-07 / RF-01 / RNF-02) -->
          ${
            uiState.otp.active
              ? `
                <div class="otp-panel" id="otp-panel">
                  <div class="otp-header">
                    <h4 class="otp-title">Verificación rápida de identidad (6 dígitos)</h4>
                    <span id="otp-countdown-text" class="otp-timer ${uiState.otp.expired ? "expired" : ""}">
                      ${countdownLabel}
                    </span>
                  </div>

                  <p style="margin: 0; font-size: 0.84rem; color: var(--text-body);">
                    Enviamos un código de un solo uso a <strong>${escapeHtml(uiState.otp.destination)}</strong>.
                  </p>

                  <!-- Bandeja simulada para poder probar y evidenciar RF-01 sin backend SMTP todavía -->
                  <div class="otp-sim-inbox">
                    <div>
                      <strong style="display:block;font-size:0.78rem;color:var(--text-muted);">NOTIFICACIÓN SIMULADA (${uiState.otp.channel.toUpperCase()})</strong>
                      <span>Tu código DentaCita (válido 10 min · un solo uso):</span>
                    </div>
                    <span class="otp-code-display">${escapeHtml(uiState.otp.code)}</span>
                  </div>

                  <div class="otp-input-row">
                    <input
                      type="text"
                      id="otp-code-input"
                      class="form-control otp-input ${uiState.otp.error ? "is-invalid" : ""}"
                      inputmode="numeric"
                      maxlength="6"
                      placeholder="000000"
                      value="${escapeHtml(uiState.otp.inputValue)}"
                      aria-label="Código de verificación de 6 dígitos"
                    />
                    <button type="button" id="btn-verify-otp" class="btn btn-green">
                      Confirmar cita
                    </button>
                  </div>

                  ${
                    uiState.otp.error
                      ? `<span class="field-error" style="margin-top:8px;">${escapeHtml(uiState.otp.error)}</span>`
                      : ""
                  }

                  <div class="otp-tools-row">
                    <button type="button" id="btn-resend-otp-mail" class="link-action">Reenviar al correo</button>
                    <button type="button" id="btn-resend-otp-sms" class="link-action">Enviar por SMS</button>
                    <button type="button" id="btn-sim-expire-otp" class="link-muted">Simular expiración (10 min)</button>
                  </div>
                </div>
              `
              : ""
          }
        </div>

        <div class="card">
          <h3 class="section-title" style="margin-bottom: 12px;">Resumen de la consulta</h3>
          <div class="confirm-summary-box" style="margin-bottom: 14px;">
            <div class="summary-row">
              <span class="icon-badge ${service.badgeClass}">${getIconSvg(service.icon)}</span>
              <div>
                <span class="summary-row-label">Servicio</span>
                <span class="summary-row-value">${escapeHtml(service.name)} (${escapeHtml(service.price)})</span>
              </div>
            </div>
            <div class="summary-row">
              <span class="icon-badge icon-badge-blue">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
              </span>
              <div>
                <span class="summary-row-label">Fecha</span>
                <span class="summary-row-value">${formatLongDate(uiState.selectedDate)}</span>
              </div>
            </div>
            <div class="summary-row">
              <span class="icon-badge icon-badge-blue">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
              </span>
              <div>
                <span class="summary-row-label">Hora y duración</span>
                <span class="summary-row-value">${escapeHtml(uiState.selectedTime)} · ${escapeHtml(service.duration)}</span>
              </div>
            </div>
            <div class="summary-row">
              <span class="icon-badge icon-badge-blue">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>
              </span>
              <div>
                <span class="summary-row-label">Especialista</span>
                <span class="summary-row-value">${escapeHtml(specialist.name)}</span>
              </div>
            </div>
            <div class="summary-row">
              <span class="icon-badge icon-badge-blue">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              </span>
              <div>
                <span class="summary-row-label">Dirección</span>
                <span class="summary-row-value">${CLINIC_LOCATION}</span>
              </div>
            </div>
          </div>

          <p style="margin:0;font-size:0.8rem;color:var(--text-muted);line-height:1.45;">
            Al confirmar se programará tu recordatorio automático <strong>24 horas antes</strong> y podrás descargar el archivo <strong>.ics</strong> para Google Calendar o Apple Calendar.
          </p>
        </div>
      </div>
    </div>
  `;
}

/* ---------- 4B. COMPROBANTE + .ICS + RECORDATORIO 24H (HU-08 / RF-02) ---------- */
function renderConfirmacionView() {
  const appt = uiState.lastConfirmedAppt;
  if (!appt) return renderHomeView();
  const service = getServiceById(appt.serviceId);
  const reminderLabel = getReminderDateTimeLabel(appt.date, appt.time);

  return `
    <div class="container">
      <div class="breadcrumb">
        <button type="button" data-go="inicio">Inicio</button>
        <span>&rsaquo;</span>
        <button type="button" data-go="servicios">Servicios</button>
        <span>&rsaquo;</span>
        <span class="current">Confirmación</span>
      </div>

      <div class="confirmation-card">
        <div class="confirm-check-circle" aria-hidden="true">
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>

        <h2>${uiState.wasReschedule ? "¡Tu cita fue reprogramada!" : "¡Tu cita fue confirmada!"}</h2>
        <p class="confirm-subtitle">Identidad verificada · Comprobante <strong>${escapeHtml(appt.id)}</strong></p>

        <!-- Recordatorio automático programado 24h antes (HU-08 / RF-02) -->
        <div class="reminder-scheduled-box">
          <div>
            <strong>Recordatorio automático programado (24 h antes)</strong>
            <p>Se enviará a ${escapeHtml(appData.patient.email)} el ${escapeHtml(reminderLabel)}.</p>
          </div>
          <button type="button" class="link-action" data-preview-reminder="${appt.id}">Ver aviso</button>
        </div>

        <div class="confirm-summary-box">
          <div class="summary-row">
            <span class="icon-badge ${service.badgeClass}">${getIconSvg(service.icon)}</span>
            <div>
              <span class="summary-row-label">Servicio</span>
              <span class="summary-row-value">${escapeHtml(appt.serviceName)}</span>
            </div>
          </div>
          <div class="summary-row">
            <span class="icon-badge icon-badge-blue">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
            </span>
            <div>
              <span class="summary-row-label">Fecha</span>
              <span class="summary-row-value">${formatLongDate(appt.date)}</span>
            </div>
          </div>
          <div class="summary-row">
            <span class="icon-badge icon-badge-blue">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
            </span>
            <div>
              <span class="summary-row-label">Hora</span>
              <span class="summary-row-value">${escapeHtml(appt.time)} (${escapeHtml(appt.duration)})</span>
            </div>
          </div>
          <div class="summary-row">
            <span class="icon-badge icon-badge-blue">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>
            </span>
            <div>
              <span class="summary-row-label">Odontólogo</span>
              <span class="summary-row-value">${escapeHtml(appt.dentist)}</span>
            </div>
          </div>
          <div class="summary-row">
            <span class="icon-badge icon-badge-blue">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
            </span>
            <div>
              <span class="summary-row-label">Dirección</span>
              <span class="summary-row-value">${escapeHtml(appt.location)}</span>
            </div>
          </div>
          ${
            appt.notes
              ? `
                <div class="summary-row">
                  <span class="icon-badge icon-badge-blue">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                  </span>
                  <div>
                    <span class="summary-row-label">Nota registrada</span>
                    <span class="summary-row-value">${escapeHtml(appt.notes)}</span>
                  </div>
                </div>
              `
              : ""
          }
        </div>

        <!-- Botones de calendario (.ics + Google Calendar) — HU-08 / RF-02 -->
        <div class="calendar-export-row">
          <button type="button" class="btn btn-green" data-download-ics="${appt.id}">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            Agregar al calendario (.ics)
          </button>
          <a href="${getGoogleCalendarUrl(appt)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline-primary">
            Abrir en Google Calendar
          </a>
        </div>

        <div class="confirm-actions">
          <button type="button" class="btn btn-primary" data-go="mis-citas">Ver Mis Citas</button>
          <button type="button" class="btn btn-outline-neutral" data-go="inicio">Volver al inicio</button>
        </div>
      </div>
    </div>
  `;
}

/* ---------- 5. MIS CITAS (HU-05, HU-06, HU-08 y política 12h HU-10 / RF-04) ---------- */
function renderMisCitasView() {
  const upcoming = getUpcomingAppointments();
  const past = getPastAppointments();
  const list = uiState.appointmentsTab === "proximas" ? upcoming : past;

  return `
    <div class="container">
      <div class="breadcrumb">
        <button type="button" data-go="inicio">Inicio</button>
        <span>&rsaquo;</span>
        <span class="current">Mis Citas</span>
      </div>

      <div class="page-header">
        <div>
          <span class="eyebrow">TU AGENDA</span>
          <h1 class="page-title">Mis Citas</h1>
          <p class="page-subtitle">Consulta, exporta a tu calendario y administra tus próximas visitas.</p>
        </div>
        <button type="button" class="btn btn-primary" data-go="servicios">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
          Agendar nueva cita
        </button>
      </div>

      <div class="policy-banner">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="flex-shrink:0;margin-top:2px;"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        <span><strong>Política de cancelación y reprogramación (RF-04):</strong> Los cambios en línea están habilitados hasta <strong>12 horas antes</strong> de la consulta y liberan tu turno automáticamente. Si faltan menos de 12 horas, la acción se bloquea y debes comunicarte con recepción al <strong>${RECEPTION_PHONE}</strong>.</span>
      </div>

      <div class="tabs-bar" role="tablist">
        <button type="button" class="tab-btn ${uiState.appointmentsTab === "proximas" ? "active" : ""}" data-tab="proximas">
          Próximas (${upcoming.length})
        </button>
        <button type="button" class="tab-btn ${uiState.appointmentsTab === "pasadas" ? "active" : ""}" data-tab="pasadas">
          Pasadas (${past.length})
        </button>
      </div>

      ${
        list.length === 0
          ? `
            <div class="empty-state">
              <h3>${uiState.appointmentsTab === "proximas" ? "No tienes citas próximas" : "Aún no tienes citas en el historial"}</h3>
              <p>${uiState.appointmentsTab === "proximas" ? "Agenda una consulta desde el catálogo de servicios." : "Aquí aparecerán tus visitas completadas o canceladas."}</p>
              ${uiState.appointmentsTab === "proximas" ? `<button type="button" class="btn btn-primary" data-go="servicios">Agendar nueva cita</button>` : ""}
            </div>
          `
          : `
            <div class="appointments-grid">
              ${list
                .map(appt => {
                  const service = getServiceById(appt.serviceId);
                  const statusClass = appt.status.toLowerCase();
                  const isActive = appt.status === "Confirmada";
                  const modifiable = isActive && canModifyWithin12hPolicy(appt);
                  const hrsLeft = isActive ? Math.max(0, getHoursUntilAppointment(appt)) : 0;

                  return `
                    <article class="appointment-card ${isActive && !modifiable ? "locked-12h" : ""}">
                      <div class="appt-card-head">
                        <div class="appt-card-title-wrap">
                          <span class="icon-badge ${service.badgeClass}">${getIconSvg(service.icon)}</span>
                          <div>
                            <h3>${escapeHtml(appt.serviceName)}</h3>
                            <p class="appt-card-datetime">
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
                              ${formatShortCardDate(appt.date)} · ${escapeHtml(appt.time)}
                            </p>
                          </div>
                        </div>
                        <span class="status-pill ${statusClass}">${escapeHtml(appt.status)}</span>
                      </div>

                      <div class="appt-card-doc">
                        <div class="appt-card-doc-left">
                          <span class="avatar-circle" style="width:34px;height:34px;" aria-hidden="true">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>
                          </span>
                          <div>
                            <span class="appt-card-doc-label">Odontólogo</span>
                            <span class="appt-card-doc-name">${escapeHtml(appt.dentist)}</span>
                          </div>
                        </div>
                        <span class="code-pill">${escapeHtml(appt.id)}</span>
                      </div>

                      ${appt.notes ? `<div class="appt-card-note"><strong>Nota:</strong> ${escapeHtml(appt.notes)}</div>` : ""}

                      ${
                        isActive
                          ? `
                            <div class="appt-card-reminder">
                              <span>Recordatorio 24 h antes activo</span>
                              <button type="button" class="link-action" style="font-size:0.78rem;" data-preview-reminder="${appt.id}">Ver aviso</button>
                            </div>
                          `
                          : ""
                      }

                      ${
                        isActive && !modifiable
                          ? `
                            <div class="policy-inline-warn" style="margin-top:10px;margin-bottom:0;">
                              <strong>Bloqueado (&lt; 12 h):</strong> Faltan ~${hrsLeft.toFixed(1)} h. Llama a recepción: <strong>${RECEPTION_PHONE}</strong>.
                            </div>
                          `
                          : ""
                      }

                      <div class="appt-card-footer">
                        ${
                          isActive
                            ? `
                              <button type="button" class="link-action" style="font-size:0.82rem;" data-download-ics="${appt.id}">+ Calendario (.ics)</button>
                              <div class="appt-card-footer-actions">
                                <button type="button" class="btn ${modifiable ? "btn-outline-primary" : "btn-locked"} btn-sm" data-reschedule="${appt.id}">Reprogramar</button>
                                <button type="button" class="btn ${modifiable ? "btn-text-danger" : "btn-locked"} btn-sm" data-cancel="${appt.id}">Cancelar</button>
                              </div>
                            `
                            : `
                              <span style="font-size: 0.8rem; color: var(--text-muted);">Comprobante ${escapeHtml(appt.id)}</span>
                              <button type="button" class="btn btn-outline-primary btn-sm" data-pick-service="${appt.serviceId}">Volver a agendar</button>
                            `
                        }
                      </div>
                    </article>
                  `;
                })
                .join("")}
            </div>
          `
      }
    </div>
  `;
}

/* ---------- 6. CLÍNICA / CONTACTO (HU-06 + equipo de 4 especialistas HU-09) ---------- */
function renderClinicaView() {
  return `
    <div class="container">
      <div class="breadcrumb">
        <button type="button" data-go="inicio">Inicio</button>
        <span>&rsaquo;</span>
        <span class="current">Clínica y Contacto</span>
      </div>

      <div class="page-header">
        <div>
          <span class="eyebrow">INFORMACIÓN DE LA SEDE</span>
          <h1 class="page-title">Clínica DentaCita</h1>
          <p class="page-subtitle">Ubicación, horarios de atención, política de 12 horas y equipo médico.</p>
        </div>
        <button type="button" class="btn btn-primary" data-go="servicios">Agendar nueva cita</button>
      </div>

      <div class="clinic-grid">
        <div class="card">
          <h3 class="section-title" style="margin-bottom: 18px;">Datos de ubicación y contacto</h3>
          <div class="info-list">
            <div class="info-list-item">
              <span class="icon-badge icon-badge-blue">
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              </span>
              <div>
                <h4>Dirección</h4>
                <p>Clínica DentaCita (Clínica Centro), Av. Juan Pablo Duarte #45, Santiago de los Caballeros, República Dominicana.</p>
              </div>
            </div>

            <div class="info-list-item">
              <span class="icon-badge icon-badge-green">
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
              </span>
              <div>
                <h4>Horarios de atención</h4>
                <p>Lunes a Viernes: 8:00 AM – 6:00 PM<br/>Sábados y Domingos: Cerrado (solo urgencias programadas).</p>
              </div>
            </div>

            <div class="info-list-item">
              <span class="icon-badge icon-badge-blue">
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
              </span>
              <div>
                <h4>Teléfono de recepción y soporte</h4>
                <p><strong>${RECEPTION_PHONE}</strong> · atencion@dentacita.do</p>
              </div>
            </div>
          </div>
        </div>

        <div class="card">
          <h3 class="section-title" style="margin-bottom: 18px;">Indicaciones y política de citas</h3>
          <div class="info-list">
            <div class="info-list-item">
              <span class="icon-badge icon-badge-green">1</span>
              <div>
                <h4>Llega 10 minutos antes</h4>
                <p>Así podemos validar tu comprobante y prepararte sin demoras.</p>
              </div>
            </div>
            <div class="info-list-item">
              <span class="icon-badge icon-badge-blue">2</span>
              <div>
                <h4>Recordatorios y archivo .ics</h4>
                <p>Recibirás aviso 24 horas antes y puedes guardar cada consulta en Google Calendar o Apple Calendar.</p>
              </div>
            </div>
            <div class="info-list-item">
              <span class="icon-badge icon-badge-amber">12h</span>
              <div>
                <h4>Regla de 12 horas para cambios (RF-04)</h4>
                <p>Reprograma o cancela en línea hasta 12 h antes. Si faltan menos de 12 horas, llama directamente a recepción (${RECEPTION_PHONE}).</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <h3 class="section-title" style="margin-bottom: 14px;">Nuestro equipo de especialistas (${SPECIALISTS.length})</h3>
      <div class="team-grid">
        ${SPECIALISTS.map(
          sp => `
          <div class="card">
            <div class="doctor-row">
              <span class="avatar-circle">${escapeHtml(sp.initials)}</span>
              <div>
                <p class="doctor-name">${escapeHtml(sp.name)}</p>
                <p class="doctor-spec">${escapeHtml(sp.specialty)} · ${escapeHtml(sp.experience)}</p>
              </div>
            </div>
            <p class="doctor-note">${escapeHtml(sp.bio)}</p>
          </div>
        `
        ).join("")}
      </div>
    </div>
  `;
}

// ================= MODALES (CANCELAR / BLOQUEO 12H / RECORDATORIO 24H) =================
function openCancelModal(apptId) {
  const appt = appData.appointments.find(a => a.id === apptId);
  if (!appt) return;

  // RF-04: Bloqueo automático si faltan < 12 horas
  if (!canModifyWithin12hPolicy(appt)) {
    openPolicyBlockedModal(appt, "cancelar");
    return;
  }

  uiState.pendingCancelId = apptId;
  const content = document.getElementById("cancel-modal-content");
  content.innerHTML = `
    <div class="modal-icon-danger" aria-hidden="true">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
    </div>
    <h3 id="modal-title" class="modal-title">¿Cancelar esta cita?</h3>
    <p class="modal-text">
      Vas a cancelar <strong>${escapeHtml(appt.serviceName)}</strong> con ${escapeHtml(appt.dentist)} el ${formatShortCardDate(appt.date)} a las ${escapeHtml(appt.time)}.
      <br/><br/>Cumples con la anticipación mínima de 12 horas, por lo que el horario se liberará automáticamente en la agenda.
    </p>
    <div class="modal-actions">
      <button type="button" id="btn-modal-close" class="btn btn-outline-neutral">Mantener cita</button>
      <button type="button" id="btn-modal-confirm-cancel" class="btn btn-danger-solid">Sí, cancelar cita</button>
    </div>
  `;

  document.getElementById("cancel-modal").classList.remove("hidden");
  document.getElementById("btn-modal-close").addEventListener("click", closeCancelModal);
  document.getElementById("btn-modal-confirm-cancel").addEventListener("click", confirmCancelAppointment);
}

function openPolicyBlockedModal(appt, actionWord) {
  const hrsLeft = Math.max(0, getHoursUntilAppointment(appt));
  const content = document.getElementById("cancel-modal-content");
  content.innerHTML = `
    <div class="modal-icon-amber" aria-hidden="true">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
    </div>
    <h3 id="modal-title" class="modal-title">Acción bloqueada por política de 12 horas</h3>
    <p class="modal-text">
      No es posible <strong>${escapeHtml(actionWord)}</strong> en línea la cita <strong>${escapeHtml(appt.id)}</strong> (${escapeHtml(appt.serviceName)}), porque faltan aproximadamente <strong>${hrsLeft.toFixed(1)} horas</strong> y el límite mínimo permitido es de <strong>12 horas de anticipación</strong> (RF-04).
    </p>
    <div class="reception-call-box">
      <span style="font-size:0.8rem;color:var(--text-muted);">Comunícate directamente con recepción:</span>
      <strong>${RECEPTION_PHONE}</strong>
    </div>
    <div class="modal-actions">
      <button type="button" id="btn-modal-close" class="btn btn-outline-neutral">Entendido</button>
      <a href="tel:8095550148" class="btn btn-primary">Llamar a recepción</a>
    </div>
  `;
  document.getElementById("cancel-modal").classList.remove("hidden");
  document.getElementById("btn-modal-close").addEventListener("click", closeCancelModal);
}

function closeCancelModal() {
  uiState.pendingCancelId = null;
  document.getElementById("cancel-modal").classList.add("hidden");
}

function confirmCancelAppointment() {
  if (!uiState.pendingCancelId) return;
  const appt = appData.appointments.find(a => a.id === uiState.pendingCancelId);
  if (appt) {
    appt.status = "Cancelada";
    savePersistedState();
    showToast(`Cita ${appt.id} cancelada. El turno ${appt.time} de ${appt.dentist} quedó libre.`);
  }
  closeCancelModal();
  render();
}

function openReminderPreviewModal(apptId) {
  const appt =
    appData.appointments.find(a => a.id === apptId) ||
    (uiState.lastConfirmedAppt && uiState.lastConfirmedAppt.id === apptId ? uiState.lastConfirmedAppt : null);
  if (!appt) return;

  const remLabel = getReminderDateTimeLabel(appt.date, appt.time);
  const content = document.getElementById("reminder-modal-content");
  content.innerHTML = `
    <h3 id="reminder-modal-title" class="modal-title">Recordatorio automático programado (HU-08 / RF-02)</h3>
    <p class="modal-text" style="margin-bottom: 10px;">
      Envío programado exactamente <strong>24 horas antes</strong> de tu consulta:
    </p>
    <div class="email-preview-card">
      <p><strong>Para:</strong> ${escapeHtml(appData.patient.email)}</p>
      <p><strong>Fecha de envío:</strong> ${escapeHtml(remLabel)}</p>
      <p><strong>Asunto:</strong> Recordatorio de tu cita en DentaCita — ${escapeHtml(appt.serviceName)}</p>
      <hr style="border:none;border-top:1px solid var(--border-subtle);margin:10px 0;"/>
      <p>Hola <strong>${escapeHtml(appData.patient.firstName)}</strong>, te recordamos que mañana tienes tu consulta de <strong>${escapeHtml(appt.serviceName)}</strong> con <strong>${escapeHtml(appt.dentist)}</strong> el <strong>${formatLongDate(appt.date)}</strong> a las <strong>${escapeHtml(appt.time)}</strong>.</p>
      <p style="margin-bottom:0;">Ubicación: ${escapeHtml(appt.location)}. Si necesitas cambiar tu cita, recuerda hacerlo con al menos 12 horas de anticipación.</p>
    </div>
    <div class="modal-actions">
      <button type="button" id="btn-rem-download-ics" class="btn btn-green">Descargar .ics</button>
      <button type="button" id="btn-rem-close" class="btn btn-outline-neutral">Cerrar</button>
    </div>
  `;
  document.getElementById("reminder-modal").classList.remove("hidden");
  document.getElementById("btn-rem-close").addEventListener("click", closeReminderModal);
  document.getElementById("btn-rem-download-ics").addEventListener("click", () => {
    downloadAppointmentICS(appt.id);
  });
}

function closeReminderModal() {
  document.getElementById("reminder-modal").classList.add("hidden");
}

// ================= EVENT LISTENERS =================
function attachViewListeners() {
  document.querySelectorAll("[data-go]").forEach(btn => {
    btn.addEventListener("click", () => navigateTo(btn.dataset.go));
  });

  document.querySelectorAll("[data-pick-service]").forEach(btn => {
    btn.addEventListener("click", () => startBookingForService(btn.dataset.pickService));
  });

  document.querySelectorAll("[data-reschedule]").forEach(btn => {
    btn.addEventListener("click", () => startReschedule(btn.dataset.reschedule));
  });

  document.querySelectorAll("[data-cancel]").forEach(btn => {
    btn.addEventListener("click", () => openCancelModal(btn.dataset.cancel));
  });

  document.querySelectorAll("[data-download-ics]").forEach(btn => {
    btn.addEventListener("click", () => downloadAppointmentICS(btn.dataset.downloadIcs));
  });

  document.querySelectorAll("[data-preview-reminder]").forEach(btn => {
    btn.addEventListener("click", () => openReminderPreviewModal(btn.dataset.previewReminder));
  });

  // Filtros en Servicios
  const searchInput = document.getElementById("service-search-input");
  if (searchInput) {
    searchInput.addEventListener("input", e => {
      uiState.searchQuery = e.target.value;
      const pos = e.target.selectionStart;
      render();
      const refreshed = document.getElementById("service-search-input");
      if (refreshed) {
        refreshed.focus();
        refreshed.setSelectionRange(pos, pos);
      }
    });
  }

  document.querySelectorAll("[data-cat]").forEach(btn => {
    btn.addEventListener("click", () => {
      uiState.categoryFilter = btn.dataset.cat;
      render();
    });
  });

  const btnClearSearch = document.getElementById("btn-clear-search");
  if (btnClearSearch) {
    btnClearSearch.addEventListener("click", () => {
      uiState.searchQuery = "";
      uiState.categoryFilter = "Todos";
      render();
    });
  }

  // Selección de especialista (HU-09 / RF-03)
  document.querySelectorAll("[data-specialist]").forEach(btn => {
    btn.addEventListener("click", () => {
      uiState.selectedSpecialistId = btn.dataset.specialist;
      const free = queryFreeSlotsMeasured(uiState.selectedSpecialistId, uiState.selectedDate);
      uiState.selectedTime = free.length > 0 ? free[0] : null;
      render();
    });
  });

  // Calendario y Horarios
  const btnPrev = document.getElementById("btn-prev-month");
  const btnNext = document.getElementById("btn-next-month");
  if (btnPrev && btnNext) {
    btnPrev.addEventListener("click", () => {
      if (uiState.calendarMonth === 0) {
        uiState.calendarMonth = 11;
        uiState.calendarYear -= 1;
      } else {
        uiState.calendarMonth -= 1;
      }
      render();
    });
    btnNext.addEventListener("click", () => {
      if (uiState.calendarMonth === 11) {
        uiState.calendarMonth = 0;
        uiState.calendarYear += 1;
      } else {
        uiState.calendarMonth += 1;
      }
      render();
    });
  }

  document.querySelectorAll("[data-date]").forEach(btn => {
    btn.addEventListener("click", () => {
      uiState.selectedDate = btn.dataset.date;
      const free = queryFreeSlotsMeasured(uiState.selectedSpecialistId, uiState.selectedDate);
      uiState.selectedTime = free.length > 0 ? free[0] : null;
      render();
    });
  });

  document.querySelectorAll("[data-slot]").forEach(btn => {
    btn.addEventListener("click", () => {
      uiState.selectedTime = btn.dataset.slot;
      render();
    });
  });

  const btnJumpNext = document.getElementById("btn-jump-next-free");
  if (btnJumpNext) {
    btnJumpNext.addEventListener("click", () => {
      const targetIso = btnJumpNext.dataset.jumpDate;
      const d = parseISODate(targetIso);
      uiState.calendarYear = d.getFullYear();
      uiState.calendarMonth = d.getMonth();
      uiState.selectedDate = targetIso;
      const free = queryFreeSlotsMeasured(uiState.selectedSpecialistId, targetIso);
      uiState.selectedTime = free[0] || null;
      render();
    });
  }

  const btnContinue = document.getElementById("btn-continue-review");
  if (btnContinue) {
    btnContinue.addEventListener("click", () => {
      if (!uiState.selectedDate || !uiState.selectedTime) return;
      prepareReviewStep();
    });
  }

  // Validación en tiempo real en Paso 3 (HU-11 / RF-05)
  const bindLiveValidation = (inputId, fieldKey) => {
    const input = document.getElementById(inputId);
    if (!input) return;

    const updateInline = () => {
      uiState.formValues[fieldKey] = input.value;
      uiState.formTouched[fieldKey] = true;
      const err = validateField(fieldKey, input.value);
      const errEl = document.getElementById(`err-${fieldKey}`);
      input.classList.toggle("is-invalid", Boolean(err));
      input.classList.toggle("is-valid", !err);
      if (errEl) {
        errEl.className = err ? "field-error" : "field-ok";
        errEl.textContent = err
          ? err
          : fieldKey === "fullName"
          ? "Nombre válido"
          : fieldKey === "email"
          ? "Correo electrónico válido"
          : "Teléfono válido";
      }
      const submitBtn = document.getElementById("btn-request-otp");
      if (submitBtn) {
        submitBtn.disabled = !isBookingFormValid();
      }
    };

    input.addEventListener("input", updateInline);
    input.addEventListener("blur", updateInline);
  };

  bindLiveValidation("patient-name", "fullName");
  bindLiveValidation("patient-email", "email");
  bindLiveValidation("patient-phone", "phone");

  const notesInput = document.getElementById("patient-notes");
  if (notesInput) {
    notesInput.addEventListener("input", e => {
      uiState.formValues.notes = e.target.value;
    });
  }

  const form = document.getElementById("confirm-booking-form");
  if (form) {
    form.addEventListener("submit", e => {
      e.preventDefault();
      uiState.formTouched = { fullName: true, email: true, phone: true };
      if (!isBookingFormValid()) {
        render();
        showToast("Corrige los campos marcados en rojo antes de continuar.");
        return;
      }
      startOtpVerification("correo");
    });
  }

  // Controles OTP de 6 dígitos (HU-07 / RF-01 / RNF-02)
  const otpInput = document.getElementById("otp-code-input");
  if (otpInput) {
    otpInput.addEventListener("input", e => {
      const cleaned = e.target.value.replace(/\D/g, "").slice(0, 6);
      e.target.value = cleaned;
      uiState.otp.inputValue = cleaned;
      if (uiState.otp.error) {
        uiState.otp.error = "";
      }
    });
    otpInput.addEventListener("keydown", e => {
      if (e.key === "Enter") {
        e.preventDefault();
        verifyOtpAndFinalizeBooking();
      }
    });
  }

  const btnVerifyOtp = document.getElementById("btn-verify-otp");
  if (btnVerifyOtp) {
    btnVerifyOtp.addEventListener("click", verifyOtpAndFinalizeBooking);
  }

  const btnResendMail = document.getElementById("btn-resend-otp-mail");
  if (btnResendMail) {
    btnResendMail.addEventListener("click", () => startOtpVerification("correo"));
  }

  const btnResendSms = document.getElementById("btn-resend-otp-sms");
  if (btnResendSms) {
    btnResendSms.addEventListener("click", () => startOtpVerification("telefono"));
  }

  const btnSimExpire = document.getElementById("btn-sim-expire-otp");
  if (btnSimExpire) {
    btnSimExpire.addEventListener("click", simulateOtpExpiration);
  }

  // Pestañas de Mis Citas
  document.querySelectorAll("[data-tab]").forEach(btn => {
    btn.addEventListener("click", () => {
      uiState.appointmentsTab = btn.dataset.tab;
      render();
    });
  });
}

// ================= INICIALIZACIÓN GLOBAL =================
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-nav]").forEach(el => {
    el.addEventListener("click", e => {
      e.preventDefault();
      navigateTo(el.dataset.nav);
    });
  });

  document.getElementById("cancel-modal").addEventListener("click", e => {
    if (e.target.id === "cancel-modal") closeCancelModal();
  });

  document.getElementById("reminder-modal").addEventListener("click", e => {
    if (e.target.id === "reminder-modal") closeReminderModal();
  });

  document.getElementById("btn-reset-demo").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    resetOtpState();
    appData = getInitialData();
    uiState.selectedServiceId = "limpieza";
    uiState.selectedSpecialistId = "carolina";
    const freshDate = parseISODate(getDefaultFutureDateISO(3));
    uiState.calendarYear = freshDate.getFullYear();
    uiState.calendarMonth = freshDate.getMonth();
    uiState.selectedDate = toISODate(freshDate.getFullYear(), freshDate.getMonth(), freshDate.getDate());
    uiState.selectedTime = null;
    uiState.reschedulingId = null;
    renderSessionPill();
    showToast("Datos de prueba de Semana III restaurados.");
    navigateTo("inicio");
  });

  renderSessionPill();
  render();
});
