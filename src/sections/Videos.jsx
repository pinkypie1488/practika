import { useEffect, useState } from "react";
import Icon from "../components/Icon";
import { useContent } from "../content/ContentContext";

export default function Videos() {
  const { content } = useContent();
  const { videos } = content;
  const [active, setActive] = useState(null);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") setActive(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.body.classList.toggle("no-scroll", Boolean(active));
    return () => document.body.classList.remove("no-scroll");
  }, [active]);

  return (
    <section className="section videos section--tight" id="videos">
      <div className="container">
        <div className="section-head" data-reveal>
          <div className="section-head__main">
            <span className="eyebrow">{videos.eyebrow}</span>
            <h2>{videos.title}</h2>
            <p>{videos.text}</p>
          </div>
          <div className="section-head__aside">
            <a className="text-link" href={videos.linkHref}>
              {videos.linkLabel}
              <Icon name="arrowUpRight" size={17} />
            </a>
          </div>
        </div>

        <div className="videos__grid">
          {videos.items.map((video, index) => (
            <button
              type="button"
              className="video-card"
              key={video.youtubeId}
              onClick={() => setActive(video)}
              data-reveal
              style={{ transitionDelay: `${index * 70}ms` }}
            >
              <span className="video-card__media">
                <img src={video.thumb} alt={video.title} loading="lazy" />
                <span className="video-card__shade" />
                <span className="video-card__play">
                  <Icon name="play" size={22} fill="currentColor" />
                </span>
              </span>
              <span className="video-card__title">{video.title}</span>
            </button>
          ))}
        </div>
      </div>

      {active && (
        <div className="video-modal">
          <button
            type="button"
            className="video-modal__backdrop"
            aria-label="Закрыть видео"
            onClick={() => setActive(null)}
          />
          <div className="video-modal__box">
            <button
              type="button"
              className="video-modal__close"
              aria-label="Закрыть видео"
              onClick={() => setActive(null)}
            >
              <Icon name="close" size={22} />
            </button>
            <div className="video-modal__frame">
              <iframe
                src={`https://www.youtube.com/embed/${active.youtubeId}?autoplay=1&rel=0`}
                title={active.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
