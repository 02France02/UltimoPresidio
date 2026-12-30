/* ================================================================== CUNNING: sentries, alarm, sabotage, disguises (campaign). Runs on the host; the guests see it through game.ob */
// A step with quiet:1 is played in the shadows. Every sentry has a suspicion (n.al 0..1): it rises while he sees or hears something, he goes and looks (n.inv), at 1 he
// grabs the radio (n.call seconds): dead before the end = no alarm. Alarm: the men around wake up and a few reinforcements come (flow); CALM seconds without seeing anybody and it is over.
const SEE=19,CALL=2.4,CALM=14,HEAR=32; // metres of sight of somebody standing, seconds of the call, seconds to calm down, metres at which a shot is heard
const TC={alert:0,lost:false,seenT:0,dark:false,dis:new Set(),ops:[],loud:new Map(),said:{}}; // dis: ids of the players in a stolen uniform; loud: id -> time of the last noise
const quietStep=()=>game.mode==='camp'&&!isGuest()&&!!CP.S&&!!CP.S.s.quiet;
const once=(k,who,t)=>{if(!TC.said[k]){TC.said[k]=1;radio(who,t);}};
const isSen=n=>n.alive&&n.sl;
const wake=n=>{if(!n.sl)return;n.sl=0;n.hold=false;n.call=0;n.inv=null;n.fireT=rand(.5,1.4);if(!n.h0)return;const lost=n.maxHp-n.hp;n.maxHp=n.h0;n.hp=Math.max(1,n.h0-lost);}; // off guard one good shot is enough; awake it has its full health
function toSentry(n,p0,way){ // becomes (again) a man who walks his round. way: list of points, otherwise he goes back and forth
  n.sl=1;n.h0=n.maxHp;n.maxHp=Math.min(n.maxHp,32);n.hp=Math.min(n.hp,n.maxHp);n.way=way||[p0,mnSpot(p0[0],p0[1],3,8)];n.wi=0;n.wt=rand(3,6);n.al=0;n.call=0;n.inv=null;n.goal=null;n.burst=0;n.sy=n.yaw;}
function groupPost(n,s,o){const q=nearAny(s[0],s[1]).p;toSentry(n,s,o.way&&o.way.map(place));if(o.yaw!==undefined)n.sy=n.y0=o.yaw;else n.sy=n.y0=Math.atan2(s[0]-q.x,s[1]-q.z)+rand(-.8,.8);} // at first they look away from the players
function look(n,x,z,t=4){n.inv=[x,z];n.invT=t;n.invM=time+16;} // goes and sees what is there
// ---- senses
const _tq=new V3();
function seesPl(n,id,q,c,cr,run){ // how fast the suspicion rises because of this player (0 = he does not see him)
  const p=n.obj.position,dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz),low=cr>.5,cam=n.kind==='telecamera';if(cam&&TC.dark)return 0;
  let R=(cam?15:SEE)*(low&&!cam?.5:1)*(TC.dark?.5:1);if(TC.dis.has(id)&&time-(TC.loud.get(id)??-9)>3)R=n.K.boss||/^(scudato|corazzato)$/.test(n.kind)?8:cam?0:3.4; // officers know the faces of their men
  if(d>R)return 0;if(!cam&&run&&d<6)return .5; // footsteps running behind him
  if(d>=1.6||cam){if((dx*Math.sin(n.sy)+dz*Math.cos(n.sy))/(d||1)<(cam?.82:.5)||q.y>p.y+(cam?9:5))return 0;_tq.set(p.x,p.y+(cam?2.9:1.6),p.z);if(segBlocked(_tq,c)||smokeBlocks(_tq,c))return 0;}
  return (d<5?1.5:d<11?.62:.33)*(low?.6:1);}
function noise(x,z,r,k=.45){ // something is heard: who is near goes and looks. k: how much it worries them
  if(!quietStep())return;for(const n of npcs)if(isSen(n)&&!n.K.still&&n.team==='e'){const p=n.obj.position,d=Math.hypot(p.x-x,p.z-z);if(d<r&&!(n.call>0)){n.al=Math.min(.95,Math.max(n.al||0,.35)+k*(1-d/r*.6));const s=mnNear(x,z);look(n,s[0],s[1]);}}}
