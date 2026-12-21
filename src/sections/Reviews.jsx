import Icon from "../components/Icon";
import { useContent } from "../content/ContentContext";

export default function Reviews() {
  const { content } = useContent();
  const { reviews } = content;

  return (
    <section className="section reviews section--surface" id="reviews">
      <div className="container">
        <div className="section-head" data-reveal>
          <div className="section-head__main">
            <span className="eyebrow">{reviews.eyebrow}</span>
            <h2>{reviews.title}</h2>
            <p>{reviews.text}</p>
          </div>
          <div className="section-head__aside">
            <a className="text-link" href="#contacts">
              Оставить отзыв
              <Icon name="arrow" size={17} />
            </a>
          </div>
        </div>

        <div className="reviews__grid">
          {reviews.items.map((review, index) => (
            <article
              className="review-card"
              key={review.author + index}
              data-reveal
              style={{ transitionDelay: `${index * 70}ms` }}
            >
              <div className="review-card__top">
                <span
                  className="review-card__stars"
                  role="img"
                  aria-label={`Оценка ${review.rating} из 5`}
                >
                  {Array.from({ length: review.rating }).map((_, starIndex) => (
                    <Icon key={starIndex} name="star" size={16} fill="currentColor" />
                  ))}
                </span>
                <Icon name="quote" size={26} className="review-card__quote" />
              </div>
              <p className="review-card__text">{review.text}</p>
              <div className="review-card__author">
                <span className="review-card__avatar">{review.author[0]}</span>
                <div>
                  <strong>{review.author}</strong>
                  <span>{review.meta}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
