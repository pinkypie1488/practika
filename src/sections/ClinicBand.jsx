import Icon from "../components/Icon";
import { useContent } from "../content/ContentContext";
import { matchesClinic } from "../lib/clinics";

export default function ClinicBand() {
  const { content, clinics, activeClinic, setActiveClinic } = useContent();
  const { directions, doctors } = content;

  const choose = (id) => {
    setActiveClinic(id);
    window.requestAnimationFrame(() => {
      document.querySelector("#doctors")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  return (
    <section className="section clinic-band" id="clinics">
      <div className="container">
        <div className="section-head" data-reveal>
          <div className="section-head__main">
            <span className="eyebrow">Две клиники — одна команда</span>
            <h2>Выберите клинику, которая ближе</h2>
            <p>
              На сайте работают два медицинских центра в Нижнем Новгороде. У них разные
              адреса, режим работы и набор услуг — запишитесь в ту клинику, где вам удобнее.
            </p>
          </div>
          <div className="section-head__aside">
            <button
              type="button"
              className={`text-link clinic-band__all ${activeClinic === "all" ? "is-active" : ""}`}
              onClick={() => setActiveClinic("all")}
            >
              <Icon name="layers" size={17} />
              Показать обе клиники
            </button>
          </div>
        </div>

        <div className="clinic-cards">
          {clinics.map((clinic, index) => {
            const clinicDirections = directions.items.filter((direction) =>
              matchesClinic(direction, clinic.id)
            );
            const clinicDoctors = doctors.items.filter((doctor) =>
              matchesClinic(doctor, clinic.id)
            );
            const active = activeClinic === clinic.id;
            return (
              <article
                className={`clinic-card clinic-card--${clinic.accent || "purple"} ${
                  active ? "is-active" : ""
                }`}
                key={clinic.id}
                data-reveal
                style={{ transitionDelay: `${index * 80}ms` }}
              >
                <div className="clinic-card__top">
                  <span className="clinic-card__index">0{index + 1}</span>
                  <span className={`clinic-card__badge clinic-card__badge--${clinic.accent || "purple"}`}>
                    {clinic.tagline}
                  </span>
                </div>

                <h3>{clinic.name}</h3>
                <p className="clinic-card__short">{clinic.short}</p>
                <p className="clinic-card__desc">{clinic.description}</p>

                <div className="clinic-card__rows">
                  <span>
                    <Icon name="pin" size={17} />
                    {clinic.address}
                  </span>
                  <a href={`tel:${clinic.phoneHref}`}>
                    <Icon name="phone" size={17} />
                    {clinic.phone}
                  </a>
                  <span>
                    <Icon name="clock" size={17} />
                    {clinic.hours}
                  </span>
                </div>

                <div className="clinic-card__tags">
                  {clinicDirections.slice(0, 5).map((direction) => (
                    <span key={direction.title}>{direction.title}</span>
                  ))}
                  {clinicDirections.length > 5 && (
                    <span className="clinic-card__more">+{clinicDirections.length - 5}</span>
                  )}
                </div>

                <div className="clinic-card__stats">
                  <span>
                    <strong>{clinicDoctors.length}</strong>
                    специалистов
                  </span>
                  <span>
                    <strong>{clinicDirections.length}</strong>
                    направлений
                  </span>
                </div>

                <div className="clinic-card__actions">
                  <button
                    type="button"
                    className="btn btn--primary btn--sm"
                    onClick={() => choose(clinic.id)}
                  >
                    Врачи и запись
                    <Icon name="arrow" size={16} />
                  </button>
                  <a
                    className="btn btn--outline btn--sm"
                    href={clinic.mapLink}
                    target="_blank"
                    rel="noreferrer"
                  >
                    На карте
                    <Icon name="arrowUpRight" size={15} />
                  </a>
                </div>

                {active && (
                  <span className="clinic-card__selected">
                    <Icon name="check" size={14} />
                    Выбрана
                  </span>
                )}
              </article>
            );
          })}
        </div>

        <p className="clinic-band__note" data-reveal>
          <Icon name="shield" size={17} />
          Обе клиники работают по единым стандартам: лицензия, анонимность и бережное
          отношение к каждому пациенту.
        </p>
      </div>
    </section>
  );
}
