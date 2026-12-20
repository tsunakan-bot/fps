let peer = null;
let conn = null;
let isOnline = false;

function setStatus(msg) {
  const el = document.getElementById("net-status");
  if (el) el.textContent = msg;
}

function createRoom() {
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

  peer.on("error", (err) => {
    setStatus("通信エラー: もう一度試してください");
  });
}

function joinRoom() {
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
    setStatus("接続完了！バトル開始！");
    document.getElementById("lobby").style.display = "none";
    resetMatch();
    showBanner("オンライン対戦スタート！");
  });

  conn.on("data", (data) => {
    if (data.type === "pos") {
      updateEnemyAvatar(data.x, data.y, data.z, data.yaw);
    } else if (data.type === "shoot") {
      spawnBullet(new THREE.Vector3(data.x, data.y, data.z), new THREE.Vector3(data.dx, data.dy, data.dz), false);
    } else if (data.type === "hit") {
      takeDamage(data.dmg);
    } else if (data.type === "dead") {
      addMyScore();
      showBanner("相手を倒した！ +1 POINT");
    }
  });

  conn.on("close", () => {
    isOnline = false;
    showBanner("相手の接続が切れました");
    openLobby();
  });
}

function sendNet(obj) {
  if (isOnline && conn && conn.open) {
    conn.send(obj);
  }
}
