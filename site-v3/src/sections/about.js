// ABOUT: portrait reveal, spinning badge, pinned Venn convergence, toolkit,
// path rail, certifications. Designed in prototype/about.js; ported to modules.
import { animate, inView, stagger } from "motion";
import { gsap, ScrollTrigger, SplitText, reduced, fine, isMobile, $, $$, scrollToTarget } from "../lib/core.js";
import { about, projects } from "../content.js";

export function initAbout() {
  if (reduced) { initJourney(); initBubbles(); return; } // HTML is complete; only the interactive parts are wired

  /* portrait: wipe up + slow zoom-out parallax; yellow block slides in behind */
  const frame = $(".about__frame");
  gsap.fromTo(frame, { "--clip": "100%" }, { "--clip": "0%", duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: frame, start: "top 82%" } });
  gsap.fromTo(frame, { "--zoom": 1.25 }, { "--zoom": 1, ease: "none", scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true } });
  gsap.from(".about__block", { xPercent: -14, yPercent: 10, rotation: -4, autoAlpha: 0, duration: 1.3, delay: 0.2, ease: "expo.out", scrollTrigger: { trigger: frame, start: "top 82%" } });
  gsap.from(".about__badge", { scale: 0, rotation: -90, duration: 1, delay: 0.55, ease: "back.out(1.8)", scrollTrigger: { trigger: frame, start: "top 82%" } });

  /* badge text spins; scroll velocity speeds it up or reverses it */
  const ring = $(".about__badge svg");
  let rot = 0, boost = 0, live = false;
  ScrollTrigger.create({
    trigger: ".about__intro", start: "top bottom", end: "bottom top",
    onToggle: (s) => (live = s.isActive),
    onUpdate: (s) => (boost = gsap.utils.clamp(-40, 40, s.getVelocity() / 60)),
  });
  gsap.ticker.add((_, dt) => {
    if (!live) return;
    rot += (14 + boost * 6) * (dt / 1000);
    boost *= 0.93;
    ring.style.transform = `rotate(${rot}deg)`;
  });

  /* title words rise out of a line mask */
  const st = SplitText.create(".about__title", { type: "words,lines", mask: "lines" });
  gsap.from(st.words, { yPercent: 115, duration: 1.1, stagger: 0.07, ease: "expo.out", scrollTrigger: { trigger: ".about__title", start: "top 85%" } });

  /* bio + facts: Motion inView, springy stagger */
  const bio = $$(".about__lead, .about__body"), facts = $$(".about__facts > div");
  gsap.set([...bio, ...facts], { opacity: 0 });
  inView(".about__copy", () => {
    animate(bio, { opacity: [0, 1], y: [26, 0] }, { delay: stagger(0.09, { startDelay: 0.3 }), duration: 0.9, ease: [0.16, 1, 0.3, 1] });
    animate(facts, { opacity: [0, 1], y: [18, 0] }, { delay: stagger(0.07, { startDelay: 0.6 }), type: "spring", bounce: 0.35, duration: 0.8 });
  }, { amount: 0.3 });

  initVenn();
  initBubbles();
  initJourney();

  // learning (certifications) lives in passport.js
}

/* ── VENN: one smooth spring when it comes into view (no pin, no scrub) ── */
function initVenn() {
  const svg = $(".venn2"), core = $("#v-core");
  const apart = { "#vm1": [-130, -60], "#vm2": [130, -60], "#vm3": [0, 120] };
  Object.entries(apart).forEach(([sel, [x, y]]) => gsap.set(sel, { x, y, opacity: 0.2 }));
  gsap.set(core, { scale: 0, transformOrigin: "50% 50%" });
  gsap.set(".venn-stage__copy > *", { opacity: 0, y: 30 });
  inView("#venn-stage", () => {
    animate($$(".venn-stage__copy > *"), { opacity: 1, y: 0 }, { delay: stagger(0.08), duration: 0.9, ease: [0.16, 1, 0.3, 1] });
    Object.keys(apart).forEach((sel, i) =>
      animate(sel, { x: 0, y: 0, opacity: 1 }, { type: "spring", bounce: 0.18, duration: 1.5, delay: 0.15 + i * 0.12 }));
    animate(core, { scale: 1 }, { type: "spring", bounce: 0.45, duration: 0.8, delay: 1.25 }).then(breathe);
  }, { amount: 0.35 });
  // after it settles, the circles breathe very slowly (on the outer groups, so they never fight the spring)
  function breathe() {
    [["#vg1", -3, -2], ["#vg2", 3, -2], ["#vg3", 0, 3]].forEach(([sel, x, y], i) =>
      gsap.to(sel, { x, y, duration: 3.5 + i * 0.6, ease: "sine.inOut", yoyo: true, repeat: -1 }));
  }
  if (fine) $$(".vm", svg).forEach((g) => {
    g.addEventListener("pointerenter", () => { g.classList.add("is-hover"); svg.classList.add("has-hover"); });
    g.addEventListener("pointerleave", () => { g.classList.remove("is-hover"); svg.classList.remove("has-hover"); });
  });
}

