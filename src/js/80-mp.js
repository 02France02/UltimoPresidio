/* ================================================================== MULTIPLAYER (client) */
// Host-authoritative co-op: the leader's browser simulates enemies, waves, pickups and the world;
// guests move/shoot locally, send hits to the host and mirror its snapshots (15 Hz).
const KINDS=['med','ammo','shield','adren','armor',...KIND_OF],DTYPES=Object.keys(DT),ETYPES=Object.keys(ET); // what travels is the index
const r2=v=>Math.round(v*100)/100;
function mpSend(o){if(MP.ws&&MP.ws.readyState===1)MP.ws.send(JSON.stringify(o));}
const mpToHost=ev=>{if(isGuest())MP.out.push(ev);};            // guest -> host, sent with the next state message
const mpEv=ev=>{if(MP.host)MP.ev.push(ev);};                    // host -> everybody, rides on the next snapshot
const mpDirect=(id,ev)=>mpSend({t:'msg',to:id,data:{k:'e',e:[ev]}});
const mpAll=ev=>mpSend({t:'msg',to:'all',data:{k:'e',e:[ev]}});
function mpTracer(a,b){const ev=['tr',r2(a.x),r2(a.y),r2(a.z),r2(b.x),r2(b.y),r2(b.z),MP.id];if(isGuest())MP.out.push(ev);else mpEv(ev);}
const dealDrone=(d,dmg,dir)=>{game.hitHead=game.hitArm=false;if(isGuest())mpToHost(['h','d',d.id,dmg,r2(dir.x),r2(dir.y),r2(dir.z)]);else damageDrone(d,dmg,dir,me());};
const dealSoldier=(n,dmg,dir,head)=>{const hp=n.hp;game.hitHead=!!head;game.hitArm=false;if(isGuest())mpToHost(['h','n',n.id,dmg,r2(dir.x),r2(dir.y),r2(dir.z),head||0]);else{damageSoldier(n,dmg,dir,head,me());if(n.alive&&hp-n.hp<dmg*.5)game.hitArm=true;}}; // hitHead / hitArm: which hit mark the HUD shows (armour took most of it)
const dealBarrel=(b,dmg)=>{if(isGuest())mpToHost(['h','b',b.idx,dmg]);else damageBarrel(b,dmg,me());};

// ---- remote players (their bodies are in 78-avatars.js)
function mpState(){return [r2(player.pos.x),r2(player.pos.y),r2(player.pos.z),r2(player.yaw),r2(player.pitch),curW,(player.shieldUp?1:0)|(player.rsBroken?2:0)|(player.alive?4:0)|(hasShield()?8:0)|(player.wantAds?16:0)|(W[curW].reloading?32:0)|(time-player.thrAt<.45?64:0)|(W[curW].melee&&W[curW].slashT>.3?128:0),r2(player.crouchT),Math.round(player.hp)];}
function mpSetRemote(id,s){
  if(!Array.isArray(s)||s.length<9||!s.every(Number.isFinite)||!MP.room.players.some(p=>p.id===id))return; // (a late snapshot may still list somebody who has left)
  const r=mpRemote(id),f=s[6]&255,hp=clamp(s[8],0,999);r.tpos.set(clamp(s[0],-MAP.b,MAP.b),clamp(s[1],-5,30),clamp(s[2],-MAP.b,MAP.b));r.tyaw=s[3]%6.2832;r.pitch=clamp(s[4],-1.6,1.6);r.wi=W[s[5]]?s[5]:0;
  if(!r.init||(f&4&&!r.alive)||r.pos.distanceToSquared(r.tpos)>64){r.init=true;r.pos.copy(r.tpos);r.yaw=r.tyaw;} // back in the game somewhere else: it does not slide across the map
  if(hp<r.hp&&r.s)r.s.hk=1;
  r.fl=f;r.shieldUp=!!(f&1);r.rsBroken=!!(f&2);r.alive=!!(f&4);r.hasShield=!!(f&8);r.crouch=clamp(s[7],0,1);r.hp=hp;
}
function updateRemotes(dt){
  const k=1-Math.exp(-12*dt);
  for(const r of MP.remotes.values()){
    const px=r.pos.x,pz=r.pos.z;r.pos.lerp(r.tpos,k);
    r.vel.x=damp(r.vel.x,(r.pos.x-px)/Math.max(dt,.001),8,dt);r.vel.z=damp(r.vel.z,(r.pos.z-pz)/Math.max(dt,.001),8,dt);
    r.yaw+=angDiff(r.tyaw,r.yaw)*Math.min(1,dt*12);
    r.chest.set(r.pos.x,r.pos.y+lerp(1.31,.7,r.crouch),r.pos.z);
    poseRemote(r,dt);
  }
}

