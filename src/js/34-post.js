/* ================================================================== POST */
/* Two ways to draw a frame (composer.render()):
   - post: scene in a high-range buffer -> occlusion, glow, sun shafts -> one final pass (sharpness, glow, tone, grading, vignette, damage, grain);
   - direct (phones on media/bassa, PC on bassa): straight on the multisampled canvas, tone and grading inside the materials (as in VR), then one transparent layer for vignette and damage. */
const half=o=>new THREE.WebGLRenderTarget(4,4,Object.assign({type:THREE.HalfFloatType,depthBuffer:false},o||{}));
const byteRT=()=>new THREE.WebGLRenderTarget(4,4,{depthBuffer:false});
const sceneRT=half({depthBuffer:true,samples:4});sceneRT.depthTexture=new THREE.DepthTexture(4,4,THREE.UnsignedIntType);
const aoRT=byteRT(),aoRT2=byteRT(),rayRT=byteRT(),ldrRT=byteRT(),mips=[half(),half(),half(),half(),half()];
const uT=()=>({value:null}),DEPTH=`uniform sampler2D tDepth;uniform mat4 uPI;uniform vec2 uPx;
  vec3 vp(vec2 u){float d=textureLod(tDepth,u,0.0).r;vec4 q=uPI*vec4(u*2.0-1.0,d*2.0-1.0,1.0);return q.xyz/q.w;}
  float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(0.06711056,0.00583715))));}\n`;
// ambient occlusion at half resolution: 12 points on a spiral around the pixel, normal from the depth
const aoMat=fsMat({tDepth:{value:sceneRT.depthTexture},uPI:{value:new THREE.Matrix4()},uPx:{value:new THREE.Vector2()},uR:{value:1}},DEPTH+`uniform float uR;
  void main(){vec3 p=vp(vUv);if(p.z<-70.0){gl_FragColor=vec4(1.0);return;}
   vec3 r=vp(vUv+vec2(uPx.x,0.0))-p,l=p-vp(vUv-vec2(uPx.x,0.0)),u=vp(vUv+vec2(0.0,uPx.y))-p,d=p-vp(vUv-vec2(0.0,uPx.y));
   vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(u.z)<abs(d.z)?u:d));
   float a=ign(gl_FragCoord.xy)*6.2832,rad=p.z>-1.6?0.12:0.95,k=clamp(rad*uR/-p.z,0.004,0.16),o=0.0;
   for(int i=0;i<12;i++){float f=(float(i)+0.5)/12.0,t=a+float(i)*2.4;vec2 q=vUv+vec2(cos(t),sin(t)*uPx.y/uPx.x)*k*sqrt(f)*sqrt(f);
    vec3 v=vp(q)-p;float vv=dot(v,v);o+=max(0.0,dot(v,n)-0.012+p.z*0.0009)/(vv+0.012)*max(0.0,1.0-vv/(rad*rad))*rad;}
   gl_FragColor=vec4(mix(clamp(1.0-o*0.155,0.0,1.0),1.0,smoothstep(-40.0,-70.0,p.z)),fract(-p.z*0.25),-p.z/80.0,1.0);}`);
