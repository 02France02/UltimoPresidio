/* ================================================================== WRECKING: how the pieces of the map (piece() in 20-world) crack, bend and come down */
// A piece goes through st 0 whole, 1 cracked, 2 badly damaged, 3 gone (what is left lies on the ground and stops nobody). Only the leader takes the hit points away; the guests receive the state.
// Nothing big is made during the match: the vertices of a piece are bent inside the baked meshes (and put back from a copy), cracks, jagged edges, rubble and flying bits are instances from fixed pools.

// ---------------------------------------------------------------- pools
const WZERO=new THREE.Matrix4().makeScale(0,0,0),_wm=new THREE.Matrix4(),_wx=new V3(),_wy=new V3(),_wz=new V3(),_wp=new V3(),_wq=new THREE.Quaternion(),_ws=new V3(),_we=new THREE.Euler();
class WPool{ // instances owned by whoever took them (a list of numbers); when they run out the oldest is taken away from its owner
  constructor(geo,mat,max,z=0){const m=this.mesh=new THREE.InstancedMesh(geo,mat,max);this.max=max;this.own=[];this.free=[];this.next=0;this.top=0;m.count=1;m.setMatrixAt(0,_wm.makeScale(0,0,0));m.visible=false; /* never zero: warm() must really draw it, or the driver builds the program at the first blast */m.frustumCulled=false;m.receiveShadow=true;m.renderOrder=z;
    m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(max*3).fill(1),3);this.cell=geo.attributes.aCell||null;scene.add(m);}
  put(list,mat,r=1,g=1,b=1,cell=0){let i;if(this.free.length)i=this.free.pop();else if(this.top<this.max)i=this.top++;else{i=this.next;this.next=(i+1)%this.max;const l=this.own[i];if(l)cut(l,i);}
    this.own[i]=list;list.push(i);const m=this.mesh;m.setMatrixAt(i,mat);m.instanceColor.setXYZ(i,r,g,b);if(this.cell){this.cell.array[i]=cell;this.cell.needsUpdate=true;}m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;m.count=this.top;m.visible=true;return i;}
  drop(list){for(const i of list){this.own[i]=null;this.free.push(i);this.mesh.setMatrixAt(i,WZERO);}if(list.length)this.mesh.instanceMatrix.needsUpdate=true;list.length=0;}
  clear(){for(const l of this.own)if(l)l.length=0;this.own.length=this.free.length=this.next=this.top=0;this.mesh.count=1;this.mesh.setMatrixAt(0,WZERO);this.mesh.instanceMatrix.needsUpdate=true;this.mesh.visible=false;}
}
const wBasis=(x,y,z,X,Y,Z,sx,sy,sz)=>_wm.makeBasis(_wx.set(...X).multiplyScalar(sx),_wy.set(...Y).multiplyScalar(sy),_wz.set(...Z).multiplyScalar(sz)).setPosition(x,y,z);
// geometry with flat faces and its own shades (vertex colours, multiplied by the colour of the instance)
const wGeo=(P,C)=>{const g=new THREE.BufferGeometry(),n=P.length/3,uv=new Float32Array(n*2);for(let i=0;i<n;i++){uv[i*2]=(P[i*3]+P[i*3+2])*.6;uv[i*2+1]=(P[i*3+1]+P[i*3+2])*.6;}
  g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();return g;};
const wq4=(P,C,a,b,c,d,k)=>{P.push(...a,...b,...c,...a,...c,...d);for(let i=0;i<6;i++)C.push(...k);};
const edgeGeo=(()=>{const q=mulberry(5),P=[],C=[],n=10,H=Array.from({length:n+1},(_,i)=>(i%2?.35:.75)*(.5+q())),x=i=>-.5+i/n; // broken masonry along x: jagged top, brick inside
  for(let i=0;i<n;i++){const a=H[i],b=H[i+1],a2=a*(.6+q()*.7),b2=(H[i+1]*(.6+((i*7)%5)*.14));wq4(P,C,[x(i),0,.5],[x(i+1),0,.5],[x(i+1),b,.5],[x(i),a,.5],[1,1,1]);wq4(P,C,[x(i+1),0,-.5],[x(i),0,-.5],[x(i),a2,-.5],[x(i+1),b2,-.5],[1,1,1]);wq4(P,C,[x(i),a,.5],[x(i+1),b,.5],[x(i+1),b2,-.5],[x(i),a2,-.5],i%3?[.70,.50,.40]:[.62,.58,.54]);}
  return wGeo(P,C);})();
const tornGeo=(()=>{const q=mulberry(9),P=[],C=[],X=[-.5]; // torn sheet: uneven tongues that curl to one side or the other
  while(X[X.length-1]<.5)X.push(Math.min(.5,X[X.length-1]+.03+q()*.12));
  for(let i=0;i<X.length-1;i++){const a=X[i],b=X[i+1],m=lerp(a,b,.15+q()*.7),h=.10+Math.pow(q(),1.8)*.9,z=(q()-.4)*1.3*h,w=.25+q()*.4,A=[a,-.02,0],B=[b,-.02,0],D=[lerp(b,m,w),h*.55,z*.25],E=[lerp(a,m,w),h*.55,z*.25],T=[m,h,z],k=[.62,.58,.56],s=[.26,.22,.20];
    for(const [f,c] of [[0,k],[1,s]]){const t=(u,v,w)=>{P.push(...(f?[...u,...w,...v]:[...u,...v,...w]));for(let j=0;j<3;j++)C.push(...c);};t(A,B,D);t(A,D,E);t(E,D,T);}}
  return wGeo(P,C);})();
const shade=(g,f)=>{const n=g.attributes.position.count,c=new Float32Array(n*3);for(let i=0;i<n;i++){const k=f(i);c[i*3]=k[0];c[i*3+1]=k[1];c[i*3+2]=k[2];}g.setAttribute('color',new THREE.BufferAttribute(c,3));return g;};
const chunkGeo=(()=>{const g=new THREE.DodecahedronGeometry(.55,0),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=.78+.44*hash(Math.round(p.getX(i)*90),Math.round(p.getY(i)*90)+Math.round(p.getZ(i)*70),3);p.setXYZ(i,p.getX(i)*k,p.getY(i)*k*.8,p.getZ(i)*k);}g.computeVertexNormals();return shade(g,i=>((i/9|0)%4?[1,1,1]:[.78,.6,.5]));})();
const plankGeo=shade(new THREE.BoxGeometry(.24,.07,1.5).toNonIndexed(),i=>(i/6|0)>3?[1.25,1.1,.9]:[1,1,1]);
const sheetGeo=(()=>{const g=new THREE.PlaneGeometry(1.1,1.3,2,3).toNonIndexed(),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*3)*.16+p.getY(i)*p.getY(i)*.3);g.rotateX(Math.PI/2);const b=g.clone(),q=b.attributes.position;for(let i=0;i<q.count;i+=3){const a=[q.getX(i+1),q.getY(i+1),q.getZ(i+1)];q.setXYZ(i+1,q.getX(i+2),q.getY(i+2),q.getZ(i+2));q.setXYZ(i+2,...a);}
  const m=mergeGeometries([g,b]);m.computeVertexNormals();return shade(m,i=>i<p.count?[1,1,1]:[.5,.45,.42]);})();
