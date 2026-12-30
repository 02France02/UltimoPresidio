/* ================================================================== THE OTHER PLAYERS: body, weapon in hand, animation */
// r (in MP.remotes) = what the network says of a player; r.u = a unit without a brain, moved by the soldiers' own animation (infAnim, soldierDeath).
// State bits of a player on the network (mpState): 1 shield up, 2 shield broken, 4 alive, 8 owns the shield, 16 aiming, 32 reloading, 64 throwing or launching, 128 knife swing, 256-1792 body armour (index in VID + 1)
const TPG=[0,.016,.3],TPLH={pistol:[.012,-.045,.012],shield:[.012,-.045,.012],magnum:[.012,-.045,.012],smg:[0,.012,.22],launcher:[0,.005,.24],knife:[.26,-.12,.02],gren:[.26,-.12,.02],flash:[.26,-.12,.02],smoke:[.26,-.12,.02],molo:[.26,-.12,.02],axe:[.26,-.12,.02],mpist:[0,-.02,.11],sawed:[0,0,.13],bull:[0,.012,.18],pdw:[0,-.02,.13],xbow:[0,-.02,.21],glaunch:[0,-.01,.24],minig:[.02,.17,.11]}; // left hand, in the space of the grip (the others: TPG, under the fore-end)
const tpGeo=[];
function tpGun(i){ // weapon in the hands of somebody else: the parts of the real model in one mesh, without hands and attachments
  if(tpGeo[i])return tpGeo[i];const w=W[i],l=[];
  const walk=(o,M)=>{if(o===w.rh||o===w.lh||o===w.attG||o===w.shell||o===w.loader||o.name==='mflash'||!(o.visible||(w.hideAds&&w.hideAds.includes(o))||o===w.rocket))return;
    const Q=M.clone().multiply(new THREE.Matrix4().compose(o===w.magM?o.userData.p0:o.position,o.quaternion,o.scale));
    if(o.isMesh&&o.geometry.attributes.fin)l.push(o.geometry.clone().applyMatrix4(Q));o.children.forEach(c=>walk(c,Q));};
  const R=new THREE.Matrix4().makeRotationY(Math.PI).setPosition(0,.05,0);w.g.children.forEach(c=>walk(c,R));
  const g=tpGeo[i]=mergeGeometries(l);l.forEach(q=>q.dispose());g.computeBoundingBox();g.computeBoundingSphere();return g;
}
function mpRemote(id){
  let r=MP.remotes.get(id);if(r)return r;const obj=new THREE.Group();obj.rotation.order='YXZ';scene.add(obj);
  r={id,name:pname(id),obj,s:null,u:{id,K:{rl:2},obj,s:null,vel:new V3(),yaw:0,walk:0,fl:0,dying:0,low:.5},pos:new V3(MAP.spawn[0][0],0,MAP.spawn[0][1]),tpos:new V3(),vel:null,chest:new V3(),yaw:0,tyaw:0,pitch:0,crouch:0,fl:4,shieldUp:false,rsBroken:false,hasShield:false,alive:true,wi:0,gi:-1,hp:100,shT:-9,sl:0,init:false};
  r.vel=r.u.vel;if(!duel())nameTag(r.u,r.name,'#fff'); // no name above the opponent in a duel
  MP.remotes.set(id,r);return r;
}
function mpDrop(r){removeSoldier(r.u);MP.remotes.delete(r.id);}
function dressRemote(r){ // the uniform follows the map (the avatar may be older than the map)
  const key=MAP.id+duel();if(r.look===key)return;r.look=key;if(r.s){r.obj.remove(r.s.g);freeRig(r.s);}
  const s=r.s=r.u.s=mkSoldier('giocatore',duel()?'e':'a'),m=r.gun=new THREE.Mesh(tpGun(r.wi),WMAT);r.gi=-1;
  if(duel()){s.mesh.material=UM.clone();s.mesh.material.color.setRGB(2.2,1.05,.9);} // the opponent leans to red, and brighter than the troops: he must be seen at night too
  m.castShadow=m.receiveShadow=true;s.b.gun.add(m);
  const p=r.plate=new THREE.Group();p.rotation.y=Math.PI;p.position.y=.2;for(const q of shieldG.children.slice(0,2)){const c=new THREE.Mesh(q.geometry,q.material);c.position.copy(q.position);c.castShadow=!q.material.transparent;p.add(c);}s.b.ext.add(p); // the same shield one holds, window included
  r.obj.add(s.g);if(r.gh)ghost(r.obj,true);
}
const _rm=new V3();
function remoteShot(r){ // a shot was heard from this player: recoil and flash
  r.shT=time;if(!r.s||!r.alive)return;r.s.fk=1;r.gun.updateWorldMatrix(true,false);_rm.set(0,.05,r.gun.geometry.boundingBox.max.z+.08).applyMatrix4(r.gun.matrixWorld);fire.add(_rm.x,_rm.y,_rm.z,0,0,0,.06,.6,.15,8,3.5,1,1);
}
function poseRemote(r,dt){
  dressRemote(r);const u=r.u,s=r.s,o=r.obj,f=r.fl,w=W[r.wi];
  if(r.gi!==r.wi){r.gi=r.wi;r.gun.geometry=tpGun(r.wi);s.gun={lh:TPLH[w.id]||TPG};}
  u.tx=r.pos.x;u.tz=r.pos.z;
  if(!r.alive){if(!u.dying){u.dying=.001;u.dk=u.thud=0;o.position.copy(r.pos);}if(u.dying<6)soldierDeath(u,dt);return;} // (it would remove a unit after 7 s: this one gets up again)
  if(u.dying){u.dying=0;o.rotation.set(0,0,0);s.cr=0;}
  o.position.copy(r.pos);u.yaw=o.rotation.y=r.yaw+Math.PI;
  wearVest(s,VID[(f>>8&7)-1]||'');const up=(f&1)&&(f&8),run=Math.hypot(r.vel.x,r.vel.z)>5.4;r.plate.visible=!!(f&8);
  if(up)s.kind='scudato';else{s.kind='giocatore';s.b.ext.position.set(0,.02,-.24);s.b.ext.rotation.set(0,Math.PI,0);} // carried on the back when it is not raised
  if(f&64){r.shT=time;if(w.rocket||w.gl)s.fk=Math.max(s.fk,.8);}
  if(f&128&&r.sl<=0)r.sl=1;r.sl=Math.max(0,r.sl-dt/.34);s.sl=r.sl;
  u.low=run?0:.5; // weapon low while running, half way when walking, at the shoulder to aim and just after a shot
  u.fl=(r.crouch>.5?1:0)|(f&16||up||time-r.shT<.7?2:0)|(f&32?4:0)|(f&64&&!w.rocket&&!w.gl?8:0)|(f&2?32:0)|((Math.round((clamp(r.pitch,-.95,.95)+1)*31.5)&63)<<8);
  infAnim(u,dt);
}
