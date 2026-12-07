// Shared setup: GSAP plugins, Lenis smooth scroll, environment flags, DOM helpers.
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger, SplitText);

export { gsap, ScrollTrigger, SplitText };
export const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const fine = matchMedia("(pointer: fine)").matches;
export const isMobile = () => matchMedia("(max-width: 860px)").matches;
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export let lenis = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.1 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

export function scrollToTarget(target, duration = 1.4, offset = 0) {
  if (lenis) lenis.scrollTo(target, { duration, offset });
  else if (target === 0) scrollTo(0, 0);
  else scrollTo(0, target.getBoundingClientRect().top + scrollY + offset);
}

// In-page anchors go through Lenis; focus moves to the target for keyboard users.
export function wireAnchors() {
  $$('a[href^="#"]').forEach((a) =>
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      const target = id === "#top" ? 0 : $(id);
      if (target === null) return;
      e.preventDefault();
      scrollToTarget(target);
      if (target !== 0) {
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      }
    })
  );
}
