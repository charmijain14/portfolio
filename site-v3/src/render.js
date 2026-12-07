// Pure string templates, run at build time (vite.config.js) so all content is
// in the HTML for search engines and no-JS visitors. JS only adds motion.
import { projects, posts, groups, about, person } from "./content.js";
import { stampSVG } from "./stamps.js";

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
export const pad = (n) => String(n).padStart(2, "0");
const arrow = `<svg class="arr" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m0 0-6-6m6 6-6 6"/></svg>`;

/* ── hero feed ─────────────────────────────── */
const feedCard = (it) =>
  it.img
    ? `<div class="card"><img src="${it.img}" alt="" width="${it.w}" height="${it.h}" decoding="async"><div class="card__meta"><b>${esc(it.brand)}</b><span>${esc(it.disc)}</span></div></div>`
    : `<div class="card post post--${it.tone}"><small>${esc(it.label)}</small><p>${esc(it.text)}</p></div>`;

export function feedHTML() {
  const items = [];
  let pi = 0;
  projects.forEach((p, i) => {
    items.push(p);
    if (i % 2 === 1 && posts[pi]) items.push(posts[pi++]);
  });
  while (posts[pi]) items.push(posts[pi++]);
  return [38, -52, 30]
    .map((sp, ci) => {
      const html = items.filter((_, k) => k % 3 === ci).map(feedCard).join("");
      return `<div class="col${ci === 1 ? " col--mid" : ""}" data-speed="${sp}"><div class="track">${html}${html}</div></div>`;
    })
    .join("");
}

/* ── lead board ────────────────────────────── */
// deterministic PRNG so the frost pattern is identical on every build
function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// frost: crystalline ferns growing in from the row's edges
function frostSVG(seed) {
  const r = rng(seed * 977 + 13);
  let d = "";
  const fern = (x, y, ang, len, depth) => {
    const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
    d += `M${x.toFixed(1)} ${y.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`;
    if (depth <= 0 || len < 5) return;
    const n = 2 + Math.floor(r() * 3);
    for (let k = 1; k <= n; k++) {
      const t = k / (n + 1), bx = x + Math.cos(ang) * len * t, by = y + Math.sin(ang) * len * t, bl = len * (0.42 - t * 0.18);
      fern(bx, by, ang + 1.05, bl, depth - 1);
      fern(bx, by, ang - 1.05, bl, depth - 1);
    }
  };
  const clusters = 9 + Math.floor(r() * 4);
  for (let i = 0; i < clusters; i++) {
    const edge = r();
    if (edge < 0.4) fern(r() * 1200, 0, Math.PI / 2 + (r() - 0.5) * 0.9, 22 + r() * 38, 2);
    else if (edge < 0.8) fern(r() * 1200, 120, -Math.PI / 2 + (r() - 0.5) * 0.9, 22 + r() * 38, 2);
    else if (edge < 0.9) fern(0, r() * 120, (r() - 0.5) * 0.9, 30 + r() * 40, 2);
    else fern(1200, r() * 120, Math.PI + (r() - 0.5) * 0.9, 30 + r() * 40, 2);
  }
  return `<svg viewBox="0 0 1200 120" preserveAspectRatio="xMidYMid slice"><path d="${d}"/></svg>`;
}

const tags = (p, g) =>
  `<span class="lead-tags"><span class="tag tag--temp"><i></i>${g.label} lead</span><span class="tag">${g.kind}</span><span class="tag">${esc(p.disc)}</span>${p.year ? `<span class="tag tag--y">${p.year}</span>` : ""}</span>`;
const label = (p, g) => `${esc(p.brand)}: ${esc(p.work)}. ${g.label} lead, ${g.kind.toLowerCase()}. Open brief`;

// one-off hover signatures for two hot cards (see leads.css)
const SIG = {
  blink: () => `<span class="sig-blink" aria-hidden="true"></span>`,
  ladder: () => `<span class="sig-ladder" aria-hidden="true"><i>Screen kit · budget</i><i>Spin mop · ₹3–4k</i><i>Steam cleaner · ₹3–4k</i></span>`,
};

