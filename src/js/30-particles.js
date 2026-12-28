/* ================================================================== PARTICLES */
/* Camera-facing squares drawn in one go (instanced), from a fixed pool: nothing is allocated while playing.
   kind: 0 soft dot, 1 puff (smoke, dust; flame if additive), 2 streak along the speed (sparks), 3 fireball that burns out into smoke. Left out, it is guessed from size and life. */
const FXN=TOUCH?.55:1,fxFog={value:.0026},fxLit={value:new V3(1,1,1)}; // number of particles, fog, light of the map on the smoke
class PSys{
  constructor(max,additive){this.max=max;this.additive=additive;this.n=0;this.rot=0;this.P=new Float32Array(max*20); // x y z vx vy vz t ttl s0 s1 r g b a grav drag kind+seed spin - -
    const B=this.buf=new THREE.InstancedInterleavedBuffer(new Float32Array(max*14),14);B.setUsage(THREE.DynamicDrawUsage);
    const g=this.geo=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3));g.setIndex([0,1,2,0,2,3]);
    [['iA',4,0],['iB',4,4],['iC',4,8],['iD',2,12]].forEach(([k,n,o])=>g.setAttribute(k,new THREE.InterleavedBufferAttribute(B,n,o)));g.instanceCount=0;
    this.mat=new THREE.ShaderMaterial({uniforms:{uG:{value:GR},uNz:{value:T.wet},uFog:fxFog,uLit:fxLit},transparent:true,depthWrite:false,blending:additive?THREE.AdditiveBlending:THREE.NormalBlending,
      vertexShader:`attribute vec4 iA,iB,iC;attribute vec2 iD;varying vec4 vC;varying vec4 vP;varying vec3 vK;varying vec2 vS;uniform float uFog;uniform vec4 uG[7];
       void main(){vC=iB;float k=floor(iC.w),sd=fract(iC.w);vec4 mv=viewMatrix*vec4(iA.xyz,1.0);vec2 c=position.xy;vP.xy=c;vec3 o;
        if(k==2.0){vec3 v=(viewMatrix*vec4(iC.xyz,0.0)).xyz;vec2 d=v.xy-mv.xy*v.z/min(mv.z,-0.1);float l=length(d);d=l>0.001?d/l:vec2(0.0,1.0);o=vec3(d*c.y*(iA.w+l*0.032)+vec2(d.y,-d.x)*c.x*iA.w,0.0);}
        else{float a=iD.x,s=sin(a),q=cos(a);o=vec3(c.x*q-c.y*s,c.x*s+c.y*q,0.0)*iA.w;}
        mv.xyz+=o;float ds=-mv.z;vP.z=iA.y+dot(vec3(viewMatrix[1]),o);vP.w=exp(-uFog*uFog*ds*ds);vK=vec3(k,sd,iD.y);
        vec2 sn=(viewMatrix*vec4(uG[4].xyz,0.0)).xy;float s=sin(iD.x),q=cos(iD.x);vS=vec2(sn.x*q+sn.y*s,-sn.x*s+sn.y*q);
        if(k==1.0||k==3.0)vC.a*=smoothstep(0.2,1.3,ds);gl_Position=projectionMatrix*mv;}`,
      fragmentShader:UG+`uniform sampler2D uNz;uniform vec3 uLit;varying vec4 vC;varying vec4 vP;varying vec3 vK;varying vec2 vS;
       void main(){float r=length(vP.xy)*2.0,a;vec3 c=vC.rgb;if(r>=1.0)discard;
        if(vK.x==1.0||vK.x==3.0){vec2 u=vP.xy*0.34+vec2(vK.y*7.31,vK.y*3.17)+vK.z*0.05;float n=texture2D(uNz,u).r*0.62+texture2D(uNz,u*2.6+0.3).g*0.38,d=(1.0-r)*1.15+(n-0.5)*2.1;
         float m=texture2D(uNz,u+vS*0.035).r*0.62+texture2D(uNz,(u+vS*0.035)*2.6+0.3).g*0.38;
         ${additive?`d-=vK.z*0.75;a=smoothstep(0.02,0.5,d);c*=mix(vec3(0.45,0.16,0.05),vec3(1.0),smoothstep(0.1,0.85,d));`
         :`a=smoothstep(0.0,0.62,d-vK.z*0.28)*smoothstep(1.0,0.72,r);c*=uLit*clamp(0.86+dot(vP.xy,vS)*0.55+(n-m)*2.4,0.3,1.7);
         if(vK.x==3.0){float h=clamp(d*0.75+(n-0.5)*1.6-vK.z*2.9+0.30,0.0,1.6);vec3 f=mix(vec3(0.9,0.09,0.008),vec3(3.4,1.0,0.13),smoothstep(0.08,0.55,h));f=mix(f,vec3(9.0,5.2,1.8),smoothstep(0.62,1.25,h));c=mix(c,f,smoothstep(0.0,0.22,h));}`}
         a*=smoothstep(-0.05,0.55,vP.z);}
        else{a=1.0-r;a*=a*(0.6+0.4*a);a*=1.6;}
        ${additive?'c*=vP.w;':'c=mix(uG[3].rgb,c,vP.w);'}
        gl_FragColor=vec4(c,vC.a*a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
       }`});
    this.mesh=new THREE.Mesh(g,this.mat);this.mesh.frustumCulled=false;this.mesh.renderOrder=additive?6:5;scene.add(this.mesh);}
  add(x,y,z,vx,vy,vz,ttl,s0,s1,r,g,b,a,grav=0,drag=0,kind=-1){
    if(kind<0)kind=this.additive?(ttl<.2||s0>s1?(s0<.2?2:0):s1>.3?1:0):(Math.max(s0,s1)>.24?1:0);
    if(kind===1||kind===3){s0*=1.35;s1*=1.35;}
    let i=this.n;if(i>=this.max)i=this.rot=(this.rot+1)%this.max;else this.n++;
    const P=this.P,o=i*20;P[o]=x;P[o+1]=y;P[o+2]=z;P[o+3]=vx;P[o+4]=vy;P[o+5]=vz;P[o+6]=0;P[o+7]=ttl;P[o+8]=s0;P[o+9]=s1;P[o+10]=r;P[o+11]=g;P[o+12]=b;P[o+13]=a;P[o+14]=grav;P[o+15]=drag;P[o+16]=kind+Math.random()*.98;P[o+17]=(Math.random()-.5)*1.2;P[o+18]=Math.random()*6.28;}
  update(dt){const P=this.P,A=this.buf.array;let n=this.n;
    for(let i=0;i<n;i++){const o=i*20,t=P[o+6]+=dt;if(t>=P[o+7]){n--;if(i<n)P.copyWithin(o,n*20,n*20+20);i--;continue;} // the last one takes the place of the dead one (and is updated next)
      const k=P[o+15]?Math.exp(-P[o+15]*dt):1,gr=P[o+14];
      P[o+3]*=k;P[o+4]=P[o+4]*k-gr*dt;P[o+5]*=k;P[o]+=P[o+3]*dt;P[o+1]+=P[o+4]*dt;P[o+2]+=P[o+5]*dt;
      if(gr>0&&P[o+1]<.03){P[o+1]=.03;P[o+4]*=-.3;P[o+3]*=.6;P[o+5]*=.6;}
      const f=t/P[o+7],q=i*14,kd=P[o+16]|0,big=kd===1||kd===3;
      A[q]=P[o];A[q+1]=P[o+1];A[q+2]=P[o+2];A[q+3]=big?P[o+8]+(P[o+9]-P[o+8])*(1-(1-f)*(1-f)):P[o+8]+(P[o+9]-P[o+8])*f; // puffs swell fast, then slow down
      A[q+4]=P[o+10];A[q+5]=P[o+11];A[q+6]=P[o+12];A[q+7]=P[o+13]*(this.additive?1-f*f:(big?Math.min(1,(1-f)*1.7):1-f)*Math.min(1,f*(kd===3?40:12)));
      A[q+8]=P[o+3];A[q+9]=P[o+4];A[q+10]=P[o+5];A[q+11]=P[o+16];A[q+12]=P[o+18]+P[o+17]*t;A[q+13]=f;}
    this.n=n;this.geo.instanceCount=n;this.mesh.visible=n>0;if(n){this.buf.clearUpdateRanges();this.buf.addUpdateRange(0,n*14);this.buf.needsUpdate=true;}}
}
const smoke=new PSys(TOUCH?420:900,false), fire=new PSys(TOUCH?420:900,true);
const _rv=new V3();
function rsphere(s){_rv.set(Math.random()*2-1,Math.random()*2-1,Math.random()*2-1);if(_rv.lengthSq()>1)return rsphere(s);return _rv.multiplyScalar(s);}
function sparks(p,n,speed,nrm){for(let i=0;i<n;i++){const v=rsphere(speed);if(nrm)v.addScaledVector(nrm,speed*.7);
  fire.add(p.x,p.y,p.z,v.x,v.y,v.z,rand(.2,.6),.035,.012,9,5,1.8,1,9,.5,2);}}
