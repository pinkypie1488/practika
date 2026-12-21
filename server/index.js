import express from "express";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  LIMITS,
  ValidationError,
  cleanText,
  isSafeJson,
  isIsoDate,
  isTime,
  validateContentShape,
  validateName,
  validatePhone,
  validateText,
} from "../shared/validation.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const ENV_FILE = path.join(ROOT, ".env");

if (typeof process.loadEnvFile === "function" && fs.existsSync(ENV_FILE)) {
  process.loadEnvFile(ENV_FILE);
}

const DATA_DIR = path.join(ROOT, "data");
const CONTENT_FILE = path.join(DATA_DIR, "content.json");
const DEFAULT_FILE = path.join(DATA_DIR, "default-content.json");
const REQUESTS_FILE = path.join(DATA_DIR, "requests.json");
const APPOINTMENTS_FILE = path.join(DATA_DIR, "appointments.json");
const CHAT_FILE = path.join(DATA_DIR, "chat.json");
const DIST_DIR = path.join(ROOT, "dist");
const PORT = Number(process.env.PORT) || 3001;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";
const USING_DEFAULT_PASSWORD = !process.env.ADMIN_PASSWORD;
const SESSION_TTL = 12 * 60 * 60 * 1000;
const MAX_SESSIONS = 200;
const MAX_APPOINTMENTS = 5000;
const MAX_REQUESTS = 5000;
const MAX_CHAT_THREADS = 500;
const MAX_CHAT_MESSAGES = 500;

fs.mkdirSync(DATA_DIR, { recursive: true });

const sessions = new Map();

/* ---------- Files ---------- */

function readJson(file, fallback) {
  if (!fs.existsSync(file)) return fallback;
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return fallback;
  }
}

function writeJson(file, data) {
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmp, file);
}

function ensureContentFile() {
  if (!fs.existsSync(CONTENT_FILE)) {
    fs.copyFileSync(DEFAULT_FILE, CONTENT_FILE);
  }
}

function readContent() {
  ensureContentFile();
  return JSON.parse(fs.readFileSync(CONTENT_FILE, "utf8"));
}

function readRequests() {
  const value = readJson(REQUESTS_FILE, []);
  return Array.isArray(value) ? value : [];
}

function readAppointments() {
  const value = readJson(APPOINTMENTS_FILE, []);
  return Array.isArray(value) ? value : [];
}

function readChat() {
  const value = readJson(CHAT_FILE, { threads: [] });
  if (Array.isArray(value)) return { threads: value };
  if (!Array.isArray(value.threads)) return { threads: [] };
  return value;
}

/* ---------- Content shape ---------- */

function pad(number) {
  return String(number).padStart(2, "0");
}

