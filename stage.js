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

// 床と隙間なく密着する斜めスロープ生成関数（階段なし）
function addRamp(scene, x1, y1, z1, x2, y2, z2, width, color) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dz = z2 - z1;
  const horizLen = Math.hypot(dx, dz);
  const slopeLen = Math.hypot(horizLen, dy) + 0.5; // 端を床に差し込んで隙間を消す
  const thick = 0.6;

  const isX = Math.abs(dx) > Math.abs(dz);
  const geo = isX
    ? new THREE.BoxGeometry(slopeLen, thick, width)
    : new THREE.BoxGeometry(width, thick, slopeLen);
  const mat = new THREE.MeshLambertMaterial({ color });
  const mesh = new THREE.Mesh(geo, mat);

  // 坂の表面が(x1,y1,z1)〜(x2,y2,z2)のラインとぴったり一致するよう中心を配置
  mesh.position.set((x1 + x2) / 2, (y1 + y2) / 2 - thick / 2, (z1 + z2) / 2);

  const angle = Math.atan2(dy, horizLen);
  if (isX) {
    mesh.rotation.z = dx > 0 ? angle : -angle;
  } else {
    mesh.rotation.x = dz > 0 ? -angle : angle;
  }

  scene.add(mesh);
  const edges = new THREE.EdgesGeometry(geo);
  mesh.add(new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.3 })));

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
  // 2. 1階（1F: y = 0）の床（東西2か所のスロープ穴と隙間ゼロで接続）
  // ==========================================
  addBlock(scene, 0, -0.5, -12, 36, 1, 12, 0x5b8c5a); // 北側(z=-6〜-18)
  addBlock(scene, 0, -0.5,  12, 36, 1, 12, 0x5b8c5a); // 南側(z=6〜18)
  addBlock(scene, 0, -0.5,   0, 24, 1, 12, 0x5b8c5a); // 中央(x=-12〜12)
  // 開口部：西側(x=-12〜-18, z=-6〜6) / 東側(x=12〜18, z=-6〜6) → 幅6.0m・長さ12.0m

  // 地下(-4) → 1階(0) スロープ①：西側（z=6.2 → z=-6.2、幅6.0で完全に隙間なし）
  addRamp(scene, -15, -4, 6.2, -15, 0, -6.2, 6.0, 0xe07a5f);
  // 地下(-4) → 1階(0) スロープ②：東側（z=-6.2 → z=6.2、幅6.0で完全に隙間なし）
  addRamp(scene, 15, -4, -6.2, 15, 0, 6.2, 6.0, 0xe07a5f);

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
  // 3. 2階（2F・屋上: y = 4）の床（南北2か所のスロープ穴と隙間ゼロで接続）
  // ==========================================
  addBlock(scene, -12, 3.5, 0, 12, 1, 36, 0x8fbcbb);  // 西側(x=-6〜-18)
  addBlock(scene,  12, 3.5, 0, 12, 1, 36, 0x8fbcbb);  // 東側(x=6〜18)
  addBlock(scene,   0, 3.5, 0, 12, 1, 24, 0x8fbcbb);  // 中央(z=-12〜12)
  // 開口部：北側(x=-6〜6, z=-12〜-18) / 南側(x=-6〜6, z=12〜18) → 幅6.0m・長さ12.0m

  // 1階(0) → 2階(4) スロープ①：北側（x=-6.2 → x=6.2、幅6.0で完全に隙間なし）
  addRamp(scene, -6.2, 0, -15, 6.2, 4, -15, 6.0, 0xf2cc8f);
  // 1階(0) → 2階(4) スロープ②：南側（x=6.2 → x=-6.2、幅6.0で完全に隙間なし）
  addRamp(scene, 6.2, 0, 15, -6.2, 4, 15, 6.0, 0xf2cc8f);

  // 2階の障害物（全身が隠れる高さ2.2m〜2.5m）
  addBlock(scene, -5, 5.1, -4, 1.2, 2.2, 6.0, 0x5e81ac);
  addBlock(scene,  5, 5.1,  4, 1.2, 2.2, 6.0, 0x5e81ac);
  addBlock(scene, -11, 5.2, -10, 3.2, 2.4, 2.0, 0x81a1c1);
  addBlock(scene,  11, 5.2,  10, 3.2, 2.4, 2.0, 0x81a1c1);
  addBlock(scene, -11, 5.2,  10, 3.2, 2.4, 2.0, 0x81a1c1);
  addBlock(scene,  11, 5.2, -10, 3.2, 2.4, 2.0, 0x81a1c1);
  addBlock(scene,   0, 5.1,   0, 2.6, 2.2, 2.6, 0xd08770);
}

function getRampY(px, py, pz) {
  let maxRampY = null;
  for (const r of ramps) {
    if (r.isX) {
      if (Math.abs(pz - r.z1) <= r.width / 2 + 0.1) {
        const minX = Math.min(r.x1, r.x2);
        const maxX = Math.max(r.x1, r.x2);
        if (px >= minX && px <= maxX) {
          const t = Math.max(0, Math.min(1, (px - r.x1) / (r.x2 - r.x1)));
          const ry = r.y1 + (r.y2 - r.y1) * t;
          if (py >= ry - 1.5 && py <= ry + 1.0) {
            if (maxRampY === null || ry > maxRampY) maxRampY = ry;
          }
        }
      }
    } else {
      if (Math.abs(px - r.x1) <= r.width / 2 + 0.1) {
        const minZ = Math.min(r.z1, r.z2);
        const maxZ = Math.max(r.z1, r.z2);
        if (pz >= minZ && pz <= maxZ) {
          const t = Math.max(0, Math.min(1, (pz - r.z1) / (r.z2 - r.z1)));
          const ry = r.y1 + (r.y2 - r.y1) * t;
          if (py >= ry - 1.5 && py <= ry + 1.0) {
            if (maxRampY === null || ry > maxRampY) maxRampY = ry;
          }
        }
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
    if (pos.y < b.maxY - 0.05 && pos.y + height > b.minY + 0.05 &&
        pos.z + radius > b.minZ && pos.z - radius < b.maxZ &&
        pos.x + radius > b.minX && pos.x - radius < b.maxX) {
      if (vel.x > 0) pos.x = b.minX - radius;
      else if (vel.x < 0) pos.x = b.maxX + radius;
    }
  }

  pos.z += vel.z;
  for (const b of colliders) {
    if (onRampNow && b.maxY - pos.y <= 0.55 && b.maxY - pos.y >= -0.35) continue;
    if (pos.y < b.maxY - 0.05 && pos.y + height > b.minY + 0.05 &&
        pos.x + radius > b.minX && pos.x - radius < b.maxX &&
        pos.z + radius > b.minZ && pos.z - radius < b.maxZ) {
      if (vel.z > 0) pos.z = b.minZ - radius;
      else if (vel.z < 0) pos.z = b.maxZ + radius;
    }
  }

  pos.y += vel.y;

  const rampY = getRampY(pos.x, pos.y, pos.z);
  if (rampY !== null && vel.y <= 0.05 && pos.y <= rampY + 0.35) {
    pos.y = rampY;
    vel.y = 0;
    onGround = true;
  }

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
    if (ry !== null && p.y <= ry && p.y >= ry - 0.6) return true;
  }
  return false;
}
