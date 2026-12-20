function setMyBattleState(val) {
  matchStarted = val;
  if (roomPlayers[myPeerId]) roomPlayers[myPeerId].inBattle = val;
  if (isHost) {
    if (!val) {
      removeEnemyAvatar(myPeerId);
      checkAllReturnedToLobby();
    }
    broadcastState();
  } else {
    sendNet({ type: "in_battle", val });
  }
}

function rejoinActiveMatch() {
  if (!isOnline || !roomMatchActive) return;
  const targetStage = decidedStageName || StageManager.getCurrent()?.name || "🏢 3層アリーナ";
  if (StageManager.getCurrent()?.name !== targetStage) {
    StageManager.loadByName(scene, targetStage);
  }
  document.getElementById("winner-overlay").style.display = "none";
  document.getElementById("lobby").style.display = "none";
  respawnPlayer();
  setMyBattleState(true);
  showBanner(`⚔️ 【${targetStage}】に再参戦しました！`);
}

function toggleReady() {
  const me = roomPlayers[myPeerId];
  if (!me || roomMatchActive) return;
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
  counts.forEach((c, idx) => { if (c === maxVotes) topCandidates.push(stages.at(idx).name); });
  const chosenName = topCandidates.at(Math.floor(Math.random() * topCandidates.length));
  return { stageName: chosenName, wasTie: topCandidates.length > 1 };
}

function checkAllReady() {
  if (!isHost || roomMatchActive) return;
  const list = Object.values(roomPlayers);
  if (list.length >= 2 && list.every(p => p.ready)) {
    const { stageName, wasTie } = decideVotedStage();
    roomMatchActive = true;
    decidedStageName = stageName;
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
      slot.textContent = stages.at(showIdx)?.name || "";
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
    StageManager.loadByName(scene, targetStage);
    document.getElementById("winner-overlay").style.display = "none";
    document.getElementById("lobby").style.display = "none";
    resetMatch();
    setMyBattleState(true);
    const stName = StageManager.getCurrent()?.name || "";
    const prefix = wasTie ? "🎲 抽選決定！→ " : "🗳️ 投票決定！→ ";
    showBanner(`${prefix}【${stName}】10キル先取`);
  };

  if (wasTie) playRouletteAnimation(targetStage, launchBattle);
  else launchBattle();
}

function cleanupNet() {
  Object.values(clientConns).forEach(c => c.close());
  Object.keys(clientConns).forEach(k => delete clientConns[k]);
  Object.keys(roomPlayers).forEach(k => delete roomPlayers[k]);
  if (hostConn) hostConn.close();
  if (peer) peer.destroy();
  decidedStageName = "";
  roomMatchActive = false;
  clearAllEnemyAvatars();
}

function leaveRoom() {
  cleanupNet();
  isOnline = false; isHost = false; matchStarted = false; roomMatchActive = false;
  document.getElementById("roulette-overlay").style.display = "none";
  document.getElementById("winner-overlay").style.display = "none";
  document.getElementById("lobby-wait").style.display = "none";
  document.getElementById("lobby-setup").style.display = "block";
  document.getElementById("room-display").textContent = "";
  setStatus("未接続（通信待機中）");
}
