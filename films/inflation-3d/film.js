// «Jimmy erklärt: Inflation, Teil 1» — 3D-Fassung im Stil Brick Toy (styles/brick-toy).
// 1080×1920, 30 fps, 98,6 s. Ton: voice/stimme_v4.wav (unverändert). Keine eingebrannten Untertitel.
// Figuren und Steine steppen auf 12 fps, die Kamera läuft auf Einsern.
import * as THREE from 'three';
import { clamp, lerp, seg, ss, eo, eio, ei, back, hash, TAU } from '/core/lib.js';
import { makePost3D } from './post3d.js';
import { COL, BRICK, PLATE, brick, plate, tile, round, mesh, plastic, brickGeo, roundGeo, printed, liveTile } from './bricks.js';
import { buildSet, makeSets, SPOT, TOP, M } from './sets.js';
import { makeFigure, makeCreature, walkPose, NECK, HEAD_H } from './figures.js';
import * as PR from './props.js';

const W = 1080, H = 1920, DUR = 98.6;
window.DUR = DUR;

await document.fonts.load('700 100px Fredoka');
await document.fonts.load('400 100px "Lilita One"');
await document.fonts.ready;

const renderer = new THREE.WebGLRenderer({ antialias: false });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NoToneMapping;          // the grade pass does Neutral itself
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(36, W / H, .5, 2000);
const post = makePost3D(renderer, scene, camera, W, H, { ssaa: 2, ao: true, aoRadius: 3.0, aoThickness: 3, aoAmt: .85, aoSamples: 12 });
post.grade.contrast.value = .12; post.grade.sat.value = 1.05; post.grade.warm.value = -.22; post.grade.amt.value = .30; post.grade.bloom.value = .13;
post.exposure = 1.45;

const set = await buildSet(scene);
const S = makeSets(scene);
S.pizzeriaTable.position.z = 5;

// —— the cast ——
const jimmy = makeFigure({ shirt: COL.orange, trousers: '#8a4a12', skin: COL.skin, hat: 'hood', hatCol: COL.orange, hair: 1, hairCol: '#5c3d2e' });
const du    = makeFigure({ shirt: COL.lgray, trousers: '#36414a', skin: COL.skin, hat: 'cap', hatCol: COL.red });
const ben   = makeFigure({ shirt: COL.blue,  trousers: '#36414a', skin: '#d9a877', hat: 'beanie', hatCol: COL.lilac });
const date  = makeFigure({ shirt: COL.yellow, trousers: '#36414a', skin: '#e8c49a', hat: 'bun', hatCol: '#1b3a6b' });
const beast = makeCreature(); beast.root.scale.setScalar(1.45);
const CAST = [jimmy, du, ben, date];
CAST.forEach(f => scene.add(f.root)); scene.add(beast.root);

// —— props ——
const gun = PR.makePriceGun(); jimmy.arms[1].hand.add(gun); gun.position.set(.6, -.4, .9); gun.rotation.set(0, 0, .25);
const portal = PR.makePortal(5, 16); scene.add(portal);
const receipt = PR.makeReceipt(); scene.add(receipt);
const wallet = PR.makeWallet(); du.arms[1].hand.add(wallet); wallet.position.set(.3, -1.2, 1.1); wallet.rotation.set(-.5, 0, 0);
const chips = [0, 1, 2, 3, 4].map(() => { const c = PR.makeChips(); scene.add(c); return c; });
const burger = PR.makeBurger(); scene.add(burger);
const board = PR.makeScoreboard(); scene.add(board);
const cal = PR.makeCalendar(); scene.add(cal);
const note = PR.makeNote(); scene.add(note);
const shears = PR.makeScissors(); scene.add(shears);
const wheel = PR.makeWheel(8); scene.add(wheel);
const bench = PR.makeBench(); scene.add(bench);
const clk = PR.makeClock(); scene.add(clk);
const oven = PR.makeOven(); scene.add(oven);
const pizza = PR.makePizza(); scene.add(pizza);
const monitor = PR.makeMonitor(); scene.add(monitor);
const bubble = PR.makeBubble('Morgen billiger?'); scene.add(bubble);
const arrowDn = PR.makeArrow('#4a5157'); scene.add(arrowDn);
const bagStack = [0, 1, 2, 3].map(i => { const b = brick(2.4, 1.6, i % 2 ? COL.mgreen : COL.white, { h: 1.2 }); scene.add(b); return b; });
const PROPS = [portal, receipt, ...chips, burger, board, cal, note, shears, wheel, bench, clk, oven, pizza, monitor, bubble, arrowDn, ...bagStack];

// —— signs: printed tiles on brick legs ——
const SIGNS = {};
function sign(key, text, o = {}) { const g = PR.makeSign(text, o); g.visible = false; scene.add(g); SIGNS[key] = g; return g; }
sign('inflation', 'INFLATION', { w: 11.5, h: 3.4, px: 190, bg: '#fff3d6', edge: '#f72585', legs: false });
sign('teil1', 'TEIL 1', { w: 5.2, h: 1.9, px: 110, bg: '#ffbc42', edge: '#3a0ca3', legs: false });
sign('mehrgeld', 'MEHR GELD', { w: 10, h: 2.9, px: 160, bg: '#95d5b2', edge: '#4f9e78', legs: false });
sign('gleich', 'GLEICHE WAREN', { w: 11.5, h: 2.6, px: 120, bg: '#fff3d6', edge: '#e4d9b8', legs: false });
sign('teurer', 'TEURER', { w: 9.5, h: 3.2, px: 190, bg: '#fff3d6', edge: '#e63946', legs: false });
sign('frueher', 'FRÜHER', { w: 8.5, h: 2.8, px: 165, bg: '#ffd60a', edge: '#c9a800', legs: false });
sign('heute', 'HEUTE', { w: 7.5, h: 2.8, px: 165, bg: '#ff8fb8', edge: '#d0608a', legs: false });
sign('klingt', 'KLINGT NACH WENIG?', { w: 13, h: 2.5, px: 105, bg: '#fff3d6', edge: '#e4d9b8', legs: false });
sign('halb', 'NUR NOCH HALB', { w: 12, h: 2.8, px: 135, bg: '#fff3d6', edge: '#e63946', legs: false });
sign('ezb', 'EZB-ZIEL: 2 %', { w: 11, h: 2.7, px: 140, bg: '#fff3d6', edge: '#e4d9b8', legs: false });
sign('frage', '?', { w: 2.6, h: 3.0, px: 190, bg: '#fff3d6', edge: '#e4d9b8', legs: false });
sign('konjunktur', 'KONJUNKTUR', { w: 12, h: 3.0, px: 165, bg: '#ffbc42', edge: '#c98f10', legs: false });
sign('wirtschaft', 'WIRTSCHAFT', { w: 11.5, h: 2.9, px: 160, bg: '#c5e1a5', edge: '#8fae72', legs: false });
sign('morgen', 'MORGEN TEURER', { w: 11, h: 2.3, px: 110, bg: '#ff8fb8', edge: '#d0608a', legs: false });
sign('kaufen', 'HEUTE KAUFEN!', { w: 12, h: 3.0, px: 155, bg: '#fff3d6', edge: '#7cb342', legs: false });
sign('warten', 'WARTEN …', { w: 9.5, h: 2.8, px: 150, bg: '#f1f3f5', edge: '#9aa1a8', legs: false });
sign('tkpizza', 'TK-PIZZA', { w: 9, h: 2.8, px: 160, bg: '#ffbc42', edge: '#c98f10', legs: false });
sign('jimmy', 'JIMMY ERKLÄRT', { w: 12.5, h: 3.0, px: 150, bg: '#ffbc42', edge: '#3a0ca3', legs: false });
sign('abo', '+ ABO', { w: 6.5, h: 2.6, px: 150, bg: '#ff5fa2', edge: '#b02e68', legs: false });
sign('destatis', 'Quelle: Destatis, Okt. 2026', { w: 12, h: 1.5, px: 62, bg: '#e9ecef', fg: '#495057', font: 'Fredoka', weight: 600, edge: '#ced4da', legs: false });

