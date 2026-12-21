// Общая валидация для клиента и сервера.
// Модуль не зависит от браузера и Node-специфичных API.

export const LIMITS = {
  nameMin: 2,
  nameMax: 80,
  phoneDigitsMin: 10,
  phoneDigitsMax: 15,
  phoneMax: 32,
  textMax: 2000,
  clinicIdMax: 40,
  clinicNameMax: 120,
  passwordMax: 200,
};

const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g;
const NAME_PATTERN = /^[\p{L}\p{N}\s'’.\-]+$/u;
const PHONE_PATTERN = /^[+\d\s().\-]+$/;

export class ValidationError extends Error {
  constructor(message, field = "") {
    super(message);
    this.name = "ValidationError";
    this.validation = true;
    this.field = field;
  }
}

export function cleanText(value) {
  return String(value ?? "")
    .replace(/\r\n?/g, "\n")
    .replace(CONTROL_CHARS, "")
    .replace(/[ \t]+/g, " ")
    .trim();
}

function pad(value) {
  return String(value).padStart(2, "0");
}

export function normalizePhoneDigits(value) {
  return cleanText(value).replace(/\D/g, "");
}

export function formatPhone(value) {
  const raw = cleanText(value);
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 11 && (digits[0] === "7" || digits[0] === "8")) {
    return `+7 (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7, 9)}-${digits.slice(9, 11)}`;
  }
  if (digits.length === 10) {
    return `+7 (${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 8)}-${digits.slice(8, 10)}`;
  }
  return raw;
}

export function validateName(value, { required = true, min = LIMITS.nameMin } = {}) {
  const name = cleanText(value).replace(/\s+/g, " ");
  if (!name) {
    return { ok: false, value: name, error: required ? "Укажите имя" : "" };
  }
  if (name.length < min) {
    return { ok: false, value: name, error: `Имя слишком короткое — минимум ${min} символа` };
  }
  if (name.length > LIMITS.nameMax) {
    return {
      ok: false,
      value: name,
      error: `Имя слишком длинное — максимум ${LIMITS.nameMax} символов`,
    };
  }
  if (!NAME_PATTERN.test(name)) {
    return {
      ok: false,
      value: name,
      error: "В имени есть недопустимые символы. Используйте буквы, цифры, пробел и дефис",
    };
  }
  if (!/\p{L}/u.test(name)) {
    return {
      ok: false,
      value: name,
      error: "Имя должно содержать хотя бы одну букву",
    };
  }
  return { ok: true, value: name };
}

export function validatePhone(value, { required = true } = {}) {
  const raw = cleanText(value);
  const digits = raw.replace(/\D/g, "");
  if (!raw) {
    return required
      ? { ok: false, value: "", digits, error: "Укажите телефон" }
      : { ok: true, value: "", digits: "" };
  }
  if (raw.length > LIMITS.phoneMax) {
    return { ok: false, value: raw, digits, error: "Телефон слишком длинный" };
  }
  if (!PHONE_PATTERN.test(raw)) {
    return {
      ok: false,
      value: raw,
      digits,
      error: "Телефон может содержать только цифры, пробелы, скобки, плюс и дефис",
    };
  }
  if (digits.length < LIMITS.phoneDigitsMin) {
    return { ok: false, value: raw, digits, error: "Телефон слишком короткий — нужно 10–15 цифр" };
  }
  if (digits.length > LIMITS.phoneDigitsMax) {
    return { ok: false, value: raw, digits, error: "Телефон слишком длинный — максимум 15 цифр" };
  }
  return { ok: true, value: formatPhone(raw), digits };
}

export function validateText(
  value,
  { required = false, label = "Текст", max = LIMITS.textMax } = {}
) {
  const text = cleanText(value);
  if (!text) {
    return { ok: !required, value: "", error: required ? `Заполните поле «${label}»` : "" };
  }
  if (text.length > max) {
    return {
      ok: false,
      value: text,
      error: `«${label}» слишком длинный — максимум ${max} символов`,
    };
  }
  return { ok: true, value: text };
}

