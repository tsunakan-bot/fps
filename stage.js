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

  // 地下の遮蔽物・柱・L字バリケード
  addBlock(scene, -6, -2.5, -6, 2.5, 3, 2.5, 0x5e81ac);
  addBlock(scene,  6, -2.5,  6, 2.5, 3, 2.5, 0x5e81ac);
  addBlock(scene, -6, -2.5,  6, 2.5, 3, 2.5, 0x5e81ac);
  addBlock(scene,  6, -2.5, -6, 2.5, 3, 2.5, 0x5e81ac);
  addBlock(scene,  0, -3.2,  0, 4, 1.6, 4, 0x81a1c1);
  // 追加障害物（地下通路のカバー）
  addBlock(scene,  0, -3.3, -12, 5, 1.4, 1.5, 0x88c0d0);
  addBlock(scene,  0, -3.3,  12, 5, 1.4, 1.5, 0x88c0d0);
  addBlock(scene, -11, -2.5, -11, 1.5, 3, 4, 0x5e81ac);
  addBlock(scene,  11, -2.5,  11, 1.5, 3, 4, 0x5e81ac);

  // ==========================================
  // 2. 1階（1F: y = 0）の床（東西2か所の階段吹き抜け）
  // ==========================================
  addBlock(scene, 0, -0.5, -12, 36, 1, 12, 0x5b8c5a);
  addBlock(scene, 0, -0.5,  12, 36, 1, 12, 0x5b8c5a);
  addBlock(scene, 0, -0.5,   0, 22, 1, 12, 0x5b8c5a);

  // 地下(-4) → 1階(0) 階段①：西側（段差を細かくして歩きやすく）
  for (let i = 0; i < 10; i++) {
    addBlock(scene, -14.5, -3.8 + i * 0.4, 4.0 - i * 0.85, 3.6, 0.4, 1.2, 0xd08770);
  }
  // 地下(-4) → 1階(0) 階段②：東側
  for (let i = 0; i < 10; i++) {
    addBlock(scene, 14.5, -3.8 + i * 0.4, -4.0 + i * 0.85, 3.6, 0.4, 1.2, 0xd08770);
  }

  // 1階の遮蔽物・バリケード（大幅追加）
  addBlock(scene, -6, 0.75, -10, 2.5, 1.5, 2.5, 0xa3be8c);
  addBlock(scene,  6, 0.75,  10, 2.5, 1.5, 2.5, 0xa3be8c);
  addBlock(scene, -6, 0.75,  10, 2.5, 1.5, 2.5, 0xa3be8c);
  addBlock(scene,  6, 0.75, -10, 2.5, 1.5, 2.5, 0xa3be8c);
  addBlock(scene,  0, 0.65,  -4, 4, 1.3, 1.4, 0xb48ead);
  addBlock(scene,  0, 0.65,   4, 4, 1.3, 1.4, 0xb48ead);
  addBlock(scene, -7, 0.65,   0, 1.4, 1.3, 4.5, 0xb48ead);
  addBlock(scene,  7, 0.65,   0, 1.4, 1.3, 4.5, 0xb48ead);
  addBlock(scene,  0, 1.25,   0, 2.2, 2.5, 2.2, 0x8fbcbb); // 中央ピラー

  // ==========================================
  // 3. 2階（2F・屋上: y = 4）の床（南北2か所の階段吹き抜け）
  // ==========================================
  addBlock(scene, -11, 3.5, 0, 14, 1, 36, 0x8fbcbb);
  addBlock(scene,  11, 3.5, 0, 14, 1, 36, 0x8fbcbb);
  addBlock(scene,   0, 3.5, 0,  8, 1, 18, 0x8fbcbb);

  // 1階(0) → 2階(4) 階段①：北側
  for (let i = 0; i < 10; i++) {
    addBlock(scene, -4.0 + i * 0.85, 0.2 + i * 0.4, -14.5, 1.2, 0.4, 3.6, 0xebcb8b);
  }
  // 1階(0) → 2階(4) 階段②：南側
  for (let i = 0; i < 10; i++) {
    addBlock(scene, 4.0 - i * 0.85, 0.2 + i * 0.4, 14.5, 1.2, 0.4, 3.6, 0xebcb8b);
  }

  // 2階の胸壁・遮蔽物（追加）
  addBlock(scene, -5, 4.5, -5, 1, 1, 7, 0x5e81ac);
  addBlock(scene,  5, 4.5,  5, 1, 1, 7, 0x5e81ac);
  addBlock(scene,  0, 4.5, -8, 6, 1, 1, 0x5e81ac);
  addBlock(scene,  0, 4.5,  8, 6, 1, 1, 0x5e81ac);
  addBlock(scene, -11, 4.75, -10, 3, 1.5, 2, 0x81a1c1);
  addBlock(scene,  11, 4.75,  10, 3, 1.5, 2, 0x81a1c1);
  addBlock(scene, -11, 4.75,  10, 3, 1.5, 2, 0x81a1c1);
  addBlock(scene,  11, 4.75, -10, 3, 1.5, 2, 0x81a1c1);
  addBlock(scene,   0, 4.6,    0, 2.5, 1.2, 2.5, 0xd08770);
}

// ジャンプなしで階段を登れる「オートステップ付き」当たり判定
function resolvePlayerCollision(pos, vel, radius, height) {
  let onGround = false;
  const stepHeight = 0.62; // この高さ以下の段差ならジャンプなしで自動乗り上げ

  // X軸移動と段差乗り上げ判定
  pos.x += vel.x;
  for (const b of colliders) {
    if (pos.y < b.maxY - 0.05 && pos.y + height > b.minY + 0.05 &&
        pos.z + radius > b.minZ && pos.z - radius < b.maxZ &&
        pos.x + radius > b.minX && pos.x - radius < b.maxX) {
      const diff = b.maxY - pos.y;
      if (diff > 0 && diff <= stepHeight) {
        pos.y = b.maxY;
      } else {
        if (vel.x > 0) pos.x = b.minX - radius;
        else if (vel.x < 0) pos.x = b.maxX + radius;
      }
    }
  }

  // Z軸移動と段差乗り上げ判定
  pos.z += vel.z;
  for (const b of colliders) {
    if (pos.y < b.maxY - 0.05 && pos.y + height > b.minY + 0.05 &&
        pos.x + radius > b.minX && pos.x - radius < b.maxX &&
        pos.z + radius > b.minZ && pos.z - radius < b.maxZ) {
      const diff = b.maxY - pos.y;
      if (diff > 0 && diff <= stepHeight) {
        pos.y = b.maxY;
      } else {
        if (vel.z > 0) pos.z = b.minZ - radius;
        else if (vel.z < 0) pos.z = b.maxZ + radius;
      }
    }
  }

  // Y軸（重力・着地・天井頭打ち）
  pos.y += vel.y;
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
  return false;
}