// "2 % = 0 %?" with the = struck through, because the subset face has no ≠
const neq = liveTile(11, 3.0, (c, CW, CH) => {
  c.fillStyle = '#fff3d6'; c.fillRect(0, 0, CW, CH);
  c.fillStyle = '#1b2a34'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `400 ${CH * .58}px "Lilita One", sans-serif`;
  c.fillText('2 %  =  0 %?', CW / 2, CH * .54);
  c.strokeStyle = '#1b2a34'; c.lineWidth = CH * .06; c.lineCap = 'round';
  c.beginPath(); c.moveTo(CW * .455, CH * .76); c.lineTo(CW * .545, CH * .30); c.stroke();
}, { thick: .3, edge: '#e4d9b8' });
neq.visible = false; scene.add(neq); SIGNS.neq = { visible: false, userData: {}, position: neq.position, scale: neq.scale, rotation: neq.rotation, _m: neq, isProxy: true };

// counters: a printed tile whose number is redrawn
function counter(w, h, o = {}) {
  const t2 = liveTile(w, h, (c, CW, CH, v) => {
    c.fillStyle = o.bg || '#d8f3dc'; c.fillRect(0, 0, CW, CH);
    c.fillStyle = o.fg || '#1b2a34'; c.textAlign = 'center'; c.textBaseline = 'middle';
    let f = CH * .62; c.font = `400 ${f}px "Lilita One", sans-serif`;
    while (c.measureText(v).width > CW * .86 && f > 10) { f -= 3; c.font = `400 ${f}px "Lilita One", sans-serif`; }
    c.fillText(v, CW / 2, CH * .54);
  }, { thick: .3, edge: o.edge || '#9fc9ae' });
  t2.visible = false; scene.add(t2); return t2;
}
const cYear = counter(9, 3.2, { bg: '#d8f3dc', edge: '#74c69d' });
const cJahre = counter(11, 3.0, { bg: '#d8f3dc', edge: '#74c69d' });
const cChips = counter(4.6, 3.0, { bg: '#fff3d6', edge: '#e63946' });

// —— lip sync from the recorded voice ——
const ENVJ = await (await fetch('env.json')).json();
const envAt = t => { const i = Math.floor(t * 24); return i >= 0 && i < ENVJ.length ? ENVJ[i] : 0; };
const q12 = t => Math.floor(t * 12 + 1e-6) / 12;          // stop-motion clock: bricks and figures step on it
let REAL = 0;
const talk = () => clamp(envAt(q12(REAL)) * 1.15, 0, 1);
const pop12 = (t, t0) => { const u = q12(t) - t0; return u <= 0 ? 0 : u < .17 ? lerp(0, 1.22, u / .17) : u < .34 ? lerp(1.22, 1, (u - .17) / .17) : 1; };
const blinkAt = (t, list) => list.some(x => t >= x && t < x + .12);

// —— camera ——
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const TMP = new THREE.Vector3();
function shot(o) {
  const fov = o.fov ?? 26, d = o.d ?? (o.wide / (2 * Math.tan(fov * Math.PI / 360) * (W / H))), at = o.at, yaw = o.yaw ?? 0, pitch = o.pitch ?? .14, lift = o.lift ?? .10;
  camera.fov = fov; camera.updateProjectionMatrix();
  const cx = at[0] + d * Math.sin(yaw) * Math.cos(pitch), cy = at[1] + d * Math.sin(pitch), cz = at[2] + d * Math.cos(yaw) * Math.cos(pitch);
  const sh = o.shake || 0;
  camera.position.set(cx + (hash(REAL * 97) - .5) * sh, cy + (hash(REAL * 131 + 7) - .5) * sh, cz + (hash(REAL * 53 + 3) - .5) * sh);
  const fh = 2 * d * Math.tan(fov * Math.PI / 360);
  camera.lookAt(at[0], at[1] - lift * fh, at[2]);
  if (o.roll) camera.rotateZ(o.roll);
  const f = o.focus ? camera.position.distanceTo(V(...o.focus)) : d;
  post.focus = f;
  post.aper = o.aper ?? clamp(26 * f, 300, 950);
  post.maxCoc = o.coc ?? 13;
  // the key light follows the set being shot, so the shadow frustum stays tight and crisp
  const sp = o.lightAt || at;
  set.key.position.set(sp[0] - 40, 90, sp[2] + 60); set.key.target.position.set(sp[0], 4, sp[2]); set.key.target.updateMatrixWorld();
}
const inSet = (n, x, y, z) => [SPOT[n][0] + x, y, SPOT[n][1] + z];

// —— on-screen text bookkeeping (window.TEXTS + the sign pop) ——
let TEXTLIST = [];
function showSign(key, text, pos, t, t0, t1, o = {}) {
  const g = SIGNS[key].isProxy ? SIGNS[key]._m : SIGNS[key];
  if (t < t0 || t > t1) { g.visible = false; return; }
  g.visible = true;
  const k = pop12(t, t0) * (o.scale ?? 1);
  if (k < .02) { g.visible = false; return; }
  g.position.set(pos[0], pos[1], pos[2]);
  g.scale.setScalar(Math.max(.001, k));
  g.rotation.set(0, o.ry ?? 0, o.rz ?? -.02);
  TEXTLIST.push({ id: key, text, obj: g, w: o.w ?? (g.userData.w || 10) * k, h: o.h ?? (g.userData.h || 3) * k, pass: o.pass });
}
function showCounter(obj, id, val, pos, s = 1, ry = 0) {
  obj.visible = true; obj.userData.update(val); obj.position.set(pos[0], pos[1], pos[2]);
  obj.scale.setScalar(s); obj.rotation.set(0, ry, -.02);
  TEXTLIST.push({ id, text: val, obj, w: obj.userData.w * s, h: obj.userData.h * s });
}

