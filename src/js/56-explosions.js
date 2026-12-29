/* ================================================================== EXPLOSIONS / BARRELS / DESTRUCTION */
const timers=[];const after=(t,fn)=>timers.push({t,fn});
function explodeFx(pos,radius,dmg,owner){
  const s=radius/5,dist=pos.distanceTo(eyeW);
  const near=dist<45?1:.6,N=n=>Math.ceil(n*FXN*near),{x,y,z}=pos,gy=y<3?groundAt(x,z,y+.5):-1; // gy: ground under the blast, -1 = in the air
  fire.add(x,y+.3*s,z,0,0,0,.09,9*s,6*s,6,4,2.4,1,0,0,0);fire.add(x,y+.5*s,z,0,0,0,.45,7*s,11*s,1.6,.62,.16,.6,0,0,0);                            // 1 flash
  for(let i=0;i<N(15);i++){const v=rsphere(6.8*s);smoke.add(x+v.x*.08,y+v.y*.06+.2,z+v.z*.08,v.x,Math.abs(v.y)*.9+1.4*s,v.z,rand(1.5,3),1.5*s,rand(3.2,5)*s,.060,.055,.050,.95,-.35,2.5,3);} // 2 fireball that turns to smoke
  for(let i=0;i<N(5);i++){const v=rsphere(1.5*s);smoke.add(x+v.x*.4,y+.8*s+i*.35*s,z+v.z*.4,v.x*.5+.25,rand(1.4,2.6)*s,v.z*.5,rand(4,7),1.5*s,rand(4.2,6)*s,.10,.093,.086,.55,-.05,.7,1);}  // 3 smoke that stays
  for(let i=0;i<N(26);i++){const v=rsphere(17*s);fire.add(x,y+.1,z,v.x,Math.abs(v.y)*.9+2,v.z,rand(.45,1.2),.05,.02,9,4.6,1.4,1,13,.6,2);}                   // splinters
  for(let i=0;i<N(12);i++){const v=rsphere(3.5*s);fire.add(x+v.x*.2,y+.4,z+v.z*.2,v.x,rand(1.5,4.5)*s,v.z,rand(1.4,3.2),.045,.02,8,3,.6,1,.5,.9,0);}            // embers
  if(gy>=0){addRing(x,gy,z,radius*1.5);for(let i=0,n=N(12);i<n;i++){const a=i/n*6.283+rand(-.2,.2),q=rand(8,12)*s;smoke.add(x+Math.cos(a)*.6*s,gy+.25,z+Math.sin(a)*.6*s,Math.cos(a)*q,rand(.2,.9),Math.sin(a)*q,rand(1.1,2.2),.7*s,rand(1.8,2.8)*s,.46,.41,.35,.42,-.05,3.2,1);}} // dust running along the ground
  {const q=shocks[0].t>shocks[1].t?shocks[0]:shocks[1];q.p.copy(pos);q.t=0;q.k=s;}
  flashLight(_rv.set(x,y+1,z),620*s,.5,0xff9040);SND.boom(dist);player.shake=Math.min(1.6,player.shake+clamp(1.6-dist*.045,0,1.6));
  if(VR.on&&dist<25){const q=clamp(1-dist/25,.2,1);vrPulse(VR.ctl,q,200);vrPulse(VR.left,q,200);}
  if(gy>=0)addScorch(x,z,gy,radius*1.25);
  const dp=pos.distanceTo(chest);if(dp<radius){let k=1-dp/radius;if(!insideCollider(pos)&&segBlocked(pos,chest))k*=.35;if(shieldBlock(player.pos.x-pos.x,player.pos.z-pos.z,chest.y)){shieldHit(dmg*k*.5);k*=.4;}if(owner&&owner!==MP.id)player.lastAtk={id:owner,t:time};hurt(dmg*k*MOD.blast,pos);}
}
function explode(pos,radius,dmg,src,owner){ // host / single player: effects + damage to the world
  explodeFx(pos,radius,dmg,owner);mpEv(['b',r2(pos.x),r2(pos.y),r2(pos.z),radius,dmg,owner||0]);
  for(const d of drones.slice()){if(d===src||!d.alive)continue;const dd=d.obj.position.distanceTo(pos);if(dd<radius+d.r){_t3.copy(d.obj.position).sub(pos).normalize();damageDrone(d,dmg*2.4*(1-dd/(radius+d.r)),_t3,owner||0);}}
  for(const b of barrels){if(b.dead)continue;const dd=b.pos.distanceTo(pos);if(dd<radius+.5)after(rand(.1,.3),()=>damageBarrel(b,999,owner));}
  for(const n of npcs.slice()){if(!n.alive)continue;const dd=Math.hypot(n.obj.position.x-pos.x,n.obj.position.y+1-pos.y,n.obj.position.z-pos.z);if(dd<radius+.5)damageSoldier(n,dmg*2.2*(1-dd/(radius+.5)),null,false,owner||0);}
  // buildings: an explosion inside counts 1, a strong one right outside counts half; 3 collapse the bunker
  for(const b of bunkers){if(b.down)continue;const dd=Math.hypot(Math.max(b.x0-pos.x,0,pos.x-b.x1),Math.max(b.z0-pos.z,0,pos.z-b.z1));
    const wg=(dd<.6&&pos.y<3.6)?1:(dd<radius*.35&&radius>=5?.5:0);if(wg)after(.1,()=>bunkerHit(b,wg,pos));}
  for(const b of breakables){if(!b.alive||radius<b.minR)continue;const dd=Math.hypot(b.pos.x-pos.x,b.pos.y-pos.y,b.pos.z-pos.z);if(dd<radius+b.rad*.6)after(.04+dd/radius*.2,()=>hitBreakable(b));}
}
function removeBarrel(b){
  b.dead=true;b.spec.alive=false;b.mesh.removeFromParent();clearMarks(b.collider);
  let i=solids.indexOf(b.mesh);if(i>=0)solids.splice(i,1);i=colliders.indexOf(b.collider);if(i>=0)colliders.splice(i,1);
}
function barrelFx(b){sparks(b.pos,14,5);spawnDebris(b.pos,.5,.8,.5,4,M.barrelBlue);for(let k=0;k<8;k++){const v=rsphere(1.5);smoke.add(b.pos.x,b.pos.y,b.pos.z,v.x,v.y+1,v.z,1,.4,1.6,.3,.34,.4,.4,0,1.5);}}
function damageBarrel(b,dmg,by){
  if(b.dead)return;b.hp-=dmg;if(b.hp>0)return;
  removeBarrel(b);
  if(b.red)explode(new V3(b.pos.x,.6,b.pos.z),7.5,85,null,by);else barrelFx(b);
}
const debris=[];for(let i=0;i<60;i++){const m=new THREE.Mesh(boxGeo(1,1,1),M.wood);m.visible=false;m.castShadow=i%3===0;m.receiveShadow=true;scene.add(m);debris.push({m,v:new V3(),w:new V3(),t:99,smk:0});}
let debI=0;
// shapes of the pieces, about 1 m, by material: planks and splinters, broken chunks, bent sheets, shards of glass
const DEB=(()=>{const jit=(g,k)=>{const p=g.attributes.position,h=new Map();for(let i=0;i<p.count;i++){const id=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(2)).join();let d=h.get(id);if(!d)h.set(id,d=[rand(-k,k),rand(-k,k),rand(-k,k)]);p.setXYZ(i,p.getX(i)+d[0],p.getY(i)+d[1],p.getZ(i)+d[2]);}g.computeVertexNormals();return g;};
  const chunk=()=>jit(new THREE.DodecahedronGeometry(.55,0),.16),plank=(l,w)=>jit(new THREE.BoxGeometry(w,.10,l,1,1,2).toNonIndexed(),.05),sheet=()=>{const g=new THREE.PlaneGeometry(1.1,1.3,3,3),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*3)*.16+p.getY(i)*p.getY(i)*.3+rand(-.05,.05));g.rotateX(Math.PI/2);const b=g.clone();b.index.array.reverse();const m=mergeGeometries([g,b]);m.computeVertexNormals();return m;};
  return {wood:[plank(1.7,.30),plank(1.3,.16),plank(2.1,.12)],chunk:[chunk(),chunk(),chunk()],metal:[sheet(),sheet()]};})();
