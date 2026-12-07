// LEARNING PASSPORT: the cover flips open on scroll, then each certification is
// stamped onto the visa page (slam, ink burst, page jolt) and its issuer emblem
// animates. Hover or tap a stamp to replay its emblem.
import { gsap, ScrollTrigger, reduced, isMobile, $, $$ } from "../lib/core.js";

const draw = (tl, el, vars = {}, at) =>
  tl.fromTo(el, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.5, ease: "power2.inOut", ...vars }, at);

// One timeline per issuer. Each starts from the hidden state and ends on the
// static artwork, so replaying is just restart().
const EMBLEM = {
  spjimr(s) {
    const tl = gsap.timeline({ paused: true });
    tl.from($$(".em-base", s), { scaleX: 0, transformOrigin: "50% 50%", duration: 0.35, stagger: 0.06, ease: "power3.out" })
      .from($$(".em-col", s), { scaleY: 0, transformOrigin: "50% 100%", duration: 0.45, stagger: 0.08, ease: "back.out(2)" }, "-=.1");
    draw(tl, $(".em-ped", s), { duration: 0.45 }, "-=.15");
    tl.from($(".em-sun", s), { y: 28, duration: 0.9, ease: "power2.out" }, "-=.25")
      .from($(".em-cap", s), { y: -60, rotation: -320, transformOrigin: "50% 50%", opacity: 0, duration: 0.9, ease: "bounce.out" }, "-=.55");
    return tl;
  },
  google(s) {
    const dots = $$(".em-dot", s);
    return gsap.timeline({ paused: true })
      .from(dots, { y: -80, opacity: 0, duration: 0.75, stagger: 0.1, ease: "bounce.out" })
      .to(dots, { y: -16, duration: 0.17, stagger: 0.07, yoyo: true, repeat: 1, ease: "power1.out" })
      .to(dots, { scale: 1.3, transformOrigin: "50% 50%", duration: 0.12, stagger: 0.06, yoyo: true, repeat: 1 }, "-=.1");
  },
  hubspot(s) {
    const tl = gsap.timeline({ paused: true });
    tl.from($(".em-hub", s), { scale: 0, transformOrigin: "50% 50%", duration: 0.35, ease: "back.out(3)" });
    draw(tl, $$(".em-spoke", s), { duration: 0.28, stagger: 0.07 });
    tl.from($$(".em-node", s), { scale: 0, transformOrigin: "50% 50%", duration: 0.35, stagger: 0.07, ease: "back.out(4)" }, "-=.18")
      .fromTo($(".em-sprocket", s), { rotation: 0 }, { rotation: 120, svgOrigin: "100 104", duration: 0.9, ease: "back.inOut(1.7)" });
    return tl;
  },
  coursera(s) {
    const tl = gsap.timeline({ paused: true });
    tl.from($$(".em-leaf, .em-spine", s), { scaleY: 0, svgOrigin: "100 127", duration: 0.4, ease: "back.out(2)" })
      .fromTo($(".em-page", s), { scaleX: 1 }, { scaleX: -1, svgOrigin: "100 110", duration: 0.38, ease: "power2.inOut", repeat: 2 });
    draw(tl, $(".em-arc", s), { duration: 0.7, ease: "power2.out" }, "-=.35");
    return tl;
  },
  forage(s) {
    const tl = gsap.timeline({ paused: true });
    draw(tl, $(".em-soil", s), { duration: 0.3 });
    draw(tl, $(".em-stem", s), { duration: 0.55, ease: "power1.out" });
    tl.from($(".em-lf--l", s), { scale: 0, svgOrigin: "99 114", duration: 0.45, ease: "back.out(2.4)" }, "-=.2")
      .from($(".em-lf--r", s), { scale: 0, svgOrigin: "100 103", duration: 0.45, ease: "back.out(2.4)" }, "-=.25")
      .from($(".em-bud", s), { scale: 0, svgOrigin: "100 88", duration: 0.3, ease: "back.out(4)" }, "-=.15")
      .fromTo($(".em-plant", s), { rotation: 0 }, { rotation: 5, svgOrigin: "100 133", duration: 0.45, yoyo: true, repeat: 3, ease: "sine.inOut" });
    return tl;
  },
  generic(s) {
    return gsap.timeline({ paused: true }).from($(".em-star", s), { scale: 0, rotation: -90, svgOrigin: "100 104", duration: 0.6, ease: "back.out(2.5)" });
  },
};

