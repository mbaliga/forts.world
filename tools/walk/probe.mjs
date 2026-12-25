import * as THREE from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import { buildJanjira } from '../../src/walk/janjira.js';
import { Walker } from '../../src/walk/player.js';
globalThis.addEventListener ??= () => {}; globalThis.document ??= { addEventListener() {}, getElementById() { return null; } };
const t0 = Date.now();
const B = buildJanjira();
const c = B.collider(); c.geo.boundsTree = new MeshBVH(c.geo);
console.log('built ms', Date.now() - t0, 'pieces', B.pieces.length, 'tris', c.geo.attributes.position.count / 3);
const mats = {}; const ms = B.meshes(new Proxy({}, { get: () => new THREE.MeshBasicMaterial() }));
console.log(ms.map(m => m.name + ':' + (m.geometry.attributes.position.count / 3 | 0)).join(' '));
let nan = 0; for (const m of ms) { const a = m.geometry.attributes.position.array; for (const v of a) if (!Number.isFinite(v)) { nan++; break; } } console.log('meshes with NaN', nan);
const cam = new THREE.PerspectiveCamera();
const w = new Walker(cam, { addEventListener() {} }, new THREE.Mesh(c.geo)); w.enabled = true;
const places = { spawn: [B.spawn.pos.x, B.spawn.y, B.spawn.pos.y], gateIn: [B.gateIn.pos.x, B.gateIn.y, B.gateIn.pos.y], walk: [B.walkTop.pos.x, 12, B.walkTop.pos.y],
  court: [B.palace.court.x, B.palace.F0, B.palace.court.y], upper: [B.palace.upper.x, B.palace.y1, B.palace.upper.y], roof: [B.roof.pos.x, B.roof.y, B.roof.pos.y], mosque: [B.mosque.pos.x, B.mosque.y, B.mosque.pos.y], mag: [B.magazine.pos.x, B.magazine.y + 4.8, B.magazine.pos.y] };
for (const [k, p] of Object.entries(places)) {
  w.place(p[0], p[1] + 0.05, p[2], 0); for (let i = 0; i < 60; i++) w.update(1 / 60);
  console.log(k, 'target y', p[1].toFixed(2), 'feet after 1s', w.feet().toFixed(2), 'ground', w.onGround, 'xz moved', Math.hypot(w.pos.x - p[0], w.pos.z - p[2]).toFixed(2));
}
// walk from spawn inward through the gate for 12 s
const d = new THREE.Vector2(Math.cos(B.spawn.look), Math.sin(B.spawn.look));
w.place(B.spawn.pos.x, B.spawn.y + .05, B.spawn.pos.y, Math.atan2(-d.x, -d.y)); w.keys.add('KeyW');
for (let s = 0; s < 12; s++) { for (let i = 0; i < 60; i++) w.update(1 / 60); console.log('t', s + 1, w.pos.x.toFixed(1), w.feet().toFixed(2), w.pos.z.toFixed(1)); }
w.keys.clear();
for (const sf of B.stairFeet) {
  const st = sf.foot.clone().addScaledVector(sf.dir, -1.5);
  w.place(st.x, B.groundAt(st.x, st.y) + 0.3, st.y, Math.atan2(-sf.dir.x, -sf.dir.y)); w.keys.add('KeyW');
  let maxY = -1; for (let i = 0; i < 60 * 9; i++) { w.update(1 / 60); maxY = Math.max(maxY, w.feet()); }
  console.log('wall stair: max feet', maxY.toFixed(2), 'end', w.feet().toFixed(2));
  w.keys.clear();
}
{ const sf = B.stairFeet[0]; const st = sf.foot.clone().addScaledVector(sf.dir, -1.5);
  w.place(st.x, B.groundAt(st.x, st.y) + 0.3, st.y, Math.atan2(-sf.dir.x, -sf.dir.y)); w.keys.add('KeyW');
  for (let i = 0; i < 60 * 6; i++) { w.update(1 / 60); if (i % 20 === 0) console.log(i, w.pos.x.toFixed(2), w.pos.z.toFixed(2), w.feet().toFixed(2), w.onGround); } }
