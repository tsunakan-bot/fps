StageManager.register({
  name: "🏛️ 音響力学ドーム",
  skyColor: 0x3b2f23,
  jumpPower: 0.24,
  spawns: [
    new THREE.Vector3(-19, 0.5, -19), new THREE.Vector3(19, 0.5, 19),
    new THREE.Vector3(-19, 0.5, 19), new THREE.Vector3(19, 0.5, -19),
    new THREE.Vector3(-19, 4.5, 0), new THREE.Vector3(19, 4.5, 0)
  ],
  targets: [
    new THREE.Vector3(0, 3.6, 0), new THREE.Vector3(-12, 1, -12),
    new THREE.Vector3(12, 1, 12), new THREE.Vector3(-12, 1, 12),
    new THREE.Vector3(12, 1, -12), new THREE.Vector3(-19, 4.6, 0),
    new THREE.Vector3(19, 4.6, 0), new THREE.Vector3(0, 1, -16)
  ],
  build(scene) {
    addBlock(scene, 0, -0.5, 0, 46, 1, 46, 0xc2b280);
    addBlock(scene, 0, 4.5, -23.5, 48, 10, 1, 0x8b7355);
    addBlock(scene, 0, 4.5,  23.5, 48, 10, 1, 0x8b7355);
    addBlock(scene, -23.5, 4.5, 0, 1, 10, 46, 0x7a6348);
    addBlock(scene,  23.5, 4.5, 0, 1, 10, 46, 0x7a6348);

    addBlock(scene, 0, 1.3, 0, 8.0, 2.6, 8.0, 0xd4af37);
    addRamp(scene, 0, 0, -9.5, 0, 2.6, -3.8, 4.0, 0xe5c158);
    addRamp(scene, 0, 0,  9.5, 0, 2.6,  3.8, 4.0, 0xe5c158);
    addRamp(scene, -9.5, 0, 0, -3.8, 2.6, 0, 4.0, 0xe5c158);
    addRamp(scene,  9.5, 0, 0,  3.8, 2.6, 0, 4.0, 0xe5c158);
    addBlock(scene, 0, 3.7, 0, 2.2, 2.2, 2.2, 0xb8860b);

    const pillars = [
      new THREE.Vector3(-11, 3.25, -11), new THREE.Vector3(11, 3.25, 11),
      new THREE.Vector3(-11, 3.25, 11), new THREE.Vector3(11, 3.25, -11),
      new THREE.Vector3(0, 3.25, -15), new THREE.Vector3(0, 3.25, 15),
      new THREE.Vector3(-15, 3.25, 0), new THREE.Vector3(15, 3.25, 0)
    ];
    pillars.forEach(p => {
      addBlock(scene, p.x, p.y, p.z, 2.4, 6.5, 2.4, 0xede0d4);
    });

    addBlock(scene, -19.5, 3.5, 0, 7, 1, 26, 0xb08968);
    addRamp(scene, -19.5, 0, -19.5, -19.5, 4.0, -12.8, 5.0, 0xddb892);
    addRamp(scene, -19.5, 0,  19.5, -19.5, 4.0,  12.8, 5.0, 0xddb892);

    addBlock(scene, 19.5, 3.5, 0, 7, 1, 26, 0xb08968);
    addRamp(scene, 19.5, 0, -19.5, 19.5, 4.0, -12.8, 5.0, 0xddb892);
    addRamp(scene, 19.5, 0,  19.5, 19.5, 4.0,  12.8, 5.0, 0xddb892);

    addBlock(scene, -16.5, 5.1, -6, 1.0, 2.2, 5.0, 0x9c6644);
    addBlock(scene, -16.5, 5.1,  6, 1.0, 2.2, 5.0, 0x9c6644);
    addBlock(scene,  16.5, 5.1, -6, 1.0, 2.2, 5.0, 0x9c6644);
    addBlock(scene,  16.5, 5.1,  6, 1.0, 2.2, 5.0, 0x9c6644);
  }
});