// cracks: 0-1 masonry, 2-3 metal, 4-5 wood (light, heavy), 6 broken window, 7 crater, 8-9 concrete. Painted by the video card like the bullet marks
const crackRT=mkRT(TOUCH?1024:2048,{colorSpace:THREE.SRGBColorSpace,wrapS:THREE.ClampToEdgeWrapping,wrapT:THREE.ClampToEdgeWrapping});
{const m=fsMat({uN:{value:nzRT.texture}},`uniform sampler2D uN;
  float ln(vec2 q,float w){return 1.0-smoothstep(0.0,w,abs(texture2D(uN,q).r-0.5));}
  vec3 brick(vec2 p,out float mo){vec2 q=p*vec2(2.6,6.2);q.x+=mod(floor(q.y),2.0)*0.5;vec2 f=fract(q),i=floor(q);float e=min(min(f.x,1.0-f.x)*2.4,min(f.y,1.0-f.y));vec4 g=texture2D(uN,p*0.9);mo=smoothstep(0.07,0.17,e+(g.r-0.5)*0.12);float t=fract(sin(dot(i,vec2(12.9,78.2)))*43758.5),l=smoothstep(0.9,0.75,f.y);return mix(vec3(0.05,0.045,0.04),mix(vec3(0.21,0.095,0.06),vec3(0.16,0.10,0.075),fract(t*7.0))*(0.55+t*0.75)*(0.75+0.5*l),mo)*(0.6+g.a*0.8);}
  void main(){vec2 q=vUv*vec2(4.0,3.0),id=floor(q),p=(fract(q)*2.0-1.0)*1.02;float k=id.x+id.y*4.0,r=length(p),sq=max(abs(p.x),abs(p.y)),a=atan(p.y,p.x);
   vec4 n=texture2D(uN,p*0.24+k*0.17+0.5),f=texture2D(uN,p*0.75+k*0.31);vec2 wp=p+(f.rg-0.5)*0.16;float edge=smoothstep(1.0,0.86,sq);vec3 c=vec3(0.02);float o=0.0;
   if(k<1.5||k>6.5){float hv=k<0.5||k>7.5&&k<8.5?0.0:1.0,cr=k>6.5&&k<7.5?1.0:0.0,co=k>7.5?1.0:0.0; // cr: crater, co: concrete (stones and bent iron rods instead of bricks)
     float l=max(ln(wp*0.17+k*0.13,0.012+0.010*hv),max(ln(wp*0.31+0.37+k*0.21,0.010+0.006*hv)*0.9,ln(wp.yx*0.52+0.71,0.007)*0.7*hv))*smoothstep(1.15,0.35,r+(n.g-0.5)*0.9);
     float e=r*(1.02-0.30*cr)+(n.r-0.5)*1.5+(f.g-0.5)*0.5+(hv<0.5?0.50:-0.06),mo;vec3 b=brick(p*(1.0+0.3*cr),mo);
     if(co>0.5){vec4 g=texture2D(uN,p*1.4),g2=texture2D(uN,p*3.1);float st=smoothstep(0.5,0.62,g.r);b=mix(vec3(0.13,0.12,0.105),vec3(0.25,0.235,0.21),st)*(0.5+g2.a*0.9);
       float bar=min(abs(p.x-0.30+(n.g-0.5)*0.10),min(abs(p.x+0.34+(f.r-0.5)*0.05),abs(p.y+0.05+(n.r-0.5)*0.12)));b=mix(b*(0.45+0.55*smoothstep(0.03,0.09,bar)),vec3(0.14,0.062,0.032)*(0.7+g2.a*0.8),smoothstep(0.026,0.018,bar));}
     float in_=smoothstep(0.62,0.59,e),rim=smoothstep(0.72,0.64,e)*(1.0-in_);
     c=vec3(0.010);o=l*0.95;c=mix(c,vec3(0.40,0.375,0.34)*(0.7+f.a*0.5),rim*0.9);o=max(o,rim*0.8);
     vec3 deep=b*mix(1.0,0.30,smoothstep(0.62,0.56,e)*smoothstep(0.46,0.56,e));float pit=smoothstep(0.22,0.02,e)*max(cr,0.55*hv);deep=mix(deep,vec3(0.018,0.015,0.013)*(0.6+f.b),pit);c=mix(c,deep,in_);o=max(o,in_);
     c*=mix(1.0,0.45,cr*smoothstep(0.35,0.9,r)*0.7);o=max(o,cr*smoothstep(0.98,0.4,r+(f.r-0.5)*0.5)*0.55);}
   else if(k<3.5){float hv=k-2.0;vec2 h=vec2(texture2D(uN,p*0.33+k*0.2+0.02).r-texture2D(uN,p*0.33+k*0.2-0.02).r,texture2D(uN,p*0.33+k*0.2+vec2(0.02,-0.02)).g-texture2D(uN,p*0.33+k*0.2-vec2(0.02,-0.02)).g);
     float d=(h.x+h.y)*3.0;c=d>0.0?vec3(0.20):vec3(0.0);o=min(abs(d)*(d>0.0?0.35:1.0),0.42)*(0.6+0.4*hv);
     float sc=smoothstep(0.70,0.76,texture2D(uN,vec2(p.x*0.12+p.y*0.5,p.y*0.10-p.x*0.45)*1.3+k*0.4).b);c=mix(c,vec3(0.30,0.29,0.28),sc*0.7);o=max(o,sc*0.4);
     float ry=texture2D(uN,vec2(a*0.32+k*0.1,0.35+r*0.05)).b,soot=smoothstep(1.0,0.1,r+(n.r-0.5)*0.9)*(0.25+0.75*hv);c=mix(c,vec3(0.014,0.012,0.010),soot*0.75);o=max(o,soot*0.72);
     if(hv>0.5){float e=1.0;for(int i=0;i<3;i++){float fi=float(i);vec2 w=(p-vec2(sin(fi*2.6+0.4),cos(fi*2.1+0.9))*0.34*fi*0.8);w=mat2(0.9,0.43,-0.43,0.9)*w;e=min(e,length(w*vec2(1.0,2.3-fi*0.4))*(1.15+fi*0.7)+(f.r-0.5)*0.75+(n.g-0.5)*0.7+(texture2D(uN,p*1.7).r-0.5)*0.35);}
       float hole=smoothstep(0.30,0.27,e),rm=smoothstep(0.37,0.30,e)*(1.0-hole);c=mix(c,vec3(0.26,0.25,0.24)*(0.4+f.a),rm*0.8);c=mix(c,vec3(0.003),hole);o=max(o,max(rm*0.9,hole));}}
   else if(k<5.5){float hv=k-4.0;vec4 s=texture2D(uN,vec2(p.x*0.55+(f.r-0.5)*0.05,p.y*0.06)+k*0.23);float cr=smoothstep(0.58-0.05*hv,0.64-0.05*hv,s.b)*smoothstep(1.0,0.4,sq+(n.r-0.5)*0.6);c=vec3(0.018,0.011,0.007);o=cr*0.9;
     float sp=smoothstep(0.52-0.05*hv,0.57-0.05*hv,s.b)*(1.0-cr)*smoothstep(1.0,0.4,sq+(n.r-0.5)*0.6);c=mix(c,vec3(0.50,0.33,0.17),sp);o=max(o,sp*0.7);
     if(hv>0.5){float e=length(p*vec2(1.25,0.75)-vec2(0.1,-0.05))+(texture2D(uN,vec2(p.x*1.1,p.y*0.10)).b-0.5)*1.5+(n.g-0.5)*0.4,hole=smoothstep(0.36,0.32,e),rm=smoothstep(0.56,0.38,e)*(1.0-hole);c=mix(c,vec3(0.55,0.37,0.19)*(0.5+s.b),rm);c=mix(c,vec3(0.008,0.006,0.004),hole);o=max(o,max(rm*0.9,hole));}}
   else{float sa=a*1.59+0.3,id_=floor(sa),h1=fract(sin(id_*7.3)*43.7),jag=0.93-0.42*h1*(1.0-abs(fract(sa)-0.5)*2.0)*step(0.25,h1)-0.05*f.r-0.10*smoothstep(0.55,0.7,n.g),in_=smoothstep(jag+0.012,jag-0.012,sq);vec4 g=texture2D(uN,p*0.4); // a dark room behind the last shards
     vec3 room=vec3(0.005,0.006,0.008)+vec3(0.028,0.024,0.020)*smoothstep(0.45,0.8,g.g)*smoothstep(0.3,-0.9,p.y);c=mix(vec3(0.035,0.045,0.052)*(0.6+0.8*g.r),room,in_);c+=vec3(0.16,0.19,0.21)*smoothstep(0.016,0.0,abs(sq-jag))*(0.4+0.6*f.a);
     float ray=smoothstep(0.02,0.0,abs(fract(a*2.2+n.r*0.3)-0.5))*(1.0-in_);c+=vec3(0.12,0.14,0.15)*ray;o=1.0;}
   gl_FragColor=vec4(c,o*(k>5.5&&k<6.5?1.0:edge));}`);
  crackRT.setSize(TOUCH?1024:2048,TOUCH?768:1536);paint([m],()=>fsDraw(m,crackRT));flushBakes();}
