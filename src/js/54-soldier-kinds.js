/* ================================================================== GROUND ENEMIES: the special kinds, and how each one is beaten */
const infantry=(kind,o)=>{ET[kind]=Object.assign({bspd:BSPD,acc:1,sight:62,build:team=>mkSoldier(kind,team),anim:infAnim,hum:true,hit:SOLD_HIT,r:.42,h:1.8},o);};
// ---- assault: runs in zigzag, deadly up close, harmless beyond ~16 m -> keep the distance, shoot while it closes in
infantry('assalto',{label:'Assaltatore',score:150,hp:125,speed:4.5,range:[3.5,9],dmg:4.6,bspd:58,cd:[.95,1.5],sight:55,mag:6,rl:2.4,cov:true,rush:19,
  gun(n,dt,dist){const K=n.K;if(n.rlT>0){n.rlT-=dt;if(n.rlT<=0)n.mag=K.mag;return;}if(n.mag<=0){n.rlT=K.rl;return;}
    n.fireT-=dt;n.up=n.mode==='cov'&&dist<18;if(n.fireT>0||!n.los||dist>15||n.blindT>0)return;n.fireT=rand(K.cd[0],K.cd[1])*(n.team==='e'?dm().cd:.8);n.mag--;
    const o=muzzleOf(n);aimDir(n,o,null,K.bspd,1);for(let i=0;i<6;i++)foeBolt(n,o,_bq.set(_bd.x+rand(-.05,.05),_bd.y+rand(-.04,.04),_bd.z+rand(-.05,.05)).normalize(),K.bspd,K.dmg);shotFx(n,o,'foeShotgun');}});
// ---- sniper: far away, a red laser follows you (ahead of you if you run) for ~1.2 s, stops, fires -> break the line of sight or change direction when the beam freezes; any hit makes it lose the aim
const beamGeo=(()=>{const g=new THREE.CylinderGeometry(.012,.012,1,5,1,true);g.rotateX(Math.PI/2);g.translate(0,0,.5);return g;})(),beamMat=new THREE.MeshBasicMaterial({color:new THREE.Color(6,.25,.15),transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false}),_bq=new V3();
infantry('cecchino',{label:'Cecchino',score:220,hp:85,speed:3,range:[30,46],dmg:29,bspd:150,cd:[2.2,3.6],sight:95,mag:5,rl:3,cov:true,
  gun(n,dt,dist,seen){const K=n.K;if(n.rlT>0){n.rlT-=dt;if(n.rlT<=0)n.mag=K.mag;n.aimP=null;n.sp=0;return;}if(n.mag<=0){n.rlT=K.rl;n.up=false;n.chT=0;return;}
    if(n.chT>0){ // aiming: the point follows the target, then freezes
      if(!n.los&&n.chT>.35||n.sup>1.1||n.blindT>0){n.chT=0;n.sp=0;n.aimP=null;n.fireT=rand(1.2,2);n.up=false;return;}
      n.chT-=dt;if(n.chT>.32){const k=1-Math.exp(-(7/dm().acc)*dt);n.lz.lerp(_bq.copy(TGT.chest).addScaledVector(TGT.vel,.5+dist/K.bspd),k);}n.aimP=n.lz;n.sp=1;
      if(n.chT<=0){const o=muzzleOf(n);foeBolt(n,o,aimDir(n,o,n.lz,K.bspd,.13+5.7/dist),K.bspd,K.dmg,2);n.mag--;shotFx(n,o,'snipe');n.sp=0;n.aimP=null;n.fireT=rand(K.cd[0],K.cd[1])*dm().cd;n.shotT=.5;}
      return;}
    if(n.shotT>0){n.shotT-=dt;if(n.shotT<=0)n.up=false;}
    n.fireT-=dt;if(n.fireT>0||!seen||n.blindT>0)return;
    if(n.mode==='cov'&&!n.up){n.up=true;n.fireT=.45;return;}
    if(n.los){n.chT=1.25;n.lz=n.lz||new V3();n.lz.copy(TGT.chest);n.lz.x+=rand(-1.5,1.5);n.lz.y+=rand(-.4,.8);if(TGT.pos===player.pos)SND.snipeWarn();else if(!TGT.unit&&n.tg)mpDirect(n.tg.id,['es','snipeWarn',r2(n.obj.position.x),1.5,r2(n.obj.position.z)]);}
    else{n.fireT=1;if(n.upT>1.5){n.up=false;n.covT-=1.5;}}},
  fx(n){const on=(n.fl&16)&&n.alive;let b=n.s.beam;if(!on){if(b)b.visible=false;return;}if(!b){b=n.s.beam=new THREE.Mesh(beamGeo,beamMat);b.frustumCulled=false;n.obj.add(b);}
    const pit=n.pitV===undefined?n.s.pit:n.pitV,cp=Math.cos(pit),o=muzzleOf(n);b.visible=true;b.position.set(-.1,(n.fl&1)?1.02:1.44,.75);b.rotation.x=-pit;_bq.set(Math.sin(n.yaw)*cp,Math.sin(pit),Math.cos(n.yaw)*cp);b.scale.set(1,1,castLen(o,_bq,95));}});
