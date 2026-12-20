const WEAPON_LABELS = ["⚖️標準", "⚡連射", "🎯狙撃"];
const COLOR_HEX = ["#e74c3c", "#3498db", "#2ecc71", "#9b59b6"];

function enterWaitingRoom(roomNum) {
  document.getElementById("winner-overlay").style.display = "none";
  document.getElementById("lobby").style.display = "flex";
  document.getElementById("lobby-setup").style.display = "none";
  document.getElementById("lobby-wait").style.display = "block";
  document.getElementById("wait-name-input").value = player.name === "PLAYER" ? "" : player.name;
  document.getElementById("chat-log").innerHTML = "";
  appendChat("システム", `部屋ID「${roomNum}」に入室（10キル先取）`, "#2ecc71");
  syncMyProfile();
}

function syncMyProfile() {
  for (let i = 0; i < 3; i++) {
    const b = document.getElementById("wpn-" + i);
    if (b) b.style.background = (player.weaponIdx === i) ? "#27ae60" : "#34495e";
  }
  for (let i = 0; i < 4; i++) {
    const c = document.getElementById("col-" + i);
    if (c) c.style.border = (player.colorIdx === i) ? "2px solid #fff" : "1px solid #555";
  }
  if (isHost && roomPlayers[myPeerId]) {
    roomPlayers[myPeerId].name = player.name;
    roomPlayers[myPeerId].colorIdx = player.colorIdx;
    roomPlayers[myPeerId].weaponIdx = player.weaponIdx;
    broadcastState();
  } else {
    sendNet({ type: "profile", name: player.name, colorIdx: player.colorIdx, weaponIdx: player.weaponIdx });
  }
  updateWaitingUI();
  updateHUD();
}

function selectWeapon(idx) {
  player.weaponIdx = idx;
  applyWeaponStats();
  syncMyProfile();
}

function selectColor(idx) {
  player.colorIdx = idx;
  syncMyProfile();
}

function updateNameInWait() {
  const raw = document.getElementById("wait-name-input").value.trim();
  player.name = raw || "PLAYER";
  localStorage.setItem(NAME_SAVE_KEY, player.name);
  document.getElementById("player-name-input").value = player.name === "PLAYER" ? "" : player.name;
  syncMyProfile();
}

function sendQuickChat(msg) {
  appendChat(player.name, msg, "#f1c40f");
  if (isHost) broadcast({ type: "chat", sender: player.name, text: msg });
  else sendNet({ type: "chat", text: msg });
}

function sendChat() {
  const input = document.getElementById("chat-input");
  const text = input.value.trim();
  if (!text) return;
  input.value = "";
  sendQuickChat(text);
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
  const list = document.getElementById("wait-player-list");
  if (!list) return;
  const entries = Object.entries(roomPlayers);
  document.getElementById("wait-room-title").textContent = `⚔️ 対戦待機ルーム（${entries.length}/${MAX_PLAYERS}人）`;
  list.innerHTML = "";
  entries.forEach(([id, p]) => {
    const row = document.createElement("div");
    row.className = "wait-row";
    const isMe = id === myPeerId;
    const dotColor = COLOR_HEX[(p.colorIdx ?? 0) % 4];
    const wLabel = WEAPON_LABELS[(p.weaponIdx ?? 0) % 3];
    row.innerHTML = `<span style="font-weight:bold; color:${isMe ? "#f1c40f" : "#5dade2"}">
      <span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${dotColor};margin-right:4px;"></span>${escapeHtml(p.name)} <small style="color:#ccc;">[${wLabel}]</small></span>
      <span class="badge ${p.ready ? "ok" : "wait"}">${p.ready ? "準備OK！" : "準備中…"}</span>`;
    list.appendChild(row);
  });
  const me = roomPlayers[myPeerId];
  const btn = document.getElementById("btn-ready");
  if (me && btn) {
    btn.textContent = me.ready ? "キャンセル（全員待ち中…）" : "スタート（準備完了）";
    btn.style.background = me.ready ? "#d35400" : "#27ae60";
  }
}

function toggleReady() {
  const me = roomPlayers[myPeerId];
  if (!me) return;
  const nextVal = !me.ready;
  me.ready = nextVal;
  if (isHost) { broadcastState(); checkAllReady(); }
  else { updateWaitingUI(); sendNet({ type: "ready", val: nextVal }); }
}

function checkAllReady() {
  if (!isHost || matchStarted) return;
  const list = Object.values(roomPlayers);
  if (list.length >= 2 && list.every(p => p.ready)) {
    broadcast({ type: "start" });
    startOnlineMatch();
  }
}

function startOnlineMatch() {
  matchStarted = true;
  document.getElementById("winner-overlay").style.display = "none";
  document.getElementById("lobby").style.display = "none";
  resetMatch();
  showBanner("全員準備完了！10キル先取バトル開始！！");
}

function cleanupNet() {
  Object.values(clientConns).forEach(c => c.close());
  Object.keys(clientConns).forEach(k => delete clientConns[k]);
  Object.keys(roomPlayers).forEach(k => delete roomPlayers[k]);
  if (hostConn) hostConn.close();
  if (peer) peer.destroy();
  clearAllEnemyAvatars();
}

function leaveRoom() {
  cleanupNet();
  isOnline = false; isHost = false; matchStarted = false;
  document.getElementById("winner-overlay").style.display = "none";
  document.getElementById("lobby-wait").style.display = "none";
  document.getElementById("lobby-setup").style.display = "block";
  document.getElementById("room-display").textContent = "";
  setStatus("未接続（通信待機中）");
}
