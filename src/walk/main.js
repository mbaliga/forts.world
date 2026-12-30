// First-person walk of one fort (prototype; the fort module is chosen at build time as 'walk-fort'). One self-contained page: geometry is built from the hand trace,
// textures are painted procedurally, nothing is fetched. See docs/walk/README.md for the plan this belongs to.
import * as THREE from 'three';
import { loadScans, applySet } from './scans.js';
import { Sky } from 'three/examples/jsm/objects/Sky.js';
import { Water } from 'three/examples/jsm/objects/Water.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { HBAOPass } from 'three/examples/jsm/postprocessing/HBAOPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { MeshBVH } from 'three-mesh-bvh';
import { buildFort, LABELS, META } from 'walk-fort';
import { infoAt, inside, distToPoly, offset } from './kit.js';
import { triplanar, SHARED } from './triplanar.js';
import * as TX from './tex.js';
import { Walker } from './player.js';
import { Eagle } from './eagle.js';
import { makeGrass } from './grass.js';
import { makePlants } from './plants.js';

const $ = (id) => document.getElementById(id);
const coarse = matchMedia('(pointer: coarse)').matches;
const small = Math.min(screen.width, screen.height) < 700;
const MOBILE = coarse || small;
const Q = MOBILE
  ? { pr: Math.min(devicePixelRatio, 1.5), tex: 512, shadow: 1024, water: 256, aa: false, ao: false }
  : { pr: Math.min(devicePixelRatio, 2), tex: 1024, shadow: 2048, water: 512, aa: true, ao: true };
if (/[?&]ao=0/.test(location.search)) Q.ao = false;
const FIXED = /[?&]fixed=1/.test(location.search);           // no frame-rate adaptation (for screenshots)

// ------------------------------------------------------------------ renderer and scene
const canvas = $('c');
// Without WebGL 2 the scene can't be built: say so on the opening card instead of waiting forever.
function noWebGL() {
  const l = document.getElementById('loading');
  if (l) l.innerHTML = 'This browser can\u2019t show 3D here (WebGL is off or not supported). Try an up-to-date Chrome, Edge, Firefox or Safari, or turn on hardware acceleration. <a href="/#walk">Back to forts.world</a>';
  for (const id of ['start', 'startfly']) { const b = document.getElementById(id); if (b) b.hidden = true; }
}
let renderer;
try {
  if (!document.createElement('canvas').getContext('webgl2')) throw new Error('no webgl2');
  renderer = new THREE.WebGLRenderer({ canvas, antialias: Q.aa, powerPreference: 'high-performance' });
} catch (e) { noWebGL(); throw e; }
renderer.setPixelRatio(Q.pr); renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.55;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(MOBILE ? 70 : 68, innerWidth / innerHeight, 0.1, 4500);
const FOV = camera.fov;