function hotCard(p, g, i) {
  return `<button class="hot-card${i === 0 ? " hot-card--feature" : ""}${p.sig ? " has-sig sig--" + p.sig : ""}" data-id="${p.id}" data-cursor="Open" aria-haspopup="dialog" aria-label="${label(p, g)}">
    <span class="hot-card__ring" aria-hidden="true"></span>
    <span class="hot-card__in">
      <span class="hot-card__media"><img src="${p.img}" alt="" width="${p.w}" height="${p.h}" loading="lazy" decoding="async">${p.sig === "blink" ? SIG.blink() : ""}</span>
      <span class="hot-card__body">${tags(p, g)}
        <span class="hot-card__brand">${esc(p.brand)}</span>
        <span class="hot-card__work">${esc(p.work)}</span>${p.sig === "ladder" ? SIG.ladder() : ""}
        <span class="hot-card__cta">Open brief ${arrow}</span>
      </span>
      <span class="hot-card__glare" aria-hidden="true"></span>
    </span>
  </button>`;
}

function warmCard(p, g, i) {
  return `<button class="warm-card" style="--i:${i}" data-id="${p.id}" data-cursor="Open" aria-haspopup="dialog" aria-label="${label(p, g)}">
    <span class="warm-card__in">
      <span class="warm-card__media"><img src="${p.img}" alt="" width="${p.w}" height="${p.h}" loading="lazy" decoding="async"></span>
      <span class="warm-card__body">${tags(p, g)}
        <span class="warm-card__brand">${esc(p.brand)}</span>
        <span class="warm-card__work">${esc(p.work)}</span>
        <span class="team" aria-hidden="true"><i></i><i></i><i class="me">C</i><i></i><em>Team</em></span>
      </span>
    </span>
  </button>`;
}

function coldRow(p, g, i) {
  return `<button class="row cold-row" data-id="${p.id}" data-cursor="Thaw" aria-haspopup="dialog" aria-label="${label(p, g)}">
    <span class="frost" aria-hidden="true">${frostSVG(i + 1)}</span>
    <span class="row__thumb"><img src="${p.img}" alt="" width="${p.w}" height="${p.h}" loading="lazy" decoding="async"></span>
    <span class="row__no">${pad(i + 1)}</span>
    <span class="row__brand">${esc(p.brand)}</span>
    <span class="row__work">${esc(p.work)}</span>
    <span class="row__disc">${esc(p.disc)}</span>
    <span class="row__year">${p.year ?? "—"}</span>
    ${arrow.replace('class="arr"', 'class="row__arrow"')}
  </button>`;
}

export function thermoHTML() {
  return `<nav class="thermo" aria-label="Jump to a lead group">
    <p class="thermo__read" aria-hidden="true"><span class="thermo__num">94</span><sup>°</sup><small>Lead temp</small></p>
    <div class="thermo__body">
      <svg class="thermo__svg" viewBox="0 0 44 320" aria-hidden="true">
        <defs><clipPath id="tube"><rect x="12" y="6" width="20" height="270" rx="10"/><circle cx="22" cy="290" r="22"/></clipPath></defs>
        <g clip-path="url(#tube)">
          <rect class="thermo__glass" x="0" y="0" width="44" height="320"/>
          <rect class="thermo__merc" x="0" y="0" width="44" height="320"/>
        </g>
        <rect class="thermo__edge" x="12" y="6" width="20" height="270" rx="10"/>
        <circle class="thermo__edge" cx="22" cy="290" r="22"/>
        ${Array.from({ length: 13 }, (_, k) => `<line class="thermo__tick" x1="${k % 3 ? 36 : 33}" x2="43" y1="${20 + k * 20}" y2="${20 + k * 20}"/>`).join("")}
      </svg>
      <ol class="thermo__stops">
        ${groups.map((g) => `<li><a href="#lead-${g.id}" data-g="${g.id}"><b>${g.label}</b><span>${g.deg}</span></a></li>`).join("")}
      </ol>
    </div>
  </nav>`;
}

