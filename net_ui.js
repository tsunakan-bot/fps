const WEAPON_LABELS = ["🔵標準レーザー", "⚡高頻度パルス", "🔴収束ビーム"];
const COLOR_HEX = ["#e74c3c", "#3498db", "#2ecc71", "#9b59b6"];

function voteStage(stageName) {
  const me = roomPlayers[myPeerId];
  const nextVote = (me && me.vote === stageName) ? null : stageName;
  if (me) me.vote = nextVote;
  if (isHost) broadcastState();
  else { updateWaitingUI(); sendNet({ type: "vote", stageName: nextVote }); }
}

function enterWaitingRoom(roomNum) {
  document.getElementById("winner-overlay").style.display = "none";
  document.getElementById("roulette-overlay").style.display = "none";
  document.getElementById("lobby").style.display = "flex";
  document.getElementById("lobby-setup").style.display = "none";
  document.getElementById("lobby-wait").style.display = "block";
  document.getElementById("chat-log").innerHTML = "";
  appendChat("システム", `実験室ID「${roomNum}」に入室（投票で実験環境を決定！）`, "#2ecc71");
  syncMyProfile();
}

function syncMyProfile() {
  for (let i = 0; i < 3; i++) {
    const b = document.getElementById("wpn-" + i);
    if (b) b.style.background = (player.weaponIdx === i) ? "#27ae60" : "#34495e";
  }
  applyGameSettings();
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
  player.weaponIdx = idx; applyWeaponStats(); syncMyProfile();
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
  const rejoinBtn = document.getElementById("btn-rejoin-match");
  if (rejoinBtn) rejoinBtn.style.display = (isOnline && roomMatchActive) ? "block" : "none";

  const voteBox = document.getElementById("vote-stage-btns");
  if (voteBox) {
    const myVote = roomPlayers[myPeerId]?.vote ?? null;
    voteBox.innerHTML = "";
    StageManager.stages.forEach((st) => {
      const count = Object.values(roomPlayers).filter(p => p.vote === st.name).length;
      const btn = document.createElement("button");
      btn.className = "btn";
      const isVoted = (myVote === st.name);
      btn.style.cssText = `padding:5px 2px; font-size:11px; background:${isVoted ? "#e67e22" : "#2c3e50"}; border:${isVoted ? "1px solid #fff" : "none"};`;
      btn.textContent = `${st.name} (${count}票)`;
      btn.onclick = () => voteStage(st.name);
      voteBox.appendChild(btn);
    });
  }

  const list = document.getElementById("wait-player-list");
  if (!list) return;
  const entries = Object.entries(roomPlayers);
  document.getElementById("wait-room-title").textContent = `🔬 実験準備室（${entries.length}/${MAX_PLAYERS}人）`;
  list.innerHTML = "";
  entries.forEach(([id, p]) => {
    const row = document.createElement("div");
    row.className = "wait-row";
    const isMe = id === myPeerId;
    const dotColor = COLOR_HEX.at((p.colorIdx ?? 0) % 4);
    const wLabel = WEAPON_LABELS.at((p.weaponIdx ?? 0) % 3);
    const isFighting = roomMatchActive && p.inBattle;
    const badgeText = isFighting ? "🔬 観測中" : (p.ready ? "準備完了！" : "準備中…");
    const badgeClass = (isFighting || p.ready) ? "ok" : "wait";
    row.innerHTML = `<span style="font-weight:bold; color:${isMe ? "#f1c40f" : "#5dade2"}">
      <span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${dotColor};margin-right:4px;"></span>${escapeHtml(p.name)} <small style="color:#ccc;">[${wLabel}]</small></span>
      <span class="badge ${badgeClass}">${badgeText}</span>`;
    list.appendChild(row);
  });

  const me = roomPlayers[myPeerId];
  const btn = document.getElementById("btn-ready");
  if (me && btn) {
    btn.style.display = (isOnline && roomMatchActive) ? "none" : "block";
    btn.textContent = me.ready ? "キャンセル（準備解除）" : "実験開始（準備完了）";
    btn.style.background = me.ready ? "#d35400" : "#27ae60";
  }
}
