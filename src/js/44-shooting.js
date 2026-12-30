/* ================================================================== SHOOTING */
const ray=new THREE.Raycaster(),_o=new V3(),_d=new V3(),_r=new V3(),_u=new V3(),_e=new V3(),_n=new V3(),_m=new V3(),_t1=new V3(),_t2=new V3(),_t3=new V3();
function muzzleWorld(w,out){w.g.updateMatrixWorld(true);w.muzzle.getWorldPosition(out);if(VR.on)return out;camera.getWorldPosition(_t1);return out.sub(_t1).divideScalar(VM_S).add(_t1);}
function dropThrown(w){ // out of grenades of this kind: the slot goes away and another weapon comes up
  const id=IDX[w.id],s=inv.indexOf(id);if(s<0)return;inv[s]=-1;
  if(curW===id||switchTo===id){const o=inv.findIndex(i=>i>=0);switchTo=inv[o>=0?o:0];W[curW].reloading=false;}
  hudWeapon();
}
function shoot(w){
  if(w.melee){w.cool=60/w.rpm;mouse.buf=0;w.slashT=1;w.slashD=-(w.slashD||1);SND.knife();aimRay(_o,_d);hitscan(w,_o,_d);return;}
  if(w.grenade){w.ammo--;w.cool=.9;mouse.buf=0;w.throwT=1;throwGrenade(w.gk);if(w.ammo+w.reserve<=0)after(.22,()=>{if(w.ammo+w.reserve<=0)dropThrown(w);});return;}
  w.ammo--;w.cool=60/w.rpm/(1+.35*(player.adrenT>0?1:0));mouse.buf=0;
  const ads=adsT,pat=w.rec[w.shotN%w.rec.length],climb=Math.min(1.15,.75+w.shotN*.05);w.shotN++;w.idle=0;
  kickZ+=w.kick*1.6;kickR+=w.kick*2.2;kickY+=(pat+(Math.random()-.5)*.5)*w.kick;
  player.recP+=w.kick*climb*(1-ads*.35)*MOD.recoil;player.recY-=(pat*.6+(Math.random()-.5)*.4)*w.kick*(1-ads*.25)*MOD.recoil;
  spreadBloom=Math.min(.03,spreadBloom+w.bloom);
  if(w.fl){w.muzzle.add(mFlash);mFlash.visible=true;T.mflash.offset.x=((Math.random()*4)|0)*.25;mFlash.rotation.z=Math.random()*6.28;mFlash.scale.setScalar(w.fl*rand(.75,1.25)*(1-ads*.35));flashT=.042;}
  muzzleWorld(w,_m);aimRay(_o,_d);muzzleLight.position.copy(_m).addScaledVector(_d,1.6);muzzleLight.intensity=24*w.fl;if(w.fl)flashT=.042;
  SND.shot(w.id,w.quiet&&!w.mute);if(!isGuest())shotNoise(me(),player.pos.x,player.pos.z,w.quiet||w.mute);if(VR.on)vrPulse(VR.ctl,clamp(.35+w.kick*9,.35,1),clamp(25+w.kick*900,30,110));
  if(w.pump){w.pumpT=0;w.pumpS=0;}else if(w.bolt){w.pumpT=0;w.pumpS=0;}else if(!w.cyl&&!w.rocket&&!w.gl&&!w.arrow&&w.rl!=='brk')ejectShell(w);
  if(w.drum)w.drumA=(w.drumA||0)+1.0472;
  if(w.slide)w.slideK=1;if(w.cyl)w.hamK=1;
  aimRay(_o,_d);
  if(w.rocket){fireRocket();return;}
  if(w.gl){fireShell();return;}
  _r.crossVectors(_d,camera.up).normalize();_u.crossVectors(_r,_d);
  for(let i=0;i<w.pellets;i++){
    const a=Math.random()*6.283,rr=Math.sqrt(Math.random())*curSpread;
    _n.copy(_d).addScaledVector(_r,Math.cos(a)*rr).addScaledVector(_u,Math.sin(a)*rr).normalize();
    const end=hitscan(w,_o,_n);
    if(w.pellets===1||i%2===0){if(!w.quiet)addTracer(_m,end);if(!w.mute)mpTracer(_m,end);}
  }
  for(const q of pelH)dealBody(q.u,q.dmg,q.dir,q.n>2&&q.d<=w.hs?2:1,q.end);pelH.length=0; // pellets on a head count together: three of them kill, one alone does not
  const wisps=w.kick>.05?5:2;for(let i=0;i<wisps;i++){const v=rsphere(.4);smoke.add(_m.x,_m.y,_m.z,v.x+_d.x*2.4,v.y+.4,v.z+_d.z*2.4,rand(.25,.55),.05,w.kick>.05?.6:.32,.55,.55,.55,.16,0,3);}
}
const fallK=(w,dist)=>w.fall?lerp(1,w.fall[2],clamp((dist-w.fall[0])/(w.fall[1]-w.fall[0]),0,1)):1;
const wDmg=(w,dist=0)=>w.dmg*MOD.dmg*(w.melee?MOD.melee:1)*fallK(w,dist);
function markHit(head){game.hitT=1;game.hitKill=false;game.hitHead=!!head;SND.hit(head);}
const pelH=[];
const dealBody=(u,dmg,dir,head,end)=>u.K?dealSoldier(u,dmg,dir,head):dealPlayer(u,dmg,end,head); // head: 0 no, 1 plain hit, 2 kills at once, 3 from too far: two of them kill
function hitscan(w,o,dir,k=1,pen=w.pen||0,gone=0){ // k: damage left, pen: what the bullet can still go through, gone: metres already travelled
  ray.set(o,dir);ray.far=w.range;
  const hits=ray.intersectObjects(solids,false);
  let dist=hits.length?hits[0].distance:w.range,hit=hits[0]||null,dr=null;
  for(const d of drones){if(!d.alive)continue;const p=d.obj.position,ox=p.x-o.x,oy=p.y-o.y,oz=p.z-o.z,tca=ox*dir.x+oy*dir.y+oz*dir.z;if(tca<0)continue;
    const d2=ox*ox+oy*oy+oz*oz-tca*tca,rr=d.r*d.r;if(d2>rr)continue;const t=tca-Math.sqrt(rr-d2);if(t<dist){dist=t;dr=d;}}
  let so=null,sm=1,pr=null,z=-1;
  for(const n of npcs){if(!n.alive||n.team==='a')continue;const bp=n.obj.position;
    if(n.K.hum){if(bodyHit(n.obj,n.s.b,o,dir,dist,n.K.zr)){dist=BH.t;z=BH.z;dr=null;so=n;}continue;}
    for(const s of n.K.hit){const ox=bp.x-o.x,oy=bp.y+s[0]-o.y,oz=bp.z-o.z,tca=ox*dir.x+oy*dir.y+oz*dir.z;if(tca<0)continue;
      const d2=ox*ox+oy*oy+oz*oz-tca*tca,rr=s[1]*s[1];if(d2>rr)continue;const tt=tca-Math.sqrt(rr-d2);if(tt<dist){dist=tt;dr=null;so=n;sm=s[2];z=-1;}}}
  if(duel())for(const r of MP.remotes.values())if(r.alive&&r.s&&bodyHit(r.obj,r.s.b,o,dir,dist)){dist=BH.t;z=BH.z;dr=so=null;pr=r;}
  const end=_e.copy(o).addScaledVector(dir,dist),dmg=wDmg(w,dist+gone)*k;
  const through=(skip,left)=>hitscan(w,end.clone().addScaledVector(dir,skip),dir.clone(),k*left,pen-1,gone+dist+skip);
  if(pr||so){const u=pr||so,D=dmg*(z<0?sm:w.melee&&(z||duel())?1:ZK[z]);if(pr)bloodSpray(end,dir,9);else hitFx(so,end,dir);markHit(z===0);
    if(z===0&&w.pellets>1){let q=pelH.find(q=>q.u===u);if(!q)pelH.push(q={u,n:0,dmg:0,d:dist+gone,dir:dir.clone(),end:end.clone()});q.n++;q.dmg+=D;}
    else dealBody(u,D,dir,z?0:w.melee?1:dist+gone<=w.hs?2:3,end);
    if(so&&pen>1&&!so.K.metal)return through(.8,.7);}
  else if(dr){sparks(end,7,3.5);fire.add(end.x,end.y,end.z,0,0,0,.08,.5,.2,6,4,2,1);markHit(false);dealDrone(dr,dmg,dir);}
  else if(hit){
    const obj=hit.object;_t2.copy(hit.face.normal).transformDirection(obj.matrixWorld);
    const sf=obj.userData.surface;
    if(obj.userData.barrel){sparks(end,6,3,_t2);dealBarrel(obj.userData.barrel,dmg);}
    else impactFx(end,_t2,sf,!w.melee);
    if(!w.melee)wkShot(obj,end,dmg);
    SND.impact(dist,sf);
    const c=obj.userData.collider; // wooden crates: the bullet comes out weaker on the other side
    if(pen>0&&sf==='wood'&&c&&!w.melee){let t=9;for(const a of ['x','y','z'])if(Math.abs(dir[a])>1e-4)t=Math.min(t,((dir[a]>0?c.max[a]:c.min[a])-end[a])/dir[a]);if(t>0&&t<1.7)return through(t+.03,.6);}
  }
  return end;
}
function ejectShell(w,n=0){
  const s=shells[shellI++%shells.length],big=w.key==='shotgun',sc=w.sc||1;s.m.geometry=big?s.g2:s.g1;s.m.material=big?M.shellRed:M.brass;s.m.scale.set(big?1:Math.sqrt(sc),big?1:Math.sqrt(sc),big?1:sc);
  camera.getWorldDirection(_t1);_t2.crossVectors(_t1,camera.up).normalize();if(SET.lefty)_t2.negate();
  s.m.position.copy(camera.position).addScaledVector(_t1,.40+n*.01).addScaledVector(_t2,n?.03:lerp(.17,.05,adsT)).y-=lerp(.13,.06,adsT);
  if(VR.on&&VR.ctl){aimRay(s.m.position,_t1);_t2.crossVectors(_t1,camera.up).normalize();if(SET.lefty)_t2.negate();s.m.scale.multiplyScalar(w.vrs||.8);s.m.position.addScaledVector(_t1,.02+n*.01).addScaledVector(_t2,.03);} // out of the weapon in the hand
  s.v.copy(_t2).multiplyScalar(n?rand(-.6,.2):rand(1.8,3)).addScaledVector(_t1,rand(-.6,.4)).add(player.vel);s.v.y+=n?rand(-.6,.2):rand(1.6,2.6);
  s.w.set(rand(-20,20),rand(-20,20),rand(-20,20));s.t=0;s.b=0;s.m.visible=true;
}
function startReload(w){if(w.reloading||w.ammo>=w.mag||w.reserve<=0||switchTo>=0||w.pumpT<.7||w.melee)return;w.reloading=true;w.rt=0;w.rs=0;w.bq=0;w.dry=w.ammo===0;w.first=true;}
function switchWeapon(slot){const i=inv[slot];if(i===undefined||i<0||i===curW||switchTo>=0)return;switchTo=i;W[curW].reloading=false;W[curW].bq=0;}

