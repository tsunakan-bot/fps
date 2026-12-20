const colliders = [];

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

function buildArena(scene) {
  colliders.length = 0;

  // ==========================================
  // 1. 地下1階（B1F: y = -4）と外周壁（36x36）
  // ==========================================
  addBlock(scene, 0, -4.5, 0, 36, 1, 36, 0x3b4252);
  addBlock(scene, 0, 2.5, -18.5, 38, 15, 1, 0x4c566a);
  addBlock(scene, 0, 2.5,  18.5, 38, 15, 1, 0x4c566a);
  addBlock(scene, -18.5, 2.5, 0, 1, 15, 36, 0x434c5e);
  addBlock(scene,  18.5, 2.5, 0, 1, 15, 36, 0x434c5e);

  // 地下の障害物（すべて高さ2.4m〜3.0mで人が完全に隠れるサイズ）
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
  // 2. 1階（1F: y = 0）の床（東西2か所の階段吹き抜けを広く確保）
  // ==========================================
  addBlock(scene, 0, -0.5, -13, 36, 1, 10, 0x5b8c5a); // 北側エリア(z=-8〜-18)
  addBlock(scene, 0, -0.5,  13, 36, 1, 10, 0x5b8c5a); // 南側エリア(z=8〜18)
  addBlock(scene, 0, -0.5,   0, 22, 1, 16, 0x5b8c5a); // 中央エリア(x=-11〜11)
  // 西側(x=-11〜-18, z=-8〜8) と 東側(x=11〜18, z=-8〜8) は完全吹き抜け

  // 地下(-4) → 1階(0) 階段①：西側（南から北へ12段で緩やかに登る）
  for (let i = 0; i < 12; i++) {
    const stepH = (i + 1) * (4.0 / 12);
    addBlock(scene, -14.5, -4.0 + stepH / 2, 4.5 - i * 0.85, 3.8, stepH, 1.1, 0xd08770);
  }
  // 地下(-4) → 1階(0) 階段②：東側（北から南へ12段で緩やかに登る）
  for (let i = 0; i < 12; i++) {
    const stepH = (i + 1) * (4.0 / 12);
    addBlock(scene, 14.5, -4.0 + stepH / 2, -4.5 + i * 0.85, 3.8, stepH, 1.1, 0xd08770);
  }

  // 1階の障害物（すべて高さ2.2m〜2.8mで人がすっぽり隠れる）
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
  // 3. 2階（2F・屋上: y = 4）の床（南北2か所の階段吹き抜けを広く確保）
  // ==========================================
  addBlock(scene, -12, 3.5, 0, 12, 1, 36, 0x8fbcbb);  // 西側デッキ(x=-6〜-18)
  addBlock(scene,  12, 3.5, 0, 12, 1, 36, 0x8fbcbb);  // 東側デッキ(x=6〜18)
  addBlock(scene,   0, 3.5, 0, 12, 1, 14, 0x8fbcbb);  // 中央ブリッジ(z=-7〜7)
  // 北中央(x=-6〜6, z=-7〜-18) と 南中央(x=-6〜6, z=7〜18) は完全吹き抜け

  // 1階(0) → 2階(4) 階段①：北側（西から東へ12段で緩やかに登る）
  for (let i = 0; i < 12; i++) {
    const stepH = (i + 1) * (4.0 / 12);
    addBlock(scene, -4.5 + i * 0.85, stepH / 2, -14.5, 1.1, stepH, 3.8, 0xebcb8b);
  }
  // 1階(0) → 2階(4) 階段②：南側（東から西へ12段で緩やかに登る）
  for (let i = 0; i < 12; i++) {
    const stepH = (i + 1) * (4.0 / 12);
    addBlock(scene, 4.5 - i * 0.85, stepH / 2, 14.5, 1.1, stepH, 3.8, 0xebcb8b);
  }

  // 2階の障害物（高さ2.2m〜2.5mで全身を隠せる壁）
  addBlock(scene, -5, 5.1, -4, 1.2, 2.2, 6.0, 0x5e81ac);
  addBlock(scene,  5, 5.1,  4, 1.2, 2.2, 6.0, 0x5e81ac);
  addBlock(scene, -11, 5.2, -10, 3.2, 2.4, 2.0, 0x81a1c1);
  addBlock(scene,  11, 5.2,  10, 3.2, 2.4, 2.0, 0x81a1c1);
  addBlock(scene, -11, 5.2,  10, 3.2, 2.4, 2.0, 0x81a1c1);
  addBlock(scene,  11, 5.2, -10, 3.2, 2.4, 2.0, 0x81a1c1);
  addBlock(scene,   0, 5.1,   0, 2.6, 2.2, 2.6, 0xd08770);
}

// 階段をジャンプなしで確実に登れる当たり判定
function resolvePlayerCollision(pos, vel, radius, height) {
  let onGround = false;
  const stepHeight = 0.55;

  // X軸移動と自動段差乗り上げ
  pos.x += vel.x;
  for (const b of colliders) {
    if (pos.y < b.maxY - 0.02 && pos.y + height > b.minY + 0.05 &&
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

  // Z軸移動と自動段差乗り上げ
  pos.z += vel.z;
  for (const b of colliders) {
    if (pos.y < b.maxY - 0.02 && pos.y + height > b.minY + 0.05 &&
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
