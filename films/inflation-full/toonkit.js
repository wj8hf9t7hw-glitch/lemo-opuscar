// toonkit.js — cast, props and worlds for the «Inflation» films (Sci-Fi Sitcom Toon grammar), on styles/scifi-toon/demo/toon.js (MIT)
import { clamp, lerp, hash, vnoise, TAU } from '/core/lib.js';
import { g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, noodle, quad, dot, text, S, INK } from '/styles/scifi-toon/demo/toon.js';
import { eye, mouth, hand } from '/styles/scifi-toon/demo/chars.js';
export const seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
export const ss = x => x * x * (3 - 2 * x), eo = x => 1 - Math.pow(1 - x, 3), eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
export const backE = (x, s = 1.2) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
export const jit = (t, a, k = 0) => a ? [(hash(Math.floor(t * 12) * 3.1 + k) - .5) * 2 * a, (hash(Math.floor(t * 12) * 7.7 + k + 3) - .5) * 2 * a] : [0, 0];
export const on12 = t => Math.floor(t * 12) / 12;
export const blinkAt = (t, list) => list.some(b => t >= b && t < b + .1);
// ———— cast ————
export const CAST = {
  du:    { skin: '#f4c7a1', skinS: '#dba57e', top: '#8d99ae', topS: '#6b778d', hair: '#e63946', hairS: '#b52a35', head: [105, 100] },
  date:  { skin: '#c68e64', skinS: '#a26f4b', top: '#ffd23f', topS: '#deae1f', hair: '#3d348b', hairS: '#2b2466', head: [95, 108] },
  ben:   { skin: '#f6d5c0', skinS: '#ddb59b', top: '#457b9d', topS: '#2f5d7a', hair: '#7b2cbf', hairS: '#5a189a', head: [84, 124] },
  jimmy: { skin: '#e8b48a', skinS: '#c98f63', top: '#ff8a1f', topS: '#d96a0a', hair: '#5c3d2e', hairS: '#3e281d', head: [100, 108] },
};
// bust: origin at the bottom centre of the torso, y down. P: face (−1..1), look, lid, o, sm, brow (+ worried, − angry), jit, sweat, arms, t
export function bust(kind, x, y, s, P = {}) {
  const C = CAST[kind], t = P.t || 0, f = P.face || 0, [jx, jy] = jit(t, P.jit || 0, x);
  push(); translate(x + jx, y + jy); scale(s);
  const br = 1 + .01 * Math.sin(t * 2.2 + x);                    // breathing
  scale(1, br);
  if (kind === 'jimmy') shape(ell(f * 6, -292, 140, 78, 40), { fill: C.topS });   // hood behind the head
  // torso
  shape(spline([[-155, 6], [-158, -140], [-118, -232], [0, -256], [118, -232], [158, -140], [155, 6]]), {
    fill: C.top, shade: () => fillOnly(spline([[60, 10], [92, -150], [128, -226], [190, -200], [190, 20]]), C.topS, { boil: .4 }) });
  if (P.belly) shape(ell(0, -100, 150 * P.belly, 118 * P.belly, 44), { fill: C.top, shade: () => fillOnly(ell(60 * P.belly, -80, 70 * P.belly, 100 * P.belly, 24), C.topS, { boil: .4 }) });
  if (kind === 'jimmy') { stroke([[-26 + f * 8, -238], [-30 + f * 8, -158]], 6); stroke([[22 + f * 8, -238], [18 + f * 8, -164]], 6);
    shape(rr(-70, -120, 140, 70, 20), { fill: C.top, lw: 6 }); }   // pocket + strings
  if (kind === 'ben') { shape(arc(0, -232, 84, 46, .15, Math.PI - .15, 16).concat([[-80, -200], [80, -200]].reverse()), { fill: '#495057', lw: 6, closed: false }); }   // headphones round the neck
  shape(rect(-30, -282, 60, 46), { fill: C.skin });               // neck
  const hx = f * 14, [rx, ry] = C.head, hy = kind === 'ben' ? -385 : -365;
  // back hair (date: the shell and the bun)
  if (kind === 'date') { shape(ell(hx + 8, hy - 132, 60, 56, 30), { fill: C.hair, shade: () => fillOnly(ell(hx + 40, hy - 120, 40, 40, 20), C.hairS) });
    shape(ell(hx, hy - 8, rx + 22, ry + 16, 40), { fill: C.hair }); }
  shape(ell(hx, hy, rx, ry, 44), { fill: C.skin, shade: () => fillOnly(ell(hx + rx * .75, hy + 10, rx * .45, ry * 1.1, 24), C.skinS, { boil: .4 }) });
  shape(ell(hx - rx * .98 + (f < 0 ? 10 : 0), hy + 8, 18, 26, 16), { fill: C.skin });  // ear
  // hair on top
  if (kind === 'du') {      // cap, brim backwards
    shape([...arc(hx, hy - 52, rx + 6, 78, Math.PI, TAU, 22), [hx + rx + 6, hy - 40], [hx - rx - 6, hy - 40]], { fill: C.hair, shade: () => fillOnly(ell(hx + 70, hy - 80, 50, 60, 16), C.hairS) });
    shape(rr(hx - rx - 70, hy - 66, 92, 26, 12), { fill: C.hairS });
  } else if (kind === 'date') {
    shape([...arc(hx, hy - 40, rx + 8, 86, Math.PI, TAU, 22), [hx + rx + 8, hy - 18], [hx + 30, hy - 70], [hx - 40, hy - 64], [hx - rx - 8, hy - 18]], { fill: C.hair });
  } else if (kind === 'ben') {
    shape([...arc(hx, hy - 70, rx + 6, 84, Math.PI, TAU, 22), [hx + rx + 6, hy - 64], [hx - rx - 6, hy - 64]], { fill: C.hair, shade: () => fillOnly(ell(hx + 60, hy - 110, 40, 50, 14), C.hairS) });
    shape(rr(hx - rx - 12, hy - 92, 2 * rx + 24, 42, 14), { fill: C.hairS });
  } else {                  // jimmy: messy tufts
    const tuft = []; const n = 9;
    for (let i = 0; i <= n; i++) { const a = Math.PI + i / n * Math.PI, r = (i % 2 ? 1.18 : .98); tuft.push([hx + Math.cos(a) * (rx + 6) * r, hy - 30 + Math.sin(a) * (ry * .9) * r]); }
    tuft.push([hx + rx - 6, hy - 40], [hx - rx + 6, hy - 40]);
    shape(spline(tuft), { fill: C.hair, shade: () => fillOnly(ell(hx + 60, hy - 90, 40, 40, 14), C.hairS) });
  }
  // face
  const ex = hx + f * 16, ey = hy - 4 + (kind === 'ben' ? -10 : 0), bl = P.blink;
  eye(ex - 31, ey, 33, 41, { lid: bl ? .95 : (P.lid || 0), look: P.look || [0, 0], skin: C.skin, jitter: P.pjit ? (hash(Math.floor(t * 12)) - .5) * 5 : 0, lower: P.lower || 0 });
  eye(ex + 31, ey, 33, 41, { lid: bl ? .95 : (P.lid || 0), look: P.look || [0, 0], skin: C.skin, jitter: P.pjit ? (hash(Math.floor(t * 12) + 5) - .5) * 5 : 0, lower: P.lower || 0 });
  const b = P.brow || 0, by = ey - 58 - (P.lid || 0) * 8;
  stroke([[ex - 64, by + 4 - b * 4], [ex - 14, by - b * 14]], 7); stroke([[ex + 14, by - b * 14], [ex + 64, by + 4 - b * 4]], 7);
  stroke(arc(ex + 10 + f * 16, ey + 52, 14, 10, .2, Math.PI - .2, 8), 6);       // nose
  mouth(ex + f * 10, ey + 92, 62, { o: P.o || 0, sm: P.sm || 0, w: P.mw || 1, skew: P.skew || 0 });
  if (P.sweat) for (let i = 0; i < 2; i++) { const u = (t * .9 + i * .5) % 1; const sx = hx + rx * .8 + i * 18, sy = hy - 70 + u * 90;
    shape(spline([[sx, sy - 16], [sx + 9, sy + 4], [sx, sy + 12], [sx - 9, sy + 4]]), { fill: '#bfe9ff', lw: 5 }); }
  pop();
  // arms (in the bust's frame, drawn after so hands sit in front)
  push(); translate(x + jx, y + jy); scale(s);
  for (const A of P.arms || []) {
    shape(noodle(A.sh, A.h, A.bend || 0, 52, 40), { fill: C.top });
    if (A.prop) A.prop(A.h);
    hand(A.h[0], A.h[1], A.ang || 0, 26, C.skin, { fist: !!A.fist });
  }
  pop();
}

