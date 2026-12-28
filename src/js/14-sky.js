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
  amb:'wind',                                                  // ambient sound (see setAmbience in 32-audio.js)
};
let ENV=ENV0;
const sunDir=new V3(0,1,0);
const sky=new Sky();sky.scale.setScalar(450000);sky.frustumCulled=false;scene.add(sky);
const nightMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{uTop:{value:new V3()},uBot:{value:new V3()},uGlow:{value:new V3()},uSun:{value:sunDir},uStars:{value:1}},
  vertexShader:`varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader:`uniform vec3 uTop,uBot,uGlow,uSun;uniform float uStars;varying vec3 vD;
   float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
   void main(){vec3 d=normalize(vD);float y=max(d.y,0.0);vec3 c=mix(uBot,uTop,pow(y,0.45))+uGlow*pow(1.0-y,9.0);
     vec3 g=d*160.0,i=floor(g);float s=h(i);vec3 f=fract(g)-0.5;c+=uStars*step(0.9965,s)*smoothstep(0.35,0.0,length(f))*(0.4+1.6*fract(s*913.0))*smoothstep(0.02,0.25,d.y);
     float m=dot(d,uSun);c+=vec3(3.2,3.4,3.8)*smoothstep(0.99955,0.9997,m)+vec3(0.10,0.12,0.17)*pow(max(m,0.0),60.0);
     gl_FragColor=vec4(c,1.0);}`});
const nightDome=new THREE.Mesh(new THREE.SphereGeometry(20000,32,20),nightMat);nightDome.frustumCulled=false;nightDome.visible=false;scene.add(nightDome);
const FOG=new THREE.Color();scene.fog=new THREE.FogExp2(FOG,.0026);scene.fog.color=FOG; // the constructor copies the colour: share it, so applyEnv changes both

const sun=new THREE.DirectionalLight(0xffffff,6.5);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);sun.shadow.camera.near=10;sun.shadow.camera.far=340;
sun.shadow.bias=-0.0004;sun.shadow.normalBias=0.05;scene.add(sun,sun.target);
const hemi=new THREE.HemisphereLight(0x8fa6d0,0x5a4a3a,.45);scene.add(hemi);
// clouds
const cloudMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uSun:{value:sunDir},uTime:{value:0},uLit:{value:new V3()},uSunL:{value:new V3()},uShade:{value:new V3()},uCov:{value:0}},
  vertexShader:`varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform vec3 uSun;uniform float uTime,uCov;uniform vec3 uLit,uSunL,uShade;varying vec3 vW;
   float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
   float fbm(vec2 p){float a=0.0,m=0.5;for(int i=0;i<6;i++){a+=m*n(p);p=p*2.03+17.0;m*=0.5;}return a;}
   void main(){vec2 p=vW.xz*0.00022+vec2(uTime*0.003,0.0);float f=fbm(p)+0.25*fbm(p*4.0+3.0)-0.12+uCov;
     float cov=smoothstep(0.43,0.62,f);float dens=smoothstep(0.50,0.78,f);
     vec3 dir=normalize(vW-cameraPosition);float s=pow(max(dot(dir,uSun),0.0),5.0);
     vec3 lit=mix(uLit,uSunL,s);vec3 shade=uShade;
     vec3 col=mix(lit,shade,dens*0.75);
     float fade=1.0-smoothstep(5000.0,17000.0,length(vW.xz-cameraPosition.xz));
     gl_FragColor=vec4(col,cov*fade*0.92);}`});
const cloudM=(()=>{const c=new THREE.Mesh(new THREE.PlaneGeometry(40000,40000),cloudMat);c.rotation.x=Math.PI/2;c.position.y=1500;c.frustumCulled=false;scene.add(c);return c;})();


const pmrem=new THREE.PMREMGenerator(renderer);let envRT=null;
function applyEnv(e){ // sky, reflections, sun, fog and weather of a map
  ENV={...ENV0,...e};const E=ENV,rad=THREE.MathUtils.degToRad;
  sunDir.setFromSphericalCoords(1,rad(90-E.el),rad(E.az));
  const u=sky.material.uniforms;u.turbidity.value=E.turb;u.rayleigh.value=E.ray;u.mieCoefficient.value=E.mie;u.mieDirectionalG.value=E.mieG;u.sunPosition.value.copy(sunDir);
  sky.visible=!E.night;nightDome.visible=!!E.night;
  if(E.night){const n=nightMat.uniforms;n.uTop.value.set(...E.night.top);n.uBot.value.set(...E.night.bot);n.uGlow.value.set(...(E.night.glow||[0,0,0]));n.uStars.value=E.night.stars||0;}
  cloudM.visible=E.clouds;{const c=cloudMat.uniforms;c.uLit.value.set(...E.cLit);c.uSunL.value.set(...E.cSun);c.uShade.value.set(...E.cShade);c.uCov.value=E.cCov;}
  FOG.setRGB(...E.fog);scene.fog.density=E.fogD;renderer.toneMappingExposure=E.exp;
  sun.color.setRGB(...E.sunC);sun.intensity=E.sunI;sun.position.copy(sunDir).multiplyScalar(160);
  {const s=78*MAP.b/50,c=sun.shadow.camera;c.left=c.bottom=-s;c.right=c.top=s;c.updateProjectionMatrix();}
  hemi.color.setHex(E.hemi[0]);hemi.groundColor.setHex(E.hemi[1]);hemi.intensity=E.hemi[2];
  const es=new THREE.Scene(),dome=E.night?nightDome:sky; // reflections: photograph the sky
  es.add(dome);const gd=new THREE.Mesh(new THREE.CircleGeometry(4000,32),new THREE.MeshBasicMaterial({color:new THREE.Color(...E.gnd)}));gd.rotation.x=-Math.PI/2;gd.position.y=-4;es.add(gd);
  if(envRT)envRT.dispose();envRT=pmrem.fromScene(es,0,.1,30000);scene.environment=envRT.texture;scene.add(dome);gd.geometry.dispose();gd.material.dispose();
  setWeather(E.weather);setAmbience(E.amb);
}