function dust(p,nrm,r,g,b,n=5){for(let i=0;i<n;i++){const v=rsphere(.8);v.addScaledVector(nrm,rand(.5,2));
  smoke.add(p.x,p.y,p.z,v.x,v.y,v.z,rand(.4,.9),.12,rand(.5,.9),r,g,b,.45,-.2,2);}}
// a bullet (or a blade) hits a surface: chips, dust, sparks and the mark, by material: 'metal' 'concrete' 'wood' 'glass' 'snow' 'sand' (userData.surface)
const IMPACT={ // dust colour, puffs, speed; chips: colour and number; mark: cell of the atlas and size
  concrete:{d:[.50,.47,.43],n:3,v:2.4,c:[.42,.40,.37],k:5,m:-1,s:.30},wood:{d:[.42,.32,.21],n:2,v:1.6,c:[.50,.36,.20],k:7,m:3,s:.20},metal:{d:[.35,.35,.36],n:1,v:.8,k:0,m:2,s:.13},
  glass:{d:[.75,.80,.84],n:1,v:1,c:[.85,.95,1],k:8,m:4,s:.34},snow:{d:[.90,.93,.98],n:5,v:2.9,c:[.95,.97,1],k:6,m:5,s:.26},sand:{d:[.66,.52,.36],n:5,v:3.2,c:[.60,.47,.32],k:6,m:5,s:.26}};