// After its stamp lands, every emblem keeps a gentle loop of its own, so the
// page stays alive. Each loop starts from the emblem's finished pose.
const IDLE = {
  spjimr(s) {
    return gsap.timeline({ paused: true, repeat: -1, defaults: { ease: "sine.inOut" } })
      .to($(".em-sun", s), { y: 12, duration: 2.6, yoyo: true, repeat: 1 })                // the sun sets and rises behind the portico
      .to($(".em-cap", s), { y: -7, rotation: 8, transformOrigin: "50% 50%", duration: 0.9, yoyo: true, repeat: 3 }, 0.6); // the cap bobs
  },
  google(s) {
    const dots = $$(".em-dot", s);
    return gsap.timeline({ paused: true, repeat: -1, repeatDelay: 0.6 })
      .to(dots, { y: -14, duration: 0.32, ease: "power2.out", stagger: 0.12, yoyo: true, repeat: 1 }) // a wave runs across the dots
      .to(dots, { scale: 1.18, transformOrigin: "50% 50%", duration: 0.2, stagger: 0.08, yoyo: true, repeat: 1 }, "+=.3");
  },
  hubspot(s) {
    const nodes = $$(".em-node", s);
    return gsap.timeline({ paused: true, repeat: -1 })
      .to($(".em-sprocket", s), { rotation: "+=360", svgOrigin: "100 104", duration: 9, ease: "none" }, 0) // slow spin
      .to(nodes, { scale: 1.35, transformOrigin: "50% 50%", duration: 0.35, stagger: 0.3, yoyo: true, repeat: 1, ease: "sine.inOut" }, 1)
      .to(nodes, { scale: 1.35, transformOrigin: "50% 50%", duration: 0.35, stagger: 0.3, yoyo: true, repeat: 1, ease: "sine.inOut" }, 5.5);
  },
  coursera(s) {
    return gsap.timeline({ paused: true, repeat: -1, repeatDelay: 1.8 })
      .fromTo($(".em-page", s), { scaleX: 1 }, { scaleX: -1, svgOrigin: "100 110", duration: 0.55, ease: "power2.inOut", yoyo: true, repeat: 1, repeatDelay: 0.9 }) // a page turns
      .fromTo($(".em-arc", s), { strokeDashoffset: 0 }, { strokeDashoffset: -1, duration: 2.4, ease: "power1.inOut" }, 0); // the ring travels round
  },
  forage(s) {
    return gsap.timeline({ paused: true, repeat: -1, defaults: { ease: "sine.inOut" } })
      .to($(".em-plant", s), { rotation: 5, svgOrigin: "100 133", duration: 1.6, yoyo: true, repeat: 1 }) // sways in a breeze
      .to($(".em-plant", s), { rotation: -4, svgOrigin: "100 133", duration: 1.4, yoyo: true, repeat: 1 })
      .to($(".em-bud", s), { scale: 1.45, svgOrigin: "100 88", duration: 0.5, yoyo: true, repeat: 1 }, 1.2);
  },
  generic(s) {
    return gsap.timeline({ paused: true, repeat: -1 }).to($(".em-star", s), { rotation: "+=360", svgOrigin: "100 104", duration: 12, ease: "none" });
  },
};

export function initPassport() {
  const pp = $("#passport");
  if (!pp || reduced) return; // HTML default = open passport, every stamp complete
  const cover = $(".passport__cover", pp), spread = $(".passport__spread", pp), visa = $(".passport__page--visa", pp);
  const stamps = $$(".stamp:not(.stamp--next)", pp);
  const next = $(".stamp--next", pp);

  const tls = stamps.map((s) => (EMBLEM[s.dataset.issuer] || EMBLEM.generic)($("svg", s)));
  const idles = stamps.map((s) => (IDLE[s.dataset.issuer] || IDLE.generic)($("svg", s)));
  let onScreen = true;
  // intro first, then the endless loop; loops pause while the passport is off screen
  tls.forEach((tl, i) => tl.eventCallback("onComplete", () => { idles[i].restart(); if (!onScreen) idles[i].pause(); }));
  ScrollTrigger.create({
    trigger: pp, start: "top bottom", end: "bottom top",
    onToggle: (st) => {
      onScreen = st.isActive;
      idles.forEach((t, i) => { if (stamps[i].dataset.ready && !tls[i].isActive()) onScreen ? t.play() : t.pause(); });
    },
  });
  stamps.forEach((s, i) => {
    // hover / tap replays the stamp's intro, then the loop picks up again
    const replay = () => { if (!s.dataset.ready || tls[i].isActive()) return; idles[i].pause(0); tls[i].restart(); };
    $(".stamp__art", s).addEventListener("pointerenter", replay);
    $(".stamp__art", s).addEventListener("click", replay);
  });

  // 1 · closed booklet, centred → cover swings open on the spine
  if (!isMobile()) {
    gsap.set(cover, { "--flip": "0deg" });
    gsap.set(spread, { xPercent: -25 });
    gsap.timeline({ scrollTrigger: { trigger: pp, start: "top 85%", end: "top 22%", scrub: 0.8 } })
      .fromTo(".cover__foil", { xPercent: -110 }, { xPercent: 110, duration: 0.4, ease: "none" }, 0)
      .to(cover, { "--flip": "-180deg", duration: 1, ease: "power2.inOut" }, 0.25)
      .to(spread, { xPercent: 0, duration: 1, ease: "power2.inOut" }, 0.25);
  }

  // 2 · stamps slam down one after another
  const arts = stamps.map((s) => $(".stamp__art", s));
  const caps = stamps.map((s) => $("figcaption", s));
  gsap.set(arts, { opacity: 0 });
  gsap.set(caps, { opacity: 0, y: 8 });
  if (next) gsap.set(next, { opacity: 0 });
  ScrollTrigger.create({
    trigger: visa, start: isMobile() ? "top 70%" : "top 30%", once: true,
    onEnter: () => {
      stamps.forEach((s, i) => {
        const rot = parseFloat(getComputedStyle(s).getPropertyValue("--rot")) || 0;
        gsap.timeline({ delay: 0.1 + i * 0.45 })
          .fromTo(arts[i], { opacity: 0, scale: 2.4, rotation: rot + 16 }, { opacity: 1, scale: 1, rotation: rot, duration: 0.26, ease: "power4.in" })
          .add(() => { s.dataset.ready = "1"; tls[i].restart(); })
          .fromTo(visa, { y: 0 }, { y: 3, duration: 0.05, yoyo: true, repeat: 1, ease: "power1.inOut" }, "<")
          .fromTo($(".stamp__burst", s), { opacity: 0.7, scale: 0.92, svgOrigin: "100 100" }, { opacity: 0, scale: 1.3, duration: 0.55, ease: "power2.out" }, "<")
          .to(caps[i], { opacity: 1, y: 0, duration: 0.45, ease: "expo.out" }, "<0.1");
      });
      if (next) gsap.to(next, { opacity: 1, duration: 0.6, delay: 0.3 + stamps.length * 0.45 });
    },
  });
}
