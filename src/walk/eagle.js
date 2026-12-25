// The eagle: an alternative to walking. You are the bird, not a floating camera: you glide, bank into turns, climb by
// trading speed for height (or by flapping), dive to gain speed, skim walls and towers, and land to walk on from there.
// Steering follows where you point: drag (touch or mouse) or move the mouse under pointer lock, and the bird turns
// toward that heading, banking as it goes; on touch a stick at bottom left turns and climbs. Keys: A/D or Left/Right
// turn, Up/Down climb and dive, W or Space flap, S spreads the wings to slow down, Shift tucks the wings to dive faster,
// F lands. A sphere is swept against the fort's collider (three-mesh-bvh), so the bird cannot pass through walls or
// ground, and a look-ahead ray lifts the nose before terrain. Reduced motion turns off the roll, speed zoom, shake and
// wing beat, and lowers the top speed.
import * as THREE from 'three';

const G = 9.81, R = 0.7, TRIM = 17, VMIN = 7, VMAX_FULL = 46, VMAX_CALM = 26, MAXBANK = 1.0, SUB = 4;

export class Eagle {
  constructor(camera, dom, collider, { floorY = 0.8, centre = new THREE.Vector3(), radius = 2600 } = {}) {
    this.cam = camera; this.dom = dom; this.collider = collider; this.floorY = floorY; this.centre = centre; this.radius = radius;
    this.pos = new THREE.Vector3(); this.yaw = 0; this.pitch = 0; this.roll = 0; this.v = TRIM;
    this.aimYaw = 0; this.aimPitch = 0; this.enabled = false; this.reduced = false; this.locked = false;
    this.keys = new Set(); this.stick = { x: 0, y: 0, id: null, ox: 0, oy: 0 }; this.lookId = null; this.lx = 0; this.ly = 0;
    this.flapHeld = false; this.flapT = 0; this.beat = 0; this.shake = 0; this.assist = 0;
    this._ray = new THREE.Ray(); this._dir = new THREE.Vector3(); this._a = new THREE.Vector3(); this._b = new THREE.Vector3();
    this._sphere = new THREE.Sphere(new THREE.Vector3(), R); this._box = new THREE.Box3();
    this.wings = makeWings(); camera.add(this.wings); this.wings.visible = false;
    this._bind();
  }
  get vmax() { return this.reduced ? VMAX_CALM : VMAX_FULL; }

  start(pos, yaw, pitch = 0, v = TRIM) {
    this.pos.copy(pos); this.yaw = this.aimYaw = yaw; this.pitch = this.aimPitch = pitch; this.roll = 0; this.v = v;
    this.wings.visible = true;
  }
  stop() { this.wings.visible = false; this.stick.id = null; this.stick.x = this.stick.y = 0; this._stickUI(0, 0, 0, 0, false); this.lookId = null; }

