// Renders the Bloom Income and Bloom Money app icons and Play Store art.
// Usage: node scripts/build-bloom-app-icons.mjs
import fs from "fs";
import sharp from "sharp";

const OUTER = "M0 -214 C 34 -214 66 -176 62 -128 C 58 -90 28 -58 0 -40 C -28 -58 -58 -90 -62 -128 C -66 -176 -34 -214 0 -214 Z";
const INNER = "M0 -140 C 24 -140 46 -114 44 -84 C 42 -58 22 -38 0 -26 C -22 -38 -42 -58 -44 -84 C -46 -114 -24 -140 0 -140 Z";
const TURNS = [0, 45, 90, 135, 180, 225, 270, 315];

const APPS = {
  income: { ground: "#FF6B4A", outer: ["#FFFFFF", "#FFE3DA"], inner: ["#167A64", "#0E5A4A"], name: "Bloom Income", line: "Find your side hustle. Make your first sale." },
  money: { ground: "#0E5A4A", outer: ["#FFFFFF", "#D6F5E3"], inner: ["#FF8A6E", "#FF6B4A"], name: "Bloom Money", line: "Budget, bills, debt and savings, sorted." },
};

/** The blossom on a square of the app's colour. `scale` is the blossom's share of the width. */
function iconSvg(size, app, { scale, radius = 0 }) {
  const a = APPS[app];
  const s = (size * scale) / 512;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <linearGradient id="o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a.outer[0]}"/><stop offset="1" stop-color="${a.outer[1]}"/></linearGradient>
    <linearGradient id="i" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a.inner[0]}"/><stop offset="1" stop-color="${a.inner[1]}"/></linearGradient>
    <radialGradient id="h" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stop-color="#FFE07A"/><stop offset="1" stop-color="#FFD24D"/></radialGradient>
  </defs>
  <rect width="${size}" height="${size}" rx="${radius}" fill="${a.ground}"/>
  <g transform="translate(${size / 2} ${size / 2}) scale(${s})">
    <g fill="url(#o)">${TURNS.map((t) => `<path d="${OUTER}" transform="rotate(${t})"/>`).join("")}</g>
    <g fill="url(#i)" stroke="${a.ground}" stroke-width="6" stroke-linejoin="round">${TURNS.map((t) => `<path d="${INNER}" transform="rotate(${t + 22.5})"/>`).join("")}</g>
    <circle r="40" fill="url(#h)"/>
  </g>
</svg>`;
}

function featureSvg(app) {
  const a = APPS[app];
  const flower = iconSvg(380, app, { scale: 0.92 }).replace(/<rect[^>]*\/>/, "");
  const ink = app === "income" ? "#10211C" : "#FFFFFF";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="500">
  <rect width="1024" height="500" fill="${a.ground}"/>
  <g transform="translate(624 60)">${flower.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "")}</g>
  <text x="64" y="215" font-family="Inter" font-weight="800" font-size="76" fill="${ink}">${a.name}</text>
  <text x="64" y="285" font-family="Inter" font-weight="500" font-size="28" fill="${ink}">${a.line}</text>
  <text x="64" y="420" font-family="Inter" font-weight="600" font-size="24" fill="${ink}" opacity="0.85">A She Blooms Wealth academy app</text>
</svg>`;
}

const png = (svg) => sharp(Buffer.from(svg)).png().toBuffer();
const write = (path, data) => {
  fs.mkdirSync(path.split("/").slice(0, -1).join("/"), { recursive: true });
  fs.writeFileSync(path, data);
  console.log("wrote", path);
};

for (const app of Object.keys(APPS)) {
  write(`public/apps/${app}/icon-192.png`, await png(iconSvg(192, app, { scale: 0.8, radius: 42 })));
  write(`public/apps/${app}/icon-512.png`, await png(iconSvg(512, app, { scale: 0.8, radius: 112 })));
  // Maskable: the blossom stays inside the centre circle that every launcher keeps.
  write(`public/apps/${app}/icon-maskable-512.png`, await png(iconSvg(512, app, { scale: 0.62 })));
  // Play Store: a full-bleed 512 icon (Play rounds the corners) and the 1024x500 feature graphic.
  write(`play-store/bloom-${app}/icon-512.png`, await png(iconSvg(512, app, { scale: 0.72 })));
  write(`play-store/bloom-${app}/feature-graphic.png`, await png(featureSvg(app)));
}
