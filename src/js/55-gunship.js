/* ================================================================== BOMBER DRONE AND BOSS: FALCONE (attack helicopter) */
// bomber: flies straight over its target and leaves a line of bombs (circles on the ground) -> step out of the line, shoot it while it turns around
function bomberUpd(d,dt){const o=d.obj,p=o.position,D=d.D;pickTarget(p.x,p.z);
  if(d.ln===undefined||d.ln<=0){const a=d.ln===undefined?Math.atan2(TGT.pos.x-p.x,TGT.pos.z-p.z):Math.atan2(TGT.pos.x-p.x,TGT.pos.z-p.z)+rand(-.25,.25);d.ga=a;d.ln=Math.hypot(TGT.pos.x-p.x,TGT.pos.z-p.z)+34;d.nb=5;d.al=rand(10.5,13.5);}
  const slow=d.blindT>0?.5:1,df=angDiff(d.ga,d.yaw);d.yaw+=clamp(df,-1.5*dt,1.5*dt);const sn=Math.sin(d.yaw),cs=Math.cos(d.yaw),sp=D.speed*slow*(1-Math.min(.45,Math.abs(df)*.4));
  d.vel.x=damp(d.vel.x,sn*sp,3,dt);d.vel.z=damp(d.vel.z,cs*sp,3,dt);d.vel.y=damp(d.vel.y,(d.al-p.y)*1.2,2,dt);p.addScaledVector(d.vel,dt);if(Math.abs(df)<.5)d.ln-=sp*dt;
  const L=MAP.b*1.5;if(Math.abs(p.x)>L||Math.abs(p.z)>L){p.x=clamp(p.x,-L,L);p.z=clamp(p.z,-L,L);d.ln=0;}
  const dx=TGT.pos.x-p.x,dz=TGT.pos.z-p.z,al=dx*sn+dz*cs,side=Math.abs(dx*cs-dz*sn);d.fireT-=dt;
  if(d.nb>0&&d.fireT<=0&&al<17&&al>-6&&side<7&&Math.abs(df)<.35&&!(d.blindT>0)){d.fireT=.27;d.nb--;const T=1.35,x=p.x+sn*sp*T*.72,z=p.z+cs*sp*T*.72;if(Math.max(Math.abs(x),Math.abs(z))<MAP.b)lob('bomb',_bo.set(p.x,p.y-.4,p.z),x,z,{t:T,arc:1.5,ck:.62,r:3.3,dmg:25*dm().dmg,team:'e',by:0});if(d.nb===4)foeSnd('turret',p);}
  o.rotation.set(.06,d.yaw,clamp(-df*.7,-.6,.6));}
