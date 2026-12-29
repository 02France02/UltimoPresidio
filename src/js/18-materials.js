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
/* wear(material,{macro,grime,rust,wet}): the static surfaces of the world, so that no tile repeats visibly. In world space (never on things that move):
   macro brightness changes over several metres, grime dirt climbing from the ground and running down, rust patches of rust, wet puddles (ground only).
   They also take the cover of the map (snow, sand: ENV.cover). */
const groundWet={value:.5};
function wear(m,o={}){
  const w=!!o.wet;m.onBeforeCompile=sh=>{
    sh.uniforms.uNz={value:w?nzRT.texture:T.wet};sh.uniforms.uW={value:new THREE.Vector3(o.macro??.3,o.grime??.5,o.rust??0)};sh.uniforms.uWet=groundWet;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP,vWN;').replace('#include <project_vertex>',`#include <project_vertex>
      {vec4 q=vec4(transformed,1.0);vec3 n=objectNormal;
      #ifdef USE_INSTANCING
       q=instanceMatrix*q;n=mat3(instanceMatrix)*n;
      #endif
      vWP=(modelMatrix*q).xyz;vWN=mat3(modelMatrix)*n;}`);
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWP,vWN;uniform sampler2D uNz;uniform vec3 uW;uniform float uWet;')
      .replace('#include <map_fragment>',`#include <map_fragment>
      vec3 wn=normalize(vWN),wa=abs(wn);vec2 bp=wa.y>0.6?vWP.xz:(wa.x>0.6?vWP.zy:vWP.xy)+vWP.zx*0.07;
      vec4 n1=texture2D(uNz,bp*0.031+0.17),n2=texture2D(uNz,bp*0.19+0.41);
      float mac=n1.r*0.6+n2.g*0.4-0.5;diffuseColor.rgb*=1.0+mac*2.4*uW.x;
      float wetK=0.0,rustK=0.0,covK=0.0;
      ${w?`float tr=texture2D(uNz,vec2(bp.x*0.055,bp.y*0.012)).b,oil=smoothstep(0.62,0.74,texture2D(uNz,bp*0.13+0.77).r);
      diffuseColor.rgb*=(1.0-smoothstep(0.5,0.75,tr)*0.28)*(1.0-oil*0.4);
      float pn=textureLod(uNz,bp*0.0172,0.0).r*0.72+textureLod(uNz,bp*0.066+0.37,0.0).g*0.28+(n2.a-0.5)*0.012,pt=mix(0.80,0.42,uWet);
      wetK=smoothstep(pt,pt+max(0.012,fwidth(pn)*1.5),pn);diffuseColor.rgb*=mix(1.0,0.42,smoothstep(pt-0.07,pt+0.02,pn));diffuseColor.rgb*=mix(vec3(1.0),vec3(0.75,0.72,0.66),wetK);`
      :`float run=texture2D(uNz,vec2(bp.x*0.21,bp.y*0.035)).b;
      if(wa.y<0.6){float g=clamp(smoothstep(0.9,0.0,vWP.y+(n2.r-0.5)*1.3)+smoothstep(0.56,0.80,run)*0.55,0.0,1.0)*uW.y;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(0.50,0.44,0.36)+vec3(0.008,0.006,0.004),g);}
      else diffuseColor.rgb*=1.0-uW.y*0.3*smoothstep(0.45,0.65,n2.r);
      if(uW.z>0.0){float q=n1.g*0.45+n2.r*0.33+run*0.22+(n2.a-0.5)*0.05,z=mix(0.75,0.45,uW.z);rustK=smoothstep(z,z+0.03,q);
       diffuseColor.rgb=mix(diffuseColor.rgb*mix(vec3(1.0),vec3(0.75,0.58,0.45),smoothstep(z-0.07,z,q)),mix(vec3(0.070,0.030,0.014),vec3(0.17,0.070,0.028),n2.a),rustK);}`}
      if(uG[6].w>0.0){covK=smoothstep(0.45,0.8,wn.y)*smoothstep(0.0,0.25,uG[6].w*1.25-1.0+n1.r*0.5+n2.g*0.5+0.02);covK=max(covK,(1.0-smoothstep(0.0,0.35,vWP.y+(n2.r-0.5)*0.5))*step(wa.y,0.6)*uG[6].w*0.8);
       diffuseColor.rgb=mix(diffuseColor.rgb,uG[6].rgb*(0.93+(n2.a-0.5)*0.14+(n2.r-0.5)*0.12),covK);}`)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(roughnessFactor,0.95,max(rustK,covK)),0.09,wetK);')
      .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor*=1.0-max(rustK,covK);')
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\nnormal=normalize(mix(normal,normalize(vNormal)${w?'+(viewMatrix*vec4(n2.a-0.5,0.0,n1.a-0.5,0.0)).xyz*0.02':''},max(wetK*0.97,covK*0.7)));`);
  };
  m.customProgramCacheKey=()=>'wear'+w;return m;
}
for(const k of ['map','normalMap','roughnessMap'])T.asphalt[k].repeat.set(3000/4.5,3000/4.5);
wear(M.ground,{macro:.45,wet:true});wear(M.concrete,{macro:.34,grime:.75});wear(M.wood,{macro:.3,grime:.5});M.cont.forEach((m,i)=>wear(m,{macro:.22,grime:.6,rust:[.42,.5,.46,.52][i]}));
wear(M.hangar,{macro:.3,grime:.6,rust:.3});wear(M.barrelRed,{macro:.2,grime:.6,rust:.45});wear(M.barrelBlue,{macro:.2,grime:.6,rust:.4});
