/* ================================================================== PROCEDURAL TEXTURES */
function hash(x,y,s){let n=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(s,1442695041);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296;}
function vnoise(x,y,px,py,s){const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
  let x0=xi%px,y0=yi%py;if(x0<0)x0+=px;if(y0<0)y0+=py;let x1=x0+1,y1=y0+1;if(x1>=px)x1-=px;if(y1>=py)y1-=py;
  const a=hash(x0,y0,s),b=hash(x1,y0,s),c=hash(x0,y1,s),d=hash(x1,y1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
function fbm(u,v,oct,bx,by,s){let a=0,amp=.5,tot=0;for(let i=0;i<oct;i++){a+=amp*vnoise(u*bx,v*by,bx,by,s+i*19);tot+=amp;amp*=.5;bx*=2;by*=2;}return a/tot;}
function cnv(n){const c=document.createElement('canvas');c.width=c.height=n;return c;}
function toTex(c,srgb){const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=maxAniso;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t;}
function buildTex(N,fn,ns){
  const H=new Float32Array(N*N),cC=cnv(N),cR=cnv(N),cN=cnv(N);
  const xC=cC.getContext('2d'),xR=cR.getContext('2d'),xN=cN.getContext('2d');
  const iC=xC.createImageData(N,N),iR=xR.createImageData(N,N),iN=xN.createImageData(N,N),o={h:0,r:0,g:0,b:0,ro:0};
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){fn(x/N,y/N,o,x,y);const i=y*N+x,k=i*4;H[i]=o.h;
    iC.data[k]=o.r*255;iC.data[k+1]=o.g*255;iC.data[k+2]=o.b*255;iC.data[k+3]=255;
    iR.data[k]=iR.data[k+1]=iR.data[k+2]=o.ro*255;iR.data[k+3]=255;}
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=(y*N+x)*4;
    const hx=H[y*N+((x+1)%N)]-H[y*N+((x+N-1)%N)],hy=H[((y+1)%N)*N+x]-H[((y+N-1)%N)*N+x];
    let nx=-hx*ns,ny=hy*ns,nz=1;const l=Math.hypot(nx,ny,nz);
    iN.data[k]=(nx/l*.5+.5)*255;iN.data[k+1]=(ny/l*.5+.5)*255;iN.data[k+2]=(nz/l*.5+.5)*255;iN.data[k+3]=255;}
  xC.putImageData(iC,0,0);xR.putImageData(iR,0,0);xN.putImageData(iN,0,0);
  return {map:toTex(cC,true),normalMap:toTex(cN),roughnessMap:toTex(cR)};
}
const T = {};
/* The surfaces are painted by the video card: bakeTex(size, glsl, relief) runs `void tex(vec2 u,out vec3 c,out float h,out float r)` (u 0..1 repeating; c sRGB colour, h height, r roughness)
   and gives {map,normalMap,roughnessMap}. Noise comes from uN (periodic): r soft clouds, g the same with another seed, b vertical streaks, a fine grain.
   Everything is painted again if the browser loses the graphics context. */
const TEX_N=TOUCH?512:1024,bakes=[];
const mkRT=(N,o)=>{const t=new THREE.WebGLRenderTarget(N,N,Object.assign({depthBuffer:false,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,anisotropy:maxAniso},o||{}));return t;};
let bakeN=0;const bakeM=new THREE.Scene();
const paint=(mats,fn)=>{for(const m of mats)bakeM.add(new THREE.Mesh(fsTri.geometry,m));bakes.push(fn);};
function flushBakes(){ // all the programs are requested together (the driver builds them in parallel), then the pictures are drawn
  offXR(()=>{renderer.setRenderTarget(nzRT);renderer.compile(bakeM,fsCam);bakeM.clear();for(;bakeN<bakes.length;bakeN++)bakes[bakeN]();renderer.setRenderTarget(null);});}
