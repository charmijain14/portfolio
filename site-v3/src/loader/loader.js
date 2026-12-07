// THUMB-STOP LOADER. Plain script, inlined at build (vite.config.js) so it runs
// before the main bundle. Real progress (eager images + fonts + window load),
// a minimum show time, a safety cap, then: the feed stops on her card and the
// whole loader collapses into the hero profile photo.
// Exposes window.__loaderExit (resolves when the hand-off starts) for main.js.
(() => {
  const L = document.getElementById("loader");
  let resolveExit;
  window.__loaderExit = new Promise((r) => (resolveExit = r));
  if (!L) return resolveExit();

  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const MIN = 1300, MAX = 8000;              // feed phase: at least 1.3 s, never more than 8 s (whole show ≈ 3 s on a fast load)
  const HOLD = /[?&]loader=hold/.test(location.search); // debug: ?loader=hold keeps the loader on screen
  const t0 = performance.now();
  root.classList.add("is-loading");
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  scrollTo(0, 0);

  const track = L.querySelector(".ld__track"), pct = L.querySelector(".ld__pct"), bar = L.querySelector(".ld__bar i");
  const cap = L.querySelector(".ld__cap"), me = L.querySelector(".ld__me"), badge = L.querySelector(".ld__badge");
  const CAPS = [[0, "Scrolling the feed"], [35, "Spotting the hook"], [70, "Checking the CTR"]];

  let loaded = document.readyState === "complete";
  addEventListener("load", () => (loaded = true));
  // progress = share of eager images done (lazy ones load later, by design) + fonts; 100 only after window load
  const target = () => {
    const imgs = [...document.images].filter((i) => i.loading !== "lazy" && !L.contains(i));
    const done = imgs.filter((i) => i.complete).length;
    let t = imgs.length ? (done / imgs.length) * 86 : 60;
    if (document.fonts && document.fonts.status === "loaded") t += 6;
    return loaded ? 100 : Math.min(t, 94);
  };

  let shown = 0, y = 0, loopH = 0, last = t0, finishing = false;
  const measure = () => (loopH = track.scrollHeight / 2);

  function frame(now) {
    const dt = Math.min(64, now - last) / 1000;
    last = now;
    const tg = target();
    shown += (tg - shown) * Math.min(1, dt * 5);
    if (tg === 100 && shown > 99.3) shown = 100;
    pct.textContent = String(Math.floor(shown)).padStart(3, "0");
    bar.style.transform = `scaleX(${shown / 100})`;
    for (const [at, txt] of CAPS) if (shown >= at && cap.textContent !== txt && !finishing) cap.textContent = txt;

    if (!reduced) {
      if (!loopH) measure();
      const speed = 900 - 420 * (shown / 100);  // px/s: fast at first, easing as it loads
      y -= speed * dt;
      if (loopH) y = ((y % loopH) - loopH) % loopH;
      track.style.transform = `translate3d(0, ${y}px, 0)`;
    }

    const elapsed = now - t0;
    if (!HOLD && ((shown >= 100 && elapsed >= MIN) || elapsed >= MAX)) return finish();
    requestAnimationFrame(frame);
  }

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const ease = "cubic-bezier(.16, 1, .3, 1)";

  async function finish() {
    if (finishing) return;
    finishing = true;
    pct.textContent = "100";
    bar.style.transform = "scaleX(1)";

    if (reduced) {
      cap.textContent = "Ready";
      resolveExit();
      await L.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" }).finished;
      return done();
    }

    // 1 · thumb-stop: the feed glides to a halt, her card rises, badge pops, "stop" gets highlighted
    const from = y;
    await track.animate([{ transform: `translate3d(0, ${from}px, 0)` }, { transform: `translate3d(0, ${from - 140}px, 0)` }],
      { duration: 420, easing: "cubic-bezier(.2, .7, .2, 1)", fill: "forwards" }).finished;
    L.classList.add("is-stopped");
    cap.textContent = "Thumb-stopped";
    me.animate([{ opacity: 0, transform: "translateY(160%)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 500, easing: ease, fill: "forwards" });
    await wait(220);
    badge.animate([{ opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1.08, offset: 0.7 }, { opacity: 1, scale: 1 }], { duration: 420, easing: "ease-out", fill: "forwards" });
    await wait(380);

    // 2 · hand-off: the loader collapses into the hero profile photo while the hero animates in
    const av = document.querySelector(".avatar");
    const r = av ? av.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const far = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy));
    resolveExit();
    await L.animate([{ clipPath: `circle(${far}px at ${cx}px ${cy}px)` }, { clipPath: `circle(${r.width / 2}px at ${cx}px ${cy}px)` }],
      { duration: 820, easing: "cubic-bezier(.76, 0, .24, 1)", fill: "forwards" }).finished;
    await L.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, fill: "forwards" }).finished;
    done();
  }

  function done() {
    root.classList.remove("is-loading");
    L.remove();
  }

  if (document.readyState === "loading") addEventListener("DOMContentLoaded", () => { measure(); requestAnimationFrame(frame); });
  else { measure(); requestAnimationFrame(frame); }
})();
