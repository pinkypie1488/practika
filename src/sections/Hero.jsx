import Icon from "../components/Icon";
import { useContent } from "../content/ContentContext";

export default function Hero() {
  const { content } = useContent();
  const { hero, quickActions } = content;

  return (
    <section className="hero" id="top">
      <div className="hero__bg" aria-hidden="true">
        <span className="hero__orb hero__orb--1" />
        <span className="hero__orb hero__orb--2" />
        <span className="hero__orb hero__orb--3" />
        <span className="hero__pattern" />
      </div>

      <div className="container hero__inner">
        <div className="hero__content">
          <span className="hero__badge">
            <span className="hero__badge-dot" />
            {hero.badge}
          </span>

          <h1>{hero.title}</h1>
          <p className="hero__lead">{hero.subtitle}</p>

          <div className="hero__actions">
            <a className="btn btn--primary" href={hero.primaryCta.href}>
              {hero.primaryCta.label}
              <Icon name="arrow" size={18} />
            </a>
            <a className="btn btn--outline" href={hero.secondaryCta.href}>
              {hero.secondaryCta.label}
            </a>
          </div>

          <div className="hero__stats">
            {hero.stats.map((stat) => (
              <div className="hero__stat" key={stat.label}>
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="hero__media">
          <div className="hero__photo">
            <img src={hero.image} alt={hero.imageAlt || hero.title} />
            <span className="hero__photo-shade" aria-hidden="true" />
            <span className="hero__round">
              <strong>24/7</strong>
              <span>на связи</span>
            </span>
          </div>

          <div className="hero__float hero__float--anon">
            <span className="hero__float-icon">
              <Icon name="shield" size={22} />
            </span>
            <span className="hero__float-text">
              <strong>{hero.imageCardTitle}</strong>
              <span>{hero.imageCardText}</span>
            </span>
          </div>

          <div className="hero__float hero__float--online">
            <span className="hero__float-icon hero__float-icon--green">
              <Icon name="video" size={22} />
            </span>
            <span className="hero__float-text">
              <strong>Онлайн-консультации</strong>
              <span>Из любой точки мира</span>
            </span>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="hero__features" data-reveal>
          {hero.features.map((feature) => (
            <span className="hero__feature" key={feature.title}>
              <span className="hero__feature-icon">
                <Icon name={feature.icon} size={17} />
              </span>
              {feature.title}
            </span>
          ))}
        </div>

        <div className="quickbar">
          {quickActions.map((action) => (
            <a className="quickbar__item" href={action.href} key={action.title}>
              <span className="quickbar__icon">
                <Icon name={action.icon} size={22} />
              </span>
              <span className="quickbar__text">
                <strong>{action.title}</strong>
                <span>{action.text}</span>
              </span>
              <Icon name="arrow" size={17} className="quickbar__arrow" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
