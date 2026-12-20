const canvas = document.getElementById("c");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 90);
scene.add(new THREE.AmbientLight(0xffffff, 0.72));
const dirLight = new THREE.DirectionalLight(0xffffff, 0.65);
dirLight.position.set(14, 26, 14);
scene.add(dirLight);

StageManager.load(scene, 0);

const MAX_PITCH = 1.55;
const SETTINGS_KEY = "voxelfps_settings_v1";
const NAME_SAVE_KEY = "voxelfps_player_name_v1";
const savedName = localStorage.getItem(NAME_SAVE_KEY) || "PLAYER";
const gameSettings = Object.assign({ sens: 1.0, fov: 75, invertY: false, crossColor: "#ffffff", colorIdx: 0 }, JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}"));

const WEAPONS = [
  { name: "⚖️標準", maxAmmo: 8, dmg: 20, speed: 0.95, reloadMs: 1400 },
  { name: "⚡連射", maxAmmo: 16, dmg: 10, speed: 1.15, reloadMs: 1000 },
  { name: "🎯狙撃", maxAmmo: 3, dmg: 50, speed: 1.65, reloadMs: 2000 }
];

const player = {
  name: savedName, pos: new THREE.Vector3(-10, 0.5, -12), vel: new THREE.Vector3(0, 0, 0),
  yaw: 0, pitch: 0, radius: 0.42, height: 1.65, onGround: false,
  hp: 100, weaponIdx: 0, colorIdx: gameSettings.colorIdx || 0, maxAmmo: 8, ammo: 8, isReloading: false, soloScore: 0
};

document.getElementById("player-name-input").value = savedName === "PLAYER" ? "" : savedName;

function applyGameSettings() {
  camera.fov = gameSettings.fov;
  camera.updateProjectionMatrix();
  const ch = document.getElementById("crosshair");
  if (ch) ch.style.color = gameSettings.crossColor;

  const sInput = document.getElementById("opt-sens");
  const fInput = document.getElementById("opt-fov");
  if (sInput) sInput.value = gameSettings.sens;
  if (fInput) fInput.value = gameSettings.fov;
  const sVal = document.getElementById("val-sens");
  const fVal = document.getElementById("val-fov");
  if (sVal) sVal.textContent = Number(gameSettings.sens).toFixed(1) + "倍";
  if (fVal) fVal.textContent = gameSettings.fov + "°";

  const invBtn = document.getElementById("btn-invert-y");
  if (invBtn) {
    invBtn.textContent = gameSettings.invertY ? "ON（反転）" : "OFF（通常）";
    invBtn.style.background = gameSettings.invertY ? "#27ae60" : "#34495e";
  }

  for (let i = 0; i < 4; i++) {
    const c = document.getElementById("col-" + i);
    if (c) c.style.border = (player.colorIdx === i) ? "2px solid #fff" : "1px solid #555";
  }
}

function openSettings() {
  if (isOnline && roomPlayers[myPeerId]?.ready) {
    roomPlayers[myPeerId].ready = false;
    if (isHost) {
      broadcastState();
    } else {
      updateWaitingUI();
      sendNet({ type: "ready", val: false });
    }
  }
  document.getElementById("player-name-input").value = player.name === "PLAYER" ? "" : player.name;
  applyGameSettings();
  document.getElementById("settings-overlay").style.display = "flex";
}

function closeSettings() {
  document.getElementById("settings-overlay").style.display = "none";
  if (isOnline && typeof syncMyProfile === "function") syncMyProfile();
}

function updateGameSettings() {
  gameSettings.sens = parseFloat(document.getElementById("opt-sens").value) || 1.0;
  gameSettings.fov = parseInt(document.getElementById("opt-fov").value, 10) || 75;
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(gameSettings));
  applyGameSettings();
}

function toggleInvertY() {
  gameSettings.invertY = !gameSettings.invertY;
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(gameSettings));
  applyGameSettings();
}

function setCrosshairColor(hex) {
  gameSettings.crossColor = hex;
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(gameSettings));
  applyGameSettings();
}

function savePlayerName() {
  const raw = document.getElementById("player-name-input").value.trim();
  player.name = raw || "PLAYER";
  localStorage.setItem(NAME_SAVE_KEY, player.name);
  updateHUD();
  if (isOnline && typeof syncMyProfile === "function") syncMyProfile();
}

function selectColor(idx) {
  player.colorIdx = idx;
  gameSettings.colorIdx = idx;
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(gameSettings));
  applyGameSettings();
  if (isOnline && typeof syncMyProfile === "function") syncMyProfile();
}

applyGameSettings();

function applyWeaponStats() {
  const w = WEAPONS.at(player.weaponIdx) || WEAPONS.at(0);
  player.maxAmmo = w.maxAmmo;
  player.ammo = w.maxAmmo;
  player.isReloading = false;
  updateHUD();
}
