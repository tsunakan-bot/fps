StageManager.register({
  name: "🏙️ 迷路市街地",
  skyColor: 0x2c1e16,
  jumpPower: 0.24,
  spawns: [
    new THREE.Vector3(-15, 0.5, -15), new THREE.Vector3(15, 0.5, 15),
    new THREE.Vector3(-15, 0.5, 15), new THREE.Vector3(15, 0.5, -15),
    new THREE.Vector3(0, 0.5, -15), new THREE.Vector3(0, 0.5, 15)
  ],
  targets: [
    new THREE.Vector3(-10, 1, -10), new THREE.Vector3(10, 1, 10),
    new THREE.Vector3(-10, 1, 10), new THREE.Vector3(10, 1, -10),
    new THREE.Vector3(0, 1, 0), new THREE.Vector3(-13, 3.6, 0),
    new THREE.Vector3(13, 3.6, 0), new THREE.Vector3(0, 1, -12)
  ],
  build(scene) {
    addBlock(scene, 0, -0.5, 0, 38, 1, 38, 0x3a3f44);
    addBlock(scene, 0, 3.5, -19.5, 40, 8, 1, 0x5c4738);
    addBlock(scene, 0, 3.5,  19.5, 40, 8, 1, 0x5c4738);
    addBlock(scene, -19.5, 3.5, 0, 1, 8, 38, 0x4f3d30);
    addBlock(scene,  19.5, 3.5, 0, 1, 8, 38, 0x4f3d30);

    addBlock(scene, -10, 2.0, -10, 5.5, 4.0, 5.5, 0xb56576);
    addBlock(scene,  10, 2.0,  10, 5.5, 4.0, 5.5, 0xb56576);
    addBlock(scene, -10, 2.0,  10, 5.5, 4.0, 5.5, 0x6d597a);
    addBlock(scene,  10, 2.0, -10, 5.5, 4.0, 5.5, 0x6d597a);

    addBlock(scene, -4.5, 1.4, -12, 1.4, 2.8, 6.0, 0xe56b6f);
    addBlock(scene,  4.5, 1.4,  12, 1.4, 2.8, 6.0, 0xe56b6f);
    addBlock(scene, -4.5, 1.4,  12, 1.4, 2.8, 6.0, 0xea9ab2);
    addBlock(scene,  4.5, 1.4, -12, 1.4, 2.8, 6.0, 0xea9ab2);

    addBlock(scene, -12, 1.4, -4.5, 6.0, 2.8, 1.4, 0xd4a373);
    addBlock(scene,  12, 1.4,  4.5, 6.0, 2.8, 1.4, 0xd4a373);
    addBlock(scene, -12, 1.4,  4.5, 6.0, 2.8, 1.4, 0xccd5ae);
    addBlock(scene,  12, 1.4, -4.5, 6.0, 2.8, 1.4, 0xccd5ae);

    addBlock(scene, -3.5, 1.2, -3.5, 2.2, 2.4, 2.2, 0xf4a261);
    addBlock(scene,  3.5, 1.2,  3.5, 2.2, 2.4, 2.2, 0xf4a261);
    addBlock(scene, -3.5, 1.2,  3.5, 2.2, 2.4, 2.2, 0x2a9d8f);
    addBlock(scene,  3.5, 1.2, -3.5, 2.2, 2.4, 2.2, 0x2a9d8f);

    addBlock(scene, -14.5, 1.3, 0, 5.0, 2.6, 5.0, 0x457b9d);
    addRamp(scene, -14.5, 0, 7.5, -14.5, 2.6, 2.3, 3.6, 0xf2cc8f);

    addBlock(scene, 14.5, 1.3, 0, 5.0, 2.6, 5.0, 0x457b9d);
    addRamp(scene, 14.5, 0, -7.5, 14.5, 2.6, -2.3, 3.6, 0xf2cc8f);
  }
});
