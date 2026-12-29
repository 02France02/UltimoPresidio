/* ================================================================== ENEMY EFFECTS: thrown things, warnings on the ground, sounds */
Object.assign(SND,{
  thud(d){const g=1/(1+d*.12);sNoise(.16,{f0:300,f1:70,gain:.5*g});},
  foeShotgun(d,pan){const g=1/(1+d*.05);sNoise(.32,{f0:2100,f1:160,gain:.75*g,pan});sTone(.14,{f0:120,f1:42,gain:.55*g,pan});},
  foeSmg(d,pan){const g=1/(1+d*.07);sNoise(.07,{f0:3200,f1:900,gain:.28*g,pan});},
  snipe(d,pan){const g=1/(1+d*.02);sNoise(.5,{f0:3400,f1:170,gain:.9*g,pan});sNoise(.1,{type:'highpass',f0:2400,gain:.4*g,pan});sTone(.2,{f0:190,f1:45,gain:.6*g,pan});},
  snipeWarn(d,pan){sTone(.09,{type:'triangle',f0:1250,gain:.13,pan});sTone(.13,{type:'triangle',f0:1650,gain:.13,pan,delay:.13});}, // two rising notes: a laser is on you
  whiz(pan){sNoise(.12,{type:'bandpass',f0:4200,f1:1100,q:1.5,gain:.3,pan});}, // a bullet passes close to your head
  foeLaunch(d,pan){const g=1/(1+d*.04);sNoise(.16,{f0:700,f1:180,gain:.8*g,pan});sTone(.12,{f0:210,f1:80,gain:.45*g,pan});},
  missile(d,pan){const g=1/(1+d*.03);sNoise(.7,{type:'bandpass',f0:500,f1:2600,q:.8,gain:.5*g,pan,att:.05});},
  spinUp(d,pan){const g=1/(1+d*.06);sTone(1,{type:'sawtooth',f0:90,f1:420,gain:.07*g,pan,att:.2});},
  charge(d,pan){const g=1/(1+d*.02);sTone(.9,{type:'sine',f0:140,f1:620,gain:.22*g,pan,att:.3});},
  heavyShot(d,pan){const g=1/(1+d*.025);sNoise(.3,{f0:1500,f1:120,gain:.85*g,pan});sTone(.2,{f0:110,f1:36,gain:.8*g,pan});},
  mechStep(d,pan){const g=1/(1+d*.05);sTone(.32,{f0:62,f1:26,gain:1.1*g,pan});sNoise(.22,{f0:420,f1:60,gain:.7*g,pan});sNoise(.12,{type:'bandpass',f0:1300,f1:700,q:3,gain:.13*g,pan,delay:.1});},
  vent(d,pan){const g=1/(1+d*.05);sNoise(1.1,{type:'highpass',f0:3500,f1:1400,gain:.22*g,pan,att:.05});},
  hound(d,pan){const g=1/(1+d*.07);sTone(.12,{type:'square',f0:520,f1:980,gain:.09*g,pan});sTone(.16,{type:'square',f0:980,f1:340,gain:.09*g,pan,delay:.12});},
  bite(d,pan){const g=1/(1+d*.1);sNoise(.07,{type:'bandpass',f0:2400,q:2,gain:.6*g,pan});sTone(.1,{f0:240,f1:90,gain:.5*g,pan});},
  turret(d,pan){const g=1/(1+d*.07);sTone(.05,{type:'square',f0:1400,gain:.06*g,pan});sTone(.05,{type:'square',f0:1400,gain:.06*g,pan,delay:.12});},
  plate(d,pan){const g=1/(1+d*.05);sTone(.3,{type:'square',f0:700,f1:180,gain:.12*g,pan});sNoise(.2,{type:'bandpass',f0:1900,q:1.4,gain:.6*g,pan});},
  chop(d,pan){const g=1/(1+d*.08);for(let i=0;i<3;i++)sNoise(.09,{f0:260,f1:90,gain:.32*g,pan,delay:i*.13});}, // three rotor beats when the gunship passes close: never a continuous drone
});
function foeSnd(k,p){SND[k](Math.hypot(p.x-player.pos.x,p.y-player.pos.y,p.z-player.pos.z),panOf(p.x,p.z));mpEv(['es',k,r2(p.x),r2(p.y),r2(p.z)]);}
NETA.es=(k,x,y,z)=>{if(SND[k])SND[k](Math.hypot(x-player.pos.x,y-player.pos.y,z-player.pos.z),panOf(x,z));};
// ---------------------------------------------------------------- circles on the ground: something is about to land here
const warnGeo=new THREE.RingGeometry(.93,1,40),warnGeo2=new THREE.CircleGeometry(1,32),warnMat=new THREE.MeshBasicMaterial({color:new THREE.Color(3,.22,.05),transparent:true,opacity:.85,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6,side:THREE.DoubleSide}),warnMat2=warnMat.clone();warnMat2.opacity=.2;
const warns=[];
function warnRing(x,y,z,r,t){let w=warns.find(q=>q.t<=0);if(!w){w={a:new THREE.Mesh(warnGeo,warnMat),b:new THREE.Mesh(warnGeo2,warnMat2)};for(const m of[w.a,w.b]){m.rotation.x=-Math.PI/2;m.renderOrder=3;scene.add(m);}warns.push(w);}
  w.t=w.T=t;w.r=r;w.a.position.set(x,y+.05,z);w.b.position.set(x,y+.045,z);w.a.scale.setScalar(r);w.b.scale.setScalar(.01);w.a.visible=w.b.visible=true;}
