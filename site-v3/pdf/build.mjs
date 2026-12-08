// PDF PORTFOLIO builder — "The Campaign".
// Reads the same content.js as the website, writes a print page and prints it
// with the Chrome already installed (puppeteer-core downloads no browser).
//   npm run pdf            → full PDF
//   npm run pdf -- --sample → cover + one hot-lead page (design review)
// Phone number lives in pdf/private.json (git-ignored): the repo is public.
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import QRCode from "qrcode";
import puppeteer from "puppeteer-core";
import { person, projects, groups } from "../src/content.js";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const out = join(here, "out");
const SITE = "https://charmijain14.github.io/portfolio/";
const SITE_SHORT = "charmijain14.github.io/portfolio";
const SAMPLE = process.argv.includes("--sample");
const priv = existsSync(join(here, "private.json")) ? JSON.parse(readFileSync(join(here, "private.json"), "utf8")) : {};

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const pad = (n) => String(n).padStart(2, "0");
const byId = Object.fromEntries(projects.map((p, i) => [p.id, { ...p, i, group: groups.find((g) => g.id === p.temp) }]));

/* ── small drawn pieces ─────────────────────────────── */
const ICON = {
  arrow: `<svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9"/></svg>`,
  mail: `<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>`,
  phone: `<svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>`,
  globe: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>`,
  link: `<svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.6 0l3-3a4 4 0 0 0-5.6-5.6l-1 1M14 10a4 4 0 0 0-5.6 0l-3 3a4 4 0 0 0 5.6 5.6l1-1"/></svg>`,
  in: `<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/></svg>`,
  pin: `<svg viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>`,
  cap: `<svg viewBox="0 0 24 24"><path d="M12 4 2 9l10 5 10-5-10-5z"/><path d="M6 11.2V16c0 1.4 2.7 3 6 3s6-1.6 6-3v-4.8M22 9v6"/></svg>`,
  tick: `<svg viewBox="0 0 24 24"><path d="m5 12 4.5 4.5L19 7"/></svg>`,
  chart: `<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>`,
  route: `<svg viewBox="0 0 24 24"><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h6.5"/></svg>`,
  stamp: `<svg viewBox="0 0 24 24"><circle cx="12" cy="10" r="6"/><path d="M12 7v3l2 1.5M7 20h10"/></svg>`,
  target: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/></svg>`,
  bulb: `<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>`,
  tools: `<svg viewBox="0 0 24 24"><path d="M14.7 6.3a4 4 0 0 0 5 5L12 19l-3 1 1-3 7.7-7.7M5 3l4 4-2 2-4-4M6 8l3 3"/></svg>`,
  heart: `<svg viewBox="0 0 24 24" class="heart"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>`,
  comment: `<svg viewBox="0 0 24 24"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>`,
  send: `<svg viewBox="0 0 24 24"><path d="M21 3 10 14M21 3l-7 18-4-7-7-4 18-7z"/></svg>`,
  save: `<svg viewBox="0 0 24 24" class="save"><path d="M6 3h12v18l-6-4-6 4z"/></svg>`,
};
const btn = (href, label, cls = "", icon = "") =>
  `<a class="btn ${cls}" href="${esc(href)}">${icon ? ICON[icon] : ""}${esc(label)}${href.startsWith("#") ? "" : ' <span class="arr">↗</span>'}</a>`;

// deterministic random, so every build looks identical
function rng(seed) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// a crisp scatter of embers (the website's particle field, frozen)
function embers(seed, cols) {
  const r = rng(seed); let s = "";
  for (let k = 0; k < 150; k++) {
    const x = r() * 210, y = r() * 297, rad = 0.2 + r() * r() * 0.85, c = cols[Math.floor(r() * cols.length)], o = (0.25 + r() * 0.6).toFixed(2);
    s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rad.toFixed(2)}" fill="${c}" opacity="${o}"/>`;
  }
  return `<svg class="embers" viewBox="0 0 210 297" preserveAspectRatio="none" aria-hidden="true">${s}</svg>`;
}

