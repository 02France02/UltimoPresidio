/* ================================================================== THROWN AND LAUNCHED PROJECTILES (simulated by the host) */
// grenades[] = {id, m (mesh), vel, t, owner, k}. k: 0 frag, 1 flash, 2 smoke, 3 rocket, 4 smoke cloud (stays where it is; the enemies do not see through it)
const grenades=[];let grId=0;
const GKIND=['gren','flash','smoke'],GFUSE=[2.3,1.5,1.35],CLOUD_T=15,CLOUD_R=4.4,grProto=[];
function mkGrenadeMesh(k=0){
  if(k===4){const o=new THREE.Object3D();scene.add(o);return o;}
  let p=grProto[k];
  if(!p){const q=new WKit();if(k===3){q.l('olv',[[-.30,.022],[-.05,.022],[-.02,.034],[.02,.046],[.10,.046],[.22,.014],[.24,0]],0,0,14);q.l('org',[[.03,.0475],[.045,.0475]],0,0,14);for(let i=0;i<4;i++)q.b('blk',.004,.11,.07,0,0,-.27,.001,0,0,i*.785);p=q.mesh();p.geometry.rotateY(Math.PI);} // the model looks along +z, like lookAt()
    else{q.m=new THREE.Matrix4().makeScale(1.45,1.45,1.45*.72);p=thrownKit(GKIND[k],q).mesh();}
    p.castShadow=true;p.frustumCulled=true;grProto[k]=p;}
  const m=p.clone();scene.add(m);return m;
}
function spawnGrenade(x,y,z,vx,vy,vz,owner,k=0){const m=mkGrenadeMesh(k);m.position.set(x,y,z);const g={id:++grId,m,vel:new V3(vx,vy,vz),t:0,owner:owner||0,k};grenades.push(g);if(k===3)m.lookAt(_t1.copy(m.position).add(g.vel));return g;}
NETH.thr=(from,k,x,y,z,vx,vy,vz)=>{const r=MP.remotes.get(from),n=[k,x,y,z,vx,vy,vz].map(Number);if(!r||!n.every(Number.isFinite)||!(k>=0&&k<=3)||Math.hypot(n[1]-r.pos.x,n[3]-r.pos.z)>5||grenades.filter(g=>g.owner===from).length>11)return;
  const L=k===3?70:25;spawnGrenade(n[1],n[2],n[3],clamp(n[4],-L,L),clamp(n[5],-L,L),clamp(n[6],-L,L),from,k|0);};
