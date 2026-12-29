import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import sharp from "sharp";
import { traySvg } from "./public/art.js";

const require = createRequire(import.meta.url);
const pkg = (name) => join(dirname(require.resolve(`${name}/package.json`)), "files");
await mkdir("public/fonts", { recursive: true });
for (const s of ["arabic", "latin"]) {
  await copyFile(join(pkg("@fontsource-variable/baloo-bhaijaan-2"), `baloo-bhaijaan-2-${s}-wght-normal.woff2`), `public/fonts/baloo-${s}.woff2`);
  await copyFile(join(pkg("@fontsource-variable/readex-pro"), `readex-pro-${s}-wght-normal.woff2`), `public/fonts/readex-${s}.woff2`);
}
const gifts = ["maamoul", "envelope", "candy", "jasmine", "coffee", "bakhoor", "candy"];
const tray = traySvg(gifts, "x='330' y='45' width='540' height='540'");
const og = `<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='630'><rect width='1200' height='630' fill='#7FDCEB'/><rect y='130' width='1200' height='370' fill='#6741D9'/><rect y='130' width='1200' height='34' fill='#E0246E'/><rect y='466' width='1200' height='34' fill='#E0246E'/>${tray}</svg>`;
await sharp(Buffer.from(og)).png().toFile("public/og.png");

// Point the share image at whichever Netlify site this is built for.
if (process.env.URL) {
  const html = await readFile("public/index.html", "utf8");
  await writeFile("public/index.html", html.replace(/https:\/\/[^"\/]+\/og\.png/, `${process.env.URL}/og.png`));
}
