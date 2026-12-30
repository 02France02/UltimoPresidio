/* ================================================================== PLAYER */
const keys={},mouse={l:false,r:false,buf:0,dx:0,dy:0};
const player={pos:new V3(0,0,42),vel:new V3(),yaw:0,pitch:0,hp:100,maxHp:100,shield:0,armor:0,adrenT:0,adrK:0,shieldUp:false,rsHp:200,rsT:3,rsBroken:false,slideT:0,slideCd:0,cPrev:false,sdx:0,sdz:0,lastHurt:9,invT:0,respawnT:0,onGround:true,crouchT:0,recP:0,recY:0,shake:0,bobT:0,dip:0,alive:true,stepT:0,deadT:0};
let sens=1;
// Modifiers given by class, perks and abilities (multipliers unless noted). resetMod() puts them back; applyClass() (66-profile.js) sets them.
const MOD={};
function resetMod(){Object.assign(MOD,{hp:100,regen:1,speed:1,reload:1,dmg:1,melee:1,recoil:1,spread:1,ads:1,switch:1,resist:0,blast:1,ammo:1,cool:1,cut:0,sh:0,rg:0});} // cut, sh, rg: body armour (65-vests.js); hp: max health; resist: share of damage ignored; blast: explosion damage taken
resetMod();
const ARM=[0,.15,.3,.45],ARM_NAME=['','Piastre leggere','Piastre rinforzate','Piastre complete'],ADR_T=12,shieldMax=()=>50+25*player.armor+MOD.sh,armCut=()=>1-(1-ARM[player.armor])*(1-MOD.cut),RS_MAX=200,RS_REGEN=40;
const chest=new V3();
// configurable keys: two slots per action
const ACTIONS=[['forward','Avanti'],['back','Indietro'],['left','Sinistra'],['right','Destra'],['sprint','Trattieni il respiro (mirino)'],['crouch','Accovacciati'],['jump','Salto'],['reload','Ricarica'],['w1','Slot 1'],['w2','Slot 2'],['w3','Slot 3'],['w4','Slot 4'],['take','Prendi / scambia arma'],['skill','Abilità'],['gren','Granata rapida']];
const KB_DEF={forward:['KeyW',''],back:['KeyS',''],left:['KeyA',''],right:['KeyD',''],sprint:['KeyQ',''],crouch:['ShiftLeft','KeyC'],jump:['Space',''],reload:['KeyR',''],w1:['Digit1',''],w2:['Digit2',''],w3:['Digit3',''],w4:['Digit4',''],take:['KeyT',''],skill:['KeyF',''],gren:['KeyG','']};
const KB_LEFT={forward:['KeyI',''],back:['KeyK',''],left:['KeyJ',''],right:['KeyL',''],sprint:['KeyO',''],crouch:['ShiftLeft','KeyN'],jump:['Space',''],reload:['KeyU',''],w1:['Digit7',''],w2:['Digit8',''],w3:['Digit9',''],w4:['Digit0',''],take:['KeyY',''],skill:['KeyH',''],gren:['KeyP','']}; // mouse in the left hand: the right one stays on I J K L
const KB=JSON.parse(JSON.stringify(KB_DEF));
try{const s=JSON.parse(localStorage.getItem('up_keys')||'null');if(s)for(const a in KB_DEF)if(Array.isArray(s[a])&&s[a].length===2&&s[a].every(c=>typeof c==='string'))KB[a]=s[a];
  if(s)for(const a in KB_DEF)if(!s[a])KB[a]=KB[a].map(c=>Object.values(s).flat().includes(c)?'':c);}catch(e){} // actions added after the keys were saved: the player's own keys win
