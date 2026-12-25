// First-person walker: a capsule pushed out of the fort's collider (three-mesh-bvh shapecast), with gravity, so
// stairs, ramps and floors work without special cases. Desktop: WASD or arrows, mouse-look under pointer lock,
// Shift to run, Space to jump. Touch: a stick at bottom left, drag anywhere else to look, a run button.
import * as THREE from 'three';

const R = 0.3, SEG = 1.05, EYE_ABOVE_TOP = 0.3;     // eye at 1.65 m: feet = top - SEG - R
const STEP = 0.42, DROP = 0.4, GRAV = -24, WALK = 3.0, RUN = 6.5, JUMP = 6.2, SUBSTEPS = 5;

export class Walker {
  constructor(camera, dom, collider) {
    this.cam = camera; this.dom = dom; this.collider = collider;
    this.pos = new THREE.Vector3();               // centre of the capsule's top sphere
    this.vel = new THREE.Vector3(); this.onGround = false;
    this.yaw = 0; this.pitch = 0; this.keys = new Set(); this.run = false;
    this.stick = { x: 0, y: 0, id: null, ox: 0, oy: 0 }; this.lookId = null; this.lx = 0; this.ly = 0;
    this.bob = 0; this.enabled = false; this.locked = false;
    this._seg = new THREE.Line3(); this._ray = new THREE.Ray(new THREE.Vector3(), new THREE.Vector3(0, -1, 0)); this._box = new THREE.Box3(); this._a = new THREE.Vector3(); this._b = new THREE.Vector3();
    this._bind();
  }
  place(x, yFeet, z, yaw) { this.pos.set(x, yFeet + SEG + R + 0.05, z); this.vel.set(0, 0, 0); if (yaw !== undefined) this.yaw = yaw; this.pitch = -0.04; }
  feet() { return this.pos.y - SEG - R; }

  _bind() {
    const d = this.dom;
    addEventListener('keydown', (e) => {
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      this.keys.add(e.code); if (e.code === 'Space' && this.onGround && this.enabled) { this.vel.y = JUMP; this.onGround = false; }
    });
    addEventListener('keyup', (e) => this.keys.delete(e.code));
    addEventListener('blur', () => this.keys.clear());
    document.addEventListener('pointerlockchange', () => { this.locked = document.pointerLockElement === d; });
    addEventListener('mousemove', (e) => {
      if (!this.locked) return;
      this.yaw -= e.movementX * 0.0022; this.pitch = THREE.MathUtils.clamp(this.pitch - e.movementY * 0.0022, -1.45, 1.45);
    });
    // drag-to-look without pointer lock (mouse) and all touch input
    d.addEventListener('pointerdown', (e) => {
      if (!this.enabled) return;
      if (e.pointerType === 'mouse') {
        if (!this.locked && d.requestPointerLock) { try { const p = d.requestPointerLock(); p?.catch?.(() => { this._dragLook(e); }); } catch { this._dragLook(e); } }
        return;
      }
      const w = d.clientWidth, h = d.clientHeight;
      if (this.stick.id === null && e.clientX < w * 0.42 && e.clientY > h * 0.45) {
        this.stick.id = e.pointerId; this.stick.ox = e.clientX; this.stick.oy = e.clientY; this._stickUI(e.clientX, e.clientY, 0, 0, true);
      } else if (this.lookId === null) { this.lookId = e.pointerId; this.lx = e.clientX; this.ly = e.clientY; }
      d.setPointerCapture?.(e.pointerId);
    });
    d.addEventListener('pointermove', (e) => {
      if (e.pointerId === this.stick.id) {
        let dx = e.clientX - this.stick.ox, dy = e.clientY - this.stick.oy; const L = Math.hypot(dx, dy), M = 56;
        if (L > M) { dx *= M / L; dy *= M / L; }
        this.stick.x = dx / M; this.stick.y = -dy / M; this._stickUI(this.stick.ox, this.stick.oy, dx, dy, true);
      } else if (e.pointerId === this.lookId) {
        this.yaw -= (e.clientX - this.lx) * 0.0045; this.pitch = THREE.MathUtils.clamp(this.pitch - (e.clientY - this.ly) * 0.0045, -1.45, 1.45);
        this.lx = e.clientX; this.ly = e.clientY;
      }
    });
    const up = (e) => {
      if (e.pointerId === this.stick.id) { this.stick.id = null; this.stick.x = this.stick.y = 0; this._stickUI(0, 0, 0, 0, false); }
      if (e.pointerId === this.lookId) this.lookId = null;
    };
    d.addEventListener('pointerup', up); d.addEventListener('pointercancel', up);
  }
  _dragLook(e) { this.lookId = e.pointerId; this.lx = e.clientX; this.ly = e.clientY; }
  _stickUI(x, y, dx, dy, on) {
    const s = document.getElementById('stick'); if (!s) return;
    s.hidden = !on; if (!on) return;
    s.style.left = x + 'px'; s.style.top = y + 'px'; s.firstElementChild.style.transform = `translate(${dx}px, ${dy}px)`;
  }

