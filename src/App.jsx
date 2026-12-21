import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Home from "./pages/Home";
import Admin from "./pages/Admin";

function ScrollManager() {
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) {
      window.scrollTo({ top: 0, behavior: "auto" });
      return undefined;
    }

    let cancelled = false;
    let startHeight = document.documentElement.scrollHeight;
    let timers = [];

    const alignToHash = (behavior) => {
      if (cancelled) return;
      const el = document.querySelector(location.hash);
      if (!el) return;

      const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
      const delta = el.getBoundingClientRect().top - margin;
      if (Math.abs(delta) < 6) return;

      if (behavior === "auto") {
        window.scrollBy({ top: delta, behavior: "auto" });
      } else {
        el.scrollIntoView({ behavior, block: "start" });
      }
    };

    window.requestAnimationFrame(() => {
      startHeight = document.documentElement.scrollHeight;
      alignToHash("smooth");
    });

    // Шрифты и картинки догружаются уже после первого перехода:
    // высота страницы меняется, и якорь может оказаться ниже цели.
    // Если высота изменилась — выравниваем повторно, без анимации.
    const correctAfterShift = () => {
      if (cancelled) return;
      if (document.documentElement.scrollHeight === startHeight) return;
      alignToHash("auto");
    };

    timers = [
      window.setTimeout(correctAfterShift, 700),
      window.setTimeout(correctAfterShift, 1600),
    ];
    document.fonts?.ready.then(correctAfterShift);

    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [location.pathname, location.hash]);

  return null;
}

export default function App() {
  return (
    <>
      <ScrollManager />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