/* ── TOOLKIT BUBBLES: pop in, drift (CSS), move aside for the cursor, show the projects ── */
function initBubbles() {
  const box = $("#toolkit"), bubs = $$(".bub", box), pop = $(".bub-pop", box);
  const byId = Object.fromEntries(projects.map((p) => [p.id, p]));
  if (!reduced) {
    $$(".bcl", box).forEach((cl) => {
      const bs = $$(".bub", cl);
      gsap.set(bs, { scale: 0 });
      // GSAP owns the bubble's transform (scale here, cursor x/y below), so both stay in one system
      inView(cl, () => { gsap.to(bs, { scale: 1, duration: 0.9, ease: "elastic.out(1, 0.6)", stagger: 0.08 }); }, { amount: 0.3 });
    });
  }

  // cursor: bubbles near the pointer lean away a little
  if (fine && !reduced) {
    const qs = bubs.map((b) => ({ b, x: gsap.quickTo(b, "x", { duration: 0.6, ease: "power3" }), y: gsap.quickTo(b, "y", { duration: 0.6, ease: "power3" }) }));
    box.addEventListener("pointermove", (e) => qs.forEach((q) => {
      const r = q.b.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const dx = cx - e.clientX, dy = cy - e.clientY, d = Math.hypot(dx, dy), reach = r.width * 0.9 + 40;
      if (d > reach || d < r.width * 0.5 || q.b.classList.contains("is-sel")) { q.x(0); q.y(0); return; }
      const f = (1 - d / reach) * 16;
      q.x((dx / d) * f); q.y((dy / d) * f);
    }));
    box.addEventListener("pointerleave", () => qs.forEach((q) => { q.x(0); q.y(0); }));
  }

  let sel = null;
  const close = () => {
    if (!sel) return;
    sel.classList.remove("is-sel"); sel.setAttribute("aria-expanded", "false");
    box.classList.remove("has-sel"); pop.hidden = true; sel = null;
  };
  const open = (b) => {
    if (sel === b) return close();
    close();
    sel = b; b.classList.add("is-sel"); b.setAttribute("aria-expanded", "true"); box.classList.add("has-sel");
    const ids = b.dataset.ids.split(" ").filter((id) => byId[id]);
    $("b", pop).textContent = b.dataset.skill;
    $(".bub-pop__head span", pop).textContent = `Used in ${ids.length} project${ids.length === 1 ? "" : "s"}`;
    $(".bub-pop__covers", pop).innerHTML = ids.map((id) =>
      `<button type="button" data-go="${id}" data-cursor="Go"><img src="${byId[id].img}" alt="" loading="lazy"><span>${byId[id].brand}</span></button>`).join("");
    pop.hidden = false;
    // place the popover under the bubble, kept inside the toolkit box
    const br = b.getBoundingClientRect(), xr = box.getBoundingClientRect();
    const w = pop.offsetWidth, left = gsap.utils.clamp(0, Math.max(0, xr.width - w), br.left - xr.left + br.width / 2 - w / 2);
    pop.style.left = left + "px";
    pop.style.top = br.bottom - xr.top + 10 + "px";
    if (!reduced) {
      animate(pop, { opacity: [0, 1], y: [-8, 0] }, { type: "spring", bounce: 0.3, duration: 0.5 });
      animate($$(".bub-pop__covers button", pop), { opacity: [0, 1], y: [14, 0], rotate: [-4, 0] }, { delay: stagger(0.05), type: "spring", bounce: 0.35, duration: 0.6 });
    }
  };
  bubs.forEach((b) => { b.setAttribute("aria-expanded", "false"); b.addEventListener("click", () => open(b)); });
  pop.addEventListener("click", (e) => {
    const go = e.target.closest("[data-go]");
    if (!go) return;
    const card = document.querySelector(`#work [data-id="${go.dataset.go}"]`);
    close();
    if (!card) return;
    scrollToTarget(card, 1.6, -innerHeight * 0.22);
    setTimeout(() => { card.classList.add("is-pulse"); card.focus({ preventScroll: true }); }, reduced ? 0 : 1500);
    setTimeout(() => card.classList.remove("is-pulse"), 4200);
  });
  addEventListener("keydown", (e) => e.key === "Escape" && close());
  document.addEventListener("pointerdown", (e) => sel && !box.contains(e.target) && close());
}

