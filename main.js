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

const MAX_AMMO = 8;
const player = {
  name: savedName, pos: new THREE.Vector3(-10, 0.5, -12), vel: new THREE.Vector3(0, 0, 0),
  yaw: 0, pitch: 0, radius: 0.42, height: 1.65, onGround: false,
  hp: 100, ammo: MAX_AMMO, isReloading: false, soloScore: 0
};

function savePlayerName() {
  const raw = document.getElementById("player-name-input").value.trim();
  player.name = raw || "PLAYER";
  localStorage.setItem(NAME_SAVE_KEY, player.name);
  updateHUD();
}

const AVATAR_COLORS = [0xe74c3c, 0x3498db, 0x2ecc71, 0x9b59b6];
const enemyAvatars = {};

function getOrCreateEnemy(id, info) {
  if (enemyAvatars[id]) {
    if (info && info.name) enemyAvatars[id].tagEl.textContent = info.name;
    return enemyAvatars[id];
  }
  const color = AVATAR_COLORS[(info?.colorIdx ?? 1) % AVATAR_COLORS.length];
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.1, 0.5), new THREE.MeshLambertMaterial({ color }));
  body.position.y = 0.55;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.6), new THREE.MeshLambertMaterial({ color: 0xf1c40f }));
  head.position.y = 1.4;
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.1), new THREE.MeshBasicMaterial({ color: 0x00ffff }));
  visor.position.set(0, 1.42, 0.31);
  group.add(body, head, visor);
  scene.add(group);

  const tagEl = document.createElement("div");
  tagEl.style.cssText = "position:absolute;transform:translate(-50%,-100%);background:rgba(0,0,0,0.65);color:#fff;border:1px solid rgba(255,255,255,0.4);padding:2px 8px;border-radius:4px;font-size:12px;font-weight:bold;pointer-events:none;display:none;z-index:7;white-space:nowrap;";
  tagEl.textContent = info?.name || "PLAYER";
  document.getElementById("enemy-tags-layer").appendChild(tagEl);

  enemyAvatars[id] = { group, tagEl };
  return enemyAvatars[id];
}

function updateEnemyAvatar(id, x, y, z, yaw, info) {
  if (!id || id === myPeerId) return;
  const en = getOrCreateEnemy(id, info);
  en.group.visible = true;
  en.group.position.set(x, y, z);
  en.group.rotation.y = yaw + Math.PI;
}

function removeEnemyAvatar(id) {
  const en = enemyAvatars[id];
  if (!en) return;
  scene.remove(en.group); en.tagEl.remove(); delete enemyAvatars[id];
}
function clearAllEnemyAvatars() { Object.keys(enemyAvatars).forEach(removeEnemyAvatar); }

function isBlockedByWallOrFloor(eyePos, targetPos) {
  const dist = eyePos.distanceTo(targetPos);
  const steps = Math.ceil(dist / 0.25);
  const p = new THREE.Vector3();
  for (let i = 1; i < steps; i++) {
    p.lerpVectors(eyePos, targetPos, i / steps);
    if (checkBulletHitWall(p)) return true;
  }
  return false;
}

function updateAllEnemyTags() {
  const camDir = new THREE.Vector3();
  camera.getWorldDirection(camDir);
  const eyePos = camera.position.clone();

  for (const [id, en] of Object.entries(enemyAvatars)) {
    if (!isOnline || !matchStarted || !en.group.visible) { en.tagEl.style.display = "none"; continue; }
    if (roomPlayers[id]) en.tagEl.textContent = roomPlayers[id].name;

    const enemyHead = en.group.position.clone().add(new THREE.Vector3(0, 1.55, 0));
    const toEnemy = enemyHead.clone().sub(eyePos).normalize();
    if (camDir.dot(toEnemy) <= 0.1 || isBlockedByWallOrFloor(eyePos, enemyHead)) {
      en.tagEl.style.display = "none"; continue;
    }

    const tagWorldPos = en.group.position.clone().add(new THREE.Vector3(0, 2.05, 0));
    tagWorldPos.project(camera);
    const sx = (tagWorldPos.x * 0.5 + 0.5) * window.innerWidth;
    const sy = (-tagWorldPos.y * 0.5 + 0.5) * window.innerHeight;

    if (sx < 0 || sx > window.innerWidth || sy < 0 || sy > window.innerHeight) {
      en.tagEl.style.display = "none";
    } else {
      en.tagEl.style.display = "block"; en.tagEl.style.left = sx + "px"; en.tagEl.style.top = sy + "px";
    }
  }
}

