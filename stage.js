const colliders = [];
const ramps = [];

function addBlock(scene, x, y, z, w, h, d, color) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mat = new THREE.MeshLambertMaterial({ color });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  scene.add(mesh);

  const edges = new THREE.EdgesGeometry(geo);
  const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25 }));
  mesh.add(line);

  colliders.push({
    minX: x - w / 2, maxX: x + w / 2,
    minY: y - h / 2, maxY: y + h / 2,
    minZ: z - d / 2, maxZ: z + d / 2
  });
  return mesh;
}

// 滑らかな斜めスロープ（坂道）を追加する関数
function addRamp(scene, x1, y1, z1, x2, y2, z2, width, color) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dz = z2 - z1;
  const horizLen = Math.hypot(dx, dz);
  const slopeLen = Math.hypot(horizLen, dy);
  const thick = 0.4;

  const isX = Math.abs(dx) > Math.abs(dz);
  const geo = isX
    ? new THREE.BoxGeometry(slopeLen, thick, width)
    : new THREE.BoxGeometry(width, thick, slopeLen);
  const mat = new THREE.MeshLambertMaterial({ color });
  const mesh = new THREE.Mesh(geo, mat);

  mesh.position.set((x1 + x2) / 2, (y1 + y2) / 2 - thick / 2, (z1 + z2) / 2);
  const angle = Math.atan2(dy, horizLen);
  if (isX) mesh.rotation.z = dx > 0 ? angle : -angle;
  else mesh.rotation.x = dz > 0 ? -angle : angle;

  scene.add(mesh);
  const edges = new THREE.EdgesGeometry(geo);
  mesh.add(new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25 })));

  ramps.push({ x1, y1, z1, x2, y2, z2, width, isX });
}

