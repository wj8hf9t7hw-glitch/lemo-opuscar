// Brick kit for «Jimmy erklärt: Inflation» (3D). Units: 1 = one stud pitch (8 mm); brick 1.2 high, plate 0.4.
// Glossy ABS with a clearcoat and a fingerprint/scratch roughness map; studs with a thin lip on every top face.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const BRICK = 1.2, PLATE = 0.4, STUD_R = .24, STUD_H = .18;
export const COL = {
  red: '#c91a09', blue: '#0055bf', yellow: '#f2cd37', green: '#237841', white: '#f2f2ee', black: '#1b2a34',
  orange: '#fe8a18', dorange: '#d05a10', lgray: '#a0a5a9', dgray: '#6c6e68', tan: '#e4cd9e', azure: '#36aebf',
  lime: '#bbe90b', purple: '#81007b', lilac: '#a06eb4', pink: '#ff8fb8', brown: '#583927', dtan: '#b08f5e',
  cream: '#f5e3c4', gold: '#dfb52c', sand: '#b7a98b', dred: '#8a1207', dblue: '#1a3a6b', teal: '#008f9b',
  skin: '#e8b88a', dskin: '#c99466', mgreen: '#95d5b2', olive: '#5e6b3a',
};

// fine scratches + fingerprints in the green channel: the roughness map of a brick that has been played with
function smudgeTex(seed = 1) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
  let s = seed * 9301; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  x.fillStyle = 'rgb(0,42,0)'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 16; i++) {
    const cx = R() * 512, cy = R() * 512, r0 = 20 + R() * 40;
    x.strokeStyle = 'rgba(0,120,0,.08)'; x.lineWidth = 1.2;
    for (let r = 4; r < r0; r += 3) { x.beginPath(); x.ellipse(cx, cy, r, r * .75, R() * 3, 0, Math.PI * 2); x.stroke(); }
  }
  for (let i = 0; i < 70; i++) {
    x.strokeStyle = `rgba(0,${90 + R() * 80 | 0},0,${.1 + R() * .2})`; x.lineWidth = .5 + R() * .8;
    const px = R() * 512, py = R() * 512, a = R() * Math.PI, l = 10 + R() * 60;
    x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
let SMUDGE = null;
const matCache = new Map();
export function plastic(color, o = {}) {
  const key = color + '|' + (o.trans ? 't' : '') + (o.matte ? 'm' : '') + (o.emit ?? '') + (o.ei ?? '');
  if (matCache.has(key)) return matCache.get(key);
  if (!SMUDGE) SMUDGE = [1, 2, 3].map(smudgeTex);
  let m;
  if (o.trans) {   // translucent pieces: only effects use them (the portal, the price gun's muzzle, a sweat drop)
    m = new THREE.MeshPhysicalMaterial({ color, roughness: .07, metalness: 0, clearcoat: 1, clearcoatRoughness: .04,
      transparent: true, opacity: o.opacity ?? .72, emissive: o.emit ?? color, emissiveIntensity: o.ei ?? .35, envMapIntensity: 1.3 });
  } else if (o.matte) {   // big baseplates: matte, or the clearcoat reflects the softboxes as a coloured wash
    m = new THREE.MeshPhysicalMaterial({ color, roughness: .62, clearcoat: .1, clearcoatRoughness: .6, envMapIntensity: .9 });
  } else {
    m = new THREE.MeshPhysicalMaterial({ color, roughness: 1, roughnessMap: SMUDGE[matCache.size % 3],
      clearcoat: .85, clearcoatRoughness: .07, specularIntensity: .9, envMapIntensity: 1.1 });
    if (o.emit) { m.emissive = new THREE.Color(o.emit); m.emissiveIntensity = o.ei ?? 1; }
  }
  matCache.set(key, m); return m;
}

function studs(w, d, y) {
  const gs = [], seg = w * d > 60 ? 8 : 16;
  for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) {
    const g = new THREE.CylinderGeometry(STUD_R, STUD_R, STUD_H, seg, 1);
    g.translate(i - w / 2 + .5, y + STUD_H / 2, j - d / 2 + .5); gs.push(g);
  }
  return gs;
}
const clean = g => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k); return n; };
const geoCache = new Map();
const cached = (k, fn) => { if (!geoCache.has(k)) geoCache.set(k, fn()); return geoCache.get(k); };