const down=a=>KB[a].some(c=>c&&keys[c]);
// 1 when something travelling along (vx,vz) comes straight at the player's face, -1 from behind (shield only covers the front)
const faceDot=(vx,vz)=>(vx*Math.sin(player.yaw)+vz*Math.cos(player.yaw))/(Math.hypot(vx,vz)||1);
const _aim=new V3();
// ballistic shield: raised it covers 90% of the body in front (only the feet stay out); otherwise it sits on the back (shoulders to hips)
const SH_CONE=.26; // about +-75 degrees around the front / the back
function shieldBlock(vx,vz,y){
  const P=player;if(P.rsBroken||!hasShield())return false;
  const H=lerp(1.8,1.2,P.crouchT),fd=faceDot(vx,vz),rel=y-P.pos.y;
  return P.shieldUp?(fd>SH_CONE&&rel>H*.05):(fd<-SH_CONE&&rel>H*.2);
}
function shieldHit(dmg){const P=player;P.rsHp=Math.max(0,P.rsHp-dmg);P.rsT=0;if(P.rsHp<=0&&!P.rsBroken){P.rsBroken=true;SND.shield(true);feed('Scudo fuori uso');}}
// enemies aim where the shield is not: feet if it is raised in front, legs if it is on the back
// the target of the enemy AI: the nearest living player (always the local one in single player)
const TGT={pos:player.pos,chest:chest,vel:player.vel,yaw:0,shieldUp:false,rsBroken:false,hasShield:false,unit:null}; // unit: the drone / soldier aimed at, null for a player
const NOWHERE={pos:new V3(0,-99,0),chest:new V3(0,-98,0),vel:new V3()};
const lastSeen=new V3(),lastChest=new V3();
// nearest target for a unit at (x,z): enemies ('e') look for players and allied bots, allies ('a') for enemies. False if there is nobody in sight
function pickTarget(x,z,team='e'){
  let r=null,u=null,bd=1e9,hid=false;
  if(team==='e'){
    // cloaked players are seen only from very close: everybody else is preferred, and if nobody else is left the unit looks where it last saw one
    if(player.alive||!MP.on){bd=Math.hypot(player.pos.x-x,player.pos.z-z);hid=(!!player.cloak||TC.lost)&&bd>4;if(hid)bd+=60;else lastSeen.copy(player.pos);}
    if(MP.on)for(const q of MP.remotes.values())if(q.alive){let d=Math.hypot(q.pos.x-x,q.pos.z-z);const h=(time<q.cloakU||TC.lost)&&d>4;if(h)d+=60;else lastSeen.copy(q.pos);if(d<bd){bd=d;r=q;hid=h;}}
  }else for(const d of drones)if(d.alive){const p=d.obj.position,q=Math.hypot(p.x-x,p.z-z)+6;if(q<bd){bd=q;u=d;}}
  for(const n of npcs)if(n.alive&&n.team!==team){const p=n.obj.position,q=Math.hypot(p.x-x,p.z-z);if(q<bd){bd=q;u=n;r=null;hid=false;}}
  TGT.unit=u;TGT.shieldUp=TGT.rsBroken=TGT.hasShield=false;
  if(hid){TGT.pos=lastSeen;TGT.chest=lastChest.set(lastSeen.x,lastSeen.y+1.3,lastSeen.z);TGT.vel=NOWHERE.vel;return false;}
  if(u){TGT.pos=u.obj.position;TGT.vel=u.vel;TGT.yaw=u.yaw;TGT.chest=u.chest||(u.chest=new V3());const p=TGT.pos;TGT.chest.set(p.x,p.y+(u.D?0:1.2),p.z);}
  else if(r){TGT.pos=r.pos;TGT.chest=r.chest;TGT.vel=r.vel;TGT.yaw=r.yaw;TGT.shieldUp=r.shieldUp;TGT.rsBroken=r.rsBroken;TGT.hasShield=r.hasShield;}
  else if(team==='e'){TGT.pos=player.pos;TGT.chest=chest;TGT.vel=player.vel;TGT.yaw=player.yaw;TGT.shieldUp=player.shieldUp;TGT.rsBroken=player.rsBroken;TGT.hasShield=hasShield();}
  else{TGT.pos=NOWHERE.pos;TGT.chest=NOWHERE.chest;TGT.vel=NOWHERE.vel;return false;}
  return true;
}
const faceDotT=(vx,vz)=>(vx*Math.sin(TGT.yaw)+vz*Math.cos(TGT.yaw))/(Math.hypot(vx,vz)||1);
function aimAt(sx,sz){_aim.copy(TGT.chest);if(TGT.hasShield&&!TGT.rsBroken){const fd=faceDotT(TGT.pos.x-sx,TGT.pos.z-sz);if(TGT.shieldUp){if(fd>SH_CONE)_aim.y=TGT.pos.y+.05;}else if(fd<-SH_CONE)_aim.y=TGT.pos.y+.2;}return _aim;}