export function leadsHTML() {
  let n = 0;
  return groups
    .map((g) => {
      const list = projects.filter((p) => p.temp === g.id);
      if (!list.length) return "";
      const head = `<header class="lg__head">
          <p class="lg__deg"><span>${g.deg}</span> · ${list.length} lead${list.length === 1 ? "" : "s"}</p>
          <h3 class="lg__title" id="lead-${g.id}-t"><span class="lg__word" data-word="${g.label}">${g.label}</span> <em>leads</em></h3>
          <p class="lg__line">${esc(g.line)}</p>
        </header>`;
      let body = "";
      if (g.id === "hot") body = `<div class="hot-grid">${list.map((p, i) => hotCard(p, g, i)).join("")}</div>`;
      else if (g.id === "warm") body = `<div class="fan" style="--n:${list.length}">${list.map((p, i) => warmCard(p, g, i)).join("")}</div>`;
      else body = `<div class="cold-list">${list.map((p) => coldRow(p, g, n++)).join("")}</div>`;
      return `<section class="lg lg--${g.id}" id="lead-${g.id}" data-temp="${g.id}" aria-labelledby="lead-${g.id}-t">${head}${body}</section>`;
    })
    .join("");
}

// Plain links for crawlers / no-JS visitors, hidden once JS runs.
export function noscriptHTML() {
  return `<ul class="nojs-list">${projects
    .map((p) => `<li><b>${esc(p.brand)}</b>: ${esc(p.work)} ${p.links.map((l) => `<a href="${l.href}">${esc(l.label)}</a>`).join(" · ")}</li>`)
    .join("")}</ul>`;
}

/* ── about + learning passport ─────────────── */
const ROT = [-7, 5, -3, 8, -5, 4, -6];
export function passportHTML() {
  const stamps = about.certs
    .map((c, i) => `<li class="stamp stamp--${c.issuer}" style="--rot:${ROT[i % ROT.length]}deg" data-issuer="${c.issuer}">
        <figure>
          <span class="stamp__art">${stampSVG(c, i)}</span>
          <figcaption><b>${esc(c.t)}</b><span>${esc(c.by)}${c.y ? ` · ${c.y}` : ""}</span></figcaption>
        </figure>
      </li>`)
    .join("");
  const lt = "&lt;";
  const mrz1 = `P${lt}LRN JAIN${lt}${lt}CHARMI`.replace(/ /g, "") + lt.repeat(26);
  const mrz2 = `LEARNING${lt}${lt}NEVER${lt}${lt}STOPS` + lt.repeat(20);
  return `<div class="sub learn" id="learn">
    <div class="sub__head"><h3 class="sub__title">Always <em>learning.</em></h3><p class="sub__note">${about.certs.length} certifications · stamped as you scroll</p></div>
    <div class="passport" id="passport">
      <div class="passport__spread">
        <div class="passport__page passport__page--visa">
          <p class="passport__pghead" aria-hidden="true"><span>Entries · Visas</span><span>03</span></p>
          <ol class="stamps">${stamps}
            <li class="stamp stamp--next" aria-hidden="true"><span class="stamp__slot"><b>+</b>Space for the next stamp</span></li>
          </ol>
        </div>
        <div class="passport__cover" aria-hidden="true">
          <div class="passport__face passport__face--front">
            <span class="cover__foil"></span>
            <p class="cover__top">Learning passport</p>
            <svg class="cover__seal" viewBox="0 0 120 120"><circle cx="60" cy="60" r="52"/><circle cx="60" cy="60" r="44"/>${Array.from({ length: 24 }, (_, k) => { const a = (k / 24) * Math.PI * 2; return `<line x1="${(60 + Math.cos(a) * 30).toFixed(1)}" y1="${(60 + Math.sin(a) * 30).toFixed(1)}" x2="${(60 + Math.cos(a) * 40).toFixed(1)}" y2="${(60 + Math.sin(a) * 40).toFixed(1)}"/>`; }).join("")}<text x="60" y="69" text-anchor="middle">CJ</text></svg>
            <p class="cover__name">Charmi Jain</p>
            <p class="cover__sub">Digital marketing · Mumbai</p>
          </div>
          <div class="passport__face passport__face--back">
            <p class="passport__pghead"><span>Holder</span><span>02</span></p>
            <div class="idp">
              <img class="idp__photo" src="img/portrait.webp" alt="" width="933" height="1400" loading="lazy" decoding="async">
              <dl class="idp__fields">
                <div><dt>Surname</dt><dd>Jain</dd></div>
                <div><dt>Given name</dt><dd>Charmi</dd></div>
                <div><dt>Field</dt><dd>Digital marketing &amp; brand strategy</dd></div>
                <div><dt>Studying at</dt><dd>NMIMS University, Mumbai</dd></div>
                <div><dt>Entries</dt><dd>${pad(about.certs.length)} certifications</dd></div>
              </dl>
            </div>
            <p class="idp__mrz">${mrz1}<br>${mrz2}</p>
          </div>
        </div>
      </div>
    </div>
  </div>`;
}