// box brick / plate / tile: w × d studs, h high, bottom at y = 0
export function brickGeo(w, d, h = BRICK, o = {}) {
  return cached(`b${w}|${d}|${h}|${o.tile ? 1 : 0}`, () => {
    const body = new RoundedBoxGeometry(w - .02, h - .01, d - .02, 3, .055); body.translate(0, h / 2, 0);
    return mergeGeometries([body, ...(o.tile ? [] : studs(w, d, h))].map(clean));
  });
}
export function roundGeo(r, h = BRICK, o = {}) {           // round brick: r = .5 (1×1) or 1 (2×2)
  return cached(`r${r}|${h}|${o.tile ? 1 : 0}`, () => {
    const body = new THREE.CylinderGeometry(r - .01, r - .01, h - .01, 24, 1); body.translate(0, h / 2, 0);
    const n = Math.round(r * 2);
    return mergeGeometries([body, ...(o.tile ? [] : studs(n, n, h))].map(clean));
  });
}
export function domeGeo(r) {                               // dome piece
  return cached(`d${r}`, () => { const g = new THREE.SphereGeometry(r, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2); return clean(g); });
}
export function slopeGeo(w, d, h, o = {}) {                // slope: full height at −x, low at +x
  return cached(`s${w}|${d}|${h}|${o.back ? 1 : 0}`, () => {
    const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, .3); s.lineTo(-w / 2 + .18, h); s.lineTo(-w / 2, h); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: d - .02, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 1 });
    g.translate(0, 0, -(d - .02) / 2); return clean(g);
  });
}
export function coneGeo(r0, r1, h) {
  return cached(`c${r0}|${r1}|${h}`, () => { const g = new THREE.CylinderGeometry(r0, r1, h, 24, 1); g.translate(0, h / 2, 0); return clean(g); });
}
export function ringGeo(R, r) {
  return cached(`t${R}|${r}`, () => { const g = new THREE.TorusGeometry(R, r, 8, 28); g.rotateX(Math.PI / 2); return clean(g); });
}

export function mesh(geo, color, o = {}) {
  const m = new THREE.Mesh(geo, o.mat || plastic(color, o));
  m.castShadow = o.cast !== false; m.receiveShadow = o.recv !== false; return m;
}
export const brick = (w, d, color, o = {}) => mesh(brickGeo(w, d, o.h ?? BRICK, o), color, o);
export const plate = (w, d, color, o = {}) => mesh(brickGeo(w, d, PLATE, o), color, o);
export const tile  = (w, d, color, o = {}) => mesh(brickGeo(w, d, PLATE, { ...o, tile: true }), color, { ...o, tile: true });
export const round = (r, color, o = {}) => mesh(roundGeo(r, o.h ?? BRICK, o), color, o);

// put a mesh at a stud position and return it
export function at(m, x, y, z, ry = 0) { m.position.set(x, y, z); m.rotation.y = ry; return m; }

// a printed tile / sign plate: text baked into a canvas texture, mapped on the front of a thin slab
const signCache = new Map();
export function printed(text, o = {}) {
  const { w = 8, h = 2.4, bg = '#f2f2ee', fg = '#1b2a34', font = 'Lilita One', weight = 400, px = 150, pad = 0.12, sub = null, subpx = 70, subfg = '#6c6e68' } = o;
  const key = [text, w, h, bg, fg, font, weight, px, sub, subpx].join('|');
  let tex = signCache.get(key);
  if (!tex) {
    const CW = Math.round(w * 64), CH = Math.round(h * 64);
    const c = document.createElement('canvas'); c.width = CW; c.height = CH; const x = c.getContext('2d');
    x.fillStyle = bg; x.fillRect(0, 0, CW, CH);
    x.textAlign = 'center'; x.textBaseline = 'middle';
    const fit = (s, size, maxw) => { let f = size; x.font = `${weight} ${f}px "${font}", sans-serif`; while (x.measureText(s).width > maxw && f > 8) { f -= 2; x.font = `${weight} ${f}px "${font}", sans-serif`; } return f; };
    const maxw = CW * (1 - 2 * pad);
    if (sub) {
      fit(text, px, maxw); x.fillStyle = fg; x.fillText(text, CW / 2, CH * .40);
      fit(sub, subpx, maxw); x.fillStyle = subfg; x.fillText(sub, CW / 2, CH * .76);
    } else { fit(text, px, maxw); x.fillStyle = fg; x.fillText(text, CW / 2, CH / 2); }
    tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    signCache.set(key, tex);
  }
  const face = new THREE.MeshPhysicalMaterial({ map: tex, roughness: .3, clearcoat: .8, clearcoatRoughness: .08 });
  const side = plastic(o.edge || bg, { matte: true });
  const g = new RoundedBoxGeometry(w, h, o.thick ?? .35, 2, .05);
  const m = new THREE.Mesh(g, [side, side, side, side, face, side]);
  m.castShadow = m.receiveShadow = true; return m;
}

// a live printed tile whose text is redrawn per frame (counters, screens)
export function liveTile(w, h, draw, o = {}) {
  const CW = o.cw || Math.round(w * 64), CH = o.ch || Math.round(h * 64);
  const c = document.createElement('canvas'); c.width = CW; c.height = CH;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const face = new THREE.MeshPhysicalMaterial({ map: tex, roughness: o.rough ?? .3, clearcoat: .7, clearcoatRoughness: .1,
    emissive: o.emit ? new THREE.Color(o.emit) : new THREE.Color(0), emissiveMap: o.emit ? tex : null, emissiveIntensity: o.ei ?? 0 });
  const side = plastic(o.edge || '#1b2a34', { matte: true });
  const g = new RoundedBoxGeometry(w, h, o.thick ?? .35, 2, .05);
  const m = new THREE.Mesh(g, [side, side, side, side, face, side]);
  m.castShadow = m.receiveShadow = true;
  let last = null;
  m.userData.w = w; m.userData.h = h;
  m.userData.update = (...a) => { const k = JSON.stringify(a); if (k === last) return; last = k; draw(ctx, CW, CH, ...a); tex.needsUpdate = true; };
  m.userData.update();
  return m;
}