function launch(k,x,y,z,vx,vy,vz){player.thrAt=time;if(isGuest())mpToHost(['thr',k,r2(x),r2(y),r2(z),r2(vx),r2(vy),r2(vz)]);else spawnGrenade(x,y,z,vx,vy,vz,MP.id||1,k);}
function throwGrenade(k=0){
  aimRay(_o,_d);
  launch(k,_o.x+_d.x*.6,_o.y+_d.y*.6-.15,_o.z+_d.z*.6,_d.x*14+player.vel.x*.5,_d.y*14+3.2,_d.z*14+player.vel.z*.5);
  SND.click(.4,900);sNoise(.1,{f0:700,f1:300,gain:.25});
}
function fireRocket(){ // after shoot(): _o/_d = eye and direction, _m = muzzle
  launch(3,_o.x+_d.x*.9,_o.y+_d.y*.9-.06,_o.z+_d.z*.9,_d.x*58,_d.y*58,_d.z*58);
  player.shake=Math.min(1,player.shake+.35);
  for(let i=0;i<10;i++){const v=rsphere(1.2);smoke.add(_o.x-_d.x*.7,_o.y-_d.y*.7,_o.z-_d.z*.7,v.x-_d.x*rand(3,8),v.y-_d.y*3,v.z-_d.z*rand(3,8),rand(.5,1.1),.25,rand(1,1.8),.62,.6,.57,.4,-.1,2.5);} // back blast
}
const segPt=(a,b,p)=>{const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,l=dx*dx+dy*dy+dz*dz||1,t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy+(p.z-a.z)*dz)/l,0,1);return Math.hypot(a.x+dx*t-p.x,a.y+dy*t-p.y,a.z+dz*t-p.z);};
const cloudR=g=>CLOUD_R*smooth(0,1.6,g.t)*(1-smooth(CLOUD_T-2.5,CLOUD_T,g.t));
function smokeBlocks(a,b){for(const g of grenades)if(g.k===4&&segPt(a,b,g.m.position)<cloudR(g)*.8)return true;return false;} // is there smoke between a and b?
// flash bang: the host blinds the units, every player checks his own eyes
function flashUnits(p){
  for(const n of npcs){if(!n.alive)continue;const q=n.obj.position,d=Math.hypot(q.x-p.x,q.z-p.z);if(d<13&&!segBlocked(p,_t1.set(q.x,q.y+1.5,q.z)))n.blindT=Math.max(n.blindT||0,(1.3-d/13)*4*(n.K.boss?.3:1));}
  for(const n of drones){if(!n.alive)continue;const d=n.obj.position.distanceTo(p);if(d<14&&!segBlocked(p,n.obj.position))n.blindT=Math.max(n.blindT||0,(1.3-d/14)*3);}
}
const flashPl=new THREE.Mesh(new THREE.PlaneGeometry(6,6),new THREE.MeshBasicMaterial({color:new THREE.Color(6,6,6),transparent:true,opacity:0,depthTest:false,depthWrite:false,fog:false}));flashPl.position.z=-.2;flashPl.renderOrder=997;flashPl.visible=false;camera.add(flashPl);
function flashFx(p){
  const d=p.distanceTo(eyeW);for(let i=0;i<14;i++){const v=rsphere(7);fire.add(p.x,p.y,p.z,v.x,v.y+1,v.z,rand(.15,.4),.12,.03,12,12,11,1,6,1);}fire.add(p.x,p.y,p.z,0,0,0,.12,5,2,14,14,14,1);
  for(let i=0;i<7;i++){const v=rsphere(1.4);smoke.add(p.x,p.y,p.z,v.x,v.y+.8,v.z,rand(.8,1.6),.3,1.5,.7,.7,.7,.4,-.2,1.5);}
  flashLight(p,900,.25,0xffffff);SND.bang(d);
  if(d<24&&player.alive&&!segBlocked(p,eyeW)){camera.getWorldDirection(_t1);const f=_t1.dot(_t2.copy(p).sub(eyeW).normalize()),k=clamp(1.25-d/24,0,1)*(f>.35?1:f>-.2?.45:.12);player.blindT=Math.max(player.blindT||0,2.6*k);}
}
NETA.fb=(x,y,z)=>flashFx(new V3(x,y,z));
function emitTrail(g,dt){const p=g.m.position,v=g.vel;g.em=(g.em||0)+dt*(TOUCH||VR.on?80:150);const l=v.length()||1;while(g.em>1){g.em--;const b=Math.random()*l*dt/l,r=rsphere(.35);
  smoke.add(p.x-v.x*b,p.y-v.y*b,p.z-v.z*b,r.x-v.x*.04,r.y+.3,r.z-v.z*.04,rand(.8,1.5),.45,rand(1,1.7),.66,.64,.61,.55,-.12,1.6);}
  for(let i=0;i<4;i++){const b=.25+i*.26;fire.add(p.x-v.x/l*b,p.y-v.y/l*b,p.z-v.z/l*b,0,0,0,.16,.34,.12,6,2.6,.7,.7);}
  fire.add(p.x-v.x/l*.3,p.y-v.y/l*.3,p.z-v.z/l*.3,0,0,0,.05,.55,.25,9,5,2,1);}
function emitCloud(g,dt){const p=g.m.position,R0=cloudR(g);if(g.t>CLOUD_T-2.8)return;g.em=(g.em||0)+dt*(g.t<1.2?34:TOUCH||VR.on?8:14);
  while(g.em>1){g.em--;const a=Math.random()*6.283,r=Math.sqrt(Math.random())*Math.max(.3,R0)*.8,y=rand(.2,3)*Math.sqrt(1-(r/CLOUD_R)**2*.7),s=.42+y*.10+rand(0,.12);smoke.add(p.x+Math.cos(a)*r,p.y+y,p.z+Math.sin(a)*r,Math.cos(a)*.35,rand(.02,.18),Math.sin(a)*.35,rand(2.6,4.4),R0*.55+.9,R0*.72+2.2,s,s,s*1.03,.9,0,.4);}}
function endGrenade(i){const g=grenades[i],p=g.m.position;grenades.splice(i,1);scene.remove(g.m);
  if(g.k===1){p.y=Math.max(p.y,.35);flashUnits(p);flashFx(p);mpEv(['fb',r2(p.x),r2(p.y),r2(p.z)]);}
  else if(g.k===2)spawnGrenade(p.x,Math.max(.1,p.y),p.z,0,0,0,g.owner,4);
  else explode(p.clone(),g.k===3?5.8:5.2,g.k===3?95:55,null,g.owner);}