const targets = [];
function spawnSoloTargets() {
  targets.forEach(t => scene.remove(t)); targets.length = 0;
  const spots = [
    new THREE.Vector3(-12, -3, 12), new THREE.Vector3(12, -3, -12), new THREE.Vector3(0, -2.5, 8),
    new THREE.Vector3(-8, 1, 12), new THREE.Vector3(8, 1, -12),
    new THREE.Vector3(-11, 5, -10), new THREE.Vector3(11, 5, 10), new THREE.Vector3(0, 5, 0)
  ];
  spots.forEach(pos => {
    const t = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 1.2), new THREE.MeshLambertMaterial({ color: 0xff4757 }));
    t.position.copy(pos); scene.add(t); targets.push(t);
  });
}

function takeDamage(dmg, killerId) {
  if (!matchStarted) return;
  player.hp = Math.max(0, player.hp - dmg); updateHUD();
  showBanner(`被弾！ ハート -${dmg / 10}個`);
  if (player.hp <= 0) {
    if (isHost) {
      if (roomPlayers[killerId]) roomPlayers[killerId].score++;
      const kName = roomPlayers[killerId]?.name || "誰か";
      showBanner(`${kName} に倒された！`);
      broadcast({ type: "sys_banner", text: `${kName} が ${player.name} を倒した！` });
      broadcastState(); checkWinner();
    } else {
      sendNet({ type: "kill", killerId });
      showBanner("やられた！リスポーンします");
    }
    respawnPlayer();
  }
}

function showWinnerScreen(winnerName, playersSnapshot) {
  matchStarted = false;
  if (document.pointerLockElement) document.exitPointerLock();
  document.getElementById("winner-name").textContent = `${winnerName} 優勝！`;
  const sorted = Object.values(playersSnapshot).sort((a, b) => b.score - a.score);
  document.getElementById("winner-scores").innerHTML = sorted.map((p, idx) =>
    `<div style="display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px solid #2c3e50;">
      <span>${idx === 0 ? "👑" : `${idx + 1}位`} ${escapeHtml(p.name)}</span><strong>${p.score} キル</strong>
    </div>`
  ).join("");
  document.getElementById("winner-overlay").style.display = "flex";
}

function closeWinnerToLobby() {
  document.getElementById("winner-overlay").style.display = "none";
  if (isOnline) {
    document.getElementById("lobby").style.display = "flex";
    document.getElementById("lobby-setup").style.display = "none";
    document.getElementById("lobby-wait").style.display = "block";
    updateWaitingUI();
  } else { openLobby(); }
}

function respawnPlayer() {
  const spawns = [
    new THREE.Vector3(-12, 0.5, -12), new THREE.Vector3(12, 0.5, 12),
    new THREE.Vector3(-12, -3.5, 12), new THREE.Vector3(12, -3.5, -12),
    new THREE.Vector3(-11, 4.5, 10), new THREE.Vector3(11, 4.5, -10)
  ];
  const pick = spawns[Math.floor(Math.random() * spawns.length)];
  player.pos.copy(pick); player.vel.set(0, 0, 0);
  player.hp = 100; player.ammo = MAX_AMMO; player.isReloading = false;
  updateHUD();
}

function resetMatch() {
  player.soloScore = 0; Object.values(roomPlayers).forEach(p => p.score = 0);
  targets.forEach(t => scene.remove(t)); targets.length = 0; respawnPlayer();
}

function startSolo() {
  savePlayerName(); isOnline = false; matchStarted = true; clearAllEnemyAvatars();
  document.getElementById("winner-overlay").style.display = "none";
  document.getElementById("lobby").style.display = "none";
  resetMatch(); spawnSoloTargets(); showBanner(`${player.name} の練習スタート！`);
}

function openLobby() {
  if (document.pointerLockElement) document.exitPointerLock();
  document.getElementById("lobby").style.display = "flex";
}

function updateHUD() {
  document.getElementById("my-name-hud").textContent = player.name;
  const full = Math.ceil(player.hp / 10);
  document.getElementById("hearts-box").textContent = "❤️".repeat(full) + "🖤".repeat(Math.max(0, 10 - full));

  const ammoEl = document.getElementById("ammo-text");
  if (player.isReloading) {
    ammoEl.textContent = "🔄 リロード中...";
    ammoEl.style.color = "#f39c12";
  } else {
    ammoEl.textContent = `🔫 ${player.ammo} / ${MAX_AMMO}`;
    ammoEl.style.color = player.ammo <= 2 ? "#e74c3c" : "#5dade2";
  }

  if (isOnline) {
    document.getElementById("score-text").textContent = Object.values(roomPlayers).sort((a,b)=>b.score-a.score).map(p=>`${p.name}:${p.score}`).join(" / ") || "0";
  } else {
    document.getElementById("score-text").textContent = `${player.name}: ${player.soloScore}pt`;
  }
  document.getElementById("floor-text").textContent = `現在: ${player.pos.y < -1 ? "B1F（地下）" : player.pos.y >= 3.2 ? "2F（屋上）" : "1F"}`;
}

let bannerTimer = null;
function showBanner(msg) {
  const el = document.getElementById("banner");
  el.textContent = msg; el.style.display = "block";
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => { el.style.display = "none"; }, 2200);
}
