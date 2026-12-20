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

const NAME_SAVE_KEY = "voxelfps_player_name_v1";
const savedName = localStorage.getItem(NAME_SAVE_KEY) || "PLAYER";
document.getElementById("player-name-input").value = savedName === "PLAYER" ? "" : savedName;

const player = {
  name: savedName,
  enemyName: "ENEMY",
  pos: new THREE.Vector3(-10, 0.5, -12),
  vel: new THREE.Vector3(0, 0, 0),
  yaw: 0, pitch: 0,
  radius: 0.42, height: 1.65,
  onGround: false,
  hp: 100, myScore: 0, enemyScore: 0
};

function savePlayerName() {
  const raw = document.getElementById("player-name-input").value.trim();
  player.name = raw || "PLAYER";
  localStorage.setItem(NAME_SAVE_KEY, player.name);
  updateHUD();
}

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

// 自分の目線から相手まで壁・床が遮っていないか判定する関数
function hasLineOfSight(fromPos, toPos) {
  const dist = fromPos.distanceTo(toPos);
  if (dist > 34) return false; // 霧の奥は非表示
  const steps = Math.ceil(dist / 0.45);
  const p = new THREE.Vector3();
  for (let i = 1; i < steps; i++) {
    p.lerpVectors(fromPos, toPos, i / steps);
    if (checkBulletHitWall(p)) return false;
  }
  return true;
}

function updateEnemyTagScreenPos() {
  const tag = document.getElementById("enemy-tag");
  if (!isOnline || !matchStarted || !enemyGroup.visible) {
    tag.style.display = "none";
    return;
  }

  // 相手の胴体〜頭が見えているか視線チェック（壁裏なら隠す）
  const eyePos = camera.position.clone();
  const enemyChest = enemyGroup.position.clone().add(new THREE.Vector3(0, 1.25, 0));
  if (!hasLineOfSight(eyePos, enemyChest)) {
    tag.style.display = "none";
    return;
  }

  const headPos = enemyGroup.position.clone().add(new THREE.Vector3(0, 2.05, 0));
  headPos.project(camera);
  if (headPos.z > 1) {
    tag.style.display = "none";
    return;
  }
  const sx = (headPos.x * 0.5 + 0.5) * window.innerWidth;
  const sy = (-headPos.y * 0.5 + 0.5) * window.innerHeight;
  tag.style.display = "block";
  tag.style.left = sx + "px";
  tag.style.top = sy + "px";
}

function takeDamage(dmg) {
  player.hp = Math.max(0, player.hp - dmg);
  updateHUD();
  showBanner(`被弾！ ハート -${dmg / 10}個`);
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
  savePlayerName();
  isOnline = false;
  matchStarted = true;
  player.enemyName = "TARGET";
  enemyGroup.visible = false;
  document.getElementById("lobby").style.display = "none";
  resetMatch();
  spawnSoloTargets();
  showBanner(`${player.name} の練習スタート！`);
}

function openLobby() {
  if (document.pointerLockElement) document.exitPointerLock();
  document.getElementById("lobby").style.display = "flex";
}

function updateHUD() {
  document.getElementById("my-name-hud").textContent = player.name;
  const fullHearts = Math.ceil(player.hp / 10);
  const emptyHearts = Math.max(0, 10 - fullHearts);
  document.getElementById("hearts-box").textContent = "❤️".repeat(fullHearts) + "🖤".repeat(emptyHearts);

  const foe = isOnline ? player.enemyName : "TARGET";
  document.getElementById("score-text").textContent = `${player.name} ${player.myScore} - ${player.enemyScore} ${foe}`;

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
