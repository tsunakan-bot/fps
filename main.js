const canvas = document.getElementById("c");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1b263b);
scene.fog = new THREE.Fog(0x1b263b, 18, 52);

const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.1, 80);
scene.add(new THREE.AmbientLight(0xffffff, 0.72));
const dirLight = new THREE.DirectionalLight(0xffffff, 0.65);
dirLight.position.set(14, 26, 14);
scene.add(dirLight);

buildArena(scene);

const player = {
  pos: new THREE.Vector3(-10, 0.5, -12),
  vel: new THREE.Vector3(0, 0, 0),
  yaw: 0, pitch: 0,
  radius: 0.42, height: 1.65,
  onGround: false,
  hp: 100, myScore: 0, enemyScore: 0
};

const enemyGroup = new THREE.Group();
const eBody = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.1, 0.5), new THREE.MeshLambertMaterial({ color: 0xe74c3c }));
eBody.position.y = 0.55;
const eHead = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.6), new THREE.MeshLambertMaterial({ color: 0xf1c40f }));
eHead.position.y = 1.4;
const eVisor = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.1), new THREE.MeshBasicMaterial({ color: 0x00ffff }));
eVisor.position.set(0, 1.42, 0.31);
enemyGroup.add(eBody, eHead, eVisor);
enemyGroup.visible = false;
scene.add(enemyGroup);

const targets = [];
function spawnSoloTargets() {
  targets.forEach(t => scene.remove(t));
  targets.length = 0;
  const spots = [
    [-12, -3, 12], [12, -3, -12], [0, -2.5, 8],
    [-8, 1, 12], [8, 1, -12],
    [-11, 5, -10], [11, 5, 10], [0, 5, 0]
  ];
  spots.forEach(([x, y, z]) => {
    const t = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 1.2), new THREE.MeshLambertMaterial({ color: 0xff4757 }));
    t.position.set(x, y, z);
    scene.add(t);
    targets.push(t);
  });
}

function updateEnemyAvatar(x, y, z, yaw) {
  enemyGroup.visible = true;
  enemyGroup.position.set(x, y, z);
  enemyGroup.rotation.y = yaw + Math.PI;
}

const bullets = [];
function spawnBullet(origin, dir, isMine) {
  const b = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 6, 6),
    new THREE.MeshBasicMaterial({ color: isMine ? 0x00ffcc : 0xff5555 })
  );
  b.position.copy(origin);
  scene.add(b);
  bullets.push({ mesh: b, vel: dir.clone().multiplyScalar(0.95), isMine, life: 70 });
}

function shoot() {
  const dir = new THREE.Vector3(0, 0, -1).applyEuler(new THREE.Euler(player.pitch, player.yaw, 0, "YXZ"));
  const origin = player.pos.clone().add(new THREE.Vector3(0, 1.45, 0)).add(dir.clone().multiplyScalar(0.6));
  spawnBullet(origin, dir, true);
  sendNet({ type: "shoot", x: origin.x, y: origin.y, z: origin.z, dx: dir.x, dy: dir.y, dz: dir.z });
}

function takeDamage(dmg) {
  player.hp = Math.max(0, player.hp - dmg);
  updateHUD();
  showBanner(`被弾！ -${dmg} HP`);
  if (player.hp <= 0) {
    player.enemyScore++;
    sendNet({ type: "dead" });
    showBanner("やられた！リスポーンします");
    respawnPlayer();
  }
}

function addMyScore() {
  player.myScore++;
  updateHUD();
}

function respawnPlayer() {
  const spawns = [
    new THREE.Vector3(-12, 0.5, -12),
    new THREE.Vector3(12, 0.5, 12),
    new THREE.Vector3(-12, -3.5, 12),
    new THREE.Vector3(12, -3.5, -12),
    new THREE.Vector3(-11, 4.5, 10),
    new THREE.Vector3(11, 4.5, -10)
  ];
  const pick = spawns[Math.floor(Math.random() * spawns.length)];
  player.pos.copy(pick);
  player.vel.set(0, 0, 0);
  player.hp = 100;
  updateHUD();
}

function resetMatch() {
  player.myScore = 0;
  player.enemyScore = 0;
  targets.forEach(t => scene.remove(t));
  targets.length = 0;
  respawnPlayer();
}

function startSolo() {
  isOnline = false;
  enemyGroup.visible = false;
  document.getElementById("lobby").style.display = "none";
  resetMatch();
  spawnSoloTargets();
  showBanner("1人練習モード：広い3層ステージで的を撃とう！");
}

function openLobby() {
  if (document.pointerLockElement) document.exitPointerLock();
  document.getElementById("lobby").style.display = "flex";
}

function updateHUD() {
  document.getElementById("hp-text").textContent = `HP: ${player.hp}`;
  document.getElementById("hp-fill").style.width = player.hp + "%";
  document.getElementById("score-text").textContent = `YOU ${player.myScore} - ${player.enemyScore} ENEMY`;
  let fl = "1F";
  if (player.pos.y < -1) fl = "B1F（地下）";
  else if (player.pos.y >= 3.2) fl = "2F（屋上）";
  document.getElementById("floor-text").textContent = `現在: ${fl}`;
}

let bannerTimer = null;
function showBanner(msg) {
  const el = document.getElementById("banner");
  el.textContent = msg;
  el.style.display = "block";
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => { el.style.display = "none"; }, 2200);
}

