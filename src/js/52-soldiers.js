/* ================================================================== SOLDIERS (human NPCs) */
const npcs=[],SOLD_HIT=[[1.62,.17,2.5],[1.17,.3,1],[.78,.27,.9],[.36,.22,.7]],BSPD=70,gc={};
const bx=(w,h,d)=>{const k=w+','+h+','+d;return gc[k]||(gc[k]=B(w,h,d));};
const camoTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#dcdcdc';x.fillRect(0,0,64,64);
  for(let i=0;i<90;i++){const v=[190,160,240][i%3];x.fillStyle=`rgb(${v},${v},${v})`;x.beginPath();x.ellipse(Math.random()*64,Math.random()*64,2+Math.random()*4,1.5+Math.random()*2.5,Math.random()*3,0,6.283);x.fill();}return toTex(c,true);})();
const smat=(color,o={})=>new THREE.MeshStandardMaterial(Object.assign({color,roughness:.95},o));
// palettes: 0 olive camo, 1 urban grey, 2 woodland + coyote kit, 3 = teammates (blue, cyan armband)
const SPAL=[[0x8a9466,0x3d4230,0x3a3f2e,0x26271f,0x55553f],[0x8f8b84,0x2d2d2b,0x363531,0x1c1c1a,0x4a4842],[0x6c7a52,0x6e5d42,0x5e5038,0x2e281e,0x4a4434],[0x3a6fa8,0x1b2b40,0x24456a,0x141b25,0x55c8ff]]
  .map(([u,v,h,b,a],i)=>({uni:smat(u,i<3?{map:camoTex}:{}),vest:smat(v,{roughness:.85}),helm:smat(h,{roughness:.6,metalness:.2}),belt:smat(b,{roughness:.8}),band:smat(a,i<3?{}:{emissive:0x1a6a99,roughness:.6})}));
