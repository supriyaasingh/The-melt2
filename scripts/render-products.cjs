/**
 * Renders product stills from the live Three.js scene (/studio route) → public/img/products.
 * Usage: start `npm run dev` then `node scripts/render-products.cjs [baseUrl]`.
 * Swap these for real photography later — the filenames are the contract.
 */
const path = require('path');
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright'))); }
const sharp = require('sharp');

const base = process.argv[2] || 'http://127.0.0.1:5173';
const out = path.join(__dirname, '..', 'public', 'img', 'products');
const variants = ['classic', 'espresso', 'noir', 'ruby', 'winter', 'mango', 'diwali', 'hazelnut'];
const SIZE = 1000;

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: SIZE, height: SIZE }, deviceScaleFactor: 1 });
  const shots = [];
  for (const v of variants) {
    shots.push({ name: v, q: `v=${v}&p=0&d=6.6&fy=-0.08&rot=0.5` });
    shots.push({ name: `${v}-cracked`, q: `v=${v}&p=0.56&d=8.2&fy=0.35&rot=0.5` });
  }
  shots.push({ name: 'classic-hero', q: 'v=classic&p=0&d=6.2&fy=-0.1&rot=0.9&puddle=1' });
  for (const s of shots) {
    await page.goto(`${base}/studio?${s.q}&size=${SIZE}`, { waitUntil: 'networkidle' });
    await page.waitForSelector('body[data-ready="1"]');
    await page.waitForTimeout(400);
    const buf = await page.locator('#studio').screenshot({ omitBackground: true });
    const trimmed = await sharp(buf).trim({ threshold: 2 }).toBuffer();
    const pad = async (w) =>
      sharp(trimmed).resize({ width: Math.round(w * 0.9), height: Math.round(w * 0.9), fit: 'inside' })
        .extend({ top: 40, bottom: 40, left: 40, right: 40, background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .resize({ width: w, height: w, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .webp({ quality: 82, alphaQuality: 90 });
    if (s.name === 'classic-hero') { await (await pad(900)).toFile(path.join(out, 'classic-hero.webp')); }
    else for (const w of [600, 900]) await (await pad(w)).toFile(path.join(out, `${s.name}-${w}.webp`));
    console.log('✓', s.name);
  }
  await browser.close();
})();
