import Icon from "../components/Icon";

export default function CustomSection({ section }) {
  const type = section.type || "cards";
  const cta = section.cta || {};

  if (type === "banner") {
    return (
      <section className="section custom-banner-section" id={section.id}>
        <div className="container">
          <div className="custom-banner" data-reveal>
            <span className="custom-banner__glow" aria-hidden="true" />
            <div>
              {section.eyebrow && <span className="eyebrow">{section.eyebrow}</span>}
              <h2>{section.title}</h2>
              {section.text && <p>{section.text}</p>}
            </div>
            {cta.label && (
              <a className="btn btn--light" href={cta.href || "#contacts"}>
                {cta.label}
                <Icon name="arrow" size={18} />
              </a>
            )}
          </div>
        </div>
      </section>
    );
  }

  if (type === "text") {
    return (
      <section className="section custom-text-section" id={section.id}>
        <div className="container custom-text">
          <div className="custom-text__media" data-reveal>
            {section.image ? (
              <img src={section.image} alt={section.title} loading="lazy" />
            ) : (
              <span className="custom-text__placeholder">
                <Icon name="sparkles" size={34} />
              </span>
            )}
          </div>
          <div className="custom-text__body" data-reveal>
            {section.eyebrow && <span className="eyebrow">{section.eyebrow}</span>}
            <h2>{section.title}</h2>
            {section.text && <p>{section.text}</p>}
            {Array.isArray(section.bullets) && section.bullets.length > 0 && (
              <ul>
                {section.bullets.map((item) => (
                  <li key={item}>
                    <Icon name="check" size={16} />
                    {item}
                  </li>
                ))}
              </ul>
            )}
            {cta.label && (
              <a className="btn btn--primary" href={cta.href || "#contacts"}>
                {cta.label}
                <Icon name="arrow" size={17} />
              </a>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section custom-cards-section" id={section.id}>
      <div className="container">
        <div className="section-head" data-reveal>
          <div className="section-head__main">
            {section.eyebrow && <span className="eyebrow">{section.eyebrow}</span>}
            <h2>{section.title}</h2>
            {section.text && <p>{section.text}</p>}
          </div>
          {cta.label && (
            <div className="section-head__aside">
              <a className="text-link" href={cta.href || "#contacts"}>
                {cta.label}
                <Icon name="arrow" size={17} />
              </a>
            </div>
          )}
        </div>

        <div className="custom-cards">
          {(section.items || []).map((item, index) => (
            <article
              className="custom-card"
              key={`${item.title}-${index}`}
              data-reveal
              style={{ transitionDelay: `${index * 60}ms` }}
            >
              <span className="custom-card__icon">
                <Icon name={item.icon || "sparkles"} size={23} />
              </span>
              <h3>{item.title}</h3>
              {item.text && <p>{item.text}</p>}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
