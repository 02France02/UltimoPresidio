/* ================================================================== CITY KIT (night streets: baked light map, facades, wet ground, neon) */
// Light map: a picture from above of the light of lamps and signs, read by EVERY standard material (walls, crates, soldiers...). rgb = light, a = open sky (roofs darken).
// cityLight(lights) bakes it at the end of build(); on the maps that do not call it the map is black and changes nothing.
const LM_BLACK=(()=>{const t=new THREE.DataTexture(new Uint8Array([0,0,0,255]),1,1);t.needsUpdate=true;return t;})();
const LMU={uLM:{value:LM_BLACK},uLS:{value:110},uTime:{value:0},uRim:{value:new THREE.Color(0)}}; // uRim: extra light and a faint moonlit edge on people and loose objects, so they stand out at night
const LM_V=`\nvec4 lmW=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nlmW=instanceMatrix*lmW;\n#endif\nvLP=(modelMatrix*lmW).xyz;vLN=inverseTransformDirection(transformedNormal,viewMatrix);`;
const LM_F=`{vec4 lm=texture2D(uLM,(vLP.xz+vLN.xz*0.6)/uLS+0.5);float ro=1.0-(1.0-lm.a)*smoothstep(3.9,3.4,vLP.y);
  reflectedLight.indirectDiffuse*=ro;reflectedLight.indirectSpecular*=ro;
  reflectedLight.indirectDiffuse+=diffuseColor.rgb*lm.rgb*exp(-max(vLP.y-4.0,0.0)*0.28)*(0.75+0.35*vLN.y);
  #if !defined(USE_COLOR)&&!defined(NORIM)
  reflectedLight.indirectDiffuse+=diffuseColor.rgb*(lm.rgb*0.8+uRim*2.6)+uRim*pow(max(0.0,1.0-abs(dot(normal,normalize(vViewPosition)))),2.5)*ro;
  #endif
  }\n`;
function lmShader(sh){
  Object.assign(sh.uniforms,LMU);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vLP,vLN;').replace('#include <project_vertex>','#include <project_vertex>'+LM_V);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vLP,vLN;uniform sampler2D uLM;uniform float uLS,uTime;uniform vec3 uRim;').replace('#include <aomap_fragment>',LM_F+'#include <aomap_fragment>');
}
THREE.MeshStandardMaterial.prototype.onBeforeCompile=lmShader; // materials with their own onBeforeCompile (M.ground) keep it
for(const m of [M.concrete,M.wood,M.frame,M.hangar,...M.cont])m.defines.NORIM='';