function impactFx(p,n,surface,mark=true){
  const I=IMPACT[surface]||IMPACT.concrete;if(mark)addDecal(p,n,I.s*rand(.8,1.25),surface);
  for(let i=0,q=Math.ceil(I.n*FXN);i<q;i++){const v=rsphere(.5),j=i?rand(.3,.8):1;smoke.add(p.x,p.y,p.z,v.x+n.x*I.v*j,v.y+n.y*I.v*j+.3,v.z+n.z*I.v*j,rand(.45,1.1),.08,i?rand(.5,.9):.45,I.d[0],I.d[1],I.d[2],.55,.6,3.2);}
  for(let i=0,q=Math.ceil(I.k*FXN);i<q;i++){const v=rsphere(1.7);smoke.add(p.x,p.y,p.z,v.x+n.x*2.4,v.y+n.y*2.4+1,v.z+n.z*2.4,rand(.35,.7),rand(.025,.06),.02,I.c[0],I.c[1],I.c[2],1,11,.6,0);}
  if(surface==='metal'){sparks(p,Math.ceil(8*FXN),3.4,n);fire.add(p.x+n.x*.02,p.y+n.y*.02,p.z+n.z*.02,0,0,0,.06,.4,.1,6,4,2,1,0,0,0);}
  else if(surface!=='snow'&&surface!=='sand'&&surface!=='wood'&&Math.random()<.4)sparks(p,2,2,n);
}

// transient lights
const flashes=[];for(let i=0;i<3;i++){const l=new THREE.PointLight(0xffaa55,0,34,2);scene.add(l);flashes.push({l,t:1,dur:1,peak:0});}
function flashLight(p,peak,dur,color=0xffa050){let f=flashes[0];for(const x of flashes)if(x.t/x.dur>f.t/f.dur)f=x;f.l.position.copy(p);f.l.color.set(color);f.peak=peak;f.dur=dur;f.t=0;}

