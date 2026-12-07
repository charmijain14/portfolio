// LIQUID-GLASS NAV: hide on scroll down (the LinkedIn/Gmail pair stays as a
// small dock), dark glass over dark sections, a glass droplet that morphs to
// the active section, a pointer highlight, and edge refraction on Chromium.
import { animate } from "motion";
import { ScrollTrigger, reduced, fine, $, $$ } from "../lib/core.js";
import { springPress } from "./hero.js";

export function initNav() {
  const nav = $("#nav"), dock = $("#dock"), links = $$(".nav__links a", nav), drop = $(".nav__drop", nav);

  // Gmail opens compose in Gmail on desktop; phones keep mailto (opens the Gmail app)
  if (fine && matchMedia("(min-width: 861px)").matches) {
    $$("[data-gmail]").forEach((a) => { a.href = a.dataset.gmail; a.target = "_blank"; a.rel = "noopener"; });
  }

  // hide on scroll down, back on scroll up; the dock pair appears while hidden
  const setHidden = (h) => {
    nav.classList.toggle("is-hidden", h);
    dock.classList.toggle("is-on", h);
    dock.inert = !h;
  };
  dock.inert = true;
  ScrollTrigger.create({ start: 0, end: "max", onUpdate: (s) => setHidden(s.direction === 1 && s.scroll() > 240) });
  nav.addEventListener("focusin", () => setHidden(false));

  // dark glass where the page behind is dark
  ["#work", "#contact"].forEach((sel) =>
    ScrollTrigger.create({
      trigger: sel, start: "top 46px", end: "bottom 46px",
      onToggle: () => { const dark = isDarkAny(); [nav, dock].forEach((el) => el.classList.toggle("is-dark", dark)); },
    })
  );
  const isDarkAny = () => ["#work", "#contact"].some((sel) => { const r = $(sel).getBoundingClientRect(); return r.top <= 46 && r.bottom >= 46; });

  // droplet follows the section you're in
  let current = null;
  const moveDrop = (a) => {
    links.forEach((l) => l.classList.toggle("is-on", l === a));
    const to = a ? { x: a.offsetLeft, width: a.offsetWidth, opacity: 1 } : { opacity: 0 };
    if (reduced) Object.assign(drop.style, a ? { transform: `translateX(${to.x}px)`, width: to.width + "px", opacity: 1 } : { opacity: 0 });
    else animate(drop, to, { type: "spring", stiffness: 380, damping: 30, mass: 0.9 });
  };
  links.forEach((a) => {
    const sec = $(a.getAttribute("href"));
    if (!sec) return;
    ScrollTrigger.create({
      trigger: sec, start: "top 50%", end: "bottom 50%",
      onToggle: (s) => {
        if (s.isActive) { current = a; moveDrop(a); }
        else if (current === a) { current = null; moveDrop(null); }
      },
    });
  });

  // pointer highlight + spring press
  if (fine && !reduced) {
    nav.addEventListener("pointermove", (e) => {
      const r = nav.getBoundingClientRect();
      nav.style.setProperty("--gx", e.clientX - r.left + "px");
      nav.style.setProperty("--gy", e.clientY - r.top + "px");
    });
  }
  $$(".soc, .nav__mark, .nav__links a").forEach((el) => springPress(el, 0.9));

  // refraction (Chromium only: other engines ignore url() in backdrop-filter and keep plain glass)
  const chromium = navigator.userAgentData?.brands?.some((b) => /Chromium/.test(b.brand));
  if (chromium && !reduced) {
    const build = () => {
      const g = $(".nav__glass", nav), w = Math.round(g.offsetWidth), h = Math.round(g.offsetHeight);
      if (!w || !h) return;
      const map = $("#lg-map");
      map.setAttribute("href", refractionMap(w, h));
      map.setAttribute("width", w); map.setAttribute("height", h);
      document.documentElement.classList.add("lg-refract");
    };
    build();
    addEventListener("resize", build);
    document.fonts?.ready.then(build);
  }
}

// Displacement map for a pill: neutral grey in the middle, pushing pixels
// along the rim's normal near the edge, so the backdrop bends like thick glass.
function refractionMap(w, h) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d"), img = ctx.createImageData(w, h), d = img.data;
  const r = h / 2, band = Math.min(16, r * 0.7);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const cx = Math.min(Math.max(x, r), w - r), cy = r;           // nearest point on the pill's centre line
      const dx = x - cx, dy = y - cy, dist = Math.hypot(dx, dy) || 1;
      const edge = r - dist;                                         // distance inside the rim
      const t = Math.max(0, 1 - edge / band), k = t * t * (3 - 2 * t); // smooth, strongest at the rim
      const i = (y * w + x) * 4;
      d[i] = 128 - (dx / dist) * k * 127;
      d[i + 1] = 128 - (dy / dist) * k * 127;
      d[i + 2] = 128; d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL();
}
