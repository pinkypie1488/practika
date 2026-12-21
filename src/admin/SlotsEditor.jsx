import { useState } from "react";
import Icon from "../components/Icon";
import { formatSlotDate, groupSlotsByDate, todayIso } from "../lib/clinics";

function pad(value) {
  return String(value).padStart(2, "0");
}

function isoDate(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function nextDates(count) {
  const dates = [];
  const cursor = new Date();
  cursor.setHours(12, 0, 0, 0);
  while (dates.length < count) {
    cursor.setDate(cursor.getDate() + 1);
    if (cursor.getDay() === 0) continue;
    dates.push(isoDate(cursor));
  }
  return dates;
}

function slotId(doctor) {
  return `slot-${doctor.id || "doctor"}-${Date.now()}-${Math.random().toString(16).slice(2, 7)}`;
}

export function makeDefaultDoctorSlots(clinics = [], price = "") {
  const clinicId = clinics[0]?.id || "psi";
  return nextDates(6).flatMap((date, dateIndex) =>
    ["10:00", "12:30", "16:00"]
      .slice(0, dateIndex % 2 === 0 ? 3 : 2)
      .map((time, timeIndex) => ({
        id: `slot-new-${date}-${time.replace(":", "")}-${dateIndex}-${timeIndex}`,
        date,
        time,
        clinicId,
        duration: 60,
        price,
        booked: false,
        note: "",
      }))
  );
}

export default function SlotsEditor({ doctor, clinics = [], update, onNotify }) {
  const [date, setDate] = useState(todayIso());
  const [time, setTime] = useState("10:00");
  const [clinicId, setClinicId] = useState(clinics[0]?.id || "psi");
  const [price, setPrice] = useState(doctor.price || "");
  const [duration, setDuration] = useState(60);
  const slots = Array.isArray(doctor.slots) ? doctor.slots : [];
  const free = slots.filter((slot) => !slot.booked).length;
  const booked = slots.length - free;
  const groups = groupSlotsByDate(
    slots
      .slice()
      .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
  );

  const save = (next) => update({ slots: next });

  const add = (event) => {
    event.preventDefault();
    if (!date || !time) return;
    const exists = slots.some(
      (slot) => slot.date === date && slot.time === time && slot.clinicId === clinicId
    );
    if (exists) {
      onNotify?.("Такое время уже есть в расписании", "warning");
      return;
    }
    save([
      ...slots,
      {
        id: slotId(doctor),
        date,
        time,
        clinicId,
        duration: Number(duration) || 60,
        price,
        booked: false,
        note: "",
      },
    ]);
    onNotify?.("Слот добавлен", "success");
  };

  const generate = () => {
    const generated = makeDefaultDoctorSlots(clinics, price).filter(
      (candidate) =>
        !slots.some(
          (slot) =>
            slot.date === candidate.date &&
            slot.time === candidate.time &&
            slot.clinicId === candidate.clinicId
        )
    );
    save([...slots, ...generated]);
    onNotify?.(`Добавлено слотов: ${generated.length}`, "success");
  };

  const toggleBooked = (id) => {
    save(
      slots.map((slot) =>
        slot.id === id
          ? { ...slot, booked: !slot.booked, bookedAt: !slot.booked ? new Date().toISOString() : "" }
          : slot
      )
    );
  };

  const remove = (id) => {
    if (!window.confirm("Удалить этот слот? Если на него есть запись, она останется в журнале.")) return;
    save(slots.filter((slot) => slot.id !== id));
  };

  return (
    <div className="a-slots">
      <div className="a-slots__bar">
        <span>
          Свободно: <strong>{free}</strong> · Занято: <strong>{booked}</strong> · Всего:{" "}
          <strong>{slots.length}</strong>
        </span>
        <button type="button" className="a-btn a-btn--ghost" onClick={generate}>
          <Icon name="calendar" size={16} />
          Заполнить 6 дней
        </button>
      </div>

      <form className="a-slot-add" onSubmit={add}>
        <label className="a-field">
          <span className="a-label">Дата</span>
          <input
            className="a-input"
            type="date"
            min={todayIso()}
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        </label>
        <label className="a-field">
          <span className="a-label">Время</span>
          <input
            className="a-input"
            type="time"
            value={time}
            onChange={(event) => setTime(event.target.value)}
          />
        </label>
        <label className="a-field">
          <span className="a-label">Клиника</span>
          <div className="a-select">
            <select value={clinicId} onChange={(event) => setClinicId(event.target.value)}>
              {clinics.map((clinic) => (
                <option key={clinic.id} value={clinic.id}>
                  {clinic.name}
                </option>
              ))}
            </select>
            <Icon name="chevron" size={15} />
          </div>
        </label>
        <label className="a-field">
          <span className="a-label">Цена</span>
          <input
            className="a-input"
            type="text"
            value={price}
            placeholder="от 3 000 ₽"
            maxLength={120}
            onChange={(event) => setPrice(event.target.value)}
          />
        </label>
        <label className="a-field a-slot-add__duration">
          <span className="a-label">Мин.</span>
          <input
            className="a-input"
            type="number"
            min={5}
            max={600}
            step={5}
            value={duration}
            onChange={(event) => setDuration(event.target.value)}
          />
        </label>
        <button type="submit" className="a-btn a-btn--primary a-slot-add__submit">
          <Icon name="plus" size={16} />
          Добавить
        </button>
      </form>

      {groups.length === 0 ? (
        <div className="a-empty a-empty--compact">
          <Icon name="calendar" size={24} />
          Слотов пока нет. Добавьте время вручную или заполните неделю.
        </div>
      ) : (
        <div className="a-slot-groups">
          {groups.map((group) => (
            <div className="a-slot-group" key={group.date}>
              <span className="a-slot-group__date">
                {formatSlotDate(group.date)}
                <em>{group.items.length}</em>
              </span>
              <div className="a-slot-group__items">
                {group.items.map((slot) => {
                  const clinic = clinics.find((item) => item.id === slot.clinicId);
                  return (
                    <div
                      className={`a-slot ${slot.booked ? "is-booked" : ""}`}
                      key={slot.id}
                    >
                      <strong>{slot.time}</strong>
                      <span>{clinic?.name || "Клиника"}</span>
                      <em>{slot.price || doctor.price}</em>
                      <button
                        type="button"
                        className={`a-slot__status ${slot.booked ? "is-booked" : ""}`}
                        onClick={() => toggleBooked(slot.id)}
                        title="Переключить занятость"
                      >
                        {slot.booked ? "Занят" : "Свободен"}
                      </button>
                      <button
                        type="button"
                        className="a-icon-btn is-danger"
                        onClick={() => remove(slot.id)}
                        title="Удалить слот"
                      >
                        <Icon name="trash" size={14} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
