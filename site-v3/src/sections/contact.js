// CONTACT: blue finale. Title rises in, leans toward the cursor; photo opens
// through a circular mask on scroll; copy-email morphs (Motion springs).
import { animate } from "motion";
import { gsap, SplitText, reduced, fine, $, scrollToTarget } from "../lib/core.js";
import { stageEntrance } from "./work.js";
import { springPress } from "./hero.js";

export function initContact() {
  const sec = $("#contact");
  const title = $(".contact__title", sec);
  const photo = $(".contact__photo", sec);
  stageEntrance(sec);

  if (!reduced) {
    const split = SplitText.create($$lines(title), { type: "chars", mask: "lines" });
    gsap.from(split.chars, {
      yPercent: 110, duration: 1.1, stagger: 0.03, ease: "expo.out",
      scrollTrigger: { trigger: title, start: "top 82%" },
    });
    gsap.fromTo(photo, { "--reveal": "8%", "--s": 1.3 }, {
      "--reveal": "75%", "--s": 1, ease: "none",
      scrollTrigger: { trigger: photo, start: "top 95%", end: "center 55%", scrub: true },
    });
    if (fine) {
      const xTo = gsap.quickTo(title, "x", { duration: 0.9, ease: "power3" });
      const yTo = gsap.quickTo(title, "y", { duration: 0.9, ease: "power3" });
      sec.addEventListener("pointermove", (e) => {
        const r = sec.getBoundingClientRect();
        xTo(((e.clientX - r.left) / r.width - 0.5) * 28);
        yTo(((e.clientY - r.top) / r.height - 0.5) * 18);
      });
      sec.addEventListener("pointerleave", () => { xTo(0); yTo(0); });
    }
  }

  // copy email
  const copy = $("#copy");
  const lbl = $(".copy__lbl", copy);
  const status = $("#copy-status");
  const email = copy.dataset.email;
  let busy = false;
  springPress(copy);
  const swap = async (text, done) => {
    if (reduced) { lbl.textContent = text; copy.classList.toggle("is-done", done); return; }
    await animate(lbl, { y: [0, -30], opacity: [1, 0] }, { duration: 0.18 });
    lbl.textContent = text;
    copy.classList.toggle("is-done", done);
    await animate(lbl, { y: [30, 0], opacity: [0, 1] }, { type: "spring", bounce: 0.45, duration: 0.5 });
  };
  copy.addEventListener("click", async () => {
    if (busy) return;
    busy = true;
    let ok = true;
    try { await navigator.clipboard.writeText(email); } catch { ok = false; }
    if (!ok) { location.href = "mailto:" + email; busy = false; return; }
    status.textContent = "Email address copied";
    await swap("Copied ✓", true);
    setTimeout(async () => { await swap(email, false); status.textContent = ""; busy = false; }, 1600);
  });

  $("#to-top").addEventListener("click", () => {
    scrollToTarget(0, 2);
    $(".nav__mark").focus({ preventScroll: true });
  });
}

const $$lines = (el) => [...el.querySelectorAll(".line")];