// ---- grenadier: high arcs with a circle on the ground, helpless up close -> leave the circle, close in
infantry('granatiere',{label:'Granatiere',score:180,hp:135,speed:3,range:[17,28],dmg:34,cd:[3.2,4.8],sight:70,mag:3,rl:3.4,cov:true,
  gun(n,dt,dist,seen){const K=n.K;if(n.rlT>0){n.rlT-=dt;if(n.rlT<=0)n.mag=K.mag;return;}if(n.mag<=0){n.rlT=K.rl;n.up=false;return;}
    n.fireT-=dt;if(n.upT>1.1)n.up=false;if(n.fireT>0||!seen||n.blindT>0||n.mode==='go'||n.mode==='idle')return;if(dist<8||dist>40||n.seeT>10){n.fireT=.5;return;}
    if(n.mode==='cov'&&!n.up){n.up=true;n.fireT=.4;return;}
    const o=muzzleOf(n);o.y+=.15;if(insideCollider(o)||segBlocked(o,_st.set(o.x+Math.sin(n.yaw)*2.5,o.y+3.4,o.z+Math.cos(n.yaw)*2.5))){n.fireT=.6;n.covT-=1;return;} // needs a free sky in front
    const t=1.05+dist*.022,x=clamp(n.lk.x+(n.los?TGT.vel.x*t*.55:0)+rand(-1.2,1.2)*dm().acc,-MAP.lim,MAP.lim),z=clamp(n.lk.z+(n.los?TGT.vel.z*t*.55:0)+rand(-1.2,1.2)*dm().acc,-MAP.lim,MAP.lim);
    lob('gren',o,x,z,{t,arc:2.5+dist*.2,fuse:.3,r:4.3,dmg:K.dmg*dm().dmg,team:n.team,by:n.owner});n.mag--;n.fireT=n.mag>0&&Math.random()<.4?.7:rand(K.cd[0],K.cd[1])*dm().cd;shotFx(n,o,'foeLaunch');}});
