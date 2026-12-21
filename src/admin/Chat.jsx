import { useEffect, useRef, useState } from "react";
import Icon from "../components/Icon";
import { Panel } from "./fields";
import {
  apiDeleteChatThread,
  apiGetChatThread,
  apiGetChatThreads,
  apiReplyChatThread,
  apiUpdateChatThread,
} from "../lib/api";

function formatTime(value) {
  try {
    return new Intl.DateTimeFormat("ru-RU", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(value));
  } catch {
    return value;
  }
}

export default function Chat({ onUnauthorized }) {
  const [threads, setThreads] = useState([]);
  const [state, setState] = useState("loading");
  const [error, setError] = useState("");
  const [activeId, setActiveId] = useState("");
  const [thread, setThread] = useState(null);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const listRef = useRef(null);

  const fail = (err, fallback) => {
    if (err.status === 401) onUnauthorized();
    else setError(fallback);
  };

  const loadThreads = async (silent = false) => {
    if (!silent) {
      setState("loading");
      setError("");
    }
    try {
      const data = await apiGetChatThreads();
      const list = Array.isArray(data) ? data : [];
      setThreads(list);
      setState("ready");
      if (list.length) {
        setActiveId((prev) => (prev && list.some((item) => item.id === prev) ? prev : list[0].id));
      } else {
        setActiveId("");
      }
    } catch (err) {
      if (err.status === 401) onUnauthorized();
      else {
        setState("error");
        setError("Не удалось загрузить диалоги. Проверьте, что сервер запущен.");
      }
    }
  };

  useEffect(() => {
    loadThreads();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!activeId) {
      setThread(null);
      return undefined;
    }
    let alive = true;
    const tick = async () => {
      try {
        const data = await apiGetChatThread(activeId);
        if (!alive) return;
        setThread(data);
        setThreads((prev) =>
          prev.map((item) =>
            item.id === activeId
              ? { ...item, unreadForAdmin: 0, lastMessage: data.messages?.[data.messages.length - 1]?.text || item.lastMessage }
              : item
          )
        );
      } catch (err) {
        if (!alive) return;
        if (err.status === 401) onUnauthorized();
      }
    };
    tick();
    const timer = window.setInterval(tick, 5000);
    return () => {
      alive = false;
      window.clearInterval(timer);
    };
  }, [activeId, onUnauthorized]);

  useEffect(() => {
    if (!listRef.current) return;
    listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [thread?.messages?.length, activeId]);

  const openThread = (id) => {
    setActiveId(id);
    setDraft("");
  };

  const send = async (event) => {
    event.preventDefault();
    if (!activeId || !draft.trim()) return;
    const text = draft.trim();
    setDraft("");
    setSending(true);
    try {
      const data = await apiReplyChatThread(activeId, text);
      if (data?.thread) setThread(data.thread);
      await loadThreads(true);
    } catch (err) {
      setDraft(text);
      fail(err, "Сообщение не отправилось. Попробуйте ещё раз.");
    } finally {
      setSending(false);
    }
  };

  const toggleStatus = async () => {
    if (!thread) return;
    try {
      const status = thread.status === "closed" ? "open" : "closed";
      await apiUpdateChatThread(thread.id, { status });
      setThread((prev) => ({ ...prev, status }));
      await loadThreads(true);
    } catch (err) {
      fail(err, "Не удалось изменить статус диалога");
    }
  };

  const remove = async (item) => {
    if (!window.confirm(`Удалить диалог с ${item.name}?`)) return;
    try {
      await apiDeleteChatThread(item.id);
      setThreads((prev) => prev.filter((row) => row.id !== item.id));
      if (activeId === item.id) {
        setActiveId("");
        setThread(null);
      }
    } catch (err) {
      fail(err, "Не удалось удалить диалог");
    }
  };

  const unreadTotal = threads.reduce((sum, item) => sum + (item.unreadForAdmin || 0), 0);

  return (
    <Panel
      title="Чат с пациентами"
      description="Сообщения из всплывающего чата на сайте. Отвечайте здесь — пациент увидит ответ в виджете."
    >
      <div className="a-requests__bar">
        <span className="a-requests__count">
          Диалогов: <strong>{threads.length}</strong>
          {unreadTotal > 0 && (
            <span className="a-chat-unread">
              <i />
              Новых сообщений: {unreadTotal}
            </span>
          )}
        </span>
        <button type="button" className="a-btn a-btn--ghost" onClick={() => loadThreads()} disabled={state === "loading"}>
          <Icon name="reset" size={16} />
          Обновить
        </button>
      </div>

      {state === "loading" && (
        <div className="a-empty">
          <span className="a-spinner" />
          Загружаем диалоги…
        </div>
      )}

      {state === "error" && <div className="a-empty a-empty--error">{error}</div>}

      {state === "ready" && threads.length === 0 && (
        <div className="a-empty">
          <Icon name="message" size={28} />
          Пока нет диалогов. Когда пациент напишет в чат, он появится здесь.
        </div>
      )}

      {state === "ready" && threads.length > 0 && (
        <div className="a-chat">
          <aside className="a-chat__list">
            {threads.map((item) => (
              <button
                type="button"
                key={item.id}
                className={`a-chat__thread ${activeId === item.id ? "is-active" : ""}`}
                onClick={() => openThread(item.id)}
              >
                <span className="a-chat__avatar">{item.name?.[0]?.toUpperCase() || "?"}</span>
                <span className="a-chat__thread-body">
                  <span className="a-chat__thread-top">
                    <strong>{item.name}</strong>
                    <em>{formatTime(item.updatedAt)}</em>
                  </span>
                  <span className="a-chat__thread-last">
                    {item.lastSender === "clinic" ? "Вы: " : ""}
                    {item.lastMessage || "Без сообщений"}
                  </span>
                </span>
                {item.unreadForAdmin > 0 && <i className="a-chat__dot" />}
                {item.status === "closed" && <span className="a-chat__closed">закрыт</span>}
              </button>
            ))}
          </aside>

          <section className="a-chat__window">
            {!thread ? (
              <div className="a-empty">
                <span className="a-spinner" />
                Загружаем диалог…
              </div>
            ) : (
              <>
                <header className="a-chat__head">
                  <div>
                    <strong>{thread.name}</strong>
                    <span>
                      Начат {formatTime(thread.createdAt)}
                      {thread.phone ? ` · ${thread.phone}` : ""}
                      {thread.status === "closed" ? " · закрыт" : ""}
                    </span>
                  </div>
                  <div className="a-chat__head-actions">
                    <button type="button" className="a-btn a-btn--small a-btn--ghost" onClick={toggleStatus}>
                      {thread.status === "closed" ? "Открыть" : "Закрыть"}
                    </button>
                    <button
                      type="button"
                      className="a-icon-btn is-danger"
                      onClick={() => remove(thread)}
                      title="Удалить диалог"
                    >
                      <Icon name="trash" size={15} />
                    </button>
                  </div>
                </header>

                <div className="a-chat__messages" ref={listRef}>
                  {(thread.messages || []).map((message) => (
                    <div
                      className={`a-chat__message a-chat__message--${
                        message.sender === "clinic" ? "clinic" : "visitor"
                      }`}
                      key={message.id}
                    >
                      <p>{message.text}</p>
                      <span>{formatTime(message.createdAt)}</span>
                    </div>
                  ))}
                </div>

                <form className="a-chat__compose" onSubmit={send}>
                  <textarea
                    rows={2}
                    placeholder="Ответ пациенту…"
                    value={draft}
                    maxLength={2000}
                    onChange={(event) => setDraft(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" && !event.shiftKey) {
                        event.preventDefault();
                        send(event);
                      }
                    }}
                  />
                  <button type="submit" className="a-btn a-btn--primary" disabled={sending || !draft.trim()}>
                    <Icon name="send" size={16} />
                    Отправить
                  </button>
                </form>
              </>
            )}
          </section>
        </div>
      )}
    </Panel>
  );
}
