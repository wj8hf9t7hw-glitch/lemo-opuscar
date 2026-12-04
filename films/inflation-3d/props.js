// Props, all built from bricks. Nothing carries a real brand, logo or banknote design.
import * as THREE from 'three';
import { COL, BRICK, PLATE, brick, plate, tile, round, mesh, plastic, brickGeo, roundGeo, domeGeo, slopeGeo, ringGeo, coneGeo, printed, liveTile, at } from './bricks.js';

const G = () => new THREE.Group();

// —— the price-labelling gun: the only thing in the film that glows, and it glows cyan ——
export function makePriceGun() {
  const g = G();
  const grip = brick(1, 1.6, COL.dgray, { h: 2.0 }); grip.position.set(0, -1.6, 0); g.add(grip);
  const bodyB = brick(3.2, 1.6, COL.lgray); bodyB.position.set(.7, 0, 0); g.add(bodyB);
  const topB = plate(2.4, 1.6, COL.dgray); topB.position.set(.5, BRICK, 0); g.add(topB);
  const roll = mesh(roundGeo(.6, 1.0), COL.white); roll.rotation.x = Math.PI / 2; roll.position.set(-.3, BRICK + .8, .5); g.add(roll);
  const trig = tile(.5, .9, COL.black); trig.position.set(.2, -.9, .5); g.add(trig);
  const muzzle = mesh(roundGeo(.5, 1.0), COL.azure, { trans: true, emit: '#39e6ff', ei: 2.2, opacity: .85 });
  muzzle.rotation.z = -Math.PI / 2; muzzle.position.set(2.6, .55, 0); g.add(muzzle);
  const glow = new THREE.PointLight('#39e6ff', 0, 26, 2); glow.position.set(3.2, .55, 0); g.add(glow);
  g.userData.set = k => { muzzle.material.emissiveIntensity = .6 + 3.4 * k; muzzle.scale.setScalar(1 + .5 * k); glow.intensity = 90 * k; };
  g.userData.set(0);
  return g;
}

// —— the portal: a ring of translucent cyan round bricks, snapped together piece by piece ——
export function makePortal(R = 5, n = 16) {
  const g = G(); const parts = [];
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2;
    const p = round(.62, COL.azure, { trans: true, emit: '#39e6ff', ei: 1.6, opacity: .78, h: 1.3 });
    p.rotation.x = Math.PI / 2; g.add(p); parts.push([p, a]);
  }
  const disc = new THREE.Mesh(new THREE.CircleGeometry(R - .5, 36),
    new THREE.MeshBasicMaterial({ color: '#1ec8e6', transparent: true, opacity: .33, side: THREE.DoubleSide }));
  g.add(disc);
  const light = new THREE.PointLight('#39e6ff', 0, 60, 2); g.add(light);
  g.userData.set = (k, t) => {   // k 0..1 open
    parts.forEach(([p, a], i) => {
      const u = Math.max(0, Math.min(1, k * n - i * .5));
      const r = R * (0.25 + .75 * u);
      p.position.set(Math.cos(a + t * .5) * r, Math.sin(a + t * .5) * r, 0);
      p.scale.setScalar(u > 0 ? 1 : .001);
    });
    disc.scale.setScalar(Math.max(.001, k)); disc.material.opacity = .33 * k;
    light.intensity = 260 * k;
  };
  g.userData.set(0, 0);
  return g;
}

// —— table things ——
export const makeReceipt = () => printed('38,50 €', { w: 4.2, h: 2.6, px: 110, bg: '#f7f5ee', fg: '#1b2a34', font: 'Fredoka', weight: 700, thick: .2 });
export function makeWallet() {
  const g = G();
  const a = brick(3, 2.2, COL.brown, { h: .5 }); g.add(a);
  const flap = G(); flap.position.set(0, .5, -1.1); g.add(flap);
  const b = brick(3, 2.2, COL.brown, { h: .5 }); b.position.set(0, 0, -1.1); flap.add(b);
  g.userData.set = o => { flap.rotation.x = -o * 2.3; };
  g.userData.set(0); return g;
}
export function makeChips() {
  const g = G();
  const b = brick(1.2, .9, COL.red, { h: 2.0 }); g.add(b);
  const t2 = tile(1.0, .7, COL.yellow); t2.position.y = 1.0; t2.position.z = .5; t2.rotation.x = -Math.PI / 2; g.add(t2);
  const top = plate(1.2, .9, COL.dred); top.position.y = 2.0; g.add(top);
  return g;
}

