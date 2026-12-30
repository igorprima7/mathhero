/* עולם תלת־ממדי: אי, גיבור, רובוטים, קירות וסופה. הכול מצורות פשוטות, בלי קבצים חיצוניים. */
(function () {
const T = window.THREE, H = window.Hero, W = window.World = { ok: false, on: {}, enemies: [], balls: [], wallHp: 0, mode: 'lobby' };
let R, scene, cam, sun, island, hero, storm, water, clouds, glider, wall, cv, box, time = 0, size = { w: 1, h: 1 }, spin = 0, drop = 0, shake = 0, dance = 0, aim = 0, env = null, crew = [], crewOn = false;
const mats = {}, geo = {}, parts = [], bolts = [], ray = { v: null };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const M = (c, o) => mats[c + (o || '')] || (mats[c + (o || '')] = o === 'glow' ? new T.MeshBasicMaterial({ color: c }) : new T.MeshLambertMaterial({ color: c, flatShading: true }));
const G = (k, f) => geo[k] || (geo[k] = f());
function box3(w, h, d, c, x = 0, y = 0, z = 0, o) { const m = new T.Mesh(G('b', () => new T.BoxGeometry(1, 1, 1)), M(c, o)); m.scale.set(w, h, d); m.position.set(x, y, z); return m; }
function cyl(r1, r2, h, s, c, x = 0, y = 0, z = 0, o) { const m = new T.Mesh(G(`c${r1},${r2},${h},${s}`, () => new T.CylinderGeometry(r1, r2, h, s)), M(c, o)); m.position.set(x, y, z); return m; }
function ball(r, c, x = 0, y = 0, z = 0, d = 1, o) { const m = new T.Mesh(G(`s${r},${d}`, () => new T.IcosahedronGeometry(r, d)), M(c, o)); m.position.set(x, y, z); return m; }
const shadow = r => { const m = new T.Mesh(G('sh', () => new T.CircleGeometry(1, 20)), mats.sh || (mats.sh = new T.MeshBasicMaterial({ color: 0x0a2140, transparent: true, opacity: .28, depthWrite: false }))); m.rotation.x = -Math.PI / 2; m.scale.setScalar(r); m.position.y = .07; return m; };
const grp = (...a) => { const g = new T.Group(); a.forEach(x => g.add(x)); return g; };

const THEMES = [
  { sky: [0x1f8fff, 0xa8e8ff], grass: 0x62c93a, sand: 0xffdf8a, props: 'factory' },
  { sky: [0x2f7bff, 0xffd9a0], grass: 0x8fd13c, sand: 0xffe3a0, props: 'tower' },
  { sky: [0x1aa6e8, 0xd8fff0], grass: 0x3fbf63, sand: 0xffe9ad, props: 'camp' },
  { sky: [0x5a4bff, 0xffb0e0], grass: 0x4fcf9a, sand: 0xe9d8ff, props: 'lab' },
  { sky: [0x169bff, 0xfff0a8], grass: 0x7ad043, sand: 0xd9e4f0, props: 'mall' },
  { sky: [0xff7a3d, 0xffe08a], grass: 0xa9c93a, sand: 0xffd27a, props: 'market' },
  { sky: [0x2b5cff, 0xc9a8ff], grass: 0x58c94a, sand: 0xffdf8a, props: 'mix' }
];
W.SKINS = H.SKINS; W.DANCES = H.DANCES;
function makeHero(s) { return H.make(s); }
W.weaponColor = c => { if (hero) hero.P.gun.children[1].material = H.K(c); };

const tree = (s, c) => { const g = grp(cyl(.16, .24, 1.4, 6, 0x9a5b2c, 0, .7), H.sph(.95, c, [0, 2, 0]), H.sph(.65, c, [.55, 2.55, .1]), H.sph(.6, c, [-.5, 2.45, .15]), shadow(1)); g.scale.setScalar(s); g.rotation.y = s * 9; return g; };
const pine = (s, c) => { const g = grp(cyl(.14, .2, .9, 6, 0x8a5128, 0, .45), cyl(0, 1, 1.5, 7, c, 0, 1.5), cyl(0, .76, 1.3, 7, c, 0, 2.3), shadow(.9)); g.scale.setScalar(s); return g; };
const crate = c => grp(box3(1, 1, 1, c, 0, .5), box3(1.06, .14, 1.06, 0x7a4a20, 0, .08), box3(1.06, .14, 1.06, 0x7a4a20, 0, .94), shadow(.8));
const house = (w, h, d, c, roof) => { const r = cyl(0, .75, 1, 4, roof, 0, h + .6); r.rotation.y = Math.PI / 4; r.scale.set(w, 1.2, d); return grp(box3(w, h, d, c, 0, h / 2), r, box3(.8, 1.3, .1, 0x5b3520, 0, .65, d / 2), box3(.7, .6, .1, 0xbff1ff, w / 3.4, h * .62, d / 2, 'glow'), box3(.7, .6, .1, 0xbff1ff, -w / 3.4, h * .62, d / 2, 'glow')); };
const at = (o, x, z, r = 0) => { o.position.x = x; o.position.z = z; o.rotation.y += r; return o; };
function landmark(k) {
  const g = new T.Group();
  if (k === 'factory') { g.add(box3(6, 3, 4, 0xe86a3a, 0, 1.5), box3(6.3, .4, 4.3, 0xfff1d0, 0, 3.1), cyl(.5, .7, 5, 8, 0xd9dfee, -1.8, 4), cyl(.5, .7, 4, 8, 0xd9dfee, .2, 3.6), box3(1.6, 1.8, .2, 0x36406e, 1, .9, 2)); for (const x of [-2, -.6]) g.add(box3(.9, .8, .1, 0xffe681, x, 1.8, 2.02, 'glow')); }
  if (k === 'tower') { for (let i = 0; i < 5; i++) g.add(box3(3.4 - i * .45, 1.7, 3.4 - i * .45, i % 2 ? 0xffffff : 0xff4f6d, 0, .85 + i * 1.7)); g.add(cyl(0, 1.2, 1.6, 4, 0xffd400, 0, 9.2)); }
  if (k === 'camp') { for (const [x, c] of [[-2.4, 0xff7a1a], [0.6, 0x26a0ff], [3.4, 0xffd400]]) { const t = cyl(0, 1.5, 2.2, 4, c, x, 1.1); g.add(t); } g.add(cyl(.06, .06, 5, 5, 0xffffff, -4, 2.5), box3(1.4, .8, .05, 0xff3f6e, -3.3, 4.5)); }
  if (k === 'lab') { g.add(box3(6, 2.4, 4, 0xf3f0ff, 0, 1.2)); const d = ball(2, 0x7be9ff, 0, 2.4, 0, 2); g.add(d, box3(1.2, 1.6, .1, 0x5b2fd6, 0, .8, 2.05), cyl(.12, .12, 2, 6, 0xd9dfee, 2.4, 3.2), ball(.4, 0xff4fd8, 2.4, 4.3, 0, 1, 'glow')); }
  if (k === 'mall') { g.add(box3(8, 3.4, 4, 0xfdfdff, 0, 1.7), box3(8.3, .9, 4.3, 0xe11d5a, 0, 3.4), box3(3, 2, .1, 0x9fe8ff, 0, 1, 2.05, 'glow'), cyl(1, 1, .3, 16, 0xffd400, 0, 5)); g.children[3].rotation.x = Math.PI / 2; }
  if (k === 'market') for (const [x, a, b] of [[-3.2, 0xe11d5a, 0xffffff], [0, 0x1f7bff, 0xffffff], [3.2, 0x2fb344, 0xffffff]]) { g.add(box3(2.4, 1, 1.4, 0xb8743a, x, .5), box3(.1, 2.4, .1, 0x7a4a20, x - 1.1, 1.2, .6), box3(.1, 2.4, .1, 0x7a4a20, x + 1.1, 1.2, .6)); for (let i = 0; i < 6; i++) g.add(box3(.45, .12, 2, i % 2 ? a : b, x - 1.12 + i * .45, 2.5, .1)); }
  if (k === 'mix') { g.add(at(house(3, 2.4, 3, 0xffc56b, 0xd4204e), -3, 0), at(house(3.4, 3.6, 3, 0x8fd0ff, 0x5b2fd6), 1.6, -1)); }
  return g;
}
function sky(a, b) { const c = document.createElement('canvas'); c.width = 4; c.height = 256; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256), h = n => '#' + n.toString(16).padStart(6, '0'); g.addColorStop(0, h(a)); g.addColorStop(.62, h(b)); g.addColorStop(1, h(b)); x.fillStyle = g; x.fillRect(0, 0, 4, 256); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }

W.theme = i => {
  if (!W.ok) return; const t = THEMES[i] || THEMES[6];
  if (scene.background) scene.background.dispose(); scene.background = sky(...t.sky); scene.fog.color.set(t.sky[1]);
  if (island) scene.remove(island); island = new T.Group();
  const g = cyl(24, 27, 3, 40, t.grass, 0, -1.5, -8), s = cyl(28, 31, 2, 40, t.sand, 0, -1.55, -8); island.add(g, s);
  island.add(box3(3, .04, 34, t.sand, 0, .01, -10));
  const hill = (x, z, r, c) => { const h = ball(r, c, x, -r * .45, z, 2); island.add(h); };
  hill(-15, -20, 6, t.grass); hill(14, -22, 7, t.grass); hill(4, -30, 8, 0x8fa3b8);
  const lm = landmark(t.props); lm.position.set(-1.5, 0, -22); island.add(lm);
  const gs = [0x2fa84a, 0x1f9a5a, 0x57b83a];
  [[-6, -8], [6.6, -10], [-8, -14], [8.4, -16], [-7, 1], [7, 0], [-11, -5], [11, -7], [-10, -19], [6, 5], [-6, 6]].forEach(([x, z], k) => island.add(at((k % 3 ? tree : pine)(.9 + (k * 7 % 5) * .13, gs[k % 3]), x, z)));
  [[-4.4, -6, 0xd89a52], [4.7, -7.5, 0x4aa3ff], [5.2, -13, 0xd89a52], [-5, -12, 0xffb52e]].forEach(([x, z, c], k) => island.add(at(crate(c), x, z, k)));
  for (let k = 0; k < 26; k++) { const a = k * 2.4, r = 5 + k * .6; if (Math.abs(Math.sin(a) * r) < 2) continue; island.add(at(k % 4 ? cyl(0, .13, .34, 4, 0x3f9d34, 0, .17) : grp(cyl(.02, .02, .4, 3, 0x3f9d34, 0, .2), ball(.12, [0xff5fa2, 0xffffff, 0xffd400][k % 3], 0, .44, 0, 0)), Math.sin(a) * r, Math.cos(a) * r - 6)); }
  island.traverse(o => { if (o.isMesh && !o.material.transparent) o.receiveShadow = true; }); scene.add(island);
};
W.skin = id => { if (!W.ok) return; const s = W.SKINS.find(x => x.id === id) || W.SKINS[0], old = hero; W.cur = s.id; if (old) scene.remove(old); hero = makeHero(s); if (old) { hero.position.copy(old.position); hero.rotation.copy(old.rotation); } if (W.blob) hero.add(hero.blob = shadow(.5)); scene.add(hero); };

W.init = c => {
  cv = c;
  try { R = new T.WebGLRenderer({ canvas: c, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return false; }
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  scene = new T.Scene(); scene.fog = new T.Fog(0xa8e8ff, 26, 70); cam = new T.PerspectiveCamera(50, 1, .1, 160);
  scene.add(new T.HemisphereLight(0xffffff, 0xa8a48a, 1.35)); sun = new T.DirectionalLight(0xfff0d4, 2.7); sun.position.set(-5, 8, 7); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -3.4, right: 3.4, top: 3.6, bottom: -2.4, near: 1, far: 24 }); sun.shadow.normalBias = .014; scene.add(sun, sun.target);
  const rim = new T.DirectionalLight(0x9fd8ff, 1.5); rim.position.set(5, 5, -7); scene.add(rim);
  const es = new T.Scene(); es.background = new T.Color(0x8fb6dc); es.add(ball(3, 0xffffff, -4, 8, 5, 1, 'glow'), box3(60, .1, 60, 0x7d9a5a, 0, -6, 0, 'glow')); env = new T.PMREMGenerator(R).fromScene(es, .03).texture; scene.environment = env;
  /* אנדרואיד עלול לשחרר את הזיכרון הגרפי ברקע. בונים מחדש את ההשתקפויות */
  c.addEventListener('webglcontextrestored', () => setTimeout(() => { env = new T.PMREMGenerator(R).fromScene(es, .03).texture; scene.environment = env; }, 0));
  water = new T.Mesh(new T.CircleGeometry(120, 40), M(0x19a7e8)); water.rotation.x = -Math.PI / 2; water.position.y = -1.6; scene.add(water);
  clouds = new T.Group(); for (let i = 0; i < 9; i++) { const g = grp(ball(1.6, 0xffffff, 0, 0, 0, 1, 'glow'), ball(1.1, 0xffffff, 1.5, -.2, 0, 1, 'glow'), ball(1.2, 0xffffff, -1.5, -.3, 0, 1, 'glow')); g.position.set(-34 + i * 8.5, 12 + (i * 5 % 7), -42 - (i * 3 % 8)); g.scale.y = .6; clouds.add(g); } scene.add(clouds);
  storm = new T.Mesh(new T.CylinderGeometry(1, 1, 40, 40, 1, true), new T.MeshBasicMaterial({ color: 0x8a2be2, transparent: true, opacity: .42, side: T.BackSide, depthWrite: false, fog: false })); storm.position.set(0, 12, -6); storm.r = 60; storm.to = 60; storm.scale.set(60, 1, 60); scene.add(storm);
  wall = new T.Group(); for (let i = 0; i < 4; i++) wall.add(box3(3.6, .3, .2, i % 2 ? 0xc98444 : 0xdd9a55, 0, .18 + i * .32)); wall.add(box3(.2, 1.4, .3, 0x8a5128, -1.6, .7), box3(.2, 1.4, .3, 0x8a5128, 1.6, .7)); wall.position.z = -2.1; wall.visible = false; scene.add(wall);
  glider = grp(box3(3.4, .1, 1.3, 0xff3f8e, 0, 3.6), box3(1.1, .12, 1.34, 0xffd400, 0, 3.61), box3(.04, 1.6, .04, 0xffffff, -.55, 2.8), box3(.04, 1.6, .04, 0xffffff, .55, 2.8)); glider.visible = false; scene.add(glider);
  ray.v = new T.Vector3(); W.ok = true; W.theme(6); W.skin('rookie'); return true;
};
W.resize = (w, h) => { if (!W.ok || !w || !h) return; size = { w, h }; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
W.setMode = m => { W.mode = m; if (m === 'drop') { drop = 1; dance = 0; } };
W.storm = f => { if (storm) storm.to = 60 - 36 * f; };
W.dance = v => { dance = v; };
/* שני חברי צוות עומדים מאחור בלובי */
W.crew = v => { crewOn = v; if (!W.ok) return; crew.forEach(g => scene.remove(g)); crew = []; if (!v) return; const n = W.SKINS.length, i = W.SKINS.findIndex(s => s.id === W.cur); [1, 2].forEach(k => { const g = H.make(W.SKINS[(i + k) % n]); g.v = k; crew.push(g); scene.add(g); }); };
/* טלפון חלש: קודם מורידים רזולוציה, ואם עדיין איטי מוותרים על צללים */
let slow = 0, low = 0;
W.pace = dt => { slow += ((dt > .034 ? 1 : 0) - slow) * .02; if (slow < .7 || low > 1 || !W.ok) return; slow = 0; if (!low++) { R.setPixelRatio(1); W.resize(size.w, size.h); } else { sun.castShadow = false; hero.add(hero.blob = shadow(.5)); W.blob = true; } };
W.info = () => ({ geo: R.info.memory.geometries, tex: R.info.memory.textures, kids: scene.children.length, tri: R.info.render.triangles, calls: R.info.render.calls });
W.spinBy = v => { spin += v; };

/* ---- רובוטים ---- */
function robot(boss, gold) { const g = H.bot(boss, gold); g.add(shadow(.7)); return g; }
W.spawn = (hp, boss, slot, gold) => {
  if (!W.ok) { W.enemies.push({ hp, max: hp, boss, gold }); return; }
  const m = robot(boss, gold), sc = boss ? 1.9 : gold ? 1.2 : 1.05, e = { m, hp, max: hp, boss, gold, sc, slot, x: boss ? 0 : [-2.7, 0, 2.7][slot], z: boss ? -11 : [-9.5, -12, -10][slot], ph: Math.random() * 6, cd: 1.6 + slot * 1.3 + Math.random() * 1.5, hit: 0, in: 0 };
  e.bar = box3(1.2, .16, .04, 0x5bff7a, 0, 2.75, .02, 'glow'); m.add(box3(1.3, .24, .03, 0x14205c, 0, 2.75, 0, 'glow'), e.bar); m.position.set(e.x, 8, e.z); m.scale.setScalar(sc); scene.add(m); W.enemies.push(e);
};
const proj = (x, y, z) => { ray.v.set(x, y, z).project(cam); return { x: (ray.v.x + 1) / 2 * size.w, y: (1 - ray.v.y) / 2 * size.h }; };
W.pos = e => { if (!W.ok || !e.m) return { x: size.w / 2, y: 60 }; const p = e.m.position; return proj(p.x, p.y + 2.75 * e.sc, p.z); };
function burst(p, c, n) { for (let i = 0; i < n; i++) { const m = box3(.16, .16, .16, c, p.x, p.y, p.z, 'glow'); scene.add(m); parts.push({ m, v: new T.Vector3((Math.random() - .5) * 7, Math.random() * 7, (Math.random() - .5) * 7), t: .7 }); } }
function bolt(a, b, c) { const d = b.clone().sub(a), m = cyl(.05, .05, 1, 5, c, 0, 0, 0, 'glow'); m.scale.y = d.length(); m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); scene.add(m); bolts.push({ m, t: .1 }); }
W.shoot = (sx, sy, gun) => {
  if (!W.ok) { const e = W.enemies[0]; if (e) damage(e, gun.dmg, false); return !!e; }
  const from = new T.Vector3(.45, 1.5, -1).add(hero.position); aim = .25;
  let bb = null, bd = 34; W.balls.forEach(b => { const p = proj(b.m.position.x, b.m.position.y, b.m.position.z), d = Math.hypot(p.x - sx, p.y - sy); if (d < bd) { bd = d; bb = b; } });
  if (bb) { bolt(from, bb.m.position.clone(), gun.color); burst(bb.m.position, 0xb7ff3c, 6); kill(bb); W.on.block && W.on.block(sx, sy); return true; }
  let best = null, bs = 1.25, head = false;
  W.enemies.forEach(e => { const p = e.m.position, c = proj(p.x, p.y + 1.2 * e.sc, p.z), top = proj(p.x, p.y + 2.4 * e.sc, p.z), h = Math.max(26, c.y - top.y), d = Math.hypot((sx - c.x) / (h * .85), (sy - c.y) / (h * 1.2)); if (d < bs) { bs = d; best = e; head = sy < c.y - h * .18; } });
  if (!best) { ray.v.set(sx / size.w * 2 - 1, 1 - sy / size.h * 2, .5).unproject(cam); const d = ray.v.clone().sub(cam.position).normalize(); bolt(from, cam.position.clone().addScaledVector(d, 24), gun.color); return false; }
  const q = best.m.position.clone(); q.y += (head ? 1.8 : 1) * best.sc; bolt(from, q, gun.color); burst(q, gun.color, 5); const an = Math.atan2(q.x, q.z); hero.rotation.y = an < 0 ? an + 2 * Math.PI : an;
  if (gun.splash) W.enemies.slice().forEach(e => { if (e !== best) damage(e, 1, false); });
  damage(best, gun.dmg * (head ? 2 : 1), head); return true;
};
function damage(e, n, head) {
  const p = W.pos(e); e.hp -= n; e.hit = .18; if (e.bar) { const k = Math.max(.01, e.hp / e.max); e.bar.scale.x = 1.2 * k; e.bar.position.x = .6 * (1 - k); } W.on.hit && W.on.hit(n, head, p);
  if (e.hp <= 0) { W.enemies.splice(W.enemies.indexOf(e), 1); if (W.ok) { const q = e.m.position.clone(); q.y += 1.2; burst(q, 0x5fe0ff, 18); const b = cyl(.5, .5, 14, 10, 0x9ff0ff, q.x, 7, q.z, 'glow'); scene.add(b); bolts.push({ m: b, t: .35, beam: 1 }); scene.remove(e.m); } W.on.kill && W.on.kill(e, p); }
}
/* מכת־על: ברק מהשמיים על כל הרובוטים שבזירה */
W.superHit = n => {
  shake = calm ? 0 : .7; W.clearBalls();
  W.enemies.slice().forEach(e => { if (W.ok) { const p = e.m.position, m = cyl(.7, .7, 16, 12, 0xffe100, p.x, 8, p.z, 'glow'); scene.add(m); bolts.push({ m, t: .35, beam: 1 }); burst(p.clone().setY(p.y + 1.2 * e.sc), 0xffe100, 22); } damage(e, n, false); });
};
function kill(b) { scene.remove(b.m); const i = W.balls.indexOf(b); if (i >= 0) W.balls.splice(i, 1); }
W.buildWall = () => { W.wallHp = 3; if (W.ok) { wall.visible = true; wall.scale.y = .01; } };
/* שתי טעויות: הרובוטים יורים מטח, הגיבור נופל על הגב, ואז קוראים ל־done */
let ko = null, down = 0, downTo = 0, stars = null;
W.knock = (hit, done) => { if (!W.ok) { hit(true); done(); return; } W.clearBalls(); ko = { t: 0, shot: 0, hits: 0, hit, done, end: 0 }; };
W.rise = () => { ko = null; downTo = 0; };
const KO = 4;
function knockStep(dt) {
  ko.t += dt;
  while (ko.shot < KO && ko.t > .55 + ko.shot * .24 && W.enemies.length) { const e = W.enemies[ko.shot++ % W.enemies.length], b = ball(.3, 0x9be82c, e.m.position.x, 1.5 * e.sc, e.z + .8, 1, 'glow'); e.hit = .15; scene.add(b); W.balls.push({ m: b, t: 0, a: b.position.clone(), ko: true }); W.on.enemyShot && W.on.enemyShot(); }
  if (ko.end && (ko.end += dt) > 1.35) { const f = ko.done; ko = null; f(); }
}
W.clearBalls = () => W.balls.slice().forEach(kill);
W.reset = () => { W.enemies.forEach(e => e.m && scene.remove(e.m)); W.enemies.length = 0; if (W.ok) { W.clearBalls(); W.chestEnd(); wall.visible = false; W.crew(false); hero.position.set(0, 0, 0); glider.visible = false; } W.wallHp = 0; dance = 0; ko = null; down = downTo = 0; if (W.ok) { hero.rotation.x = 0; if (stars) stars.visible = false; } };
/* תמונות לחנות: מציירים כל דמות פעם אחת */
const pics = {};
W.portrait = id => {
  if (!W.ok) return ''; if (pics[id]) return pics[id];
  const s = new T.Scene(), c = new T.PerspectiveCamera(30, 1, .1, 20), g = H.make(W.SKINS.find(x => x.id === id)), l = new T.DirectionalLight(0xffffff, 2.4); l.position.set(-3, 5, 6); s.environment = env; const l2 = new T.DirectionalLight(0x9fd8ff, 2); l2.position.set(4, 3, -5); s.add(new T.HemisphereLight(0xffffff, 0xa8a48a, 1.2), l, l2, g);
  const hh = g.scale.y / 1.07; H.rest(g); g.P.gun.visible = false; g.rotation.y = -.35; g.P.armL.rotation.z = -.2 - g.P.wide; g.P.armR.rotation.z = .2 + g.P.wide; c.position.set(0, 1.86 * hh, 2.2 * hh); c.lookAt(0, 1.8 * hh, 0);
  const pr = R.getPixelRatio(); R.setPixelRatio(1); R.setSize(320, 320, false); const a = R.getClearAlpha(); R.setClearColor(0, 0); R.render(s, c); pics[id] = cv.toDataURL('image/png'); R.setClearColor(0, a); R.setPixelRatio(pr); W.resize(size.w, size.h); return pics[id];
};
/* ---- תיבת אוצר: נוחתת, רועדת, נפתחת ופולטת מטבעות. שאר העולם קפוא ---- */
let box0 = null, coins = [];
function buildChest(gold) {
  const wood = gold ? 0xffc21a : 0xb0692f, dark = gold ? 0xe89a00 : 0x8a4d20, band = gold ? 0x7a2bf0 : 0xffd02e, w = 1.3, d = .86, h = .6, r = d / 2;
  const half = (rad, len, c, x = 0) => { const m = new T.Mesh(G(`half${rad},${len}`, () => new T.CylinderGeometry(rad, rad, len, 18, 1, false, 0, Math.PI).rotateZ(Math.PI / 2)), M(c)); m.position.set(x, 0, r); return m; };
  const g = grp(box3(w, h, d, wood, 0, h / 2), box3(w + .02, .05, d + .02, dark, 0, h * .36), box3(w + .02, .05, d + .02, dark, 0, h * .7), box3(w + .06, .09, d + .06, band, 0, .05), box3(w - .1, .02, d - .1, 0xfff3a0, 0, h + .01, 0, 'glow'));
  const lid = grp(half(r, w, wood), box3(w + .05, .08, d + .05, band, 0, .03, r));
  for (const x of [-.46, .46]) { g.add(box3(.13, h + .02, d + .05, band, x, h / 2)); lid.add(half(r + .03, .13, band, x)); }
  lid.add(box3(.24, .28, .08, band, 0, -.02, d + .03), box3(.07, .12, .04, 0x2b3047, 0, -.03, d + .08)); lid.position.set(0, h, -r); g.add(lid); g.lid = lid;
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  g.beam = new T.Mesh(G('beam', () => new T.CylinderGeometry(1.5, .5, 5, 24, 1, true).translate(0, 2.5, 0)), new T.MeshBasicMaterial({ color: gold ? 0xffe96b : 0xfff6c0, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false })); g.beam.position.y = h; g.add(g.beam, shadow(.95)); return g;
}
W.chest = (gold, opened) => { if (!W.ok) { opened(); return; } W.chestEnd(); W.clearBalls(); const g = buildChest(gold); g.position.set(0, 5, 2.6); scene.add(g); box0 = { g, gold, opened, t: 0, size: gold ? 1.28 : 1 }; g.scale.setScalar(box0.size); };
W.chestEnd = () => { if (box0) { scene.remove(box0.g); box0.g.beam.material.dispose(); } box0 = null; coins.forEach(c => scene.remove(c.m)); coins = []; };
W.chestPos = () => { if (!box0) return { x: size.w / 2, y: size.h * .7 }; return proj(0, .8 * box0.size, 2.6); };
W.chestStep = dt => {
  if (!box0) return; const b = box0, g = b.g, t0 = b.t, OPEN = b.gold ? 1.7 : 1.25; b.t += dt; time += dt;
  const c = size.h > size.w ? [0, 2.9, 7.9, 0, 1.75, 2.6, 46] : [0, 2.3, 7, 0, 1.45, 2.6, 46], k = Math.min(1, dt * 6); ['x', 'y', 'z', 'tx', 'ty', 'tz', 'f'].forEach((q, i) => cp[q] += (c[i] - cp[q]) * k);
  const f = Math.min(1, b.t / .4), land = t0 < .4 && b.t >= .4; g.position.y = b.t < .4 ? 5 * (1 - f * f) : Math.abs(Math.sin((b.t - .4) * 11)) * .28 * Math.max(0, 1 - (b.t - .4) * 3); if (land) { shake = calm ? 0 : .2; W.on.chest && W.on.chest('land'); }
  const wob = b.t > .6 && b.t < OPEN && !calm ? (b.t - .6) / (OPEN - .6) : 0; g.rotation.z = Math.sin(b.t * 42) * .07 * wob; g.rotation.y = -.2 + Math.sin(b.t * 31) * .05 * wob; const s = b.size * (1 + wob * .08); g.scale.set(s, s, s);
  if (t0 < OPEN && b.t >= OPEN) { shake = calm ? 0 : b.gold ? .5 : .25; for (let i = 0; i < (b.gold ? 80 : 30); i++) { const m = cyl(.075, .075, .03, 10, i % 5 ? 0xffd02e : 0xfff0a0, 0, .7 * b.size, 2.6); scene.add(m); const a = Math.random() * 6.28, q = .4 + Math.random() * 1.3; coins.push({ m, v: new T.Vector3(Math.cos(a) * q, 3.4 + Math.random() * 3, Math.sin(a) * q * .7), t: Math.random() * .35, r: 4 + Math.random() * 9 }); } W.on.chest && W.on.chest('open'); b.opened(); }
  if (b.t >= OPEN) { const o = Math.min(1, (b.t - OPEN) / .35), e = 1 + 2.7 * (o - 1) ** 3 + 1.7 * (o - 1) ** 2; g.lid.rotation.x = -1.95 * e; g.beam.material.opacity = (.26 + Math.sin(time * 5) * .06) * o; g.beam.rotation.y = time; }
  for (let i = coins.length; i--;) { const p = coins[i]; if ((p.t -= dt) > 0) { p.m.visible = false; continue; } p.m.visible = true; p.v.y -= 9 * dt; p.m.position.addScaledVector(p.v, dt); p.m.rotation.x += p.r * dt; p.m.rotation.z += p.r * .6 * dt; if (p.m.position.y < .06) { p.m.position.y = .06; p.v.set(0, 0, 0); p.r = 0; p.m.rotation.set(0, 0, 0); } }
  shake = Math.max(0, shake - dt); cam.position.set(cp.x + (Math.random() - .5) * shake * .5, cp.y + (Math.random() - .5) * shake * .5, cp.z); cam.fov = cp.f; cam.updateProjectionMatrix(); cam.lookAt(cp.tx, cp.ty, cp.tz); R.render(scene, cam);
};
W.hurt = () => { shake = calm ? 0 : .35; };

const cp = { x: 0, y: 2, z: 6, tx: 0, ty: 1, tz: 0, f: 50 };
W.update = dt => {
  if (!W.ok) return; time += dt; const P = hero.P, m = W.mode, tall = size.h > size.w, act = m === 'action' || m === 'quiz';
  let c;
  if (m === 'lobby') { const short = size.h < size.w * 1.95; c = tall ? (dance ? [0, 1.75, short ? 8 : 7.2, 0, short ? .42 : .75, 0, 46] : short ? [0, 1.75, 7.7, 0, .62, 0, 46] : [0, 1.75, 6.7, 0, .98, 0, 46]) : [0, 1.7, 5.6, 0, 1.2, 0, 42]; hero.rotation.y = spin + Math.sin(time * .6) * .18; }
  else if (m === 'win') { c = [Math.sin(time * .5) * 1.6, 1.8, tall ? 7 : 5.4, 0, 1.2, 0, 48]; hero.rotation.y = 0; }
  else if (m === 'drop') { drop = Math.max(0, drop - dt / 2.6); const y = 26 * drop * drop; hero.position.y = y; hero.rotation.y = Math.PI; glider.visible = drop > .12; glider.position.set(0, y, 0); c = [2.2, y + 3.4, 8, 0, y * .9 + 1, -3, 60]; if (!drop) { W.setMode('quiz'); burst(new T.Vector3(0, .3, 0), 0xffffff, 12); W.on.landed && W.on.landed(); } }
  else if (ko || downTo) c = tall ? [2.5, 2.7, 6.2, .1, .75, -1.6, 54] : [2.6, 2.1, 5, .1, .55, -1.2, 46];
  else c = tall ? [-.9, 3.5, 6.2, 0, 1.3, -6, 58] : [-1.3, 3, 5.4, .2, 1.5, -6, 48];
  const k = Math.min(1, dt * (m === 'drop' ? 12 : 5)); ['x', 'y', 'z', 'tx', 'ty', 'tz', 'f'].forEach((q, i) => cp[q] += (c[i] - cp[q]) * k);
  shake = Math.max(0, shake - dt); cam.position.set(cp.x + (Math.random() - .5) * shake * .7, cp.y + (Math.random() - .5) * shake * .7, cp.z); cam.lookAt(cp.tx, cp.ty, cp.tz); if (Math.abs(cam.fov - cp.f) > .05) { cam.fov = cp.f; cam.updateProjectionMatrix(); }
  /* תנועת הגיבור */
  const br = Math.sin(time * 2.4); H.rest(hero); P.head.position.y = P.headY + br * .006; if (m !== 'drop') hero.position.y = 0;
  P.gun.visible = true; aim = Math.max(0, aim - dt); if (P.cape) P.cape.rotation.x = Math.sin(time * 2) * .03 + (m === 'drop' ? .35 : 0);
  if (m === 'lobby' || m === 'win') H.idle(hero, time, 1);
  crew.forEach(g => { const d = g.v === 1 ? 1 : -1, tl = size.h > size.w; g.visible = m === 'lobby' && !dance; g.position.set(d * (tl ? .82 : 1.25), 0, tl ? -1.35 : -.9); g.rotation.y = -d * .22; H.rest(g); H.idle(g, time + d, 2); });
  if (act) { if (!aim) hero.rotation.y += (Math.PI - hero.rotation.y) * k; P.body.rotation.y = -.25; P.armR.rotation.set(-1.3 - (aim > .15 ? .2 : 0), .22, .12 + P.wide); P.armR.elbow.rotation.x = -.25; P.armL.rotation.set(-1.2, -.1, .42 - P.wide); P.armL.elbow.rotation.set(-.45, 0, .55); P.head.rotation.y = .22; P.legL.rotation.x = -.38; P.legL.knee.rotation.x = .38; P.legR.rotation.x = .28; P.legR.knee.rotation.x = .12; P.legL.rotation.z = -.1; P.legR.rotation.z = .1; }
  if (m === 'drop') { P.armL.rotation.set(-2.9, 0, -.25); P.armR.rotation.set(-2.9, 0, .25); P.legL.rotation.x = .35 + br * .12; P.legL.knee.rotation.x = .5; P.legR.rotation.x = -.2; P.legR.knee.rotation.x = .7; }
  down += (downTo - down) * Math.min(1, dt * (downTo ? 6 : 5)); if (down < .004) down = 0;
  if (hero.blob) hero.blob.visible = down < .1;
  hero.rotation.x = down * Math.PI / 2; if (down) { const L = (o, x, z, e) => { o.rotation.x += (x - o.rotation.x) * down; o.rotation.z += (z - o.rotation.z) * down; const j = o.elbow || o.knee; j.rotation.x += (e - j.rotation.x) * down; j.rotation.z *= 1 - down; }; hero.position.y = down * .2 + Math.sin(down * Math.PI) * .25; hero.rotation.y += (Math.PI - hero.rotation.y) * down; L(P.armL, .1, -1.25, -.35); L(P.armR, .1, 1.1, -.2); L(P.legL, -.12, -.22, .3); L(P.legR, -.5, .2, .95); P.body.rotation.y *= 1 - down; P.head.rotation.set(0, 0, .22 * down); }
  if (!stars) { stars = new T.Group(); for (let i = 0; i < 4; i++) stars.add(new T.Mesh(G('star', () => { const q = new T.Shape(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5, r = k % 2 ? .045 : .11; q[k ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } return new T.ExtrudeGeometry(q, { depth: .03, bevelEnabled: false }); }), M(0xffe100, 'glow'))); scene.add(stars); }
  stars.visible = downTo === 1 && down > .9; if (stars.visible) { stars.position.set(0, .85, 1.95 * hero.scale.y); stars.children.forEach((s, i) => { const a = time * 3 + i * 1.571; s.position.set(Math.cos(a) * .42, Math.sin(time * 5 + i) * .04, Math.sin(a) * .26); s.rotation.y = time * 2; }); }
  if (dance && (m === 'lobby' || m === 'win')) H.pose(hero, dance, time);
  if (ko) knockStep(dt);
  /* רובוטים */
  W.enemies.forEach(e => {
    e.in = Math.min(1, e.in + dt * 1.6); e.hit = Math.max(0, e.hit - dt); const live = m === 'action' ? 1 : .35;
    e.ph += dt * live * (e.gold ? 1.7 : 1); const amp = e.boss ? 1.7 : 1.05, hop = .12 + Math.sin(e.ph * 3) * .1 + Math.max(0, Math.sin(e.ph * 2.1)) ** 6 * (e.boss ? .4 : .8);
    e.m.position.set((e.x + Math.sin(e.ph * 1.5) * amp) * (tall ? .66 : 1), 8 * (1 - e.in) ** 2 + hop, e.z); if (downTo) e.m.position.y += Math.abs(Math.sin(time * 7 + e.x)) * .35; e.m.rotation.y = Math.sin(e.ph) * .25; e.m.rotation.z = e.hit ? (Math.random() - .5) * .3 : 0;
    e.m.scale.setScalar(e.sc * (e.hit ? 1.12 : 1));
    if (m === 'action' && e.in === 1 && (e.cd -= dt) < 0) { e.cd = (e.boss ? 1.9 : 3.4) + Math.random() * 1.6; const b = ball(.32, 0x9be82c, e.m.position.x, 1.5 * e.sc, e.z + .8, 1, 'glow'); scene.add(b); W.balls.push({ m: b, t: 0, a: b.position.clone() }); }
  });
  W.balls.slice().forEach(b => { b.t += dt / (b.ko ? .5 : 1.9); const t = b.t; b.m.position.set(b.a.x * (1 - t), b.a.y * (1 - t) + 1.2 * t + Math.sin(t * Math.PI) * 1.8, b.a.z * (1 - t)); b.m.scale.setScalar(1 + Math.sin(time * 20) * .1);
    if (b.ko) { if (t >= 1) { burst(new T.Vector3(0, 1.2, 0), 0x9be82c, 12); kill(b); W.hurt(); if (ko) { const last = ++ko.hits === KO; ko.hit(last); if (last) { downTo = 1; ko.end = .001; } } } }
    else if (W.wallHp && b.m.position.z > -2.4) { burst(b.m.position, 0xdd9a55, 8); kill(b); if (!--W.wallHp) wall.visible = false; W.on.wall && W.on.wall(); }
    else if (t >= 1) { burst(b.m.position, 0x9be82c, 10); kill(b); W.hurt(); W.on.hurt && W.on.hurt(8); } });
  if (wall.visible) wall.scale.y += (1 - wall.scale.y) * Math.min(1, dt * 14);
  for (let i = parts.length; i--;) { const p = parts[i]; p.t -= dt; p.v.y -= 14 * dt; p.m.position.addScaledVector(p.v, dt); p.m.scale.setScalar(Math.max(.01, .16 * p.t / .7)); if (p.t <= 0) { scene.remove(p.m); parts.splice(i, 1); } }
  for (let i = bolts.length; i--;) { const b = bolts[i]; b.t -= dt; if (b.beam) b.m.scale.x = b.m.scale.z = Math.max(.01, b.t / .35); if (b.t <= 0) { scene.remove(b.m); bolts.splice(i, 1); } }
  storm.r += (storm.to - storm.r) * dt; storm.scale.set(storm.r, 1, storm.r); storm.rotation.y += dt * .05; storm.material.opacity = Math.max(0, (60 - storm.r) / 36) * .5 + (storm.r < 58 ? Math.sin(time * 2) * .03 : 0);
  clouds.position.x = Math.sin(time * .03) * 8; R.render(scene, cam);
};
})();
