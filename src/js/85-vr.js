/* ================================================================== VR (Meta Quest / WebXR) */
/* global MISSIONS,PROF,CLASSES,SKILLS,lvlNeed,profSave,kitOf */
// Rig = headset + controllers. The right controller holds the weapon and aims; the left one carries a wrist panel (HUD) and the riot shield.
// The menus of the page do not show in the headset: the panel at the bottom of this file (UIS) replaces them.
const eyeW=new V3(),_vq=new THREE.Quaternion();
function aimRay(o,d){ // from the controller that holds the weapon, or from the middle of the screen
  if(VR.on&&VR.ctl){VR.ctl.getWorldPosition(o);VR.ctl.getWorldQuaternion(_vq);d.set(0,0,-1).applyQuaternion(_vq);}
  else{camera.getWorldPosition(o);camera.getWorldDirection(d);}
}
const vrCv=document.createElement('canvas');vrCv.width=640;vrCv.height=424;
const vrCx=vrCv.getContext('2d'),vrTex=new THREE.CanvasTexture(vrCv);vrTex.colorSpace=THREE.SRGBColorSpace;
const vrPlane=(w,h,map,ord,o={})=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial(Object.assign({map,transparent:true,depthTest:false,depthWrite:false,fog:false,toneMapped:false},o)));m.renderOrder=ord;return m;};
const vrPanel=vrPlane(.28,.1855,vrTex,998);vrPanel.position.set(0,.05,0);vrPanel.rotation.x=-.9;
const vrHand=new THREE.Group();fist(vrHand,0,0,0,0,true,new V3(.3,-.5,1),.3);vrHand.position.z=.03; // free hand + forearm follow their own controller, never the weapon
const vrFlash=vrPlane(4,4,null,999,{color:0xff2010,opacity:0});vrFlash.position.z=-.3;vrFlash.visible=false;camera.add(vrFlash);
// rounds left, floating beside the weapon
const amCv=document.createElement('canvas');amCv.width=128;amCv.height=64;const amTex=new THREE.CanvasTexture(amCv);amTex.colorSpace=THREE.SRGBColorSpace;
const vrAmmo=vrPlane(.075,.0375,amTex,997);vrAmmo.rotation.x=-.5;let amKey='';
const vrC=[renderer.xr.getController(0),renderer.xr.getController(1)];
// VR.ctl = hand of the weapon (right, or left for left-handed players), VR.left = the other one, with the wrist panel
const vrDom=()=>SET.lefty?'left':'right';
function vrAttach(){const sx=SET.lefty?-1:1;
  for(const c of vrC){const h=c.userData.hand;if(!c.userData.gp||(h!=='left'&&h!=='right'))continue;
    if(h===vrDom()){VR.ctl=c;c.add(vm,vrAmmo);vm.scale.setScalar(.5);vm.position.set(0,0,0);vm.rotation.set(0,0,0);vrAmmo.position.set(-.085*sx,.035,-.03);}
    else{VR.left=c;c.add(vrPanel,vrHand);}}
  vrHand.scale.set(.8*sx,.8,.8);vrArm.scale.x=sx;}
