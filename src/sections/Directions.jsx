import Icon from "../components/Icon";
import { useContent } from "../content/ContentContext";
import { clinicNames, matchesClinic } from "../lib/clinics";

export default function Directions() {
  const { content, activeClinic, activeClinicData, clinics, setActiveClinic } = useContent();
  const { directions } = content;
  const items = directions.items.filter((direction) => matchesClinic(direction, activeClinic));

  return (
    <section className="section directions" id="services">
      <div className="container">
        <div className="section-head" data-reveal>
          <div className="section-head__main">
            <span className="eyebrow">{directions.eyebrow}</span>
            <h2>{directions.title}</h2>
            <p>
              {activeClinicData
                ? `Направления клиники «${activeClinicData.name}». ${directions.text}`
                : directions.text}
            </p>
          </div>
          <div className="section-head__aside">
            <a className="text-link" href="#contacts">
              Подобрать направление
              <Icon name="arrow" size={17} />
            </a>
          </div>
        </div>

        <div className="directions__grid">
          {items.map((direction, index) => (
            <article
              className={`direction-card tone-${direction.tone}`}
              key={direction.title}
              data-reveal
              style={{ transitionDelay: `${index * 60}ms` }}
            >
              <div className="direction-card__top">
                <span className="direction-card__icon">
                  <Icon name={direction.icon} size={26} />
                </span>
                <div className="direction-card__meta">
                  {direction.clinic && direction.clinic !== "both" && (
                    <span
                      className={`direction-card__clinic direction-card__clinic--${
                        clinics.find((clinic) => clinic.id === direction.clinic)?.accent || "purple"
                      }`}
                    >
                      {clinicNames(direction, clinics)}
                    </span>
                  )}
                  <span className="direction-card__num">0{index + 1}</span>
                </div>
              </div>
              <h3>{direction.title}</h3>
              <p className="direction-card__desc">{direction.description}</p>
              <ul className="direction-card__list">
                {direction.items.slice(0, 4).map((item) => (
                  <li key={item}>
                    <span className="direction-card__dot" />
                    {item}
                  </li>
                ))}
              </ul>
              <a className="direction-card__link" href={direction.link}>
                Подробнее о направлении
                <Icon name="arrow" size={16} />
              </a>
            </article>
          ))}
        </div>

        {items.length === 0 && (
          <div className="clinic-empty" data-reveal>
            <Icon name="layers" size={26} />
            <p>В этой клинике направления ещё не добавлены.</p>
            <button type="button" className="btn btn--outline btn--sm" onClick={() => setActiveClinic("all")}>
              Показать все клиники
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