const NZ=TOUCH?256:512,nzRT=mkRT(NZ,{type:THREE.HalfFloatType,anisotropy:1}),nz8=mkRT(NZ,{anisotropy:1});T.wet=nz8.texture;cloudMat.uniforms.uNz.value=T.wet; // fine for painting, 8 bit (cheaper to read) for the materials
const nzMat=fsMat({},`
  float hs(vec2 p,uint s){uvec3 v=uvec3(uint(int(p.x)),uint(int(p.y)),s)*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;return float((v.x^v.y)>>8u)/16777216.0;}
  float vn(vec2 p,vec2 q,uint s){vec2 i=floor(p),f=p-i,j=mod(i+1.0,q);i=mod(i,q);f=f*f*(3.0-2.0*f);return mix(mix(hs(i,s),hs(vec2(j.x,i.y),s),f.x),mix(hs(vec2(i.x,j.y),s),hs(j,s),f.x),f.y);}
  float fb(vec2 u,vec2 q,uint s){float a=0.0,m=0.5,t=0.0;for(int i=0;i<5;i++){a+=m*vn(u*q,q,s+uint(i)*19u);t+=m;m*=0.5;q*=2.0;}return a/t;}
  void main(){gl_FragColor=vec4(fb(vUv,vec2(4.0),11u),fb(vUv,vec2(6.0),53u),fb(vUv,vec2(26.0,2.0),67u),vn(vUv*128.0,vec2(128.0),5u)*0.6+vn(vUv*256.0,vec2(256.0),9u)*0.4);}`);paint([nzMat],()=>{fsDraw(nzMat,nzRT);fsDraw(nzMat,nz8);});
const nrmMat=fsMat({uH:{value:null},uS:{value:1},uT:{value:1}},`uniform sampler2D uH;uniform float uS,uT;
  void main(){float x=texture2D(uH,vUv+vec2(uT,0.0)).r-texture2D(uH,vUv-vec2(uT,0.0)).r,y=texture2D(uH,vUv+vec2(0.0,uT)).r-texture2D(uH,vUv-vec2(0.0,uT)).r;gl_FragColor=vec4(normalize(vec3(-x*uS,-y*uS,1.0))*0.5+0.5,1.0);}`);
const hgtRT=new Map(); // height maps are only needed while painting: one per size, shared
const bakeMat=new Map(); // same drawing with other numbers = same program: uC colour, uK two free values
function bakeTex(N,glsl,relief,col=[1,1,1],kk=[0,0]){
  const o={map:mkRT(N,{colorSpace:THREE.SRGBColorSpace}),normalMap:mkRT(N,{anisotropy:Math.min(4,maxAniso)}),roughnessMap:mkRT(N,{anisotropy:Math.min(2,maxAniso)})},r={};for(const k in o)r[k]=o[k].texture;
  let m=bakeMat.get(glsl);if(!m)bakeMat.set(glsl,m=fsMat({uN:{value:nzRT.texture},uOut:{value:0},uC:{value:new V3()},uK:{value:new THREE.Vector2()}},`uniform sampler2D uN;uniform int uOut;uniform vec3 uC;uniform vec2 uK;
   #define P6 6.2831853
   ${glsl}
   void main(){vec3 c;float h,r;tex(vUv,c,h,r);gl_FragColor=uOut==0?vec4(pow(clamp(c,0.0,1.0),vec3(2.2)),1.0):uOut==1?vec4(h,0.0,0.0,1.0):vec4(vec3(clamp(r,0.05,1.0)),1.0);}`));
  paint([m,nrmMat],()=>{let H=hgtRT.get(N);if(!H)hgtRT.set(N,H=mkRT(N,{type:THREE.HalfFloatType,generateMipmaps:false,minFilter:THREE.LinearFilter,anisotropy:1}));
    m.uniforms.uC.value.set(...col);m.uniforms.uK.value.set(...kk);m.uniforms.uOut.value=0;fsDraw(m,o.map);m.uniforms.uOut.value=2;fsDraw(m,o.roughnessMap);m.uniforms.uOut.value=1;fsDraw(m,H);
    nrmMat.uniforms.uH.value=H.texture;nrmMat.uniforms.uS.value=relief*N/512;nrmMat.uniforms.uT.value=1/N;fsDraw(nrmMat,o.normalMap);});
  return r;
}
T.asphalt=bakeTex(TEX_N,`void tex(vec2 u,out vec3 c,out float h,out float r){ // 4.5 m
  vec4 a=texture2D(uN,u),b=texture2D(uN,u*3.0+0.2),g=texture2D(uN,u*4.0),g2=texture2D(uN,u.yx*7.0);
  float st=smoothstep(0.55,0.75,g.a),st2=smoothstep(0.62,0.8,g2.a),w=a.r+(b.g-0.5)*0.12,ln=abs(w-0.5),zone=smoothstep(0.50,0.60,texture2D(uN,u+0.37).g);
  float cr=(1.0-smoothstep(0.0,0.0035,ln))*zone;
  h=st*0.35+st2*0.3+g.a*0.2-cr*1.1;
  float v=0.285+(a.g-0.5)*0.07+(b.r-0.5)*0.05+(st-0.4)*0.05+st2*0.045-cr*0.13;
  c=v*vec3(1.02,1.0,0.965);r=0.93-st2*0.12-(a.g-0.5)*0.2;}`,0.32);