// ---- guest side: proxies of the host's enemies
function mkDroneProxy(e){
  const type=DTYPES[e[1]],D=DT[type],d={id:e[0],type,D,r:D.r,vel:new V3(),alive:true,dying:0,yaw:e[5],spin:new V3(),smokeA:0,rotors:[],tx:e[2],ty:e[3],tz:e[4],tyaw:e[5]};
  d.obj=protos[type].clone();d.obj.rotation.order='YXZ';d.obj.traverse(o=>{if(o.name==='rotor')d.rotors.push(o);});d.obj.position.set(e[2],e[3],e[4]);scene.add(d.obj);drones.push(d);return d;
}
function updateDroneProxy(d,dt){
  const o=d.obj,p=o.position;for(const r of d.rotors)r.rotation.y+=dt*(d.alive?48:14);
  if(d.dying>0){if(d.D.fall){d.D.fall(d,dt);return;}d.dying+=dt;d.vel.y-=13*dt;p.addScaledVector(d.vel,dt);o.rotation.x+=d.spin.x*dt;o.rotation.z+=d.spin.z*dt;
    d.smokeA+=dt*34;while(d.smokeA>1){d.smokeA--;const v=rsphere(.5);smoke.add(p.x,p.y,p.z,v.x,v.y+1,v.z,rand(.7,1.4),.3*d.r+.2,1.6*d.r+.5,.06,.06,.06,.6,-.5,.8);}return;}
  const k=1-Math.exp(-14*dt),ox=p.x,oz=p.z;p.x+=(d.tx-p.x)*k;p.y+=(d.ty-p.y)*k;p.z+=(d.tz-p.z)*k;d.vel.x=damp(d.vel.x,(p.x-ox)/dt,6,dt);d.vel.z=damp(d.vel.z,(p.z-oz)/dt,6,dt);d.yaw+=angDiff(d.tyaw,d.yaw)*Math.min(1,dt*10);{const c=Math.cos(d.yaw),s=Math.sin(d.yaw);o.rotation.set(clamp((d.vel.x*s+d.vel.z*c)*.05,-.4,.4),d.yaw,clamp((d.vel.z*s-d.vel.x*c)*.05,-.4,.4));}if(d.D.anim)d.D.anim(d,dt);
}
function mkSoldierProxy(e){
  const n=mkUnit(ETYPES[e[7]],!e[9]===duel()?'a':'e');Object.assign(n,{id:e[0],yaw:e[3],tx:e[1],tz:e[2],tyaw:e[3],vx:0,vz:0,fl:0,hp:1,maxHp:1});
  n.obj.position.set(e[1],e[8],e[2]);npcs.push(n);if(n.team==='a'&&!n.K.still&&!n.K.noTag)nameTag(n,CODEN[n.id%CODEN.length]);return n; // a name given by the mode comes with 'nm'
}
function updateSoldierProxy(n,dt){
  const o=n.obj,p=o.position;
  if(n.dying>0){(n.K.die||soldierDeath)(n,dt);return;}
  const k=1-Math.exp(-14*dt);p.x+=(n.tx-p.x)*k;p.z+=(n.tz-p.z)*k;if(n.ty!==undefined)p.y+=(n.ty-p.y)*k;n.yaw+=angDiff(n.tyaw,n.yaw)*Math.min(1,dt*10);o.rotation.y=n.yaw;
  if(n.K.anim){n.vel.set(n.vx,0,n.vz);animUnit(n,dt);return;}
  const spd=Math.hypot(n.vx,n.vz),fx=Math.sin(n.yaw),fz=Math.cos(n.yaw),vf=n.vx*fx+n.vz*fz,vl=n.vx*fz-n.vz*fx;
  n.walk+=spd*dt*3.2*(vf<-.4?-1:1);animSoldier(n.s,n.walk,Math.min(.7,spd*.3),dt,clamp(vl/2.5,-1,1),clamp(vf/3,-1,1));
}