// ———— props ————
export function receipt(x, y, s, a = 0) {
  push(); translate(x, y); rotate(a); scale(s);
  shape([[-80, -120], [80, -120], [80, 100], [60, 116], [40, 100], [20, 116], [0, 100], [-20, 116], [-40, 100], [-60, 116], [-80, 100]], { fill: '#fffdf5' });
  for (let i = 0; i < 4; i++) stroke([[-56, -84 + i * 22], [lerp(10, 56, hash(i)), -84 + i * 22]], 4);
  text('38,50 €', 0, 56, { font: '700 44px Fredoka', fill: INK });
  pop();
}
export function wallet(h, open, t) {        // opened, empty: one sad coin-less flap
  push(); translate(h[0] + 10, h[1] - 40); rotate(-.08);
  shape(rr(-86, -48, 172, 96, 14), { fill: '#7f4f24', shade: () => fillOnly(rr(-86, 0, 172, 48, 14), '#5e3a1a') });
  shape(rr(-70, -40 - open * 30, 140, 50, 10), { fill: '#9c6644' });
  pop();
}
export function priceGun(h, t, glow) {      // a supermarket price-tag gun, the only thing that glows (cyan)
  push(); translate(h[0] + 8, h[1] - 10); rotate(-.15);
  shape(spline([[-40, -60], [120, -70], [150, -40], [120, -10], [20, -8], [6, 60], [-36, 64], [-30, 0]]), { fill: '#adb5bd', shade: () => fillOnly(rect(-40, -30, 200, 40), '#8a939b') });
  shape(rr(-28, -100, 120, 40, 8), { fill: '#f8f9fa' });                       // the label roll
  text('€', 30, -80, { font: '700 30px Fredoka', fill: INK });
  if (glow > 0) { fillOnly(ell(160, -40, 46 * glow, 46 * glow, 24), 'rgba(76,201,240,.22)', { boil: .6 }); shape(ell(156, -40, 14, 14, 14), { fill: '#4cc9f0', lw: 5 }); }
  pop();
}
export function portal(cx, cy, r, t, open) {
  if (open <= .001) return;
  const R = r * open;
  push(); translate(cx, cy); scale(.8, 1);
  fillOnly(ell(0, 0, R * 1.6, R * 1.5, 48), 'rgba(76,201,240,.14)', { boil: .6 });
  fillOnly(ell(0, 0, R * 1.3, R * 1.24, 48), 'rgba(76,201,240,.18)', { boil: .6 });
  const rim = []; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, k = 1 + .07 * (vnoise(i * 1.3 + t * 2) - .5) * 2 + (i % 2 ? .04 : -.02); rim.push([Math.cos(a) * R * k, Math.sin(a) * R * k]); }
  shape(spline(rim), { fill: '#3a86ff', lw: 9, shade: () => {
    fillOnly(ell(0, 0, R * .9, R * .9, 40), '#90e0ef', { boil: .3 });
    for (let k = 0; k < 6; k++) { const a1 = [], a2 = [];
      for (let j = 0; j <= 22; j++) { const u = j / 22, rr_ = R * (1 - u) * .95, a = k / 6 * TAU - u * 3.3 - t * 2.4; a1.push([Math.cos(a) * rr_, Math.sin(a) * rr_]); const b = a - .5 * (1 - u * .7); a2.push([Math.cos(b) * rr_, Math.sin(b) * rr_]); }
      fillOnly([...a1, ...a2.reverse()], k % 2 ? '#caf0f8' : '#0077b6', { boil: .4 }); }
    fillOnly(ell(0, 0, R * .26, R * .26, 20), '#ffffff', { boil: .5 }); } });
  for (let i = 0; i < 10; i++) { const a = hash(i) * TAU + t * (1.4 + hash(i + 3) * 2), d = R * (1.08 + .25 * ((t * .7 + hash(i + 8)) % 1)); dot(Math.cos(a) * d, Math.sin(a) * d, 5 + hash(i + 1) * 4, i % 3 ? '#90e0ef' : '#ffffff'); }
  pop();
}
export function creature(x, y, s, t, P = {}) {        // the cymbal creature: soft, a little gross, adorable; never speaks
  const gap = P.gap ?? 160, bob = P.bob || 0;
  push(); translate(x, y - bob); scale(s);
  for (const sd of [-1, 1]) shape(noodle([sd * 50, -20], [sd * 64, 40], sd * 8, 30, 26), { fill: '#ffcad4' });
  const body = []; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, k = 1 + .05 * Math.sin(a * 3 + t * 5); body.push([Math.cos(a) * 140 * k, -150 + Math.sin(a) * 135 * k]); }
  shape(spline(body), { fill: '#fff1d0', shade: () => { fillOnly(ell(70, -120, 80, 110, 20), '#f6d6a8', { boil: .4 }); for (let i = 0; i < 5; i++) dot(-60 + i * 30, -60 + (i % 2) * 18, 6, '#e9b97f'); } });
  eye(-40, -190, 36, 44, { look: P.look || [0, 0], skin: '#fff1d0' }); eye(40, -190, 36, 44, { look: P.look || [0, 0], skin: '#fff1d0' });
  mouth(0, -110, 60, { o: P.o || 0, sm: .6 });
  if (P.cym !== false) for (const sd of [-1, 1]) {
    const hx = sd * gap, hy = -70;
    shape(noodle([sd * 120, -110], [hx, hy], -sd * 24, 26, 22), { fill: '#ffcad4' });
    shape(ell(hx + sd * 16, hy, 20, 78, 24), { fill: '#ffbc42', shade: () => fillOnly(ell(hx + sd * 22, hy + 24, 10, 44, 12), '#e09f1f') });
    shape(ell(hx + sd * 2, hy, 10, 16, 10), { fill: '#e09f1f', lw: 5 });
  }
  pop();
}

