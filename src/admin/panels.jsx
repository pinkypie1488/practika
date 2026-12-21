import { useRef, useState } from "react";
import Icon from "../components/Icon";
import SlotsEditor, { makeDefaultDoctorSlots } from "./SlotsEditor";
import {
  ArrayEditor,
  Field,
  Grid,
  iconOptions,
  ImageField,
  ListField,
  Panel,
  Select,
  TextArea,
  Toggle,
  toneOptions,
} from "./fields";

export function GeneralPanel({ draft, set }) {
  const site = draft.site;
  const footer = draft.footer;

  return (
    <>
      <Panel title="Информация о клинике" description="Эти данные используются в шапке, подвале и контактном блоке.">
        <Grid>
          <Field label="Название клиники" value={site.name} onChange={(v) => set("site.name", v)} />
          <Field label="Подпись под логотипом" value={site.tagline} onChange={(v) => set("site.tagline", v)} />
          <Field label="Телефон" value={site.phone} onChange={(v) => set("site.phone", v)} />
          <Field
            label="Телефон для ссылки tel:"
            value={site.phoneHref}
            onChange={(v) => set("site.phoneHref", v)}
            hint="Только цифры и знак +, например +78312660306"
          />
          <Field label="Email" value={site.email} onChange={(v) => set("site.email", v)} />
          <Field label="Режим работы" value={site.hours} onChange={(v) => set("site.hours", v)} />
        </Grid>
      </Panel>

      <Panel title="Адреса и лицензия">
        <Grid>
          <Field label="Основной адрес" value={site.address} onChange={(v) => set("site.address", v)} />
          <Field label="Второй адрес" value={site.address2} onChange={(v) => set("site.address2", v)} />
          <Field label="Номер лицензии" value={site.license} onChange={(v) => set("site.license", v)} />
          <Field label="Год основания" value={site.founded} onChange={(v) => set("site.founded", v)} />
        </Grid>
      </Panel>

      <Panel title="Подвал сайта">
        <TextArea label="Короткое описание" rows={3} value={footer.description} onChange={(v) => set("footer.description", v)} />
        <TextArea label="Дисклеймер" rows={2} value={footer.disclaimer} onChange={(v) => set("footer.disclaimer", v)} />
        <Grid>
          <Field label="Копирайт" value={footer.copyright} onChange={(v) => set("footer.copyright", v)} />
          <Field label="Подпись лицензии" value={footer.licenseLabel} onChange={(v) => set("footer.licenseLabel", v)} />
        </Grid>
      </Panel>
    </>
  );
}

export function ClinicsPanel({ draft, set }) {
  const clinics = draft.site.clinics || [];

  return (
    <>
      <Panel
        title="Клиники"
        description="Два медицинских центра работают на одном сайте. Здесь можно изменить адреса, телефоны и описания."
      >
        <ArrayEditor
          items={clinics}
          onChange={(value) => set("site.clinics", value)}
          create={{
            id: `clinic-${Date.now()}`,
            name: "Новая клиника",
            short: "Короткое описание",
            tagline: "Подпись",
            address: "Нижний Новгород, ул. …",
            phone: "+7 (831) 000-00-00",
            phoneHref: "+78310000000",
            email: "info@example.ru",
            hours: "Ежедневно с 8:00 до 21:00",
            description: "",
            accent: "green",
            logo: "/images/logo.svg",
            mapLink: "",
          }}
          title="Клиника"
          addLabel="Добавить клинику"
          renderTitle={(item) => item.name || "Без названия"}
        >
          {(item, update) => (
            <>
              <Grid>
                <Field label="ID (латиницей)" value={item.id} onChange={(v) => update({ id: v.replace(/[^a-z0-9-]/gi, "") })} />
                <Field label="Название" value={item.name} onChange={(v) => update({ name: v })} />
                <Field label="Короткое описание" value={item.short} onChange={(v) => update({ short: v })} />
                <Field label="Подпись" value={item.tagline} onChange={(v) => update({ tagline: v })} />
              </Grid>
              <Grid>
                <Field label="Адрес" value={item.address} onChange={(v) => update({ address: v })} />
                <Field label="Телефон" value={item.phone} onChange={(v) => update({ phone: v })} />
                <Field label="Телефон для tel:" value={item.phoneHref} onChange={(v) => update({ phoneHref: v })} />
                <Field label="Email" value={item.email} onChange={(v) => update({ email: v })} />
                <Field label="Режим работы" value={item.hours} onChange={(v) => update({ hours: v })} />
                <Select
                  label="Цвет"
                  value={item.accent}
                  onChange={(v) => update({ accent: v })}
                  options={[
                    { value: "purple", label: "Фиолетовый" },
                    { value: "green", label: "Зелёный" },
                  ]}
                />
              </Grid>
              <TextArea label="Описание" rows={3} value={item.description} onChange={(v) => update({ description: v })} />
              <Grid>
                <ImageField label="Логотип" value={item.logo} onChange={(v) => update({ logo: v })} />
                <Field label="Ссылка на карту" value={item.mapLink} onChange={(v) => update({ mapLink: v })} />
              </Grid>
            </>
          )}
        </ArrayEditor>
      </Panel>

      <Panel
        title="Онлайн-запись"
        description="Тексты, которые видит пациент при выборе времени в карточке врача."
      >
        <Grid>
          <Field label="Надзаголовок" value={draft.booking.eyebrow} onChange={(v) => set("booking.eyebrow", v)} />
          <Field label="Заголовок" value={draft.booking.title} onChange={(v) => set("booking.title", v)} />
          <Field label="Заголовок после записи" value={draft.booking.successTitle} onChange={(v) => set("booking.successTitle", v)} />
          <Field label="Сколько дней показывать" type="number" value={draft.booking.leadDays} onChange={(v) => set("booking.leadDays", v)} />
        </Grid>
        <TextArea label="Описание" rows={2} value={draft.booking.text} onChange={(v) => set("booking.text", v)} />
        <TextArea label="Текст после успешной записи" rows={2} value={draft.booking.successText} onChange={(v) => set("booking.successText", v)} />
        <Grid>
          <Field label="Заголовок, если нет окон" value={draft.booking.fallbackTitle} onChange={(v) => set("booking.fallbackTitle", v)} />
          <Field label="Ссылка на Продокторов" value={draft.site.prodoctorovUrl} onChange={(v) => set("site.prodoctorovUrl", v)} />
        </Grid>
        <TextArea label="Текст, если нет окон" rows={2} value={draft.booking.fallbackText} onChange={(v) => set("booking.fallbackText", v)} />
        <TextArea label="Согласие на обработку данных" rows={2} value={draft.booking.privacy} onChange={(v) => set("booking.privacy", v)} />
      </Panel>

      <Panel
        title="Чат с пациентом"
        description="Всплывающий чат на сайте. Сообщения приходят в раздел «Чат» этой админ-панели."
      >
        <Toggle
          label="Показывать чат на сайте"
          checked={draft.chat.enabled}
          onChange={(v) => set("chat.enabled", v)}
        />
        <Grid>
          <Field label="Заголовок" value={draft.chat.title} onChange={(v) => set("chat.title", v)} />
          <Field label="Подсказка в поле ввода" value={draft.chat.placeholder} onChange={(v) => set("chat.placeholder", v)} />
        </Grid>
        <TextArea label="Описание" rows={2} value={draft.chat.text} onChange={(v) => set("chat.text", v)} />
        <TextArea label="Приветственное сообщение" rows={3} value={draft.chat.welcome} onChange={(v) => set("chat.welcome", v)} />
      </Panel>
    </>
  );
}

