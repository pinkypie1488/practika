import Icon from "../components/Icon";
import { useContent } from "../content/ContentContext";

export default function About() {
  const { content } = useContent();
  const { about, site } = content;
  const images = about.images || [];

  return (
    <section className="section about" id="about">
      <div className="container about__grid">
        <div className="about__media" data-reveal>
          <div className="about__collage">
            {images[0] && (
              <img className="about__img about__img--main" src={images[0].src} alt={images[0].alt} />
            )}
            {images[1] && (
              <img className="about__img about__img--top" src={images[1].src} alt={images[1].alt} />
            )}
            {images[2] && (
              <img className="about__img about__img--bottom" src={images[2].src} alt={images[2].alt} />
            )}
          </div>

          <div className="about__badge">
            <strong>{site.founded}</strong>
            <span>год основания клиники</span>
          </div>

          <div className="about__license">
            <Icon name="badge" size={20} />
            <div>
              <strong>Лицензия</strong>
              <span>{site.license}</span>
            </div>
          </div>
        </div>

        <div className="about__content" data-reveal>
          <span className="eyebrow">{about.eyebrow}</span>
          <h2>{about.title}</h2>
          <p className="about__text">{about.text}</p>

          <ul className="check-list">
            {about.bullets.map((item) => (
              <li key={item}>
                <span className="check-list__icon">
                  <Icon name="check" size={14} strokeWidth={2.4} />
                </span>
                {item}
              </li>
            ))}
          </ul>

          <div className="about__stats">
            {about.stats.map((stat) => (
              <div className="about__stat" key={stat.label}>
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>

          <a className="btn btn--outline" href={about.cta.href}>
            {about.cta.label}
            <Icon name="arrow" size={17} />
          </a>
        </div>
      </div>
    </section>
  );
}
