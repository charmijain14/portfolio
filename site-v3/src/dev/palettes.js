// ─────────────────────────────────────────────────────────────
// PARKED palette switcher (not loaded). Re-enable by uncommenting the
// `import "./dev/palettes.js"` line in main.js. History: ../../PALETTES.md
//
// Each palette sets the site's colour tokens on <html>. No reload; a
// reload resets to the default. The lead board (hot / warm / cold),
// certificate stamp inks and project covers are never touched.
//
// Tokens: paper (page), ink (text), ultra (accent: buttons, contact
// section; white text sits on it), hi (highlighter, ink text on it),
// muted (secondary text), card (raised surfaces), swatch (5 colours
// shown in the menu).
// ─────────────────────────────────────────────────────────────
import "./palettes.css";

export const PALETTES = [
  { name: "Original Ultramarine", by: "v2", paper: "#F4F4F1", ink: "#111114", ultra: "#2C3CFF", hi: "#FFE433", muted: "#6B6B73", card: "#FFFFFF" },
  // ── your palettes ──
  { name: "Deep Lagoon, warm", by: "Live", paper: "#F6F4EF", ink: "#012F3F", ultra: "#036E8E", hi: "#F4C26B", muted: "#3F5F6C", card: "#FFFFFF" },
  { name: "Deep Lagoon", by: "All blue", paper: "#EDF5F8", ink: "#012F3F", ultra: "#036E8E", hi: "#8FD3E6", muted: "#3F5F6C", card: "#FFFFFF",
    swatch: ["#012F3F", "#38AECC", "#0090C2", "#193447", "#036E8E"] },
  // (your palettes #2 and #3 go here)
  // ── new ──
  { name: "Saffron Ink", paper: "#F7F1E6", ink: "#17161A", ultra: "#9A4A0C", hi: "#F6BE5A", muted: "#6B6359", card: "#FFFDF8" },
  { name: "Matcha Studio", paper: "#F1F1E9", ink: "#1E211C", ultra: "#47643A", hi: "#CFE0A8", muted: "#62665B", card: "#FFFFFB" },
  { name: "Terracotta Sun", paper: "#F6EEE6", ink: "#2A1E18", ultra: "#9C4A26", hi: "#F3C792", muted: "#74655B", card: "#FFFBF7" },
  { name: "Midnight Plum", paper: "#F4F0F6", ink: "#1E1626", ultra: "#5B3A7A", hi: "#E8D08A", muted: "#6B6274", card: "#FFFFFF" },
  { name: "Espresso Brass", paper: "#F4EEE4", ink: "#2B1D14", ultra: "#6B4A2B", hi: "#E8C06A", muted: "#75675A", card: "#FFFCF6" },
  { name: "Forest Library", paper: "#F1EFE6", ink: "#16221B", ultra: "#1F4D3A", hi: "#DCC683", muted: "#5B665E", card: "#FFFFF9" },
  { name: "Lavender Graphite", paper: "#F2F1F6", ink: "#222226", ultra: "#544F93", hi: "#D3CBF4", muted: "#67666F", card: "#FFFFFF" },
  { name: "Monsoon Slate", paper: "#EEF0F1", ink: "#1D2328", ultra: "#3B4855", hi: "#F5BC52", muted: "#5F6A73", card: "#FFFFFF" },
  { name: "Desert Dune", paper: "#F5EFE3", ink: "#2B2619", ultra: "#5F5C26", hi: "#EBC886", muted: "#726A57", card: "#FFFCF4" },
  { name: "Indigo Chalk", paper: "#F5F4EF", ink: "#18182B", ultra: "#2E2A6B", hi: "#FFCBA0", muted: "#63637A", card: "#FFFFFF" },
  { name: "Mocha Mint", paper: "#F2F3EE", ink: "#2A201C", ultra: "#5C4033", hi: "#BFE3CF", muted: "#6D645E", card: "#FFFFFF" },
  { name: "Charcoal Citron", paper: "#F3F3EF", ink: "#1C1C1E", ultra: "#2F3133", hi: "#E9E27E", muted: "#67676B", card: "#FFFFFF" },
];

const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgbStr = (h) => hexRgb(h).join(" ");

export function applyPalette(p) {
  const r = document.documentElement.style;
  r.setProperty("--paper", p.paper);
  r.setProperty("--ink", p.ink);
  r.setProperty("--ultra", p.ultra);
  r.setProperty("--hi", p.hi);
  r.setProperty("--muted", p.muted);
  r.setProperty("--card", p.card);
  r.setProperty("--paper-rgb", rgbStr(p.paper));
  r.setProperty("--ink-rgb", rgbStr(p.ink));
  r.setProperty("--ultra-rgb", rgbStr(p.ultra));
  r.setProperty("--line", `rgb(${rgbStr(p.ink)} / .12)`);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", p.paper);
}

function swatches(p) {
  return (p.swatch || [p.ink, p.ultra, p.hi, p.paper, p.muted]).map((c) => `<i style="background:${c}"></i>`).join("");
}

function build() {
  const wrap = document.createElement("div");
  wrap.className = "pal";
  wrap.innerHTML = `
    <button class="pal__btn" type="button" aria-expanded="false" aria-controls="pal-menu">
      <span class="pal__dots" aria-hidden="true"><i></i><i></i><i></i></span><span>Palette</span><small>temp</small>
    </button>
    <div class="pal__menu" id="pal-menu" role="menu" aria-label="Colour palettes (temporary)">
      <p class="pal__head">Colour palettes <span>resets on reload</span></p>
      <ul>${PALETTES.map((p, i) => `
        <li><button type="button" role="menuitemradio" aria-checked="${i === 0}" data-i="${i}">
          <span class="pal__sw">${swatches(p)}</span>
          <span class="pal__name">${p.name}${p.by ? `<em>${p.by}</em>` : ""}</span>
        </button></li>`).join("")}
      </ul>
    </div>`;
  document.body.appendChild(wrap);

  const btn = wrap.querySelector(".pal__btn");
  const set = (open) => { wrap.classList.toggle("is-open", open); btn.setAttribute("aria-expanded", String(open)); };
  let t;
  wrap.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { clearTimeout(t); set(true); } });
  wrap.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") t = setTimeout(() => set(false), 180); });
  // mouse: hover already opened it, so a click keeps it open; touch / keyboard: click toggles
  btn.addEventListener("click", (e) => set(e.pointerType === "mouse" ? true : !wrap.classList.contains("is-open")));
  addEventListener("keydown", (e) => e.key === "Escape" && set(false));
  document.addEventListener("pointerdown", (e) => !wrap.contains(e.target) && set(false));

  wrap.querySelectorAll("[data-i]").forEach((b) =>
    b.addEventListener("click", () => {
      document.documentElement.classList.add("pal-fade");
      applyPalette(PALETTES[+b.dataset.i]);
      wrap.querySelectorAll("[data-i]").forEach((o) => o.setAttribute("aria-checked", String(o === b)));
      setTimeout(() => document.documentElement.classList.remove("pal-fade"), 600);
    })
  );
}

build();