  update(dt) {
    dt = Math.min(dt, 0.05);
    let f = 0, r = 0;
    if (this.enabled) {
      const k = this.keys;
      if (k.has('KeyW') || k.has('ArrowUp')) f += 1; if (k.has('KeyS') || k.has('ArrowDown')) f -= 1;
      if (k.has('KeyD') || k.has('ArrowRight')) r += 1; if (k.has('KeyA') || k.has('ArrowLeft')) r -= 1;
      f += this.stick.y; r += this.stick.x;
      if (k.has('KeyQ')) this.yaw += 1.8 * dt; if (k.has('KeyE')) this.yaw -= 1.8 * dt;
    }
    const mag = Math.min(1, Math.hypot(f, r)), running = this.run || this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || Math.hypot(this.stick.x, this.stick.y) > 0.95;
    const speed = (running ? RUN : WALK) * mag;
    const fw = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)), rt = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    const want = fw.multiplyScalar(f).add(rt.multiplyScalar(r)); if (want.lengthSq() > 0) want.normalize().multiplyScalar(speed);
    const h = dt / SUBSTEPS;
    for (let i = 0; i < SUBSTEPS; i++) this._step(h, want);
    if (this.pos.y < -12) this.onFall?.();
    this.bob += this.onGround ? speed * dt * 1.9 : 0;
    const bobY = this.onGround && speed > 0.1 ? Math.sin(this.bob * 2) * 0.025 * Math.min(1, speed / WALK) : 0;
    this.cam.position.set(this.pos.x, this.pos.y + EYE_ABOVE_TOP + bobY, this.pos.z);
    this.cam.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
  }
  _step(dt, want) {
    // horizontal velocity eases toward the wanted velocity; vertical follows gravity
    const ease = this.onGround ? 14 : 2.5;
    this.vel.x += (want.x - this.vel.x) * Math.min(1, ease * dt);
    this.vel.z += (want.z - this.vel.z) * Math.min(1, ease * dt);
    this.vel.y += GRAV * dt;
    this.pos.addScaledVector(this.vel, dt);
    // stairs and kerbs: while on the ground, follow the floor up (or down) by up to a step, sampled under the
    // centre and just ahead, so the capsule rides over risers instead of pushing against them
    let snapped = false;
    if (this.onGround && this.vel.y <= 0.5) {
      const feet = this.feet(), hv = Math.hypot(this.vel.x, this.vel.z);
      const ax = hv > 0.05 ? this.vel.x / hv : 0, az = hv > 0.05 ? this.vel.z / hv : 0;
      let best = -Infinity;
      for (const k of [0, 0.34]) {
        this._ray.origin.set(this.pos.x + ax * k, feet + STEP + 0.02, this.pos.z + az * k);
        const hit = this.collider.geometry.boundsTree.raycastFirst(this._ray, THREE.DoubleSide, 0, STEP + DROP + 0.02);
        if (hit && hit.face && hit.face.normal.y > 0.6) best = Math.max(best, hit.point.y);
      }
      if (best > -Infinity && best > feet - DROP) { this.pos.y += best - feet + 0.002; if (this.vel.y < 0) this.vel.y = 0; snapped = true; }
    }
    const seg = this._seg; seg.start.copy(this.pos); seg.end.copy(this.pos).y -= SEG;
    const box = this._box.makeEmpty(); box.expandByPoint(seg.start); box.expandByPoint(seg.end); box.min.addScalar(-R); box.max.addScalar(R);
    const triP = this._a, capP = this._b;
    this.collider.geometry.boundsTree.shapecast({
      intersectsBounds: (b) => b.intersectsBox(box),
      intersectsTriangle: (tri) => {
        const dist = tri.closestPointToSegment(seg, triP, capP);
        if (dist < R) { const depth = R - dist, dir = capP.sub(triP).normalize(); seg.start.addScaledVector(dir, depth); seg.end.addScaledVector(dir, depth); }
      },
    });
    const delta = seg.start.clone().sub(this.pos);
    this.onGround = snapped || delta.y > Math.abs(dt * this.vel.y * 0.25);
    const off = Math.max(0, delta.length() - 1e-5); delta.normalize().multiplyScalar(off);
    this.pos.add(delta);
    if (!this.onGround) { delta.normalize(); this.vel.addScaledVector(delta, -delta.dot(this.vel)); }
    else this.vel.y = 0;
  }
}