const cityLamps=[];   // lights of the map: {x,y,z,c:[r,g,b],r,nx,nz} (nx,nz: a sign on a wall lights only its front)
function cityLight(lights){ // bake: each texel sums the lights it can see
  const S=2*MAP.b+2,N=192,t0=new Float32Array(N*N*4),rects=[],roofs=[];
  for(const c of colliders){if(c.ply||c.low)continue;if(c.min.y<2&&c.max.y>2.6)rects.push([c.min.x,c.min.z,c.max.x,c.max.z]);else if(c.min.y>=2.4&&c.min.y<4)roofs.push([c.min.x,c.min.z,c.max.x,c.max.z]);}
  const at=i=>(i+.5)/N*S-S/2,ix=v=>clamp(Math.round((v+S/2)/S*N-.5),0,N-1);
  for(let k=0;k<N*N;k++)t0[k*4+3]=1;
  for(const [a,b,c,d] of roofs)for(let j=ix(b);j<=ix(d);j++)for(let i=ix(a);i<=ix(c);i++)t0[(j*N+i)*4+3]=.3;
  for(const l of lights){const R=l.r,near=rects.filter(q=>q[0]<l.x+R&&q[2]>l.x-R&&q[1]<l.z+R&&q[3]>l.z-R&&!(l.x>q[0]&&l.x<q[2]&&l.z>q[1]&&l.z<q[3]));
    for(let j=ix(l.z-R);j<=ix(l.z+R);j++)for(let i=ix(l.x-R);i<=ix(l.x+R);i++){
      const px=at(i),pz=at(j),dx=l.x-px,dz=l.z-pz,d=Math.hypot(dx,dz);if(d>=R)continue;
      let f=l.nx===undefined?1:smooth(-.15,.5,-(dx*l.nx+dz*l.nz)/(d+.3)+.12);if(f<=0)continue;
      for(const q of near){let u0=0,u1=.97;if(Math.abs(dx)<1e-6){if(px<q[0]||px>q[2])continue;}else{const a=(q[0]-px)/dx,b=(q[2]-px)/dx;u0=Math.max(u0,Math.min(a,b));u1=Math.min(u1,Math.max(a,b));}
        if(Math.abs(dz)<1e-6){if(pz<q[1]||pz>q[3])continue;}else{const a=(q[1]-pz)/dz,b=(q[3]-pz)/dz;u0=Math.max(u0,Math.min(a,b));u1=Math.min(u1,Math.max(a,b));}
        if(u0<u1){f=0;break;}}
      if(!f)continue;const h=l.y>6?3.2:2.2,e=1-d/R;f*=e*e/(1+d*d/(h*h));const k=(j*N+i)*4;t0[k]+=l.c[0]*f;t0[k+1]+=l.c[1]*f;t0[k+2]+=l.c[2]*f;}
  }
  const h=new Uint16Array(N*N*4),B=[[0,0,4],[1,0,2],[-1,0,2],[0,1,2],[0,-1,2],[1,1,1],[-1,1,1],[1,-1,1],[-1,-1,1]]; // soft edges
  for(let j=0;j<N;j++)for(let i=0;i<N;i++)for(let c=0;c<4;c++){let s=0;for(const [a,b,w] of B)s+=w*t0[(clamp(j+b,0,N-1)*N+clamp(i+a,0,N-1))*4+c];
    if(c<3&&(!i||!j||i===N-1||j===N-1))s=0;s/=16;h[(j*N+i)*4+c]=THREE.DataUtils.toHalfFloat(c<3?s/(1+s*.22):s);}
  const t=new THREE.DataTexture(h,N,N,THREE.RGBAFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;
  cityOff();LMU.uLM.value=t;LMU.uLS.value=S;cityLamps.push(...lights);
}
function cityOff(){if(LMU.uLM.value!==LM_BLACK){LMU.uLM.value.dispose();LMU.uLM.value=LM_BLACK;}cityLamps.length=0;LMU.uRim.value.set(0);} // on every map change: no light left from the previous map

// ---------------------------------------------------------------- geometry collector: thousands of parts, one mesh per material
const cbs=[]; // the batches of the map being built, so that a piece (KIT.brk) knows which part of them is its own
class CBatch{ // s: where each face or object begins
  constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[];this.s=[];this.m=null;cbs.push(this);}
  quad(x,y,z,rx,ry,rz,ux,uy,uz,col,u0=0,v0=0,u1=1,v1=1){ // corner + right edge + up edge, facing right x up
    const k=this.p.length/3;this.s.push(k);let nx=ry*uz-rz*uy,ny=rz*ux-rx*uz,nz=rx*uy-ry*ux;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
    this.p.push(x,y,z,x+rx,y+ry,z+rz,x+rx+ux,y+ry+uy,z+rz+uz,x+ux,y+uy,z+uz);for(let i=0;i<4;i++){this.n.push(nx,ny,nz);this.c.push(col[0],col[1],col[2]);}
    this.u.push(u0,v0,u1,v0,u1,v1,u0,v1);this.i.push(k,k+1,k+2,k,k+2,k+3);}
  box(x0,y0,z0,x1,y1,z1,col,ts=2,skip=''){ // skip: faces that cannot be seen ('d' bottom, 'u' top, 'n' -z, 's' +z, 'w' -x, 'e' +x)
    const w=x1-x0,h=y1-y0,d=z1-z0;
    if(!skip.includes('s'))this.quad(x0,y0,z1,w,0,0,0,h,0,col,x0/ts,y0/ts,x1/ts,y1/ts);
    if(!skip.includes('n'))this.quad(x1,y0,z0,-w,0,0,0,h,0,col,x1/ts,y0/ts,x0/ts,y1/ts);
    if(!skip.includes('e'))this.quad(x1,y0,z1,0,0,-d,0,h,0,col,z1/ts,y0/ts,z0/ts,y1/ts);
    if(!skip.includes('w'))this.quad(x0,y0,z0,0,0,d,0,h,0,col,z0/ts,y0/ts,z1/ts,y1/ts);
    if(!skip.includes('u'))this.quad(x0,y1,z1,w,0,0,0,0,-d,col,x0/ts,z1/ts,x1/ts,z0/ts);
    if(!skip.includes('d'))this.quad(x0,y0,z0,w,0,0,0,0,d,col,x0/ts,z0/ts,x1/ts,z1/ts);}
  cbox(x,y,z,w,h,d,col,ts,skip){this.box(x-w/2,y,z-d/2,x+w/2,y+h,z+d/2,col,ts,skip);} // centre of the base + size
  geo(g,m,col){ // any geometry, placed with a matrix
    const k=this.p.length/3;this.s.push(k);const P=g.attributes.position,Nn=g.attributes.normal,U=g.attributes.uv,v=new V3(),nm=new THREE.Matrix3().getNormalMatrix(m);
    for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m);this.p.push(v.x,v.y,v.z);v.fromBufferAttribute(Nn,i).applyMatrix3(nm).normalize();this.n.push(v.x,v.y,v.z);this.u.push(U?U.getX(i):0,U?U.getY(i):0);this.c.push(col[0],col[1],col[2]);}
    if(g.index)for(let i=0;i<g.index.count;i++)this.i.push(k+g.index.getX(i));else for(let i=0;i<P.count;i++)this.i.push(k+i);}
  mesh(mat,cast=false,recv=true){const g=new THREE.BufferGeometry();if(!this.i.length)return null;
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setIndex(this.i);
    const m=this.m=new THREE.Mesh(g,mat);m.castShadow=cast;m.receiveShadow=recv;m.userData.keep=true;m.frustumCulled=false;m.matrixAutoUpdate=false;world.add(m);return m;}
}
const _cm=new THREE.Matrix4(),_cq=new THREE.Quaternion(),_ce=new THREE.Euler();
const cmat=(x,y,z,ry=0,sx=1,sy=1,sz=1,rx=0,rz=0)=>_cm.compose(new V3(x,y,z),_cq.setFromEuler(_ce.set(rx,ry,rz)),new V3(sx,sy,sz));