const crackMat=new THREE.MeshStandardMaterial({map:crackRT.texture,transparent:true,depthWrite:false,roughness:.9,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
crackMat.onBeforeCompile=sh=>{lmShader(sh);sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float aCell;').replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=(uv*.984+.008+vec2(mod(aCell,4.0),floor(aCell*0.25+0.01)))*vec2(0.25,0.33333);');};
crackMat.customProgramCacheKey=()=>'crack';
const WQ=TOUCH?.5:1,bitMat=(t,o)=>std(t,{vertexColors:true,...o});
const crackP=new WPool((g=>{g.setAttribute('aCell',new THREE.InstancedBufferAttribute(new Float32Array(720*WQ),1));return g;})(new THREE.PlaneGeometry(1,1)),crackMat,720*WQ,2);
const edgeP=new WPool(edgeGeo,bitMat(T.concrete),260*WQ),tornP=new WPool(tornGeo,bitMat(T.metal,{metalness:.3}),160*WQ),chunkP=new WPool(chunkGeo,edgeP.mesh.material,420*WQ);
// flying bits: planks, chunks, sheets
const DEB=[new WPool(plankGeo,bitMat(T.wood),44*WQ),new WPool(chunkGeo,edgeP.mesh.material,60*WQ),new WPool(sheetGeo,tornP.mesh.material,36*WQ)],debris=[];
for(const P of DEB)for(let i=0;i<P.max;i++){const d={P,i,p:new V3(),v:new V3(),r:new V3(),w:new V3(),s:0,t:99,smk:0};debris.push(d);P.put([],WZERO);P.mesh.visible=false;}
for(const P of DEB)P.l=debris.filter(d=>d.P===P);
const CONT_C=[[.13,.27,.44],[.50,.15,.10],[.17,.32,.24],[.72,.50,.15]].map(c=>new THREE.Color().setRGB(...c,THREE.SRGBColorSpace)),WHITE=new THREE.Color(1,1,1);
const bitColor=mat=>{const i=T.cont.findIndex(t=>t.map===mat.map);return i>=0?CONT_C[i]:mat.color||WHITE;},bitKind=mat=>mat.map===T.wood.map?0:mat.map===T.concrete.map?1:2;
function spawnDebris(c,w,h,d,n,mat,kind=bitKind(mat),col=bitColor(mat)){
  const P=DEB[kind];n=Math.ceil(n*(TOUCH?.6:1));
  for(let k=0;k<n;k++){P.k=((P.k||0)+1)%P.max;const p=P.l[P.k];p.s=rand(.16,.42)*(kind===2?1.15:1);p.p.set(c.x+(Math.random()-.5)*w,c.y+(Math.random()-.5)*h,c.z+(Math.random()-.5)*d);p.r.set(rand(6),rand(6),rand(6));
    p.v.set(p.p.x-c.x,0,p.p.z-c.z).multiplyScalar(rand(1.5,4));p.v.y=rand(2,6.5);p.w.set(rand(-12,12),rand(-12,12),rand(-12,12));p.t=0;p.smk=k%4===0?rand(.5,1.1):0;P.mesh.instanceColor.setXYZ(p.i,col.r,col.g,col.b);P.mesh.instanceColor.needsUpdate=P.mesh.visible=true;}
}
function updateDebris(dt){
  for(const P of DEB){if(!P.mesh.visible)continue;let on=false;
    for(const p of P.l){if(p.t>7)continue;on=true;p.t+=dt;const f=p.s*.16;
      if(p.v.y||p.p.y>f){p.v.y-=14*dt;if(p.t<p.smk&&Math.random()<dt*30)smoke.add(p.p.x,p.p.y,p.p.z,0,.4,0,rand(.6,1.2),.12,.5,.16,.15,.14,.4,0,1,1);p.p.addScaledVector(p.v,dt);p.r.addScaledVector(p.w,dt);
        if(p.p.y<f){p.p.y=f;if(p.v.y<-1.5){p.v.y*=-.3;p.v.x*=.6;p.v.z*=.6;p.w.multiplyScalar(.5);}else{p.v.set(0,0,0);p.w.set(0,0,0);p.r.x=p.r.z=0;}}}
      const k=p.t>7?0:p.t>6?p.s*(7-p.t):p.s;P.mesh.setMatrixAt(p.i,_wm.compose(p.p,_wq.setFromEuler(_we.set(p.r.x,p.r.y,p.r.z)),_ws.setScalar(k)));}
    P.mesh.instanceMatrix.needsUpdate=true;if(!on)P.mesh.visible=false;}
}

// ---------------------------------------------------------------- end of the building of a map: pieces nobody declared, extents, neighbours
const softG=new Map(),softK=(x,z)=>Math.floor(x/4)*4096+Math.floor(z/4); // pieces without collider (windows, signs, shop fronts), by cell of 4 m
function wkAuto(){ // every small obstacle that stands by itself is a piece: a mesh and its collider, or a box long enough is cut into panels
  const A=MAP.b-.3,ov=(a,b,e=0)=>a.min.x<b.max.x+e&&a.max.x>b.min.x-e&&a.min.z<b.max.z+e&&a.max.z>b.min.z-e,area=c=>(c.max.x-c.min.x)*(c.max.z-c.min.z),cand=[],own=new Map();
  colV++;CG_.k=-1;const at=c=>colNear((c.min.x+c.max.x)/2,(c.min.z+c.max.z)/2);
  for(const c of colliders){if(c.pc||c.fix||c.ply)continue;const w=c.max.x-c.min.x,d=c.max.z-c.min.z,h=c.max.y-c.min.y,L=Math.max(w,d),T0=Math.min(w,d);
    if(Math.abs(c.min.x+c.max.x)/2>A||Math.abs(c.min.z+c.max.z)/2>A||c.max.y>5||h<.3||T0>3.3||L>(T0<.75?14:6.6)){c.fix=true;continue;}
    if(at(c).some(q=>q!==c&&!q.pc&&(ov(q,c)&&Math.abs(q.min.y-c.max.y)<.35&&area(q)>area(c)*1.3||ov(q,c,.06)&&!ov(q,c,-.02)&&Math.abs(q.max.y-c.max.y)>.14&&Math.abs(q.max.y-c.max.y)<.43&&Math.max(area(q),area(c))<Math.min(area(q),area(c))*1.6))){c.fix=true;continue;} // it carries something, or it is a step
    cand.push(c);}
  const list=new Map(cand.map(c=>[c,[]]));
  // meshes: inside the extent of a collider, with a margin
  if(cand.length)for(const m of world.children){if(!m.isMesh||m.userData.pc||m.userData.keep||m.isInstancedMesh)continue;let l=null;for(const c of colNear(m.position.x,m.position.z)){if(!list.has(c))continue;
      if(!l){m.updateMatrixWorld(true);if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();l=_sb.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld);}
      if(l.min.x>c.min.x-.3&&l.max.x<c.max.x+.3&&l.min.z>c.min.z-.3&&l.max.z<c.max.z+.3&&l.min.y>c.min.y-.12&&l.max.y<c.max.y+.5&&l.max.y>c.min.y+.1){list.get(c).push(m);break;}}}
  // geometry collected in batches (23-city): whole faces or whole objects
  if(cand.length){const grid=new Set();for(const c of cand)for(let i=Math.floor(c.min.x-.3);i<=c.max.x+.3;i++)for(let j=Math.floor(c.min.z-.3);j<=c.max.z+.3;j++)grid.add(i*4096+j);
    for(const b of cbs){const P=b.p,S=b.s;if(!b.m)continue;for(let k=0;k<S.length;k++){const a=S[k],e=k+1<S.length?S[k+1]:P.length/3,x=P[a*3],z=P[a*3+2];if(!grid.has(Math.floor(x)*4096+Math.floor(z)))continue;
      for(const c of colNear(x,z)){const q=list.get(c);if(!q)continue;let ok=true;for(let i=a*3;i<e*3&&ok;i+=3)ok=P[i]>c.min.x-.3&&P[i]<c.max.x+.3&&P[i+2]>c.min.z-.3&&P[i+2]<c.max.z+.3&&P[i+1]>c.min.y-.12&&P[i+1]<c.max.y+.5;if(ok){const o=q.cb||(q.cb=[]),z_=o[o.length-1];if(z_&&z_[0]===b&&z_[1]+z_[2]===a)z_[2]+=e-a;else o.push([b,a,e-a]);break;}}}}}
  const SC=new Map();for(const m of solids)if(!m.userData.pc&&m.userData.collider)SC.set(m.userData.collider,m);
  const mk=(c,l,o)=>{const s=l.find(m=>m.userData.isSolid)||l[0]||SC.get(c),sf=s&&s.userData.surface,mt=s&&bitKind(s.material)===0||sf==='wood'?'wood':sf==='concrete'||s&&bitKind(s.material)===1?'conc':'metal',p=piece(mt,l,[c],o);if(l.cb)p.cb=l.cb;const q=SC.get(c);if(q){q.userData.pc=p;if(!l.includes(q))p.sol.push(q);}own.set(c,p);return p;};
  for(const [c,l] of list){const q=SC.get(c);if(!l.length&&!l.cb){c.fix=true;continue;} // nothing to be seen: it stays
    const w=c.max.x-c.min.x,h=c.max.y-c.min.y,d=c.max.z-c.min.z,X=w>=d,L=X?w:d,m=l.find(m=>{const g=m.geometry.parameters;return m.geometry.type==='BoxGeometry'&&!m.rotation.x&&!m.rotation.y&&!m.rotation.z&&Math.abs(g.width-w)<.2&&Math.abs(g.depth-d)<.2&&Math.abs(g.height-h)<.3;}),pan=m&&Math.min(w,d)<.75?(X?'x':'z'):undefined;
    if(L>3.1&&m&&l.length===1){const g=m.geometry.parameters,x0=m.position.x-g.width/2,z0=m.position.z-g.depth/2,ts=m.geometry.userData.ts||1.5;
      for(const [a,b] of cuts(X?g.width:g.depth)){const n=new THREE.Mesh(X?cutGeo(g.width,g.height,g.depth,a,0,0,b,g.height,g.depth,ts):cutGeo(g.width,g.height,g.depth,0,0,a,g.width,g.height,b,ts),m.material);n.position.set(X?x0+(a+b)/2:m.position.x,m.position.y,X?m.position.z:z0+(a+b)/2);
        n.castShadow=m.castShadow;n.receiveShadow=true;n.renderOrder=m.renderOrder;n.userData.surface=m.userData.surface;if(m.userData.out)n.userData.out=true;world.add(n);if(m.userData.isSolid||q){n.userData.isSolid=true;solids.push(n);}
        const e={min:new V3(X?x0+a:c.min.x,c.min.y,X?c.min.z:z0+a),max:new V3(X?x0+b:c.max.x,c.max.y,X?c.max.z:z0+b)};colliders.push(e);mk(e,[n],{pan});}
      world.remove(m);cut(solids,m);cut(colliders,c);m.geometry.dispose();continue;}
    if(L>6.6){c.fix=true;continue;}mk(c,l,{pan,fl:!!m});}
  for(const [c,p] of own)if(c.min.y>.25){const b=at(c).filter(q=>q!==c&&q.pc&&ov(q,c)&&Math.abs(q.max.y-c.min.y)<.15).map(q=>q.pc);if(b.length)p.bases=b;}
  CG_.k=-1;
}
function wkFinish(){
  for(const b of bunkers)for(const m of b.pieces)if(!m.userData.pc&&m.position.y>.2){m.userData.pc=b.rf;b.rf.meshes.push(m);}
  wkAuto();softG.clear();const ends=new Map(),key=(p,s)=>{const c=p.box,X=p.pan==='x';return p.pan+[X?c.min.z+c.max.z:c.min.x+c.max.x,s?(X?c.max.x:c.max.z):(X?c.min.x:c.min.z),c.min.y].map(v=>Math.round(v*20)).join();};
  for(const p of breakables){
    for(const m of p.meshes)if(m.userData.isSolid&&!p.sol.includes(m))p.sol.push(m);
    if(!p.box){const b=new THREE.Box3();if(p.cols.length)for(const c of p.cols)b.union(c);else{for(const m of p.meshes){m.updateMatrixWorld(true);b.expandByObject(m);}for(const [q,o,n] of p.cb)for(let i=o*3;i<(o+n)*3;i+=3)b.expandByPoint(_wp.set(q.p[i],q.p[i+1],q.p[i+2]));}p.box=b;}
    const b=p.box;p.pos.set((b.min.x+b.max.x)/2,(b.min.y+b.max.y)/2,(b.min.z+b.max.z)/2);p.rad=Math.hypot(b.max.x-b.min.x,b.max.z-b.min.z)/2;p.dc=[];p.ed=[];p.to=[];p.rb=[];p.kids=[];
    if(p.bases)for(const q of p.bases)q.kids.push(p);
    if(!p.cols.length&&p.K.hp<1e6)for(let i=Math.floor((b.min.x-.3)/4);i<=(b.max.x+.3)/4;i++)for(let j=Math.floor((b.min.z-.3)/4);j<=(b.max.z+.3)/4;j++){const k=i*4096+j;(softG.get(k)||softG.set(k,[]).get(k)).push(p);}
    if(p.pan)ends.set(key(p,0),p);}
  for(const p of breakables)if(p.pan){const q=ends.get(key(p,1));if(q&&q!==p){(p.nb||(p.nb=[]))[1]=q;(q.nb||(q.nb=[]))[0]=p;}}
  for(const p of breakables)if(p.pan&&p.collider){const b=p.box,x=p.pos.x,z=p.pos.z;p.up=colNear(x,z).filter(c=>c.pc!==p&&!c.ply&&x>c.min.x&&x<c.max.x&&z>c.min.z&&z<c.max.z&&Math.abs(c.min.y-b.max.y)<.2);for(const c of p.up)if(c.pc)(c.pc.dn||(c.pc.dn=[])).push(p);} // what rests on it
  for(const p of breakables)if(p.pan&&p.top){const b=p.box,X=p.pan==='x',q=(b.min.y+b.max.y)/2;p.se=[0,1].map(i=>{const x=X?(i?b.max.x+.05:b.min.x-.05):p.pos.x,z=X?p.pos.z:(i?b.max.z+.05:b.min.z-.05);return colNear(x,z).some(c=>!c.pc&&!c.ply&&x>c.min.x&&x<c.max.x&&z>c.min.z&&z<c.max.z&&q>c.min.y&&q<c.max.y);});} // that side is held by a pillar
  for(const m of world.children)if(m.material===contactMat&&!m.userData.pc){const x=m.position.x,z=m.position.z,c=colNear(x,z).find(c=>c.pc&&c.min.y<.2&&x>=c.min.x&&x<=c.max.x&&z>=c.min.z&&z<=c.max.z);if(c){m.userData.pc=c.pc;c.pc.meshes.push(m);}} // the soft shadow at its foot goes with it
  for(const p of breakables)if(p.nb&&p.collider)p.collider.sd=[p.pan==='x',!!p.nb[0],!!p.nb[1]]; // for the covers of the soldiers: that side goes on
}

