/* =========================================================================
   DentaCita — Lógica de Aplicación (Semana II: MVP HU-01 a HU-06)
   Persistencia local en localStorage (sin backend ni BD todavía)
   ========================================================================= */

const STORAGE_KEY = "dentacita_semana2_state_v1";

// Catálogo de servicios odontológicos (HU-01 + servicios visibles en Figma)
const SERVICES = [
  {
    id: "limpieza",
    name: "Limpieza dental",
    category: "Preventivo",
    duration: "45 min",
    price: "RD$ 2,500",
    dentist: "Dra. Carolina Martínez",
    dentistSpecialty: "Odontología general",
    shortDesc: "Cuida tu sonrisa con una limpieza profesional.",
    fullDesc: "Eliminación de placa bacteriana, sarro superficial y pulido dental completo para mantener encías sanas.",
    icon: "sparkle",
    badgeClass: "icon-badge-blue"
  },
  {
    id: "revision",
    name: "Revisión general",
    category: "Preventivo",
    duration: "30 min",
    price: "RD$ 1,500",
    dentist: "Dra. Laura Méndez",
    dentistSpecialty: "Odontología general",
    shortDesc: "Prevención y diagnóstico para una boca sana.",
    fullDesc: "Evaluación integral de piezas dentales, encías y plan preventivo personalizado según tu historial.",
    icon: "stethoscope",
    badgeClass: "icon-badge-green"
  },
  {
    id: "ortodoncia",
    name: "Ortodoncia revisión",
    category: "Especialidad",
    duration: "45 min",
    price: "RD$ 3,000",
    dentist: "Dr. Andrés Valdez",
    dentistSpecialty: "Ortodoncia",
    shortDesc: "Control y ajuste de alineación dental.",
    fullDesc: "Seguimiento mensual de brackets o alineadores transparentes con ajuste de arcos y evaluación de progreso.",
    icon: "sparkle",
    badgeClass: "icon-badge-blue"
  },
  {
    id: "urgencia",
    name: "Urgencia dental",
    category: "Urgencia",
    duration: "30 min",
    price: "RD$ 2,800",
    dentist: "Dr. Andrés Valdez",
    dentistSpecialty: "Atención prioritaria",
    shortDesc: "Atención oportuna cuando más la necesitas.",
    fullDesc: "Evaluación rápida y alivio inmediato ante dolor agudo, inflamación, fractura dental o desprendimiento.",
    icon: "heart",
    badgeClass: "icon-badge-red"
  },
  {
    id: "blanqueamiento",
    name: "Blanqueamiento",
    category: "Estética",
    duration: "60 min",
    price: "RD$ 8,500",
    dentist: "Dra. Laura Méndez",
    dentistSpecialty: "Estética dental",
    shortDesc: "Aclara el tono de tu sonrisa de forma segura.",
    fullDesc: "Sesión clínica de blanqueamiento supervisado con protección gingival para resultados uniformes.",
    icon: "sparkle",
    badgeClass: "icon-badge-purple"
  }
];

const MORNING_SLOTS = ["8:00 AM", "9:00 AM", "10:30 AM", "11:30 AM"];
const AFTERNOON_SLOTS = ["2:00 PM", "3:30 PM"];
const ALL_SLOTS = [...MORNING_SLOTS, ...AFTERNOON_SLOTS];

// Turnos ocupados por otros pacientes (para probar bloqueo automático de HU-02)
// Incluye el 11:30 AM del 24 nov (como en Figma) y el 26 nov completamente lleno
const EXTERNAL_BUSY_SLOTS = {
  "2026-11-20": ["8:00 AM", "2:00 PM"],
  "2026-11-23": ["9:00 AM"],
  "2026-11-24": ["11:30 AM"],
  "2026-11-25": ["8:00 AM", "10:30 AM"],
  "2026-11-26": ["8:00 AM", "9:00 AM", "10:30 AM", "11:30 AM", "2:00 PM", "3:30 PM"], // Día sin cupos (HU-02)
  "2026-11-27": ["3:30 PM"],
  "2026-12-08": ["9:00 AM"]
};

const MIN_BOOKABLE_DATE = "2026-11-20";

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

