const MAX_PLAYERS = 4;
const WIN_KILLS = 10;
let peer = null, isHost = false, isOnline = false, myPeerId = "", hostConn = null;
const clientConns = {}, roomPlayers = {};
let matchStarted = false;
let roomMatchActive = false;
let decidedStageName = "";

// 学校Wi-Fi対策：HTTPS(443番ポート)固定＋STUNサーバー複数指定でPeerを生成
function createSafePeer(customId = null) {
  const opts = {
    host: atob("MC5wZWVyanMuY29t"),
    port: 443,
    secure: true,
    config: {
      iceServers: [
        { urls: atob("c3R1bjpzdHVuLmwuZ29vZ2xlLmNvbToxOTMwMg==") },
        { urls: atob("c3R1bjpzdHVuMS5sLmdvb2dsZS5jb206MTkzMDI=") },
        { urls: atob("c3R1bjpzdHVuMi5sLmdvb2dsZS5jb206MTkzMDI=") }
      ]
    }
  };
  return customId ? new Peer(customId, opts) : new Peer(opts);
}

function setStatus(msg) {
  const el = document.getElementById("net-status");
  if (el) el.textContent = msg;
}

function createRoom() {
  savePlayerName();
  const roomNum = Math.floor(1000 + Math.random() * 9000).toString();
  document.getElementById("room-display").textContent = "部屋ID: " + roomNum;
  setStatus("部屋を作成中...");
  cleanupNet();
  isHost = true;
  roomMatchActive = false;
  decidedStageName = "";
  peer = createSafePeer("voxelfps-" + roomNum);
  peer.on("open", (id) => {
    myPeerId = id; isOnline = true; matchStarted = false;
    roomPlayers[myPeerId] = { name: player.name, ready: false, inBattle: false, score: 0, colorIdx: player.colorIdx, weaponIdx: player.weaponIdx, vote: null };
    enterWaitingRoom(roomNum);
  });
  peer.on("connection", (c) => {
    c.on("open", () => {
      if (Object.keys(roomPlayers).length >= MAX_PLAYERS) {
        c.send({ type: "full" }); setTimeout(() => c.close(), 200); return;
      }
      clientConns[c.peer] = c;
      const used = Object.values(roomPlayers).map(p => p.colorIdx);
      let col = 0; while (used.includes(col)) col++;
      roomPlayers[c.peer] = { name: "PLAYER", ready: false, inBattle: false, score: 0, colorIdx: col, weaponIdx: 0, vote: null };
      broadcastState();
    });
    c.on("data", (data) => handleHostData(c.peer, data));
    c.on("close", () => {
      const leftName = roomPlayers[c.peer]?.name || "プレイヤー";
      delete clientConns[c.peer]; delete roomPlayers[c.peer];
      removeEnemyAvatar(c.peer);
      broadcast({ type: "sys", text: `${leftName} が退出しました` });
      checkAllReturnedToLobby();
      broadcastState(); checkAllReady();
    });
  });
  peer.on("error", (err) => setStatus("通信エラー(" + (err.type || "接続不可") + "): 再試行してね"));
}

function joinRoom() {
  savePlayerName();
  const code = document.getElementById("join-id").value.trim();
  if (code.length !== 4) { setStatus("4桁の数字を入力してください"); return; }
  setStatus("部屋 " + code + " に接続中...");
  cleanupNet();
  isHost = false;
  roomMatchActive = false;
  decidedStageName = "";
  peer = createSafePeer();
  peer.on("open", (id) => {
    myPeerId = id;
    hostConn = peer.connect("voxelfps-" + code, { reliable: true });
    hostConn.on("open", () => {
      isOnline = true; matchStarted = false;
      enterWaitingRoom(code);
      sendNet({ type: "profile", name: player.name, colorIdx: player.colorIdx, weaponIdx: player.weaponIdx });
    });
    hostConn.on("data", (data) => handleClientData(data));
    hostConn.on("close", () => { showBanner("ホストとの接続が切れました"); leaveRoom(); });
  });
  peer.on("error", (err) => setStatus("部屋に接続できません(" + (err.type || "不明") + ")"));
}

function checkAllReturnedToLobby() {
  if (!isHost || !roomMatchActive) return;
  const list = Object.values(roomPlayers);
  if (list.length > 0 && list.every(p => !p.inBattle)) {
    roomMatchActive = false;
    decidedStageName = "";
    list.forEach(p => { p.ready = false; p.vote = null; p.score = 0; });
    broadcast({ type: "sys", text: "全員が待機ルームに戻りました！準備OKで再戦できます" });
  }
}