let touchMoveVec = { x: 0, z: 0 };
let leftTouchId = null, leftStart = { x: 0, y: 0 };
let rightTouchId = null, rightPrev = { x: 0, y: 0 };

const leftZone = document.getElementById("left-zone");
const rightZone = document.getElementById("right-zone");
const stickBase = document.getElementById("stick-base");
const stickKnob = document.getElementById("stick-knob");

leftZone.addEventListener("touchstart", e => {
  const t = e.changedTouches[0];
  leftTouchId = t.identifier;
  leftStart = { x: t.clientX, y: t.clientY };
  stickBase.style.display = "block";
  stickBase.style.left = t.clientX + "px";
  stickBase.style.top = t.clientY + "px";
  stickKnob.style.transform = "translate(-50%, -50%)";
});

leftZone.addEventListener("touchmove", e => {
  for (const t of e.changedTouches) {
    if (t.identifier === leftTouchId) {
      const dx = t.clientX - leftStart.x;
      const dy = t.clientY - leftStart.y;
      const dist = Math.min(38, Math.hypot(dx, dy));
      const ang = Math.atan2(dy, dx);
      const kx = Math.cos(ang) * dist;
      const ky = Math.sin(ang) * dist;
      stickKnob.style.transform = `translate(calc(-50% + ${kx}px), calc(-50% + ${ky}px))`;
      touchMoveVec.x = kx / 38;
      touchMoveVec.z = ky / 38;
    }
  }
});

function endLeftTouch(e) {
  for (const t of e.changedTouches) {
    if (t.identifier === leftTouchId) {
      leftTouchId = null;
      touchMoveVec = { x: 0, z: 0 };
      stickBase.style.display = "none";
    }
  }
}
leftZone.addEventListener("touchend", endLeftTouch);
leftZone.addEventListener("touchcancel", endLeftTouch);

rightZone.addEventListener("touchstart", e => {
  const t = e.changedTouches[0];
  rightTouchId = t.identifier;
  rightPrev = { x: t.clientX, y: t.clientY };
});

rightZone.addEventListener("touchmove", e => {
  for (const t of e.changedTouches) {
    if (t.identifier === rightTouchId) {
      const dx = t.clientX - rightPrev.x;
      const dy = t.clientY - rightPrev.y;
      rightPrev = { x: t.clientX, y: t.clientY };
      player.yaw -= dx * 0.0065;
      player.pitch = Math.max(-1.3, Math.min(1.3, player.pitch - dy * 0.0055));
    }
  }
});

rightZone.addEventListener("touchend", e => {
  for (const t of e.changedTouches) {
    if (t.identifier === rightTouchId) rightTouchId = null;
  }
});

function doJump() {
  if (player.onGround) {
    player.vel.y = 0.24;
    player.onGround = false;
  }
}

document.getElementById("btn-jump").addEventListener("touchstart", e => { e.preventDefault(); doJump(); });
document.getElementById("btn-jump").addEventListener("click", doJump);

document.getElementById("btn-fire").addEventListener("touchstart", e => { e.preventDefault(); shoot(); });
document.getElementById("btn-fire").addEventListener("click", shoot);

let netTick = 0;
function animate() {
  requestAnimationFrame(animate);

  const pcX = (typeof moveVec !== "undefined") ? moveVec.x : 0;
  const pcZ = (typeof moveVec !== "undefined") ? moveVec.z : 0;
  let moveX = touchMoveVec.x + pcX;
  let moveZ = touchMoveVec.z + pcZ;
  const len = Math.hypot(moveX, moveZ);
  if (len > 1) { moveX /= len; moveZ /= len; }

  const speed = 0.14;
  const sin = Math.sin(player.yaw);
  const cos = Math.cos(player.yaw);
  player.vel.x = (moveX * cos + moveZ * sin) * speed;
  player.vel.z = (-moveX * sin + moveZ * cos) * speed;
  player.vel.y -= 0.013;

  player.onGround = resolvePlayerCollision(player.pos, player.vel, player.radius, player.height);

  camera.position.set(player.pos.x, player.pos.y + 1.5, player.pos.z);
  camera.rotation.order = "YXZ";
  camera.rotation.y = player.yaw;
  camera.rotation.x = player.pitch;

  netTick++;
  if (isOnline && netTick % 3 === 0) {
    sendNet({ type: "pos", x: player.pos.x, y: player.pos.y, z: player.pos.z, yaw: player.yaw });
  }

  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    b.mesh.position.add(b.vel);
    b.life--;

    let hit = checkBulletHitWall(b.mesh.position);

    if (!hit && b.isMine && !isOnline) {
      for (let j = targets.length - 1; j >= 0; j--) {
        if (b.mesh.position.distanceTo(targets[j].position) < 0.9) {
          hit = true;
          scene.remove(targets[j]);
          targets.splice(j, 1);
          addMyScore();
          showBanner("ターゲット撃破！");
          if (targets.length === 0) spawnSoloTargets();
          break;
        }
      }
    }

    if (!hit && b.isMine && isOnline && enemyGroup.visible) {
      const eCenter = enemyGroup.position.clone().add(new THREE.Vector3(0, 0.9, 0));
      if (b.mesh.position.distanceTo(eCenter) < 0.75) {
        hit = true;
        sendNet({ type: "hit", dmg: 25 });
        showBanner("HIT! -25");
      }
    }

    if (hit || b.life <= 0) {
      scene.remove(b.mesh);
      bullets.splice(i, 1);
    }
  }

  updateHUD();
  renderer.render(scene, camera);
}

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