function getInitialData() {
  return {
    patient: {
      firstName: "Sofía",
      fullName: "Sofía Martínez",
      email: "sofia.martinez@correo.com",
      phone: "809-555-0192"
    },
    appointments: [
      {
        id: "#DC-2048",
        serviceId: "limpieza",
        serviceName: "Limpieza dental",
        duration: "45 min",
        price: "RD$ 2,500",
        date: "2026-11-24",
        time: "10:30 AM",
        dentist: "Dra. Carolina Martínez",
        dentistSpecialty: "Odontología general",
        location: "Clínica DentaCita, Santiago de los Caballeros",
        shortLocation: "Clínica Centro",
        status: "Confirmada",
        notes: ""
      },
      {
        id: "#DC-2049",
        serviceId: "ortodoncia",
        serviceName: "Ortodoncia revisión",
        duration: "45 min",
        price: "RD$ 3,000",
        date: "2026-12-08",
        time: "3:30 PM",
        dentist: "Dr. Andrés Valdez",
        dentistSpecialty: "Ortodoncia",
        location: "Clínica DentaCita, Santiago de los Caballeros",
        shortLocation: "Clínica Centro",
        status: "Confirmada",
        notes: ""
      },
      {
        id: "#DC-2050",
        serviceId: "blanqueamiento",
        serviceName: "Blanqueamiento",
        duration: "60 min",
        price: "RD$ 8,500",
        date: "2027-01-15",
        time: "9:00 AM",
        dentist: "Dra. Laura Méndez",
        dentistSpecialty: "Estética dental",
        location: "Clínica DentaCita, Santiago de los Caballeros",
        shortLocation: "Clínica Centro",
        status: "Confirmada",
        notes: ""
      },
      {
        id: "#DC-1982",
        serviceId: "revision",
        serviceName: "Revisión general",
        duration: "30 min",
        price: "RD$ 1,500",
        date: "2026-08-14",
        time: "9:00 AM",
        dentist: "Dra. Laura Méndez",
        dentistSpecialty: "Odontología general",
        location: "Clínica DentaCita, Santiago de los Caballeros",
        shortLocation: "Clínica Centro",
        status: "Completada",
        notes: "Control semestral sin novedades."
      },
      {
        id: "#DC-1840",
        serviceId: "limpieza",
        serviceName: "Limpieza dental",
        duration: "45 min",
        price: "RD$ 2,500",
        date: "2026-03-18",
        time: "10:30 AM",
        dentist: "Dra. Laura Méndez",
        dentistSpecialty: "Odontología general",
        location: "Clínica DentaCita, Santiago de los Caballeros",
        shortLocation: "Clínica Centro",
        status: "Completada",
        notes: ""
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
    return parsed;
  } catch {
    return getInitialData();
  }
}

function savePersistedState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
}

let appData = loadPersistedState();

// Estado de navegación y flujo (Wizard)
const uiState = {
  view: "inicio", // inicio | servicios | calendario | resumen | confirmacion | mis-citas | clinica
  searchQuery: "",
  categoryFilter: "Todos",
  appointmentsTab: "proximas", // proximas | pasadas
  calendarYear: 2026,
  calendarMonth: 10, // 0-indexed -> 10 = Noviembre 2026 (como en Figma)
  selectedServiceId: "limpieza",
  selectedDate: "2026-11-24",
  selectedTime: null,
  reschedulingId: null,
  lastConfirmedAppt: null,
  wasReschedule: false,
  pendingCancelId: null
};

// ================= UTILIDADES DE FECHA E ICONOS =================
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

// ================= LOGICA DE DISPONIBILIDAD (HU-02) =================
function isWeekdayBookable(iso) {
  if (iso < MIN_BOOKABLE_DATE) return false;
  const d = parseISODate(iso);
  const dow = d.getDay();
  return dow !== 0 && dow !== 6; // Lunes a Viernes
}

function getOccupiedSlotsForDate(iso) {
  const occupied = new Set(EXTERNAL_BUSY_SLOTS[iso] || []);
  appData.appointments.forEach(appt => {
    if (appt.status === "Confirmada" && appt.date === iso) {
      // Si el usuario está reprogramando esta misma cita, no bloquear su propio horario actual
      if (uiState.reschedulingId && appt.id === uiState.reschedulingId) return;
      occupied.add(appt.time);
    }
  });
  return occupied;
}

function getFreeSlotsForDate(iso) {
  if (!isWeekdayBookable(iso)) return [];
  const occupied = getOccupiedSlotsForDate(iso);
  return ALL_SLOTS.filter(slot => !occupied.has(slot));
}

function findNextAvailableDate(fromIso) {
  const start = parseISODate(fromIso);
  for (let offset = 1; offset <= 60; offset++) {
    const candidate = new Date(start.getFullYear(), start.getMonth(), start.getDate() + offset);
    const iso = toISODate(candidate.getFullYear(), candidate.getMonth(), candidate.getDate());
    if (getFreeSlotsForDate(iso).length > 0) {
      return iso;
    }
  }
  return null;
}

function getUpcomingAppointments() {
  return appData.appointments
    .filter(a => a.status === "Confirmada")
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
}

function getPastAppointments() {
  return appData.appointments
    .filter(a => a.status !== "Confirmada")
    .sort((a, b) => b.date.localeCompare(a.date));
}

function countAppointmentsIn2026() {
  return appData.appointments.filter(
    a => a.date.startsWith("2026-") && a.status !== "Cancelada"
  ).length;
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.remove("hidden");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toast.classList.add("hidden");
  }, 3400);
}