// ---------------------------------------------------------------- lobs: grenades, missiles, rockets, bombs. Same curve on every client (quadratic Bezier), damage only on the host
const lobs=[],LOBM={gren:{g:SPH(.075,8),m:M.dDark},mis:{g:(()=>{const g=new THREE.CapsuleGeometry(.075,.42,3,8);g.rotateX(Math.PI/2);return g;})(),m:M.dMetal},rock:{g:(()=>{const g=new THREE.CapsuleGeometry(.06,.5,3,8);g.rotateX(Math.PI/2);return g;})(),m:M.dDark},bomb:{g:(()=>{const g=new THREE.CapsuleGeometry(.12,.34,4,10);return g;})(),m:M.dDark}};
const lobTip=new THREE.Mesh(SPH(.03,6),M.navR);
function mkLob(k,ax,ay,az,x,y,z,t,arc,ck,fuse,r){
  const D=LOBM[k]||LOBM.gren,m=new THREE.Mesh(D.g,D.m);m.castShadow=true;m.position.set(ax,ay,az);if(k==='gren'){const q=lobTip.clone();q.position.y=.07;m.add(q);}scene.add(m);
  const L={k,m,a:[ax,ay,az],b:[x,y,z],c:[ax+(x-ax)*ck,(ay+y)/2+arc*2,az+(z-az)*ck],t:0,T:t,fuse,r,land:false,fT:0};lobs.push(L);if(r)warnRing(x,y,z,r,t+fuse);return L;
}
NETA.lb=mkLob;
// from o to the ground at (x,z). c: {t flight time, arc height, ck 0..1 where the top of the curve is, fuse, r, dmg, team, by, y}
function lob(k,o,x,z,c){const y=(c.y??groundAt(x,z,2.2))+.08,a=[k,r2(o.x),r2(o.y),r2(o.z),r2(x),r2(y),r2(z),r2(c.t),c.arc||0,c.ck??.5,c.fuse||0,c.warn===false?0:c.r],L=mkLob(...a);
  Object.assign(L,{host:true,R:c.r,dmg:c.dmg,team:c.team,by:c.by||0,big:c.big});mpEv(['lb',...a]);return L;}
