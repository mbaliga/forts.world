// Photo-scanned materials, swapped in over the procedural stand-ins when they are present.
// Layout (next to the walk's HTML, or under ?assets=<base>):
//   materials/manifest.json   { "basalt": { "dir": "basalt", "size": 3, "source": "...", "licence": "CC0" }, ... }
//   materials/<dir>/albedo.jpg, normal.jpg (OpenGL convention), rough.jpg
// Keys match the walk's material sets: basalt, plaster, paving, ground, wood. A key that is missing, or a map that
// fails to load, keeps its procedural stand-in, so the walk always opens. Only CC0 scans belong here (LICENSES.md).
import * as THREE from 'three';

// only: the keys this fort uses (others are never fetched); small: load the 1024 px copies in <dir>/1k/ (phones)
export async function loadScans(base, renderer, maxAniso, only = null, small = false) {
  let manifest;
  try {
    const r = await fetch(`${base}/materials/manifest.json`, { cache: 'force-cache' });
    if (!r.ok) return {};
    manifest = await r.json();
  } catch { return {}; }
  const loader = new THREE.TextureLoader();
  const load = (url, srgb) => new Promise((res) => loader.load(url, (t) => {
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = maxAniso;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    res(t);
  }, undefined, () => res(null)));
  const out = {}, sub = small ? '/1k' : '';
  await Promise.all(Object.entries(manifest).filter(([key]) => !only || only.includes(key)).map(async ([key, m]) => {
    if (!m || !m.dir) return;
    const dir = `${base}/materials/${m.dir}`;
    const [map, normalMap, roughMap] = await Promise.all([load(`${dir}${sub}/albedo.jpg`, true), load(`${dir}${sub}/normal.jpg`, false), load(`${dir}${sub}/rough.jpg`, false)]);
    if (map && normalMap && roughMap) out[key] = { map, normalMap, roughMap, size: m.size || 3, source: m.source || '' };
  }));
  return out;
}

// Point a triplanar material at a new texture set; uTri carries the tile size into the shader.
export function applySet(material, set) {
  material.map = set.map; material.normalMap = set.normalMap; material.roughnessMap = set.roughMap;
  material.color.set(0xffffff); // the scan carries its own colour; drop the stand-in tint
  material.userData.tri = 1 / set.size;
  if (material.userData.shader) material.userData.shader.uniforms.uTri.value = 1 / set.size;
  material.needsUpdate = true;
}