// ---- shield bearer: the shield stops everything from the front -> flanks, back, feet; it opens when it reloads and when something explodes nearby
infantry('scudato',{label:'Scudato',score:200,hp:150,speed:2.5,range:[5,11],dmg:3.2,bspd:60,burst:[4,6],burstDt:.09,cd:[1,1.8],sight:45,mag:18,rl:2.4,snd:'foeSmg',rush:60,
  gun(n,dt,dist){const K=n.K;n.opT=Math.max(0,(n.opT||0)-dt);n.shd=n.opT>0||n.rlT>0||n.blindT>0;if(n.opT>0){n.burst=0;return;}
    if(n.rlT>0){n.rlT-=dt;if(n.rlT<=0)n.mag=K.mag;return;}if(n.mag<=0){n.rlT=K.rl;n.burst=0;return;}n.fireT-=dt;
    if(n.burst>0){n.burstT-=dt;if(n.burstT<=0){n.burstT=K.burstDt;n.burst--;n.mag--;const o=muzzleOf(n);o.x-=Math.cos(n.yaw)*.22;o.z+=Math.sin(n.yaw)*.22;foeBolt(n,o,aimDir(n,o,null,K.bspd,1.15),K.bspd,K.dmg);shotFx(n,o,K.snd);if(!n.burst)n.fireT=rand(K.cd[0],K.cd[1])*dm().cd;}}
    else if(n.fireT<=0&&n.los&&dist<26&&!(n.blindT>0)){n.burst=K.burst[0]+((Math.random()*3)|0);n.burstT=0;}},
  armor(n,dmg,dir,head,by){if(!dir){if(dmg>18){n.opT=2.2;n.shd=true;n.fl|=32;}return dmg*.75;} // a blast knocks the shield aside
    if(n.shd||facing(n,dir)<=.35||(by&&hitY(n,by,dir)<.42))return dmg;return 0;}});
// ---- juggernaut: minigun that needs a second to spin up and then overheats, plates that fly off, glowing cell on the back -> get behind it, or run between covers while it fires; a first shot to the head takes the helmet off, the second kills
infantry('corazzato',{label:'Corazzato',score:500,hp:620,speed:1.75,range:[9,20],dmg:3.6,bspd:62,cd:[1.6,2.6],sight:60,mag:999,rl:2,rush:70,h:2.05,r:.5,zr:1.2,hit:[[1.93,.19],[1.45,.36],[1.05,.32],[.5,.28]],
  init(n){n.obj.scale.setScalar(1.14);n.pl=0;},
  gun(n,dt,dist){const K=n.K;n.fireT-=dt;
    if(n.gT===undefined)n.gT=0; // gT>0 spinning/firing, <0 cooling
    if(n.gT<0){n.gT=Math.min(0,n.gT+dt);n.sp=0;if(Math.random()<dt*12){const p=n.obj.position;smoke.add(p.x+Math.sin(n.yaw)*1,p.y+1.2,p.z+Math.cos(n.yaw)*1,0,1.2,0,.8,.12,.6,.7,.7,.7,.4,-.3,1);}return;}
    if(n.gT===0){n.sp=0;if(n.los&&n.fireT<=0&&dist<40&&!(n.blindT>0)){n.gT=.001;foeSnd('spinUp',n.obj.position);}return;}
    n.gT+=dt;n.sp=1;if(n.blindT>0||(!n.los&&n.seeT>1.6)||n.gT>1.05+3.1){n.gT=n.gT>2.2?-2.4:0;n.fireT=rand(K.cd[0],K.cd[1])*dm().cd;return;}
    if(n.gT>1.05){n.burstT-=dt;if(n.burstT<=0){n.burstT=.085;const o=muzzleOf(n);o.y-=.18;o.x-=Math.cos(n.yaw)*.15;o.z+=Math.sin(n.yaw)*.15;foeBolt(n,o,aimDir(n,o,n.los?null:n.lk,K.bspd,1.2),K.bspd,K.dmg);shotFx(n,o,'foeSmg');}}},
  armor(n,dmg,dir,head){const f=facing(n,dir);if(head>1&&!n.hlm){n.hlm=1;n.s.hk=1;const p=n.obj.position;throwPlates(n,2,4);mpEv(['pt',r2(p.x),2,r2(p.z),4]);if(!n.boss)return 0;}
    let k=1;if(dir){if(f<-.35)k=2.4;else if(!head)k=n.pl===7?.85:n.pl?.6:.38;else k=.56;} // behind: the power cell
    const out=dmg*k,left=(n.hp-out)/n.maxHp,want=left<.3?7:left<.55?3:left<.78?1:0;if(want>n.pl&&left>0){n.pl=want;throwPlates(n,1.5,5);const p=n.obj.position;mpEv(['pt',r2(p.x),1.5,r2(p.z),5]);n.gT=Math.min(n.gT||0,0);n.fireT=1.2;}return out;},
  fx(n){const f=(n.fl>>14)&15,b=n.s.b;b.p2.scale.setScalar(f&1?.001:1);b.p1.scale.setScalar(f&2?.001:1);b.p3.scale.setScalar(f&4?.001:1);b.p5.scale.setScalar(f&8?.001:1);if(n.obj.scale.x===1)n.obj.scale.setScalar(1.14);}});