// ---------------------------------------------------------------- how a piece looks in its state
const h3=(x,y,z,s)=>{const v=Math.sin(Math.round(x*200)*.0127+Math.round(y*200)*.0783+Math.round(z*200)*.0377+s)*43758.5453;return v-Math.floor(v);};
const WDARK={car:[1,.75,.42,.12],cont:[1,.88,.7,.5],glass:[1,1,1,.05]},WLOW={car:.32,bags:.3,wood:.13,cont:.08,metal:.2,trim:.05};
function wkPaint(p){
  const st=p.st,b=p.box,mt=p.mt,cx=p.pos.x,cz=p.pos.z,y0=b.min.y,s=p.i*.37,stone=mt==='wall'||mt==='conc'||mt==='bunk',flat=mt==='sheet'||mt==='fence',W=b.max.x-b.min.x,D=b.max.z-b.min.z,H=b.max.y-y0;
  const nx=W<D?1:0,nz=1-nx,sg=h3(cx,1,cz,s)<.5?-1:1,yb=st===3&&y0>.3?groundAt(cx,cz,y0+.05):Math.max(0,y0),dk=(WDARK[mt]||[1,.92,.8,.68])[st],bend=Math.min(.12,Math.min(W,D)*.09)*(mt==='cont'?1.8:1)*st;
  for(const r of p.runs){const at=r.m.geometry.attributes,P=at.position.array,N=at.normal.array,C=at.color&&at.color.array,o=r.o*3,n=r.n*3,mat=r.m.material;
    if(!r.p){if(!st)continue;r.p=P.slice(o,o+n);r.q=N.slice(o,o+n);if(C)r.c=C.slice(o,o+n);}
    P.set(r.p,o);N.set(r.q,o);if(C){C.set(r.c,o);if(dk<1)for(let i=o;i<o+n;i++)C[i]*=dk;}
    if(st===3&&mt!=='glass'){
      if(stone||mt==='skin'||mat.transparent&&mt!=='fence'||mat.isMeshBasicMaterial||mat.emissiveIntensity>1&&mat.emissive.r+mat.emissive.g>0)P.fill(0,o,o+n); // gone: rubble takes its place
      else if(mt==='roof'){const a=r.p;let X=0,Z=0;for(let i=0;i<n;i+=3){X+=a[i];Z+=a[i+2];}X/=n/3;Z/=n/3;if(Math.abs(a[0]-X)>2){P.fill(0,o,o+n);}else{const u=(h3(X,2,Z,s)-.5)*.7,v=(h3(X,3,Z,s)-.5)*.7,y=yb+.12+h3(X,4,Z,s)*.45,yt=a[1];for(let i=0;i<n;i+=3){const dx=a[i]-X,dz=a[i+2]-Z;P[o+i]=cx+(X-cx)*.9+dx*.96;P[o+i+1]=y+(a[i+1]-y0)+dx*u+dz*v;P[o+i+2]=cz+(Z-cz)*.9+dz*.96;}}}
      else{const k=WLOW[mt]??.12,sp=mt==='bags'?1.45:mt==='wood'?1.25:1.08,j=mt==='car'?.12:.24;
        for(let i=o;i<o+n;i+=3){const x=P[i],y=P[i+1],z=P[i+2],h=y-y0,a=h3(x,y,z,s),e=h3(z,x,y,s);if(flat){const l=mt==='fence'?.95:.9;P[i]=x+nx*sg*h*l+(a-.5)*.1;P[i+2]=z+nz*sg*h*l+(e-.5)*.1;P[i+1]=yb+.05+a*(mt==='fence'?.10:.16);}
          else{P[i]=cx+(x-cx)*sp+(a-.5)*j;P[i+2]=cz+(z-cz)*sp+(e-.5)*j;P[i+1]=yb+.03+h*k*(.6+.8*a)+a*(mt==='car'?.05:.1);}}}
    }else if(st&&!stone&&mt!=='glass'&&mt!=='roof'&&mt!=='skin'&&!mat.transparent)for(let i=o;i<o+n;i+=3){ // dented: pushed inwards by slow waves (a panel keeps its borders, where the next one begins)
        const x=P[i],y=P[i+1],z=P[i+2],h=(y-y0)/(H||1),t=p.pan==='x'?(x-b.min.x)/W:(z-b.min.z)/D,e=p.pan?Math.min(1,5*Math.max(0,Math.min(t,1-t,h+.05,1.02-h))):1,q=Math.sin(x*2.3+z*1.9+s)*Math.sin(y*2.9+s*1.7)+Math.sin(x*4.1-z*3.7+y*2.2+s)*.5,k=bend*e*Math.max(-.15,.45+q),l=flat?bend*e*h*2*sg:0;P[i]=x-N[i]*k+nx*l;P[i+1]=y-(N[i+1]>.5?Math.abs(k)*1.2:0);P[i+2]=z-N[i+2]*k+nz*l;}
    if(st&&!r.m.geometry.index&&!stone&&mt!=='bags'&&mt!=='glass')for(let i=o;i<o+n;i+=9){const ax=P[i+3]-P[i],ay=P[i+4]-P[i+1],az=P[i+5]-P[i+2],bx=P[i+6]-P[i],by=P[i+7]-P[i+1],bz=P[i+8]-P[i+2];let X=ay*bz-az*by,Y=az*bx-ax*bz,Z=ax*by-ay*bx;const l=Math.hypot(X,Y,Z);if(l<1e-9)continue;for(let k=0;k<9;k+=3){N[i+k]=X/l;N[i+k+1]=Y/l;N[i+k+2]=Z/l;}}
    for(const q of [at.position,at.normal,at.color])if(q){q.addUpdateRange(o,n);q.needsUpdate=true;}}
  for(const r of p.sh){if(!r.s){if(st<3)continue;r.s=r.i.array.slice(r.o,r.o+r.n);}if(st===3)r.i.array.fill(0,r.o,r.o+r.n);else r.i.array.set(r.s,r.o);r.i.addUpdateRange(r.o,r.n);r.i.needsUpdate=true;}
  for(const m of p.objs)m.visible=st<3;
  // cracks on its faces
  crackP.drop(p.dc);const mk=p.K.mark;if(st&&mk!==undefined&&(st<3||mt==='glass')&&(p.pan||p.fl||p.face)||p.face&&st===3){
    const cell=mt==='glass'||st===3?6:mk+(st>1?1:0),t=.012,y=(b.min.y+b.max.y)/2,F=(X,Z,w)=>{const e=mt==='glass'?1:.98;crackP.put(p.dc,wBasis(X?(X>0?b.max.x+t:b.min.x-t):cx,y,Z?(Z>0?b.max.z+t:b.min.z-t):cz,[Z,0,-X],[0,1,0],[X,0,Z],w*e,H*e,1),1,1,1,cell);};
    if(p.face)F(p.face[0],p.face[1],p.face[0]?D:W);else{const thin=p.pan&&mt!=='cont',a=!thin||p.pan==='z',c=!thin||p.pan==='x',E=(X,Z,i)=>{if(!(p.nb&&p.nb[i]&&p.nb[i].st<3))F(X,Z,X?D:W);};
      if(a){if(p.pan==='x'){E(1,0,1);E(-1,0,0);}else{F(1,0,D);F(-1,0,D);}}if(c){if(p.pan==='z'){E(0,1,1);E(0,-1,0);}else{F(0,1,W);F(0,-1,W);}}
      if(mt==='wood'&&W<1.5&&D<1.5)crackP.put(p.dc,wBasis(cx,b.max.y+t,cz,[1,0,0],[0,0,-1],[0,1,0],W*.98,D*.98,1),1,1,1,cell);}}
}
function wkCol(p){const m=p.meshes.find(m=>m.userData.isSolid)||p.meshes[0];if(m)return bitColor(m.material);const r=p.runs[0],c=r&&r.m.geometry.attributes.color;return c?wCap(_wc.setRGB(c.array[r.o*3],c.array[r.o*3+1],c.array[r.o*3+2]).multiplyScalar(1/((WDARK[p.mt]||[1,.92,.8,.68])[p.st]))):WHITE;}
const wCap=c=>{const m=Math.max(c.r,c.g,c.b);return m>.7?c.multiplyScalar(.7/m):c;};
const _wc=new THREE.Color();
function wkEdges(p){ // what remains around a hole: jagged borders against the panels still standing, stumps at the foot
  edgeP.drop(p.ed);tornP.drop(p.to);if(p.st<3||!p.pan||p.mt==='fence'||p.bk&&p.bk.down)return;const st=p.mt==='sheet'||p.mt==='cont'||p.mt==='metal',P=st?tornP:edgeP,l=st?p.to:p.ed,b=p.box,X=p.pan==='x',L=X?b.max.x-b.min.x:b.max.z-b.min.z,H=b.max.y-b.min.y,T=X?b.max.z-b.min.z:b.max.x-b.min.x,cx=p.pos.x,cz=p.pos.z,c=wkCol(p),r=c.r,g=c.g,B=c.b;
  const A=X?[1,0,0]:[0,0,-1],Z=X?[0,0,1]:[1,0,0],up=[0,1,0],dn=[0,-1,0],wide=p.mt==='cont',floor=groundAt(cx,cz,b.min.y+.1)>b.min.y-.15,ez=st?.3:T*.99;
  const row=(d)=>{const ox=X?0:d,oz=X?d:0,q=(h3(cx,1,cz,p.i)*.5+.75);if(floor)P.put(l,wBasis(cx+ox,b.min.y,cz+oz,A,up,Z,L,(st?.4:.26)*q,ez),r,g,B);
    if(p.up&&p.up.some(c=>!c.pc||c.pc.st<3))P.put(l,wBasis(cx+ox,b.max.y,cz+oz,A,dn,Z.map(v=>-v),L,(st?.42:.3)*q,ez),r,g,B);
    for(const i of[0,1]){const n=p.nb&&p.nb[i];if(n?n.st===3:!(p.se&&p.se[i]))continue;const e=X?(i?b.max.x:b.min.x):(i?b.max.z:b.min.z),I=X?(i?[-1,0,0]:[1,0,0]):(i?[0,0,-1]:[0,0,1]),x=X?e:cx+d,z=X?cz+d:e;
      P.put(l,wBasis(x,(b.min.y+b.max.y)/2,z,up,I,X?[0,0,-I[0]]:[I[2],0,0],H,(st?.38:.3)*q,ez),r,g,B);}};
  if(wide){row(T/2-.03);row(-T/2+.03);}else row(0);
}
const wkSides=p=>{wkEdges(p);if(p.dn)for(const q of p.dn)if(q.st===3)wkEdges(q);if(p.nb)for(const q of p.nb)if(q&&q.st===3)wkEdges(q);else if(q&&q.st&&q.mt==='cont')wkPaint(q);};
function wkRubble(list,b,n,c,y=0){for(let i=0;i<n;i++){const s=rand(.16,.5),x=rand(b.min.x-.35,b.max.x+.35),z=rand(b.min.z-.35,b.max.z+.35);chunkP.put(list,_wm.compose(_wp.set(x,y+s*.16,z),_wq.setFromEuler(_we.set(rand(-.3,.3),rand(6.28),rand(-.3,.3))),_ws.set(s,s*rand(.45,.8),s*rand(.7,1.2))),c.r,c.g,c.b);}}