function shotNoise(id,x,z,quiet){if(!quietStep())return;if(!quiet){TC.loud.set(id,time);once('rum','Vega','Questo l’hanno sentito. Con il silenziatore, la lama o la balestra resti un fantasma.');}noise(x,z,quiet?6:HEAR,quiet?.1:.6);}
const uniform=n=>n.K.hum&&!n.K.still;
function sentryTick(dt){
  if(!quietStep())return;let near=null;
  for(const n of npcs){if(!isSen(n)||n.team!=='e')continue;const p=n.obj.position,cam=n.kind==='telecamera';n.fireT=Math.max(n.fireT||0,1.3);n.burst=0;n.hold=true;let v=0,to=null;
    if(cam)n.sy=n.y0+(n.call>0?0:Math.sin(time*.55+n.id)*.95);
    else if(n.call>0||n.ill>0){}
    else if(n.inv){to=n.inv;const d=Math.hypot(to[0]-p.x,to[1]-p.z);
      if(d<(n.invR||1.7)||time>n.invM){to=null;n.invT-=dt;if(!n.drink)n.sy+=Math.sin(time*1.7+n.id)*dt*1.6;if(n.invT<=0){n.inv=null;n.invR=0;n.wt=rand(.5,1.5);}}}
    else{n.wt-=dt;if(n.wt<=0){to=n.way[n.wi];if(Math.hypot(to[0]-p.x,to[1]-p.z)<1||n.wt<-22){to=null;n.wi=(n.wi+1)%n.way.length;n.wt=n.way.length>2?rand(1.5,4):rand(2,5);}}}
    if(to&&mnDir(p.x,p.z,to[0],to[1],_mn)){v=n.inv?2.3:1.5;n.sy+=angDiff(Math.atan2(_mn.x,_mn.z),n.sy)*Math.min(1,dt*(n.inv?6:4));}
    n.vel.x=v?Math.sin(n.sy)*v:0;n.vel.z=v?Math.cos(n.sy)*v:0;n.yaw=n.sy;n.obj.rotation.y=n.sy;
    if(n.ill>0){n.ill-=dt;n.al=0;if(n.ill<=0)quietKill(n,n.illBy);continue;}
    let s=0,q=null;if(player.alive){const a=seesPl(n,me(),player.pos,chest,player.crouchT,player.sprinting);if(a>s){s=a;q=player.pos;}}
    for(const r of MP.remotes.values())if(r.alive&&!(time<r.cloakU)){const a=seesPl(n,r.id,r.pos,r.chest,r.crouch,Math.hypot(r.vel.x,r.vel.z)>5.4);if(a>s){s=a;q=r.pos;}}
    if(player.cloak&&q===player.pos)s=0;
    if(n.hp<n.maxHp){s=Math.max(s,9);q=q||nearAny(p.x,p.z).p;}
    if(n.call>0){if(q)n.sy+=angDiff(Math.atan2(q.x-p.x,q.z-p.z),n.sy)*Math.min(1,dt*8);n.call-=dt;if(n.call<=0){n.call=0;alarm(n);return;}continue;}
    n.al=clamp((n.al||0)+(s?s*dt*(dm().cd<1?1.15:1):-dt*(n.inv?.04:.22)),0,1);if(s&&s<9&&(!near||n.al>near))near=n.al;
    if(s&&n.al>.4&&!cam){if(!n.inv){foeSnd('huh',p);once('sos','Vega','Una guardia si è insospettita e viene a guardare. Esci dalla sua vista e aspetta che si calmi.');}look(n,...mnNear(q.x,q.z));}
    if(s&&n.al>.25&&!to&&!cam)n.sy+=angDiff(Math.atan2(q.x-p.x,q.z-p.z),n.sy)*Math.min(1,dt*3);
    if(n.al>=1){n.call=cam?1.5:CALL;SND.beep(3);mpEv(['tk']);once('rad','Vega','Sta chiamando rinforzi alla radio! Eliminalo prima che finisca.');}}
}
NETA.tk=()=>SND.beep(3);
const quietKill=(n,by)=>damageSoldier(n,9999,_tq.set(Math.sin(n.yaw)*.01,0,Math.cos(n.yaw)*.01).clone(),0,by||me());
function alarm(by){
  const q=by.obj.position,S=CP.S;TC.alert=CALM;TC.lost=false;TC.seenT=time;TC.dis.clear();for(const n of npcs)if(isSen(n)&&n.kind!=='telecamera'&&n.team==='e'&&Math.hypot(n.obj.position.x-q.x,n.obj.position.z-q.z)<30){wake(n);n.goal=null;}
  if(by.kind==='telecamera')by.al=0;S.fc=3;banner('ALLARME','Ti hanno scoperto',2.4);mpEv(['ban','ALLARME','Ti hanno scoperto']);SND.beep(4);
  if(CP.quiet){CP.quiet=false;radio('Vega','Allarme! Respingili oppure nasconditi: se ti perdono di vista per un po’ tornano ai loro posti.');}
}
function alertTick(dt){ // the alarm ends when nobody sees the players any more
  if(!quietStep()||TC.alert<=0)return;const up=npcs.filter(n=>n.alive&&n.team==='e'&&!n.sl&&uniform(n));
  if((TC.ck=(TC.ck||0)-dt)<=0){TC.ck=.25;const l=[[player.alive&&!player.cloak,chest],...[...MP.remotes.values()].map(r=>[r.alive&&!(time<r.cloakU),r.chest])]; // does anybody really have a player in sight?
    if(up.some(n=>{const p=n.obj.position;_tq.set(p.x,p.y+1.5,p.z);return l.some(([a,c])=>a&&_tq.distanceTo(c)<34&&!segBlocked(_tq,c)&&!smokeBlocks(_tq,c));}))TC.seenT=time;}
  TC.lost=time-TC.seenT>3; // out of sight for a while: they only know where they saw them last (pickTarget, acquire)
  if(!TC.lost)TC.alert=CALM;else TC.alert-=dt*(up.length?1:3);
  if(TC.alert<=0){TC.alert=0;TC.lost=false;for(const n of up)if(!n.boss)toSentry(n,[n.obj.position.x,n.obj.position.z],n.way);banner('CESSATO ALLARME','Ti hanno perso',2.2);mpEv(['ban','CESSATO ALLARME','Ti hanno perso']);once('calmo','Bit','Ti hanno perso. Puoi ricominciare dal piano.');}
}
function sentryDead(u){ // who sees a companion fall comes to look
  if(!u.sl||!quietStep())return;const q=u.obj.position;_tq.set(q.x,q.y+1,q.z);const c=_tq.clone();
  for(const n of npcs)if(n!==u&&isSen(n)&&!n.K.still&&!n.drink&&!(n.ill>0)){const p=n.obj.position,dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);if(d<13&&(dx*Math.sin(n.sy)+dz*Math.cos(n.sy))/(d||1)>.35&&!segBlocked(n.eye.set(p.x,p.y+1.6,p.z),c)){n.al=Math.max(n.al||0,.8);look(n,...mnNear(q.x,q.z));}}}