export function HeroPanel({ draft, set }) {
  const hero = draft.hero;

  return (
    <>
      <Panel title="Главный экран" description="Первый экран сайта: заголовок, подзаголовок и призывы к действию.">
        <Field label="Плашка над заголовком" value={hero.badge} onChange={(v) => set("hero.badge", v)} />
        <TextArea label="Заголовок H1" rows={2} value={hero.title} onChange={(v) => set("hero.title", v)} />
        <TextArea label="Подзаголовок" rows={3} value={hero.subtitle} onChange={(v) => set("hero.subtitle", v)} />
        <Grid>
          <Field label="Кнопка 1 — текст" value={hero.primaryCta.label} onChange={(v) => set("hero.primaryCta.label", v)} />
          <Field label="Кнопка 1 — ссылка" value={hero.primaryCta.href} onChange={(v) => set("hero.primaryCta.href", v)} />
          <Field label="Кнопка 2 — текст" value={hero.secondaryCta.label} onChange={(v) => set("hero.secondaryCta.label", v)} />
          <Field label="Кнопка 2 — ссылка" value={hero.secondaryCta.href} onChange={(v) => set("hero.secondaryCta.href", v)} />
        </Grid>
      </Panel>

      <Panel title="Фотография">
        <ImageField label="Изображение" value={hero.image} onChange={(v) => set("hero.image", v)} />
        <Field label="Описание изображения (alt)" value={hero.imageAlt} onChange={(v) => set("hero.imageAlt", v)} />
        <Grid>
          <Field label="Подпись на карточке" value={hero.imageCardTitle} onChange={(v) => set("hero.imageCardTitle", v)} />
          <Field label="Вторая строка карточки" value={hero.imageCardText} onChange={(v) => set("hero.imageCardText", v)} />
        </Grid>
      </Panel>

      <Panel title="Преимущества под заголовком" description="Четыре короткие плашки — на главном экране они отображаются как список.">
        <ArrayEditor
          items={hero.features}
          onChange={(v) => set("hero.features", v)}
          create={{ icon: "shield", title: "Новое преимущество" }}
          title="Преимущество"
          renderTitle={(item) => item.title || "Без названия"}
        >
          {(item, update) => (
            <Grid>
              <Select label="Иконка" value={item.icon} onChange={(v) => update({ icon: v })} options={iconOptions} />
              <Field label="Название" value={item.title} onChange={(v) => update({ title: v })} />
            </Grid>
          )}
        </ArrayEditor>
      </Panel>

      <Panel title="Цифры" description="Показываются под кнопками на главном экране.">
        <ArrayEditor
          items={hero.stats}
          onChange={(v) => set("hero.stats", v)}
          create={{ value: "0", label: "Новый показатель" }}
          title="Показатель"
          renderTitle={(item) => `${item.value} — ${item.label}`}
        >
          {(item, update) => (
            <Grid>
              <Field label="Значение" value={item.value} onChange={(v) => update({ value: v })} />
              <Field label="Подпись" value={item.label} onChange={(v) => update({ label: v })} />
            </Grid>
          )}
        </ArrayEditor>
      </Panel>

      <Panel title="Быстрые действия" description="Полоса под первым экраном: запись, вопрос, оплата, тесты.">
        <ArrayEditor
          items={draft.quickActions}
          onChange={(v) => set("quickActions", v)}
          create={{ icon: "calendar", title: "Новое действие", text: "Описание", href: "#contacts" }}
          title="Действие"
          renderTitle={(item) => item.title || "Без названия"}
        >
          {(item, update) => (
            <>
              <Grid>
                <Select label="Иконка" value={item.icon} onChange={(v) => update({ icon: v })} options={iconOptions} />
                <Field label="Заголовок" value={item.title} onChange={(v) => update({ title: v })} />
                <Field label="Описание" value={item.text} onChange={(v) => update({ text: v })} />
                <Field label="Ссылка" value={item.href} onChange={(v) => update({ href: v })} />
              </Grid>
            </>
          )}
        </ArrayEditor>
      </Panel>
    </>
  );
}