for(const k in ET){const K=ET[k];if(K.cov){K.std=K;K.low=Object.assign(Object.create(K),{hit:CR_HIT,h:1.35});}}

// ---- hound: fast quadruped robot, crouches for a moment (eyes bright) and leaps -> sidestep the leap, shoot while it recovers
const HBON=[['body',-1,0,.56,0],['head',0,0,.06,.44],['jaw',1,0,-.05,.06],['hot',1,0,0,0],['a0',0,-.17,0,.3],['b0',4,0,-.27,0],['a1',0,.17,0,.3],['b1',6,0,-.27,0],['a2',0,-.17,0,-.32],['b2',8,0,-.27,0],['a3',0,.17,0,-.32],['b3',10,0,-.27,0]];
function fillHound(P){return a=>{const D=0x1b1d21,G=0x33373d;
  a('body',cb(.26,.22,.78,.06,.8,.9),D,SF.armor,0,.02,0);a('body',cb(.2,.08,.56,.03,.7,.9),P.vest,SF.plate,0,.15,.02);a('body',cb(.05,.03,.5,.01),P.acc,SF.plate,0,.2,.02);a('body',cb(.2,.12,.3,.04),G,SF.steel,0,-.1,0);
  for(const s of[-1,1]){a('body',cb(.05,.12,.3,.02),P.vest,SF.plate,s*.14,.04,.02);a('body',cylZ(.02,.02,.4,6),0x3a3d42,SF.steel,s*.08,-.14,.05);for(const z of[.3,-.32])a('body',cylZ(.075,.075,.09,10),G,SF.steel,s*.15,0,z,0,1.57);}
  a('body',cyl(.006,.003,.3,4),0x111214,SF.rubber,-.06,.32,-.3,-.4);
  a('head',cb(.17,.15,.26,.045,.8,.7),D,SF.armor,0,.02,.1);a('head',cb(.12,.05,.2,.02),P.vest,SF.plate,0,.1,.08);a('head',cb(.15,.028,.02,.006),P.glow,SF.glow,0,.045,.232);a('head',cylZ(.05,.05,.12,8),G,SF.steel,0,-.0,-.05);
  a('hot',cb(.19,.06,.05,.012),0xff7a30,SF.glow,0,.045,.23);a('jaw',cb(.12,.04,.2,.014),G,SF.steel,0,-.03,.08);for(let i=0;i<4;i++)a('jaw',cyl(.012,.002,.05,4),0xb8bcc0,SF.steel,-.045+i*.03,.01,.16);
  for(let i=0;i<4;i++){const s=i%2?1:-1;a('a'+i,cb(.075,.3,.11,.025,1.1,1.25),P.vest,SF.plate,s*.035,-.12,0);a('a'+i,cb(.045,.26,.06,.012),G,SF.steel,0,-.14,0);a('b'+i,cylZ(.04,.04,.07,8),G,SF.steel,0,0,0,0,1.57);a('b'+i,cb(.045,.27,.055,.012,1.3,1.3),D,SF.armor,0,-.13,0);a('b'+i,cb(.065,.05,.1,.016),0x0b0c0d,SF.rubber,0,-.27,.015);a('b'+i,cb(.012,.12,.02,.004),P.acc,SF.plate,s*.026,-.1,.02);}
};}
function houndAnim(n,dt){const s=n.s,b=s.b,v=Math.hypot(n.vel.x,n.vel.z),f=n.fl||0,cr=s.cr=damp(s.cr||0,f&1,14,dt),air=s.air=damp(s.air||0,f&2?1:0,16,dt),hot=f&4;n.walk+=dt*v*2.1;s.hk=damp(s.hk||0,0,8,dt);
  const A=Math.min(.75,v*.12),lie=s.lie=damp(s.lie||0,f&8?1:0,6,dt);b.hot.scale.setScalar(hot?1+.25*Math.sin(time*40):.001);
  for(let i=0;i<4;i++){const ph=n.walk+(i<2?0:2.6)+(i%2?.55:0),front=i<2,sw=Math.sin(ph)*A;b['a'+i].rotation.set(lerp((front?.45:.55)+sw,front?-1.2:1.35,air)+cr*(front?.5:.35),0,(i%2?1:-1)*(.04+lie*.7));b['b'+i].rotation.x=lerp(-.95-Math.max(0,Math.cos(ph))*A*1.1,front?-.25:-.35,air)-cr*.75;}
  const h=.27*Math.cos(b.a0.rotation.x)+.29*Math.cos(b.a0.rotation.x+b.b0.rotation.x),h2=.27*Math.cos(b.a2.rotation.x)+.29*Math.cos(b.a2.rotation.x+b.b2.rotation.x);
  b.body.position.y=damp(b.body.position.y,air>.5?.6:Math.max(h,h2,.24)*(1-lie*.3),18,dt);b.body.rotation.set(air*-.25+cr*.12+Math.sin(n.walk*1)*A*.12,0,s.hk*.2*(s.hd||1)+lie*.25);
  b.head.rotation.set(-cr*.2+air*.2+lie*.4,Math.sin(time*2+n.id)*.08,0);b.jaw.rotation.x=(hot||air>.4)?.5:.05;}
