/* ================================================================== DRONES */
// Look: one skinned mesh per drone (48-unit-rig.js) plus one transparent mesh for the blur of the rotors. Bones called rot* spin.
const DP={body:0x3b4148,dark:0x17191d,mid:0x565d66,red:0xa81810,glow:0xff0e05,oran:0xff7a18};
const lz=(rings,n,e)=>{const g=loft(rings,n,e);g.rotateX(Math.PI/2);return g;}; // loft along z: ring [z, half width, half height, height offset (down +), x offset]
function blades(a,b,r,w,n=2,y=0){for(let i=0;i<n;i++)a(b,cb(r*2,.006,w,.002),0x0c0d0f,SF.hard,0,y,0,0,i*3.1416/n);}
const DRAWS={
  scout:{bones:[['body',-1,0,0,0],['cam',0,0,-.1,.19],...[0,1,2,3].map(i=>['rot'+i,0,Math.sin(Math.PI/4+i*Math.PI/2)*.46,.1,Math.cos(Math.PI/4+i*Math.PI/2)*.46])],disc:[.23,.012],rad:.9,fill(a){
    a('body',lz([[-.3,.05,.03],[-.22,.1,.065],[0,.135,.085],[.2,.11,.07,.01],[.31,.04,.03,.02]],10,2.8),DP.body,SF.plate);a('body',cb(.15,.035,.34,.012,.7,.8),DP.dark,SF.hard,0,.085,-.02);a('body',cb(.05,.03,.18,.01),DP.red,SF.plate,0,.108,-.03);
    for(const s of[-1,1]){a('body',cb(.012,.02,.2,.004),DP.glow,SF.glow,s*.128,.0,.02);a('body',cylZ(.02,.026,.12,8),DP.dark,SF.hard,s*.06,.01,-.3);}
    for(let i=0;i<4;i++){const t=Math.PI/4+i*Math.PI/2,x=Math.sin(t),z=Math.cos(t),s=x>0?1:-1;a('body',cb(.05,.035,.42,.012,.7),DP.dark,SF.hard,x*.26,.03,z*.26,0,t);a('body',cyl(.045,.035,.09,10),DP.mid,SF.armor,x*.46,.05,z*.46);a('body',cb(.03,.1,.05,.01),DP.body,SF.plate,x*.47,-.02,z*.47,0,t);
      a('body',SPH(.014,6),z>0?0x30ff60:DP.glow,SF.glow,x*.5,.0,z*.5);blades(a,'rot'+i,.21,.03);a('body',cyl(.006,.006,.17,5),DP.dark,SF.hard,x*.22,-.13,z*.22,.35*z,0,-.35*x);}
    a('cam',SPH(.07,10),DP.dark,SF.glass);a('cam',cylZ(.034,.03,.03,10),DP.glow,SF.glow,0,0,.062);a('cam',cylZ(.014,.014,.26,8),DP.dark,SF.gun,0,-.065,.1);a('cam',cb(.05,.05,.12,.012),DP.mid,SF.armor,0,-.06,-.03);}},
  heavy:{bones:[['body',-1,0,0,0],['cam',0,0,-.34,.2],...[0,1,2,3].map(i=>['rot'+i,0,(i%2?1:-1)*.92,.12,i<2?.55:-.6])],disc:[.42,.015],rad:1.7,fill(a){
    a('body',lz([[-.85,.12,.1,-.04],[-.6,.3,.22],[-.1,.42,.3],[.35,.36,.26,.03],[.68,.2,.14,.08],[.8,.08,.06,.1]],12,3.4),DP.body,SF.plate);a('body',cb(.5,.1,.8,.04,.6,.7),DP.dark,SF.armor,0,.3,-.12);a('body',cb(.16,.05,.5,.015),DP.red,SF.plate,0,.36,-.12);
    for(const s of[-1,1]){a('body',cb(.14,.24,.7,.04,.7,.8),DP.mid,SF.armor,s*.42,-.05,-.05,0,0,s*-.15);a('body',cb(.02,.03,.34,.006),DP.glow,SF.glow,s*.4,.1,.18);a('body',cylZ(.09,.07,.2,10),DP.dark,SF.gun,s*.18,.0,-.86);a('body',cylZ(.055,.05,.02,10),DP.oran,SF.glow,s*.18,.0,-.955);
      a('body',cylZ(.1,.1,.42,8),DP.dark,SF.armor,s*.36,-.34,.02);for(let i=0;i<4;i++)a('body',cylZ(.028,.028,.02,6),DP.red,SF.plate,s*.36+Math.cos(i*1.57+.78)*.05,-.34+Math.sin(i*1.57+.78)*.05,.235);}
    for(let i=0;i<4;i++){const s=i%2?1:-1,z=i<2?.55:-.6;a('body',cb(.52,.07,.14,.02),DP.dark,SF.hard,s*.6,.04,z*.86,0,s*(i<2?-.28:.28));const t=new THREE.TorusGeometry(.44,.05,6,20);t.rotateX(Math.PI/2);a('body',t,DP.body,SF.plate,s*.92,.1,z,0,0,0,1,1.5,1);a('body',cyl(.07,.05,.16,10),DP.mid,SF.armor,s*.92,.06,z);a('body',cb(.8,.02,.04,.006),DP.dark,SF.hard,s*.92,.03,z,0,.8);blades(a,'rot'+i,.4,.05,3);a('body',cb(.06,.05,.03,.01),i<2?DP.glow:DP.oran,SF.glow,s*1.38,.1,z);}
    a('cam',cb(.2,.16,.26,.04),DP.dark,SF.armor);for(const s of[-1,1])a('cam',cylZ(.034,.03,.55,8),0x0f1012,SF.gun,s*.05,-.02,.36);a('cam',cylZ(.05,.05,.06,8),DP.mid,SF.gun,0,-.02,.56);a('body',cb(.26,.05,.05,.014),DP.glow,SF.glow,0,-.03,.735);}},
  seeker:{bones:[['body',-1,0,0,0],['hot',0,0,0,0],['rot0',0,0,.27,0]],disc:[.3,.01],rad:.7,fill(a){
    a('body',lz([[-.24,.06,.06],[-.16,.16,.16],[0,.2,.2],[.14,.16,.16],[.25,.05,.05]],8,2),DP.dark,SF.armor);a('body',cylZ(.205,.205,.05,8),DP.red,SF.plate,0,0,-.02);a('hot',cylZ(.09,.1,.03,12),DP.glow,SF.glow,0,0,.215);
    for(let i=0;i<4;i++){const t=i*1.571+.785,x=Math.cos(t),y=Math.sin(t);a('body',cb(.03,.2,.22,.01,1,.4,-.06),DP.body,SF.plate,x*.25,y*.25,-.1,0,0,t-1.571);a('body',cylZ(.018,.002,.16,6),DP.mid,SF.steel,x*.13,y*.13,.27);}
    a('body',cyl(.03,.03,.1,8),DP.mid,SF.armor,0,.22,0);blades(a,'rot0',.28,.035);for(let i=0;i<3;i++)a('body',cylZ(.03,.03,.3,6),0x7a5a18,SF.hard,Math.cos(i*2.09+.5)*.12,-.12+Math.sin(i*2.09+.5)*.05,-.02);}},
  bomber:{bones:[['body',-1,0,0,0],['bay',0,0,-.2,0],['rot0',0,-.62,.02,-.12],['rot1',0,.62,.02,-.12]],disc:[.27,.012],rad:2,fill(a){
    a('body',lz([[-.7,.1,.05,-.02],[-.45,.24,.13],[.1,.27,.17],[.55,.17,.12,.02],[.78,.04,.03,.05]],12,2.8),DP.body,SF.plate);
    for(const s of[-1,1]){const w=(x0,x1,z0,z1,c0,c1,y)=>{const g=new THREE.BufferGeometry(),A=[s*x0,y,z0],B2=[s*x0,y,z0-c0],C=[s*x1,y+.03,z1],D=[s*x1,y+.03,z1-c1],u=.035,P=[];const q=(...v)=>{for(const p of v)P.push(...p);},U=p=>[p[0],p[1]+u,p[2]],L=p=>[p[0],p[1]-u,p[2]];
        q(U(A),U(C),U(B2),U(B2),U(C),U(D),L(A),L(B2),L(C),L(B2),L(D),L(C),U(A),L(A),U(C),U(C),L(A),L(C),U(B2),U(D),L(B2),L(B2),U(D),L(D),U(C),L(C),U(D),U(D),L(C),L(D));if(s<0)for(let i=0;i<P.length;i+=9)for(let k=0;k<3;k++){const t=P[i+3+k];P[i+3+k]=P[i+6+k];P[i+6+k]=t;}
        g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();return g;};
      a('body',w(.2,.36,.42,.3,.95,.8,.0),DP.body,SF.plate);a('body',w(.88,1.55,.18,-.35,.62,.3,.02),DP.body,SF.plate);a('body',w(.34,.92,.33,.2,.16,.14,.0),DP.body,SF.plate);a('body',w(.34,.92,-.36,-.38,.14,.14,.0),DP.body,SF.plate);const t=new THREE.TorusGeometry(.29,.035,6,18);t.rotateX(Math.PI/2);a('body',t,DP.dark,SF.armor,s*.62,.02,-.12);
      a('body',cb(.03,.26,.22,.01,1,.6,-.05),DP.dark,SF.plate,s*1.52,.12,-.5);a('body',cb(.2,.012,.05,.004),DP.red,SF.plate,s*1.15,.066,-.1,0,s*.6);a('body',cb(.05,.03,.03,.008),s<0?DP.glow:0x30ff60,SF.glow,s*1.55,.05,-.35);blades(a,'rot'+(s<0?0:1),.26,.045,3);a('body',cylZ(.04,.035,.03,8),DP.oran,SF.glow,s*.08,-.02,-.7);}
    a('body',cb(.2,.05,.16,.02),DP.dark,SF.glass,0,.12,.4);a('body',cb(.14,.03,.02,.008),DP.glow,SF.glow,0,-.03,.77);
    a('bay',cb(.36,.05,.8,.015),DP.dark,SF.armor);for(let i=0;i<5;i++){a('bay',loft([[-.13,.03,.03],[-.05,.062,.062],[.07,.062,.062],[.13,.04,.04]],8,2),0x2c3024,SF.hard,(i%2?.09:-.09),-.13,.3-i*.15);a('bay',cb(.13,.03,.13,.004),DP.red,SF.plate,(i%2?.09:-.09),-.06,.3-i*.15);}}},
};
const protos={}; // type -> {clone()}: a new object ready for the scene
for(const k in DRAWS){const D=DRAWS[k];protos[k]={clone(){
  const s=mkRig(rigGeo('drone:'+k,D.bones,D.fill,D.rad,0));for(const n in s.b)if(n.startsWith('rot'))s.b[n].name='rotor';
  if(!D.dg)D.dg=mergeGeometries(D.bones.filter(b=>b[0].startsWith('rot')).map(b=>{const g=new THREE.CircleGeometry(D.disc[0],24);g.rotateX(-Math.PI/2);g.translate(b[2],b[3]+D.disc[1],b[4]);return g;}));
  const m=new THREE.Mesh(D.dg,M.rotor);s.g.add(m);s.g.userData.rig=s;return s.g;}};}
