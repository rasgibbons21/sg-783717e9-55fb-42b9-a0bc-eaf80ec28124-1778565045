// Renders every app icon, favicon and splash from the logos in public/brand/.
// Each logo comes as <name>-icon.svg (on its colour) and <name>-mark.svg (for light backgrounds).
// Usage: node scripts/build-icons.mjs
import fs from "fs";
import sharp from "sharp";

const VIOLET = "#4A2C86";
const GROUND = { "she-blooms-wealth": VIOLET, "bloom-money": "#0E5A4A", "bloom-income": "#FF6B4A", "bloom-invest": "#FFD24D" };
const art = (name, kind) => fs.readFileSync(`public/brand/${name}-${kind}.svg`);

/** A logo centred on a square, at `scale` of its width, on its own colour or (with `background: null`) as the bare mark. */
async function render(size, { name = "she-blooms-wealth", scale = 1, background = GROUND[name], rounded = false } = {}) {
  const inner = Math.round(size * scale);
  const flower = await sharp(art(name, background ? "icon" : "mark"), { density: 600 }).resize(inner, inner).png().toBuffer();
  const base = sharp({ create: { width: size, height: size, channels: 4, background: background ?? { r: 0, g: 0, b: 0, alpha: 0 } } });
  let out = base.composite([{ input: flower, gravity: "center" }]);
  if (rounded) {
    const mask = Buffer.from(`<svg width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${size * 0.22}" fill="#fff"/></svg>`);
    out = sharp(await out.png().toBuffer()).composite([{ input: mask, blend: "dest-in" }]);
  }
  return out.png().toBuffer();
}

/** A white, single-colour silhouette for Android's status-bar notification icon. */
async function silhouette(size) {
  const flower = await sharp(art("she-blooms-wealth", "mark"), { density: 600 }).resize(size, size).ensureAlpha().extractChannel("alpha").toBuffer();
  return sharp({ create: { width: size, height: size, channels: 3, background: "#FFFFFF" } }).joinChannel(flower).png().toBuffer();
}

/** An .ico holding PNG images, which every modern browser reads. */
function ico(pngs) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  const entries = [];
  let offset = 6 + 16 * pngs.length;
  for (const { size, data } of pngs) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += data.length;
    entries.push(entry);
  }
  return Buffer.concat([header, ...entries, ...pngs.map((p) => p.data)]);
}

const write = (path, data) => {
  fs.writeFileSync(path, data);
  console.log("wrote", path);
};

const favicon = async (name) =>
  ico(await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await render(size, { name, rounded: true }) }))));

// Web, She Blooms Wealth: its manifest icons are "any maskable", so the flower stays inside the safe circle.
write("public/icon-192.png", await render(192, { scale: 0.86 }));
write("public/icon-512.png", await render(512, { scale: 0.86 }));
write("public/apple-touch-icon.png", await render(180));
write("public/favicon.png", await render(32, { rounded: true }));
write("public/favicon.ico", await favicon("she-blooms-wealth"));
write("public/bloom-logo-mark.png", await render(512, { background: null }));

// Web, Bloom Money and Bloom Income: src/middleware.ts serves these at the same addresses on their subdomains.
for (const app of ["money", "income", "invest"]) {
  const name = `bloom-${app}`;
  const dir = `public/apps/${app}`;
  write(`${dir}/icon-192.png`, await render(192, { name, rounded: true }));
  write(`${dir}/icon-512.png`, await render(512, { name, rounded: true }));
  write(`${dir}/icon-maskable-512.png`, await render(512, { name, scale: 0.8 }));
  write(`${dir}/apple-touch-icon.png`, await render(180, { name }));
  write(`${dir}/favicon.png`, await render(32, { name, rounded: true }));
  write(`${dir}/favicon.ico`, await favicon(name));
}

// Trusted Web Activity (app/): launcher, maskable, splash and notification icons.
const densities = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
for (const [name, factor] of Object.entries(densities)) {
  const dir = `app/src/main/res`;
  if (!fs.existsSync(`${dir}/mipmap-${name}`)) continue;
  write(`${dir}/mipmap-${name}/ic_launcher.png`, await render(Math.round(48 * factor), { rounded: true }));
  write(`${dir}/mipmap-${name}/ic_maskable.png`, await render(Math.round(82 * factor), { scale: 0.8 }));
  if (fs.existsSync(`${dir}/drawable-${name}/splash.png`)) write(`${dir}/drawable-${name}/splash.png`, await render(Math.round(300 * factor), { scale: 0.6, background: null }));
  if (fs.existsSync(`${dir}/drawable-${name}/ic_notification_icon.png`)) write(`${dir}/drawable-${name}/ic_notification_icon.png`, await silhouette(Math.round(24 * factor)));
}

// Capacitor (android/): launcher icons.
for (const name of Object.keys(densities)) {
  const path = `android/app/src/main/res/mipmap-${name}/ic_launcher.png`;
  if (fs.existsSync(path)) write(path, await render(192, { rounded: true }));
}
