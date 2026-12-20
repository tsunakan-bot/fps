let touchMoveVec = { x: 0, z: 0 };
let leftTouchId = null, leftStart = { x: 0, y: 0 };
let rightTouchId = null, rightPrev = { x: 0, y: 0 };

const leftZone = document.getElementById("left-zone");
const rightZone = document.getElementById("right-zone");
const stickBase = document.getElementById("stick-base");
const stickKnob = document.getElementById("stick-knob");

leftZone.addEventListener("touchstart", e => {
  const t = e.changedTouches[0];
  leftTouchId = t.identifier;
  leftStart = { x: t.clientX, y: t.clientY };
  stickBase.style.display = "block";
  stickBase.style.left = t.clientX + "px";
  stickBase.style.top = t.clientY + "px";
  stickKnob.style.transform = "translate(-50%, -50%)";
});

leftZone.addEventListener("touchmove", e => {
  for (const t of e.changedTouches) {
    if (t.identifier === leftTouchId) {
      const dx = t.clientX - leftStart.x;
      const dy = t.clientY - leftStart.y;
      const dist = Math.min(38, Math.hypot(dx, dy));
      const ang = Math.atan2(dy, dx);
      const kx = Math.cos(ang) * dist;
      const ky = Math.sin(ang) * dist;
      stickKnob.style.transform = `translate(calc(-50% + ${kx}px), calc(-50% + ${ky}px))`;
      touchMoveVec.x = kx / 38;
      touchMoveVec.z = ky / 38;
    }
  }
});

function endLeftTouch(e) {
  for (const t of e.changedTouches) {
    if (t.identifier === leftTouchId) {
      leftTouchId = null;
      touchMoveVec = { x: 0, z: 0 };
      stickBase.style.display = "none";
    }
  }
}
leftZone.addEventListener("touchend", endLeftTouch);
leftZone.addEventListener("touchcancel", endLeftTouch);

rightZone.addEventListener("touchstart", e => {
  const t = e.changedTouches[0];
  rightTouchId = t.identifier;
  rightPrev = { x: t.clientX, y: t.clientY };
});

rightZone.addEventListener("touchmove", e => {
  for (const t of e.changedTouches) {
    if (t.identifier === rightTouchId) {
      const dx = t.clientX - rightPrev.x;
      const dy = t.clientY - rightPrev.y;
      rightPrev = { x: t.clientX, y: t.clientY };
      player.yaw -= dx * 0.0065;
      player.pitch = Math.max(-1.3, Math.min(1.3, player.pitch - dy * 0.0055));
    }
  }
});

rightZone.addEventListener("touchend", e => {
  for (const t of e.changedTouches) {
    if (t.identifier === rightTouchId) rightTouchId = null;
  }
});
