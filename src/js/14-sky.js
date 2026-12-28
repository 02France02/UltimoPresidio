/* ================================================================== SKY + LIGHT */
const sunDir = new V3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(90-17), THREE.MathUtils.degToRad(218));
const sky = new Sky(); sky.scale.setScalar(450000);
{ const u=sky.material.uniforms; u.turbidity.value=5; u.rayleigh.value=2.0; u.mieCoefficient.value=0.0035; u.mieDirectionalG.value=0.84; u.sunPosition.value.copy(sunDir); }
{ // environment map from the sky (image based lighting)
  const envScene = new THREE.Scene(); envScene.add(sky);
  const gd = new THREE.Mesh(new THREE.CircleGeometry(4000,32), new THREE.MeshBasicMaterial({color:new THREE.Color(0.11,0.09,0.075)}));
  gd.rotation.x=-Math.PI/2; gd.position.y=-4; envScene.add(gd);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(envScene,0,0.1,6000).texture;
  pm.dispose(); scene.add(sky);
}
const FOG = new THREE.Color(0.50,0.49,0.52);
scene.fog = new THREE.FogExp2(FOG, 0.0026);

const sun = new THREE.DirectionalLight(new THREE.Color(1.0,0.76,0.52), 6.5);
sun.position.copy(sunDir).multiplyScalar(160);
sun.castShadow = true;
sun.shadow.mapSize.set(4096,4096);
{ const c=sun.shadow.camera; c.left=-78;c.right=78;c.top=78;c.bottom=-78;c.near=10;c.far=340; }
sun.shadow.bias=-0.0004; sun.shadow.normalBias=0.05;
scene.add(sun, sun.target);
scene.add(new THREE.HemisphereLight(0x8fa6d0, 0x5a4a3a, 0.45));

