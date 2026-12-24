// Bake just the scenery, leaving doors, quest props, actors and signals live.
import { registerHooks, createRequire } from "node:module";
import { readFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { chromium } from "playwright-core";
import sharp from "sharp";
const require = createRequire(import.meta.url);
const babel = require("next/dist/compiled/babel/core");
const app = new URL("../app/", import.meta.url).href;
registerHooks({
  resolve(id, context, next) {
    if (
      id.startsWith(".") &&
      context.parentURL?.startsWith(app) &&
      !id.endsWith(".js")
    )
      id += ".js";
    return next(id, context);
  },
  load(url, context, next) {
    if (!url.startsWith(app)) return next(url, context);
    const source = readFileSync(fileURLToPath(url), "utf8");
    return {
      shortCircuit: true,
      format: "module",
      source: babel.transformSync(source, {
        presets: [
          [
            require("next/dist/compiled/babel/preset-react"),
            { runtime: "automatic" },
          ],
        ],
        babelrc: false,
        configFile: false,
      }).code,
    };
  },
});
const { Terrain } = await import("../app/district.js");
const svg = renderToStaticMarkup(
  createElement(
    "svg",
    { viewBox: "-80 -96 2720 1280", width: 2720, height: 1280 },
    createElement(Terrain, { open: false }),
  ),
);
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
});
try {
  const page = await browser.newPage({
    viewport: { width: 2720, height: 1280 },
    deviceScaleFactor: 1.5,
  });
  await page.setContent(
    "<style>body{margin:0}svg{display:block;font:bold 16px monospace;text-anchor:middle}</style>" +
      svg,
  );
  mkdirSync("public", { recursive: true });
  await sharp(await page.screenshot())
    .webp({ quality: 91 })
    .toFile("public/district.webp");
} finally {
  await browser.close();
}
