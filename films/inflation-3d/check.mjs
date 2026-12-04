// Check every on-screen text at the times it matters: fully in frame, clear of the bottom quarter.
// node films/inflation-3d/check.mjs [t ...]   (from the library root)
import { openDemo, closeServer } from '../../core/render/page.mjs';
const W = 1080, H = 1920, SAFE = H * .75;
const times = process.argv.slice(2).map(Number);
const { browser, page } = await openDemo('films/inflation-3d', { w: W, h: H, gl: false });
const rows = await page.evaluate(ts => ts.map(t => ({ t, texts: window.TEXTS(t) })), times);
let bad = 0;
for (const { t, texts } of rows) {
  for (const e of texts) {
    const flags = [];
    if (e.x0 < 8 || e.x1 > W - 8 || e.y0 < 8 || e.y1 > H - 8) flags.push('OUT OF FRAME');
    if (e.y1 > SAFE) flags.push('IN BOTTOM QUARTER');
    if (flags.length) bad++;
    console.log(`${t.toFixed(2).padStart(6)}  ${e.id.padEnd(12)} ${('"' + e.text + '"').padEnd(30)} x ${e.x0.toFixed(0).padStart(5)}..${e.x1.toFixed(0).padStart(5)}  y ${e.y0.toFixed(0).padStart(5)}..${e.y1.toFixed(0).padStart(5)} ${e.pass ? '(pass)' : ''} ${flags.join(' ')}`);
  }
  if (!texts.length) console.log(`${t.toFixed(2).padStart(6)}  —`);
}
console.log(bad ? `\n${bad} problem(s)` : '\nall texts fit');
await browser.close(); closeServer();
