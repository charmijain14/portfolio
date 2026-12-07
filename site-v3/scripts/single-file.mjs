// Packs dist/ into ONE self-contained HTML file that works by double-click
// (file://): CSS and JS are inlined, every image becomes a data: URI.
// Output: ../share/charmi-jain-portfolio-v3.html   Run: npm run share
// Needs internet only for the Google Fonts (falls back to system fonts offline).
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const outDir = join(root, "..", "share");

// build with SHARE=1 so the lazy Three.js chunk is folded into the one bundle
process.env.SHARE = "1";
const { build } = await import("vite");
await build({ root, logLevel: "warn" });
let html = readFileSync(join(dist, "index.html"), "utf8");

// inline stylesheets
html = html.replace(/<link rel="stylesheet"[^>]*href="\.\/(assets\/[^"]+\.css)"[^>]*>/g, (_, p) =>
  `<style>${readFileSync(join(dist, p), "utf8")}</style>`);

// inline the module script (inline modules run fine on file://; only external ones are blocked)
html = html.replace(/<script type="module"[^>]*src="\.\/(assets\/[^"]+\.js)"[^>]*><\/script>/g, (_, p) => {
  const js = readFileSync(join(dist, p), "utf8").replace(/<\/script/gi, "<\\/script");
  return `<script type="module">${js}</script>`;
});
if (/src="\.\/assets\//.test(html) || /href="\.\/assets\//.test(html)) throw new Error("an asset was not inlined");

// images → data URIs (HTML attributes and string literals inside the inlined JS)
const mime = { webp: "image/webp", jpg: "image/jpeg", png: "image/png", svg: "image/svg+xml" };
for (const f of readdirSync(join(dist, "img"))) {
  const uri = `data:${mime[f.split(".").pop()]};base64,${readFileSync(join(dist, "img", f)).toString("base64")}`;
  html = html.replaceAll(`img/${f}`, uri);
}
html = html.replace('href="./favicon.svg"', `href="data:image/svg+xml;base64,${readFileSync(join(dist, "favicon.svg")).toString("base64")}"`);
html = html.replace(/\s*<meta property="og:image[^>]*>/g, "").replace(/\s*<!-- After the first deploy[^>]*-->/, "");

mkdirSync(outDir, { recursive: true });
const out = join(outDir, "charmi-jain-portfolio-v3.html");
writeFileSync(out, html);
console.log(`wrote ${out} (${(statSync(out).size / 1048576).toFixed(1)} MB)`);
