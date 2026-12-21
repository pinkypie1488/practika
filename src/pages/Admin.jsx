import { useEffect, useMemo, useRef, useState } from "react";
import Icon from "../components/Icon";
import { useContent } from "../content/ContentContext";
import { apiCheck, getToken, setToken } from "../lib/api";
import Login from "../admin/Login";
import Requests from "../admin/Requests";
import Appointments from "../admin/Appointments";
import Chat from "../admin/Chat";
import {
  AboutPanel,
  AdvantagesPanel,
  BookPanel,
  ChiefPanel,
  ClinicsPanel,
  ContactsPanel,
  CtaPanel,
  DataPanel,
  DirectionsPanel,
  DoctorsPanel,
  GeneralPanel,
  HeroPanel,
  ReviewsPanel,
  SectionsPanel,
  StationarPanel,
  VideosPanel,
} from "../admin/panels";

const GROUPS = [
  {
    label: "Главное",
    tabs: [
      {
        id: "general",
        label: "Общие настройки",
        icon: "settings",
        title: "Общие настройки",
        description: "Контакты клиники, адреса, лицензия и текст подвала.",
      },
      {
        id: "hero",
        label: "Главный экран",
        icon: "sparkles",
        title: "Главный экран",
        description: "Заголовок, кнопки, фотография и цифры первого экрана.",
      },
      {
        id: "directions",
        label: "Направления",
        icon: "layers",
        title: "Направления",
        description: "Карточки услуг и колонки в меню «Услуги».",
      },
      {
        id: "clinics",
        label: "Клиники",
        icon: "pin",
        title: "Две клиники",
        description: "Адреса, телефоны и описания клиник, запись и чат.",
      },
      {
        id: "sections",
        label: "Блоки сайта",
        icon: "dashboard",
        title: "Блоки главной страницы",
        description: "Скрывайте, меняйте порядок и добавляйте новые разделы.",
      },
    ],
  },
  {
    label: "Контент",
    tabs: [
      {
        id: "about",
        label: "О клинике",
        icon: "heart",
        title: "О клинике",
        description: "Текст о центре, преимущества, цифры и фотографии.",
      },
      {
        id: "stationar",
        label: "Стационар",
        icon: "stethoscope",
        title: "Стационар",
        description: "Тарифы палат, цены, фотографии и список услуг.",
      },
      {
        id: "chief",
        label: "Главный врач",
        icon: "quote",
        title: "Колонка главного врача",
        description: "Цитата, фотография и записи главного врача.",
      },
      {
        id: "advantages",
        label: "Преимущества",
        icon: "badge",
        title: "Преимущества",
        description: "Шесть причин обратиться именно в клинику.",
      },
      {
        id: "cta",
        label: "Призыв к действию",
        icon: "arrowUpRight",
        title: "Призыв к действию",
        description: "Фиолетовый блок с кнопками перед специалистами.",
      },
      {
        id: "doctors",
        label: "Специалисты",
        icon: "user",
        title: "Специалисты",
        description: "Карточки врачей, цены, специализации и фильтры.",
      },
      {
        id: "videos",
        label: "Видео",
        icon: "video",
        title: "Видео",
        description: "Ролики клиники с YouTube и превью.",
      },
      {
        id: "book",
        label: "Книга",
        icon: "book",
        title: "Книга",
        description: "Блок с книгой «Переосмысление психотерапии».",
      },
      {
        id: "reviews",
        label: "Отзывы",
        icon: "star",
        title: "Отзывы",
        description: "Отзывы пациентов и их оценки.",
      },
      {
        id: "contacts",
        label: "Контакты и форма",
        icon: "phone",
        title: "Контакты и форма",
        description: "Контактный блок, карта и форма заявки.",
      },
    ],
  },
  {
    label: "Система",
    tabs: [
      {
        id: "requests",
        label: "Заявки",
        icon: "inbox",
        title: "Заявки",
        description: "Обращения, отправленные через форму на сайте.",
      },
      {
        id: "appointments",
        label: "Записи к врачам",
        icon: "calendar",
        title: "Записи к врачам",
        description: "Записи на конкретное время из карточек специалистов.",
      },
      {
        id: "chat",
        label: "Чат",
        icon: "message",
        title: "Чат с пациентами",
        description: "Диалоги из чата на сайте и ответы администратора.",
      },
      {
        id: "data",
        label: "Данные и доступ",
        icon: "json",
        title: "Данные и доступ",
        description: "Резервные копии, сброс контента и информация о хранении.",
      },
    ],
  },
];