function isoDate(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function todayIso() {
  return isoDate(new Date());
}

function uniqueId(prefix) {
  return `${prefix}-${crypto.randomUUID()}`;
}

function makeRollingSlots(doctor, content, count = 8) {
  const clinicId =
    doctor.clinics?.[0] || content.site?.clinics?.[0]?.id || "psi";
  const times = ["10:00", "12:30", "16:00"];
  const dates = [];
  const cursor = new Date();
  cursor.setHours(12, 0, 0, 0);
  while (dates.length < count) {
    cursor.setDate(cursor.getDate() + 1);
    if (cursor.getDay() === 0) continue;
    dates.push(isoDate(cursor));
  }
  return dates.flatMap((date, dateIndex) =>
    times.slice(0, dateIndex % 2 === 0 ? 3 : 2).map((time) => ({
      id: uniqueId("slot"),
      date,
      time,
      clinicId,
      duration: 60,
      price: doctor.price || "",
      booked: false,
      note: "",
    }))
  );
}

function hasFutureFreeSlot(doctor) {
  const today = isoDate(new Date());
  return (doctor.slots || []).some(
    (slot) => slot.date >= today && slot.booked !== true
  );
}

function normalizeContent(content) {
  if (!content || typeof content !== "object" || !content.site) {
    throw new Error("Некорректная структура контента");
  }
  const defaults = readJson(DEFAULT_FILE, {});
  const next = {
    ...defaults,
    ...content,
    site: {
      ...(defaults.site || {}),
      ...content.site,
      clinics:
        Array.isArray(content.site.clinics) && content.site.clinics.length
          ? content.site.clinics
          : defaults.site?.clinics || [],
    },
  };

  next.directions = {
    ...(defaults.directions || {}),
    ...(content.directions || {}),
    items: (content.directions?.items || defaults.directions?.items || []).map(
      (direction) => ({ ...direction, clinic: direction.clinic || "psi" })
    ),
  };

  const doctors = content.doctors?.items || defaults.doctors?.items || [];
  next.doctors = {
    ...(defaults.doctors || {}),
    ...(content.doctors || {}),
    items: doctors.map((doctor, index) => {
      const normalized = {
        ...doctor,
        id: doctor.id || uniqueId(`doctor`),
        clinics:
          Array.isArray(doctor.clinics) && doctor.clinics.length
            ? doctor.clinics
            : ["psi"],
        tags: Array.isArray(doctor.tags) ? doctor.tags : [],
        specializations: Array.isArray(doctor.specializations)
          ? doctor.specializations
          : [],
        locations: Array.isArray(doctor.locations) ? doctor.locations : [],
        slots: Array.isArray(doctor.slots) ? doctor.slots : [],
      };
      if (!normalized.slots.length) {
        normalized.slots = makeRollingSlots(normalized, next, 6);
      }
      normalized.slots = normalized.slots.map((slot, slotIndex) => ({
        id:
          slot.id ||
          `${normalized.id}-${slot.date || "date"}-${String(slot.time || slotIndex).replace(":", "")}`,
        date: slot.date || "",
        time: slot.time || "",
        clinicId: slot.clinicId || normalized.clinics[0],
        duration: Number(slot.duration) || 60,
        price: slot.price || normalized.price || "",
        booked: slot.booked === true,
        bookedAt: slot.bookedAt || "",
        note: slot.note || "",
      }));
      return normalized;
    }),
  };

  const defaultSections = defaults.layout?.sections || [];
  const sourceSections = Array.isArray(content.layout?.sections)
    ? content.layout.sections
    : [];
  next.layout = {
    sections: defaultSections.map((section, index) => {
      const found = sourceSections.find((item) => item.id === section.id);
      return {
        id: section.id,
        label: section.label || found?.label || section.id,
        enabled: found ? found.enabled !== false : section.enabled !== false,
        order: typeof found?.order === "number" ? found.order : index,
      };
    }),
  };
  if (sourceSections.length) {
    const known = new Set(next.layout.sections.map((section) => section.id));
    for (const section of sourceSections) {
      if (!known.has(section.id)) next.layout.sections.push(section);
    }
  }

  next.customSections = Array.isArray(content.customSections)
    ? content.customSections
    : [];
  next.booking = { ...(defaults.booking || {}), ...(content.booking || {}) };
  next.chat = { ...(defaults.chat || {}), ...(content.chat || {}) };
  return next;
}

function withRollingSlots(content) {
  let changed = false;
  for (const doctor of content.doctors?.items || []) {
    if (!hasFutureFreeSlot(doctor)) {
      doctor.slots = [...(doctor.slots || []), ...makeRollingSlots(doctor, content)];
      changed = true;
    }
  }
  return changed;
}

function publicContent() {
  const content = normalizeContent(readContent());
  if (withRollingSlots(content)) {
    writeJson(CONTENT_FILE, content);
  }
  return content;
}

function doctorAndSlot(content, doctorId, slotId) {
  const doctor = (content.doctors?.items || []).find(
    (item) => item.id === doctorId
  );
  if (!doctor) return { doctor: null, slot: null };
  const slot = slotId
    ? (doctor.slots || []).find((item) => item.id === slotId)
    : null;
  return { doctor, slot };
}

function clinicName(content, clinicId) {
  return (
    (content.site?.clinics || []).find((clinic) => clinic.id === clinicId)?.name ||
    ""
  );
}

/* ---------- Auth ---------- */

function createToken() {
  if (sessions.size >= MAX_SESSIONS) {
    const oldest = sessions.keys().next().value;
    if (oldest) sessions.delete(oldest);
  }
  const token = crypto.randomBytes(24).toString("hex");
  sessions.set(token, Date.now() + SESSION_TTL);
  return token;
}

function bearer(req) {
  const token = String(req.headers["x-admin-token"] || "").trim();
  if (token) return token;
  const header = String(req.headers.authorization || "");
  return header.startsWith("Bearer ") ? header.slice(7).trim() : "";
}

function isAuthorized(req) {
  const token = bearer(req);
  const expires = sessions.get(token);
  if (!expires) return false;
  if (expires < Date.now()) {
    sessions.delete(token);
    return false;
  }
  return true;
}

function requireAuth(req, res, next) {
  if (!isAuthorized(req)) {
    return res.status(401).json({ error: "Требуется авторизация" });
  }
  next();
}

function safeEqual(value, expected) {
  const a = Buffer.from(String(value));
  const b = Buffer.from(String(expected));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/* ---------- Request protection ---------- */

const SESSION_CLEANUP = setInterval(() => {
  const now = Date.now();
  for (const [token, expires] of sessions) {
    if (expires < now) sessions.delete(token);
  }
}, 30 * 60 * 1000);
SESSION_CLEANUP.unref?.();

function clientIp(req) {
  return req.ip || req.socket?.remoteAddress || "unknown";
}

function createRateLimiter({ windowMs, max, message }) {
  const hits = new Map();
  const cleanup = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits) {
      if (entry.reset <= now) hits.delete(key);
    }
  }, windowMs);
  cleanup.unref?.();

  return (req, res, next) => {
    const key = clientIp(req);
    const now = Date.now();
    let entry = hits.get(key);
    if (!entry || entry.reset <= now) {
      entry = { count: 0, reset: now + windowMs };
      hits.set(key, entry);
    }
    entry.count += 1;
    if (entry.count > max) {
      res.setHeader("Retry-After", String(Math.ceil((entry.reset - now) / 1000)));
      return res.status(429).json({ error: message });
    }
    return next();
  };
}

const loginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: "Слишком много попыток входа. Попробуйте через 15 минут.",
});

const publicWriteLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 30,
  message: "Слишком много запросов. Попробуйте немного позже.",
});

const chatWriteLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 60,
  message: "Слишком много сообщений. Попробуйте немного позже.",
});

function isHoneypot(req) {
  return Boolean(cleanText(req.body?.website));
}

function hasClinic(content, clinicId) {
  return (content?.site?.clinics || []).some((clinic) => clinic.id === clinicId);
}

function visitorToken(req) {
  return String(req.headers["x-chat-token"] || "");
}

function threadWithoutToken(thread) {
  const { token: _token, ...rest } = thread;
  return rest;
}

const ALLOWED_ORIGINS = new Set(
  String(process.env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
);

const LOCAL_ORIGINS = new Set([
  "http://localhost:3001",
  "http://127.0.0.1:3001",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
]);

function isAllowedOrigin(req, origin) {
  if (!origin) return true;
  if (ALLOWED_ORIGINS.has(origin) || LOCAL_ORIGINS.has(origin)) return true;
  try {
    return new URL(origin).host === req.headers.host;
  } catch {
    return false;
  }
}

const CSP = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "img-src 'self' data: https:",
  "font-src 'self' data: https://fonts.gstatic.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "script-src 'self'",
  "connect-src 'self'",
  "manifest-src 'self'",
].join("; ");

function securityHeaders(req, res, next) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), payment=(), usb=()"
  );
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
  res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
  res.setHeader("Content-Security-Policy", CSP);
  if (process.env.NODE_ENV === "production") {
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
  next();
}

/* ---------- App ---------- */

const app = express();
app.disable("x-powered-by");
if (process.env.TRUST_PROXY) {
  const value = process.env.TRUST_PROXY;
  app.set("trust proxy", /^\d+$/.test(value) ? Number(value) : value);
}
app.use(securityHeaders);
app.use("/api", (req, res, next) => {
  const origin = req.headers.origin;
  if (!isAllowedOrigin(req, origin)) {
    return res.status(403).json({ error: "Запрос с недопустимого источника отклонён" });
  }
  res.setHeader("Cache-Control", "no-store");
  return next();
});
app.use(express.json({ limit: "2mb" }));

