import { useEffect, useState } from "react";
import Icon from "../components/Icon";
import { Panel } from "./fields";
import { apiDeleteRequest, apiGetRequests } from "../lib/api";

function formatDate(value) {
  try {
    return new Intl.DateTimeFormat("ru-RU", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(value));
  } catch {
    return value;
  }
}

export default function Requests({ onUnauthorized }) {
  const [items, setItems] = useState([]);
  const [state, setState] = useState("loading");
  const [error, setError] = useState("");

  const load = async () => {
    setState("loading");
    setError("");
    try {
      const data = await apiGetRequests();
      setItems(Array.isArray(data) ? data : []);
      setState("ready");
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized();
        return;
      }
      setState("error");
      setError("Не удалось загрузить заявки. Проверьте, что сервер запущен.");
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const remove = async (id) => {
    if (!window.confirm("Удалить заявку?")) return;
    try {
      await apiDeleteRequest(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      if (err.status === 401) onUnauthorized();
      else window.alert("Не удалось удалить заявку");
    }
  };

  return (
    <Panel
      title="Заявки с сайта"
      description="Здесь появляются обращения из формы «Записаться на приём»."
    >
      <div className="a-requests__bar">
        <span className="a-requests__count">
          Всего заявок: <strong>{items.length}</strong>
        </span>
        <button type="button" className="a-btn a-btn--ghost" onClick={load} disabled={state === "loading"}>
          <Icon name="reset" size={16} />
          Обновить
        </button>
      </div>

      {state === "loading" && (
        <div className="a-empty">
          <span className="a-spinner" />
          Загружаем заявки…
        </div>
      )}

      {state === "error" && <div className="a-empty a-empty--error">{error}</div>}

      {state === "ready" && items.length === 0 && (
        <div className="a-empty">
          <Icon name="inbox" size={28} />
          Пока нет заявок. Они появятся здесь после отправки формы на сайте.
        </div>
      )}

      {state === "ready" && items.length > 0 && (
        <div className="a-requests">
          {items.map((item) => (
            <article className="a-request" key={item.id}>
              <div className="a-request__head">
                <div>
                  <strong>{item.name}</strong>
                  <span>{formatDate(item.createdAt)}</span>
                </div>
                <button
                  type="button"
                  className="a-icon-btn is-danger"
                  onClick={() => remove(item.id)}
                  title="Удалить заявку"
                >
                  <Icon name="trash" size={16} />
                </button>
              </div>
              <a className="a-request__phone" href={`tel:${item.phone}`}>
                <Icon name="phone" size={15} />
                {item.phone}
              </a>
              {item.message && <p className="a-request__message">{item.message}</p>}
            </article>
          ))}
        </div>
      )}
    </Panel>
  );
}