// ---------------------------------------------------------------- changes of state
const WRK={q:[],out:[],hit:new Map(),t:0,rt:0,ri:0,plan:false,new:new Set()}; // q: changes waiting (a few per frame), out: to be told to the guests, hit: damage a guest has to report
const DUSTC={wood:[.42,.32,.2],conc:[.47,.44,.40],wall:[.50,.45,.40],bunk:[.47,.44,.40],bags:[.48,.42,.32],car:[.10,.095,.09],glass:[.75,.80,.84]};
let sndT=0;const wkSnd=(k,d,f)=>{if(d>70||time-sndT<.05&&time>=sndT)return;sndT=time;SND.brk(k,d,f);}; // many things break together: one sound every now and then is enough
function wkFx(p,st,k=1){
  const b=p.box,w=b.max.x-b.min.x,h=b.max.y-b.min.y,d=b.max.z-b.min.z,mt=p.mt,dist=p.pos.distanceTo(eyeW),q=(dist<40?1:.5)*FXN*k,c=DUSTC[mt]||[.36,.35,.34],full=st===3,size=clamp(w*h+d*h,.5,8);if(mt==='skin')return;
  if(mt==='glass'){for(let i=0,n=Math.ceil((8+size*3)*q);i<n;i++){const v=rsphere(1.6);smoke.add(rand(b.min.x,b.max.x),rand(b.min.y,b.max.y),rand(b.min.z,b.max.z),v.x+(p.face?p.face[0]:0),v.y+.6,v.z+(p.face?p.face[1]:0),rand(.5,1.1),rand(.03,.09),.03,.85,.95,1,.9,11,.4,0);}wkSnd('glass',dist);return;}
  spawnDebris(p.pos,w,h*.8,d,(full?4+size*1.3:2)*k,null,mt==='wood'?0:mt==='wall'||mt==='conc'||mt==='bunk'||mt==='bags'?1:2,wkCol(p));if(full&&mt==='cont')spawnDebris(p.pos,w,h*.6,d,5*k,M.wood);
  for(let i=0,n=Math.ceil((full?6+size:4)*q);i<n;i++){const v=rsphere(full?1.7:1);smoke.add(rand(b.min.x,b.max.x),rand(b.min.y,b.max.y),rand(b.min.z,b.max.z),v.x,Math.abs(v.y)*.6+.3,v.z,rand(.8,full?2.4:1.4),.35,rand(1,full?2.4:1.5),c[0],c[1],c[2],full?.5:.4,0,1.5);}
  if(full&&mt==='car'){for(let i=0;i<8*q;i++){const v=rsphere(1.5);smoke.add(p.pos.x,p.pos.y,p.pos.z,v.x,2+Math.abs(v.y),v.z,rand(.6,1.2),.5,rand(1.2,2),.05,.045,.04,.9,-.35,2,3);}flashLight(p.pos,90,.3);}
  else if(!DUSTC[mt])sparks(p.pos,Math.ceil((full?14:7)*q),5);
  wkSnd(mt==='wood'?'wood':DUSTC[mt]&&mt!=='car'?'stone':'metal',dist,full);
}
function wkSet(p,st,fx=true){ // the one place where a piece changes; on the guests it is called by the network
  const old=p.st;if(st===old)return;p.st=p.q=st;p.alive=st<3;
  if(st===3){for(const m of p.sol)cut(solids,m);for(const c of p.cols){colDrop(c);clearMarks(c);}sunFarN=0;WRK.plan=true;if(p.mt!=='bags'&&(p.mt==='wall'||p.mt==='conc'||p.mt==='bunk')&&!(p.bk&&p.bk.down))wkRubble(p.rb,p.box,Math.ceil(5*WQ+2),wkCol(p),groundAt(p.pos.x,p.pos.z,p.box.min.y+.1));p.at=time;}
  else if(old===3){for(const m of p.sol)solids.push(m);for(const c of p.cols)colBack(c);sunFarN=0;WRK.plan=true;chunkP.drop(p.rb);}
  if(p.li)for(const l of p.li)l.dead=st===3;wkPaint(p);if(st===3||old===3)wkSides(p);if(fx&&st>old)wkFx(p,st);
  if(isGuest())return;
  if(st===3)for(const n of npcs){const q=n.obj.position,b=p.box;if(n.alive&&q.y>.2&&q.y>b.max.y-.4&&q.x>b.min.x-.3&&q.x<b.max.x+.3&&q.z>b.min.z-.3&&q.z<b.max.z+.3){const g=groundAt(q.x,q.z,q.y+.05);if(g<.1)n.fall=true;else q.y=g;}} // who was standing on it comes down
  if(!st)p.hp=p.max;if(MP.host)WRK.out.push(p.i,st);
  if(st===3)for(const o of p.kids)if(o.st<3&&(o.any||o.bases.filter(q=>q.st<3).length<o.bases.length*.5))after(.06,()=>{if(p.st===3)wkBreak(o);});
}
const wkGo=(p,st)=>{if(st>p.q){p.q=st;if(!WRK.q.includes(p))WRK.q.push(p);}},wkBreak=p=>wkGo(p,3);
function wkHurt(p,dmg){if(p.st>2||p.K.hp>1e6)return;p.hp-=dmg;const k=p.hp/p.max;wkGo(p,k<=0?3:k<.4?2:k<.8?1:0);} // leader or alone
const boxDist=(b,p)=>Math.hypot(Math.max(b.min.x-p.x,0,p.x-b.max.x),Math.max(b.min.y-p.y,0,p.y-b.max.y),Math.max(b.min.z-p.z,0,p.z-b.max.z));
// a blast: pw = its strength on things (a grenade 110, a rocket 170); what stands behind something else feels little
function wkBlast(pos,R0,dmg,pw=clamp(20+dmg*1.3+R0*4,20,190)){
  const F=R0*.75,inC=insideCollider(pos),bs=new Map();
  for(const p of breakables){if(p.st>2||p.K.hp>1e6)continue;const q=p.box,G=F*1.15;if(q.min.x-pos.x>G||pos.x-q.max.x>G||q.min.z-pos.z>G||pos.z-q.max.z>G)continue;const d=boxDist(q,pos);if(d>G)continue;let k=Math.min(1,1.15-d/F);
    if(d>.5&&!inC){const b=p.box;_wp.set(clamp(pos.x,b.min.x,b.max.x),clamp(pos.y,b.min.y,b.max.y),clamp(pos.z,b.min.z,b.max.z)).lerp(pos,.12/d);if(segBlocked(pos,_wp))k*=.3;}
    if(p.bk){(bs.get(p.bk)||bs.set(p.bk,[]).get(p.bk)).push([p,pw*k]);continue;}after(.02+d/R0*.18,()=>wkHurt(p,pw*k));}
  for(const [b,l] of bs){if(b.down)continue;let w=null;if(pos.x>b.x0&&pos.x<b.x1&&pos.z>b.z0&&pos.z<b.z1&&pos.y<3.2)l.sort((p,q)=>p[0].hp-p[1]-q[0].hp+q[1])[0][1]=pw*.95; // closed in, the blast works on the weakest wall
    for(const e of l){const [p,d]=e;e[2]=p.hp-d;if(!w||e[2]<w[2])w=e;} // a bunker opens one breach per blast
    for(const e of l)wkHurt(e[0],e===w?e[1]:Math.min(e[1],e[0].hp-1));}
  for(const b of bunkers){if(b.down)continue;const d=Math.hypot(Math.max(b.x0-pos.x,0,pos.x-b.x1),Math.max(b.z0-pos.z,0,pos.z-b.z1),Math.max(0,pos.y-3.6)),k=Math.min(1,1.2-d/(R0*.45));if(k>0)after(.1,()=>bunkerHit(b,pw/110*k));}
}
function wkSoft(p){const l=softG.get(softK(p.x,p.z));let b=null,v=1e9;if(l)for(const q of l){const c=q.box,e=.14;if(q.st<3&&p.x>c.min.x-e&&p.x<c.max.x+e&&p.y>c.min.y-e&&p.y<c.max.y+e&&p.z>c.min.z-e&&p.z<c.max.z+e&&q.rad<v){v=q.rad;b=q;}}return b;} // window, sign or shop front at this point of a wall
function wkShot(obj,at,dmg){ // a bullet of the local player: obj = what the ray met
  const p=obj.userData.pc||wkSoft(at);if(!p||p.K.hp>1e6)return;dmg*=p.K.bl;if(isGuest())WRK.hit.set(p.i,(WRK.hit.get(p.i)||0)+dmg);else wkHurt(p,dmg);}