app.get("/api/health", (req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

app.post("/api/login", loginLimiter, (req, res) => {
  const password = String(req.body?.password ?? "");
  if (!password || password.length > LIMITS.passwordMax) {
    return res.status(401).json({ error: "Неверный пароль" });
  }
  if (!safeEqual(password, ADMIN_PASSWORD)) {
    return res.status(401).json({ error: "Неверный пароль" });
  }
  res.json({ token: createToken() });
});

app.post("/api/logout", requireAuth, (req, res) => {
  sessions.delete(bearer(req));
  res.json({ ok: true });
});

app.get("/api/auth", requireAuth, (req, res) => {
  res.json({ ok: true });
});

/* ---------- Content ---------- */

app.get("/api/content", (req, res) => {
  try {
    res.json(publicContent());
  } catch (error) {
    res.status(500).json({ error: "Не удалось прочитать контент" });
  }
});

app.put("/api/content", requireAuth, (req, res) => {
  try {
    if (!isSafeJson(req.body)) {
      return res.status(400).json({
        error: "Данные содержат недопустимые ключи или слишком большую вложенность",
      });
    }
    const next = normalizeContent(req.body);
    validateContentShape(next);
    writeJson(CONTENT_FILE, next);
    res.json({ ok: true });
  } catch (error) {
    if (error instanceof ValidationError) {
      return res.status(400).json({ error: error.message });
    }
    res.status(400).json({ error: "Некорректная структура контента" });
  }
});

/* ---------- Requests ---------- */

app.get("/api/requests", requireAuth, (req, res) => {
  res.json(readRequests());
});

app.post("/api/requests", publicWriteLimiter, (req, res) => {
  if (isHoneypot(req)) {
    return res.status(400).json({ error: "Запрос отклонён" });
  }

  const nameCheck = validateName(req.body?.name);
  if (!nameCheck.ok) return res.status(400).json({ error: nameCheck.error });

  const phoneCheck = validatePhone(req.body?.phone);
  if (!phoneCheck.ok) return res.status(400).json({ error: phoneCheck.error });

  const messageCheck = validateText(req.body?.message, { label: "Комментарий" });
  if (!messageCheck.ok) return res.status(400).json({ error: messageCheck.error });

  const clinicId = cleanText(req.body?.clinicId).slice(0, LIMITS.clinicIdMax);
  let content = null;
  try {
    content = normalizeContent(readContent());
  } catch {
    /* ignore */
  }
  if (clinicId && !hasClinic(content, clinicId)) {
    return res.status(400).json({ error: "Неизвестная клиника" });
  }

  const requests = readRequests();
  if (requests.length >= MAX_REQUESTS) {
    return res.status(429).json({ error: "Слишком много заявок. Позвоните в клинику." });
  }

  const item = {
    id: crypto.randomUUID(),
    name: nameCheck.value,
    phone: phoneCheck.value,
    message: messageCheck.value,
    clinicId,
    clinicName: clinicId ? clinicName(content, clinicId) : "",
    createdAt: new Date().toISOString(),
    status: "new",
  };
  requests.unshift(item);
  writeJson(REQUESTS_FILE, requests);
  res.status(201).json({ ok: true, id: item.id });
});

app.delete("/api/requests/:id", requireAuth, (req, res) => {
  const requests = readRequests().filter((item) => item.id !== req.params.id);
  writeJson(REQUESTS_FILE, requests);
  res.json({ ok: true });
});

/* ---------- Appointments ---------- */

app.get("/api/appointments", requireAuth, (req, res) => {
  res.json(readAppointments());
});

app.post("/api/appointments", publicWriteLimiter, (req, res) => {
  if (isHoneypot(req)) {
    return res.status(400).json({ error: "Запрос отклонён" });
  }

  const doctorId = cleanText(req.body?.doctorId).slice(0, 100);
  const slotId = cleanText(req.body?.slotId).slice(0, 100);

  if (!doctorId) {
    return res.status(400).json({ error: "Выберите специалиста" });
  }

  const nameCheck = validateName(req.body?.name);
  if (!nameCheck.ok) return res.status(400).json({ error: nameCheck.error });

  const phoneCheck = validatePhone(req.body?.phone);
  if (!phoneCheck.ok) return res.status(400).json({ error: phoneCheck.error });

  const commentCheck = validateText(req.body?.comment, { label: "Комментарий" });
  if (!commentCheck.ok) return res.status(400).json({ error: commentCheck.error });

  let content;
  try {
    content = normalizeContent(readContent());
  } catch {
    return res.status(500).json({ error: "Не удалось прочитать расписание" });
  }

  const { doctor, slot } = doctorAndSlot(content, doctorId, slotId);
  if (!doctor) {
    return res.status(404).json({ error: "Специалист не найден" });
  }
  if (slotId && !slot) {
    return res.status(404).json({ error: "Выбранное время не найдено" });
  }
  if (slot?.booked) {
    return res.status(409).json({ error: "Это время уже занято. Выберите другое." });
  }
  if (slot && (slot.date < todayIso() || !isIsoDate(slot.date) || !isTime(slot.time))) {
    return res.status(400).json({ error: "Это время уже недоступно. Выберите другое окно." });
  }

  const requestedClinicId = cleanText(req.body?.clinicId).slice(0, LIMITS.clinicIdMax);
  const clinicId = slot?.clinicId || requestedClinicId || doctor.clinics?.[0] || "";
  if (!clinicId || !hasClinic(content, clinicId)) {
    return res.status(400).json({ error: "Некорректная клиника" });
  }
  if (!(doctor.clinics || []).includes(clinicId)) {
    return res.status(400).json({ error: "Специалист не принимает в этой клинике" });
  }

  if (slot) {
    slot.booked = true;
    slot.bookedAt = new Date().toISOString();
    writeJson(CONTENT_FILE, content);
  }

  const appointments = readAppointments();
  if (appointments.length >= MAX_APPOINTMENTS) {
    return res.status(429).json({ error: "Слишком много записей. Позвоните в клинику." });
  }

  const item = {
    id: crypto.randomUUID(),
    doctorId: doctor.id,
    doctorName: doctor.name,
    doctorRole: doctor.role || "",
    slotId: slot?.id || "",
    date: slot?.date || "",
    time: slot?.time || "",
    clinicId,
    clinicName: clinicName(content, clinicId),
    name: nameCheck.value,
    phone: phoneCheck.value,
    comment: commentCheck.value,
    createdAt: new Date().toISOString(),
    status: "new",
  };
  appointments.unshift(item);
  writeJson(APPOINTMENTS_FILE, appointments);
  res.status(201).json({ ok: true, appointment: item });
});

app.patch("/api/appointments/:id", requireAuth, (req, res) => {
  const appointments = readAppointments();
  const item = appointments.find((appointment) => appointment.id === req.params.id);
  if (!item) return res.status(404).json({ error: "Запись не найдена" });

  const status = String(req.body?.status || "").trim();
  if (status && !["new", "confirmed", "done", "cancelled"].includes(status)) {
    return res.status(400).json({ error: "Некорректный статус" });
  }

  if (status) item.status = status;
  item.updatedAt = new Date().toISOString();

  if (status === "cancelled" && item.slotId) {
    try {
      const content = normalizeContent(readContent());
      const { slot } = doctorAndSlot(content, item.doctorId, item.slotId);
      if (slot) {
        slot.booked = false;
        delete slot.bookedAt;
        writeJson(CONTENT_FILE, content);
      }
    } catch {
      /* ignore */
    }
  }

  writeJson(APPOINTMENTS_FILE, appointments);
  res.json({ ok: true, appointment: item });
});

app.delete("/api/appointments/:id", requireAuth, (req, res) => {
  const appointments = readAppointments();
  const item = appointments.find((appointment) => appointment.id === req.params.id);
  if (!item) return res.status(404).json({ error: "Запись не найдена" });

  if (item.slotId) {
    try {
      const content = normalizeContent(readContent());
      const { slot } = doctorAndSlot(content, item.doctorId, item.slotId);
      if (slot) {
        slot.booked = false;
        delete slot.bookedAt;
        writeJson(CONTENT_FILE, content);
      }
    } catch {
      /* ignore */
    }
  }

  writeJson(
    APPOINTMENTS_FILE,
    appointments.filter((appointment) => appointment.id !== item.id)
  );
  res.json({ ok: true });
});

/* ---------- Chat ---------- */

function chatSummary(thread) {
  const last = thread.messages?.[thread.messages.length - 1];
  return {
    id: thread.id,
    name: thread.name,
    phone: thread.phone || "",
    createdAt: thread.createdAt,
    updatedAt: thread.updatedAt,
    status: thread.status || "open",
    unreadForAdmin: Number(thread.unreadForAdmin) || 0,
    lastMessage: last?.text || "",
    lastSender: last?.sender || "",
    messagesCount: thread.messages?.length || 0,
  };
}

function touchThread(thread) {
  thread.updatedAt = new Date().toISOString();
}

app.get("/api/chat/threads", requireAuth, (req, res) => {
  const { threads } = readChat();
  res.json(
    threads
      .slice()
      .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))
      .map(chatSummary)
  );
});

