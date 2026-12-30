// World-space (triplanar) PBR material for the walk. Geometry needs no UVs: albedo, normal and roughness are
// projected from the three world axes and blended by the surface normal, so masonry courses stay level on every
// wall and the texel density is the same everywhere. Extras baked into the shader:
//   macro variation   a low-frequency tint so a 4 m tile does not visibly repeat over a 300 m wall;
//   tide line         stone below about 1.8 m (sea level is 0) is darker, wetter and greener, as on the real fort;
//   evidence tint     when uEvidence is on, surfaces marked "assumed" are washed rose (see main.js); amber is kept for plan-traced parts in the atlas.
import * as THREE from 'three';

export const SHARED = { uEvidence: { value: 0 }, uMacro: { value: null }, uTime: { value: 0 } };

export function triplanar(set, o = {}) {
  const m = new THREE.MeshStandardMaterial({
    map: set.map, normalMap: set.normalMap, roughnessMap: set.roughMap,
    roughness: o.roughness ?? 1, metalness: o.metalness ?? 0, color: o.color ?? 0xffffff,
    side: o.side ?? THREE.FrontSide, envMapIntensity: o.env ?? 1.35,
  });
  const detile = o.detile ? 1 : 0, scale = 1 / set.size, assumed = o.assumed ? 1 : 0, tide = o.tide ?? 1, mscale = o.macroScale ?? 0.045, moss = o.moss ?? 0;
  m.userData.assumed = !!o.assumed;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uEvidence = SHARED.uEvidence; sh.uniforms.uMacro = SHARED.uMacro;
    sh.uniforms.uTri = { value: m.userData.tri ?? scale }; m.userData.shader = sh; sh.uniforms.uAssumed = { value: assumed }; sh.uniforms.uTide = { value: tide };
    sh.uniforms.uMScale = { value: mscale }; sh.uniforms.uMoss = { value: moss }; sh.uniforms.uDetile = { value: detile };
    // the material has a map, so three defines USE_UV and friends; we keep them but ignore vUv
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWPos; varying vec3 vWNrm;')
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
        vec4 wpT = modelMatrix * vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          wpT = modelMatrix * instanceMatrix * vec4(transformed, 1.0);
        #endif
        vWPos = wpT.xyz;
        vec3 nT = objectNormal;
        #ifdef USE_INSTANCING
          nT = mat3(instanceMatrix) * nT;
        #endif
        vWNrm = normalize(mat3(modelMatrix) * nT);`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vWPos; varying vec3 vWNrm;
        uniform float uTri, uAssumed, uEvidence, uTide, uMScale, uMoss, uDetile; uniform sampler2D uMacro;
        vec3 triW(vec3 n) { vec3 w = pow(abs(n), vec3(6.0)); return w / (w.x + w.y + w.z); }
        vec4 triS(sampler2D t, vec3 p, vec3 w) {
          return texture2D(t, p.zy * vec2(1.0, 1.0)) * w.x + texture2D(t, p.xz) * w.y + texture2D(t, p.xy) * w.z;
        }`)
      .replace('#include <map_fragment>', `
        vec3 triP = vWPos * uTri; vec3 triWt = triW(vWNrm);
        vec4 sampledDiffuseColor = triS(map, triP, triWt);
        // ground seen over hundreds of metres: a second, larger and turned copy of the tile, mixed in patches by a
        // slow noise, hides the repeat that a single 4 m tile shows from the air
        float dtw = 0.0;
        if (uDetile > 0.5) {
          dtw = smoothstep(0.38, 0.62, texture2D(uMacro, vWPos.xz * 0.019).g);
          vec3 p2 = vec3(triP.z, triP.y, -triP.x) * 0.43 + 0.31;
          sampledDiffuseColor = mix(sampledDiffuseColor, triS(map, p2, triWt), dtw);
        }
        // far away (seen from the air), a tile repeated thousands of times turns to moire: fade the detail to the
        // texture's mean colour and let two slow layers of macro variation carry the surface instead
        float farK = smoothstep(220.0 - 120.0 * uDetile, 900.0 - 300.0 * uDetile, distance(vWPos, cameraPosition));
        if (farK > 0.001) sampledDiffuseColor.rgb = mix(sampledDiffuseColor.rgb, texture2D(map, triP.xz, 12.0).rgb, farK);
        vec2 mac = texture2D(uMacro, vWPos.xz * uMScale).rg;
        float macV = mix(0.78, 1.18, mac.r) * mix(0.92, 1.06, texture2D(uMacro, vWPos.xz * uMScale * 7.3 + vWPos.y * 0.05).g);
        macV *= mix(0.84, 1.12, texture2D(uMacro, vWPos.xz * 0.0017).g) * mix(0.9, 1.08, texture2D(uMacro, vWPos.zx * 0.0061 + 0.37).r);
        sampledDiffuseColor.rgb *= macV;
        // tide line: wet, dark and algae-green near the sea
        float wet = uTide * (1.0 - smoothstep(0.4, 1.9, vWPos.y + (mac.g - 0.5) * 0.8)) * (1.0 - triWt.y * 0.6);
        sampledDiffuseColor.rgb = mix(sampledDiffuseColor.rgb, sampledDiffuseColor.rgb * vec3(0.45, 0.52, 0.42), wet);
        // weathering on old stone in a monsoon climate: moss on whatever faces the sky, rain streaks and lichen on walls
        float up = smoothstep(0.55, 0.92, vWNrm.y);
        float mN = texture2D(uMacro, vWPos.xz * 0.27 + vWPos.y * 0.013).r * 0.7 + texture2D(uMacro, vWPos.xz * 1.9).g * 0.3;
        float moss = uMoss * up * smoothstep(0.58, 0.74, mN) * smoothstep(1.2, 2.6, vWPos.y);
        sampledDiffuseColor.rgb = mix(sampledDiffuseColor.rgb, vec3(0.2, 0.22, 0.13) * (0.8 + 0.4 * mN), moss * 0.6);
        float side = 1.0 - up;
        float streak = texture2D(uMacro, vec2(dot(vWPos.xz, vec2(0.707, 0.707)) * 0.55, vWPos.y * 0.012)).r;
        sampledDiffuseColor.rgb *= mix(1.0, 0.78, uMoss * side * smoothstep(0.5, 0.78, streak) * (1.0 - farK));    // far off, streaks read as planks
        float lich = (1.0 - farK) * uMoss * side * smoothstep(0.68, 0.86, texture2D(uMacro, (vWPos.xy + vWPos.zy) * 0.09).g) * smoothstep(2.0, 4.0, vWPos.y);
        sampledDiffuseColor.rgb = mix(sampledDiffuseColor.rgb, vec3(0.6, 0.58, 0.5), lich * 0.22);
        if (uDetile > 0.5) {
          float steep = 1.0 - smoothstep(0.55, 0.8, vWNrm.y);
          sampledDiffuseColor.rgb = mix(sampledDiffuseColor.rgb, vec3(0.25, 0.2, 0.16) * (0.75 + 0.5 * mN) * macV, steep * 0.8);
        }
        diffuseColor *= sampledDiffuseColor;
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(diffuseColor.rgb, vec3(0.86, 0.36, 0.56), 0.55), uEvidence * uAssumed);`)
      .replace('#include <roughnessmap_fragment>', `
        float roughnessFactor = roughness;
        vec4 texelRoughness = triS(roughnessMap, triP, triWt);
        roughnessFactor *= texelRoughness.g;
        roughnessFactor = mix(roughnessFactor, 0.28, wet * 0.85);
        roughnessFactor = mix(roughnessFactor, 1.0, moss);`)
      .replace('#include <normal_fragment_maps>', `
        {
          vec3 w = triWt; vec3 an = sign(vWNrm);
          vec3 tx = triS(normalMap, triP, vec3(1.0, 0.0, 0.0)).xyz * 2.0 - 1.0;
          vec3 ty = texture2D(normalMap, triP.xz).xyz * 2.0 - 1.0;
          vec3 tz = texture2D(normalMap, triP.xy).xyz * 2.0 - 1.0;
          tx = texture2D(normalMap, triP.zy).xyz * 2.0 - 1.0;
          // whiteout-style reorientation of each planar normal into world space
          vec3 nX = normalize(vec3(tx.z * an.x, tx.y, tx.x));
          vec3 nY = normalize(vec3(ty.x, ty.z * an.y, ty.y));
          vec3 nZ = normalize(vec3(tz.x, tz.y, tz.z * an.z));
          vec3 wn = normalize(mix(vWNrm, normalize(nX * w.x + nY * w.y + nZ * w.z), 0.85 * (1.0 - farK)));
          normal = normalize((viewMatrix * vec4(wn, 0.0)).xyz);
          #ifdef DOUBLE_SIDED
            normal *= faceDirection;
          #endif
        }`);
  };
  m.customProgramCacheKey = () => `tri-${m.userData.tri ?? scale}-${assumed}-${tide}-${mscale}-${moss}-${detile}`;
  return m;
}