// —— a neutral burger, no brand: it loses layers as it shrinks ——
export function makeBurger() {
  const g = G(), L = [];
  const add = (m, y) => { m.position.y = y; g.add(m); L.push(m); return m; };
  const bunB = add(mesh(coneGeo(2.6, 2.9, .7), COL.dtan), 0);
  const patty = add(mesh(coneGeo(2.9, 2.9, .55), '#6f4518'), .7);
  const cheese = add(mesh(coneGeo(3.1, 3.1, .22), COL.yellow), 1.25);
  const salad = add(mesh(coneGeo(3.0, 3.0, .3), '#7ab648'), 1.47);
  const patty2 = add(mesh(coneGeo(2.9, 2.9, .55), '#6f4518'), 1.77);
  const bunT = add(mesh(domeGeo(2.75), COL.dtan), 2.32);
  const seeds = [];
  for (let i = 0; i < 7; i++) { const s = mesh(roundGeo(.18, .16), COL.cream); const a = i / 7 * 6.28; s.position.set(Math.cos(a) * 1.3, 2.32 + Math.sqrt(Math.max(0, 1 - (1.3 / 2.75) ** 2)) * 2.75 - .1, Math.sin(a) * 1.3); g.add(s); seeds.push(s); }
  g.userData.set = k => {   // k 0 = big, 1 = mini
    const s = 1 - .62 * k;
    g.scale.setScalar(s);
    [cheese, salad, patty2].forEach(m => m.visible = k < .5);
    if (k >= .5) { patty.position.y = .7; bunT.position.y = 1.25; seeds.forEach((m, i) => { const a = i / 7 * 6.28; m.position.set(Math.cos(a) * 1.3, 1.25 + 2.3, Math.sin(a) * 1.3); }); }
    else { bunT.position.y = 2.32; seeds.forEach((m, i) => { const a = i / 7 * 6.28; m.position.set(Math.cos(a) * 1.3, 2.32 + 2.3, Math.sin(a) * 1.3); }); }
  };
  g.userData.set(0); return g;
}

// —— price tags: a small printed tile on a stud, the number redrawn as it rises ——
export function makePriceTag(w = 2.6, h = 1.5) {
  const t2 = liveTile(w, h, (c, W, H, val, hot) => {
    c.fillStyle = hot ? '#ffbc42' : '#ffe3a3'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#1b2a34'; c.lineWidth = Math.max(2, W * .025); c.strokeRect(c.lineWidth / 2, c.lineWidth / 2, W - c.lineWidth, H - c.lineWidth);
    c.fillStyle = '#1b2a34'; c.textAlign = 'center'; c.textBaseline = 'middle';
    let f = H * .58; c.font = `700 ${f}px Fredoka, sans-serif`;
    while (c.measureText(val).width > W * .82 && f > 8) { f -= 2; c.font = `700 ${f}px Fredoka, sans-serif`; }
    c.fillText(val, W / 2, H * .55);
  }, { thick: .25, edge: '#e09f1f' });
  return t2;
}

// —— the scoreboard: 2,8 % ——
export function makeScoreboard() {
  const g = G();
  const back = brick(16, 2, '#14213d', { h: 9 }); g.add(back);
  const screen = liveTile(14, 7, (c, W, H, val, sub) => {
    c.fillStyle = '#0b1428'; c.fillRect(0, 0, W, H);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#ffbc42'; c.font = `700 ${H * .14}px Fredoka, sans-serif`; c.fillText(sub, W / 2, H * .18);
    c.fillStyle = '#fff3d6'; c.font = `400 ${H * .56}px "Lilita One", sans-serif`; c.fillText(val, W / 2, H * .58);
  }, { thick: .3, edge: '#14213d', emit: '#ffffff', ei: .12 });
  screen.position.set(0, 4.6, 1.05); g.add(screen);
  for (const x of [-5.5, 5.5]) { const l = brick(1, 1, COL.dgray, { h: 5 }); l.position.set(x, -5, 0); g.add(l); }
  g.userData.update = (v, s) => screen.userData.update(v, s);
  return g;
}

// —— calendar block: the front tile swaps month ——
export function makeCalendar() {
  const g = G();
  const b = brick(5, 3, COL.white, { h: 5 }); g.add(b);
  const page = liveTile(4.4, 4.2, (c, W, H, m) => {
    c.fillStyle = '#f8f9fa'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#c91a09'; c.fillRect(0, 0, W, H * .3);
    c.fillStyle = '#1b2a34'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `400 ${H * .42}px "Lilita One", sans-serif`; c.fillText(m, W / 2, H * .63);
  }, { thick: .25, edge: '#dddddd' });
  page.position.set(0, 2.5, 1.6); g.add(page);
  g.userData.update = m => page.userData.update(m);
  return g;
}