ET.segugio={label:'Segugio',score:130,hp:70,speed:7.6,range:[1,2],dmg:18,sight:60,metal:true,noDrop:true,noTag:true,r:.4,h:.85,hit:[[.6,.3,1],[.35,.28,.8]],
  build:team=>Object.assign(mkRig(rigGeo('hound'+team+(MAP?MAP.id:''),HBON,fillHound(palOf(team)),1.1,.5)),{hk:0,hd:1}),anim:houndAnim,
  upd(n,dt){const p=n.obj.position,K=n.K;n.tgT-=dt;if(n.tgT<=0||!n.tg||!n.tg.alive){n.tgT=.8;acquire(n);}const seen=aimTGT(n.tg),dx=TGT.pos.x-p.x,dz=TGT.pos.z-p.z,d=Math.hypot(dx,dz)||1;let f=0,wx=0,wz=0,k=5;n.stT=(n.stT||0)-dt;n.st=n.st||0;
    if(n.blindT>0){n.st=3;n.stT=.4;}
    if(n.st===1){f=1|4;n.vel.multiplyScalar(Math.exp(-9*dt));if(n.stT<=0){const l=Math.min(9,d+1.2),T=.5;n.st=2;n.stT=T;n.jx=dx/d*l/T;n.jz=dz/d*l/T;n.bit=false;foeSnd('hound',p);}}
    else if(n.st===2){f=2|4;wx=n.jx;wz=n.jz;k=60;p.y=Math.max(0,1.05*Math.sin(Math.PI*clamp(1-n.stT/.5,0,1)));if(!n.bit&&seen&&d<.98&&Math.abs(TGT.pos.y-p.y)<1.5){n.bit=true;strike(n.tg,K.dmg*(n.team==='e'?dm().dmg:1.6),dx,dz,p);foeSnd('bite',p);}
      if(n.stT<=0){n.st=3;n.stT=n.bit?.9:1.25;p.y=0;}}
    else if(n.st===3){f=8;if(n.stT<=0)n.st=0;}
    else if(seen){const dy=TGT.pos.y-p.y;if(d<7&&d>3.3&&dy<1.7&&n.stT<-.2&&!segBlocked(_se.set(p.x,.6,p.z),_st.set(TGT.pos.x,TGT.pos.y+.7,TGT.pos.z))){n.st=1;n.stT=.46*(n.team==='e'?Math.min(1.2,dm().cd):1);}
      else if(d<=3.4&&dy<1.7){const z=n.dir*.8;wx=(-dx/d-dz/d*z)*K.speed*.7;wz=(-dz/d+dx/d*z)*K.speed*.7;if(n.stT<-1.6){n.st=1;n.stT=.46;}} // too close: springs back to jump again
      else{const v=dy>1.7&&d<7?null:navDir(p.x,p.z,TGT.pos.x,TGT.pos.z,.42);if(v){const z=d>7?Math.sin(time*2.4+n.id*2)*.35:0;wx=(v.x-v.z*z)*K.speed;wz=(v.z+v.x*z)*K.speed;}else{wx=-dz/d*n.dir*3;wz=dx/d*n.dir*3;n.dirT-=dt;if(n.dirT<0){n.dirT=2;n.dir*=-1;}}}}
    const y=p.y;if(n.st===2)p.y=0;walkStep(n,dt,wx,wz,k);p.y=y;
    const ty=n.st===1||n.st===2||Math.hypot(n.vel.x,n.vel.z)<.6?Math.atan2(dx,dz):Math.atan2(n.vel.x,n.vel.z);n.yaw+=angDiff(ty,n.yaw)*Math.min(1,dt*10);n.obj.rotation.y=n.yaw;n.fl=f;houndAnim(n,dt);},
  die:mechDeath};