vrC.forEach(c=>{
  rig.add(c);
  c.addEventListener('connected',e=>{c.userData.hand=e.data.handedness;c.userData.gp=e.data.gamepad;vrAttach();});
  c.addEventListener('disconnected',()=>{c.userData.gp=null;if(c===VR.ctl){mouse.l=false;tj.jump=false;}});
});
// names of the buttons as they are printed on the controllers
const vrKey=a=>(SET.lefty?{reload:'Y',jump:'X',next:'A',pause:'B',take:'il grilletto destro'}:{reload:'B',jump:'A',next:'X',pause:'Y',take:'il grilletto sinistro'})[a];
function vrPulse(c,power,ms){if(!SET.hapt)return;try{const a=c&&c.userData.gp&&c.userData.gp.hapticActuators;if(a&&a[0]&&a[0].pulse)a[0].pulse(power,ms);}catch(_){}}
function vrNextSlot(dir){const cs=inv.indexOf(curW),d=dir>0?1:3;for(let k=1;k<=4;k++){const s=(cs+d*k)%4;if(inv[s]>=0){switchWeapon(s);break;}}}
// The player's feet are always under the head: real steps in the room move player.pos (so walls, enemies and pick-ups agree with what you see), then the rig is put where the head falls on player.pos.
// Turning the rig is therefore turning around the head, whatever corner of the room you are in.
const vrOff=(o,x,z)=>{const a=rig.rotation.y,c=Math.cos(a),s=Math.sin(a);return o.set(x*c+z*s,0,z*c-x*s);}; // from the room to the world
function vrStep(P){const x=camera.position.x,z=camera.position.z,dx=x-VR.hx,dz=z-VR.hz;VR.hx=x;VR.hz=z;if(!P.vault&&Math.hypot(dx,dz)<.5){vrOff(_t1,dx,dz);P.pos.x+=_t1.x;P.pos.z+=_t1.z;}} // a jump = the headset was recentred: you stay where you are
function vrStand(P){vrOff(_t1,camera.position.x,camera.position.z);rig.position.set(P.pos.x-_t1.x,P.pos.y+SET.vrH,P.pos.z-_t1.z);} // vrH: height offset (seated players)
function vrFace(yaw){_d.set(0,0,-1).applyQuaternion(camera.quaternion);rig.rotation.set(0,yaw-Math.atan2(-_d.x,-_d.z),0);} // look that way, however you are turned in the room
const vrTurn=a=>{rig.rotation.y+=a;};
function vrInput(dt){ // PC commands on the controllers; no crouch/sprint buttons (you crouch for real, a full stick push runs)
  const P=player,dom=vrDom();let mx=0,my=0,grip=false;vrStep(P);
  for(const c of vrC){
    const gp=c.userData.gp;if(!gp)continue;
    const h=c.userData.hand,a=gp.axes,b=gp.buttons,pv=VR.prev[h]||(VR.prev[h]=[]),ax=a[2]||0,ay=a[3]||0;
    const btn=i=>!!(b[i]&&b[i].pressed),edge=i=>btn(i)&&!pv[i]&&!vrUI.open;
    if(btn(1))grip=true;
    if(h===dom){
      if(!btn(0))VR.hold=false;if(btn(0)&&!VR.hold){if(!pv[0])mouse.buf=.18;mouse.l=true;}else mouse.l=false; // hold: the click that closed the menu is not a shot
      tj.jump=btn(4);if(edge(5))startReload(W[curW]);if(edge(3))quickGrenade();
      if(SET.turn){const t=Math.abs(ax)>.2?(Math.abs(ax)-.2)/.8*Math.sign(ax):0;if(t&&!vrUI.open){vrTurn(-t*SET.tspd*Math.PI/180*dt);VR.snapT=.1;}} // smooth turn
      else if(Math.abs(ax)>.7){if(!VR.snap&&!vrUI.open){VR.snap=1;VR.snapT=.18;vrTurn(-Math.sign(ax)*SET.snap*Math.PI/180);}}else if(Math.abs(ax)<.3)VR.snap=0; // snap turn
      if(Math.abs(ay)>.7&&Math.abs(ax)<.6){if(!VR.sw&&!vrUI.open){VR.sw=1;vrNextSlot(ay<0?1:-1);}}else if(Math.abs(ay)<.3)VR.sw=0;
    }else{mx=ax;my=-ay;if(edge(0))useKey();if(edge(4))vrNextSlot(1);if(edge(3))useSkill();}
    for(let i=0;i<b.length;i++)pv[i]=btn(i);
  }
  mouse.r=grip; // grip = aim, or raise the shield
  stickMove(mx,my,.15);
  if(vrUI.open){mouse.l=mouse.r=false;tj.x=tj.y=0;tj.sprint=tj.jump=false;}
  camera.getWorldDirection(_d);P.yaw=Math.atan2(-_d.x,-_d.z);P.pitch=Math.asin(clamp(_d.y,-1,1)); // heading = where the head looks
}
function vrCamera(P,dt){
  vrStand(P);chest.set(P.pos.x,rig.position.y+camera.position.y-.35,P.pos.z);
  P.crouchT=clamp((1.5-camera.position.y-SET.vrH)/.55,0,1); // you really crouch: the hit box shrinks with your head
  if(VR.ctl)vm.quaternion.identity(); // the weapon follows its own controller only
  shieldG.position.set(0,-.02,-.42);shieldG.rotation.set(0,0,0);shieldG.scale.setScalar(1.15);vrArm.visible=true; // the shield is held right in front of the eyes, the arm reaches forward with it
  const sp=Math.hypot(P.vel.x,P.vel.z);VR.snapT=Math.max(0,VR.snapT-dt);
  VR.vig=damp(VR.vig,(SET.vig?1:0)*(Math.min(1,sp/4.5)*.6+(VR.snapT>0?.55:0)),8,dt);vrVig.visible=VR.vig>.03;vrVig.material.opacity=Math.min(.85,VR.vig); // comfort vignette while moving/turning
  vrLaserUpdate();
  camera.updateMatrixWorld(true);
}
// ---- what you see in the headset besides the world
const VF=(b,px)=>(b?'bold ':'')+px+'px Bahnschrift,"Roboto Condensed",sans-serif-condensed,sans-serif';
function vTxt(c,s,x,y,px,col='#fff',al='left',b=true,max){c.font=VF(b,px);c.textAlign=al;c.textBaseline='middle';c.fillStyle=col;if(max)c.fillText(s,x,y,max);else c.fillText(s,x,y);}
function vRound(c,x,y,w,h,r,f,st,lw=3){c.beginPath();c.roundRect(x,y,w,h,r);if(f){c.fillStyle=f;c.fill();}if(st){c.strokeStyle=st;c.lineWidth=lw;c.stroke();}}
function vWrap(c,s,x,y,w,px,lh,max,col='#fff',al='left',b=false){c.font=VF(b,px);let l='',n=0;const out=t=>{if(n<max)vTxt(c,t,x,y+lh*n,px,col,al,b);n++;};for(const q of String(s).split(/\s+/)){if(l&&c.measureText(l+' '+q).width>w){out(l);l=q;}else l=l?l+' '+q:q;}if(l)out(l);return n;}
let vrHudT=0;const SDC=['#9fb0ba','#7aff9a','#ff8a7a']; // optional objective: open, done, lost
function vrHud(dt){
  if(SET.lefty)vm.scale.x=-Math.abs(vm.scale.x); // mirrored weapon in the left hand
  vrFx(dt);vrHudT-=dt;if(vrHudT>0)return;vrHudT=.1; // wrist panel: about 10 times a second
  const w=W[curW],k=w.melee?'':w.ammo+'|'+w.reserve+'|'+(w.reloading?1:0);vrAmmo.visible=!!k&&vm.visible&&!vrUI.open;
  if(k&&k!==amKey){amKey=k;const a=amCv.getContext('2d');a.clearRect(0,0,128,64);vRound(a,1,1,126,62,8,'rgba(6,10,14,.6)');vTxt(a,w.reloading?'···':w.ammo,w.reserve===Infinity?64:50,33,46,w.ammo<=w.mag*.25&&!w.grenade?'#ff7a66':'#fff','center');if(w.reserve!==Infinity)vTxt(a,w.reserve,120,42,22,'#cfd8dd','right');amTex.needsUpdate=true;}
  vrPanel.visible=!vrUI.open;if(vrUI.open)return;
  camera.getWorldDirection(_d);if(_d.dot(vrPanel.getWorldPosition(_t1).sub(camera.getWorldPosition(_t2)).normalize())>.5)vrWrist(vrCx); // redrawn and sent to the video card only while you can see it
}
function vrWrist(c){
  const P=player,w=W[curW],O=game.ob,T=teamScore();c.clearRect(0,0,640,424);vRound(c,2,2,636,420,18,'rgba(7,11,15,.86)','rgba(255,184,102,.8)',3);
  // header: score, time
  c.fillStyle='rgba(255,255,255,.07)';c.fillRect(4,8,632,46);
  if(T){vTxt(c,T[0].toUpperCase()+' '+T[1],18,32,28,'#8fd0ff');vTxt(c,T[2].toUpperCase()+' '+T[3],420,32,28,'#ff9284','right');}
  else vTxt(c,(game.mode==='coop'?'ONDATA '+(game.wave||1)+'   ':'')+'OSTILI '+(isGuest()?(game.left||0):foesAlive()+game.queue.length)+'   '+game.score+' PT',18,32,26,'#fff','left',true,410);
  vTxt(c,game.duration?fmtT(game.timeLeft):'∞',624,32,32,game.duration&&game.timeLeft<30?'#ff7a66':'#ffb866','right');
  c.drawImage($('radar'),424,62,206,206);
  // objective
  let y=80;if(O.t){vTxt(c,O.t.toUpperCase(),18,y,26,'#ffb866','left',true,396);y+=27;if(O.s||O.hs){y+=vWrap(c,(O.hs?HS_TXT[O.hs]+(O.s?'  ·  ':''):'')+(O.s||''),18,y,392,22,25,2,'#e6edf1')*25;}if(O.p>=0){c.fillStyle='rgba(255,255,255,.16)';c.fillRect(18,y-4,392,10);c.fillStyle='#ffb866';c.fillRect(18,y-4,392*clamp(O.p,0,1),10);y+=24;}if(O.sd&&O.sd[0]&&!O.boss)vWrap(c,'★ '+O.sd[0],18,y,392,19,21,2,SDC[O.sd[1]]||SDC[0]);}
  else if(game.bannerT>0)vWrap(c,$('bh').textContent+' · '+$('bp').textContent,18,y,392,23,27,3,'#ffe2ba');
  if(O.boss){vTxt(c,O.boss[0].toUpperCase(),18,172,21,'#ffb0a4','left',true,390);c.fillStyle='rgba(255,255,255,.16)';c.fillRect(18,186,392,12);c.fillStyle='#ff4a3a';c.fillRect(18,186,392*clamp(O.boss[1],0,1),12);}
  // body
  const bar=(yy,v,col,l,n)=>{c.fillStyle='rgba(255,255,255,.14)';c.fillRect(96,yy-9,232,18);c.fillStyle=col;c.fillRect(96,yy-9,232*clamp(v,0,1),18);vTxt(c,l,18,yy,20,'#b9c6ce');vTxt(c,n,338,yy,26,col);};
  bar(222,P.hp/P.maxHp,P.hp<P.maxHp*.3?'#ff5a4a':'#f2f6f3','VITA',Math.ceil(P.hp));bar(250,P.shield/shieldMax(),'#46c8ff','SCUDO',Math.ceil(P.shield));
  if(hasShield())bar(278,P.rsHp/RS_MAX,P.rsBroken?'#ff5a4a':'#c3ced9','BALIST.',Math.round(P.rsHp/RS_MAX*100)+'%');
  else if(P.adrenT>0)bar(278,P.adrenT/ADR_T,'#ffa020','ADREN.','');else if(armCut()>0){for(let i=0;i<P.armor+(MOD.cut?1:0);i++)drawIcon(c,GICON.shield,96+i*30,266,24,24,'#ffd27a');vTxt(c,'ARMAT.',18,278,20,'#b9c6ce');vTxt(c,'−'+Math.round(armCut()*100)+'%',338,278,24,'#ffd27a');}
  // weapon, grenades, ability
  c.fillStyle='rgba(255,255,255,.07)';c.fillRect(4,300,632,120);
  drawIcon(c,WICON[w.id]||WICON.rifle,16,310,128,64,'#fff');vTxt(c,w.short.toUpperCase(),18,374,22,'#cfd8dd','left',true,130);
  vTxt(c,w.melee?'—':w.ammo,214,334,52,!w.melee&&!w.grenade&&w.ammo<=w.mag*.25?'#ff7a66':'#fff','center');if(!w.melee)vTxt(c,'/ '+(w.reserve===Infinity?'∞':w.reserve),214,374,24,'#cfd8dd','center');
  inv.forEach((q,i)=>{const x=286+i*46;vRound(c,x,312,42,30,4,q===curW?'rgba(255,184,102,.4)':'rgba(255,255,255,.09)');if(q>=0)drawIcon(c,WICON[W[q].id]||WICON.rifle,x+3,319,36,64,q===curW?'#fff':'#b9c6ce');});
  const g=throwSlot();drawIcon(c,WICON[g?g.id:'gren'],286,354,72,64,grenLeft()?'#7aff9a':'#667');vTxt(c,'×'+grenLeft(),352,369,28,'#fff');
  const s=game.skill;if(s){const cd=Math.max(0,+s.cd||0),wt=cd>0&&!s.on,X=556,Y=346,p=wt?1-cd/(s.cdMax||1):1;c.beginPath();c.arc(X,Y,32,0,6.283);c.fillStyle=s.on?'rgba(95,224,255,.4)':'rgba(255,255,255,.08)';c.fill();c.beginPath();c.arc(X,Y,34,-Math.PI/2,-Math.PI/2+6.283*p);c.strokeStyle='#5fe0ff';c.lineWidth=6;c.stroke();drawIcon(c,GICON[skGlyph(s.id+' '+s.name)],X-19,Y-19,38,24,wt?'rgba(255,255,255,.3)':'#fff');if(wt)vTxt(c,Math.ceil(cd),X,Y,28,'#fff','center');vTxt(c,String(s.name||'Abilità').toUpperCase(),X,398,19,'#bfefff','center',true,150);}
  vTxt(c,!P.alive?'RIENTRI TRA '+Math.ceil(Math.max(0,P.respawnT))+' s':$('hint').textContent,18,404,20,P.alive?'#ffd0b8':'#ff7a66','left',true,460);
  vrTex.needsUpdate=true;
}
// messages that follow the head with a delay (radio, orders, medals), hit marks at the aim point, where the damage comes from
const vmCv=document.createElement('canvas');vmCv.width=1024;vmCv.height=384;const vmTex=new THREE.CanvasTexture(vmCv);vmTex.colorSpace=THREE.SRGBColorSpace;
const vrMsg=vrPlane(1.3,.4875,vmTex,995,{opacity:0});vrMsg.visible=false;vrMsg.frustumCulled=false;scene.add(vrMsg);const vmS={key:'',a:0,ob:'',obT:0,yaw:0,pit:0};
const cvTex=(n,f)=>{const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'),n);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;};
const dmgTex=cvTex(256,c=>{const g=c.createConicGradient(-Math.PI/2-.55,128,128);g.addColorStop(0,'rgba(255,40,24,0)');g.addColorStop(.0875,'rgba(255,60,40,1)');g.addColorStop(.175,'rgba(255,40,24,0)');c.strokeStyle=g;c.lineWidth=14;c.beginPath();c.arc(128,128,114,-Math.PI/2-.55,-Math.PI/2+.55);c.stroke();});
const vrDmg=dmgA.map(()=>{const m=vrPlane(.44,.44,dmgTex,997);m.position.z=-.62;m.visible=false;camera.add(m);return m;});
const vrGw=vrPlane(.075,.075,cvTex(96,c=>{c.beginPath();c.arc(48,48,44,0,6.283);c.fillStyle='rgba(130,12,0,.85)';c.fill();c.strokeStyle='#ff5a3a';c.lineWidth=6;c.stroke();drawIcon(c,WICON.gren,-9,23,114,64,'#fff');}),997);vrGw.visible=false;camera.add(vrGw);
const hitTex=[['#ffffff',9],['#ffc34a',12],['#ff3b2b',14],['#9fc6e2',7]].map(([col,lw],i)=>cvTex(128,c=>{for(const [q,z] of [['rgba(0,0,0,.7)',lw+6],[col,lw]]){c.strokeStyle=q;c.lineWidth=z;c.lineCap='round';c.beginPath();for(const [a,b] of [[1,1],[1,-1],[-1,1],[-1,-1]]){c.moveTo(64+a*22,64+b*22);c.lineTo(64+a*50,64+b*50);}c.stroke();}if(i===3)drawIcon(c,GICON.shield,46,46,36,24,'#bfe2ff');}));
const vrHit=new THREE.Sprite(new THREE.SpriteMaterial({map:hitTex[0],depthTest:false,transparent:true,fog:false,toneMapped:false}));vrHit.renderOrder=994;vrHit.visible=false;scene.add(vrHit);
function vrFx(dt){
  const on=!vrUI.open&&(game.state==='playing'||game.state==='down');
  const red=!on?0:game.state==='down'?.2:Math.min(.14,game.dmgFx*.2),bl=on?Math.max(bloodK()*.75,Math.min(.7,game.dmgFx*.9)):0; // a hit shows at the edges: the middle stays clear under fire
 vrFlash.visible=red>.01;vrFlash.material.opacity=red;vrBlood.visible=bl>.01;vrBlood.material.opacity=bl;
  if(!on)vrVig.visible=flashPl.visible=false; // nothing stays in front of the eyes over a menu
  if(!on||game.state==='down')vrLaser.visible=vrDot.visible=false;
  dmgA.forEach((s,i)=>{const m=vrDmg[i];m.visible=on&&s.t>0;if(m.visible){m.material.opacity=Math.min(1,s.t*1.6);m.rotation.z=-(s.w+player.yaw);}});
  vrGw.visible=on&&gw.d<8;if(vrGw.visible){vrGw.position.set(Math.sin(gw.a)*.17,Math.cos(gw.a)*.17,-.6);vrGw.material.opacity=Math.sin(time*18)>-.3?1:.5;}
  vrHit.visible=on&&game.hitT>.02;
  if(vrHit.visible){const kd=game.hitKill?2:game.hitHead?1:game.hitArm?3:0,d=aimT.u?aimT.dist:VR.hd||12;VR.hd=d;aimRay(_ao,_ad);vrHit.position.copy(_ao).addScaledVector(_ad,d);const s=Math.max(.05,camera.getWorldPosition(_t1).distanceTo(vrHit.position)*.05)*(kd===2?1.35:1);vrHit.scale.set(s,s,1);vrHit.material.map=hitTex[kd];vrHit.material.opacity=Math.min(1,game.hitT*1.6);}
  // message panel
  const O=game.ob,ok=(O.t||'')+'|'+(O.s||'').replace(/\d+/g,'');if(ok!==vmS.ob){vmS.ob=ok;vmS.obT=O.t?5:0;}vmS.obT=Math.max(0,vmS.obT-dt);
  const top=game.bannerT>0?[$('bh').textContent,$('bp').textContent]:vmS.obT>0?[O.t,O.s||'']:null,rd=radioS.t>0,hint=on&&!rd&&(game.swapId||game.use||W[curW].ammo===0)?$('hint').textContent:'',md=medalS.m?(medalS.m.label||'')+(medalS.m.xp?'  +'+medalS.m.xp+' XP':''):xpAcc.t>0?'+'+xpAcc.n+'  '+(xpAcc.l||''):'';
  const key=on&&(top||rd||md||hint)?[top,rd&&radioS.key,md,hint].join('~'):'';
  if(key&&key!==vmS.key){const c=vmCv.getContext('2d');c.clearRect(0,0,1024,384);
    if(top){vTxt(c,md,512,24,30,'#ffb866','center');const g=c.createLinearGradient(140,0,884,0);g.addColorStop(0,'rgba(7,11,15,0)');g.addColorStop(.2,'rgba(7,11,15,.72)');g.addColorStop(.8,'rgba(7,11,15,.72)');g.addColorStop(1,'rgba(7,11,15,0)');c.fillStyle=g;c.fillRect(140,50,744,122);vTxt(c,String(top[0]).toUpperCase(),512,88,50,'#fff','center',true,700);vTxt(c,top[1],512,142,30,'#ffe2ba','center',true,700);}
    else if(md){vRound(c,512-260,96,520,60,8,'rgba(7,11,15,.6)');vTxt(c,md,512,128,40,'#ffb866','center',true,500);}
    if(rd){vRound(c,92,196,840,168,8,'rgba(7,11,15,.82)');c.fillStyle='#5fe0ff';c.fillRect(92,196,6,168);c.save();c.translate(112,210);portrait(c,radioS.who,140);c.restore();vTxt(c,radioS.who.toUpperCase(),272,226,30,'#5fe0ff');vWrap(c,radioS.txt,272,264,640,32,35,3,'#fff');}
    else if(hint){vRound(c,152,210,720,56,8,'rgba(7,11,15,.7)');vTxt(c,hint,512,239,32,'#ffd0b8','center',true,700);}
    vmTex.needsUpdate=true;}
  vmS.key=key||vmS.key;vmS.a=damp(vmS.a,key?1:0,key?12:7,dt);vrMsg.visible=vmS.a>.02;if(!vrMsg.visible){vmS.key='';return;}
  vrMsg.material.opacity=vmS.a;camera.getWorldPosition(_t1);camera.getWorldDirection(_d);const ty=Math.atan2(-_d.x,-_d.z),tp=clamp(Math.asin(clamp(_d.y,-1,1)),-.6,.45)+.25,fst=vmS.a<.15&&key;
  vmS.yaw=fst?ty:vmS.yaw+angDiff(ty,vmS.yaw)*(1-Math.exp(-3.2*dt));vmS.pit=fst?tp:damp(vmS.pit,tp,3.2,dt);
  const cp=Math.cos(vmS.pit);vrMsg.position.set(_t1.x-Math.sin(vmS.yaw)*cp*1.9,_t1.y+Math.sin(vmS.pit)*1.9,_t1.z-Math.cos(vmS.yaw)*cp*1.9);vrMsg.lookAt(_t1);
}
async function enterVR(){
  if(VR.on||!navigator.xr)return;let s=null;
  try{
    const q=navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor','bounded-floor']}); // first of all: the browser wants it right after the click
    applyQuality('vr'); // light but sharp: 1x resolution, antialiasing on the XR layer, 2048 shadows, no post-processing
    s=await q;
    renderer.xr.setReferenceSpaceType('local-floor');renderer.xr.setFramebufferScaleFactor(1);try{renderer.xr.setFoveation(.25);}catch(_){}
    await renderer.xr.setSession(s);
    VR.session=s;VR.on=true;VR.prev={};VR.prevUI={};s.addEventListener('end',vrEnd);
    s.addEventListener('visibilitychange',()=>{if(s.visibilityState!=='visible'&&(game.state==='playing'||game.state==='down'))uiOpen('pause');}); // Meta button, headset taken off
    vrUI.wait=3;VR.face=game.state==='menu'?null:player.yaw; // the pose of the head is known after a couple of frames: vrPlace()
    camera.add(shieldG);
    for(const id of ['menu','pause','keysm','legm','mpm','invm','quitm','setm','accm'])show(id,false);
    if(game.state==='menu')uiOpen('main'); // the menu appears in the headset: set things up, then start
    else if(game.state==='paused')uiOpen('pause');
    else if(game.state==='dead')uiOpen('end');
  }catch(e){VR.on=false;if(s)s.end().catch(()=>{});applyQuality($('quality').value);alert('VR non disponibile: '+e.message);}
}
function vrEnd(){
  uiClose();VR.on=false;VR.session=null;VR.ctl=VR.left=null;
  camera.add(vm);vm.scale.setScalar(VM_S);vm.position.set(0,0,0);vm.rotation.set(0,0,0);vm.quaternion.identity();
  vm.add(shieldG);shieldG.scale.setScalar(1);shieldG.position.set(0,0,-.55);shieldG.rotation.set(0,0,0);
  for(const m of [vrPanel,vrHand,vrAmmo])m.removeFromParent();for(const m of [...vrDmg,vrGw,vrHit,vrMsg])m.visible=false;vrArm.visible=false;vrLaser.visible=vrDot.visible=false;vrVig.visible=false;
  rig.position.set(0,0,0);rig.rotation.set(0,0,0);vrFlash.visible=false;
  tj.x=tj.y=0;tj.sprint=tj.jump=tj.crouch=false;mouse.l=mouse.r=false;VR.snap=VR.sw=0;VR.prev={};VR.prevUI={};
  applyQuality($('quality').value);
  // back on the flat page: the eyes return to their place and the page shows the screen that fits
  const P=player,st=game.state;camera.position.set(P.pos.x,P.pos.y+1.66,P.pos.z);camera.rotation.set(clamp(P.pitch,-1.5,1.5),P.yaw,0);camera.scale.set(1,1,1);camera.fov=SET.fov;camera.updateProjectionMatrix();
  leftyLook();if(st==='menu')show(MP.room?'mpm':'menu',true);else if(st==='paused'){pauseInfo();show('pause',true);show('addplayer',MP.on);}else pauseGame();
  if(game.state==='paused')updateWeapon(0); // the weapon goes back in front of the camera
}
const _vz=new V3(0,0,-1);
// the arm that holds the shield reaches forward with it (only in VR)
const vrArm=new THREE.Group();vrArm.visible=false;shieldG.add(vrArm);
fist(vrArm,-.17,-.215,.075,0,true,new V3(-.55,-.75,.75),.62).rotation.z=-1.35;
shieldG.traverse(m=>{if(m.isMesh&&m.material.emissive&&m.material!==M.lens){m.material=m.material.clone();m.material.emissive.setHex(0x3c444c);}}); // seen from behind it is always in the shade: in the headset it was a black wall
// laser sight while aiming (grip)
const vrLaser=new THREE.Mesh(CYZ(.004,1,6),new THREE.MeshBasicMaterial({color:new THREE.Color(6,.25,.15),fog:false}));vrLaser.visible=false;vrLaser.frustumCulled=false;scene.add(vrLaser);
const vrDot=new THREE.Mesh(new THREE.SphereGeometry(.03,8,8),vrLaser.material);vrDot.visible=false;scene.add(vrDot);
function vrLaserUpdate(){
  const w=W[curW],on=adsT>.25&&VR.ctl&&!vrUI.open&&w.muzzle.parent;vrLaser.visible=vrDot.visible=!!on;if(!on)return;
  aimRay(_o,_d);ray.set(_o,_d);ray.far=60;const hs=ray.intersectObjects(solids,false);_o.addScaledVector(_d,Math.min(hs.length?hs[0].distance:60,aimT.on?aimT.dist:60)); // the dot is where the bullet lands, not beside it
  muzzleWorld(w,_t1);const len=_d.copy(_o).sub(_t1).length();_d.divideScalar(len||1);
  vrLaser.position.copy(_t1).addScaledVector(_d,len/2);vrLaser.scale.set(1,1,len);vrLaser.lookAt(_t2.copy(_t1).addScaledVector(_d,len));vrDot.position.copy(_t1).addScaledVector(_d,len);
}
// dark edges while moving or snap turning: less motion sickness
const edgeTex=cvTex(256,c=>{const g=c.createRadialGradient(128,128,26,128,128,62);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(255,255,255,1)');c.fillStyle=g;c.fillRect(0,0,256,256);}); // clear up to 30 degrees from the centre, full at 52
const vrEdge=(color,ord)=>{const m=vrPlane(2.6,2.6,edgeTex,ord,{color,opacity:0});m.position.z=-.45;m.visible=false;camera.add(m);return m;};
const vrVig=vrEdge(0x000000,996),vrBlood=vrEdge(0x7a0600,995); // blood: health is low

// ---- menu inside the headset: a panel in front of you, the right controller is the pointer, the trigger clicks
const vrUI={open:false,screen:'main',regs:[],hover:-1,code:'',t:0};
const uiCv=document.createElement('canvas');uiCv.width=1280;uiCv.height=800;
const uiCx=uiCv.getContext('2d'),uiTex=new THREE.CanvasTexture(uiCv);uiTex.colorSpace=THREE.SRGBColorSpace;
const uiMesh=new THREE.Mesh(new THREE.PlaneGeometry(2,1.25),new THREE.MeshBasicMaterial({map:uiTex,transparent:true,depthTest:false,fog:false,toneMapped:false}));uiMesh.renderOrder=1000;uiMesh.visible=false;scene.add(uiMesh);
const uiRay=new THREE.Mesh(CYZ(.006,1,6),new THREE.MeshBasicMaterial({color:0xdff4ff,fog:false,depthTest:false,transparent:true,opacity:.9,toneMapped:false}));
// the ray is transparent: opaque objects are drawn before the dark dome (vrBack) and would be hidden by it
uiRay.renderOrder=1001;uiRay.frustumCulled=false;uiRay.visible=false;scene.add(uiRay);
const uiRC=new THREE.Raycaster();
// menu and end screens hide the arena behind a dark dome that follows the head; during the pause it only dims the world
const vrBack=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);
  g.addColorStop(0,'#04070b');g.addColorStop(.62,'#0a1018');g.addColorStop(1,'#2d1b0a');x.fillStyle=g;x.fillRect(0,0,256,256);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.SphereGeometry(30,24,16),new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide,transparent:true,opacity:1,depthTest:false,depthWrite:false,fog:false,toneMapped:false}));
  m.renderOrder=990;m.frustumCulled=false;m.visible=false;scene.add(m);return m;})();
