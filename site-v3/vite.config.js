import { defineConfig } from "vite";
import { readFileSync } from "node:fs";

// the loader must paint before the bundle arrives, so its CSS and JS are inlined into index.html
const inline = (f) => readFileSync(new URL(f, import.meta.url), "utf8");
import { feedHTML, thermoHTML, leadsHTML, noscriptHTML, aboutHTML, loaderHTML } from "./src/render.js";

// Writes content.js into index.html at <!--FEED--> etc., in dev and build.
const injectContent = () => ({
  name: "inject-content",
  transformIndexHtml: (html) =>
    html
      .replace("<!--FEED-->", feedHTML())
      .replace("<!--THERMO-->", thermoHTML())
      .replace("<!--LEADS-->", leadsHTML())
      .replace("<!--NOSCRIPT-->", noscriptHTML())
      .replace("<!--ABOUT-->", aboutHTML())
      .replace("<!--LOADER-->", loaderHTML())
      .replace("/*LOADER-STYLE*/", () => inline("./src/loader/loader.css"))
      .replace("/*LOADER-SCRIPT*/", () => inline("./src/loader/loader.js")),
});

// SHARE=1 (npm run share) folds the lazy Three.js chunk into the main bundle,
// so the single-file copy has exactly one script to inline.
const share = process.env.SHARE === "1";

// base './' keeps every asset path relative, so the build works at
// username.github.io/<repo>/ without knowing the repo name.
export default defineConfig({
  base: "./",
  plugins: [injectContent()],
  build: {
    target: "es2020",
    assetsInlineLimit: 0,
    rollupOptions: share ? { output: { inlineDynamicImports: true } } : {},
  },
  server: { port: 5200, strictPort: true },
  preview: { port: 5201, strictPort: true },
});
