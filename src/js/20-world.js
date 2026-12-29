/* ================================================================== WORLD */
// Everything that belongs to the current map lives in `world`; loadMap() empties it and builds another one.
const colliders=[], solids=[], breakables=[], bunkers=[], barrelSpecs=[], barrels=[], contRec=[];
const world=new THREE.Group();scene.add(world);scene.matrixAutoUpdate=world.matrixAutoUpdate=false; // they never move (and moving them would mean computing every object again)
const MAPS={};        // id -> {id,name,desc,b,spawn,env,pts,build()} (one file per map: 22-map-*.js)
let MAP=null;         // the map in use; MAP.b = half side of the arena (walls at +-b), MAP.lim = b-3
let R=mulberry(1);    // seeded random for the layout: the same map is identical on every client
// colNear(x,z): the colliders within 2.5 m of a point, from a grid of 4 m cells (rebuilt when they change): bolts, units and drones ask thousands of times per second
const CG_={n:0,m:null,k:-1,t:0,g:[]};let colV=0; // colV: grows whenever something breaks or comes back (whoever keeps a map of the colliders looks at it)
const cgCells=(c,f)=>{const n=CG_.n,q=v=>clamp(Math.floor((v+MAP.b)/4),0,n-1);for(let j=q(c.min.z-2.5),j1=q(c.max.z+2.5);j<=j1;j++)for(let i=q(c.min.x-2.5),i1=q(c.max.x+2.5);i<=i1;i++)f(CG_.g[j*n+i]);};
function colNear(x,z){
  if(CG_.m!==MAP||CG_.k!==colliders.length||time-CG_.t>2||time<CG_.t){CG_.m=MAP;CG_.k=colliders.length;CG_.t=time;const n=CG_.n=Math.ceil(MAP.b/2)+1,g=CG_.g;for(let i=0;i<n*n;i++)if(g[i])g[i].length=0;else g[i]=[];
    for(const c of colliders)cgCells(c,l=>l.push(c));}
  const i=Math.floor((x+MAP.b)/4),j=Math.floor((z+MAP.b)/4);return i<0||j<0||i>=CG_.n||j>=CG_.n?colliders:CG_.g[j*CG_.n+i];
}
const cut=(l,o)=>{const i=l.indexOf(o);if(i>=0)l.splice(i,1);return i>=0;};
// a collider goes away or comes back: the grid is touched up, not made again
function colDrop(c){if(!cut(colliders,c))return;colV++;if(CG_.m===MAP&&CG_.k===colliders.length+1){CG_.k--;cgCells(c,l=>cut(l,c));}}
function colBack(c){colliders.push(c);colV++;if(CG_.m===MAP&&CG_.k===colliders.length-1){CG_.k++;cgCells(c,l=>l.push(c));}}

/* ---------------------------------------------------------------- PIECES: everything that can be broken (31-wreck.js does the breaking)
   piece(kind, meshes, colliders, o): one part that cracks and gives way as a whole. Its index in `breakables` is the same on every client. A big thing is made of many: a wall of panels about 2 m wide, a container of three sections.
   o: bases (pieces it stands on: with less than half of them left it falls; any:true = it falls with the first), pan ('x' or 'z': panel of a wall running that way), hp (instead of the one of the kind), box (extent, for what has no collider), face [nx,nz] (glass)
   WK_MT: hp (a grenade close by takes about 110, a rocket 170), bl share of a bullet's damage it feels, mark: first cell of its cracks (31), big: giants walk around it instead of through it */
const WK_MT={wood:{hp:90,bl:.14,mark:4},metal:{hp:150,bl:.075,mark:2},sheet:{hp:180,bl:.075,mark:2,big:1},cont:{hp:230,bl:.06,mark:2,big:1},wall:{hp:230,bl:.065,mark:0,big:1},conc:{hp:240,bl:.065,mark:8},bunk:{hp:250,bl:.05,mark:8,big:1},
  car:{hp:290,bl:.06,big:1},bags:{hp:150,bl:.06},fence:{hp:60,bl:.06},trim:{hp:70,bl:.12},glass:{hp:4,bl:1,mark:6},skin:{hp:1e9,bl:0},roof:{hp:1e9,bl:0}};
