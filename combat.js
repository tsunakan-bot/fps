const bullets = [];
function spawnBullet(origin, dir, isMine, ownerId = "", speed = 0.95, dmg = 20) {
  const b = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 6, 6),
    new THREE.MeshBasicMaterial({ color: isMine ? 0x00ffcc : 0xff5555 })
  );
  b.position.copy(origin);
  scene.add(b);
  bullets.push({ mesh: b, vel: dir.clone().multiplyScalar(speed), isMine, ownerId, dmg, life: 75 });
}

let reloadTimer = null;
function startReload() {
  if (!matchStarted || player.isReloading || player.ammo >= player.maxAmmo) return;
  const w = WEAPONS.at(player.weaponIdx) || WEAPONS.at(0);
  player.isReloading = true;
  updateHUD();
  showBanner(`⚡ エネルギー充填中... (${(w.reloadMs / 1000).toFixed(1)}秒)`);
  clearTimeout(reloadTimer);
  reloadTimer = setTimeout(() => {
    player.ammo = player.maxAmmo;
    player.isReloading = false;
    updateHUD();
    showBanner("✅ 充填完了！");
  }, w.reloadMs);
}

function shoot() {
  if (!matchStarted || player.isReloading) return;
  if (player.ammo <= 0) { startReload(); return; }

  const w = WEAPONS.at(player.weaponIdx) || WEAPONS.at(0);
  player.ammo--;
  updateHUD();

  const dir = new THREE.Vector3(0, 0, -1).applyEuler(new THREE.Euler(player.pitch, player.yaw, 0, "YXZ"));
  const origin = player.pos.clone().add(new THREE.Vector3(0, 1.45, 0)).add(dir.clone().multiplyScalar(0.6));
  spawnBullet(origin, dir, true, myPeerId, w.speed, w.dmg);
  sendNet({ type: "shoot", x: origin.x, y: origin.y, z: origin.z, dx: dir.x, dy: dir.y, dz: dir.z });

  if (player.ammo <= 0) startReload();
}

function doJump() {
  if (player.onGround) {
    player.vel.y = StageManager.getCurrent()?.jumpPower || 0.24;
    player.onGround = false;
  }
}

document.getElementById("btn-reload").addEventListener("touchstart", e => { e.preventDefault(); startReload(); });
document.getElementById("btn-reload").addEventListener("click", startReload);
document.getElementById("btn-jump").addEventListener("touchstart", e => { e.preventDefault(); doJump(); });
document.getElementById("btn-jump").addEventListener("click", doJump);
document.getElementById("btn-fire").addEventListener("touchstart", e => { e.preventDefault(); shoot(); });
document.getElementById("btn-fire").addEventListener("click", shoot);

const keys = {};
let pcMoveVec = { x: 0, z: 0 };
window.addEventListener("keydown", e => {
  keys[e.code] = true;
  if (document.getElementById("lobby").style.display === "none") {
    if (e.code === "Space") doJump();
    if (e.code === "KeyR") startReload();
  }
});
window.addEventListener("keyup", e => { keys[e.code] = false; });

let isMouseDragging = false;
window.addEventListener("mousedown", e => {
  if (e.button !== 0) return;
  if (e.target.closest("button") || e.target.closest("input")) return;
  if (document.getElementById("lobby").style.display !== "none") return;
  if (document.getElementById("winner-overlay").style.display !== "none") return;
  if (document.getElementById("settings-overlay").style.display !== "none") return;

  isMouseDragging = true;
  if (document.pointerLockElement !== canvas && canvas.requestPointerLock) {
    try { canvas.requestPointerLock(); } catch (err) {}
  }
  shoot();
});

window.addEventListener("mouseup", () => { isMouseDragging = false; });

window.addEventListener("mousemove", e => {
  if (document.getElementById("lobby").style.display !== "none") return;
  if (document.getElementById("settings-overlay").style.display !== "none") return;
  if (document.pointerLockElement === canvas || isMouseDragging) {
    const sens = gameSettings.sens || 1.0;
    const ySign = gameSettings.invertY ? -1 : 1;
    player.yaw -= e.movementX * 0.0032 * sens;
    player.pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, player.pitch - e.movementY * 0.0028 * sens * ySign));
  }
});

