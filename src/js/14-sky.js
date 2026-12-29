/* ================================================================== SKY + LIGHT (every map has its own `env`) */
const ENV0={ // defaults = the sunset of the depot; a map overrides only what it needs
  el:17,az:218,                                                // sun (or moon) elevation / azimuth in degrees
  turb:5,ray:2,mie:.0035,mieG:.84,                             // Sky shader (day)
  sunC:[1,.76,.52],sunI:6.5,hemi:[0x8fa6d0,0x5a4a3a,.45],
  fog:[.50,.49,.52],fogD:.0026,exp:.62,envI:1,
  gnd:[.11,.09,.075],                                          // colour of the ground seen by the reflections
  clouds:true,cLit:[1.05,.78,.60],cSun:[2.4,1.5,.85],cShade:[.36,.33,.40],cCov:0,
  night:null,                                                  // {top:[r,g,b],bot:[r,g,b],glow:[r,g,b],stars:0-1}: gradient dome instead of the day sky
  weather:null,                                                // null | 'rain' | 'snow' | 'dust' (see WEATHER in 28-weather.js)
  grade:{lift:0,gamma:1,gain:1,sat:1.05,temp:0,con:1.06},           // final look, merged with the map's: lift/gamma/gain are numbers or [r,g,b]; temp -1 cold .. 1 warm; con contrast
  skyI:1,skySat:1,                                             // brightness and saturation of the day sky (seen and reflected)
  fogSun:null,fogSunK:.75,fogH:.012,                           // fog towards the sun: colour (null = from sunC), amount; how fast it thins with height (1/m)
  rays:.5,                                                     // sun shafts (high and ultra on PC)
  wet:.5,                                                      // puddles on M.ground: 0 none .. 1 flooded
  cover:null,                                                  // {c:[r,g,b],k:0-1}: snow or sand lying on everything that looks up (materials made with wear())
  amb:'wind',                                                  // ambient sound (see setAmbience in 32-audio.js)
};
let ENV=ENV0;
const sunDir=new V3(0,1,0);
const sky=new Sky();sky.material.uniforms.uG={value:GR};sky.material.uniforms.uSkyI={value:new THREE.Vector2(1,1)};
sky.material.fragmentShader='uniform vec2 uSkyI;\n'+sky.material.fragmentShader.replace('gl_FragColor = vec4( retColor, 1.0 );','retColor=min(retColor,vec3(40.0))*uSkyI.x;gl_FragColor=vec4(max(mix(vec3(dot(retColor,vec3(0.3,0.6,0.1))),retColor,uSkyI.y),0.0),1.0);');
sky.scale.setScalar(450000);sky.frustumCulled=false;scene.add(sky);
const nightMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{uG:{value:GR},uTop:{value:new V3()},uBot:{value:new V3()},uGlow:{value:new V3()},uSun:{value:sunDir},uStars:{value:1}},
  vertexShader:`varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader:`uniform vec3 uTop,uBot,uGlow,uSun;uniform float uStars;varying vec3 vD;
   float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
   void main(){vec3 d=normalize(vD);float y=max(d.y,0.0);vec3 c=mix(uBot,uTop,pow(y,0.45))+uGlow*pow(1.0-y,9.0);
     vec3 g=d*160.0,i=floor(g);float s=h(i);vec3 f=fract(g)-0.5;c+=uStars*step(0.9965,s)*smoothstep(0.35,0.0,length(f))*(0.4+1.6*fract(s*913.0))*smoothstep(0.02,0.25,d.y);
     float m=dot(d,uSun);c+=vec3(3.2,3.4,3.8)*smoothstep(0.99955,0.9997,m)+vec3(0.10,0.12,0.17)*pow(max(m,0.0),60.0);
     gl_FragColor=vec4(c,1.0);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
     }`});
const nightDome=new THREE.Mesh(new THREE.SphereGeometry(20000,32,20),nightMat);nightDome.frustumCulled=false;nightDome.visible=false;scene.add(nightDome);
const FOG=new THREE.Color();scene.fog=new THREE.FogExp2(FOG,.0026);scene.fog.color=FOG; // the constructor copies the colour: share it, so applyEnv changes both
// Two shadow maps: `sun` covers the surroundings of the player every frame, `sunFar` the whole arena and is redrawn now and then (it gives no light of its own: see 12-renderer)
const SUN_R=TOUCH?20:27,sun=new THREE.DirectionalLight(0xffffff,6.5),sunFar=new THREE.DirectionalLight(0xffffff,1e-6);
for(const l of [sun,sunFar]){l.castShadow=true;l.shadow.camera.near=10;l.shadow.camera.far=340;scene.add(l,l.target);}
{const c=sun.shadow.camera;c.left=c.bottom=-SUN_R;c.right=c.top=SUN_R;}
sun.shadow.bias=-.00004;sun.shadow.normalBias=.03;sunFar.shadow.bias=-.0001;sunFar.shadow.normalBias=.12;sunFar.shadow.autoUpdate=false;
const _sr=new V3(),_su=new V3(),_sc=new V3();let sunFarN=0;
// far map: only what stands still, redrawn when it changes (sunFarN=0) or every now and then. By the time it is drawn the list of the visible objects is ready: enemies can be hidden from it
// The near map leaves out those too far to be noticed (each one is dozens of pieces).
const farOff=[],shM=sun.shadow.updateMatrices;
[[sun,TOUCH?22:32],[sunFar,0]].forEach(([s,r])=>{s.shadow.updateMatrices=function(l){for(const k of [npcs,drones])for(const u of k)if(u.obj.visible&&u.obj.position.distanceToSquared(eyeW)>=r*r){u.obj.visible=false;farOff.push(u.obj);}if(!r)for(const p of pickups)if(p.g.visible){p.g.visible=false;farOff.push(p.g);}for(const m of shadowOnly){m.visible=true;if(m.userData.sync)m.userData.sync();}shM.call(this,l);};});
scene.onAfterRender=()=>{for(const o of farOff)o.visible=true;farOff.length=0;for(const m of shadowOnly)m.visible=false;};
let shF=false;
function sunFollow(){
  const S=sun.shadow,lite=TOUCH||VR.on,near=!lite||!S.map||(shF=!shF);S.autoUpdate=!lite; // phones and headset: the near map every other frame, the far one in the frames between
  if(--sunFarN<=0&&(!lite||!near||!sunFar.shadow.map)){sunFarN=90;sunFar.shadow.needsUpdate=true;}
  if(!near)return;S.needsUpdate=true; // the near map moves in whole texels, so the edges of the shadows do not crawl
  camera.getWorldPosition(_sc);camera.getWorldDirection(_sr);_sc.addScaledVector(_sr,SUN_R*.6);_sc.y=Math.max(0,_sc.y*.5);
  _sr.set(sunDir.z,0,-sunDir.x).normalize();_su.crossVectors(sunDir,_sr);
  const t=2*SUN_R/sun.shadow.mapSize.x,a=_sc.dot(_sr),b=_sc.dot(_su);
  _sc.addScaledVector(_sr,Math.round(a/t)*t-a).addScaledVector(_su,Math.round(b/t)*t-b);
  sun.target.position.copy(_sc);sun.position.copy(_sc).addScaledVector(sunDir,160);
}
const hemi=new THREE.HemisphereLight(0x8fa6d0,0x5a4a3a,.45);scene.add(hemi);
// clouds
const cloudMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uG:{value:GR},uNz:{value:null},uSun:{value:sunDir},uTime:{value:0},uLit:{value:new V3()},uSunL:{value:new V3()},uShade:{value:new V3()},uCov:{value:0}},
  vertexShader:`varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform vec3 uSun;uniform float uTime,uCov;uniform vec3 uLit,uSunL,uShade;uniform sampler2D uNz;varying vec3 vW;
   void main(){vec2 p=vW.xz*0.000052+vec2(uTime*0.0007,0.0);float f=texture2D(uNz,p).r*0.62+texture2D(uNz,p*2.7+0.31).g*0.27+texture2D(uNz,p*9.1+0.7).r*0.13+uCov;
     float cov=smoothstep(0.47,0.64,f);if(cov<0.004)discard;float dens=smoothstep(0.52,0.76,f);
     float e=texture2D(uNz,p+uSun.xz*0.012).r*0.62+texture2D(uNz,p*2.7+0.31+uSun.xz*0.03).g*0.27-f+uCov+0.065; // thinner towards the sun = lit edge
     vec3 dir=normalize(vW-cameraPosition);float s=pow(max(dot(dir,uSun),0.0),5.0);
     vec3 col=mix(mix(uLit,uSunL,s),uShade,clamp(dens*0.7+e*3.0,0.0,1.0));
     float fade=1.0-smoothstep(5000.0,17000.0,length(vW.xz-cameraPosition.xz));
     gl_FragColor=vec4(col,cov*fade*0.92);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
     }`});
const cloudM=(()=>{const c=new THREE.Mesh(new THREE.PlaneGeometry(40000,40000),cloudMat);c.rotation.x=Math.PI/2;c.position.y=1500;c.frustumCulled=false;scene.add(c);return c;})();


function setGrade(E){ // fills GR (see 12-renderer); the fog colour is refreshed every frame because the weather can change it
  const g={...ENV0.grade,...E.grade},v=x=>Array.isArray(x)?x:[x,x,x],G=v(g.gain),L=v(g.lift),Y=v(g.gamma),F=E.fogSun||E.sunC.map((c,i)=>c*(E.night?.1:.95)+E.fog[i]*.35),t=g.temp*.12;
  GR.set([G[0]*(1+t)-1,G[1]-1,G[2]*(1-t)-1,g.sat-1, L[0],L[1],L[2],g.con-1, 1/Y[0]-1,1/Y[1]-1,1/Y[2]-1,0, ...E.fog,E.fogH, sunDir.x,sunDir.y,sunDir.z,E.fogSunK, F[0],F[1],F[2],E.envI-1, ...(E.cover?[...E.cover.c,E.cover.k]:[0,0,0,0])]);
}
const pmrem=new THREE.PMREMGenerator(renderer);let envRT=null;
const vmFill={value:new THREE.Color()}; // least light on the weapon in hand (39-weapon-kit.js): colour of the sky and of the haze of the map
function applyEnv(e){ // sky, reflections, sun, fog and weather of a map
  ENV={...ENV0,...e};const E=ENV,rad=THREE.MathUtils.degToRad;
  sunDir.setFromSphericalCoords(1,rad(90-E.el),rad(E.az));
  const u=sky.material.uniforms;u.turbidity.value=E.turb;u.rayleigh.value=E.ray;u.mieCoefficient.value=E.mie;u.mieDirectionalG.value=E.mieG;u.sunPosition.value.copy(sunDir);
  sky.visible=!E.night;nightDome.visible=!!E.night;
  if(E.night){const n=nightMat.uniforms;n.uTop.value.set(...E.night.top);n.uBot.value.set(...E.night.bot);n.uGlow.value.set(...(E.night.glow||[0,0,0]));n.uStars.value=E.night.stars||0;}
  cloudM.visible=E.clouds;{const c=cloudMat.uniforms;c.uLit.value.set(...E.cLit);c.uSunL.value.set(...E.cSun);c.uShade.value.set(...E.cShade);c.uCov.value=E.cCov;}
  FOG.setRGB(...E.fog);scene.fog.density=E.fogD;renderer.toneMappingExposure=E.exp;sky.material.uniforms.uSkyI.value.set(E.skyI,E.skySat);
  sun.color.setRGB(...E.sunC);sun.intensity=E.sunI;sunFar.position.copy(sunDir).multiplyScalar(160);sunFarN=0;setGrade(E);
  {const s=78*MAP.b/50,c=sunFar.shadow.camera;c.left=c.bottom=-s;c.right=c.top=s;c.updateProjectionMatrix();}
  hemi.color.setHex(E.hemi[0]);hemi.groundColor.setHex(E.hemi[1]);hemi.intensity=E.hemi[2];
  envPhoto();
  {const c=vmFill.value.copy(hemi.color).lerp(FOG,.4),m=Math.max(c.r,c.g,c.b,.001);c.multiplyScalar(1/m).lerp(new THREE.Color(1,1,1),.55).multiplyScalar(1.5/E.exp);}
  groundWet.value=E.wet;clearFires();
  setWeather(E.weather);setAmbience(E.amb);
}
function envPhoto(){const E=ENV; // reflections: photograph the sky (also when the graphics context comes back)
  const es=new THREE.Scene(),dome=E.night?nightDome:sky;
  es.add(dome);const gd=new THREE.Mesh(new THREE.CircleGeometry(4000,32),new THREE.MeshBasicMaterial({color:new THREE.Color(...E.gnd)}));gd.rotation.x=-Math.PI/2;gd.position.y=-4;es.add(gd);
  if(envRT)envRT.dispose();envRT=offXR(()=>pmrem.fromScene(es,0,.1,30000));scene.environment=envRT.texture;scene.add(dome);gd.geometry.dispose();gd.material.dispose();
}