const SELS={foes:[['both','Droni e soldati'],['drones','Solo droni'],['soldiers','Solo soldati']],diff:[['easy','Facile'],['normal','Normale'],['hard','Difficile']],dur:[['5','5 minuti'],['10','10 minuti'],['15','15 minuti'],['20','20 minuti'],['30','30 minuti'],['0','Illimitata']]};
const vrName=()=>{let n=null;try{n=localStorage.getItem('up_name');}catch(_){}return n||'Giocatore VR';};
// registries of the other files (missions, classes, profile): the menu works without them too
const vrMis=()=>typeof MISSIONS==='undefined'?[]:MISSIONS,vrDone=id=>typeof PROF==='undefined'?0:+(PROF.done||{})[id]||0,vrCls=()=>typeof CLASSES==='undefined'?[]:Object.entries(CLASSES).map(([id,c])=>Object.assign({id},c));
const misOpenV=i=>missionOpen(vrMis(),i),lvlV=()=>typeof PROF==='undefined'?1:PROF.lvl||1,mapOf=id=>MAPS[id]||Object.values(MAPS)[0];
const vrModes=mp=>Object.keys(MODES).filter(k=>mp?(k!=='camp'||vrMis().length):k!=='duel'&&k!=='camp');
const MAPC={deposito:['#c9762c','#4a2410'],citta:['#3c5f9a','#1a1440'],artico:['#8fc3d8','#34586e'],deserto:['#d9a951','#7a4a1c'],strade:['#7fb2d9','#b8683c']};
const UO='#ffb866',UGR='#aebac2',UL='#ffe2ba';
function uiCycle(id,dir){const l=SELS[id],i=Math.max(0,l.findIndex(o=>o[0]===$(id).value)),v=l[(i+dir+l.length)%l.length][0];$(id).value=v;const m={dur:'mpdur',foes:'mpfoes',diff:'mpdiff'}[id];if(m)$(m).value=v;try{localStorage.setItem('up_'+id,v);}catch(_){}}
function uiPath(x,y,w,h,k){const c=uiCx;c.beginPath();c.moveTo(x,y);c.lineTo(x+w-k,y);c.lineTo(x+w,y+k);c.lineTo(x+w,y+h);c.lineTo(x+k,y+h);c.lineTo(x,y+h-k);c.closePath();}
// button: o.prim main action, o.sel chosen, o.off cannot be pressed, o.fs text size, o.sub second line, o.al 'left', o.ic glyph, o.draw(c,hover) free drawing instead of the label
function uiBtn(x,y,w,h,label,fn,o={}){
  const c=uiCx,i=vrUI.regs.length;if(!o.off)vrUI.regs.push({x,y,w,h,fn});const hv=!o.off&&vrUI.hover===i,inv2=hv||o.prim;uiPath(x,y,w,h,Math.min(20,h*.24));
  if(hv)c.fillStyle='#ffcf94';else if(o.prim){const g=c.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'#ffb866');g.addColorStop(1,'#ff8f2e');c.fillStyle=g;}else c.fillStyle=o.sel?'rgba(255,184,102,.3)':o.off?'rgba(255,255,255,.04)':'rgba(255,255,255,.1)';
  c.fill();if(!inv2){c.strokeStyle=o.sel?UO:o.off?'rgba(255,255,255,.12)':'rgba(255,255,255,.28)';c.lineWidth=o.sel?4:2;c.stroke();}
  if(o.draw){c.save();o.draw(c,hv);c.restore();return;}
  const f=o.fs||34,col=inv2?'#14110c':o.off?'#77828a':'#fff',l=o.al==='left',tx=l?x+(o.ic?84:26):x+w/2;if(o.ic)drawIcon(c,GICON[o.ic]||GICON.star,x+24,y+h/2-20,40,24,inv2?'#14110c':o.off?'#77828a':UO);
  vTxt(c,label,tx,y+h/2+(o.sub?-f*.42:1),f,col,l?'left':'center',true,w-(o.ic?100:30));if(o.sub)vTxt(c,o.sub,tx,y+h/2+f*.55,f*.66,inv2?'#3a2c18':UGR,l?'left':'center',false,w-(o.ic?100:30));
}
const uiText=(t,x,y,fs,col,al,b=false,max)=>vTxt(uiCx,t,x,y,fs||28,col||'#fff',al||'left',b,max);
const uiHead=(t,back)=>{uiText(t,60,66,50,'#fff','left',true);uiCx.fillStyle=UO;uiCx.fillRect(60,102,90,5);if(back)uiBtn(1030,34,190,66,'‹ Indietro',()=>uiOpen(back),{fs:28});};
function uiPick(x,y,w,label,txt,prev,next){uiText(label,x,y+17,24,UGR);const c=uiCx;c.fillStyle='rgba(255,255,255,.06)';c.fillRect(x,y+38,w,62);uiBtn(x,y+38,64,62,'‹',()=>{prev();uiDraw();},{fs:44});uiText(txt,x+w/2,y+70,29,UL,'center',true,w-140);uiBtn(x+w-64,y+38,64,62,'›',()=>{next();uiDraw();},{fs:44});}
const uiSel=(x,y,w,label,id)=>{const l=SELS[id];uiPick(x,y,w,label,(l.find(o=>o[0]===$(id).value)||l[0])[1],()=>uiCycle(id,-1),()=>uiCycle(id,1));};
const uiSwap=(l,v,d)=>l[(Math.max(0,l.indexOf(v))+d+l.length)%l.length];
function uiStars(x,y,n,s){for(let i=0;i<3;i++)drawIcon(uiCx,GICON.star,x+i*(s+4),y,s,24,i<n?UO:'rgba(255,255,255,.2)');}
function uiMapCard(x,y,w,h,m,sel,fn){uiBtn(x,y,w,h,'',fn,{sel,draw:(c,hv)=>{const k=MAPC[m.id]||['#667','#223'],g=c.createLinearGradient(x,y,x,y+h-52);g.addColorStop(0,k[0]);g.addColorStop(1,k[1]);c.fillStyle=g;c.fillRect(x+6,y+6,w-26,h-62);
  let q=7;for(const ch of m.id)q=(q*31+ch.charCodeAt(0))%997;c.fillStyle='rgba(6,10,14,.55)';for(let i=0;i<9;i++){q=(q*73+41)%997;const bw=(w-26)/9,bh=12+q%(h*.3);c.fillRect(x+6+i*bw,y+h-56-bh,bw+1,bh);} // little skyline, different for every map
  vTxt(c,m.name,x+16,y+h-28,27,hv?'#14110c':'#fff','left',true,w-32);}});}
