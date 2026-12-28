/* ================================================================== MATERIALS */
const std=(t,o={})=>new THREE.MeshStandardMaterial(Object.assign({map:t.map,normalMap:t.normalMap,roughnessMap:t.roughnessMap,roughness:1,metalness:0},o));
const M = {
  ground: std(T.asphalt),
  concrete: std(T.concrete),
  cont: T.cont.map(t=>std(t,{metalness:.15})),
  hangar: std(T.hangar,{metalness:.2}),
  frame: std(T.metal,{color:0x2a2c2f,metalness:.5,roughness:.9}),
  wood: std(T.wood),
  barrelRed: std(T.metal,{color:0x9c1a12,metalness:.35,roughness:.75}),
  barrelBlue: std(T.metal,{color:0x1f4468,metalness:.35,roughness:.75}),
  steel: std(T.metal,{color:0x8a8d90,metalness:.9,roughness:.7}),
  lamp: new THREE.MeshStandardMaterial({color:0x222222,emissive:new THREE.Color(1,.75,.4),emissiveIntensity:5}),
  redLamp: new THREE.MeshStandardMaterial({color:0x220000,emissive:new THREE.Color(1,.05,.02),emissiveIntensity:9}),
  paint: new THREE.MeshStandardMaterial({color:0xc9a227,roughness:.8,transparent:true,opacity:.75,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,depthWrite:false}),
  // weapons
  gun: new THREE.MeshStandardMaterial({color:0x2b2e33,metalness:.9,roughness:1,roughnessMap:T.grain.roughnessMap,normalMap:T.grain.normalMap,normalScale:new THREE.Vector2(.35,.35)}),
  poly: new THREE.MeshStandardMaterial({color:0x1b1c1f,roughness:1.25,metalness:.05,roughnessMap:T.grain.roughnessMap,normalMap:T.grain.normalMap,normalScale:new THREE.Vector2(.5,.5)}),
  dark: new THREE.MeshStandardMaterial({color:0x050505,roughness:.9}),
  glove: new THREE.MeshStandardMaterial({color:0x121315,roughness:.88}),
  sleeve: new THREE.MeshStandardMaterial({color:0x2c3022,roughness:.97}),
  gwood: std(T.wood,{color:0x8a6a48,roughness:.7}),
  brass: new THREE.MeshStandardMaterial({color:0xb08a3a,metalness:1,roughness:.3}),
  shellRed: new THREE.MeshStandardMaterial({color:0x8a1410,roughness:.5}),
  lens: new THREE.MeshStandardMaterial({color:0x88aacc,transparent:true,opacity:.14,roughness:.05,metalness:.9,depthWrite:false}),
  dot: new THREE.MeshBasicMaterial({color:new THREE.Color(8,.35,.2)}),
  // drones
  dBody: std(T.metal,{color:0x4b5046,metalness:.55,roughness:.75}),
  dDark: std(T.metal,{color:0x151618,metalness:.4,roughness:.7}),
  dMetal: std(T.metal,{color:0x7a7d80,metalness:.95,roughness:.5}),
  rotor: new THREE.MeshBasicMaterial({color:0x101010,transparent:true,opacity:.2,side:THREE.DoubleSide,depthWrite:false}),
  eyeRed: new THREE.MeshStandardMaterial({color:0x200000,emissive:new THREE.Color(1,.06,.03),emissiveIntensity:10}),
  eyeOrange: new THREE.MeshStandardMaterial({color:0x201000,emissive:new THREE.Color(1,.42,.05),emissiveIntensity:10}),
  eyeSeek: new THREE.MeshStandardMaterial({color:0x200000,emissive:new THREE.Color(1,.03,.02),emissiveIntensity:12}),
  navG: new THREE.MeshBasicMaterial({color:new THREE.Color(.2,5,.5)}),
  navR: new THREE.MeshBasicMaterial({color:new THREE.Color(5,.2,.2)}),
  ammoBox: new THREE.MeshStandardMaterial({color:0x3f4a2c,roughness:.8,metalness:.2}),
  medBox: new THREE.MeshStandardMaterial({color:0xd8d8d2,roughness:.6}),
  glowY: new THREE.MeshBasicMaterial({color:new THREE.Color(5,3.4,.5)}),
  glowG: new THREE.MeshBasicMaterial({color:new THREE.Color(.4,5,.9)}),
  glowB: new THREE.MeshBasicMaterial({color:new THREE.Color(.4,2.6,5)}),
  glowO: new THREE.MeshBasicMaterial({color:new THREE.Color(5,2.2,.3)}),
  adCase: std(T.metal,{color:0xc2561a,metalness:.3,roughness:.7}),
  vest: std(T.metal,{color:0x3b4636,metalness:.3,roughness:.8}),
  beam: new THREE.MeshBasicMaterial({color:new THREE.Color(2.4,1.6,.4),transparent:true,opacity:.16,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),
};
// wet asphalt: puddles driven by world-space noise
for(const k of ['map','normalMap','roughnessMap']) T.asphalt[k].repeat.set(3000/6,3000/6);
M.ground.onBeforeCompile = sh=>{
  sh.uniforms.uWet={value:T.wet};
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWPos;')
    .replace('#include <begin_vertex>','#include <begin_vertex>\nvWPos=(modelMatrix*vec4(position,1.0)).xyz;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWPos;\nuniform sampler2D uWet;')
    .replace('#include <map_fragment>','float wetN=texture2D(uWet,vWPos.xz/58.0).r*0.72+texture2D(uWet,vWPos.xz/15.0+0.37).r*0.28;\nfloat wet=smoothstep(0.575,0.62,wetN);\n#include <map_fragment>\ndiffuseColor.rgb*=mix(1.0,0.5,smoothstep(0.53,0.62,wetN));')
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,0.035,wet);')
    .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(mix(normal,normalize(vNormal),wet*0.97));');
};

