/* ================================================================== MAIN LOOP */
const clock=new THREE.Clock();let time=0,fpsA=60;
function frame(){
  const raw=clock.getDelta(),dt=Math.min(raw,.05);fpsA=lerp(fpsA,1/Math.max(dt,.001),.05);
  try{step(dt);}catch(e){stepErr(e);}
  try{if(VR.on){vrUiUpdate(dt);vrHud(dt);preFrame();renderer.render(scene,camera);}else{autoRes(raw);composer.render();}}catch(e){stepErr(e);} // no post-processing in VR
}
// An error in one frame must not freeze the picture: it is reported once and the game goes on
const errSeen=new Set();function stepErr(e){const m=String(e&&e.message||e);if(errSeen.has(m))return;errSeen.add(m);console.error(e);feed('Errore del gioco: '+m.slice(0,90));}
// A hidden tab gets no frames: online it goes on with the messages of the others, otherwise a leader who looks elsewhere would stop everybody
function hiddenStep(){for(let d=Math.min(clock.getDelta(),.5);d>0;d-=.05)step(Math.min(d,.05));}
function step(dt){
  time+=dt;camera.getWorldPosition(eyeW);
  const st=game.state;
  if(TOUCH)tchShow(st==='playing'||st==='down'||TEDIT);
  const live=st==='playing'||st==='down'||(MP.on&&st==='paused'); // in multiplayer the world never stops
  if(live){
    if(!player.alive&&player.respawnT>0){player.respawnT-=dt;if(player.respawnT<=0)revivePlayer();}
    if(game.duration&&!isGuest()){if(!game.over){game.timeLeft-=dt;if(game.timeLeft<=0){timeUp();return;}}}
    if(st==='playing'){updatePlayer(dt);updateWeapon(dt);}
    else if(st==='down'&&!VR.on){player.deadT=Math.min(1,player.deadT+dt*1.4);camera.position.y=lerp(camera.position.y,player.pos.y+.35,player.deadT*.2);camera.rotation.z=lerp(camera.rotation.z,.9,player.deadT*.12);}
    if(isGuest()){for(const d of drones)updateDroneProxy(d,dt);for(const n of npcs)updateSoldierProxy(n,dt);}
    else{for(const d of drones.slice())updateDrone(d,dt);for(const n of npcs.slice())updateSoldier(n,dt);}
    updateBolts(dt);updateGrenades(dt);updatePickups(dt);if(!isGuest()&&!game.over)MODES[game.mode].tick(dt);
    for(let i=timers.length-1;i>=0;i--){timers[i].t-=dt;if(timers[i].t<=0){const f=timers[i].fn;timers.splice(i,1);f();}}
    if(MP.on){updateRemotes(dt);mpTick(dt);}
    updateHud(dt);
  }else if(st==='dead'){
    player.deadT=Math.min(1,player.deadT+dt*1.4);const k=game.end&&game.end.win?0:player.deadT; // the winner stays on his feet
    if(!VR.on){camera.position.y=lerp(camera.position.y,player.pos.y+.35,k*.2);camera.rotation.z=lerp(camera.rotation.z,.9,k*.12);} // the headset moves the camera by itself
    if(!isGuest())for(const d of drones.slice())updateDrone(d,dt);
    updateBolts(dt);
  }else if(st==='menu'&&!VR.on){
    menuCam(dt); // 69-menus.js
  }
  updateMarkers();updateProps(dt);
  if(st!=='paused'||MP.on){
    updateWeather(dt);
    smoke.update(dt);fire.update(dt);
    updateFires(dt);for(const q of shocks)q.t+=dt;
    for(const q of rings){if(q.t>.5)continue;q.t+=dt;const k=Math.min(1,q.t/.5);q.m.scale.setScalar(q.r*2*(.15+.85*(1-(1-k)*(1-k))));q.m.material.uniforms.uK.value=k;if(q.t>.5)q.m.visible=false;}
    for(const f of flashes){f.t+=dt;const k=1-f.t/f.dur;f.l.intensity=k>0?f.peak*k*k:0;}
    for(const tr of tracers){if(!tr.on)continue;tr.t+=dt;const h=Math.min(tr.dist,tr.t*260),tl=Math.max(0,h-9);
      if(tr.t>=tr.dur+.035){tr.on=false;tr.m.visible=false;continue;}
      tr.m.position.lerpVectors(tr.from,tr.to,(h+tl)/2/tr.dist);tr.m.scale.set(1,1,Math.max(.05,h-tl));tr.m.lookAt(tr.to);}
    for(const s of shells){if(s.t>3){s.m.visible=false;continue;}s.t+=dt;s.v.y-=12*dt;s.m.position.addScaledVector(s.v,dt);s.m.rotation.x+=s.w.x*dt;s.m.rotation.y+=s.w.y*dt;
      if(s.m.position.y<.012){s.m.position.y=.012;if(s.b<3){s.v.y*=-.35;s.v.x*=.5;s.v.z*=.5;s.w.multiplyScalar(.4);SND.shell(0);s.b++;}else{s.v.set(0,0,0);s.w.set(0,0,0);}}}
    for(const p of debris){if(p.t>7)continue;p.t+=dt;p.v.y-=14*dt;const m=p.m,f=m.scale.y*.2;
      if(p.t<p.smk&&Math.random()<dt*30)smoke.add(m.position.x,m.position.y,m.position.z,0,.4,0,rand(.6,1.2),.12,.5,.16,.15,.14,.4,0,1,1);m.position.addScaledVector(p.v,dt);m.rotation.x+=p.w.x*dt;m.rotation.y+=p.w.y*dt;
      if(m.position.y<f){m.position.y=f;if(p.v.y<-1.5){p.v.y*=-.3;p.v.x*=.6;p.v.z*=.6;p.w.multiplyScalar(.5);}else{p.v.set(0,0,0);p.w.set(0,0,0);}}
      if(p.t>6)m.scale.multiplyScalar(1-dt*4);if(p.t>7)m.visible=false;}
    M.eyeSeek.emissiveIntensity=6+8*Math.abs(Math.sin(time*9));
    cloudMat.uniforms.uTime.value=time;
    game.dmgFx=damp(game.dmgFx,0,2.2,dt);
    fx.uniforms.uDamage.value=game.dmgFx;fx.uniforms.uLow.value=(st==='playing'&&player.hp<30)?.22+.14*Math.sin(time*5):(st==='dead'||st==='down'?.6:0);fx.uniforms.uTime.value=time;
  }
}