/* ── journey: two-line metro map ─────────────── */
// Schematic like a real metro map: stations are evenly spaced in date order,
// not to scale. Education runs on the top line, work on the bottom line.
const ym = (d) => { const [y, m] = d.split("-").map(Number); return y * 12 + m; };
export function journeyHTML() {
  const J = about.journey.map((j, i) => ({ ...j, i })).sort((a, b) => ym(a.from) - ym(b.from));
  const W = 1200, Y = { edu: 92, work: 214 }, x0 = 96, step = (W - x0 - 150) / J.length;
  const X = (k) => x0 + k * step;
  J.forEach((j, k) => (j.x = X(k)));
  const end = W - 60;                       // "now" terminus
  const seg = (line) => J.filter((j) => j.line === line);
  const solid = [], dotted = [];
  // a line is solid while you're on it; the next station on the same line is joined by a dotted "off-line" run
  ["edu", "work"].forEach((line) => {
    const st = seg(line), y = Y[line];
    st.forEach((j, n) => {
      const next = st[n + 1];
      // long stays (a degree) run most of the way to the next stop; short roles run a short stretch
      const months = j.to ? ym(j.to) - ym(j.from) : 99;
      const stopX = j.now || !j.to ? end : Math.min(next ? next.x - 26 : end - 40, j.x + step * (months >= 12 ? 0.9 : 0.42));
      j.stopX = stopX;
      solid.push({ line, d: `M${j.x} ${y} H${stopX}` });
      if (next && stopX < next.x) dotted.push({ line, d: `M${stopX} ${y} H${next.x}` });
    });
  });
  // interchanges: where one line hands over to the other (an end and a start within ~2 months)
  const links = [];
  J.forEach((a) => J.forEach((b) => {
    if (a.line !== b.line && a.to && Math.abs(ym(a.to) - ym(b.from)) <= 2 && ym(b.from) >= ym(a.from)) links.push({ x1: Math.min(a.stopX, b.x), x2: b.x, y1: Y[a.line], y2: Y[b.line] });
  }));
  const last = (line) => { const st = seg(line); return st[st.length - 1].stopX; };

  const svg = `<svg class="metro__map" viewBox="0 0 ${W} 300" aria-hidden="true">
      <g class="metro__dots">${dotted.map((s) => `<path class="trk trk--${s.line} trk--off" d="${s.d}"/>`).join("")}</g>
      ${links.map((l) => `<path class="trk trk--link" d="M${l.x1} ${l.y1} C${l.x1 + 50} ${l.y1}, ${l.x2 - 50} ${l.y2}, ${l.x2} ${l.y2}"/>`).join("")}
      <g class="metro__solid">${solid.map((s) => `<path class="trk trk--${s.line}" d="${s.d}" pathLength="1"/>`).join("")}</g>
      <g class="metro__ends">
        <path class="term term--work" d="M${last("work")} ${Y.work - 13} V${Y.work + 13}"/>
        <circle class="term-now" cx="${end}" cy="${Y.edu}" r="11"/><circle class="term-now__pulse" cx="${end}" cy="${Y.edu}" r="11"/>
      </g>
      <path id="tr-edu" class="rail" d="M${seg("edu")[0].x} ${Y.edu} H${end}"/>
      <path id="tr-work" class="rail" d="M${seg("work")[0].x} ${Y.work} H${last("work")}"/>
      <g class="train train--edu"><rect x="-17" y="-8" width="34" height="16" rx="8"/><circle cx="9" cy="0" r="2.6"/></g>
      <g class="train train--work"><rect x="-17" y="-8" width="34" height="16" rx="8"/><circle cx="9" cy="0" r="2.6"/></g>
    </svg>`;

  const stops = J.map((j) => `<button class="mstop mstop--${j.line}${j.now ? " mstop--now" : ""}" style="--x:${(j.x / W) * 100}%;--y:${(Y[j.line] / 300) * 100}%" data-i="${j.i}" data-x="${j.x}" data-cursor="View" aria-controls="mcard-${j.i}" aria-label="${esc(j.place)}, ${esc(j.when)}">
      <span class="mstop__in"><span class="mstop__dot" aria-hidden="true"></span>
      <span class="mstop__lbl"><b>${esc(j.place)}</b><small>${esc(j.when)}</small></span></span>
    </button>`).join("");
  const nowLbl = `<span class="metro__now" style="--x:${(end / W) * 100}%;--y:${(Y.edu / 300) * 100}%" aria-hidden="true">You are here</span>`;

  const cards = J.map((j) => `<article class="mcard mcard--${j.line}${j.now ? " mcard--now" : ""}" id="mcard-${j.i}" data-i="${j.i}">
      <p class="mcard__line"><i aria-hidden="true"></i>${j.line === "edu" ? "Education line" : "Work line"}${j.now ? " · now" : ""}</p>
      <h4>${esc(j.place)}</h4>
      <p class="mcard__role">${esc(j.role)}</p>
      <p class="mcard__when">${esc(j.when)}</p>
      <p class="mcard__note">${esc(j.note)}</p>
    </article>`).join("");

  return `<div class="sub journey" id="path">
      <div class="sub__head"><h3 class="sub__title">The path <em>so far.</em></h3>
        <p class="metro__legend"><span class="lg-edu"><i></i>Education line</span><span class="lg-work"><i></i>Work line</span></p></div>
      <div class="metro">
        <div class="metro__stage">${svg}${stops}${nowLbl}</div>
        <div class="metro__panel">${cards}</div>
      </div>
    </div>`;
}

