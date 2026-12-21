import Icon from "../components/Icon";
import { useContent } from "../content/ContentContext";

export default function Book() {
  const { content } = useContent();
  const { book } = content;

  return (
    <section className="section book" id="book">
      <div className="container">
        <div className="book__panel" data-reveal>
          <span className="book__orb" aria-hidden="true" />
          <div className="book__cover">
            <img src={book.cover} alt={book.title} loading="lazy" />
            <span className="book__price">{book.price}</span>
          </div>

          <div className="book__content">
            <span className="eyebrow">{book.eyebrow}</span>
            <h2>{book.title}</h2>
            <p className="book__author">{book.subtitle}</p>
            <p className="book__text">{book.description}</p>
            <p className="book__translator">{book.translator}</p>

            <div className="book__actions">
              <a className="btn btn--primary" href={book.cta.href}>
                {book.cta.label}
                <Icon name="arrow" size={18} />
              </a>
              <a className="book__phone" href={`tel:${book.phoneHref}`}>
                <Icon name="phone" size={17} />
                {book.phone}
              </a>
            </div>
            <a className="book__email" href={`mailto:${book.email}`}>
              <Icon name="mail" size={15} />
              {book.email}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
