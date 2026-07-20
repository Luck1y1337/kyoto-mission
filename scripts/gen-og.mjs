/* One-off: rasterize public/og.svg → public/og.png (1200×630) for social
   previews that don't render SVG. Uses the site's real fonts so the image
   matches the live page. Run with: node scripts/gen-og.mjs
   (needs `@resvg/resvg-js` + scripts/fonts/*.ttf — installed transiently,
   not project dependencies). */
import { Resvg } from "@resvg/resvg-js";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const fonts = join(root, "scripts", "fonts");
const svg = readFileSync(join(root, "public", "og.svg"), "utf8");

const resvg = new Resvg(svg, {
  fitTo: { mode: "width", value: 1200 },
  font: {
    loadSystemFonts: false,
    fontFiles: [
      join(fonts, "SpaceGrotesk-700.ttf"),
      join(fonts, "Inter-500.ttf"),
      join(fonts, "JetBrainsMono-400.ttf"),
    ],
    defaultFontFamily: "Space Grotesk",
  },
});

const png = resvg.render().asPng();
writeFileSync(join(root, "public", "og.png"), png);
console.log(`og.png written — ${(png.length / 1024).toFixed(1)} kB`);