let netTick = 0;
function animate() {
  requestAnimationFrame(animate);

  let kx = 0, kz = 0;
  const sens = gameSettings.sens || 1.0;
  const ySign = gameSettings.invertY ? -1 : 1;
  if (document.getElementById("lobby").style.display === "none" && document.getElementById("settings-overlay").style.display === "none") {
    if (keys["KeyW"]) kz -= 1;
    if (keys["KeyS"]) kz += 1;
    if (keys["KeyA"]) kx -= 1;
    if (keys["KeyD"]) kx += 1;
    if (keys["ArrowLeft"])  player.yaw += 0.045 * sens;
    if (keys["ArrowRight"]) player.yaw -= 0.045 * sens;
    if (keys["ArrowUp"])    player.pitch = Math.min(MAX_PITCH, player.pitch + 0.038 * sens * ySign);
    if (keys["ArrowDown"])  player.pitch = Math.max(-MAX_PITCH, player.pitch - 0.038 * sens * ySign);
  }
  pcMoveVec.x = kx;
  pcMoveVec.z = kz;

  let moveX = touchMoveVec.x + pcMoveVec.x;
  let moveZ = touchMoveVec.z + pcMoveVec.z;
  const len = Math.hypot(moveX, moveZ);
  if (len > 1) { moveX /= len; moveZ /= len; }

  const speed = 0.14;
  const sin = Math.sin(player.yaw);
  const cos = Math.cos(player.yaw);
  player.vel.x = (moveX * cos + moveZ * sin) * speed;
  player.vel.z = (-moveX * sin + moveZ * cos) * speed;
  player.vel.y -= 0.013;

  player.onGround = resolvePlayerCollision(player.pos, player.vel, player.radius, player.height);

  camera.position.set(player.pos.x, player.pos.y + 1.5, player.pos.z);
  camera.rotation.order = "YXZ";
  camera.rotation.y = player.yaw;
  camera.rotation.x = player.pitch;

  netTick++;
  if (isOnline && matchStarted && netTick % 3 === 0) {
    sendNet({ type: "pos", from: myPeerId, x: player.pos.x, y: player.pos.y, z: player.pos.z, yaw: player.yaw });
  }

  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    b.mesh.position.add(b.vel);
    b.life--;

    let hit = checkBulletHitWall(b.mesh.position);

    if (!hit && b.isMine && !isOnline) {
      for (let j = targets.length - 1; j >= 0; j--) {
        if (b.mesh.position.distanceTo(targets.at(j).position) < 0.9) {
          hit = true;
          scene.remove(targets.at(j));
          targets.splice(j, 1);
          player.soloScore++;
          showBanner("センサー反応！ +1pt");
          if (targets.length === 0) spawnSoloTargets();
          break;
        }
      }
    }

    if (!hit && b.isMine && isOnline && matchStarted) {
      for (const [targetId, en] of Object.entries(enemyAvatars)) {
        if (!en.group.visible) continue;
        const eCenter = en.group.position.clone().add(new THREE.Vector3(0, 0.9, 0));
        if (b.mesh.position.distanceTo(eCenter) < 0.75) {
          hit = true;
          const targetName = roomPlayers[targetId]?.name || "研究員";
          if (isHost) {
            if (clientConns[targetId]) clientConns[targetId].send({ type: "hit", dmg: b.dmg, from: myPeerId });
          } else {
            sendNet({ type: "hit", targetId, dmg: b.dmg });
          }
          showBanner(`${targetName} に照射！ シールド -${b.dmg}%`);
          break;
        }
      }
    }

    if (hit || b.life <= 0) {
      scene.remove(b.mesh);
      bullets.splice(i, 1);
    }
  }

  updateAllEnemyTags();
  updateHUD();
  renderer.render(scene, camera);
}

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
