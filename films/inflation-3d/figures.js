// The cast, built from bricks: nothing bends, everything turns at a joint. Our own designs.
import * as THREE from 'three';
import { COL, BRICK, PLATE, brick, plate, tile, round, mesh, plastic, brickGeo, roundGeo, domeGeo, slopeGeo, ringGeo, coneGeo } from './bricks.js';

export const HIP = 2.8, SHOULDER = 5.2, NECK = 5.6, HEAD_H = 2.2, ARM_L = 2.8;
export const TOP_OF = f => NECK + HEAD_H + (f.hatH || 0);

const dark = '#2a1f1a';

// spec: { shirt, trousers, skin, hat: 'hood'|'cap'|'beanie'|'bun', hatCol, hair, hairCol }
export function makeFigure(spec) {
  const S = Object.assign({ shirt: COL.blue, trousers: COL.dgray, skin: COL.skin, hat: null, hatCol: COL.red, hair: 0, hairCol: COL.brown, belly: 0 }, spec);
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);

  const legs = [-.52, .52].map(x => {
    const g = new THREE.Group(); g.position.set(x, HIP, 0); body.add(g);
    for (let i = 0; i < 2; i++) { const b = brick(1, 1, S.trousers); b.position.y = -HIP + i * BRICK; g.add(b); }
    const f = tile(1, 1.7, COL.black); f.position.set(0, -HIP - PLATE, .3); g.add(f);
    return g;
  });
  const hipP = plate(2.1, 1.5, S.trousers); hipP.position.y = HIP; body.add(hipP);

  // torso: two bricks; the belly group can be swapped wider (the chips scene)
  const torso = new THREE.Group(); body.add(torso);
  const tb = [];
  for (let i = 0; i < 2; i++) { const b = brick(2.2, 1.5, S.shirt); b.position.y = HIP + PLATE + i * BRICK; torso.add(b); tb.push(b); }
  const belly = new THREE.Group(); body.add(belly);   // extra rings that grow with the chips bags
  const collar = plate(2.2, 1.5, S.shirt); collar.position.y = SHOULDER; body.add(collar);

  const arms = [-1.35, 1.35].map(x => {
    const g = new THREE.Group(); g.position.set(x, SHOULDER - .15, 0); body.add(g);
    for (let i = 0; i < 2; i++) { const b = round(.45, S.shirt, { h: 1.2 }); b.position.y = -ARM_L + .4 + i * 1.2; g.add(b); }
    const hand = new THREE.Group(); hand.position.y = -ARM_L + .1; g.add(hand);
    const h = round(.42, S.skin, { h: .7 }); h.position.y = -.55; hand.add(h);
    return { g, hand };
  });

  // head
  const head = new THREE.Group(); head.position.set(0, NECK, 0); body.add(head);
  const hg = mesh(brickGeo(1.9, 1.9, HEAD_H), S.skin); head.add(hg);
  const FZ = .97;
  const eyeG = new THREE.CylinderGeometry(.19, .19, .07, 14); eyeG.rotateX(Math.PI / 2);
  const eyes = [-.42, .42].map(x => { const e = new THREE.Mesh(eyeG, plastic(dark)); e.position.set(x, 1.36, FZ); e.castShadow = false; head.add(e); return e; });
  const lids = [-.42, .42].map(x => { const l = mesh(brickGeo(.5, .1, .5, { tile: true }), S.skin, { cast: false }); l.position.set(x, 1.62, FZ + .02); head.add(l); return l; });
  const browG = brickGeo(.52, .1, .11, { tile: true });
  const brows = [-.44, .44].map(x => { const b = mesh(browG, dark, { cast: false }); b.position.set(x, 1.80, FZ + .02); head.add(b); return b; });
  const mouth = new THREE.Group(); mouth.position.set(0, .62, FZ); head.add(mouth);
  const lip = mesh(brickGeo(.62, .1, .12, { tile: true }), dark, { cast: false }); mouth.add(lip);
  const corners = [-.33, .33].map(x => { const c = mesh(brickGeo(.16, .1, .12, { tile: true }), dark, { cast: false }); c.position.x = x; mouth.add(c); return c; });

  // hair and hats
  let hatH = 0;
  if (S.hair) for (let i = 0; i < 6; i++) {
    const h = round(.3, S.hairCol, { h: .35 + (i % 3) * .22 });
    h.position.set(-.62 + (i % 3) * .62, HEAD_H - .06, -.5 + Math.floor(i / 3) * .9); head.add(h); hatH = .6;
  }
  let hood = null;
  if (S.hat === 'hood') {
    hood = new THREE.Group(); body.add(hood);
    const ring = mesh(ringGeo(1.35, .34), S.hatCol); ring.position.y = SHOULDER + .2; hood.add(ring);
    const back = mesh(slopeGeo(2.2, 1.0, 1.9), S.hatCol); back.rotation.y = Math.PI; back.position.set(0, NECK, -1.0); hood.add(back);
    hatH = .7;
  } else if (S.hat === 'cap') {
    const c = round(1, S.hatCol, { h: .55 }); c.position.y = HEAD_H - .05; head.add(c);
    const brim = tile(1.7, 1.1, S.hatCol); brim.position.set(0, HEAD_H - .05, 1.25); head.add(brim);
    hatH = .6;
  } else if (S.hat === 'beanie') {
    const c = round(1.02, S.hatCol, { h: .95 }); c.position.y = HEAD_H - .1; head.add(c);
    const k = round(.3, S.hatCol, { h: .3 }); k.position.y = HEAD_H + .8; head.add(k);
    hatH = 1.1;
  } else if (S.hat === 'bun') {
    for (let i = 0; i < 5; i++) { const h = round(.34, S.hatCol, { h: .3 }); h.position.set(-.6 + (i % 3) * .6, HEAD_H - .1, -.45 + Math.floor(i / 3) * .9); head.add(h); }
    const b = mesh(domeGeo(.72), S.hatCol); b.position.set(0, HEAD_H + .15, -.75); head.add(b);
    const bb = round(.7, S.hatCol, { h: .4 }); bb.position.set(0, HEAD_H - .05, -.75); head.add(bb);
    hatH = 1.0;
  }

  const sweat = [0, 1].map(i => { const d = mesh(roundGeo(.16, .3), '#9ad8ff', { trans: true, opacity: .8, cast: false }); d.position.set(i ? 1.0 : -1.0, NECK + 1.9, .5); d.visible = false; body.add(d); return d; });

  root.traverse(o => { if (o.isMesh && o.castShadow === undefined) o.castShadow = true; });

  const F = { root, body, head, arms, legs, torso, belly, hood, hatH, spec: S, sweat };
  F.pose = p => {
    root.position.set(p.x ?? 0, p.y ?? 0, p.z ?? 0);
    root.rotation.y = p.ry ?? 0; root.rotation.z = p.rz ?? 0;
    const sit = p.sit ?? 0;
    body.position.y = (p.bob ?? 0) - sit * 1.9;
    body.position.x = p.sway ?? 0;
    body.rotation.x = p.lean ?? 0; body.rotation.z = p.tiltB ?? 0;
    legs[0].rotation.x = (p.legs?.[0] ?? 0) - sit * 1.5; legs[1].rotation.x = (p.legs?.[1] ?? 0) - sit * 1.5;
    const aL = p.armL ?? [0, 0], aR = p.armR ?? [0, 0];
    arms[0].g.rotation.set(aL[0], 0, -aL[1]); arms[1].g.rotation.set(aR[0], 0, aR[1]);
    head.rotation.set(p.nod ?? 0, p.look ?? 0, p.tilt ?? 0);
    const lid = p.blink ? 1 : (p.lid ?? 0);
    lids.forEach(l => l.position.y = 1.62 - lid * .5);
    const bw = p.brow ?? 0;
    brows.forEach((b, i) => { b.rotation.z = (i ? -1 : 1) * bw * .4; b.position.y = 1.80 + Math.max(0, bw) * .12 - lid * .22; });
    const o = Math.max(0, Math.min(1, p.open ?? 0)), sm = p.smile ?? 0;
    lip.scale.set(1 + .25 * o, 1 + 5 * o, 1); lip.position.y = -.12 * o;
    corners.forEach(c => { c.position.y = .16 * sm - .1 * o; c.rotation.z = 0; });
    const bl = p.bellyN ?? 0;
    torso.scale.set(1 + .40 * bl, 1 + .06 * bl, 1 + .55 * bl);
    tb.forEach(b => b.position.z = 0);
    belly.visible = bl > 0;
    sweat.forEach((d, i) => { d.visible = !!p.sweat; if (p.sweat) d.position.y = NECK + 1.9 - ((p.t ?? 0) * 2.2 + i * .5) % 2.4; });
    if (hood) { hood.position.y = (p.bob ?? 0) - sit * 1.9; hood.rotation.x = p.lean ?? 0; }
  };
  F.pose({});
  return F;
}