// ================= NAVEGACIÓN =================
function navigateTo(view) {
  uiState.view = view;
  if (view !== "calendario" && view !== "resumen") {
    uiState.reschedulingId = null;
  }
  updateNavActiveState();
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

function startBookingForService(serviceId) {
  uiState.reschedulingId = null;
  uiState.selectedServiceId = serviceId;
  // Seleccionar una fecha válida con turnos disponibles (por defecto 24 nov 2026)
  if (!isWeekdayBookable(uiState.selectedDate)) {
    uiState.selectedDate = "2026-11-24";
  }
  const free = getFreeSlotsForDate(uiState.selectedDate);
  uiState.selectedTime = free.length > 0 ? free[0] : null;
  const d = parseISODate(uiState.selectedDate);
  uiState.calendarYear = d.getFullYear();
  uiState.calendarMonth = d.getMonth();
  navigateTo("calendario");
}

function startReschedule(apptId) {
  const appt = appData.appointments.find(a => a.id === apptId);
  if (!appt) return;
  uiState.reschedulingId = appt.id;
  uiState.selectedServiceId = appt.serviceId;
  uiState.selectedDate = appt.date;
  uiState.selectedTime = appt.time;
  const d = parseISODate(appt.date);
  uiState.calendarYear = d.getFullYear();
  uiState.calendarMonth = d.getMonth();
  navigateTo("calendario");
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
  attachViewListeners();
}

/* ---------- 1. INICIO (HU-04 — fiel a Figma) ---------- */
function renderHomeView() {
  const upcoming = getUpcomingAppointments();
  const nextAppt = upcoming[0] || null;
  const yearlyCount = countAppointmentsIn2026();
  const progressPct = Math.min(100, Math.round((yearlyCount / 6) * 100));

  const nextCardHtml = nextAppt
    ? (() => {
        const box = getMonthDayBox(nextAppt.date);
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

            <div class="appt-actions-row">
              <button type="button" class="btn btn-primary" data-reschedule="${nextAppt.id}">Reprogramar cita</button>
              <button type="button" class="btn btn-outline-danger" data-cancel="${nextAppt.id}">Cancelar cita</button>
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
        <p>Elige un tratamiento y reserva tu próximo control dental en menos de un minuto.</p>
        <button type="button" class="btn btn-primary" data-go="servicios">Agendar nueva cita</button>
      </div>
    `;

  const doctorName = nextAppt ? nextAppt.dentist : "Dra. Laura Méndez";
  const doctorSpec = nextAppt ? nextAppt.dentistSpecialty : "Odontología general";
  const quickServices = [
    getServiceById("limpieza"),
    getServiceById("revision"),
    getServiceById("urgencia")
  ];

  return `
    <div class="container">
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
        <button type="button" class="link-action" data-go="mis-citas">Ver todas</button>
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
            <p class="doctor-note">Tu odontóloga de confianza para esta cita.</p>
          </div>
        </div>
      </div>

      <div class="section-header">
        <div>
          <h2 class="section-title">Servicios para ti</h2>
          <p class="section-subtitle">Elige el cuidado que necesitas.</p>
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
            <p>Resuelve tus dudas con nuestro equipo de atención.</p>
          </div>
        </div>
        <button type="button" class="btn btn-outline-primary" data-go="clinica">Hablar con soporte</button>
      </div>
    </div>
  `;
}

/* ---------- 2. CATALOGO DE SERVICIOS (HU-01 — Paso 1 del Wizard) ---------- */
function renderServiciosView() {
  const categories = ["Todos", "Preventivo", "Especialidad", "Urgencia", "Estética"];
  const q = uiState.searchQuery.trim().toLowerCase();

  const filtered = SERVICES.filter(s => {
    const matchesCat = uiState.categoryFilter === "Todos" || s.category === uiState.categoryFilter;
    const matchesQ =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.fullDesc.toLowerCase().includes(q) ||
      s.dentist.toLowerCase().includes(q);
    return matchesCat && matchesQ;
  });

  return `
    <div class="container">
      <div class="breadcrumb">
        <button type="button" data-go="inicio">Inicio</button>
        <span>&rsaquo;</span>
        <span class="current">Servicios</span>
      </div>

      <div class="page-header">
        <div>
          <span class="eyebrow">PASO 1 DE 3 · CATÁLOGO DE TRATAMIENTOS</span>
          <h1 class="page-title">Servicios dentales</h1>
          <p class="page-subtitle">Consulta duración estimada y precio referencial para elegir tu tratamiento.</p>
        </div>
      </div>

      <div class="filter-bar">
        <div class="search-box">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
          <input
            type="text"
            id="service-search-input"
            class="search-input"
            placeholder="Buscar limpieza, ortodoncia, urgencia..."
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
                .map(
                  s => `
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
                        ${escapeHtml(s.dentist)}
                      </span>
                    </div>

                    <button type="button" class="btn btn-primary btn-block" data-pick-service="${s.id}">
                      Elegir fecha y hora &rsaquo;
                    </button>
                  </article>
                `
                )
                .join("")}
            </div>
          `
      }
    </div>
  `;
}

/* ---------- 3. CALENDARIO Y HORARIO (HU-02 — Paso 2 del Wizard, fiel a Figma) ---------- */
function renderCalendarioView() {
  const service = getServiceById(uiState.selectedServiceId);
  const year = uiState.calendarYear;
  const month = uiState.calendarMonth;

  const firstDayOfMonth = new Date(year, month, 1);
  // Lunes = 0 ... Domingo = 6
  const startOffset = (firstDayOfMonth.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  let dayCellsHtml = "";
  for (let i = 0; i < startOffset; i++) {
    dayCellsHtml += `<span></span>`;
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const iso = toISODate(year, month, day);
    const bookable = isWeekdayBookable(iso);
    const freeSlots = getFreeSlotsForDate(iso);
    const isFull = bookable && freeSlots.length === 0;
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
        <button type="button" class="cal-day ${isSelected ? "selected" : ""}" data-date="${iso}" title="${freeSlots.length} turnos disponibles">
          <span>${day}</span>
          <span class="cal-dot avail"></span>
        </button>
      `;
    }
  }

  const occupiedSet = getOccupiedSlotsForDate(uiState.selectedDate);
  const freeSlotsForSelected = getFreeSlotsForDate(uiState.selectedDate);
  const nextFreeIso = freeSlotsForSelected.length === 0 ? findNextAvailableDate(uiState.selectedDate) : null;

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
        <span class="current">Calendario y Horario</span>
      </div>

      ${
        rescheduleAppt
          ? `
            <div class="reschedule-banner">
              <span>
                <strong>Reprogramando cita ${escapeHtml(rescheduleAppt.id)}:</strong>
                ${escapeHtml(rescheduleAppt.serviceName)} (actualmente ${formatShortCardDate(rescheduleAppt.date)} · ${escapeHtml(rescheduleAppt.time)}).
              </span>
              <button type="button" class="link-action" data-go="mis-citas">Cancelar cambio</button>
            </div>
          `
          : ""
      }

      <div class="page-header">
        <div>
          <span class="eyebrow">PASO 2 DE 3 · AGENDA TU VISITA</span>
          <h1 class="page-title">Elige la fecha y hora</h1>
          <p class="page-subtitle">Selecciona el momento que mejor se adapte a ti.</p>
        </div>
      </div>

      <div class="calendar-layout">
        <!-- Calendario mensual -->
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
            <span class="legend-item"><span class="legend-dot avail"></span>Disponible</span>
            <span class="legend-item"><span class="legend-dot full"></span>Sin turnos</span>
            <span class="legend-item"><span class="legend-dot unavail"></span>No disponible</span>
          </div>
        </div>

        <!-- Columna derecha: Servicio elegido + Horarios -->
        <div class="calendar-side">
          <div class="card">
            <div class="chosen-service-head">
              <span class="chosen-service-label">SERVICIO ELEGIDO</span>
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
                  <span>${escapeHtml(service.dentist)}</span>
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
                    <p>Todos los bloques de este día ya están reservados. Elige otra fecha libre para continuar.</p>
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
              Continuar &rsaquo;
            </button>
            <p class="continue-hint"><span>&check;</span> Podrás revisar los detalles antes de confirmar</p>
          </div>
        </div>
      </div>
    </div>
  `;
}

/* ---------- 4A. RESUMEN Y NOTAS OPCIONALES (HU-03 — Paso 3 del Wizard) ---------- */
function renderResumenView() {
  const service = getServiceById(uiState.selectedServiceId);
  const existingAppt = uiState.reschedulingId
    ? appData.appointments.find(a => a.id === uiState.reschedulingId)
    : null;

  return `
    <div class="container">
      <div class="breadcrumb">
        <button type="button" data-go="inicio">Inicio</button>
        <span>&rsaquo;</span>
        <button type="button" data-go="servicios">Servicios</button>
        <span>&rsaquo;</span>
        <button type="button" data-go="calendario">Calendario y Horario</button>
        <span>&rsaquo;</span>
        <span class="current">Confirmar reserva</span>
      </div>

      <div class="page-header">
        <div>
          <span class="eyebrow">PASO 3 DE 3 · VERIFICACIÓN FINAL</span>
          <h1 class="page-title">${existingAppt ? "Confirma tu reprogramación" : "Revisa y confirma tu cita"}</h1>
          <p class="page-subtitle">Verifica tus datos de contacto y añade una nota de síntomas si lo deseas.</p>
        </div>
      </div>

      <div class="review-layout">
        <form id="confirm-booking-form" class="card">
          <h3 class="section-title" style="margin-bottom: 16px;">Datos del paciente y notas</h3>

          <div class="form-group">
            <label for="patient-name" class="form-label">Nombre completo</label>
            <input type="text" id="patient-name" class="form-control" required value="${escapeHtml(appData.patient.fullName)}" />
          </div>

          <div class="form-group">
            <label for="patient-email" class="form-label">Correo electrónico</label>
            <input type="email" id="patient-email" class="form-control" required value="${escapeHtml(appData.patient.email)}" />
          </div>

          <div class="form-group">
            <label for="patient-phone" class="form-label">Teléfono de contacto</label>
            <input type="tel" id="patient-phone" class="form-control" required value="${escapeHtml(appData.patient.phone)}" />
          </div>

          <div class="form-group">
            <label for="patient-notes" class="form-label">
              Notas o síntomas <span class="optional">(opcional)</span>
            </label>
            <textarea
              id="patient-notes"
              class="form-control"
              placeholder="Ej. Sensibilidad al frío en muela inferior derecha o alergia a algún medicamento..."
            >${escapeHtml(existingAppt ? existingAppt.notes : "")}</textarea>
          </div>

          <div style="display: flex; gap: 12px; margin-top: 20px;">
            <button type="button" class="btn btn-outline-neutral" data-go="calendario">Volver</button>
            <button type="submit" class="btn btn-primary" style="flex: 1;">
              ${existingAppt ? "Confirmar nueva fecha" : "Confirmar cita"}
            </button>
          </div>
        </form>

        <div class="card">
          <h3 class="section-title" style="margin-bottom: 12px;">Resumen de la consulta</h3>
          <div class="confirm-summary-box" style="margin-bottom: 0;">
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
                <span class="summary-row-label">Odontólogo</span>
                <span class="summary-row-value">${escapeHtml(service.dentist)}</span>
              </div>
            </div>
            <div class="summary-row">
              <span class="icon-badge icon-badge-blue">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              </span>
              <div>
                <span class="summary-row-label">Dirección</span>
                <span class="summary-row-value">Clínica DentaCita, Santiago de los Caballeros</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

/* ---------- 4B. PANTALLA DE ÉXITO / COMPROBANTE (fiel a Figma) ---------- */
function renderConfirmacionView() {
  const appt = uiState.lastConfirmedAppt;
  if (!appt) {
    return renderHomeView();
  }
  const service = getServiceById(appt.serviceId);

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
        <p class="confirm-subtitle">Te enviaremos un recordatorio por correo · Comprobante <strong>${escapeHtml(appt.id)}</strong></p>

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
              <span class="summary-row-value">${escapeHtml(appt.time)}</span>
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

        <div class="confirm-actions">
          <button type="button" class="btn btn-primary" data-go="mis-citas">Ver Mis Citas</button>
          <button type="button" class="btn btn-outline-primary" data-go="inicio">Volver al inicio</button>
        </div>
      </div>
    </div>
  `;
}

/* ---------- 5. MIS CITAS (HU-05 y HU-06 — fiel a Figma) ---------- */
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
          <p class="page-subtitle">Consulta y administra tus próximas visitas.</p>
        </div>
        <button type="button" class="btn btn-primary" data-go="servicios">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
          Agendar nueva cita
        </button>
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
                  return `
                    <article class="appointment-card">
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
                        <span class="avatar-circle" style="width:34px;height:34px;" aria-hidden="true">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>
                        </span>
                        <div>
                          <span class="appt-card-doc-label">Odontólogo</span>
                          <span class="appt-card-doc-name">${escapeHtml(appt.dentist)}</span>
                        </div>
                      </div>

                      ${appt.notes ? `<div class="appt-card-note"><strong>Nota:</strong> ${escapeHtml(appt.notes)}</div>` : ""}

                      <div class="appt-card-footer">
                        ${
                          appt.status === "Confirmada"
                            ? `
                              <button type="button" class="btn btn-outline-primary btn-sm" data-reschedule="${appt.id}">Reprogramar</button>
                              <button type="button" class="btn btn-text-danger btn-sm" data-cancel="${appt.id}">Cancelar</button>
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

/* ---------- 6. CLÍNICA / CONTACTO (HU-06) ---------- */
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
          <p class="page-subtitle">Ubicación, horarios de atención e indicaciones para tu visita.</p>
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
                <p>(809) 555-0148 · atencion@dentacita.do</p>
              </div>
            </div>
          </div>
        </div>

        <div class="card">
          <h3 class="section-title" style="margin-bottom: 18px;">Indicaciones antes de asistir</h3>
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
                <h4>Estacionamiento gratuito</h4>
                <p>Contamos con parqueo privado para pacientes en la entrada lateral.</p>
              </div>
            </div>
            <div class="info-list-item">
              <span class="icon-badge icon-badge-red">3</span>
              <div>
                <h4>Cambios o cancelaciones</h4>
                <p>Puedes reprogramar o cancelar directamente desde "Mis Citas" para liberar tu espacio a tiempo.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <h3 class="section-title" style="margin-bottom: 14px;">Nuestro equipo de odontólogos</h3>
      <div class="team-grid">
        <div class="card">
          <div class="doctor-row" style="border-bottom: none; margin-bottom: 0; padding-bottom: 0;">
            <span class="avatar-circle">CM</span>
            <div>
              <p class="doctor-name">Dra. Carolina Martínez</p>
              <p class="doctor-spec">Odontología general y profilaxis</p>
            </div>
          </div>
        </div>
        <div class="card">
          <div class="doctor-row" style="border-bottom: none; margin-bottom: 0; padding-bottom: 0;">
            <span class="avatar-circle">LM</span>
            <div>
              <p class="doctor-name">Dra. Laura Méndez</p>
              <p class="doctor-spec">Odontología general y estética</p>
            </div>
          </div>
        </div>
        <div class="card">
          <div class="doctor-row" style="border-bottom: none; margin-bottom: 0; padding-bottom: 0;">
            <span class="avatar-circle">AV</span>
            <div>
              <p class="doctor-name">Dr. Andrés Valdez</p>
              <p class="doctor-spec">Ortodoncia y atención de urgencias</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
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

  // Filtros en Servicios (HU-01)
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

  // Calendario y Horarios (HU-02)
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
      const free = getFreeSlotsForDate(uiState.selectedDate);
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
      const free = getFreeSlotsForDate(targetIso);
      uiState.selectedTime = free[0] || null;
      render();
    });
  }

  const btnContinue = document.getElementById("btn-continue-review");
  if (btnContinue) {
    btnContinue.addEventListener("click", () => {
      if (!uiState.selectedDate || !uiState.selectedTime) return;
      navigateTo("resumen");
    });
  }

  // Formulario de confirmación (HU-03)
  const form = document.getElementById("confirm-booking-form");
  if (form) {
    form.addEventListener("submit", e => {
      e.preventDefault();
      const fullName = document.getElementById("patient-name").value.trim();
      const email = document.getElementById("patient-email").value.trim();
      const phone = document.getElementById("patient-phone").value.trim();
      const notes = document.getElementById("patient-notes").value.trim();

      if (!fullName || !email || !phone) {
        showToast("Por favor completa tus datos de contacto para confirmar.");
        return;
      }

      // Actualizar datos del paciente
      appData.patient.fullName = fullName;
      appData.patient.firstName = fullName.split(" ")[0] || "Sofía";
      appData.patient.email = email;
      appData.patient.phone = phone;

      const service = getServiceById(uiState.selectedServiceId);

      if (uiState.reschedulingId) {
        const appt = appData.appointments.find(a => a.id === uiState.reschedulingId);
        if (appt) {
          appt.date = uiState.selectedDate;
          appt.time = uiState.selectedTime;
          appt.notes = notes;
          uiState.lastConfirmedAppt = { ...appt };
          uiState.wasReschedule = true;
        }
        uiState.reschedulingId = null;
        savePersistedState();
        showToast("Cita reprogramada y turno anterior liberado.");
        navigateTo("confirmacion");
      } else {
        const newCode = `#DC-${Math.floor(2051 + Math.random() * 7900)}`;
        const newAppt = {
          id: newCode,
          serviceId: service.id,
          serviceName: service.name,
          duration: service.duration,
          price: service.price,
          date: uiState.selectedDate,
          time: uiState.selectedTime,
          dentist: service.dentist,
          dentistSpecialty: service.dentistSpecialty,
          location: "Clínica DentaCita, Santiago de los Caballeros",
          shortLocation: "Clínica Centro",
          status: "Confirmada",
          notes
        };
        appData.appointments.push(newAppt);
        uiState.lastConfirmedAppt = newAppt;
        uiState.wasReschedule = false;
        savePersistedState();
        showToast(`Cita ${newCode} confirmada y turno bloqueado en agenda.`);
        navigateTo("confirmacion");
      }
    });
  }

  // Pestañas de Mis Citas (HU-05 y HU-06)
  document.querySelectorAll("[data-tab]").forEach(btn => {
    btn.addEventListener("click", () => {
      uiState.appointmentsTab = btn.dataset.tab;
      render();
    });
  });
}