// —— sound events ——
const EV = []; const ev = (t, type, o = {}) => EV.push({ t: +t.toFixed(3), type, ...o });
ev(0, 'cue'); ev(1.30, 'panic'); ev(1.55, 'clack');
ev(3.05, 'cut'); ev(4.20, 'point');
ev(5.04, 'cut'); ev(6.05, 'blip');
ev(7.10, 'cut'); ev(9.40, 'aim'); ev(9.65, 'portal');
ev(10.98, 'rush'); ev(11.54, 'swirl'); ev(12.32, 'land');
ev(13.00, 'cut'); ev(13.04, 'squish');
ev(15.22, 'cut'); [15.51, 15.87, 16.24, 16.60, 16.96].forEach(x => ev(x, 'clash'));
ev(17.38, 'cut'); ev(18.89, 'title'); ev(19.04, 'pop');
ev(19.84, 'cut'); ev(20.19, 'type', { d: .95 }); ev(23.43, 'type', { d: .55 }); ev(23.66, 'inflate');
ev(24.27, 'cut'); for (let i = 0; i < 5; i++) ev(24.62 + i * .5, 'crunch', { i });
ev(27.61, 'cut'); ev(29.17, 'pop'); for (let i = 0; i < 14; i++) ev(29.17 + i * .18, 'tick', { i });
ev(30.32, 'pop'); ev(32.07, 'stinger');
ev(33.76, 'cut'); ev(34.26, 'up'); for (let i = 0; i < 8; i++) ev(37.05 + i * .13, 'up', { i }); ev(38.46, 'flip');
ev(39.22, 'cut'); ev(42.55, 'pop'); ev(47.03, 'shrink'); ev(47.45, 'sad'); ev(47.86, 'cut');
ev(48.71, 'cut'); ev(52.05, 'roll', { d: 1.3 }); ev(53.35, 'stinger');
ev(55.58, 'cut'); ev(55.90, 'pop'); ev(56.46, 'cut');
ev(57.57, 'cut'); ev(60.15, 'roll', { d: 1.85 }); ev(62.21, 'snip'); ev(62.92, 'stinger');
ev(63.92, 'cut'); ev(64.24, 'pop'); ev(67.04, 'roll', { d: 1.2 });
ev(69.12, 'cut'); ev(69.77, 'pop'); ev(71.41, 'pop'); ev(73.52, 'shrug'); ev(75.44, 'stinger');
ev(77.58, 'cut'); ev(77.77, 'pop'); ev(81.01, 'run', { d: 1.9 }); ev(83.17, 'stinger');
ev(84.40, 'cut'); ev(84.61, 'down'); ev(85.98, 'pop');
ev(86.98, 'cut'); ev(87.09, 'pop'); ev(88.00, 'flap'); ev(88.23, 'swish'); ev(90.05, 'flap'); ev(91.08, 'pop');
ev(94.50, 'sad'); ev(95.02, 'cut'); ev(95.12, 'title'); ev(95.87, 'stamp');
EV.sort((a, b) => a.t - b.t);
window.EV = EV;

// —— the timeline ——
const SC = [];
const sc = (t0, sets, fn) => SC.push({ t0, sets, fn });
const hideAll = () => {
  for (const k of ['pizzeria', 'hallway', 'world', 'study', 'kiosk', 'grill', 'numbers', 'park', 'grey', 'kitchen']) S[k].visible = false;
  CAST.forEach(f => f.root.visible = false); beast.root.visible = false;
  PROPS.forEach(p => p.visible = false); gun.visible = false; wallet.visible = false;
  for (const k in SIGNS) { const g = SIGNS[k].isProxy ? SIGNS[k]._m : SIGNS[k]; g.visible = false; }
  cYear.visible = cJahre.visible = cChips.visible = false;
};
const show = f => { f.root.visible = true; return f; };