// ------------------------------------------------------------------ world
const B = buildFort();
const N = Q.tex;
const sets = { basalt: TX.basaltAshlar(N), plaster: TX.limePlaster(N), paving: TX.paving(N), ground: TX.ground(N), wood: TX.wood(N >> 1), tile: TX.roofTiles(N >> 1), ...(META.materials || []).reduce((o, k) => (o[k] = TX[k](k === 'tilework' ? N >> 1 : N), o), {}) };
SHARED.uMacro.value = TX.macro(256);
const aniso = renderer.capabilities.getMaxAnisotropy();
for (const s of Object.values(sets)) for (const t of [s.map, s.normalMap, s.roughMap]) t.anisotropy = Math.min(aniso, MOBILE ? 4 : 8);
const M = {};
const opts = { basalt: { color: 0xe0d8cc, env: 0.8, moss: 1 }, plaster: { color: 0xf1e9dc, moss: 0.7 }, paving: { color: 0xe4d6c2, env: 0.75, moss: 0.55 }, ground: { color: 0xe6dccb, macroScale: 0.02, detile: 1 }, wood: { tide: 0, color: 0xc7b39a }, tile: { tide: 0, color: 0xe8dcd0, env: 0.7 }, sandstone: { tide: 0, color: 0xf0e4d4, moss: 0.5 }, tilework: { tide: 0, env: 1.2, color: 0xffffff } };
for (const k of Object.keys(sets)) { opts[k] ||= {}; M[k] = triplanar(sets[k], opts[k]); M[k + ':a'] = triplanar(sets[k], { ...opts[k], assumed: true }); }
// photo-scanned materials replace the painted stand-ins once they arrive (see scans.js); the walk opens without them
// where the scanned stone lives: ?assets= wins, then the base the build was given (the site puts it at /walk/materials)
const ASSETS = new URLSearchParams(location.search).get('assets') || __WALK_ASSETS__;
// Fetched once the scene is built, and only the sets its meshes use; phones get the 1024 px copies.
function usedScanKeys() {
  const inv = new Map(), use = META.scans || {}, keys = new Set();
  for (const k of Object.keys(M)) { if (k.endsWith(':a')) continue; inv.set(M[k], k); if (M[k + ':a']) inv.set(M[k + ':a'], k); }
  scene.traverse((o) => { for (const m of [].concat(o.material || [])) { const k = inv.get(m); if (k) keys.add(use[k] || k); } });
  return [...keys];
}
const startScans = () => loadScans(ASSETS, renderer, Math.min(aniso, MOBILE ? 4 : 8), usedScanKeys(), MOBILE).then((scans) => {
  // a fort can borrow another scan for one of its materials (Sindhudurg's walls are rubble, not coursed blocks) and
  // warm or cool a scan toward the stone in photos of the fort (Gwalior's sandstone is honey-buff, not grey)
  const use = META.scans || {}, tint = META.scanTint || {};
  for (const k of Object.keys(M)) {
    if (k.endsWith(':a')) continue;
    const set = scans[use[k] || k]; if (!set) continue;
    for (const mm of [M[k], M[k + ':a']]) { applySet(mm, set); if (tint[k]) mm.color.set(tint[k]); }
  }
  window.__walk && (window.__walk.scans = Object.keys(scans));
});
M.iron = new THREE.MeshStandardMaterial({ color: 0x2b2b2a, roughness: 0.55, metalness: 0.8 }); M['iron:a'] = M.iron;
M.hill = new THREE.MeshStandardMaterial({ color: 0x4f5d3c, roughness: 1, side: THREE.DoubleSide });   // seen from inside the ring M['hill:a'] = M.hill;

// mainland hills: a low ring 1.3-2.6 km out to the north, east and south, open to the Arabian Sea in the west
if (META.hills) {
  const g = new THREE.CylinderGeometry(1, 1, 1, 160, 6, true); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getZ(i), p.getX(i)), t = p.getY(i) + 0.5;     // t 0 bottom .. 1 top
    const west = Math.max(0, Math.cos(a - META.hills.openTo)) ** 3;      // 1 towards the open sea
    const r = 1500 + 600 * Math.sin(a * 3.1) * 0.5 + 400 * Math.sin(a * 7.3) ** 2 + 900 * west;
    const hgt = (70 + 60 * Math.sin(a * 5.7) ** 2 + 35 * Math.sin(a * 13.1)) * (1 - west * 0.97);
    const rr = r + (1 - t) * 380;
    p.setXYZ(i, Math.cos(a) * rr, -4 + t * t * hgt, Math.sin(a) * rr);
  }
  g.computeVertexNormals();
  B.add(g, 'hill', LABELS.backdrop, { collide: false });
}
for (const m of B.meshes(M)) { if (m.name.startsWith('hill')) { m.castShadow = false; m.receiveShadow = false; } scene.add(m); }

const col = B.collider();
col.geo.boundsTree = new MeshBVH(col.geo, { maxLeafTris: 8 });
const colMesh = new THREE.Mesh(col.geo);