function mechDeath(n,dt){const o=n.obj,t=n.dying+=dt,b=n.s.b;if(!n.dk){n.dk=1;n.side=Math.random()<.5?-1:1;n.y0=o.position.y;n.smk=0;const p=o.position;sparks(_n.set(p.x,p.y+.5,p.z),20,5);fire.add(p.x,p.y+.5,p.z,0,0,0,.2,1.6,.4,8,4,1.4,1);SND.plate(Math.hypot(p.x-player.pos.x,p.z-player.pos.z),panOf(p.x,p.z));}
  const k=smooth(0,.5,t);if(b.a0){o.rotation.z=n.side*1.35*k;o.position.y=n.y0*(1-k)+.02;for(let i=0;i<4;i++){b['a'+i].rotation.x=damp(b['a'+i].rotation.x,i%2?-.5:.7,6,dt);b['b'+i].rotation.x=damp(b['b'+i].rotation.x,-1.2,6,dt);}b.body.position.y=damp(b.body.position.y,.2,8,dt);b.hot.scale.setScalar(.001);}
  n.smk+=dt*14*(1-smooth(2,5,t));while(n.smk>1){n.smk--;const p=o.position;smoke.add(p.x+rand(-.2,.2),p.y+.35,p.z+rand(-.2,.2),0,1,0,rand(.8,1.6),.2,.9,.07,.07,.07,.5,-.3,.8);if(Math.random()<.12)sparks(_n.set(p.x,p.y+.4,p.z),4,3);}
  if(t>5)o.position.y=-(t-5)*.3;if(t>7&&!isGuest())removeSoldier(n);}

