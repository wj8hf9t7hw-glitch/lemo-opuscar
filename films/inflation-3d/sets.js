// The real desk and the ten brick sets that stand on it. Everything is in stud units; 1 m = 125 studs.
import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { COL, BRICK, PLATE, brick, plate, tile, round, mesh, plastic, brickGeo, roundGeo, domeGeo, slopeGeo, ringGeo, coneGeo, printed, liveTile } from './bricks.js';
import { makePriceTag } from './props.js';

const PH = '/core/assets/polyhaven/';
export const M = 125;                 // 1 metre in studs
export const BPW = 34, BPD = 26;      // baseplate size
export const TOP = 0.3;               // baseplate top

// where each set stands on the desk
export const SPOT = {
  pizzeria: [0, 0], hallway: [52, 0], world: [-54, 0],
  study: [0, -46], kiosk: [-54, -46], grill: [52, -46],
  numbers: [106, 0], park: [106, -46], grey: [0, 46], kitchen: [52, 46],
};

const G = () => new THREE.Group();
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

// a back wall in three tones, three big bricks high (studs on every top face)
function wall(cols, w = BPW, h = 8.0) {
  const g = G();
  const four = cols.length === 3 ? [cols[0], cols[0], cols[1], cols[2]] : cols;
  four.forEach((c, i) => { const b = brick(w, 2, c, { h }); b.position.set(0, TOP + i * h, -BPD / 2 + 1); g.add(b); });
  return g;
}
function baseplate(col) {
  const p = mesh(brickGeo(BPW, BPD, TOP), col, { matte: true });
  return p;
}

export async function buildSet(scene) {
  // —— the real room ——
  const hdr = await new RGBELoader().loadAsync(PH + 'photo_studio_loft_hall_2k.hdr');
  hdr.mapping = THREE.EquirectangularReflectionMapping;
  scene.environment = hdr; scene.background = hdr;
  scene.backgroundBlurriness = .55; scene.backgroundIntensity = .20; scene.environmentIntensity = .40;
  scene.environmentRotation.y = scene.backgroundRotation.y = 1.2;

  const tl = new THREE.TextureLoader(), tex = (f, srgb) => { const t = tl.load(PH + f); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 5); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const desk = new THREE.Mesh(new THREE.PlaneGeometry(900, 900),
    new THREE.MeshStandardMaterial({ map: tex('walnut_diff.jpg', true), normalMap: tex('walnut_nor.jpg'), roughnessMap: tex('walnut_rough.jpg'), roughness: 1 }));
  desk.rotation.x = -Math.PI / 2; desk.position.set(20, 0, 0); desk.receiveShadow = true; scene.add(desk);

  // —— light: a toy-photography set-up ——
  const key = new THREE.DirectionalLight('#fff4e8', 1.45);
  key.position.set(-40, 90, 60); key.target.position.set(0, 4, 0);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0005; key.shadow.normalBias = .04; key.shadow.radius = 3;
  Object.assign(key.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 20, far: 260 });
  scene.add(key, key.target);
  const fill = new THREE.DirectionalLight('#cfe0ff', .30); fill.position.set(70, 40, -60); scene.add(fill);
  RectAreaLightUniformsLib.init();
  const box = (col, I, w, h, p, at) => { const l = new THREE.RectAreaLight(col, I, w, h); l.position.set(...p); l.lookAt(...at); scene.add(l); return l; };
  const softKey = box('#fff6ee', 2.4, 70, 46, [-45, 55, 55], [0, 5, 0]);
  const softRim = box('#e4eeff', 3.2, 60, 30, [40, 42, -70], [0, 7, 0]);

  // —— a few real objects at true scale, out of focus behind the toys ——
  const gl = new GLTFLoader();
  const load = async n => (await gl.loadAsync(`${PH}${n}/${n}.gltf`)).scene;
  try {
    const tea = await load('tea_set_01');
    const keep = { tea_set_01_teapot_01: [-100, 46, .6], tea_set_01_teapot_01_lid: [-100, 46, .6], tea_set_01_cup_small_01: [-86, 62, 2.4], tea_set_01_saucer_circular_04: [-86, 62, 0] };
    const dead = [];
    tea.traverse(o => { if (!o.name.startsWith('tea_set_01_')) return; const k = keep[o.name]; if (!k) dead.push(o); else { o.position.set(k[0] / M, o.position.y, k[1] / M); o.rotation.y = k[2]; } });
    dead.forEach(o => o.parent.remove(o));
    tea.scale.setScalar(M); tea.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; } }); scene.add(tea);
    const lamp = await load('desk_lamp_arm_01'); lamp.scale.setScalar(M); lamp.position.set(150, 0, 70); lamp.rotation.y = -1.9;
    lamp.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; } }); scene.add(lamp);
  } catch (e) { console.warn('real props missing', e.message); }

  // a pencil and a stack of books, far back, as landscape
  const pencil = G();
  const pb = new THREE.Mesh(new THREE.CylinderGeometry(.95, .95, 22, 6), new THREE.MeshStandardMaterial({ color: '#f3b61f', roughness: .45 }));
  const pw = new THREE.Mesh(new THREE.ConeGeometry(.95, 2.6, 6), new THREE.MeshStandardMaterial({ color: '#e9c89a', roughness: .8 })); pw.position.y = 12.3;
  const pl = new THREE.Mesh(new THREE.ConeGeometry(.3, .8, 10), new THREE.MeshStandardMaterial({ color: '#2b2b2b', roughness: .4 })); pl.position.y = 14;
  pencil.add(pb, pw, pl); pencil.rotation.set(Math.PI / 2, 0, 1.1); pencil.position.set(30, .95, 78);
  pencil.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); scene.add(pencil);
  const books = G(); books.position.set(-96, 0, -76); scene.add(books);
  let by = 0; const R = rnd(11);
  [[36, 4.2, 26], [33, 3.4, 24], [34, 5, 25]].forEach(([w, h, d], i) => {
    const b = G(); b.position.y = by; b.rotation.y = (R() - .5) * .25;
    const cover = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: ['#7b2d26', '#274b6d', '#3d5c3a'][i], roughness: .75 }));
    cover.position.y = h / 2; b.add(cover);
    b.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; });
    books.add(b); by += h;
  });

  return { key, softKey, softRim };
}