function piece(mt,meshes,cols=[],o={}){
  const K=WK_MT[mt],p=Object.assign({i:breakables.length,mt,K,meshes,cols,collider:cols[0]||null,sol:[],cb:[],runs:[],sh:[],objs:[],pos:new V3(),rad:0,box:null,bases:null,any:false,minR:K.big||!cols.length?5:0,hp:0,max:K.hp,st:0,q:0,alive:true},o);if(o.hp)p.max=o.hp;p.hp=p.max;
  for(const c of cols)c.pc=p;for(const m of meshes)m.userData.pc=p;
  breakables.push(p);return p;}
// older way of saying it: base = what it stands on, mat = its material
const breakable=(meshes,c,minR,base,mat)=>piece(mat===M.wood?'wood':mat===M.concrete?'conc':'cont',meshes,[c],{bases:base?[base]:null,fl:true});
function boxGeo(w,h,d,ts=1){const g=new THREE.BoxGeometry(w,h,d),uv=g.attributes.uv,dm=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];
  for(let f=0;f<6;f++)for(let i=0;i<4;i++){const k=f*4+i;uv.setXY(k,uv.getX(k)*dm[f][0]/ts,uv.getY(k)*dm[f][1]/ts);}g.userData.ts=ts;return g;}
// part of a box W x H x D: from (x0,y0,z0) to (x1,y1,z1), measured from its lower corner. The texture goes on from one part to the next; seg = [sx,sy,sz] subdivisions
function cutGeo(W,H,D,x0,y0,z0,x1,y1,z1,ts=1,seg=[1,1,1]){const g=new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0,...seg),p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv,cx=(x0+x1)/2,cy=(y0+y1)/2,cz=(z0+z1)/2;
  for(let i=0;i<p.count;i++){const X=p.getX(i)+cx,Y=p.getY(i)+cy,Z=p.getZ(i)+cz,a=n.getX(i),b=n.getY(i),c=n.getZ(i);uv.setXY(i,(a>.5?D-Z:a<-.5?Z:c<-.5?W-X:X)/ts,(b>.5?D-Z:b<-.5?Z:Y)/ts);}g.userData.ts=ts;return g;}
