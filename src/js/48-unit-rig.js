/* ================================================================== UNIT RIGS (soldiers, robots, drones) */
// Every unit is ONE skinned mesh: rigid parts bound to bones, one shared material. Per vertex: colour + aS = (roughness, metalness, glow, camo).
// One draw per unit (plus one for its shadow), whatever the number of parts. A bone scaled to ~0 hides its parts (plates that fly off, hot cores...).
const detTex=(()=>{const N=128,c=cnv(N),x=c.getContext('2d'),im=x.createImageData(N,N); // R: camouflage blotches, G: dirt and wear
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=(j*N+i)*4,u=i/N,v=j/N,a=fbm(u,v,3,5,5,611),b=fbm(u,v,3,7,7,653),g=fbm(u,v,4,6,6,677)*.75+hash(i,j,5)*.25,w=((i>>1)+(j>>1))&1;
    im.data[k]=(a>.56?.42:b>.55?1:.68)*235*(w?1:.94);im.data[k+1]=g*255;im.data[k+2]=0;im.data[k+3]=255;}
  x.putImageData(im,0,0);return toTex(c);})();
const UM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1,map:detTex});
const UMrim={value:.05}; // light along the outline: strong at night, so that dark uniforms do not vanish
UM.onBeforeCompile=sh=>{
  sh.uniforms.uRim=UMrim;
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aS;varying vec4 vS;').replace('#include <begin_vertex>','#include <begin_vertex>\nvS=aS;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vS;uniform float uRim;')
    .replace('#include <map_fragment>','vec4 dt=texture2D(map,vMapUv);diffuseColor.rgb*=mix(1.0,dt.r*1.5,vS.w)*(0.78+0.44*dt.g);')
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(vS.x+(dt.g-0.5)*0.3,0.06,1.0);')
    .replace('#include <metalnessmap_fragment>','float metalnessFactor=vS.y;')
    .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vColor.rgb*vS.z*3.6+(vec3(.42,.5,.6)+diffuseColor.rgb*2.0)*uRim*pow(1.0-clamp(dot(normalize(vViewPosition),normal),0.0,1.0),2.5);');
};
UM.clone=function(){const m=new THREE.MeshStandardMaterial().copy(this);m.onBeforeCompile=this.onBeforeCompile;return m;}; // copy() drops the shader patch (tinted avatars)
const SF={cloth:[.95,0,0,0],camo:[.93,0,0,1],plate:[.62,.12,0,.2],hard:[.55,.25,0,0],gun:[.42,.65,0,0],steel:[.34,.9,0,0],armor:[.5,.55,0,0],skin:[.7,0,0,0],rubber:[.88,0,0,0],glass:[.12,.5,0,0],glow:[.5,0,1,0],hot:[.5,0,2.4,0],soft:[.5,0,.28,0]};
// solid with rounded cross section along y. ring: [y, half width, half depth, z offset, x offset]; e: 2 = ellipse, 4+ = squarish
function loft(rings,n=10,e=2.4){
  if(TOUCH)n=Math.max(6,Math.round(n*.7));
  const pos=[],idx=[],q=2/e;
  const pt3=(r,i)=>{const a=i/n*6.28319+.31416,c=Math.cos(a),s=Math.sin(a);pos.push((r[4]||0)+r[1]*Math.sign(c)*Math.abs(c)**q,r[0],(r[3]||0)+r[2]*Math.sign(s)*Math.abs(s)**q);};
  for(const r of rings)for(let i=0;i<n;i++)pt3(r,i);
  const up=rings[rings.length-1][0]>rings[0][0];
  for(let k=0;k<rings.length-1;k++)for(let i=0;i<n;i++){const a=k*n+i,b=k*n+(i+1)%n,c=a+n,d=b+n;if(up)idx.push(a,c,b,b,c,d);else idx.push(a,b,c,b,d,c);}
  for(const [r,top] of [[rings[0],!up],[rings[rings.length-1],up]]){const o=pos.length/3;for(let i=0;i<n;i++)pt3(r,i);pos.push(r[4]||0,r[0],r[3]||0);for(let i=0;i<n;i++)if(top)idx.push(o+n,o+(i+1)%n,o+i);else idx.push(o+n,o+i,o+(i+1)%n);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
// box with bevelled edges and flat faces: catches the light like machined plate. tx/tz: size of the top compared with the bottom; sz: top shifted along z
function cb(w,h,d,b=Math.min(w,h,d)*.2,tx=1,tz=1,sz=0){
  if(Math.max(w,h,d)<(TOUCH?.24:.12)){const g=new THREE.BoxGeometry(w,h,d),P=g.attributes.position;if(tx!==1||tz!==1||sz){for(let i=0;i<P.count;i++)if(P.getY(i)>0){P.setX(i,P.getX(i)*tx);P.setZ(i,P.getZ(i)*tz+sz);}g.computeVertexNormals();}return g;} // small parts: the bevel would not be seen
  const X=w/2,Y=h/2,Z=d/2,ring=(y,k)=>{const f=(y+Y)/h,x=(X-k)*lerp(1,tx,f),z=(Z-k)*lerp(1,tz,f),o=sz*f,c=Math.min(b,x*.9,z*.9);return [[x,y,-z+c+o],[x,y,z-c+o],[x-c,y,z+o],[-x+c,y,z+o],[-x,y,z-c+o],[-x,y,-z+c+o],[-x+c,y,-z+o],[x-c,y,-z+o]];};
  const R=[ring(-Y,b),ring(-Y+b,0),ring(Y-b,0),ring(Y,b)],pos=[],t=(...p)=>{for(const v of p)pos.push(...v);};
  for(let k=0;k<3;k++)for(let i=0;i<8;i++){const j=(i+1)%8;t(R[k][i],R[k+1][i],R[k][j],R[k][j],R[k+1][i],R[k+1][j]);}
  for(let i=1;i<7;i++){t(R[0][0],R[0][i],R[0][i+1]);t(R[3][0],R[3][i+1],R[3][i]);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();return g;
}
const cyl=(r0,r1,l,n=10)=>new THREE.CylinderGeometry(r1,r0,l,n);                       // along y, r0 = bottom
const cylZ=(r0,r1,l,n=10)=>{const g=new THREE.CylinderGeometry(r1,r0,l,n);g.rotateX(Math.PI/2);return g;}; // along z, r0 = back
const RIGS={};
// bones: [name, parent index (-1 = root), x, y, z] relative to the parent. fill(add): add(bone, geometry, colour, SF.x, x,y,z, rx,ry,rz, sx,sy,sz) in the space of the bone
function rigGeo(key,bones,fill,rad=1.5,mid=1){
  if(RIGS[key])return RIGS[key];
  const abs=[],ix={};bones.forEach((b,i)=>{ix[b[0]]=i;const p=b[1]<0?[0,0,0]:abs[b[1]];abs.push([p[0]+b[2],p[1]+b[3],p[2]+b[4]]);});
  const pos=[],nor=[],col=[],srf=[],uv=[],si=[],sw=[],idx=[],m4=new THREE.Matrix4(),nm=new THREE.Matrix3(),q=new THREE.Quaternion(),e=new THREE.Euler(),v=new V3(),n=new V3(),C=new THREE.Color();
  const add=(bone,geo,color,s,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>{
    const b=ix[bone],o=abs[b],P=geo.attributes.position,N=geo.attributes.normal,o0=pos.length/3;C.set(color);
    m4.compose(new V3(x+o[0],y+o[1],z+o[2]),q.setFromEuler(e.set(rx,ry,rz)),new V3(sx,sy,sz));nm.getNormalMatrix(m4);const flip=sx*sy*sz<0;
    for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m4);n.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();
      pos.push(v.x,v.y,v.z);nor.push(n.x,n.y,n.z);
      const ao=s[2]?1:.74+.26*(n.y*.5+.5);col.push(C.r*ao,C.g*ao,C.b*ao);srf.push(...s);
      const ax=Math.abs(n.x),ay=Math.abs(n.y),az=Math.abs(n.z),k=1.7;if(ay>ax&&ay>az)uv.push(v.x*k,v.z*k);else if(ax>az)uv.push(v.z*k+.3,v.y*k);else uv.push(v.x*k,v.y*k);
      si.push(b,0,0,0);sw.push(1,0,0,0);}
    const I=geo.index,c=I?I.count:P.count;for(let i=0;i<c;i+=3){const a=I?I.getX(i):i,d=I?I.getX(i+1):i+1,f=I?I.getX(i+2):i+2;if(flip)idx.push(o0+a,o0+f,o0+d);else idx.push(o0+a,o0+d,o0+f);}
    geo.dispose();
  };
  fill(add);
  const g=new THREE.BufferGeometry(),fa=(k,a,s)=>g.setAttribute(k,new THREE.Float32BufferAttribute(a,s));
  fa('position',pos,3);fa('normal',nor,3);fa('uv',uv,2);fa('color',col,3);fa('aS',srf,4);fa('skinWeight',sw,4);g.setAttribute('skinIndex',new THREE.Uint8BufferAttribute(si,4));g.setIndex(idx);
  return RIGS[key]={geo:g,bones,inv:abs.map(p=>new THREE.Matrix4().makeTranslation(-p[0],-p[1],-p[2])),sph:new THREE.Sphere(new V3(0,mid,0),rad)};
}
function mkRig(r){ // new instance: {g, mesh, b: {name: Bone}}
  const g=new THREE.Group(),b={},list=r.bones.map(d=>{const o=new THREE.Bone();o.position.set(d[2],d[3],d[4]);return b[d[0]]=o;});
  const m=new THREE.SkinnedMesh(r.geo,UM);r.bones.forEach((d,i)=>(d[1]<0?m:list[d[1]]).add(list[i]));
  m.bind(new THREE.Skeleton(list,r.inv),new THREE.Matrix4());m.boundingSphere=r.sph;m.castShadow=m.receiveShadow=true;g.add(m);
  return {g,mesh:m,b};
}
const freeRig=s=>{if(s&&s.mesh)s.mesh.skeleton.dispose();};
// two-bone limb: rotates `up` (at S, length l1) and `lo` (length l2) so that the end reaches T; the joint bends towards (px,py,pz). Same space as the parent of `up`; limbs point down (-y) at rest
const _ik=new V3(),_ip=new V3(),_iq=new THREE.Quaternion(),_dn=new V3(0,-1,0);
function limbIK(up,lo,l1,l2,tx,ty,tz,px,py,pz){
  const S=up.position;_ik.set(tx-S.x,ty-S.y,tz-S.z);let d=_ik.length();const mx=(l1+l2)*.998;_ik.divideScalar(d||1);d=clamp(d,Math.abs(l1-l2)+.02,mx);
  const c=clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1),s=Math.sqrt(1-c*c);
  _ip.set(px,py,pz);_ip.addScaledVector(_ik,-_ip.dot(_ik)).normalize();
  const ex=_ik.x*c*l1+_ip.x*s*l1,ey=_ik.y*c*l1+_ip.y*s*l1,ez=_ik.z*c*l1+_ip.z*s*l1,hx=_ik.x*d-ex,hy=_ik.y*d-ey,hz=_ik.z*d-ez;
  up.quaternion.setFromUnitVectors(_dn,_ip.set(ex,ey,ez).normalize());
  lo.quaternion.copy(_iq.copy(up.quaternion).invert()).multiply(_iq.setFromUnitVectors(_dn,_ip.set(hx,hy,hz).normalize()));
}