/* ── JOURNEY: lines draw, two trains run once, stations light up, the card follows ── */
function initJourney() {
  const stage = $(".metro__stage");
  if (!stage) return;
  const stops = $$(".mstop", stage), cards = $$(".mcard");
  const select = (i) => {
    stops.forEach((s) => { const on = s.dataset.i === String(i); s.classList.toggle("is-sel", on); s.setAttribute("aria-expanded", String(on)); });
    cards.forEach((c) => c.classList.toggle("is-sel", c.dataset.i === String(i)));
  };
  const nowStop = stops.find((s) => s.classList.contains("mstop--now")) || stops[stops.length - 1];
  stops.forEach((s) => {
    s.addEventListener("click", () => select(s.dataset.i));
    s.addEventListener("focus", () => select(s.dataset.i));
    if (fine) s.addEventListener("pointerenter", () => select(s.dataset.i));
  });
  select(nowStop.dataset.i);

  // magnetic stations: the dot + label drift toward the pointer and spring back (same feel as the hero button).
  // Motion moves the inner wrapper, so it never fights GSAP's entrance scale on the button itself.
  if (fine && !reduced) {
    stops.forEach((s) => {
      const inner = $(".mstop__in", s), dot = $(".mstop__dot", s);
      const spring = { type: "spring", stiffness: 170, damping: 19, mass: 0.7 };
      s.addEventListener("pointermove", (e) => {
        const r = dot.getBoundingClientRect();
        const dx = gsap.utils.clamp(-16, 16, (e.clientX - (r.left + r.width / 2)) * 0.22);
        const dy = gsap.utils.clamp(-12, 12, (e.clientY - (r.top + r.height / 2)) * 0.22);
        animate(inner, { x: dx, y: dy }, spring);
      });
      s.addEventListener("pointerleave", () => animate(inner, { x: 0, y: 0 }, { type: "spring", stiffness: 140, damping: 11, mass: 0.8 }));
    });
  }

  const trains = ["edu", "work"].map((line) => ({ g: $(`.train--${line}`, stage), path: $(`#tr-${line}`, stage), line }));
  const place = (t, p) => {
    // the education train parks just short of the "You are here" circle instead of covering it
    const L = t.path.getTotalLength(), pt = t.path.getPointAtLength(Math.min(L * p, L - (t.line === "edu" ? 36 : 0)));
    t.g.setAttribute("transform", `translate(${pt.x} ${pt.y})`);
    return pt.x;
  };
  if (reduced) { trains.forEach((t) => place(t, 1)); stops.forEach((s) => s.classList.add("is-lit")); return; }

  const solids = $$(".metro__solid path", stage), dots = $(".metro__dots", stage), ends = $(".metro__ends", stage);
  gsap.set(solids, { strokeDasharray: 1, strokeDashoffset: 1 });
  gsap.set([dots, ends, ".trk--link", ".metro__now"], { opacity: 0 });
  gsap.set(stops, { scale: 0 });
  trains.forEach((t) => { place(t, 0); gsap.set(t.g, { opacity: 0 }); });

  inView(stage, () => {
    const tl = gsap.timeline();
    tl.to(solids, { strokeDashoffset: 0, duration: 1.6, ease: "power2.inOut", stagger: 0.08 })
      .to([dots, ".trk--link"], { opacity: 1, duration: 0.6 }, 0.5)
      .to(stops, { scale: 1, duration: 0.6, ease: "back.out(2.4)", stagger: 0.08 }, 0.4)
      .to(trains.map((t) => t.g), { opacity: 1, duration: 0.3 }, 1.2)
      .to(ends, { opacity: 1, duration: 0.4 }, 1.6);
    // trains run along their lines; each station lights and shows its card as a train passes
    trains.forEach((t) => {
      const o = { p: 0 };
      tl.to(o, {
        p: 1, duration: t.line === "edu" ? 3 : 2.4, ease: "power1.inOut",
        onUpdate: () => {
          const x = place(t, o.p);
          stops.filter((s) => s.classList.contains(`mstop--${t.line}`) && !s.classList.contains("is-lit") && +s.dataset.x <= x + 2)
            .forEach((s) => { s.classList.add("is-lit"); select(s.dataset.i); });
        },
      }, 1.3);
    });
    tl.to(".metro__now", { opacity: 1, duration: 0.4 }).add(() => select(nowStop.dataset.i));
  }, { amount: 0.35 });
}
