import Icon from "./Icon";
import { openPayment } from "../lib/paymentBus";
import { useContent } from "../content/ContentContext";
import { matchesClinic } from "../lib/clinics";

export default function Footer() {
  const { content, activeClinic, clinics } = useContent();
  const { site, footer, directions } = content;
  const clinicDirections = directions.items.filter((direction) =>
    matchesClinic(direction, activeClinic)
  );
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer__glow" aria-hidden="true" />
      <div className="container footer__top">
        <div className="footer__brand">
          <a className="footer__logo" href="#top" aria-label={site.name}>
            <img src="/images/logo.svg" alt={site.name} />
          </a>
          <p>{footer.description}</p>
          <div className="footer__license">
            <Icon name="badge" size={18} />
            <span>
              {footer.licenseLabel}: {site.license}
            </span>
          </div>
        </div>

        <div className="footer__cols">
          <div className="footer__col">
            <h3>Клиника</h3>
            <a href="#about">О клинике</a>
            <a href="#stationar">Стационар</a>
            <a href="#doctors">Врачи и психологи</a>
            <a href="#reviews">Отзывы</a>
            <a href="#videos">Видео</a>
          </div>

          <div className="footer__col">
            <h3>Направления</h3>
            {clinicDirections.map((direction) => (
              <a href="#services" key={direction.title}>
                {direction.title}
              </a>
            ))}
          </div>

          <div className="footer__col">
            <h3>Пациентам</h3>
            <a href="#contacts">Записаться на приём</a>
            <a href="#contacts">Задать вопрос</a>
            <button type="button" onClick={() => openPayment()}>Оплатить услуги</button>
            <a href="#contacts">Онлайн-консультация</a>
            <a href="#book">Книга клиники</a>
          </div>

          <div className="footer__col footer__col--contacts">
            <h3>Наши клиники</h3>
            {clinics.map((clinic) => (
              <div className="footer__clinic" key={clinic.id}>
                <strong>{clinic.name}</strong>
                <a className="footer__phone" href={`tel:${clinic.phoneHref}`}>
                  {clinic.phone}
                </a>
                <span>{clinic.address}</span>
                <span className="footer__hours">
                  <Icon name="clock" size={15} />
                  {clinic.hours}
                </span>
              </div>
            ))}
            {!clinics.length && (
              <>
                <a className="footer__phone" href={`tel:${site.phoneHref}`}>
                  {site.phone}
                </a>
                <a href={`mailto:${site.email}`}>{site.email}</a>
                <span>{site.address}</span>
                <span>{site.address2}</span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="container footer__bottom">
        <div className="footer__legal">
          <p>{footer.disclaimer}</p>
          <p>{footer.copyright.replace("2026", year)}</p>
        </div>
        <div className="footer__meta">
          <a href="/admin">Админ-панель</a>
          <span>Сделано с заботой о людях</span>
        </div>
      </div>
    </footer>
  );
}