export const walkPose = (phi, amp = .55) => {
  const s = Math.sin(phi);
  return { legs: [s * amp, -s * amp], armL: [-s * amp * .6, .08], armR: [s * amp * .6, .08], bob: Math.abs(Math.cos(phi)) * .18 };
};

// the cymbal creature: a cream round blob with pink arms and two gold cymbals
export function makeCreature() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const b = round(1.25, COL.cream, { h: 1.6 }); body.add(b);
  const d = mesh(domeGeo(1.24), COL.cream); d.position.y = 1.6; body.add(d);
  const feet = [-.6, .6].map(x => { const f = tile(1, 1.4, COL.dtan); f.position.set(x, -.4, .25); body.add(f); return f; });
  const eyeG = new THREE.CylinderGeometry(.17, .17, .07, 14); eyeG.rotateX(Math.PI / 2);
  [-.4, .4].forEach(x => { const e = new THREE.Mesh(eyeG, plastic(dark)); e.position.set(x, 1.55, 1.08); e.castShadow = false; body.add(e); });
  const mouth = mesh(brickGeo(.5, .1, .14, { tile: true }), dark, { cast: false }); mouth.position.set(0, 1.05, 1.18); body.add(mouth);
  const arms = [-1, 1].map(s => {
    const g = new THREE.Group(); g.position.set(s * 1.15, 1.0, 0); body.add(g);
    const a = round(.3, COL.pink, { h: 1.1 }); a.rotation.z = Math.PI / 2 * -s; a.position.set(s * .55, 0, 0); g.add(a);
    const cym = new THREE.Group(); cym.position.set(s * 1.1, 0, 0); g.add(cym);
    const c = mesh(coneGeo(1.0, .55, .16), COL.gold); c.rotation.z = Math.PI / 2 * -s; cym.add(c);
    const k = mesh(roundGeo(.22, .3), COL.gold); k.rotation.z = Math.PI / 2 * -s; k.position.set(s * -.18, 0, 0); cym.add(k);
    return { g, cym };
  });
  root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const C = { root, body, arms, mouth };
  C.pose = p => {
    root.position.set(p.x ?? 0, p.y ?? 0, p.z ?? 0); root.rotation.y = p.ry ?? 0;
    body.position.y = p.bob ?? 0; body.rotation.z = p.rock ?? 0;
    const gap = p.gap ?? 1;   // 0 = cymbals touching, 1 = wide apart
    arms[0].cym.position.x = -.3 - gap * .95; arms[1].cym.position.x = .3 + gap * .95;
    arms[0].g.rotation.z = -(p.lift ?? 0); arms[1].g.rotation.z = (p.lift ?? 0);
    mouth.scale.set(1, 1 + 4 * (p.open ?? 0), 1);
  };
  C.pose({});
  return C;
}
