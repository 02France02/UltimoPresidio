/* ================================================================== GROUND UNITS: rules and tactics */
const npcs=[],SOLD_HIT=[[1.65,.16],[1.28,.27],[.95,.24],[.42,.21]],CR_HIT=[[1.2,.17],[.86,.28],[.42,.3]],BSPD=70,gc={};
const bx=(w,h,d)=>{const k=w+','+h+','+d;return gc[k]||(gc[k]=B(w,h,d));};
// Ground units. Every kind: label, score, hp, speed, range [min,max] it likes to keep, dmg, bspd (bolt speed), burst [min,max], burstDt, cd [min,max], acc (spread), sight,
// mag/rl (rounds before a reload, seconds), cov (uses covers), rush (runs at the target when closer than this), nade (throws grenades),
// build(team) -> {g,...} (g = root group, feet at y 0, facing +z), hit [[height,radius,multiplier],...], r/h body radius and height,
// hum: a human, hit on the zones of HZ (hit is then only what the aim help looks for); zr: how much wider those zones are,
// optional: still (scenery: no name tag), gun(n,dt,dist) own way of shooting, upd(n,dt) own behaviour, anim(n,dt) also called on the guests' copies (reads n.fl), die(n,dt) own death, armor(n,dmg,dir,head,by) -> damage that gets through, metal (sparks, no blood).
const ET={
  fante:{label:'Fante',score:120,hp:100,speed:3.4,range:[11,24],dmg:6,bspd:BSPD,burst:[3,5],burstDt:.1,cd:[1.1,2.3],acc:1,sight:62,mag:24,rl:2.3,cov:true,nade:true,build:team=>mkSoldier('fante',team),anim:infAnim,hum:true,hit:SOLD_HIT,r:.42,h:1.8},
};
// ---------------------------------------------------------------- body zones of the humans: capsules on the bones, so they follow every pose
// [bone, from x,y,z, to x,y,z, radius, zone]. Zones: 0 head, 1 chest, 2 belly, 3 arms and legs. ZK: damage factor of each
const ZK=[2.5,1.15,1.05,.8],BH={t:0,z:0},_za=new V3(),_zb=new V3(),_zc=new V3();
const HZ=[['head',0,.07,.005,0,.205,-.005,.125,0],['chest',0,.06,0,0,.28,0,.205,1],['hip',0,-.01,0,0,.09,0,.18,2]];
for(const s of['R','L'])HZ.push(['ua'+s,0,0,0,0,-.28,0,.085,3],['fa'+s,0,0,0,0,-.26,0,.07,3],['ha'+s,0,0,0,0,.03,.09,.055,3],['th'+s,0,-.05,0,0,-TH,0,.11,3],['sh'+s,0,0,0,0,-SHN,0,.088,3],['ft'+s,0,-.03,-.03,0,-.04,.14,.06,3]);
function rayCap(o,d,a,b,r){ // distance at which a ray enters a capsule, -1 if it misses
  const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,u=o.x-a.x,v=o.y-a.y,w=o.z-a.z,bb=x*x+y*y+z*z,bd=x*d.x+y*d.y+z*d.z,bo=x*u+y*v+z*w,od=u*d.x+v*d.y+w*d.z,oo=u*u+v*v+w*w,A=bb-bd*bd,B=bb*od-bo*bd,h=B*B-A*(bb*oo-bo*bo-r*r*bb);
  if(h<0)return -1;const t=A>1e-9?(-B-Math.sqrt(h))/A:0,s=bo+t*bd;if(A>1e-9&&s>0&&s<bb)return t;
  const e=s<=0?a:b,p=o.x-e.x,q=o.y-e.y,k=o.z-e.z,m=p*d.x+q*d.y+k*d.z,g=m*m-(p*p+q*q+k*k-r*r);return g<0?-1:-m-Math.sqrt(g);}
function bodyHit(obj,b,o,d,far,wide=1){ // -> true and BH={t: distance, z: zone}. An arm in front of the chest does not protect it: the more vital zone counts
  const p=obj.position,x=p.x-o.x,y=p.y+.95-o.y,z=p.z-o.z,tc=x*d.x+y*d.y+z*d.z;if(tc<-1.5||x*x+y*y+z*z-tc*tc>2)return false;
  if(obj.zT!==time){obj.zT=time;obj.updateMatrixWorld(true);}
  const k=obj.scale.x*wide;let th=1e9,tt=1e9,tl=1e9,zt=1;
  for(const c of HZ){const m=b[c[0]].matrixWorld,t=rayCap(o,d,_za.set(c[1],c[2],c[3]).applyMatrix4(m),_zb.set(c[4],c[5],c[6]).applyMatrix4(m),c[7]*k);if(t<0||t>=far)continue;
    if(c[8]===0)th=t;else if(c[8]===3)tl=Math.min(tl,t);else if(t<tt){tt=t;zt=c[8];}}
  if(th<1e9&&th<tt+.08){BH.t=th;BH.z=0;}else if(tt<1e9){BH.t=tt;BH.z=zt;}else if(tl<1e9){BH.t=tl;BH.z=3;}else return false;return true;
}
const CODEN=['Lupo','Grifone','Corsaro','Vento','Falena','Nebbia','Ariete','Volpe','Tuono','Cobra','Airone','Selce']; // code names of the allied bots
// name over a head: the same size on the screen at any distance, gone when it is on top of you or far away
function tagSprite(cv){const t=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),depthTest:false,transparent:true,sizeAttenuation:false,opacity:0}));t.center.set(.5,0);t.renderOrder=5;
  t.onBeforeRender=()=>{const e=t.matrixWorld.elements,d=Math.hypot(e[12]-eyeW.x,e[13]-eyeW.y,e[14]-eyeW.z),k=VR.on?.05:.075*Math.tan(camera.fov*Math.PI/360);t.material.opacity=smooth(1.6,3.4,d)*(1-smooth(32,42,d));t.scale.set(k*4,k,1);};
  t.scale.set(.2,.05,1);return t;}