  _bind() {
    const d = this.dom;
    addEventListener('keydown', (e) => { if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; this.keys.add(e.code); });
    addEventListener('keyup', (e) => this.keys.delete(e.code));
    addEventListener('blur', () => { this.keys.clear(); this.flapHeld = false; });
    document.addEventListener('pointerlockchange', () => { this.locked = document.pointerLockElement === d; });
    addEventListener('mousemove', (e) => {
      if (!this.enabled || !this.locked) return;
      this.aimYaw -= e.movementX * 0.0022; this.aimPitch = THREE.MathUtils.clamp(this.aimPitch - e.movementY * 0.0022, -1.25, 0.9);
    });
    d.addEventListener('pointerdown', (e) => {
      if (!this.enabled) return;
      if (e.pointerType === 'mouse') {
        if (!this.locked && d.requestPointerLock) { try { const p = d.requestPointerLock(); p?.catch?.(() => this._drag(e)); } catch { this._drag(e); } }
        return;
      }
      const w = d.clientWidth, h = d.clientHeight;
      if (this.stick.id === null && e.clientX < w * 0.42 && e.clientY > h * 0.45) {
        this.stick.id = e.pointerId; this.stick.ox = e.clientX; this.stick.oy = e.clientY; this._stickUI(e.clientX, e.clientY, 0, 0, true);
      } else if (this.lookId === null) this._drag(e);
      d.setPointerCapture?.(e.pointerId);
    });
    d.addEventListener('pointermove', (e) => {
      if (!this.enabled) return;
      if (e.pointerId === this.stick.id) {
        let dx = e.clientX - this.stick.ox, dy = e.clientY - this.stick.oy; const L = Math.hypot(dx, dy), M = 56;
        if (L > M) { dx *= M / L; dy *= M / L; }
        this.stick.x = dx / M; this.stick.y = -dy / M; this._stickUI(this.stick.ox, this.stick.oy, dx, dy, true);
      } else if (e.pointerId === this.lookId) {
        this.aimYaw -= (e.clientX - this.lx) * 0.004; this.aimPitch = THREE.MathUtils.clamp(this.aimPitch - (e.clientY - this.ly) * 0.004, -1.25, 0.9);
        this.lx = e.clientX; this.ly = e.clientY;
      }
    });
    const up = (e) => {
      if (e.pointerId === this.stick.id) { this.stick.id = null; this.stick.x = this.stick.y = 0; this._stickUI(0, 0, 0, 0, false); }
      if (e.pointerId === this.lookId) this.lookId = null;
    };
    d.addEventListener('pointerup', up); d.addEventListener('pointercancel', up);
  }
  _drag(e) { this.lookId = e.pointerId; this.lx = e.clientX; this.ly = e.clientY; }
  _stickUI(x, y, dx, dy, on) {
    const s = document.getElementById('stick'); if (!s) return;
    s.hidden = !on; if (!on) return;
    s.style.left = x + 'px'; s.style.top = y + 'px'; s.firstElementChild.style.transform = `translate(${dx}px, ${dy}px)`;
  }

  // the ground (or a roof) straight below, or null over open water and the backdrop plain
  below(maxD = 2000) {
    this._ray.origin.copy(this.pos); this._ray.direction.set(0, -1, 0);
    return this.collider.geometry.boundsTree.raycastFirst(this._ray, THREE.DoubleSide, 0, maxD);
  }