// grass over the open ground of the island
{
  let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (const p of B.outline) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.y); z1 = Math.max(z1, p.y); }
  const grass = makeGrass({
    count: MOBILE ? 14000 : 42000, bounds: [x0, z0, x1, z1], collider: col.geo.boundsTree, wind: SHARED.uTime,
    isGround: (hit) => hit.point.y > 1.3 && infoAt(col.table, Math.floor(hit.face.a / 3)) === LABELS.ground && inside(B.outline, hit.point.x, hit.point.z),
  });
  scene.add(grass);
  // tufts in the joints of the wall-walk and bastion tops, as on the real ramparts
  const labelAt = (hit) => infoAt(col.table, Math.floor(hit.face.a / 3));
  if (B.walkY) scene.add(makeGrass({
    count: MOBILE ? 1500 : 4500, bounds: [x0, z0, x1, z1], collider: col.geo.boundsTree, wind: SHARED.uTime, seed: 7, size: 0.75,
    isGround: (hit) => { const l = labelAt(hit); return hit.point.y > B.walkY - 0.1 && hit.point.y < B.walkY + 0.3 && (l === LABELS.wall || (l && l.name && l.name.startsWith('Bastion'))); },
  }));
  const plants = makePlants({
    bounds: [x0, z0, x1, z1], collider: col.geo.boundsTree, wind: SHARED.uTime, ...(() => { const pl = META.plants || { shrubs: 1600, trees: 45, palms: 0 }, k = MOBILE ? 0.33 : 1; return { shrubs: Math.round(pl.shrubs * k), trees: Math.round(pl.trees * k), palms: Math.round((pl.palms || 0) * k) }; })(),
    isGround: (hit) => hit.point.y > 1.6 && labelAt(hit) === LABELS.ground && inside(B.outline, hit.point.x, hit.point.z),
    nearWall: (x, z) => distToPoly(B.wallPath, x, z),
  });
  scene.add(plants);
  // on a hill fort the slopes and the land round the walls are in view too, above all from the air: scrub and trees there
  if (B.terrainBounds) {
    const k = MOBILE ? 0.3 : 1;
    scene.add(makePlants({
      bounds: B.terrainBounds, collider: col.geo.boundsTree, wind: SHARED.uTime, shrubs: Math.round(12000 * k), trees: Math.round(1200 * k), palms: 0,
      isGround: (hit) => labelAt(hit) === LABELS.ground && !inside(B.outline, hit.point.x, hit.point.z), nearWall: () => 30,
    }));
  }
}

// ------------------------------------------------------------------ sky, sun, sea
const sky = new Sky(); sky.scale.setScalar(4000); scene.add(sky);
const skyU = sky.material.uniforms;
skyU.turbidity.value = 6; skyU.rayleigh.value = 1.4; skyU.mieCoefficient.value = 0.004; skyU.mieDirectionalG.value = 0.86;
const envSky = new Sky(); envSky.scale.setScalar(1000); const envScene = new THREE.Scene(); envScene.add(envSky);
const pmrem = new THREE.PMREMGenerator(renderer); let envRT = null;

scene.add(camera);                                                    // the eagle's wings hang from the camera
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true;
sun.shadow.mapSize.set(Q.shadow, Q.shadow);
const SH = 46; Object.assign(sun.shadow.camera, { left: -SH, right: SH, top: SH, bottom: -SH, near: 1, far: 400 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight(0xd2dcea, 0x6b5a45, 0.35); scene.add(hemi);
scene.fog = new THREE.FogExp2(0xbcc8d2, 0.00028);

const water = new Water(new THREE.PlaneGeometry(12000, 12000), {
  textureWidth: Q.water, textureHeight: Q.water, waterNormals: TX.waterNormals(256),
  sunDirection: new THREE.Vector3(), sunColor: 0xffffff, waterColor: 0x1d3a36, distortionScale: 2.6, fog: true,
});
water.rotation.x = -Math.PI / 2; water.position.y = 0; water.material.uniforms.size.value = 3.2; scene.add(water);
water.visible = META.sea !== false;
// surf: a band of broken foam where the sea meets the rock round the island, drifting and breathing with the swell
if (META.sea !== false) {
  let o = offset(B.outline, 6); if (inside(B.outline, o[0].x, o[0].y)) o = offset(B.outline, -6);
  const n = B.outline.length, pos = [], uv = [], idx = [];
  let acc = 0;
  for (let i = 0; i <= n; i++) {
    const a = B.outline[i % n], b = o[i % n];
    if (i > 0) acc += a.distanceTo(B.outline[i - 1]);
    pos.push(a.x - (b.x - a.x) * 0.15, 0.05, a.y - (b.y - a.y) * 0.15, b.x, 0.05, b.y); uv.push(acc / 6, 0, acc / 6, 1);
    if (i < n) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const foam = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: true,
    uniforms: { ...THREE.UniformsLib.fog, uTime: SHARED.uTime, uMacro: SHARED.uMacro, uBright: { value: 1 } },
    vertexShader: `varying vec2 vUv; varying vec3 vW; #include <fog_pars_vertex>
      void main() { vUv = uv; vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * mvPosition; #include <fog_vertex> }`.replace('#include <fog_pars_vertex>', '\n#include <fog_pars_vertex>\n').replace('#include <fog_vertex>', '\n#include <fog_vertex>\n'),
    fragmentShader: `uniform float uTime, uBright; uniform sampler2D uMacro; varying vec2 vUv; varying vec3 vW;
      #include <fog_pars_fragment>
      void main() {
        float swell = 0.5 + 0.5 * sin(uTime * 0.7 + vUv.x * 0.9);
        float edge = 1.0 - smoothstep(0.05, 0.35 + 0.35 * swell, vUv.y);
        float n1 = texture2D(uMacro, vW.xz * 0.11 + vec2(uTime * 0.012, -uTime * 0.009)).r;
        float n2 = texture2D(uMacro, vW.xz * 0.47 - vec2(uTime * 0.02, uTime * 0.017)).g;
        float f = edge * smoothstep(0.42, 0.62, n1 * 0.6 + n2 * 0.5 + edge * 0.25);
        gl_FragColor = vec4(vec3(0.86, 0.9, 0.9) * uBright, f * 0.8);
        #include <fog_fragment>
      }`,
  });
  scene.add(Object.assign(new THREE.Mesh(g, foam), { name: 'foam', userData: { mat: foam } }));
  window.__foam = foam;
}
// the two fresh-water tanks: still, dark green
const tankMat = new THREE.MeshStandardMaterial({ color: 0x1f3a2c, roughness: 0.06, metalness: 0.1 });
for (const t of B.tanks) {
  const s = new THREE.Shape(t.poly.map((p) => new THREE.Vector2(p.x, -p.y)));
  const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); g.translate(0, t.y, 0);
  scene.add(new THREE.Mesh(g, tankMat));
}

