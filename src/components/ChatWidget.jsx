import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import { useContent } from "../content/ContentContext";
import {
  apiCreateChatThread,
  apiGetChatThread,
  apiSendChatMessage,
} from "../lib/api";
import { LIMITS, validateName, validatePhone, validateText } from "../../shared/validation.js";

const THREAD_KEY = "sp-chat-thread-v1";

function readThread() {
  try {
    const raw = localStorage.getItem(THREAD_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveThread(thread) {
  try {
    if (thread) localStorage.setItem(THREAD_KEY, JSON.stringify(thread));
    else localStorage.removeItem(THREAD_KEY);
  } catch {
    /* ignore */
  }
}

function messageTime(value) {
  try {
    return new Intl.DateTimeFormat("ru-RU", { hour: "2-digit", minute: "2-digit" }).format(
      new Date(value)
    );
  } catch {
    return "";
  }
}

export default function ChatWidget() {
  const { content } = useContent();
  const { chat, site } = content;
  const [thread, setThread] = useState(readThread);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [unread, setUnread] = useState(0);
  const [form, setForm] = useState({ name: "", phone: "", text: "", website: "" });
  const [draft, setDraft] = useState("");
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});
  const listRef = useRef(null);

  const loadThread = async (target = thread) => {
    if (!target?.id || !target?.token) return;
    try {
      const data = await apiGetChatThread(target.id, target.token);
      if (data?.messages) {
        setMessages(data.messages);
        setThread((prev) => {
          const next = { ...prev, ...target, id: data.id, token: target.token };
          saveThread(next);
          return next;
        });
      }
    } catch (err) {
      if (err.status === 404 || err.status === 403) {
        saveThread(null);
        setThread(null);
        setMessages([]);
      }
    }
  };

  useEffect(() => {
    if (!thread) return undefined;
    let alive = true;
    const tick = async () => {
      if (!alive) return;
      try {
        const data = await apiGetChatThread(thread.id, thread.token);
        if (alive && data?.messages) {
          setMessages(data.messages);
          setUnread(0);
        }
      } catch (err) {
        if (alive && (err.status === 404 || err.status === 403)) {
          saveThread(null);
          setThread(null);
          setMessages([]);
        }
      }
    };
    tick();
    const timer = window.setInterval(tick, 6000);
    return () => {
      alive = false;
      window.clearInterval(timer);
    };
  }, [thread?.id, thread?.token]);

  useEffect(() => {
    if (!thread || open) return undefined;
    let alive = true;
    const check = async () => {
      try {
        const data = await apiGetChatThread(thread.id, thread.token);
        if (!alive) return;
        setUnread(Number(data?.unreadForVisitor) || 0);
      } catch {
        /* ignore */
      }
    };
    check();
    const timer = window.setInterval(check, 20000);
    return () => {
      alive = false;
      window.clearInterval(timer);
    };
  }, [thread?.id, thread?.token, open]);

  useEffect(() => {
    if (!open) return;
    setUnread(0);
    if (thread) loadThread(thread);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!listRef.current) return;
    listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (chat.enabled === false) return null;

  const start = async (event) => {
    event.preventDefault();
    const nameCheck = validateName(form.name);
    const phoneCheck = validatePhone(form.phone, { required: false });
    const textCheck = validateText(form.text, { label: "Вопрос" });
    const nextErrors = {};
    if (!nameCheck.ok) nextErrors.name = nameCheck.error;
    if (!phoneCheck.ok) nextErrors.phone = phoneCheck.error;
    if (!textCheck.ok) nextErrors.text = textCheck.error;
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      setError(nextErrors[Object.keys(nextErrors)[0]]);
      return;
    }
    setStatus("sending");
    setError("");
    setErrors({});
    try {
      const data = await apiCreateChatThread({
        name: nameCheck.value,
        phone: phoneCheck.value,
        text: textCheck.value,
        website: form.website,
      });
      const next = { id: data.id, token: data.token, name: nameCheck.value };
      saveThread(next);
      setThread(next);
      setMessages(data.thread?.messages || []);
      setForm({ name: "", phone: "", text: "", website: "" });
      setStatus("idle");
    } catch (err) {
      setStatus("idle");
      setError(
        err.message ||
          `Не удалось начать диалог. Позвоните нам: ${site.phone}`
      );
    }
  };

  const send = async (event) => {
    event.preventDefault();
    if (!thread) return;
    const textCheck = validateText(draft, { required: true, label: "Сообщение" });
    if (!textCheck.ok) {
      setError(textCheck.error);
      return;
    }
    const text = textCheck.value;
    setDraft("");
    setStatus("sending");
    setError("");
    const optimistic = {
      id: `local-${Date.now()}`,
      sender: "visitor",
      text,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimistic]);
    try {
      const data = await apiSendChatMessage(thread.id, thread.token, text);
      if (data?.thread?.messages) setMessages(data.thread.messages);
      setStatus("idle");
    } catch (err) {
      setStatus("idle");
      setError(
        err.status === 404 || err.status === 403
          ? "Диалог был завершён. Начните новый."
          : err.message || "Сообщение не отправилось. Проверьте связь и попробуйте ещё раз."
      );
      if (err.status === 404 || err.status === 403) {
        saveThread(null);
        setThread(null);
        setMessages([]);
      }
    }
  };

  const reset = () => {
    if (!window.confirm("Начать новый диалог? История останется у администратора.")) return;
    saveThread(null);
    setThread(null);
    setMessages([]);
    setError("");
  };

  return (
    <div className={`chat ${open ? "is-open" : ""}`}>
      {open && (
        <section className="chat__panel" aria-label={chat.title}>
          <header className="chat__head">
            <div>
              <strong>{chat.title}</strong>
              <span>
                <i />
                Онлайн-сообщения
              </span>
            </div>
            <button type="button" className="chat__close" aria-label="Закрыть чат" onClick={() => setOpen(false)}>
              <Icon name="close" size={20} />
            </button>
          </header>

          {!thread ? (
            <form className="chat__start" onSubmit={start}>
              <span className="chat__start-icon">
                <Icon name="message" size={26} />
              </span>
              <h3>Здравствуйте!</h3>
              <p>{chat.text}</p>
              <input
                className="hp-field"
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={form.website}
                onChange={(event) => setForm((prev) => ({ ...prev, website: event.target.value }))}
              />
              <label className="field">
                <span>Как к вам обращаться</span>
                <input
                  type="text"
                  placeholder="Ваше имя"
                  value={form.name}
                  onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                  autoComplete="name"
                  maxLength={LIMITS.nameMax}
                  aria-invalid={Boolean(errors.name)}
                />
                {errors.name && <em className="field__error">{errors.name}</em>}
              </label>
              <label className="field">
                <span>Телефон (необязательно)</span>
                <input
                  type="tel"
                  placeholder="+7 (___) ___-__-__"
                  value={form.phone}
                  onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))}
                  autoComplete="tel"
                  maxLength={LIMITS.phoneMax}
                  aria-invalid={Boolean(errors.phone)}
                />
                {errors.phone && <em className="field__error">{errors.phone}</em>}
              </label>
              <label className="field">
                <span>Ваш вопрос</span>
                <textarea
                  rows={3}
                  placeholder="Например: подскажите, к какому врачу записаться"
                  value={form.text}
                  onChange={(event) => setForm((prev) => ({ ...prev, text: event.target.value }))}
                  maxLength={LIMITS.textMax}
                  aria-invalid={Boolean(errors.text)}
                />
                {errors.text && <em className="field__error">{errors.text}</em>}
              </label>
              {error && <p className="contact-form__error">{error}</p>}
              <button type="submit" className="btn btn--primary btn--block" disabled={status === "sending"}>
                {status === "sending" ? "Создаём диалог…" : "Начать диалог"}
                {status !== "sending" && <Icon name="send" size={16} />}
              </button>
              <span className="chat__note">
                <Icon name="shield" size={13} />
                Анонимно. Не отправляйте данные документов.
              </span>
            </form>
          ) : (
            <>
              <div className="chat__messages" ref={listRef} aria-live="polite">
                {messages.map((message) => (
                  <div
                    className={`chat__message chat__message--${
                      message.sender === "visitor" ? "visitor" : "clinic"
                    }`}
                    key={message.id}
                  >
                    <p>{message.text}</p>
                    <span>{messageTime(message.createdAt)}</span>
                  </div>
                ))}
                {messages.length === 0 && (
                  <div className="chat__empty">
                    <span className="a-spinner" />
                    Загружаем диалог…
                  </div>
                )}
              </div>

              {error && <p className="chat__error">{error}</p>}

              <form className="chat__compose" onSubmit={send}>
                <textarea
                  rows={2}
                  placeholder={chat.placeholder || "Ваш вопрос…"}
                  value={draft}
                  maxLength={LIMITS.textMax}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      send(event);
                    }
                  }}
                />
                <button type="submit" aria-label="Отправить сообщение" disabled={status === "sending" || !draft.trim()}>
                  <Icon name="send" size={18} />
                </button>
              </form>
              <div className="chat__foot">
                <span>Отвечаем в рабочее время клиники</span>
                <button type="button" onClick={reset}>
                  Новый диалог
                </button>
              </div>
            </>
          )}
        </section>
      )}

      <button
        type="button"
        className="chat__button"
        aria-label={open ? "Свернуть чат" : chat.title}
        onClick={() => setOpen((value) => !value)}
      >
        <Icon name={open ? "close" : "message"} size={24} />
        {!open && <span>{chat.title}</span>}
        {!open && unread > 0 && <em className="chat__badge">{unread}</em>}
      </button>
    </div>
  );
}