function nameTag(n,name,col='#ffc98a'){ // floating name over an ally
  if(n.tag){n.obj.remove(n.tag);n.tag.material.map.dispose();n.tag.material.dispose();}n.name=name;
  const cv=document.createElement('canvas');cv.width=256;cv.height=64;const c=cv.getContext('2d');c.font='bold 34px sans-serif';c.textAlign='center';c.lineWidth=5;c.strokeStyle='#000';c.fillStyle=col;c.strokeText(name,128,44,250);c.fillText(name,128,44,250);
  const t=n.tag=tagSprite(cv);t.position.y=(n.K.h||1.8)+.12;n.obj.add(t);
}
const mkUnit=(kind,team)=>{const K=ET[kind]||ET.fante,s=K.build(team);s.g.rotation.order='YXZ';scene.add(s.g);return {K,kind:ET[kind]?kind:'fante',team,s,obj:s.g,alive:true,dying:0,vel:new V3(),yaw:0,walk:0,fl:0};};
function spawnSoldier(kind='fante',o={}){ // o: {team:'e'|'a', x, z, y (standing on something), hpK, hold (does not move from there), name, goal:[x,z], owner (player id that gets the kills)}
  let x=o.x,z=o.z;const team=o.team||'e',big=(ET[kind]||ET.fante).r>1?3.2:.9,L=MAP.lim-1;
  if(x===undefined&&big>1&&MAP.pts.boss&&!anyIn(p=>Math.hypot(p.x-MAP.pts.boss[0],p.z-MAP.pts.boss[1])<22))[x,z]=MAP.pts.boss;
  if(x===undefined)for(let i=0;i<40;i++){const a=Math.random()*6.283;x=clamp(Math.cos(a)*L*1.7,-L,L);z=clamp(Math.sin(a)*L*1.7,-L,L);if(free(x,z,big,big,.4)&&!anyIn(p=>Math.hypot(x-p.x,z-p.z)<30||(i<30&&!segBlocked(_se.set(p.x,p.y+1.6,p.z),_st.set(x,1.5,z)))))break;} // far, and out of sight if possible
  const n=mkUnit(kind,team),K=n.K;
  Object.assign(n,{id:++npcId,hp:K.hp*(1+game.wave*.04)*(team==='e'?dm().hp:1.6)*(o.hpK||1),fireT:rand(1,2.2),burst:0,burstT:0,los:false,losT:rand(.3),dir:Math.random()<.5?-1:1,dirT:rand(2,5),range:rand(K.range[0],K.range[1]),eye:new V3(),lk:new V3(),hold:!!o.hold,goal:o.goal||null,owner:o.owner||0,name:o.name||'',
    mode:'free',cov:null,covT:0,up:false,upT:0,want:K.range[1],flank:Math.random()<.4?(Math.random()<.5?-1:1)*rand(.8,1.4):0,thk:rand(.4),openT:0,tg:null,tgT:0,seeT:9,mag:K.mag||30,rlT:0,thrT:0,sup:0,path:null,pi:0,px:x,pz:z,pT:.8,stuck:0,cr:0,pit:0,r:K.r});
  n.maxHp=n.hp;n.obj.position.set(x,o.y||0,z);if((team==='a'&&!K.still)||o.name){const nm=o.name||CODEN[n.id%CODEN.length];if(!K.noTag)nameTag(n,nm);if(o.name)mpEv(['nm',n.id,nm]);}
  npcs.push(n);if(K.init)K.init(n,o);return n;
}
NETA.nm=(id,name)=>{const n=npcs.find(q=>q.id===id);if(!n||typeof name!=='string')return;n.name=name.slice(0,16);if(!n.K.noTag)nameTag(n,n.name);};
function removeSoldier(n){scene.remove(n.obj);freeRig(n.s);if(n.tag){n.tag.material.map.dispose();n.tag.material.dispose();}if(n.cov)n.cov.u=null;const i=npcs.indexOf(n);if(i>=0)npcs.splice(i,1);}
let blastTeam=null; // side of the unit whose rocket/grenade is exploding right now: it does not hurt its own
function damageSoldier(n,dmg,dir,head,by=0){
  if(!n.alive||(by>0&&(duel()?n.owner===by:n.team==='a'))||blastTeam===n.team)return;if(n.K.armor)dmg=n.K.armor(n,dmg,dir,head,by);if(!(dmg>0))return; // K.armor -> damage that gets through
  if(head>1&&n.K.hum&&!n.boss)dmg=head===2||n.hlm?n.hp:n.maxHp*.52; // head shot (levels in dealBody): whatever the health
  n.hp-=dmg;n.hurtBy=by;
  if(dir&&n.K.r<1){n.vel.x+=dir.x*dmg*.02;n.vel.z+=dir.z*dmg*.02;n.hdir={x:dir.x,z:dir.z};}
  n.s.hk=1;n.s.hd=Math.random()<.5?-1:1;n.sup=1.2;
  if(n.hp>0)return;
  n.alive=false;n.dying=.001;n.fy=n.hdir?Math.atan2(n.hdir.x,n.hdir.z)+Math.PI:undefined;n.blast=!dir&&dmg>50;const p=n.obj.position;if(n.cov){n.cov.u=null;n.cov=null;}
  if(n.blast)n.bd=[-Math.sin(n.yaw),-Math.cos(n.yaw)];
  if(!n.K.metal&&!(p.y>.3))bloodSplat(p);creditKill(by,n,n.kind,head);if(n.team==='a'||n.K.noDrop)return;
  const r=Math.random();if(r<.2)spawnPickup('med',p.x,p.z);else if(r<.32)spawnPickup('shield',p.x,p.z);else if(r<.38)spawnPickup('adren',p.x,p.z);else if(r<(ammoLow()?.95:.72))spawnPickup('ammo',p.x,p.z);
  if(Math.random()<.08)spawnPickup(DROPW[(Math.random()*DROPW.length)|0],p.x,p.z,true);
}
// ---------------------------------------------------------------- targets
const smoked=(a,b)=>smokeBlocks(a,b);
const sees=(a,b)=>!segBlocked(a,b)&&!smoked(a,b);
const _se=new V3(),_st=new V3();
function acquire(n){ // choose whom to fight: the nearest, preferring those in sight and the one already engaged. n.tg = player | remote player | drone | unit
  const p=n.obj.position;let best=null,bs=1e9;_se.set(p.x,p.y+1.5,p.z);
  const test=(ref,q,h,ex)=>{let d=Math.hypot(q.x-p.x,q.z-p.z);if(d-6>bs||(ex===60&&d>4))return; // 60: cloaked, seen only from very close
    if(d>5&&d<60&&segBlocked(_se,_st.set(q.x,q.y+h,q.z)))d+=14;d+=ex-(ref===n.tg?4:0);if(d<bs){bs=d;best=ref;}};
  if(n.team==='e'||duel()){if(player.alive&&n.owner!==me())test(player,player.pos,1.3,player.cloak||TC.lost?60:0);if(MP.on)for(const r of MP.remotes.values())if(r.alive&&r.id!==n.owner)test(r,r.pos,1.3,time<r.cloakU||TC.lost?60:0);} // 1v1: the turret looks for the opponent of its owner
  if(n.team!=='e')for(const d of drones)if(d.alive)test(d,d.obj.position,0,8);
  for(const q of npcs)if(q.alive&&q.team!==n.team)test(q,q.obj.position,1.2,0);
  n.tg=best;
}
function aimTGT(ref){ // like pickTarget, for a target already chosen
  TGT.unit=null;TGT.shieldUp=TGT.rsBroken=TGT.hasShield=false;
  if(!ref){TGT.pos=NOWHERE.pos;TGT.chest=NOWHERE.chest;TGT.vel=NOWHERE.vel;return false;}
  if(ref===player){TGT.pos=player.pos;TGT.chest=chest;TGT.vel=player.vel;TGT.yaw=player.yaw;TGT.shieldUp=player.shieldUp;TGT.rsBroken=player.rsBroken;TGT.hasShield=hasShield();}
  else if(ref.K||ref.D){TGT.unit=ref;TGT.pos=ref.obj.position;TGT.vel=ref.vel;TGT.yaw=ref.yaw;TGT.chest=ref.chest||(ref.chest=new V3());const p=TGT.pos;TGT.chest.set(p.x,p.y+(ref.D?0:ref.K.h>3?3:ref.cr?.8:1.2),p.z);}
  else{TGT.pos=ref.pos;TGT.chest=ref.chest;TGT.vel=ref.vel;TGT.yaw=ref.yaw;TGT.shieldUp=ref.shieldUp;TGT.rsBroken=ref.rsBroken;TGT.hasShield=ref.hasShield;}
  return true;
}
// how many of the same side may shoot at one target at the same time (the others move, hide, wait): depends on the difficulty
const ATK={easy:2,normal:3,hard:5};
function mayAttack(n){if(n.atk||n.team==='a')return true;let k=0;for(const q of npcs)if(q.atk&&q.alive&&q.tg===n.tg&&q.team===n.team)k++;return k<(ATK[game.diff]||3);}
// ---------------------------------------------------------------- covers
const COV={id:'',pts:[]}; // [{x,z, nx,nz: away from the obstacle, low: one can shoot over it, px,pz: where to lean out, c: collider, u: unit using it}]
function coverPoints(){
  if(COV.id===MAP.id)return COV.pts;COV.id=MAP.id;const out=COV.pts=[],o=navOcc(.42),L=MAP.lim,d=navField(o,navCell(o,MAP.spawn[0][0],MAP.spawn[0][1])).d.slice();
  const ok=(x,z)=>{const i=Math.round((x+L)/NAV.C),j=Math.round((z+L)/NAV.C);return Math.abs(x)<L&&Math.abs(z)<L&&i>=0&&j>=0&&i<o.n&&j<o.n&&d[j*o.n+i]!==65535;};
  for(const c of colliders){const w=c.max.x-c.min.x,h=c.max.y,e=c.max.z-c.min.z;if(c.ply||c.min.y>.4||h<.75||Math.max(w,e)<.75||Math.max(w,e)>34)continue;
    for(const [nx,nz] of[[1,0],[-1,0],[0,1],[0,-1]]){const half=(nx?e:w)/2,dep=(nx?w:e)/2,cx=(c.min.x+c.max.x)/2,cz=(c.min.z+c.max.z)/2;if(half<.4)continue;
      const at=(t,k=.52)=>[cx+nx*(dep+k)+(nx?0:t),cz+nz*(dep+k)+(nx?t:0)];
      const [mx,mz]=at(0),low=h<1.5&&!segBlocked(_se.set(mx,1.52,mz),_st.set(mx-nx*(dep*2+1.4),1.5,mz-nz*(dep*2+1.4)));
      if(low)for(let k=Math.max(1,Math.floor(half*2/1.6)),i=0;i<k;i++){const [x,z]=at(k>1?-half+.45+(2*half-.9)*i/(k-1):0);if(ok(x,z))out.push({x,z,nx,nz,low:true,px:x,pz:z,c,u:null});}
      else for(const s of[-1,1]){if(c.sd&&c.sd[0]===!!nz&&c.sd[s>0?2:1])continue; /* the wall goes on: no leaning out there */const [x,z]=at(s*Math.max(0,half-.3)),[px,pz]=at(s*(half+.5));if(ok(x,z)&&ok(px,pz))out.push({x,z,nx,nz,low:false,px,pz,c,u:null});}}}
  return out;
}
const _top=[];
function pickCover(n,want,ax,az,ar){ // the best free cover for this unit; (ax,az,ar): stay inside that circle
  const T=TGT.pos,p=n.obj.position,bA=Math.atan2(p.x-T.x,p.z-T.z);_top.length=0;
  for(const c of coverPoints()){if(c.u&&c.u!==n&&c.u.alive)continue;const dU=Math.hypot(c.x-p.x,c.z-p.z);if(dU>26||(ar&&Math.hypot(c.x-ax,c.z-az)>ar))continue;
    const tx=T.x-c.x,tz=T.z-c.z,dT=Math.hypot(tx,tz);if(dT<4.5||-(c.nx*tx+c.nz*tz)<dT*.5)continue; // the obstacle must be between us and the target
    const sc=Math.abs(dT-want)+dU*.42+Math.random()*3.5+Math.abs(angDiff(Math.atan2(c.x-T.x,c.z-T.z),bA)-n.flank)*(n.flank?5:2)+(c===n.cov?6:0);
    if(_top.length<4||sc<_top[3][0]){_top.push([sc,c]);_top.sort((a,b)=>a[0]-b[0]);if(_top.length>4)_top.length=4;}}
  let hid=null;for(const [,c] of _top){if(!colliders.includes(c.c)||!segBlocked(_se.set(c.x,.7,c.z),TGT.chest))continue;if(!hid)hid=c;if(!segBlocked(_se.set(c.px,1.5,c.pz),TGT.chest))return c;}
  return hid;
}
function goTo(n,x,z,c){if(n.cov)n.cov.u=null;n.cov=c||null;if(c)c.u=n;n.dest=[x,z];n.path=null;n.pi=0;n.mode='go';n.up=n.atk=false;n.goT=0;n.stuck=0;}
const leaderOf=n=>{let b=null,bd=1e9;const p=n.obj.position,f=(q,a)=>{if(!a)return;const d=Math.hypot(q.x-p.x,q.z-p.z);if(d<bd){bd=d;b=q;}};f(player.pos,player.alive);for(const r of MP.remotes.values())f(r.pos,r.alive);return b;};
function openSpot(x,z,r){for(let i=0;i<14;i++){const a=Math.random()*6.283,d=Math.sqrt(Math.random())*r,qx=clamp(x+Math.cos(a)*d,-MAP.lim,MAP.lim),qz=clamp(z+Math.sin(a)*d,-MAP.lim,MAP.lim),o=navOcc(.42);if(o.g[Math.round((qz+MAP.lim)/NAV.C)*o.n+Math.round((qx+MAP.lim)/NAV.C)]!==1)return [qx,qz];}return [x,z];}
// ---------------------------------------------------------------- decisions (every ~0.5 s, staggered)
let nadeT=0;
function think(n,seen,dist){
  const K=n.K,p=n.obj.position;if(n.hold||n.blindT>0){n.mode='hold';return;}if(n.mode==='hold')n.mode='free';
  // where it belongs: the goal of the mode, or the player for the allies
  let ax=0,az=0,ar=0;if(n.goal){ax=n.goal[0];az=n.goal[1];ar=Math.max(1.6,(n.gr||4.5)-.3);}else if(n.team==='a'){const l=leaderOf(n);if(l){ax=l.x;az=l.z;ar=9;}}
  if(ar){const out=Math.hypot(p.x-ax,p.z-az)>ar+1;
    if(n.mode==='go'&&n.dest&&Math.hypot(n.dest[0]-ax,n.dest[1]-az)<ar+1.5)return;
    if(out){const c=seen&&K.cov?pickCover(n,Math.min(dist,18),ax,az,ar):null;if(c)goTo(n,c.x,c.z,c);else{const s=openSpot(ax,az,ar*.7);goTo(n,s[0],s[1]);}return;}
    if(!seen){if(n.mode!=='go'){n.mode='idle';if(n.cov){n.cov.u=null;n.cov=null;}}return;}
  }else if(!seen){n.mode='idle';return;}
  if(n.mode==='go'){if(n.cov&&(n.goT+=.5)>7)n.mode='free';if(!K.rush||dist>K.rush)return;}
  // grenade to drive a target out of its hiding place
  if(K.nade&&n.team==='e'&&time>nadeT&&n.seeT>2.5&&n.seeT<14&&dist>9&&dist<27&&n.thrT<=0&&n.rlT<=0&&n.mode!=='go'&&Math.hypot(TGT.pos.x-n.lk.x,TGT.pos.z-n.lk.z)<5&&Math.random()<.35){nadeT=time+rand(8,13)*dm().cd;n.thrT=1;n.thrown=false;n.up=false;}
  if(K.rush&&dist<K.rush){if(n.cov){n.cov.u=null;n.cov=null;}n.mode='rush';return;}
  if(!K.cov){n.mode='free';return;}
  if(n.hp<n.maxHp*.35&&!n.fled){n.fled=true;const c=pickCover(n,dist+12,ax,az,ar);if(c){n.want=dist+8;goTo(n,c.x,c.z,c);n.fallback=true;return;}} // wounded: fall back once
  if(n.cov&&n.mode==='cov'){
    const c=n.cov,tx=TGT.pos.x-c.x,tz=TGT.pos.z-c.z,d=Math.hypot(tx,tz)||1,good=-(c.nx*tx+c.nz*tz)>d*.3&&d>4&&colliders.includes(c.c);
    n.covT-=.5;if(good&&n.covT>0)return;
    if(good){let mv=0,al=0;for(const q of npcs)if(q.alive&&q.team===n.team){al++;if(q.mode==='go')mv++;}if(mv>=Math.max(1,al*.45)&&dist<K.range[1]+8){n.covT=1;return;} // bounds: some move while the others keep firing
      if(dist<n.want+8)n.want=Math.max(K.range[0],n.want-rand(3,7));}
  }
  if(n.mode==='free'&&(n.openT-=.5)>0&&n.sup<=0)return; // pushing in the open for a few seconds
  const c=pickCover(n,n.want,ax,az,ar),gain=c&&n.cov?Math.hypot(n.cov.x-TGT.pos.x,n.cov.z-TGT.pos.z)-Math.hypot(c.x-TGT.pos.x,c.z-TGT.pos.z):9;
  if(c&&c!==n.cov&&(gain>1.5||n.flank||n.seeT<6||ar))goTo(n,c.x,c.z,c);
  else if(n.cov&&n.mode==='cov'&&(ar||dist<n.want+7&&n.seeT<8))n.covT=2; // a good place already
  else{if(n.cov){n.cov.u=null;n.cov=null;}n.mode='free';n.openT=rand(2.5,5);} // nothing better: move up without cover
}
// ---------------------------------------------------------------- walking
function walkStep(n,dt,wx,wz,k=6){ // desired velocity -> velocity, obstacles, other units
  const p=n.obj.position,r=n.K.r;n.vel.x=damp(n.vel.x,wx,k,dt);n.vel.z=damp(n.vel.z,wz,k,dt);
  for(const q of npcs){if(q===n||!q.alive)continue;const ex=p.x-q.obj.position.x,ez=p.z-q.obj.position.z,m=r+q.K.r,d2=ex*ex+ez*ez;if(d2<m*m&&d2>1e-6){const d=Math.sqrt(d2),f=(m-d)*(q.K.r>r*1.5?1:.5);p.x+=ex/d*f-ez/d*f*.35;p.z+=ez/d*f+ex/d*f*.35;}}
  p.x+=n.vel.x*dt;p.z+=n.vel.z*dt;
  if(!(p.y>.3)){const rr=Math.min(r,.42);for(const c of colNear(p.x,p.z)){if(!c.ply&&(c.min.y>1.5||c.max.y<.3))continue;if(n.crush&&n.crush(c))continue;
    const nx=clamp(p.x,c.min.x,c.max.x),nz=clamp(p.z,c.min.z,c.max.z),ex=p.x-nx,ez=p.z-nz,d2=ex*ex+ez*ez,R=r>.9?r:rr-.02;
    if(d2<R*R){if(d2>1e-8){const d=Math.sqrt(d2);p.x=nx+ex/d*R;p.z=nz+ez/d*R;}
      else{const a=p.x-c.min.x,b=c.max.x-p.x,e=p.z-c.min.z,f=c.max.z-p.z,m=Math.min(a,b,e,f);if(m===a)p.x=c.min.x-R;else if(m===b)p.x=c.max.x+R;else if(m===e)p.z=c.min.z-R;else p.z=c.max.z+R;}}}}
  p.x=clamp(p.x,-MAP.lim,MAP.lim);p.z=clamp(p.z,-MAP.lim,MAP.lim);
}
function followPath(n,dt,sp){ // -> true when it has arrived. Sets n.wx, n.wz
  const p=n.obj.position;n.wx=n.wz=0;
  if(!n.path){const r=navPath(p.x,p.z,n.dest[0],n.dest[1],n.K.r);if(r===undefined)return false;if(!r){n.mode='free';if(n.cov){n.cov.u=null;n.cov=null;}return false;}n.path=r;n.pi=0;n.px=p.x;n.pz=p.z;n.pT=.8;}
  const P=n.path,last=n.pi>=P.length-2;let dx=P[n.pi]-p.x,dz=P[n.pi+1]-p.z,d=Math.hypot(dx,dz);
  if(d<(last?.3:.5)){if(last)return true;n.pi+=2;dx=P[n.pi]-p.x;dz=P[n.pi+1]-p.z;d=Math.hypot(dx,dz)||1;}
  const v=last?Math.min(sp,d*5+.6):sp;n.wx=dx/d*v;n.wz=dz/d*v;
  n.pT-=dt;if(n.pT<=0){const m=Math.hypot(p.x-n.px,p.z-n.pz);n.px=p.x;n.pz=p.z;n.pT=.8;if(m<sp*.15&&d>.6){n.path=null;if(++n.stuck>2){n.stuck=0;const s=openSpot(p.x,p.z,3);n.dest=s;if(n.cov){n.cov.u=null;n.cov=null;}}}} // blocked: ask for another way
  return false;
}
function soldierAI(n,dt){
  const p=n.obj.position,K=n.K,s=n.s,blind=n.blindT>0;
  n.tgT-=dt;if(n.tgT<=0||!n.tg||!n.tg.alive){n.tgT=rand(.6,.9);acquire(n);}
  const seen=aimTGT(n.tg),dx=TGT.pos.x-p.x,dz=TGT.pos.z-p.z,dist=seen?Math.hypot(dx,dz):99;
  n.losT-=dt;if(n.losT<=0){n.losT=rand(.18,.3);n.eye.set(p.x,p.y+(n.cr?1.15:1.55),p.z);n.los=seen&&!blind&&dist<K.sight&&sees(n.eye,TGT.chest);}
  if(!seen)n.los=false;if(n.los){if(n.seeT>1)n.aeS=time;n.seeT=0;n.lk.copy(TGT.chest);}else n.seeT+=dt;
  n.sup=Math.max(0,n.sup-dt);n.thk-=dt;if(n.thk<=0){n.thk=.5+Math.random()*.08;think(n,seen,dist);}
  n.dirT-=dt;if(n.dirT<=0){n.dirT=rand(1.5,4);if(Math.random()<.5)n.dir*=-1;}
  let wx=0,wz=0,run=false;const sp=K.speed*(n.goal||n.team==='a'?1.12:1);
  if(n.mode==='go'){run=!(n.los&&dist<20&&!n.fallback);if(followPath(n,dt,sp*(run?1.35:.85))){n.fallback=false;n.mode=n.cov?'cov':'free';n.covT=dist>n.want+9?rand(.5,1.8):rand(3.5,7);n.up=false;n.fireT=Math.min(n.fireT,rand(.3,1));}else{wx=n.wx;wz=n.wz;}}
  else if(n.mode==='rush'){const v=dist>K.range[0]||!n.los?navDir(p.x,p.z,TGT.pos.x,TGT.pos.z,.42):null;if(v){const z=n.los&&dist>5?Math.sin(time*3.2+n.id)*.55:0;run=dist>K.sight*.55;wx=(v.x-v.z*z)*sp*(run?1.3:1);wz=(v.z+v.x*z)*sp*(run?1.3:1);}else if(dist<K.range[0]*.6){wx=-dx/dist*sp*.6;wz=-dz/dist*sp*.6;}else{wx=-dz/dist*n.dir*sp*.4;wz=dx/dist*n.dir*sp*.4;}}
  else if(n.mode==='free'&&seen&&!n.hold){
    const back=dist<K.range[0]*.7,ahead=!n.los||dist>(K.cov?n.want:n.range)+3;
    if(ahead&&!(n.goal||n.team==='a')){const v=navDir(p.x,p.z,TGT.pos.x,TGT.pos.z,.42);if(v){wx=v.x*sp;wz=v.z*sp;}}
    else if(back){wx=-dx/dist*sp*.75;wz=-dz/dist*sp*.75;}else{wx=-dz/dist*n.dir*sp*.5;wz=dx/dist*n.dir*sp*.5;}
    if(n.goal){const gx=n.goal[0]-p.x,gz=n.goal[1]-p.z,g=Math.hypot(gx,gz);if(g>Math.max(1.4,(n.gr||4)*.7)){wx=gx/g*sp*.6;wz=gz/g*sp*.6;}}}
  else if(n.mode==='cov'&&n.cov){const c=n.cov,tx=(n.up?c.px:c.x)-p.x,tz=(n.up?c.pz:c.z)-p.z,d=Math.hypot(tx,tz);if(d>.08){const v=Math.min(2.6,d*6);wx=tx/d*v;wz=tz/d*v;}}
  if(blind){wx*=.2;wz*=.2;}
  // giving way to the player: no soldier inside your camera
  if(seen&&!TGT.unit&&dist<1.2&&dist>.01){wx-=dx/dist*3;wz-=dz/dist*3;}
  walkStep(n,dt,wx,wz);
  n.upT=n.up?n.upT+dt:0;n.cr=(n.mode==='cov'&&!n.up&&!n.burst)||blind||(n.mode==='hold'&&n.rlT>0)?1:0;if(K.low)n.K=n.cr?K.low:K.std;
  // grenade in the hand
  if(n.thrT>0){n.thrT-=dt/.95;if(!n.thrown&&n.thrT<.48){n.thrown=true;throwAt(n,n.lk);}}
  else if(K.gun)K.gun(n,dt,dist,seen);else rifleman(n,dt,dist,seen);
  // facing
  const look=n.aimP||(n.los||(seen&&n.mode!=='go'&&n.seeT<8)?n.lk:null),vv=Math.hypot(n.vel.x,n.vel.z);
  const ty=look?Math.atan2(look.x-p.x,look.z-p.z):vv>.6?Math.atan2(n.vel.x,n.vel.z):seen?Math.atan2(dx,dz):n.yaw+Math.sin(time*.5+n.id)*.02;
  n.yaw+=angDiff(ty,n.yaw)*Math.min(1,dt*(n.aimP?14:8));n.obj.rotation.y=n.yaw;
  n.pit=damp(n.pit,look?clamp(Math.atan2(look.y-(p.y+(n.cr?1:1.42)),Math.hypot(look.x-p.x,look.z-p.z)),-.95,.95):0,10,dt);
  const aim=!(run&&vv>2.5)&&n.mode!=='idle'&&n.rlT<=0&&!blind;
  n.fl=(n.cr?1:0)|(aim?2:0)|(n.rlT>0?4:0)|(n.thrT>0?8:0)|(n.sp?16:0)|(n.shd?32:0)|(blind?64:0)|((Math.round((n.pit+1)*31.5)&63)<<8)|((n.pl||0)<<14)|(n.hlm?131072:0);
  animUnit(n,dt);
}
function animUnit(n,dt){if(n.tag){const k=clamp(n.obj.position.distanceTo(eyeW)/7,.12,1);n.tag.scale.set(1.5*k,.375*k,1);} // the name does not fill the screen when an ally stands next to you
  // phones and headset: far units move their limbs every other frame
  n.aT=(n.aT||0)+dt;n.aN=!n.aN;if(n.aN&&(TOUCH||VR.on)&&n.K.r<1&&n.obj.position.distanceToSquared(eyeW)>784)return;n.K.anim(n,n.aT);n.aT=0;
}
function infAnim(n,dt){ // pose from n.vel and n.fl: the same on the host and on the guests
  const s=n.s,f=n.fl||0,v=Math.hypot(n.vel.x,n.vel.z),sn=Math.sin(n.yaw),cs=Math.cos(n.yaw),vf=n.vel.x*sn+n.vel.z*cs,vl=n.vel.x*cs-n.vel.z*sn,amp=Math.min(.72,v*.19);
  s.cr=damp(s.cr,f&1,9,dt);s.aim=damp(s.aim,f&2?1:n.low||0,9,dt);s.pit=damp(s.pit,((f>>8)&63)/31.5-1,12,dt);s.shU=damp(s.shU,f&32?0:1,9,dt);s.rpm=damp(s.rpm||0,f&16?1:0,3,dt);
  s.rl=f&4?Math.min(.99,s.rl+dt/(n.K.rl||2)):0;s.thr=f&8?Math.min(.99,(s.thr||0)+dt/.95):0;if(f&64){s.hk=Math.max(s.hk,.5+.3*Math.sin(time*7+n.id));}
  if(v>.2)n.walk+=dt*v/(.92*Math.max(.24,amp))*(vf<-.25*v?-1:1);
  animSoldier(s,n.walk,amp,dt,v>.2?vl/v:0,v>.2?vf/v:1);if(n.K.fx)n.K.fx(n,dt);
}
// ---------------------------------------------------------------- shooting
const _bo=new V3(),_bd=new V3();
const panOf=(x,z)=>{const tx=x-player.pos.x,tz=z-player.pos.z,d=Math.hypot(tx,tz);return clamp((tx*Math.cos(player.yaw)-tz*Math.sin(player.yaw))/Math.max(4,d),-1,1);};
function muzzleOf(n,o=_bo){const p=n.obj.position,sn=Math.sin(n.yaw),cs=Math.cos(n.yaw);return o.set(p.x+sn*.75-cs*.1,p.y+((n.fl&1)?1.02:1.44),p.z+cs*.75+sn*.1);}
function foeBolt(n,o,dir,speed,dmg,style=0){ // style: 0 normal, 2 heavy
  const b=bolts.find(x=>!x.on);if(!b)return;b.m.position.copy(o);if(n.obj&&n.K&&n.K.r<1&&segBlocked(_t3.set(n.obj.position.x,o.y,n.obj.position.z),o))b.m.position.copy(_t3); /* muzzle through a wall: the wall takes the shot */b.v.copy(dir).multiplyScalar(speed);b.on=true;b.t=0;b.team=n.team;b.by=n.owner||0;b.dmg=dmg*(duel()?.7:n.team==='e'?(1+Math.min(12,game.wave)*.03)*dm().dmg:1.4);b.src.copy(n.obj.position);boltLook(b,style||(n.team==='a'?1:0));b.m.lookAt(_n.copy(o).add(dir));b.m.visible=true;
}
const gauss=()=>(Math.random()+Math.random()+Math.random()-1.5)*2;
// direction from o to the target, with lead and error. The error is in metres at the target and drifts from one shot to the next, so a burst sweeps around you:
// it grows with the distance, the speed of both and the hits just taken; it is larger against somebody crouching and right after the target comes in sight (n.aeS), then it settles
function aimDir(n,o,at,speed,acc,out=_bd){
  const d=o.distanceTo(at||TGT.chest),v=Math.hypot(TGT.vel.x,TGT.vel.z),own=n.vel?Math.min(4,Math.hypot(n.vel.x,n.vel.z)):0;
  if(at)out.copy(at);else out.copy(aimAt(o.x,o.z)).addScaledVector(TGT.vel,d/speed*.9);out.sub(o).normalize();
  if(n.aeP!==TGT.pos){n.aeP=TGT.pos;n.aeS=time;}
  const e=(.24+.025*d+.00025*d*d)/d*acc*(n.team==='e'?dm().acc/1.15:.87)*(TGT.unit&&dm().bb||1)*(1+.015*Math.min(v*v,100))*(1+.15*own)*(1+.5*Math.min(1,n.sup||0))*(TGT.chest.y-TGT.pos.y<1&&!(TGT.unit&&TGT.unit.D)?1.25:1)*lerp(1.7,1,clamp((time-n.aeS)/1.3,0,1));
  n.aeX=(n.aeX||0)*.6+gauss()*.8;n.aeY=(n.aeY||0)*.6+gauss()*.8;const h=Math.hypot(out.x,out.z)||.001,rx=-out.z/h,rz=out.x/h,x=n.aeX*e,y=n.aeY*e*.6,oy=out.y;
  out.x+=rx*x-out.x/h*oy*y;out.z+=rz*x-out.z/h*oy*y;out.y+=h*y;return out.normalize();
}
function shotFx(n,o,snd){n.s.fk=1;fire.add(o.x,o.y,o.z,0,0,0,.07,.6,.15,8,3.5,1,1);if(snd)foeSnd(snd,o);else{SND.npcShot(Math.hypot(o.x-player.pos.x,o.z-player.pos.z),panOf(o.x,o.z));mpEv(['sh',1,r2(o.x),r2(o.y),r2(o.z)]);}}
function rifleman(n,dt,dist,seen){ // bursts from behind the cover, reload, suppressing fire on the last known position
  const K=n.K;
  if(n.rlT>0){n.rlT-=dt;if(n.rlT<=0)n.mag=K.mag;return;}
  if(n.mag<=0){n.rlT=K.rl;n.up=n.atk=false;n.burst=0;return;}
  n.fireT-=dt;
  if(n.burst>0){n.burstT-=dt;if(n.burstT>0)return;n.burstT=K.burstDt;n.burst--;n.mag--;
    const o=muzzleOf(n);foeBolt(n,o,aimDir(n,o,n.los?null:n.lk,K.bspd,K.acc*(n.los?1:2)),K.bspd,K.dmg);shotFx(n,o,K.snd);
    if(n.burst<=0||(!n.los&&!n.blankF)){n.burst=0;n.atk=n.blankF=false;n.fireT=rand(K.cd[0],K.cd[1])/(1+Math.min(12,game.wave)*.03)*(n.team==='e'?dm().cd:.7);if(n.mode==='cov'&&Math.random()<.75)n.up=false;}
    return;}
  if(n.up&&n.sup>.9&&n.mode==='cov'&&Math.random()<dt*6){n.up=n.atk=false;n.fireT=rand(.7,1.5);return;} // hit while leaning out: back down
  if(n.fireT>0||!seen||n.blindT>0||n.mode==='idle')return;
  const fire=()=>{n.burst=Math.min(n.mag,K.burst[0]+((Math.random()*(K.burst[1]-K.burst[0]+1))|0));n.burstT=0;n.atk=true;};
  if(n.mode==='cov'){
    if(!n.up){if(mayAttack(n)){n.up=n.atk=true;}else n.fireT=.4;}
    else if(n.los&&n.upT>.3)fire();
    else if(n.upT>.9){if(n.seeT<6&&dist<45&&!smoked(n.eye,n.lk)&&Math.random()<.6){n.blankF=true;fire();}else{n.up=n.atk=false;n.fireT=rand(.8,1.8);n.covT-=2;}}
  }else if(n.los){if(mayAttack(n))fire();else n.fireT=.3;}
}
function throwAt(n,at){ // hand grenade: lands, waits a moment, explodes
  const o=muzzleOf(n);o.y+=.35;const x=clamp(at.x+rand(-1,1),-MAP.lim,MAP.lim),z=clamp(at.z+rand(-1,1),-MAP.lim,MAP.lim);
  lob('gren',o,x,z,{t:.75+Math.hypot(x-o.x,z-o.z)*.03,fuse:.9,r:4.6,dmg:38*dm().dmg,team:n.team,arc:2.5,by:n.owner||0});
}
function updateSoldier(n,dt){
  if(n.dying>0){(n.K.die||soldierDeath)(n,dt);return;}
  // n.blindT (seconds of blindness) is counted down by 57-grenades.js
  if(n.fall){const p=n.obj.position;p.y-=7*dt;if(n.K.anim)n.K.anim(n,dt);if(p.y>0)return;p.y=0;n.fall=false;} // roping down from the gunship
  if(n.sl){walkStep(n,dt,n.vel.x,n.vel.z);n.fl=0;if(n.K.anim)n.K.anim(n,dt);return;} // sentry not alerted yet: the mission moves it
  if(n.K.upd)n.K.upd(n,dt);else soldierAI(n,dt);
}