T.concrete=bakeTex(TEX_N,`void tex(vec2 u,out vec3 c,out float h,out float r){ // one formwork panel, 3 m
  vec4 a=texture2D(uN,u),b=texture2D(uN,u*3.0+0.4),d=texture2D(uN,u*2.0+0.1);
  vec2 e=min(u,1.0-u);float seam=1.0-smoothstep(0.0015,0.006,min(e.x,min(e.y,abs(u.y-0.5))));
  vec2 q=abs(fract(u*vec2(2.0,2.0))-0.5)*vec2(0.5);float t=length(q-vec2(0.0));float hole=1.0-smoothstep(0.009,0.013,t),rim=smoothstep(0.03,0.014,t)*(1.0-hole);
  float pore=smoothstep(0.74,0.86,b.a)*smoothstep(0.45,0.6,d.g),run=smoothstep(0.52,0.72,a.b)*smoothstep(0.2,1.0,u.y);
  float ln=abs(a.r+(b.g-0.5)*0.10-0.47),cr=(1.0-smoothstep(0.0,0.003,ln))*smoothstep(0.56,0.64,a.g);
  h=b.r*0.35+d.r*0.4-seam*0.5-hole*1.2-pore*0.35-cr*0.35+rim*0.05;
  float v=0.56+(a.r-0.5)*0.16+(d.g-0.5)*0.10+(b.a-0.5)*0.035-run*0.10-seam*0.13-hole*0.3-pore*0.10-cr*0.16+rim*0.02;
  c=v*mix(vec3(1.03,1.0,0.945),vec3(1.0,0.97,0.90),run);r=0.9+(a.g-0.5)*0.2-run*0.08;}`,2.2);
const corrGL=`void tex(vec2 u,out vec3 c,out float h,out float r){
  vec4 a=texture2D(uN,u),b=texture2D(uN,u*3.0+0.3);float t=fract(u.x*uK.x),rib=smoothstep(0.10,0.24,t)-smoothstep(0.60,0.74,t);
  float chip=smoothstep(0.66,0.70,b.a*0.45+b.r*0.35+a.g*0.25),run=smoothstep(0.50,0.78,a.b);
  h=rib*uK.y+b.r*0.10-chip*0.06;
  float s=0.93+(a.r-0.5)*0.16-run*0.13+(b.a-0.5)*0.04+rib*0.05;
  c=mix(uC*s,vec3(0.30,0.17,0.10)*(0.7+b.a*0.5),chip*0.85);r=mix(0.46+run*0.22+(a.g-0.5)*0.25,0.95,chip);}`;
T.cont=[[.13,.27,.44],[.50,.15,.10],[.17,.32,.24],[.72,.50,.15]].map(c=>bakeTex(512,corrGL,2.4,c,[6,2.2]));
T.hangar=bakeTex(512,corrGL,2.2,[.56,.58,.58],[10,1.3]);
T.wood=bakeTex(512,`void tex(vec2 u,out vec3 c,out float h,out float r){
  bool hz=u.y<0.09||u.y>0.91,fr=hz||u.x<0.09||u.x>0.91;vec2 g=hz?u.yx:u;float pl=hz?7.0+step(0.5,u.y):(fr?9.0+step(0.5,u.x):floor(u.x*5.0));
  float t=fract(u.x*5.0),ed=fr?min(min(abs(u.x-0.09),abs(u.x-0.91)),min(abs(u.y-0.09),abs(u.y-0.91)))*5.0:min(min(t,1.0-t),min(min(u.x-0.09,0.91-u.x),min(u.y-0.09,0.91-u.y))*5.0);
  float e=smoothstep(0.0,0.07,ed);vec4 a=texture2D(uN,vec2(g.x*2.0+pl*0.31,g.y*0.5+pl*0.17)),b=texture2D(uN,vec2(g.x*5.0+pl*0.13,g.y*0.7)),d=texture2D(uN,u+0.2);
  float gr=a.b*0.65+b.b*0.35,tone=fract(sin(pl*12.9898)*43758.5);
  vec2 q=fr?vec2(abs(fract(u.x*5.0)-0.5),min(abs(u.y-0.045),abs(u.y-0.955))*5.0):vec2(9.0);if(!hz)q=vec2(9.0);float nail=1.0-smoothstep(0.05,0.08,length(q));
  h=(fr?0.9:0.4)*e+gr*0.35-nail*0.2;
  float v=(0.60+(gr-0.5)*0.75)*(0.82+tone*0.28)*(0.45+0.55*e)*(0.88+(d.r-0.5)*0.55);
  c=mix(v*vec3(0.80,0.63,0.43),vec3(0.16,0.14,0.13),nail);r=0.86+(gr-0.5)*0.2;}`,2.4);