function rocketStep(g,dt){ // true when it blows up
  const p=g.m.position,ox=p.x,oy=p.y,oz=p.z;g.vel.y-=1.6*dt;
  for(let s=0;s<4;s++){p.addScaledVector(g.vel,dt/4);
    for(const n of npcs)if(n.alive&&(duel()?n.owner!==g.owner:n.team!=='a')){const q=n.obj.position,r=(n.K.r||.42)+.25;if(Math.hypot(p.x-q.x,p.z-q.z)<r&&p.y>q.y-.1&&p.y<q.y+(n.K.h||1.8)+.2){damageSoldier(n,130,_t1.copy(g.vel).normalize(),false,g.owner);return true;}}
    for(const d of drones)if(d.alive&&d.obj.position.distanceTo(p)<d.r+.3){damageDrone(d,150,_t1.copy(g.vel).normalize(),g.owner);return true;}
    if(duel())for(const r of MP.remotes.values())if(r.alive&&r.id!==g.owner&&Math.hypot(p.x-r.pos.x,p.z-r.pos.z)<.6&&p.y>r.pos.y&&p.y<r.pos.y+1.9)return true;
    if(duel()&&g.owner!==me()&&player.alive&&Math.hypot(p.x-player.pos.x,p.z-player.pos.z)<.6&&p.y>player.pos.y&&p.y<player.pos.y+1.9)return true;
    if(p.y<.05||insideCollider(p)){p.set(ox+(p.x-ox)*.7,Math.max(.12,oy+(p.y-oy)*.7),oz+(p.z-oz)*.7);return true;}}
  g.m.lookAt(_t1.copy(p).add(g.vel));return g.t>5||Math.abs(p.x)>MAP.b+20||Math.abs(p.z)>MAP.b+20;
}
function updateGrenades(dt){
  player.blindT=Math.max(0,(player.blindT||0)-dt);{const o=clamp(player.blindT*.75,0,VR.on?.8:1);flashPl.visible=o>.01;flashPl.material.opacity=o;}
  if(scopeOn&&game.state!=='playing')updateScope(W[curW],0); // fallen or paused while aiming: the scope goes away
  const guest=isGuest();
  if(!guest){for(const n of npcs)if(n.blindT>0)n.blindT-=dt;for(const n of drones)if(n.blindT>0)n.blindT-=dt;}
  for(let i=grenades.length-1;i>=0;i--){
    const g=grenades[i],p=g.m.position;g.t+=dt;
    if(g.k===4){emitCloud(g,dt);if(!guest&&g.t>CLOUD_T)grenades.splice(i,1),scene.remove(g.m);continue;}
    if(g.k===3)emitTrail(g,dt);
    if(guest){if(g.k===3&&g.seen){p.addScaledVector(g.vel,dt);}continue;} // guests only mirror the host's projectiles; the rocket glides between snapshots
    if(g.k===3){if(rocketStep(g,dt))endGrenade(i);continue;}
    g.vel.y-=14*dt;const ox=p.x,oy=p.y,oz=p.z;p.addScaledVector(g.vel,dt);let hit=0;
    if(p.y<.1){p.y=.1;hit=-g.vel.y;g.vel.y*=-.35;g.vel.x*=.6;g.vel.z*=.6;}
    if(insideCollider(p)){const nx=p.x,ny=p.y,nz=p.z;hit=3; // bounce on the axis that hit
      p.set(ox,ny,nz);if(!insideCollider(p))g.vel.x*=-.4;
      else{p.set(nx,ny,oz);if(!insideCollider(p))g.vel.z*=-.4;
        else{p.set(nx,oy,nz);g.vel.y*=-.35;if(insideCollider(p))p.set(ox,oy,oz);}}
      g.vel.x*=.8;g.vel.z*=.8;}
    if(hit>1.5)SND.click(.3/(1+p.distanceTo(eyeW)*.12),1900+Math.random()*500);
    g.m.rotation.x+=dt*Math.min(9,g.vel.length()*1.5);
    if(g.t>=GFUSE[g.k])endGrenade(i);
  }
}
// snapshot: what a guest needs of each projectile, and how it mirrors it
const grSnap=g=>[g.id,r2(g.m.position.x),r2(g.m.position.y),r2(g.m.position.z),g.k];
function grMirror(e){
  let g=grenades.find(x=>x.id===e[0]);const k=clamp(e[4]|0,0,4);
  if(!g){g={id:e[0],m:mkGrenadeMesh(k),vel:new V3(),t:0,k,at:time};grenades.push(g);g.m.position.set(e[1],e[2],e[3]);g.lx=e[1];g.ly=e[2];g.lz=e[3];return;}
  if(k===3){const d=Math.max(.02,time-g.at);if(d>.03){g.vel.set((e[1]-g.lx)/d,(e[2]-g.ly)/d,(e[3]-g.lz)/d);if(g.vel.lengthSq()>1)g.m.lookAt(_t1.copy(g.m.position).add(g.vel));g.seen=true;}}
  g.lx=e[1];g.ly=e[2];g.lz=e[3];g.at=time;g.m.position.set(e[1],e[2],e[3]);if(k<3)g.m.rotation.x+=.6;
}
function quickGrenade(){ // throw what you have without changing weapon (key G, touch button, VR): the one in your hand, else the first in the slots
  if(game.state!=='playing')return;const c=W[curW],w=c.grenade?c:ownedW().find(x=>x.grenade);if(!w||w.cool>0||w.ammo+w.reserve<=0)return;
  if(w.ammo<=0){w.ammo++;w.reserve--;}w.ammo--;w.cool=.9;w.throwT=1;throwGrenade(w.gk);if(w.ammo+w.reserve<=0)dropThrown(w);
}