function handleHostData(fromId, data) {
  if (data.type === "profile") {
    if (roomPlayers[fromId]) {
      roomPlayers[fromId].name = data.name || "PLAYER";
      roomPlayers[fromId].colorIdx = data.colorIdx ?? 1;
      roomPlayers[fromId].weaponIdx = data.weaponIdx ?? 0;
    }
    broadcastState();
  } else if (data.type === "vote") {
    if (roomPlayers[fromId]) roomPlayers[fromId].vote = data.stageName;
    broadcastState();
  } else if (data.type === "in_battle") {
    if (roomPlayers[fromId]) roomPlayers[fromId].inBattle = data.val;
    if (!data.val) {
      removeEnemyAvatar(fromId);
      broadcast({ type: "hide_avatar", id: fromId }, fromId);
      checkAllReturnedToLobby();
    }
    broadcastState();
  } else if (data.type === "ready") {
    if (roomPlayers[fromId]) roomPlayers[fromId].ready = data.val;
    broadcastState(); checkAllReady();
  } else if (data.type === "chat") {
    const sender = roomPlayers[fromId]?.name || "PLAYER";
    appendChat(sender, data.text, "#5dade2");
    broadcast({ type: "chat", sender, text: data.text }, fromId);
  } else if (data.type === "pos") {
    if (roomPlayers[fromId]?.inBattle) {
      updateEnemyAvatar(fromId, data.x, data.y, data.z, data.yaw, roomPlayers[fromId]);
      broadcast({ ...data, from: fromId }, fromId);
    }
  } else if (data.type === "shoot") {
    spawnBullet(new THREE.Vector3(data.x, data.y, data.z), new THREE.Vector3(data.dx, data.dy, data.dz), false, fromId);
    broadcast({ ...data, from: fromId }, fromId);
  } else if (data.type === "hit") {
    if (data.targetId === myPeerId) { if (matchStarted) takeDamage(data.dmg, fromId); }
    else if (clientConns[data.targetId]) clientConns[data.targetId].send({ type: "hit", dmg: data.dmg, from: fromId });
  } else if (data.type === "kill" && roomMatchActive) {
    if (roomPlayers[data.killerId]) roomPlayers[data.killerId].score++;
    const kName = roomPlayers[data.killerId]?.name || "誰か";
    const vName = roomPlayers[fromId]?.name || "誰か";
    showBanner(`${kName} が ${vName} を倒した！`);
    broadcast({ type: "sys_banner", text: `${kName} が ${vName} を倒した！` });
    broadcastState(); checkWinner();
  }
}

function checkWinner() {
  if (!isHost || !roomMatchActive) return;
  for (const p of Object.values(roomPlayers)) {
    if (p.score >= WIN_KILLS) {
      const snap = JSON.parse(JSON.stringify(roomPlayers));
      roomMatchActive = false;
      Object.values(roomPlayers).forEach(pl => { pl.ready = false; pl.inBattle = false; pl.vote = null; });
      decidedStageName = "";
      broadcastState();
      broadcast({ type: "winner", winnerName: p.name, players: snap });
      showWinnerScreen(p.name, snap);
      return;
    }
  }
}

function handleClientData(data) {
  if (data.type === "full") { alert("この部屋は満員（4人）です！"); leaveRoom(); }
  else if (data.type === "state") {
    for (const k of Object.keys(roomPlayers)) { if (!data.players[k]) removeEnemyAvatar(k); }
    Object.keys(roomPlayers).forEach(k => delete roomPlayers[k]);
    Object.assign(roomPlayers, data.players);
    roomMatchActive = !!data.roomMatchActive;

    if (data.decidedStageName) {
      decidedStageName = data.decidedStageName;
      if (matchStarted && StageManager.getCurrent()?.name !== decidedStageName) {
        StageManager.loadByName(scene, decidedStageName);
        respawnPlayer();
      }
    }
    updateWaitingUI(); updateHUD();
  } else if (data.type === "hide_avatar") {
    removeEnemyAvatar(data.id);
  } else if (data.type === "start") {
    roomMatchActive = true;
    decidedStageName = data.stageName;
    startOnlineMatch(data.stageName, data.wasTie);
  } else if (data.type === "winner") {
    roomMatchActive = false;
    showWinnerScreen(data.winnerName, data.players);
  } else if (data.type === "chat") { appendChat(data.sender, data.text, "#5dade2"); }
  else if (data.type === "sys") { appendChat("システム", data.text, "#aaa"); }
  else if (data.type === "sys_banner") { showBanner(data.text); }
  else if (data.type === "pos") { updateEnemyAvatar(data.from, data.x, data.y, data.z, data.yaw, roomPlayers[data.from]); }
  else if (data.type === "shoot") { spawnBullet(new THREE.Vector3(data.x, data.y, data.z), new THREE.Vector3(data.dx, data.dy, data.dz), false, data.from); }
  else if (data.type === "hit") { if (matchStarted) takeDamage(data.dmg, data.from); }
}

function broadcast(obj, exceptId = null) {
  for (const [id, c] of Object.entries(clientConns)) { if (id !== exceptId && c.open) c.send(obj); }
}
function broadcastState() {
  if (!isHost) return;
  broadcast({ type: "state", players: roomPlayers, decidedStageName, roomMatchActive });
  updateWaitingUI(); updateHUD();
}
function sendNet(obj) {
  if (!isOnline) return;
  if (isHost) broadcast(obj);
  else if (hostConn && hostConn.open) hostConn.send(obj);
}