// ---------------------------------------------------------------- materials (made once, at the first build)
let CM=null;
const CITY_HASH=`float ch(vec2 p){p=fract(p*vec2(0.1031,0.1137));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*97.31);}\n`;
const GLASS=(u,V)=>Math.abs(u-.5)<.182&&V>.17&&V<.80&&Math.abs(u-.5)>.012&&Math.abs(V-.6)>.011;
const SHUT=(u,V)=>Math.abs(Math.abs(u-.5)-.345)<.095&&V>.15&&V<.82;
function cityTextures(){
  const fac=buildTex(512,(u,v,o,x,y)=>{ // one bay of a facade: 3 m x 3.2 m
    const V=1-v,a=Math.abs(u-.5),n=fbm(u,v,5,5,5,601),g=hash(x,y,17),st=fbm(u,v,4,22,2,617);
    let c=.80+(n-.5)*.24+(g-.5)*.03-Math.max(0,st-.52)*.5,h=n*.35+g*.08,ro=.86;
    if(a<.2&&V<.1)c-=.12*(1-V/.1);                                      // dirt under the sill
    if(V<.035||V>.985){c=.9;h=.8;}
    if(a<.245&&V>.12&&V<.865){c=.93+(n-.5)*.15;h=.75;}                    // stone frame
    if(a<.275&&V>.095&&V<.135){c=.98;h=1.2;}
    if(a<.275&&V>.865&&V<.895){c=.95;h=1.1;}
    if(a<.2&&V>.15&&V<.82){c=.42;h=-.1;ro=.6;if(GLASS(u,V)){c=.035;h=-.7;ro=.09;}}
    if(SHUT(u,V)){const e=Math.min(.095-Math.abs(a-.345),V-.15,.82-V),s=(V*44)%1;c=.6+(n-.5)*.2;h=1.0;ro=.65;if(e>.016&&Math.abs(V-.48)>.012){h=.65+s*.45;c*=.62+s*.42;}}
    o.h=h;o.r=o.g=o.b=clamp(c,0,1);o.ro=ro;
  },2.2);
  {const c=fac.roughnessMap.image,x=c.getContext('2d'),im=x.getImageData(0,0,512,512);for(let j=0;j<512;j++)for(let i=0;i<512;i++){const k=(j*512+i)*4,u=i/512,V=1-j/512;im.data[k]=GLASS(u,V)?255:0;im.data[k+2]=SHUT(u,V)?255:0;}x.putImageData(im,0,0);} // r: glass, g: roughness, b: shutters
  const setts=buildTex(512,(u,v,o,x,y)=>{ // small basalt blocks, 2.4 m
    const rw=v*24,r=Math.floor(rw),off=(r%2)*.5+(hash(r,1,5)-.5)*.3,cu=u*24+off,ci=((Math.floor(cu)%24)+24)%24,fx=cu-Math.floor(cu)-.5,fy=rw-r-.5,t=hash(ci,r,41);
    const wx=.42+hash(ci,r,43)*.05,wy=.41+hash(ci,r,44)*.06,d=Math.max(Math.abs(fx)/wx,Math.abs(fy)/wy),q=Math.pow(Math.pow(Math.abs(fx)/wx,4)+Math.pow(Math.abs(fy)/wy,4),.25),n=fbm(u,v,4,24,24,47),m=1-smooth(.86,1.02,q);
    o.h=m*(.75+t*.3+(1-d*d)*.18)+n*.22;const c=lerp(.055,.15+t*.11+(n-.5)*.09,m);o.r=c*1.0;o.g=c*1.0;o.b=c*1.04;o.ro=lerp(.95,.42+(n-.5)*.3,m);
  },2.6);
  const brick=buildTex(256,(u,v,o,x,y)=>{const rw=v*16,r=Math.floor(rw),cu=u*6+(r%2)*.5,ci=Math.floor(cu)%6,fx=cu%1,fy=rw-r,e=Math.min(Math.min(fx,1-fx)*2.6,Math.min(fy,1-fy)),m=smooth(.05,.13,e),t=hash(ci,r,71),n=fbm(u,v,4,8,8,73);
    o.h=m+n*.3;const c=lerp(.62,.55+t*.3+(n-.5)*.3,m);o.r=c;o.g=lerp(.6,c*.72,m);o.b=lerp(.57,c*.6,m);o.ro=.85+n*.1;},2);
  const corr=buildTex(256,(u,v,o,x,y)=>{ // painted corrugated sheet with rust running down from the joints
    const t=(u*8)%1,rib=smooth(.08,.3,t)-smooth(.58,.8,t),n=fbm(u,v,5,4,4,83),st=fbm(u,v,4,40,2,87),j=Math.min(v,1-v),ru=smooth(.56,.72,st*.62+n*.30+Math.max(0,.10-v*.22)),f=hash(x,y,89);
    o.h=rib-(j<.012?.5:0)+ru*f*.1;const c=.84+(n-.5)*.25-Math.max(0,st-.5)*.5-(j<.012?.3:0);o.r=lerp(c,.55+f*.1,ru*.8);o.g=lerp(c,.30,ru*.8);o.b=lerp(c,.17,ru*.8);o.ro=lerp(.5+n*.2,.95,ru);},3);
  return {fac,setts,brick,corr};
}
// signs, shop windows and posters: one atlas. SIGN[id]=[u0,v0,u1,v1,ratio]
const SIGN={};
function signAtlas(){
  const Q=TOUCH?1:2,c=document.createElement('canvas');c.width=c.height=1024*Q;const x=c.getContext('2d');x.scale(Q,Q);x.fillStyle='#000';x.fillRect(0,0,1024,1024);let X=0,Y=0,rowH=0;
  const slot=(id,w,h,draw)=>{if(X+w>1024){X=0;Y+=rowH;rowH=0;}x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();x.translate(X,Y);draw(w,h);x.restore();SIGN[id]=[(X+2)/1024,1-(Y+h-2)/1024,(X+w-2)/1024,1-(Y+2)/1024,w/h];X+=w;rowH=Math.max(rowH,h);};
  const neon=(t,col,font,bg='#060608')=>(w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);x.font=font;x.textAlign='center';x.textBaseline='middle';const s=Math.min(1,(w-26)/x.measureText(t).width);x.translate(w/2,h/2+2);x.scale(s,1);
    x.shadowColor=col;x.shadowBlur=16;x.strokeStyle=col;x.lineWidth=5;x.strokeText(t,0,0);x.shadowBlur=6;x.lineWidth=2;x.strokeStyle='#fff';x.globalAlpha=.75;x.strokeText(t,0,0);};
  const panel=(t,fg,bg,font)=>(w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle=fg;x.globalAlpha=.9;x.strokeStyle=fg;x.lineWidth=3;x.strokeRect(6,6,w-12,h-12);x.font=font;x.textAlign='center';x.textBaseline='middle';const s=Math.min(1,(w-30)/x.measureText(t).width);x.translate(w/2,h/2+2);x.scale(s,1);x.fillText(t,0,0);};
  const vert=(t,col,font)=>(w,h)=>{x.fillStyle='#050507';x.fillRect(0,0,w,h);x.font=font;x.textAlign='center';x.textBaseline='middle';x.shadowColor=col;const n=t.length,s=h/(n+.4);for(let i=0;i<n;i++){x.shadowBlur=14;x.lineWidth=5;x.strokeStyle=col;x.strokeText(t[i],w/2,s*(i+.7));x.shadowBlur=0;x.lineWidth=1.6;x.strokeStyle='#fff';x.strokeText(t[i],w/2,s*(i+.7));}};
  const S='italic 700 64px Georgia,serif',B='800 60px "Arial Narrow",Arial,sans-serif';
  slot('nettuno',512,96,neon('Bar Nettuno','#ff3b6b',S));slot('lanterna',512,96,neon('Trattoria La Lanterna','#ffb347',S));
  slot('aurora',512,96,neon('CINEMA AURORA','#4fd8ff',B));slot('onda',512,96,neon('PESCHERIA ONDA','#4dffd0',B));
  slot('faro',384,96,neon('ALBERGO','#ff5a3c',B));slot('sala',384,96,neon('Sala Giochi','#d05cff',S));slot('aperto',256,96,neon('APERTO','#5dff7a',B));
  slot('dogana',384,72,panel('DOGANA','#e8eef8','#16305e',B));slot('mag9',384,72,panel('MAGAZZINO 9','#ffe6b0','#5a2a10',B));slot('tabacchi',256,72,panel('TABACCHI','#ffffff','#10264e','800 44px Arial'));
  slot('film',512,72,panel('STASERA: LA RONDA DEL PORTO','#1a1410','#fff1d0','800 44px "Arial Narrow",Arial'));slot('farm',256,72,panel('FARMACIA','#eafff0','#0b6b34','800 44px Arial'));slot('ormeggio',256,72,panel('MOLO EST','#f0f4ff','#123a4a','800 44px Arial'));
  slot('vhotel',96,384,vert('FARO','#ff5a3c','800 78px Arial'));slot('vbar',96,384,vert('BAR','#ff3b9b','800 84px Arial'));slot('vpizza',96,384,vert('PIZZA','#7dff5a','800 70px Arial'));
  slot('croce',128,128,(w,h)=>{x.fillStyle='#030604';x.fillRect(0,0,w,h);x.shadowColor='#2dff6a';x.shadowBlur=12;x.strokeStyle='#4dff86';x.lineWidth=7;x.beginPath();for(const [i,j] of [[46,14],[82,14],[82,46],[114,46],[114,82],[82,82],[82,114],[46,114],[46,82],[14,82],[14,46],[46,46]])x.lineTo(i,j);x.closePath();x.stroke();x.lineWidth=3;x.strokeStyle='#d8ffe4';x.stroke();});
  const shop=seed=>(w,h)=>{const q=mulberry(seed),g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#fff0c8');g.addColorStop(.5,'#e0a85a');g.addColorStop(1,'#4a2a12');x.fillStyle=g;x.fillRect(0,0,w,h); // lit shop window: shelves and goods
    for(const s of[.3,.55,.8]){x.fillStyle='rgba(40,20,8,.85)';x.fillRect(0,h*s,w,5);for(let i=8;i<w-16;){const t=q(),a=t<.6?5+q()*3:9+q()*11,b=t<.6?20+q()*13:9+q()*15,y=h*s-b,H=q()<.75?10+q()*45|0:120+q()*110|0,L=12+q()*26|0,g=x.createLinearGradient(i,0,i+a,0);g.addColorStop(0,`hsl(${H},40%,${L*.45}%)`);g.addColorStop(.35,`hsl(${H},38%,${L*1.7}%)`);g.addColorStop(1,`hsl(${H},45%,${L*.4}%)`);x.fillStyle=g;
      if(t<.6){x.beginPath();x.moveTo(i,h*s);x.lineTo(i,y+b*.42);x.quadraticCurveTo(i+a*.3,y+b*.32,i+a*.34,y+b*.2);x.lineTo(i+a*.34,y);x.lineTo(i+a*.66,y);x.lineTo(i+a*.66,y+b*.2);x.quadraticCurveTo(i+a*.7,y+b*.32,i+a,y+b*.42);x.lineTo(i+a,h*s);x.fill();x.fillStyle='rgba(235,220,190,.55)';x.fillRect(i,y+b*.58,a,b*.2);}else{x.fillRect(i,y,a,b);x.fillStyle='rgba(240,228,200,.5)';x.fillRect(i+a*.15,y+b*.25,a*.7,b*.3);}i+=a+1+q()*(q()<.2?18:4);}}
    {const g=x.createRadialGradient(w/2,h*.05,4,w/2,h*.2,w*.8);g.addColorStop(0,'rgba(255,240,205,.30)');g.addColorStop(1,'rgba(20,8,0,.42)');x.fillStyle=g;x.fillRect(0,0,w,h);}
    x.fillStyle='rgba(12,8,6,.95)';for(const i of[0,w/2-3,w-6])x.fillRect(i,0,6,h);x.fillRect(0,0,w,7);x.fillRect(0,h-22,w,22);};
  slot('shop1',192,192,shop(5));slot('shop2',192,192,shop(77));slot('shop3',192,192,shop(131));
  const poster=(bg,a,t,s)=>(w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle=a;x.beginPath();x.arc(w/2,h*.42,w*.3,0,6.3);x.fill();x.fillStyle=bg;x.fillRect(w*.2,h*.46,w*.6,h*.04);x.fillRect(w*.2,h*.53,w*.6,h*.03);x.fillStyle='#f4ead6';x.font='800 27px Arial';x.textAlign='center';x.fillText(t,w/2,h*.83);x.font='600 13px Arial';x.fillText(s,w/2,h*.92);};
  slot('post1',144,192,poster('#7a1d16','#e8b04a','REGATA','DI SAN TELMO'));slot('post2',144,192,poster('#143a52','#e07a3a','PORTO','VECCHIO JAZZ'));slot('post3',144,192,poster('#2b2b2e','#c8c2b0','PRESIDIO','ARRUOLATI ORA'));
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=maxAniso;return t;
}
const NL=TOUCH?6:12; // lamps whose long reflections the wet ground draws
const REFL={uNL:{value:NL},uL:{value:Array.from({length:NL},()=>new THREE.Vector4())},uC:{value:Array.from({length:NL},()=>new V3())}};
// long vertical streaks of the lights on wet stone: for each light, how close this point is to where its reflection should be
const STREAK=`uniform int uNL;uniform vec4 uL[${NL}];uniform vec3 uC[${NL}];
vec3 streaks(vec3 P,float w){vec3 s=vec3(0.0);vec2 a=P.xz-cameraPosition.xz;float la=length(a)+0.001,cy=cameraPosition.y-P.y;
  for(int i=0;i<${NL};i++){if(i>=uNL)break;vec3 q=uL[i].xyz;vec2 b=q.xz-cameraPosition.xz;float lb=length(b)+0.001,c=dot(a,b)/(la*lb);if(c<0.2)continue;
    float lat=(a.x*b.y-a.y*b.x)/lb,r=log(la*(cy+q.y-P.y)/(lb*cy)),W=0.16+w*la*0.045;s+=uC[i]*exp(-lat*lat/(W*W))*exp(-r*r*(r>0.0?7.0:1.7))/(1.0+0.35*la);}
  return s;}\n`;