function movePlayer(dt){
  const P=player,pos=P.pos,H=lerp(1.8,1.2,P.crouchT),r=.4;
  pos.x+=P.vel.x*dt;pos.z+=P.vel.z*dt;
  for(const c of colliders){
    if(pos.y>=c.max.y-.32||pos.y+H<=c.min.y)continue;
    const nx=clamp(pos.x,c.min.x,c.max.x),nz=clamp(pos.z,c.min.z,c.max.z),dx=pos.x-nx,dz=pos.z-nz,d2=dx*dx+dz*dz;
    if(d2<r*r){if(d2>1e-8){const d=Math.sqrt(d2);pos.x=nx+dx/d*r;pos.z=nz+dz/d*r;}
      else{const a=pos.x-c.min.x,b=c.max.x-pos.x,e=pos.z-c.min.z,f=c.max.z-pos.z,m=Math.min(a,b,e,f);
        if(m===a)pos.x=c.min.x-r;else if(m===b)pos.x=c.max.x+r;else if(m===e)pos.z=c.min.z-r;else pos.z=c.max.z+r;}}
  }
  P.vel.y-=17*dt;const oldY=pos.y;pos.y+=P.vel.y*dt;
  let ground=0;const rr=r*.7;
  for(const c of colliders){if(pos.x>c.min.x-rr&&pos.x<c.max.x+rr&&pos.z>c.min.z-rr&&pos.z<c.max.z+rr&&oldY>=c.max.y-.33&&c.max.y>ground)ground=c.max.y;}
  if(pos.y<=ground){if(P.vel.y<-6){P.dip=Math.min(.25,-P.vel.y*.02);SND.land();}pos.y=ground;P.vel.y=0;P.onGround=true;}else P.onGround=false;
}
// Vault: jump while moving against something low (0.45-1.35 m). Over it if there is room behind, otherwise on top of it
function tryVault(vx,vz){
  const P=player,p=P.pos,l=Math.hypot(vx,vz);if(l<1)return false;const dx=vx/l,dz=vz/l;let top=0;
  for(const c of colliders){const h=c.max.y-p.y;if(h<.45||h>1.35||c.min.y>p.y+.5)continue;
    for(const k of [.55,.85])if(p.x+dx*k>c.min.x-.1&&p.x+dx*k<c.max.x+.1&&p.z+dz*k>c.min.z-.1&&p.z+dz*k<c.max.z+.1)top=Math.max(top,c.max.y);}
  if(!top)return false;
  let to=null;
  for(let d=.9;d<=2.4;d+=.15){const x=p.x+dx*d,z=p.z+dz*d;if(!roomAt(x,z,top))break; // something higher in the way
    if(roomAt(x,z,p.y)){to=[x,p.y,z];break;}}
  if(!to){const x=p.x+dx*1.15,z=p.z+dz*1.15;if(!roomAt(x,z,top)||groundAt(x,z,top+.1)<top-.05)return false;to=[x,top,z];}
  if(Math.abs(to[0])>MAP.b-.5||Math.abs(to[2])>MAP.b-.5)return false;
  P.vault={t:0,x:p.x,y:p.y,z:p.z,to,h:top+.12,dx,dz};P.slideT=0;SND.land();return true;
}
function vaultStep(dt){
  const P=player,v=P.vault,k=Math.min(1,v.t+=dt/.46),e=smooth(0,1,k),up=smooth(0,.5,k),dn=smooth(.55,1,k);
  P.pos.set(lerp(v.x,v.to[0],e),k<.5?lerp(v.y,v.h,up):lerp(v.h,v.to[1],dn),lerp(v.z,v.to[2],e));
  P.vel.set(v.dx*4.6,0,v.dz*4.6);P.dip=Math.max(P.dip,.1*Math.sin(k*Math.PI));P.onGround=false;
  if(k>=1){P.vault=null;P.onGround=true;SND.step();}
}
function updatePlayer(dt){
  const P=player;skillTick(dt);
  if(VR.on)vrInput(dt);
  const f=clamp((down('forward')?1:0)-(down('back')?1:0)+tj.y,-1,1),s=clamp((down('right')?1:0)-(down('left')?1:0)+tj.x,-1,1);
  const cNow=down('crouch')||tj.crouch;
  P.slideCd=Math.max(0,P.slideCd-dt);
  if(cNow&&!P.cPrev&&P.sprinting&&P.onGround&&P.slideT<=0&&P.slideCd<=0){ // slide: crouch while sprinting
    const l=Math.hypot(P.vel.x,P.vel.z)||1;P.sdx=P.vel.x/l;P.sdz=P.vel.z/l;P.slideT=.9;P.slideCd=1.3;SND.land();
    for(let i=0;i<5;i++)smoke.add(P.pos.x,P.pos.y+.1,P.pos.z,P.vel.x*.25+rand(-.6,.6),rand(.2,.7),P.vel.z*.25+rand(-.6,.6),rand(.5,.9),.2,.9,.5,.47,.43,.3,0,2);
    if(tj.crouch){tj.crouch=false;const b=document.getElementById('tb_crouch');if(b)b.classList.remove('on');}}
  P.cPrev=cNow;
  const sliding=P.slideT>0;if(sliding)P.slideT=Math.max(0,P.slideT-dt);
  const crouch=cNow||sliding;P.crouchT=damp(P.crouchT,crouch?1:0,12,dt);
  const isSh=!!W[curW].shield,wantAds=mouse.r&&switchTo<0&&(isSh||!W[curW].reloading); // in VR the grip aims (or raises the shield)
  P.calmT=wantAds||mouse.l||mouse.buf>0?.35:Math.max(0,(P.calmT||0)-dt); // the weapon stays up between one shot and the next
  const sprinting=(down('forward')||tj.sprint)&&f>0&&!crouch&&P.calmT<=0&&( // going forward you run by yourself; sideways and backwards you walk
    P.onGround||(P.sprinting&&!P.vault));
  P.sprinting=sprinting;P.wantAds=wantAds;P.shieldUp=isSh&&wantAds;
  P.rsT+=dt;if(P.rsT>=3&&P.rsHp<RS_MAX)P.rsHp=Math.min(RS_MAX,P.rsHp+RS_REGEN*dt); // regenerates after 3 s without being hit
  if(P.rsBroken&&P.rsHp>=RS_MAX*.25)P.rsBroken=false;
  if(P.adrenT>0){P.adrenT=Math.max(0,P.adrenT-dt);P.hp=Math.min(P.maxHp,P.hp+2*dt);}
  P.adrK=damp(P.adrK,P.adrenT>0?1:0,4,dt);
  P.lastHurt+=dt;if(MOD.rg&&P.lastHurt>4&&P.shield<MOD.sh)P.shield=Math.min(MOD.sh,P.shield+MOD.rg*dt);P.invT=Math.max(0,P.invT-dt);if(P.lastHurt>2&&P.hp<P.maxHp)P.hp=Math.min(P.maxHp,P.hp+8*MOD.regen*dt); // health comes back after 2 s without being hit
  const speed=(crouch?2.3:sprinting?7.0:wantAds?(P.shieldUp?2.3:2.8):4.5)*(1+.3*P.adrK)*MOD.speed*(W[curW].spd||1);
  const sy=Math.sin(P.yaw),cy=Math.cos(P.yaw);
  let wx=-sy*f+cy*s,wz=-cy*f-sy*s;const wl=Math.hypot(wx,wz);if(wl>0){const m=speed*Math.min(1,wl)/wl;wx*=m;wz*=m;}
  if(sliding){const q=P.slideT/.9,sp=2.5+8*q*q;wx=P.sdx*sp+wx*.25;wz=P.sdz*sp+wz*.25;}
  const k=P.onGround?(sliding?4:11):2;P.vel.x=damp(P.vel.x,wx,k,dt);P.vel.z=damp(P.vel.z,wz,k,dt);if(sliding){P.vel.x=wx;P.vel.z=wz;}
  if((down('jump')||tj.jump)&&P.onGround&&(!crouch||sliding)&&!P.vault){const jp=!P.jPrev;if(!(jp&&tryVault(wx,wz))){P.vel.y=5.9;P.onGround=false;P.slideT=0;}}
  P.jPrev=down('jump')||tj.jump;
  if(P.vault)vaultStep(dt);else movePlayer(dt);
  const hs=Math.hypot(P.vel.x,P.vel.z);
  if(P.onGround&&hs>.5){P.bobT+=dt*hs*1.9;P.stepT-=dt*hs;if(P.stepT<=0){P.stepT=2.3;SND.step();}}
  P.recP=damp(P.recP,0,7,dt);P.recY=damp(P.recY,0,7,dt);P.shake=damp(P.shake,0,5,dt);P.dip=damp(P.dip,0,9,dt);P.roll=damp(P.roll||0,(P.slideT>0?.05:0)+(P.vault?-.05:0)-s*.012*(1-adsT),9,dt);
  if(VR.on){vrCamera(P,dt);return;}
  const eye=lerp(1.66,1.05,P.crouchT)-P.dip+Math.abs(Math.sin(P.bobT))*.035*Math.min(1,hs/4.5)*(P.onGround?1:0);
  camera.position.set(P.pos.x,P.pos.y+eye,P.pos.z);
  const sh=P.shake;
  camera.rotation.set(P.pitch+P.recP+shk(0)*sh*.05,P.yaw+P.recY+shk(1)*sh*.05,shk(2)*sh*.05+P.roll);
  chest.set(P.pos.x,P.pos.y+eye-.35,P.pos.z);
  const tf=W[curW].adsFov,fov=lerp(SET.fov,tf,adsT)+sprintT*5+P.adrK*4+(P.slideT>0?5:0);if(Math.abs(camera.fov-fov)>.01){camera.fov=fov;camera.updateProjectionMatrix();}
  camera.updateMatrixWorld(true);
}
function hurt(dmg,src){
  if(!player.alive||(game.state!=='playing'&&!(MP.on&&game.state==='paused')))return;
  if(player.invT>0)return; // spawn protection
  player.lastHurt=0;
  dmg*=(1-armCut())*(1-MOD.resist);
  const sa=Math.min(player.shield,dmg);player.shield-=sa;dmg-=sa;
  if(sa>0)SND.shield(player.shield<=0);
  player.hp-=dmg;
  if(dmg>0){game.dmgFx=Math.min(1,game.dmgFx+.35+dmg*.012);player.shake=Math.min(1.2,player.shake+dmg*.03);SND.hurt();if(VR.on){vrPulse(VR.ctl,.8,120);vrPulse(VR.left,.8,120);}}
  else{game.dmgFx=Math.min(1,game.dmgFx+.12);player.shake=Math.min(1.2,player.shake+sa*.015);}
  if(src){const tx=src.x-player.pos.x,tz=src.z-player.pos.z,sy=Math.sin(player.yaw),cy=Math.cos(player.yaw);
    game.dmgAng=Math.atan2(tx*cy-tz*sy,-tx*sy-tz*cy);game.dmgDirT=1;}
  if(player.hp<=0){player.hp=0;die();}
}

