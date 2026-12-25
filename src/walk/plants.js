// Shrubs and trees among the ruins. Photos of Janjira show scrub, shrubs and scattered trees inside the walls, thickest
// at the foot of the walls and round the ruins; where each one stands is not mapped, so all of it is assumed.
// Leaves are crossed alpha cards (instanced), trunks are low cylinders; nothing here blocks the walker.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

function leafTexture(N = 512, seed = 3, palette) {
  const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d');
  let s = seed; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  g.clearRect(0, 0, N, N);
  for (let i = 0; i < 1700; i++) {
    // leaves fill a soft round crown, densest in the middle, thinner and lighter at the edge
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 0.47, x = N * (0.5 + Math.cos(a) * d), y = N * (0.5 + Math.sin(a) * d * 0.92);
    const [cr, cg, cb] = palette[(r() * palette.length) | 0], shade = 0.55 + 0.45 * (1 - d * 1.6) + 0.25 * (0.5 - (y / N - 0.5));
    g.fillStyle = `rgb(${(cr * shade) | 0},${(cg * shade) | 0},${(cb * shade) | 0})`;
    g.save(); g.translate(x, y); g.rotate(r() * Math.PI); g.beginPath(); g.ellipse(0, 0, N * (0.012 + 0.012 * r()), N * (0.005 + 0.005 * r()), 0, 0, Math.PI * 2); g.fill(); g.restore();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function clump(n = 4) {
  // n vertical cards round the centre, 1 x 1 x 1, pivot at the bottom (a flat top card showed as dark lines edge-on)
  const parts = [];
  for (let k = 0; k < n; k++) { const p = new THREE.PlaneGeometry(1, 1); p.translate(0, 0.5, 0); p.rotateY((k * Math.PI) / n); parts.push(p); }
  const g = mergeGeometries(parts.map((p) => p.toNonIndexed()));
  // normals pointing out from the clump centre so the cards light like a round crown, not flat sheets
  const pos = g.attributes.position, nrm = g.attributes.normal;
  for (let i = 0; i < pos.count; i++) { const v = new THREE.Vector3(pos.getX(i), pos.getY(i) - 0.35, pos.getZ(i)).normalize(); nrm.setXYZ(i, v.x, v.y, v.z); }
  return g;
}

function swayMaterial(map, wind, amount, color) {
  const m = new THREE.MeshStandardMaterial({ map, alphaTest: 0.32, side: THREE.DoubleSide, roughness: 0.85, color });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = wind;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec4 ip = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float sway = sin(uTime * 1.1 + ip.x * 0.21 + ip.z * 0.17) * 0.6 + sin(uTime * 2.3 + ip.z * 0.5) * 0.25;
        transformed.x += sway * ${amount.toFixed(3)} * position.y;`);
  };
  return m;
}

export function makePlants({ bounds, collider, isGround, wind, shrubs, trees, nearWall, palms = 0 }) {
  const group = new THREE.Group();
  let s = 4242; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const ray = new THREE.Ray(new THREE.Vector3(), new THREE.Vector3(0, -1, 0));
  const drop = (x, z) => { ray.origin.set(x, 800, z); ray.direction.set(0, -1, 0); const h = collider.raycastFirst(ray, THREE.DoubleSide); return h && isGround(h) && h.face.normal.y > 0.8 ? h : null; };
  const clear = (p, rad, hgt) => {
    // nothing overhead and no wall within rad at canopy height, so crowns do not poke through buildings
    ray.origin.set(p.x, p.y + 0.5, p.z); ray.direction.set(0, 1, 0);
    if (collider.raycastFirst(ray, THREE.DoubleSide, 0, hgt)) return false;
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2; ray.origin.set(p.x, p.y + hgt * 0.6, p.z); ray.direction.set(Math.cos(a), 0, Math.sin(a));
      if (collider.raycastFirst(ray, THREE.DoubleSide, 0, rad)) return false;
    }
    return true;
  };
  const rnd = () => [bounds[0] + r() * (bounds[2] - bounds[0]), bounds[1] + r() * (bounds[3] - bounds[1])];
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), p = new THREE.Vector3(), col = new THREE.Color(), Y = new THREE.Vector3(0, 1, 0);

  // shrubs: dusty dark green and olive, heaped at the wall foot
  const shrubMat = swayMaterial(leafTexture(512, 11, [[74, 92, 44], [96, 108, 52], [60, 76, 40], [120, 118, 64]]), wind, 0.04, 0xd8d4c4);
  const shrub = new THREE.InstancedMesh(clump(5), shrubMat, shrubs);
  let n = 0;
  for (let t = 0; n < shrubs && t < shrubs * 12; t++) {
    const [x, z] = rnd(); const hit = drop(x, z); if (!hit) continue;
    const dw = nearWall(x, z); if (r() > (dw < 10 ? 0.9 : dw < 25 ? 0.35 : 0.12)) continue;
    const w = 0.9 + r() * r() * 2.4, h = w * (0.6 + 0.35 * r());
    if (!clear(hit.point, w * 0.5, h)) continue;
    p.set(x, hit.point.y - 0.12, z); q.setFromAxisAngle(Y, r() * Math.PI); sc.set(w, h, w);
    shrub.setMatrixAt(n, m.compose(p, q, sc)); const v = 0.8 + 0.35 * r(); shrub.setColorAt(n, col.setRGB(v, v * (0.95 + 0.1 * r()), v * 0.9)); n++;
  }
  shrub.count = n; shrub.castShadow = true; shrub.receiveShadow = true; shrub.frustumCulled = false; group.add(shrub);

  // trees: a trunk and a crown of five clumps; neem/banyan-like broad crowns, 6-11 m
  const trunkG = new THREE.CylinderGeometry(0.16, 0.3, 1, 7); trunkG.translate(0, 0.5, 0);
  const crownParts = [[0, 0.42, 0, 0.82], [0.3, 0.36, 0.1, 0.58], [-0.28, 0.38, -0.12, 0.58], [0.05, 0.34, 0.32, 0.55], [-0.08, 0.4, -0.32, 0.52], [0.02, 0.58, 0.02, 0.5]].map(([x, y, z, k]) => { const g = clump(4); g.scale(k, k * 0.7, k); g.translate(x, y, z); return g; });
  const crownG = mergeGeometries(crownParts);
  const crownMat = swayMaterial(leafTexture(512, 29, [[52, 78, 36], [70, 96, 44], [44, 64, 32], [88, 104, 50]]), wind, 0.012, 0xd0d6c4);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a4038, roughness: 0.95 });
  const trunk = new THREE.InstancedMesh(trunkG, trunkMat, trees), crown = new THREE.InstancedMesh(crownG, crownMat, trees);
  n = 0;
  for (let t = 0; n < trees && t < trees * 40; t++) {
    const [x, z] = rnd(); const hit = drop(x, z); if (!hit) continue;
    const H = 6 + r() * 5, W = H * (0.8 + 0.4 * r());
    if (!clear(hit.point, W * 0.45, H)) continue;
    q.setFromAxisAngle(Y, r() * Math.PI * 2);
    p.set(x, hit.point.y - 0.1, z); sc.set(1.4, H * 0.48, 1.4); trunk.setMatrixAt(n, m.compose(p, q, sc));
    sc.set(W, H, W); crown.setMatrixAt(n, m.compose(p, q, sc)); crown.setColorAt(n, col.setRGB(0.85 + 0.2 * r(), 0.9 + 0.15 * r(), 0.85));
    n++;
  }
  trunk.count = crown.count = n;
  for (const o of [trunk, crown]) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; group.add(o); }

  // coconut palms: a leaning, slightly curved trunk 9-16 m tall and a crown of drooping fronds (Konkan coast)
  if (palms > 0) {
    const segs = 8, tparts = [];
    for (let k = 0; k < segs; k++) {
      const c = new THREE.CylinderGeometry(0.15, 0.19, 1 / segs, 7); const t0 = k / segs, t1 = (k + 1) / segs;
      const bend = (t) => 0.06 * t * t;                                   // trunk curves away from its lean
      c.translate(0, (t0 + t1) / 2, 0); c.translate(bend((t0 + t1) / 2), 0, 0); tparts.push(c);
    }
    const ptrunk = mergeGeometries(tparts.map((g) => g.toNonIndexed()));
    const frond = (() => {
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 1024; const g = cv.getContext('2d');
      let ss = 5; const rr = () => ((ss = (ss * 1664525 + 1013904223) >>> 0) / 4294967296);
      g.strokeStyle = 'rgb(120,118,64)'; g.lineWidth = 6; g.beginPath(); g.moveTo(128, 1024); g.lineTo(128, 0); g.stroke();
      for (let y = 980; y > 20; y -= 14) {
        const len = 118 * Math.sin((1 - y / 1024) * Math.PI * 0.95 + 0.1);
        for (const sd of [-1, 1]) {
          const t = rr(); g.strokeStyle = `rgb(${(58 + 40 * t) | 0},${(82 + 40 * t) | 0},${(34 + 20 * t) | 0})`; g.lineWidth = 5;
          g.beginPath(); g.moveTo(128, y); g.quadraticCurveTo(128 + sd * len * 0.5, y - 10, 128 + sd * len, y - 34 - 10 * rr()); g.stroke();
        }
      }
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
    })();
    // one frond: a strip 1 wide and 1 long, arched down along its length; 14 round the crown
    const fparts = [];
    // three tiers, as on a real coconut crown: young fronds rising, mature ones spread, old ones hanging
    const TIER = [[0.95, 0.4, 0.85], [0.5, 0.6, 1.0], [0.12, 0.95, 0.95]];
    for (let k = 0; k < 18; k++) for (const tw of [-0.7, 0.7]) {
      const [rise, droop, len] = TIER[k % 3];
      // each frond is two strips meeting at the rib in a shallow V, so it reads from the side as well as from below
      const pl = new THREE.PlaneGeometry(0.16, 1, 1, 6); pl.translate(0.08, 0, 0); const pp = pl.attributes.position;
      for (let i = 0; i < pp.count; i++) {
        const y = pp.getY(i) + 0.5, x = pp.getX(i), lx = x * Math.cos(tw) * Math.sign(tw), ly = Math.abs(x) * Math.sin(Math.abs(tw)) * 0.9;
        pp.setXYZ(i, lx * len, (y * rise - y * y * droop) * len - ly, y * 0.92 * len);
      }
      pl.rotateY((k / 18) * Math.PI * 2 * 3.0 / 3 + (k % 3) * 0.7); fparts.push(pl);
    }
    const crownG2 = mergeGeometries(fparts.map((g) => g.toNonIndexed())); crownG2.computeVertexNormals();
    const pt = new THREE.InstancedMesh(ptrunk, new THREE.MeshStandardMaterial({ color: 0x6b5e50, roughness: 0.95 }), palms);
    const pc = new THREE.InstancedMesh(crownG2, swayMaterial(frond, wind, 0.03, 0xd8dcc8), palms);
    let np = 0;
    for (let t = 0; np < palms && t < palms * 40; t++) {
      const [x, z] = rnd(); const hit = drop(x, z); if (!hit) continue;
      const H = 9 + r() * 7;
      if (!clear(hit.point, 3.5, H)) continue;
      const yaw = r() * Math.PI * 2, lean = 0.05 + r() * 0.12;
      q.setFromEuler(new THREE.Euler(0, yaw, lean, 'YXZ'));
      p.set(x, hit.point.y - 0.2, z); sc.set(1, H, 1); pt.setMatrixAt(np, m.compose(p, q, sc));
      // the crown sits on the trunk's tip: follow the lean and the bend up the trunk
      const tip = new THREE.Vector3(0.06, H, 0).applyQuaternion(q).add(p);
      const fl = 4 + r() * 1.5; sc.set(fl, fl, fl); pc.setMatrixAt(np, m.compose(tip, new THREE.Quaternion().setFromAxisAngle(Y, r() * 6.28), sc));
      np++;
    }
    pt.count = pc.count = np;
    for (const o of [pt, pc]) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; group.add(o); }
    group.userData.palms = np;
  }
  group.userData.counts = { shrubs: shrub.count, trees: n };
  return group;
}
