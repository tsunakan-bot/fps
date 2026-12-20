// ステージの当たり判定ボックス一覧（AABB）
const colliders = [];

function addBlock(scene, x, y, z, w, h, d, color) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mat = new THREE.MeshLambertMaterial({ color });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  scene.add(mesh);

  // 外枠のブロック線（マイクラ風エッジ）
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

  // 1. 地下1階（B1F: y = -4）の床と外周壁
  addBlock(scene, 0, -4.5, 0, 24, 1, 24, 0x3b4252);
  addBlock(scene, 0, 2.5, -12.5, 26, 15, 1, 0x4c566a);
  addBlock(scene, 0, 2.5,  12.5, 26, 15, 1, 0x4c566a);
  addBlock(scene, -12.5, 2.5, 0, 1, 15, 24, 0x434c5e);
  addBlock(scene,  12.5, 2.5, 0, 1, 15, 24, 0x434c5e);

  // 地下の遮蔽物（柱・バリケード）
  addBlock(scene, -4, -2.5, -4, 2, 3, 2, 0x5e81ac);
  addBlock(scene,  4, -2.5,  4, 2, 3, 2, 0x5e81ac);
  addBlock(scene,  0, -3.2,  0, 3, 1.6, 3, 0x81a1c1);

  // 2. 1階（1F: y = 0）の床（中央吹き抜け＆西側階段穴を空ける）
  addBlock(scene, 0, -0.5, -8, 24, 1, 8, 0x5b8c5a);   // 北側床
  addBlock(scene, 0, -0.5,  8, 24, 1, 8, 0x5b8c5a);   // 南側床
  addBlock(scene, 8, -0.5,  0, 8, 1, 8, 0x5b8c5a);    // 東側床
  // 西側(x=-8)は地下からの階段吹き抜けのため空洞

  // 地下(-4) → 1階(0) へ上がる階段（西側 x = -9）
  for (let i = 0; i < 8; i++) {
    addBlock(scene, -9, -3.75 + i * 0.5, -3.5 + i * 0.9, 3, 0.5, 1.1, 0xd08770);
  }

  // 1階の遮蔽物
  addBlock(scene, 5, 0.7, -6, 2, 1.4, 2, 0xa3be8c);
  addBlock(scene, 5, 0.7,  6, 2, 1.4, 2, 0xa3be8c);

  // 3. 2階（2F・屋上: y = 4）の床（東側階段の出口上部を吹き抜けにした構造）
  addBlock(scene, -6, 3.5, 0, 12, 1, 24, 0x8fbcbb);   // 西半分デッキ
  addBlock(scene,  6, 3.5, -7, 12, 1, 10, 0x8fbcbb);  // 北東デッキ
  // 南東(x=6, z=4〜11)は1階からの階段吹き抜けのため床をくり抜き

  // 1階(0) → 2階(4) へ上がる階段（東側 x = 9、頭上が吹き抜けで通れる）
  for (let i = 0; i < 8; i++) {
    addBlock(scene, 9, 0.25 + i * 0.5, -1.5 + i * 0.9, 3, 0.5, 1.1, 0xebcb8b);
  }

  // 2階の胸壁（スナイパー用カバー）
  addBlock(scene, -2, 4.5, -4, 1, 1, 6, 0x5e81ac);
  addBlock(scene,  2, 4.5,  4, 1, 1, 6, 0x5e81ac);
}

// プレイヤー（半径r, 高さh）とブロックの当たり判定＆押し戻し
function resolvePlayerCollision(pos, vel, radius, height) {
  let onGround = false;

  // X軸移動と判定
  pos.x += vel.x;
  for (const b of colliders) {
    if (pos.y < b.maxY - 0.05 && pos.y + height > b.minY + 0.05 &&
        pos.z + radius > b.minZ && pos.z - radius < b.maxZ &&
        pos.x + radius > b.minX && pos.x - radius < b.maxX) {
      if (vel.x > 0) pos.x = b.minX - radius;
      else if (vel.x < 0) pos.x = b.maxX + radius;
    }
  }

  // Z軸移動と判定
  pos.z += vel.z;
  for (const b of colliders) {
    if (pos.y < b.maxY - 0.05 && pos.y + height > b.minY + 0.05 &&
        pos.x + radius > b.minX && pos.x - radius < b.maxX &&
        pos.z + radius > b.minZ && pos.z - radius < b.maxZ) {
      if (vel.z > 0) pos.z = b.minZ - radius;
      else if (vel.z < 0) pos.z = b.maxZ + radius;
    }
  }

  // Y軸（重力・床・天井・階段の段差乗り上げ）
  pos.y += vel.y;
  for (const b of colliders) {
    if (pos.x + radius > b.minX && pos.x - radius < b.maxX &&
        pos.z + radius > b.minZ && pos.z - radius < b.maxZ) {
      // 床・階段への着地（0.55m以下の段差は自動で乗り上げる）
      if (vel.y <= 0 && pos.y <= b.maxY && pos.y >= b.maxY - 0.65) {
        pos.y = b.maxY;
        vel.y = 0;
        onGround = true;
      }
      // 天井への頭打ち
      else if (vel.y > 0 && pos.y + height >= b.minY && pos.y < b.minY) {
        pos.y = b.minY - height;
        vel.y = 0;
      }
    }
  }
  return onGround;
}

// 弾丸と壁・床の衝突判定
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