function buildArena(scene) {
  colliders.length = 0;
  ramps.length = 0;

  // ==========================================
  // 1. 地下1階（B1F: y = -4）と外周壁（36x36）
  // ==========================================
  addBlock(scene, 0, -4.5, 0, 36, 1, 36, 0x3b4252);
  addBlock(scene, 0, 2.5, -18.5, 38, 15, 1, 0x4c566a);
  addBlock(scene, 0, 2.5,  18.5, 38, 15, 1, 0x4c566a);
  addBlock(scene, -18.5, 2.5, 0, 1, 15, 36, 0x434c5e);
  addBlock(scene,  18.5, 2.5, 0, 1, 15, 36, 0x434c5e);

  // 地下の障害物（全身が隠れる高さ2.4m〜3.0m）
  addBlock(scene, -6, -2.5, -6, 2.5, 3.0, 2.5, 0x5e81ac);
  addBlock(scene,  6, -2.5,  6, 2.5, 3.0, 2.5, 0x5e81ac);
  addBlock(scene, -6, -2.5,  6, 2.5, 3.0, 2.5, 0x5e81ac);
  addBlock(scene,  6, -2.5, -6, 2.5, 3.0, 2.5, 0x5e81ac);
  addBlock(scene,  0, -2.8,  0, 3.5, 2.4, 3.5, 0x81a1c1);
  addBlock(scene,  0, -2.8, -12, 5.0, 2.4, 1.5, 0x88c0d0);
  addBlock(scene,  0, -2.8,  12, 5.0, 2.4, 1.5, 0x88c0d0);
  addBlock(scene, -11, -2.5, -11, 1.5, 3.0, 4.0, 0x5e81ac);
  addBlock(scene,  11, -2.5,  11, 1.5, 3.0, 4.0, 0x5e81ac);

  // ==========================================
  // 2. 1階（1F: y = 0）の床（上のフチを戻し、スロープ部分だけ開口）
  // ==========================================
  addBlock(scene, 0, -0.5, -12, 36, 1, 12, 0x5b8c5a); // 北側エリア(z=-6〜-18)
  addBlock(scene, 0, -0.5,  12, 36, 1, 12, 0x5b8c5a); // 南側エリア(z=6〜18)
  addBlock(scene, 0, -0.5,   0, 24, 1, 12, 0x5b8c5a); // 中央エリア(x=-12〜12)
  // 西側スロープ穴(x=-12〜-18, z=-6〜6) と 東側スロープ穴(x=12〜18, z=-6〜6)

  // 地下(-4) → 1階(0) スロープ①：西側（南z=5.5 → 北z=-5.8）
  addRamp(scene, -15, -4, 5.5, -15, 0, -5.8, 5.6, 0xd08770);
  // 地下(-4) → 1階(0) スロープ②：東側（北z=-5.5 → 南z=5.8）
  addRamp(scene, 15, -4, -5.5, 15, 0, 5.8, 5.6, 0xd08770);

  // 1階の障害物（全身が隠れる高さ2.2m〜2.8m）
  addBlock(scene, -6, 1.2, -11, 2.5, 2.4, 2.5, 0xa3be8c);
  addBlock(scene,  6, 1.2,  11, 2.5, 2.4, 2.5, 0xa3be8c);
  addBlock(scene, -6, 1.2,  11, 2.5, 2.4, 2.5, 0xa3be8c);
  addBlock(scene,  6, 1.2, -11, 2.5, 2.4, 2.5, 0xa3be8c);
  addBlock(scene,  0, 1.1,  -5, 4.5, 2.2, 1.4, 0xb48ead);
  addBlock(scene,  0, 1.1,   5, 4.5, 2.2, 1.4, 0xb48ead);
  addBlock(scene, -7, 1.1,   0, 1.4, 2.2, 4.5, 0xb48ead);
  addBlock(scene,  7, 1.1,   0, 1.4, 2.2, 4.5, 0xb48ead);
  addBlock(scene,  0, 1.4,   0, 2.4, 2.8, 2.4, 0x8fbcbb);

  // ==========================================
  // 3. 2階（2F・屋上: y = 4）の床（上のフチを戻し、スロープ部分だけ開口）
  // ==========================================
  addBlock(scene, -12, 3.5, 0, 12, 1, 36, 0x8fbcbb);  // 西側デッキ(x=-6〜-18)
  addBlock(scene,  12, 3.5, 0, 12, 1, 36, 0x8fbcbb);  // 東側デッキ(x=6〜18)
  addBlock(scene,   0, 3.5, 0, 12, 1, 24, 0x8fbcbb);  // 中央デッキ(z=-12〜12)
  // 北側スロープ穴(x=-6〜6, z=-12〜-18) と 南側スロープ穴(x=-6〜6, z=12〜18)

  // 1階(0) → 2階(4) スロープ①：北側（西x=-5.5 → 東x=5.8）
  addRamp(scene, -5.5, 0, -15, 5.8, 4, -15, 5.6, 0xebcb8b);
  // 1階(0) → 2階(4) スロープ②：南側（東x=5.5 → 西x=-5.8）
  addRamp(scene, 5.5, 0, 15, -5.8, 4, 15, 5.6, 0xebcb8b);

  // 2階の障害物（全身が隠れる高さ2.2m〜2.5m）
  addBlock(scene, -5, 5.1, -4, 1.2, 2.2, 6.0, 0x5e81ac);
  addBlock(scene,  5, 5.1,  4, 1.2, 2.2, 6.0, 0x5e81ac);
  addBlock(scene, -11, 5.2, -10, 3.2, 2.4, 2.0, 0x81a1c1);
  addBlock(scene,  11, 5.2,  10, 3.2, 2.4, 2.0, 0x81a1c1);
  addBlock(scene, -11, 5.2,  10, 3.2, 2.4, 2.0, 0x81a1c1);
  addBlock(scene,  11, 5.2, -10, 3.2, 2.4, 2.0, 0x81a1c1);
  addBlock(scene,   0, 5.1,   0, 2.6, 2.2, 2.6, 0xd08770);
}