export function isIsoDate(value) {
  const text = String(value || "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const date = new Date(`${text}T12:00:00`);
  if (Number.isNaN(date.getTime())) return false;
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` === text;
}

export function isTime(value) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(String(value || ""));
}

export function isSafeHref(value) {
  const text = String(value || "").trim();
  if (!text) return true;
  if (text.startsWith("#")) return true;
  if (text.startsWith("/") && !text.startsWith("//")) return true;
  return /^(https?:|mailto:|tel:)/i.test(text);
}

export function isSafeAssetUrl(value) {
  const text = String(value || "").trim();
  if (!text) return true;
  if (text.startsWith("/") && !text.startsWith("//")) return true;
  if (/^https?:/i.test(text)) return true;
  // SVG в data: может содержать скрипты — разрешаем только растровые форматы.
  return /^data:image\/(png|jpe?g|gif|webp|avif);base64,/i.test(text);
}

export function isSafeJson(value, depth = 0) {
  if (depth > 60) return false;
  if (Array.isArray(value)) {
    if (value.length > 10000) return false;
    return value.every((item) => isSafeJson(item, depth + 1));
  }
  if (value && typeof value === "object") {
    for (const key of Object.keys(value)) {
      if (key === "__proto__" || key === "constructor" || key === "prototype") {
        return false;
      }
      if (!isSafeJson(value[key], depth + 1)) return false;
    }
  }
  return true;
}

/* ---------- Проверка контента перед сохранением ---------- */

function assert(condition, message) {
  if (!condition) throw new ValidationError(message);
}

function assertObject(value, label) {
  assert(value && typeof value === "object" && !Array.isArray(value), `${label}: некорректные данные`);
}

function requireText(value, label, min, max) {
  assert(
    typeof value === "string" || typeof value === "number",
    `${label}: заполните поле`
  );
  const text = cleanText(value);
  assert(text.length >= min, `${label}: заполните поле`);
  assert(text.length <= max, `${label}: максимум ${max} символов`);
  return text;
}

function optionalText(value, label, max) {
  if (value === undefined || value === null) return;
  assert(
    typeof value === "string" || typeof value === "number",
    `${label}: ожидается текст`
  );
  const text = cleanText(value);
  assert(text.length <= max, `${label}: максимум ${max} символов`);
}

function optionalHref(value, label) {
  const text = cleanText(value);
  if (text) assert(text.length <= 2000, `${label}: слишком длинная ссылка`);
  assert(isSafeHref(text), `${label}: недопустимая ссылка. Разрешены #, /, http(s), mailto и tel`);
}

function optionalAsset(value, label) {
  assert(
    isSafeAssetUrl(value),
    `${label}: недопустимый путь к изображению. Разрешены /images/..., http(s) и data:image`
  );
}

function optionalEmail(value, label) {
  const text = cleanText(value);
  if (!text) return;
  assert(
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text),
    `${label}: некорректный email`
  );
}

/* ---------- Сквозная проверка ссылок, изображений и длины текста ---------- */

const LINK_KEYS = new Set([
  "href",
  "link",
  "linkHref",
  "mapLink",
  "prodoctorovUrl",
  "ctaLink",
  "url",
  "videoUrl",
  "sourceUrl",
]);

const ASSET_KEYS = new Set([
  "photo",
  "image",
  "logo",
  "thumb",
  "src",
  "poster",
  "avatar",
  "cover",
  "background",
]);

function assertSafeMediaAndLinks(value, path = "Контент") {
  if (typeof value === "string") {
    assert(value.length <= 5000, `${path}: слишком длинный текст`);
    return;
  }
  if (Array.isArray(value)) {
    assert(value.length <= 10000, `${path}: слишком длинный список`);
    value.forEach((item, index) => assertSafeMediaAndLinks(item, `${path}[${index + 1}]`));
    return;
  }
  if (!value || typeof value !== "object") return;

  for (const [key, item] of Object.entries(value)) {
    if (LINK_KEYS.has(key)) {
      optionalHref(item, path);
      continue;
    }
    if (ASSET_KEYS.has(key)) {
      optionalAsset(item, path);
      continue;
    }
    if (key === "images") {
      if (item === undefined || item === null) continue;
      assert(Array.isArray(item), `${path}: изображения должны быть списком`);
      assert(item.length <= 200, `${path}: слишком много изображений`);
      item.forEach((image, index) => {
        const imagePath = `${path}, изображение №${index + 1}`;
        if (typeof image === "string") optionalAsset(image, imagePath);
        else assertSafeMediaAndLinks(image, imagePath);
      });
      continue;
    }
    if (key === "youtubeId") {
      assert(
        typeof item === "string" && /^[A-Za-z0-9_-]{0,32}$/.test(item),
        `${path}: некорректный YouTube ID`
      );
      continue;
    }
    assertSafeMediaAndLinks(item, `${path}.${key}`);
  }
}

