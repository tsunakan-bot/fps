StageManager.register({
  name: "🏢 3層立体ラボ",
  skyColor: 0x1b263b,
  jumpPower: 0.24,
  spawns: [
    new THREE.Vector3(-12, 0.5, -12), new THREE.Vector3(12, 0.5, 12),
    new THREE.Vector3(-12, -3.5, 12), new THREE.Vector3(12, -3.5, -12),
    new THREE.Vector3(-11, 4.5, 10), new THREE.Vector3(11, 4.5, -10)
  ],
  targets: [
    new THREE.Vector3(-12, -3, 12), new THREE.Vector3(12, -3, -12), new THREE.Vector3(0, -2.5, 8),
    new THREE.Vector3(-8, 1, 12), new THREE.Vector3(8, 1, -12),
    new THREE.Vector3(-11, 5, -10), new THREE.Vector3(11, 5, 10), new THREE.Vector3(0, 5, 0)
  ],
  build(scene) {
    addBlock(scene, 0, -4.5, 0, 36, 1, 36, 0x3b4252);
    addBlock(scene, 0, 2.5, -18.5, 38, 15, 1, 0x4c566a);
    addBlock(scene, 0, 2.5,  18.5, 38, 15, 1, 0x4c566a);
    addBlock(scene, -18.5, 2.5, 0, 1, 15, 36, 0x434c5e);
    addBlock(scene,  18.5, 2.5, 0, 1, 15, 36, 0x434c5e);

    addBlock(scene, -6, -2.5, -6, 2.5, 3.0, 2.5, 0x5e81ac);
    addBlock(scene,  6, -2.5,  6, 2.5, 3.0, 2.5, 0x5e81ac);
    addBlock(scene, -6, -2.5,  6, 2.5, 3.0, 2.5, 0x5e81ac);
    addBlock(scene,  6, -2.5, -6, 2.5, 3.0, 2.5, 0x5e81ac);
    addBlock(scene,  0, -2.8,  0, 3.5, 2.4, 3.5, 0x81a1c1);
    addBlock(scene,  0, -2.8, -12, 5.0, 2.4, 1.5, 0x88c0d0);
    addBlock(scene,  0, -2.8,  12, 5.0, 2.4, 1.5, 0x88c0d0);
    addBlock(scene, -11, -2.5, -11, 1.5, 3.0, 4.0, 0x5e81ac);
    addBlock(scene,  11, -2.5,  11, 1.5, 3.0, 4.0, 0x5e81ac);

    addBlock(scene, 0, -0.5, -12, 36, 1, 12, 0x5b8c5a);
    addBlock(scene, 0, -0.5,  12, 36, 1, 12, 0x5b8c5a);
    addBlock(scene, 0, -0.5,   0, 24, 1, 12, 0x5b8c5a);

    addRamp(scene, -15, -4, 6.2, -15, 0, -6.2, 6.0, 0xe07a5f);
    addRamp(scene, 15, -4, -6.2, 15, 0, 6.2, 6.0, 0xe07a5f);

    addBlock(scene, -6, 1.2, -11, 2.5, 2.4, 2.5, 0xa3be8c);
    addBlock(scene,  6, 1.2,  11, 2.5, 2.4, 2.5, 0xa3be8c);
    addBlock(scene, -6, 1.2,  11, 2.5, 2.4, 2.5, 0xa3be8c);
    addBlock(scene,  6, 1.2, -11, 2.5, 2.4, 2.5, 0xa3be8c);
    addBlock(scene,  0, 1.1,  -5, 4.5, 2.2, 1.4, 0xb48ead);
    addBlock(scene,  0, 1.1,   5, 4.5, 2.2, 1.4, 0xb48ead);
    addBlock(scene, -7, 1.1,   0, 1.4, 2.2, 4.5, 0xb48ead);
    addBlock(scene,  7, 1.1,   0, 1.4, 2.2, 4.5, 0xb48ead);
    addBlock(scene,  0, 1.4,   0, 2.4, 2.8, 2.4, 0x8fbcbb);

    addBlock(scene, -12, 3.5, 0, 12, 1, 36, 0x8fbcbb);
    addBlock(scene,  12, 3.5, 0, 12, 1, 36, 0x8fbcbb);
    addBlock(scene,   0, 3.5, 0, 12, 1, 24, 0x8fbcbb);

    addRamp(scene, -6.2, 0, -15, 6.2, 4, -15, 6.0, 0xf2cc8f);
    addRamp(scene, 6.2, 0, 15, -6.2, 4, 15, 6.0, 0xf2cc8f);

    addBlock(scene, -5, 5.1, -4, 1.2, 2.2, 6.0, 0x5e81ac);
    addBlock(scene,  5, 5.1,  4, 1.2, 2.2, 6.0, 0x5e81ac);
    addBlock(scene, -11, 5.2, -10, 3.2, 2.4, 2.0, 0x81a1c1);
    addBlock(scene,  11, 5.2,  10, 3.2, 2.4, 2.0, 0x81a1c1);
    addBlock(scene, -11, 5.2,  10, 3.2, 2.4, 2.0, 0x81a1c1);
    addBlock(scene,  11, 5.2, -10, 3.2, 2.4, 2.0, 0x81a1c1);
    addBlock(scene,   0, 5.1,   0, 2.6, 2.2, 2.6, 0xd08770);
  }
});