const ALL_TABS = GROUPS.flatMap((group) => group.tabs);

function AdminSplash() {
  return (
    <div className="admin-splash">
      <img src="/images/logo.svg" alt="Семейная Практика" />
      <span className="a-spinner" />
    </div>
  );
}

export default function Admin() {
  const [authed, setAuthed] = useState(null);

  useEffect(() => {
    if (!getToken()) {
      setAuthed(false);
      return;
    }
    apiCheck()
      .then(() => setAuthed(true))
      .catch(() => {
        setToken("");
        setAuthed(false);
      });
  }, []);

  if (authed === null) return <AdminSplash />;
  if (!authed) return <Login onSuccess={() => setAuthed(true)} />;

  return (
    <AdminPanel
      onLogout={() => {
        setToken("");
        setAuthed(false);
      }}
    />
  );
}

function AdminPanel({ onLogout }) {
  const { content, save, reset, defaults, loading, source } = useContent();
  const [draft, setDraft] = useState(content);
  const [activeTab, setActiveTab] = useState("general");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const loadedRef = useRef(false);

  useEffect(() => {
    if (!loading && !loadedRef.current) {
      setDraft(content);
      loadedRef.current = true;
    }
  }, [loading, content]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const dirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(content), [draft, content]);
  const current = ALL_TABS.find((tab) => tab.id === activeTab) || ALL_TABS[0];

  const notify = (message, type = "success") => setToast({ message, type, id: Date.now() });

  const set = (path, value) => {
    setDraft((prev) => {
      const next = { ...prev };
      const keys = path.split(".");
      let cursor = next;
      keys.forEach((key, index) => {
        if (index === keys.length - 1) {
          cursor[key] = value;
        } else {
          const currentValue = cursor[key];
          cursor[key] = Array.isArray(currentValue) ? [...currentValue] : { ...(currentValue || {}) };
          cursor = cursor[key];
        }
      });
      return next;
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const where = await save(draft);
      loadedRef.current = true;
      notify(
        where === "server" ? "Изменения сохранены на сервере" : "Сервер недоступен — сохранено в браузере",
        where === "server" ? "success" : "warning"
      );
    } catch (error) {
      if (error.status === 401) {
        notify("Сессия истекла. Войдите снова.", "error");
        window.setTimeout(onLogout, 900);
      } else {
        notify(error.message || "Не удалось сохранить изменения", "error");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!window.confirm("Вернуть весь контент к исходному состоянию? Это действие нельзя отменить.")) {
      return;
    }
    setSaving(true);
    try {
      await reset();
      setDraft(defaults);
      loadedRef.current = true;
      notify("Контент сброшен к исходному состоянию", "success");
    } catch (error) {
      if (error.status === 401) {
        notify("Сессия истекла. Войдите снова.", "error");
        window.setTimeout(onLogout, 900);
      } else {
        notify(error.message || "Не удалось сбросить контент", "error");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    if (dirty && !window.confirm("Есть несохранённые изменения. Выйти без сохранения?")) return;
    onLogout();
  };

  const changeTab = (id) => {
    setActiveTab(id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const renderPanel = () => {
    switch (activeTab) {
      case "general":
        return <GeneralPanel draft={draft} set={set} />;
      case "hero":
        return <HeroPanel draft={draft} set={set} />;
      case "directions":
        return <DirectionsPanel draft={draft} set={set} />;
      case "clinics":
        return <ClinicsPanel draft={draft} set={set} />;
      case "sections":
        return <SectionsPanel draft={draft} set={set} />;
      case "about":
        return <AboutPanel draft={draft} set={set} />;
      case "stationar":
        return <StationarPanel draft={draft} set={set} />;
      case "chief":
        return <ChiefPanel draft={draft} set={set} />;
      case "advantages":
        return <AdvantagesPanel draft={draft} set={set} />;
      case "cta":
        return <CtaPanel draft={draft} set={set} />;
      case "doctors":
        return <DoctorsPanel draft={draft} set={set} />;
      case "videos":
        return <VideosPanel draft={draft} set={set} />;
      case "book":
        return <BookPanel draft={draft} set={set} />;
      case "reviews":
        return <ReviewsPanel draft={draft} set={set} />;
      case "contacts":
        return <ContactsPanel draft={draft} set={set} />;
      case "requests":
        return <Requests onUnauthorized={onLogout} />;
      case "appointments":
        return <Appointments onUnauthorized={onLogout} />;
      case "chat":
        return <Chat onUnauthorized={onLogout} />;
      case "data":
        return (
          <DataPanel
            draft={draft}
            setDraft={(next) => {
              setDraft(next);
              notify("JSON загружен. Нажмите «Сохранить изменения».", "warning");
            }}
            onReset={handleReset}
            onImported={() => {
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        );
      default:
        return null;
    }
  };

  const sourceLabel =
    source === "server" ? "Данные с сервера" : source === "local" ? "Локальная копия" : "Демо-данные";

  return (
    <div className="admin">
      <aside className="admin__sidebar">
        <a className="admin__brand" href="/">
          <img src="/images/logo.svg" alt="Семейная Практика" />
        </a>
        <span className="admin__side-caption">Панель управления</span>

        <nav className="admin__nav" aria-label="Разделы админ-панели">
          {GROUPS.map((group) => (
            <div className="admin__nav-group" key={group.label}>
              <span className="admin__nav-label">{group.label}</span>
              {group.tabs.map((tab) => (
                <button
                  type="button"
                  key={tab.id}
                  className={`admin__nav-link ${activeTab === tab.id ? "is-active" : ""}`}
                  onClick={() => changeTab(tab.id)}
                >
                  <Icon name={tab.icon} size={17} />
                  {tab.label}
                  {activeTab === tab.id && <span className="admin__nav-dot" />}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="admin__side-foot">
          <a className="admin__side-link" href="/" target="_blank" rel="noreferrer">
            <Icon name="external" size={16} />
            Открыть сайт
          </a>
          <button type="button" className="admin__side-link" onClick={handleLogout}>
            <Icon name="logout" size={16} />
            Выйти
          </button>
        </div>
      </aside>

      <main className="admin__main">
        <header className="admin__topbar">
          <div className="admin__heading">
            <span className="admin__breadcrumb">Админ-панель / {current.label}</span>
            <h1>{current.title}</h1>
            <p>{current.description}</p>
          </div>
          <div className="admin__topbar-actions">
            {dirty && (
              <span className="admin__dirty">
                <i />
                Не сохранено
              </span>
            )}
            <span className={`admin__source admin__source--${source}`}>
              <i />
              {sourceLabel}
            </span>
            <button
              type="button"
              className="a-btn a-btn--primary"
              onClick={handleSave}
              disabled={!dirty || saving}
            >
              <Icon name="save" size={16} />
              {saving ? "Сохраняем…" : "Сохранить"}
            </button>
          </div>
        </header>

        <div className="admin__content">{renderPanel()}</div>
      </main>

      {toast && (
        <div className={`a-toast a-toast--${toast.type}`} role="status">
          <span className="a-toast__icon">
            <Icon name={toast.type === "error" ? "close" : toast.type === "warning" ? "clock" : "check"} size={15} />
          </span>
          {toast.message}
        </div>
      )}
    </div>
  );
}