const SMAT={boot:smat(0x151515,{roughness:.9}),glove:M.glove,gun:smat(0x18191b,{roughness:.5,metalness:.45}),gunG:smat(0x2c2e31,{roughness:.6,metalness:.3}),dark:smat(0x0b0b0b,{roughness:1}),lens:smat(0x1a2630,{roughness:.2,metalness:.6}),bala:smat(0x1d1e1c)};
const SKIN=[smat(0xb98a6a,{roughness:.8}),smat(0x8d5f43,{roughness:.8})],SHADOW_SLOTS=new Set(['uni','vest','helm']),SGEO={};
// bake parts into one merged geometry per material slot, cached per variant: few draw calls, zero per-soldier geometry
function soldGeo(key,fill){
  if(SGEO[key])return SGEO[key];
  const bins={},Q=new THREE.Quaternion(),E=new THREE.Euler(),UP=new V3(0,1,0),push=(slot,geo,m)=>(bins[slot]||(bins[slot]=[])).push([geo,m]);
  const add=(slot,geo,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>push(slot,geo,new THREE.Matrix4().compose(new V3(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),new V3(sx,sy,sz)));
  const limb=(slot,a,b,w,d)=>{const A=new V3(...a),D=new V3(...b).sub(A),l=D.length();push(slot,B(w,l,d),new THREE.Matrix4().compose(A.addScaledVector(D,.5),Q.setFromUnitVectors(UP,D.normalize()),new V3(1,1,1)));};
  fill(add,limb);const out={};
  for(const k in bins){const pos=[],nor=[],uv=[];
    for(const [geo,m] of bins[k]){const g=(geo.index?geo.toNonIndexed():geo.clone()).applyMatrix4(m);pos.push(...g.attributes.position.array);nor.push(...g.attributes.normal.array);uv.push(...g.attributes.uv.array);}
    const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));o.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));o.computeBoundingSphere();out[k]=o;}
  return SGEO[key]=out;
}
const fillHip=add=>{add('uni',B(.36,.2,.22),0,.9,0);add('belt',B(.39,.06,.24),0,.97,0);for(const s of[-1,1])add('belt',B(.08,.09,.06),s*.15,.93,-.14);add('belt',B(.05,.15,.1),-.2,.87,-.02);};
const fillThigh=add=>{add('uni',B(.16,.46,.19),0,-.22,0);add('vest',B(.12,.11,.05),0,-.46,.1);};
const fillShin=add=>{add('uni',B(.145,.34,.165),0,-.17,0);add('boot',B(.15,.13,.25),0,-.355,.035);add('boot',B(.16,.035,.27),0,-.42,.04);};
function fillTorso(add,limb,pack,gog){ // torso group local: y=0 at the waist (world .9), +z forward
  add('uni',B(.37,.54,.21),0,.29,0);add('vest',B(.41,.34,.27),0,.33,0);
  for(const x of[-.1,0,.1])add('vest',B(.085,.13,.05),x,.22,.16);
  add('vest',B(.22,.07,.04),0,.38,.155);for(const s of[-1,1])add('vest',B(.09,.04,.26),s*.12,.52,0);
  if(pack){add('vest',B(.28,.34,.13),0,.31,-.2);add('belt',B(.26,.06,.12),0,.5,-.2);add('dark',B(.012,.3,.012),.1,.62,-.22);}
  add('skin',new THREE.CylinderGeometry(.055,.06,.12,8),0,.6,0);add('skin',SPH(.115,10),0,.72,.005,0,0,0,1,1.08,1);add('skin',B(.03,.04,.035),0,.672,.112);add('dark',B(.045,.01,.01),0,.637,.088);
  if(gog)add('lens',B(.18,.05,.04),0,.703,.1);else for(const s of[-1,1])add('dark',B(.035,.022,.02),s*.04,.703,.108);
  add('helm',new THREE.SphereGeometry(.135,12,6,0,6.283,0,1.65),0,.745,0,0,0,0,1,.9,1.08);add('helm',new THREE.TorusGeometry(.137,.014,4,16),0,.74,0,1.5708,0,0,1,1.08,1);
  add('helm',B(.05,.04,.025),0,.8,.14);for(const s of[-1,1]){add('dark',B(.03,.07,.08),s*.13,.71,0);limb('dark',[s*.11,.7,.01],[s*.03,.6,.07],.012,.012);}
  // arms in firing pose: [shoulder, elbow, hand]; right hand on the grip, left under the handguard
  for(const [S,E,H] of[[[-.21,.5,0],[-.29,.27,.08],[-.09,.38,.32]],[[.2,.5,.04],[.09,.33,.31],[-.07,.42,.62]]]){
    add('uni',SPH(.065,8),...S);limb('uni',S,E,.1,.1);add('uni',SPH(.048,8),...E);limb('uni',E,H,.078,.078);add('glove',B(.07,.075,.09),...H);
    limb('band',S.map((v,i)=>v+(E[i]-v)*.3),S.map((v,i)=>v+(E[i]-v)*.5),.106,.106);}
  const x=-.09; // rifle along +z at cheek height, butt in the right shoulder
  add('gunG',B(.05,.12,.03),x,.45,.13);add('gun',B(.045,.1,.17),x,.45,.22);add('gun',B(.055,.085,.26),x,.47,.43);add('gunG',B(.06,.065,.2),x,.47,.66);
  add('gun',CYZ(.012,.16,8),x,.47,.83);add('gun',CYZ(.018,.05,8),x,.47,.92);add('gun',B(.04,.15,.07),x,.36,.5,.25);add('gun',B(.04,.1,.045),x,.39,.34,-.35);
  add('gunG',B(.04,.05,.11),x,.535,.42);add('lens',B(.03,.03,.006),x,.535,.478);add('gun',B(.012,.04,.012),x,.52,.74);
}
function buildSoldier(blue){
  const P=SPAL[blue?3:(Math.random()*3)|0],pack=Math.random()<.5,gog=!blue&&Math.random()<.35,r=Math.random();
  const mats=Object.assign({skin:!blue&&r<.25?SMAT.bala:SKIN[r<.7?0:1]},SMAT,P);
  const g=new THREE.Group(),put=(p,set)=>{for(const k in set){const m=new THREE.Mesh(set[k],mats[k]);m.castShadow=SHADOW_SLOTS.has(k);p.add(m);}};
  put(g,soldGeo('hip',fillHip));const thigh=soldGeo('thigh',fillThigh),shin=soldGeo('shin',fillShin),knees=[];
  const legs=[-1,1].map(s=>{const l=new THREE.Group();l.position.set(s*.11,.9,0);g.add(l);put(l,thigh);const k=new THREE.Group();k.position.y=-.46;l.add(k);put(k,shin);knees.push(k);return l;});
  const t=new THREE.Group();t.position.y=.9;g.add(t);put(t,soldGeo('t'+(+pack)+(+gog),(a,l)=>fillTorso(a,l,pack,gog)));
  return {g,legs,knees,torso:t,br:Math.random()*6};
}
// gait (hip swing + knee bend on the swinging leg), forward lean when moving, breathing; arms/rifle ride on the torso
function animSoldier(s,walk,amp,dt,lat=0,fwd=1){ // lat/fwd: how much the body moves sideways / forwards relative to where it faces
  const sw=Math.sin(walk)*amp,c=Math.cos(walk)*amp;
  s.legs[0].rotation.x=sw;s.legs[1].rotation.x=-sw;
  s.legs[0].rotation.z=lat*Math.max(0,sw)*1.1;s.legs[1].rotation.z=lat*Math.max(0,-sw)*1.1; // side steps open the leg towards the direction of travel
  s.knees[0].rotation.x=Math.max(0,-c)*1.3;s.knees[1].rotation.x=Math.max(0,c)*1.3;
  s.br+=dt;s.fk=damp(s.fk||0,0,16,dt);s.hk=damp(s.hk||0,0,9,dt); // fk: recoil of the last shot, hk: flinch of the last hit
  s.torso.rotation.x=amp*.12*(fwd<-.2?-.6:1)+Math.sin(s.br*1.7)*.012-s.fk*.1+s.hk*.12;
  s.torso.rotation.y=sw*.1-lat*.08;s.torso.rotation.z=s.hk*.14*(s.hd||0)+lat*.04;
  s.torso.position.y=.9-Math.abs(sw)*.03+Math.sin(s.br*1.7)*.004-s.fk*.015;s.torso.position.z=-s.fk*.05;
}
function soldierDeath(n,dt){ // knees buckle, the body topples away from the shot, a small bounce, then it sinks
  const o=n.obj,s=n.s,t=n.dying+=dt;
  o.rotation.y+=angDiff(n.fy===undefined?o.rotation.y:n.fy,o.rotation.y)*Math.min(1,dt*10);
  const k=Math.min(1,t/.65),bounce=t>.65?Math.max(0,.07*Math.sin((t-.65)*20)*Math.exp(-(t-.65)*6)):0;
  o.rotation.x=-1.5*(k*k*(3-2*k))-bounce;
  s.knees[0].rotation.x=s.knees[1].rotation.x=Math.min(1.1,t*3);s.legs[0].rotation.x=-.25*k;s.legs[1].rotation.x=.2*k;
  s.torso.rotation.y=(s.hd||1)*.5*k;s.torso.rotation.x=.15*k;s.torso.rotation.z=0;s.torso.position.set(0,.9,0);
  if(t>4)o.position.y=-(t-4)*.15;
  if(t>6)removeSoldier(n);
}
// Ground units. Every kind: label, score, hp, speed, range [min,max] it likes to keep, dmg, bspd (bolt speed), burst [min,max], burstDt, cd [min,max], acc (spread), sight,
// build(team) -> {g,...} (g = root group, feet at y 0, facing +z), hit [[height,radius,multiplier],...], r/h body radius and height,
// optional: upd(n,dt) own behaviour, anim(n,dt), die(n,dt) own death, look(n,dt) also called on the guests' copies.
const ET={
  fante:{label:'Fante',score:120,hp:100,speed:3.2,range:[14,24],dmg:6,bspd:BSPD,burst:[3,5],burstDt:.11,cd:[1.2,2.6],acc:1,sight:62,build:team=>buildSoldier(team==='a'),hit:SOLD_HIT,r:.42,h:1.8},
};
const mkUnit=(kind,team)=>{const K=ET[kind]||ET.fante,s=K.build(team);s.g.rotation.order='YXZ';scene.add(s.g);return {K,kind:ET[kind]?kind:'fante',team,s,obj:s.g,alive:true,dying:0,vel:new V3(),yaw:0,walk:0};};
function spawnSoldier(kind='fante',o={}){ // o: {team:'e'|'a', x, z, y (standing on something), hpK, hold (does not move from there), name}
  let x=o.x,z=o.z;const team=o.team||'e',L=MAP.lim-1;
  if(x===undefined)for(let i=0;i<40;i++){const a=Math.random()*6.283;x=clamp(Math.cos(a)*L*1.7,-L,L);z=clamp(Math.sin(a)*L*1.7,-L,L);if(free(x,z,.9,.9,.4)&&!anyIn(p=>Math.hypot(x-p.x,z-p.z)<30))break;}
  const n=mkUnit(kind,team),K=n.K;
  Object.assign(n,{id:++npcId,hp:K.hp*(1+game.wave*.04)*(team==='e'?dm().hp:1.6)*(o.hpK||1),fireT:rand(1.5,3),burst:0,burstT:0,los:false,losT:rand(.3),dir:Math.random()<.5?-1:1,dirT:rand(2,5),range:rand(K.range[0],K.range[1]),stuck:0,wander:0,wang:0,eye:new V3(),hold:!!o.hold,name:o.name||''});
  n.maxHp=n.hp;n.obj.position.set(x,o.y||0,z);npcs.push(n);return n;
}
function removeSoldier(n){scene.remove(n.obj);const i=npcs.indexOf(n);if(i>=0)npcs.splice(i,1);}
function damageSoldier(n,dmg,dir,head,by=0){
  if(!n.alive||(by>0&&n.team==='a'))return;if(n.K.armor)dmg=n.K.armor(n,dmg,dir,head);n.hp-=dmg;n.hurtBy=by; // K.armor(n,dmg,dir,head) -> damage that gets through
  if(dir){n.vel.x+=dir.x*dmg*.02;n.vel.z+=dir.z*dmg*.02;n.hdir={x:dir.x,z:dir.z};}
  n.s.hk=1;n.s.hd=Math.random()<.5?-1:1;
  if(n.hp>0)return;
  n.alive=false;n.dying=.001;n.fy=n.hdir?Math.atan2(n.hdir.x,n.hdir.z)+Math.PI:n.yaw;const p=n.obj.position;if(!n.K.metal)bloodSplat(p);creditKill(by,n,n.kind,head);if(n.team==='a')return;
  const r=Math.random();if(r<.2)spawnPickup('med',p.x,p.z);else if(r<.32)spawnPickup('shield',p.x,p.z);else if(r<.38)spawnPickup('adren',p.x,p.z);else if(r<.62)spawnPickup('ammo',p.x,p.z);
  if(Math.random()<.08)spawnPickup(DROPW[(Math.random()*DROPW.length)|0],p.x,p.z,true);
}
function soldierShoot(n,dist){
  if(n.blindT>0)return; // blinded by a flash grenade
  const b=bolts.find(x=>!x.on);if(!b)return;const p=n.obj.position,sn=Math.sin(n.yaw),cs=Math.cos(n.yaw);n.s.fk=1;
  b.m.position.set(p.x+sn*.8,p.y+1.32,p.z+cs*.8);
  _t3.copy(aimAt(p.x,p.z)).addScaledVector(TGT.vel,dist/n.K.bspd*.5).sub(b.m.position).normalize();
  const sp=(.012+dist*.0009)*n.K.acc*(n.team==='e'?dm().acc:1);_t3.x+=(Math.random()-.5)*2*sp;_t3.y+=(Math.random()-.5)*2*sp;_t3.z+=(Math.random()-.5)*2*sp;_t3.normalize();
  b.v.copy(_t3).multiplyScalar(n.K.bspd);b.m.lookAt(_n.copy(b.m.position).add(_t3));b.on=true;b.t=0;b.team=n.team;b.by=n.owner||0;b.dmg=n.K.dmg*(n.team==='e'?(1+game.wave*.03)*dm().dmg:1.5);b.src.copy(p);b.m.visible=true;
  fire.add(b.m.position.x,b.m.position.y,b.m.position.z,0,0,0,.07,.6,.15,8,3.5,1,1);
  const tx=p.x-player.pos.x,tz=p.z-player.pos.z;SND.npcShot(dist,clamp((tx*Math.cos(player.yaw)-tz*Math.sin(player.yaw))/Math.max(4,dist),-1,1));mpEv(['sh',1,r2(p.x),r2(p.y),r2(p.z)]);
}
function updateSoldier(n,dt){
  const o=n.obj,p=o.position;
  if(n.dying>0){(n.K.die||soldierDeath)(n,dt);return;}
  if(n.K.upd){n.K.upd(n,dt);return;}
  const seen=pickTarget(p.x,p.z,n.team),K=n.K;
  if(!seen){n.los=false;n.burst=0;}
  const dx=TGT.pos.x-p.x,dz=TGT.pos.z-p.z,dist=Math.hypot(dx,dz);
  n.losT-=dt;if(n.losT<=0){n.losT=.25+Math.random()*.1;n.eye.set(p.x,p.y+1.55,p.z);n.los=!(n.blindT>0)&&!segBlocked(n.eye,TGT.chest)&&!smokeBlocks(n.eye,TGT.chest);}
  n.dirT-=dt;if(n.dirT<=0){n.dirT=rand(2,5);if(Math.random()<.5)n.dir*=-1;}
  let tx=dx,tz=dz,sp=0;
  const bk=bunkerAt(TGT.pos.x,TGT.pos.z);
  const nv=(!n.los||dist>n.range+3)&&seen&&!n.hold&&navDir(p.x,p.z,TGT.pos.x,TGT.pos.z,K.r); // around the walls (38-nav.js)
  if(nv){tx=nv.x;tz=nv.z;sp=K.speed;}
  else if(bk&&!n.los){const go=(p.x>bk.x0&&p.x<bk.x1&&p.z>bk.z0&&p.z<bk.z1)||Math.hypot(p.x-bk.outX,p.z-bk.outZ)<1.6;
    tx=(go?bk.inX:bk.outX)-p.x;tz=(go?bk.inZ:bk.outZ)-p.z;sp=K.speed;}
  else if(!n.los||dist>n.range+3)sp=K.speed;
  else if(dist<n.range-6){tx=-dx;tz=-dz;sp=K.speed*.75;}
  else{tx=-dz*n.dir;tz=dx*n.dir;sp=K.speed*.56;}
  if(n.hold||!seen)sp=0;
  if(sp&&n.wander>0){n.wander-=dt;const a=Math.atan2(tx,tz)+n.wang;tx=Math.sin(a);tz=Math.cos(a);sp=3;}
  const tl=Math.hypot(tx,tz)||1;n.vel.x=damp(n.vel.x,tx/tl*sp,6,dt);n.vel.z=damp(n.vel.z,tz/tl*sp,6,dt);
  const ox=p.x,oz=p.z;p.x+=n.vel.x*dt;p.z+=n.vel.z*dt;
  for(const c of colliders){if(c.min.y>1.5||c.max.y<.3)continue;
    const nx=clamp(p.x,c.min.x,c.max.x),nz=clamp(p.z,c.min.z,c.max.z),ex=p.x-nx,ez=p.z-nz,d2=ex*ex+ez*ez;
    if(d2<.16){if(d2>1e-8){const d=Math.sqrt(d2);p.x=nx+ex/d*.4;p.z=nz+ez/d*.4;}else p.x+=.1;}}
  p.x=clamp(p.x,-MAP.lim,MAP.lim);p.z=clamp(p.z,-MAP.lim,MAP.lim);
  if(sp>0&&Math.hypot(p.x-ox,p.z-oz)/dt<sp*.3){n.stuck+=dt;if(n.stuck>.7){n.stuck=0;n.wander=1.3;n.wang=(Math.random()<.5?-1:1)*(1.2+Math.random()*.6);}}else n.stuck=Math.max(0,n.stuck-dt);
  n.yaw+=angDiff(Math.atan2(dx,dz),n.yaw)*Math.min(1,dt*8);o.rotation.y=n.yaw;
  const spd=Math.hypot(n.vel.x,n.vel.z),fx=Math.sin(n.yaw),fz=Math.cos(n.yaw),vf=n.vel.x*fx+n.vel.z*fz,vl=n.vel.x*fz-n.vel.z*fx;
  n.walk+=spd*dt*3.2*(vf<-.4?-1:1);animSoldier(n.s,n.walk,Math.min(.7,spd*.3),dt,clamp(vl/2.5,-1,1),clamp(vf/3,-1,1));
  if(n.los&&dist<K.sight){
    if(n.burst===0){n.fireT-=dt;if(n.fireT<=0){n.burst=K.burst[0]+((Math.random()*(K.burst[1]-K.burst[0]+1))|0);n.burstT=0;n.fireT=rand(K.cd[0],K.cd[1])/(1+game.wave*.03)*(n.team==='e'?dm().cd:.8);}}
    if(n.burst>0){n.burstT-=dt;if(n.burstT<=0){n.burstT=K.burstDt;n.burst--;soldierShoot(n,dist);}}}
}

