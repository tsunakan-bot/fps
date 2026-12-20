const colliders = [];
const ramps = [];
const stageMeshes = [];

const StageManager = {
  stages: [],
  currentIndex: 0,
  register(stageObj) {
    if (!this.stages.some(s => s.name === stageObj.name)) {
      this.stages.push(stageObj);
    }
  },
  getCurrent() {
    return this.stages[this.currentIndex] || this.stages[0];
  },
  load(scene, idx) {
    stageMeshes.forEach(m => scene.remove(m));
    stageMeshes.length = 0;
    colliders.length = 0;
    ramps.length = 0;

    this.currentIndex = (idx >= 0 && idx < this.stages.length) ? idx : 0;
    const st = this.getCurrent();
    if (st && st.build) {
      scene.background = new THREE.Color(st.skyColor || 0x1b263b);
      scene.fog = new THREE.Fog(st.skyColor || 0x1b263b, 18, 52);
      st.build(scene);
    }
  },
  loadByName(scene, stageName) {
    const foundIdx = this.stages.findIndex(s => s.name === stageName);
    this.load(scene, foundIdx >= 0 ? foundIdx : 0);
  }
};

function addBlock(scene, x, y, z, w, h, d, color) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mat = new THREE.MeshLambertMaterial({ color });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  scene.add(mesh);
  stageMeshes.push(mesh);

  const edges = new THREE.EdgesGeometry(geo);
  mesh.add(new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25 })));

  colliders.push({
    minX: x - w / 2, maxX: x + w / 2,
    minY: y - h / 2, maxY: y + h / 2,
    minZ: z - d / 2, maxZ: z + d / 2
  });
  return mesh;
}

function addRamp(scene, x1, y1, z1, x2, y2, z2, width, color) {
  const dx = x2 - x1, dy = y2 - y1, dz = z2 - z1;
  const horizLen = Math.hypot(dx, dz);
  const slopeLen = Math.hypot(horizLen, dy) + 0.5;
  const thick = 0.6;
  const isX = Math.abs(dx) > Math.abs(dz);
  const geo = isX ? new THREE.BoxGeometry(slopeLen, thick, width) : new THREE.BoxGeometry(width, thick, slopeLen);
  const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color }));
  mesh.position.set((x1 + x2) / 2, (y1 + y2) / 2 - thick / 2, (z1 + z2) / 2);

  const angle = Math.atan2(dy, horizLen);
  if (isX) mesh.rotation.z = dx > 0 ? angle : -angle;
  else mesh.rotation.x = dz > 0 ? -angle : angle;

  scene.add(mesh);
  stageMeshes.push(mesh);
  const edges = new THREE.EdgesGeometry(geo);
  mesh.add(new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.3 })));
  ramps.push({ x1, y1, z1, x2, y2, z2, width, isX });
}

function getRampY(px, py, pz) {
  let maxRampY = null;
  for (const r of ramps) {
    if (r.isX) {
      if (Math.abs(pz - r.z1) <= r.width / 2 + 0.1 && px >= Math.min(r.x1, r.x2) && px <= Math.max(r.x1, r.x2)) {
        const t = Math.max(0, Math.min(1, (px - r.x1) / (r.x2 - r.x1)));
        const ry = r.y1 + (r.y2 - r.y1) * t;
        if (py >= ry - 1.5 && py <= ry + 1.0 && (maxRampY === null || ry > maxRampY)) maxRampY = ry;
      }
    } else {
      if (Math.abs(px - r.x1) <= r.width / 2 + 0.1 && pz >= Math.min(r.z1, r.z2) && pz <= Math.max(r.z1, r.z2)) {
        const t = Math.max(0, Math.min(1, (pz - r.z1) / (r.z2 - r.z1)));
        const ry = r.y1 + (r.y2 - r.y1) * t;
        if (py >= ry - 1.5 && py <= ry + 1.0 && (maxRampY === null || ry > maxRampY)) maxRampY = ry;
      }
    }
  }
  return maxRampY;
}

function resolvePlayerCollision(pos, vel, radius, height) {
  let onGround = false;
  const onRampNow = getRampY(pos.x, pos.y, pos.z) !== null;

  pos.x += vel.x;
  for (const b of colliders) {
    if (onRampNow && b.maxY - pos.y <= 0.55 && b.maxY - pos.y >= -0.35) continue;
    if (pos.y < b.maxY - 0.05 && pos.y + height > b.minY + 0.05 && pos.z + radius > b.minZ && pos.z - radius < b.maxZ && pos.x + radius > b.minX && pos.x - radius < b.maxX) {
      if (vel.x > 0) pos.x = b.minX - radius;
      else if (vel.x < 0) pos.x = b.maxX + radius;
    }
  }

  pos.z += vel.z;
  for (const b of colliders) {
    if (onRampNow && b.maxY - pos.y <= 0.55 && b.maxY - pos.y >= -0.35) continue;
    if (pos.y < b.maxY - 0.05 && pos.y + height > b.minY + 0.05 && pos.x + radius > b.minX && pos.x - radius < b.maxX && pos.z + radius > b.minZ && pos.z - radius < b.maxZ) {
      if (vel.z > 0) pos.z = b.minZ - radius;
      else if (vel.z < 0) pos.z = b.maxZ + radius;
    }
  }

  pos.y += vel.y;
  const rampY = getRampY(pos.x, pos.y, pos.z);
  if (rampY !== null && vel.y <= 0.05 && pos.y <= rampY + 0.35) {
    pos.y = rampY; vel.y = 0; onGround = true;
  }

  for (const b of colliders) {
    if (pos.x + radius > b.minX && pos.x - radius < b.maxX && pos.z + radius > b.minZ && pos.z - radius < b.maxZ) {
      if (vel.y <= 0 && pos.y <= b.maxY + 0.05 && pos.y >= b.maxY - 0.65) {
        pos.y = b.maxY; vel.y = 0; onGround = true;
      } else if (vel.y > 0 && pos.y + height >= b.minY && pos.y < b.minY) {
        pos.y = b.minY - height; vel.y = 0;
      }
    }
  }
  return onGround;
}

function checkBulletHitWall(p) {
  for (const b of colliders) {
    if (p.x >= b.minX && p.x <= b.maxX && p.y >= b.minY && p.y <= b.maxY && p.z >= b.minZ && p.z <= b.maxZ) return true;
  }
  for (const r of ramps) {
    const ry = getRampY(p.x, p.y, p.z);
    if (ry !== null && p.y <= ry && p.y >= ry - 0.6) return true;
  }
  return false;
}