// ---------------------------------------------------------------- opportunities: ops of a step, used with the "take" key. {k, at, on, nm, t}: nm label of the marker, t what the key does
//   luce   switchboard: no light, no cameras, no turrets; the guards see half as far and one goes to the panel
//   esca   something that makes noise: the three nearest guards go there for a while (again after 25 s)
//   divisa a uniform: the guards let you pass, unless you come very close, fire a loud shot or meet an officer
//   carico a hanging load: falls on `on` and takes with it who is under it (a boss loses 55%); it looks like an accident
//   carica an explosive to leave there and blow up from afar with the same key
//   veleno something to drink: two guards come for it and do not get up again
const OPK={luce:{nm:'Quadro elettrico',t:'staccare la corrente',p:'quadro'},esca:{nm:'Diversivo',t:'attirare le guardie',p:'esca'},divisa:{nm:'Divisa nemica',t:'indossare la divisa',p:'divisa'},carico:{nm:'Carico sospeso',t:'sganciare il carico',p:'leva'},carica:{nm:'Punto per la carica',t:'piazzare la carica',p:'c4'},veleno:{nm:'Bevande',t:'avvelenare le bevande',p:'veleno'}};
function opsReset(S,keep){TC.ops=(S.s.ops||[]).map((o,i)=>{const p=place(o.at),b=o.on?place(o.on):null;return Object.assign({},OPK[o.k],o,{id:'q'+S.i+'_'+i,x:p[0],z:p[1],bx:b&&b[0],bz:b&&b[1],yw:o.yaw??r2(Math.round(Math.atan2(-p[0],-p[1])/1.5708)*1.5708),st:0,c:0});});
  TC.alert=0;TC.lost=false;TC.seenT=time;TC.loud.clear();if(!keep)TC.dis.clear();if(S.s.light)TC.dark=false;}