const cuts=(L,s=2)=>{const n=Math.max(1,Math.round(L/s));return Array.from({length:n},(_,i)=>[L*i/n,L*(i+1)/n]);}; // a length in parts of about s metres
function addBox(x,y,z,w,h,d,mat,o={}){
  const m=new THREE.Mesh(boxGeo(w,h,d,o.ts||1),mat);m.position.set(x,y+h/2,z);
  m.castShadow=o.cast!==false;m.receiveShadow=true;m.userData.surface=o.surface||'concrete';world.add(m);
  if(o.solid!==false){solids.push(m);m.userData.isSolid=true;}
  if(o.collide!==false){const c={min:new V3(x-w/2,y,z-d/2),max:new V3(x+w/2,y+h,z+d/2)};colliders.push(c);m.userData.collider=c;}
  return m;
}
function deco(geo,mat,x,y,z,cast=true){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;world.add(m);return m;}
const contactMat=new THREE.MeshBasicMaterial({color:0x000000,alphaMap:T.contact,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
function contact(x,z,w,d,y=0){const m=new THREE.Mesh(new THREE.PlaneGeometry(w+1.1,d+1.1),contactMat);m.rotation.x=-Math.PI/2;m.position.set(x,y+.012,z);m.renderOrder=1;world.add(m);}

function groundPlane(mat,surface='concrete'){const g=new THREE.Mesh(new THREE.PlaneGeometry(3000,3000),mat);g.rotation.x=-Math.PI/2;g.receiveShadow=true;g.userData.surface=surface;g.userData.keep=true;world.add(g);solids.push(g);return g;}
function perimeter(h=6,mat=M.concrete){const A=MAP.b; // four walls around the arena, with pillars
  addBox(0,0,-A-.5,2*A+2,h,1,mat,{ts:3});addBox(0,0,A+.5,2*A+2,h,1,mat,{ts:3});addBox(-A-.5,0,0,1,h,2*A,mat,{ts:3});addBox(A+.5,0,0,1,h,2*A,mat,{ts:3});
  for(let i=-A;i<=A;i+=10)for(const s of[-1,1]){deco(boxGeo(.7,h+.3,.35,3),mat,i,h/2+.15,s*(A-.12));deco(boxGeo(.35,h+.3,.7,3),mat,s*(A-.12),h/2+.15,i);}
}
function container(x,z,ax,ci,lvl=0){ // three sections full of goods: each one is torn open on its own
  const L=6.06,H=2.59,W=2.44,y=lvl*H,X=ax==='x',w=X?L:W,d=X?W:L,x0=x-w/2,z0=z-d/2,segs=[];
  const bases=lvl?contRec.filter(c=>c.lvl===lvl-1&&c.x0<x+w/2&&c.x1>x-w/2&&c.z0<z+d/2&&c.z1>z-d/2).flatMap(c=>c.segs):null;
  cuts(L,2).forEach(([a,b],i,l)=>{const cx=X?x0+(a+b)/2:x,cz=X?z:z0+(a+b)/2,m=new THREE.Mesh(X?cutGeo(w,H,d,a,0,0,b,H,d,1.2,[4,4,1]):cutGeo(w,H,d,0,0,a,w,H,b,1.2,[1,4,4]),M.cont[ci]),ms=[m],dc=(...q)=>{ms.push(deco(...q));};
    m.position.set(cx,y+H/2,cz);m.castShadow=m.receiveShadow=m.userData.isSolid=true;m.userData.surface='metal';world.add(m);solids.push(m);
    const c={min:new V3(X?x0+a:x0,y,X?z0:z0+a),max:new V3(X?x0+b:x0+w,y+H,X?z0+d:z0+b)};colliders.push(c);m.userData.collider=c;
    for(const yy of [.065,H-.065])for(const s of[-1,1]){if(X)dc(boxGeo(b-a,.14,.1),M.frame,cx,y+yy,z+s*(W/2-.04));else dc(boxGeo(.1,.14,b-a),M.frame,x+s*(W/2-.04),y+yy,cz);}
    for(const [e,s] of [[a,-1],[b,1]]){const end=e===0||e===L;if(end)for(const t of[-1,1])dc(boxGeo(.15,H+.02,.15),M.frame,X?x+s*(L/2-.065):x+t*(W/2-.065),y+H/2,X?z+t*(W/2-.065):z+s*(L/2-.065));
      else{const g=boxGeo(X?.02:W-.16,H-.16,X?W-.16:.02,1.1);dc(g,M.wood,X?x0+e+s*.012:x,y+H/2,X?z:z0+e+s*.012,false);}} // between two sections: the crates inside, seen when the next one is gone
    if(i===l.length-1)for(const o of[-.9,-.35,.35,.9]){const r=new THREE.CylinderGeometry(.02,.02,H-.3,8);if(X)dc(r,M.steel,x+L/2+.025,y+H/2,z+o,false);else dc(r,M.steel,x+o,y+H/2,z+L/2+.025,false);}
    segs.push(piece('cont',ms,[c],{bases,pan:ax}));});
  if(!lvl)contact(x,z,w,d);
  contRec.push({bk:segs[1],segs,lvl,x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2});
}
function barrier(x,z,rot){const w=rot?.62:3,d=rot?3:.62;
  const a=addBox(x,0,z,w,.32,d,M.concrete,{ts:2}),b=addBox(x,.32,z,rot?.32:3,.56,rot?3:.32,M.concrete,{ts:2,collide:false});
  a.userData.collider.max.y=.88;contact(x,z,w,d);piece('conc',[a,b],[a.userData.collider],{pan:rot?'z':'x'});}
// bunkers: enterable rooms (walls with door + side windows, roof). Doors/windows are gaps between AABB wall pieces.
function wall(cx,cz,len,ax,h,open){
  const T=.5,out=[],X=ax==='x',put=(a0,a1,y0,y1)=>{if(a1-a0<.05||y1-y0<.05)return;
    for(const [a,b] of cuts(a1-a0,1.8)){const m=new THREE.Mesh(X?cutGeo(len,h,T,a0+a+len/2,y0,0,a0+b+len/2,y1,T,3):cutGeo(T,h,len,0,y0,a0+a+len/2,T,y1,a0+b+len/2,3),M.concrete),t=a0+(a+b)/2,l=b-a;
      m.position.set(X?cx+t:cx,(y0+y1)/2,X?cz:cz+t);m.castShadow=m.receiveShadow=m.userData.isSolid=true;m.userData.surface='concrete';world.add(m);solids.push(m);
      const c={min:new V3(X?cx+t-l/2:cx-T/2,y0,X?cz-T/2:cz+t-l/2),max:new V3(X?cx+t+l/2:cx+T/2,y1,X?cz+T/2:cz+t+l/2)};colliders.push(c);m.userData.collider=c;piece('bunk',[m],[c],{pan:ax,top:true});out.push(m);}};
  let a=-len/2;
  for(const o of open){put(a,o.c-o.w/2,0,h);put(o.c-o.w/2,o.c+o.w/2,0,o.y0);put(o.c-o.w/2,o.c+o.w/2,o.y1,h);a=o.c+o.w/2;}
  put(a,len/2,0,h);
  return out;
}
function bunker(cx,cz,door){
  const pcs=[],w=8,d=6,h=3.2,T=.5,xs=door[1]==='x',sg=door[0]==='+'?1:-1,dr={c:0,w:1.9,y0:0,y1:2.3},wn={c:0,w:1.6,y0:1.3,y1:1.9};
  for(const s of[-1,1]){
    pcs.push(...wall(cx,cz+s*(d/2-T/2),w,'x',h,xs?[wn]:(s===sg?[dr]:[])));
    pcs.push(...wall(cx+s*(w/2-T/2),cz,d-2*T,'z',h,xs?(s===sg?[dr]:[]):[wn]));
  }
  const W=w+.4,D=d+.4,rs=[]; // the roof is one slab for whoever walks or shoots, twelve blocks when it comes down
  for(const [a,b] of cuts(W,2.1))for(const [e,f] of cuts(D,2.1)){const m=new THREE.Mesh(cutGeo(W,.35,D,a,0,e,b,.35,f,3),M.concrete);m.position.set(cx-W/2+(a+b)/2,h+.175,cz-D/2+(e+f)/2);m.castShadow=m.receiveShadow=m.userData.isSolid=m.userData.roof=true;m.userData.surface='concrete';world.add(m);solids.push(m);rs.push(m);}
  const rc={min:new V3(cx-W/2,h,cz-D/2),max:new V3(cx+W/2,h+.35,cz+D/2)};colliders.push(rc);pcs.push(...rs);
  pcs.push(addBox(cx,0,cz,w-2*T,.04,d-2*T,M.frame,{collide:false,solid:false,cast:false}));
  pcs.push(deco(boxGeo(2,.08,.25),M.lamp,cx,h-.06,cz,false));
  const dx=xs?sg:0,dz=xs?0:sg,px=cx+dx*w/2,pz=cz+dz*d/2;
  pcs.push(deco(xs?boxGeo(.08,.12,1.9):boxGeo(1.9,.12,.08),M.glowG,px+dx*.04,2.62,pz+dz*.04,false));
  const b={pieces:pcs,roof:{position:new V3(cx,h+.175,cz),geometry:{parameters:{width:W,height:.35,depth:D}}},rf:piece('roof',rs,[rc]),hits:0,down:false,rub:[],x:cx,z:cz,x0:cx-w/2,x1:cx+w/2,z0:cz-d/2,z1:cz+d/2,outX:px+dx*3,outZ:pz+dz*3,inX:px-dx*2,inZ:pz-dz*2};
  for(const m of pcs)if(m.userData.pc)m.userData.pc.bk=b;bunkers.push(b);
}
const bunkerAt=(x,z)=>bunkers.find(b=>!b.down&&x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1);

function free(x,z,w,d,m=.7){if(MAP.spawn.some(s=>Math.hypot(x-s[0],z-s[1])<4))return false;
  for(const b of bunkers)if(x+w/2+m>b.x0&&x-w/2-m<b.x1&&z+d/2+m>b.z0&&z-d/2-m<b.z1)return false;
  for(const c of colliders){if(c.min.y>.2)continue;if(x+w/2+m>c.min.x&&x-w/2-m<c.max.x&&z+d/2+m>c.min.z&&z-d/2-m<c.max.z)return false;}return true;}
const crate=(x,y,z,s,base)=>{const m=addBox(x,y,z,s,s,s,M.wood,{ts:s,surface:'wood'});return piece('wood',[m],[m.userData.collider],{bases:base?[base]:null,fl:true});};
function scatterCrates(max){const L=MAP.b-5; // wooden crates in the free spots, some stacked
for(let i=0,n=0;i<400&&n<max;i++){const s=R()<.5?1.2:.9,x=(R()*2-1)*L,z=(R()*2-1)*L;if(!free(x,z,s,s))continue;n++;
    const c1=crate(x,0,z,s);contact(x,z,s,s);
    if(R()<.35)crate(x+(R()-.5)*.2,s,z+(R()-.5)*.2,.8,c1);
    if(R()<.45){const x2=x+(R()<.5?-1:1)*(s+.15),s2=.9;if(free(x2,z,s2,s2,.05)){crate(x2,0,z,s2);contact(x2,z,s2,s2);}}
  }
}
const barrelGeo=new THREE.CylinderGeometry(.29,.29,.88,20), ribGeo=new THREE.TorusGeometry(.295,.014,3,16), capGeo=new THREE.CylinderGeometry(.27,.27,.02,20);
function addBarrel(x,z,red=true){const sp={x,z,red};barrelSpecs.push(sp);spawnBarrel(sp);contact(x,z,.3,.3);return sp;} // red ones explode
function scatterBarrels(red,blue){const L=MAP.b-4,l=[];
  for(let i=0;i<600&&l.length<red+blue;i++){const x=(R()*2-1)*L,z=(R()*2-1)*L;if(free(x,z,.6,.6,.35)&&!l.some(b=>Math.hypot(b[0]-x,b[1]-z)<1.1))l.push([x,z]);}
  l.forEach((p,i)=>addBarrel(p[0],p[1],i<red));}
function spawnBarrel(sp){
  const g=new THREE.Mesh(barrelGeo,sp.red?M.barrelRed:M.barrelBlue);g.position.set(sp.x,.44,sp.z);g.castShadow=g.receiveShadow=true;g.userData.surface='metal';
  for(const yy of[-.15,.15]){const r=new THREE.Mesh(ribGeo,g.material);r.rotation.x=Math.PI/2;r.position.y=yy;r.castShadow=false;g.add(r);}
  const cp=new THREE.Mesh(capGeo,M.frame);cp.position.y=.42;g.add(cp);
  world.add(g);solids.push(g);
  const c={min:new V3(sp.x-.28,0,sp.z-.28),max:new V3(sp.x+.28,.88,sp.z+.28)};colliders.push(c);
  const b={mesh:g,collider:c,hp:45,red:sp.red,pos:g.position,dead:false,spec:sp,idx:barrelSpecs.indexOf(sp)};g.userData.barrel=b;barrels.push(b);sp.cur=b;sp.alive=true;
}
function lightPole(x,z,mat=M.lamp){
  addBox(x,0,z,.24,9,.24,M.frame,{surface:'metal'});
  deco(boxGeo(2.2,.12,.14),M.frame,x+(x>0?-1:1)*1,9,z);deco(boxGeo(.7,.1,.3),mat,x+(x>0?-1:1)*2,8.92,z,false);
}
function stripe(x,z,w,d){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),M.paint);m.rotation.x=-Math.PI/2;m.position.set(x,.006,z);m.receiveShadow=true;world.add(m);}
function hangar(x,z,w,h,d,mat=M.hangar){addBox(x,0,z,w,h,d,mat,{ts:2.4,collide:false,solid:false});deco(boxGeo(w+.6,.5,d+.6),M.frame,x,h+.25,z);} // scenery outside the walls
function chimney(x,z,h){deco(new THREE.CylinderGeometry(2.6,3.6,h,20),M.concrete,x,h/2,z);deco(new THREE.SphereGeometry(.7,8,8),M.redLamp,x,h+.8,z,false);}
function ring(Rr,hMin,hMax,seed,color){const seg=256,g=new THREE.CylinderGeometry(Rr,Rr,1,seg,1,true),p=g.attributes.position;
  for(let i=0;i<=seg;i++){const u=i/seg,h=hMin+(hMax-hMin)*Math.pow(fbm(u,.5,5,7,1,seed),1.6)*1.9;p.setY(i,h);p.setY(i+seg+1,-12);}
  g.computeVertexNormals();world.add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({color,roughness:1,side:THREE.BackSide})));}

