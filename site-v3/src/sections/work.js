// Shared pieces: manifesto scrub, the "stage" entrance for dark/blue sections,
// and the brief overlay every project card opens.
import { animate } from "motion";
import { projects } from "../content.js";
const PROJECT_COUNT = projects.length;
import { gsap, ScrollTrigger, SplitText, reduced, isMobile, lenis, $, $$ } from "../lib/core.js";
const pad = (n) => String(n).padStart(2, "0");

export function initManifesto() {
  if (reduced) return;
  const ms = SplitText.create("#manifesto", { type: "words" });
  gsap.fromTo(ms.words, { opacity: 0.14 }, {
    opacity: 1, stagger: 0.1, ease: "none",
    scrollTrigger: { trigger: "#manifesto", start: "top 82%", end: "bottom 50%", scrub: true },
  });
  $$(".hl--scrub").forEach((h) =>
    ScrollTrigger.create({ trigger: h, start: "top 64%", onEnter: () => h.classList.add("is-lit"), onLeaveBack: () => h.classList.remove("is-lit") })
  );
}

// a section that opens like a stage: inset + radius shrink to full-bleed
export function stageEntrance(el) {
  if (reduced) return;
  gsap.fromTo(el, { "--inset": "48px", "--radius": "44px" }, {
    "--inset": "0px", "--radius": "0px", ease: "none",
    scrollTrigger: { trigger: el, start: "top bottom", end: "top 15%", scrub: true },
  });
}

/* ── BRIEF OVERLAY ─────────────────────────── */
let brief, panel, scrim, cover, lastEl = null, open = false;
const FIELDS = [["brief", "The brief"], ["insight", "The insight"], ["did", "What I did"], ["result", "Result"]];
const TODO = { brief: "one line from Charmi", insight: "the “why” she found", did: "2 lines on execution", result: "a number or a grade, if shareable" };
const escHTML = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export function initBrief() {
  brief = $("#brief"); panel = $(".brief__panel", brief); scrim = $(".brief__scrim", brief); cover = $(".brief__cover", brief);
  $$("[data-close]", brief).forEach((el) => el.addEventListener("click", closeBrief));
  // trackpad / mouse wheel / touch scroll the panel natively: keep these events away from
  // Lenis (which is stopped while the brief is open and would cancel them)
  ["wheel", "touchmove"].forEach((t) => panel.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
  addEventListener("keydown", (e) => {
    if (!open) return;
    if (e.key === "Escape") return closeBrief();
    if (e.key === "Tab") {
      const f = $$("button, a[href]", panel);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
}

// p: project (+ i, group). from: optional {rect, hide} to fly the cover in from a preview.
export function openBrief(p, el, from) {
  lastEl = el; open = true;
  const img = $("img", cover);
  img.src = p.img; img.width = p.w; img.height = p.h;
  const g = p.group;
  brief.dataset.temp = p.temp || "";
  // top bar: lead temperature + position in the list
  $(".brief__temp b", brief).textContent = g ? `${g.label} lead` : "Project";
  $(".brief__no", brief).textContent = `Brief ${pad(p.i + 1)} / ${pad(PROJECT_COUNT)}`;
  $(".brief__title", brief).textContent = p.brand;
  $(".brief__work", brief).textContent = p.work;
  $(".brief__tags", brief).innerHTML = [g?.kind, p.disc, p.year].filter(Boolean).map((t) => `<li>${escHTML(t)}</li>`).join("");
  // the story, one step per row: brief, insight, what I/we did, then the result as a callout
  const relabel = { result: p.brief?.resultLabel || "Result", did: p.temp === "warm" ? "What we did" : "What I did" };
  let n = 0;
  $(".brief__steps", brief).innerHTML = FIELDS.map(([k, label0]) => {
    const label = relabel[k] || label0;
    const v = p.brief?.[k]?.trim();
    if (!v) return ""; // empty fields are hidden (the "coming soon" note covers a project with no write-up yet)
    const body = escHTML(v);
    return `<li class="step${k === "result" ? " step--result" : ""}"><span class="step__n" aria-hidden="true">${pad(++n)}</span><div><h4>${label}</h4><p>${body}</p></div></li>`;
  }).join("");
  // no write-up yet: say so plainly instead of leaving the panel empty
  if (!$(".brief__steps", brief).children.length) {
    $(".brief__steps", brief).innerHTML = `<li class="step step--soon"><span class="step__n" aria-hidden="true">··</span><div><h4>Write-up coming soon</h4><p>${p.links.length ? "The full brief is in the deck below." : "The full brief is being added."}</p></div></li>`;
  }
  $(".brief__links", brief).innerHTML = p.links
    .map((l) => `<a href="${l.href}" target="_blank" rel="noopener" data-cursor="Open">${escHTML(l.label)} <span aria-hidden="true">↗</span></a>`).join("");
  $(".brief__links", brief).hidden = !p.links.length;
  brief.hidden = false;
  panel.scrollTop = 0;
  lenis?.stop();
  document.documentElement.style.overflow = "hidden";

  const mob = isMobile();
  animate(scrim, { opacity: [0, 1] }, { duration: 0.35 });
  animate(panel, mob ? { y: ["100%", "0%"] } : { x: ["100%", "0%"] }, { type: "spring", bounce: 0, duration: reduced ? 0.01 : 0.7 });

  if (from?.rect && !reduced && !mob) {
    const r = from.rect;
    const fly = new Image();
    fly.src = p.img;
    Object.assign(fly.style, { position: "fixed", zIndex: 85, left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px", objectFit: "cover", borderRadius: "16px", margin: 0, pointerEvents: "none" });
    document.body.appendChild(fly);
    cover.style.visibility = "hidden";
    from.hide?.();
    gsap.to(fly, {
      left: innerWidth - panel.offsetWidth + cover.offsetLeft, top: cover.offsetTop,
      width: cover.offsetWidth, height: cover.offsetWidth * (p.h / p.w), duration: 0.8, ease: "expo.inOut",
      onComplete: () => { cover.style.visibility = ""; fly.remove(); },
    });
  } else if (!reduced) {
    // opacity, not autoAlpha: visibility:hidden would block focusing the close button
    gsap.from($$(".brief__panel > *:not(.brief__bar)", brief), { y: 24, opacity: 0, stagger: 0.04, duration: 0.6, ease: "expo.out", delay: 0.15, clearProps: "opacity,transform" });
  }
  setTimeout(() => $(".brief__close", brief).focus({ preventScroll: true }), 60);
}

async function closeBrief() {
  if (!open) return;
  open = false;
  const mob = isMobile();
  animate(scrim, { opacity: 0 }, { duration: 0.3 });
  await animate(panel, mob ? { y: "100%" } : { x: "100%" }, { type: "spring", bounce: 0, duration: reduced ? 0.01 : 0.5 });
  brief.hidden = true;
  document.documentElement.style.overflow = "";
  lenis?.start();
  lastEl?.focus({ preventScroll: true });
}