const DT={
  scout:{hp:70,r:.52,speed:9,agil:1.6,orbit:.28,dist:[11,20],alt:[3,6.5],dmg:3.5,burstN:3,burstDt:.13,cd:[1.7,3.3],range:46,acc:1,score:100,bolt:44,label:'Ricognitore'},
  heavy:{hp:340,r:1.1,speed:5,agil:1.0,orbit:.14,dist:[15,24],alt:[5,8],dmg:5.5,burstN:6,burstDt:.1,cd:[2.5,4],range:58,acc:1.15,score:400,bolt:40,label:'Cannoniera'},
  seeker:{hp:35,r:.4,speed:10.2,agil:2.2,score:75,label:'Kamikaze',anim(d){d.obj.userData.rig.b.hot.scale.setScalar(.8+.45*Math.abs(Math.sin(time*9)));d.obj.rotation.z=time*3;}},
  bomber:{hp:170,r:.85,speed:11,score:220,label:'Bombardiere',upd:bomberUpd,anim(d){d.obj.userData.rig.b.bay.visible=true;}},
}; // optional: upd(d,dt) own behaviour, anim(d,dt) also on the guests' copies (d.fl travels), die(d,selfDet), fall(d,dt) the way it comes down, armor(d,dmg,dir,by)
const DIFF={easy:{hp:.7,dmg:.45,cd:1.35,n:.75,acc:1.5},normal:{hp:.95,dmg:.72,cd:1.05,n:1,acc:1.15},hard:{hp:1.2,dmg:.92,cd:.88,n:1.2,acc:.9}}; // enemy health / damage / fire interval / count / spread
// team modes: half of the enemies are busy with our bots, so each of them has to count more. bb: spread of bots against bots
const DIFF_T={easy:{hp:.9,dmg:.75,cd:1.15,n:1,acc:1.1,bb:.6},normal:{hp:1.2,dmg:1.7,cd:.8,n:1,acc:.65,bb:.45},hard:{hp:1.5,dmg:2.1,cd:.7,n:1,acc:.55,bb:.45}};
const DIFF_C={};function campDiff(n){for(const k in DIFF)DIFF_C[k]={...DIFF[k],dmg:DIFF[k].dmg*(.65+.04*n)};} // campaign: the first missions hurt less, the last one as much as survival
campDiff(1);
const dm=()=>{const D=game.mode==='tdm'||game.mode==='dom'?DIFF_T:game.mode==='camp'?DIFF_C:DIFF;return D[game.diff]||D.normal;};
const FOES_L={both:'droni e soldati',drones:'solo droni',soldiers:'solo soldati'},DIFF_L={easy:'facile',normal:'normale',hard:'difficile'};
const drones=[];let droneId=0,npcId=0;
function spawnDrone(type,o={}){ // o: {x,y,z,hpK}
  const D=DT[type],a=Math.random()*6.283,rr=MAP.b*rand(1.32,1.6);
  const d={id:++droneId,type,D,team:'e',hp:D.hp*(1+game.wave*(D.boss?.02:.05))*dm().hp*(o.hpK||1),r:D.r,vel:new V3(),alive:true,dying:0,ang:Math.random()*6.283,dir:Math.random()<.5?-1:1,
    dist:D.dist?rand(D.dist[0],D.dist[1]):0,alt:D.alt?rand(D.alt[0],D.alt[1]):2,fireT:rand(1.5,3.5),burst:0,burstT:0,los:false,losT:rand(.3),blocked:0,
    yaw:0,bobP:Math.random()*6.283,repath:rand(3,7),spin:new V3(),smokeA:0,beepT:0,rotors:[]};
  d.obj=protos[type].clone();d.obj.rotation.order='YXZ';d.obj.traverse(o=>{if(o.name==='rotor')d.rotors.push(o);});
  d.maxHp=d.hp;d.obj.position.set(o.x??Math.cos(a)*rr,o.y??rand(11,17),o.z??Math.sin(a)*rr);scene.add(d.obj);drones.push(d);return d;
}
function removeDrone(d){scene.remove(d.obj);freeRig(d.obj.userData.rig);const i=drones.indexOf(d);if(i>=0)drones.splice(i,1);}
const segBlocked=(a,b)=>!!segHit(a,b);let segN=0;
function segHit(a,b){ // a collider between a and b (any, not the nearest), looking only at those near the segment
  const L=Math.hypot(b.x-a.x,b.z-a.z),n=Math.ceil(L/4),id=++segN;
  for(let i=0;i<=n;i++){const t=n?i/n:0,l=colNear(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t),c=segIn(l,a,b,id);if(c)return c;if(l===colliders)return null;}
  return null;
}
function segIn(l,a,b,id){
  const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;
  for(const c of l){if(c.ply||c.sn===id)continue;c.sn=id;let t0=0,t1=1,ok=true;
    for(let k=0;k<3&&ok;k++){const o=k===0?a.x:k===1?a.y:a.z,dd=k===0?dx:k===1?dy:dz,mn=k===0?c.min.x:k===1?c.min.y:c.min.z,mx=k===0?c.max.x:k===1?c.max.y:c.max.z;
      if(Math.abs(dd)<1e-6){if(o<mn||o>mx)ok=false;}else{let u=(mn-o)/dd,v=(mx-o)/dd;if(u>v){const q=u;u=v;v=q;}t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>t1)ok=false;}}
    if(ok)return c;}
  return null;
}
function insideCollider(p){for(const c of colNear(p.x,p.z)){if(!c.ply&&p.x>c.min.x&&p.x<c.max.x&&p.y>c.min.y&&p.y<c.max.y&&p.z>c.min.z&&p.z<c.max.z)return true;}return false;}
function damageDrone(d,dmg,dir,by=0){if(!d.alive||blastTeam===d.team)return;if(d.D.armor)dmg=d.D.armor(d,dmg,dir,by);d.hp-=dmg;if(dir&&d.r<1.5)d.vel.addScaledVector(dir,dmg*.03/d.r);if(d.hp<=0)killDrone(d,false,by);}
function killDrone(d,selfDet,by=0){
  if(!d.alive)return;d.alive=false;const p=d.obj.position;
  if(!selfDet){creditKill(by,d,d.type,false);
    const r=Math.random();if(r<.16)spawnPickup('med',p.x,p.z);else if(r<.26)spawnPickup('shield',p.x,p.z);else if(r<.33)spawnPickup('adren',p.x,p.z);else if(r<(ammoLow()?.9:.67))spawnPickup('ammo',p.x,p.z);
    if(d.type==='heavy'&&player.armor<3&&Math.random()<.35&&!pickups.some(q=>q.kind==='armor'))spawnPickup('armor',p.x,p.z,true);
    if(Math.random()<.05)spawnPickup(DROPW[(Math.random()*DROPW.length)|0],p.x,p.z,true);}
  if(d.D.die){d.D.die(d,selfDet);return;}
  if(d.type==='seeker'){removeDrone(d);explode(p.clone(),4.6,(selfDet?20:16)*dm().dmg,d);}
  else{d.dying=.001;d.spin.set(rand(-5,5),0,rand(-5,5));d.vel.y+=1.5;sparks(p,22,6);fire.add(p.x,p.y,p.z,0,0,0,.18,2.2*d.r,.6,8,4,1.4,1);flashLight(p,60,.2);SND.boom(p.distanceTo(player.pos)+25);}
}
function updateDrone(d,dt){
  const o=d.obj,p=o.position,D=d.D;
  for(const r of d.rotors)r.rotation.y+=dt*(d.alive?48:14);
  if(d.dying>0){
    if(D.fall){D.fall(d,dt);return;}
    d.dying+=dt;d.vel.y-=13*dt;p.addScaledVector(d.vel,dt);o.rotation.x+=d.spin.x*dt;o.rotation.z+=d.spin.z*dt;
    d.smokeA+=dt*34;while(d.smokeA>1){d.smokeA--;const v=rsphere(.5);smoke.add(p.x,p.y,p.z,v.x,v.y+1,v.z,rand(.7,1.4),.3*d.r+.2,1.6*d.r+.5,.06,.06,.06,.6,-.5,.8);
      if(Math.random()<.5)fire.add(p.x,p.y,p.z,v.x,v.y,v.z,.25,.4*d.r+.1,.1,7,2.6,.6,.9);}
    if(p.y<.4||d.dying>3.5||insideCollider(p)){removeDrone(d);explode(p.clone(),d.type==='heavy'?5.5:3.2,d.type==='heavy'?24:10,d);}
    return;
  }
  if(D.upd){D.upd(d,dt);if(D.anim)D.anim(d,dt);return;} // special drones bring their own behaviour
  pickTarget(p.x,p.z);
  const toP=_t1.copy(TGT.chest).sub(p),distP=toP.length();
  d.losT-=dt;if(d.losT<=0){d.losT=.2+Math.random()*.12;d.los=!(d.blindT>0)&&sees(p,TGT.chest);}
  if(d.los&&d.blocked>1)d.aeS=time;
  if(d.los)d.blocked=Math.max(0,d.blocked-dt*2.5);else d.blocked+=dt;
  const T=_t2;
  if(d.type==='seeker'){
    T.copy(TGT.chest);
    if(d.blocked>.35){const bk=bunkerAt(TGT.pos.x,TGT.pos.z);
      if(bk){const inB=p.x>bk.x0&&p.x<bk.x1&&p.z>bk.z0&&p.z<bk.z1;
        // enter only when low enough to clear the lintel (door 2.3m), else line up at the door first
        if(inB||(Math.hypot(p.x-bk.outX,p.z-bk.outZ)<3.5&&p.y<1.8))T.set(bk.inX,1.4,bk.inZ);else T.set(bk.outX,1.3,bk.outZ);}
      else T.y=Math.max(T.y,7.2);}
    d.beepT-=dt;if(d.beepT<=0){d.beepT=clamp(distP*.035,.09,.9);SND.beep(distP);}
    if(distP<1.9){killDrone(d,true);return;}
  }else{
    d.ang+=d.dir*D.orbit*dt;d.repath-=dt;
    if(d.repath<=0){d.repath=rand(3,8);if(Math.random()<.4)d.dir*=-1;d.dist=rand(D.dist[0],D.dist[1]);d.alt=rand(D.alt[0],D.alt[1]);}
    T.set(clamp(TGT.pos.x+Math.cos(d.ang)*d.dist,-MAP.lim,MAP.lim),0,clamp(TGT.pos.z+Math.sin(d.ang)*d.dist,-MAP.lim,MAP.lim));
    T.y=d.alt+Math.min(d.blocked*1.6,6.5)+Math.sin(time*1.3+d.bobP)*.35;
  }
  _t3.copy(T).sub(p);const dl=_t3.length(),des=Math.min(D.speed,dl*1.5);if(dl>.001)_t3.multiplyScalar(des/dl);
  d.vel.x=damp(d.vel.x,_t3.x,D.agil,dt);d.vel.y=damp(d.vel.y,_t3.y,D.agil,dt);d.vel.z=damp(d.vel.z,_t3.z,D.agil,dt);
  p.addScaledVector(d.vel,dt);
  const m=d.r;
  for(const c of colNear(p.x,p.z)){
    if(!c.ply&&p.x>c.min.x-m&&p.x<c.max.x+m&&p.y>c.min.y-m&&p.y<c.max.y+m&&p.z>c.min.z-m&&p.z<c.max.z+m){
      const a=p.x-(c.min.x-m),b=(c.max.x+m)-p.x,u=((c.max.y+m)-p.y)*.6,e=p.z-(c.min.z-m),f=(c.max.z+m)-p.z,mn=Math.min(a,b,u,e,f);
      if(mn===u){p.y=c.max.y+m;if(d.vel.y<0)d.vel.y=0;}
      else if(mn===a){p.x=c.min.x-m;d.vel.x=Math.min(0,d.vel.x);d.vel.y+=6*dt;}
      else if(mn===b){p.x=c.max.x+m;d.vel.x=Math.max(0,d.vel.x);d.vel.y+=6*dt;}
      else if(mn===e){p.z=c.min.z-m;d.vel.z=Math.min(0,d.vel.z);d.vel.y+=6*dt;}
      else{p.z=c.max.z+m;d.vel.z=Math.max(0,d.vel.z);d.vel.y+=6*dt;}
    }
  }
  if(p.y<1.1){p.y=1.1;if(d.vel.y<0)d.vel.y=0;}
  for(const q of drones){if(q===d||!q.alive)continue;const dx=p.x-q.obj.position.x,dy=p.y-q.obj.position.y,dz=p.z-q.obj.position.z,l=Math.hypot(dx,dy,dz),mn=d.r+q.r+.4;
    if(l<mn&&l>.001){const k=(mn-l)/l*.5;p.x+=dx*k;p.y+=dy*k;p.z+=dz*k;}}
  d.yaw+=angDiff(Math.atan2(toP.x,toP.z),d.yaw)*Math.min(1,dt*5);
  const cs=Math.cos(d.yaw),sn=Math.sin(d.yaw),vf=d.vel.x*sn+d.vel.z*cs,vr=d.vel.x*cs-d.vel.z*sn;
  if(d.blindT>0)d.yaw+=dt*7;
  o.rotation.set(clamp(vf*.05,-.4,.4),d.yaw,clamp(-vr*.05,-.4,.4));if(D.anim)D.anim(d,dt);if(o.userData.rig.b.cam)o.userData.rig.b.cam.rotation.x=clamp(Math.atan2(p.y-TGT.chest.y,Math.hypot(toP.x,toP.z)),-.3,1.2);
  if(D.dmg){
    if(d.los&&!(d.blindT>0)&&distP<D.range&&d.burst===0){d.fireT-=dt;if(d.fireT<=0){d.burst=D.burstN;d.burstT=0;d.fireT=rand(D.cd[0],D.cd[1])/(1+game.wave*.04)*dm().cd;}}
    if(d.burst>0){d.burstT-=dt;if(d.burstT<=0){d.burstT=D.burstDt;d.burst--;shootBolt(d,distP);}}
  }
}
// enemy bolts
const boltGeo=CYZ(.035,1.3,6),boltMat=new THREE.MeshBasicMaterial({color:new THREE.Color(9,1.7,.5)});
const boltMats=[boltMat,new THREE.MeshBasicMaterial({color:new THREE.Color(1.6,4.6,7)}),new THREE.MeshBasicMaterial({color:new THREE.Color(9,3.2,.6)})]; // enemies red, allies cyan, heavy rounds orange and thicker
function boltLook(b,st){if(b.st===st)return;b.st=st;b.m.material=boltMats[st]||boltMat;b.m.scale.set(st===2?2.4:1,st===2?2.4:1,st===2?1.5:1);}
const bolts=[];for(let i=0;i<110;i++){const m=new THREE.Mesh(boltGeo,boltMat);m.visible=false;m.frustumCulled=false;scene.add(m);bolts.push({m,v:new V3(),on:false,t:0,dmg:0,team:'e',by:0,st:0,src:new V3()});} // team: who fired ('e' enemies, 'a' allied bots); by: player id to credit (turrets), 0 = nobody
function shootBolt(d,distP){
  if(d.blindT>0)return;
  const b=bolts.find(x=>!x.on);if(!b)return;const p=d.obj.position,D=d.D;
  const sn=Math.sin(d.yaw),cs=Math.cos(d.yaw);
  b.m.position.set(p.x+sn*d.r*.6,p.y-.16*d.r/.5,p.z+cs*d.r*.6);
  aimDir(d,b.m.position,null,D.bolt,D.acc,_t3);
  b.v.copy(_t3).multiplyScalar(D.bolt);b.m.lookAt(_n.copy(b.m.position).add(_t3));b.on=true;b.t=0;b.team='e';b.by=0;b.dmg=D.dmg*dm().dmg;boltLook(b,0);b.src.copy(p);b.m.visible=true;
  fire.add(b.m.position.x,b.m.position.y,b.m.position.z,0,0,0,.07,.7,.2,8,2,.6,1);
  const tx=p.x-player.pos.x,tz=p.z-player.pos.z;SND.bolt(distP,clamp((tx*Math.cos(player.yaw)-tz*Math.sin(player.yaw))/Math.max(4,distP),-1,1));mpEv(['sh',0,r2(p.x),r2(p.y),r2(p.z)]);
}
function bulletHitLocal(dmg,vx,vz,y,src,p){
  if(shieldBlock(vx,vz,y)){player.lastHurt=0;shieldHit(dmg);sparks(p,8,3.5);SND.clang();player.shake=Math.min(1.2,player.shake+.12);if(VR.on){vrPulse(VR.ctl,.5,60);vrPulse(VR.left,.5,60);}}
  else hurt(dmg,src);
}
const _bp=new V3(),_bh=new V3(),_b0=new V3();let whizT=0;
// does the bolt that goes from a to b cross a standing body (feet at q)? -> damage factor (head 1.35, chest 1, arms and legs .8), 0 = it misses. _bh: where
function boltBody(a,b,q,r,H,hum){
  const vx=b.x-a.x,vz=b.z-a.z,t=((q.x-a.x)*vx+(q.z-a.z)*vz)/(vx*vx+vz*vz||1e-9);if(t>=1)return 0;
  _bh.lerpVectors(a,b,Math.max(0,t));const l=Math.hypot(_bh.x-q.x,_bh.z-q.z),h=(_bh.y-q.y)/H;if(l>r||h<0||h>1||segBlocked(a,_bh))return 0;
  return !hum?1:h>.84?(l<r*.45?1.35:0):h<.45||l>r*.68?.8:1;
}
function whiz(b,a){ // a miss that passes close to the ear is heard
  if(time<whizT||(b.st===1&&!duel()))return;const p=b.m.position,x=p.x-a.x,y=p.y-a.y,z=p.z-a.z,t=((eyeW.x-a.x)*x+(eyeW.y-a.y)*y+(eyeW.z-a.z)*z)/(x*x+y*y+z*z||1);if(t<0||t>=1)return;
  const X=a.x+x*t,Y=a.y+y*t,Z=a.z+z*t;if(Math.hypot(X-eyeW.x,Y-eyeW.y,Z-eyeW.z)<1.5){whizT=time+.09;SND.whiz(panOf(X,Z));}
}
function updateBolts(dt){
  updateFoeFx(dt);
  if(isGuest()){for(const b of bolts)if(b.on){_b0.copy(b.m.position);b.m.position.addScaledVector(b.v,dt);whiz(b,_b0);}return;} // the host sends the bolts: here they only glide between snapshots
  const H=lerp(1.8,1.2,player.crouchT);
  const hitU=(b,p)=>{ // bolt against the units of the other side
    for(const n of npcs){if(!n.alive||n.team===b.team)continue;const q=n.obj.position,r=n.K.r||.42;if(Math.abs(p.x-q.x)>r+3||Math.abs(p.z-q.z)>r+3)continue;const f=boltBody(_bp,p,q,r,n.K.h||1.8,n.K.hum);if(f){damageSoldier(n,b.dmg*f,_n.copy(b.v).normalize(),false,b.by);if(n.K.metal)sparks(_bh,4,3);else bloodSpray(_bh,_n,3);return true;}}
    if(b.team==='a')for(const d of drones)if(d.alive&&d.obj.position.distanceToSquared(p)<d.r*d.r*1.3){damageDrone(d,b.dmg,_n.copy(b.v).normalize(),b.by);sparks(p,4,3);return true;}
    return false;};
  for(const b of bolts){if(!b.on)continue;b.t+=dt;const p=b.m.position;let done=b.t>3.5,hit=false;_b0.copy(p);
    for(let s=0;s<3&&!done;s++){_bp.copy(p);p.addScaledVector(b.v,dt/3);
      if(hitU(b,p)){done=true;break;}
      if(b.team==='e'||duel()){
      const f=(player.alive||!MP.on)&&!(duel()&&b.by===me())?boltBody(_bp,p,player.pos,.447,H,true):0;
      if(f){if(duel())player.lastAtk={id:b.by,t:time};bulletHitLocal(b.dmg*f,b.v.x,b.v.z,_bh.y,b.src,_bh);done=hit=true;break;}
      if(MP.host)for(const r of MP.remotes.values()){if(!r.alive||(duel()&&r.id===b.by))continue;const g=boltBody(_bp,p,r.pos,.447,lerp(1.8,1.2,r.crouch),true);
        if(g){mpDirect(r.id,[duel()?'pd':'ph',r2(b.dmg*g),r2(b.v.x),r2(b.v.z),r2(_bh.y),r2(b.src.x),r2(b.src.z),b.by]);done=true;break;}}}
      if(done)break;
      const hc=p.y<.02?null:segHit(_bp,p);if(p.y<.02||hc){if(hc)wkBolt(hc,p,b.st===2);sparks(p,5,3);fire.add(p.x,p.y,p.z,0,0,0,.09,.6,.2,8,2,.6,1);done=true;}}
    if(!hit)whiz(b,_b0);if(done){b.on=false;b.m.visible=false;}}
}


// ---------------------------------------------------------------- who gets the kill
function creditKill(by,u,kind,head){ // host / single player: `by` = player id, 0 = a bot or the environment
  const K=u.D||u.K;
  if(u.team!=='a'){game.kills++;game.score+=K.score;}
  const m=MODES[game.mode];if(m&&m.onKill)m.onKill(by,u);
  killFeed(by,u,head);if(by===me())killReward(kind,head);else if(by>0&&MP.on)mpDirect(by,['kr',kind,head?1:0]);
}
function killReward(kind,head){ // the local player made a kill
  const K=DT[kind]||ET[kind];if(!K)return;game.myKills=(game.myKills||0)+1;
  killPop(K.score,K.label,head);game.hitKill=true;game.hitT=1;SND.kill();award(head?'head':'kill',K.score,K.label);
}