app.post("/api/chat/threads", publicWriteLimiter, (req, res) => {
  if (isHoneypot(req)) {
    return res.status(400).json({ error: "Запрос отклонён" });
  }

  const nameCheck = validateName(req.body?.name);
  if (!nameCheck.ok) return res.status(400).json({ error: nameCheck.error });

  const phoneCheck = validatePhone(req.body?.phone, { required: false });
  if (!phoneCheck.ok) return res.status(400).json({ error: phoneCheck.error });

  const textCheck = validateText(req.body?.text, { label: "Вопрос" });
  if (!textCheck.ok) return res.status(400).json({ error: textCheck.error });

  const store = readChat();
  if (store.threads.length >= MAX_CHAT_THREADS) {
    return res.status(429).json({ error: "Слишком много диалогов. Позвоните в клинику." });
  }

  const content = readJson(CONTENT_FILE, {});
  const chat = { ...readJson(DEFAULT_FILE, {}).chat, ...(content.chat || {}) };
  const now = new Date().toISOString();
  const thread = {
    id: crypto.randomUUID(),
    token: crypto.randomBytes(24).toString("hex"),
    name: nameCheck.value,
    phone: phoneCheck.value,
    createdAt: now,
    updatedAt: now,
    status: "open",
    unreadForAdmin: textCheck.value ? 1 : 0,
    unreadForVisitor: 1,
    messages: [
      {
        id: crypto.randomUUID(),
        sender: "clinic",
        text:
          cleanText(chat.welcome) ||
          "Здравствуйте! Напишите ваш вопрос — администратор ответит вам здесь.",
        createdAt: now,
      },
    ],
  };
  if (textCheck.value) {
    thread.messages.push({
      id: crypto.randomUUID(),
      sender: "visitor",
      text: textCheck.value,
      createdAt: now,
    });
  }
  store.threads.unshift(thread);
  writeJson(CHAT_FILE, store);
  res.status(201).json({
    id: thread.id,
    token: thread.token,
    thread: threadWithoutToken(thread),
  });
});