// oil torches on posts (an assumption: placed where people would gather, not from a source)
const torches = [], torchMat = new THREE.MeshStandardMaterial({ color: 0x2a1a0c, emissive: 0xff9a40, emissiveIntensity: 0 });
{
  const postMat = new THREE.MeshStandardMaterial({ color: 0x3a2c20, roughness: 0.9 });
  const spots = B.torches;
  const max = MOBILE ? 3 : spots.length;
  spots.slice(0, max).forEach(([x, y, z], i) => {
    const o = new THREE.Vector3(x, y, z);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 2.2, 6), postMat); post.position.set(o.x, y + 1.1, o.z);
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), torchMat); flame.scale.y = 1.7; flame.position.set(o.x, y + 2.35, o.z);
    const light = new THREE.PointLight(0xff8a3a, 0, 18, 1.7); light.position.set(o.x, y + 2.5, o.z);
    scene.add(post, flame, light); torches.push({ light, flame, post, power: MOBILE ? 140 : 110, phase: i * 1.7 });
  });
}
// night sky: stars and a moon in place of the daylight sky model
const nightSky = new THREE.Group(); nightSky.visible = false; scene.add(nightSky);
{
  const n = 2600, pos = new Float32Array(n * 3), colr = new Float32Array(n * 3);
  let r = 12345; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < n; i++) {
    const z = 0.04 + 0.96 * rnd(), a = rnd() * Math.PI * 2, h = Math.sqrt(1 - z * z);
    pos.set([Math.cos(a) * h * 3500, z * 3500, Math.sin(a) * h * 3500], i * 3);
    const b = 0.35 + 0.65 * rnd() ** 3, w = rnd(); colr.set([b * (0.85 + 0.15 * w), b * 0.9, b * (1.05 - 0.15 * w)], i * 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(colr, 3));
  nightSky.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true, fog: false, toneMapped: false })));
  const moon = new THREE.Mesh(new THREE.CircleGeometry(38, 40), new THREE.MeshBasicMaterial({ color: 0xf3f0e6, fog: false, toneMapped: false }));
  moon.name = 'moon'; nightSky.add(moon);
}
const nightBg = new THREE.Color(0x060a14);
const LIGHTS = [
  { name: 'Morning', az: 100, el: 13, exp: 0.5, sun: 3.0, col: 0xffe2bd, haze: 0xc9cfd3 },
  { name: 'Midday', az: 175, el: 63, exp: 0.42, sun: 3.6, col: 0xfff6ea, haze: 0xbfcad3 },
  { name: 'Evening', az: 258, el: 7, exp: 0.62, sun: 2.6, col: 0xffb877, haze: 0xd8bfa6 },
  // moonlight: the sky model lit by a high, cold "sun" at very low exposure, with oil torches at the gate, courts and wall
  { name: 'Night', az: 215, el: 34, exp: 0.14, sun: 1.6, col: 0x9fb6e6, haze: 0x0b1220, night: true },
];
let lightIx = 3; const sunDir = new THREE.Vector3();
function setLight(i) {
  lightIx = i; const L = LIGHTS[i], az = THREE.MathUtils.degToRad(L.az), el = THREE.MathUtils.degToRad(L.el);
  sunDir.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).normalize();
  skyU.sunPosition.value.copy(sunDir); envSky.material.uniforms.sunPosition.value.copy(sunDir);
  for (const k of ['turbidity', 'rayleigh', 'mieCoefficient', 'mieDirectionalG']) envSky.material.uniforms[k].value = skyU[k].value;
  if (envRT) envRT.dispose();
  envRT = pmrem.fromScene(envScene); scene.environment = envRT.texture;
  sun.color.set(L.col); sun.intensity = L.sun; renderer.toneMappingExposure = L.exp;
  scene.fog.color.set(L.haze); water.material.uniforms.sunDirection.value.copy(sunDir);
  water.material.uniforms.sunColor.value.set(L.col);
  hemi.intensity = L.night ? 0.5 : 0.45 + 0.25 * Math.sin(el);
  sky.visible = !L.night; nightSky.visible = !!L.night; scene.background = L.night ? nightBg : null;
  if (L.night) { const m = nightSky.getObjectByName('moon'); m.position.copy(sunDir).multiplyScalar(3300); m.lookAt(0, 0, 0); }
  for (const t of torches) { t.light.intensity = L.night ? t.power : 0; t.post.visible = t.flame.visible = !!L.night; }
  torchMat.emissiveIntensity = L.night ? 6 : 0;
  window.__foam && (window.__foam.uniforms.uBright.value = L.night ? 0.16 : 1);
  $('light').textContent = L.name;
}

