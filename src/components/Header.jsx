import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Icon from "./Icon";
import { openPayment } from "../lib/paymentBus";
import { useContent } from "../content/ContentContext";
import { matchesClinic } from "../lib/clinics";

const navLinks = [
  { label: "О клинике", href: "#about" },
  { label: "Стационар", href: "#stationar" },
  { label: "Специалисты", href: "#doctors" },
  { label: "Отзывы", href: "#reviews" },
  { label: "Контакты", href: "#contacts" },
];

export default function Header() {
  const { content, clinics, activeClinic, activeClinicData, setActiveClinic } =
    useContent();
  const { site, directions } = content;
  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileServices, setMobileServices] = useState(false);
  const closeTimer = useRef(null);
  const headerSite = activeClinicData ? { ...site, ...activeClinicData } : site;
  const clinicDirections = directions.items.filter((direction) =>
    matchesClinic(direction, activeClinic)
  );
  const brandLogo = activeClinicData?.logo || "/images/logo.svg";
  const brandName = activeClinicData?.name || site.name;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.classList.toggle("no-scroll", mobileOpen);
    return () => document.body.classList.remove("no-scroll");
  }, [mobileOpen]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") {
        setMegaOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const openMega = () => {
    window.clearTimeout(closeTimer.current);
    setMegaOpen(true);
  };

  const closeMega = () => {
    closeTimer.current = window.setTimeout(() => setMegaOpen(false), 140);
  };

  const closeAll = () => {
    setMobileOpen(false);
    setMegaOpen(false);
  };

  return (
    <header className={`header ${scrolled ? "is-scrolled" : ""}`}>
      <div className="topbar">
        <div className="container topbar__inner">
          <div className="topbar__left">
            <span className="topbar__item">
              <Icon name="pin" size={15} />
              {headerSite.address}
            </span>
            <span className="topbar__item topbar__hide-sm">
              <Icon name="clock" size={15} />
              {headerSite.hours}
            </span>
            <a className="topbar__item topbar__hide-md" href={`mailto:${headerSite.email}`}>
              <Icon name="mail" size={15} />
              {headerSite.email}
            </a>
          </div>
          <div className="topbar__right">
            <button type="button" className="topbar__pay" onClick={() => openPayment()}>
              Оплатить услуги
              <Icon name="arrowUpRight" size={14} />
            </button>
            <a className="topbar__phone" href={`tel:${headerSite.phoneHref}`}>
              {headerSite.phone}
            </a>
          </div>
        </div>
      </div>

      <div className="header__bar">
        <div className="container header__inner">
          <a className="brand" href="#top" onClick={closeAll} aria-label={brandName}>
            <img src={brandLogo} alt={brandName} />
            <span className="brand__note">
              {activeClinicData ? activeClinicData.tagline : "Медицинский центр"}
              <br />
              {activeClinicData ? activeClinicData.hours : "премиум-класса"}
            </span>
          </a>

          <nav className="nav" aria-label="Главное меню">
            <div
              className={`nav__item nav__item--mega ${megaOpen ? "is-open" : ""}`}
              onMouseEnter={openMega}
              onMouseLeave={closeMega}
            >
              <button
                type="button"
                className="nav__link"
                aria-expanded={megaOpen}
                onClick={() => setMegaOpen((value) => !value)}
              >
                Услуги
                <Icon name="chevron" size={15} className="nav__chevron" />
              </button>

              <div className="mega" onMouseEnter={openMega} onMouseLeave={closeMega}>
                <div className="mega__grid">
                  {clinicDirections.map((direction) => (
                    <div className="mega__col" key={direction.title}>
                      <span className={`mega__icon tone-${direction.tone}`}>
                        <Icon name={direction.icon} size={22} />
                      </span>
                      <a className="mega__title" href="#services" onClick={closeAll}>
                        {direction.title}
                      </a>
                      <ul className="mega__list">
                        {direction.items.slice(0, 4).map((item) => (
                          <li key={item}>
                            <a href="#contacts" onClick={closeAll}>
                              {item}
                            </a>
                          </li>
                        ))}
                      </ul>
                      <a className="mega__all" href="#services" onClick={closeAll}>
                        Все услуги
                        <Icon name="arrow" size={15} />
                      </a>
                    </div>
                  ))}
                </div>
                <div className="mega__footer">
                  <div className="mega__footer-text">
                    <strong>Не знаете, к кому обратиться?</strong>
                    <span>Подберём специалиста под ваш запрос — анонимно.</span>
                  </div>
                  <a className="btn btn--primary btn--sm" href="#contacts" onClick={closeAll}>
                    Подобрать специалиста
                    <Icon name="arrow" size={16} />
                  </a>
                </div>
              </div>
            </div>

            {navLinks.map((link) => (
              <a className="nav__link" href={link.href} key={link.href}>
                {link.label}
              </a>
            ))}
          </nav>

          <div className="header__actions">
            <a className="header__phone" href={`tel:${headerSite.phoneHref}`}>
              <span>{headerSite.hours}</span>
              <strong>{headerSite.phone}</strong>
            </a>
            <a className="btn btn--primary btn--sm header__cta" href="#contacts">
              Записаться
            </a>
            <button
              type="button"
              className="burger"
              aria-label="Открыть меню"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
            >
              <Icon name="menu" size={24} />
            </button>
          </div>
        </div>
      </div>

      <div className="clinic-tabs">
        <div className="container clinic-tabs__inner">
          <span className="clinic-tabs__label">
            <Icon name="pin" size={15} />
            Клиника
          </span>
          <div className="clinic-tabs__list" role="tablist" aria-label="Выбор клиники">
            <button
              type="button"
              role="tab"
              aria-selected={activeClinic === "all"}
              className={`clinic-tab ${activeClinic === "all" ? "is-active" : ""}`}
              onClick={() => setActiveClinic("all")}
            >
              <span className="clinic-tab__dot clinic-tab__dot--all" />
              Обе клиники
            </button>
            {clinics.map((clinic) => (
              <button
                type="button"
                role="tab"
                key={clinic.id}
                aria-selected={activeClinic === clinic.id}
                className={`clinic-tab clinic-tab--${clinic.accent || "purple"} ${
                  activeClinic === clinic.id ? "is-active" : ""
                }`}
                onClick={() => setActiveClinic(clinic.id)}
              >
                <span className="clinic-tab__dot" />
                <span className="clinic-tab__name">{clinic.name}</span>
                <span className="clinic-tab__address">{clinic.address?.replace("Нижний Новгород, ", "")}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {createPortal(
        <div className={`mobile-menu ${mobileOpen ? "is-open" : ""}`}>
          <button
            type="button"
            className="mobile-menu__backdrop"
            aria-label="Закрыть меню"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="mobile-menu__panel">
            <div className="mobile-menu__head">
              <img src={brandLogo} alt={brandName} />
              <button
                type="button"
                className="mobile-menu__close"
                aria-label="Закрыть меню"
                onClick={() => setMobileOpen(false)}
              >
                <Icon name="close" size={24} />
              </button>
            </div>

            <div className="mobile-menu__clinics">
              <span className="mobile-menu__clinic-label">Клиника</span>
              <div className="mobile-menu__clinic-list">
                <button
                  type="button"
                  className={`mobile-menu__clinic ${activeClinic === "all" ? "is-active" : ""}`}
                  onClick={() => setActiveClinic("all")}
                >
                  Обе клиники
                </button>
                {clinics.map((clinic) => (
                  <button
                    type="button"
                    key={clinic.id}
                    className={`mobile-menu__clinic ${
                      activeClinic === clinic.id ? "is-active" : ""
                    }`}
                    onClick={() => setActiveClinic(clinic.id)}
                  >
                    {clinic.name}
                    <em>{clinic.address?.replace("Нижний Новгород, ", "")}</em>
                  </button>
                ))}
              </div>
            </div>

            <nav className="mobile-menu__nav" aria-label="Мобильное меню">
              <button
                type="button"
                className={`mobile-menu__link mobile-menu__toggle ${mobileServices ? "is-open" : ""}`}
                onClick={() => setMobileServices((value) => !value)}
              >
                Услуги
                <Icon name="chevron" size={18} />
              </button>
              {mobileServices && (
                <div className="mobile-menu__sub">
                  {clinicDirections.map((direction) => (
                    <a key={direction.title} href="#services" onClick={closeAll}>
                      <span className={`mega__icon tone-${direction.tone}`}>
                        <Icon name={direction.icon} size={17} />
                      </span>
                      {direction.title}
                    </a>
                  ))}
                </div>
              )}
              {navLinks.map((link) => (
                <a
                  className="mobile-menu__link"
                  href={link.href}
                  key={link.href}
                  onClick={closeAll}
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="mobile-menu__foot">
              <a className="mobile-menu__phone" href={`tel:${headerSite.phoneHref}`}>
                <Icon name="phone" size={18} />
                {headerSite.phone}
              </a>
              <span className="mobile-menu__hint">{headerSite.address}</span>
              <button type="button" className="btn btn--outline btn--block" onClick={() => { closeAll(); openPayment(); }}>
                Оплатить онлайн
              </button>
              <a className="btn btn--primary btn--block" href="#contacts" onClick={closeAll}>
                Записаться на приём
              </a>
            </div>
          </aside>
        </div>,
        document.body
      )}
    </header>
  );
}