/* ---------------------------------------------------------------- reload animations
   keys [time 0..1, value]: hand = support hand from its place to the magazine, drop = magazine pulled out, rack = hand on the charging handle, pull = handle pulled.
   ev = sounds and small bumps. Tactical (a round still in the chamber) is shorter and has no charging handle. */
const kf=(t,k)=>{for(let i=0;i<k.length-1;i++)if(t<k[i+1][0])return t<=k[i][0]?k[i][1]:lerp(k[i][1],k[i+1][1],smooth(k[i][0],k[i+1][0],t));return k[k.length-1][1];};
const NOKEY=[[0,0]];
const RLA={
  tac:{hand:[[0,0],[.15,1],[.70,1],[.92,0]],drop:[[.18,0],[.34,1],[.48,1],[.66,0]],rack:NOKEY,pull:NOKEY,ev:[[.17,'out'],[.64,'in'],[.72,'tap']]},
  dry:{hand:[[0,0],[.12,1],[.54,1],[.66,0]],drop:[[.14,0],[.26,1],[.36,1],[.50,0]],rack:[[.58,0],[.70,1],[.86,1],[.98,0]],pull:[[.72,0],[.80,1],[.85,0]],ev:[[.13,'out'],[.49,'in'],[.55,'tap'],[.74,'rack']]},
  box:{hand:[[.14,0],[.24,1],[.60,1],[.70,0]],drop:[[.26,0],[.37,1],[.45,1],[.58,0]],rack:[[0,0],[.07,1],[.13,1],[.20,0],[.62,0],[.70,1],[.92,1],[1,0]],pull:[[.82,0],[.88,1],[.91,0]],cover:[[.05,0],[.14,1],[.70,1],[.77,0]],ev:[[.07,'cover'],[.26,'out'],[.57,'in'],[.75,'cover'],[.84,'rack']]},
  cyl:{open:[[.05,0],[.15,1],[.76,1],[.84,0]],up:[[.10,0],[.20,1],[.34,1],[.46,0]],hand:[[.04,0],[.12,1],[.30,1],[.40,2],[.52,2],[.60,1],[.68,1],[.86,0]],ev:[[.08,'cyl'],[.25,'cases'],[.58,'in'],[.80,'cyl']]},
  brk:{hand:[[.04,0],[.12,0],[.26,1],[.36,2],[.46,2],[.60,1],[.70,1],[.80,0]],cover:[[.06,0],[.18,1],[.76,1],[.88,0]],ev:[[.08,'cyl'],[.20,'cases'],[.62,'in'],[.84,'cover']]},
  xb:{hand:[[.04,0],[.16,0],[.60,0],[.74,1],[.86,1],[.98,0]],drop:NOKEY,rack:[[.02,0],[.14,1],[.46,1],[.58,0]],pull:[[.14,0],[.42,1],[.50,0]],ev:[[.15,'boltB'],[.42,'boltF'],[.80,'tap']]},
  rkt:{hand:[[.02,0],[.22,2],[.36,2],[.48,1],[.72,1],[.94,0]],rk:[[.44,1],[.70,0]],ev:[[.40,'pick'],[.68,'in'],[.74,'tap']]},
};
const DROPV=new V3(-.15,-.40,.03);let rlT=0,bumpK=0,boltK=0,handR=0;const _lh=new V3();
function reloadEv(w,e){
  if(e==='out')SND.gun('out');else if(e==='in'){SND.gun('in');bumpK=1;}else if(e==='tap'){SND.gun('tap');bumpK=.5;}else if(e==='rack'){SND.gun('rack');bumpK=.4;if(w.bolt){w.pumpT=.1;w.pumpS=9;}}
  else if(e==='cover'){SND.gun('cover');bumpK=.4;}else if(e==='cyl')SND.gun('cyl');else if(e==='pick')SND.gun('tap');
  else if(e==='cases'){SND.gun('cases');for(let i=0;i<w.mag-w.ammo;i++)ejectShell(w,i+1);}
  if(VR.on)vrPulse(VR.ctl,.3,25);
}
function updateReload(w,dt){
  const sp=dt/w.reload*(player.adrenT>0?1.5:1)*MOD.reload;_lh.set(0,0,0);const dv=w.dropV||DROPV;let drop=0,pull=0,cover=0,open=0,up=0;w.rkOff=0;w.loadS=false;
  if(w.reloading){
    if(w.rl==='shell'){ // one shell at a time; firing interrupts it
      if(w.first){w.rt+=sp*1.4;if(w.rt>=1){w.first=false;w.rt=0;w.rs=0;}}
      else{w.rt+=sp;if(w.rs===0&&w.rt>.55){w.rs=1;SND.gun('shell');bumpK=.45;w.ammo++;w.reserve--;if(VR.on)vrPulse(VR.ctl,.3,25);}
        if(w.rt>=1){w.rt=0;w.rs=0;if(w.ammo>=w.mag||w.reserve<=0){w.reloading=false;if(w.dry){w.pumpT=.12;w.pumpS=0;w.noEj=true;}}}}
      const t=w.first?0:w.rt,q=kf(t,[[0,1],[.50,0],[.66,.06],[1,1]]);w.loadS=w.first||t<.56;_lh.set(w.magP[0]-.07*q,w.magP[1]-.20*q,-(w.magP[2]-.05*q));if(w.first)_lh.multiplyScalar(smooth(0,1,w.rt));
    }else{
      const A=w.rl==='mag'?(w.dry?RLA.dry:RLA.tac):RLA[w.rl]||RLA.tac;
      w.rt+=sp/(A===RLA.tac?.78:1);const t=w.rt;
      while(w.rs<A.ev.length&&t>A.ev[w.rs][0])reloadEv(w,A.ev[w.rs++][1]);
      const h=kf(t,A.hand);
      if(A.drop){drop=kf(t,A.drop);pull=kf(t,A.pull);const r=kf(t,A.rack),c=w.chP||w.magP;if(A.cover)cover=kf(t,A.cover);
        if(w.magP)_lh.set(w.magP[0]*h+c[0]*r+dv.x*drop,w.magP[1]*h+c[1]*r+dv.y*drop,-w.magP[2]*h-c[2]*r+dv.z*drop+pull*.07);}
      else if(w.rl==='brk'){cover=kf(t,A.cover);const a=Math.min(1,h),b=Math.max(0,h-1);_lh.set(w.magP[0]*a-.10*b,w.magP[1]*a-.30*b,-w.magP[2]*a+.05*b);w.loader.visible=t>.40&&t<.62;}
      else if(w.cyl){open=kf(t,A.open);up=kf(t,A.up);const a=Math.min(1,h),b=Math.max(0,h-1);_lh.set(w.magP[0]*a-.10*b,w.magP[1]*a-.34*b,-w.magP[2]*a+.05*b);w.loader.visible=t>.40&&t<.60;}
      else if(w.rocket){const a=Math.min(1,h),b=Math.max(0,h-1),o=kf(t,A.rk);w.rkOff=o;_lh.set(w.magP[0]*a-.06*b-.03*o,w.magP[1]*a-.42*b-.05*o,-w.magP[2]*a-.30*o*(1-b));}
      if(t>=1){const n=Math.min(w.mag-w.ammo,w.reserve);w.ammo+=n;w.reserve-=n;w.reloading=false;}
    }
  }
  rlT=damp(rlT,w.reloading&&(w.rl==='shell'||w.rt<.86)?1:0,9,dt);bumpK=damp(bumpK,0,11,dt);
  // moving parts
  if(w.lh){const k=1-Math.exp(-34*dt);w.lh.position.lerp(_lh,k);}
  if(w.magM){const p=w.magM.userData.p0;w.magM.position.set(p.x+dv.x*drop,p.y+dv.y*drop,p.z+dv.z*drop);if(w.belt)w.belt.visible=w.ammo>0||w.rt>.5;}
  if(w.cover)w.cover.rotation.x=cover*(w.covA||1.15);
  if(w.covA&&!w.reloading)w.loader.visible=false;
  if(w.arrow){const l=w.ammo>0,r=w.reloading?w.rt:0;w.strA.visible=l||r>.42;w.strB.visible=!w.strA.visible;w.arrow.visible=l||r>.80;} // crossbow: string, bolt
  if(w.drum)w.drum.rotation.z=damp(w.drum.rotation.z,w.drumA||0,16,dt);
  if(w.crane){w.crane.rotation.z=open*1.45;w.cyl.rotation.z=damp(w.cyl.rotation.z,(w.shotN+(w.reloading?0:0))*-1.0472,18,dt);w.hamK=damp(w.hamK,0,9,dt);w.hammer.rotation.x=-w.hamK*.75;if(!w.reloading)w.loader.visible=false;}
  if(w.shell)w.shell.visible=w.loadS&&w.reloading;
  if(w.rocket){w.rocket.visible=w.ammo>0||(w.reloading&&w.rt>.47);w.rocket.position.z=-w.rkOff*.30;w.rocket.position.x=-w.rkOff*.03;w.rocket.position.y=.030-w.rkOff*.05;}
  if(w.slide){w.slideK=damp(w.slideK,0,28,dt);const back=(w.ammo===0&&!(w.reloading&&w.rt>.78))?1:0;w.slide.position.z=Math.max(w.slideK*.044,back*.036);}
  return {pull,up};
}
function updateWeapon(dt){
  if(switchTo>=0){switchT+=dt/.16*MOD.switch;if(switchT>=1){W[curW].g.visible=false;curW=switchTo;switchTo=-1;W[curW].g.visible=true;switchT=1;SND.gun('draw');hudWeapon();}}
  else if(switchT>0)switchT=Math.max(0,switchT-dt/.22);
  const w=W[curW],P=player;
  adsT=damp(adsT,P.wantAds?1:0,15*MOD.ads*w.adsK,dt);if(P.wantAds&&adsT>.995)adsT=1;sprintT=damp(sprintT,P.sprinting?1:0,9,dt);
  // fire
  for(const i of inv)if(i>=0&&i!==curW&&W[i].cool>0)W[i].cool-=dt; // also what is not in the hand (quick grenade)
  w.cool-=dt;mouse.buf-=dt;w.idle=(w.idle||0)+dt;if(w.idle>.32&&!w.cyl)w.shotN=0;
  const ready=w.cool<=0&&switchTo<0&&switchT<.3&&sprintT<.5;
  if(w.reloading&&w.rl==='shell'&&!w.first&&w.ammo>0&&mouse.buf>0)w.reloading=false; // the pump gun can stop reloading to fire
  let want=w.bq>0||(w.auto?mouse.l:mouse.buf>0);
  if(w.spinUp){ // rotary: the barrels must be at speed; aiming keeps them turning
    const on=(mouse.l||P.wantAds)&&switchTo<0&&!w.reloading&&(w.ammo>0||w.reserve>0),s0=w.spin||0;w.spin=clamp(s0+dt*(on?1:-1.4)/w.spinUp,0,1);if(on&&((s0*5)|0)!==((w.spin*5)|0))SND.click(.12+w.spin*.1,1400+w.spin*900);
    w.barrels.rotation.z-=w.spin*w.spin*dt*30;want=want&&w.spin>=1;}
  if(want&&ready&&!w.reloading){
    if(w.ammo>0){if(w.burst&&!w.bq)w.bq=w.burst;shoot(w);if(w.bq){w.bq--;if(!w.bq||!w.ammo){w.bq=0;w.cool=w.gap;}}}
    else{w.bq=0;SND.gun('dry');w.cool=.3;mouse.buf=0;startReload(w);}}
  if(w.ammo===0&&!w.reloading&&w.cool<=0)startReload(w);
  const {pull,up}=updateReload(w,dt);
  // pump and bolt: worked by hand after every shot
  let bRot=0,bBack=0,hold=0;
  if(w.pump||w.bolt){w.pumpT+=dt*(P.adrenT>0?1.3:1);const T=w.pumpT;
    if(w.pump){w.pump.position.z=kf(T,[[.18,0],[.34,.085],[.42,.085],[.56,0]]);if(w.lh&&!w.reloading)w.lh.position.z+=w.pump.position.z*.5;}
    else{bRot=kf(T,[[.20,0],[.32,1],[.72,1],[.84,0]]);bBack=kf(T,[[.32,0],[.48,1],[.54,1],[.70,0]]);hold=kf(T,[[.08,0],[.22,1],[.82,1],[.98,0]]);w.bolt.rotation.z=bRot*1.05;w.bolt.position.z=-.030+bBack*.105;}
    if(w.pumpS===0&&T>.20){w.pumpS=1;SND.gun(w.pump?'pumpB':'boltB');}
    if(w.pumpS===1&&T>.38){w.pumpS=2;if(!w.noEj)ejectShell(w);w.noEj=false;}
    if(w.pumpS===2&&T>(w.pump?.44:.56)){w.pumpS=3;SND.gun(w.pump?'pumpF':'boltF');}}
  handR=damp(handR,hold,30,dt);if(w.bolP)w.rh.position.set(w.bolP[0]*handR,w.bolP[1]*handR,-w.bolP[2]*handR+bBack*.10);
  // pose
  spreadBloom=damp(spreadBloom,0,6,dt);kickZ=damp(kickZ,0,14,dt);kickR=damp(kickR,0,13,dt);kickY=damp(kickY,0,12,dt);
  const hs=Math.hypot(P.vel.x,P.vel.z),mv=Math.min(1,hs/4.5);
  curSpread=lerp(w.spread*MOD.spread,w.adsSpread,adsT)+spreadBloom*(1-adsT*.5)+mv*.014*(1-adsT*.8)*(w.spd>1?.7:1)+(P.onGround?0:.03)-(P.crouchT*.0015);if(curSpread<0)curSpread=0;
  swayX=damp(swayX,clamp(-mouse.dx*.0009,-.05,.05),9,dt);swayY=damp(swayY,clamp(-mouse.dy*.0009,-.05,.05),9,dt);mouse.dx=mouse.dy=0;
  const bob=mv*(1-adsT*.9)*(P.onGround?1:.2),g=w.g,k=1-adsT,small=w.cls==='pistola'||w.grenade||w.melee,arc=Math.sin(Math.PI*adsT)*.012,rk=k*.85+.15,sw=switchT*switchT,rl=rlT*(small?.75:1),run=sprintT*(1-rlT*.6);
  g.position.lerpVectors(w.hip,w.ads,adsT);
  g.position.x+=Math.cos(P.bobT)*.0075*bob-run*(small?.02:.075)+swayX*.25-rl*(w.rocket?.0:.055)+kickY*.25*rk;
  g.position.y+=-Math.abs(Math.sin(P.bobT))*.0095*bob-sw*.30-run*(small?.05:.035)+rl*(w.rl==='shell'?.045:w.rl==='rkt'?.0:.052)-bumpK*.012+swayY*.2-P.dip*.15+Math.sin(time*1.6)*.0016*k-arc+up*.05;
  g.position.z+=kickZ*(small?1.1:1)+P.crouchT*.01*k-run*.02+pull*.012;
  g.rotation.set(kickR*(small?.9:.55)*rk-sw*.9-run*(small?-.55:.20)+rl*(w.rl==='shell'?.10:.20)+bumpK*.05+swayY*.6+up*.55-hold*.05,
    w.hipRot*k+run*(small?.25:.72)+swayX*.8+rl*.16+kickY*.8*rk, -rl*(w.rl==='shell'?.62:w.rl==='box'?.10:w.rl==='rkt'?.12:.40)-swayX*.6+run*(small?.05:.16)+kickY*1.6*rk+hold*.10*k+Math.sin(P.bobT)*.006*bob);
  for(const x of W)if(x.lh)x.lh.visible=!VR.on; // in VR the weapon is held with one hand: no second arm under it
  if(!VR.on)vm.scale.x=SET.lefty?-VM_S:VM_S; // left-handed: the whole weapon is mirrored
  if(VR.on){vm.scale.setScalar(w.vrs||.8);g.position.set(0,-.03,.05+kickZ*.5);g.rotation.set(kickR*.6+rlT*.3,0,0);}
  if(w.melee){w.slashT=damp(w.slashT||0,0,8,dt);const s=w.slashT,q=Math.sin(Math.min(1,(1-s)*1.6)*Math.PI),D=w.slashD||1;g.position.x-=q*.10*D*(VR.on?0:1)+s*.03;g.position.z-=q*.16;g.position.y+=q*.05;g.rotation.x-=q*.35;g.rotation.y+=q*.75*D+s*.2;g.rotation.z+=q*1.1*D;}
  if(w.grenade){w.throwT=damp(w.throwT||0,0,7,dt);const s=w.throwT,q=Math.sin(Math.min(1,(1-s)*1.5)*Math.PI);if(s>.02){g.position.z-=q*.22;g.position.y+=q*.16-s*.05;g.rotation.x-=q*.9;}w.body.visible=w.ammo>0;if(w.reloading)g.position.y-=Math.sin(Math.PI*w.rt)*.2;}
  if(w.hideAds)for(const m of w.hideAds)m.visible=adsT<.4;
  shieldG.visible=!!w.shield&&(adsT>.02||player.shieldUp);
  if(w.shield&&!VR.on){const k=adsT;shieldG.position.set(lerp(-.16,0,k)+swayX*.25,lerp(-.48,0,k)-switchT*.5-sprintT*.15+swayY*.2,-.55);shieldG.rotation.set(0,lerp(.3,0,k),lerp(-.12,0,k));}
  // flash
  if(flashT>0){flashT-=dt;if(flashT<=0){mFlash.visible=false;muzzleLight.intensity=0;}}
  updateScope(w,dt);
}
/* ---------------------------------------------------------------- scope: full screen on PC and phone, never in VR (there the laser does the job) */
const scopeEl=document.createElement('div');scopeEl.id='scope';scopeEl.style.cssText='position:absolute;inset:0;display:none;pointer-events:none';
scopeEl.innerHTML='<div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 50%,rgba(20,50,80,0) 0,rgba(20,50,80,.05) 36vmin,rgba(4,8,14,.55) 43.5vmin,#000 45vmin)"></div>'+
  '<svg viewBox="-50 -50 100 100" style="position:absolute;left:50%;top:50%;width:92vmin;height:92vmin;transform:translate(-50%,-50%)"><circle r="48.6" fill="none" stroke="#000" stroke-width="1.4"/><circle r="47.6" fill="none" stroke="rgba(150,190,255,.20)" stroke-width=".35"/>'+
  '<g stroke="#050505" fill="none"><path stroke-width=".9" d="M-48 0H-17M48 0H17M0 48V17"/><path stroke-width=".16" d="M-17 0H-1.1M17 0H1.1M0 17V1.1M0 -48V-1.1"/>'+
  '<path stroke-width=".2" d="'+[4,8,12,16].map(i=>`M${i} -.9V.9M${-i} -.9V.9M-.9 ${i}H.9`).join('')+[4,8,12].map(i=>`M${-3+i*.12} ${i+2}H${3-i*.12}`).join('')+'"/></g><circle r=".34" fill="#ff3a22"/><circle r=".9" fill="none" stroke="rgba(255,70,40,.55)" stroke-width=".12"/>'+
  '<g fill="rgba(10,10,10,.85)" font-size="1.7" font-family="monospace"><text x="1.6" y="8.6">2</text><text x="1.6" y="16.6">4</text></g></svg>'+
  '<div style="position:absolute;left:50%;bottom:7vmin;transform:translateX(-50%);text-align:center;font-size:11px;font-weight:700;color:#ffd9a8"><span></span><div style="width:120px;height:3px;margin:5px auto 0;background:rgba(255,255,255,.18)"><div style="height:100%;background:#ffb866"></div></div></div>';