// ------------------------------------------------------------------ the walker and places
const walker = new Walker(camera, canvas, colMesh);
const PLACES = B.places;
function go(i) {
  if (mode === 'fly') { eagle.enabled = false; eagle.stop(); mode = 'walk'; document.body.classList.remove('flying'); $('fly').textContent = 'Fly'; $('fly').classList.remove('on'); $('speed').hidden = true; wind.stop(); camera.fov = FOV; camera.updateProjectionMatrix(); walker.enabled = !$('intro').hidden ? false : true; }
  landing = null;
  const p = PLACES[i]; walker.place(p.at[0], p.at[1] + 0.05, p.at[2], p.yaw);
  // drop onto whatever is below the point, in case the spot is slightly off a floor
  const ray = new THREE.Ray(new THREE.Vector3(p.at[0], p.at[1] + 1.6, p.at[2]), new THREE.Vector3(0, -1, 0));
  const hit = col.geo.boundsTree.raycastFirst(ray, THREE.DoubleSide);
  if (hit) walker.place(p.at[0], hit.point.y + 0.02, p.at[2], p.yaw);
  $('places').hidden = true; flash(p.name);
}
walker.onFall = () => go(0);

// ------------------------------------------------------------------ the eagle: fly instead of walking, land anywhere
let cx = 0, cz = 0; for (const p of B.outline) { cx += p.x; cz += p.y; } cx /= B.outline.length; cz /= B.outline.length;
const eagle = new Eagle(camera, canvas, colMesh, { floorY: META.sea === false ? 0.4 : 0.9, centre: new THREE.Vector3(cx, 0, cz), radius: META.sea === false ? 3200 : 2400 });
let mode = 'walk', landing = null;
const calmBox = $('calm'), windBox = $('wind');
calmBox.checked = matchMedia('(prefers-reduced-motion: reduce)').matches;
const setCalm = () => { eagle.reduced = calmBox.checked; }; calmBox.onchange = setCalm; setCalm();
function fly(scenic) {
  if (mode === 'fly') return;
  landing = null; walker.enabled = false;
  const e = new THREE.Vector3();
  if (scenic) {
    // a first sight of the whole fort: well out and high, gliding in toward it
    // each fort names where the first sight is from (META.fly): a place to look at and how far back and up to start
    const F = META.fly || {}, tp = F.place ? PLACES.find((p) => p.name === F.place) : null;
    const tx = tp ? tp.at[0] : cx, tz = tp ? tp.at[2] : cz, ty = tp ? tp.at[1] : (B.walkY || 10);
    const yaw = F.yaw ?? (tp ? tp.yaw : Math.atan2(PLACES[0].at[0] - cx, PLACES[0].at[2] - cz));
    const back = F.back ?? 400, fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    e.set(tx - fx * back, ty + (F.up ?? 90), tz - fz * back);
    const gr = col.geo.boundsTree.raycastFirst(new THREE.Ray(new THREE.Vector3(e.x, 2000, e.z), new THREE.Vector3(0, -1, 0)), THREE.DoubleSide);
    if (gr) e.y = Math.max(e.y, gr.point.y + 50);
    eagle.start(e, yaw, -Math.atan2(e.y - ty, back) * 0.8, 19);
  } else {
    e.copy(walker.pos); e.y += 2.2;
    eagle.start(e, walker.yaw, 0.32, 15); eagle.flapT = 1.4;                 // a few strong beats to get off the ground
  }
  eagle.enabled = true; mode = 'fly'; document.body.classList.add('flying'); $('fly').textContent = 'Land'; $('fly').classList.add('on');
  $('speed').hidden = false; wind.start();
  if (!coarse && canvas.requestPointerLock && !document.pointerLockElement) { try { const r = canvas.requestPointerLock(); r?.catch?.(() => {}); } catch { /* drag */ } }
}
function land() {
  if (mode !== 'fly') return false;
  const hit = eagle.below(3000);
  if (!hit || hit.face.normal.y < 0.5) { flash(hit ? 'Too steep to land here' : 'Fly over the fort to land'); return false; }
  const yaw = eagle.yaw;
  walker.place(hit.point.x, hit.point.y + 0.02, hit.point.z, yaw);
  eagle.enabled = false; eagle.stop(); mode = 'walk'; document.body.classList.remove('flying');
  $('fly').textContent = 'Fly'; $('fly').classList.remove('on'); $('speed').hidden = true; wind.stop();
  camera.fov = FOV; camera.updateProjectionMatrix(); scene.fog.density = 0.00028;
  // a short glide down to the feet, unless motion is reduced
  if (!eagle.reduced) landing = { t: 0, from: camera.position.clone(), q: camera.quaternion.clone() };
  else walker.enabled = true;
  return true;
}
$('fly').onclick = () => (mode === 'fly' ? land() : fly(false));
const flapBtn = $('flap');
flapBtn.onpointerdown = (e) => { e.stopPropagation(); eagle.flapHeld = true; flapBtn.classList.add('on'); };
for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) flapBtn.addEventListener(ev, () => { eagle.flapHeld = false; flapBtn.classList.remove('on'); });

