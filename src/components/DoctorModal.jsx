import { useEffect, useMemo, useState } from "react";
import Icon from "./Icon";
import { useContent } from "../content/ContentContext";
import {
  clinicNames,
  formatSlotDate,
  futureDoctorSlots,
  groupSlotsByDate,
} from "../lib/clinics";
import { apiCreateAppointment } from "../lib/api";
import { LIMITS, validateName, validatePhone, validateText } from "../../shared/validation.js";

const emptyForm = { name: "", phone: "", comment: "", consent: false, website: "" };

function initials(name) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("");
}

export default function DoctorModal({ doctor, onClose, onBooked }) {
  const { content, clinics, refresh } = useContent();
  const { booking, site } = content;
  const slots = useMemo(() => futureDoctorSlots(doctor), [doctor]);
  const grouped = useMemo(() => groupSlotsByDate(slots), [slots]);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedSlotId, setSelectedSlotId] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(null);

  useEffect(() => {
    setSelectedDate(grouped[0]?.date || "");
    setSelectedSlotId("");
    setForm(emptyForm);
    setStatus("idle");
    setError("");
    setErrors({});
    setResult(null);
  }, [doctor.id]);

  useEffect(() => {
    if (!selectedDate && grouped[0]?.date) setSelectedDate(grouped[0].date);
  }, [grouped, selectedDate]);

  useEffect(() => {
    document.body.classList.add("no-scroll");
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.classList.remove("no-scroll");
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const daySlots = grouped.find((group) => group.date === selectedDate)?.items || [];
  const selectedSlot = slots.find((slot) => slot.id === selectedSlotId) || null;
  const primaryClinic = clinics.find((clinic) => doctor.clinics?.includes(clinic.id)) || clinics[0];
  const phone = primaryClinic?.phone || site.phone;
  const phoneHref = primaryClinic?.phoneHref || site.phoneHref;

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    const nameCheck = validateName(form.name);
    const phoneCheck = validatePhone(form.phone);
    const commentCheck = validateText(form.comment, { label: "Комментарий" });
    const nextErrors = {};
    if (!nameCheck.ok) nextErrors.name = nameCheck.error;
    if (!phoneCheck.ok) nextErrors.phone = phoneCheck.error;
    if (!commentCheck.ok) nextErrors.comment = commentCheck.error;
    if (!form.consent) nextErrors.consent = "Подтвердите согласие на обработку данных.";
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      setError(nextErrors[Object.keys(nextErrors)[0]]);
      return;
    }
    setErrors({});
    setError("");
    setStatus("sending");
    try {
      const data = await apiCreateAppointment({
        doctorId: doctor.id,
        slotId: selectedSlot?.id || "",
        clinicId: selectedSlot?.clinicId || primaryClinic?.id || "",
        name: nameCheck.value,
        phone: phoneCheck.value,
        comment: commentCheck.value,
        website: form.website,
      });
      setResult(data.appointment);
      setStatus("success");
      await refresh();
      onBooked?.();
    } catch (err) {
      setStatus("idle");
      setError(
        err.status === 409
          ? "Это время только что заняли. Выберите другое окно."
          : err.message || "Не удалось отправить запись. Попробуйте позвонить в клинику."
      );
      if (err.status === 409) {
        await refresh();
      }
    }
  };

  return (
    <div className="doctor-modal" role="presentation">
      <button type="button" className="doctor-modal__backdrop" aria-label="Закрыть" onClick={onClose} />
      <div className="doctor-modal__dialog" role="dialog" aria-modal="true" aria-labelledby="doctor-modal-title">
        <button type="button" className="doctor-modal__close" aria-label="Закрыть" onClick={onClose}>
          <Icon name="close" size={22} />
        </button>

        {status === "success" ? (
          <div className="doctor-modal__success">
            <span className="doctor-modal__success-icon">
              <Icon name="check" size={32} strokeWidth={2.2} />
            </span>
            <span className="eyebrow">{booking.successTitle}</span>
            <h2>{doctor.name}</h2>
            <p>{booking.successText}</p>
            <div className="doctor-modal__summary">
              <span>
                <Icon name="calendar" size={18} />
                {result?.date ? formatSlotDate(result.date) : "Время подберёт администратор"}
              </span>
              {result?.time && (
                <span>
                  <Icon name="clock" size={18} />
                  {result.time}
                </span>
              )}
              <span>
                <Icon name="pin" size={18} />
                {result?.clinicName || primaryClinic?.name}
              </span>
              <span>
                <Icon name="phone" size={18} />
                {result?.phone || form.phone}
              </span>
            </div>
            <div className="doctor-modal__success-actions">
              <a className="btn btn--primary" href={`tel:${phoneHref}`}>
                <Icon name="phone" size={17} />
                {phone}
              </a>
              <button type="button" className="btn btn--outline" onClick={onClose}>
                Закрыть
              </button>
            </div>
          </div>
        ) : (
          <div className="doctor-modal__grid">
            <aside className="doctor-modal__profile">
              <div className="doctor-modal__photo">
                {doctor.photo ? (
                  <img src={doctor.photo} alt={doctor.name} />
                ) : (
                  <span>{initials(doctor.name)}</span>
                )}
                <span className="doctor-modal__price">{doctor.price}</span>
              </div>

              <h2 id="doctor-modal-title">{doctor.name}</h2>
              <p className="doctor-modal__role">{doctor.role}</p>

              <div className="doctor-modal__clinics">
                {clinics
                  .filter((clinic) => doctor.clinics?.includes(clinic.id))
                  .map((clinic) => (
                    <span
                      className={`doctor-modal__clinic doctor-modal__clinic--${clinic.accent || "purple"}`}
                      key={clinic.id}
                    >
                      <Icon name="pin" size={14} />
                      <span>
                        <strong>{clinic.name}</strong>
                        {clinic.address.replace("Нижний Новгород, ", "")}
                      </span>
                    </span>
                  ))}
                {doctor.locations?.includes("Онлайн") && (
                  <span className="doctor-modal__clinic doctor-modal__clinic--green">
                    <Icon name="video" size={14} />
                    <span>
                      <strong>Онлайн</strong>
                      Из любой точки мира
                    </span>
                  </span>
                )}
              </div>

              {doctor.about && <p className="doctor-modal__about">{doctor.about}</p>}

              <div className="doctor-modal__facts">
                {doctor.experience && (
                  <span>
                    <Icon name="badge" size={16} />
                    <em>Стаж</em>
                    <strong>{doctor.experience}</strong>
                  </span>
                )}
                {doctor.education && (
                  <span>
                    <Icon name="book" size={16} />
                    <em>Образование</em>
                    <strong>{doctor.education}</strong>
                  </span>
                )}
              </div>

              <div className="doctor-modal__tags">
                {(doctor.specializations || []).map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>

              <div className="doctor-modal__links">
                <a href={`tel:${phoneHref}`}>
                  <Icon name="phone" size={16} />
                  {phone}
                </a>
                {site.prodoctorovUrl && (
                  <a href={site.prodoctorovUrl} target="_blank" rel="noreferrer">
                    Слоты на Продокторов
                    <Icon name="external" size={15} />
                  </a>
                )}
              </div>
            </aside>

            <div className="doctor-modal__booking">
              <div className="doctor-modal__booking-head">
                <span className="eyebrow">Онлайн-запись</span>
                <h3>Выберите удобное время</h3>
                <p>
                  Свободные окна врача на ближайшие дни. После отправки администратор
                  подтвердит запись звонком.
                </p>
              </div>

              {slots.length > 0 ? (
                <>
                  <div className="doctor-modal__dates" role="tablist" aria-label="Дата приёма">
                    {grouped.map((group) => (
                      <button
                        type="button"
                        key={group.date}
                        role="tab"
                        aria-selected={selectedDate === group.date}
                        className={`slot-date ${selectedDate === group.date ? "is-active" : ""}`}
                        onClick={() => {
                          setSelectedDate(group.date);
                          setSelectedSlotId("");
                        }}
                      >
                        <span>{formatSlotDate(group.date, { short: true })}</span>
                        <em>{group.items.length} окна</em>
                      </button>
                    ))}
                  </div>

                  <div className="doctor-modal__times">
                    {daySlots.map((slot) => {
                      const slotClinic = clinics.find((clinic) => clinic.id === slot.clinicId);
                      return (
                        <button
                          type="button"
                          key={slot.id}
                          className={`slot-time ${selectedSlotId === slot.id ? "is-active" : ""}`}
                          onClick={() => setSelectedSlotId(slot.id)}
                          title={slotClinic?.name || ""}
                        >
                          <strong>{slot.time}</strong>
                          <span>{slotClinic?.name.replace("Семейная Практика", "СП") || "Клиника"}</span>
                        </button>
                      );
                    })}
                  </div>

                  {selectedSlot && (
                    <p className="doctor-modal__chosen">
                      <Icon name="check" size={15} />
                      {formatSlotDate(selectedSlot.date)}, {selectedSlot.time} ·{" "}
                      {clinicNames(selectedSlot, clinics) || primaryClinic?.name}
                    </p>
                  )}
                </>
              ) : (
                <div className="doctor-modal__noslots">
                  <Icon name="calendar" size={26} />
                  <div>
                    <strong>{booking.fallbackTitle}</strong>
                    <p>{booking.fallbackText}</p>
                  </div>
                </div>
              )}

              <form className="doctor-modal__form" onSubmit={submit}>
                <input
                  className="hp-field"
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  value={form.website}
                  onChange={(event) => update("website", event.target.value)}
                />
                <div className="doctor-modal__form-grid">
                  <label className="field">
                    <span>Как к вам обращаться</span>
                    <input
                      type="text"
                      placeholder="Ваше имя"
                      value={form.name}
                      onChange={(event) => update("name", event.target.value)}
                      autoComplete="name"
                      maxLength={LIMITS.nameMax}
                      aria-invalid={Boolean(errors.name)}
                    />
                    {errors.name && <em className="field__error">{errors.name}</em>}
                  </label>
                  <label className="field">
                    <span>Телефон</span>
                    <input
                      type="tel"
                      placeholder="+7 (___) ___-__-__"
                      value={form.phone}
                      onChange={(event) => update("phone", event.target.value)}
                      autoComplete="tel"
                      maxLength={LIMITS.phoneMax}
                      aria-invalid={Boolean(errors.phone)}
                    />
                    {errors.phone && <em className="field__error">{errors.phone}</em>}
                  </label>
                </div>

                <label className="field">
                  <span>Комментарий</span>
                  <textarea
                    rows={2}
                    placeholder="Коротко о запросе (необязательно)"
                    value={form.comment}
                    onChange={(event) => update("comment", event.target.value)}
                    maxLength={LIMITS.textMax}
                    aria-invalid={Boolean(errors.comment)}
                  />
                  {errors.comment && <em className="field__error">{errors.comment}</em>}
                </label>

                <label className="checkbox">
                  <input
                    type="checkbox"
                    checked={form.consent}
                    onChange={(event) => update("consent", event.target.checked)}
                  />
                  <span className="checkbox__box">
                    <Icon name="check" size={12} strokeWidth={3} />
                  </span>
                  <span className="checkbox__text">{booking.privacy}</span>
                </label>
                {errors.consent && <em className="field__error">{errors.consent}</em>}

                {error && <p className="contact-form__error">{error}</p>}

                <button
                  type="submit"
                  className="btn btn--primary btn--block"
                  disabled={status === "sending"}
                >
                  {status === "sending"
                    ? "Отправляем…"
                    : selectedSlot
                      ? `Записаться на ${selectedSlot.time}`
                      : "Оставить заявку"}
                  {status !== "sending" && <Icon name="arrow" size={18} />}
                </button>
                <span className="contact-form__note">
                  <Icon name="lock" size={14} />
                  Конфиденциально. Данные видит только администратор клиники.
                </span>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