app.get("/api/chat/threads/:id", (req, res) => {
  const store = readChat();
  const thread = store.threads.find((item) => item.id === req.params.id);
  if (!thread) return res.status(404).json({ error: "Диалог не найден" });

  const admin = isAuthorized(req);
  const token = visitorToken(req);
  if (!admin && (!token || !safeEqual(token, thread.token))) {
    return res.status(403).json({ error: "Нет доступа к диалогу" });
  }

  if (!admin && thread.unreadForVisitor) {
    thread.unreadForVisitor = 0;
    writeJson(CHAT_FILE, store);
  }
  res.json(threadWithoutToken(thread));
});

app.post("/api/chat/threads/:id/messages", chatWriteLimiter, (req, res) => {
  const store = readChat();
  const thread = store.threads.find((item) => item.id === req.params.id);
  if (!thread) return res.status(404).json({ error: "Диалог не найден" });

  const admin = isAuthorized(req);
  const token = visitorToken(req);
  if (!admin && (!token || !safeEqual(token, thread.token))) {
    return res.status(403).json({ error: "Нет доступа к диалогу" });
  }
  if (thread.status === "closed" && !admin) {
    return res.status(409).json({ error: "Диалог закрыт. Начните новый." });
  }

  const textCheck = validateText(req.body?.text, { required: true, label: "Сообщение" });
  if (!textCheck.ok) return res.status(400).json({ error: textCheck.error });

  thread.messages = Array.isArray(thread.messages) ? thread.messages : [];
  if (thread.messages.length >= MAX_CHAT_MESSAGES) {
    return res.status(429).json({ error: "Диалог переполнен. Позвоните в клинику." });
  }

  const message = {
    id: crypto.randomUUID(),
    sender: admin ? "clinic" : "visitor",
    author: admin ? "Администратор" : thread.name,
    text: textCheck.value,
    createdAt: new Date().toISOString(),
  };
  thread.messages.push(message);
  if (admin) {
    thread.unreadForVisitor = (Number(thread.unreadForVisitor) || 0) + 1;
    thread.unreadForAdmin = 0;
  } else {
    thread.unreadForAdmin = (Number(thread.unreadForAdmin) || 0) + 1;
    thread.status = "open";
  }
  touchThread(thread);
  writeJson(CHAT_FILE, store);
  res.status(201).json({ ok: true, message, thread: threadWithoutToken(thread) });
});