const RIPPLE=`vec2 rip(vec2 p,float t){vec2 i=floor(p),f=fract(p)-0.5;float h=ch(i),k=fract(t+h);vec2 o=f-(vec2(ch(i+3.1),ch(i+9.7))-0.5)*0.5;float d=length(o);float r=k*0.42;return o/(d+0.001)*sin((d-r)*62.0)*smoothstep(0.07,0.0,abs(d-r))*(1.0-k);}\n`;
function wetMat(tx,o){ // wet ground (or water): partly transparent, below it lies the mirrored city
  const m=new THREE.MeshStandardMaterial({map:tx&&tx.map,normalMap:tx&&tx.normalMap,roughnessMap:tx&&tx.roughnessMap,color:o.color||0xffffff,roughness:o.rough||1,metalness:0,transparent:true,depthWrite:true});
  m.defines.NORIM='';
  m.onBeforeCompile=sh=>{lmShader(sh);Object.assign(sh.uniforms,REFL,{uWet:{value:T.wet},uPud:{value:o.pud||.515}});let f=sh.fragmentShader;
    f=f.replace('#include <common>','#include <common>\nuniform sampler2D uWet;uniform float uPud;\n'+CITY_HASH+STREAK+RIPPLE);
    if(o.water)f=f.replace('#include <normal_fragment_maps>',`vec2 wv=vec2(0.0);for(int i=0;i<4;i++){float e=float(i);vec2 d=vec2(cos(e*2.1+0.4),sin(e*2.1+0.4));float k=1.1+e*0.9;wv+=d*cos(dot(vLP.xz,d)*k+uTime*(0.7+e*0.35))*0.035;}
      wv+=(rip(vLP.xz*1.7,uTime*0.9)+rip(vLP.xz*2.3+5.0,uTime*1.1))*0.05;float wet=1.0;normal=normalize((viewMatrix*vec4(normalize(vec3(wv.x,1.0,wv.y)),0.0)).xyz);`);
    else f=f.replace('#include <map_fragment>',`float wetN=texture2D(uWet,vLP.xz/41.0+0.13).r*0.66+texture2D(uWet,vLP.xz/11.0+0.37).r*0.34;float opn=smoothstep(0.35,0.9,texture2D(uLM,vLP.xz/uLS+0.5).a);
      float wet=smoothstep(uPud,uPud+0.045,wetN)*opn;\n#include <map_fragment>\ndiffuseColor.rgb*=mix(1.0,0.5,wet);`)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(0.9,roughnessFactor*0.75,opn),0.05,wet);')
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      vec2 wv=vec2(0.0);{float ds=length(vViewPosition);if(ds<22.0)wv=(rip(vLP.xz*2.6,uTime*1.5)+rip(vLP.xz*3.7+4.0,uTime*1.8)+rip(vLP.xz*5.1+8.0,uTime*1.3))*0.16*opn*(1.0-ds/22.0);}
      normal=normalize(mix(normal,normalize(vNormal),max(wet*0.96,0.65*smoothstep(6.0,40.0,length(vViewPosition))))+(viewMatrix*vec4(wv.x,0.0,wv.y,0.0)).xyz*(0.35+wet));`);
    f=f.replace('#include <opaque_fragment>',`vec3 Vd=normalize(cameraPosition-vLP);float F=pow(1.0-clamp(Vd.y+(wv.x+wv.y)*0.35,0.0,1.0),3.0);
      float stone=${o.water?'1.0':'(1.0-smoothstep(0.35,0.75,roughnessFactor))'};float mir=${o.water?'0.12+0.66*F':'mix(0.075*F*stone*opn,0.16+0.78*F,wet)'};
      float dst=length(cameraPosition-vLP);mir*=exp(-dst*0.006);
      outgoingLight+=streaks(vLP+vec3(wv.x,0.0,wv.y)*(0.8+dst*0.05),mix(1.0,0.45,wet))*(0.25+0.75*F)*${o.water?'1.0':'1.25*mix(0.25+1.1*stone,1.0,wet)*(0.12+0.88*opn)'}*exp(-dst*0.012)/(1.0-mir);
      outgoingLight+=uRim*0.16*pow(1.0-clamp(Vd.y,0.0,1.0),2.0)*(1.0-wet);diffuseColor.a=1.0-mir;\n#include <opaque_fragment>`);
    sh.fragmentShader=f;};
  m.customProgramCacheKey=()=>'wet'+(o.water?1:0);return m;
}
const WINDOW=`vec2 cell=floor(vMapUv),cf=fract(vMapUv);float w1=ch(cell+0.5),w2=ch(cell+17.3),w3=ch(cell+41.7);bool wLit=w1>uDark;
  vec3 wCol=w3<0.62?vec3(1.0,0.50,0.16):(w3<0.86?vec3(0.95,0.78,0.48):vec3(0.35,0.55,1.0)*(0.75+0.25*sin(uTime*3.0+w1*90.0)*sin(uTime*7.3+w2*50.0)));float wK=0.35+0.9*fract(w1*37.0);\n`;