export function DirectionsPanel({ draft, set }) {
  const directions = draft.directions;
  const clinics = draft.site.clinics || [];
  const clinicOptions = [
    ...(clinics.length
      ? clinics.map((clinic) => ({ value: clinic.id, label: clinic.name }))
      : [{ value: "psi", label: "Семейная Практика" }]),
    { value: "both", label: "Обе клиники" },
  ];

  return (
    <>
      <Panel title="Заголовок раздела">
        <Field label="Надзаголовок" value={directions.eyebrow} onChange={(v) => set("directions.eyebrow", v)} />
        <TextArea label="Заголовок" rows={2} value={directions.title} onChange={(v) => set("directions.title", v)} />
        <TextArea label="Описание" rows={2} value={directions.text} onChange={(v) => set("directions.text", v)} />
      </Panel>

      <Panel
        title="Направления"
        description="Каждое направление — карточка и колонка в меню «Услуги». Укажите, в какой клинике оно доступно."
      >
        <ArrayEditor
          items={directions.items}
          onChange={(v) => set("directions.items", v)}
          create={{
            title: "Новое направление",
            description: "",
            icon: "sparkles",
            tone: "violet",
            clinic: clinics[0]?.id || "psi",
            items: ["Услуга"],
            link: "#contacts",
          }}
          title="Направление"
          addLabel="Добавить направление"
          renderTitle={(item) => item.title || "Без названия"}
        >
          {(item, update) => (
            <>
              <Grid cols={3}>
                <Field label="Название" value={item.title} onChange={(v) => update({ title: v })} />
                <Select label="Иконка" value={item.icon} onChange={(v) => update({ icon: v })} options={iconOptions} />
                <Select label="Цвет" value={item.tone} onChange={(v) => update({ tone: v })} options={toneOptions} />
              </Grid>
              <Select
                label="Клиника"
                value={item.clinic || "psi"}
                onChange={(v) => update({ clinic: v })}
                options={clinicOptions}
                hint="От выбора зависит, в какой клинике показывать направление."
              />
              <TextArea label="Описание" rows={2} value={item.description} onChange={(v) => update({ description: v })} />
              <ListField
                label="Список услуг"
                value={item.items}
                onChange={(v) => update({ items: v })}
                rows={7}
              />
              <Field label="Ссылка «Подробнее»" value={item.link} onChange={(v) => update({ link: v })} />
            </>
          )}
        </ArrayEditor>
      </Panel>
    </>
  );
}

export function AboutPanel({ draft, set }) {
  const about = draft.about;

  return (
    <>
      <Panel title="О клинике">
        <Field label="Надзаголовок" value={about.eyebrow} onChange={(v) => set("about.eyebrow", v)} />
        <TextArea label="Заголовок" rows={2} value={about.title} onChange={(v) => set("about.title", v)} />
        <TextArea label="Текст" rows={4} value={about.text} onChange={(v) => set("about.text", v)} />
        <ListField label="Преимущества (чек-лист)" value={about.bullets} onChange={(v) => set("about.bullets", v)} rows={5} />
        <Grid>
          <Field label="Кнопка — текст" value={about.cta.label} onChange={(v) => set("about.cta.label", v)} />
          <Field label="Кнопка — ссылка" value={about.cta.href} onChange={(v) => set("about.cta.href", v)} />
        </Grid>
      </Panel>

      <Panel title="Цифры">
        <ArrayEditor
          items={about.stats}
          onChange={(v) => set("about.stats", v)}
          create={{ value: "0", label: "Новый показатель" }}
          title="Показатель"
          renderTitle={(item) => `${item.value} — ${item.label}`}
        >
          {(item, update) => (
            <Grid>
              <Field label="Значение" value={item.value} onChange={(v) => update({ value: v })} />
              <Field label="Подпись" value={item.label} onChange={(v) => update({ label: v })} />
            </Grid>
          )}
        </ArrayEditor>
      </Panel>

      <Panel title="Фотографии" description="Первая фотография — большая, две следующие — маленькие.">
        <ArrayEditor
          items={about.images}
          onChange={(v) => set("about.images", v)}
          create={{ src: "/images/gallery-2.webp", alt: "Фотография клиники" }}
          title="Фотография"
          renderTitle={(item, index) => `Фото ${index + 1}`}
        >
          {(item, update) => (
            <>
              <ImageField label="Изображение" value={item.src} onChange={(v) => update({ src: v })} />
              <Field label="Описание (alt)" value={item.alt} onChange={(v) => update({ alt: v })} />
            </>
          )}
        </ArrayEditor>
      </Panel>
    </>
  );
}

