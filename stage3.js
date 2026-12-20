StageManager.register({
  name: "🚀 宇宙ステーション",
  skyColor: 0x050814,
  jumpPower: 0.36,
  spawns: [
    new THREE.Vector3(-18, 0.5, -18), new THREE.Vector3(18, 0.5, 18),
    new THREE.Vector3(-18, 0.5, 18), new THREE.Vector3(18, 0.5, -18),
    new THREE.Vector3(0, 4.5, -17), new THREE.Vector3(0, 4.5, 17)
  ],
  targets: [
    new THREE.Vector3(-14, 1, 0), new THREE.Vector3(14, 1, 0),
    new THREE.Vector3(0, 4.5, -17), new THREE.Vector3(0, 4.5, 17),
    new THREE.Vector3(-14, 7.5, -14), new THREE.Vector3(14, 7.5, 14),
    new THREE.Vector3(0, 1.5, 0), new THREE.Vector3(0, 8.5, 0)
  ],
  build(scene) {
    addBlock(scene, 0, -0.5, 0, 46, 1, 46, 0x1e2738);
    addBlock(scene, 0, 5.5, -23.5, 48, 12, 1, 0x2c3e50);
    addBlock(scene, 0, 5.5,  23.5, 48, 12, 1, 0x2c3e50);
    addBlock(scene, -23.5, 5.5, 0, 1, 12, 46, 0x243342);
    addBlock(scene,  23.5, 5.5, 0, 1, 12, 46, 0x243342);

    addBlock(scene, 0, 1.8, 0, 6.0, 3.6, 6.0, 0x2980b9);
    addBlock(scene, 0, 5.4, 0, 3.6, 3.6, 3.6, 0x00a8ff);
    addBlock(scene, 0, 7.8, 0, 2.0, 1.2, 2.0, 0x00ffff);

    addBlock(scene, 0, 3.1, -17, 18, 1, 6, 0x34495e);
    addRamp(scene, -14, 0, -17, -8.8, 3.6, -17, 4.0, 0x00d2d3);
    addRamp(scene,  14, 0, -17,  8.8, 3.6, -17, 4.0, 0x00d2d3);

    addBlock(scene, 0, 3.1, 17, 18, 1, 6, 0x34495e);
    addRamp(scene, -14, 0, 17, -8.8, 3.6, 17, 4.0, 0x00d2d3);
    addRamp(scene,  14, 0, 17,  8.8, 3.6, 17, 4.0, 0x00d2d3);

    addBlock(scene, -15, 6.2, -15, 6.0, 0.8, 6.0, 0x5f27cd);
    addBlock(scene,  15, 6.2,  15, 6.0, 0.8, 6.0, 0x5f27cd);
    addBlock(scene, -15, 6.2,  15, 6.0, 0.8, 6.0, 0x5f27cd);
    addBlock(scene,  15, 6.2, -15, 6.0, 0.8, 6.0, 0x5f27cd);

    addBlock(scene, -12, 1.3, 0, 2.5, 2.6, 7.0, 0x576574);
    addBlock(scene,  12, 1.3, 0, 2.5, 2.6, 7.0, 0x576574);
    addBlock(scene, -6, 1.2, -8, 2.6, 2.4, 2.6, 0x48dbfb);
    addBlock(scene,  6, 1.2,  8, 2.6, 2.4, 2.6, 0x48dbfb);
    addBlock(scene, -6, 1.2,  8, 2.6, 2.4, 2.6, 0x48dbfb);
    addBlock(scene,  6, 1.2, -8, 2.6, 2.4, 2.6, 0x48dbfb);
  }
});