// ---- Falcone. How to beat it: keep firing while it hovers for the rockets or drops soldiers; the cover stops the gun; after a pass it shows its engines (more damage from behind)
const FBON=[['body',-1,0,0,0],['rot0',0,0,1.42,-.1],['tail',0,.2,.95,-5.75],['gun',0,0,-.66,1.75],['brl',3,0,0,.2]];
function fillGunship(){return a=>{const D=0x2b2f33,G=0x43494f,K=0x0f1113,C=0x353b38,R=0xa81810;
  a('body',lz([[-2.2,.42,.45,-.35],[-1.5,.62,.75,-.2],[-.4,.72,.92,-.05],[.7,.68,.85,0],[1.5,.52,.62,.12],[2.3,.34,.38,.28],[2.85,.14,.16,.38]],14,3),C,SF.plate);
  a('body',lz([[-5.9,.1,.14,-.62],[-4,.16,.2,-.55],[-2,.36,.4,-.4]],10,2.6),C,SF.plate);a('body',cb(.12,1.5,.7,.03,1,.55,-.45),C,SF.plate,0,1.2,-5.6);a('body',cb(1.7,.06,.5,.02,1,.7),C,SF.plate,0,.62,-5.1);for(const s of[-1,1])a('body',cb(.05,.5,.4,.015,1,.7),R,SF.plate,s*.85,.68,-5.1);a('body',cb(.13,.12,.5,.02),R,SF.plate,0,1.65,-5.85);
  // tandem cockpit
  a('body',lz([[.05,.36,.3,-.72],[.6,.42,.42,-.66],[1.2,.36,.36,-.52]],10,2.6),0x0a1016,SF.glass);a('body',lz([[1.05,.34,.3,-.42],[1.5,.36,.34,-.34],[2.15,.2,.2,-.12]],10,2.6),0x0a1016,SF.glass);for(const z of[.35,.95,1.6])a('body',cb(.76,.04,.05,.01),C,SF.plate,0,.98-(z-.35)*.3,z,.3);
  // engines, exhausts, mast
  for(const s of[-1,1]){a('body',lz([[-1.7,.2,.2],[-1,.3,.3],[.1,.3,.3],[.5,.2,.22]],10,3),G,SF.armor,s*.52,.92,-.2);a('body',cylZ(.2,.22,.12,12),K,SF.gun,s*.52,.92,.34);a('body',cylZ(.19,.16,.3,10),K,SF.gun,s*.6,.95,-2,0,s*-.35);a('body',cylZ(.13,.13,.04,10),0xff5a10,SF.glow,s*.66,.95,-2.14,0,s*-.35);
    // stub wings with rocket pods and missiles
    a('body',cb(1.9,.1,.75,.03,1,.8),C,SF.plate,s*1.35,.02,-.25,0,0,s*-.06);a('body',cylZ(.24,.24,1.25,12),D,SF.armor,s*1.35,-.3,-.1);a('body',cylZ(.2,.2,.03,10),K,SF.gun,s*1.35,-.3,.535);for(let i=0;i<7;i++)a('body',cylZ(.045,.045,.02,6),R,SF.plate,s*1.35+(i?Math.cos(i*1.047)*.13:0),-.3+(i?Math.sin(i*1.047)*.13:0),.55);
    for(const k of[0,1]){a('body',cylZ(.075,.075,1.2,8),0x9aa0a4,SF.plate,s*(1.98+k*.24),-.2,-.05);a('body',cylZ(.075,.01,.2,8),R,SF.plate,s*(1.98+k*.24),-.2,.65);}a('body',cb(.1,.1,.06,.02),s<0?0xff2a12:0x30ff60,SF.glow,s*2.32,.02,-.1);
    a('body',cb(.07,.62,.1,.02),D,SF.steel,s*.62,-.95,.55,.2,0,s*.3);a('body',cylZ(.17,.17,.12,12),K,SF.rubber,s*.75,-1.25,.62,0,1.571);a('body',cb(.02,.12,1.5,.005),R,SF.plate,s*.722,-.1,-.6);a('body',cb(.02,.5,.7,.005),D,SF.armor,s*.73,.12,.35);}
  a('body',cylZ(.12,.12,.12,10),K,SF.rubber,0,-.2,-5.6,0,1.571);a('body',cyl(.13,.1,.5,10),D,SF.steel,0,1.18,-.1);a('body',cb(.7,.3,1.4,.08,.7,.8),C,SF.plate,0,.98,-.35);a('body',SPH(.2,10),K,SF.glass,0,-.42,2.62);a('body',cylZ(.07,.07,.05,10),0xff2a12,SF.glow,.0,-.38,2.83);
  // rotors, gun
  a('rot0',cyl(.26,.22,.2,12),D,SF.steel);for(let i=0;i<4;i++){const t=i*1.571;a('rot0',cb(4.6,.03,.3,.01),K,SF.hard,Math.cos(t)*2.45,.05,Math.sin(t)*2.45,0,-t);a('rot0',cb(.7,.07,.12,.02),D,SF.steel,Math.cos(t)*.42,.03,Math.sin(t)*.42,0,-t);a('rot0',cb(.3,.034,.31,.01),0xc99a1a,SF.plate,Math.cos(t)*4.55,.05,Math.sin(t)*4.55,0,-t);}
  for(let i=0;i<4;i++)a('tail',cb(.03,1.7,.14,.01),K,SF.hard,0,0,0,i*.785);a('tail',cylZ(.08,.08,.14,8),D,SF.steel,0,0,0,0,1.571);
  a('gun',cyl(.2,.24,.24,10),D,SF.armor);a('gun',cb(.26,.22,.36,.05),K,SF.armor,0,-.12,.05);a('brl',cylZ(.05,.05,1.15,8),K,SF.gun,0,-.14,.6);a('brl',cylZ(.08,.08,.14,8),K,SF.gun,0,-.14,1.15);
};}
const discG=new THREE.CircleGeometry(4.9,40);discG.rotateX(-Math.PI/2);
protos.falcone={clone(){const s=mkRig(rigGeo('gunship',FBON,fillGunship(),7,0)),m=new THREE.Mesh(discG,M.rotor);m.position.set(0,1.5,-.1);s.g.add(m);s.g.userData.rig=s;return s.g;}};
function flares(x,y,z){for(let i=0;i<14;i++){const s=i%2?1:-1,a=rand(6.28);fire.add(x,y,z,Math.cos(a)*rand(3,8)*s,rand(0,3),Math.sin(a)*rand(3,8),rand(1,1.9),.55,.25,10,8,5,1,7,.6);if(i%2)smoke.add(x,y,z,Math.cos(a)*4,0,Math.sin(a)*4,rand(1,2),.3,1.4,.8,.8,.8,.35,1,1);}}
NETA.fla=flares;
const inArena=(v)=>clamp(v,-MAP.lim,MAP.lim);
DT.falcone={hp:3000,r:2.1,speed:15,score:2500,label:'Falcone',dmg:8,boss:true,
  armor(d,dmg,dir,by){if(!dir)return d.flT>0?dmg*.25:dmg*.8;return facing(d,dir)<-.35?dmg*1.5:dmg*.75;},
  anim(d,dt){const b=d.obj.userData.rig.b,p=d.obj.position;b.rot0.rotation.y+=dt*24;b.tail.rotation.x+=dt*40;if(d.dying>0)return;const f=d.fl||0;b.gun.rotation.y=((f&63)/31.5-1)*1.6;b.brl.rotation.x=((f>>6)&31)/31*1.3;
    const q=p.distanceTo(player.pos);d.chT=(d.chT||0)-dt;if(q<24&&d.chT<=0){d.chT=2.6;SND.chop(q,panOf(p.x,p.z));} // only while it is right over you
    if(d.obj.position.y<16&&Math.random()<dt*18){const a=rand(6.28);smoke.add(p.x+Math.cos(a)*3,groundAt(p.x,p.z)+.2,p.z+Math.sin(a)*3,Math.cos(a)*7,.4,Math.sin(a)*7,rand(.6,1.2),.6,2,.45,.43,.4,.16,0,1.5);}
    if(d.hpk!==undefined?d.hpk<.45:f&2048){if(Math.random()<dt*22)smoke.add(p.x,p.y+.9,p.z,rand(-.5,.5),.6,rand(-.5,.5),rand(1,2),.5,2,.07,.07,.07,.55,-.3,.6);}},
  upd(d,dt){const o=d.obj,p=o.position,D=d.D;d.tgT=(d.tgT||0)-dt;
    pickTarget(p.x,p.z);const dx=TGT.pos.x-p.x,dz=TGT.pos.z-p.z,dh=Math.hypot(dx,dz)||1;d.losT-=dt;if(d.losT<=0){d.losT=.2;d.los=!(d.blindT>0)&&sees(p,TGT.chest);}
    d.hpk=d.hp/d.maxHp;d.st=d.st||'orbit';if(d.sT===undefined){d.sT=6;d.nf=.78;d.flT=0;}d.sT-=dt;d.flT-=dt;let tx,ty=13.5,tz,sp=D.speed*.6,face=null;const go=(s,t)=>{d.st=s;d.sT=t;d.k=0;d.n=0;};
    if(d.hpk<d.nf){d.nf-=.26;d.flT=2.6;spawnPickup('ammo',inArena(p.x),inArena(p.z));flares(p.x,p.y,p.z);mpEv(['fla',r2(p.x),r2(p.y),r2(p.z)]);if(d.st==='orbit')d.sT=Math.min(d.sT,1);}
    if(d.st==='orbit'){d.ang+=d.dir*.3*dt;tx=TGT.pos.x+Math.sin(d.ang)*25;tz=TGT.pos.z+Math.cos(d.ang)*25;ty=12.5+Math.sin(time*.4)*2;
      if(d.los&&dh<46){d.fireT-=dt;if(d.fireT<=0){d.fireT=.09;d.n=(d.n||0)+1;if(d.n%16===0)d.fireT=rand(.6,1.1)*dm().cd;falGun(d,null,1.5);}}
      if(d.sT<=0){const foot=npcs.reduce((a,n)=>a+(n.alive&&n.team==='e'?1:0),0),r=Math.random();if(r<.36){const l=dh||1;d.rx=dx/l;d.rz=dz/l;go('back',4.5);}else if(r<.72||foot>5||game.foes==='drones')go('rock',3.6);else{const s=openSpot(TGT.pos.x+(p.x-TGT.pos.x)*.6,TGT.pos.z+(p.z-TGT.pos.z)*.6,6);d.lx=s[0];d.lz=s[1];go('drop',9);}}}
    else if(d.st==='back'){tx=TGT.pos.x-d.rx*36;tz=TGT.pos.z-d.rz*36;ty=10;sp=D.speed;if(Math.hypot(tx-p.x,tz-p.z)<5||d.sT<=0){const l=dh;d.rx=dx/l;d.rz=dz/l;go('run',4.6);d.k=dh-12;for(let i=0;i<7;i++){const q=dh-14+i*4.6,x=p.x+d.rx*q,z=p.z+d.rz*q;if(Math.abs(x)<MAP.b&&Math.abs(z)<MAP.b){warnRing(x,0,z,1.5,1.3+i*.22);mpEv(['wr',r2(x),0,r2(z),1.5,r2(1.3+i*.22)]);}}foeSnd('charge',p);d.sx=p.x;d.sz=p.z;}}
    else if(d.st==='run'){d.wt=(d.wt||0)+dt;const go2=4.6-d.sT;tx=d.sx+d.rx*90;tz=d.sz+d.rz*90;ty=8.5;sp=go2<.7?3:D.speed*1.25;face=Math.atan2(d.rx,d.rz);
      const al=(p.x-d.sx)*d.rx+(p.z-d.sz)*d.rz;if(go2>.9){d.fireT-=dt;const q=al+13;if(d.fireT<=0&&q>d.k-4&&q<d.k+30){d.fireT=.05;falGun(d,_st.set(d.sx+d.rx*q+rand(-1,1),0,d.sz+d.rz*q+rand(-1,1)),.2);}}
      if(d.sT<=0||Math.max(Math.abs(p.x),Math.abs(p.z))>MAP.b*1.25){d.flT=1.6;flares(p.x,p.y,p.z);mpEv(['fla',r2(p.x),r2(p.y),r2(p.z)]);d.ang=Math.atan2(p.x-TGT.pos.x,p.z-TGT.pos.z);go('orbit',rand(5,8));}}
    else if(d.st==='rock'){tx=p.x;tz=p.z;if(dh>34){tx=TGT.pos.x;tz=TGT.pos.z;}ty=11.5;sp=5;if(d.sT<2.7&&!(d.blindT>0)){d.fireT-=dt;if(d.fireT<=0&&d.n<(d.hpk<.5?8:6)){d.fireT=.24;d.n++;const s=d.n%2?1:-1,cs=Math.cos(d.yaw),sn=Math.sin(d.yaw),b=_bo.set(p.x+cs*1.35*s+sn,p.y-.35,p.z-sn*1.35*s+cs),T=.55+dh/30,a=rand(6.28),q=d.n%3===1?0:rand(1.5,5);
        lob('rock',b,inArena(TGT.pos.x+TGT.vel.x*T*.5+Math.cos(a)*q),inArena(TGT.pos.z+TGT.vel.z*T*.5+Math.sin(a)*q),{t:T,arc:.4,r:3.8,dmg:26*dm().dmg,team:'e'});foeSnd('missile',b);}}if(d.sT<=0)go('orbit',rand(5,9));}
    else{tx=d.lx;tz=d.lz;const c=Math.hypot(tx-p.x,tz-p.z)<2.5;ty=c?7.5:12;sp=D.speed*.8;if(c&&p.y<9){d.k+=dt;if(d.k>.7&&d.n<3){d.k=0;d.n++;const s=spawnSoldier(['assalto','fante','scudato'][d.n-1]||'fante',{x:inArena(p.x+rand(-1.2,1.2)),z:inArena(p.z+rand(-1.2,1.2)),y:p.y-1.6});s.fall=true;}}if(d.sT<=0||d.n>=3&&d.k>.8){go('orbit',rand(5,8));}}
    const ex=tx-p.x,ez=tz-p.z,el=Math.hypot(ex,ez)||1,v=Math.min(sp,el*1.1),kv=d.st==='run'?2.2:1.3;d.vel.x=damp(d.vel.x,ex/el*v,kv,dt);d.vel.z=damp(d.vel.z,ez/el*v,kv,dt);d.vel.y=damp(d.vel.y,clamp((ty-p.y)*1.3,-5,5),2,dt);p.addScaledVector(d.vel,dt);const g=groundAt(p.x,p.z)+3.4;if(p.y<g)p.y=damp(p.y,g,6,dt);
    const w=face===null?Math.atan2(dx,dz):face,m=(d.st==='run'?3:1.7)*dt,df=angDiff(w,d.yaw);d.yaw+=clamp(df,-m,m);const cs=Math.cos(d.yaw),sn=Math.sin(d.yaw),vf=d.vel.x*sn+d.vel.z*cs,vr=d.vel.x*cs-d.vel.z*sn;d.pi=damp(d.pi||0,clamp(vf*.026,-.3,.36),3,dt);d.ro=damp(d.ro||0,clamp(-vr*.03,-.45,.45),3,dt);o.rotation.set(d.pi,d.yaw,d.ro+(d.blindT>0?Math.sin(time*5)*.12:0));
    d.fl=(Math.round((clamp(df/1.6,-1,1)+1)*31.5)&63)|((Math.round(clamp((p.y-1-TGT.pos.y)/dh/1.3,0,1)*31)&31)<<6)|(d.hpk<.45?2048:0);},
  die(d){d.dying=.001;d.vel.y=1;const p=d.obj.position;explode(new V3(p.x,p.y+.6,p.z),2.5,0,null,0);},
  fall(d,dt){const o=d.obj,p=o.position,t=d.dying+=dt;if(!d.sg)d.sg=Math.random()<.5?1:-1;d.vel.x=damp(d.vel.x,Math.sin(d.yaw)*5-p.x*.05,.8,dt);d.vel.z=damp(d.vel.z,Math.cos(d.yaw)*5-p.z*.05,.8,dt);d.vel.y-=(t<1?1.2:6.5)*dt;if(isGuest()){const k=1-Math.exp(-14*dt);p.x+=(d.tx-p.x)*k;p.y+=(d.ty-p.y)*k;p.z+=(d.tz-p.z)*k;}else p.addScaledVector(d.vel,dt);
    d.yaw+=d.sg*dt*Math.min(6.5,1+t*3);o.rotation.set(.25+Math.sin(t*3)*.15,d.yaw,d.sg*(.25+.2*Math.sin(t*4)));d.D.anim(d,dt);
    d.smokeA+=dt*46;while(d.smokeA>1){d.smokeA--;const v=rsphere(1);smoke.add(p.x+v.x,p.y+.8,p.z+v.z,v.x,1.4,v.z,rand(1.5,3),.9,3.4,.05,.05,.05,.65,-.5,.7);if(Math.random()<.5)fire.add(p.x+v.x*.6,p.y+.8,p.z+v.z*.6,v.x,1,v.z,.4,1.1,.2,8,3,.7,.9);}
    if(!isGuest()&&(p.y<groundAt(p.x,p.z)+1.1||t>7)){const q=p.clone();for(let i=0;i<4;i++)spawnPickup(['med','ammo','shield','ammo'][i],inArena(q.x+rand(-3,3)),inArena(q.z+rand(-3,3)),true);removeDrone(d);blastTeam=d.team;explode(q,8.5,34,null,0);explode(q.setY(q.y+2.5),4,0,null,0);blastTeam=null;spawnDebris(q,3,2,3,26,M.dDark);}},
};
const _fg={lead:.95,team:'e',owner:0,obj:null};
function falGun(d,at,acc){const p=d.obj.position,sn=Math.sin(d.yaw),cs=Math.cos(d.yaw),o=_bo.set(p.x+sn*3,p.y-1.2,p.z+cs*3);_fg.obj=d.obj;foeBolt(_fg,o,aimDir(_fg,o,at,72,acc),72,d.D.dmg,0);fire.add(o.x,o.y,o.z,0,0,0,.06,1,.3,9,4,1.2,1);foeSnd('foeSmg',o);}