// —— an invented 100 note: a green plate with a printed face; it can break in two ——
export function makeNote() {
  const g = G();
  const whole = printed('100', { w: 9, h: 4.4, px: 180, bg: '#95d5b2', fg: '#1b2a34', font: 'Fredoka', weight: 700, edge: '#74c69d', thick: .3 });
  g.add(whole);
  const halves = [-1, 1].map(s => {
    const h = printed('50', { w: 4.4, h: 4.4, px: 150, bg: '#95d5b2', fg: '#1b2a34', font: 'Fredoka', weight: 700, edge: '#74c69d', thick: .3 });
    h.position.x = s * 2.3; h.visible = false; g.add(h); return h;
  });
  g.userData.set = k => {   // 0 whole, 1 cut and pushed apart
    whole.visible = k <= 0;
    halves.forEach((h, i) => { h.visible = k > 0; h.position.x = (i ? 1 : -1) * (2.3 + k * 2.6); h.rotation.z = (i ? 1 : -1) * k * .12; });
  };
  g.userData.set(0); return g;
}
export function makeScissors() {
  const g = G();
  const blades = [-1, 1].map(s => {
    const b = G(); g.add(b);
    const bl = mesh(brickGeo(5.5, .5, .35, { tile: true }), COL.lgray); bl.position.set(2.7, 0, s * .22); b.add(bl);
    const hd = mesh(ringGeo(.85, .3), COL.red); hd.rotation.x = Math.PI / 2; hd.position.set(-1.5, 0, s * .22); b.add(hd);
    return b;
  });
  g.userData.set = o => { blades[0].rotation.z = o * .25; blades[1].rotation.z = -o * .25; };
  g.userData.set(0); return g;
}

// —— the hamster wheel: WIRTSCHAFT ——
export function makeWheel(R = 8) {
  const g = G();
  for (const z of [-1.6, 1.6]) { const r = mesh(ringGeo(R, .45), COL.lgray); r.rotation.x = Math.PI / 2; r.position.z = z; g.add(r); }
  const spin = G(); g.add(spin);
  for (let i = 0; i < 18; i++) {
    const a = i / 18 * Math.PI * 2;
    const b = brick(.7, 3.0, i % 3 === 0 ? COL.azure : COL.white, { h: .5 });
    b.position.set(Math.cos(a) * (R - .3), Math.sin(a) * (R - .3), 0); b.rotation.z = a + Math.PI / 2; b.rotation.x = Math.PI / 2;
    spin.add(b);
  }
  const frame = G(); g.add(frame);
  for (const s of [-1, 1]) { const l = brick(1, 1, COL.dgray, { h: R + 1 }); l.position.set(s * (R * .7), -(R + 1), 0); l.rotation.z = -s * .55; frame.add(l); }
  const base = plate(R * 2.4, 5, COL.dgray); base.position.y = -(R + 1); frame.add(base);
  g.userData.set = a => { spin.rotation.z = a; };
  return g;
}

// —— bench, clock, oven, pizza ——
export function makeBench() {
  const g = G();
  const seat = tile(12, 3.2, COL.brown); seat.position.y = 3; g.add(seat);
  const back = tile(12, .6, COL.brown); back.position.set(0, 4.6, -1.5); back.rotation.x = -.25; g.add(back);
  for (const x of [-5, 5]) { const l = brick(1, 3, COL.dgray, { h: 3 }); l.position.set(x, 0, 0); g.add(l); }
  return g;
}
export function makeClock() {
  const g = G();
  const face = mesh(roundGeo(2.4, .5, { tile: true }), COL.white); face.rotation.x = Math.PI / 2; g.add(face);
  const h1 = mesh(brickGeo(1.7, .25, .2, { tile: true }), COL.black); h1.position.set(0, 0, .35); g.add(h1);
  const h2 = mesh(brickGeo(1.1, .25, .2, { tile: true }), COL.red); h2.position.set(0, 0, .45); g.add(h2);
  g.userData.set = t => {
    h1.position.set(Math.cos(t * .5) * .85, Math.sin(t * .5) * .85, .35); h1.rotation.z = t * .5;
    h2.position.set(Math.cos(t * 2.2) * .55, Math.sin(t * 2.2) * .55, .45); h2.rotation.z = t * 2.2;
  };
  g.userData.set(0); return g;
}
export function makeOven() {
  const g = G();
  const box = brick(10, 8, COL.lgray, { h: 11 }); g.add(box);
  for (let i = 0; i < 4; i++) { const k = mesh(roundGeo(.4, .4), COL.dgray); k.rotation.x = Math.PI / 2; k.position.set(-3.3 + i * 2.2, 9.4, 4.1); g.add(k); }
  const door = G(); door.position.set(0, .6, 4.0); g.add(door);
  const d = brick(9, .6, COL.dgray, { h: 7 }); d.position.y = 0; door.add(d);
  const win = mesh(brickGeo(6.4, .3, 4.4, { tile: true }), '#2b2b33', { trans: false }); win.position.set(0, 1.4, .45); door.add(win);
  const handle = mesh(roundGeo(.3, 8), COL.lgray); handle.rotation.z = Math.PI / 2; handle.position.set(0, 6.4, .6); door.add(handle);
  const glow = new THREE.PointLight('#ff9d3c', 0, 30, 2); glow.position.set(0, 4, 2); g.add(glow);
  g.userData.set = o => { door.rotation.x = o * 1.5; glow.intensity = o * 50; };
  g.userData.set(0); return g;
}
export function makePizza() {
  const g = G();
  const base = mesh(coneGeo(3.0, 3.1, .3), COL.dtan); g.add(base);
  const sauce = mesh(coneGeo(2.6, 2.6, .12), '#c0392b'); sauce.position.y = .3; g.add(sauce);
  for (let i = 0; i < 7; i++) { const s = mesh(roundGeo(.32, .14, { tile: true }), '#e05252'); const a = i / 7 * 6.28; s.position.set(Math.cos(a) * 1.5, .42, Math.sin(a) * 1.5); g.add(s); }
  return g;
}