// Marks on the surfaces: one atlas of 4x2 drawings (0-1 concrete, 2 metal, 3 wood, 4 glass, 5 snow/sand, 6 burn, 7 blood), one draw call per pool
const markRT=mkRT(TOUCH?512:1024,{colorSpace:THREE.SRGBColorSpace,wrapS:THREE.ClampToEdgeWrapping,wrapT:THREE.ClampToEdgeWrapping});
{const m=fsMat({uN:{value:nzRT.texture}},`uniform sampler2D uN;
  void main(){vec2 q=vUv*vec2(4.0,2.0),id=floor(q),p=(fract(q)*2.0-1.0)*1.04;float k=id.x+id.y*4.0,r=length(p),a=atan(p.y,p.x);
   vec4 n=texture2D(uN,p*0.21+k*0.13+0.5),f=texture2D(uN,p*0.63+k*0.31),g=texture2D(uN,vec2(a*0.159+k*0.1,0.3+r*0.06));
   float w=r+(n.r-0.5)*0.5+(f.r-0.5)*0.25,ray=g.b;vec3 c=vec3(0.02);float o=0.0;
   if(k<1.5){float pit=smoothstep(0.17,0.11,w),cr=smoothstep(0.50,0.42,w+k*0.07),ck=smoothstep(0.60,0.68,ray)*smoothstep(0.95,0.35,r);c=mix(vec3(0.36,0.34,0.31)*(0.6+f.r*0.8),vec3(0.012),pit);o=max(cr*0.9,pit);c=mix(c,vec3(0.03),ck*(1.0-cr));o=max(o,ck*0.7);}
   else if(k<2.5){float e=r+(f.r-0.5)*0.12,pit=smoothstep(0.26,0.20,e),rim=smoothstep(0.44,0.36,e)*(1.0-pit);c=mix(vec3(0.02),vec3(0.62,0.60,0.57)*(0.6+f.a*0.6),rim);o=max(max(pit,rim*0.95),smoothstep(0.95,0.35,r+(n.r-0.5)*0.5)*0.45);}
   else if(k<3.5){float e=length(p*vec2(1.0,0.45))+(texture2D(uN,vec2(p.x*0.5,p.y*0.05)).b-0.5)*0.75,pit=smoothstep(0.17,0.10,e),sp=smoothstep(0.44,0.34,e);c=mix(vec3(0.50,0.33,0.16)*(0.5+f.b),vec3(0.015,0.01,0.006),pit);o=max(pit,sp*0.9)*smoothstep(1.0,0.8,r);}
   else if(k<4.5){float pit=smoothstep(0.12,0.09,r),ck=max(smoothstep(0.62,0.66,ray),smoothstep(0.035,0.0,abs(fract(r*3.2+n.r*0.6)-0.5))*0.7)*smoothstep(1.0,0.3,r);c=mix(vec3(0.75,0.85,0.9),vec3(0.02),pit);o=max(pit,max(ck,smoothstep(0.3,0.1,w)*0.6));}
   else if(k<5.5){float e=r+(n.r-0.5)*0.3;c=mix(vec3(0.05,0.045,0.04),vec3(0.75),smoothstep(0.38,0.6,e));o=(smoothstep(0.5,0.1,e)*0.6+smoothstep(0.18,0.0,abs(e-0.6))*0.22)*smoothstep(1.0,0.8,r);}
   else if(k<6.5){float e=w+(ray-0.5)*0.7*smoothstep(0.2,0.8,r);c=vec3(0.010,0.009,0.008)+vec3(0.05,0.045,0.04)*smoothstep(0.35,0.8,e)*f.r;o=smoothstep(0.92,0.30,e)*0.92*smoothstep(1.0,0.85,r);}
   else{float e=r+(n.g-0.5)*1.1+(f.r-0.5)*0.35;c=mix(vec3(0.045,0.002,0.002),vec3(0.13,0.006,0.005),smoothstep(0.1,0.5,e)*f.g*1.6);o=smoothstep(0.56,0.46,e)*0.93*smoothstep(1.0,0.85,r);}
   gl_FragColor=vec4(c,o);}`);paint([m],()=>fsDraw(m,markRT));flushBakes();}