// スロープの現在の高さ（Y）を計算
function getRampY(px, py, pz) {
  let maxRampY = null;
  for (const r of ramps) {
    if (r.isX) {
      if (Math.abs(pz - r.z1) <= r.width / 2) {
        const minX = Math.min(r.x1, r.x2) - 0.3;
        const maxX = Math.max(r.x1, r.x2) + 0.3;
        if (px >= minX && px <= maxX) {
          const t = Math.max(0, Math.min(1, (px - r.x1) / (r.x2 - r.x1)));
          const ry = r.y1 + (r.y2 - r.y1) * t;
          if (py >= ry - 1.2 && py <= ry + 0.8) {
            if (maxRampY === null || ry > maxRampY) maxRampY = ry;
          }
        }
      }
    } else {
      if (Math.abs(px - r.x1) <= r.width / 2) {
        const minZ = Math.min(r.z1, r.z2) - 0.3;
        const maxZ = Math.max(r.z1, r.z2) + 0.3;
        if (pz >= minZ && pz <= maxZ) {
          const t = Math.max(0, Math.min(1, (pz - r.z1) / (r.z2 - r.z1)));
          const ry = r.y1 + (r.y2 - r.y1) * t;
          if (py >= ry - 1.2 && py <= ry + 0.8) {
            if (maxRampY === null || ry > maxRampY) maxRampY = ry;
          }
        }
      }
    }
  }
  return maxRampY;
}

// スロープ＋ブロックの当たり判定
function resolvePlayerCollision(pos, vel, radius, height) {
  let onGround = false;

  // スロープ上の移動中は床のフチへの横ぶつかりを緩和
  const onRampNow = getRampY(pos.x, pos.y, pos.z) !== null;

  pos.x += vel.x;
  for (const b of colliders) {
    if (onRampNow && b.maxY - pos.y <= 0.45 && b.maxY - pos.y >= -0.2) continue;
    if (pos.y < b.maxY - 0.05 && pos.y + height > b.minY + 0.05 &&
        pos.z + radius > b.minZ && pos.z - radius < b.maxZ &&
        pos.x + radius > b.minX && pos.x - radius < b.maxX) {
      if (vel.x > 0) pos.x = b.minX - radius;
      else if (vel.x < 0) pos.x = b.maxX + radius;
    }
  }

  pos.z += vel.z;
  for (const b of colliders) {
    if (onRampNow && b.maxY - pos.y <= 0.45 && b.maxY - pos.y >= -0.2) continue;
    if (pos.y < b.maxY - 0.05 && pos.y + height > b.minY + 0.05 &&
        pos.x + radius > b.minX && pos.x - radius < b.maxX &&
        pos.z + radius > b.minZ && pos.z - radius < b.maxZ) {
      if (vel.z > 0) pos.z = b.minZ - radius;
      else if (vel.z < 0) pos.z = b.maxZ + radius;
    }
  }

  pos.y += vel.y;

  // スロープへの滑らかな吸着判定
  const rampY = getRampY(pos.x, pos.y, pos.z);
  if (rampY !== null && vel.y <= 0.05 && pos.y <= rampY + 0.25) {
    pos.y = rampY;
    vel.y = 0;
    onGround = true;
  }

  // 通常の床・天井判定
  for (const b of colliders) {
    if (pos.x + radius > b.minX && pos.x - radius < b.maxX &&
        pos.z + radius > b.minZ && pos.z - radius < b.maxZ) {
      if (vel.y <= 0 && pos.y <= b.maxY + 0.05 && pos.y >= b.maxY - 0.65) {
        pos.y = b.maxY;
        vel.y = 0;
        onGround = true;
      } else if (vel.y > 0 && pos.y + height >= b.minY && pos.y < b.minY) {
        pos.y = b.minY - height;
        vel.y = 0;
      }
    }
  }
  return onGround;
}

function checkBulletHitWall(p) {
  for (const b of colliders) {
    if (p.x >= b.minX && p.x <= b.maxX &&
        p.y >= b.minY && p.y <= b.maxY &&
        p.z >= b.minZ && p.z <= b.maxZ) {
      return true;
    }
  }
  for (const r of ramps) {
    const ry = getRampY(p.x, p.y, p.z);
    if (ry !== null && p.y <= ry && p.y >= ry - 0.5) return true;
  }
  return false;
}
