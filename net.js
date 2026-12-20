let peer = null;
let conn = null;
let isOnline = false;
let myReady = false;
let enemyReady = false;
let matchStarted = false;

function setStatus(msg) {
  const el = document.getElementById("net-status");
  if (el) el.textContent = msg;
}

function createRoom() {
  savePlayerName();
  const roomNum = Math.floor(1000 + Math.random() * 9000).toString();
  const fullId = "voxelfps-" + roomNum;
  document.getElementById("room-display").textContent = "部屋ID: " + roomNum;
  setStatus("サーバーに接続中...");

  if (peer) peer.destroy();
  peer = new Peer(fullId);

  peer.on("open", () => {
    setStatus("待機中... 友達に「" + roomNum + "」を教えてね");
  });

  peer.on("connection", (c) => {
    conn = c;
    setupConnection();
  });

  peer.on("error", () => {
    setStatus("通信エラー: もう一度試してください");
  });
}

function joinRoom() {
  savePlayerName();
  const code = document.getElementById("join-id").value.trim();
  if (code.length !== 4) {
    setStatus("4桁の数字を入力してください");
    return;
  }
  setStatus("部屋 " + code + " に接続中...");

  if (peer) peer.destroy();
  peer = new Peer();

  peer.on("open", () => {
    conn = peer.connect("voxelfps-" + code);
    setupConnection();
  });

  peer.on("error", () => {
    setStatus("部屋が見つかりません（IDを確認してね）");
  });
}

function setupConnection() {
  conn.on("open", () => {
    isOnline = true;
    myReady = false;
    enemyReady = false;
    matchStarted = false;
    enterWaitingRoom();
    sendNet({ type: "hello", name: player.name });
  });

  conn.on("data", (data) => {
    if (data.type === "hello") {
      const oldName = player.enemyName;
      player.enemyName = data.name || "ENEMY";
      document.getElementById("enemy-tag").textContent = player.enemyName;
      updateWaitingUI();
      updateHUD();
      if (oldName !== "ENEMY" && oldName !== player.enemyName) {
        appendChat("システム", `${oldName} が「${player.enemyName}」に名前を変更しました`, "#aaa");
      }
    } else if (data.type === "chat") {
      appendChat(player.enemyName, data.text, "#5dade2");
    } else if (data.type === "ready") {
      enemyReady = data.val;
      updateWaitingUI();
      checkAllReady();
    } else if (data.type === "pos") {
      updateEnemyAvatar(data.x, data.y, data.z, data.yaw);
    } else if (data.type === "shoot") {
      spawnBullet(new THREE.Vector3(data.x, data.y, data.z), new THREE.Vector3(data.dx, data.dy, data.dz), false);
    } else if (data.type === "hit") {
      if (matchStarted) takeDamage(data.dmg);
    } else if (data.type === "dead") {
      if (matchStarted) {
        addMyScore();
        showBanner(`${player.enemyName} を倒した！ +1 POINT`);
      }
    }
  });

  conn.on("close", () => {
    isOnline = false;
    matchStarted = false;
    document.getElementById("enemy-tag").style.display = "none";
    showBanner("相手の接続が切れました");
    leaveRoom();
  });
}

function enterWaitingRoom() {
  document.getElementById("lobby").style.display = "flex";
  document.getElementById("lobby-setup").style.display = "none";
  document.getElementById("lobby-wait").style.display = "block";
  document.getElementById("wait-name-input").value = player.name === "PLAYER" ? "" : player.name;
  document.getElementById("chat-log").innerHTML = "";
  appendChat("システム", "マッチング完了！チャットや名前変更ができます", "#2ecc71");
  updateWaitingUI();
}

function updateNameInWait() {
  const raw = document.getElementById("wait-name-input").value.trim();
  const newName = raw || "PLAYER";
  if (newName === player.name) return;
  player.name = newName;
  localStorage.setItem(NAME_SAVE_KEY, player.name);
  document.getElementById("player-name-input").value = newName === "PLAYER" ? "" : newName;
  updateWaitingUI();
  updateHUD();
  sendNet({ type: "hello", name: player.name });
  appendChat("システム", `名前を「${player.name}」に変更しました`, "#aaa");
}

function sendChat() {
  const input = document.getElementById("chat-input");
  const text = input.value.trim();
  if (!text) return;
  input.value = "";
  appendChat(player.name, text, "#f1c40f");
  sendNet({ type: "chat", text });
}

function appendChat(sender, text, color) {
  const box = document.getElementById("chat-log");
  if (!box) return;
  const line = document.createElement("div");
  line.className = "chat-msg";
  line.innerHTML = `<strong style="color:${color}">${escapeHtml(sender)}:</strong> ${escapeHtml(text)}`;
  box.appendChild(line);
  box.scrollTop = box.scrollHeight;
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
}

function updateWaitingUI() {
  document.getElementById("wait-my-name").textContent = player.name;
  const myBadge = document.getElementById("wait-my-status");
  myBadge.textContent = myReady ? "準備OK！" : "準備中…";
  myBadge.className = "badge " + (myReady ? "ok" : "wait");

  document.getElementById("wait-enemy-name").textContent = player.enemyName;
  const enBadge = document.getElementById("wait-enemy-status");
  enBadge.textContent = enemyReady ? "準備OK！" : "準備中…";
  enBadge.className = "badge " + (enemyReady ? "ok" : "wait");

  const btn = document.getElementById("btn-ready");
  btn.textContent = myReady ? "キャンセル（相手待ち中…）" : "スタート（準備完了）";
  btn.style.background = myReady ? "#d35400" : "#27ae60";
}

function toggleReady() {
  myReady = !myReady;
  sendNet({ type: "ready", val: myReady });
  updateWaitingUI();
  checkAllReady();
}

function checkAllReady() {
  if (isOnline && myReady && enemyReady && !matchStarted) {
    matchStarted = true;
    document.getElementById("lobby").style.display = "none";
    resetMatch();
    showBanner("全員準備完了！試合スタート！！");
  }
}

function leaveRoom() {
  if (conn) conn.close();
  if (peer) peer.destroy();
  isOnline = false;
  matchStarted = false;
  myReady = false;
  enemyReady = false;
  document.getElementById("lobby-wait").style.display = "none";
  document.getElementById("lobby-setup").style.display = "block";
  document.getElementById("room-display").textContent = "";
  setStatus("未接続（通信待機中）");
}

function sendNet(obj) {
  if (isOnline && conn && conn.open) {
    conn.send(obj);
  }
}
