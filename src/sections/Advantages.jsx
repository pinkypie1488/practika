import Icon from "../components/Icon";
import { useContent } from "../content/ContentContext";

export default function Advantages() {
  const { content } = useContent();
  const { advantages } = content;

  return (
    <section className="section advantages section--surface" id="advantages">
      <div className="container">
        <div className="section-head" data-reveal>
          <div className="section-head__main">
            <span className="eyebrow">{advantages.eyebrow}</span>
            <h2>{advantages.title}</h2>
            <p>{advantages.text}</p>
          </div>
          <div className="section-head__aside">
            <a className="text-link" href="#reviews">
              Отзывы пациентов
              <Icon name="arrow" size={17} />
            </a>
          </div>
        </div>

        <div className="advantages__grid">
          {advantages.items.map((item, index) => (
            <article
              className="advantage"
              key={item.title}
              data-reveal
              style={{ transitionDelay: `${index * 55}ms` }}
            >
              <span className="advantage__num">{String(index + 1).padStart(2, "0")}</span>
              <span className="advantage__icon">
                <Icon name={item.icon} size={24} />
              </span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
