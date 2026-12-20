const WEAPON_LABELS = ["⚖️標準", "⚡連射", "🎯狙撃"];
const COLOR_HEX = ["#e74c3c", "#3498db", "#2ecc71", "#9b59b6"];

function voteStage(stageName) {
  const me = roomPlayers[myPeerId];
  const nextVote = (me && me.vote === stageName) ? null : stageName;
  if (me) me.vote = nextVote;
  if (isHost) {
    broadcastState();
  } else {
    updateWaitingUI();
    sendNet({ type: "vote", stageName: nextVote });
  }
}

function enterWaitingRoom(roomNum) {
  document.getElementById("winner-overlay").style.display = "none";
  document.getElementById("roulette-overlay").style.display = "none";
  document.getElementById("lobby").style.display = "flex";
  document.getElementById("lobby-setup").style.display = "none";
  document.getElementById("lobby-wait").style.display = "block";
  document.getElementById("wait-name-input").value = player.name === "PLAYER" ? "" : player.name;
  document.getElementById("chat-log").innerHTML = "";
  appendChat("システム", `部屋ID「${roomNum}」に入室（投票でステージ決定！）`, "#2ecc71");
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

function decideVotedStage() {
  const stages = StageManager.stages;
  const counts = stages.map(st => Object.values(roomPlayers).filter(p => p.vote === st.name).length);
  const maxVotes = Math.max(...counts);
  const topCandidates = [];
  counts.forEach((c, idx) => { if (c === maxVotes) topCandidates.push(stages[idx].name); });
  const chosenName = topCandidates[Math.floor(Math.random() * topCandidates.length)];
  return { stageName: chosenName, wasTie: topCandidates.length > 1 };
}

function checkAllReady() {
  if (!isHost || matchStarted) return;
  const list = Object.values(roomPlayers);
  if (list.length >= 2 && list.every(p => p.ready)) {
    const { stageName, wasTie } = decideVotedStage();
    decidedStageName = stageName; // ★ホストの抽選結果を確定保存
    broadcastState();
    broadcast({ type: "start", stageName: decidedStageName, wasTie });
    startOnlineMatch(decidedStageName, wasTie);
  }
}

function playRouletteAnimation(finalStageName, onComplete) {
  const overlay = document.getElementById("roulette-overlay");
  const slot = document.getElementById("roulette-slot");
  const sub = document.getElementById("roulette-sub");
  const icon = document.getElementById("roulette-icon");
  const note = document.getElementById("roulette-note");

  document.getElementById("lobby").style.display = "none";
  overlay.style.display = "flex";
  icon.textContent = "🎲";
  sub.textContent = "同票のためランダム抽選中...";
  sub.style.color = "#f39c12";
  slot.style.borderColor = "#f1c40f";
  slot.style.color = "#fff";
  note.textContent = "ステージを選んでいます...";

  const stages = StageManager.stages;
  const finalIdx = Math.max(0, stages.findIndex(s => s.name === finalStageName));
  let step = 0;
  const maxSteps = 14;

  function tick() {
    if (step < maxSteps) {
      const showIdx = (finalIdx + (maxSteps - step)) % stages.length;
      slot.textContent = stages[showIdx]?.name || "";
      const waitMs = 70 + step * 18;
      step++;
      setTimeout(tick, waitMs);
    } else {
      icon.textContent = "🎉";
      sub.textContent = "抽選結果が決定しました！";
      sub.style.color = "#2ecc71";
      slot.textContent = `✨ ${finalStageName} ✨`;
      slot.style.borderColor = "#2ecc71";
      slot.style.color = "#f1c40f";
      note.textContent = "バトルスタート！！";
      setTimeout(() => {
        overlay.style.display = "none";
        onComplete();
      }, 950);
    }
  }
  tick();
}

function startOnlineMatch(stageName, wasTie = false) {
  const targetStage = decidedStageName || stageName;
  const launchBattle = () => {
    matchStarted = true;
    StageManager.loadByName(scene, targetStage);
    document.getElementById("winner-overlay").style.display = "none";
    document.getElementById("lobby").style.display = "none";
    resetMatch();
    const stName = StageManager.getCurrent()?.name || "";
    const prefix = wasTie ? "🎲 抽選決定！→ " : "🗳️ 投票決定！→ ";
    showBanner(`${prefix}【${stName}】10キル先取`);
  };

  if (wasTie) {
    playRouletteAnimation(targetStage, launchBattle);
  } else {
    launchBattle();
  }
}

function cleanupNet() {
  Object.values(clientConns).forEach(c => c.close());
  Object.keys(clientConns).forEach(k => delete clientConns[k]);
  Object.keys(roomPlayers).forEach(k => delete roomPlayers[k]);
  if (hostConn) hostConn.close();
  if (peer) peer.destroy();
  decidedStageName = "";
  clearAllEnemyAvatars();
}

function leaveRoom() {
  cleanupNet();
  isOnline = false; isHost = false; matchStarted = false;
  document.getElementById("roulette-overlay").style.display = "none";
  document.getElementById("winner-overlay").style.display = "none";
  document.getElementById("lobby-wait").style.display = "none";
  document.getElementById("lobby-setup").style.display = "block";
  document.getElementById("room-display").textContent = "";
  setStatus("未接続（通信待機中）");
}