const armed=()=>TC.ops.filter(o=>o.k==='carica'&&o.st===1).length+(CP.S.boom?1:0);
const useList=()=>{const l=TC.ops.filter(o=>o.st===0&&!(o.k==='luce'&&TC.dark)).map(o=>[o.id,r2(o.x),r2(o.z),2.3,o.t,o.k==='divisa'?1:0]);for(const u of CP.S.us||[])if(!u.done)l.push([u.id,r2(u.x),r2(u.z),2.4,u.t,0]);if(armed())l.push(['boom',0,0,0,'far esplodere '+(armed()>1||CP.S.boom>1?'le cariche':'la carica'),0]);return l;};
function useOp(id,by,x,z){ // host: a player presses the key. x,z: where he is
  if(game.mode!=='camp'||!CP.S)return;const S=CP.S,far=o=>Math.hypot(o.x-x,o.z-z)>3.4;
  if(id==='boom'){if(!armed())return;const l=TC.ops.filter(o=>o.k==='carica'&&o.st===1);l.forEach((o,i)=>{o.st=2;after(i*.25,()=>explode(new V3(o.x,.7,o.z),7,95,null,by));});if(S.boom&&S.s.k==='plant')S.pts.forEach((p,i)=>{p.fuse=.05+i*.3;});S.boom=0;SND.beep(1);return;}
  const u=(S.us||[]).find(u=>u.id===id);if(u){if(!u.done&&!far(u)){u.done=true;SND.gun('tap');awardAll('obj',60,'Fatto');if(S.s.eff)opDo({k:S.s.eff,x:u.x,z:u.z},by);}return;}
  const o=TC.ops.find(o=>o.id===id);if(!o||o.st||far(o)||(o.k==='divisa'&&TC.dis.has(by)))return;opDo(o,by);awardAll('obj',40,o.done||o.nm);}
function opDo(o,by){
  if(o.k==='luce'){TC.dark=true;o.st=1;foeSnd('powerOff',new V3(o.x,1,o.z));once('buio','Bit','Corrente staccata: telecamere spente e le guardie vedono la metà. Una andrà al quadro.');
    after(5,()=>{const n=closest(o,30,1)[0];if(n&&quietStep())look(n,...mnNear(o.x,o.z),7);});}
  else if(o.k==='esca'){o.st=1;o.c=12;o.nt=0;}
  else if(o.k==='divisa'){TC.dis.add(by);once('div','Vega','Con quella divisa ti lasciano passare. Non avvicinarti troppo, non sparare e gira al largo dagli ufficiali.');}
  else if(o.k==='carica'){o.st=1;once('c4','Vega','Carica piazzata. Quando sei lontano premi lo stesso tasto e salta tutto.');}
  else if(o.k==='veleno'){o.st=1;o.c=40;o.by=by;o.l=closest(o,34,2);o.l.forEach((n,i)=>after(1.5+i*2,()=>{if(isSen(n)){look(n,...mnNear(o.x,o.z),5);n.invR=2.3;n.drink=true;}}));}
  else if(o.k==='carico'){o.st=1;o.c=.75;o.by=by;}
}
const closest=(o,r,k)=>npcs.filter(n=>isSen(n)&&n.team==='e'&&!n.K.still&&!(n.call>0)&&Math.hypot(n.obj.position.x-o.x,n.obj.position.z-o.z)<r).sort((a,b)=>Math.hypot(a.obj.position.x-o.x,a.obj.position.z-o.z)-Math.hypot(b.obj.position.x-o.x,b.obj.position.z-o.z)).slice(0,k);
function opsTick(dt){for(const o of TC.ops){if(o.st!==1)continue;
  if(o.k==='esca'){o.c-=dt;o.nt-=dt;if(o.c>0&&o.nt<=0){o.nt=1.1;foeSnd('lure',_tq.set(o.x,1,o.z));for(const n of closest(o,HEAR,3))if(!n.inv||n.inv.o!==o){look(n,...mnNear(o.x,o.z),Math.max(3,o.c));n.inv.o=o;}}if(o.c<-25)o.st=0;}
  else if(o.k==='veleno'){o.c-=dt;for(const n of o.l)if(isSen(n)&&n.drink&&!(n.ill>0)&&Math.hypot(n.obj.position.x-o.x,n.obj.position.z-o.z)<2.6){n.ill=3.5;n.illBy=o.by;n.drink=false;}if(o.c<=0)o.st=2;}
  else if(o.k==='carico'){o.c-=dt;if(o.c<=0){o.st=2;mpEv(['cr',r2(o.bx),r2(o.bz)]);crashFx(o.bx,o.bz);
    for(const n of npcs.slice())if(n.alive&&n.team==='e'&&Math.hypot(n.obj.position.x-o.bx,n.obj.position.z-o.bz)<3.3+(n.boss?1.5:0)){if(n.boss)damageSoldier(n,n.maxHp*.55/dm0(n),null,false,o.by);else quietKill(n,o.by);}
    noise(o.bx,o.bz,22,.1);}}}}