export function validateContentShape(content) {
  assertObject(content, "Контент");
  assertObject(content.site, "Раздел «Сайт»");

  const clinics = content.site.clinics;
  assert(Array.isArray(clinics) && clinics.length > 0, "Добавьте хотя бы одну клинику");
  assert(clinics.length <= 10, "Слишком много клиник — максимум 10");

  const clinicIds = new Set();
  clinics.forEach((clinic, index) => {
    const label = `Клиника №${index + 1}`;
    assertObject(clinic, label);
    const id = cleanText(clinic.id);
    assert(
      /^[a-z0-9][a-z0-9-]{0,31}$/.test(id),
      `${label}: ID должен состоять из латинских букв, цифр и дефиса (до 32 символов)`
    );
    assert(!clinicIds.has(id), `${label}: ID «${id}» уже используется другой клиникой`);
    clinicIds.add(id);
    requireText(clinic.name, `${label}: название`, 1, LIMITS.clinicNameMax);
    optionalText(clinic.short, `${label}: подпись`, 200);
    optionalText(clinic.tagline, `${label}: слоган`, 200);
    optionalText(clinic.address, `${label}: адрес`, 200);
    optionalText(clinic.phone, `${label}: телефон`, 40);
    optionalText(clinic.phoneHref, `${label}: телефон для ссылки`, 40);
    optionalText(clinic.hours, `${label}: режим работы`, 160);
    optionalText(clinic.description, `${label}: описание`, 2000);
    optionalEmail(clinic.email, `${label}: email`);
    optionalAsset(clinic.logo, `${label}: логотип`);
    optionalHref(clinic.mapLink, `${label}: ссылка на карту`);
    if (clinic.accent !== undefined) {
      assert(
        ["purple", "green"].includes(clinic.accent),
        `${label}: недопустимый цвет. Разрешены purple и green`
      );
    }
  });

  optionalText(content.site.name, "Название сайта", 160);
  optionalText(content.site.tagline, "Слоган сайта", 240);
  optionalText(content.site.phone, "Телефон сайта", 40);
  optionalText(content.site.phoneHref, "Телефон сайта для ссылки", 40);
  optionalText(content.site.email, "Email сайта", 160);
  optionalText(content.site.address, "Адрес сайта", 240);
  optionalText(content.site.address2, "Второй адрес сайта", 240);
  optionalText(content.site.hours, "Режим работы сайта", 160);
  optionalText(content.site.license, "Лицензия", 240);
  optionalEmail(content.site.email, "Email сайта");

  if (content.directions) {
    assertObject(content.directions, "Раздел «Направления»");
    const items = content.directions.items;
    if (items !== undefined) {
      assert(Array.isArray(items), "Направления: ожидается список");
      assert(items.length <= 100, "Слишком много направлений — максимум 100");
      items.forEach((direction, index) => {
        const label = `Направление №${index + 1}`;
        assertObject(direction, label);
        requireText(direction.title, `${label}: название`, 1, 160);
        optionalText(direction.description, `${label}: описание`, 2000);
        if (direction.clinic && direction.clinic !== "both") {
          assert(clinicIds.has(direction.clinic), `${label}: неизвестная клиника «${direction.clinic}»`);
        }
        optionalHref(direction.link, `${label}: ссылка`);
        if (direction.items !== undefined) {
          assert(Array.isArray(direction.items), `${label}: список услуг должен быть массивом`);
          assert(direction.items.length <= 60, `${label}: слишком много услуг`);
        }
      });
    }
  }

  if (content.doctors) {
    assertObject(content.doctors, "Раздел «Специалисты»");
    const doctors = content.doctors.items;
    if (doctors !== undefined) {
      assert(Array.isArray(doctors), "Специалисты: ожидается список");
      assert(doctors.length <= 300, "Слишком много специалистов — максимум 300");
      const doctorIds = new Set();
      doctors.forEach((doctor, index) => {
        const label = `Специалист №${index + 1}`;
        assertObject(doctor, label);
        const nameCheck = validateName(doctor.name, { min: 2 });
        assert(nameCheck.ok, `${label}: ${nameCheck.error}`);
        const id = cleanText(doctor.id);
        assert(id.length > 0 && id.length <= 80, `${label}: некорректный ID`);
        assert(!doctorIds.has(id), `${label}: ID «${id}» повторяется`);
        doctorIds.add(id);

        const clinicsOfDoctor = doctor.clinics;
        assert(
          Array.isArray(clinicsOfDoctor) && clinicsOfDoctor.length > 0,
          `${label}: выберите хотя бы одну клинику`
        );
        clinicsOfDoctor.forEach((clinicId) =>
          assert(clinicIds.has(clinicId), `${label}: неизвестная клиника «${clinicId}»`)
        );

        optionalText(doctor.role, `${label}: должность`, 160);
        optionalText(doctor.price, `${label}: стоимость`, 120);
        optionalText(doctor.about, `${label}: описание`, 4000);
        optionalText(doctor.experience, `${label}: стаж`, 120);
        optionalText(doctor.education, `${label}: образование`, 400);
        optionalAsset(doctor.photo, `${label}: фотография`);

        for (const field of ["tags", "specializations", "locations"]) {
          if (doctor[field] !== undefined) {
            assert(Array.isArray(doctor[field]), `${label}: поле «${field}» должно быть списком`);
            assert(doctor[field].length <= 60, `${label}: слишком много значений в «${field}»`);
            doctor[field].forEach((value) => {
              assert(typeof value === "string", `${label}: «${field}» должно содержать текст`);
              assert(cleanText(value).length <= 200, `${label}: значение в «${field}» слишком длинное`);
            });
          }
        }

        if (doctor.slots !== undefined) {
          assert(Array.isArray(doctor.slots), `${label}: слоты должны быть списком`);
          assert(doctor.slots.length <= 2000, `${label}: слишком много слотов`);
          const slotIds = new Set();
          doctor.slots.forEach((slot, slotIndex) => {
            const slotLabel = `${label}, слот №${slotIndex + 1}`;
            assertObject(slot, slotLabel);
            assert(isIsoDate(slot.date), `${slotLabel}: некорректная дата`);
            assert(isTime(slot.time), `${slotLabel}: некорректное время (ожидается ЧЧ:ММ)`);
            const slotClinic = slot.clinicId || clinicsOfDoctor[0];
            assert(
              clinicIds.has(slotClinic),
              `${slotLabel}: неизвестная клиника «${slotClinic}»`
            );
            const duration = Number(slot.duration);
            assert(
              Number.isFinite(duration) && duration >= 5 && duration <= 600,
              `${slotLabel}: длительность должна быть от 5 до 600 минут`
            );
            if (slot.id) {
              const slotId = String(slot.id);
              assert(slotId.length <= 120, `${slotLabel}: слишком длинный ID`);
              assert(!slotIds.has(slotId), `${slotLabel}: ID слота повторяется`);
              slotIds.add(slotId);
            }
            optionalText(slot.note, `${slotLabel}: примечание`, 300);
            optionalText(slot.price, `${slotLabel}: стоимость`, 120);
            if (slot.booked !== undefined) {
              assert(typeof slot.booked === "boolean", `${slotLabel}: booked должен быть true/false`);
            }
            optionalText(slot.bookedAt, `${slotLabel}: дата бронирования`, 40);
          });
        }
      });
    }
  }

  if (content.layout) {
    assertObject(content.layout, "Раздел «Блоки сайта»");
    const sections = content.layout.sections;
    if (sections !== undefined) {
      assert(Array.isArray(sections), "Блоки сайта: ожидается список");
      assert(sections.length <= 100, "Слишком много блоков — максимум 100");
      const sectionIds = new Set();
      sections.forEach((section, index) => {
        const label = `Блок №${index + 1}`;
        assertObject(section, label);
        const id = requireText(section.id, `${label}: ID`, 1, 60);
        assert(
          /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,59}$/.test(id),
          `${label}: ID может содержать только латинские буквы, цифры, дефис и подчёркивание`
        );
        assert(!sectionIds.has(id), `${label}: ID «${id}» повторяется`);
        sectionIds.add(id);
        optionalText(section.label, `${label}: название`, 160);
        if (section.enabled !== undefined) {
          assert(typeof section.enabled === "boolean", `${label}: enabled должен быть true/false`);
        }
        if (section.order !== undefined) {
          assert(
            Number.isFinite(Number(section.order)),
            `${label}: порядок должен быть числом`
          );
        }
      });
    }
  }

  if (content.customSections !== undefined) {
    assert(Array.isArray(content.customSections), "Дополнительные блоки: ожидается список");
    assert(content.customSections.length <= 30, "Слишком много дополнительных блоков — максимум 30");
    const customIds = new Set();
    content.customSections.forEach((section, index) => {
      const label = `Доп. блок №${index + 1}`;
      assertObject(section, label);
      const id = requireText(section.id, `${label}: ID`, 1, 60);
      assert(
        /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,59}$/.test(id),
        `${label}: ID может содержать только латинские буквы, цифры, дефис и подчёркивание`
      );
      assert(!customIds.has(id), `${label}: ID «${id}» повторяется`);
      customIds.add(id);
      if (section.type !== undefined) {
        assert(
          ["cards", "banner", "text"].includes(section.type),
          `${label}: недопустимый тип. Разрешены cards, banner и text`
        );
      }
      requireText(section.title, `${label}: заголовок`, 1, 160);
      optionalText(section.eyebrow, `${label}: надзаголовок`, 120);
      optionalText(section.text, `${label}: текст`, 3000);
      optionalAsset(section.image, `${label}: изображение`);
      if (section.cta !== undefined) {
        assertObject(section.cta, `${label}: кнопка`);
        optionalText(section.cta.label, `${label}: текст кнопки`, 80);
        optionalHref(section.cta.href, `${label}: ссылка кнопки`);
      }
      if (section.bullets !== undefined) {
        assert(Array.isArray(section.bullets), `${label}: пункты должны быть списком`);
        assert(section.bullets.length <= 40, `${label}: слишком много пунктов`);
        section.bullets.forEach((bullet, bulletIndex) => {
          assert(
            typeof bullet === "string",
            `${label}, пункт №${bulletIndex + 1}: ожидается текст`
          );
          optionalText(bullet, `${label}, пункт №${bulletIndex + 1}`, 300);
        });
      }
      if (section.items !== undefined) {
        assert(Array.isArray(section.items), `${label}: карточки должны быть списком`);
        assert(section.items.length <= 24, `${label}: слишком много карточек`);
        section.items.forEach((item, itemIndex) => {
          const itemLabel = `${label}, карточка №${itemIndex + 1}`;
          assertObject(item, itemLabel);
          requireText(item.title, `${itemLabel}: заголовок`, 1, 160);
          optionalText(item.text, `${itemLabel}: текст`, 1000);
          optionalText(item.icon, `${itemLabel}: иконка`, 60);
        });
      }
    });
  }

  if (content.booking !== undefined) {
    assertObject(content.booking, "Раздел «Запись»");
    for (const field of [
      "successTitle",
      "successText",
      "fallbackTitle",
      "fallbackText",
      "privacy",
    ]) {
      optionalText(content.booking[field], `Запись: «${field}»`, 2000);
    }
  }

  if (content.chat !== undefined) {
    assertObject(content.chat, "Раздел «Чат»");
    for (const field of ["title", "text", "welcome", "placeholder"]) {
      optionalText(content.chat[field], `Чат: «${field}»`, 2000);
    }
    if (content.chat.enabled !== undefined) {
      assert(typeof content.chat.enabled === "boolean", "Чат: enabled должен быть true/false");
    }
  }

  if (content.site.prodoctorovUrl) {
    optionalHref(content.site.prodoctorovUrl, "Ссылка на Продокторов");
  }
  if (content.site.ctaLink) {
    optionalHref(content.site.ctaLink, "Ссылка кнопки на главном экране");
  }

  assertSafeMediaAndLinks(content);

  return true;
}