export function StationarPanel({ draft, set }) {
  const stationar = draft.stationar;

  return (
    <>
      <Panel title="Раздел «Стационар»">
        <Field label="Надзаголовок" value={stationar.eyebrow} onChange={(v) => set("stationar.eyebrow", v)} />
        <TextArea label="Заголовок" rows={2} value={stationar.title} onChange={(v) => set("stationar.title", v)} />
        <TextArea label="Описание" rows={3} value={stationar.text} onChange={(v) => set("stationar.text", v)} />
      </Panel>

      <Panel title="Палаты и тарифы">
        <ArrayEditor
          items={stationar.plans}
          onChange={(v) => set("stationar.plans", v)}
          create={{
            name: "Новая палата",
            price: "от 0 ₽",
            unit: "в сутки",
            description: "",
            image: "/images/stationar-standart.webp",
            featured: false,
            features: ["Услуга"],
          }}
          title="Палата"
          addLabel="Добавить палату"
          renderTitle={(item) => item.name || "Без названия"}
        >
          {(item, update) => (
            <>
              <Grid cols={3}>
                <Field label="Название" value={item.name} onChange={(v) => update({ name: v })} />
                <Field label="Цена" value={item.price} onChange={(v) => update({ price: v })} />
                <Field label="Единица" value={item.unit} onChange={(v) => update({ unit: v })} />
              </Grid>
              <TextArea label="Описание" rows={2} value={item.description} onChange={(v) => update({ description: v })} />
              <ImageField label="Фотография палаты" value={item.image} onChange={(v) => update({ image: v })} />
              <Toggle
                label="Выделить тариф"
                hint="Показывается с акцентной рамкой и плашкой «Рекомендуем»."
                checked={item.featured}
                onChange={(v) => update({ featured: v })}
              />
              <ListField label="Что входит" value={item.features} onChange={(v) => update({ features: v })} rows={7} />
            </>
          )}
        </ArrayEditor>
      </Panel>
    </>
  );
}

export function ChiefPanel({ draft, set }) {
  const chief = draft.chief;

  return (
    <>
      <Panel title="Колонка главного врача">
        <Field label="Надзаголовок" value={chief.eyebrow} onChange={(v) => set("chief.eyebrow", v)} />
        <TextArea label="Заголовок" rows={2} value={chief.title} onChange={(v) => set("chief.title", v)} />
        <Grid>
          <Field label="Имя" value={chief.name} onChange={(v) => set("chief.name", v)} />
          <Field label="Должность" value={chief.role} onChange={(v) => set("chief.role", v)} />
        </Grid>
        <ImageField label="Фотография" value={chief.photo} onChange={(v) => set("chief.photo", v)} />
        <TextArea label="Цитата" rows={4} value={chief.quote} onChange={(v) => set("chief.quote", v)} />
      </Panel>

      <Panel title="Записи и новости">
        <ArrayEditor
          items={chief.posts}
          onChange={(v) => set("chief.posts", v)}
          create={{ date: "2026", title: "Новая запись", excerpt: "", link: "#" }}
          title="Запись"
          addLabel="Добавить запись"
          renderTitle={(item) => item.title || "Без названия"}
        >
          {(item, update) => (
            <>
              <Grid>
                <Field label="Дата" value={item.date} onChange={(v) => update({ date: v })} />
                <Field label="Ссылка" value={item.link} onChange={(v) => update({ link: v })} />
              </Grid>
              <Field label="Заголовок" value={item.title} onChange={(v) => update({ title: v })} />
              <TextArea label="Короткое описание" rows={2} value={item.excerpt} onChange={(v) => update({ excerpt: v })} />
            </>
          )}
        </ArrayEditor>
      </Panel>
    </>
  );
}

export function AdvantagesPanel({ draft, set }) {
  const advantages = draft.advantages;

  return (
    <>
      <Panel title="Почему нам доверяют">
        <Field label="Надзаголовок" value={advantages.eyebrow} onChange={(v) => set("advantages.eyebrow", v)} />
        <TextArea label="Заголовок" rows={2} value={advantages.title} onChange={(v) => set("advantages.title", v)} />
        <TextArea label="Описание" rows={2} value={advantages.text} onChange={(v) => set("advantages.text", v)} />
      </Panel>

      <Panel title="Преимущества">
        <ArrayEditor
          items={advantages.items}
          onChange={(v) => set("advantages.items", v)}
          create={{ icon: "shield", title: "Новое преимущество", text: "" }}
          title="Преимущество"
          renderTitle={(item) => item.title || "Без названия"}
        >
          {(item, update) => (
            <>
              <Grid>
                <Select label="Иконка" value={item.icon} onChange={(v) => update({ icon: v })} options={iconOptions} />
                <Field label="Заголовок" value={item.title} onChange={(v) => update({ title: v })} />
              </Grid>
              <TextArea label="Описание" rows={2} value={item.text} onChange={(v) => update({ text: v })} />
            </>
          )}
        </ArrayEditor>
      </Panel>
    </>
  );
}

