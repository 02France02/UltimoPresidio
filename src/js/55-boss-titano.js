/* ================================================================== BOSS: TITANO (biped walker, ~5 m) */
// How to beat it: the armour takes little damage; every attack heats the cores, and when they are full it stops to vent for a few seconds with chest and back glowing: that is the moment.
// Missiles and stomp are announced by circles on the ground. Three phases (66% and 33%): it loses plates, fires more, cools down faster.
const TIBON=[['pelvis',-1,0,2.3,0],['torso',0,0,.42,0],['head',1,0,.62,.78],['cL',1,1.28,.72,.02],['cR',1,-1.28,.72,.02],['bL',3,0,-.12,.55],['bR',4,0,-.12,.55],['podL',1,.72,1.32,-.25],['podR',1,-.72,1.32,-.25],['dL',7,0,.24,.42],['dR',8,0,.24,.42],
  ['hot',1,0,.55,0],['vL',1,.36,.62,.86],['vR',1,-.36,.62,.86],['p1',1,0,0,0],['p2',1,0,0,0],['thL',0,.6,-.08,0],['shL',16,0,-1.12,0],['ftL',17,0,-1.18,0],['thR',0,-.6,-.08,0],['shR',19,0,-1.12,0],['ftR',20,0,-1.18,0]];