// ---------------------------------------------------------------- map change
// Static meshes with the same material become one mesh (few draw calls); solids stay in `solids` invisible, only for the raycasts.
// A piece that can break is a run of vertices inside those meshes (p.runs, and p.sh in the shadows): 31-wreck.js bends it, flattens it or puts it back without making anything new.
// Left alone: barrels, transparent/shader materials on their own, and whatever has userData.keep.
function mergeMeshes(list){ // written straight into the final arrays: cloning and merging geometries took most of the loading time
  const o=list[0],mixed=list.some(q=>q.material!==o.material);let nv=0;for(const m of list)nv+=(m.geometry.index||m.geometry.attributes.position).count;
  const P=new Float32Array(nv*3),N=new Float32Array(nv*3),U=new Float32Array(nv*2),C=mixed&&new Float32Array(nv*3),nm=new THREE.Matrix3();let k=0,u=0;
  for(const m of list){m.updateMatrixWorld(true);const e=m.matrixWorld.elements,q=nm.getNormalMatrix(m.matrixWorld).elements,g=m.geometry,p=g.attributes.position.array,n=g.attributes.normal.array,t=g.attributes.uv&&g.attributes.uv.array,x=g.index&&g.index.array,c=m.material.color,l=x?x.length:p.length/3;
    for(let i=0;i<l;i++,k+=3,u+=2){const a=x?x[i]:i,b=a*3,X=p[b],Y=p[b+1],Z=p[b+2],A=n[b],B=n[b+1],D=n[b+2];
      P[k]=e[0]*X+e[4]*Y+e[8]*Z+e[12];P[k+1]=e[1]*X+e[5]*Y+e[9]*Z+e[13];P[k+2]=e[2]*X+e[6]*Y+e[10]*Z+e[14];
      const h=q[0]*A+q[3]*B+q[6]*D,v=q[1]*A+q[4]*B+q[7]*D,w=q[2]*A+q[5]*B+q[8]*D,r=1/(Math.sqrt(h*h+v*v+w*w)||1);N[k]=h*r;N[k+1]=v*r;N[k+2]=w*r;
      if(t){U[u]=t[a*2];U[u+1]=t[a*2+1];}if(C){C[k]=c.r;C[k+1]=c.g;C[k+2]=c.b;}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));if(C)g.setAttribute('color',new THREE.BufferAttribute(C,3));
  const m=new THREE.Mesh(g,mixed?tintMat(o.material):o.material);m.castShadow=o.castShadow;m.receiveShadow=o.receiveShadow;m.renderOrder=o.renderOrder;m.matrixAutoUpdate=false;return m;
}
// Materials that differ only by their colour are drawn together, with the colour in the vertices. A patched shader (wear, dress) takes part only if it says what it is in userData.sig.
const tintMats=new Map();
function matKey(m){const u=q=>q?q.uuid:'',s=m.userData.sig;
  if(!m.isMeshStandardMaterial||m.transparent||m.alphaTest||m.vertexColors||m.polygonOffset||m.emissiveMap||m.aoMap||m.metalnessMap||m.lightMap||m.envMap||!m.map||m.emissive.r+m.emissive.g+m.emissive.b>0||(!s&&m.onBeforeCompile!==THREE.MeshStandardMaterial.prototype.onBeforeCompile))return m.uuid;
  return [s||'',u(m.map),u(m.normalMap),u(m.roughnessMap),m.roughness,m.metalness,m.normalScale.x,m.side,m.envMapIntensity].join();}