const STAGES = [["01", "Awareness"], ["02", "Interest"], ["03", "Consideration"], ["04", "Action"]];
const funnel = (stage, no) => `<nav class="funnel" aria-label="Funnel">
    <a class="funnel__site" href="${SITE}">${SITE_SHORT}</a>
    <span class="funnel__steps">${STAGES.map(([n, t], k) => `<a href="#stage-${k + 1}" class="${k + 1 === stage ? "is-on" : ""}"><i>${n}</i>${t}</a>`).join("")}</span>
    <span class="funnel__no">${pad(no)}</span>
  </nav>`;

/* ── PAGE 1 · COVER: the profile page ───────────────── */
async function cover(no) {
  const qr = await QRCode.toString(SITE, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#012F3FFF", light: "#00000000" } });
  const hl = (id, label, inner, cls = "") => `<a class="hlt ${cls}" href="#${id}"><span class="hlt__ring"><span${inner.startsWith("img:") ? ` style="background-image:url('${inner.slice(4)}')"` : ""}>${inner.startsWith("img:") ? "" : ICON[inner]}</span></span><b>${label}</b></a>`;
  const contact = [
    btn(SITE, "Portfolio website", "", "globe"),
    btn(person.linkedin, "LinkedIn", "btn--ink", "in"),
    btn(`mailto:${person.email}`, person.email, "btn--ghost", "mail"),
    priv.tel ? btn(`tel:${priv.tel}`, priv.phone, "btn--ghost", "phone") : "",
  ].join("");
  return `<section class="page cover" id="stage-1">
  <div class="pad">
    <div class="topbar"><p class="kicker"><b>01 · Awareness</b> &nbsp;Who I am</p><p class="kicker">Portfolio · 2026</p></div>

    <div class="profile">
      <div class="avatar"><img src="img/portrait.webp" alt="Charmi Jain"><i class="avatar__live"></i></div>
      <div class="profile__side">
        <p class="handle">charmijain <span class="tick">${ICON.tick}</span> <small>Digital marketing · Mumbai</small></p>
        <div class="stats">
          <div><b>15</b><span>Briefs</span></div>
          <div><b>3</b><span>Roles</span></div>
          <div><b>5</b><span>Certificates</span></div>
          <div><b>8.36</b><span>CGPA</span></div>
        </div>
        <span class="cover__status"><i></i>Open to full-time roles</span>
      </div>
    </div>

    <div class="namerow">
      <h1 class="cover__name"><span>Charmi</span><span>Jain<span class="dot">.</span></span></h1>
      <div class="qr">${qr}<p>Scan for<br>the live site<br><b>${SITE_SHORT}</b></p></div>
    </div>
    <p class="cover__role">Digital Marketing Strategist<i>·</i>Brand Communicator</p>
    <div class="creds">
      <div class="cred"><svg class="cred__ic" viewBox="0 0 24 24">${ICON.cap.replace(/<\/?svg[^>]*>/g, "")}</svg><p style="margin:0"><b>${esc(person.school)}</b><span>${esc(person.program)} · CGPA ${esc(person.cgpa)}</span></p></div>
      <span class="chip">${ICON.pin}Mumbai, India</span>
    </div>
    <p class="cover__bio">I make people <span class="hl">stop scrolling</span>, then work out <em>why</em> they did.</p>
    <div class="btns">${contact}</div>

    <div class="pinned" style="margin-top:auto">
      <p class="kicker">Pinned work</p>
      <div class="pinned__row">${["bamboo", "backwaters", "beyondclean"].map((id) => { const p = byId[id]; return `<a class="pin" href="#p-${id}"><img src="${p.img}" alt=""><i class="pin__tag"><svg viewBox="0 0 24 24"><path d="M16 3 21 8l-3 1-4 4 1 5-2 2-4-5-5 5-1-1 5-5-5-4 2-2 5 1 4-4z"/></svg>Pinned</i><span>${esc(p.brand)}<small>${esc(p.disc)} · ${p.year}</small></span></a>`; }).join("")}</div>
    </div>

    <div class="highlights" style="margin-top:0">
      <p class="kicker">Highlights · tap to jump</p>
      <div class="highlights__row">
        ${hl("stage-2", "About", "img:img/portrait.webp")}
        ${hl("numbers", "Numbers", "chart")}
        ${hl("path", "Path", "route")}
        ${hl("hot", "Hot work", "img:img/bamboo-india.webp", "hlt--hot")}
        ${hl("warm", "Team work", "img:img/gully-labs.webp", "hlt--warm")}
        ${hl("cold", "More work", "img:img/quickbite.webp", "hlt--cold")}
        ${hl("learning", "Learning", "stamp")}
        ${hl("stage-4", "Contact", "mail")}
      </div>
    </div>

  </div>
  ${funnel(1, no)}
</section>`;
}

/* ── HOT LEAD PAGE: one project, designed as a campaign case card ── */
function hotPage(p, no, opts = {}) {
  const g = p.group, b = p.brief;
  const tags = [`<span class="tag tag--temp"><i></i>${g.label} lead</span>`, `<span class="tag">${g.kind}</span>`, `<span class="tag">${esc(p.disc)}</span>`, p.year ? `<span class="tag">${p.year}</span>` : ""].join("");
  const step = (n, icon, label, text, last) => `<div class="step"><span class="step__ic">${ICON[icon]}</span><h4><i>${n}</i>${label}</h4><p>${text}</p>${last ? "" : `<svg class="story__arrow" viewBox="0 0 10 10"><path d="M2 2l4 3-4 3"/></svg>`}</div>`;
  const insight = esc(b.insight).replace(opts.hlInsight || "\u0000", (m) => `<span class="hl-dark">${m}</span>`);
  const links = p.links.map((l, k) => btn(l.href, l.label, k ? "btn--darkghost" : "btn--ember", "link")).join("");
  return `<section class="page page--dark proj" id="${opts.anchor || "p-" + p.id}">
  <div class="glow"></div>${embers(no * 31 + 7, ["#FF5A1F", "#FFC24B", "#FF8A3D", "#FFE3A0"])}
  <div class="pad">
    <div class="topbar"><p class="kicker"><b>03 · Consideration</b> &nbsp;Hot leads · solo work</p><p class="kicker">Lead ${pad(p.i + 1)} / ${pad(projects.length)}</p></div>

    <article class="post">
      <header class="post__head">
        <span class="post__av"><img src="img/portrait.webp" alt=""></span>
        <span class="post__who"><b>charmijain × ${esc(p.brand)}</b><span>Sponsored · ${esc(p.disc)} campaign</span></span>
        <span class="post__dots">···</span>
      </header>
      <img class="post__img" src="${p.img}" alt="${esc(p.brand)} campaign cover" width="${p.w}" height="${p.h}">
      <footer class="post__bar">${ICON.heart}${ICON.comment}${ICON.send}<small>${esc(opts.postLine || "")}</small>${ICON.save}</footer>
    </article>

    <div class="titlerow">
      <div>
        <div class="tags">${tags}</div>
        <h2 class="proj__title" style="margin-top:3.6mm"><span class="fill">${esc(p.brand)}</span></h2>
        <p class="proj__work">${esc(p.work)}</p>
      </div>
      ${opts.note || ""}
    </div>

    <div class="story">
      ${step("01", "target", "The brief", esc(b.brief))}
      ${step("02", "bulb", "The insight", insight)}
      ${step("03", "tools", p.temp === "warm" ? "What we did" : "What I did", esc(b.did), true)}
    </div>

    <div class="result">
      <div class="result__big">${opts.kpi}<small>${opts.kpiLabel}</small></div>
      <div class="result__text"><b>${esc(b.resultLabel || "Result")}</b>${esc(b.result)}</div>
      ${opts.mini || ""}
    </div>

    <div class="proj__foot">
      <div class="btns">${links}</div>
      <a class="back" href="#pipeline">← Back to the pipeline</a>
    </div>
  </div>
  ${funnel(3, no)}
</section>`;
}

/* ── assemble ─────────────────────────────────────── */
const bamboo = byId.bamboo;
const pages = [
  await cover(1),
  hotPage(bamboo, 2, {
    anchor: "hot",
    hlInsight: "The bamboo message clicked",
    postLine: "36.7K impressions · 6.51K clicks",
    kpi: "10.92%",
    kpiLabel: "Click-through rate",
    mini: `<div class="mini">
        <div class="mini__row">Impressions<span class="mini__track"><span class="mini__bar" style="width:70%"></span><b>36.7K</b></span></div>
        <div class="mini__row">Clicks<span class="mini__track"><span class="mini__bar mini__bar--2" style="width:${(70 * 6.51 / 36.7).toFixed(1)}%"></span><b>6.51K</b></span></div>
        <div class="mini__row">On mobile<span class="mini__track"><span class="mini__bar mini__bar--3" style="width:${(70 * 0.99).toFixed(1)}%"></span><b>99%+</b></span></div>
      </div>`,
    note: `<p class="note" style="width:50mm">high-intent clicks<br>for just ₹0.22 each
        <svg style="right:4mm; bottom:0; width:14mm; height:9mm" viewBox="0 0 14 9"><path d="M12 0.5c0.5 4.5-3 7.5-9 7.8"/><path d="M5.6 6 2.6 8.3 5.8 9.6"/></svg></p>`,
  }),
];

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<title>Charmi Jain · Portfolio</title>
<meta name="author" content="Charmi Jain"><meta name="description" content="Digital marketing portfolio of Charmi Jain">
<base href="${pathToFileURL(out).href}/">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,200..800&family=Geist+Mono:wght@400;500&family=Instrument+Serif:ital@0;1&display=block" rel="stylesheet">
<link rel="stylesheet" href="${pathToFileURL(join(here, "pdf.css")).href}">
</head><body>
${pages.join("\n")}
</body></html>`;

mkdirSync(join(out, "img"), { recursive: true });
const CHROME = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find(existsSync);
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--allow-file-access-from-files"] });

// Chrome would re-encode WebP losslessly and bloat the PDF, so every image used
// is first converted to a sized JPEG; the PDF then embeds those as they are.
const used = [...new Set([...html.matchAll(/img\/([a-z0-9-]+)\.webp/g)].map((m) => m[1]))];
const conv = await browser.newPage();
writeFileSync(join(out, "blank.html"), "<!doctype html><title>convert</title>");
await conv.goto(pathToFileURL(join(out, "blank.html")).href);
for (const name of used) {
  const max = name === "portrait" ? 900 : 1500;
  const b64 = await conv.evaluate(async (src, max) => {
    const im = new Image(); im.src = src; await im.decode();
    const k = Math.min(1, max / im.naturalWidth), c = document.createElement("canvas");
    c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
    const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.84).split(",")[1];
  }, pathToFileURL(join(root, "public", "img", name + ".webp")).href, max);
  writeFileSync(join(out, "img", name + ".jpg"), Buffer.from(b64, "base64"));
}
await conv.close();

const htmlPath = join(out, "portfolio.html");
writeFileSync(htmlPath, html.replace(/img\/([a-z0-9-]+)\.webp/g, "img/$1.jpg"));
const page = await browser.newPage();
await page.goto(pathToFileURL(htmlPath).href, { waitUntil: "networkidle0" });
await page.evaluate(() => document.fonts.ready);
const pdfPath = join(out, SAMPLE ? "Charmi_Jain_Portfolio_SAMPLE.pdf" : "Charmi_Jain_Portfolio.pdf");
await page.pdf({ path: pdfPath, preferCSSPageSize: true, printBackground: true, outline: true, tagged: true });
const fontsOk = await page.evaluate(() => [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family));
await browser.close();
console.log(`wrote ${pdfPath} (${(statSync(pdfPath).size / 1048576).toFixed(2)} MB) · fonts: ${[...new Set(fontsOk)].join(", ")}`);