const dm0=n=>n.K.armor?.75:1; // what the armour lets through of a blow from above
function crashFx(x,z){const d=Math.hypot(x-player.pos.x,z-player.pos.z);SND.boom(d+16);SND.brk('metal',d,true);player.shake=Math.min(1.2,player.shake+clamp(1-d*.05,0,1));for(let i=0;i<16;i++){const a=i/16*6.283;smoke.add(x+Math.cos(a),.2,z+Math.sin(a),Math.cos(a)*5,rand(.3,1.4),Math.sin(a)*5,rand(1,2),.6,2.4,.46,.41,.35,.45,-.05,3);}if(d<2.6)hurt(80,{x,z});}
NETA.cr=(x,z)=>{if(Number.isFinite(x)&&Number.isFinite(z))crashFx(x,z);};
SND.lure=(d,pan)=>{const g=.3/(1+d*.07);sTone(.14,{type:'triangle',f0:880,gain:g,pan});sTone(.14,{type:'triangle',f0:660,gain:g,delay:.18,pan});};
SND.powerOff=(d,pan)=>{const g=1/(1+d*.05);sNoise(.12,{type:'bandpass',f0:1800,f1:500,q:2,gain:.4*g,pan});sTone(.6,{type:'triangle',f0:220,f1:50,gain:.3*g,pan});};
SND.huh=(d,pan)=>{const g=.4/(1+d*.05);sTone(.11,{type:'triangle',f0:190,f1:240,gain:g,pan});sTone(.13,{type:'triangle',f0:240,f1:180,gain:g,delay:.12,pan});};
// ---- the key: the nearest thing of the list on the player's side
function useNear(){const l=game.state==='playing'&&game.mode==='camp'&&game.ob.u||[];game.use=null;let bd=9;for(const e of l){if(e[0]==='boom'){if(!game.use)game.use=e;continue;}if(e[5]&&(game.ob.di||[]).includes(me()))continue;const d=Math.hypot(e[1]-player.pos.x,e[2]-player.pos.z);if(d<e[3]&&d<bd){bd=d;game.use=e;}}}
function useKey(){if(!game.use){takeWeapon();return;}if(game.use[0]==='boom'&&game.swapId){takeWeapon();return;}const p=player.pos;SND.gun('tap');if(isGuest())mpToHost(['use',game.use[0]]);else useOp(game.use[0],me(),p.x,p.z);}
NETH.use=(from,id)=>{const r=MP.remotes.get(from);if(r&&r.alive&&typeof id==='string')useOp(id,from,r.pos.x,r.pos.z);};
function tacticsShow(o){ // what the players see
  const S=CP.S;o.u=useList();o.di=[...TC.dis];o.dk=TC.dark?1:0;
  for(const q of TC.ops){o.o.push([q.id,q.p,r2(q.x),r2(q.z),q.yw,q.st,0]);if(q.k==='carico')o.o.push([q.id+'g','gru',r2(q.bx),r2(q.bz),0,q.st,0]);if(q.st===0&&!(q.k==='luce'&&TC.dark))mark(o,q.id,'idea',q.x,2.1,q.z,q.nm,0,0);else if(q.k==='carica'&&q.st===1)mark(o,q.id,'bomb',q.x,1.8,q.z,'Carica',0,1);}
  o.hs=0;if(!S.s.quiet)return;o.hs=TC.alert>0?4:1;
  const l=npcs.filter(n=>isSen(n)&&n.team==='e'&&(n.al>.05||n.call>0||n.inv)).sort((a,b)=>(b.call>0)-(a.call>0)||b.al-a.al);if(l.length&&o.hs<4)o.hs=l[0].call>0?3:l[0].al>.3||l[0].inv?2:1;
  l.slice(0,5).forEach(n=>{const p=n.obj.position;mark(o,'e'+n.id,'eye',p.x,p.y+(n.kind==='telecamera'?3.7:2.35),p.z,n.call>0?'Chiama!':'',n.call>0?1:n.al,n.call>0?2:n.al>.4||n.inv?3:0);});}
