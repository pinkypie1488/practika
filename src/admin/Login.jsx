import { useState } from "react";
import Icon from "../components/Icon";
import { apiLogin } from "../lib/api";
import { LIMITS } from "../../shared/validation.js";

export default function Login({ onSuccess }) {
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (!password) {
      setError("Введите пароль");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await apiLogin(password);
      onSuccess();
    } catch (err) {
      setError(
        err.status === 401
          ? "Неверный пароль. Попробуйте ещё раз."
          : err.status === 429
            ? err.message
            : "Не удалось связаться с сервером. Запустите npm run dev и попробуйте снова."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login">
      <aside className="login__aside">
        <div className="login__glow login__glow--1" />
        <div className="login__glow login__glow--2" />
        <div className="login__aside-top">
          <a href="/" className="login__logo">
            <img src="/images/logo.svg" alt="Семейная Практика" />
          </a>
          <span className="login__tag">Панель управления</span>
          <h1>Сайт клиники под контролем</h1>
          <p>
            Меняйте тексты, тарифы, специалистов и контакты без разработчика. Все изменения сразу видны на
            сайте.
          </p>
          <ul className="login__list">
            <li>
              <Icon name="edit" size={17} />
              Простое редактирование контента
            </li>
            <li>
              <Icon name="shield" size={17} />
              Закрытый доступ по паролю
            </li>
            <li>
              <Icon name="inbox" size={17} />
              Заявки с сайта в одном месте
            </li>
          </ul>
        </div>
        <a className="login__back" href="/">
          <Icon name="arrow" size={16} className="login__back-arrow" />
          Вернуться на сайт
        </a>
      </aside>

      <main className="login__main">
        <form className="login__form" onSubmit={submit}>
          <span className="login__badge">
            <Icon name="lock" size={24} />
          </span>
          <h2>Вход в админ-панель</h2>
          <p>Введите пароль администратора, чтобы продолжить.</p>

          <label className="a-field">
            <span className="a-label">Пароль</span>
            <span className="login__password">
              <input
                className="a-input"
                type={show ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                autoFocus
                autoComplete="current-password"
                maxLength={LIMITS.passwordMax}
              />
              <button
                type="button"
                className="login__eye"
                aria-label={show ? "Скрыть пароль" : "Показать пароль"}
                onClick={() => setShow((value) => !value)}
              >
                <Icon name={show ? "eye" : "lock"} size={17} />
              </button>
            </span>
          </label>

          {error && <div className="login__error">{error}</div>}

          <button className="btn btn--primary btn--block" type="submit" disabled={loading}>
            {loading ? "Проверяем…" : "Войти"}
            {!loading && <Icon name="arrow" size={18} />}
          </button>

          <span className="login__hint">
            Пароль задаётся переменной окружения <code>ADMIN_PASSWORD</code>.
          </span>
        </form>
      </main>
    </div>
  );
}