export function CtaPanel({ draft, set }) {
  const cta = draft.cta;

  return (
    <Panel title="Призыв к действию" description="Фиолетовый блок с кнопками, расположенный перед специалистами.">
      <TextArea label="Заголовок" rows={2} value={cta.title} onChange={(v) => set("cta.title", v)} />
      <TextArea label="Описание" rows={2} value={cta.text} onChange={(v) => set("cta.text", v)} />
      <Grid>
        <Field label="Кнопка 1 — текст" value={cta.primary.label} onChange={(v) => set("cta.primary.label", v)} />
        <Field label="Кнопка 1 — ссылка" value={cta.primary.href} onChange={(v) => set("cta.primary.href", v)} />
        <Field label="Кнопка 2 — текст" value={cta.secondary.label} onChange={(v) => set("cta.secondary.label", v)} />
        <Field label="Кнопка 2 — ссылка" value={cta.secondary.href} onChange={(v) => set("cta.secondary.href", v)} />
      </Grid>
    </Panel>
  );
}

function ClinicChecks({ clinics, value = [], onChange }) {
  return (
    <div className="a-field">
      <span className="a-label">Клиники, где ведёт приём</span>
      <div className="a-checks">
        {clinics.map((clinic) => (
          <label className="a-check" key={clinic.id}>
            <input
              type="checkbox"
              checked={value.includes(clinic.id)}
              onChange={(event) =>
                onChange(
                  event.target.checked
                    ? [...new Set([...value, clinic.id])]
                    : value.filter((id) => id !== clinic.id)
                )
              }
            />
            <span className="a-check__box">
              <Icon name="check" size={12} strokeWidth={3} />
            </span>
            <span>
              <strong>{clinic.name}</strong>
              <em>{clinic.address}</em>
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}

export function DoctorsPanel({ draft, set }) {
  const doctors = draft.doctors;
  const clinics = draft.site.clinics || [];

  return (
    <>
      <Panel title="Раздел «Специалисты»">
        <Field label="Надзаголовок" value={doctors.eyebrow} onChange={(v) => set("doctors.eyebrow", v)} />
        <TextArea label="Заголовок" rows={2} value={doctors.title} onChange={(v) => set("doctors.title", v)} />
        <TextArea label="Описание" rows={2} value={doctors.text} onChange={(v) => set("doctors.text", v)} />
        <ListField
          label="Фильтры"
          value={doctors.filters}
          onChange={(v) => set("doctors.filters", v)}
          hint="Значения фильтров должны совпадать с тегами специалистов."
        />
      </Panel>

      <Panel
        title="Специалисты и расписание"
        description="У каждого врача есть карточка, клиники приёма и слоты. Новый специалист сразу получает свободные окна на ближайшие дни."
      >
        <ArrayEditor
          items={doctors.items}
          onChange={(v) => set("doctors.items", v)}
          create={() => ({
            id: `doctor-${Date.now()}`,
            name: "Новый специалист",
            role: "",
            photo: "",
            price: "от 0 ₽",
            tags: ["Психология"],
            specializations: ["Психология"],
            locations: [clinics[0]?.address?.replace("Нижний Новгород, ", "") || "Новая, 17Б"],
            clinics: [clinics[0]?.id || "psi"],
            about: "",
            experience: "",
            education: "",
            slots: makeDefaultDoctorSlots(clinics, "от 0 ₽"),
          })}
          title="Специалист"
          addLabel="Добавить специалиста"
          renderTitle={(item) => item.name || "Без имени"}
        >
          {(item, update) => (
            <>
              <Grid>
                <Field label="Имя и фамилия" value={item.name} onChange={(v) => update({ name: v })} />
                <Field label="Должность" value={item.role} onChange={(v) => update({ role: v })} />
                <Field label="Стоимость приёма" value={item.price} onChange={(v) => update({ price: v })} />
              </Grid>
              <ClinicChecks
                clinics={clinics}
                value={item.clinics || []}
                onChange={(v) => update({ clinics: v })}
              />
              <ImageField label="Фотография" value={item.photo} onChange={(v) => update({ photo: v })} />
              <Grid>
                <Field label="Стаж" value={item.experience} onChange={(v) => update({ experience: v })} />
                <Field label="Образование" value={item.education} onChange={(v) => update({ education: v })} />
              </Grid>
              <TextArea label="О враче" rows={3} value={item.about} onChange={(v) => update({ about: v })} />
              <Grid>
                <ListField
                  label="Теги для фильтра"
                  value={item.tags}
                  onChange={(v) => update({ tags: v })}
                  rows={4}
                  hint="Например: Психиатрия, Психотерапия"
                />
                <ListField
                  label="Специализации"
                  value={item.specializations}
                  onChange={(v) => update({ specializations: v })}
                  rows={4}
                />
              </Grid>
              <ListField
                label="Где ведёт приём"
                value={item.locations}
                onChange={(v) => update({ locations: v })}
                rows={3}
              />

              <div className="a-slots-wrap">
                <div className="a-slots-wrap__head">
                  <div>
                    <strong>Слоты для записи</strong>
                    <span>Пациент увидит свободные окна в карточке врача.</span>
                  </div>
                </div>
                <SlotsEditor doctor={item} clinics={clinics} update={update} />
              </div>
            </>
          )}
        </ArrayEditor>
      </Panel>
    </>
  );
}

export function VideosPanel({ draft, set }) {
  const videos = draft.videos;

  return (
    <>
      <Panel title="Раздел «Видео»">
        <Field label="Надзаголовок" value={videos.eyebrow} onChange={(v) => set("videos.eyebrow", v)} />
        <TextArea label="Заголовок" rows={2} value={videos.title} onChange={(v) => set("videos.title", v)} />
        <TextArea label="Описание" rows={2} value={videos.text} onChange={(v) => set("videos.text", v)} />
        <Grid>
          <Field label="Ссылка «Все видео» — текст" value={videos.linkLabel} onChange={(v) => set("videos.linkLabel", v)} />
          <Field label="Ссылка «Все видео» — адрес" value={videos.linkHref} onChange={(v) => set("videos.linkHref", v)} />
        </Grid>
      </Panel>

      <Panel title="Видео" description="Для вставки используется идентификатор ролика YouTube.">
        <ArrayEditor
          items={videos.items}
          onChange={(v) => set("videos.items", v)}
          create={{ title: "Новое видео", thumb: "/images/video-1.webp", youtubeId: "" }}
          title="Видео"
          renderTitle={(item) => item.title || "Без названия"}
        >
          {(item, update) => (
            <>
              <Grid>
                <Field label="Заголовок" value={item.title} onChange={(v) => update({ title: v })} />
                <Field
                  label="YouTube ID"
                  value={item.youtubeId}
                  onChange={(v) => update({ youtubeId: v })}
                  hint="Например: W67wXxQGyyU"
                />
              </Grid>
              <ImageField label="Превью" value={item.thumb} onChange={(v) => update({ thumb: v })} />
            </>
          )}
        </ArrayEditor>
      </Panel>
    </>
  );
}

export function BookPanel({ draft, set }) {
  const book = draft.book;

  return (
    <>
      <Panel title="Книга">
        <Grid>
          <Field label="Надзаголовок" value={book.eyebrow} onChange={(v) => set("book.eyebrow", v)} />
          <Field label="Цена" value={book.price} onChange={(v) => set("book.price", v)} />
        </Grid>
        <TextArea label="Название" rows={2} value={book.title} onChange={(v) => set("book.title", v)} />
        <Field label="Автор" value={book.subtitle} onChange={(v) => set("book.subtitle", v)} />
        <TextArea label="Описание" rows={5} value={book.description} onChange={(v) => set("book.description", v)} />
        <TextArea label="Переводчик / редактор" rows={2} value={book.translator} onChange={(v) => set("book.translator", v)} />
        <ImageField label="Обложка" value={book.cover} onChange={(v) => set("book.cover", v)} />
      </Panel>

      <Panel title="Заказ книги">
        <Grid>
          <Field label="Телефон" value={book.phone} onChange={(v) => set("book.phone", v)} />
          <Field label="Телефон для tel:" value={book.phoneHref} onChange={(v) => set("book.phoneHref", v)} />
          <Field label="Email" value={book.email} onChange={(v) => set("book.email", v)} />
          <Field label="Кнопка — текст" value={book.cta.label} onChange={(v) => set("book.cta.label", v)} />
          <Field label="Кнопка — ссылка" value={book.cta.href} onChange={(v) => set("book.cta.href", v)} />
        </Grid>
      </Panel>
    </>
  );
}

export function ReviewsPanel({ draft, set }) {
  const reviews = draft.reviews;

  return (
    <>
      <Panel title="Раздел «Отзывы»">
        <Field label="Надзаголовок" value={reviews.eyebrow} onChange={(v) => set("reviews.eyebrow", v)} />
        <TextArea label="Заголовок" rows={2} value={reviews.title} onChange={(v) => set("reviews.title", v)} />
        <TextArea label="Описание" rows={2} value={reviews.text} onChange={(v) => set("reviews.text", v)} />
      </Panel>

      <Panel title="Отзывы">
        <ArrayEditor
          items={reviews.items}
          onChange={(v) => set("reviews.items", v)}
          create={{ author: "Имя", meta: "Психотерапия", rating: 5, text: "" }}
          title="Отзыв"
          addLabel="Добавить отзыв"
          renderTitle={(item) => item.author || "Без имени"}
        >
          {(item, update) => (
            <>
              <Grid cols={3}>
                <Field label="Автор" value={item.author} onChange={(v) => update({ author: v })} />
                <Field label="Тип услуги" value={item.meta} onChange={(v) => update({ meta: v })} />
                <Field
                  label="Оценка (1–5)"
                  type="number"
                  value={item.rating}
                  onChange={(v) => update({ rating: Math.min(5, Math.max(1, v)) })}
                />
              </Grid>
              <TextArea label="Текст отзыва" rows={4} value={item.text} onChange={(v) => update({ text: v })} />
            </>
          )}
        </ArrayEditor>
      </Panel>
    </>
  );
}

export function ContactsPanel({ draft, set }) {
  const contacts = draft.contacts;

  return (
    <>
      <Panel title="Контактный блок">
        <Field label="Надзаголовок" value={contacts.eyebrow} onChange={(v) => set("contacts.eyebrow", v)} />
        <TextArea label="Заголовок" rows={2} value={contacts.title} onChange={(v) => set("contacts.title", v)} />
        <TextArea label="Описание" rows={3} value={contacts.text} onChange={(v) => set("contacts.text", v)} />
        <Grid>
          <Field label="Телефон" value={contacts.phone} onChange={(v) => set("contacts.phone", v)} />
          <Field label="Телефон для tel:" value={contacts.phoneHref} onChange={(v) => set("contacts.phoneHref", v)} />
          <Field label="Email" value={contacts.email} onChange={(v) => set("contacts.email", v)} />
          <Field label="Режим работы" value={contacts.hours} onChange={(v) => set("contacts.hours", v)} />
        </Grid>
        <ListField label="Адреса" value={contacts.addresses} onChange={(v) => set("contacts.addresses", v)} rows={3} />
        <Grid>
          <Field label="Ссылка на карту" value={contacts.mapLink} onChange={(v) => set("contacts.mapLink", v)} />
          <Field label="Подпись ссылки на карту" value={contacts.mapLabel} onChange={(v) => set("contacts.mapLabel", v)} />
        </Grid>
      </Panel>

      <Panel title="Форма заявки">
        <Grid>
          <Field label="Заголовок формы" value={contacts.formTitle} onChange={(v) => set("contacts.formTitle", v)} />
          <Field label="Текст формы" value={contacts.formText} onChange={(v) => set("contacts.formText", v)} />
        </Grid>
        <TextArea label="Согласие на обработку данных" rows={3} value={contacts.privacy} onChange={(v) => set("contacts.privacy", v)} />
        <Grid>
          <Field label="Заголовок после отправки" value={contacts.successTitle} onChange={(v) => set("contacts.successTitle", v)} />
          <Field label="Текст после отправки" value={contacts.successText} onChange={(v) => set("contacts.successText", v)} />
        </Grid>
      </Panel>
    </>
  );
}

export function SectionsPanel({ draft, set }) {
  const sections = [...(draft.layout?.sections || [])].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0)
  );
  const custom = Array.isArray(draft.customSections) ? draft.customSections : [];

  const write = (next) =>
    set(
      "layout.sections",
      next.map((section, index) => ({ ...section, order: index }))
    );

  const move = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= sections.length) return;
    const next = [...sections];
    [next[index], next[target]] = [next[target], next[index]];
    write(next);
  };

  const toggle = (id) => {
    write(
      sections.map((section) =>
        section.id === id ? { ...section, enabled: section.enabled === false } : section
      )
    );
  };

  const removeCustom = (id) => {
    if (!window.confirm("Удалить этот блок? Он исчезнет с сайта.")) return;
    set(
      "customSections",
      custom.filter((section) => section.id !== id)
    );
    set(
      "layout.sections",
      sections.filter((section) => section.id !== id)
    );
  };

  return (
    <>
      <Panel
        title="Порядок и видимость блоков"
        description="Стрелки меняют порядок блоков на главной странице. Выключенный блок скрывается с сайта, но не удаляется."
      >
        <div className="a-sections">
          {sections.map((section, index) => {
            const customSection = custom.find((item) => item.id === section.id);
            return (
              <div
                className={`a-section-row ${section.enabled === false ? "is-off" : ""}`}
                key={section.id}
              >
                <span className="a-section-row__num">{String(index + 1).padStart(2, "0")}</span>
                <span className="a-section-row__name">
                  <strong>{section.label || section.id}</strong>
                  <em>{customSection ? "Добавленный блок" : `id: ${section.id}`}</em>
                </span>
                <div className="a-section-row__actions">
                  <button type="button" onClick={() => move(index, -1)} disabled={index === 0} title="Выше">
                    <Icon name="up" size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(index, 1)}
                    disabled={index === sections.length - 1}
                    title="Ниже"
                  >
                    <Icon name="arrowDown" size={15} />
                  </button>
                  {customSection && (
                    <button
                      type="button"
                      className="is-danger"
                      onClick={() => removeCustom(section.id)}
                      title="Удалить блок"
                    >
                      <Icon name="trash" size={15} />
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  className={`a-section-row__toggle ${section.enabled === false ? "is-off" : ""}`}
                  onClick={() => toggle(section.id)}
                >
                  <i />
                  {section.enabled === false ? "Скрыт" : "Показан"}
                </button>
              </div>
            );
          })}
        </div>
      </Panel>

      <Panel
        title="Новые блоки"
        description="Добавьте собственный блок с текстом, карточками или баннером. Он сразу появится на главной в выбранном порядке."
      >
        <ArrayEditor
          items={custom}
          onChange={(value) => {
            const previous = new Set(custom.map((section) => section.id));
            const added = value.find((section) => !previous.has(section.id));
            set("customSections", value);
            if (added) {
              set("layout.sections", [
                ...sections,
                {
                  id: added.id,
                  label: added.title || "Новый блок",
                  enabled: true,
                  order: sections.length,
                },
              ]);
            } else {
              set(
                "layout.sections",
                sections.map((section) => {
                  const match = value.find((item) => item.id === section.id);
                  return match && match.title ? { ...section, label: match.title } : section;
                })
              );
            }
          }}
          create={() => ({
            id: `custom-${Date.now()}`,
            type: "cards",
            eyebrow: "Новый раздел",
            title: "Заголовок блока",
            text: "Короткое описание раздела.",
            enabled: true,
            items: [
              { title: "Первый пункт", text: "Описание пункта.", icon: "sparkles" },
              { title: "Второй пункт", text: "Описание пункта.", icon: "heart" },
            ],
            cta: { label: "Записаться", href: "#contacts" },
          })}
          title="Блок"
          addLabel="Добавить блок"
          renderTitle={(item) => item.title || "Без названия"}
        >
          {(item, update) => (
            <>
              <Grid cols={2}>
                <Field label="Заголовок" value={item.title} onChange={(v) => update({ title: v })} />
                <Select
                  label="Тип блока"
                  value={item.type || "cards"}
                  onChange={(v) => update({ type: v })}
                  options={[
                    { value: "cards", label: "Карточки" },
                    { value: "text", label: "Текст с картинкой" },
                    { value: "banner", label: "Баннер с кнопкой" },
                  ]}
                />
              </Grid>
              <Grid cols={2}>
                <Field label="Надзаголовок" value={item.eyebrow} onChange={(v) => update({ eyebrow: v })} />
                <Field label="Изображение (для текста)" value={item.image} onChange={(v) => update({ image: v })} />
              </Grid>
              <TextArea label="Текст" rows={3} value={item.text} onChange={(v) => update({ text: v })} />

              {item.type === "text" && (
                <ListField
                  label="Пункты списка"
                  value={item.bullets || []}
                  onChange={(v) => update({ bullets: v })}
                  rows={4}
                />
              )}

              {item.type === "cards" && (
                <ArrayEditor
                  items={item.items || []}
                  onChange={(v) => update({ items: v })}
                  create={{ title: "Новый пункт", text: "", icon: "sparkles" }}
                  title="Пункт"
                  addLabel="Добавить пункт"
                  renderTitle={(row) => row.title || "Без названия"}
                >
                  {(row, updateRow) => (
                    <>
                      <Grid cols={2}>
                        <Field label="Заголовок" value={row.title} onChange={(v) => updateRow({ title: v })} />
                        <Select label="Иконка" value={row.icon} onChange={(v) => updateRow({ icon: v })} options={iconOptions} />
                      </Grid>
                      <TextArea label="Текст" rows={2} value={row.text} onChange={(v) => updateRow({ text: v })} />
                    </>
                  )}
                </ArrayEditor>
              )}

              <Grid cols={2}>
                <Field
                  label="Кнопка — текст"
                  value={item.cta?.label}
                  onChange={(v) => update({ cta: { ...(item.cta || {}), label: v } })}
                />
                <Field
                  label="Кнопка — ссылка"
                  value={item.cta?.href}
                  onChange={(v) => update({ cta: { ...(item.cta || {}), href: v } })}
                />
              </Grid>
            </>
          )}
        </ArrayEditor>
      </Panel>
    </>
  );
}

export function DataPanel({ draft, setDraft, onReset, onImported }) {
  const fileRef = useRef(null);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `semeynaya-praktika-content-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const importJson = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed.site || !parsed.hero) throw new Error("bad structure");
        setDraft(parsed);
        onImported?.();
      } catch {
        window.alert("Не удалось прочитать файл. Убедитесь, что это JSON с контентом сайта.");
      }
    };
    reader.readAsText(file);
    event.target.value = "";
  };

  return (
    <>
      <Panel title="Резервные копии" description="Скачайте контент в JSON, чтобы сохранить копию или перенести данные на другой сервер.">
        <div className="a-actions">
          <button type="button" className="a-btn" onClick={exportJson}>
            <Icon name="json" size={17} />
            Скачать JSON
          </button>
          <button type="button" className="a-btn" onClick={() => fileRef.current?.click()}>
            <Icon name="save" size={17} />
            Загрузить JSON
          </button>
          <input ref={fileRef} type="file" accept="application/json" hidden onChange={importJson} />
        </div>
        <p className="a-hint">
          Загруженные данные попадут в форму и будут сохранены только после нажатия «Сохранить изменения».
        </p>
      </Panel>

      <Panel title="Сброс настроек" description="Вернуть весь контент к исходному состоянию. Действие нельзя отменить.">
        <button type="button" className="a-btn a-btn--danger" onClick={onReset}>
          <Icon name="reset" size={17} />
          Сбросить контент
        </button>
      </Panel>

      <Panel title="Доступ и хранение">
        <div className="a-info">
          <Icon name="lock" size={18} />
          <div>
            <strong>Пароль администратора</strong>
            <p>
              Задаётся переменной окружения <code>ADMIN_PASSWORD</code> при запуске сервера. По умолчанию —{" "}
              <code>admin123</code>. Обязательно смените пароль перед публикацией.
            </p>
          </div>
        </div>
        <div className="a-info">
          <Icon name="json" size={18} />
          <div>
            <strong>Где хранится контент</strong>
            <p>
              Файл <code>data/content.json</code> на сервере. Резервная копия исходного состояния —{" "}
              <code>data/default-content.json</code>.
            </p>
          </div>
        </div>
        <div className="a-info">
          <Icon name="inbox" size={18} />
          <div>
            <strong>Заявки с сайта</strong>
            <p>
              Сохраняются в <code>data/requests.json</code> и доступны в разделе «Заявки». Если сервер недоступен,
              заявки сохраняются в браузере администратора.
            </p>
          </div>
        </div>
      </Panel>
    </>
  );
}