// ---- host: snapshot of everything the guests must see
function mpSnapshot(){
  const rb=a=>Math.round(a*10)/10;
  return {k:'s',w:game.wave,l:foesAlive()+game.queue.length,ob:game.ob,sc:game.score,kl:game.kills,tm:Math.ceil(game.timeLeft||0),ds:game.duel||{},
    d:drones.map(d=>{const p=d.obj.position;return [d.id,DTYPES.indexOf(d.type),r2(p.x),r2(p.y),r2(p.z),r2(d.yaw),d.dying>0?1:0,d.fl||0];}),
    n:npcs.map(n=>{const p=n.obj.position;return [n.id,r2(p.x),r2(p.z),r2(n.yaw),r2(n.vel.x),r2(n.vel.z),n.alive?0:1,ETYPES.indexOf(n.kind),r2(p.y),n.team==='a'?1:0,n.fl||0];} /* fl: free flags of the kind (laser on, shield up...) */),
    b:bolts.filter(b=>b.on).map(b=>{const p=b.m.position;return [rb(p.x),rb(p.y),rb(p.z),rb(b.v.x),rb(b.v.y),rb(b.v.z),b.st||0];}),
    pk:pickups.map(p=>[p.id,KINDS.indexOf(p.kind),r2(p.g.position.x),r2(p.g.position.y),r2(p.g.position.z),p.keep?1:0]),
    pl:[[1].concat(mpState())].concat([...MP.remotes.values()].map(r=>[r.id,r2(r.tpos.x),r2(r.tpos.y),r2(r.tpos.z),r2(r.tyaw),r2(r.pitch),r.wi,r.alive?r.fl|4:r.fl&~4,r2(r.crouch),r.hp])),
    gr:grenades.map(grSnap),
    bm:{c:bunkers.map(b=>b.pieces.map(m=>m.userData.cut?1:0).join('')),b:breakables.map(b=>b.alive?1:0).join(''),r:barrelSpecs.map(s=>s.alive?1:0).join(''),k:bunkers.map(b=>[Math.floor(b.hits+1e-6),b.down?1:0])},
    e:MP.ev};
}
function mpApplySnap(s){
  game.wave=s.w;game.left=s.l;game.score=s.sc;game.kills=s.kl;if(game.duration)game.timeLeft=s.tm;if(s.ds)game.duel=s.ds;if(s.ob)game.ob=s.ob;
  const dseen=new Set();
  for(const e of s.d){dseen.add(e[0]);const d=drones.find(x=>x.id===e[0])||mkDroneProxy(e);d.tx=e[2];d.ty=e[3];d.tz=e[4];d.tyaw=e[5];d.fl=e[7]||0;
    if(e[6]&&!d.dying){d.dying=.001;d.alive=false;d.spin.set(rand(-5,5),0,rand(-5,5));d.vel.y=1.5;}}
  for(const d of drones.slice())if(!dseen.has(d.id))removeDrone(d);
  const nseen=new Set();
  for(const e of s.n){nseen.add(e[0]);const n=npcs.find(x=>x.id===e[0])||mkSoldierProxy(e);n.tx=e[1];n.tz=e[2];n.tyaw=e[3];n.vx=e[4];n.vz=e[5];n.ty=e[8];n.fl=e[10];
    if(e[6]&&!n.dying){n.dying=.001;n.alive=false;if(!n.K.metal)bloodSplat(n.obj.position);}}
  for(const n of npcs.slice())if(!nseen.has(n.id))removeSoldier(n);
  for(let i=0;i<bolts.length;i++){const b=bolts[i],e=s.b[i];
    if(e){b.on=true;b.m.visible=true;boltLook(b,e[6]||0);b.m.position.set(e[0],e[1],e[2]);b.v.set(e[3],e[4],e[5]);b.m.lookAt(e[0]+e[3],e[1]+e[4],e[2]+e[5]);}
    else if(b.on){b.on=false;b.m.visible=false;}}
  const pseen=new Set();
  for(const e of s.pk){if(!KINDS[e[1]])continue;pseen.add(e[0]);if(!pickups.some(p=>p.id===e[0])){const rec=spawnPickup(KINDS[e[1]],e[2],e[4],!!e[5],true);if(rec){rec.id=e[0];rec.g.position.y=e[3];}}}
  for(const p of pickups.slice())if(!pseen.has(p.id)){scene.remove(p.g);pickups.splice(pickups.indexOf(p),1);}
  const gseen=new Set();
  for(const e of s.gr||[]){gseen.add(e[0]);grMirror(e);}
  for(const g of grenades.slice())if(!gseen.has(g.id)){scene.remove(g.m);grenades.splice(grenades.indexOf(g),1);}
  for(const e of s.pl)if(e[0]!==MP.id)mpSetRemote(e[0],e.slice(1));
  mpApplyWorld(s.bm);
  mpHandleEvents(1,s.e);
}
function mpApplyWorld(bm){
  breakables.forEach((b,i)=>{const a=bm.b[i]==='1';if(b.alive&&!a)breakIt(b);else if(!b.alive&&a)reviveBreakable(b);});
  barrelSpecs.forEach((sp,i)=>{const a=bm.r[i]==='1';if(sp.alive&&!a){removeBarrel(sp.cur);if(!sp.cur.red)barrelFx(sp.cur);}else if(!sp.alive&&a)spawnBarrel(sp);});
  bunkers.forEach((b,i)=>{const [h,dn]=bm.k[i];
    if(dn&&!b.down)collapseBunker(b);
    else if(!dn&&b.down)reviveBunker(b);
    else if(!dn&&h>Math.floor(b.hits+1e-6)){bunkerHitFx(b,h);feed(h===1?'Il bunker è danneggiato':'Il bunker sta per crollare!');}
    if(!b.down){b.hits=h;const c=bm.c[i];for(let j=0;j<b.pieces.length;j++){const m=b.pieces[j],ct=c[j]==='1';
      if(ct&&!m.userData.cut&&m.userData.collider)cutPiece(m);
      else if(!ct&&m.userData.cut){m.userData.cut=false;world.add(m);solids.push(m);colliders.push(m.userData.collider);}}}});
}

