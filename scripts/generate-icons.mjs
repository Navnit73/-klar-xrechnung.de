// Generates every brand icon from one SVG mark: favicon.ico, icon.svg, apple-icon.png,
// manifest PNGs (incl. maskable) and a raster logo for schema.org. Run: npm run generate:icons
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

const NAVY = "#0C2340";
const GREEN = "#0E8660";

// Mark content on a 64×64 grid, without background: invoice sheet with folded corner,
// two text lines and an approval check badge overlapping the corner.
const sheet = `
  <path d="M18 13h17.5L46 23.5V47a3 3 0 0 1-3 3H18a3 3 0 0 1-3-3V16a3 3 0 0 1 3-3z" fill="#FFFFFF"/>
  <path d="M35.5 13L46 23.5h-7.5a3 3 0 0 1-3-3z" fill="#C9D7E5"/>`;
const lines = `
  <rect x="20" y="25" width="11" height="3" rx="1.5" fill="${NAVY}"/>
  <rect x="20" y="31" width="15" height="3" rx="1.5" fill="#9FB1C3"/>`;
const badge = `
  <circle cx="44" cy="45" r="12" fill="${GREEN}" stroke="${NAVY}" stroke-width="3"/>
  <path d="M38.5 45.2l3.8 3.8 7.4-8" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;

const svg = (body, { rounded = true } = {}) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64"${rounded ? ' rx="14"' : ""} fill="${NAVY}"/>${body}
</svg>
`;

const full = svg(sheet + lines + badge);
// Text lines turn to noise at 16–32 px, so the small favicon drops them.
const small = svg(sheet + badge);
// Full-bleed square with the mark inside the 80 % safe zone (iOS/Android apply their own mask).
const padded = svg(`<g transform="translate(6.4 6.4) scale(0.8)">${sheet + lines + badge}</g>`, {
  rounded: false,
});

const png = (source, size) => sharp(Buffer.from(source), { density: 1200 }).resize(size, size).png().toBuffer();

// ICO with embedded PNG images (supported by all current browsers).
function ico(images) {
  const header = Buffer.alloc(6 + images.length * 16);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, data }, index) => {
    const entry = 6 + index * 16;
    header.writeUInt8(size >= 256 ? 0 : size, entry);
    header.writeUInt8(size >= 256 ? 0 : size, entry + 1);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(data.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...images.map((image) => image.data)]);
}

const sizes = [16, 32, 48];
const icoImages = await Promise.all(
  sizes.map(async (size) => ({ size, data: await png(size < 48 ? small : full, size) })),
);

await mkdir("public/brand", { recursive: true });
await Promise.all([
  writeFile("src/app/icon.svg", full),
  writeFile("src/app/favicon.ico", ico(icoImages)),
  writeFile("src/app/apple-icon.png", await png(padded, 180)),
  writeFile("public/icon-192.png", await png(full, 192)),
  writeFile("public/icon-512.png", await png(full, 512)),
  writeFile("public/icon-maskable-512.png", await png(padded, 512)),
  writeFile("public/brand/logo-mark.svg", full),
  writeFile("public/brand/logo-mark-512.png", await png(full, 512)),
]);
console.log("Icons written.");
