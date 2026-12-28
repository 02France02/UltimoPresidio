/* ================================================================== PICKUPS */
const pickups=[];let pkId=0;
const PKC={ // radar colour of the pickups (weapons not listed: yellow)
  med:'#5fe08a',ammo:'#ffd24a',shield:'#46c8ff',adren:'#ffa020',armor:'#fff2a0',wshotgun:'#ff9a3a',wshield:'#7ab8ff',wgren:'#7aff8a',wrifle:'#ffe27a',wpistol:'#ffe27a',wknife:'#ffe27a'};
const KIND_OF=W.map(w=>'w'+w.id),WK={};KIND_OF.forEach((k,i)=>{WK[k]=i;}); // pickup kind of a weapon <-> index in W
const DROPW=['wshotgun','wshield','wgren'];                                    // weapons that enemies may drop
function spawnPickup(kind,x,z,keep,exact){
  if(!exact){x=clamp(x,-MAP.lim,MAP.lim);z=clamp(z,-MAP.lim,MAP.lim);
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
function pickupCan(k){return k[0]==='w'?(inv.includes(WK[k])?W[WK[k]].reserve<W[WK[k]].resMax:freeSlot()>=0):k==='med'?player.hp<player.maxHp:k==='shield'?player.shield<shieldMax():k==='adren'?true:k==='armor'?player.armor<3:ownedW().some(w=>w.reserve<w.resMax);}
function pickupApply(k,wst){
  if(k==='med'){player.hp=Math.min(player.maxHp,player.hp+50);feed('+50 Medikit');}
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