// A · 0.00 the date
sc(0, ['pizzeria'], t => {
  const u = seg(t, 0, 3.05), panic = seg(t, 1.30, 1.62), qt = q12(t);
  show(du); show(date);
  du.pose({ ...inSetP('pizzeria', -3.9, TOP, -3), ry: .42, t: qt,
    lid: .2, brow: panic, look: panic ? .1 : .35, nod: panic ? .12 : 0,
    open: .22 * panic, smile: -.5 * panic, blink: blinkAt(qt, [.55]), sweat: panic > .5,
    armR: [-1.15 - .25 * panic, .35], armL: [-.3, .12], sway: panic ? Math.sin(qt * 40) * .06 : 0 });
  wallet.visible = true; wallet.userData.set(.35 + .65 * panic);
  date.pose({ ...inSetP('pizzeria', 3.9, TOP, -3), ry: -.42, t: qt,
    lid: .3 + .2 * panic, look: -.3, smile: -.35 * panic, blink: blinkAt(qt, [.9, 2.4]), armL: [-.5, .2], armR: [-.45, .18] });
  receipt.visible = true; receipt.position.set(...inSet('pizzeria', -.3, TOP + 5.3, 3.4)); receipt.rotation.set(-Math.PI / 2 + .25, .14, 0);
  shot({ at: inSet('pizzeria', 0, 6.9, -2), wide: lerp(12.6, 11.4, eio(u)), pitch: .20, lift: .10,
    focus: inSet('pizzeria', -4.2, 6.6, -3), lightAt: inSet('pizzeria', 0, 0, 0) });
});
// B · 3.05 the corridor, the accusation
sc(3.05, ['hallway'], t => {
  const lt = t - 3.05, qt = q12(t), point = back(seg(lt, 1.15, 1.45), .9);
  show(du); show(ben);
  du.pose({ ...inSetP('hallway', lerp(-10, -3.6, eo(seg(lt, 0, .5))), TOP, 1), ry: .55, t: qt,
    brow: -.8, look: .35, open: .35 * seg(lt, 1.15, 1.3), smile: -.4,
    armR: [lerp(-.3, -1.65, point), lerp(.1, .55, point)], armL: [-.2, .1], blink: blinkAt(qt, [3.9]) });
  ben.pose({ ...inSetP('hallway', 4.1, TOP, -1.5), ry: -.42, t: qt,
    lid: .55, look: -.25, open: .1, armL: [-.35, .12], armR: [-.3, .1], blink: blinkAt(qt, [4.6]) });
  shot({ at: inSet('hallway', 0, 7.0, 0), wide: 12.6, pitch: .13, lift: .10,
    focus: inSet('hallway', 0, 6.5, 0), lightAt: inSet('hallway', 0, 0, 0) });
});
// C · 5.04 Ben, deadpan, one eye twitch
sc(5.04, ['hallway'], t => {
  const lt = t - 5.04, qt = q12(t), tw = lt > .95 && lt < 1.18;
  show(ben);
  ben.pose({ ...inSetP('hallway', 4.1, TOP, -1.5), ry: -.18, t: qt,
    lid: tw ? .25 : .62, look: lt > .6 ? -.03 : -.3, open: lt < .6 ? .1 : 0, brow: tw ? .3 : 0,
    armL: [-.3, .1], armR: [-.3, .1] });
  shot({ at: inSet('hallway', 4.1, 6.7, -1.5), wide: lerp(6.4, 5.8, seg(lt, 0, 2)), yaw: -.18, pitch: .04, lift: .05,
    focus: inSet('hallway', 4.1, 6.7, -0.6), lightAt: inSet('hallway', 0, 0, 0) });
});
// D · 7.10 Jimmy and the price gun: a portal
sc(7.10, ['hallway'], t => {
  const lt = t - 7.10, qt = q12(t), aim = ss(seg(lt, 2.1, 2.42)), open = lt > 2.55 ? clamp(back(seg(lt, 2.55, 3.1), .4)) : 0;
  show(jimmy);
  jimmy.pose({ ...inSetP('hallway', -3.6, TOP, 2), ry: .34, t: qt,
    lid: .42, look: lt > 2.5 ? .55 : .1, open: talk(), smile: .12, blink: blinkAt(qt, [8.3, 10.2]),
    armR: [lerp(-.25, -1.55, aim), lerp(.1, .5, aim)], armL: [-.25, .1] });
  gun.visible = true; gun.userData.set(aim * (lt < 2.6 ? 1 : .55) + (open > 0 ? .25 : 0));
  portal.visible = true; portal.position.set(...inSet('hallway', 4.6, 11.6, -4)); portal.userData.set(open, t);
  shot({ at: inSet('hallway', 0, 8.2, 0), wide: 14.5, pitch: .05, lift: .09,
    focus: inSet('hallway', -3.6, 6.5, 2), lightAt: inSet('hallway', 0, 0, 0) });
});
// E · 10.98 rush into the portal, swirl, landing
sc(10.98, ['hallway', 'world'], t => {
  const lt = t - 10.98, qt = q12(t);
  if (lt < .56) {   // rush at the ring
    S.world.visible = false;
    show(jimmy); jimmy.pose({ ...inSetP('hallway', -3.6, TOP, 2), ry: .34, t: qt, lid: .42, look: .55, open: talk(), armR: [-1.55, .5], armL: [-.25, .1] });
    gun.visible = true; gun.userData.set(.6);
    portal.visible = true; portal.position.set(...inSet('hallway', 4.6, 11.6, -4)); portal.userData.set(1, t);
    const u = eio(seg(lt, 0, .56));
    shot({ at: inSet('hallway', 4.6, 11.6, -4), wide: lerp(14.5, 3.4, u), pitch: .05, lift: 0,
      focus: inSet('hallway', 4.6, 11.6, -4), aper: 300, lightAt: inSet('hallway', 0, 0, 0) });
    return;
  }
  S.hallway.visible = false;
  S.world.userData.float(t);
  const land = 12.32, fall = seg(t, 11.62, land);
  const sq = t > land ? Math.exp(-(t - land) * 7) * Math.cos((t - land) * 22) : 0;
  show(du);
  du.pose({ ...inSetP('world', 0, TOP + lerp(26, 0, eo(fall)), 0), ry: .1, t: qt,
    brow: 1, look: 0, nod: -.15, open: fall < 1 ? .85 : .45, smile: -.3, lid: 0,
    armR: [-2.2, .7], armL: [-2.2, .7], bob: 0, tiltB: .1 * Math.sin(qt * 9) * (fall < 1 ? 1 : 0) });
  du.body.scale.set(1 - .2 * sq, 1 + .25 * sq, 1 - .2 * sq);
  const spin = lt < .95 ? (1 - seg(lt, .56, .95)) * 1.4 : 0;
  shot({ at: inSet('world', 0, 8.5, 0), wide: lerp(8, 15.5, eo(seg(lt, .56, 1.1))), pitch: .14, lift: .10,
    roll: spin, shake: t > land && t < land + .3 ? 1.2 : 0,
    focus: inSet('world', 0, 7, 0), lightAt: inSet('world', 0, 0, 0) });
});
// F1 · 13.00 the cymbal creature comes in
sc(13.00, ['world'], t => {
  const lt = t - 13.00, qt = q12(t);
  S.world.userData.float(t);
  show(du);
  du.pose({ ...inSetP('world', -4.5, TOP, 1), ry: .5, t: qt, brow: 1, look: .5, open: .2, smile: -.5, sweat: true,
    armR: [-.5, .3], armL: [-.4, .25], blink: blinkAt(qt, [13.8]) });
  beast.root.visible = true;
  const walk = eo(seg(lt, 0, .95));
  beast.pose({ x: SPOT.world[0] + lerp(15, 4.6, walk), y: TOP + .5, z: SPOT.world[1] - .5, ry: -.45,
    bob: Math.abs(Math.sin(qt * 11)) * (lt < .95 ? .55 : .12), gap: .9 + .25 * Math.sin(qt * 7), open: .3, rock: .08 * Math.sin(qt * 11) });
  shot({ at: inSet('world', 0, 7.4, 0), wide: 15, pitch: .12, lift: .10,
    focus: inSet('world', 2, 6, 0), lightAt: inSet('world', 0, 0, 0) });
});
// F2 · 15.22 the cymbals, close
sc(15.22, ['world'], t => {
  const qt = q12(t);
  S.world.userData.float(t);
  const CL = [15.51, 15.87, 16.24, 16.60, 16.96];
  const hit = CL.some(x => t >= x && t < x + .1);
  const ph = 2 * Math.PI * 2.8 * (t - 15.22);
  beast.root.visible = true;
  beast.pose({ x: SPOT.world[0] + 4.6, y: TOP + .5, z: SPOT.world[1] - .5, ry: -.1,
    bob: hit ? .35 : 0, gap: .08 + .62 * (.5 + .5 * Math.cos(ph)), open: hit ? .9 : .3, rock: hit ? .12 : 0 });
  shot({ at: inSet('world', 4.6, 3.8, -.5), wide: 9.0, yaw: -.08, pitch: .05, lift: .04,
    shake: hit ? .25 : 0, focus: inSet('world', 4.6, 3.8, .8), lightAt: inSet('world', 0, 0, 0) });
});
// F3 · 17.38 Jimmy deadpan, the title lands
sc(17.38, ['world'], t => {
  const qt = q12(t);
  S.world.userData.float(t, true);
  show(jimmy);
  jimmy.pose({ ...inSetP('world', 0, TOP, 1), ry: 0, t: qt, lid: .55, look: 0, open: talk(), smile: .1,
    armL: [-.3, .1], armR: [-.3, .1], blink: blinkAt(qt, [19.30]) });
  showSign('inflation', 'INFLATION', inSet('world', 0, 14.6, -6), t, 18.89, 19.84);
  showSign('teil1', 'TEIL 1', inSet('world', 0, 11.6, -6), t, 19.04, 19.84);
  shot({ at: inSet('world', 0, 8.6, 1), wide: 14, pitch: .10, lift: .12,
    focus: inSet('world', 0, 6.6, 1), lightAt: inSet('world', 0, 0, 0) });
});
// G · 19.84 the screen: inflare = aufblähen
sc(19.84, ['study'], t => {
  const qt = q12(t);
  const n1 = Math.floor(clamp((t - 20.19) / .055, 0, 16)), n2 = Math.floor(clamp((t - 23.43) / .05, 0, 12));
  monitor.visible = true; monitor.position.set(...inSet('study', -1, TOP + 5, -7)); monitor.rotation.y = .12;
  monitor.userData.update('> inflare (lat.)'.slice(0, n1), t > 23.43 ? '= aufblähen'.slice(0, n2) : '', Math.floor(t * 4) % 2 === 0);
  show(jimmy);   // over the shoulder: Jimmy's hood fills the bottom corner, out of focus
  jimmy.pose({ ...inSetP('study', -7.5, TOP, 11), ry: -.35, t: qt, lid: .5, look: -.3, open: talk(), armL: [-.3, .1], armR: [-.25, .1] });
  const pop = t > 23.66 ? 1 + .3 * ss(seg(t, 23.66, 24.1)) : 1;
  monitor.scale.set(1, pop > 1 ? 1 + (pop - 1) * .25 : 1, 1);
  shot({ at: inSet('study', -1, 11.5, -7), wide: 21, yaw: .18, pitch: .08, lift: .06,
    focus: inSet('study', -1, 12, -1.4), aper: 560, lightAt: inSet('study', 0, 0, 0) });
  TEXTLIST.push({ id: 'term1', text: '> inflare (lat.)', obj: monitor, w: 12, h: 8, pass: n1 < 16 });
  if (t > 23.43) TEXTLIST.push({ id: 'term2', text: '= aufblähen', obj: monitor, w: 12, h: 8, pass: n2 < 12 });
});
// H · 24.27 the belly after each bag of chips
sc(24.27, ['study'], t => {
  const qt = q12(t);
  const n = t < 24.62 ? 0 : Math.min(5, 1 + Math.floor((t - 24.62) / .5));
  show(du);
  du.pose({ ...inSetP('study', -1, TOP, 2), ry: .05, t: qt, lid: .3, look: 0, nod: .1, open: .12, smile: .3, brow: .35,
    bellyN: n / 5, armR: [-.35, .35 + .12 * n / 5], armL: [-.3, .3 + .12 * n / 5], blink: blinkAt(qt, [25.6, 27.0]) });
  for (let i = 0; i < 5; i++) {
    const c = chips[i]; c.visible = i < n;
    c.position.set(...inSet('study', -8.5 + i * 3.6, TOP, 6.5)); c.rotation.set(0, (hash(i) - .5) * 1.2, 0);
    if (i === n - 1) { const u = seg(t, 24.62 + i * .5, 24.62 + i * .5 + .2); c.position.y = TOP + (1 - eo(u)) * 9; }
  }
  if (n > 0) showCounter(cChips, 'chips', `${n}×`, inSet('study', 1.0, 13.2, -2), pop12(t, 24.62 + (n - 1) * .5));
  shot({ at: inSet('study', -1, 7.8, 2), wide: 12, pitch: .11, lift: .11,
    focus: inSet('study', -1, 6.6, 2), lightAt: inSet('study', 0, 0, 0) });
});
// I · 27.61 the kiosk: more money, same goods, dearer
sc(27.61, ['kiosk'], t => {
  const qt = q12(t), money = seg(t, 29.17, 31.69), dear = ss(seg(t, 31.97, 33.53));
  const tags = S.kiosk.userData.tags;
  tags.forEach((tg, i) => { const r = 1 + hash(i) * 7; tg.userData.update((r * (1 + 1.25 * dear)).toFixed(2).replace('.', ','), dear > .3); tg.scale.setScalar(1 + .55 * dear); });
  for (let i = 0; i < 4; i++) { const b = bagStack[i]; b.visible = money * 4 > i; b.position.set(...inSet('kiosk', -9 + i * 2.6, TOP + .6, 8.5)); b.rotation.y = (hash(i) - .5) * .8; }
  show(jimmy);
  jimmy.pose({ ...inSetP('kiosk', 4.5, TOP, 6), ry: -.45, t: qt, lid: .48, look: -.45, open: talk(), armL: [-.4, .15], armR: [-.3, .12], blink: blinkAt(qt, [28.9, 31.4]) });
  showSign('mehrgeld', 'MEHR GELD', inSet('kiosk', -1, 23.0, 4), t, 29.17, 33.76);
  showSign('gleich', 'GLEICHE WAREN', inSet('kiosk', -1, 19.7, 4), t, 30.32, 33.76);
  showSign('teurer', 'TEURER', inSet('kiosk', -1, 15.5, 7.5), t, 32.07, 33.76);
  shot({ at: inSet('kiosk', -1, 13, 0), wide: lerp(19, 17, seg(t, 27.61, 33.76)), pitch: .06, lift: .06,
    focus: inSet('kiosk', -1, 13, -4), lightAt: inSet('kiosk', 0, 0, 0) });
});
// J · 33.76 kiosk wide: every price rises, the calendar flips
sc(33.76, ['kiosk'], t => {
  const qt = q12(t);
  const tags = S.kiosk.userData.tags;
  tags.forEach((tg, i) => {
    const up = i === 5 ? ss(seg(t, 34.26, 34.9)) : ss(seg(t, 37.05 + (i % 8) * .13, 37.5 + (i % 8) * .13));
    const drift = t > 38.46 ? (t - 38.46) * .10 : 0;
    const r = 1 + hash(i) * 7;
    tg.userData.update((r * (1 + .4 * up + drift)).toFixed(2).replace('.', ','), up > .3);
    tg.scale.setScalar(1 + .3 * up); tg.position.y = TOP + 3.6 + Math.floor(i / 4) * 7.4 + up * 1.4 + drift * 3;
  });
  cal.visible = t > 38.46;
  if (cal.visible) { cal.position.set(...inSet('kiosk', 11.5, TOP, 6)); cal.rotation.y = -.35;
    cal.userData.update(['JAN', 'FEB', 'MÄR', 'APR', 'MAI', 'JUN', 'JUL', 'AUG', 'SEP'][Math.floor((t - 38.46) * 6) % 9]); }
  shot({ at: inSet('kiosk', -1, 12.5, 0), wide: 26, yaw: lerp(-.1, .1, seg(t, 33.76, 39.22)), pitch: .10, lift: .06, fov: 32,
    focus: inSet('kiosk', -1, 13, -6), aper: 700, lightAt: inSet('kiosk', 0, 0, 0) });
});
// K · 39.22 the burger: FRÜHER fat, HEUTE mini
sc(39.22, ['grill'], t => {
  const qt = q12(t), shrink = ss(seg(t, 47.03, 47.55)), sad = seg(t, 47.40, 47.80);
  show(du);
  du.pose({ ...inSetP('grill', -6.5, TOP, 3), ry: .42, t: qt,
    lid: lerp(.08, .45, sad), look: .4, nod: .18, open: lerp(.45, .08, sad), smile: lerp(.8, -.7, sad), brow: sad,
    armR: [-.95, .3], armL: [-.5, .2], blink: blinkAt(qt, [41.3, 45.0]) });
  burger.visible = true; burger.position.set(...inSet('grill', 3.5, TOP + 6.4, -4)); burger.userData.set(shrink);
  showSign('frueher', 'FRÜHER', inSet('grill', 1.5, 17.5, -8), t, 42.55, 47.03);
  showSign('heute', 'HEUTE', inSet('grill', 1.5, 17.5, -8), t, 47.45, 47.86);
  shot({ at: inSet('grill', -1.5, 9.5, -1), wide: lerp(16.5, 14.5, seg(t, 39.22, 47.0)), pitch: .11, lift: .11,
    focus: inSet('grill', 2, 8, -3), lightAt: inSet('grill', 0, 0, 0) });
});
// K2 · 47.86 Du, sad, close (a near-silence before the number)
sc(47.86, ['grill'], t => {
  const qt = q12(t);
  show(du);
  du.pose({ ...inSetP('grill', -6.5, TOP, 3), ry: .18, t: qt, lid: .5, look: .1, nod: .22, open: 0, smile: -.8, brow: 1,
    armR: [-.6, .2], armL: [-.45, .18] });
  burger.visible = true; burger.position.set(...inSet('grill', 3.5, TOP + 6.4, -4)); burger.userData.set(1);
  shot({ at: inSet('grill', -6.5, 6.6, 3), wide: 4.4, yaw: .18, pitch: .05, lift: .05,
    focus: inSet('grill', -6.5, 6.6, 4), lightAt: inSet('grill', 0, 0, 0) });
});
// M · 48.71 the board: 2,8 %
sc(48.71, ['numbers'], t => {
  const qt = q12(t), v = 2.8 * eo(seg(t, 52.05, 53.35));
  board.visible = true; board.position.set(...inSet('numbers', 0, TOP + 9, -8)); board.rotation.y = .05;
  board.userData.update(v.toFixed(1).replace('.', ',') + ' %', 'OKTOBER 2026 · DEUTSCHLAND');
  show(jimmy); show(du);
  jimmy.pose({ ...inSetP('numbers', -5.5, TOP, 5), ry: .38, t: qt, lid: .5, look: .25, nod: -.18, open: talk(),
    armR: [-2.0, .55], armL: [-.3, .1], blink: blinkAt(qt, [50.4, 54.2]) });
  du.pose({ ...inSetP('numbers', 5.5, TOP, 5), ry: -.4, t: qt, lid: .25, look: -.2, nod: -.2, open: .15, brow: .5,
    armR: [-.35, .12], armL: [-.35, .12], blink: blinkAt(qt, [51.2]) });
  showSign('destatis', 'Quelle: Destatis, Okt. 2026', inSet('numbers', 0, 4.3, 9), t, 49.1, 55.58, { pass: true, ry: 0, rz: 0 });
  shot({ at: inSet('numbers', 0, 11, -2), wide: 20, pitch: .07, lift: .05,
    focus: inSet('numbers', 0, 12, -8), lightAt: inSet('numbers', 0, 0, 0) });
});
// O1 · 55.58 "KLINGT NACH WENIG?"
sc(55.58, ['numbers'], t => {
  const qt = q12(t);
  show(du);
  du.pose({ ...inSetP('numbers', 0, TOP, 4), ry: .05, t: qt, lid: .55, look: 0, open: .05, smile: -.1, blink: blinkAt(qt, [56.1]) });
  showSign('klingt', 'KLINGT NACH WENIG?', inSet('numbers', 0, 14.5, -3), t, 55.90, 56.46, { scale: .88 });
  shot({ at: inSet('numbers', 0, 8.2, 4), wide: 13, pitch: .09, lift: .12,
    focus: inSet('numbers', 0, 6.6, 4), lightAt: inSet('numbers', 0, 0, 0) });
});
// O1b · 56.46 Jimmy laughs quietly
sc(56.46, ['numbers'], t => {
  const qt = q12(t), bounce = .3 * Math.abs(Math.sin((t - 56.46) * 13)) * (t < 57.4 ? 1 : 0);
  show(jimmy);
  jimmy.pose({ ...inSetP('numbers', 0, TOP, 4), ry: .05, t: qt, lid: .78, look: 0, open: .25 + .35 * talk(), smile: .8, brow: .3,
    bob: bounce, armR: [-.3, .1], armL: [-.3, .1] });
  shot({ at: inSet('numbers', 0, 6.7, 4), wide: 4.4, yaw: .05, pitch: .04, lift: .05,
    focus: inSet('numbers', 0, 6.7, 5), lightAt: inSet('numbers', 0, 0, 0) });
});
// O2 · 57.57 the years run, the note is cut in half
sc(57.57, ['numbers'], t => {
  const qt = q12(t);
  const yr = Math.round(lerp(2026, 2051, eio(seg(t, 60.15, 62.00))));
  const cut = seg(t, 62.77, 63.08);
  note.visible = true; note.position.set(...inSet('numbers', 0, TOP + 4.6, 0)); note.rotation.set(-1.15, 0, -.04);
  note.userData.set(cut ? eo(cut) : 0);
  if (t > 62.21 && t < 63.3) {
    shears.visible = true;
    shears.position.set(...inSet('numbers', lerp(-7, 0, seg(t, 62.21, 62.85)), TOP + 6.2, 1.5));
    shears.rotation.set(-.5, 0, 0); shears.userData.set(Math.abs(Math.sin(t * 17)));
  }
  show(du);
  du.pose({ ...inSetP('numbers', -5.0, TOP, 5), ry: .5, t: qt, lid: .15, look: .3, nod: .2, brow: 1,
    open: cut ? .8 : .18, smile: -.35, armR: [-.5, .2], armL: [-.45, .2], blink: blinkAt(qt, [59.2]) });
  showCounter(cYear, 'year', String(yr), inSet('numbers', 0, 15.5, -6), 1);
  showSign('halb', 'NUR NOCH HALB', inSet('numbers', 0, 11.0, -3), t, 62.92, 63.92);
  shot({ at: inSet('numbers', 0, 9.5, 1), wide: 17, pitch: .17, lift: .08,
    focus: inSet('numbers', 0, 6, 0), lightAt: inSet('numbers', 0, 0, 0) });
});
// P · 63.92 even at 2 %: 35 years
sc(63.92, ['numbers'], t => {
  const qt = q12(t), n = Math.round(35 * eo(seg(t, 67.04, 68.20)));
  note.visible = true; note.position.set(...inSet('numbers', 0, TOP + 4.6, 0)); note.rotation.set(-1.15, 0, -.04); note.userData.set(.75);
  show(jimmy);
  jimmy.pose({ ...inSetP('numbers', 2.0, TOP, 5), ry: -.4, t: qt, lid: .5, look: -.3, nod: .1, open: talk(),
    armL: [-.4, .15], armR: [-.3, .1], blink: blinkAt(qt, [65.9, 68.6]) });
  showSign('ezb', 'EZB-ZIEL: 2 %', inSet('numbers', -1, 16.0, -4), t, 64.24, 69.12);
  if (t > 66.9) showCounter(cJahre, 'jahre', `${n} JAHRE`, inSet('numbers', -1, 11.6, -4), pop12(t, 67.04));
  shot({ at: inSet('numbers', -1, 10.5, 1), wide: 17, pitch: .13, lift: .09,
    focus: inSet('numbers', 2, 8, 2), lightAt: inSet('numbers', 0, 0, 0) });
});
// Q · 69.12 why 2 % and not 0 %? — the shrug, KONJUNKTUR
sc(69.12, ['hallway'], t => {
  const qt = q12(t), shrug = ss(seg(t, 73.52, 73.86)) * (t < 74.9 ? 1 : 1 - seg(t, 74.9, 75.2));
  show(du); show(jimmy);
  du.pose({ ...inSetP('hallway', -5, TOP, 2), ry: .45, t: qt, lid: .1, look: .35, brow: .9, open: .08, smile: -.2,
    armR: [-.35, .12], armL: [-.3, .1], blink: blinkAt(qt, [70.6, 72.9]) });
  jimmy.pose({ ...inSetP('hallway', 5, TOP, 2), ry: -.45, t: qt, lid: .55, look: -.35, open: talk(), smile: .05,
    armR: [-.1 - shrug * .25, .12 + shrug * 1.25], armL: [-.1 - shrug * .25, .12 + shrug * 1.25],
    bob: shrug * .25, blink: blinkAt(qt, [71.8, 74.8]) });
  showSign('frage', '?', inSet('hallway', -5, 13.5, 0), t, 69.77, 71.00);
  showSign('neq', '2 % = 0 %?', inSet('hallway', 0, 16.5, -4), t, 71.41, 74.80, { w: 11, h: 3 });
  showSign('konjunktur', 'KONJUNKTUR', inSet('hallway', 0, 15.5, -4), t, 75.44, 77.58);
  shot({ at: inSet('hallway', 0, 9.6, 2), wide: 17.5, pitch: .10, lift: .11,
    focus: inSet('hallway', 0, 6.6, 2), lightAt: inSet('hallway', 0, 0, 0) });
});
// R · 77.58 the wheel keeps turning: buy today
sc(77.58, ['park'], t => {
  const qt = q12(t), spin = (t - 77.58) * 2.6;
  wheel.visible = true; wheel.position.set(...inSet('park', -1, TOP + 9.5, -5)); wheel.userData.set(spin);
  beast.root.visible = true;
  beast.pose({ x: SPOT.park[0] - 1, y: TOP + 2.4, z: SPOT.park[1] - 5, ry: .1,
    bob: Math.abs(Math.sin(qt * 13)) * .5, gap: .9, open: .4, rock: .1 * Math.sin(qt * 13) });
  const run = eo(seg(t, 81.01, 82.92));
  show(du);
  du.pose({ ...inSetP('park', lerp(15, 7.5, run), TOP, 7), ry: -.55, t: qt,
    ...walkPose((t - 81.01) * 13, run < 1 ? .6 : .05), lid: .15, look: -.4, open: .35, smile: .6, brow: .3 });
  showSign('wirtschaft', 'WIRTSCHAFT', inSet('park', -1, 22.5, -5), t, 77.77, 84.40);
  showSign('morgen', 'MORGEN TEURER', inSet('park', 3.4, 5.5, 9), t, 81.01, 83.17, { ry: -.25 });
  showSign('kaufen', 'HEUTE KAUFEN!', inSet('park', -1, 18.0, 2), t, 83.17, 84.40);
  shot({ at: inSet('park', -1, 11.5, 0), wide: 25, pitch: .09, lift: .08, fov: 32,
    focus: inSet('park', -1, 10, -5), aper: 760, lightAt: inSet('park', 0, 0, 0) });
});
// S · 84.40 if prices fall, everyone waits
sc(84.40, ['grey'], t => {
  const qt = q12(t), fall = ss(seg(t, 84.61, 85.52));
  bench.visible = true; bench.position.set(...inSet('grey', 0, TOP, 1));
  clk.visible = true; clk.position.set(...inSet('grey', -11, TOP + 16, -10)); clk.userData.set(t * .9);
  arrowDn.visible = true; arrowDn.position.set(...inSet('grey', 5.5, TOP + 12.5 - fall * 4.5, -9)); arrowDn.rotation.z = Math.PI;
  showCounter(cPrice, 'preis', (10 - 2 * fall).toFixed(2).replace('.', ',') + ' €', inSet('grey', 5.5, TOP + 18.5, -9), .72);
  show(du); show(ben);
  du.pose({ ...inSetP('grey', -3.4, TOP, 1), ry: .12, t: qt, sit: 1, lid: .55, look: .05, open: 0, smile: -.2,
    armR: [-1.3, .1], armL: [-1.3, .1], blink: blinkAt(qt, [85.4]) });
  ben.pose({ ...inSetP('grey', 3.4, TOP, 1), ry: -.12, t: qt, sit: 1, lid: .7, look: -.15, open: 0,
    armR: [-1.3, .1], armL: [-1.3, .1], blink: blinkAt(qt, [86.2]) });
  showSign('warten', 'WARTEN …', inSet('grey', -1, 9.5, 6), t, 85.98, 86.98);
  shot({ at: inSet('grey', 0, 9, 0), wide: 17.5, pitch: .11, lift: .09,
    focus: inSet('grey', 0, 5, 1), lightAt: inSet('grey', 0, 0, 0) });
});
// T · 86.98 the kitchen: the frozen pizza goes in anyway
sc(86.98, ['kitchen'], t => {
  const qt = q12(t), push = ss(seg(t, 88.23, 90.05)), open = clamp(seg(t, 88.00, 88.4) - seg(t, 90.05, 90.45));
  oven.visible = true; oven.position.set(...inSet('kitchen', 6, TOP, -5)); oven.rotation.y = -.2; oven.userData.set(open);
  pizza.visible = true;
  pizza.position.set(...inSet('kitchen', lerp(-8, 6, push), TOP + lerp(8.2, 4.2, push), lerp(2, -3.5, push)));
  pizza.rotation.z = -.15 * (1 - push);
  show(du);
  du.pose({ ...inSetP('kitchen', -9, TOP, 5), ry: -.42, t: qt,
    lid: .2, look: -.4, nod: .1, open: .1, smile: t > 90.6 ? -.5 : .5, brow: t > 90.6 ? .9 : 0,
    armL: [lerp(-.6, -1.5, push), lerp(.2, .45, push)], armR: [-.35, .12], blink: blinkAt(qt, [88.6, 92.4]) });
  showSign('tkpizza', 'TK-PIZZA', inSet('kitchen', -3, 18.5, -2), t, 87.09, 88.4);
  if (t > 91.08) { bubble.visible = true; bubble.position.set(...inSet('kitchen', -4.5, TOP + 17.5, 2)); bubble.rotation.y = .1;
    bubble.scale.setScalar(pop12(t, 91.08));
    TEXTLIST.push({ id: 'bubble', text: 'Morgen billiger?', obj: bubble, w: 11, h: 3.2 }); }
  shot({ at: inSet('kitchen', -2, 10.5, 0), wide: 20, yaw: .06, pitch: .11, lift: .10,
    focus: inSet('kitchen', -6, 8, 2), lightAt: inSet('kitchen', 0, 0, 0) });
});
// T2 · 94.42 Jimmy sighs (near-silence)
sc(94.42, ['kitchen'], t => {
  const qt = q12(t);
  show(jimmy);
  jimmy.pose({ ...inSetP('kitchen', -4, TOP, 6), ry: .12, t: qt, lid: .82, look: .05, nod: .12, open: .18 * talk(), smile: -.25, brow: .4,
    bob: -.12 * seg(t, 94.5, 95.0), armL: [-.3, .1], armR: [-.3, .1] });
  shot({ at: inSet('kitchen', -4, 6.7, 6), wide: 4.4, yaw: .12, pitch: .05, lift: .05,
    focus: inSet('kitchen', -4, 6.7, 7), lightAt: inSet('kitchen', 0, 0, 0) });
});
// V · 95.02 the outro, and the pull-back: it was all toys on a desk
sc(95.02, ['ALL'], t => {
  const qt = q12(t), u = eio(seg(t, 95.9, 98.6)), wave = Math.sin(qt * 9) * .5;
  S.world.userData.float(t, true);
  show(jimmy);
  jimmy.pose({ ...inSetP('world', 0, TOP, 2), ry: 0, t: qt, lid: .3, look: 0, open: talk(), smile: .65,
    armR: [-2.5 - .25 * wave, .5 + .35 * wave], armL: [-.3, .1], blink: blinkAt(qt, [96.4]) });
  const card = 1 - ss(clamp((u - .30) / .18));          // the signs go before the camera swings away
  showSign('jimmy', 'JIMMY ERKLÄRT', inSet('world', 0, 16.0, -5), t, 95.02, 98.6, { scale: (1 - .25 * u) * card });
  showSign('abo', '+ ABO', inSet('world', 0, 12.0, -5), t, 95.87, 98.6, { scale: (1 - .25 * u) * card * (1 + .04 * Math.sin(t * 8)) });
  const v = u * u;                                       // the turn comes late, so nothing slides off the edge
  const at = [lerp(SPOT.world[0], 26, v), lerp(9.0, 1, u), lerp(SPOT.world[1] + 2, -12, v)];
  shot({ at, wide: lerp(15, 118, u), yaw: lerp(0, -1.50, v), pitch: lerp(.10, .80, u), lift: lerp(.12, 0, u), fov: lerp(26, 34, u),
    focus: inSet('world', 0, 7, 2), aper: lerp(780, 500, u), lightAt: inSet('world', 0, 0, 0) });
  if (u > .02) { set.key.position.set(0, 190, 150); set.key.target.position.set(24, 0, -10); set.key.target.updateMatrixWorld();
    Object.assign(set.key.shadow.camera, { left: -130, right: 130, top: 130, bottom: -130, near: 40, far: 460 }); set.key.shadow.camera.updateProjectionMatrix(); }
});