function uiDrawMp(){
  const r=MP.room;uiHead('MULTIGIOCATORE',r?'':'main');
  if(!r){
    const S=vrUI.mp||(vrUI.mp={mode:'coop',map:game.sel.map,mission:vrMis().length?vrMis()[0].id:null}),ms=vrModes(true),camp=S.mode==='camp',maps=Object.keys(MAPS),mis=vrMis();if(!MODES[S.mode])S.mode='coop';if(!MAPS[S.map])S.map=maps[0];
    uiText('CREA UNA STANZA',60,150,26,UO,'left',true);
    uiPick(60,166,500,'Modalità',MODES[S.mode].name||S.mode,()=>{S.mode=uiSwap(ms,S.mode,-1);},()=>{S.mode=uiSwap(ms,S.mode,1);});
    if(camp){const o=mis.filter((m,i)=>misOpenV(i)).map(m=>m.id);uiPick(60,272,500,'Missione',(m=>campOf(m).name+' '+m.n+': '+m.name)(mis.find(m=>m.id===S.mission)||mis[0]),()=>{S.mission=uiSwap(o,S.mission,-1);},()=>{S.mission=uiSwap(o,S.mission,1);});}
    else uiPick(60,272,500,'Mappa',MAPS[S.map].name,()=>{S.map=uiSwap(maps,S.map,-1);},()=>{S.map=uiSwap(maps,S.map,1);});
    uiSel(60,378,500,'Difficoltà','diff');uiSel(60,484,500,'Durata','dur');
    uiBtn(60,610,500,92,'CREA STANZA',()=>mpGo({t:'create',name:vrName(),dur:+$('dur').value,mode:S.mode,map:camp?(mis.find(m=>m.id===S.mission)||mis[0]).map:S.map,mission:camp?S.mission:null,foes:$('foes').value,diff:$('diff').value}),{prim:1,fs:38});
    uiText('ENTRA CON UN CODICE',650,150,26,UO,'left',true);
    for(let i=0;i<4;i++){uiCx.fillStyle='rgba(255,255,255,.08)';uiCx.fillRect(650+i*94,178,84,84);uiText(vrUI.code[i]||'·',692+i*94,222,56,'#fff','center',true);}
    uiBtn(1036,178,184,84,'⌫',()=>{vrUI.code=vrUI.code.slice(0,-1);uiDraw();},{fs:42});
    const ls='ABCDEFGHIJKLMNOPQRSTUVWXYZ';for(let i=0;i<26;i++)uiBtn(650+(i%7)*82,284+((i/7)|0)*78,76,70,ls[i],()=>{if(vrUI.code.length<4)vrUI.code+=ls[i];uiDraw();},{fs:36});
    uiBtn(650,610,570,92,'UNISCITI',()=>mpGo({t:'join',code:vrUI.code,name:vrName()}),{prim:vrUI.code.length===4,off:vrUI.code.length<4,fs:38});
  }else{
    const du=r.mode==='duel',mi=vrMis().find(m=>m.id===r.mission);uiText('CODICE DELLA STANZA',60,160,26,UGR);uiText(r.code.split('').join(' '),60,232,96,UO,'left',true);
    [(MODES[r.mode]||{}).name||r.mode,mi?mi.name:(mapOf(r.map)||{}).name||'','Durata: '+(r.dur?r.dur+' minuti':'illimitata'),du?'':'Difficoltà: '+DIFF_L[r.diff||'normal']].filter(Boolean).forEach((t,i)=>uiText(t,60,330+i*42,30,'#dfe7ec'));
    uiText('SQUADRA',700,160,26,UGR);r.players.forEach((p,i)=>{uiCx.fillStyle='rgba(255,255,255,.07)';uiCx.fillRect(700,186+i*66,520,58);uiText((p.id===r.host?'★ ':'')+p.name+(p.id===MP.id?' (tu)':''),722,216+i*66,32,'#fff','left',true,480);});
    if(MP.id===r.host)uiBtn(700,520,520,100,'AVVIA PARTITA',()=>mpSend({t:'start'}),{prim:1,fs:40});else uiText('In attesa che il leader avvii…',960,570,30,UL,'center');
    uiBtn(700,636,520,76,'Esci dalla stanza',()=>{mpSend({t:'leave'});if(MP.ws){const w=MP.ws;MP.ws=null;w.close();}MP.room=null;MP.id=0;uiDraw();},{fs:30});
  }
  uiText($('mpmsg').textContent,60,750,26,'#ff9a8a','left',true,1160);
}
function uiToggle(x,y,w,label,k,on){uiText(label,x,y+34,29,'#eef3f6','left',false,w-190);uiBtn(x+w-170,y,170,64,SET[k]?(on&&on[1]||'Sì'):(on&&on[0]||'No'),()=>{SET[k]=!SET[k];if(k==='lefty'){setLefty(SET.lefty);vrAttach();}if(k==='seat')SET.vrH=SET.seat?clamp(Math.round((1.65-camera.position.y)*20)/20,0,.8):0;vrSave();uiDraw();},{fs:28,sel:SET[k]});}
function uiStep(x,y,w,label,txt,f){uiText(label,x,y+34,29,'#eef3f6','left',false,w-320);uiBtn(x+w-300,y,66,64,'‹',()=>{f(-1);uiDraw();},{fs:42});uiText(txt,x+w-150,y+34,30,UL,'center',true,160);uiBtn(x+w-66,y,66,64,'›',()=>{f(1);uiDraw();},{fs:42});}
const vrQuit=()=>{quitToMenu();uiOpen('main');},vrLeave=()=>{if(VR.session)VR.session.end();};
const vrPlay=sel=>{game.sel=Object.assign({mission:null},sel);uiClose();startGame();};
const UIS={ // screens
  main(){ // home: everything is one click away
    uiText('CONTRO CORVO NERO',60,94,26,UO,'left',true);uiText('ULTIMO',60,176,116,'#fff','left',true);uiText('PRESIDIO',60,284,116,'#fff','left',true);uiCx.fillStyle=UO;uiCx.fillRect(60,354,130,6);
    const S=game.sel,mi=S.mode==='camp'&&vrMis().find(m=>m.id===S.mission),md=MODES[S.mode]||MODES.coop,cl=vrCls().find(c=>typeof PROF!=='undefined'&&c.id===PROF.cls);
    uiText('Ultima scelta: '+(mi?mi.name:md.name+', '+mapOf(S.map).name),60,400,28,'#dfe7ec','left',false,520);
    uiBtn(60,430,500,96,'GIOCA SUBITO',()=>vrPlay(S),{prim:1,fs:40});
    if(typeof PROF!=='undefined'){uiText('Livello '+lvlV()+(cl?' · '+cl.name:''),60,578,34,'#fff','left',true,520);const nd=typeof lvlNeed==='function'?lvlNeed(lvlV()):0;if(nd){uiCx.fillStyle='rgba(255,255,255,.14)';uiCx.fillRect(60,606,500,10);uiCx.fillStyle=UO;uiCx.fillRect(60,606,500*clamp(PROF.xp/nd,0,1),10);}uiText((PROF.cr||0)+' crediti',60,642,28,UL);}
    const it=[['CAMPAGNA','flag','camp',vrMis().length?vrMis().reduce((a,m)=>a+vrDone(m.id),0)+' stelle su '+vrMis().length*3:'',!vrMis().length],['GIOCA','target','play','Scegli modalità e mappa'],['MULTIGIOCATORE','run','mp','Fino a 4 giocatori'],['CLASSE','shield','cls',cl?cl.name:'',!vrCls().length],['IMPOSTAZIONI','box','set','Comfort, mano, audio'],['COMANDI','star','keys','']].filter(i=>!i[4]);
    it.forEach((q,i)=>uiBtn(660,60+i*100,560,88,q[0],()=>uiOpen(q[2]),{al:'left',ic:q[1],sub:q[3],fs:34}));uiBtn(660,60+it.length*100,560,72,'Esci dalla VR',vrLeave,{fs:28});
  },
  camp(){
    uiHead('CAMPAGNA','main');const all=vrMis(),c=vrUI.camp||(vrUI.camp=(all.find(m=>m.id===game.sel.mission)||all[0]).c),l=all.filter(m=>m.c===c);uiText(l.reduce((a,m)=>a+vrDone(m.id),0)+' / '+l.length*3,960,68,34,UL,'right',true);drawIcon(uiCx,GICON.star,970,48,38,24,UO);
    CAMPAIGNS.forEach((q,i)=>uiBtn(60+i*392,118,376,60,q.name,()=>{vrUI.camp=q.id;uiDraw();},{sel:q.id===c,fs:28}));
    l.slice(0,8).forEach((m,j)=>{const x=60+(j%4)*294,y=192+((j/4)|0)*300,i=all.indexOf(m),op=misOpenV(i),k=MAPC[m.map]||['#667','#223'];
      uiBtn(x,y,278,290,'',()=>{vrUI.mis=i;uiOpen('brief');},{off:!op,draw:(c,hv)=>{const g=c.createLinearGradient(0,y,0,y+150);g.addColorStop(0,op?k[0]:'#2a3238');g.addColorStop(1,op?k[1]:'#151a1e');c.fillStyle=g;c.fillRect(x+6,y+6,252,146);vTxt(c,m.n,x+24,y+72,96,op?'rgba(255,255,255,.92)':'rgba(255,255,255,.25)','left',true);
        const col=hv?'#14110c':op?'#fff':'#77828a';vWrap(c,op?m.name:'Bloccata',x+20,y+182,240,29,32,2,col,'left',true);vTxt(c,op?mapOf(m.map).name:'Completa la '+(m.n-1),x+20,y+(op?244:218),22,hv?'#3a2c18':UGR,'left',false,240);if(op)uiStars(x+20,y+258,vrDone(m.id),26);}});});
  },
  brief(){
    const m=vrMis()[vrUI.mis||0];if(!m){vrUI.screen='main';UIS.main();return;}vrUI.camp=m.c;uiHead(m.n+'. '+String(m.name).toUpperCase(),'camp');uiStars(60,122,vrDone(m.id),34);uiText(mapOf(m.map).name,190,140,28,UGR);
    const n=vWrap(uiCx,m.brief||'',60,196,1160,30,39,5,'#e8eef2');let y=196+n*39+22;uiText('OBIETTIVI',60,y,26,UO,'left',true);y+=42;
    (m.objs||[]).slice(0,6).forEach(o=>{uiCx.fillStyle=UO;uiCx.fillRect(62,y-5,10,10);uiText(o,90,y,28,'#fff','left',false,620);y+=40;});if(m.bonus&&m.bonus.t){drawIcon(uiCx,GICON.star,56,y-12,24,24,UO);uiText(m.bonus.t,90,y,26,UL,'left',false,620);}
    uiSel(760,Math.min(430,196+n*39+10),460,'Difficoltà','diff');uiText((m.xp||0)+' XP · '+(m.cr||0)+' crediti',760,590,28,UL);uiBtn(760,630,460,104,'INIZIA MISSIONE',()=>vrPlay({mode:'camp',map:m.map,mission:m.id}),{prim:1,fs:40});
  },
  play(){
    uiHead('GIOCA','main');const P=vrUI.pl||(vrUI.pl={mode:MODES[game.sel.mode]&&game.sel.mode!=='camp'?game.sel.mode:'coop',map:mapOf(game.sel.map).id}),ms=vrModes(false),w=(1160-(ms.length-1)*16)/ms.length;
    ms.forEach((k,i)=>uiBtn(60+i*(w+16),132,w,80,MODES[k].name||k,()=>{P.mode=k;uiDraw();},{sel:P.mode===k,fs:34}));vWrap(uiCx,MODES[P.mode].desc||'',60,240,1160,26,32,2,'#dfe7ec');
    const mp=Object.values(MAPS),mw=(1160-(mp.length-1)*16)/Math.max(3,mp.length);mp.slice(0,5).forEach((m,i)=>uiMapCard(60+i*(mw+16),304,mw,190,m,P.map===m.id,()=>{P.map=m.id;uiDraw();}));
    uiSel(60,520,370,'Difficoltà','diff');uiSel(455,520,370,'Durata','dur');if(!MODES[P.mode].noFoes)uiSel(850,520,370,'Nemici','foes');
    uiBtn(390,654,500,100,'AVVIA PARTITA',()=>vrPlay({mode:P.mode,map:P.map}),{prim:1,fs:42});
  },
  mp:uiDrawMp,
  cls(){
    uiHead('CLASSE','main');const l=vrCls(),sk=typeof SKILLS==='undefined'?{}:SKILLS;let cur=vrUI.cl||(typeof PROF!=='undefined'&&PROF.cls);if(!l.some(c=>c.id===cur))cur=l[0]&&l[0].id;
    l.slice(0,6).forEach((c,i)=>{const op=(c.lv||1)<=lvlV();uiBtn(60,132+i*104,400,92,c.name,()=>{vrUI.cl=c.id;if(op&&typeof PROF!=='undefined'){PROF.cls=c.id;if(typeof profSave==='function')profSave();}uiDraw();},{al:'left',ic:op?skGlyph(c.skill&&c.skill.id||c.skill):'shield',sub:op?(typeof PROF!=='undefined'&&PROF.cls===c.id?'In uso':''):'Dal livello '+c.lv,sel:c.id===cur,fs:34});});
    const c=l.find(q=>q.id===cur);if(!c)return;uiText(String(c.name).toUpperCase(),520,160,46,UO,'left',true);let y=214;y+=vWrap(uiCx,c.desc||'',520,y,700,28,36,3,'#e8eef2')*36+16;
    const S=typeof c.skill==='object'?c.skill:sk[c.skill];if(S){uiCx.fillStyle='rgba(95,224,255,.1)';uiCx.fillRect(520,y-6,700,140);drawIcon(uiCx,GICON[skGlyph((c.skill.id||c.skill)+' '+S.name)],540,y+34,64,24,'#5fe0ff');uiText(S.name,630,y+24,32,'#bff0ff','left',true);vWrap(uiCx,S.desc||'',630,y+60,570,24,30,3,'#dfe7ec');y+=160;}
    (c.perks||[]).slice(0,3).forEach(p=>{uiCx.fillStyle=UO;uiCx.fillRect(522,y+6,10,10);const a=Array.isArray(p)?p:[p.name||p,p.desc||''];uiText(a[0],550,y+12,28,'#fff','left',true);uiText(a[1],550,y+44,24,UGR,'left',false,660);y+=74;});
    const kit=typeof kitOf==='function'?kitOf(c.id):c.kit||[];uiText('ARMI',520,676,24,UO,'left',true);kit.filter(Boolean).slice(0,4).forEach((id,i)=>{const x=520+i*178;uiCx.fillStyle='rgba(255,255,255,.07)';uiCx.fillRect(x,694,166,72);drawIcon(uiCx,WICON[id]||WICON.rifle,x+31,698,104,64,'#fff');uiText(IDX[id]===undefined?id:W[IDX[id]].short,x+83,752,20,UGR,'center');});
  },
  set(){
    uiHead('IMPOSTAZIONI',game.state==='menu'?'main':'pause');const L=60,Q=660,w=560;
    uiText('MOVIMENTO',L,150,26,UO,'left',true);uiToggle(L,172,w,'Rotazione','turn',['A scatti','Fluida']);
    if(SET.turn)uiStep(L,250,w,'Velocità di rotazione',SET.tspd+'°/s',d=>{SET.tspd=clamp(SET.tspd+d*15,45,180);vrSave();});else uiStep(L,250,w,'Angolo dello scatto',SET.snap+'°',d=>{SET.snap=clamp(SET.snap+d*15,15,60);vrSave();});
    uiToggle(L,328,w,'Bordi scuri in movimento','vig');uiToggle(L,406,w,'Gioco da seduto','seat');uiStep(L,484,w,'Altezza degli occhi',(SET.vrH>0?'+':'')+Math.round(SET.vrH*100)+' cm',d=>{SET.vrH=clamp(Math.round((SET.vrH+d*.05)*100)/100,-.3,.9);vrSave();});
    uiText('Da seduto la vista sale da sola all’altezza di chi sta in piedi.',L,580,22,UGR,'left',false,w);
    uiText('COMANDI E AUDIO',Q,150,26,UO,'left',true);uiToggle(Q,172,w,'Mano dell’arma','lefty',['Destra','Sinistra']);uiToggle(Q,250,w,'Vibrazione','hapt');
    uiStep(Q,328,w,'Volume',Math.round(SET.vol*100)+'%',d=>{$('vol').value=clamp(+$('vol').value+d*.1,0,1);$('vol').dispatchEvent(new Event('input'));});
    if(game.state==='menu'){uiSel(Q,412,w,'Difficoltà','diff');uiSel(Q,520,w,'Durata delle partite','dur');}
  },
  keys(){
    uiHead('COMANDI',game.state==='menu'?'main':'pause');const l=SET.lefty,A=['Stick','Spingi lo stick','Grilletto','Grip',l?'A':'X',l?'B':'Y'],Bq=['Stick','Spingi lo stick','Grilletto','Grip',l?'X':'A',l?'Y':'B'];
    const off=['Muoviti; avanti a fondo corri','Abilità della classe','Prendi o scambia arma','Mira o alza lo scudo','Arma successiva','Pausa'],dom=['Gira; su e giù cambia arma','Granata rapida','Fuoco, lancio, coltello','Mira o alza lo scudo','Salta','Ricarica'];
    [[l?'CONTROLLER DESTRO':'CONTROLLER SINISTRO',A,off,60],[l?'CONTROLLER SINISTRO':'CONTROLLER DESTRO',Bq,dom,660]].sort((a,b)=>l?b[3]-a[3]:0).forEach(([t,k,d,x0],n)=>{const x=60+n*600;uiText(t,x,158,28,UO,'left',true);k.forEach((s,i)=>{uiCx.fillStyle='rgba(255,255,255,'+(i%2?.04:.09)+')';uiCx.fillRect(x,182+i*76,560,70);uiText(s,x+18,218+i*76,s.length===1?40:26,UL,'left',true,190);uiText(d[i],x+212,218+i*76,28,'#fff','left',false,336);});});
    uiText('Per accovacciarti abbassati davvero. Ogni arma si tiene con una mano sola.',60,690,28,'#dfe7ec');uiText('Il polso della mano libera mostra mappa, obiettivo, salute e munizioni.',60,730,28,'#dfe7ec');
  },
  pause(){
    uiHead('PAUSA');const O=game.ob;if(O.t){uiText(O.t,60,160,34,UL,'left',true,560);const n=vWrap(uiCx,O.s||'',60,204,540,28,34,2,'#e8eef2');if(O.sd&&O.sd[0])vWrap(uiCx,'★ '+O.sd[0],60,210+n*34,540,24,28,2,SDC[O.sd[1]]||SDC[0]);}
    uiCx.save();uiCx.beginPath();uiCx.rect(60,320,540,420);uiCx.clip();const pl=mapPlan(),k=420/pl.width;uiCx.drawImage(pl,120,320,420,420);const px=q=>120+(q+MAP.b+2)*MPX*k,pz=q=>320+(q+MAP.b+2)*MPX*k;for(const e of O.m){uiCx.fillStyle=mkCol(e);uiCx.beginPath();uiCx.arc(px(e[2]),pz(e[4]),11,0,6.283);uiCx.fill();if(e[1].length===1)uiText(e[1],px(e[2]),pz(e[4])+1,18,'#111','center',true);}
    uiCx.translate(px(player.pos.x),pz(player.pos.z));uiCx.rotate(-player.yaw);uiCx.fillStyle='#fff';uiCx.beginPath();uiCx.moveTo(0,-15);uiCx.lineTo(10,11);uiCx.lineTo(-10,11);uiCx.closePath();uiCx.fill();uiCx.restore();
    uiBtn(680,150,540,104,'RIPRENDI',uiResume,{prim:1,fs:44});uiBtn(680,274,262,84,'Impostazioni',()=>uiOpen('set'),{fs:29});uiBtn(958,274,262,84,'Comandi',()=>uiOpen('keys'),{fs:29});
    if(MP.on&&MP.room)uiText('Stanza '+MP.room.code,950,410,40,UL,'center',true);uiBtn(680,450,540,84,'Abbandona partita',()=>uiOpen('confirm'),{fs:32});uiBtn(680,550,540,84,'Esci dalla VR',vrLeave,{fs:32});
  },
  confirm(){
    uiText('ABBANDONARE?',640,230,72,'#fff','center',true);uiText(MP.on&&MP.host?'Sei il leader: la partita finisce per tutti.':MP.on?'Lascerai la squadra: gli altri continuano.':'Perderai i progressi di questa partita.',640,320,32,UL,'center');
    uiBtn(220,430,400,108,'Sì, abbandona',vrQuit,{fs:36});uiBtn(660,430,400,108,'CONTINUA A GIOCARE',uiResume,{prim:1,fs:32});
  },
  end(){
    const E=game.end||{h3:$('deadh3').textContent,h1:$('deadh1').textContent,lines:$('deadtxt').innerHTML.split(/<br\s*\/?>/)},pl=t=>String(Array.isArray(t)?t.join(': '):t).replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ').replace(/&#(\d+);/g,(m,n)=>String.fromCharCode(n)).replace(/\s+/g,' ').trim();
    uiText(String(E.h3||'').toUpperCase(),640,86,32,UO,'center',true,1100);uiText(E.h1||'',640,158,76,E.win===false?'#ff9284':'#fff','center',true,1160);if(E.stars)uiStars(640-114,206,E.stars,72);
    let y=E.stars?326:250;(E.lines||[]).map(pl).filter(Boolean).slice(0,4).forEach(t=>{uiText(t,640,y,31,'#e8eef2','center',false,1100);y+=44;});
    if(E.xp||E.cr){uiCx.fillStyle='rgba(255,184,102,.12)';uiCx.fillRect(290,498,700,86);uiText('+'+(E.xp||0)+' XP',465,541,46,UO,'center',true);uiText('+'+(E.cr||0)+' crediti',800,541,40,UL,'center',true);}
    const l=vrMis(),nx=game.mode==='camp'&&E.win&&!MP.on&&nextMission(game.mission),ni=nx?l.indexOf(nx):0;if(ni&&l[ni]){uiBtn(60,624,370,104,'RIPETI',()=>{uiClose();startGame();},{fs:32});uiBtn(450,624,440,104,'PROSSIMA MISSIONE',()=>{quitToMenu();vrUI.mis=ni;uiOpen('brief');},{prim:1,fs:34});uiBtn(910,624,310,104,'MENU',vrQuit,{fs:32});return;}
    if(!MP.on)uiBtn(180,624,440,104,'GIOCA ANCORA',()=>{uiClose();startGame();},{fs:36});uiBtn(MP.on?420:660,624,440,104,'TORNA AL MENU',vrQuit,{prim:1,fs:36});
  },
};
function uiDraw(){
  const c=uiCx;vrUI.regs=[];c.clearRect(0,0,1280,800);const g=c.createLinearGradient(0,0,0,800);g.addColorStop(0,'rgba(13,20,27,.97)');g.addColorStop(1,'rgba(6,9,13,.97)');vRound(c,3,3,1274,794,22,g,'rgba(255,184,102,.75)',4);
  (UIS[vrUI.screen]||UIS.main)();uiTex.needsUpdate=true;
}
function uiOpen(screen){
  vrUI.screen=screen;vrUI.hover=-1;const was=vrUI.open;vrUI.open=true;uiMesh.visible=true;
  if(!was)uiPlace();
  if(screen==='pause'&&(game.state==='playing'||game.state==='down')){VR.pausing=true;pauseGame();VR.pausing=false;}
  vrBack.visible=true;
  uiDraw();
}
// the panel stands 1.9 m in front of the eyes, wherever you are and however you are turned
function uiPlace(){
  camera.getWorldPosition(_t1);camera.getWorldDirection(_d);const a=Math.atan2(-_d.x,-_d.z);uiMesh.position.set(_t1.x-Math.sin(a)*1.9,_t1.y-.08,_t1.z-Math.cos(a)*1.9);uiMesh.rotation.set(0,a,0);vrUI.away=0;
}
function uiFollow(dt){ // you turned round, walked off or recentred the headset: the panel comes back in front of you
  camera.getWorldPosition(_t1);camera.getWorldDirection(_d);const x=uiMesh.position.x-_t1.x,z=uiMesh.position.z-_t1.z,off=Math.abs(angDiff(Math.atan2(-x,-z),Math.atan2(-_d.x,-_d.z)))>1||Math.hypot(x,z)>3||Math.hypot(x,z)<.7||Math.abs(uiMesh.position.y-_t1.y)>.6;
  vrUI.away=off?(vrUI.away||0)+dt:0;if(vrUI.away>.45)uiPlace();
}
function uiClose(){VR.hold=true;vrUI.open=false;uiMesh.visible=false;uiRay.visible=false;vrBack.visible=false;}
function uiResume(){uiClose();if(game.state==='paused')resumeGame();}
function vrUiUpdate(dt){
  if(vrUI.wait>0){uiMesh.visible=vrUI.open&&--vrUI.wait===0;if(vrUI.wait)return;if(VR.face!==null){vrFace(VR.face);VR.face=null;vrStand(player);rig.updateMatrixWorld(true);}VR.hx=camera.position.x;VR.hz=camera.position.z;uiPlace();}
  const L=vrC.find(c=>c.userData.hand&&c.userData.hand!==vrDom()&&c.userData.gp),R=VR.ctl&&VR.ctl.userData.gp?VR.ctl:L,gpR=R&&R.userData.gp,pv=VR.prevUI; // the weapon's controller is off: the other one points
  const bR=i=>!!(gpR&&gpR.buttons[i]&&gpR.buttons[i].pressed),bL=i=>!!(L&&L.userData.gp.buttons[i]&&L.userData.gp.buttons[i].pressed);
  const yEdge=bL(5)&&!pv.y,tEdge=bR(0)&&!pv.t;pv.y=bL(5);pv.t=bR(0);
  if(game.state==='dead'&&!(vrUI.open&&vrUI.screen==='end'))uiOpen('end');
  if(yEdge){if(!vrUI.open&&(game.state==='playing'||game.state==='down'))uiOpen('pause');else if(vrUI.open&&game.state==='paused')uiResume();}
  if(!vrUI.open)return;
  vrBack.visible=true;camera.getWorldPosition(vrBack.position);vrBack.material.opacity=(game.state==='menu'||game.state==='dead')?1:.6;
  uiFollow(dt);vrUI.t-=dt;if(vrUI.t<=0){vrUI.t=.5;if(vrUI.screen==='mp'||MP.on)uiDraw();} // lobby players, messages...
  let hv=-1;uiRay.visible=!!R;
  if(R){R.getWorldPosition(_t1);R.getWorldQuaternion(_vq);_d.set(0,0,-1).applyQuaternion(_vq);uiRC.set(_t1,_d);
    const h=uiRC.intersectObject(uiMesh,false)[0];let len=3;
    if(h){len=h.distance;const x=h.uv.x*1280,y=(1-h.uv.y)*800;hv=vrUI.regs.findIndex(g=>x>=g.x&&x<=g.x+g.w&&y>=g.y&&y<=g.y+g.h);}
    uiRay.position.copy(_t1).addScaledVector(_d,len/2);uiRay.scale.set(1,1,len);uiRay.lookAt(_t2.copy(_t1).addScaledVector(_d,len));}
  if(hv!==vrUI.hover){vrUI.hover=hv;uiDraw();}
  if(tEdge&&hv>=0){vrPulse(R,.5,30);vrUI.regs[hv].fn();}
}
$('vrbtn').onclick=$('vrbtn2').onclick=enterVR;
if(navigator.xr&&navigator.xr.isSessionSupported)navigator.xr.isSessionSupported('immersive-vr').then(ok=>{if(ok){show('vrbtn',true);show('vrbtn2',true);}}).catch(()=>{});

window.__hud={composer,updateHud,aimT,killFeed,banner,feed,updateMarkers,WICON,GICON,SET,uiCv,vrCv,vmCv,vrMsg,portrait,vrAttach,radioS,medalS}; // test hooks, like __game in 95-boot.js
