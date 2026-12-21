import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import { onOpenPayment } from "../lib/paymentBus";

const PRESETS = [2000, 3500, 5000, 7500];

const PURPOSES = [
  { value: "consultation", label: "Консультация врача" },
  { value: "psychologist", label: "Приём психолога" },
  { value: "stationar", label: "Стационар" },
  { value: "diagnostics", label: "Анализы и диагностика" },
  { value: "other", label: "Другое" },
];

const emptyForm = {
  amount: "3500",
  purpose: "consultation",
  email: "",
  card: "",
  expiry: "",
  cvc: "",
  holder: "",
  consent: false,
};

function onlyDigits(value, max) {
  return String(value || "").replace(/\D/g, "").slice(0, max);
}

function formatCard(value) {
  return onlyDigits(value, 19).replace(/(\d{4})(?=\d)/g, "$1 ");
}

function formatExpiry(value) {
  const digits = onlyDigits(value, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
}

function luhnValid(digits) {
  let sum = 0;
  let double = false;
  for (let index = digits.length - 1; index >= 0; index -= 1) {
    let digit = Number(digits[index]);
    if (double) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    double = !double;
  }
  return digits.length >= 12 && sum % 10 === 0;
}

function expiryValid(value) {
  const match = /^(\d{2})\/(\d{2})$/.exec(value);
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;
  const now = new Date();
  const firstOfCurrentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  return new Date(year, month, 1) > firstOfCurrentMonth;
}

function money(value) {
  return new Intl.NumberFormat("ru-RU").format(value) + " ₽";
}

export default function PaymentModal() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [status, setStatus] = useState("idle");
  const [receipt, setReceipt] = useState(null);
  const dialogRef = useRef(null);
  const timerRef = useRef(null);

  const close = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = null;
    setOpen(false);
    setStatus("idle");
    setError("");
    setErrors({});
    setForm(emptyForm);
    setReceipt(null);
  };

  useEffect(
    () =>
      onOpenPayment((detail) => {
        if (timerRef.current) window.clearTimeout(timerRef.current);
        timerRef.current = null;
        setOpen(true);
        setStatus("idle");
        setError("");
        setErrors({});
        setReceipt(null);
        setForm({
          ...emptyForm,
          amount: detail?.amount ? String(detail.amount) : emptyForm.amount,
        });
      }),
    []
  );

  useEffect(() => {
    if (!open) return undefined;
    document.body.classList.add("no-scroll");
    const onKey = (event) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    const focusTimer = window.setTimeout(() => dialogRef.current?.focus(), 60);
    return () => {
      document.body.classList.remove("no-scroll");
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(focusTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    []
  );

  if (!open) return null;

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = (event) => {
    event.preventDefault();
    const amount = Number(form.amount);
    const cardDigits = onlyDigits(form.card, 19);
    const email = form.email.trim();
    const holder = form.holder.trim().replace(/\s+/g, " ");
    const nextErrors = {};

    if (!Number.isFinite(amount) || amount < 100 || amount > 300000) {
      nextErrors.amount = "Укажите сумму от 100 до 300 000 ₽";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      nextErrors.email = "Укажите email — на него придёт демо-чек";
    }
    if (!luhnValid(cardDigits)) {
      nextErrors.card = "Проверьте номер карты";
    }
    if (!expiryValid(form.expiry)) {
      nextErrors.expiry = "Срок действия указан неверно";
    }
    if (!/^\d{3,4}$/.test(form.cvc)) {
      nextErrors.cvc = "Код из 3–4 цифр";
    }
    if (holder.length < 2) {
      nextErrors.holder = "Укажите имя, как на карте";
    }
    if (!form.consent) {
      nextErrors.consent = "Подтвердите согласие на обработку данных";
    }

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      setError(nextErrors[Object.keys(nextErrors)[0]]);
      return;
    }

    setErrors({});
    setError("");
    setStatus("processing");
    setReceipt({
      amount,
      last4: cardDigits.slice(-4),
      email,
      purpose: PURPOSES.find((item) => item.value === form.purpose)?.label || "Оплата услуг",
      id: `DEMO-${Date.now().toString(36).toUpperCase()}`,
    });
    timerRef.current = window.setTimeout(() => {
      setStatus("success");
      timerRef.current = null;
    }, 1400);
  };

  return (
    <div className="pay-modal" role="presentation">
      <button type="button" className="pay-modal__backdrop" aria-label="Закрыть" onClick={close} />
      <div
        className="pay-modal__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pay-title"
        tabIndex={-1}
        ref={dialogRef}
      >
        <button type="button" className="pay-modal__close" aria-label="Закрыть" onClick={close}>
          <Icon name="close" size={22} />
        </button>

        {status === "success" && receipt ? (
          <div className="pay-success">
            <span className="pay-success__icon">
              <Icon name="check" size={32} strokeWidth={2.2} />
            </span>
            <span className="pay-form__eyebrow">Демо-платёж</span>
            <h2 id="pay-title">Платёж принят</h2>
            <p>
              Это тестовая операция: деньги не списаны, а данные карты никуда не
              отправлялись. Так будет выглядеть экран после реальной оплаты через
              интернет-эквайринг Т-Банка.
            </p>
            <div className="pay-success__summary">
              <span>
                <em>Сумма</em>
                <strong>{money(receipt.amount)}</strong>
              </span>
              <span>
                <em>Назначение</em>
                <strong>{receipt.purpose}</strong>
              </span>
              <span>
                <em>Карта</em>
                <strong>•••• {receipt.last4}</strong>
              </span>
              <span>
                <em>Код операции</em>
                <strong>{receipt.id}</strong>
              </span>
            </div>
            <div className="pay-success__actions">
              <button type="button" className="btn btn--primary" onClick={close}>
                Вернуться на сайт
              </button>
              <button
                type="button"
                className="btn btn--outline"
                onClick={() => {
                  setStatus("idle");
                  setReceipt(null);
                  setForm(emptyForm);
                }}
              >
                Посмотреть форму ещё раз
              </button>
            </div>
          </div>
        ) : (
          <div className="pay-modal__grid">
            <aside className="pay-modal__side">
              <span className="pay-brand">
                <span className="pay-brand__mark">Т</span>
                <span className="pay-brand__text">
                  <strong>Т-Банк</strong>
                  <em>Интернет-эквайринг</em>
                </span>
              </span>
              <h2 id="pay-title">Оплата услуг клиники</h2>
              <p>
                Демонстрационная форма оплаты: посмотрите, как выглядит платёж на
                сайте. Реальное списание и передача данных карты не выполняются.
              </p>
              <ol className="pay-steps">
                <li>
                  <span>1</span>
                  Укажите сумму и назначение платежа
                </li>
                <li>
                  <span>2</span>
                  Введите данные карты
                </li>
                <li>
                  <span>3</span>
                  Получите демо-чек на email
                </li>
              </ol>
              <span className="pay-secure">
                <Icon name="shield" size={16} />
                Тестовый режим. Данные не покидают браузер.
              </span>
            </aside>

            <form className="pay-form" onSubmit={submit} noValidate>
              <div className="pay-form__head">
                <div>
                  <span className="pay-form__eyebrow">Безопасный платёж</span>
                  <h3>Данные карты</h3>
                </div>
                <span className="pay-card-badge">
                  <Icon name="card" size={18} />
                  Карта
                </span>
              </div>

              <label className="field pay-amount">
                <span>Сумма к оплате</span>
                <div className="pay-amount__row">
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="3500"
                    value={form.amount}
                    onChange={(event) => update("amount", onlyDigits(event.target.value, 6))}
                    maxLength={6}
                    aria-invalid={Boolean(errors.amount)}
                  />
                  <span className="pay-amount__currency">₽</span>
                </div>
                {errors.amount && <em className="field__error">{errors.amount}</em>}
                <div className="pay-amount__presets">
                  {PRESETS.map((preset) => (
                    <button
                      type="button"
                      key={preset}
                      className={Number(form.amount) === preset ? "is-active" : ""}
                      onClick={() => update("amount", String(preset))}
                    >
                      {money(preset)}
                    </button>
                  ))}
                </div>
              </label>

              <div className="pay-form__row">
                <label className="field">
                  <span>Назначение</span>
                  <select
                    value={form.purpose}
                    onChange={(event) => update("purpose", event.target.value)}
                  >
                    {PURPOSES.map((item) => (
                      <option value={item.value} key={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="field">
                  <span>Email для чека</span>
                  <input
                    type="email"
                    inputMode="email"
                    placeholder="you@example.ru"
                    value={form.email}
                    onChange={(event) => update("email", event.target.value)}
                    autoComplete="email"
                    maxLength={160}
                    aria-invalid={Boolean(errors.email)}
                  />
                  {errors.email && <em className="field__error">{errors.email}</em>}
                </label>
              </div>

              <label className="field">
                <span>Номер карты</span>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="0000 0000 0000 0000"
                  value={form.card}
                  onChange={(event) => update("card", formatCard(event.target.value))}
                  autoComplete="cc-number"
                  maxLength={23}
                  aria-invalid={Boolean(errors.card)}
                />
                {errors.card && <em className="field__error">{errors.card}</em>}
              </label>

              <div className="pay-form__row pay-form__row--card">
                <label className="field">
                  <span>Срок действия</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="ММ/ГГ"
                    value={form.expiry}
                    onChange={(event) => update("expiry", formatExpiry(event.target.value))}
                    autoComplete="cc-exp"
                    maxLength={5}
                    aria-invalid={Boolean(errors.expiry)}
                  />
                  {errors.expiry && <em className="field__error">{errors.expiry}</em>}
                </label>

                <label className="field">
                  <span>CVC / CVV</span>
                  <input
                    type="password"
                    inputMode="numeric"
                    placeholder="•••"
                    value={form.cvc}
                    onChange={(event) => update("cvc", onlyDigits(event.target.value, 4))}
                    autoComplete="cc-csc"
                    maxLength={4}
                    aria-invalid={Boolean(errors.cvc)}
                  />
                  {errors.cvc && <em className="field__error">{errors.cvc}</em>}
                </label>
              </div>

              <label className="field">
                <span>Имя на карте</span>
                <input
                  type="text"
                  placeholder="IVAN IVANOV"
                  value={form.holder}
                  onChange={(event) => update("holder", event.target.value)}
                  autoComplete="cc-name"
                  maxLength={80}
                  aria-invalid={Boolean(errors.holder)}
                />
                {errors.holder && <em className="field__error">{errors.holder}</em>}
              </label>

              <p className="pay-test-card">
                Тестовая карта: <strong>4111 1111 1111 1111</strong>, срок{" "}
                <strong>12/30</strong>, CVC <strong>123</strong>
              </p>

              <label className="checkbox">
                <input
                  type="checkbox"
                  checked={form.consent}
                  onChange={(event) => update("consent", event.target.checked)}
                />
                <span className="checkbox__box">
                  <Icon name="check" size={12} strokeWidth={3} />
                </span>
                <span className="checkbox__text">
                  Согласен на обработку персональных данных. Понимаю, что это
                  демонстрационная форма и деньги не списываются.
                </span>
              </label>
              {errors.consent && <em className="field__error">{errors.consent}</em>}

              {error && <p className="contact-form__error">{error}</p>}

              <button
                type="submit"
                className="btn btn--primary btn--block pay-form__submit"
                disabled={status === "processing"}
              >
                {status === "processing" ? "Проводим платёж…" : `Оплатить ${money(Number(form.amount) || 0)}`}
                {status !== "processing" && <Icon name="arrow" size={18} />}
              </button>

              <span className="pay-form__note">
                <Icon name="lock" size={14} />
                Демонстрация интернет-эквайринга Т-Банка. Реальное списание не производится.
              </span>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