const HS_TXT=['','Nascosto','Sospetto','Chiama rinforzi','Allarme'];

// ---- security camera: turns left and right, no weapon; one shot breaks it, without current it is blind
const camParts=()=>[['frame',CYY(.05,2.8,8),0,1.4,0],['frame',B(.34,.06,.34),0,.03,0]];
ET.telecamera={label:'Telecamera',desc:'Gira la testa: passa quando guarda altrove, rompila con un colpo o stacca la corrente',score:40,hp:18,speed:0,range:[0,1],dmg:0,bspd:1,burst:[0,0],burstDt:1,cd:[9,9],acc:1,sight:0,still:true,metal:true,noTag:true,noDrop:true,r:.4,h:3.1,hit:[[2.9,.34,1]],
  build(){const g=parts('campole',camParts),h=new THREE.Group();h.add(parts('camhead',()=>[['shell',B(.2,.18,.46),0,0,.05],['off',CYZ(.075,.06,12),0,0,.3],['frame',B(.24,.03,.5),0,.11,.06]]));const l=new THREE.Mesh(bx(.05,.05,.02),PM('red'));l.position.set(.07,.05,.29);h.add(l);
    const c=new THREE.Mesh(camCone(),PM('laser').clone());c.material.opacity=.10;h.add(c);h.position.y=2.9;h.rotation.x=.16;g.add(h);return {g,h,L:l,c,hk:0,hd:1};},
  anim(n){const on=!game.ob.dk;n.s.L.visible=on&&Math.sin(time*5)>-.4;n.s.c.visible=on;},upd(n,dt){n.K.anim(n,dt);},
  die(n){if(!n.boomed){n.boomed=true;n.s.h.visible=false;sparks(_tq.copy(n.obj.position).setY(2.9),16,4);}n.dying+=1/60;if(n.dying>2&&!isGuest())removeSoldier(n);}};
