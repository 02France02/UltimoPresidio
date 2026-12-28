/* ================================================================== EXPLOSIONS / BARRELS / PICKUPS */
const timers=[];const after=(t,fn)=>timers.push({t,fn});
function explodeFx(pos,radius,dmg,owner){
  const s=radius/5,dist=pos.distanceTo(eyeW);
  for(let i=0;i<22;i++){const v=rsphere(4.5*s);fire.add(pos.x+v.x*.1,pos.y+v.y*.1,pos.z+v.z*.1,v.x,v.y+1.5,v.z,rand(.3,.65),1.2*s,3.4*s,rand(5,9),rand(2,3.6),.6,.9,-1,2.5);}
  for(let i=0;i<28;i++){const v=rsphere(2.6*s);smoke.add(pos.x+v.x*.35,pos.y+Math.abs(v.y)*.35,pos.z+v.z*.35,v.x,Math.abs(v.y)+.8,v.z,rand(2.4,4.8),1.6*s,rand(3.5,5.5)*s,.1,.095,.09,.8,-.25,1.6);}
  for(let i=0;i<36;i++){const v=rsphere(13*s);fire.add(pos.x,pos.y,pos.z,v.x,Math.abs(v.y)+2,v.z,rand(.5,1.3),.1,.03,9,5,1.6,1,12,.3);}
  fire.add(pos.x,pos.y,pos.z,0,0,0,.14,7*s,2*s,10,7,4,1);
  flashLight(pos,520*s,.35);SND.boom(dist);player.shake=Math.min(1.6,player.shake+clamp(1.6-dist*.045,0,1.6));
  if(VR.on&&dist<25){const q=clamp(1-dist/25,.2,1);vrPulse(VR.ctl,q,200);vrPulse(VR.left,q,200);}
  if(pos.y<3)addScorch(pos.x,pos.z,groundAt(pos.x,pos.z,pos.y+.5),radius*1.1);
  const dp=pos.distanceTo(chest);if(dp<radius){let k=1-dp/radius;if(!insideCollider(pos)&&segBlocked(pos,chest))k*=.35;if(shieldBlock(player.pos.x-pos.x,player.pos.z-pos.z,chest.y)){shieldHit(dmg*k*.5);k*=.4;}if(owner&&owner!==MP.id)player.lastAtk={id:owner,t:time};hurt(dmg*k,pos);}
}
function explode(pos,radius,dmg,src,owner){ // host / single player: effects + damage to the world
  explodeFx(pos,radius,dmg,owner);mpEv(['b',r2(pos.x),r2(pos.y),r2(pos.z),radius,dmg,owner||0]);
  for(const d of drones.slice()){if(d===src||!d.alive)continue;const dd=d.obj.position.distanceTo(pos);if(dd<radius+d.r){_t3.copy(d.obj.position).sub(pos).normalize();damageDrone(d,dmg*2.4*(1-dd/(radius+d.r)),_t3);}}
  for(const b of barrels){if(b.dead)continue;const dd=b.pos.distanceTo(pos);if(dd<radius+.5)after(rand(.1,.3),()=>damageBarrel(b,999));}
  for(const n of npcs){if(!n.alive)continue;const dd=Math.hypot(n.obj.position.x-pos.x,n.obj.position.y+1-pos.y,n.obj.position.z-pos.z);if(dd<radius+.5)damageSoldier(n,dmg*2.2*(1-dd/(radius+.5)),null,false);}
  // buildings: an explosion inside counts 1, a strong one right outside counts half; 3 collapse the bunker
  for(const b of bunkers){if(b.down)continue;const dd=Math.hypot(Math.max(b.x0-pos.x,0,pos.x-b.x1),Math.max(b.z0-pos.z,0,pos.z-b.z1));
    const wg=(dd<.6&&pos.y<3.6)?1:(dd<radius*.35&&radius>=5?.5:0);if(wg)after(.1,()=>bunkerHit(b,wg,pos));}
  for(const b of breakables){if(!b.alive||radius<b.minR)continue;const dd=Math.hypot(b.pos.x-pos.x,b.pos.y-pos.y,b.pos.z-pos.z);if(dd<radius+b.rad*.6)after(.04+dd/radius*.2,()=>hitBreakable(b));}
}
function removeBarrel(b){
  b.dead=true;b.spec.alive=false;scene.remove(b.mesh);
  let i=solids.indexOf(b.mesh);if(i>=0)solids.splice(i,1);i=colliders.indexOf(b.collider);if(i>=0)colliders.splice(i,1);
}
function barrelFx(b){sparks(b.pos,14,5);for(let k=0;k<8;k++){const v=rsphere(1.5);smoke.add(b.pos.x,b.pos.y,b.pos.z,v.x,v.y+1,v.z,1,.4,1.6,.3,.34,.4,.4,0,1.5);}}
const grenades=[];let grId=0;
const grGeo=SPH(.07,10),grMat=new THREE.MeshStandardMaterial({color:0x3b4a2c,roughness:.6,metalness:.3});
function mkGrenadeMesh(){const m=new THREE.Mesh(grGeo,grMat);m.castShadow=true;scene.add(m);return m;}
function spawnGrenade(x,y,z,vx,vy,vz,owner){const m=mkGrenadeMesh();m.position.set(x,y,z);const g={id:++grId,m,vel:new V3(vx,vy,vz),t:0,owner:owner||0};grenades.push(g);return g;}
function throwGrenade(){
  aimRay(_o,_d);
  const x=_o.x+_d.x*.6,y=_o.y+_d.y*.6-.15,z=_o.z+_d.z*.6,vx=_d.x*14+player.vel.x*.5,vy=_d.y*14+3.2,vz=_d.z*14+player.vel.z*.5;
  if(isGuest())mpToHost(['g',r2(x),r2(y),r2(z),r2(vx),r2(vy),r2(vz)]);else spawnGrenade(x,y,z,vx,vy,vz,MP.id||1);
  SND.click(.4,900);sNoise(.1,{f0:700,f1:300,gain:.25});
}
function updateGrenades(dt){
  if(isGuest())return; // guests only mirror the host's grenades
  for(let i=grenades.length-1;i>=0;i--){
    const g=grenades[i],p=g.m.position;g.t+=dt;g.vel.y-=14*dt;const ox=p.x,oy=p.y,oz=p.z;p.addScaledVector(g.vel,dt);
    if(p.y<.1){p.y=.1;g.vel.y*=-.35;g.vel.x*=.6;g.vel.z*=.6;}
    if(insideCollider(p)){const nx=p.x,ny=p.y,nz=p.z; // bounce on the axis that hit
      p.set(ox,ny,nz);if(!insideCollider(p))g.vel.x*=-.4;
      else{p.set(nx,ny,oz);if(!insideCollider(p))g.vel.z*=-.4;
        else{p.set(nx,oy,nz);g.vel.y*=-.35;if(insideCollider(p))p.set(ox,oy,oz);}}
      g.vel.x*=.8;g.vel.z*=.8;}
    g.m.rotation.x+=dt*6;
    if(g.t>=2.3){grenades.splice(i,1);scene.remove(g.m);explode(p.clone(),5.2,55,null,g.owner);}
  }
}
function damageBarrel(b,dmg){
  if(b.dead)return;b.hp-=dmg;if(b.hp>0)return;
  removeBarrel(b);
  if(b.red)explode(new V3(b.pos.x,.6,b.pos.z),7.5,85,null);else barrelFx(b);
}
const debris=[];{const g=new THREE.BoxGeometry(1,1,1);for(let i=0;i<60;i++){const m=new THREE.Mesh(g,M.wood);m.visible=false;m.castShadow=true;scene.add(m);debris.push({m,v:new V3(),w:new V3(),t:99});}}
let debI=0;
function spawnDebris(c,w,h,d,n,mat){
  for(let i=0;i<n;i++){const p=debris[debI++%debris.length],s=rand(.1,.3),m=p.m;m.material=mat;m.scale.set(s*rand(.6,1.8),s*rand(.4,1),s*rand(.6,1.8));
    m.position.set(c.x+(Math.random()-.5)*w,c.y+(Math.random()-.5)*h,c.z+(Math.random()-.5)*d);
    p.v.set(m.position.x-c.x,0,m.position.z-c.z).multiplyScalar(rand(2,5));p.v.y=rand(2.5,7);
    p.w.set(rand(-12,12),rand(-12,12),rand(-12,12));p.t=0;m.visible=true;}
}
function bunkerDust(b,n){const w=b.x1-b.x0,d=b.z1-b.z0;for(let i=0;i<n;i++){const v=rsphere(1.2);smoke.add(b.x+rand(-w/2,w/2),rand(1,3.3),b.z+rand(-d/2,d/2),v.x,v.y-.3,v.z,rand(1.5,3),.5,rand(2,3.5),.5,.47,.43,.45,0,1);}}
function bunkerHitFx(b,st){
  spawnDebris(new V3(b.x,3.2,b.z),b.x1-b.x0,.4,b.z1-b.z0,5+st*3,M.concrete);bunkerDust(b,10+st*6);
  SND.crash(Math.hypot(b.x-player.pos.x,b.z-player.pos.z));player.shake=Math.min(1.2,player.shake+.4);
}
function cutPiece(m){
  m.userData.cut=true;scene.remove(m);let i=solids.indexOf(m);if(i>=0)solids.splice(i,1);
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
  for(const m of b.pieces){scene.remove(m);let i=solids.indexOf(m);if(i>=0)solids.splice(i,1);const c=m.userData.collider;if(c){i=colliders.indexOf(c);if(i>=0)colliders.splice(i,1);}}
  spawnDebris(new V3(b.x,1.8,b.z),w,3,d,45,M.concrete);bunkerDust(b,40);
  for(let i=0;i<16;i++){const s=rand(.25,.8),m=new THREE.Mesh(boxGeo(s,s*rand(.3,.6),s*rand(.6,1.2),1),M.concrete);m.position.set(b.x+rand(-w/2,w/2),s*.2,b.z+rand(-d/2,d/2));
    m.rotation.set(rand(-.2,.2),rand(0,6.28),rand(-.2,.2));m.castShadow=m.receiveShadow=true;scene.add(m);b.rubble.push(m);}
  SND.boom(Math.hypot(b.x-player.pos.x,b.z-player.pos.z));player.shake=Math.min(1.6,player.shake+1);flashLight(new V3(b.x,2,b.z),200,.3);
  if(player.pos.x>b.x0&&player.pos.x<b.x1&&player.pos.z>b.z0&&player.pos.z<b.z1)hurt(45,new V3(b.x,1,b.z)); // buried under the roof
  if(!isGuest())for(const n of npcs)if(n.alive&&n.obj.position.x>b.x0&&n.obj.position.x<b.x1&&n.obj.position.z>b.z0&&n.obj.position.z<b.z1)damageSoldier(n,90,null,false);
  banner('BUNKER CROLLATO','Cerca un altro riparo',2.4);
}
function restoreBunkers(force){
  for(const b of bunkers){
    if(!force&&anyIn(q=>q.x>b.x0-2&&q.x<b.x1+2&&q.z>b.z0-2&&q.z<b.z1+2))continue;
    if(b.down)reviveBunker(b);
    else{for(const m of b.pieces)if(m.userData.cut){m.userData.cut=false;scene.add(m);solids.push(m);colliders.push(m.userData.collider);}b.hits=0;}}
}
function reviveBunker(b){
  b.down=false;b.hits=0;for(const m of b.rubble)scene.remove(m);b.rubble=[];
  for(const m of b.pieces){m.userData.cut=false;scene.add(m);if(m.userData.collider){solids.push(m);colliders.push(m.userData.collider);}}
}
function hitBreakable(b){ // steel structures take several blasts: dents and dust first
  if(!b.alive)return;b.h++;if(b.h>=b.need){breakIt(b);return;}
  const c=b.collider;sparks(b.pos,18,6);spawnDebris(b.pos,c.max.x-c.min.x,c.max.y-c.min.y,c.max.z-c.min.z,3,b.mat);
  for(let i=0;i<6;i++){const v=rsphere(1.4);smoke.add(b.pos.x+v.x,b.pos.y+Math.abs(v.y),b.pos.z+v.z,v.x,v.y+.6,v.z,rand(.8,1.5),.3,rand(1,1.8),.4,.38,.35,.5,0,1.5);}
  SND.crash(b.pos.distanceTo(eyeW));
}
function breakIt(b){
  if(!b.alive)return;b.alive=false;
  for(const m of b.meshes){scene.remove(m);const i=solids.indexOf(m);if(i>=0)solids.splice(i,1);}
  const ci=colliders.indexOf(b.collider);if(ci>=0)colliders.splice(ci,1);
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
function reviveBreakable(b){b.alive=true;b.h=0;for(const m of b.meshes){scene.add(m);if(m.userData.isSolid)solids.push(m);}colliders.push(b.collider);}
function groundAt(x,z,maxY=30){let g=0;for(const c of colliders)if(x>c.min.x&&x<c.max.x&&z>c.min.z&&z<c.max.z&&c.max.y>g&&c.max.y<=maxY)g=c.max.y;return g;}
const pickups=[];let pkId=0;
const PKC={med:'#5fe08a',ammo:'#ffd24a',shield:'#46c8ff',adren:'#ffa020',armor:'#fff2a0',wshotgun:'#ff9a3a',wshield:'#7ab8ff',wgren:'#7aff8a',wrifle:'#ffe27a',wpistol:'#ffe27a',wknife:'#ffe27a'};
const WK={wshotgun:IDX.shotgun,wshield:IDX.shield,wgren:IDX.gren,wrifle:IDX.rifle,wpistol:IDX.pistol,wknife:IDX.knife},KIND_OF=['wrifle','wpistol','wknife','wshotgun','wshield','wgren'],DROPW=['wshotgun','wshield','wgren'];
function spawnPickup(kind,x,z,keep,exact){
  if(!exact){x=clamp(x,-47,47);z=clamp(z,-47,47);
    for(let i=0;i<14&&groundAt(x,z)>1.25;i++){const dx=player.pos.x-x,dz=player.pos.z-z,l=Math.hypot(dx,dz)||1;x+=dx/l*1.2;z+=dz/l*1.2;}
    if(groundAt(x,z)>1.25)return;}
  const g=new THREE.Group(),fl=new THREE.Group();g.add(fl);let fh=0;
  const mk=(geo,mat,px,py,pz,parent=fl)=>{const m=new THREE.Mesh(geo,mat);m.position.set(px,py,pz);m.castShadow=true;parent.add(m);return m;};
  if(kind==='med'||kind==='ammo'){const med=kind==='med';
    mk(B(.46,.26,.3),med?M.medBox:M.ammoBox,0,.13,0);
    if(med){mk(B(.16,.05,.012),M.navR,0,.14,.152);mk(B(.05,.16,.012),M.navR,0,.14,.152);g.scale.setScalar(1.3);}
    mk(B(.48,.02,.32),med?M.glowG:M.glowY,0,.27,0);
  }else if(kind==='shield'){fh=.65;
    mk(new THREE.OctahedronGeometry(.24),M.glowB,0,0,0);
    const r=mk(new THREE.TorusGeometry(.34,.015,6,24),M.glowB,0,0,0);r.rotation.x=Math.PI/2;
    mk(new THREE.CylinderGeometry(.2,.26,.06,16),M.frame,0,.03,0,g);
  }else if(kind==='adren'){
    mk(B(.42,.12,.26),M.adCase,0,.06,0);
    mk(CYZ(.035,.3,10),M.glowO,0,.15,0);
    mk(CYZ(.008,.12,6),M.steel,0,.15,.2);
    mk(B(.1,.1,.02),M.steel,0,.15,-.17);
  }else if(kind[0]==='w'){ // weapon crate: case + coloured strip + light column
    mk(B(.72,.14,.3),M.frame,0,.07,0);mk(B(.74,.03,.32),kind==='wshotgun'?M.glowO:kind==='wshield'?M.glowB:kind==='wgren'?M.glowG:M.glowY,0,.15,0);
    const bm=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,7,16,1,true),M.beam);bm.position.y=3.5;g.add(bm);
  }else{fh=.8;
    mk(B(.52,.58,.24),M.vest,0,0,0);
    for(const s of[-1,1])mk(B(.16,.1,.26),M.vest,s*.2,.33,0);
    mk(B(.54,.05,.26),M.glowY,0,-.08,0);
    mk(B(.3,.3,.02),M.steel,0,.05,.125);
    const bm=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,7,16,1,true),M.beam);bm.position.y=3.5;g.add(bm);
  }
  g.position.set(x,exact?0:groundAt(x,z),z);g.rotation.y=Math.random()*3;scene.add(g);
  const rec={id:++pkId,kind,g,fl,fh,t:0,keep:!!keep,life:keep?(kind==='armor'?1e9:75):45};pickups.push(rec);return rec;
}
function pickupCan(k){return k[0]==='w'?(inv.includes(WK[k])?W[WK[k]].reserve<W[WK[k]].resMax:freeSlot()>=0):k==='med'?player.hp<100:k==='shield'?player.shield<shieldMax():k==='adren'?true:k==='armor'?player.armor<3:ownedW().some(w=>w.reserve<w.resMax);}
function pickupApply(k,wst){
  if(k==='med'){player.hp=Math.min(100,player.hp+50);feed('+50 Medikit');}
  else if(k==='shield'){player.shield=Math.min(shieldMax(),player.shield+50);feed('+50 Scudo');SND.shieldUp();}
  else if(k==='adren'){player.adrenT=ADR_T;feed('Adrenalina!');SND.adren();}
  else if(k==='armor'){player.armor=Math.min(3,player.armor+1);player.shield=Math.min(shieldMax(),player.shield+25);feed(ARM_NAME[player.armor]);
    banner(ARM_NAME[player.armor],'−'+Math.round(ARM[player.armor]*100)+'% danni · scudo massimo '+shieldMax(),2.4);SND.armor();}
  else if(k[0]==='w'){const i=WK[k],w=W[i];
    if(inv.includes(i)){w.reserve=Math.min(w.resMax,w.reserve+w.mag*2);feed('Munizioni · '+w.short);}
    else{inv[freeSlot()]=i;initWeapon(i,wst);feed(w.name);hudWeapon();}}
  else{for(const w of ownedW())if(w.reserve<w.resMax)w.reserve=Math.min(w.resMax,w.reserve+Math.ceil(w.mag*(w.key==='shotgun'?2:1.5)));feed('Munizioni');}
  SND.pickup();
}
const enc=v=>isFinite(v)?v:-1,dec=v=>v<0?Infinity:v; // Infinity does not survive JSON
function initWeapon(i,wst){const w=W[i];w.ammo=wst?wst.ammo:w.mag;w.reserve=wst?wst.reserve:w.res0;w.reloading=false;if(i===IDX.shield&&!wst){player.rsHp=RS_MAX;player.rsBroken=false;}}
function equipSwap(slot,newIdx,wst){inv[slot]=newIdx;initWeapon(newIdx,wst);W[curW].reloading=false;switchTo=newIdx;hudWeapon();feed(W[newIdx].name);SND.pickup();}
function dropWeapon(idx,x,z,ammo,reserve,yaw){
  const r=spawnPickup(KIND_OF[idx],x-Math.sin(yaw)*1.1,z-Math.cos(yaw)*1.1,true)||spawnPickup(KIND_OF[idx],x,z,true,true);
  if(r)r.w={ammo,reserve}; // the dropped weapon keeps its ammo
}
let pendingSwap=null;
function takeWeapon(){ // all slots full: swap the weapon in your hand with the one on the ground (yours stays there)
  if(game.state!=='playing'||!game.swapId)return;
  const p=pickups.find(q=>q.id===game.swapId),slot=inv.indexOf(curW);if(!p||slot<0)return;
  const old=inv[slot],ow=W[old];
  if(isGuest()){if(p.req&&p.t-p.req<.6)return;p.req=p.t;pendingSwap={slot};mpToHost(['sw',p.id,old,enc(ow.ammo),enc(ow.reserve)]);return;}
  const wst=p.w,nw=WK[p.kind];scene.remove(p.g);pickups.splice(pickups.indexOf(p),1);
  dropWeapon(old,player.pos.x,player.pos.z,ow.ammo,ow.reserve,player.yaw);
  equipSwap(slot,nw,wst);
}
function updatePickups(dt){
  game.swapId=0;game.swapName='';let swD=9;
  for(let i=pickups.length-1;i>=0;i--){const p=pickups[i],pp=p.g.position;p.t+=dt;
    if(p.fh){p.fl.position.y=p.fh+Math.sin(p.t*2.2)*.08;p.fl.rotation.y+=dt*1.4;}
    const gy=groundAt(pp.x,pp.z,pp.y+.05);if(gy<pp.y-.01)pp.y=Math.max(gy,pp.y-6*dt);
    const dx=pp.x-player.pos.x,dz=pp.z-player.pos.z,dy=pp.y-player.pos.y,d2=dx*dx+dz*dz;
    let take=false;
    if(d2<1.7&&Math.abs(dy)<1.6&&(player.alive||!MP.on)&&pickupCan(p.kind)){
      if(isGuest()){if(p.t-(p.req||-9)>.6){p.req=p.t;mpToHost(['t',p.id]);}} // the host decides who gets it
      else{pickupApply(p.kind,p.w);take=true;}}
    else if(p.kind[0]==='w'&&player.alive&&d2<2.8&&Math.abs(dy)<1.6&&d2<swD&&!inv.includes(WK[p.kind])&&freeSlot()<0){swD=d2;game.swapId=p.id;game.swapName=W[WK[p.kind]].short;}
    if(!isGuest()&&(take||p.t>p.life)){scene.remove(p.g);pickups.splice(i,1);}}
}
// after each wave: supplies inside two bunkers, plus armor every even wave
function placeMapWeapons(){ // one crate per weapon inside a bunker (host / single player; re-created every wave if missing)
  for(const [k,bi] of [['wshotgun',0],['wshield',1],['wgren',2]]){
    if(pickups.some(p=>p.kind===k))continue;let b=bunkers[bi];if(!b||b.down)b=bunkers.find(x=>!x.down);if(!b)continue;
    {const r=spawnPickup(k,b.x+(k==='wshield'?-2.6:2.6),b.z+(k==='wgren'?-1.6:1.6),true,true);if(r)r.life=1e9;}}
}
function supplyDrop(){placeMapWeapons();
  const bs=bunkers.filter(b=>!b.down).sort(()=>Math.random()-.5),ks=['med','shield','adren'].sort(()=>Math.random()-.5),spot=b=>[b.x+rand(-2.4,2.4),b.z+rand(-1.4,1.4)];
  for(let i=0;i<Math.min(2,bs.length);i++){const [x,z]=spot(bs[i]);spawnPickup(ks[i],x,z,true,true);}
  if(bs.length&&game.wave%2===0&&player.armor<3&&!pickups.some(p=>p.kind==='armor')){const [x,z]=spot(bs[bs.length>2?2:0]);spawnPickup('armor',x,z,true,true);return true;}
  return false;
}