// ————————————————————————————————————————————————————————————— the sets
export function makeSets(scene) {
  const S = {};
  const put = (name, g) => { const [x, z] = SPOT[name]; g.position.set(x, 0, z); scene.add(g); S[name] = g; return g; };

  // A · pizzeria: dark red wall, a green booth, a cream table
  {
    const g = G(); g.add(baseplate('#8f3b33'));
    g.add(wall(['#9e2a2b', '#ae3a34', '#bf4d3c']));
    const booth = brick(22, 3, COL.green, { h: 7 }); booth.position.set(0, TOP, -9); g.add(booth);
    const seat = tile(22, 4, '#2b6b3f'); seat.position.set(0, TOP + 3.5, -6.5); g.add(seat);
    const table = G(); table.position.set(0, TOP, 0); g.add(table);
    const topP = plate(11, 7, COL.white); topP.position.y = 4.4; table.add(topP);
    for (let i = 0; i < 6; i++) { const s = tile(1.6, 7, i % 2 ? '#e05252' : COL.white); s.position.set(-4.2 + i * 1.7, 4.8, 0); table.add(s); }
    const leg = brick(2.4, 2.4, COL.dtan, { h: 4.4 }); table.add(leg);
    const candle = round(.5, COL.white, { h: 2.0 }); candle.position.set(3.9, 4.8, 1.6); table.add(candle);
    const flame = mesh(coneGeo(.05, .38, .9), '#ffb703', { trans: true, emit: '#ffb703', ei: 2.5, opacity: .9 }); flame.position.set(3.9, 6.8, 1.6); table.add(flame);
    const frame = printed('', { w: 7, h: 7, bg: '#f2e8cf', edge: '#d9ccab', thick: .3 });
    const pz = mesh(coneGeo(2.4, 2.5, .25), '#e9a84c'); pz.rotation.x = Math.PI / 2; pz.position.set(-10, 16, -11.6); g.add(pz);
    const pzs = mesh(coneGeo(2.0, 2.0, .18), '#d62828'); pzs.rotation.x = Math.PI / 2; pzs.position.set(-10, 16, -11.3); g.add(pzs);
    S.pizzeriaTable = table; put('pizzeria', g);
  }
  // B · school corridor: tan wall, brown lockers
  {
    const g = G(); g.add(baseplate('#a08a63'));
    g.add(wall(['#e6d5b8', '#ddc9a5', '#d6c7a1']));
    for (let i = -2; i < 3; i++) {
      const L = G(); L.position.set(i * 6.6, TOP, -10); g.add(L);
      const b = brick(6, 3, '#8d6e4f', { h: 14 }); L.add(b);
      const d = tile(5.2, .4, '#76593e'); d.position.set(0, 7, 1.6); L.add(d);
      for (let k = 0; k < 3; k++) { const v = tile(3.2, .3, '#d6c7a1'); v.position.set(0, 11 - k * .9, 1.75); L.add(v); }
      const h = round(.22, COL.lgray, { h: .5 }); h.rotation.x = Math.PI / 2; h.position.set(1.9, 6.4, 1.8); L.add(h);
    }
    put('hallway', g);
  }
  // C · the inflation world: indigo to magenta, price tags drifting up like balloons
  {
    const g = G(); g.add(baseplate('#3a0ca3'));
    g.add(wall(['#3a0ca3', '#7209b7', '#b5179e']));
    const floaters = [];
    const vals = ['€', '38,50', '+28 %', '9,99', '4,20', '12,2 %', '€€', '2,80'];
    for (let i = 0; i < 8; i++) {
      const t2 = makePriceTag(2.6, 1.5); t2.userData.update(vals[i], i % 3 === 0);
      const h = G(); h.add(t2);
      const str = brick(.22, .22, COL.white, { h: 3.4, tile: true }); str.position.y = -2.4; h.add(str);
      g.add(h); floaters.push(h);
    }
    g.userData.float = (t, clear) => floaters.forEach((h, i) => {
      const u = ((t * (.055 + (i % 5) * .012) + i * .137) % 1);
      h.position.set(-14 + (i * 4.7) % 30, TOP + 3 + u * 22, -7 + (i % 3) * 5);
      h.rotation.z = .18 * Math.sin(t * 1.2 + i); h.scale.setScalar(.85 + .35 * u);
      h.visible = !(clear && Math.abs(h.position.x) < 13 && h.position.y > TOP + 8);
    });
    g.userData.float(0);
    put('world', g);
  }
  // D · the study: a dark room with a brick CRT and a sofa corner (the chips scene too)
  {
    const g = G(); g.add(baseplate('#5b4c7a'));
    g.add(wall(['#6a5a92', '#7868a0', '#8676ae']));
    const deskB = brick(18, 8, COL.dtan, { h: 5 }); deskB.position.set(-2, TOP, -7); g.add(deskB);
    S.studyDesk = deskB;
    put('study', g);
  }
  // E · the kiosk: ochre wall, brown shelves, goods and price tags
  {
    const g = G(); g.add(baseplate('#b07b2e'));
    g.add(wall(['#e9c46a', '#e2b752', '#dba944']));
    const shelves = [], tags = [], goods = [];
    const gc = [COL.red, COL.teal, COL.purple, COL.blue, COL.lime, COL.orange, COL.azure, COL.pink, COL.yellow, COL.green, COL.red, COL.teal];
    for (let r = 0; r < 3; r++) {
      const sh = brick(30, 5, '#8a5a44', { h: .8 }); sh.position.set(0, TOP + 4.5 + r * 7.4, -8); g.add(sh); shelves.push(sh);
      for (let i = 0; i < 4; i++) {
        const x = -11 + i * 7.3;
        const b = brick(3.2, 2.6, gc[r * 4 + i], { h: 3.4 }); b.position.set(x, TOP + 5.3 + r * 7.4, -8); g.add(b); goods.push(b);
        const t2 = makePriceTag(2.8, 1.6); t2.position.set(x, TOP + 3.6 + r * 7.4, -5.3); g.add(t2); tags.push(t2);
      }
    }
    g.userData.tags = tags; g.userData.goods = goods;
    put('kiosk', g);
  }
  // F · the grill counter: mint wall, green counter
  {
    const g = G(); g.add(baseplate('#2d6a4f'));
    g.add(wall(['#b7e4c7', '#a7d9b9', '#95d5b2']));
    const counter = brick(24, 9, '#1f5c43', { h: 6 }); counter.position.set(0, TOP, -6); g.add(counter);
    const topP = tile(26, 10, COL.lgray); topP.position.set(0, TOP + 6, -6); g.add(topP);
    S.grillCounter = topP;
    put('grill', g);
  }
  // G · the numbers room: dark green vault, where the board and the note live
  {
    const g = G(); g.add(baseplate('#123024'));
    g.add(wall(['#1b4332', '#22553f', '#2d6a4f']));
    const table = brick(20, 10, '#0f2a20', { h: 4 }); table.position.set(0, TOP, -2); g.add(table);
    const topP = tile(22, 11, '#1b4332'); topP.position.set(0, TOP + 4, -2); g.add(topP);
    S.numbersTable = topP;
    put('numbers', g);
  }
  // H · the park: light green, where the wheel stands
  {
    const g = G(); g.add(baseplate('#6aa84f'));
    g.add(wall(['#c5e1a5', '#b8d98f', '#aed581']));
    for (let i = 0; i < 3; i++) {
      const tr = G(); tr.position.set(-13 + i * 13, TOP, -9.5); g.add(tr);
      const tk = round(.6, COL.brown, { h: 4 }); tr.add(tk);
      const c1 = mesh(coneGeo(1.4, 3.0, 3), COL.green); c1.position.y = 4; tr.add(c1);
      const c2 = mesh(coneGeo(.2, 2.0, 2.4), COL.green); c2.position.y = 6.4; tr.add(c2);
    }
    put('park', g);
  }
  // I · the grey world: everything goes to grey, a bench and a clock
  {
    const g = G(); g.add(baseplate('#7b838a'));
    g.add(wall(['#adb5bd', '#a3abb3', '#9aa1a8']));
    put('grey', g);
  }
  // J · the kitchen: warm tiles, green floor
  {
    const g = G(); g.add(baseplate('#5f9178'));
    g.add(wall(['#f2cc8f', '#ebc07f', '#e3b46f']));
    const counter = brick(13, 7, COL.white, { h: 7 }); counter.position.set(-10, TOP, -7); g.add(counter);
    const ctop = tile(14, 8, COL.lgray); ctop.position.set(-10, TOP + 7, -7); g.add(ctop);
    S.kitchenCounter = ctop;
    put('kitchen', g);
  }
  return S;
}
