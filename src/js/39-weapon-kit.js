/* ================================================================== WEAPON KIT: one material for every finish, baked parts, hands, sights */
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
const VM_S=0.3;
const B=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
const CYZ=(r,l,s=14)=>{const g=new THREE.CylinderGeometry(r,r,l,s);g.rotateX(Math.PI/2);return g;};
const CYY=(r,l,s=14)=>new THREE.CylinderGeometry(r,r,l,s);
const CAPX=(r,l)=>{const g=new THREE.CapsuleGeometry(r,l,4,8);g.rotateZ(Math.PI/2);return g;};
const CAPZ=(r,l)=>{const g=new THREE.CapsuleGeometry(r,l,4,10);g.rotateX(Math.PI/2);return g;};
const SPH=(r,s=14)=>new THREE.SphereGeometry(r,s,s);

// fine scratches, oil smudges and grain shared by all the weapons (the finish itself is in the vertices)
T.gun=buildTex(256,(u,v,o,x,y)=>{
  const f=hash(x,y,41),n=fbm(u,v,5,5,5,61),s1=fbm(u,v,3,120,4,83),s2=fbm(u,v,3,6,110,97),sc=(s1>.69||s2>.7)?1:0;
  o.h=f*.55+n*.35-sc*.25;const c=.93+(n-.5)*.16+sc*.12;o.r=o.g=o.b=clamp(c,0,1);
  o.ro=clamp(.72+(n-.5)*.75+(f-.5)*.12-sc*.12,.3,1);
},1.5);
// every vertex carries colour + (roughness, metalness, grain): a whole weapon is a single draw call
const WMAT=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1,map:T.gun.map,normalMap:T.gun.normalMap,roughnessMap:T.gun.roughnessMap,normalScale:new THREE.Vector2(.42,.42)});
WMAT.onBeforeCompile=sh=>{
  sh.uniforms.uVF=vmFill;
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 fin;varying vec3 vFin;').replace('#include <begin_vertex>','#include <begin_vertex>\nvFin=fin;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vFin;uniform vec3 uVF;')
    // in the dark the shape stays readable: a weak soft light from above left, only where the real lights do not reach
    .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
    {vec3 q=(diffuseColor.rgb*0.8+0.006)*uVF*(0.22+0.78*pow(max(dot(normal,vec3(-0.41,0.80,0.44)),0.0),1.5)),w=vec3(0.2126,0.7152,0.0722);
     float a=dot(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse+reflectedLight.directSpecular+reflectedLight.indirectSpecular,w);reflectedLight.indirectDiffuse+=q*(1.0-smoothstep(0.0,2.5,a/dot(q,w)));}`)
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*vFin.x*1.35,0.06,1.0);')
    .replace('#include <metalnessmap_fragment>','float metalnessFactor=vFin.y;')
    .replace('#include <normal_fragment_maps>',THREE.ShaderChunk.normal_fragment_maps.replace('mapN.xy *= normalScale;','mapN.xy *= normalScale*vFin.z;'));
};
// finishes: colour, roughness, metalness, grain, colour of the worn edges
const FIN={};
for(const [k,c,r,m,g,e] of [
  ['met',0x3c4046,.44,.85,.22,0x6d737a],['blk',0x1c1e21,.52,.6,.3,0x4a4e54],['stl',0x8b9096,.32,1,.15,0xc8ccd0],['drk',0x07080a,.75,.2,.2,0x15171a],
  ['pol',0x1d1f22,.66,.02,1,0x33363a],['rub',0x131416,.9,0,1,0x1c1d1f],['tan',0x9a8059,.66,.02,.7,0xb59a70],['olv',0x4b5438,.68,.05,.9,0x6d7752],
  ['gry',0x6d747b,.6,.08,.8,0x949ba2],['wht',0xc9cdd0,.55,.02,.6,0xe6e8ea],['brs',0xc79a45,.28,1,.1,0xe8c47c],['cop',0xb06a3c,.3,1,.1,0xd89060],
  ['wod',0x4e2a15,.42,.0,.5,0x74452a],['red',0xc23a1c,.5,.05,.4,0xe06a44],['org',0xe08a2e,.5,.05,.4,0xf0ac60],['bld',0xb9bec4,.2,1,.05,0xf4f6f8],
  ['glv',0x2a2c2f,.88,0,.9,0x2a2c2f],['glp',0x15161a,.78,.05,.5,0x3a3d41],['gla',0x75674c,.92,0,.9,0x75674c],['slv',0x4d4c3c,.97,0,1.1,0x4d4c3c],['slc',0x35352b,.97,0,1.1,0x35352b],
]){const C=new THREE.Color(c),E=new THREE.Color(e);FIN[k]={c:[C.r,C.g,C.b],f:[r,m,g],e:[E.r,E.g,E.b]};}

// smooth tube through `pts` with a radius per point and round ends (fingers, sleeves, hoses, guards)
function wTube(pts,rad,sides=9,fold=0,n=0){
  const cv=new THREE.CatmullRomCurve3(pts.map(p=>new V3(...p)),false,'centripetal'),N=n||Math.max(4,(pts.length-1)*4),fr=cv.computeFrenetFrames(N,false),pos=[],idx=[],rings=[];
  const rAt=t=>{const q=t*(rad.length-1),i=Math.min(rad.length-2,Math.floor(q));return rad.length===1?rad[0]:lerp(rad[i],rad[i+1],smooth(0,1,q-i));};
  const cap=(i,s)=>{for(const a of s>0?[.5,.95,1.35]:[1.35,.95,.5])rings.push([i,Math.cos(a),s*Math.sin(a)]);};
  cap(0,-1);for(let i=0;i<=N;i++)rings.push([i,1,0]);cap(N,1);
  const P=new V3();
  rings.forEach(([i,k,s],j)=>{const t=i/N,r=rAt(t);cv.getPointAt(t,P);P.addScaledVector(fr.tangents[i],s*r);
    for(let q=0;q<sides;q++){const a=q/sides*6.28318,w=r*k*(1+(fold?fold*smooth(0,.16,t)*(Math.sin(t*34+2*Math.sin(a*2+t*9))+.6*Math.sin(a*3+t*21)+.45*Math.sin(t*71-2.6*Math.sin(a+t*6))):0)),c=Math.cos(a)*w,d=Math.sin(a)*w;
      pos.push(P.x+fr.normals[i].x*c+fr.binormals[i].x*d,P.y+fr.normals[i].y*c+fr.binormals[i].y*d,P.z+fr.normals[i].z*c+fr.binormals[i].z*d);
      if(j){const a0=(j-1)*sides+q,a1=(j-1)*sides+(q+1)%sides,b0=j*sides+q,b1=j*sides+(q+1)%sides;idx.push(a0,a1,b0,a1,b1,b0);}}});
  const m=rings.length-1,c0=pos.length/3;cv.getPointAt(0,P);pos.push(...P.addScaledVector(fr.tangents[0],-rAt(0)));cv.getPointAt(1,P);pos.push(...P.addScaledVector(fr.tangents[N],rAt(1)));
  for(let q=0;q<sides;q++){idx.push(c0,(q+1)%sides,q);idx.push(c0+1,m*sides+q,m*sides+(q+1)%sides);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
const _km=new THREE.Matrix4(),_kq=new THREE.Quaternion(),_ke=new THREE.Euler(),_kp=new V3(),_ks=new V3();
// Builder. Coordinates of a weapon: x right, y up, f forward (= -z), 0 on the bore axis above the pistol grip.
class WKit{
  constructor(){this.g=[];this.m=null;} // m: transform applied to everything added (hands)
  push(fin,geo,x=0,y=0,f=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){
    _km.compose(_kp.set(x,y,-f),_kq.setFromEuler(_ke.set(rx,ry,rz)),_ks.set(sx,sy,sz));if(this.m)_km.premultiply(this.m);
    const fs=geo.userData.fins,g=geo,ed=geo.userData.edge;g.applyMatrix4(_km);
    const p=g.attributes.position,n=g.attributes.normal,N=p.count,col=new Float32Array(N*3),fi=new Float32Array(N*3),uv=new Float32Array(N*2),ix=g.index?g.index.array:null,I=new Uint32Array(ix?ix.length:N),flip=_km.determinant()<0,s=15;
    for(let i=0;i<I.length;i++)I[i]=ix?ix[i]:i;if(flip)for(let i=0;i<I.length;i+=3){const t=I[i+1];I[i+1]=I[i+2];I[i+2]=t;}
    for(let i=0;i<N;i++){const e=ed?ed[i]:0,F=FIN[fs?fs[i]:fin];for(let k=0;k<3;k++){col[i*3+k]=lerp(F.c[k],F.e[k],e);fi[i*3+k]=k?F.f[k]:F.f[0]*(1-e*.35);}
      const a=ix?i:i-i%3,ax=Math.abs(n.getX(a)),ay=Math.abs(n.getY(a)),az=Math.abs(n.getZ(a)); // box projection of the detail texture
      if(ax>ay&&ax>az){uv[i*2]=p.getZ(i)*s;uv[i*2+1]=p.getY(i)*s;}else if(ay>az){uv[i*2]=p.getX(i)*s;uv[i*2+1]=p.getZ(i)*s;}else{uv[i*2]=p.getX(i)*s;uv[i*2+1]=p.getY(i)*s;}}
    const o=new THREE.BufferGeometry();for(const [k,v,q] of [['position',p.array,3],['normal',n.array,3],['color',col,3],['fin',fi,3],['uv',uv,2]])o.setAttribute(k,new THREE.BufferAttribute(v,q));
    o.setIndex(new THREE.BufferAttribute(I,1));
    this.g.push(o);return this;
  }
  _ext(shape,w,b,axis,cr){ // extrusion with a bevel; the bevelled faces are marked as worn edges
    b=Math.min(b,w*.45);const g=new THREE.ExtrudeGeometry(shape,{depth:w-2*b,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:1,curveSegments:8});g.translate(0,0,b-w/2);
    const n=g.attributes.normal,e=new Float32Array(n.count);for(let i=0;i<n.count;i++){const a=Math.abs(n.getZ(i));e[i]=a>.2&&a<.95?1:0;}
    if(axis==='x')g.rotateY(Math.PI/2);
    const c=cr===0?g:toCreasedNormals(g,cr||.55);c.userData.edge=e;return c;
  }
  // side profile [[f,y],...] extruded across; w = width, b = bevel
  p(fin,w,pts,b=.004,x=0,cr){return this.push(fin,this._ext(new THREE.Shape(pts.map(q=>new THREE.Vector2(q[0],q[1]))),w,b,'x',cr),x,0,0);}
  // cross section [[x,y],...] extruded along the barrel from f0 to f1; hole: inner outline
  s(fin,f0,f1,pts,b=.003,x=0,y=0,hole,cr){const V=q=>new THREE.Vector2(q[0],q[1]),s=new THREE.Shape(pts.map(V));if(hole)s.holes.push(new THREE.Path(hole.map(V)));return this.push(fin,this._ext(s,f1-f0,b,'z',cr),x,y,(f0+f1)/2);}
  // chamfered box centred in (x,y,f), l along the barrel
  b(fin,w,h,l,x,y,f,b=.003,rx=0,ry=0,rz=0){const s=new THREE.Shape([[-l/2,-h/2],[l/2,-h/2],[l/2,h/2],[-l/2,h/2]].map(q=>new THREE.Vector2(q[0],q[1])));return this.push(fin,this._ext(s,w,Math.min(b,h*.4,l*.4),'x'),x,y,f,rx,ry,rz);}
  // turned part along the barrel: [[f,r],...]
  l(fin,pts,x=0,y=0,seg=18){const g=new THREE.LatheGeometry(pts.map(q=>new THREE.Vector2(Math.max(q[1],.00001),q[0])),seg);g.rotateX(-Math.PI/2);return this.push(fin,toCreasedNormals(g,.6),x,y,0);}
  c(fin,r,l,x,y,f,seg=16){const b=Math.min(r,l)*.18;return this.l(fin,[[f-l/2,0],[f-l/2,r-b],[f-l/2+b,r],[f+l/2-b,r],[f+l/2,r-b],[f+l/2,0]],x,y,seg);}
  cx(fin,r,l,x,y,f,seg=10){const g=new THREE.CylinderGeometry(r,r,l,seg);g.rotateZ(Math.PI/2);return this.push(fin,g,x,y,f);} // pins, knobs across the weapon
  cy(fin,r,l,x,y,f,seg=14,r2=r){return this.push(fin,new THREE.CylinderGeometry(r,r2,l,seg),x,y,f);}
  t(fin,pts,rad,sides,fold,n){return this.push(fin,wTube(pts.map(q=>[q[0],q[1],-q[2]]),[].concat(rad).length>1?rad:[[].concat(rad)[0],[].concat(rad)[0]],sides,fold,n));} // [x,y,f]
  e(fin,x,y,f,rx,ry,rf,s=10){return this.push(fin,new THREE.SphereGeometry(1,s+2,s),x,y,f,0,0,0,rx,ry,rf);}
  rail(f0,f1,y,fin='blk',w=.03,x=0,rz=0){ // picatinny rail
    const pt=[[f0,-.006],[f1,-.006],[f1,.0035]],n=Math.max(1,Math.floor((f1-f0-.008)/.02));for(let i=n-1;i>=0;i--){const a=f0+.006+i*.02;pt.push([a+.0125,.0035],[a+.0125,.007],[a,.007],[a,.0035]);}pt.push([f0,.0035]);
    return this.push(fin,this._ext(new THREE.Shape(pt.map(q=>new THREE.Vector2(q[0],q[1]))),w,.0022,'x'),x,y,0,0,0,rz);}
  screw(x,y,f,r=.0045){this.cx('stl',r,.003,x,y,f,8);return this.cx('drk',r*.5,.0036,x,y,f,6);}
  mesh(parent){const m=new THREE.Mesh(mergeGeometries(this.g),WMAT);m.receiveShadow=true;m.frustumCulled=false;this.g.forEach(g=>g.dispose());this.g.length=0;if(parent)parent.add(m);return m;}
}
const wGroup=(parent,x=0,y=0,f=0)=>{const g=new THREE.Group();g.position.set(x,y,-f);if(parent)parent.add(g);return g;};

/* ---------------------------------------------------------------- hands
   Every pose is modelled for one hand around the origin (z back, real proportions: the weapons are squeezed to .72 in depth, hence VZ).
   grip: right hand on a pistol grip, finger on the trigger · fist: same, closed · fore: LEFT hand under a handguard · pist: LEFT hand wrapped around the right one */
const VZ=1/.72;
// skin around a list of round cones {a,b,ra,rb,fin}, melted together where they touch (field + surface nets): a glove instead of separate sausages
function wBlob(L,H=TOUCH?.0058:.0044,K=300){
  const lo=[9,9,9],hi=[-9,-9,-9],cut=.017;for(const c of L)for(const [p,r] of [[c.a,c.ra],[c.b,c.rb]])for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],p[i]-r-cut);hi[i]=Math.max(hi[i],p[i]+r+cut);}
  const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/H)+1),nx=n[0],nxy=n[0]*n[1],F=new Float32Array(nxy*n[2]);
  const dist=(c,x,y,z)=>{const [ax,ay,az]=c.a,dx=c.b[0]-ax,dy=c.b[1]-ay,dz=c.b[2]-az,t=clamp(((x-ax)*dx+(y-ay)*dy+(z-az)*dz)/(dx*dx+dy*dy+dz*dz||1),0,1);return Math.hypot(x-ax-dx*t,y-ay-dy*t,z-az-dz*t)-lerp(c.ra,c.rb,t);};
  for(const c of L){const r=Math.max(c.ra,c.rb)+cut,q=[0,1,2].map(i=>[Math.max(0,Math.floor((Math.min(c.a[i],c.b[i])-r-lo[i])/H)),Math.min(n[i]-1,Math.ceil((Math.max(c.a[i],c.b[i])+r-lo[i])/H))]);
    for(let k=q[2][0];k<=q[2][1];k++)for(let j=q[1][0];j<=q[1][1];j++)for(let i=q[0][0];i<=q[0][1];i++){const d=dist(c,lo[0]+i*H,lo[1]+j*H,lo[2]+k*H);if(d<cut)F[k*nxy+j*nx+i]+=Math.exp(-K*Math.max(d,-.02));}}
  const V=new Map(),P=[],Nn=[],idx=[],S=new Float32Array(F.length);for(let i=0;i<F.length;i++)S[i]=Math.log(Math.max(F[i],1e-3)); // >0 inside
  for(let k=0;k<n[2]-1;k++)for(let j=0;j<n[1]-1;j++)for(let i=0;i<nx-1;i++){const o=k*nxy+j*nx+i,c=[S[o],S[o+1],S[o+nx],S[o+nx+1],S[o+nxy],S[o+nxy+1],S[o+nxy+nx],S[o+nxy+nx+1]];let m=0;for(let q=0;q<8;q++)if(c[q]>0)m|=1<<q;if(m===0||m===255)continue;
    let x=0,y=0,z=0,e=0;for(const [p,q] of BLOB_E){if((c[p]>0)===(c[q]>0))continue;const t=c[p]/(c[p]-c[q]);x+=lerp(p&1,q&1,t);y+=lerp(p>>1&1,q>>1&1,t);z+=lerp(p>>2,q>>2,t);e++;}
    x/=e;y/=e;z/=e;V.set(o,P.length/3);P.push(lo[0]+(i+x)*H,lo[1]+(j+y)*H,lo[2]+(k+z)*H);
    let gx=0,gy=0,gz=0;for(let q=0;q<8;q++){const wx=q&1?x:1-x,wy=q>>1&1?y:1-y,wz=q>>2?z:1-z;gx+=(q&1?1:-1)*wy*wz*c[q];gy+=(q>>1&1?1:-1)*wx*wz*c[q];gz+=(q>>2?1:-1)*wx*wy*c[q];}
    const l=-Math.hypot(gx,gy,gz)||1;Nn.push(gx/l,gy/l,gz/l);}
  for(const o of V.keys()){const s0=S[o]>0; // one quad for every grid edge that crosses the surface
    for(const [d,u,v] of [[1,nx,nxy],[nx,nxy,1],[nxy,1,nx]]){if((S[o+d]>0)===s0)continue;const p=V.get(o),q=V.get(o-u),r=V.get(o-u-v),t=V.get(o-v);if(q===undefined||r===undefined||t===undefined)continue;if(s0)idx.push(p,q,r,p,r,t);else idx.push(p,r,q,p,t,r);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));g.setIndex(idx);
  const fin=[];for(let i=0;i<P.length;i+=3){let bd=9,bf=L[0].fin;for(const c of L){const d=dist(c,P[i],P[i+1],P[i+2]);if(d<bd){bd=d;bf=c.fin;}}fin.push(bf);}
  g.userData.fins=fin;return g;
}
const BLOB_E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],handCache={};
function handCones(type,plate=()=>{}){ // the round cones of a hand (skinned by wBlob); F: the fingers [finish, points, radii], W0-W1: the wrist
  const L=[],F=[],hx=(fin,p,r)=>{F.push([fin,p,r]);const cv=new THREE.CatmullRomCurve3(p.map(q=>new V3(...q)),false,'centripetal'),N=(p.length-1)*2;let a=p[0],ra=r[0];
      for(let i=1;i<=N;i++){const b=cv.getPoint(i/N).toArray(),q=i/N*(r.length-1),j=Math.min(r.length-2,Math.floor(q)),rb=lerp(r[j],r[j+1],q-j);L.push({a,b,ra,rb,fin,f:1});a=b;ra=rb;}},
    bone=(a,b,ra,rb,fin='glv')=>L.push({a,b,ra,rb,fin});
  let W0,W1;const w=.029,h=.034;
  if(type==='grip'||type==='fist'){W0=[.019,-.022,.060];W1=[.026,-.034,.096];
    [.008,-.0155,-.038].forEach((y,i)=>{const s=1-i*.05;
      hx('glv',[[.035,y+.004,.019],[.0425,y+.001,-.008],[.032,y,-.034],[.004,y-.001,-.044],[-.022,y-.002,-.036],[-.0325,y-.003,-.012]],[.0126*s,.0118*s,.0116*s,.0110*s,.0104*s,.0092*s]);
      bone([.018,-.020+y*.35,.054],[.035,y+.004,.019],.0165,.0130);bone([.020,-.018+y*.4,.050],[.037,y+.004,.022],.0155,.0125,'gla');plate(.0475,y+.0035,.012,.007,.019,.022,0,.10);plate(.0498,y+.0005,-.016,.005,.015,.018,0,-.28);});
    hx('glv',type==='grip'?[[.034,.031,.017],[.043,.033,-.018],[.037,.034,-.05],[.018,.035,-.068],[.002,.034,-.066]]:[[.034,.031,.018],[.0425,.029,-.008],[.032,.028,-.034],[.004,.027,-.044],[-.022,.026,-.036],[-.0325,.025,-.012]],[.0126,.0120,.0114,.0106,.0094]);
    bone([.018,-.010,.056],[.034,.031,.017],.0165,.0132);bone([.021,-.006,.050],[.036,.030,.021],.015,.012,'gla');plate(.0475,.0315,.010,.007,.019,.022,0,.10);
    hx('glv',[[.014,-.010,.056],[-.004,.026,.042],[-.026,.040,.016]],[.0195,.0180,.0142]);hx('gla',[[-.024,.0395,.018],[-.0315,.0425,-.004]],[.0140,.0128]);hx('glv',[[-.0315,.0425,-.004],[-.0330,.0425,-.030]],[.0126,.0104]);
    bone([.006,-.028,.050],[-.002,-.004,.040],.016,.014); // heel of the hand
  }else if(type==='fore'){W0=[-.020,-(h+.030),.056];W1=[-.036,-(h+.054),.092];
    [-.040,-.0165,.007,.030].forEach((z,i)=>{const s=[.94,1,1,.9][i];
      hx('glv',[[-.022,-(h+.013),z+.010],[.010,-(h+.014),z+.003],[w+.010,-(h*.75+.006),z],[w+.0125,-h*.2,z-.003],[w+.007,h*.42,z-.006]],[.0128*s,.0118*s,.0116*s,.0108*s,.0092*s]);
      bone([-.020,-(h+.026),.052],[-.022,-(h+.013),z+.010],.017,.0135);bone([-.022,-(h+.029),.044],[-.022,-(h+.018),z+.012],.016,.0125,'gla');});
    hx('glv',[[-.018,-(h+.024),.056],[-(w+.006),-(h*.85),.040],[-(w+.014),-(h*.30),.018]],[.0195,.0180,.0142]);hx('gla',[[-(w+.014),-(h*.32),.019],[-(w+.0135),h*.10,.000]],[.0140,.0128]);hx('glv',[[-(w+.0135),h*.10,.000],[-(w+.0095),h*.46,-.026]],[.0126,.0104]);
  }else{W0=[-.043,-.030,.052];W1=[-.056,-.048,.088]; // pist
    [.004,-.018,-.040].forEach((y,i)=>{const s=1-i*.05;hx('glv',[[-.042,y+.003,.012],[-.046,y,-.020],[-.026,y-.001,-.050],[.006,y-.002,-.0585],[.036,y-.003,-.046],[.050,y-.004,-.022]],[.0128*s,.0120*s,.0116*s,.0112*s,.0106*s,.0094*s]);
      bone([-.042,-.024+y*.35,.048],[-.042,y+.003,.012],.0165,.0132);bone([-.045,-.022+y*.4,.042],[-.0445,y+.003,.014],.0155,.0122,'gla');plate(-.0545,y+.003,.004,.007,.019,.022,0,-.05);plate(-.0535,y,-.026,.005,.015,.018,0,.42);});
    hx('glv',[[-.040,-.018,.050],[-.040,.016,.034],[-.0435,.032,.010]],[.0190,.0178,.0142]);hx('gla',[[-.0435,.032,.010],[-.042,.0385,-.014]],[.0140,.0126]);hx('glv',[[-.042,.0385,-.014],[-.0345,.0405,-.046]],[.0124,.0102]);
  }
  return {L,F,W0,W1};
}
function handParts(k,type,o={}){
  const w=.029,h=.034,{L,W0,W1}=handCones(type,(x,y,z,w,h,l,rx=0,ry=0,rz=0)=>{const s=rrect(l,h,Math.min(l,h)*.32,2).map(q=>new THREE.Vector2(q[0],q[1]));k.push('glp',k._ext(new THREE.Shape(s),w,.0022,'x'),x,y,-z,rx,ry,rz);});
  const d=(o.dir||new V3(.34,-.5,1)).clone().normalize().applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx||0,o.ry||0,o.rz||0)).invert()),Ln=o.len||.36,at=(q,l)=>[q[0]+d.x*l,q[1]+d.y*l,q[2]+d.z*l];
  const C=handCache[type]||(handCache[type]=wBlob([...L,{a:W0,b:W1,ra:.0225,rb:.0255,fin:'glv'}]));
  const g=C.clone();g.userData.fins=C.userData.fins;if(type==='fore')g.scale((o.hw||w)/w*.5+.5,((o.hb||h)+.012)/(h+.012),1);k.push('glv',g);
  const T3=(fin,p,r,s=14,fo=0,n=2)=>k.push(fin,wTube(p,r,s,fo,n));
  T3('glv',[W1,at(W1,.022),at(W1,.038)],[.0255,.0295,.0325],16,0,5);T3('glp',[at(W1,-.003),at(W1,.001),at(W1,.013),at(W1,.017)],[.0268,.0288,.0300,.0288],16,0,5);T3('gla',[at(W1,.021),at(W1,.024),at(W1,.029)],[.0308,.0326,.0322],16,0,3); // wrist strap and cuff
  T3('slc',[at(W1,.034),at(W1,.037),at(W1,.052),at(W1,.056)],[.0365,.0392,.0396,.0375],20,0,6);T3('slv',[at(W1,.052),at(W1,.12),at(W1,.24),at(W1,Ln)],[.0372,.0425,.0525,.059],TOUCH?14:20,.034,TOUCH?20:30); // hem and sleeve with folds
  if(o.watch){const p=at(W1,.006),u=new V3(-.35,1,0).addScaledVector(d,-new V3(-.35,1,0).dot(d)).normalize(),q=new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),u),e=new THREE.Euler().setFromQuaternion(q);
    k.push('glp',new THREE.CylinderGeometry(.0175,.019,.012,18),p[0]+u.x*.029,p[1]+u.y*.029,-(p[2]+u.z*.029),e.x,e.y,e.z);k.push('drk',new THREE.CylinderGeometry(.0145,.0145,.0126,18),p[0]+u.x*.0292,p[1]+u.y*.0292,-(p[2]+u.z*.0292),e.x,e.y,e.z);k.push('org',new THREE.CylinderGeometry(.0030,.0030,.0128,8),p[0]+u.x*.0293,p[1]+u.y*.0293,-(p[2]+u.z*.0293),e.x,e.y,e.z);}
}
// adds a hand to a kit: position, tilt, mirror (the other hand)
function kHand(k,type,x,y,f,o={}){
  const m=new THREE.Matrix4().compose(new V3(x,y,-f),new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx||0,o.ry||0,o.rz||0)),new V3((o.mirror?-1:1)*(o.sc||1),o.sc||1,(o.sc||1)*(o.vz||VZ)));
  k.m=m;handParts(k,type,o);k.m=null;return k;
}
function fist(parent,x,y,z,rx,mirror,dir,len=.36){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.x=rx;parent.add(g);kHand(new WKit(),'fist',0,0,0,{mirror,dir,len,vz:1}).mesh(g);return g;} // closed hand (VR: left controller)

/* ---------------------------------------------------------------- sights: collimated reticle drawn in the glass (no parallax, right in both eyes in VR) */
const lensMat=(type,tint,col)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uTint:{value:new THREE.Color(tint)},uCol:{value:new V3(...col)}},
  vertexShader:`varying vec3 vO,vC;varying vec2 vU;void main(){vU=uv*2.0-1.0;vO=position;vC=(inverse(modelViewMatrix)*vec4(0.0,0.0,0.0,1.0)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader:`uniform vec3 uTint,uCol;varying vec3 vO,vC;varying vec2 vU;
   void main(){vec3 d=vO-vC;float z=max(.001,abs(d.z)*.72);vec2 a=d.xy/z;float r=length(a),w=fwidth(r)*1.2,k=0.0;
     ${type===0?'k=1.0-smoothstep(.0026,.0026+w,r);k+=.22*(1.0-smoothstep(.002,.011,r));'
      :type===1?'k=1.0-smoothstep(.0017,.0017+w,r);k+=.9*(1.0-smoothstep(.0014,.0014+w,abs(r-.024)));float t=min(abs(a.x),abs(a.y));k+=.9*(1.0-smoothstep(.0012,.0012+w,t))*step(.024,r)*step(r,.031);'
      :type===2?'float v=-a.y-abs(a.x)*1.3;k=(1.0-smoothstep(.0,.0+w,abs(v-.0022)-.0022))*step(abs(a.x),.009);k+=.8*(1.0-smoothstep(.0007,.0007+w,abs(a.x)))*step(.014,-a.y)*step(-a.y,.05);k+=.7*(1.0-smoothstep(.0007,.0007+w,abs(-a.y-.024)))*step(abs(a.x),.008);k+=.7*(1.0-smoothstep(.0007,.0007+w,abs(-a.y-.036)))*step(abs(a.x),.005);'
      :'k=0.0;'}
     k=clamp(k,0.0,1.0);float rim=smoothstep(.55,1.05,max(abs(vU.x),abs(vU.y))),gl=smoothstep(.10,.0,abs(vU.x*.7+vU.y-.55))*.5;
     vec3 c=mix(uTint*(${type===3?'.35+.9*gl':'.6+1.2*gl'}),uCol,k);gl_FragColor=vec4(c,max(k,${type===3?'.96':'.07+.16*rim+.05*gl'}));
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
   }`});
const LENS=[lensMat(0,0x7fb0d8,[9,.45,.2]),lensMat(1,0x9ab8e8,[8,.5,.2]),lensMat(2,0x8fd0b0,[8,.6,.2]),lensMat(3,0x2a3f7a,[0,0,0])];
const rrect=(w,h,r,n=3)=>{const o=[];for(const [cx,cy,a0] of [[w/2-r,h/2-r,0],[-w/2+r,h/2-r,1],[-w/2+r,-h/2+r,2],[w/2-r,-h/2+r,3]])for(let i=0;i<=n;i++){const a=(a0+i/n)*Math.PI/2;o.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r]);}return o;};
const circ=(r,n=20)=>Array.from({length:n},(_,i)=>[Math.cos(i/n*6.28318)*r,Math.sin(i/n*6.28318)*r]);
// each sight stands on y=0 (top of the rail); h = height of the optical axis, er = distance eye-origin when aiming
const SIGHTS={
  dot:{h:.041,er:.225,lens:[0,.040,.0,'r',.046,.040],make(k){
    k.b('blk',.040,.012,.082,0,.007,0,.003);k.cx('met',.0065,.05,0,.006,.018);k.cx('met',.0065,.05,0,.006,-.018);
    k.p('blk',.050,[[-.036,.012],[.040,.012],[.038,.022],[-.030,.024]],.003);
    k.s('blk',-.016,.022,rrect(.0565,.0495,.010),.0022,0,.0405,rrect(.0485,.0415,.0075));
    k.cx('blk',.0095,.012,.031,.030,.006,14);k.cx('met',.0075,.004,.0385,.030,.006,14);k.b('drk',.012,.004,.012,0,.0145,-.026,.001);}},
  holo:{h:.044,er:.245,lens:[0,.044,.012,'r',.054,.044],make(k){
    k.b('blk',.044,.014,.118,0,.008,0,.003);k.cx('stl',.006,.006,-.025,.008,.03);k.cx('stl',.006,.006,-.025,.008,-.03);
    k.p('tan',.056,[[-.056,.014],[.052,.014],[.052,.026],[-.050,.030]],.004);k.b('drk',.016,.004,.010,-.012,.030,-.047,.001);k.b('drk',.016,.004,.010,.012,.030,-.047,.001);
    k.s('blk',-.024,.044,rrect(.0655,.056,.007),.0025,0,.045,rrect(.0565,.046,.005));
    k.b('blk',.004,.034,.050,.034,.046,.008,.0015);k.b('blk',.004,.034,.050,-.034,.046,.008,.0015);}},
  x2:{h:.047,er:.30,lens:[0,.047,-.050,'c',.0205],make(k){
    k.b('blk',.038,.014,.090,0,.008,.004,.003);k.p('blk',.022,[[-.03,.014],[.04,.014],[.03,.03],[-.02,.03]],.003);k.cx('stl',.006,.044,0,.008,.022);k.cx('stl',.006,.044,0,.008,-.018);
    k.l('met',[[-.070,.0205],[-.070,.0265],[-.052,.0265],[-.046,.0245],[.018,.0245],[.036,.031],[.074,.031],[.074,.0275],[.034,.0235],[-.046,.0205],[-.070,.0205]],0,.047,24);
    k.cy('blk',.012,.018,0,.078,-.008,16);k.cy('stl',.0085,.004,0,.089,-.008,16);k.cx('blk',.012,.018,.031,.047,-.008,16);k.cx('stl',.0085,.004,.042,.047,-.008,16);
    k.c('red',.003,.05,0,.0735,.024,8);}},
};
function buildSight(id){ // -> group with the mesh and its glass
  const S=SIGHTS[id],g=new THREE.Group(),k=new WKit();S.make(k);k.mesh(g);const [x,y,f,t,a,b]=S.lens;
  const l=new THREE.Mesh(t==='r'?new THREE.PlaneGeometry(a,b):new THREE.CircleGeometry(a,24),LENS[id==='dot'?0:id==='holo'?1:2]);l.position.set(x,y,-f);l.renderOrder=3;l.name='lens';g.add(l);return g;
}