const _lp=new V3();
function updateFoeFx(dt){
  warmUnits(dt);
  for(const w of warns)if(w.t>0){w.t-=dt;if(w.t<=0){w.a.visible=w.b.visible=false;continue;}const k=1-w.t/w.T;w.b.scale.setScalar(Math.max(.01,w.r*k));w.a.scale.setScalar(w.r*(1+.03*Math.sin(time*14)));}
  for(let i=lobs.length-1;i>=0;i--){const L=lobs[i],p=L.m.position;
    if(!L.land){L.t+=dt;const u=Math.min(1,L.t/L.T),q=1-u;_lp.copy(p);
      p.set(q*q*L.a[0]+2*q*u*L.c[0]+u*u*L.b[0],q*q*L.a[1]+2*q*u*L.c[1]+u*u*L.b[1],q*q*L.a[2]+2*q*u*L.c[2]+u*u*L.b[2]);
      if(L.k==='gren')L.m.rotation.x+=dt*9;else L.m.lookAt(2*p.x-_lp.x,2*p.y-_lp.y,2*p.z-_lp.z);
      if(L.k==='mis'||L.k==='rock'){smoke.add(p.x,p.y,p.z,rand(-.3,.3),rand(-.2,.4),rand(-.3,.3),rand(.6,1.1),.16,.75,.55,.53,.5,.5,0,1);fire.add(p.x,p.y,p.z,0,0,0,.09,.5,.15,8,4,1.2,1);}
      if(u>=1)L.land=true;else if(u>.12&&insideCollider(p)){L.land=true;if(L.k==='gren'){p.copy(_lp);p.y=groundAt(p.x,p.z,p.y+.1)+.08;}else L.fuse=0;}
    }else L.fT+=dt;
    if(L.land&&L.fT>=L.fuse){scene.remove(L.m);lobs.splice(i,1);if(L.host){blastTeam=L.team;explode(p.clone(),L.R,L.dmg,null,L.by);blastTeam=null;}}}
}
function clearFoeFx(){for(const L of lobs)scene.remove(L.m);lobs.length=0;for(const w of warns){w.t=0;w.a.visible=w.b.visible=false;}nadeT=0;}
// ---------------------------------------------------------------- geometry helpers
function castLen(o,d,max){let best=max;for(const c of colliders){if(c.ply)continue;let t0=0,t1=best,ok=true; // free distance along a ray
  for(const k of['x','y','z']){const dd=d[k];if(Math.abs(dd)<1e-6){if(o[k]<c.min[k]||o[k]>c.max[k]){ok=false;break;}}else{let u=(c.min[k]-o[k])/dd,v=(c.max[k]-o[k])/dd;if(u>v){const q=u;u=v;v=q;}if(u>t0)t0=u;if(v<t1)t1=v;if(t0>t1){ok=false;break;}}}
  if(ok&&t0<best)best=t0;}return best;}
const _ro=new V3();
function shotOrigin(by){ // eye of the player who fired (null: a bot)
  if(!by)return null;if(by===me())return _ro.copy(eyeW);const r=MP.remotes.get(by);return r?_ro.set(r.pos.x,r.pos.y+lerp(1.66,1.05,r.crouch),r.pos.z):null;}
function rayDist(by,dir,x,y,z){const o=shotOrigin(by);if(!o||!dir)return 99;const l=dir.length()||1,ox=x-o.x,oy=y-o.y,oz=z-o.z,t=(ox*dir.x+oy*dir.y+oz*dir.z)/l;return Math.sqrt(Math.max(0,ox*ox+oy*oy+oz*oz-t*t));} // how close the shot passes to a point
function hitY(n,by,dir){const o=shotOrigin(by);if(!o||!dir)return 1.2;const p=n.obj.position,h=Math.hypot(dir.x,dir.z)||.001;return o.y+dir.y/h*Math.hypot(p.x-o.x,p.z-o.z)-p.y;} // height of the hit on the body
const facing=(n,dir)=>dir?-(dir.x*Math.sin(n.yaw)+dir.z*Math.cos(n.yaw))/(Math.hypot(dir.x,dir.z)||1):0; // 1 = shot from the front, -1 = from behind
function strike(ref,dmg,vx,vz,src,by=0){ // melee / contact damage on whoever it is
  if(ref===player)bulletHitLocal(dmg,vx,vz,player.pos.y+1,src,chest);
  else if(ref.K)damageSoldier(ref,dmg,_n.set(vx,0,vz).normalize(),false,by);else if(ref.D)damageDrone(ref,dmg,null,by);
  else mpDirect(ref.id,['ph',r2(dmg),r2(vx),r2(vz),r2(ref.pos.y+1),r2(src.x),r2(src.z)]);
}
function hitFx(n,end,dir){ // what the shooter sees when a shot reaches a unit (also on the guests)
  n.s.hk=Math.max(n.s.hk||0,n.K.r>.9?0:.8);
  if(n.K.metal||(n.kind==='scudato'&&!(n.fl&32)&&facing(n,dir)>.35&&end.y>n.obj.position.y+.42)||(n.kind==='corazzato'&&facing(n,dir)>-.3)){sparks(end,7,3.2);fire.add(end.x,end.y,end.z,0,0,0,.06,.4,.1,6,4,2,1);if(n.kind==='scudato')SND.clang();}
  else{bloodSpray(end,dir,9);if(Math.random()<.5)addBlood(n.obj.position.x+rand(-.5,.5),n.obj.position.z+rand(-.5,.5),rand(.4,.9));}
}
function throwPlates(n,h,k,mat=M.dDark){const p=n.obj.position;spawnDebris(new V3(p.x,p.y+h,p.z),.7,.5,.7,k,mat);sparks(_n.set(p.x,p.y+h,p.z),16,5);foeSnd('plate',p);}
NETA.pt=(x,y,z,k)=>{spawnDebris(new V3(x,y,z),.7,.5,.7,k,M.dDark);sparks(_n.set(x,y,z),16,5);};
