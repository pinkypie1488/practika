import { useEffect } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import ChatWidget from "../components/ChatWidget";
import PaymentModal from "../components/PaymentModal";
import Hero from "../sections/Hero";
import ClinicBand from "../sections/ClinicBand";
import Directions from "../sections/Directions";
import About from "../sections/About";
import Stationar from "../sections/Stationar";
import Chief from "../sections/Chief";
import Advantages from "../sections/Advantages";
import CtaBand from "../sections/CtaBand";
import Doctors from "../sections/Doctors";
import Videos from "../sections/Videos";
import Book from "../sections/Book";
import Reviews from "../sections/Reviews";
import Contacts from "../sections/Contacts";
import CustomSection from "../sections/CustomSection";
import { useContent } from "../content/ContentContext";

const registry = {
  hero: Hero,
  clinics: ClinicBand,
  directions: Directions,
  about: About,
  stationar: Stationar,
  chief: Chief,
  advantages: Advantages,
  cta: CtaBand,
  doctors: Doctors,
  videos: Videos,
  book: Book,
  reviews: Reviews,
  contacts: Contacts,
};

export default function Home() {
  const { content } = useContent();

  useEffect(() => {
    document.title = `${content.site.name} — клиника психиатрии, психотерапии и наркологии`;
  }, [content.site.name]);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") {
      document.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("is-visible"));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    const observeAll = () => {
      document.querySelectorAll("[data-reveal]:not(.is-visible)").forEach((el) => {
        observer.observe(el);
      });
    };

    observeAll();
    const mutations = new MutationObserver(observeAll);
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutations.disconnect();
    };
  }, []);

  const customById = new Map(
    (content.customSections || []).map((section) => [section.id, section])
  );
  const ordered = [...(content.layout?.sections || [])].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0)
  );

  return (
    <div className="site">
      <Header />
      <main>
        {ordered.map((section) => {
          if (section.enabled === false) return null;
          const Component = registry[section.id];
          if (Component) return <Component key={section.id} />;
          const custom = customById.get(section.id);
          if (custom && custom.enabled !== false) {
            return <CustomSection key={section.id} section={custom} />;
          }
          return null;
        })}
      </main>
      <Footer />
      <ChatWidget />
      <PaymentModal />
    </div>
  );
}
