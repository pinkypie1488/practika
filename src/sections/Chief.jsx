import Icon from "../components/Icon";
import { useContent } from "../content/ContentContext";

export default function Chief() {
  const { content } = useContent();
  const { chief } = content;

  return (
    <section className="section chief" id="chief">
      <div className="container chief__grid">
        <div className="chief__side" data-reveal>
          <div className="chief__photo">
            <img src={chief.photo} alt={chief.name} />
            <span className="chief__photo-label">Главный врач</span>
          </div>

          <div className="chief__quote">
            <Icon name="quote" size={26} />
            <p>{chief.quote}</p>
            <div className="chief__signature">
              <strong>{chief.name}</strong>
              <span>{chief.role}</span>
            </div>
          </div>
        </div>

        <div className="chief__content">
          <div className="section-head" data-reveal>
            <div className="section-head__main">
              <span className="eyebrow">{chief.eyebrow}</span>
              <h2>{chief.title}</h2>
            </div>
            <div className="section-head__aside">
              <a className="text-link" href="#videos">
                Смотреть видео
                <Icon name="arrow" size={17} />
              </a>
            </div>
          </div>

          <div className="chief__posts">
            {chief.posts.map((post, index) => (
              <a
                className="post-card"
                href={post.link}
                key={post.title}
                data-reveal
                style={{ transitionDelay: `${index * 60}ms` }}
              >
                <span className="post-card__date">{post.date}</span>
                <div className="post-card__body">
                  <h3>{post.title}</h3>
                  <p>{post.excerpt}</p>
                </div>
                <span className="post-card__arrow">
                  <Icon name="arrowUpRight" size={20} />
                </span>
              </a>
            ))}
          </div>

          <a className="text-link chief__all" href="#videos">
            Все записи главного врача
            <Icon name="arrow" size={17} />
          </a>
        </div>
      </div>
    </section>
  );
}
