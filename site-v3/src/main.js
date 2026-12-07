import "./styles/site.css";
import "./styles/leads.css";
import "./styles/about.css";
import "./styles/passport.css";
import "./styles/contact.css";
import "./styles/nav.css";
import "./styles/journey.css";
import "./styles/bubbles.css";
import { initAbout } from "./sections/about.js";
import { gsap, ScrollTrigger, reduced, fine, $, wireAnchors, lenis } from "./lib/core.js";
import { initHero } from "./sections/hero.js";
import { initManifesto } from "./sections/work.js";
import { initLeads } from "./sections/leads.js";
import { initPassport } from "./sections/passport.js";
import { initContact } from "./sections/contact.js";
import { initNav } from "./sections/nav.js";
// PARKED: colour palette switcher (src/dev/). Deep Lagoon is now the default in styles/site.css.
// To bring the switcher back for more trials, uncomment the next line. See PALETTES.md.
// import "./dev/palettes.js";

wireAnchors();

// the thumb-stop loader (inline in index.html) holds the page; smooth scroll starts at the hand-off
if (window.__loaderExit) {
  lenis?.stop();
  window.__loaderExit.then(() => { lenis?.start(); ScrollTrigger.refresh(); });
}

initNav();

initHero();
initManifesto();
initLeads();
initAbout();
initPassport();
initContact();

// cursor dot that turns into a label over [data-cursor] elements
if (fine && !reduced) {
  const cur = $(".cursor"), label = $("span", cur);
  const cx = gsap.quickTo(cur, "x", { duration: 0.18, ease: "power3" });
  const cy = gsap.quickTo(cur, "y", { duration: 0.18, ease: "power3" });
  addEventListener("pointermove", (e) => { cx(e.clientX); cy(e.clientY); cur.classList.add("is-live"); });
  document.addEventListener("pointerleave", () => cur.classList.remove("is-live"));
  document.addEventListener("pointerover", (e) => {
    const t = e.target.closest("[data-cursor]");
    cur.classList.toggle("is-label", !!t);
    label.textContent = t ? t.dataset.cursor : "";
  });
}

document.fonts?.ready.then(() => ScrollTrigger.refresh());
addEventListener("load", () => ScrollTrigger.refresh());