function wkBolt(c,at,heavy){const p=c&&c.pc||wkSoft(at);if(p)wkHurt(p,(heavy?30:16)*p.K.bl);} // a shot of enemies or allies: a bit more than half of a rifle's
NETH.wkh=(from,...a)=>{let sum=0;for(let i=0;i+1<Math.min(a.length,48);i+=2){const p=breakables[a[i]],d=+a[i+1];if(!Number.isInteger(a[i])||!p||!(d>0))continue;const k=Math.min(d,60,120-sum);if(k<=0)break;sum+=k;wkHurt(p,k);}};
function wkTick(dt){
  for(let k=0;k<2&&WRK.q.length;k++){const p=WRK.q.shift();if(p.q>p.st)wkSet(p,p.q);}
  if(WRK.plan&&time-WRK.t>1){WRK.plan=false;WRK.t=time;planId='';}
  if(isGuest()){if(WRK.hit.size&&time-WRK.rt>.1){WRK.rt=time;const a=['wkh'];for(const [i,d] of WRK.hit){a.push(i,r2(d));if(a.length>44)break;}WRK.hit.clear();mpToHost(a);}return;}
  if(MP.host)wkNet(dt);
  if((game.mode==='tdm'||game.mode==='dom'||game.mode==='duel')&&breakables.length){ // the pieces come back, out of sight, after a while
    for(let k=0;k<4;k++){const p=breakables[WRK.ri=(WRK.ri+1)%breakables.length];if(p.st===3&&time-p.at>70&&!p.bk&&wkFree(p,3)&&!wkSeen(p))wkBack(p);}
    if(bunkers.length&&(WRK.bt=(WRK.bt||0)+dt)>5){WRK.bt=0;for(const b of bunkers)if(b.hits>0&&time-(b.at||0)>80&&wkClearOf(b)&&!wkSeen(b.rf))reviveBunker(b);}}
}
const wkFree=(p,m)=>!anyIn(q=>Math.hypot(p.pos.x-q.x,p.pos.z-q.z)<p.rad+m)&&!npcs.some(n=>n.alive&&Math.hypot(p.pos.x-n.obj.position.x,p.pos.z-n.obj.position.z)<p.rad+(n.K.r||.4)+.5);
const wkSeen=p=>anyIn(q=>Math.hypot(p.pos.x-q.x,p.pos.z-q.z)<22&&!segBlocked(_wp.set(q.x,q.y+1.6,q.z),p.pos)); // somebody is looking from nearby
const wkClearOf=b=>!anyIn(q=>q.x>b.x0-2&&q.x<b.x1+2&&q.z>b.z0-2&&q.z<b.z1+2)&&!npcs.some(n=>{const q=n.obj.position;return n.alive&&q.x>b.x0-.8&&q.x<b.x1+.8&&q.z>b.z0-.8&&q.z<b.z1+.8;});
function wkBack(p){if(p.bases&&(p.any?p.bases.some(q=>q.st>2):p.bases.filter(q=>q.st<3).length<p.bases.length*.5))return;p.q=0;p.hp=p.max;wkSet(p,0,false);for(const o of p.kids)if(o.st===3&&(o.any||o.mt==='skin'))wkBack(o);}
function restoreBreakables(force){if(force){WRK.q.length=0;WRK.hit.clear();for(const p of breakables){p.hp=p.max;p.q=0;}}
  for(let k=0;k<2;k++)for(const p of breakables)if((p.st||p.hp<p.max)&&!p.bk&&(force||wkFree(p,1.2)))wkBack(p);if(force)WRK.out.length=0;}