const aoBlur=fsMat({t:uT(),uD:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 uD;
  void main(){vec4 c=texture2D(t,vUv);float s=c.r,w=1.0;for(int i=-3;i<=3;i++){if(i==0)continue;vec4 q=texture2D(t,vUv+uD*float(i));float k=max(0.0,1.0-abs(q.b-c.b)*90.0/(0.35+c.b*4.0));s+=q.r*k;w+=k;}gl_FragColor=vec4(s/w,c.gba);}`);
// glow: progressive reductions and enlargements (13 and 9 samples), only what is brighter than uTh after exposure
const downMat=fsMat({t:uT(),uPx:{value:new THREE.Vector2()},uTh:{value:0},uE:{value:1}},`uniform sampler2D t;uniform vec2 uPx;uniform float uTh,uE;
  vec3 s(float x,float y){vec3 c=min(texture2D(t,vUv+vec2(x,y)*uPx).rgb,vec3(60.0));if(uTh>0.0){float l=max(c.r,max(c.g,c.b))*uE;c*=max(0.0,l-uTh)/max(l,0.001);c/=1.0+dot(c,vec3(0.06));}return c;}
  void main(){vec3 a=s(-1.0,-1.0)+s(1.0,-1.0)+s(-1.0,1.0)+s(1.0,1.0),b=s(-2.0,-2.0)+s(2.0,-2.0)+s(-2.0,2.0)+s(2.0,2.0),c=s(0.0,-2.0)+s(-2.0,0.0)+s(2.0,0.0)+s(0.0,2.0);
   gl_FragColor=vec4(a*0.125+b*0.03125+c*0.0625+s(0.0,0.0)*0.125,1.0);}`);
const upMat=fsMat({t:uT(),uPx:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 uPx;vec3 s(float x,float y){return texture2D(t,vUv+vec2(x,y)*uPx).rgb;}
  void main(){gl_FragColor=vec4((s(-1.0,-1.0)+s(1.0,-1.0)+s(-1.0,1.0)+s(1.0,1.0)+2.0*(s(0.0,-1.0)+s(-1.0,0.0)+s(1.0,0.0)+s(0.0,1.0))+4.0*s(0.0,0.0))/16.0,1.0);}`,{blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,transparent:true});
// sun shafts at quarter resolution: how much open sky lies between the pixel and the sun
const rayMat=fsMat({tDepth:{value:sceneRT.depthTexture},uSun:{value:new THREE.Vector2()},uAsp:{value:1}},`uniform sampler2D tDepth;uniform vec2 uSun;uniform float uAsp;
  void main(){vec2 d=uSun-vUv;float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715)))),s=0.0;
   for(int i=0;i<20;i++){vec2 u=vUv+d*(float(i)+n)/20.0*0.92,e=(u-uSun)*vec2(uAsp,1.0);if(u.x>0.0&&u.x<1.0&&u.y>0.0&&u.y<1.0)s+=step(0.9999995,textureLod(tDepth,u,0.0).r)*exp(-dot(e,e)*9.0);}
   gl_FragColor=vec4(vec3(s/20.0*exp(-dot(d*vec2(uAsp,1.0),d*vec2(uAsp,1.0))*1.3)),1.0);}`);
const OVL=`vec3 ovl(vec3 c,float r,float dm){c*=1.0-smoothstep(0.32,0.98,r)*0.42;return mix(c,vec3(0.50,0.02,0.0),smoothstep(0.18,0.72,r)*clamp(dm,0.0,1.0)*0.75);}\n`;
const shocks=[0,1].map(()=>({p:new V3(),t:9,k:0})); // air blown by the last explosions: bends the image (x,y on screen, radius, strength)
const fx=fsMat({tDiffuse:{value:sceneRT.texture},tBloom:{value:mips[0].texture},tAO:{value:aoRT.texture},tRay:{value:rayRT.texture},uG:{value:GR},toneMappingExposure:{value:1},uPx:{value:new THREE.Vector2()},uAsp:{value:1},
  uTime:{value:0},uDamage:{value:0},uLow:{value:0},uBloom:{value:0},uAO:{value:0},uRay:{value:new V3()},uSharp:{value:0},uAds:{value:0},uShk:{value:[new THREE.Vector4(),new THREE.Vector4()]}},
  `#include <tonemapping_pars_fragment>
   uniform sampler2D tDiffuse,tBloom,tAO,tRay;uniform vec2 uPx;uniform vec3 uRay;uniform vec4 uShk[2];uniform float uAsp,uTime,uDamage,uLow,uBloom,uAO,uSharp,uAds;
   ${OVL}
   vec3 T(vec2 u){return min(textureLod(tDiffuse,u,0.0).rgb,vec3(80.0));}
   void main(){vec2 u=vUv,c=u-0.5;float r=length(c);
     for(int i=0;i<2;i++)if(uShk[i].w!=0.0){vec2 d=(u-uShk[i].xy)*vec2(uAsp,1.0);float l=length(d),e=(l-uShk[i].z)/(0.06+uShk[i].z*0.25);u-=d/max(l,0.001)*uShk[i].w*exp(-e*e*4.0)/vec2(uAsp,1.0);}
     vec3 col=T(u);
     if(uDamage>0.02){vec2 k=c*uDamage*0.006;col.r=T(u+k).r;col.b=T(u-k).b;}
     vec3 n=T(u+vec2(uPx.x,0.0))+T(u-vec2(uPx.x,0.0))+T(u+vec2(0.0,uPx.y))+T(u-vec2(0.0,uPx.y));
     float bl=uAds*smoothstep(0.30,0.72,length(c*vec2(1.2,1.0)));
     if(bl>0.01){vec3 s=n;for(int i=0;i<8;i++){float a=float(i)*0.7854+0.3;s+=T(u+vec2(cos(a),sin(a))*uPx*bl*(i%2==0?5.0:3.2))*1.5;}col=mix(col,s/16.0,min(1.0,bl*2.0));}
     else{vec3 d=col-n*0.25;col=max(col+clamp(d*uSharp,-0.12*(col+0.05),0.12*(col+0.05)),0.0);}
     if(uAO>0.0){float a=mix(1.0,texture2D(tAO,u).r,uAO);col*=mix(vec3(a),vec3(1.0),smoothstep(2.0,6.0,max(col.r,col.g)))*mix(vec3(1.0),vec3(1.04,1.0,0.96),1.0-a);}
     if(uBloom>0.0)col+=texture2D(tBloom,u).rgb*uBloom;
     if(uRay.x>0.0){vec2 k=uPx*7.0;col+=(texture2D(tRay,u).r*2.0+texture2D(tRay,u+k).r+texture2D(tRay,u-k).r+texture2D(tRay,u+vec2(k.x,-k.y)).r+texture2D(tRay,u+vec2(-k.x,k.y)).r+texture2D(tRay,u+vec2(k.x*2.0,0.0)).r+texture2D(tRay,u-vec2(k.x*2.0,0.0)).r)*0.125*uRay;}
     col=CustomToneMapping(col);
     col=mix(col*12.92,1.055*pow(max(col,1e-5),vec3(0.41667))-0.055,step(0.0031308,col));
     col=ovl(col,r,uDamage+uLow);
     col+=(fract(sin(dot(gl_FragCoord.xy+fract(uTime)*61.0,vec2(12.9898,78.233)))*43758.5453)-0.5)*0.016;
     gl_FragColor=vec4(col,1.0);}`);
fx.uniforms.uG.value=GR;
const ovlMat=fsMat({uDamage:fx.uniforms.uDamage,uLow:fx.uniforms.uLow},`uniform float uDamage,uLow;void main(){float r=length(vUv-0.5),v=smoothstep(0.32,0.98,r)*0.42,k=smoothstep(0.18,0.72,r)*clamp(uDamage+uLow,0.0,1.0)*0.75;
   gl_FragColor=vec4(vec3(0.50,0.02,0.0)*k,1.0-(1.0-v)*(1.0-k));}`,{transparent:true,premultipliedAlpha:true});
const fxaaMat=fsMat(THREE.UniformsUtils.clone(FXAAShader.uniforms),FXAAShader.fragmentShader.replace('varying vec2 vUv;','')); // smooths the jagged edges on phones with `alta` (runs on the final image)
const dpr=devicePixelRatio||1;
// pr pixels per CSS pixel, sh side of the two shadow maps, ms samples of the scene buffer, post see above, ao/rays/bloom extras of the final pass
const QUAL=TOUCH?{alta:{pr:Math.min(dpr,2),sh:2048,ms:0,post:true,bloom:.5,aa:true},media:{pr:Math.min(dpr,1.6),sh:1536},bassa:{pr:Math.min(dpr,1.1),sh:1024},vr:{pr:1,sh:2048}}
:{ultra:{pr:Math.min(dpr,2),sh:3072,ms:4,post:true,bloom:.6,ao:1,rays:true},alta:{pr:Math.min(dpr,1.5),sh:2048,ms:4,post:true,bloom:.6,ao:.9,rays:true},media:{pr:1,sh:2048,ms:2,post:true,bloom:.6},bassa:{pr:Math.min(dpr,.8),sh:1024},vr:{pr:1,sh:2048}};
if(TOUCH)$('quality').querySelector('[value=ultra]').remove();
let Q=QUAL.alta,curPR=1,resK=1; // resK: automatic resolution (see autoRes)
function applyQuality(q){Q=QUAL[q]||QUAL.alta;curPR=Q.pr;resK=1;autoT=0;
  for(const [l,n] of [[sun,Q.sh],[sunFar,Q.sh]])if(l.shadow.mapSize.x!==n){l.shadow.mapSize.set(n,n);if(l.shadow.map){l.shadow.map.dispose();l.shadow.map=null;}}
  sunFarN=0;if(sceneRT.samples!==(Q.ms||0)){sceneRT.samples=Q.ms||0;sceneRT.dispose();}
  resize();if(window.__booted&&!VR.on)warm();}
function resize(){if(renderer.xr.isPresenting)return;const w=innerWidth,h=innerHeight,k=Q.post?1:resK;renderer.setPixelRatio(curPR*k);renderer.setSize(w,h,false);
  if(Q.post){const W=Math.max(8,Math.round(w*curPR*resK)),H=Math.max(8,Math.round(h*curPR*resK)),s=(t,d)=>t.setSize(Math.max(2,W/d|0),Math.max(2,H/d|0));
    s(sceneRT,1);if(Q.ao){s(aoRT,2);s(aoRT2,2);}if(Q.rays)s(rayRT,4);if(Q.bloom)mips.forEach((t,i)=>s(t,2<<i));if(Q.aa)ldrRT.setSize(Math.round(w*curPR),Math.round(h*curPR));}
  else for(const t of [sceneRT,aoRT,aoRT2,rayRT,ldrRT,...mips])t.setSize(4,4); // give the memory back
  camera.aspect=w/h;camera.updateProjectionMatrix();}
addEventListener('resize',resize);
const _pr=new V3(),px=(m,t,k=1)=>m.uniforms.uPx.value.set(k/t.width,k/t.height);
function preFrame(){sunFollow();GR[12]=scene.fog.color.r;GR[13]=scene.fog.color.g;GR[14]=scene.fog.color.b;fxFog.value=scene.fog.density;} // also in VR
const composer={render(){
  preFrame();
  if(!Q.post){renderer.setRenderTarget(null);renderer.render(scene,camera);const a=renderer.autoClear;renderer.autoClear=false;fsDraw(ovlMat);renderer.autoClear=a;return;}
  const u=fx.uniforms;renderer.setRenderTarget(sceneRT);renderer.render(scene,camera);const S=sceneRT;
  u.uAO.value=Q.ao||0;u.uBloom.value=(Q.bloom||0)*.55;u.toneMappingExposure.value=renderer.toneMappingExposure;
  if(Q.ao){const a=aoMat.uniforms;a.uPI.value.copy(camera.projectionMatrixInverse);a.uR.value=camera.projectionMatrix.elements[0]*.5;px(aoMat,aoRT);fsDraw(aoMat,aoRT);
    const b=aoBlur.uniforms;b.t.value=aoRT.texture;b.uD.value.set(1/aoRT.width,0);fsDraw(aoBlur,aoRT2);b.t.value=aoRT2.texture;b.uD.value.set(0,1/aoRT.height);fsDraw(aoBlur,aoRT);}
  if(Q.bloom){const d=downMat.uniforms;d.uE.value=renderer.toneMappingExposure;let s=S;
    for(let i=0;i<5;i++){d.t.value=s.texture;d.uTh.value=i?0:1.05;px(downMat,s);fsDraw(downMat,mips[i]);s=mips[i];}
    const ac=renderer.autoClear;renderer.autoClear=false;for(let i=3;i>=0;i--){upMat.uniforms.t.value=mips[i+1].texture;px(upMat,mips[i+1]);fsDraw(upMat,mips[i]);}renderer.autoClear=ac;}
  u.uRay.value.set(0,0,0);
  if(Q.rays&&ENV.rays){camera.getWorldDirection(_pr);const f=_pr.dot(sunDir);if(f>.1){camera.getWorldPosition(_pr).addScaledVector(sunDir,1000).project(camera);
    if(Math.abs(_pr.x)<1.7&&Math.abs(_pr.y)<1.9){rayMat.uniforms.uSun.value.set(_pr.x*.5+.5,_pr.y*.5+.5);rayMat.uniforms.uAsp.value=camera.aspect;fsDraw(rayMat,rayRT);
      const k=ENV.rays*Math.min(1,sun.intensity/7)*smooth(.1,.5,f)*smooth(1.7,1.1,Math.abs(_pr.x));u.uRay.value.set(sun.color.r*k,sun.color.g*k,sun.color.b*k);}}}
  px(fx,S);u.uAsp.value=camera.aspect;u.uSharp.value=Q.aa?.3:.55+(1-resK)*1.2;u.uAds.value=game.state==='playing'&&Q.ms?adsT:0;
  for(let i=0;i<2;i++){const s=shocks[i],v=u.uShk.value[i];v.w=0;if(s.t>.45||!Q.ms)continue;_pr.copy(s.p).project(camera);if(_pr.z>1)continue;const d=s.p.distanceTo(eyeW)+1,q=s.t/.45;v.set(_pr.x*.5+.5,_pr.y*.5+.5,s.k*q*1.5/d,Math.min(.03,.10*s.k/d)*(1-q));}
  if(Q.aa){fsDraw(fx,ldrRT);const f=fxaaMat.uniforms;f.tDiffuse.value=ldrRT.texture;f.resolution.value.set(1/ldrRT.width,1/ldrRT.height);fsDraw(fxaaMat);}else fsDraw(fx);
}};
/* Automatic resolution: if the frame rate stays under the threshold for 2 s the density drops one step, and climbs back slowly when there is room. Never in VR; off with the switch in the settings. */
let autoT=0,autoUp=0,autoF=0;
function autoRes(dt){
  if(VR.on||document.hidden||game.state!=='playing'||!$('autores').checked){if(resK!==1&&!VR.on&&!$('autores').checked){resK=1;resize();}autoT=0;return;}
  autoF=autoF?lerp(autoF,dt,.05):dt;const lo=TOUCH?1/38:1/48,hi=TOUCH?1/52:1/57; // seconds per frame
  const mn=TOUCH?Math.min(1,Math.max(.55,1/curPR)):.55; // on phones never less than one dot per CSS pixel: below that the picture is visibly coarse
  if(autoF>lo&&resK>mn+.01){autoT+=dt;if(autoT>2){autoT=0;autoUp=0;resK=Math.max(mn,resK-.12);autoF=0;resize();}}
  else{autoT=0;if(autoF<hi&&resK<1){autoUp+=dt;if(autoUp>12){autoUp=0;resK=Math.min(1,resK+.06);autoF=0;resize();}}else autoUp=0;}
}
/* First start: draw the menu view a few times and choose the level from the time it takes. */
function autoLevel(){
  camera.position.set(-20,8,38);camera.lookAt(0,2.5,0);const gl=renderer.getContext(),b=new Uint8Array(4),ms=q=>{applyQuality(q);warm();composer.render();composer.render();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,b);let m=1e9;for(let i=0;i<5;i++){const t=performance.now();composer.render();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,b);m=Math.min(m,performance.now()-t);}return m;};
  const a=TOUCH?'media':'alta',t=ms(a);return TOUCH?(t<5?'alta':t>22?'bassa':'media'):t<5?'ultra':t<20?'alta':t<34?'media':'bassa'; // autoRes corrects a wrong guess
}
/* Compiles everything now: one frame with all the objects of the scene visible, so the first shot or explosion does not stutter. */
let warmK='',warmG=null;
function warm(){const f=warmStart();if(f)f();}
async function warmWait(){const f=warmStart();if(!f)return;const t=performance.now();while(performance.now()-t<20000&&renderer.info.programs.some(p=>!p.isReady()))await new Promise(r=>setTimeout(r,25));f();} // same, without freezing the page while the driver works (nothing else may draw meanwhile)
function warmStart(){ // asks for everything; returns what draws and tidies up, or nothing if already done
  const wk=MAP.id+Q.pr+!!Q.post;if(warmK===wk)return;warmK=wk; // already done for this map and way of drawing
  const n0=npcs.length,d0=drones.length;for(const k in ET)try{spawnSoldier(k,{x:0,z:0});}catch(_){}for(const k in DT)try{spawnDrone(k);}catch(_){} // one enemy of each kind, removed below
  if(!warmG){warmG=new THREE.Group();for(const m of [beamMat,warnMat,warnMat2])warmG.add(new THREE.Mesh(warnGeo2,m));warmG.add(mkRing());for(const k in PK)try{warmG.add(PK[k].make());}catch(_){}} // things made only when they are needed. Kept: a program without materials is thrown away
  scene.add(warmG);
  const off=[],cul=[],was=renderer.getRenderTarget(),t=Q.post?sceneRT:was;scene.traverse(o=>{if(!o.visible&&!o.userData.shadow){off.push(o);o.visible=true;}if(o.frustumCulled&&(o.isMesh||o.isPoints)){cul.push(o);o.frustumCulled=false;}});
  const sk=E=>{sky.visible=!E.night;nightDome.visible=!!E.night;};sk(ENV);const l=[];scene.traverse(o=>{if(o.isLight&&off.includes(o)){o.visible=false;l.push(o);}}); // hidden lights stay hidden: their number is part of the shaders
  renderer.setRenderTarget(t);renderer.compile(scene,camera); // asks for everything first: the driver works in parallel
  if(Q.post){const s=new THREE.Scene();for(const m of [aoMat,aoBlur,downMat,upMat,rayMat])s.add(new THREE.Mesh(fsTri.geometry,m));renderer.setRenderTarget(aoRT);renderer.compile(s,fsCam);s.clear();s.add(new THREE.Mesh(fsTri.geometry,fx));renderer.setRenderTarget(Q.aa?ldrRT:null);renderer.compile(s,fsCam);renderer.setRenderTarget(t);}
  return ()=>{
  renderer.setRenderTarget(t);renderer.render(scene,camera);renderer.setRenderTarget(was);scene.remove(warmG);
  for(const o of off)o.visible=false;for(const o of cul)o.frustumCulled=true;
  while(npcs.length>n0)removeSoldier(npcs[npcs.length-1]);while(drones.length>d0)removeDrone(drones[drones.length-1]);sunFarN=0;};
}