// ---- turret: does not move, turns slowly, beeps before firing -> outflank it, battery on the back. With team 'a' and `owner` it is the engineer's
const TBON=[['base',-1,0,0,0],['yaw',-1,0,.78,0],['gun',1,0,.16,0],['bar',2,0,0,.3]];
function fillTurret(P){return a=>{const D=0x202328,G=0x3a3f46;
  for(let i=0;i<3;i++){const t=i*2.094+.52,x=Math.sin(t),z=Math.cos(t);a('base',cb(.07,.62,.09,.02),G,SF.steel,x*.26,.3,z*.26,-.72*z,0,.72*x);a('base',cb(.2,.05,.2,.02),D,SF.armor,x*.5,.03,z*.5,0,t);}
  a('base',cyl(.12,.1,.3,10),D,SF.armor,0,.56,0);a('base',cyl(.16,.16,.07,12),P.acc,SF.plate,0,.7,0);
  a('yaw',cyl(.17,.15,.1,12),D,SF.armor,0,0,0);for(const s of[-1,1])a('yaw',cb(.07,.3,.2,.025,.8,.7),P.vest,SF.plate,s*.17,.14,0);a('yaw',cb(.2,.24,.12,.03),G,SF.steel,0,.12,-.2);a('yaw',cb(.12,.12,.03,.01),0xff7a20,SF.glow,0,.13,-.265);
  a('gun',cb(.24,.2,.42,.05,.85,.85),P.vest,SF.plate,0,.02,.02);a('gun',cb(.13,.05,.02,.01),P.glow,SF.glow,0,.06,.235);a('gun',cb(.1,.18,.2,.02),D,SF.armor,-.17,-.02,.0);a('gun',cb(.03,.1,.3,.008),P.acc,SF.plate,.115,.02,.02);
  a('bar',cylZ(.05,.05,.12,10),D,SF.armor);for(const s of[-1,1])a('bar',cylZ(.018,.018,.42,8),0x111214,SF.gun,s*.03,-.0,.22);a('bar',cylZ(.045,.045,.05,10),D,SF.gun,0,0,.42);
};}
ET.torretta={label:'Torretta',score:160,hp:230,speed:0,range:[0,1],dmg:5,bspd:75,sight:42,metal:true,noDrop:true,noTag:true,still:true,r:.42,h:1.15,hit:[[.98,.27,1],[.55,.26,.7]],
  build:team=>Object.assign(mkRig(rigGeo('turret'+team+(MAP?MAP.id:''),TBON,fillTurret(palOf(team)),1.1,.6)),{hk:0,fk:0}),
  init(n){n.hold=true;n.A=n.team==='a'||n.owner>0;if(n.A)n.maxHp=n.hp=n.K.hp;},
  armor(n,dmg,dir,head,by){return dir&&facing(n,dir)<-.4?dmg*2.2:dmg;},
  anim(n,dt){const s=n.s,b=s.b,f=n.fl||0;s.fk=damp(s.fk,0,20,dt);s.hk=damp(s.hk,0,9,dt);b.base.rotation.y=-n.yaw;b.gun.rotation.x=-(((f>>8)&63)/31.5-1);b.bar.position.z=.3-s.fk*.07;b.yaw.rotation.z=s.hk*.05;},
  upd(n,dt){const p=n.obj.position,K=n.K;n.tgT-=dt;if(n.tgT<=0||!n.tg||!n.tg.alive){n.tgT=.5;acquire(n);}const seen=aimTGT(n.tg),dx=TGT.pos.x-p.x,dz=TGT.pos.z-p.z,d=Math.hypot(dx,dz);
    n.losT-=dt;if(n.losT<=0){n.losT=.15;n.los=seen&&!(n.blindT>0)&&d<K.sight&&sees(_se.set(p.x,p.y+1,p.z),TGT.chest);}if(!seen)n.los=false;
    const want=n.los?Math.atan2(dx,dz):n.yaw+Math.sin(time*.7+n.id)*.6,df=angDiff(want,n.yaw),mx=(n.los?(n.A?4:2.3):.7)*dt;n.yaw+=clamp(df,-mx,mx);n.obj.rotation.y=n.yaw;
    n.pit=damp(n.pit,n.los?clamp(Math.atan2(TGT.chest.y-p.y-.95,d),-.9,.95):0,8,dt);n.fl=(Math.round((n.pit+1)*31.5)&63)<<8;
    if(n.los&&!n.was){n.was=true;n.aeS=time;n.fireT=Math.max(n.fireT,n.A?.25:.75);foeSnd('turret',p);}if(!n.los&&n.seeT>2)n.was=false;n.seeT=n.los?0:n.seeT+dt;
    n.fireT-=dt;if(n.burst>0){n.burstT-=dt;if(n.burstT<=0){n.burstT=.1;n.burst--;const o=_bo.set(p.x+Math.sin(n.yaw)*.85,p.y+.95+Math.sin(n.pit)*.8,p.z+Math.cos(n.yaw)*.85);foeBolt(n,o,aimDir(n,o,null,K.bspd,n.A?.5:1.1),K.bspd,K.dmg*(n.A?1.5:1));n.s.fk=1;shotFx(n,o,'foeSmg');}}
    else if(n.los&&Math.abs(df)<.12&&n.fireT<=0){n.burst=n.A?6:9;n.burstT=0;n.fireT=(n.A?.9:rand(1.3,2.1)*dm().cd);}
    n.K.anim(n,dt);},
  die:mechDeath};