// wind: filtered noise that rises with speed (Web Audio, started by a tap, never before)
const wind = (() => {
  let ctx = null, gain = null, filt = null;
  return {
    start() {
      if (!windBox.checked) return;
      try {
        if (!ctx) {
          ctx = new (window.AudioContext || window.webkitAudioContext)();
          const n = ctx.sampleRate * 2, buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0); let last = 0;
          for (let i = 0; i < n; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
          const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
          filt = ctx.createBiquadFilter(); filt.type = 'bandpass'; filt.Q.value = 0.7; filt.frequency.value = 500;
          gain = ctx.createGain(); gain.gain.value = 0; src.connect(filt).connect(gain).connect(ctx.destination); src.start();
        }
        ctx.resume?.();
      } catch { ctx = null; }
    },
    set(v) { if (!ctx || !gain) return; const k = windBox.checked && !document.hidden ? Math.min(1, (v / 40) ** 2) : 0; gain.gain.setTargetAtTime(0.02 + 0.3 * k, ctx.currentTime, 0.2); filt.frequency.setTargetAtTime(300 + 1400 * k, ctx.currentTime, 0.3); },
    stop() { if (gain && ctx) gain.gain.setTargetAtTime(0, ctx.currentTime, 0.3); },
  };
})();
windBox.onchange = () => { if (!windBox.checked) wind.stop(); else if (mode === 'fly') wind.start(); };