let camG=null;function camCone(){if(!camG){camG=new THREE.ConeGeometry(4.4,11,20,1,true);camG.translate(0,-5.5,0);camG.rotateX(-Math.PI/2);}return camG;}
// ---- props of the opportunities
Object.assign(PK,{
  quadro:{box:[.9,1.9,.45],make(){const g=parts('quadro',()=>{const l=[['shell',B(.9,1.7,.4),0,1,0],['frame',B(1,.12,.5),0,.06,0],['hazard',B(.86,.12,.02),0,1.72,.21],['off',B(.62,.8,.02),0,1.1,.205],['steel',B(.06,.3,.08),.34,.95,.24]];for(let i=0;i<8;i++)l.push(['frame',B(.09,.14,.05),-.22+(i%4)*.15,1.3-((i/4)|0)*.28,.22]);for(const s of[-1,1])l.push(['frame',CYY(.035,1.4,8),s*.3,2.5,-.05]);return l;});
      g.l=new THREE.Mesh(bx(.1,.06,.03),PM('green'));g.l.position.set(0,1.58,.21);g.add(g.l);return g;},upd(g,st){g.l.material=PM(st||game.ob.dk?'red':'green');}},
  esca:{box:[.8,1,.5],make(){const g=parts('esca',()=>[['olive',B(.8,.7,.5),0,.35,0],['shell',B(.62,.32,.24),0,.88,0],['off',CYZ(.11,.03,16),-.17,.88,.13],['off',CYZ(.11,.03,16),.17,.88,.13],['orange',B(.16,.03,.02),0,1.0,.13],['steel',CYY(.008,.7,5),.26,1.35,-.05,0,0,-.25]]);return g;},upd(g,st,v,dt){if(st===1&&Math.random()<dt*3)sparks(_tq.copy(g.position).setY(1.1),1,1);}},
  divisa:{box:[.9,1.1,.5],make(){return parts('divisa',()=>[['frame',B(.9,.06,.5),0,.5,0],['frame',B(.06,.5,.44),-.4,.25,0],['frame',B(.06,.5,.44),.4,.25,0],['olive',B(.44,.1,.34),-.18,.58,0],['olive',B(.4,.08,.3),-.18,.67,0],['shell',new THREE.SphereGeometry(.15,14,8,0,6.283,0,1.7),.23,.56,0],['off',B(.18,.06,.04),.23,.6,.14],['red',B(.1,.05,.01),-.18,.68,.155]]);}},
  leva:{box:[.6,1.1,.5],make(){return parts('leva',()=>[['hazard',B(.6,.1,.5),0,.05,0],['shell',B(.46,.8,.36),0,.5,0],['frame',B(.52,.06,.42),0,.93,0,.3],['steel',CYY(.02,.36,8),0,1.12,.02,.35],['red',SPH(.05,10),0,1.29,.08],['green',B(.06,.03,.03),.15,.97,.14]]);}},
  c4:{make(){const g=new THREE.Group();g.h=parts('c4h',()=>{const l=[];for(const s of[-1,1])l.push(['cyan',B(.6,.02,.02),0,.03,s*.3],['cyan',B(.02,.02,.6),s*.3,.03,0]);return l;});g.c=parts('c4b',()=>{const l=[['shell',B(.4,.1,.28),0,.12,0],['off',B(.14,.05,.12),.1,.19,0]];for(let i=0;i<3;i++)l.push(['tnt',CYZ(.05,.26,10),-.14+i*.09,.19,0]);return l;});g.l=new THREE.Mesh(bx(.04,.03,.03),PM('red'));g.l.position.set(.1,.225,.04);g.c.add(g.l);g.add(g.h,g.c);return g;},
    upd(g,st){g.visible=st<2;g.h.visible=!st;g.c.visible=st===1;g.l.visible=Math.sin(time*7)>0;}},
  veleno:{box:[1.2,.95,.6],make(){return parts('veleno',()=>{const l=[['wood',B(1.2,.06,.6),0,.8,0],['steel',CYY(.13,.34,14),-.35,1,0],['off',CYY(.135,.04,14),-.35,1.19,0],['steel',B(.03,.05,.1),-.35,.9,.16]];for(const a of[-.54,.54])for(const b of[-.24,.24])l.push(['frame',B(.05,.8,.05),a,.4,b]);for(let i=0;i<4;i++)l.push(['orange',CYY(.045,.1,10),.02+(i%2)*.16+.1,.88,-.1+((i/2)|0)*.2]);return l;});}},
  gru:{make(){const g=parts('gruf',()=>{const l=[];for(const s of[-1,1]){for(const z of[-.7,.7])l.push(['hazard',B(.14,7.1,.14),s*2.5,3.5,z*.9,z*.08]);l.push(['frame',B(.3,.12,2),s*2.5,.06,0]);}l.push(['hazard',B(5.4,.26,.26),0,7,0],['frame',B(.5,.24,.5),0,6.76,0]);return l;});
      g.k=parts('grut',()=>[['steel',CYY(.02,1.3,6),0,1.75,0],['frame',B(.24,.24,.24),0,1.1,0],['steel',B(1.9,.05,.05),0,1.0,0]]);g.b=parts('grub',()=>{const l=[['olive',B(2,1.4,1.6),0,0,0]];for(const y of[-.62,.62])l.push(['frame',B(2.06,.12,1.66),0,y,0]);for(const s of[-1,1])l.push(['frame',B(.12,1.4,1.66),s*.96,0,0]);return l;});g.b.position.y=4;g.k.position.y=5.1;g.add(g.k,g.b);g.y=5.25;g.v=0;return g;},
    upd(g,st,v,dt){if(st){g.v+=17*dt;g.y=Math.max(.72,g.y-g.v*dt);}g.b.position.y=g.y;g.b.rotation.z=st&&g.y<.8?.05:Math.sin(time*.8)*.015;}},
});
let dimK=0;function dimTick(dt){ // no current: everything gets darker, a lot by night and a little by day
  const w=game.ob.dk&&game.state!=='menu'?1:0;if(Math.abs(w-dimK)<.002)return;dimK=damp(dimK,w,3,dt);if(Math.abs(w-dimK)<.002)dimK=w;const E={...ENV0,...MAP.env};renderer.toneMappingExposure=E.exp*(1-dimK*(E.night?.42:.16));}