const markMat=new THREE.MeshStandardMaterial({map:markRT.texture,transparent:true,depthWrite:false,roughness:.75,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
markMat.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float aCell;').replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=(uv+vec2(mod(aCell,4.0),floor(aCell*0.25+0.01)))*vec2(0.25,0.5);');};
const _mm=new THREE.Matrix4(),_mq=new THREE.Quaternion(),_mr=new THREE.Quaternion(),_ms=new V3(),_dv=new V3(),AX_Z=new V3(0,0,1);
class Marks{ // round-robin pool of flat marks; `visible=false` empties it (loadMap and resetGame treat it like the old lists of meshes)
  constructor(max){this.max=max;this.i=0;this.pos=[];const g=new THREE.PlaneGeometry(1,1);this.cell=new THREE.InstancedBufferAttribute(new Float32Array(max),1);g.setAttribute('aCell',this.cell);
    const m=this.mesh=new THREE.InstancedMesh(g,markMat,max);m.frustumCulled=false;m.receiveShadow=true;m.renderOrder=2;m.count=0;scene.add(m);}
  add(p,n,size,cell,off=.006){const i=this.i++%this.max,m=this.mesh;_mq.setFromUnitVectors(AX_Z,n).multiply(_mr.setFromAxisAngle(AX_Z,Math.random()*6.283));_dv.copy(p).addScaledVector(n,off);
    m.setMatrixAt(i,_mm.compose(_dv,_mq,_ms.setScalar(size)));this.cell.array[i]=cell;this.cell.needsUpdate=m.instanceMatrix.needsUpdate=true;m.count=Math.min(this.max,this.i);(this.pos[i]||(this.pos[i]=new V3())).copy(_dv);}
  clearBox(c){const q=this.pos,e=.05;for(let i=0;i<this.mesh.count;i++){const p=q[i];if(p.x>c.min.x-e&&p.x<c.max.x+e&&p.y>c.min.y-e&&p.y<c.max.y+e&&p.z>c.min.z-e&&p.z<c.max.z+e){p.y=-99;this.mesh.setMatrixAt(i,_mm.makeScale(0,0,0));this.mesh.instanceMatrix.needsUpdate=true;}}}
  set visible(v){if(!v){this.i=0;this.mesh.count=0;}}
}
const decals=[new Marks(TOUCH?70:140)],scorches=[new Marks(24)],bloods=[new Marks(50)],UP=new V3(0,1,0);
function clearMarks(c){decals[0].clearBox(c);scorches[0].clearBox(c);} // the thing they were on is gone
function addDecal(p,n,size,surface){const m=(IMPACT[surface]||IMPACT.concrete).m;decals[0].add(p,n,size,m<0?Math.random()*2|0:m);}
function addScorch(x,z,y,size){scorches[0].add(_rv.set(x,y,z),UP,size,6,.014);}
function addBlood(x,z,size){bloods[0].add(_rv.set(x,0,z),UP,size*1.25,7,.016);}
function bloodSpray(p,dir,n){for(let i=0,q=Math.ceil(n*FXN);i<q;i++){const v=rsphere(1.6);smoke.add(p.x,p.y,p.z,v.x+(dir?dir.x*2.5:0),v.y+1.2+(dir?dir.y*1.5:0),v.z+(dir?dir.z*2.5:0),rand(.35,.8),.05,.12,.40,.015,.015,.9,9,1.4,0);}
  if(n>4)smoke.add(p.x,p.y,p.z,dir?dir.x*1.5:0,.4,dir?dir.z*1.5:0,.35,.1,.5,.30,.012,.012,.55,1,3);}
function bloodSplat(p){bloodSpray({x:p.x,y:p.y+1.2,z:p.z},null,18);addBlood(p.x,p.z,rand(1.6,2.4));addBlood(p.x+rand(-.8,.8),p.z+rand(-.8,.8),rand(.7,1.2));}

