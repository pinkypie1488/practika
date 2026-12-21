import Icon from "../components/Icon";
import { useContent } from "../content/ContentContext";

export default function Stationar() {
  const { content } = useContent();
  const { stationar } = content;

  return (
    <section className="section stationar" id="stationar">
      <div className="container">
        <div className="section-head" data-reveal>
          <div className="section-head__main">
            <span className="eyebrow">{stationar.eyebrow}</span>
            <h2>{stationar.title}</h2>
            <p>{stationar.text}</p>
          </div>
          <div className="section-head__aside">
            <a className="text-link" href="#contacts">
              Условия госпитализации
              <Icon name="arrow" size={17} />
            </a>
          </div>
        </div>

        <div className="stationar__grid">
          {stationar.plans.map((plan, index) => (
            <article
              className={`plan-card ${plan.featured ? "is-featured" : ""}`}
              key={plan.name}
              data-reveal
              style={{ transitionDelay: `${index * 80}ms` }}
            >
              <div className="plan-card__media">
                <img src={plan.image} alt={plan.name} />
                {plan.featured && <span className="plan-card__tag">Рекомендуем</span>}
                <div className="plan-card__price">
                  <strong>{plan.price}</strong>
                  <span>{plan.unit}</span>
                </div>
              </div>

              <div className="plan-card__body">
                <h3>{plan.name}</h3>
                <p>{plan.description}</p>
                <ul className="plan-card__features">
                  {plan.features.map((feature) => (
                    <li key={feature}>
                      <Icon name="check" size={14} strokeWidth={2.4} />
                      {feature}
                    </li>
                  ))}
                </ul>
                <a className="btn btn--outline btn--block" href="#contacts">
                  Узнать подробнее
                  <Icon name="arrow" size={17} />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