// ———— worlds (one palette each; cyan belongs to the device alone) ————
export function bandsW(cols, y0, y1) { const n = cols.length; for (let i = 0; i < n; i++) fillOnly(rect(-2000, lerp(y0, y1, i / n), 5000, (y1 - y0) / n + 2), cols[i], { boil: 0 }); }
export function pizzeria(t) {
  bandsW(['#9e2a2b', '#ae3a34', '#bf4d3c'], -1200, 1250);
  shape(rr(110, 300, 320, 240, 10), { fill: '#f2e8cf' });   // a framed pizza on the wall
  shape(ell(270, 420, 92, 92, 30), { fill: '#e9a84c', shade: () => { fillOnly(ell(270, 420, 74, 74, 26), '#d62828', { boil: .3 }); for (let i = 0; i < 6; i++) dot(270 + Math.cos(i * 1.05 + .3) * 42, 420 + Math.sin(i * 1.05 + .3) * 42, 11, '#7f1d1d'); dot(270, 420, 11, '#7f1d1d'); } });
  for (let i = 0; i < 3; i++) stroke([[270, 420], [270 + Math.cos(i * 2.09) * 92, 420 + Math.sin(i * 2.09) * 92]], 5);
  shape(rr(-400, 700, 1880, 260, 30), { fill: '#386641', shade: () => fillOnly(rect(-400, 860, 1880, 120), '#2b4f32') });  // booth
  shape(rect(-400, 1240, 1880, 1000), { fill: '#f2e8cf', shade: () => { for (let i = 0; i < 12; i++) fillOnly(rect(-400 + i * 160, 1240, 80, 1000), '#e7d8b5', { boil: .2 }); } });  // table cloth
  shape(rr(500, 1110, 70, 150, 10), { fill: '#f8f9fa' }); fillOnly(ell(535, 1095, 14, 22 + 3 * Math.sin(t * 9), 12), '#ffb703');   // candle
}
export function hallway(t) {     // the suspiciously normal world: beige and brown
  bandsW(['#e6d5b8', '#ddc9a5', '#d6c7a1'], -1200, 1400);
  for (let i = -3; i < 9; i++) { const x = i * 190; shape(rect(x, 260, 180, 1100), { fill: '#8d6e4f', shade: () => fillOnly(rect(x + 120, 260, 60, 1100), '#76593e') });
    for (let k = 0; k < 4; k++) stroke([[x + 40, 360 + k * 26], [x + 140, 360 + k * 26]], 5); shape(rr(x + 140, 700, 18, 60, 6), { fill: '#d6c7a1', lw: 5 }); }
  shape(rect(-2000, 1360, 5000, 1200), { fill: '#b89f7b' });
}
export function inflationWorld(t) {
  bandsW(['#3a0ca3', '#560bad', '#7209b7', '#b5179e', '#f72585'], -1400, 2300);
  for (let i = 0; i < 9; i++) {          // price tags inflating like balloons
    const bx = 60 + (i * 137) % 980, rise = ((t * (.08 + hash(i) * .06) + hash(i + 5)) % 1), by = 1500 - rise * 1700, k = .8 + .5 * ss(rise) + .06 * Math.sin(t * 6 + i);
    stroke(quad([bx, by + 70 * k], [bx + 20 * Math.sin(t + i), by + 160], [bx - 10, by + 250]), 4);
    push(); translate(bx, by); scale(k); rotate(.2 * Math.sin(t * 1.3 + i));
    shape([[-60, -40], [40, -40], [70, 0], [40, 40], [-60, 40]], { fill: '#ffbc42', shade: () => fillOnly(rect(-60, 10, 140, 40), '#e09f1f') });
    shape(ell(44, 0, 9, 9, 10), { fill: '#b5179e', lw: 5 });
    text(['€', '38,50', '+28 %', '€€', '9,99', '4,20', '€', '%', '12,2'][i], -12, 2, { font: '700 30px Fredoka', fill: INK });
    pop();
  }
  shape(rect(-2000, 1500, 5000, 900), { fill: '#3a0ca3', shade: () => fillOnly(rect(-2000, 1500, 5000, 40), '#2d0880') });
}