T.metal=bakeTex(256,`void tex(vec2 u,out vec3 c,out float h,out float r){vec4 a=texture2D(uN,u),b=texture2D(uN,u*3.0+0.1),d=texture2D(uN,u.yx*2.0+0.3);
  float s=smoothstep(0.66,0.74,d.b)*smoothstep(0.5,0.6,b.g);h=a.r*0.35+b.a*0.06-s*0.12;float v=0.88+(a.r-0.5)*0.18+(b.a-0.5)*0.05+s*0.08;c=vec3(v);r=0.52+(a.g-0.5)*0.55-s*0.15;}`,1.0);
T.grain=bakeTex(128,`void tex(vec2 u,out vec3 c,out float h,out float r){vec4 a=texture2D(uN,u*2.0),b=texture2D(uN,u);h=b.a*0.6+a.r*0.4;c=vec3(0.9);r=0.42+(b.a-0.5)*0.25+(a.r-0.5)*0.35;}`,1.1);
for(const k of ['normalMap','roughnessMap'])T.grain[k].repeat.set(6,6);
flushBakes();
// The video card dropped the page: without its picture the game looks frozen while the pause menu still works. Say it, and offer to reload if it does not come back
canvas.addEventListener('webglcontextlost',()=>{pauseGame();if(!window.__booted)return;const l=$('loading');$('loadt').textContent='Riavvio la grafica';show('loading',true);
  const wait=n=>setTimeout(()=>{if(!renderer.getContext().isContextLost())return;if(n>0){wait(document.hidden?n:n-1);return;}$('loadt').textContent='La scheda grafica non risponde. Tocca o clicca per ricaricare: livello e crediti sono salvi.';l.onclick=()=>location.reload();},1000);wait(6);});
canvas.addEventListener('webglcontextrestored',()=>{for(const f of bakes)f();renderer.setRenderTarget(null);envPhoto();sunFarN=0;$('loading').onclick=null;if(window.__booted)show('loading',false);});
function radialTex(stops,srgb=true){const c=cnv(128),x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);
  stops.forEach(([p,col])=>g.addColorStop(p,col));x.fillStyle=g;x.fillRect(0,0,128,128);const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t;}
T.flash=radialTex([[0,'rgba(255,255,255,1)'],[.22,'rgba(255,225,150,.85)'],[.55,'rgba(255,140,40,.28)'],[1,'rgba(255,100,0,0)']]);
T.hole=radialTex([[0,'rgba(0,0,0,1)'],[.28,'rgba(8,8,8,.96)'],[.55,'rgba(30,28,25,.5)'],[1,'rgba(40,40,40,0)']]);
T.scorch=radialTex([[0,'rgba(0,0,0,.92)'],[.45,'rgba(0,0,0,.65)'],[1,'rgba(0,0,0,0)']]);
T.blood=radialTex([[0,'rgba(120,5,5,.95)'],[.5,'rgba(90,4,4,.7)'],[1,'rgba(70,0,0,0)']]);
T.contact=(()=>{const N=64,c=cnv(N),x=c.getContext('2d'),im=x.createImageData(N,N);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const px=Math.abs(i/(N-1)*2-1),py=Math.abs(j/(N-1)*2-1);
    const d=Math.hypot(Math.max(px-.55,0),Math.max(py-.55,0))/.45,a=(1-smooth(0,1,d))*.62*255,k=(j*N+i)*4;im.data[k]=im.data[k+1]=im.data[k+2]=a;im.data[k+3]=255;}
  x.putImageData(im,0,0);return new THREE.CanvasTexture(c);})();