/* ── toolkit: skill bubbles linked to projects ── */
const projById = Object.fromEntries(projects.map((p) => [p.id, p]));
export function bubblesHTML() {
  let k = 0;
  const clusters = about.skills.map((s, gi) => `<section class="bcl" style="--g:${gi}">
      <h4>${esc(s.g)}</h4>
      <div class="bcl__field">${s.items.map(([n, adv, ids = []]) => {
        const used = ids.filter((id) => projById[id]);
        return `<button class="bub${adv ? " bub--adv" : ""}" style="--k:${k++}" data-skill="${esc(n)}" data-ids="${used.join(" ")}" aria-label="${esc(n)}: ${adv ? "Advanced" : "Proficient"}. Used in ${used.length} projects. Show them">
          <span class="bub__in"><span class="bub__t">${esc(n)}</span><small>${used.length} projects</small></span>
        </button>`;
      }).join("")}</div>
    </section>`).join("");
  return `<div class="sub toolkit">
      <div class="sub__head"><h3 class="sub__title">Toolkit</h3>
        <p class="tk-legend"><span><i class="f"></i>Advanced</span><span><i class="o"></i>Proficient</span><span class="tk-legend__hint">Tap a skill to see where I used it</span></p></div>
      <div class="bubbles" id="toolkit">${clusters}
        <div class="bub-pop" role="region" aria-live="polite" aria-label="Projects for the selected skill" hidden>
          <p class="bub-pop__head"><b></b><span></span></p>
          <div class="bub-pop__covers"></div>
        </div>
      </div>
    </div>`;
}

