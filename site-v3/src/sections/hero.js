// HERO: a feed of her work auto-scrolls on the right. The page itself scrolls
// plainly (v3: no pin, no scroll-tied slow-down, no thumb-stop), so the first
// scroll goes straight down the page.
import { animate, press } from "motion";
import { gsap, ScrollTrigger, SplitText, reduced, fine, $, $$ } from "../lib/core.js";

export function initHero() {
  const hero = $("#hero");
  const wall = $(".wall", hero);
  const name = $(".hero__name", hero);

  const cols = $$(".col", wall).map((el, ci) => ({
    el, track: $(".track", el), speed: +el.dataset.speed, y: ci === 1 ? -200 : 0, loop: 1,
  }));
  const paint = (c) => (c.track.style.transform = `translate3d(0, ${c.y}px, 0)`);
  const measure = () => cols.forEach((c) => {
    const gap = parseFloat(getComputedStyle(c.track).rowGap) || 0;
    c.loop = (c.track.offsetHeight + gap) / 2;
  });
  measure();
  addEventListener("resize", measure);
  document.fonts?.ready.then(measure);
  cols.forEach(paint);

  // the feed drifts on its own while the hero is on screen
  const feed = { active: true };
  if (!reduced) {
    gsap.ticker.add((_, dt) => {
      if (!feed.active) return;
      cols.forEach((c) => {
        c.y = gsap.utils.wrap(-c.loop, 0, c.y - c.speed * (dt / 1000) * 2.2);
        paint(c);
      });
    });
    ScrollTrigger.create({ trigger: hero, start: "top bottom", end: "bottom top", onToggle: (s) => (feed.active = s.isActive) });
  }

  if (reduced) {
    $$(".hl", hero).forEach((h) => h.classList.add("is-lit"));
  } else {
    const split = SplitText.create(".hero__name .line", { type: "chars", mask: "lines" });
    const fromLoader = !!document.getElementById("loader");
    // built now (so the hidden start state is set under the loader), played when the loader hands off
    const intro = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } })
      .from(split.chars, { yPercent: 115, duration: 1.1, stagger: 0.04 })
      .fromTo(name, { "--wdth": 75 }, { "--wdth": 78, duration: 1.4 }, 0)
      .from(".avatar", fromLoader ? { duration: 0 } : { scale: 0, rotation: -40, duration: 0.9, ease: "back.out(2)" }, 0)
      .from(".hero__roles > *, .hero__line, .hero__cta", { y: 26, autoAlpha: 0, duration: 0.9, stagger: 0.08 }, 0.35)
      .from(".wall__tilt", { autoAlpha: 0, y: 80, duration: 1.4 }, 0.1)
      .add(() => $$(".hl", hero).forEach((h) => h.classList.add("is-lit")), 0.9);
    (window.__loaderExit || Promise.resolve()).then(() => intro.play());
  }

  // magnetic CTA + spring press (Motion)
  const btn = $(".btn--magnet", hero);
  if (fine && !reduced) {
    let r0 = null;
    btn.addEventListener("pointerenter", () => (r0 = btn.getBoundingClientRect()));
    btn.addEventListener("pointermove", (e) => {
      if (!r0) return;
      animate(btn, { x: (e.clientX - r0.left - r0.width / 2) * 0.35, y: (e.clientY - r0.top - r0.height / 2) * 0.5 }, { type: "spring", stiffness: 320, damping: 20 });
    });
    btn.addEventListener("pointerleave", () => { r0 = null; animate(btn, { x: 0, y: 0 }, { type: "spring", stiffness: 220, damping: 9 }); });
  }
  springPress(btn);
}

export function springPress(target, to = 0.93) {
  if (reduced) return;
  press(target, (el) => {
    animate(el, { scale: to }, { type: "spring", stiffness: 700, damping: 30 });
    return () => animate(el, { scale: 1 }, { type: "spring", stiffness: 500, damping: 14 });
  });
}
