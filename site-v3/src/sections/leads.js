// LEAD BOARD: Hot / Warm / Cold. Scroll position sets a temperature (1 → 0)
// that drives the thermometer, the section's colour, the group words and the
// WebGL particle field (heat.js, lazy-loaded).
import { animate, hover } from "motion";
import { gsap, ScrollTrigger, reduced, fine, isMobile, $, $$ } from "../lib/core.js";
import { projects, groups } from "../content.js";
import { stageEntrance, openBrief, initBrief } from "./work.js";

const C = { hot: [255, 77, 26], warm: [255, 176, 32], cold: [143, 219, 255] };
const mix = (a, b, t) => a.map((v, k) => Math.round(v + (b[k] - v) * t));
export const heat = { t: 1, active: false };

export function initLeads() {
  const work = $("#work");
  initBrief();
  stageEntrance(work);
  const byId = Object.fromEntries(projects.map((p, i) => [p.id, { ...p, i, group: groups.find((g) => g.id === p.temp) }]));

  /* ── temperature from scroll ── */
  const warmEl = $(".lg--warm", work), coldEl = $(".lg--cold", work);
  const merc = $(".thermo__merc", work), num = $(".thermo__num", work), stops = $$(".thermo__stops a", work);
  const prog = (el) => {
    if (!el) return 0;
    const r = el.getBoundingClientRect();
    return gsap.utils.clamp(0, 1, (innerHeight * 0.62 - r.top) / (innerHeight * 0.4));
  };
  let last = -1, lastG = "";
  const update = () => {
    const t = 1 - 0.5 * prog(warmEl) - 0.5 * prog(coldEl);
    if (Math.abs(t - last) < 0.001) return;
    last = t; heat.t = t;
    const rgb = t > 0.5 ? mix(C.warm, C.hot, (t - 0.5) * 2) : mix(C.cold, C.warm, t * 2);
    work.style.setProperty("--tc", `rgb(${rgb.join(" ")})`);
    work.style.setProperty("--heat", t.toFixed(3));
    merc.setAttribute("y", (6 + (1 - (0.15 + 0.7 * t)) * 270).toFixed(1));
    num.textContent = Math.round(22 + 72 * t);
    const g = t > 0.75 ? "hot" : t > 0.25 ? "warm" : "cold";
    if (g !== lastG) {
      lastG = g;
      stops.forEach((a) => {
        const on = a.dataset.g === g;
        a.classList.toggle("is-on", on);
        on ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current");
      });
    }
  };
  ScrollTrigger.create({
    trigger: work, start: "top bottom", end: "bottom top",
    onUpdate: update, onRefresh: update, onToggle: (s) => (heat.active = s.isActive),
  });
  update();

  // the WebGL atmosphere loads only when the board is getting close
  if (!reduced) {
    ScrollTrigger.create({
      trigger: work, start: "top 250%", once: true,
      onEnter: () => import("./heat.js").then((m) => m.initHeat($(".heat-layer", work), heat)).catch(() => {}),
    });
  }

  /* ── group words fill like mercury ── */
  if (!reduced) {
    $$(".lg", work).forEach((g) => {
      gsap.fromTo($(".lg__word", g), { "--f": "0%" }, {
        "--f": "100%", ease: "none",
        scrollTrigger: { trigger: g, start: "top 88%", end: "top 30%", scrub: true },
      });
      gsap.from($$(".lg__deg, .lg__line", g), {
        y: 24, opacity: 0, duration: 0.9, stagger: 0.08, ease: "expo.out",
        scrollTrigger: { trigger: g, start: "top 78%" },
      });
    });
  }

  initHot(work, byId);
  initWarm(work, byId);
  initCold(work, byId);
}

/* ── HOT: ignite in, tilt + glare under the pointer ── */
function initHot(work, byId) {
  const cards = $$(".hot-card", work);
  cards.forEach((card) => card.addEventListener("click", () => openBrief(byId[card.dataset.id], card)));
  if (reduced) return;
  ScrollTrigger.batch(cards, {
    start: "top 88%", once: true,
    onEnter: (els) => els.forEach((card, k) => {
      const inner = $(".hot-card__in", card);
      gsap.timeline({ delay: k * 0.12 })
        .fromTo(inner, { clipPath: "inset(100% 0% 0% 0% round 24px)", filter: "brightness(2.4) saturate(1.8)" },
          { clipPath: "inset(0% 0% 0% 0% round 24px)", duration: 1.1, ease: "expo.out", clearProps: "clipPath" })
        .to(inner, { filter: "brightness(1) saturate(1)", duration: 1.2, ease: "power2.out", clearProps: "filter" }, 0.25)
        .from($$(".lead-tags, .hot-card__brand, .hot-card__work, .hot-card__cta", card), { y: 26, opacity: 0, stagger: 0.07, duration: 0.8, ease: "expo.out" }, 0.3);
    }),
  });
  if (!fine) return;
  cards.forEach((card) => {
    const inner = $(".hot-card__in", card);
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      inner.style.setProperty("--gx", px * 100 + "%");
      inner.style.setProperty("--gy", py * 100 + "%");
      const k = card.classList.contains("hot-card--feature") ? 0.5 : 1;
      animate(inner, { rotateX: (0.5 - py) * 9 * k, rotateY: (px - 0.5) * 12 * k }, { type: "spring", stiffness: 220, damping: 20 });
    });
    card.addEventListener("pointerleave", () => animate(inner, { rotateX: 0, rotateY: 0 }, { type: "spring", stiffness: 160, damping: 12 }));
  });
}