export function aboutHTML() {
  return `<section class="about" id="about-me" aria-labelledby="about-title">
      <div class="about__inner">
        <p class="kicker">03 · About me</p>
        <div class="about__intro">
          <figure class="about__photo">
            <div class="about__float">
              <div class="about__block" aria-hidden="true"></div>
              <div class="about__frame"><img src="img/portrait.webp" alt="Charmi Jain, smiling, in a black blazer" width="1145" height="1374" loading="lazy" decoding="async"></div>
              <div class="about__badge" aria-hidden="true">
                <svg viewBox="0 0 132 132"><defs><path id="ring" d="M66,66 m-50,0 a50,50 0 1,1 100,0 a50,50 0 1,1 -100,0"/></defs>
                  <text><textPath href="#ring" textLength="306">Available · brand · digital · content ·</textPath></text></svg>
                <b></b>
              </div>
            </div>
          </figure>
          <div class="about__copy">
            <h2 class="about__title" id="about-title">Always asking <em>why.</em></h2>
            <p class="about__lead">I'm doing a PG in Digital Media &amp; Marketing Communication at NMIMS University, Mumbai, after a degree in journalism and mass communication from Manipal University Jaipur.</p>
            <p class="about__body">I've handled social media in three roles, from a fashion brand to a cosmetic clinic. In college I've planned everything from a film launch to a food-delivery win-back.</p>
            <p class="about__body">I keep asking why audiences behave the way they do, and how brands can show up more meaningfully in their lives.</p>
            <dl class="about__facts">
              <div><dt>Based in</dt><dd>Mumbai, Maharashtra</dd></div>
              <div><dt>Studying</dt><dd>PG, Digital Media &amp; Marketing Communication · NMIMS</dd></div>
              <div><dt>Roots</dt><dd>Journalism &amp; mass comm · Manipal</dd></div>
              <div><dt>Looking for</dt><dd>Full-time roles in brand, digital &amp; content</dd></div>
            </dl>
          </div>
        </div>
      </div>

      <div class="venn-stage" id="venn-stage">
        <div class="venn-stage__in">
          <div class="venn-stage__copy">
            <p class="kicker">Where it meets</p>
            <h3 class="sub__title">Three skills,<br><em>one overlap.</em></h3>
            <p>Psychology says why people act. Strategy says what a brand should say. Execution gets it in front of them.</p>
          </div>
          <svg class="venn2" viewBox="0 0 640 540" role="img" aria-label="Consumer psychology, brand strategy and digital execution overlap on Charmi">
            <g class="vg" id="vg1"><g class="vm" id="vm1"><circle class="ring" cx="250" cy="210" r="140"/><text class="lab" x="304" y="50" text-anchor="end">Consumer psychology</text></g></g>
            <g class="vg" id="vg2"><g class="vm" id="vm2"><circle class="ring" cx="390" cy="210" r="140"/><text class="lab" x="336" y="50" text-anchor="start">Brand strategy</text></g></g>
            <g class="vg" id="vg3"><g class="vm" id="vm3"><circle class="ring" cx="320" cy="330" r="140"/><text class="lab" x="320" y="512" text-anchor="middle">Digital execution</text></g></g>
            <g id="v-core"><circle class="core" cx="320" cy="252" r="56"/><text class="core-t" x="320" y="263" text-anchor="middle">Charmi</text></g>
          </svg>
        </div>
      </div>

      ${bubblesHTML()}

      ${journeyHTML()}

      ${passportHTML()}
    </section>`;
}

/* ── loader: the "thumb-stop" feed ─────────── */
// A phone-sized feed of real covers that scrolls while the page loads, then
// stops on her card. Driven by the small inline script in index.html.
export function loaderHTML() {
  const covers = projects.filter((p) => p.img).slice(0, 9);
  const items = [];
  covers.forEach((p, i) => {
    items.push(`<div class="ld__card"><img src="${p.img}" alt="" width="${p.w}" height="${p.h}" decoding="async"><b>${esc(p.brand)}</b></div>`);
    if (i % 3 === 1 && posts[i % posts.length]) {
      const t = posts[(i * 2) % posts.length];
      items.push(`<div class="ld__card ld__post ld__post--${t.tone}"><small>${esc(t.label)}</small><p>${esc(t.text)}</p></div>`);
    }
  });
  const list = items.join("");
  return `<div class="loader" id="loader" role="status" aria-live="polite">
    <span class="vh">Loading Charmi Jain's portfolio</span>
    <p class="ld__word ld__word--l" aria-hidden="true"><span>stop</span></p>
    <p class="ld__word ld__word--r" aria-hidden="true">scrolling.</p>
    <div class="ld__stage" aria-hidden="true">
      <div class="ld__phone">
        <div class="ld__screen">
          <div class="ld__track">${list}${list}</div>
          <div class="ld__me">
            <img src="img/avatar.webp" alt="" width="256" height="256">
            <b>Charmi Jain</b><span>Digital Marketing Strategist</span>
            <em class="ld__badge">✓ Thumb-stopped</em>
          </div>
        </div>
        <i class="ld__notch"></i>
      </div>
      <div class="ld__meter"><span class="ld__bar"><i></i></span><span class="ld__pct">000</span></div>
      <p class="ld__cap">Scrolling the feed</p>
    </div>
  </div>`;
}
