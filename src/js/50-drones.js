/* ================================================================== DRONES */
function dpart(g,geo,mat,x=0,y=0,z=0,rx=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.x=rx;m.castShadow=true;g.add(m);return m;}
function protoScout(){
  const g=new THREE.Group();
  dpart(g,CAPZ(.1,.24),M.dBody);dpart(g,B(.2,.03,.3),M.dDark,0,.09,0);dpart(g,B(.16,.06,.16),M.dDark,0,-.1,-.04);
  for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2,x=Math.cos(a)*.42,z=Math.sin(a)*.42;
    const arm=dpart(g,CYZ(.018,.44,8),M.dDark,x/2,.03,z/2);arm.rotation.y=Math.atan2(x,z);
    dpart(g,CYY(.04,.07,10),M.dMetal,x,.06,z);
    dpart(g,new THREE.CircleGeometry(.21,20),M.rotor,x,.108,z,-Math.PI/2).castShadow=false;
    const bl=dpart(g,B(.42,.004,.028),M.dDark,x,.102,z);bl.name='rotor';bl.castShadow=false;
    dpart(g,SPH(.014,6),z>0?M.navG:M.navR,x,.015,z).castShadow=false;}
  dpart(g,SPH(.072),M.dMetal,0,-.09,.17);dpart(g,SPH(.036),M.eyeRed,0,-.09,.225).castShadow=false;
  dpart(g,CYZ(.013,.22,8),M.dMetal,0,-.155,.17);
  for(const s of[-1,1]){dpart(g,CYZ(.008,.36,6),M.dDark,s*.13,-.21,0);dpart(g,CYY(.007,.12,6),M.dDark,s*.12,-.15,.1);dpart(g,CYY(.007,.12,6),M.dDark,s*.12,-.15,-.1);}
  return g;
}
function protoHeavy(){
  const g=new THREE.Group();
  dpart(g,new THREE.CylinderGeometry(.46,.58,.3,8),M.dBody);
  const dome=dpart(g,SPH(.42,16),M.dBody,0,.14,0);dome.scale.set(1,.42,1);
  dpart(g,B(.5,.2,.74),M.dDark,0,-.22,0);dpart(g,B(.74,.2,.06),M.dBody,0,.02,.54,.3);dpart(g,B(.3,.05,.3),M.dMetal,0,.32,-.05);
  for(let i=0;i<6;i++){const a=Math.PI/6+i*Math.PI/3,x=Math.cos(a)*.98,z=Math.sin(a)*.98;
    const arm=dpart(g,B(.07,.05,.6),M.dDark,x*.68,.02,z*.68);arm.rotation.y=Math.atan2(x,z);
    dpart(g,CYY(.06,.1,10),M.dMetal,x,.04,z);
    const du=dpart(g,new THREE.TorusGeometry(.34,.03,6,22),M.dBody,x,.09,z,Math.PI/2);
    dpart(g,new THREE.CircleGeometry(.32,20),M.rotor,x,.1,z,-Math.PI/2).castShadow=false;
    const bl=dpart(g,B(.62,.005,.04),M.dDark,x,.095,z);bl.name='rotor';bl.castShadow=false;
    dpart(g,SPH(.02,6),z>0?M.navG:M.navR,x,-.02,z).castShadow=false;}
  dpart(g,SPH(.12),M.dMetal,0,-.22,.4);dpart(g,SPH(.065),M.eyeOrange,0,-.22,.49).castShadow=false;
  for(const s of[-1,1]){dpart(g,CYZ(.036,.62,10),M.dMetal,s*.3,-.32,.42);dpart(g,B(.12,.12,.3),M.dDark,s*.3,-.32,.2);}
  return g;
}
function protoSeeker(){
  const g=new THREE.Group();
  dpart(g,SPH(.21,16),M.dBody);dpart(g,new THREE.TorusGeometry(.29,.022,6,24),M.dDark,0,0,0,Math.PI/2);
  dpart(g,SPH(.085),M.eyeSeek,0,0,.165).castShadow=false;
  for(const s of[-1,1]){dpart(g,CYY(.03,.05,8),M.dMetal,s*.3,.03,0);dpart(g,new THREE.CircleGeometry(.13,16),M.rotor,s*.3,.065,0,-Math.PI/2).castShadow=false;
    const bl=dpart(g,B(.26,.004,.022),M.dDark,s*.3,.06,0);bl.name='rotor';bl.castShadow=false;}
  for(let i=0;i<3;i++){const a=i*2.094;dpart(g,CYY(.006,.16,5),M.dMetal,Math.cos(a)*.12,-.24,Math.sin(a)*.12);}
  return g;
}
const protos={scout:protoScout(),heavy:protoHeavy(),seeker:protoSeeker()};
const DT={
  scout:{hp:70,r:.52,speed:9,agil:1.6,orbit:.28,dist:[11,20],alt:[3,6.5],dmg:3.5,burstN:3,burstDt:.13,cd:[1.7,3.3],range:46,spread:.036,score:100,bolt:44,label:'Ricognitore'},
  heavy:{hp:340,r:1.1,speed:5,agil:1.0,orbit:.14,dist:[15,24],alt:[5,8],dmg:5.5,burstN:6,burstDt:.1,cd:[2.5,4],range:58,spread:.046,score:400,bolt:40,label:'Cannoniera'},
  seeker:{hp:35,r:.4,speed:10.2,agil:2.2,score:75,label:'Kamikaze'},
};
const DIFF={easy:{hp:.7,dmg:.6,cd:1.35,n:.75,acc:1.5},normal:{hp:1,dmg:1,cd:1,n:1,acc:1},hard:{hp:1.4,dmg:1.4,cd:.75,n:1.3,acc:.7}}; // enemy health / damage / fire interval / count / spread
const dm=()=>DIFF[game.diff]||DIFF.normal;
const FOES_L={both:'droni e soldati',drones:'solo droni',soldiers:'solo soldati'},DIFF_L={easy:'facile',normal:'normale',hard:'difficile'};
const drones=[];let droneId=0,npcId=0;
function spawnDrone(type,o={}){ // o: {x,y,z,hpK}
  const D=DT[type],a=Math.random()*6.283,rr=MAP.b*rand(1.32,1.6);
  const d={id:++droneId,type,D,team:'e',hp:D.hp*(1+game.wave*.05)*dm().hp*(o.hpK||1),r:D.r,vel:new V3(),alive:true,dying:0,ang:Math.random()*6.283,dir:Math.random()<.5?-1:1,
    dist:D.dist?rand(D.dist[0],D.dist[1]):0,alt:D.alt?rand(D.alt[0],D.alt[1]):2,fireT:rand(1.5,3.5),burst:0,burstT:0,los:false,losT:rand(.3),blocked:0,
    yaw:0,bobP:Math.random()*6.283,repath:rand(3,7),spin:new V3(),smokeA:0,beepT:0,rotors:[]};
  d.obj=protos[type].clone();d.obj.rotation.order='YXZ';d.obj.traverse(o=>{if(o.name==='rotor')d.rotors.push(o);});
  d.maxHp=d.hp;d.obj.position.set(o.x??Math.cos(a)*rr,o.y??rand(11,17),o.z??Math.sin(a)*rr);scene.add(d.obj);drones.push(d);return d;
}
function removeDrone(d){scene.remove(d.obj);const i=drones.indexOf(d);if(i>=0)drones.splice(i,1);}
function segBlocked(a,b){
  const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;
  for(const c of colliders){let t0=0,t1=1,ok=!c.ply;
    for(let k=0;k<3&&ok;k++){const o=k===0?a.x:k===1?a.y:a.z,dd=k===0?dx:k===1?dy:dz,mn=k===0?c.min.x:k===1?c.min.y:c.min.z,mx=k===0?c.max.x:k===1?c.max.y:c.max.z;
      if(Math.abs(dd)<1e-6){if(o<mn||o>mx)ok=false;}else{let u=(mn-o)/dd,v=(mx-o)/dd;if(u>v){const q=u;u=v;v=q;}t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>t1)ok=false;}}
    if(ok)return true;}
  return false;
}
function insideCollider(p){for(const c of colliders){if(!c.ply&&p.x>c.min.x&&p.x<c.max.x&&p.y>c.min.y&&p.y<c.max.y&&p.z>c.min.z&&p.z<c.max.z)return true;}return false;}
function damageDrone(d,dmg,dir,by=0){if(!d.alive)return;d.hp-=dmg;if(dir)d.vel.addScaledVector(dir,dmg*.03/d.r);if(d.hp<=0)killDrone(d,false,by);}
function killDrone(d,selfDet,by=0){
  if(!d.alive)return;d.alive=false;const p=d.obj.position;
  if(!selfDet){creditKill(by,d,d.type,false);
    const r=Math.random();if(r<.16)spawnPickup('med',p.x,p.z);else if(r<.26)spawnPickup('shield',p.x,p.z);else if(r<.33)spawnPickup('adren',p.x,p.z);else if(r<.55)spawnPickup('ammo',p.x,p.z);
    if(d.type==='heavy'&&player.armor<3&&Math.random()<.35&&!pickups.some(q=>q.kind==='armor'))spawnPickup('armor',p.x,p.z,true);
    if(Math.random()<.05)spawnPickup(DROPW[(Math.random()*DROPW.length)|0],p.x,p.z,true);}
  if(d.D.die){d.D.die(d,selfDet);return;}
  if(d.type==='seeker'){removeDrone(d);explode(p.clone(),4.6,(selfDet?20:16)*dm().dmg,d);}
  else{d.dying=.001;d.spin.set(rand(-5,5),0,rand(-5,5));d.vel.y+=1.5;sparks(p,22,6);fire.add(p.x,p.y,p.z,0,0,0,.18,2.2*d.r,.6,8,4,1.4,1);flashLight(p,60,.2);SND.boom(p.distanceTo(player.pos)+25);}
}
function updateDrone(d,dt){
  const o=d.obj,p=o.position,D=d.D;
  for(const r of d.rotors)r.rotation.y+=dt*(d.alive?48:14);
  if(d.dying>0){
    d.dying+=dt;d.vel.y-=13*dt;p.addScaledVector(d.vel,dt);o.rotation.x+=d.spin.x*dt;o.rotation.z+=d.spin.z*dt;
    d.smokeA+=dt*34;while(d.smokeA>1){d.smokeA--;const v=rsphere(.5);smoke.add(p.x,p.y,p.z,v.x,v.y+1,v.z,rand(.7,1.4),.3*d.r+.2,1.6*d.r+.5,.06,.06,.06,.6,-.5,.8);
      if(Math.random()<.5)fire.add(p.x,p.y,p.z,v.x,v.y,v.z,.25,.4*d.r+.1,.1,7,2.6,.6,.9);}
    if(p.y<.4||d.dying>3.5||insideCollider(p)){removeDrone(d);explode(p.clone(),d.type==='heavy'?5.5:3.2,d.type==='heavy'?24:10,d);}
    return;
  }
  if(D.upd){D.upd(d,dt);return;} // special drones bring their own behaviour
  pickTarget(p.x,p.z);
  const toP=_t1.copy(TGT.chest).sub(p),distP=toP.length();
  d.losT-=dt;if(d.losT<=0){d.losT=.2+Math.random()*.12;d.los=!(d.blindT>0)&&!segBlocked(p,TGT.chest)&&!smokeBlocks(p,TGT.chest);}
  if(d.los)d.blocked=Math.max(0,d.blocked-dt*2.5);else d.blocked+=dt;
  const T=_t2;
  if(d.type==='seeker'){
    T.copy(TGT.chest);
    if(d.blocked>.35){const bk=bunkerAt(TGT.pos.x,TGT.pos.z);
      if(bk){const inB=p.x>bk.x0&&p.x<bk.x1&&p.z>bk.z0&&p.z<bk.z1;
        // enter only when low enough to clear the lintel (door 2.3m), else line up at the door first
        if(inB||(Math.hypot(p.x-bk.outX,p.z-bk.outZ)<3.5&&p.y<1.8))T.set(bk.inX,1.4,bk.inZ);else T.set(bk.outX,1.3,bk.outZ);}
      else T.y=Math.max(T.y,7.2);}
    d.beepT-=dt;if(d.beepT<=0){d.beepT=clamp(distP*.035,.09,.9);SND.beep(distP);}
    if(distP<1.9){killDrone(d,true);return;}
  }else{
    d.ang+=d.dir*D.orbit*dt;d.repath-=dt;
    if(d.repath<=0){d.repath=rand(3,8);if(Math.random()<.4)d.dir*=-1;d.dist=rand(D.dist[0],D.dist[1]);d.alt=rand(D.alt[0],D.alt[1]);}
    T.set(clamp(TGT.pos.x+Math.cos(d.ang)*d.dist,-MAP.lim,MAP.lim),0,clamp(TGT.pos.z+Math.sin(d.ang)*d.dist,-MAP.lim,MAP.lim));
    T.y=d.alt+Math.min(d.blocked*1.6,6.5)+Math.sin(time*1.3+d.bobP)*.35;
  }
  _t3.copy(T).sub(p);const dl=_t3.length(),des=Math.min(D.speed,dl*1.5);if(dl>.001)_t3.multiplyScalar(des/dl);
  d.vel.x=damp(d.vel.x,_t3.x,D.agil,dt);d.vel.y=damp(d.vel.y,_t3.y,D.agil,dt);d.vel.z=damp(d.vel.z,_t3.z,D.agil,dt);
  p.addScaledVector(d.vel,dt);
  const m=d.r;
  for(const c of colliders){
    if(!c.ply&&p.x>c.min.x-m&&p.x<c.max.x+m&&p.y>c.min.y-m&&p.y<c.max.y+m&&p.z>c.min.z-m&&p.z<c.max.z+m){
      const a=p.x-(c.min.x-m),b=(c.max.x+m)-p.x,u=((c.max.y+m)-p.y)*.6,e=p.z-(c.min.z-m),f=(c.max.z+m)-p.z,mn=Math.min(a,b,u,e,f);
      if(mn===u){p.y=c.max.y+m;if(d.vel.y<0)d.vel.y=0;}
      else if(mn===a){p.x=c.min.x-m;d.vel.x=Math.min(0,d.vel.x);d.vel.y+=6*dt;}
      else if(mn===b){p.x=c.max.x+m;d.vel.x=Math.max(0,d.vel.x);d.vel.y+=6*dt;}
      else if(mn===e){p.z=c.min.z-m;d.vel.z=Math.min(0,d.vel.z);d.vel.y+=6*dt;}
      else{p.z=c.max.z+m;d.vel.z=Math.max(0,d.vel.z);d.vel.y+=6*dt;}
    }
  }
  if(p.y<1.1){p.y=1.1;if(d.vel.y<0)d.vel.y=0;}
  for(const q of drones){if(q===d||!q.alive)continue;const dx=p.x-q.obj.position.x,dy=p.y-q.obj.position.y,dz=p.z-q.obj.position.z,l=Math.hypot(dx,dy,dz),mn=d.r+q.r+.4;
    if(l<mn&&l>.001){const k=(mn-l)/l*.5;p.x+=dx*k;p.y+=dy*k;p.z+=dz*k;}}
  d.yaw+=angDiff(Math.atan2(toP.x,toP.z),d.yaw)*Math.min(1,dt*5);
  const cs=Math.cos(d.yaw),sn=Math.sin(d.yaw),vf=d.vel.x*sn+d.vel.z*cs,vr=d.vel.x*cs-d.vel.z*sn;
  o.rotation.set(clamp(vf*.05,-.4,.4),d.yaw,clamp(-vr*.05,-.4,.4));
  if(D.dmg){
    if(d.los&&distP<D.range&&d.burst===0){d.fireT-=dt;if(d.fireT<=0){d.burst=D.burstN;d.burstT=0;d.fireT=rand(D.cd[0],D.cd[1])/(1+game.wave*.04)*dm().cd;}}
    if(d.burst>0){d.burstT-=dt;if(d.burstT<=0){d.burstT=D.burstDt;d.burst--;shootBolt(d,distP);}}
  }
}
// enemy bolts
const boltGeo=CYZ(.035,1.3,6),boltMat=new THREE.MeshBasicMaterial({color:new THREE.Color(9,1.7,.5)});
const bolts=[];for(let i=0;i<70;i++){const m=new THREE.Mesh(boltGeo,boltMat);m.visible=false;m.frustumCulled=false;scene.add(m);bolts.push({m,v:new V3(),on:false,t:0,dmg:0,team:'e',by:0,src:new V3()});} // team: who fired ('e' enemies, 'a' allied bots); by: player id to credit (turrets), 0 = nobody
function shootBolt(d,distP){
  if(d.blindT>0)return;
  const b=bolts.find(x=>!x.on);if(!b)return;const p=d.obj.position,D=d.D;
  const sn=Math.sin(d.yaw),cs=Math.cos(d.yaw);
  b.m.position.set(p.x+sn*d.r*.6,p.y-.16*d.r/.5,p.z+cs*d.r*.6);
  const tt=distP/D.bolt*.55;_t3.copy(aimAt(p.x,p.z)).addScaledVector(TGT.vel,tt).sub(b.m.position).normalize();
  const sp=D.spread*dm().acc;_t3.x+=(Math.random()-.5)*2*sp;_t3.y+=(Math.random()-.5)*2*sp;_t3.z+=(Math.random()-.5)*2*sp;_t3.normalize();
  b.v.copy(_t3).multiplyScalar(D.bolt);b.m.lookAt(_n.copy(b.m.position).add(_t3));b.on=true;b.t=0;b.team='e';b.by=0;b.dmg=D.dmg*dm().dmg;b.src.copy(p);b.m.visible=true;
  fire.add(b.m.position.x,b.m.position.y,b.m.position.z,0,0,0,.07,.7,.2,8,2,.6,1);
  const tx=p.x-player.pos.x,tz=p.z-player.pos.z;SND.bolt(distP,clamp((tx*Math.cos(player.yaw)-tz*Math.sin(player.yaw))/Math.max(4,distP),-1,1));mpEv(['sh',0,r2(p.x),r2(p.y),r2(p.z)]);
}
function bulletHitLocal(dmg,vx,vz,y,src,p){
  if(shieldBlock(vx,vz,y)){player.lastHurt=0;shieldHit(dmg);sparks(p,8,3.5);SND.clang();player.shake=Math.min(1.2,player.shake+.12);if(VR.on){vrPulse(VR.ctl,.5,60);vrPulse(VR.left,.5,60);}}
  else hurt(dmg,src);
}
function updateBolts(dt){
  if(isGuest()){for(const b of bolts)if(b.on)b.m.position.addScaledVector(b.v,dt);return;} // the host sends the bolts: here they only glide between snapshots
  const H=lerp(1.8,1.2,player.crouchT);
  const hitU=(b,p)=>{ // bolt against the units of the other side
    for(const n of npcs){if(!n.alive||n.team===b.team)continue;const q=n.obj.position,dx=p.x-q.x,dz=p.z-q.z,r=n.K.r||.42;if(dx*dx+dz*dz<r*r&&p.y>q.y&&p.y<q.y+(n.K.h||1.8)){damageSoldier(n,b.dmg,_n.copy(b.v).normalize(),false,b.by);bloodSpray(p,_n,3);return true;}}
    if(b.team==='a')for(const d of drones)if(d.alive&&d.obj.position.distanceToSquared(p)<d.r*d.r*1.3){damageDrone(d,b.dmg,_n.copy(b.v).normalize(),b.by);sparks(p,4,3);return true;}
    return false;};
  for(const b of bolts){if(!b.on)continue;b.t+=dt;const p=b.m.position;let done=b.t>3.5;
    for(let s=0;s<3&&!done;s++){p.addScaledVector(b.v,dt/3);
      if(hitU(b,p)){done=true;break;}
      if(b.team==='e'){
      const dx=p.x-player.pos.x,dz=p.z-player.pos.z;
      if((player.alive||!MP.on)&&dx*dx+dz*dz<.2&&p.y>player.pos.y&&p.y<player.pos.y+H){bulletHitLocal(b.dmg,b.v.x,b.v.z,p.y,b.src,p);done=true;break;}
      if(MP.host)for(const r of MP.remotes.values()){if(!r.alive)continue;const rx=p.x-r.pos.x,rz=p.z-r.pos.z;
        if(rx*rx+rz*rz<.2&&p.y>r.pos.y&&p.y<r.pos.y+lerp(1.8,1.2,r.crouch)){mpDirect(r.id,['ph',b.dmg,r2(b.v.x),r2(b.v.z),r2(p.y),r2(b.src.x),r2(b.src.z)]);done=true;break;}}}
      if(done)break;
      if(p.y<.02||insideCollider(p)){sparks(p,5,3);fire.add(p.x,p.y,p.z,0,0,0,.09,.6,.2,8,2,.6,1);done=true;}}
    if(done){b.on=false;b.m.visible=false;}}
}


// ---------------------------------------------------------------- who gets the kill
function creditKill(by,u,kind,head){ // host / single player: `by` = player id, 0 = a bot or the environment
  const K=u.D||u.K;
  if(u.team!=='a'){game.kills++;game.score+=K.score;}
  const m=MODES[game.mode];if(m&&m.onKill)m.onKill(by,u);
  killFeed(by,u,head);if(by===me())killReward(kind,head);else if(by>0&&MP.on)mpDirect(by,['kr',kind,head?1:0]);
}
function killReward(kind,head){ // the local player made a kill
  const K=DT[kind]||ET[kind];if(!K)return;game.myKills=(game.myKills||0)+1;
  killPop(K.score,K.label,head);game.hitKill=true;game.hitT=1;SND.kill();award(head?'head':'kill',K.score,K.label);
}