function tintMat(m){const k=matKey(m);let c=tintMats.get(k);if(c)return c;
  c=m.clone();c.color.setRGB(1,1,1);c.vertexColors=true;const f=m.onBeforeCompile;tintMats.set(k,c);
  c.onBeforeCompile=(sh,r)=>{sh.fragmentShader=sh.fragmentShader.replace('vec4( diffuse, opacity )','vec4( diffuse*vColor, opacity )').replace('#include <color_fragment>','');f.call(m,sh,r);}; // before snow and dirt, which keep their own colour
  c.customProgramCacheKey=()=>'tint'+m.customProgramCacheKey();return c;}
const mergeBy=(list,fn,key=m=>m.uuid)=>{const k=new Map();for(const m of list){const id=key(m.material)+m.castShadow+m.receiveShadow+m.renderOrder;(k.get(id)||k.set(id,[]).get(id)).push(m);}for(const l of k.values())if(l.length>1)fn(l);};
const bakeable=m=>m.isMesh&&!m.isInstancedMesh&&m.parent===world&&!m.userData.keep&&!Array.isArray(m.material)&&!m.material.isShaderMaterial&&!m.geometry.attributes.color&&!m.children.length;
// Shadows do not look at the materials: what stands still is drawn in them as a few plain meshes (one per quarter of the map and side), switched on only while the shadows are drawn (14-sky).
// on: list of tests, one per mesh, for the pieces that can disappear.
const shadowOnly=[],SH_MAT=[THREE.FrontSide,THREE.BackSide,THREE.DoubleSide].map(side=>new THREE.MeshBasicMaterial({side}));
const plainShadow=m=>m.castShadow&&!(m.material.alphaTest>0)&&!m.customDepthMaterial;
function shadowMesh(list,on){ // the pieces find here their own triangles (p.sh)
  let nv=0,ni=0;for(const m of list){const g=m.geometry;nv+=g.attributes.position.count;ni+=(g.index||g.attributes.position).count;}
  const P=new Float32Array(nv*3),I=new Uint32Array(ni),v=new V3(),parts=[],own=[];let a=0,b=0;
  for(const m of list){m.updateWorldMatrix(true,false);const g=m.geometry,p=g.attributes.position,x=g.index,n=(x||p).count;
    if(on)parts.push({o:b,n,on:on[parts.length],s:true});else if(m.userData.pc)own.push([m.userData.pc,b,n]);
    for(let i=0;i<n;i++)I[b++]=a+(x?x.getX(i):i);for(let i=0;i<p.count;i++)v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld).toArray(P,a++*3);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setIndex(new THREE.BufferAttribute(I,1));for(const [p,o,n] of own)p.sh.push({i:g.index,o,n,s:null});
  const s=new THREE.Mesh(g,SH_MAT[list[0].material.side]);s.castShadow=true;s.visible=false;s.userData.keep=s.userData.shadow=true;s.matrixAutoUpdate=false;if(on)s.frustumCulled=false;
  if(on){const src=I.slice();s.userData.sync=()=>{let ch=false;for(const q of parts){const k=!!q.on();if(k===q.s)continue;q.s=k;ch=true;if(k)I.set(src.subarray(q.o,q.o+q.n),q.o);else I.fill(0,q.o,q.o+q.n);}if(ch)g.index.needsUpdate=true;};}
  world.add(s);shadowOnly.push(s);
}
const _sb=new THREE.Box3();
function shadowTiles(list){const k=new Map();for(const m of list){_sb.setFromObject(m);const id=m.material.side*4+(_sb.min.x+_sb.max.x>0?1:0)+(_sb.min.z+_sb.max.z>0?2:0);(k.get(id)||k.set(id,[]).get(id)).push(m);}
  for(const l of k.values())shadowMesh(l);for(const m of list)m.castShadow=false;}
