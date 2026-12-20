const colliders = [];

function addBlock(scene, x, y, z, w, h, d, color) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mat = new THREE.MeshLambertMaterial({ color });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  scene.add(mesh);

  const edges = new THREE.EdgesGeometry(geo);
  const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22 }));
  mesh.add(line);

  colliders.push({
    minX: x - w / 2, maxX: x + w / 2,
    minY: y - h / 2, maxY: y + h / 2,
    minZ: z - d / 2, maxZ: z + d / 2
  });
  return mesh;
}

function buildArena(scene) {
  colliders.length = 0;

  // ==========================================
  // 1. 地下1階（B1F: y = -4）と外周壁（36x36広域サイズ）
  // ==========================================
  addBlock(scene, 0, -4.5, 0, 36, 1, 36, 0x3b4252);
  addBlock(scene, 0, 2.5, -18.5, 38, 15, 1, 0x4c566a);
  addBlock(scene, 0, 2.5,  18.5, 38, 15, 1, 0x4c566a);
  addBlock(scene, -18.5, 2.5, 0, 1, 15, 36, 0x434c5e);
  addBlock(scene,  18.5, 2.5, 0, 1, 15, 36, 0x434c5e);

  // 地下の遮蔽物・柱
  addBlock(scene, -6, -2.5, -6, 2.5, 3, 2.5, 0x5e81ac);
  addBlock(scene,  6, -2.5,  6, 2.5, 3, 2.5, 0x5e81ac);
  addBlock(scene, -6, -2.5,  6, 2.5, 3, 2.5, 0x5e81ac);
  addBlock(scene,  6, -2.5, -6, 2.5, 3, 2.5, 0x5e81ac);
  addBlock(scene,  0, -3.2,  0, 4, 1.6, 4, 0x81a1c1);

  // ==========================================
  // 2. 1階（1F: y = 0）の床（東西2か所の階段吹き抜けを空ける）
  // ==========================================
  addBlock(scene, 0, -0.5, -12, 36, 1, 12, 0x5b8c5a); // 北側エリア
  addBlock(scene, 0, -0.5,  12, 36, 1, 12, 0x5b8c5a); // 南側エリア
  addBlock(scene, 0, -0.5,   0, 22, 1, 12, 0x5b8c5a); // 中央エリア
  // 西側(x=-11〜-18, z=-6〜6) と 東側(x=11〜18, z=-6〜6) は地下からの階段吹き抜け

  // 地下(-4) → 1階(0) 階段①：西側（南から北へ上がる）
  for (let i = 0; i < 8; i++) {
    addBlock(scene, -14.5, -3.75 + i * 0.5, 3.5 - i * 0.9, 3.5, 0.5, 1.1, 0xd08770);
  }
  // 地下(-4) → 1階(0) 階段②：東側（北から南へ上がる）
  for (let i = 0; i < 8; i++) {
    addBlock(scene, 14.5, -3.75 + i * 0.5, -3.5 + i * 0.9, 3.5, 0.5, 1.1, 0xd08770);
  }

  // 1階の遮蔽物
  addBlock(scene, -6, 0.75, -10, 2.5, 1.5, 2.5, 0xa3be8c);
  addBlock(scene,  6, 0.75,  10, 2.5, 1.5, 2.5, 0xa3be8c);
  addBlock(scene,  0, 0.75,  -4, 3, 1.5, 1.5, 0xa3be8c);
  addBlock(scene,  0, 0.75,   4, 3, 1.5, 1.5, 0xa3be8c);

  // ==========================================
  // 3. 2階（2F・屋上: y = 4）の床（南北2か所の階段吹き抜けを空ける）
  // ==========================================
  addBlock(scene, -11, 3.5, 0, 14, 1, 36, 0x8fbcbb);  // 西側デッキ（端から端まで）
  addBlock(scene,  11, 3.5, 0, 14, 1, 36, 0x8fbcbb);  // 東側デッキ（端から端まで）
  addBlock(scene,   0, 3.5, 0,  8, 1, 18, 0x8fbcbb);  // 中央ブリッジ
  // 北中央(x=-4〜4, z=-9〜-18) と 南中央(x=-4〜4, z=9〜18) は1階からの階段吹き抜け

  // 1階(0) → 2階(4) 階段①：北側（西から東へ上がる）
  for (let i = 0; i < 8; i++) {
    addBlock(scene, -3.5 + i * 0.9, 0.25 + i * 0.5, -14.5, 1.1, 0.5, 3.5, 0xebcb8b);
  }
  // 1階(0) → 2階(4) 階段②：南側（東から西へ上がる）
  for (let i = 0; i < 8; i++) {
    addBlock(scene, 3.5 - i * 0.9, 0.25 + i * 0.5, 14.5, 1.1, 0.5, 3.5, 0xebcb8b);
  }

  // 2階の胸壁（狙撃用カバー）
  addBlock(scene, -5, 4.5, -5, 1, 1, 7, 0x5e81ac);
  addBlock(scene,  5, 4.5,  5, 1, 1, 7, 0x5e81ac);
  addBlock(scene,  0, 4.5, -8, 6, 1, 1, 0x5e81ac);
  addBlock(scene,  0, 4.5,  8, 6, 1, 1, 0x5e81ac);
}

function resolvePlayerCollision(pos, vel, radius, height) {
  let onGround = false;

  pos.x += vel.x;
  for (const b of colliders) {
    if (pos.y < b.maxY - 0.05 && pos.y + height > b.minY + 0.05 &&
        pos.z + radius > b.minZ && pos.z - radius < b.maxZ &&
        pos.x + radius > b.minX && pos.x - radius < b.maxX) {
      if (vel.x > 0) pos.x = b.minX - radius;
      else if (vel.x < 0) pos.x = b.maxX + radius;
    }
  }

  pos.z += vel.z;
  for (const b of colliders) {
    if (pos.y < b.maxY - 0.05 && pos.y + height > b.minY + 0.05 &&
        pos.x + radius > b.minX && pos.x - radius < b.maxX &&
        pos.z + radius > b.minZ && pos.z - radius < b.maxZ) {
      if (vel.z > 0) pos.z = b.minZ - radius;
      else if (vel.z < 0) pos.z = b.maxZ + radius;
    }
  }

  pos.y += vel.y;
  for (const b of colliders) {
    if (pos.x + radius > b.minX && pos.x - radius < b.maxX &&
        pos.z + radius > b.minZ && pos.z - radius < b.maxZ) {
      if (vel.y <= 0 && pos.y <= b.maxY && pos.y >= b.maxY - 0.65) {
        pos.y = b.maxY;
        vel.y = 0;
        onGround = true;
      }
      else if (vel.y > 0 && pos.y + height >= b.minY && pos.y < b.minY) {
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
  return false;
}
