const keys = {};
window.addEventListener("keydown", e => {
  keys[e.code] = true;
  if (e.code === "Space") {
    if (player.onGround) { player.vel.y = 0.24; player.onGround = false; }
  }
  if (e.code === "Enter" && document.getElementById("lobby").style.display === "none") {
    shoot();
  }
});
window.addEventListener("keyup", e => { keys[e.code] = false; });

document.getElementById("touch-layer").addEventListener("mousedown", e => {
  if (document.getElementById("lobby").style.display !== "none") return;
  if (document.pointerLockElement !== canvas) {
    if (canvas.requestPointerLock) canvas.requestPointerLock();
  } else if (e.button === 0) {
    shoot();
  }
});

window.addEventListener("mousemove", e => {
  if (document.pointerLockElement === canvas) {
    player.yaw -= e.movementX * 0.0025;
    player.pitch = Math.max(-1.3, Math.min(1.3, player.pitch - e.movementY * 0.0022));
  }
});

setInterval(() => {
  if (document.getElementById("lobby").style.display !== "none") return;
  let kx = 0, kz = 0;
  if (keys["KeyW"]) kz -= 1;
  if (keys["KeyS"]) kz += 1;
  if (keys["KeyA"]) kx -= 1;
  if (keys["KeyD"]) kx += 1;
  if (keys["ArrowLeft"])  player.yaw += 0.04;
  if (keys["ArrowRight"]) player.yaw -= 0.04;
  if (keys["ArrowUp"])    player.pitch = Math.min(1.3, player.pitch + 0.03);
  if (keys["ArrowDown"])  player.pitch = Math.max(-1.3, player.pitch - 0.03);
  moveVec.x = kx;
  moveVec.z = kz;
}, 16);
