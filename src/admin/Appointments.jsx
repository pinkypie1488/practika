import { useEffect, useMemo, useState } from "react";
import Icon from "../components/Icon";
import { Panel } from "./fields";
import {
  apiDeleteAppointment,
  apiGetAppointments,
  apiUpdateAppointment,
} from "../lib/api";

function formatDate(value) {
  if (!value) return "";
  try {
    return new Intl.DateTimeFormat("ru-RU", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    }).format(new Date(`${value}T12:00:00`));
  } catch {
    return value;
  }
}

function formatCreated(value) {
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

const STATUS = {
  new: { label: "Новая", tone: "new" },
  confirmed: { label: "Подтверждена", tone: "confirmed" },
  done: { label: "Завершена", tone: "done" },
  cancelled: { label: "Отменена", tone: "cancelled" },
};

export default function Appointments({ onUnauthorized }) {
  const [items, setItems] = useState([]);
  const [state, setState] = useState("loading");
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [busyId, setBusyId] = useState("");

  const load = async () => {
    setState("loading");
    setError("");
    try {
      const data = await apiGetAppointments();
      setItems(Array.isArray(data) ? data : []);
      setState("ready");
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized();
        return;
      }
      setState("error");
      setError("Не удалось загрузить записи. Проверьте, что сервер запущен.");
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const counts = useMemo(() => {
    const result = { all: items.length, new: 0, confirmed: 0, done: 0, cancelled: 0 };
    items.forEach((item) => {
      result[item.status] = (result[item.status] || 0) + 1;
    });
    return result;
  }, [items]);

  const visible = filter === "all" ? items : items.filter((item) => item.status === filter);

  const setStatus = async (item, status) => {
    setBusyId(item.id);
    try {
      const data = await apiUpdateAppointment(item.id, { status });
      setItems((prev) =>
        prev.map((row) => (row.id === item.id ? { ...row, ...(data.appointment || { status }) } : row))
      );
    } catch (err) {
      if (err.status === 401) onUnauthorized();
      else window.alert("Не удалось изменить статус записи");
    } finally {
      setBusyId("");
    }
  };

  const remove = async (item) => {
    if (!window.confirm(`Удалить запись к врачу ${item.doctorName}?`)) return;
    try {
      await apiDeleteAppointment(item.id);
      setItems((prev) => prev.filter((row) => row.id !== item.id));
    } catch (err) {
      if (err.status === 401) onUnauthorized();
      else window.alert("Не удалось удалить запись");
    }
  };

  return (
    <Panel
      title="Записи к врачам"
      description="Пациенты записываются сами через карточку врача. Подтвердите запись звонком и отметьте статус."
    >
      <div className="a-requests__bar">
        <div className="a-ap-filter">
          {[
            ["all", "Все"],
            ["new", "Новые"],
            ["confirmed", "Подтверждённые"],
            ["done", "Завершённые"],
            ["cancelled", "Отменённые"],
          ].map(([value, label]) => (
            <button
              type="button"
              key={value}
              className={`a-ap-filter__btn ${filter === value ? "is-active" : ""}`}
              onClick={() => setFilter(value)}
            >
              {label}
              <span>{counts[value] ?? 0}</span>
            </button>
          ))}
        </div>
        <button type="button" className="a-btn a-btn--ghost" onClick={load} disabled={state === "loading"}>
          <Icon name="reset" size={16} />
          Обновить
        </button>
      </div>

      {state === "loading" && (
        <div className="a-empty">
          <span className="a-spinner" />
          Загружаем записи…
        </div>
      )}

      {state === "error" && <div className="a-empty a-empty--error">{error}</div>}

      {state === "ready" && visible.length === 0 && (
        <div className="a-empty">
          <Icon name="calendar" size={28} />
          Записей пока нет. Они появятся здесь, когда пациент выберет время в карточке врача.
        </div>
      )}

      {state === "ready" && visible.length > 0 && (
        <div className="a-appointments">
          {visible.map((item) => {
            const status = STATUS[item.status] || STATUS.new;
            return (
              <article className={`a-appointment a-appointment--${status.tone}`} key={item.id}>
                <div className="a-appointment__head">
                  <div>
                    <strong>{item.name}</strong>
                    <a href={`tel:${item.phone}`}>
                      <Icon name="phone" size={13} />
                      {item.phone}
                    </a>
                  </div>
                  <span className={`a-status a-status--${status.tone}`}>{status.label}</span>
                </div>

                <div className="a-appointment__body">
                  <div className="a-appointment__slot">
                    <span className="a-appointment__slot-icon">
                      <Icon name="calendar" size={18} />
                    </span>
                    <div>
                      <strong>
                        {item.date ? formatDate(item.date) : "Дата уточняется"}
                        {item.time ? `, ${item.time}` : ""}
                      </strong>
                      <span>{item.doctorName}</span>
                      <em>{item.doctorRole}</em>
                    </div>
                  </div>
                  <div className="a-appointment__meta">
                    {item.clinicName && (
                      <span>
                        <Icon name="pin" size={13} />
                        {item.clinicName}
                      </span>
                    )}
                    <span>
                      <Icon name="clock" size={13} />
                      {formatCreated(item.createdAt)}
                    </span>
                  </div>
                </div>

                {item.comment && <p className="a-appointment__comment">{item.comment}</p>}

                <div className="a-appointment__actions">
                  {item.status !== "confirmed" && item.status !== "done" && (
                    <button
                      type="button"
                      className="a-btn a-btn--small"
                      disabled={busyId === item.id}
                      onClick={() => setStatus(item, "confirmed")}
                    >
                      <Icon name="check" size={14} />
                      Подтвердить
                    </button>
                  )}
                  {item.status !== "done" && (
                    <button
                      type="button"
                      className="a-btn a-btn--small a-btn--ghost"
                      disabled={busyId === item.id}
                      onClick={() => setStatus(item, "done")}
                    >
                      Завершить
                    </button>
                  )}
                  {item.status !== "cancelled" && (
                    <button
                      type="button"
                      className="a-btn a-btn--small a-btn--ghost"
                      disabled={busyId === item.id}
                      onClick={() => setStatus(item, "cancelled")}
                    >
                      Отменить
                    </button>
                  )}
                  <button
                    type="button"
                    className="a-icon-btn is-danger a-appointment__remove"
                    onClick={() => remove(item)}
                    title="Удалить запись"
                  >
                    <Icon name="trash" size={15} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </Panel>
  );
}