$('hud').prepend(scopeEl);
const scopeTxt=scopeEl.querySelector('span'),scopeBar=scopeEl.lastChild.lastChild.lastChild;let scopeOn=false,breath=3,winded=false;
const zoomK=()=>W[curW].adsFov<40?lerp(1,W[curW].adsFov/46,adsT):1; // the more an optic magnifies, the slower the view turns
function updateScope(w,dt){
  const on=!!w.scope&&!VR.on&&adsT>.8&&switchTo<0&&game.state==='playing';
  if(on!==scopeOn){scopeOn=on;scopeEl.style.display=on?'':'none';if(on){SND.gun('scope');scopeTxt.textContent=TOUCH?'':keyName(KB.sprint[0]||KB.sprint[1])+' · trattieni il respiro';scopeBar.parentNode.style.display=TOUCH?'none':'';}}
  if(!VR.on)w.g.visible=!on;
  if(!on){breath=Math.min(3,breath+dt*.8);return;}
  const P=player,mv=Math.min(1,Math.hypot(P.vel.x,P.vel.z)/2.5),hold=!TOUCH&&down('sprint')&&!winded; // on the phone the hand is steadier: there is no key for the breath
  if(hold){breath-=dt;if(breath<=0){breath=0;winded=true;}}else{breath=Math.min(3,breath+dt*.6);if(breath>1.2)winded=false;}
  const a=.0040*(hold?.07:winded?1.7:1)*(1-P.crouchT*.45)*(1+mv*1.8)*(TOUCH?.4:1);
  P.yaw+=a*(.8*Math.cos(time*.8)+1.0*Math.cos(time*1.9+1))*dt;P.pitch=clamp(P.pitch+a*(1.1*Math.cos(time*1.25+2)+.8*Math.cos(time*2.3))*dt,-1.5,1.5);
  scopeBar.style.width=breath/3*100+'%';scopeBar.style.background=winded?'#ff4a3a':'#ffb866';
}