const cPrice = counter(9, 3.0, { bg: '#f1f3f5', fg: '#343a40', edge: '#9aa1a8' });

function inSetP(n, x, y, z) { const p = inSet(n, x, y, z); return { x: p[0], y: p[1], z: p[2] }; }

// —— the frame ——
const ALL_SETS = ['pizzeria', 'hallway', 'world', 'study', 'kiosk', 'grill', 'numbers', 'park', 'grey', 'kitchen'];
let lastWide = false;
window.render = function (t) {
  REAL = t;
  TEXTLIST = [];
  hideAll();
  let cur = SC[0]; for (const s of SC) if (t >= s.t0) cur = s;
  const wide = cur.sets[0] === 'ALL';
  for (const n of (wide ? ALL_SETS : cur.sets)) S[n].visible = true;
  if (!wide && lastWide) { Object.assign(set.key.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 20, far: 260 }); set.key.shadow.camera.updateProjectionMatrix(); }
  lastWide = wide;
  cur.fn(t);
  camera.updateMatrixWorld();
  post.render();
};

// —— readcheck support: every on-screen text with its box in pixels ——
const CORN = [[-.5, -.5], [.5, -.5], [-.5, .5], [.5, .5]];
window.TEXTS = t => {
  window.render(t);
  return TEXTLIST.map(e => {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    e.obj.updateMatrixWorld();
    for (const [a, b] of CORN) {
      const v = new THREE.Vector3(a * e.w / (e.obj.scale.x || 1), b * e.h / (e.obj.scale.y || 1), 0);
      e.obj.localToWorld(v); v.project(camera);
      x0 = Math.min(x0, (v.x * .5 + .5) * W); x1 = Math.max(x1, (v.x * .5 + .5) * W);
      y0 = Math.min(y0, (-v.y * .5 + .5) * H); y1 = Math.max(y1, (-v.y * .5 + .5) * H);
    }
    return { id: e.id, text: e.text, x0, y0, x1, y1, ...(e.pass ? { pass: true } : {}) };
  });
};

window.__dbg = { scene, camera, S, set, post, THREE };
render(0);
window.READY = true;
