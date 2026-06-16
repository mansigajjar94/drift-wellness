// Dev utility — regenerates the raster icons + OG image from the SVG sources
// in assets/. Not needed to run the site; only when the brand mark changes.
//   npm i sharp --no-save && node build-icons.cjs
const sharp = require("sharp");

const jobs = [
  { in: "assets/icons/favicon.svg",     out: "assets/icons/favicon-32.png",       w: 32,   h: 32,  density: 400, fmt: "png" },
  { in: "assets/icons/icon-master.svg", out: "assets/icons/apple-touch-icon.png", w: 180,  h: 180, density: 300, fmt: "png" },
  { in: "assets/icons/icon-master.svg", out: "assets/icons/icon-512.png",         w: 512,  h: 512, density: 200, fmt: "png" },
  { in: "assets/og.svg",                out: "assets/og-image.jpg",               w: 1200, h: 630, density: 150, fmt: "jpg" },
];

(async () => {
  for (const j of jobs) {
    let pipe = sharp(j.in, { density: j.density }).resize(j.w, j.h);
    pipe = j.fmt === "jpg" ? pipe.jpeg({ quality: 86 }) : pipe.png();
    await pipe.toFile(j.out);
    console.log("wrote", j.out);
  }
})().catch((e) => { console.error(e); process.exit(1); });