  update(dt) {
    dt = Math.min(dt, 0.05);
    const k = this.keys;
    let turn = 0, climb = 0;
    if (this.enabled) {
      if (k.has('KeyA') || k.has('ArrowLeft')) turn += 1; if (k.has('KeyD') || k.has('ArrowRight')) turn -= 1;
      if (k.has('ArrowUp')) climb += 1; if (k.has('ArrowDown')) climb -= 1;
      turn -= this.stick.x; climb += this.stick.y;
    }
    const calm = this.reduced;
    this.aimYaw += turn * (calm ? 0.9 : 1.3) * dt;
    this.aimPitch = THREE.MathUtils.clamp(this.aimPitch + climb * 0.9 * dt, -1.25, 0.9);
    // keep the aim close to the heading so a long drag does not wind up a spin
    let err = wrap(this.aimYaw - this.yaw);
    if (Math.abs(err) > 1.6) { this.aimYaw = this.yaw + Math.sign(err) * 1.6; err = Math.sign(err) * 1.6; }
    // stay inside the world: past the radius, the aim swings home
    const away = Math.hypot(this.pos.x - this.centre.x, this.pos.z - this.centre.z);
    if (away > this.radius) { const home = Math.atan2(-(this.centre.x - this.pos.x), -(this.centre.z - this.pos.z)); this.aimYaw += wrap(home - this.aimYaw) * Math.min(1, dt * 0.8); }

    const flapping = this.enabled && (this.flapHeld || this.flapT > 0 || k.has('KeyW') || k.has('Space'));
    const braking = this.enabled && k.has('KeyS'), tucked = this.enabled && (k.has('ShiftLeft') || k.has('ShiftRight'));
    const slow = this.v < 11;
    // banked turn: the bank follows the heading error, and the turn rate follows the bank (g tan(bank) / v)
    const bankWant = THREE.MathUtils.clamp(err * 1.6, -MAXBANK, MAXBANK) * (calm ? 0.6 : 1);
    this.roll += (bankWant - this.roll) * Math.min(1, dt * (calm ? 2.5 : 3.5));
    const rate = G * Math.tan(this.roll) / Math.max(this.v, 9);
    this.yaw += THREE.MathUtils.clamp(rate * dt, -Math.abs(err), Math.abs(err)) * 1.0 + err * Math.min(1, dt * 0.6);
    // pitch eases toward the aim; near the stall the nose drops on its own
    let pWant = this.aimPitch + this.assist;
    if (this.v < VMIN + 2 && !flapping) pWant = Math.min(pWant, -0.35);
    this.pitch += (THREE.MathUtils.clamp(pWant, -1.25, 0.9) - this.pitch) * Math.min(1, dt * (calm ? 1.6 : 2.4));
    // speed: gravity along the path, drag, flapping, air brake, tucked wings
    const thrust = flapping ? 6.5 : slow ? 4 : 0;
    const drag = 0.0026 * (tucked ? 0.35 : 1) * (braking ? 3.2 : 1);
    this.v += (-G * Math.sin(this.pitch) * 0.9 + thrust - drag * this.v * this.v) * dt;
    this.v = THREE.MathUtils.clamp(this.v, VMIN, this.vmax);
    this.flapT = Math.max(0, (this.flapT || 0) - dt);
    this.beat = flapping || slow ? this.beat + dt * 7.5 : this.beat * Math.max(0, 1 - dt * 4);

    // move in substeps: sweep, then push the sphere out of anything it touches
    const fwd = this._dir.set(-Math.sin(this.yaw) * Math.cos(this.pitch), Math.sin(this.pitch), -Math.cos(this.yaw) * Math.cos(this.pitch));
    const sink = 0.6 * (1 - Math.min(1, this.v / TRIM)) + (braking ? 0.4 : 0);
    const h = dt / SUB; let touched = 0;
    for (let i = 0; i < SUB; i++) {
      const step = this._a.copy(fwd).multiplyScalar(this.v * h); step.y -= sink * h;
      const len = step.length();
      this._ray.origin.copy(this.pos); this._ray.direction.copy(step).normalize();
      const hit = this.collider.geometry.boundsTree.raycastFirst(this._ray, THREE.DoubleSide, 0, len + R);
      if (hit) { const ok = Math.max(0, hit.distance - R); this.pos.addScaledVector(this._ray.direction, ok); touched = Math.max(touched, 1); }
      else this.pos.add(step);
      touched = Math.max(touched, this._pushOut());
    }
    if (this.pos.y < this.floorY) { this.pos.y = this.floorY; touched = Math.max(touched, 0.5); if (this.pitch < 0.1) this.aimPitch = Math.max(this.aimPitch, 0.15); }
    if (this.pos.y > 700) { this.pos.y = 700; this.aimPitch = Math.min(this.aimPitch, 0); }
    // a scrape costs speed and lifts the nose; a look-ahead ray lifts it before terrain does
    if (touched) { this.v = Math.max(VMIN, this.v * (1 - 0.6 * dt * 4)); this.shake = Math.min(1, this.shake + 0.5); }
    this._ray.origin.copy(this.pos); this._ray.direction.copy(fwd);
    const ahead = this.collider.geometry.boundsTree.raycastFirst(this._ray, THREE.DoubleSide, 0, Math.max(14, this.v * 1.1));
    const assistWant = ahead && ahead.face && ahead.face.normal.y > 0.45 ? 0.55 * (1 - ahead.distance / Math.max(14, this.v * 1.1)) : 0;
    this.assist += (assistWant - this.assist) * Math.min(1, dt * 4);
    this.shake *= Math.max(0, 1 - dt * 3);

    // camera: the bird's eye, rolled into the turn
    const c = this.cam;
    c.position.copy(this.pos);
    if (!calm && this.shake > 0.01) c.position.y += (Math.random() - 0.5) * 0.06 * this.shake;
    const buffet = calm ? 0 : Math.max(0, this.v - 30) / 16;
    c.rotation.set(this.pitch + (calm ? 0 : Math.sin(this.beat) * 0.012 + (Math.random() - 0.5) * 0.004 * buffet), this.yaw, calm ? 0 : this.roll * 0.85, 'YXZ');
    const fov = calm ? 70 : 66 + THREE.MathUtils.clamp((this.v - TRIM) * 0.45, -3, 14);
    if (Math.abs(c.fov - fov) > 0.05) { c.fov += (fov - c.fov) * Math.min(1, dt * 3); c.updateProjectionMatrix(); }
    // wings: spread and flexing in the glide, beating when flapping, swept back when tucked
    const beat = calm ? 0 : Math.sin(this.beat) * (flapping || slow ? 0.42 : 0.04);
    const sweep = tucked ? 0.55 : braking ? -0.12 : 0;
    const hx = 0.25 + 0.87 * Math.min(1, this.cam.aspect / 1.6) ** 1.5;          // narrow phone screens: bring the hands in
    this.wings.userData.L.position.x = -hx; this.wings.userData.R.position.x = hx;
    this.wings.userData.L.rotation.set(0, sweep, -0.2 - beat);
    this.wings.userData.R.rotation.set(0, -sweep, 0.2 + beat);
    this.wings.position.y = -0.78 + (calm ? 0 : Math.sin(this.beat) * 0.05);
  }