function facadeMat(tx,dark){
  const m=std(tx.fac,{vertexColors:true}),grad=s=>s.replace(/texture2D\( (\w+), v\w+Uv \)/g,'textureGrad($1,mUv,gx,gy)');
  m.onBeforeCompile=sh=>{lmShader(sh);sh.uniforms.uDark={value:dark};let f=sh.fragmentShader;
    f=f.replace('#include <common>','#include <common>\nuniform float uDark;\n'+CITY_HASH)
     .replace('#include <map_fragment>',WINDOW+`vec2 mUv=vMapUv,gx=dFdx(vMapUv),gy=dFdy(vMapUv);bool shut=w2>0.70;float ax=abs(cf.x-0.5);bool inW=cf.y>0.15&&cf.y<0.82;
       if(shut&&inW){if(ax<0.2)mUv.x=cell.x+0.5+sign(cf.x-0.5)*(0.25+ax*0.95);else if(ax>0.248&&ax<0.445)mUv=vec2(vMapUv.x,cell.y+0.905+mod(cf.y,0.07));}
       else if(w2<0.22&&ax>0.248&&ax<0.445&&inW)mUv=vec2(vMapUv.x,cell.y+0.905+mod(cf.y,0.07));
       vec4 masks=textureGrad(roughnessMap,mUv,gx,gy);\n`+grad(THREE.ShaderChunk.map_fragment))
     .replace('#include <color_fragment>',`float hb=ch(floor(cell/16.0));vec3 shc=hb<0.4?vec3(0.07,0.17,0.12):(hb<0.7?vec3(0.20,0.10,0.06):vec3(0.10,0.14,0.20));diffuseColor.rgb*=mix(mix(vColor,shc,masks.b),vec3(0.6),masks.r);`)
     .replace('#include <roughnessmap_fragment>',grad(THREE.ShaderChunk.roughnessmap_fragment))
     .replace('#include <normal_fragment_maps>',grad(THREE.ShaderChunk.normal_fragment_maps))
     .replace('#include <emissivemap_fragment>',`if(wLit&&masks.r>0.05){vec3 Tn=vec3(vLN.z,0.0,-vLN.x),Vv=vLP-cameraPosition,d=vec3(dot(Vv,Tn)/3.0,Vv.y/3.2,-dot(Vv,vLN)/3.4)+1e-5; // a small room behind the glass
       vec3 q=vec3((d.x>0.0?1.0-cf.x:-cf.x)/d.x,(d.y>0.0?1.0-cf.y:-cf.y)/d.y,1.0/max(d.z,1e-4));float t=min(q.x,min(q.y,q.z));vec3 hp=vec3(cf,0.0)+d*t,l=hp-vec3(0.5,0.93,0.55);
       vec3 rc=t==q.z?vec3(0.75):(t==q.y?(d.y>0.0?vec3(1.0):vec3(0.28,0.22,0.18)):vec3(0.6));if(t==q.z){vec2 k=abs(hp.xy-vec2(0.3+0.4*w2,0.55));if(k.x<0.13&&k.y<0.11)rc*=0.35;if(hp.y<0.3&&abs(hp.x-w3)<0.3)rc*=0.3;}
       vec3 e=rc*(0.25+1.15/(1.0+9.0*dot(l,l)));float cu=step(0.45,w2)*smoothstep(0.03,0.09,ax-0.02-0.10*w3);e=mix(e,vec3(0.42+0.16*sin(cf.x*160.0))*(0.6+0.6*cf.y),cu*0.85);totalEmissiveRadiance+=e*wCol*wK*1.5*masks.r;}\n#include <emissivemap_fragment>`);
    sh.fragmentShader=f;};
  m.customProgramCacheKey=()=>'fac';return m;
}
// what lies under the wet ground: the same meshes upside down, with a cheap material
function mirrorMat(kind,map,mask,dark){
  return new THREE.ShaderMaterial({uniforms:{map:{value:map||null},mask:{value:mask||null},uDark:{value:dark||0},uFog:{value:FOG},uDen:{value:.01},...LMU},vertexColors:true,side:THREE.DoubleSide,
    vertexShader:`varying vec2 vMapUv;varying vec3 vC,vP;varying float vD;void main(){vMapUv=uv;vC=color;vec4 w=modelMatrix*vec4(position,1.0);vP=w.xyz;vec4 m=viewMatrix*w;vD=-m.z;gl_Position=projectionMatrix*m;}`,
    fragmentShader:`uniform sampler2D map,mask,uLM;uniform float uDark,uLS,uTime,uDen;uniform vec3 uFog;varying vec2 vMapUv;varying vec3 vC,vP;varying float vD;\n`+CITY_HASH+`void main(){if(vP.y>0.0)discard;vec3 c;
      ${kind==='fac'?`vec3 L=texture2D(uLM,vP.xz/uLS+0.5).rgb*exp(-max(-vP.y-4.0,0.0)*0.28);c=vC*texture2D(map,vMapUv).rgb*(vec3(0.05,0.06,0.085)+L*0.8);`+WINDOW+`if(wLit)c+=wCol*wK*1.1*texture2D(mask,vMapUv).r;`
      :kind==='sign'?`c=texture2D(map,vMapUv).rgb*vC;`:kind==='glow'?`c=min(vC,vec3(1.7));`:`vec3 L=texture2D(uLM,vP.xz/uLS+0.5).rgb;c=vC*(vec3(0.045,0.055,0.08)+L*0.6);`}
      float f=1.0-exp(-uDen*uDen*vD*vD);gl_FragColor=vec4(mix(c,uFog,f),1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`});
}
function cityMats(){
  if(CM)return CM;const tx=cityTextures(),at=signAtlas(),vc=o=>Object.assign({vertexColors:true},o);
  CM={fac:facadeMat(tx,.6),wall:std(T.concrete,vc({roughness:.8})),brick:std(tx.brick,vc({roughness:.85})),corr:std(tx.corr,vc({metalness:.1,roughness:1.05,normalScale:new THREE.Vector2(.7,.7)})),wood:std(T.wood,vc({roughness:.75})),slat:new THREE.MeshStandardMaterial({vertexColors:true,normalMap:tx.corr.normalMap,normalScale:new THREE.Vector2(.9,.9),roughness:.55,metalness:.3}),
    paint:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.34,metalness:.35}),glass:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.06,metalness:.6}),
    glow:new THREE.MeshBasicMaterial({vertexColors:true}),sign:new THREE.MeshBasicMaterial({map:at,vertexColors:true}),
    setts:wetMat(tx.setts,{}),slab:wetMat(T.asphalt,{color:0xa8a8b0,pud:.535}),water:wetMat(null,{water:true,color:0x05080b,rough:.08}),
    mFac:mirrorMat('fac',tx.fac.map,tx.fac.roughnessMap,.6),mWall:mirrorMat('wall'),mGlow:mirrorMat('glow'),mSign:mirrorMat('sign',at),
    mSky:new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{uTop:{value:new V3()},uBot:{value:new V3()},uCl:{value:new V3()},uSun:{value:sunDir},n:{value:T.wet}},vertexShader:`varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+vec3(cameraPosition.x,0.0,cameraPosition.z),1.0);}`, // the sky seen in the puddles
      fragmentShader:`uniform vec3 uTop,uBot,uCl,uSun;uniform sampler2D n;varying vec3 vP;void main(){vec3 d=normalize(vP);d.y=-d.y;float y=max(d.y,0.0);vec2 q=d.xz/(y+0.12)*0.09;float c=texture2D(n,q).r*0.7+texture2D(n,q*3.1).r*0.3;
       vec3 k=mix(mix(uBot,uTop,pow(y,0.45)),uCl,smoothstep(0.42,0.68,c)*(0.35+0.65*smoothstep(0.0,0.3,y)));k+=vec3(1.6,1.7,1.9)*smoothstep(0.9993,0.9996,dot(d,uSun))+uCl*3.0*pow(max(dot(d,uSun),0.0),24.0);gl_FragColor=vec4(k,1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`}),
    // light cones and halos: additive, one mesh each
    halo:new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexColors:true,vertexShader:`varying vec2 vU;varying vec3 vC;void main(){vU=uv*2.0-1.0;vC=color;vec4 m=viewMatrix*vec4(position,1.0);m.xy+=vU*normal.x;m.z+=normal.x*0.15;gl_Position=projectionMatrix*m;}`, // normal.x = size: they always face the eye
      fragmentShader:`varying vec2 vU;varying vec3 vC;void main(){float d=length(vU);float a=pow(max(1.0-d,0.0),2.6);gl_FragColor=vec4(vC*a,1.0);}`}),
    cone:new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexColors:true,side:THREE.DoubleSide,uniforms:{uTime:LMU.uTime},vertexShader:`varying vec2 vU;varying vec3 vC,vN,vW;void main(){vU=uv;vC=color;vW=position;vN=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.0);}`,
      fragmentShader:`uniform float uTime;varying vec2 vU;varying vec3 vC,vN,vW;void main(){vec3 v=normalize(cameraPosition-vW);float e=abs(dot(normalize(vN.xz+0.0001),normalize(v.xz+0.0001)));float s=0.7+0.3*sin(vW.x*31.0+vW.z*23.0)*sin(vW.y*5.0+uTime*26.0+vW.x*9.0);gl_FragColor=vec4(vC*pow(e,2.2)*vU.y*vU.y*s,1.0);}`}),
  };
  return CM;
}
// keep the NL most important lamps for the reflections: near, lit side towards the eye, not hidden by a building
const _lk=[],_lf=new V3();let lampT=0;
function cityTick(dt){
  LMU.uTime.value=time%1000;if(!cityLamps.length)return;const e=eyeW;lampT-=dt;
  if(lampT<=0){lampT=.1;_lk.length=0;camera.getWorldDirection(_lf);
    for(const l of cityLamps){if(l.s===undefined)l.s=0;const d=Math.hypot(l.x-e.x,l.z-e.z);l.d=d;l.on=!l.dead&&d<46&&(l.x-e.x)*_lf.x+(l.z-e.z)*_lf.z>-1&&(l.nx===undefined||(e.x-l.x)*l.nx+(e.z-l.z)*l.nz>-.5)&&!segBlocked({x:e.x,y:Math.max(e.y,1.7),z:e.z},{x:l.x+(l.nx||0)*.5,y:Math.min(l.y,3.4),z:l.z+(l.nz||0)*.5});if(l.on||l.s>.02)_lk.push(l);}
    _lk.sort((a,b)=>a.d-b.d);}
  const nl=REFL.uNL.value=VR.on?6:NL,far=_lk.length>nl?_lk[nl].d:46;
  for(let i=0;i<NL;i++){const l=_lk[i],u=REFL.uL.value[i],c=REFL.uC.value[i];if(!l){c.set(0,0,0);continue;}
    l.s=damp(l.s,l.on?1:0,10,dt);const k=l.s*(1-smooth(far*.7,far,l.d));u.set(l.x,l.y,l.z,1);c.set(l.c[0]*k,l.c[1]*k,l.c[2]*k);}
  if(CM)for(const k of ['mFac','mWall','mGlow','mSign'])CM[k].uniforms.uDen.value=scene.fog.density;
}