// tracers: a bright head and a tail that fades
const tracerGeo=(()=>{const q=[],c=[];for(const a of [0,1]){const p=(s,z)=>[a?0:s,a?s:0,z];for(const [s,z,k] of [[-1,-.5,0],[1,-.5,0],[1,.5,1],[-1,-.5,0],[1,.5,1],[-1,.5,1]]){q.push(...p(s*(k?.022:.008),z));c.push(k,k*k,k*k);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(q,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g;})();
const tracerMat=new THREE.MeshBasicMaterial({color:new THREE.Color(11,6.4,2.4),vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
const tracers=[];for(let i=0;i<28;i++){const m=new THREE.Mesh(tracerGeo,tracerMat);m.visible=false;m.frustumCulled=false;scene.add(m);tracers.push({m,from:new V3(),to:new V3(),t:0,dur:0,dist:0,on:false});}
function addTracer(from,to){const tr=tracers.find(t=>!t.on);if(!tr)return;tr.from.copy(from);tr.to.copy(to);tr.dist=from.distanceTo(to);if(tr.dist<3)return;tr.dur=tr.dist/260;tr.t=0;tr.on=true;tr.m.visible=true;}

// Ground ring of an explosion: dust pushed outwards
const ringMat=()=>new THREE.ShaderMaterial({uniforms:{uK:{value:0},uNz:{value:T.wet},uLit:fxLit,uG:{value:GR}},transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5,
  vertexShader:'varying vec2 vP;void main(){vP=position.xy*2.0;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:`uniform float uK;uniform sampler2D uNz;uniform vec3 uLit;varying vec2 vP;void main(){float r=length(vP),n=texture2D(uNz,vP*0.4).r,a=smoothstep(0.55,0.95,r+(n-0.5)*0.7)*smoothstep(1.0,0.86,r+(n-0.5)*0.25);gl_FragColor=vec4(mix(vec3(0.62,0.55,0.46)*uLit,vec3(5.0,2.6,1.0),(1.0-uK)*(1.0-uK)*0.6),a*(1.0-uK)*0.5);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`});
const rings=[0,1,2].map(()=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),ringMat());m.rotation.x=-Math.PI/2;m.visible=false;m.frustumCulled=false;scene.add(m);return {m,t:9,r:1};});let ringI=0;
function addRing(x,y,z,r){const q=rings[ringI++%rings.length];q.m.position.set(x,y+.03,z);q.r=r;q.t=0;q.m.visible=true;}

/* Lasting fires, for the maps: addFire(x,y,z,scale) in build() (or during a match); returns {off()}. Flames, glow on the ground, smoke; the nearest one also gives light. All gone when the map changes. */
const FIRES=[],FIRE_MAX=24;
const fireM=(()=>{const p=[],w=[];for(let k=0;k<3;k++)for(const [x,y] of [[-.5,0],[.5,0],[.5,1],[-.5,0],[.5,1],[-.5,1]]){p.push(x,y,0);w.push(k);}
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('part',new THREE.Float32BufferAttribute(w,1));g.setAttribute('iF',new THREE.InstancedBufferAttribute(new Float32Array(FIRE_MAX*4),4));g.instanceCount=0;
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{uTime:{value:0},uNz:{value:T.wet},uG:{value:GR}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
    vertexShader:`attribute float part;attribute vec4 iF;varying vec3 vU;varying float vS;void main(){vS=fract(iF.x*0.37+iF.z*0.71)+part*0.37;vU=vec3(position.xy,part);vec3 w=iF.xyz;
      if(part>1.5)w+=vec3(position.x,0.02/iF.w,position.y-0.5)*iF.w*5.0;
      else{vec3 r=normalize(vec3(viewMatrix[0][0],0.0,viewMatrix[2][0]));w+=(r*position.x*(1.25-part*0.3)+vec3(0.0,position.y*(1.75-part*0.45)-0.08,0.0)-normalize(vec3(viewMatrix[0][2],0.0,viewMatrix[2][2]))*-0.12*part)*iF.w;}
      gl_Position=projectionMatrix*viewMatrix*vec4(w,1.0);}`,
    fragmentShader:`uniform float uTime;uniform sampler2D uNz;varying vec3 vU;varying float vS;void main(){float t=uTime+vS*9.0;vec3 c;float a;
      if(vU.z>1.5){float r=length(vU.xy-vec2(0.0,0.5))*2.0;a=smoothstep(1.0,0.0,r);a*=a*(0.8+0.2*sin(t*11.0)*sin(t*7.3));c=vec3(0.65,0.24,0.05);}
      else{vec2 u=vU.xy;float n=texture2D(uNz,vec2(u.x*0.22+vS,u.y*0.20-t*0.34)).r*0.6+texture2D(uNz,vec2(u.x*0.50-vS,u.y*0.42-t*0.62)).g*0.4;
        n=(n-0.5)*2.6;float x=abs(u.x+n*0.16*(0.3+u.y))*2.0,d=0.72-x*x*1.25-u.y*(0.85+x*0.5)+n*(0.55+u.y*0.8);d=d*smoothstep(0.0,0.05,u.y)-max(0.0,0.16-u.y)*x*x*5.0;
        a=smoothstep(0.02,0.26,d)*smoothstep(1.0,0.8,u.y)*smoothstep(1.0,0.8,x);c=mix(vec3(0.75,0.10,0.01),vec3(2.3,0.72,0.10),smoothstep(0.08,0.42,d));c=mix(c,vec3(4.2,2.3,0.7),smoothstep(0.42,0.95,d));}
      gl_FragColor=vec4(c,a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}));m.frustumCulled=false;m.visible=false;m.renderOrder=4;scene.add(m);return m;})();
const fireL=new THREE.PointLight(0xff8a3a,0,16,2);scene.add(fireL);
function fireBuf(){const a=fireM.geometry.attributes.iF;FIRES.forEach((f,i)=>a.setXYZW(i,f.x,f.y,f.z,f.s));a.needsUpdate=true;fireM.geometry.instanceCount=FIRES.length;fireM.visible=FIRES.length>0;}
function addFire(x,y,z,s=1){const f={x,y,z,s,t:Math.random(),off(){const i=FIRES.indexOf(f);if(i>=0){FIRES.splice(i,1);fireBuf();}}};if(FIRES.length<FIRE_MAX){FIRES.push(f);fireBuf();}return f;}
function clearFires(){FIRES.length=0;fireBuf();for(const s of [smoke,fire])s.n=0;}
function updateFires(dt){
  let n=null,nd=45*45;for(const f of FIRES){const dx=f.x-eyeW.x,dz=f.z-eyeW.z,d=dx*dx+dz*dz;if(d<nd){nd=d;n=f;}
    f.t-=dt;if(f.t<=0){f.t=rand(.16,.3)/FXN;if(d<80*80){const s=f.s;smoke.add(f.x+rand(-.2,.2)*s,f.y+1.3*s,f.z+rand(-.2,.2)*s,rand(-.1,.35),rand(1.2,1.9),rand(-.2,.2),rand(2.6,4.2),.5*s,rand(1.8,2.8)*s,.07,.065,.06,.5,-.12,.35);
      if(Math.random()<.5)fire.add(f.x+rand(-.3,.3)*s,f.y+rand(.3,1)*s,f.z+rand(-.3,.3)*s,rand(-.5,.7),rand(1.2,2.6),rand(-.5,.5),rand(.7,1.6),.035,.015,8,3.4,.8,1,-.6,.4,0);}}}
  if(n){fireL.position.set(n.x,n.y+.9*n.s,n.z);fireL.intensity=14*n.s*(.8+.2*Math.sin(time*13)*Math.sin(time*7.7));fireL.distance=9+5*n.s;}else fireL.intensity=0;
  fireM.material.uniforms.uTime.value=time;
}
// smooth camera shake: three independent waves (pitch, yaw, roll), about -.5 .. .5
const shk=i=>(Math.sin(time*(37+i*7.3)+i*2.1)*.5+Math.sin(time*(61-i*5.7)+i*4.4)*.3+Math.sin(time*(97+i*3.1)+i)*.2)*.55;