  _pushOut() {
    const s = this._sphere; s.center.copy(this.pos); let moved = 0;
    const box = this._box.set(this._a.copy(s.center).subScalar(R), this._b.copy(s.center).addScalar(R));
    const tp = new THREE.Vector3();
    this.collider.geometry.boundsTree.shapecast({
      intersectsBounds: (b) => b.intersectsBox(box),
      intersectsTriangle: (tri) => {
        tri.closestPointToPoint(s.center, tp);
        const d = tp.distanceTo(s.center);
        if (d < R) { const n = s.center.clone().sub(tp); if (n.lengthSq() < 1e-9) tri.getNormal(n); n.normalize(); s.center.addScaledVector(n, R - d); moved = n.y > 0.5 ? 1 : 0.8; }
      },
    });
    this.pos.copy(s.center); return moved;
  }
}

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

// the eagle's own wing tips, seen from its eye: the splayed primaries of each "hand" reach into the bottom corners of
// the view, as a bird sees its wings when it looks ahead. Each primary is a tapered feather with a pale shaft; they fan
// open in the glide, close when the wings are tucked and sweep up and down with each beat.
function makeWings() {
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 512; const g = cv.getContext('2d');
  g.clearRect(0, 0, 64, 512);
  const vane = g.createLinearGradient(0, 0, 0, 512); vane.addColorStop(0, '#2a1b10'); vane.addColorStop(0.55, '#3b2716'); vane.addColorStop(1, '#5b3f24');
  g.fillStyle = vane;
  g.beginPath(); g.moveTo(32, 2); g.quadraticCurveTo(58, 140, 52, 500); g.lineTo(12, 500); g.quadraticCurveTo(6, 160, 32, 2); g.fill();
  g.strokeStyle = 'rgba(205,180,140,0.75)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(31, 8); g.quadraticCurveTo(34, 260, 31, 510); g.stroke();
  g.strokeStyle = 'rgba(15,9,5,0.45)'; g.lineWidth = 1;
  for (let y = 30; y < 500; y += 9) { g.beginPath(); g.moveTo(31, y); g.lineTo(10 + Math.random() * 3, y + 14); g.moveTo(32, y); g.lineTo(52 + Math.random() * 3, y + 14); g.stroke(); }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, side: THREE.DoubleSide, depthTest: false, depthWrite: false, fog: false, transparent: true, alphaTest: 0.2 });
  const feather = new THREE.PlaneGeometry(0.16, 1.25); feather.translate(0, 0.62, 0); feather.rotateX(-Math.PI / 2);   // root at the origin, tip toward -z
  const grp = new THREE.Group(); grp.position.set(0, -0.78, -1.3); grp.renderOrder = 20;
  const side = (sx) => {
    const hand = new THREE.Group(); hand.position.x = 1.12 * sx;
    for (let i = 0; i < 6; i++) {
      const f = new THREE.Mesh(feather, mat); f.renderOrder = 20; f.frustumCulled = false;
      const spread = (i - 2.5) * 0.16;                       // fan from swept-back to forward
      f.rotation.set(0.03, -sx * (1.2 + spread), 0);
      f.scale.set(1, 1, 0.78 + 0.08 * (5 - Math.abs(i - 3)));
      hand.add(f);
    }
    return hand;
  };
  const L = side(-1), Rg = side(1);
  grp.add(L, Rg); grp.userData.L = L; grp.userData.R = Rg;
  return grp;
}