// ---- events (both directions)
function headOk(h,from,p){ // head level said by another player (see dealBody): what is not a level is no head shot, and one that kills at once must come from within the range of the weapon in his hands
  if(h!==1&&h!==2&&h!==3)return 0;const r=MP.remotes.get(from);return h===2&&!(r&&Math.hypot(r.pos.x-p.x,r.pos.z-p.z)<(W[r.wi].hs||0)+8)?3:h;}
function mpHit(e,from){
  const dmg=clamp(+e[3]||0,0,1200);
  if(e[1]==='d'){const d=drones.find(x=>x.id===e[2]);if(d)damageDrone(d,dmg,new V3(+e[4]||0,+e[5]||0,+e[6]||0),from);}
  else if(e[1]==='n'){const n=npcs.find(x=>x.id===e[2]);if(n)damageSoldier(n,dmg,new V3(+e[4]||0,+e[5]||0,+e[6]||0),headOk(e[7],from,n.obj.position),from);}
  else if(e[1]==='b'){const sp=barrelSpecs[e[2]];if(sp&&sp.cur&&!sp.cur.dead)damageBarrel(sp.cur,dmg,from);}
}
function mpTake(from,id){
  const i=pickups.findIndex(p=>p.id===id),r=MP.remotes.get(from);if(i<0||!r)return;
  const p=pickups[i];if(Math.hypot(r.pos.x-p.g.position.x,r.pos.z-p.g.position.z)>4)return;
  scene.remove(p.g);pickups.splice(i,1);mpDirect(from,['gv',p.kind,p.w?1:0,p.w?enc(p.w.ammo):0,p.w?enc(p.w.reserve):0]);
}
function dealPlayer(r,dmg,end,head=0){ // you hit the opponent: the host tells them, they apply it (shield, armour...) to themselves
  const vx=r.pos.x-player.pos.x,vz=r.pos.z-player.pos.z;
  if(isGuest())mpToHost(['pv',r.id,r2(dmg),r2(vx),r2(vz),r2(end.y),r2(player.pos.x),r2(player.pos.z),head]);
  else mpDirect(r.id,['pd',r2(dmg),r2(vx),r2(vz),r2(end.y),r2(player.pos.x),r2(player.pos.z),MP.id,head]);
}
function pdHit(dmg,vx,vz,y,sx,sz,from,head){const P=player;P.lastAtk={id:from,t:time};dmg=clamp(+dmg||0,0,200);head=headOk(head,from,P.pos);
  if(head>1&&!(P.shieldUp&&shieldBlock(vx,vz,y))){ // head shot: armour, energy shield and class do not count (only the shield in the hands does), so what hurt() would take off is added back
    hurt((head===2?P.hp+P.shield:(P.maxHp+shieldMax())*.53)/((1-ARM[P.armor])*(1-MOD.resist))+.01,{x:sx,z:sz});return;}
  bulletHitLocal(dmg,vx,vz,y,{x:sx,z:sz},new V3(player.pos.x,y,player.pos.z));}