app.patch("/api/chat/threads/:id", requireAuth, (req, res) => {
  const store = readChat();
  const thread = store.threads.find((item) => item.id === req.params.id);
  if (!thread) return res.status(404).json({ error: "Диалог не найден" });

  const status = String(req.body?.status || "").trim();
  if (status && !["open", "closed"].includes(status)) {
    return res.status(400).json({ error: "Некорректный статус" });
  }
  if (status) thread.status = status;
  if (req.body?.read) thread.unreadForAdmin = 0;
  touchThread(thread);
  writeJson(CHAT_FILE, store);
  res.json({ ok: true, thread: chatSummary(thread) });
});

app.delete("/api/chat/threads/:id", requireAuth, (req, res) => {
  const store = readChat();
  const next = store.threads.filter((item) => item.id !== req.params.id);
  if (next.length === store.threads.length) {
    return res.status(404).json({ error: "Диалог не найден" });
  }
  writeJson(CHAT_FILE, { threads: next });
  res.json({ ok: true });
});

/* ---------- Static site ---------- */

if (fs.existsSync(DIST_DIR)) {
  app.use(
    express.static(DIST_DIR, {
      index: false,
      dotfiles: "deny",
      fallthrough: true,
      maxAge: "1h",
      setHeaders(res, filePath) {
        if (filePath.endsWith("index.html")) {
          res.setHeader("Cache-Control", "no-cache");
        }
      },
    })
  );
  app.get("*", (req, res, next) => {
    if (req.path === "/api" || req.path.startsWith("/api/")) return next();
    res.sendFile(path.join(DIST_DIR, "index.html"));
  });
}

app.use((req, res) => {
  res.status(404).json({ error: "Не найдено" });
});

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err?.type === "entity.too.large") {
    return res.status(413).json({ error: "Слишком большой запрос" });
  }
  if (err?.type === "entity.parse.failed" || (err instanceof SyntaxError && err.status === 400)) {
    return res.status(400).json({ error: "Некорректный JSON" });
  }
  console.error("Ошибка сервера:", err?.message || err);
  return res.status(500).json({ error: "Внутренняя ошибка сервера" });
});

if (USING_DEFAULT_PASSWORD && process.env.NODE_ENV === "production") {
  console.error(
    "\n  ОСТАНОВКА: в production не задан ADMIN_PASSWORD. Укажите пароль в .env перед запуском.\n"
  );
  process.exit(1);
}

app.listen(PORT, () => {
  console.log(`\n  Семейная Практика — API и сайт: http://localhost:${PORT}`);
  console.log(`  Админ-панель: http://localhost:${PORT}/admin`);
  if (USING_DEFAULT_PASSWORD) {
    console.warn(
      "  ВНИМАНИЕ: используется пароль администратора по умолчанию. Задайте ADMIN_PASSWORD в .env."
    );
  }
  if (!fs.existsSync(DIST_DIR)) {
    console.log(
      "  Сборка не найдена — для разработки запустите npm run dev (Vite: http://localhost:5173)\n"
    );
  }
});