function wkClear(){WRK.q.length=WRK.out.length=0;WRK.hit.clear();softG.clear();for(const P of [crackP,edgeP,tornP,chunkP])P.clear();craters.length=0;for(const d of debris)d.t=9;for(const P of DEB){for(const d of P.l)P.mesh.setMatrixAt(d.i,WZERO);P.mesh.visible=false;}}

// ---------------------------------------------------------------- bunkers: about 6 grenades or 4 rockets; every blast after the first opens a breach
function bunkerHit(b,w){
  if(b.down)return;const old=b.hits;b.hits+=w;b.at=time;if(b.hits>=5.4||b.pieces.filter(m=>m.userData.pc&&m.userData.pc.mt==='bunk'&&m.userData.pc.st>2).length>b.pieces.filter(m=>m.userData.pc&&m.userData.pc.mt==='bunk').length*.6){collapseBunker(b);return;}
  bunkerFx(b,old,b.hits);
}
function bunkerFx(b,old,now){for(const [k,t] of [[1,'Il bunker è danneggiato'],[4,'Il bunker sta per crollare!']])if(old<k&&now>=k)feed(t);
  bunkerDust(b,Math.ceil(5*FXN));if(now-old>.5){spawnDebris(new V3(b.x,3,b.z),b.x1-b.x0,.3,b.z1-b.z0,4,M.concrete);player.shake=Math.min(1.2,player.shake+.3);}}