// ---------------------------------------------------------------- survival: who comes at each wave. kind: [first wave, how many then, how many more per wave, limit]
const WAVE_D={scout:[1,3,.55,8],seeker:[2,1,.6,6],heavy:[3,1,.35,4],bomber:[4,1,.3,3]},WAVE_S={fante:[1,2,.6,8],assalto:[2,1,.45,5],segugio:[3,2,.4,6],cecchino:[3,1,.25,3],granatiere:[4,1,.25,3],scudato:[5,1,.3,3],corazzato:[6,1,.2,3],torretta:[7,1,.2,2]};
function waveQueue(n,foes,k){ // -> list of kinds, the last one enters first. Bosses: Titano at 5, 15..., Falcone at 10, 20...
  const q=[],both=foes!=='drones'&&foes!=='soldiers',boss=n%5===0?(n%10===5?(foes==='drones'?'falcone':'titano'):(foes==='soldiers'?'titano':'falcone')):null;
  for(const T of[foes!=='soldiers'&&WAVE_D,foes!=='drones'&&WAVE_S])if(T)for(const t in T){const [f,a,g,m]=T[t];if(n>=f)for(let i=Math.round(Math.min(m,a+(n-f)*g)*k*(both?.75:1.25)*(boss?.4:1)+(n===f?.4:0));i>0;i--)q.push(t);}
  for(let i=q.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[q[i],q[j]]=[q[j],q[i]];}
  if(boss)q.push(boss);return q;
}
const bossBar=()=>{const u=npcs.find(n=>n.alive&&n.K.boss&&n.team!=='a')||drones.find(d=>d.alive&&d.D.boss);return u?[(u.K||u.D).label,Math.max(0,Math.round(u.hp/u.maxHp*100)/100)]:null;}; // for game.ob.boss
// the shapes are built once per map and kept, a slice per frame from the start of the match, so that no spawn makes the game stutter
const warmL=[],asked=new Set();let warmId='',warmIt=null;
function askShape(K,...a){if(asked.has(K))return;asked.add(K);warmL.unshift(()=>shapeMake(...a));}
function warmUnits(){
  if(warmId!==MAP.id){warmId=MAP.id;if(!isGuest())coverPoints();warmL.length=0;warmIt=null;asked.clear();UMrim.value=MAP.env.night?.15:.07;
    for(const l of[2,1,0])if(l>=lodMin())for(const [t,L] of[['e',Object.keys(KGUN)],['a',MP.on?['giocatore','fante']:['fante']]])for(const k of L)for(const v of[1,2])warmL.push(()=>shapeMake(k,t,v,l));
    warmL.push(()=>rigMake('hounde'+MAP.id,HBON,fillHound(palOf('e')),1.1,.5));}
  if(!warmIt&&warmL.length)warmIt=warmL.shift()();if(warmIt&&warmIt.next().done)warmIt=null;
}
{const s=mkRig(rigGeo('warm',TBON,fillTurret(PAL_E.deposito),1,0));s.g.position.y=-80;s.mesh.frustumCulled=false;let k=0;s.mesh.onAfterRender=()=>{if(++k>3)setTimeout(()=>{scene.remove(s.g);freeRig(s);});};scene.add(s.g);} // compiles the shader while the page is loading
