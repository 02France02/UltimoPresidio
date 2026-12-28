/* ================================================================== SHOOTING */
const ray=new THREE.Raycaster(),_o=new V3(),_d=new V3(),_r=new V3(),_u=new V3(),_e=new V3(),_n=new V3(),_m=new V3(),_t1=new V3(),_t2=new V3(),_t3=new V3();
function muzzleWorld(w,out){w.g.updateMatrixWorld(true);w.muzzle.getWorldPosition(out);if(VR.on)return out;camera.getWorldPosition(_t1);return out.sub(_t1).divideScalar(VM_S).add(_t1);}
function dropGrenades(){ // out of grenades: the slot goes away and another weapon comes up
  const s=inv.indexOf(IDX.gren);if(s<0)return;inv[s]=-1;
  if(curW===IDX.gren){const o=inv.findIndex(i=>i>=0);switchTo=inv[o>=0?o:0];W[curW].reloading=false;}
  hudWeapon();
}
function shoot(w){
  if(w.melee){w.cool=60/w.rpm;mouse.buf=0;w.slashT=1;SND.knife();aimRay(_o,_d);hitscan(w,_o,_d);return;}
  if(w.grenade){w.ammo--;w.cool=.9;mouse.buf=0;throwGrenade();if(w.ammo+w.reserve<=0)dropGrenades();return;}
  w.ammo--;w.cool=60/w.rpm/(1+.35*(player.adrenT>0?1:0));mouse.buf=0;
  const ads=adsT;
  kickZ+=w.kick*1.6;kickR+=w.kick*2.2;player.recP+=w.kick*(1-ads*.35)*MOD.recoil;player.recY+=(Math.random()-.5)*w.kick*.7*MOD.recoil;
  spreadBloom=Math.min(.03,spreadBloom+w.bloom);
  w.flash.visible=true;w.flash.rotation.z=Math.random()*6.28;w.flash.scale.setScalar(rand(.75,1.2));flashT=.045;
  muzzleWorld(w,_m);aimRay(_o,_d);muzzleLight.position.copy(_m).addScaledVector(_d,1.6);muzzleLight.intensity=w.key==='shotgun'?40:22;
  SND[w.key]();if(VR.on)vrPulse(VR.ctl,w.key==='shotgun'?1:.5,w.key==='shotgun'?90:35);
  if(w.key==='shotgun'){w.pumpT=0;w.pumpS=0;}else ejectShell(w);
  if(w.key==='pistol')w.slideK=1;
  aimRay(_o,_d);
  _r.crossVectors(_d,camera.up).normalize();_u.crossVectors(_r,_d);
  for(let i=0;i<w.pellets;i++){
    const a=Math.random()*6.283,rr=Math.sqrt(Math.random())*curSpread;
    _n.copy(_d).addScaledVector(_r,Math.cos(a)*rr).addScaledVector(_u,Math.sin(a)*rr).normalize();
    const end=hitscan(w,_o,_n);
    if(w.pellets===1||i%2===0){addTracer(_m,end);mpTracer(_m,end);}
  }
  for(let i=0;i<3;i++){const v=rsphere(.4);smoke.add(_m.x,_m.y,_m.z,v.x+_d.x*2,v.y+.4,v.z+_d.z*2,rand(.3,.6),.05,.35,.5,.5,.5,.22,0,3);}
}
const wDmg=w=>w.dmg*MOD.dmg*(w.melee?MOD.melee:1);
function hitscan(w,o,dir){
  ray.set(o,dir);ray.far=w.range;
  const hits=ray.intersectObjects(solids,false);
  let dist=hits.length?hits[0].distance:w.range,hit=hits[0]||null,dr=null;
  for(const d of drones){if(!d.alive)continue;const p=d.obj.position,ox=p.x-o.x,oy=p.y-o.y,oz=p.z-o.z,tca=ox*dir.x+oy*dir.y+oz*dir.z;if(tca<0)continue;
    const d2=ox*ox+oy*oy+oz*oz-tca*tca,rr=d.r*d.r;if(d2>rr)continue;const t=tca-Math.sqrt(rr-d2);if(t<dist){dist=t;dr=d;}}
  let so=null,sm=1,pr=null,pm=1;
  for(const n of npcs){if(!n.alive||n.team==='a')continue;const bp=n.obj.position;
    for(const s of n.K.hit){const ox=bp.x-o.x,oy=bp.y+s[0]-o.y,oz=bp.z-o.z,tca=ox*dir.x+oy*dir.y+oz*dir.z;if(tca<0)continue;
      const d2=ox*ox+oy*oy+oz*oz-tca*tca,rr=s[1]*s[1];if(d2>rr)continue;const tt=tca-Math.sqrt(rr-d2);if(tt<dist){dist=tt;dr=null;so=n;sm=s[2];}}}
  if(duel())for(const r of MP.remotes.values()){if(!r.alive)continue;const sc=lerp(1,.72,r.crouch);
    for(const s of SOLD_HIT){const ox=r.pos.x-o.x,oy=r.pos.y+s[0]*sc-o.y,oz=r.pos.z-o.z,tca=ox*dir.x+oy*dir.y+oz*dir.z;if(tca<0)continue;
      const d2=ox*ox+oy*oy+oz*oz-tca*tca,rr=s[1]*s[1];if(d2>rr)continue;const tt=tca-Math.sqrt(rr-d2);if(tt<dist){dist=tt;dr=null;so=null;pr=r;pm=s[2];}}}
  const end=_e.copy(o).addScaledVector(dir,dist);
  if(pr){bloodSpray(end,dir,9);game.hitT=1;game.hitKill=false;SND.hit();dealPlayer(pr,wDmg(w)*pm,end);}
  else if(so){bloodSpray(end,dir,9);if(Math.random()<.5)addBlood(so.obj.position.x+rand(-.5,.5),so.obj.position.z+rand(-.5,.5),rand(.4,.9));
    game.hitT=1;game.hitKill=false;SND.hit();dealSoldier(so,wDmg(w)*sm,dir,sm>=2);}
  else if(dr){sparks(end,7,3.5);fire.add(end.x,end.y,end.z,0,0,0,.08,.5,.2,6,4,2,1);game.hitT=1;game.hitKill=false;SND.hit();dealDrone(dr,wDmg(w),dir);}
  else if(hit){
    const obj=hit.object;_t2.copy(hit.face.normal).transformDirection(obj.matrixWorld);
    const sf=obj.userData.surface;
    if(obj.userData.barrel){sparks(end,6,3,_t2);dealBarrel(obj.userData.barrel,wDmg(w));}
    else{if(!w.melee)addDecal(end,_t2,sf==='metal'?.09:.13);
      if(sf==='metal'){sparks(end,6,3,_t2);fire.add(end.x,end.y,end.z,0,0,0,.06,.35,.1,6,4,2,1);}
      else if(sf==='wood'){dust(end,_t2,.45,.33,.2,4);}
      else{dust(end,_t2,.5,.47,.43,5);if(Math.random()<.4)sparks(end,2,2,_t2);}}
    SND.impact(dist);
  }
  return end;
}
function ejectShell(w){if(VR.on)return;
  const s=shells[shellI++%shells.length];const big=w.key==='shotgun';s.m.geometry=big?s.g2:s.g1;s.m.material=big?M.shellRed:M.brass;
  camera.getWorldDirection(_t1);_t2.crossVectors(_t1,camera.up).normalize();
  s.m.position.copy(camera.position).addScaledVector(_t1,.42).addScaledVector(_t2,lerp(.2,.06,adsT)).y-=lerp(.16,.07,adsT);
  s.v.copy(_t2).multiplyScalar(rand(2,3.2)).addScaledVector(_t1,rand(-.6,.4)).add(player.vel);s.v.y+=rand(1.6,2.6);
  s.w.set(rand(-20,20),rand(-20,20),rand(-20,20));s.t=0;s.b=0;s.m.visible=true;
}
function startReload(w){if(w.reloading||w.ammo>=w.mag||w.reserve<=0||switchTo>=0)return;w.reloading=true;w.rt=0;w.rs=0;}
function switchWeapon(slot){const i=inv[slot];if(i===undefined||i<0||i===curW||switchTo>=0)return;switchTo=i;W[curW].reloading=false;}
function updateWeapon(dt){
  if(switchTo>=0){switchT+=dt/.16*MOD.switch;if(switchT>=1){W[curW].g.visible=false;curW=switchTo;switchTo=-1;W[curW].g.visible=true;switchT=1;SND.click(.25,1800);hudWeapon();}}
  else if(switchT>0)switchT=Math.max(0,switchT-dt/.2);
  const w=W[curW],P=player;
  adsT=damp(adsT,P.wantAds?1:0,15*MOD.ads,dt);sprintT=damp(sprintT,P.sprinting?1:0,9,dt);
  // fire
  w.cool-=dt;mouse.buf-=dt;
  const want=w.auto?mouse.l:mouse.buf>0;
  if(want&&w.cool<=0&&!w.reloading&&switchTo<0&&switchT<.3&&sprintT<.5){
    if(w.ammo>0)shoot(w);else{SND.click(.3,2400);w.cool=.3;mouse.buf=0;startReload(w);}}
  if(w.ammo===0&&!w.reloading&&w.cool<=0)startReload(w);
  // reload
  let rl=0,magDrop=0;
  if(w.reloading){w.rt+=dt/w.reload*(P.adrenT>0?1.5:1)*MOD.reload;const t=w.rt;rl=Math.sin(Math.PI*clamp(t,0,1));
    magDrop=t<.18?0:t<.32?(t-.18)/.14:t<.5?1:t<.66?1-(t-.5)/.16:0;
    if(w.rs===0&&t>.18){w.rs=1;SND.click(.35,1500);}
    if(w.rs===1&&t>.62){w.rs=2;SND.click(.4,1900);sNoise(.05,{f0:700,gain:.25});}
    if(w.rs===2&&t>.86){w.rs=3;SND.click(.4,3200);SND.click(.3,2400,.07);}
    if(t>=1){const n=Math.min(w.mag-w.ammo,w.reserve);w.ammo+=n;w.reserve-=n;w.reloading=false;}}
  if(w.magM)w.magM.position.y=w.magM.userData.y0-magDrop*.28;
  // shotgun pump
  if(w.pump){w.pumpT+=dt;const p=clamp((w.pumpT-.2)/.42,0,1);let pz=Math.sin(Math.PI*p)*.08;
    if(w.reloading)pz=Math.max(pz,Math.abs(Math.sin(w.rt*Math.PI*4))*.05*magDropFlag(w.rt));
    w.pump.position.z=pz;
    if(w.pumpS===0&&w.pumpT>.22){w.pumpS=1;SND.click(.45,1100);sNoise(.07,{f0:900,f1:400,gain:.3});}
    if(w.pumpS===1&&w.pumpT>.4){w.pumpS=2;ejectShell(w);SND.click(.45,1500);sNoise(.06,{f0:1200,f1:600,gain:.3});}}
  if(w.slide){w.slideK=damp(w.slideK,0,28,dt);w.slide.position.z=w.slideK*.04+(w.ammo===0?.03:0);}
  // pose
  spreadBloom=damp(spreadBloom,0,6,dt);kickZ=damp(kickZ,0,14,dt);kickR=damp(kickR,0,13,dt);
  const hs=Math.hypot(P.vel.x,P.vel.z),mv=Math.min(1,hs/4.5);
  curSpread=lerp(w.spread*MOD.spread,w.adsSpread,adsT)+spreadBloom*(1-adsT*.5)+mv*.014*(1-adsT*.8)+(P.onGround?0:.03)-(P.crouchT*.0015);
  swayX=damp(swayX,clamp(-mouse.dx*.0009,-.05,.05),9,dt);swayY=damp(swayY,clamp(-mouse.dy*.0009,-.05,.05),9,dt);mouse.dx=mouse.dy=0;
  const bob=mv*(1-adsT*.88)*(P.onGround?1:.2),g=w.g,k=1-adsT;
  g.position.lerpVectors(w.hip,w.ads,adsT);
  g.position.x+=Math.cos(P.bobT)*.007*bob-sprintT*.05+swayX*.25;
  g.position.y+=-Math.abs(Math.sin(P.bobT))*.009*bob-switchT*.28-sprintT*.03-rl*.07+swayY*.2-P.dip*.15+Math.sin(time*1.6)*.0015*k;
  g.position.z+=kickZ+P.crouchT*.01*k;
  g.rotation.set(kickR*.6-switchT*.9-sprintT*.22+rl*.42+swayY*.6, w.hipRot*k+sprintT*.55+swayX*.8+rl*.15, rl*.5+swayX*-.6);
  for(const x of W)if(x.lh)x.lh.visible=!VR.on; // in VR the weapon is held with one hand: no second arm under it
  if(VR.on){vm.scale.setScalar(w.vrs||.8);g.position.set(0,-.03,.05+kickZ*.5);g.rotation.set(kickR*.6+rl*.4,0,0);}
  if(w.melee){w.slashT=damp(w.slashT||0,0,9,dt);g.position.z-=w.slashT*.12;g.position.x-=w.slashT*.1;g.rotation.x-=w.slashT*.9;g.rotation.z+=w.slashT;}
  if(w.hideAds)for(const m of w.hideAds)m.visible=adsT<.55;
  shieldG.visible=!!w.shield&&(adsT>.02||player.shieldUp);
  if(w.shield&&!VR.on){const k=adsT;shieldG.position.set(lerp(-.16,0,k)+swayX*.25,lerp(-.48,0,k)-switchT*.5-sprintT*.15+swayY*.2,-.55);shieldG.rotation.set(0,lerp(.3,0,k),lerp(-.12,0,k));}
  // flash
  if(flashT>0){flashT-=dt;if(flashT<=0){w.flash.visible=false;muzzleLight.intensity=0;}}
  W.forEach(x=>{if(x!==w)x.flash.visible=false;});
}
function magDropFlag(t){return t>.15&&t<.85?1:0;}