/* ── WARM: a hand of cards that fans out on scroll; hover lifts one, parts the rest ── */
function initWarm(work, byId) {
  const fan = $(".fan", work);
  if (!fan) return;
  const cards = $$(".warm-card", fan), inners = cards.map((c) => $(".warm-card__in", c));
  cards.forEach((card) => card.addEventListener("click", () => openBrief(byId[card.dataset.id], card)));

  const mm = gsap.matchMedia();
  mm.add("(min-width: 861px)", () => {
    const n = cards.length, mid = (n - 1) / 2;
    // keep the outermost (rotated) cards inside the board: reserve ~120px for the swing
    const step = () => Math.min(cards[0].offsetWidth * 0.82, (fan.clientWidth - cards[0].offsetWidth - 120) / Math.max(1, n - 1));
    const ang = Math.min(6, 24 / Math.max(1, n - 1));
    const fanned = {
      x: (i) => (i - mid) * step(),
      y: (i) => Math.pow(Math.abs(i - mid), 2) * 16,
      rotation: (i) => (i - mid) * ang,
    };
    cards.forEach((c, i) => (c.style.zIndex = i + 1));
    if (reduced) { gsap.set(cards, fanned); return () => gsap.set(cards, { clearProps: "all" }); }
    gsap.fromTo(cards, { x: 0, y: 40, rotation: (i) => (i - mid) * 1.6 }, {
      ...fanned, ease: "power3.out",
      scrollTrigger: { trigger: fan, start: "top 85%", end: "top 22%", scrub: 0.8, invalidateOnRefresh: true },
    });
    const offs = cards.map((card, i) =>
      hover(card, () => {
        card.style.zIndex = 50;
        animate(inners[i], { y: -38, scale: 1.05 }, { type: "spring", stiffness: 260, damping: 18 });
        inners.forEach((el, j) => j !== i && animate(el, { x: j < i ? -26 : 26, y: 6 }, { type: "spring", stiffness: 200, damping: 20 }));
        return () => {
          card.style.zIndex = i + 1;
          inners.forEach((el) => animate(el, { x: 0, y: 0, scale: 1 }, { type: "spring", stiffness: 200, damping: 16 }));
        };
      })
    );
    return () => { offs.forEach((off) => off()); gsap.set(cards, { clearProps: "all" }); gsap.set(inners, { clearProps: "all" }); };
  });
  mm.add("(max-width: 860px)", () => {
    if (reduced) return;
    gsap.from(cards, { x: 80, opacity: 0, stagger: 0.08, duration: 0.9, ease: "expo.out", scrollTrigger: { trigger: fan, start: "top 85%" } });
  });
}

/* ── COLD: frost thaws around the cursor; the cover follows it (desktop) ── */
function initCold(work, byId) {
  const list = $(".cold-list", work);
  if (!list) return;
  const rows = $$(".cold-row", list);
  const stack = $(".preview__stack", work), preview = $(".preview", work);
  let previewOn = false;
  const hidePreview = () => { gsap.set(preview, { autoAlpha: 0 }); previewOn = false; list.classList.remove("is-hovering"); };

  rows.forEach((row) => {
    row.addEventListener("pointermove", (e) => {
      const r = row.getBoundingClientRect();
      row.style.setProperty("--mx", e.clientX - r.left + "px");
      row.style.setProperty("--my", e.clientY - r.top + "px");
    });
    row.addEventListener("click", () =>
      openBrief(byId[row.dataset.id], row, previewOn ? { rect: stack.getBoundingClientRect(), hide: hidePreview } : null));
  });

  if (!reduced) {
    ScrollTrigger.batch(rows, {
      start: "top 92%", once: true,
      onEnter: (els) => gsap.from(els, { y: 40, autoAlpha: 0, duration: 0.9, stagger: 0.07, ease: "expo.out", clearProps: "opacity,visibility,transform" }),
    });
  }
  if (!fine) return;
  projects.filter((p) => p.temp === "cold").forEach((p) => {
    const img = new Image();
    img.src = p.img; img.alt = ""; img.dataset.id = p.id; img.decoding = "async";
    stack.appendChild(img);
  });
  gsap.set(preview, { scale: 0.6 });
  const xTo = gsap.quickTo(preview, "x", { duration: 0.55, ease: "power3" });
  const yTo = gsap.quickTo(preview, "y", { duration: 0.55, ease: "power3" });
  const rTo = gsap.quickTo(preview, "rotation", { duration: 0.5, ease: "power3" });
  let lastX = 0, vel = 0;
  addEventListener("pointermove", (e) => {
    xTo(e.clientX); yTo(e.clientY);
    vel = gsap.utils.clamp(-14, 14, (e.clientX - lastX) * 0.5);
    lastX = e.clientX;
  });
  gsap.ticker.add(() => { vel *= 0.88; rTo(reduced ? 0 : vel); });
  const show = (on) => {
    if (on === previewOn || isMobile()) return;
    previewOn = on;
    list.classList.toggle("is-hovering", on);
    gsap.to(preview, { autoAlpha: on ? 1 : 0, scale: on ? 1 : 0.6, duration: on ? 0.5 : 0.3, ease: on ? "back.out(1.7)" : "power2.in", overwrite: "auto" });
  };
  rows.forEach((row) => row.addEventListener("pointerenter", () => {
    rows.forEach((r) => r.classList.toggle("is-active", r === row));
    $$("img", stack).forEach((im) => {
      const on = im.dataset.id === row.dataset.id;
      im.classList.toggle("is-on", on);
      if (on && im.naturalWidth) preview.style.setProperty("--ar", im.naturalWidth / im.naturalHeight);
    });
    show(true);
  }));
  list.addEventListener("pointerleave", () => { show(false); rows.forEach((r) => r.classList.remove("is-active")); });
}