const num=(e,a,b)=>{for(let i=a;i<=b;i++)if(!Number.isFinite(e[i]))return false;return true;}; // e[a..b] are numbers
const pname=id=>{const p=MP.room&&MP.room.players.find(q=>q.id===id);return p?p.name:'Giocatore';};
function dkFeed(k,v){
  if(duel()){feed(k&&k!==v?(k===MP.id?"Hai eliminato l'avversario":"L'avversario ti ha eliminato"):(v===MP.id?'Sei caduto':"L'avversario è caduto"));return;} // no names in a duel
  feed(k&&k!==v?pname(k)+' ha eliminato '+pname(v):pname(v)+' è caduto');
}
function duelKill(k,v){if(k&&k!==v){game.duel[k]=(game.duel[k]||0)+1;}mpEv(['dk',k,v]);dkFeed(k,v);}
function duelTick(dt){ // 1v1 has no waves: a bonus appears in a random bunker every ~18 s, weapon crates stay on the map
  game.supT-=dt;if(game.supT>0)return;game.supT=18;
  const bs=bunkers.filter(b=>!b.down);if(!bs.length)return;
  const b=bs[(Math.random()*bs.length)|0],ks=['med','shield','adren','ammo','med'];if(!pickups.some(p=>p.kind==='armor'))ks.push('armor');
  spawnPickup(ks[(Math.random()*ks.length)|0],b.x+rand(-2.4,2.4),b.z+rand(-1.4,1.4),true,true);placeMapWeapons();
}
function mpSwap(from,id,old,am,rs){
  const i=pickups.findIndex(p=>p.id===id),r=MP.remotes.get(from);if(i<0||!r||!W[old])return;
  const p=pickups[i];if(p.kind[0]!=='w'||Math.hypot(r.pos.x-p.g.position.x,r.pos.z-p.g.position.z)>4)return;
  scene.remove(p.g);pickups.splice(i,1);const w=W[old],n=(v,m)=>v<0?Infinity:Math.min(m,Math.floor(+v)||0); // what a guest says is checked
  const rec=spawnPickup(KIND_OF[old],r.pos.x,r.pos.z,true,true);if(rec)rec.w={ammo:n(am,w.mag),reserve:n(rs,w.resMax)};
  mpDirect(from,['gs',p.kind,p.w?1:0,p.w?enc(p.w.ammo):0,p.w?enc(p.w.reserve):0]);
}
function mpHandleEvents(from,list){
  if(!Array.isArray(list))return;
  for(const e of list.slice(0,MP.host?60:999)){
    if(!Array.isArray(e))continue;if(e[0]==='g')e.splice(0,1,'thr',0); // 'g': grenade of an older page
    if(Object.hasOwn(NETH,e[0])){if(MP.host)NETH[e[0]](from,...e.slice(1));continue;}   // events registered by the other files
    if(Object.hasOwn(NETA,e[0])){if(!MP.host)NETA[e[0]](...e.slice(1));continue;}
    const hostOnly=e[0]==='h'||e[0]==='t'||e[0]==='dn'||e[0]==='sw'||e[0]==='pv'||e[0]==='kl';
    if(hostOnly&&!MP.host)continue;
    if(!hostOnly&&e[0]!=='tr'&&MP.host)continue;
    switch(e[0]){
      case 'h':mpHit(e,from);break;
      case 'kr':killReward(e[1],!!e[2]);break;
      case 't':mpTake(from,e[1]);break;
      case 'sw':mpSwap(from,e[1],e[2],e[3],e[4]);break;
      case 'pv':if(duel()){if(e[1]===MP.id&&num(e,2,7))pdHit(e[2],e[3],e[4],e[5],e[6],e[7],from,e[8]);else if(num(e,2,7))mpDirect(e[1],['pd',e[2],e[3],e[4],e[5],e[6],e[7],from,e[8]]);}break;
      case 'kl':if(duel())duelKill(e[1]===MP.id?e[1]:0,from);break;
      case 'dn':{const r=MP.remotes.get(from);if(r){r.alive=false;const m=MODES[game.mode];if(m.onDeath)m.onDeath(from);}break;}
      case 'tr':if(MP.host)e[7]=from;if(e[7]!==MP.id&&num(e,1,6)){const q=MP.remotes.get(e[7]);if(q)remoteShot(q);addTracer(new V3(e[1],e[2],e[3]),new V3(e[4],e[5],e[6]));
        const dx=e[1]-player.pos.x,dz=e[3]-player.pos.z,dist=Math.hypot(dx,dz);SND.npcShot(dist,clamp((dx*Math.cos(player.yaw)-dz*Math.sin(player.yaw))/Math.max(4,dist),-1,1));
        if(MP.host)mpEv(e);}break;
      case 'b':explodeFx(new V3(e[1],e[2],e[3]),e[4],e[5],e[6]);break;
      case 'ban':banner(e[1],e[2]);break;
      case 'sh':{const dx=e[2]-player.pos.x,dz=e[4]-player.pos.z,dist=Math.hypot(dx,dz),pan=clamp((dx*Math.cos(player.yaw)-dz*Math.sin(player.yaw))/Math.max(4,dist),-1,1);
        if(e[1]===0)SND.bolt(dist,pan);else SND.npcShot(dist,pan);break;}
      case 'wd':waveBonus();break;
      case 'ph':bulletHitLocal(e[1],e[2],e[3],e[4],{x:e[5],z:e[6]},new V3(player.pos.x,e[4],player.pos.z));break;
      case 'gv':pickupApply(e[1],e[2]?{ammo:dec(e[3]),reserve:dec(e[4])}:null);break;
      case 'gs':{const ps=pendingSwap;pendingSwap=null;if(ps&&WK[e[1]]!==undefined)equipSwap(ps.slot,WK[e[1]],e[2]?{ammo:dec(e[3]),reserve:dec(e[4])}:null);break;}
      case 'rv':revivePlayer();break;
      case 'ov':if(!game.over){game.over=e[1];finishMatch(e[1]);}break;
      case 'pd':pdHit(e[1],e[2],e[3],e[4],e[5],e[6],e[7],e[8]);break;
      case 'dk':dkFeed(e[1],e[2]);break;
    }
  }
}