// ------------------------------------------------------------------ HUD
let evidence = false, flashT = 0;
function flash(t) { const f = $('flash'); f.textContent = t; f.classList.add('on'); flashT = 2.2; }
function setEvidence(on) {
  evidence = on; SHARED.uEvidence.value = on ? 1 : 0;
  $('ev').classList.toggle('on', on); $('ev').setAttribute('aria-pressed', on); $('legend').hidden = !on; lastLook = null;
}
$('ev').onclick = () => setEvidence(!evidence);
$('light').onclick = () => setLight((lightIx + 1) % LIGHTS.length);
$('go').onclick = () => { $('places').hidden = !$('places').hidden; };
const list = $('placelist');
PLACES.forEach((p, i) => { const b = document.createElement('button'); b.textContent = p.name; b.onclick = () => go(i); list.appendChild(b); });
$('help').onclick = () => { $('intro').hidden = false; walker.enabled = false; eagle.enabled = false; document.exitPointerLock?.(); };
const runBtn = $('run');
runBtn.onpointerdown = (e) => { e.stopPropagation(); walker.run = !walker.run; runBtn.classList.toggle('on', walker.run); };
document.body.classList.toggle('touch', coarse);
$('startfly').onclick = () => { $('intro').hidden = true; if (mode === 'fly') { eagle.enabled = true; wind.start(); } else fly(true); };
$('start').onclick = () => {
  $('intro').hidden = true;
  if (mode === 'fly') { eagle.enabled = true; wind.start(); return; }
  walker.enabled = true;
  if (!coarse && canvas.requestPointerLock) { try { const r = canvas.requestPointerLock(); r?.catch?.(() => {}); } catch { /* drag to look instead */ } }
};
document.addEventListener('keydown', (e) => {
  if (e.code === 'KeyV') setEvidence(!evidence);
  if (e.code === 'KeyL') setLight((lightIx + 1) % LIGHTS.length);
  if (e.code === 'KeyM') $('places').hidden = !$('places').hidden;
  if (e.code === 'KeyF' && $('intro').hidden) { if (mode === 'fly') land(); else fly(false); }
  if (/^Digit[1-9]$/.test(e.code)) { const i = +e.code.slice(5) - 1; if (PLACES[i]) go(i); }
});

let lastLook = null, lookT = 0, spdT = 0;
const lookRay = new THREE.Ray(), fwd = new THREE.Vector3();
function updateLook() {
  camera.getWorldDirection(fwd); lookRay.set(camera.position, fwd);
  const hit = col.geo.boundsTree.raycastFirst(lookRay, THREE.DoubleSide, 0, mode === 'fly' ? 600 : 60);
  let info = hit ? infoAt(col.table, Math.floor(hit.face.a / 3)) : null;
  if (info === LABELS.ground && !evidence) info = null;               // plain ground needs no caption
  if (info === lastLook) return; lastLook = info;
  const el = $('look');
  if (!info) { el.hidden = true; return; }
  el.hidden = false;
  el.querySelector('b').textContent = info.name;
  const tag = el.querySelector('i'); tag.textContent = info.ev === 'assumed' ? 'Assumed' : info.ev === 'documented' ? 'From a plan' : 'Mapped'; tag.className = info.ev === 'assumed' ? 'a' : 'd';
  el.querySelector('span').textContent = info.basis; el.classList.toggle('full', evidence);
}

// ------------------------------------------------------------------ ambient occlusion (desktop): contact shadow in
// corners, under arches and where walls meet the ground, which is most of what makes masonry read as real
let composer = null;
function makeComposer() {
  const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
  composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  const ao = new HBAOPass(scene, camera, innerWidth, innerHeight);
  ao.updateHbaoMaterial({ radius: 1.6, distanceExponent: 1.4, bias: 0.02, samples: 16 });
  ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 4, rings: 2, samples: 16 });
  composer.addPass(ao); composer.addPass(new OutputPass());
  composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(innerWidth, innerHeight);
}
if (Q.ao) makeComposer();

