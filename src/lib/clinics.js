export function matchesClinic(entity, activeClinic) {
  if (!activeClinic || activeClinic === "all") return true;
  const list = Array.isArray(entity?.clinics)
    ? entity.clinics
    : entity?.clinic
      ? [entity.clinic]
      : [];
  return list.includes(activeClinic) || list.includes("both");
}

export function clinicsFor(entity, clinics = []) {
  const list = Array.isArray(entity?.clinics)
    ? entity.clinics
    : entity?.clinic
      ? [entity.clinic]
      : [];
  return clinics.filter((clinic) => list.includes(clinic.id));
}

export function clinicNames(entity, clinics = []) {
  const found = clinicsFor(entity, clinics);
  if (!found.length) return "";
  return found.map((clinic) => clinic.name).join(" · ");
}

export function clinicShortName(entity, clinics = []) {
  const found = clinicsFor(entity, clinics);
  if (!found.length) return "";
  return found.map((clinic) => clinic.name.replace("Семейная Практика", "СП")).join(" + ");
}

export function todayIso() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate()
  ).padStart(2, "0")}`;
}

export function dateFromIso(value) {
  if (!value) return null;
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatSlotDate(value, options = {}) {
  const date = dateFromIso(value);
  if (!date) return value || "";
  const weekday = options.short
    ? new Intl.DateTimeFormat("ru-RU", { weekday: "short" }).format(date)
    : new Intl.DateTimeFormat("ru-RU", { weekday: "long" }).format(date);
  const day = new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: options.short ? "short" : "long",
  }).format(date);
  return `${weekday.replace(".", "")}, ${day}`;
}

export function formatDateTime(value) {
  if (!value) return "";
  try {
    return new Intl.DateTimeFormat("ru-RU", {
      day: "2-digit",
      month: "long",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(value));
  } catch {
    return value;
  }
}

export function futureDoctorSlots(doctor) {
  const today = todayIso();
  return (doctor?.slots || [])
    .filter((slot) => !slot.booked && slot.date >= today && slot.time)
    .slice()
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
}

export function groupSlotsByDate(slots) {
  const map = new Map();
  for (const slot of slots) {
    if (!map.has(slot.date)) map.set(slot.date, []);
    map.get(slot.date).push(slot);
  }
  return Array.from(map.entries()).map(([date, items]) => ({ date, items }));
}
