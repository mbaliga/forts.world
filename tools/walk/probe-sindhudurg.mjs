const m = await import('../../src/walk/sindhudurg.js');
const t0 = Date.now(); const B = m.buildFort();
console.log('built', Date.now() - t0, 'ms pieces', B.pieces.length, 'houses', B.houses.length);
let tris = 0, nan = 0; for (const p of B.pieces) { const a = p.geo.attributes.position.array; tris += a.length / 9; for (const v of a) if (!isFinite(v)) { nan++; break; } }
console.log('tris', tris | 0, 'nan pieces', nan);
for (const pl of B.places) console.log(pl.name, pl.at.map((v) => v.toFixed(1)).join(','));
console.log('walkTop', !!B.walkTop, 'walkSea', !!B.walkSea);