// ------------------------------------------------------------------ loop, with resolution that follows the frame rate
const clock = new THREE.Clock(); let pr = Q.pr, fpsAcc = 0, fpsN = 0, fpsT = 0;
const snap = new THREE.Vector3();
function frame() {
  const dt = clock.getDelta();
  if (mode === 'fly') {
    eagle.update(dt); wind.set(eagle.v);
    scene.fog.density = 0.00028 + 0.00024 * THREE.MathUtils.smoothstep(eagle.pos.y, 15, 160);   // aerial haze softens the far sea and plain
    if ((spdT += dt) > 0.25) { spdT = 0; const g = eagle.below(2000); $('speed').textContent = `${Math.round(eagle.v * 3.6)} km/h · ${g ? Math.round(eagle.pos.y - g.point.y) + ' m up' : 'over the ' + (META.sea === false ? 'plain' : 'sea')}`; }
  } else {
    walker.update(dt);
    if (landing) {                                    // ease from the eagle's last view down to the walker's eyes
      landing.t += dt / 0.9; const t = Math.min(1, landing.t), s = t * t * (3 - 2 * t);
      const eye = camera.position.clone(), q = camera.quaternion.clone();
      camera.position.lerpVectors(landing.from, eye, s); camera.quaternion.copy(landing.q).slerp(q, s);
      if (t >= 1) { landing = null; walker.enabled = $('intro').hidden; }
    }
  }
  water.material.uniforms.time.value += dt * 0.55; SHARED.uTime.value += dt;
  // shadow box follows the walker, snapped to its texels so edges do not crawl
  const sh = mode === 'fly' ? 170 : SH;
  if (sun.shadow.camera.right !== sh) { Object.assign(sun.shadow.camera, { left: -sh, right: sh, top: sh, bottom: -sh }); sun.shadow.camera.updateProjectionMatrix(); }
  const tex = (2 * sh) / Q.shadow;
  snap.copy(camera.position);
  if (mode === 'fly') { camera.getWorldDirection(fwd); snap.addScaledVector(fwd, Math.min(220, Math.max(0, camera.position.y) * 0.9)); snap.y = B.walkY || 10; } snap.x = Math.round(snap.x / tex) * tex; snap.z = Math.round(snap.z / tex) * tex; snap.y = Math.round(snap.y);
  sun.target.position.copy(snap); sun.position.copy(snap).addScaledVector(sunDir, 200); sun.target.updateMatrixWorld();
  renderer.shadowMap.needsUpdate = true;
  if (LIGHTS[lightIx].night) { const tt = performance.now() / 1000; for (const t of torches) { const f = 0.85 + 0.1 * Math.sin(tt * 11 + t.phase) + 0.06 * Math.sin(tt * 23.7 + t.phase * 3); t.light.intensity = t.power * f; t.flame.scale.y = 1.7 * f; } }
  if (composer) composer.render(dt); else renderer.render(scene, camera);
  if ((lookT += dt) > 0.15) { lookT = 0; updateLook(); }
  if (flashT > 0 && (flashT -= dt) <= 0) $('flash').classList.remove('on');
  fpsAcc += dt; fpsN++;
  if (!FIXED && (fpsT += dt) > 2.5) {
    const fps = fpsN / fpsAcc; fpsAcc = 0; fpsN = 0; fpsT = 0;
    if (fps < 30 && composer) { composer = null; }                       // drop occlusion first
    else if (fps < 42 && pr > 0.7) { pr = Math.max(0.7, pr - 0.2); setPR(pr); }
    else if (fps > 57 && pr < Q.pr) { pr = Math.min(Q.pr, pr + 0.1); setPR(pr); }
  }
  requestAnimationFrame(frame);
}
renderer.shadowMap.autoUpdate = false;
function setPR(v) { renderer.setPixelRatio(v); if (composer) { composer.setPixelRatio(v); composer.setSize(innerWidth, innerHeight); } }
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); composer?.setSize(innerWidth, innerHeight); });

setLight(lightIx); setEvidence(false); go(0); $('places').hidden = true; $('flash').classList.remove('on');
$('loading').hidden = true; $('start').disabled = false; $('startfly').disabled = false;
startScans();
requestAnimationFrame(frame);
window.__walk = { B, walker, eagle, go, fly, land, mode: () => mode, setLight, setEvidence, PLACES, renderer, camera, M };
