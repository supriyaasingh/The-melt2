import sharp from 'sharp';
const src = process.argv[2];
const out = 'public/img/founders';
const meta = await sharp(src).metadata();
console.log(meta.width, meta.height, meta.format);
// group photo in responsive sizes
for (const w of [640, 1024, 1536]) {
  await sharp(src).resize({ width: Math.min(w, meta.width) }).webp({ quality: 80 }).toFile(`${out}/group-${w}.webp`);
  await sharp(src).resize({ width: Math.min(w, meta.width) }).jpeg({ quality: 82, mozjpeg: true }).toFile(`${out}/group-${w}.jpg`);
}
// individual portrait crops (left, top, width, height) in source pixels
const crops = {
  f1: [360, 340, 380, 480],
  f2: [640, 200, 290, 380],
  f3: [880, 190, 320, 410],
  f4: [1120, 90, 400, 500],
};
for (const [k, [l, t, w, h]] of Object.entries(crops)) {
  await sharp(src).extract({ left: l, top: t, width: Math.min(w, meta.width - l), height: h }).resize({ width: 480, height: 600, fit: 'cover', position: 'attention' }).webp({ quality: 82 }).toFile(`${out}/${k}.webp`);
}
