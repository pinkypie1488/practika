import Icon from "../components/Icon";
import { useContent } from "../content/ContentContext";

export default function CtaBand() {
  const { content } = useContent();
  const { cta } = content;

  return (
    <section className="cta-band">
      <div className="container">
        <div className="cta-band__inner" data-reveal>
          <span className="cta-band__orb cta-band__orb--1" aria-hidden="true" />
          <span className="cta-band__orb cta-band__orb--2" aria-hidden="true" />
          <div className="cta-band__content">
            <span className="cta-band__eyebrow">Первый шаг — за вами</span>
            <h2>{cta.title}</h2>
            <p>{cta.text}</p>
          </div>
          <div className="cta-band__actions">
            <a className="btn btn--light" href={cta.primary.href}>
              {cta.primary.label}
              <Icon name="arrow" size={18} />
            </a>
            <a className="btn btn--ghost-light" href={cta.secondary.href}>
              <Icon name="phone" size={17} />
              {cta.secondary.label}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