// ---- co-op death / revive / game over
function reviveAll(){
  if(!player.alive)revivePlayer();
  for(const r of MP.remotes.values())if(!r.alive){r.alive=true;mpDirect(r.id,['rv']);}
}
function revivePlayer(){
  for(const w of ownedW())if(!w.grenade&&isFinite(w.mag)){w.reloading=false;w.ammo=w.mag;w.reserve=Math.max(w.reserve,Math.ceil(w.res0*.6));} // back with a full magazine and something in the pockets
  player.alive=true;player.hp=player.maxHp;player.cloak=0;player.shield=0;player.adrenT=0;player.rsHp=RS_MAX;player.rsBroken=false;player.lastHurt=9;player.invT=2;player.respawnT=0;
  {const sp=spawnAt(false);player.pos.set(sp[0],0,sp[1]);}player.vel.set(0,0,0);player.slideT=0;
  if(game.state==='down')game.state='playing';else if(game.state==='paused'&&game.prev==='down')game.prev='playing';
  vm.visible=true;if(!VR.on)camera.rotation.z=0;banner('RIENTRATO','Protezione per 2 secondi',1.6);
}
// ---- network tick: guests send their state (20 Hz), the host sends snapshots (15 Hz)
function mpTick(dt){
  if(isGuest()){MP.sendT-=dt;if(MP.sendT<=0){MP.sendT=.05;mpSend({t:'msg',to:'host',data:{k:'p',s:mpState(),e:MP.out}});MP.out=[];}}
  else if(MP.host){MP.snapT-=dt;if(MP.snapT<=0){MP.snapT=.066;mpSnap();}}
}
function mpSnap(){mpSend({t:'msg',to:'all',data:mpSnapshot()});MP.ev=[];}
function mpOnData(from,d){
  if(!d||!MP.on||(!MP.host&&from!==MP.room.host))return; // guests listen to the leader only
  if(d.k==='p'&&MP.host){mpSetRemote(from,d.s);mpHandleEvents(from,d.e);}
  else if(d.k==='s'&&isGuest())mpApplySnap(d);
  else if(d.k==='e')mpHandleEvents(from,d.e);
}

