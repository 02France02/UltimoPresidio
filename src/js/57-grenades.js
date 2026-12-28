/* ================================================================== THROWN AND LAUNCHED PROJECTILES (simulated by the host) */
const grenades=[];let grId=0;
const grGeo=SPH(.07,10),grMat=new THREE.MeshStandardMaterial({color:0x3b4a2c,roughness:.6,metalness:.3});
function mkGrenadeMesh(){const m=new THREE.Mesh(grGeo,grMat);m.castShadow=true;scene.add(m);return m;}
function spawnGrenade(x,y,z,vx,vy,vz,owner){const m=mkGrenadeMesh();m.position.set(x,y,z);const g={id:++grId,m,vel:new V3(vx,vy,vz),t:0,owner:owner||0};grenades.push(g);return g;}
function throwGrenade(){
  aimRay(_o,_d);
  const x=_o.x+_d.x*.6,y=_o.y+_d.y*.6-.15,z=_o.z+_d.z*.6,vx=_d.x*14+player.vel.x*.5,vy=_d.y*14+3.2,vz=_d.z*14+player.vel.z*.5;
  if(isGuest())mpToHost(['g',r2(x),r2(y),r2(z),r2(vx),r2(vy),r2(vz)]);else spawnGrenade(x,y,z,vx,vy,vz,MP.id||1);
  SND.click(.4,900);sNoise(.1,{f0:700,f1:300,gain:.25});
}
function updateGrenades(dt){
  if(isGuest())return; // guests only mirror the host's grenades
  for(let i=grenades.length-1;i>=0;i--){
    const g=grenades[i],p=g.m.position;g.t+=dt;g.vel.y-=14*dt;const ox=p.x,oy=p.y,oz=p.z;p.addScaledVector(g.vel,dt);
    if(p.y<.1){p.y=.1;g.vel.y*=-.35;g.vel.x*=.6;g.vel.z*=.6;}
    if(insideCollider(p)){const nx=p.x,ny=p.y,nz=p.z; // bounce on the axis that hit
      p.set(ox,ny,nz);if(!insideCollider(p))g.vel.x*=-.4;
      else{p.set(nx,ny,oz);if(!insideCollider(p))g.vel.z*=-.4;
        else{p.set(nx,oy,nz);g.vel.y*=-.35;if(insideCollider(p))p.set(ox,oy,oz);}}
      g.vel.x*=.8;g.vel.z*=.8;}
    g.m.rotation.x+=dt*6;
    if(g.t>=2.3){grenades.splice(i,1);scene.remove(g.m);explode(p.clone(),5.2,55,null,g.owner);}
  }
}
function quickGrenade(){ // throw a grenade without changing weapon (key G, touch button, VR)
  const w=W[IDX.gren];if(game.state!=='playing'||!inv.includes(IDX.gren)||w.cool>0||w.ammo+w.reserve<=0)return;
  if(w.ammo<=0){w.ammo++;w.reserve--;}w.ammo--;w.cool=.9;throwGrenade();if(w.ammo+w.reserve<=0)dropGrenades();
}