const debKind=mat=>mat===M.wood?'wood':M.cont.includes(mat)||mat===M.hangar||mat===M.steel||mat===M.frame||mat===M.barrelRed||mat===M.barrelBlue?'metal':'chunk';
function spawnDebris(c,w,h,d,n,mat){
  const G=DEB[debKind(mat)];
  for(let i=0;i<n;i++){const p=debris[debI++%debris.length],s=rand(.16,.42)*(G===DEB.metal?1.25:1),m=p.m;m.material=mat;m.geometry=G[i%G.length];m.scale.setScalar(s);
    m.position.set(c.x+(Math.random()-.5)*w,c.y+(Math.random()-.5)*h,c.z+(Math.random()-.5)*d);m.rotation.set(rand(6),rand(6),rand(6));
    p.v.set(m.position.x-c.x,0,m.position.z-c.z).multiplyScalar(rand(2,5));p.v.y=rand(2.5,7);
    p.w.set(rand(-12,12),rand(-12,12),rand(-12,12));p.t=0;p.smk=i%4===0?rand(.5,1.1):0;m.visible=true;}
}
function bunkerDust(b,n){const w=b.x1-b.x0,d=b.z1-b.z0;for(let i=0;i<n;i++){const v=rsphere(1.2);smoke.add(b.x+rand(-w/2,w/2),rand(1,3.3),b.z+rand(-d/2,d/2),v.x,v.y-.3,v.z,rand(1.5,3),.5,rand(2,3.5),.5,.47,.43,.45,0,1);}}
function bunkerHitFx(b,st){
  spawnDebris(new V3(b.x,3.2,b.z),b.x1-b.x0,.4,b.z1-b.z0,5+st*3,M.concrete);bunkerDust(b,10+st*6);
  SND.crash(Math.hypot(b.x-player.pos.x,b.z-player.pos.z));player.shake=Math.min(1.2,player.shake+.4);
}
function cutPiece(m){
  m.userData.cut=true;m.removeFromParent();clearMarks(m.userData.collider);let i=solids.indexOf(m);if(i>=0)solids.splice(i,1);
  const c=m.userData.collider;i=colliders.indexOf(c);if(i>=0)colliders.splice(i,1);
  const q=m.geometry.parameters;spawnDebris(m.position,q.width,q.height,q.depth,5,M.concrete);
}
function bunkerCut(b,x,z,n){ // blow n wall pieces away, the ones nearest to the blast first
  const c=b.pieces.filter(m=>m.userData.collider&&m!==b.roof&&!m.userData.cut).sort((p,q)=>Math.hypot(p.position.x-x,p.position.z-z)-Math.hypot(q.position.x-x,q.position.z-z));
  for(let i=0;i<Math.min(n,c.length);i++)cutPiece(c[i]);
}
function bunkerHit(b,wg,pos){
  if(b.down)return;const old=Math.floor(b.hits+1e-6);b.hits+=wg;const st=Math.floor(b.hits+1e-6);
  bunkerHitFx(b,st);bunkerCut(b,pos?pos.x:b.x,pos?pos.z:b.z,Math.ceil(wg*3));
  if(b.hits>=3-1e-6){collapseBunker(b);return;}
  if(st>old)feed(st===1?'Il bunker è danneggiato':'Il bunker sta per crollare!');
}
function collapseBunker(b){
  b.down=true;const w=b.x1-b.x0,d=b.z1-b.z0;
  for(const m of b.pieces){m.removeFromParent();let i=solids.indexOf(m);if(i>=0)solids.splice(i,1);const c=m.userData.collider;if(c){clearMarks(c);i=colliders.indexOf(c);if(i>=0)colliders.splice(i,1);}}
  spawnDebris(new V3(b.x,1.8,b.z),w,3,d,45,M.concrete);bunkerDust(b,40);
  for(let i=0;i<16;i++){const s=rand(.25,.8),m=new THREE.Mesh(boxGeo(s,s*rand(.3,.6),s*rand(.6,1.2),1),M.concrete);m.position.set(b.x+rand(-w/2,w/2),s*.2,b.z+rand(-d/2,d/2));
    m.rotation.set(rand(-.2,.2),rand(0,6.28),rand(-.2,.2));m.castShadow=m.receiveShadow=true;world.add(m);b.rubble.push(m);}
  SND.boom(Math.hypot(b.x-player.pos.x,b.z-player.pos.z));player.shake=Math.min(1.6,player.shake+1);flashLight(new V3(b.x,2,b.z),200,.3);
  if(player.pos.x>b.x0&&player.pos.x<b.x1&&player.pos.z>b.z0&&player.pos.z<b.z1)hurt(45,new V3(b.x,1,b.z)); // buried under the roof
  if(!isGuest())for(const n of npcs)if(n.alive&&n.obj.position.x>b.x0&&n.obj.position.x<b.x1&&n.obj.position.z>b.z0&&n.obj.position.z<b.z1)damageSoldier(n,90,null,false);
  banner('BUNKER CROLLATO','Cerca un altro riparo',2.4);
}
function restoreBunkers(force){
  for(const b of bunkers){
    if(!force&&anyIn(q=>q.x>b.x0-2&&q.x<b.x1+2&&q.z>b.z0-2&&q.z<b.z1+2))continue;
    if(b.down)reviveBunker(b);
    else{for(const m of b.pieces)if(m.userData.cut){m.userData.cut=false;world.add(m);solids.push(m);colliders.push(m.userData.collider);}b.hits=0;}}
}
function reviveBunker(b){
  b.down=false;b.hits=0;for(const m of b.rubble)m.removeFromParent();b.rubble=[];
  for(const m of b.pieces){m.userData.cut=false;world.add(m);if(m.userData.collider){solids.push(m);colliders.push(m.userData.collider);}}
}
function hitBreakable(b){ // steel structures take several blasts: dents and dust first
  if(!b.alive)return;b.h++;if(b.h>=b.need){breakIt(b);return;}
  const c=b.collider;sparks(b.pos,18,6);spawnDebris(b.pos,c.max.x-c.min.x,c.max.y-c.min.y,c.max.z-c.min.z,3,b.mat);
  for(let i=0;i<6;i++){const v=rsphere(1.4);smoke.add(b.pos.x+v.x,b.pos.y+Math.abs(v.y),b.pos.z+v.z,v.x,v.y+.6,v.z,rand(.8,1.5),.3,rand(1,1.8),.4,.38,.35,.5,0,1.5);}
  SND.crash(b.pos.distanceTo(eyeW));
}
function breakIt(b){
  if(!b.alive)return;b.alive=false;sunFarN=0;
  for(const m of b.meshes){m.removeFromParent();const i=solids.indexOf(m);if(i>=0)solids.splice(i,1);}
  const ci=colliders.indexOf(b.collider);if(ci>=0)colliders.splice(ci,1);clearMarks(b.collider);
  const c=b.collider,w=c.max.x-c.min.x,h=c.max.y-c.min.y,d=c.max.z-c.min.z,wood=b.mat===M.wood;
  spawnDebris(b.pos,w,h,d,wood?8:11,b.mat);
  const dc=wood?[.42,.32,.2]:[.45,.43,.4];
  for(let i=0;i<9;i++){const v=rsphere(1.6);smoke.add(b.pos.x,b.pos.y,b.pos.z,v.x,Math.abs(v.y)+.4,v.z,rand(.8,1.6),.3,rand(1,1.8),dc[0],dc[1],dc[2],.5,0,1.5);}
  SND.crash(b.pos.distanceTo(eyeW));
  for(const o of breakables){const bs=o.bases||(o.base?[o.base]:null);if(o.alive&&bs&&bs.includes(b)&&bs.every(x=>!x.alive))after(.05,()=>breakIt(o));}
}
function restoreBreakables(force){
  for(const b of breakables){if(b.alive||(b.bases||(b.base?[b.base]:[])).some(x=>!x.alive))continue;
    if(!force&&anyIn(q=>Math.hypot(b.pos.x-q.x,b.pos.z-q.z)<b.rad+1.2))continue;
    reviveBreakable(b);}
}
function reviveBreakable(b){b.alive=true;b.h=0;for(const m of b.meshes){world.add(m);if(m.userData.isSolid)solids.push(m);}colliders.push(b.collider);}
function groundAt(x,z,maxY=30){let g=0;for(const c of colNear(x,z))if(x>c.min.x&&x<c.max.x&&z>c.min.z&&z<c.max.z&&c.max.y>g&&c.max.y<=maxY)g=c.max.y;return g;}
