import { createContext, useContext, useEffect, useRef } from "react";
import type { ReactNode } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLocation } from "react-router-dom";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger);
const ScrollContext = createContext<React.RefObject<Lenis | null> | null>(null);
export const useSmoothScroll = () => useContext(ScrollContext);

export function MotionProvider({ children }: { children: ReactNode }) {
  const scroll = useRef<Lenis | null>(null);
  const location = useLocation();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
      syncTouch: false,
    });
    scroll.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      scroll.current = null;
    };
  }, []);

  useEffect(() => {
    scroll.current?.scrollTo(0, { immediate: true });
    window.scrollTo(0, 0);
    if (location.hash) {
      const frame = requestAnimationFrame(() => {
        const target = document.getElementById(location.hash.slice(1));
        target?.scrollIntoView({ behavior: "instant" });
      });
      return () => cancelAnimationFrame(frame);
    }
  }, [location.pathname, location.hash]);

  return (
    <ScrollContext.Provider value={scroll}>{children}</ScrollContext.Provider>
  );
}