function bunkerDust(b,n){const w=b.x1-b.x0,d=b.z1-b.z0;for(let i=0;i<n;i++){const v=rsphere(1.2);smoke.add(b.x+rand(-w/2,w/2),rand(1,3.3),b.z+rand(-d/2,d/2),v.x,v.y-.3,v.z,rand(1.5,3),.5,rand(2,3.5),.5,.47,.43,.45,0,1);}}
const bunkSet=b=>new Set(b.pieces.map(m=>m.userData.pc).filter(p=>p&&p.bk===b));
function collapseBunker(b,fx=true){
  b.down=true;b.at=time;const w=b.x1-b.x0,d=b.z1-b.z0;for(const p of bunkSet(b)){p.q=3;if(p.st<3){p.st=2;wkSet(p,3,false);}else wkEdges(p);chunkP.drop(p.rb);}
  wkRubble(b.rub,{min:{x:b.x0,z:b.z0},max:{x:b.x1,z:b.z1}},Math.ceil(34*WQ),bitColor(b.rf.meshes[0].material));WX.dirty=true;WRK.out.length&&MP.host&&(WRK.out=WRK.out.filter((v,i,l)=>i%2?breakables[l[i-1]].bk!==b:breakables[v].bk!==b)); // the guests bring it down by themselves
  if(!fx)return;spawnDebris(new V3(b.x,1.8,b.z),w,3,d,40,M.concrete);bunkerDust(b,Math.ceil(40*FXN));
  SND.boom(Math.hypot(b.x-player.pos.x,b.z-player.pos.z));player.shake=Math.min(1.6,player.shake+1);flashLight(new V3(b.x,2,b.z),200,.3);
  const inB=q=>q.x>b.x0&&q.x<b.x1&&q.z>b.z0&&q.z<b.z1;if(inB(player.pos)&&player.pos.y<3)hurt(45,new V3(b.x,1,b.z)); // buried under the roof
  if(!isGuest())for(const n of npcs)if(n.alive&&inB(n.obj.position))damageSoldier(n,90,null,false);
  banner('BUNKER CROLLATO','Cerca un altro riparo',2.4);
}
function reviveBunker(b){b.down=false;b.hits=0;chunkP.drop(b.rub);for(const p of bunkSet(b)){p.hp=p.max;p.q=0;wkSet(p,0,false);}WX.dirty=true;}
function restoreBunkers(force){for(const b of bunkers)if((force||wkClearOf(b))&&(b.down||b.hits||[...bunkSet(b)].some(p=>p.st||p.hp<p.max)))reviveBunker(b);}

// ---------------------------------------------------------------- marks of a blast on what does not break: a crater on the big walls (each client makes its own), soot on the others
const craters=[];
function wkCraters(pos,R0){
  if(R0<3)return;let n=0;for(const c of colNear(pos.x,pos.z)){if(c.ply||c.pc&&c.pc.st>2||n>2||c.max.y-c.min.y<2.2||c.max.y<pos.y)continue;const dx=pos.x-clamp(pos.x,c.min.x,c.max.x),dz=pos.z-clamp(pos.z,c.min.z,c.max.z),d=Math.hypot(dx,dz);if(d>R0*.42||d<.02||dx&&dz)continue;
    const X=dx?Math.sign(dx):0,Z=dz?Math.sign(dz):0,w=X?c.max.z-c.min.z:c.max.x-c.min.x,s=Math.min(R0*(.62-d/R0*.5),w*.95,c.max.y-c.min.y),y=clamp(pos.y+.3,c.min.y+s/2,c.max.y-s/2),t=X?clamp(pos.z,c.min.z+s/2,c.max.z-s/2):clamp(pos.x,c.min.x+s/2,c.max.x-s/2),x=X?(X>0?c.max.x:c.min.x):t,z=X?t:(Z>0?c.max.z:c.min.z);n++;
    if(c.pc||!c.fix||s<1.2){scorches[0].add(_wp.set(x,y,z),_ws.set(X,0,Z),s*1.1,6,.014);continue;}
    ray.set(pos,_wx.set(x,y,z).sub(pos).normalize());ray.far=R0;const h=ray.intersectObjects(solids,false)[0],mtl=h&&h.object.userData.surface==='metal'; // on a sheet of metal: burnt holes instead of bricks
    while(craters.length>(TOUCH?14:30))crackP.drop(craters.shift());const l=[];crackP.put(l,wBasis(x+X*.02,y,z+Z*.02,[Z,0,-X],[0,1,0],[X,0,Z],s,s,1),1,1,1,mtl?3:7);craters.push(l);
    spawnDebris(new V3(x+X*.3,y,z+Z*.3),X?.2:s*.6,s*.5,X?s*.6:.2,4,mtl?M.steel:M.concrete);}
}

// ---------------------------------------------------------------- network: the leader sends what changes, now and then (and to whoever asks) the whole state
const wkFull=()=>{const l=[];let o=0;for(const p of breakables)if(p.st&&!(p.bk&&p.bk.down)){const v=p.i*4+p.st;l.push(v-o);o=v;}return ['wkf',l,bunkers.map(b=>b.down?-1:r2(b.hits)),barrelSpecs.map((s,i)=>s.alive?-1:i).filter(i=>i>=0)];};
function wkNet(dt){
  if(WRK.out.length)mpEv(['wkp',...WRK.out.splice(0)]);
  bunkers.forEach((b,i)=>{const v=b.down?-1:r2(b.hits);if(v!==(b.net||0)){b.net=v;mpEv(['wkb',i,v]);}});barrelSpecs.forEach((s,i)=>{const v=s.alive?1:0;if(v!==(s.net??1)){s.net=v;mpEv(['wkr',i,v]);}});
  if((WRK.ft=(WRK.ft||0)-dt)<=0){WRK.ft=6;mpEv(wkFull());}
}
NETH.wkq=from=>{WRK.new.add(from);mpDirect(from,wkFull());}; // a guest is ready: what is broken?
const wkIdx=(l,i)=>Number.isInteger(i)?l[i]:undefined;
function wkBunk(i,v,fx){const b=wkIdx(bunkers,i);if(!b||!Number.isFinite(v))return;if(v<0){if(!b.down)collapseBunker(b,fx);}else{if(b.down||v<b.hits)reviveBunker(b);if(v>b.hits){if(fx)bunkerFx(b,b.hits,v);b.hits=v;}}}
function wkBarr(i,a,fx){const s=wkIdx(barrelSpecs,i);if(!s)return;if(s.alive&&!a){const c=s.cur;removeBarrel(c);if(fx&&!c.red)barrelFx(c);}else if(!s.alive&&a)spawnBarrel(s);}
NETA.wkp=(...a)=>{for(let i=0;i+1<a.length;i+=2){const p=wkIdx(breakables,a[i]);if(p&&a[i+1]>=0&&a[i+1]<4)wkSet(p,a[i+1]|0);}};
NETA.wkb=(i,v)=>wkBunk(i,v,true);NETA.wkr=(i,a)=>wkBarr(i,!!a,true);
NETA.wkf=(l,bs,r)=>{if(!Array.isArray(l)||!Array.isArray(bs)||!Array.isArray(r))return;const m=new Map();let o=0;for(const d of l){o+=+d||0;m.set(o>>2,o&3);}bs.forEach((v,i)=>wkBunk(i,+v,false));for(const p of breakables)if(!(p.bk&&(p.bk.down||p.mt==='roof')))wkSet(p,m.get(p.i)||0,false);const g=new Set(r);barrelSpecs.forEach((s,i)=>wkBarr(i,!g.has(i),false));};
// pages of an older version still open: a leader keeps sending them a world they can read (whole); from an old leader only barrels and bunkers are understood
const wkOld=()=>[...MP.remotes.keys()].some(i=>!WRK.new.has(i))?{v:2,c:bunkers.map(()=>''),b:'1'.repeat(120),r:barrelSpecs.map(s=>s.alive?1:0).join(''),k:bunkers.map(b=>[0,b.down?1:0])}:undefined;
function wkFromOld(bm){if(!bm||bm.v||typeof bm.r!=='string'||!Array.isArray(bm.k))return;barrelSpecs.forEach((s,i)=>wkBarr(i,bm.r[i]!=='0',true));bm.k.forEach((k,i)=>{if(Array.isArray(k))wkBunk(i,k[1]?-1:0,true);});}