function bakeWorld(){
  wkFinish(); // 31-wreck.js: what nobody declared becomes a piece by itself, if it can
  const n_=m=>(m.geometry.index||m.geometry.attributes.position).count,still=world.children.filter(bakeable);shadowTiles(still.filter(plainShadow));
  mergeBy(still,l=>{const n=mergeMeshes(l);n.userData.baked=true;let o=0;for(const m of l){const k=n_(m),p=m.userData.pc;if(p)p.runs.push({m:n,o,n:k});o+=k;m.userData.in=true;}
    l.forEach(m=>{if(m.userData.isSolid){m.visible=false;m.updateMatrix();m.matrixAutoUpdate=false;}else{m.removeFromParent();m.geometry.dispose();}});world.add(n);},matKey);
  for(const p of breakables){for(const m of p.meshes)if(!m.userData.in){if(bakeable(m))p.runs.push({m,o:0,n:m.geometry.attributes.position.count});else if(m.visible)p.objs.push(m);}for(const [b,o,n] of p.cb)if(b.m)p.runs.push({m:b.m,o,n});p.cb=null;}
  batchDynamic();cbs.length=0; // 21-map-kit.js: the barrels in a few calls
  for(const m of world.children)if(!m.matrixAutoUpdate||(m.isMesh&&!m.userData.keep)){m.updateMatrixWorld(true);m.matrixAutoUpdate=m.matrixWorldAutoUpdate=false;} // standing still: nothing to compute every frame
}
function loadMap(id){
  const m=MAPS[id]||MAPS.deposito;if(MAP===m)return;
  world.traverse(o=>{if(o.isMesh)o.geometry.dispose();if(o.isInstancedMesh)o.dispose();});world.clear();
  shadowOnly.length=0;for(const a of [colliders,solids,breakables,bunkers,barrelSpecs,barrels,contRec])a.length=0;
  for(const l of [decals,scorches,bloods])for(const x of l)(x.m||x).visible=false;wkClear();cbs.length=0;colV++;
  MAP=m;m.lim=m.b-3;R=mulberry(m.seed||20261);
  applyEnv(m.env);m.build();bakeWorld();
  {let n=0;world.traverse(o=>{if(o.isPointLight)n++;});for(;n<2;n++)world.add(new THREE.PointLight(0,0,1));} // always two lights of the map: with another number every shader would be compiled again
  scene.updateMatrixWorld(true);
}