// ---- lobby
const mpStatus=t=>{$('mpmsg').textContent=t||'';};
function mpRenderRoom(){
  const r=MP.room;if(!r)return;show('mp1',false);show('mp2',true);
  $('mpcodebig').textContent=r.code;$('mpdurtxt').textContent=roomText(r);const L=$('mplist');L.textContent='';
  for(const p of r.players){const d=document.createElement('div');d.textContent=(p.id===r.host?'★ ':'')+p.name+(p.id===MP.id?' (tu)':'');L.append(d);}
  {const m=MODES[r.mode];menuMap(m&&m.mapFor?m.mapFor(r.mission):r.map);} // loaded while waiting, so everybody starts together
  const lead=MP.id===r.host;show('mpstart',lead);show('mpwait',!lead);
}
function mpLobbyReset(msg){MP.room=null;MP.id=0;show('mp1',true);show('mp2',false);mpStatus(msg);}
function mpBegin(){
  MP.on=true;MP.host=MP.id===MP.room.host;MP.remotes.forEach(mpDrop);MP.out=[];MP.ev=[];MP.sendT=MP.snapT=0;
  for(const p of MP.room.players)if(p.id!==MP.id)mpRemote(p.id);
  show('mpm',false);startGame();
}
function mpOnMsg(m){
  switch(m.t){
    case 'joined':MP.id=m.id;MP.room=m.room;mpStatus('');mpRenderRoom();break;
    case 'players':{const old=MP.room?MP.room.players:[];MP.room=m.room;mpRenderRoom();if(!MP.on)break;
      const say=(p,t)=>feed((duel()?"L'avversario":p.name)+t);
      for(const r of [...MP.remotes.values()])if(!m.room.players.some(p=>p.id===r.id)){say(r,' ha lasciato la partita');mpDrop(r);}
      for(const p of m.room.players)if(!old.some(q=>q.id===p.id)){say(p,' è entrato in partita');for(const n of npcs)if(n.name)mpEv(['nm',n.id,n.name]);} // who comes later learns the names
      break;}
    case 'start':MP.room=m.room;mpBegin();break;
    case 'msg':mpOnData(m.from,m.data);break;
    case 'closed':if(MP.on)mpEndScreen('Il leader ha lasciato la partita');else mpLobbyReset('Il leader ha chiuso la stanza');break;
    case 'error':mpStatus(m.msg);break;
  }
}
function mpConnect(){
  if(MP.ws&&MP.ws.readyState===1)return Promise.resolve();
  return new Promise((res,rej)=>{
    if(location.protocol==='file:')return rej(new Error('Per giocare online apri il gioco dall\'indirizzo del server'));
    const ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws');
    ws.onopen=()=>{MP.ws=ws;res();};ws.onerror=()=>rej(new Error('Server non raggiungibile'));
    ws.onmessage=e=>{let m;try{m=JSON.parse(e.data);}catch(_){return;}mpOnMsg(m);if(document.hidden&&MP.on)hiddenStep();};
    ws.onclose=()=>{if(MP.ws===ws){MP.ws=null;if(MP.on&&game.state!=='dead')mpEndScreen('Connessione persa');else if(!MP.on)mpLobbyReset('Connessione persa');}};
  });
}
const mpName=()=>{const n=$('mpname').value.trim()||'Giocatore';try{localStorage.setItem('up_name',n);}catch(e){}return n;};
async function mpGo(msg){try{await mpConnect();}catch(e){mpStatus(e.message);return;}mpSend(msg);}
$('mpbtn').onclick=()=>{try{$('mpname').value=localStorage.getItem('up_name')||'';}catch(e){}show('menu',false);show('mpm',true);mpLobbyReset(location.protocol==='file:'?'Per giocare online apri il gioco dall\'indirizzo del server':'');};
$('mpcreate').onclick=()=>{try{localStorage.setItem('up_dur',$('mpdur').value);localStorage.setItem('up_foes',$('mpfoes').value);localStorage.setItem('up_diff',$('mpdiff').value);}catch(_){}mpGo({t:'create',name:mpName(),dur:+$('mpdur').value,mode:$('mpmode').value,map:$('mpmap').value,mission:$('mpmode').value==='camp'?$('mpmis').value:null,foes:$('mpfoes').value,diff:$('mpdiff').value});};
$('mpjoin').onclick=()=>mpGo({t:'join',code:$('mpcode').value,name:mpName()});
$('mpstart').onclick=()=>mpSend({t:'start'});
function quitToMenu(){
  if(game.score>game.best){game.best=game.score;try{localStorage.setItem('up_best',game.best);}catch(e){}}
  if(MP.ws){mpSend({t:'leave'});const w=MP.ws;MP.ws=null;w.close();} // a guest just leaves; if the leader leaves the room closes for everybody
  MP.on=false;MP.host=false;MP.id=0;MP.room=null;MP.remotes.forEach(mpDrop);MP.out=[];MP.ev=[];
  resetGame();game.state='menu';vm.visible=false;nav('home');
  for(const k in keys)keys[k]=false;mouse.l=mouse.r=false;
  for(const id of ['pause','hud','dead','invm','keysm','legm','mpm','quitm'])show(id,false);show('menu',true);
  if(document.pointerLockElement)document.exitPointerLock();
  $('best').textContent=game.best?'Record: '+game.best:'';$('retry').textContent='Riprova';
}
$('quitbtn').onclick=()=>{$('quittxt').textContent=MP.on&&MP.host?'Sei il leader: se abbandoni la partita finisce per tutti.':MP.on?'Lascerai la squadra: gli altri continuano.':'Tieni l’esperienza guadagnata finora, ma perdi i premi di fine partita.';show('quitm',true);};
$('quitno').onclick=()=>show('quitm',false);
$('quityes').onclick=quitToMenu;
const inviteLink=()=>location.origin+'/?room='+(MP.room?MP.room.code:'');
async function copyText(s){try{await navigator.clipboard.writeText(s);return true;}catch(e){const t=document.createElement('textarea');t.value=s;document.body.append(t);t.select();let ok=false;try{ok=document.execCommand('copy');}catch(_){}t.remove();return ok;}}
$('addplayer').onclick=()=>{const r=MP.room;if(!r)return;$('invcode').textContent=r.code;$('invlink').textContent=inviteLink();
  $('invcount').textContent=r.players.length+' / '+(r.max||4)+' giocatori'+(r.players.length>=(r.max||4)?' · stanza piena':'');$('invmsg').textContent='';$('invshare').classList.toggle('hidden',!navigator.share);show('invm',true);};
$('invclose').onclick=()=>show('invm',false);
$('invcopy').onclick=async()=>{$('invmsg').textContent=(await copyText(inviteLink()))?'Link copiato':'Copia non riuscita: selezionalo a mano';};
$('invshare').onclick=()=>{navigator.share({title:'Ultimo Presidio',text:'Entra nella mia partita! Codice '+MP.room.code,url:inviteLink()}).catch(()=>{});};
$('mpcopy').onclick=async()=>{mpStatus((await copyText(inviteLink()))?'Link copiato':'Copia non riuscita');};
$('mpleave').onclick=()=>{mpSend({t:'leave'});if(MP.ws){const w=MP.ws;MP.ws=null;w.close();}MP.room=null;MP.id=0;show('mpm',false);show('menu',true);};

