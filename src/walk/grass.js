// Dry-season grass over the island's open ground: instanced tufts of crossed blade cards with a painted alpha
// texture and a light wind sway. Tufts are dropped only where a ray straight down meets the "ground" surface, so
// none grow on paving, stairs, floors or inside the tanks. Assumed: the grass cover itself (photos of Janjira
// show grass, shrubs and a few trees among the ruins; their exact spread is not mapped).
import * as THREE from 'three';

function bladeTexture(N = 256) {
  const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d');
  g.clearRect(0, 0, N, N);
  let s = 7; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 46; i++) {
    const x0 = N * (0.08 + 0.84 * r()), h = N * (0.45 + 0.55 * r()), lean = (r() - 0.5) * N * 0.35, w = N * (0.012 + 0.018 * r());
    const t = r(), col = `rgb(${(150 + 70 * t) | 0},${(135 + 55 * t) | 0},${(70 + 30 * t) | 0})`;
    const grd = g.createLinearGradient(0, N, 0, N - h); grd.addColorStop(0, 'rgb(70,72,40)'); grd.addColorStop(0.45, col); grd.addColorStop(1, `rgb(${(190 + 50 * t) | 0},${(175 + 40 * t) | 0},${(110 + 30 * t) | 0})`);
    g.fillStyle = grd; g.beginPath(); g.moveTo(x0 - w, N); g.quadraticCurveTo(x0 + lean * 0.3, N - h * 0.6, x0 + lean, N - h); g.quadraticCurveTo(x0 + lean * 0.3 + w * 0.4, N - h * 0.6, x0 + w, N); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; return t;
}

export function makeGrass({ count, bounds, collider, isGround, wind, seed = 99, size = 1, top = 60 }) {
  const tex = bladeTexture();
  // one tuft: three cards at 60 degrees, 1 x 1 before scaling, pivot at the bottom centre
  const cards = [];
  for (let k = 0; k < 3; k++) { const p = new THREE.PlaneGeometry(1, 1); p.translate(0, 0.5, 0); p.rotateY((k * Math.PI) / 3); cards.push(p); }
  const geo = new THREE.BufferGeometry();
  const pos = [], uv = [], nrm = [], idx = []; let base = 0;
  for (const p of cards) {
    const a = p.attributes; for (let i = 0; i < a.position.count; i++) { pos.push(a.position.getX(i), a.position.getY(i), a.position.getZ(i)); uv.push(a.uv.getX(i), a.uv.getY(i)); nrm.push(0, 1, 0); }
    for (let i = 0; i < p.index.count; i++) idx.push(p.index.getX(i) + base); base += a.position.count;
  }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); geo.setIndex(idx);
  const mat = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.95, color: 0xcfc4a4 });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = wind;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec4 ip = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float sway = sin(uTime * 1.7 + ip.x * 0.31 + ip.z * 0.23) * 0.5 + sin(uTime * 3.1 + ip.x * 0.9) * 0.18;
        transformed.x += sway * 0.12 * position.y * position.y;
        transformed.z += sway * 0.06 * position.y * position.y;`);
  };
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), p = new THREE.Vector3(), col = new THREE.Color();
  const ray = new THREE.Ray(new THREE.Vector3(), new THREE.Vector3(0, -1, 0));
  let s = seed; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  let n = 0;
  for (let tries = 0; n < count && tries < count * 6; tries++) {
    const x = bounds[0] + r() * (bounds[2] - bounds[0]), z = bounds[1] + r() * (bounds[3] - bounds[1]);
    ray.origin.set(x, top, z);
    const hit = collider.raycastFirst(ray, THREE.DoubleSide);
    if (!hit || !isGround(hit) || hit.face.normal.y < 0.75) continue;
    const h = (0.28 + r() * r() * 0.6) * size, w = (0.5 + r() * 0.5) * size;
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * Math.PI * 2);
    p.set(x, hit.point.y - 0.03, z); sc.set(w, h, w);
    mesh.setMatrixAt(n, m.compose(p, q, sc));
    const g = r(); col.setRGB(0.85 + 0.25 * g, 0.85 + 0.2 * r(), 0.8 + 0.1 * g); mesh.setColorAt(n, col);
    n++;
  }
  mesh.count = n; mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.receiveShadow = true; mesh.castShadow = false; mesh.frustumCulled = false;
  return mesh;
}