function fillTitan(P){return a=>{const D=0x26292e,G=0x3d424a,K=0x101215,A=0x4a5058,R=P.acc,AR=SF.armor,PL=SF.plate,ST=SF.steel,GN=SF.gun;
  // pelvis
  a('pelvis',cb(.8,.42,.7,.1,.8,.85),D,AR,0,-.02,0);a('pelvis',cyl(.3,.34,.3,14),G,ST,0,.28,0);a('pelvis',cb(.34,.5,.16,.05,1.2),A,PL,0,-.12,.38,.12);a('pelvis',cb(.2,.06,.05,.015),R,PL,0,.03,.47,.12);
  for(const s of[-1,1]){a('pelvis',cylZ(.25,.25,.24,14),G,ST,s*.5,-.08,0,0,1.571);a('pelvis',cylZ(.05,.05,.5,8),K,GN,s*.24,.1,-.3,.5);}
  // torso: wedge hull
  a('torso',cb(1.5,.5,1.2,.12,1.15,1.05),D,AR,0,.22,0);a('torso',cb(1.7,.72,1.4,.18,.72,.8,-.1),A,PL,0,.78,0);a('torso',cb(1.1,.2,.9,.06,.7,.8),D,AR,0,1.2,-.1);
  a('torso',cb(.9,.56,.2,.06,1,.8),K,AR,0,.55,.7);a('torso',cb(.86,.6,.24,.06),K,AR,0,.6,-.72); // recesses of the cores
  a('torso',cylZ(.24,.24,.08,14),0x5a1c08,SF.soft,0,.55,.8);a('torso',cylZ(.28,.28,.08,14),0x5a1c08,SF.soft,0,.6,-.85);
  a('hot',cylZ(.3,.32,.1,16),0xff6a14,SF.hot,0,0,.82);a('hot',cylZ(.34,.32,.1,16),0xff6a14,SF.hot,0,.05,-.86);for(const s of[-1,1])for(let i=0;i<3;i++)a('hot',cb(.03,.07,.3,.01),0xff5a10,SF.glow,s*.77,-.02+i*.13,.1);
  for(const [v,s] of[['vL',1],['vR',-1]]){a(v,cb(.38,.56,.09,.03,.95),A,PL,0,-.06,.0);for(let i=0;i<3;i++)a(v,cb(.28,.03,.03,.008),K,AR,0,-.18+i*.13,.05);a(v,cb(.05,.5,.02,.006),R,PL,s*.14,-.06,.05);}
  for(const s of[-1,1]){a('torso',cb(.34,.5,.9,.08,.8,.9),D,AR,s*.92,.72,-.02,0,0,s*-.1);a('torso',cylZ(.2,.2,.3,14),G,ST,s*1.08,.72,.02,0,1.571);for(let i=0;i<4;i++)a('torso',cb(.05,.02,.3,.005),K,GN,s*.4,1.31,-.3+i*.12,0,.0);
    a('torso',cyl(.075,.065,.5,10),K,GN,s*.42,1.42,-.62,-.25);a('torso',cyl(.05,.05,.02,10),0xff5a10,SF.soft,s*.42,1.67,-.68,-.25);
    a('torso',cylZ(.035,.035,.7,8),0x7a1a10,SF.rubber,s*.56,.1,.3,.3,s*.4);a('torso',cylZ(.03,.03,.6,8),K,SF.rubber,s*.45,.05,.36,.4,s*.3);}
  for(let i=0;i<9;i++)a('torso',cb(.09,.06,.02,.004),i%2?0xc99a1a:K,PL,-.36+i*.09,.97,.62,-.35);
  a('torso',cyl(.012,.006,1.1,5),K,GN,-.5,1.85,-.45,-.12);a('torso',cyl(.012,.006,.8,5),K,GN,-.6,1.7,-.45,-.12,0,.1);
  // head: low sensor block with one red slit
  a('head',cb(.62,.3,.5,.09,.75,.8,-.05),D,AR,0,.02,.02);a('head',cb(.66,.1,.4,.03,.9,.8),A,PL,0,.17,-.02);a('head',cb(.44,.06,.04,.015),P.glow,SF.glow,0,.03,.26);a('head',cylZ(.05,.055,.06,10),P.glow,SF.glow,.0,-.08,.26);for(const s of[-1,1])a('head',cylZ(.035,.035,.3,8),K,GN,s*.24,-.1,.2);
  // armour that comes off
  a('p1',cb(1.2,.34,.14,.05,.85,1),A,PL,0,.13,.72,.25);a('p1',cb(.7,.05,.03,.01),R,PL,0,.16,.81,.25);for(const s of[-1,1]){a('p1',cb(.24,.5,.13,.04,.8),A,PL,s*.62,.6,.66,-.08,s*.5);a('p1',cb(.05,.4,.03,.01),0xd8d2c0,PL,s*.64,.6,.74,-.08,s*.5);}
  for(const s of[-1,1]){a('p2',cb(.62,.16,1.05,.05,.8,.85),A,PL,s*1.22,1.2,.0,0,0,s*-.16);a('p2',cb(.1,.42,1,.035,1,.85),A,PL,s*1.55,.98,0,0,0,s*-.05);a('p2',cb(.03,.1,.8,.008),R,PL,s*1.61,1.02,0,0,0,s*-.05);}
  // cannons
  for(const [c,b,s] of[['cL','bL',1],['cR','bR',-1]]){a(c,cb(.36,.5,.8,.08,.8,.9),D,AR,s*.1,-.1,.12);a(c,cb(.4,.2,.5,.05,.8),A,PL,s*.12,.16,.12);a(c,cylZ(.19,.16,.3,12),G,ST,s*.1,-.12,.6);a(c,cb(.3,.34,.34,.05),K,AR,s*.12,-.42,.02);for(let i=0;i<4;i++)a(c,cb(.32,.025,.05,.006),0x8f7326,ST,s*.13,-.3-i*.08,.2);
    a(b,cylZ(.085,.075,.95,12),K,GN,s*.1,0,.5);a(b,cylZ(.12,.12,.26,12),K,GN,s*.1,0,.98);a(b,cylZ(.06,.06,.02,10),0x5a1c08,SF.soft,s*.1,0,1.115);for(let i=0;i<4;i++)a(b,cylZ(.105,.105,.035,12),G,ST,s*.1,0,.2+i*.12);}
  // missile pods with lids
  for(const [p,d,s] of[['podL','dL',1],['podR','dR',-1]]){a(p,cb(.62,.5,.84,.06),A,PL,0,.12,0);a(p,cb(.64,.06,.6,.02),R,PL,0,.3,-.08);a(p,cb(.5,.38,.04,.01),K,AR,0,.12,.43);for(let i=0;i<6;i++)a(p,cylZ(.066,.066,.05,8),i%2?0xb0a890:0x7a1a10,PL,-.16+(i%3)*.16,.03+(i>2?.17:0),.44);a(p,cylZ(.06,.06,.3,8),G,ST,0,-.18,0,1.571);
    a(d,cb(.6,.44,.05,.02),D,AR,0,-.12,.05);a(d,cb(.4,.05,.02,.006),0xc99a1a,PL,0,-.06,.085);}
  // legs (the knee bends backwards)
  for(const [t,k,f,s] of[['thL','shL','ftL',1],['thR','shR','ftR',-1]]){a(t,cylZ(.27,.27,.34,14),G,ST,s*.02,0,0,0,1.571);a(t,cb(.34,1.12,.46,.07,1.2,1.25),D,AR,0,-.55,0);a(t,cb(.12,.86,.52,.04,.9,1.05),A,PL,s*.19,-.5,0);a(t,cb(.03,.5,.2,.008),R,PL,s*.255,-.45,.08);a(t,cylZ(.05,.05,.8,8),0x8a9098,ST,s*-.05,-.6,-.3,1.4);
    a(k,cylZ(.24,.24,.42,14),G,ST,0,0,0,0,1.571);a(k,cb(.28,1.1,.34,.06,1.25,1.3),D,AR,0,-.56,0);a(k,cb(.36,.8,.14,.05,1.05),A,PL,0,-.46,.2);a(k,cb(.2,.05,.03,.01),R,PL,0,-.2,.275);for(const z of[-1,1])a(k,cylZ(.045,.045,.8,8),0x8a9098,ST,z*.15,-.6,-.2,1.63);
    a(f,cylZ(.17,.17,.36,12),G,ST,0,0,0,0,1.571);a(f,cb(.5,.2,.6,.05,.75,.7),D,AR,0,-.1,.02);for(const x of[-.2,0,.2])a(f,cb(.18,.17,.5,.04,.8,.6,-.08),A,PL,x*1.1,-.13,.46,0,x*.9);a(f,cb(.26,.16,.4,.04,.8,.7,.05),A,PL,0,-.13,-.4);}
};}
const _fq=new THREE.Quaternion(),_fq2=new THREE.Quaternion(),_uy=new V3(0,1,0);
function titanAnim(n,dt){ // the feet stay planted and step when the body moves away from them: works the same on every client
  const s=n.s,b=s.b,o=n.obj,p=o.position,f=n.fl||0,vent=f&4,stomp=f&8,stag=f&64,v=Math.hypot(n.vel.x,n.vel.z),dead=n.dying>0,t=n.dying||0;
  s.ven=damp(s.ven||0,vent?1:0,5,dt);s.dor=damp(s.dor||0,f&32?1:0,7,dt);s.stg=damp(s.stg||0,stag||dead?1:0,5,dt);s.pit=damp(s.pit||0,((f>>8)&63)/31.5-1,6,dt);s.hy=damp(s.hy||0,v>.3?clamp(angDiff(Math.atan2(n.vel.x,n.vel.z),n.yaw),-1.9,1.9):0,1.8,dt);
  let hy=s.hy;if(Math.abs(hy)>1.571)hy-=Math.sign(hy)*Math.PI;s.hw=damp(s.hw||0,hy,3,dt);hy=s.hw;
  if(!s.ft)s.ft=[1,-1].map(k=>({k,x:p.x+Math.cos(n.yaw)*.62*k,z:p.z-Math.sin(n.yaw)*.62*k,y:0,t:1,yaw:n.yaw}));
  const a=n.yaw+hy,cs=Math.cos(a),sn=Math.sin(a),F=s.ft;
  F.forEach((q,i)=>{const hx=p.x+cs*.62*q.k,hz=p.z-sn*.62*q.k,o2=F[1-i];
    if(q.t<1){q.t=Math.min(1,q.t+dt/q.T);const u=smooth(0,1,q.t);q.x=lerp(q.x0,hx+n.vel.x*.42,u);q.z=lerp(q.z0,hz+n.vel.z*.42,u);q.y=Math.sin(Math.PI*q.t)*.5;q.yaw+=angDiff(a,q.yaw)*Math.min(1,dt*8);
      if(q.t>=1){q.y=0;const d=Math.hypot(q.x-player.pos.x,q.z-player.pos.z);SND.mechStep(d,panOf(q.x,q.z));player.shake=Math.min(1,player.shake+clamp(.34-d*.012,0,.34));for(let k=0;k<7;k++){const w=rsphere(1.6);smoke.add(q.x+w.x*.2,.12,q.z+w.z*.2,w.x,.4,w.z,rand(.6,1.2),.3,1.1,.42,.4,.37,.4,0,2);}}}
    else if(!dead&&o2.t>=1&&(Math.hypot(hx-q.x,hz-q.z)>.62||Math.abs(angDiff(a,q.yaw))>.55)){q.t=0;q.x0=q.x;q.z0=q.z;q.T=clamp(1/(v+.6),.34,.6);}
    if(stomp&&i===0){q.y=damp(q.y,1.15,7,dt);s.stp=true;}else if(s.stp&&i===0&&q.t>=1){q.y=Math.max(0,q.y-dt*9);if(!q.y)s.stp=false;}});
  const lift=(F[0].y-F[1].y),sink=s.ven*.42+s.stg*.3+(dead?smooth(1.2,2.7,t)*1.15:0),bob=Math.sin(time*1.3+n.id)*.02;
  const P=b.pelvis;P.position.set(-(F[0].y>F[1].y?1:-1)*-Math.min(.12,Math.abs(lift)*.2)*0,2.3-sink+bob-Math.abs(lift)*.05,0);P.rotation.set(dead?smooth(1,2.6,t)*.25:0,hy,clamp(lift*.07,-.09,.09));
  b.torso.rotation.set(s.ven*.2+s.stg*.12*Math.sin(time*21)-s.pit*.35+(dead?smooth(1.6,2.7,t)*.55:0),-hy+(dead?Math.sin(t*9)*.08:0),s.stg*.06*Math.sin(time*17));
  b.head.rotation.x=-s.pit*.4+s.ven*.3;b.hot.scale.setScalar(vent||(f&3)===2?1+.05*Math.sin(time*11):.001);
  b.vL.position.x=.36+s.ven*.34;b.vR.position.x=-.36-s.ven*.34;b.vL.rotation.y=s.ven*.7;b.vR.rotation.y=-s.ven*.7;
  s.rL=damp(s.rL||0,0,11,dt);s.rR=damp(s.rR||0,0,11,dt);b.cL.rotation.x=b.cR.rotation.x=-s.pit*.65+s.ven*.35+(dead?.7*smooth(1,2,t):0);b.bL.position.z=.55-s.rL*.3;b.bR.position.z=.55-s.rR*.3;b.dL.rotation.x=b.dR.rotation.x=-s.dor*1.7;
  b.p1.scale.setScalar((f&3)>0?.001:1);b.p2.scale.setScalar((f&3)>1?.001:1);
  // legs: world foot -> space of the pelvis
  const cy=Math.cos(-n.yaw),sy=Math.sin(-n.yaw);P.updateMatrix();_m4i.copy(P.matrix).invert();
  for(let i=0;i<2;i++){const q=F[i],dx=q.x-p.x,dz=q.z-p.z,T=_e1.set(dx*cy+dz*sy,q.y+.21-p.y,-dx*sy+dz*cy).applyMatrix4(_m4i),th=i?b.thR:b.thL,sh=i?b.shR:b.shL,ft=i?b.ftR:b.ftL;
    limbIK(th,sh,1.12,1.18,T.x,T.y,T.z,0,.05,-1);_fq.copy(P.quaternion).multiply(th.quaternion).multiply(sh.quaternion).invert();ft.quaternion.copy(_fq).multiply(_fq2.setFromAxisAngle(_uy,q.yaw-n.yaw));if(q.y>.05&&!stomp)ft.rotateX(q.y*.6);}
  if(vent&&Math.random()<dt*40){const k=Math.random()<.5?1:-1;smoke.add(p.x-Math.sin(n.yaw)*.6+Math.cos(n.yaw)*.42*k,p.y+4,p.z-Math.cos(n.yaw)*.6-Math.sin(n.yaw)*.42*k,rand(-.4,.4),2.6,rand(-.4,.4),rand(.7,1.3),.25,1.5,.75,.72,.7,.35,-.5,1);}
  if((f&3)>0&&!dead&&Math.random()<dt*9){smoke.add(p.x+rand(-.6,.6),p.y+rand(3,4.4),p.z+rand(-.6,.6),0,1.4,0,rand(1,2),.3,1.4,.08,.08,.08,.5,-.4,.8);if(Math.random()<.15)sparks(_n.set(p.x+rand(-.8,.8),p.y+rand(2.5,4),p.z+rand(-.8,.8)),6,3);}
}
const _m4i=new THREE.Matrix4();
ET.titano={label:'Titano',score:3000,hp:4300,speed:1.9,range:[9,19],dmg:13,bspd:58,sight:90,metal:true,noDrop:true,noTag:true,boss:true,r:1.5,h:4.6,hit:[[3.75,1,1],[2.85,.95,1],[1.75,.75,.8],[.75,.75,.8]],
  build:team=>mkRig(rigGeo('titan'+team+(MAP?MAP.id:''),TIBON,fillTitan(palOf(team)),3.6,2.6)),anim:titanAnim,
  init(n){Object.assign(n,{ph:0,act:'walk',aT:2.5,heat:0,soft:new Set(),sfT:0,crush:c=>n.soft.has(c)});},
  armor(n,dmg,dir,head,by){if(!dir)return dmg*.55;const p=n.obj.position,sn=Math.sin(n.yaw),cs=Math.cos(n.yaw),hot=n.act==='vent'||n.ph===2,k=.95,f=facing(n,dir);
    const y=p.y+(n.act==='vent'?2.95:3.3);if(f>.2&&rayDist(by,dir,p.x+sn*k,y,p.z+cs*k)<.5||f<-.2&&rayDist(by,dir,p.x-sn*k,y+.05,p.z-cs*k)<.55)return dmg*(hot?1.9:.8); // the cores
    if(f>.1&&rayDist(by,dir,p.x+sn*1,p.y+3.45,p.z+cs*1)<.3)return dmg*.9;return dmg*(n.ph===2?.55:n.ph===1?.45:.38);},
  upd(n,dt){const p=n.obj.position,K=n.K,sn=Math.sin(n.yaw),cs=Math.cos(n.yaw);let wx=0,wz=0;
    n.tgT-=dt;if(n.tgT<=0||!n.tg||!n.tg.alive){n.tgT=2.5;acquire(n);}const seen=aimTGT(n.tg),dx=TGT.pos.x-p.x,dz=TGT.pos.z-p.z,d=Math.hypot(dx,dz)||1,blind=n.blindT>0;
    n.losT-=dt;if(n.losT<=0){n.losT=.25;n.los=seen&&!blind&&sees(_se.set(p.x,3.4,p.z),TGT.chest);if(n.los)n.lk.copy(TGT.chest);
      n.soft.clear();for(const b of breakables)if(b.alive&&b.minR<5){for(const c of b.cols)n.soft.add(c);if(Math.hypot(b.pos.x-p.x,b.pos.z-p.z)<1.5+b.rad*.6&&b.pos.y<2.5)wkBreak(b);}
      for(const b of barrels.slice())if(!b.dead){n.soft.add(b.collider);if(Math.hypot(b.pos.x-p.x,b.pos.z-p.z)<1.6)damageBarrel(b,999,0);}}
    n.aT-=dt;const hpk=n.hp/n.maxHp,to=(a,t)=>{n.act=a;n.aT=t;n.k=0;n.sT=0;};
    if(hpk<(n.ph===0?.66:n.ph===1?.33:-1)&&n.act!=='stag'){n.ph++;n.heat=0;to('stag',2.2);const q=new V3(p.x,p.y+3.4,p.z);throwPlates(n,3.4,9);mpEv(['pt',r2(q.x),3.4,r2(q.z),9]);explode(q,1.8,0,null,0);spawnPickup('ammo',p.x+sn*3,p.z+cs*3);banner(n.ph===1?'CORAZZA PERFORATA':'NUCLEI ESPOSTI',n.ph===1?'Il Titano accelera':'Mira ai nuclei: colpiscilo ora',2.2);}
    const hot=(k)=>{n.heat+=k;if(n.heat>=1){n.heat=0;to('vent',n.ph===2?3.2:4.6);foeSnd('vent',p);}else to('walk',rand(1.2,2.4)*dm().cd*(n.ph===2?.7:1));};
    if(n.act==='walk'){
      if(seen){const far=!n.los||d>K.range[1],near=d<K.range[0];if(far){const v=navDir(p.x,p.z,TGT.pos.x,TGT.pos.z,1.6);if(v){wx=v.x;wz=v.z;}else if(d>7){wx=dx/d;wz=dz/d;}}else if(!near){wx=-dz/d*n.dir*.7+dx/d*.25;wz=dx/d*n.dir*.7+dz/d*.25;}
        n.dirT-=dt;if(n.dirT<0){n.dirT=rand(4,8);n.dir*=-1;}
        if(d<5.4&&n.aT<1.2){to('stomp',.95);warnRing(p.x,0,p.z,5.6,.95);mpEv(['wr',r2(p.x),0,r2(p.z),5.6,.95]);}
        else if(n.aT<=0&&!blind){if(n.los&&(n.last!=='can'||Math.random()<.35)){n.last='can';to('cannon',9);foeSnd('charge',p);}else{n.last='mis';to('missile',9);foeSnd('turret',p);}}}}
    else if(n.act==='stomp'){if(n.aT<=0){blastTeam=n.team;explode(new V3(p.x+sn*.6,.25,p.z+cs*.6),5.8,32*dm().dmg,null,0);blastTeam=null;foeSnd('mechStep',p);hot(.2);}}
    else if(n.act==='cannon'){n.k+=dt;const N=[8,11,14][n.ph];if(n.k>.95){n.sT-=dt;if(n.sT<=0){n.sT=.15;n.nS=(n.nS||0)+1;const s=n.nS%2?1:-1,o=_bo.set(p.x+cs*1.38*s+sn*1.7,p.y+3.25+Math.sin(n.pit)*1.2,p.z-sn*1.38*s+cs*1.7);
        foeBolt(n,o,aimDir(n,o,n.los?null:n.lk,K.bspd,1.5),K.bspd,K.dmg,2);if(s>0)n.s.rL=1;else n.s.rR=1;fire.add(o.x,o.y,o.z,0,0,0,.09,1.7,.4,9,4,1.2,1);foeSnd('heavyShot',o);if(n.nS%N===0){hot([.42,.42,.36][n.ph]);}}}}
    else if(n.act==='missile'){n.k+=dt;const N=[4,6,8][n.ph];if(n.k>.55){n.sT-=dt;if(n.sT<=0){n.sT=.2;n.nM=(n.nM||0)+1;const s=n.nM%2?1:-1,i=n.nM%N,o=_bo.set(p.x+cs*.72*s,p.y+4.3,p.z-sn*.72*s),T=rand(1.9,2.3),a=rand(6.28),q=i===1?0:rand(2,6.5);
        lob('mis',o,clamp(TGT.pos.x+TGT.vel.x*T*(i%3===1?.6:.2)+Math.cos(a)*q,-MAP.lim,MAP.lim),clamp(TGT.pos.z+TGT.vel.z*T*(i%3===1?.6:.2)+Math.sin(a)*q,-MAP.lim,MAP.lim),{t:T,arc:9,ck:.25,r:3.5,dmg:38*dm().dmg,team:n.team});foeSnd('missile',o);if(n.nM%N===0)hot(.4);}}}
    else if(n.act==='vent'){if(n.aT<=0)to('walk',1);}
    else if(n.act==='stag'&&n.aT<=0)to('walk',.6);
    const sp=K.speed*(1+n.ph*.18)*(blind?.3:1);walkStep(n,dt,wx*sp,wz*sp,3);
    const at=n.act==='cannon'&&!n.los?n.lk:null,ty=seen?Math.atan2((at||TGT.pos).x-p.x,(at||TGT.pos).z-p.z):n.yaw,m=(n.act==='vent'||n.act==='stag'||blind?.15:n.act==='cannon'?1.1:1.5)*dt;n.yaw+=clamp(angDiff(ty,n.yaw),-m,m);n.obj.rotation.y=n.yaw;
    n.pit=damp(n.pit,seen&&n.act!=='vent'?clamp(Math.atan2(TGT.chest.y-p.y-3.3,d),-.8,.6):0,4,dt);
    n.fl=n.ph|(n.act==='vent'?4:0)|(n.act==='stomp'?8:0)|(n.act==='cannon'?16:0)|(n.act==='missile'?32:0)|(n.act==='stag'?64:0)|((Math.round((n.pit+1)*31.5)&63)<<8);
    titanAnim(n,dt);},
  die(n,dt){const p=n.obj.position,t=n.dying+=dt;n.vel.set(0,0,0);if(t<9)titanAnim(n,dt);
    n.bmT=(n.bmT||0)-dt;if(n.bmT<=0&&t<2.7){n.bmT=rand(.22,.4);const q=_n.set(p.x+rand(-1.2,1.2),p.y+rand(1.5,4.2),p.z+rand(-1.2,1.2));sparks(q,16,6);fire.add(q.x,q.y,q.z,0,0,0,.3,1.6,3,8,4,1.2,1);flashLight(q,120,.2);SND.boom(q.distanceTo(player.pos)+14);}
    if(t>2.7&&!n.bang){n.bang=true;if(!isGuest()){const o=blastTeam;blastTeam=n.team;explode(new V3(p.x,2.2,p.z),8,30,null,0);blastTeam=o;for(let i=0;i<3;i++)spawnPickup(['med','ammo','shield'][i],p.x+rand(-3,3),p.z+rand(-3,3),true);}spawnDebris(new V3(p.x,2.5,p.z),2,2,2,22,M.dDark);}
    if(t>2.7&&t<13){n.smk=(n.smk||0)+dt*16;while(n.smk>1){n.smk--;smoke.add(p.x+rand(-1,1),p.y+rand(.8,2.2),p.z+rand(-1,1),0,1.8,0,rand(1.6,3),.6,2.6,.06,.06,.06,.6,-.5,.6);if(Math.random()<.35)fire.add(p.x+rand(-.8,.8),p.y+rand(.8,2),p.z+rand(-.8,.8),0,1.4,0,.5,.7,.1,7,2.8,.6,.8);}}
    if(t>14)p.y=-(t-14)*.8;if(t>18&&!isGuest())removeSoldier(n);},
};
NETA.wr=(x,y,z,r,t)=>warnRing(x,y,z,r,t);
