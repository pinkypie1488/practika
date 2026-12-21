import { useState } from "react";
import Icon from "../components/Icon";
import { useContent } from "../content/ContentContext";
import { apiSendRequest } from "../lib/api";
import { LIMITS, validateName, validatePhone, validateText } from "../../shared/validation.js";

const emptyForm = { name: "", phone: "", message: "", consent: false, website: "" };

export default function Contacts() {
  const { content, clinics, activeClinic, activeClinicData, setActiveClinic } = useContent();
  const { contacts } = content;
  const [form, setForm] = useState(emptyForm);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});
  const phone = activeClinicData?.phone || contacts.phone;
  const phoneHref = activeClinicData?.phoneHref || contacts.phoneHref;
  const addresses = activeClinicData ? [activeClinicData.address] : contacts.addresses;
  const hours = activeClinicData?.hours || contacts.hours;
  const mapLink = activeClinicData?.mapLink || contacts.mapLink;

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    const nameCheck = validateName(form.name);
    const phoneCheck = validatePhone(form.phone);
    const messageCheck = validateText(form.message, { label: "Комментарий" });
    const nextErrors = {};
    if (!nameCheck.ok) nextErrors.name = nameCheck.error;
    if (!phoneCheck.ok) nextErrors.phone = phoneCheck.error;
    if (!messageCheck.ok) nextErrors.message = messageCheck.error;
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
      await apiSendRequest({
        name: nameCheck.value,
        phone: phoneCheck.value,
        message: messageCheck.value,
        clinicId: activeClinicData?.id || "",
        clinicName: activeClinicData?.name || "",
        website: form.website,
      });
      setStatus("success");
    } catch (err) {
      if (err?.status) {
        setStatus("idle");
        setError(err.message || "Не удалось отправить заявку. Попробуйте ещё раз.");
        return;
      }
      setStatus("idle");
      setError(`Не удалось отправить заявку. Позвоните нам: ${phone}`);
    }
  };

  return (
    <section className="section contacts" id="contacts">
      <div className="container contacts__grid">
        <div className="contacts__info" data-reveal>
          <span className="eyebrow">{contacts.eyebrow}</span>
          <h2>{contacts.title}</h2>
          <p className="contacts__text">{contacts.text}</p>

          <div className="contacts__clinics">
            {clinics.map((clinic) => (
              <button
                type="button"
                key={clinic.id}
                className={`contacts__clinic ${
                  activeClinic === clinic.id ? "is-active" : ""
                } contacts__clinic--${clinic.accent || "purple"}`}
                onClick={() => setActiveClinic(clinic.id)}
              >
                <strong>{clinic.name}</strong>
                <span>{clinic.address.replace("Нижний Новгород, ", "")}</span>
              </button>
            ))}
          </div>

          <div className="contacts__rows">
            <a className="contacts__row" href={`tel:${phoneHref}`}>
              <span className="contacts__row-icon">
                <Icon name="phone" size={20} />
              </span>
              <span>
                <em>Телефон</em>
                <strong>{phone}</strong>
              </span>
            </a>
            <a className="contacts__row" href={`mailto:${activeClinicData?.email || contacts.email}`}>
              <span className="contacts__row-icon">
                <Icon name="mail" size={20} />
              </span>
              <span>
                <em>Почта</em>
                <strong>{activeClinicData?.email || contacts.email}</strong>
              </span>
            </a>
            <div className="contacts__row">
              <span className="contacts__row-icon">
                <Icon name="pin" size={20} />
              </span>
              <span>
                <em>{addresses.length > 1 ? "Адреса" : "Адрес"}</em>
                {addresses.map((address) => (
                  <strong key={address}>{address}</strong>
                ))}
              </span>
            </div>
            <div className="contacts__row">
              <span className="contacts__row-icon">
                <Icon name="clock" size={20} />
              </span>
              <span>
                <em>Режим работы</em>
                <strong>{hours}</strong>
              </span>
            </div>
          </div>

          <a
            className="contacts__map"
            href={mapLink}
            target="_blank"
            rel="noreferrer"
          >
            <span className="contacts__map-grid" aria-hidden="true" />
            <span className="contacts__map-pin">
              <Icon name="pin" size={24} />
            </span>
            <span className="contacts__map-address">{addresses[0]}</span>
            <span className="contacts__map-link">
              {contacts.mapLabel}
              <Icon name="arrowUpRight" size={16} />
            </span>
          </a>
        </div>

        <div className="contact-form-wrap" data-reveal>
          {status === "success" ? (
            <div className="contact-form contact-form--success">
              <span className="contact-form__success-icon">
                <Icon name="check" size={30} strokeWidth={2.2} />
              </span>
              <h3>{contacts.successTitle}</h3>
              <p>{contacts.successText}</p>
              <a className="btn btn--primary" href={`tel:${phoneHref}`}>
                <Icon name="phone" size={17} />
                {phone}
              </a>
              <button
                type="button"
                className="contact-form__again"
                onClick={() => {
                  setForm(emptyForm);
                  setErrors({});
                  setError("");
                  setStatus("idle");
                }}
              >
                Отправить ещё одну заявку
              </button>
            </div>
          ) : (
            <form className="contact-form" onSubmit={submit}>
              <h3>
                {activeClinicData
                  ? `${contacts.formTitle} · ${activeClinicData.name}`
                  : contacts.formTitle}
              </h3>
              <p>{contacts.formText}</p>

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

              <label className="field">
                <span>Комментарий</span>
                <textarea
                  rows={3}
                  placeholder="Коротко о том, с чем нужна помощь (необязательно)"
                  value={form.message}
                  onChange={(event) => update("message", event.target.value)}
                  maxLength={LIMITS.textMax}
                  aria-invalid={Boolean(errors.message)}
                />
                {errors.message && <em className="field__error">{errors.message}</em>}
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
                <span className="checkbox__text">{contacts.privacy}</span>
              </label>
              {errors.consent && <em className="field__error">{errors.consent}</em>}

              {error && <p className="contact-form__error">{error}</p>}

              <button
                type="submit"
                className="btn btn--primary btn--block"
                disabled={status === "sending"}
              >
                {status === "sending" ? "Отправляем…" : "Отправить заявку"}
                {status !== "sending" && <Icon name="arrow" size={18} />}
              </button>

              <span className="contact-form__note">
                <Icon name="lock" size={14} />
                Конфиденциально. Данные не передаются третьим лицам.
              </span>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