// ================= MODAL DE CANCELACIÓN (HU-05) =================
function openCancelModal(apptId) {
  const appt = appData.appointments.find(a => a.id === apptId);
  if (!appt) return;
  uiState.pendingCancelId = apptId;
  const desc = document.getElementById("modal-description");
  desc.textContent = `Vas a cancelar "${appt.serviceName}" del ${formatShortCardDate(appt.date)} a las ${appt.time}. El horario volverá a quedar libre en la agenda.`;
  document.getElementById("cancel-modal").classList.remove("hidden");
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
    showToast(`Cita ${appt.id} cancelada. El horario ${appt.time} volvió a quedar disponible.`);
  }
  closeCancelModal();
  render();
}

// ================= INICIALIZACIÓN GLOBAL =================
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-nav]").forEach(el => {
    el.addEventListener("click", e => {
      e.preventDefault();
      navigateTo(el.dataset.nav);
    });
  });

  document.getElementById("btn-modal-keep").addEventListener("click", closeCancelModal);
  document.getElementById("btn-modal-confirm-cancel").addEventListener("click", confirmCancelAppointment);
  document.getElementById("cancel-modal").addEventListener("click", e => {
    if (e.target.id === "cancel-modal") closeCancelModal();
  });

  document.getElementById("btn-reset-demo").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    appData = getInitialData();
    uiState.selectedServiceId = "limpieza";
    uiState.selectedDate = "2026-11-24";
    uiState.selectedTime = null;
    uiState.reschedulingId = null;
    showToast("Datos de prueba restaurados al estado inicial.");
    navigateTo("inicio");
  });

  render();
});