// —— a sign: a printed tile standing on two 1×1 bricks, it drops in and wobbles ——
export function makeSign(text, o = {}) {
  const g = G();
  const w = o.w ?? Math.max(6, text.length * 1.25), h = o.h ?? 3.0;
  const p = printed(text, { w, h, bg: o.bg ?? '#fff3d6', fg: o.fg ?? '#1b2a34', px: o.px ?? 150, font: o.font ?? 'Lilita One', weight: o.weight ?? 400, edge: o.edge ?? '#e4d9b8', thick: .3, sub: o.sub, subpx: o.subpx });
  p.position.y = h / 2 + (o.legs === false ? 0 : 1.8); g.add(p);
  if (o.legs !== false) for (const x of [-w / 3, w / 3]) { const l = brick(1, 1, o.legCol ?? COL.dgray, { h: 1.8 }); l.position.set(x, .9, -.1); g.add(l); }
  g.userData.w = w; g.userData.h = h;
  return g;
}

// —— a brick CRT monitor with a live screen ——
export function makeMonitor() {
  const g = G();
  const shell = brick(16, 11, COL.tan, { h: 13 }); g.add(shell);
  const screen = liveTile(12.6, 8.4, (c, W, H, l1, l2, cur) => {
    c.fillStyle = '#0d1a2b'; c.fillRect(0, 0, W, H);
    c.textAlign = 'left'; c.textBaseline = 'middle';
    c.font = `700 ${H * .13}px "DejaVu Sans Mono", ui-monospace, monospace, monospace`;
    c.fillStyle = '#ffbc42'; c.fillText(l1, W * .07, H * .36);
    c.fillStyle = '#fff3d6'; c.font = `700 ${H * .16}px "DejaVu Sans Mono", ui-monospace, monospace, monospace`;
    c.fillText(l2 + (cur ? '█' : ''), W * .07, H * .62);
    c.globalAlpha = .14; c.fillStyle = '#000';
    for (let y = 0; y < H; y += 6) c.fillRect(0, y, W, 3);
    c.globalAlpha = 1;
  }, { thick: .4, edge: '#0d1a2b', emit: '#ffffff', ei: .5, cw: 1280, ch: 850 });
  screen.position.set(0, 7, 5.6); g.add(screen);
  const foot = brick(8, 6, COL.tan, { h: 1.2 }); foot.position.set(0, -1.2, 0); g.add(foot);
  g.userData.update = (a, b, c) => screen.userData.update(a, b, c);
  return g;
}

// —— a thought bubble made of white round bricks with a printed tile ——
export function makeBubble(text) {
  const g = G();
  const p = printed(text, { w: 11, h: 3.2, px: 120, bg: '#fff8ec', fg: '#1b2a34', font: 'Lilita One', edge: '#e8e0d0', thick: .3 });
  g.add(p);
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; const r = round(.62, COL.white, { h: .5 }); r.rotation.x = Math.PI / 2; r.position.set(Math.cos(a) * 5.9, Math.sin(a) * 2.1, -.1); g.add(r); }
  for (let i = 0; i < 3; i++) { const r = round(.26 + i * .1, COL.white, { h: .4 }); r.rotation.x = Math.PI / 2; r.position.set(-4.6 - i * .9, -2.3 - i * 1.1, -.1); g.add(r); }
  return g;
}

// —— a red arrow from bricks (up or down) ——
export function makeArrow(col = COL.red) {
  const g = G();
  const stem = brick(1.2, 1.2, col, { h: 3 }); g.add(stem);
  const head = mesh(coneGeo(.05, 1.6, 1.8), col); head.position.y = 3; g.add(head);
  return g;
}
