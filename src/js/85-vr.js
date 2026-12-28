/* ================================================================== VR (Meta Quest / WebXR) */
// Rig = headset + controllers. The right controller holds the weapon and aims; the left one carries a wrist panel (HUD) and the riot shield.
// Menus stay on the flat page: set everything up there, press "Entra in VR" and the match goes on in the headset (Y leaves VR and pauses).
const eyeW=new V3(),_vq=new THREE.Quaternion();
function aimRay(o,d){ // with two hands on a rifle the barrel points from the right hand to the left one
  if(VR.on&&VR.ctl){VR.ctl.getWorldPosition(o);VR.ctl.getWorldQuaternion(_vq);d.set(0,0,-1).applyQuaternion(_vq);}
  else{camera.getWorldPosition(o);camera.getWorldDirection(d);}
}
const vrCv=document.createElement('canvas');vrCv.width=512;vrCv.height=320;
const vrCx=vrCv.getContext('2d'),vrTex=new THREE.CanvasTexture(vrCv);vrTex.colorSpace=THREE.SRGBColorSpace;
const vrPanel=new THREE.Mesh(new THREE.PlaneGeometry(.26,.1625),new THREE.MeshBasicMaterial({map:vrTex,transparent:true,depthTest:false}));
vrPanel.renderOrder=998;vrPanel.position.set(0,.05,0);vrPanel.rotation.x=-.9;
const vrHand=new THREE.Group();fist(vrHand,0,0,0,0,true,new V3(.3,-.5,1),.3);vrHand.scale.setScalar(.8);vrHand.position.z=.03; // left hand + forearm follow the left controller, never the weapon
const vrFlash=new THREE.Mesh(new THREE.PlaneGeometry(4,4),new THREE.MeshBasicMaterial({color:0xff2010,transparent:true,opacity:0,depthTest:false,depthWrite:false}));
vrFlash.position.z=-.3;vrFlash.renderOrder=999;vrFlash.visible=false;camera.add(vrFlash);
const vrC=[renderer.xr.getController(0),renderer.xr.getController(1)];
vrC.forEach(c=>{
  rig.add(c);
  c.addEventListener('connected',e=>{
    c.userData.hand=e.data.handedness;c.userData.gp=e.data.gamepad;
    if(e.data.handedness==='right'){VR.ctl=c;c.add(vm);vm.scale.setScalar(.5);vm.position.set(0,0,0);vm.rotation.set(0,0,0);}
    else if(e.data.handedness==='left'){VR.left=c;c.add(vrPanel,vrHand);}
  });
  c.addEventListener('disconnected',()=>{c.userData.gp=null;});
});
function vrPulse(c,power,ms){if(!SET.hapt)return;try{const a=c&&c.userData.gp&&c.userData.gp.hapticActuators;if(a&&a[0]&&a[0].pulse)a[0].pulse(power,ms);}catch(_){}}
function vrNextSlot(dir){const cs=inv.indexOf(curW),d=dir>0?1:3;for(let k=1;k<=4;k++){const s=(cs+d*k)%4;if(inv[s]>=0){switchWeapon(s);break;}}}
function vrInput(dt){ // PC commands on the controllers; no crouch/sprint buttons (you crouch for real, a full stick push runs)
  const P=player;let mx=0,my=0,grip=false;
  for(const c of vrC){
    const gp=c.userData.gp;if(!gp)continue;
    const h=c.userData.hand,a=gp.axes,b=gp.buttons,pv=VR.prev[h]||(VR.prev[h]=[]),ax=a[2]||0,ay=a[3]||0;
    const btn=i=>!!(b[i]&&b[i].pressed),edge=i=>btn(i)&&!pv[i];
    if(btn(1))grip=true;
    if(h==='left'){mx=ax;my=-ay;if(edge(0))takeWeapon();if(edge(4))vrNextSlot(1);}
    else if(h==='right'){
      if(btn(0)){if(!pv[0])mouse.buf=.18;mouse.l=true;}else mouse.l=false;
      tj.jump=btn(4);if(edge(5))startReload(W[curW]);
      if(Math.abs(ax)>.7){if(!VR.snap){VR.snap=1;VR.snapT=.18;rig.rotation.y-=Math.sign(ax)*SET.snap*Math.PI/180;}}else if(Math.abs(ax)<.3)VR.snap=0; // snap turn
      if(Math.abs(ay)>.7){if(!VR.sw){VR.sw=1;vrNextSlot(ay<0?1:-1);}}else if(Math.abs(ay)<.3)VR.sw=0;
    }
    for(let i=0;i<b.length;i++)pv[i]=btn(i);
  }
  mouse.r=grip; // grip = aim, or raise the shield
  const m=Math.hypot(mx,my);tj.x=m<.15?0:mx;tj.y=m<.15?0:my;tj.sprint=m>.92&&my>.5;
  if(vrUI.open){mouse.l=mouse.r=false;tj.x=tj.y=0;tj.sprint=tj.jump=false;}
  camera.getWorldDirection(_d);P.yaw=Math.atan2(-_d.x,-_d.z);P.pitch=Math.asin(clamp(_d.y,-1,1)); // heading = where the head looks
}
function vrCamera(P,dt){
  rig.position.set(P.pos.x,P.pos.y,P.pos.z);
  camera.getWorldPosition(_t1);chest.set(_t1.x,_t1.y-.35,_t1.z);
  P.crouchT=clamp((1.5-camera.position.y)/.55,0,1); // you really crouch: the hit box shrinks with your head
  if(VR.ctl)vm.quaternion.identity(); // the weapon follows the right controller only
  shieldG.position.set(0,-.02,-.42);shieldG.rotation.set(0,0,0);shieldG.scale.setScalar(1.15);vrArm.visible=true; // the shield is held right in front of the eyes, the arm reaches forward with it
  const sp=Math.hypot(P.vel.x,P.vel.z);VR.snapT=Math.max(0,VR.snapT-dt);
  VR.vig=damp(VR.vig,(SET.vig?1:0)*(Math.min(1,sp/4.5)*.6+(VR.snapT>0?.55:0)),8,dt);vrVig.visible=VR.vig>.03;vrVig.material.opacity=Math.min(.85,VR.vig); // comfort vignette while moving/turning
  vrLaserUpdate();
  vrFlash.visible=game.dmgFx>.02;if(vrFlash.visible)vrFlash.material.opacity=Math.min(.45,game.dmgFx*.55);
  camera.updateMatrixWorld(true);
}
let vrHudT=0;
function vrHud(dt){ // wrist panel, redrawn ~10 times a second
  vrHudT-=dt;if(vrHudT>0)return;vrHudT=.1;
  const c=vrCx,P=player,w=W[curW];
  c.clearRect(0,0,512,320);c.fillStyle='rgba(6,10,12,.8)';c.fillRect(0,0,512,320);
  c.strokeStyle='rgba(255,184,102,.85)';c.lineWidth=3;c.strokeRect(2,2,508,316);
  c.textBaseline='top';c.fillStyle='#fff';c.font='bold 22px sans-serif';
  const left=isGuest()?(game.left||0):drones.filter(d=>d.alive).length+npcs.filter(n=>n.alive).length+game.queue.length;
  c.fillText('ONDATA '+(game.wave||1)+'   OSTILI '+left+'   '+(game.duration?fmtT(game.timeLeft):'∞'),14,10);c.fillText('PUNTI '+game.score,14,38);
  const bar=(y,v,col,label)=>{c.fillStyle='rgba(255,255,255,.18)';c.fillRect(14,y,320,18);c.fillStyle=col;c.fillRect(14,y,320*clamp(v,0,1),18);c.font='bold 14px sans-serif';c.lineWidth=3;c.strokeStyle='#000';c.strokeText(label,20,y+2);c.fillStyle='#fff';c.fillText(label,20,y+2);};
  bar(76,P.hp/100,P.hp<30?'#ff4a3a':'#e9efe6','VITA '+Math.ceil(P.hp));
  bar(100,P.shield/shieldMax(),'#46c8ff','SCUDO '+Math.ceil(P.shield));
  if(hasShield())bar(124,P.rsHp/RS_MAX,P.rsBroken?'#ff4a3a':'#b8c4d0','SCUDO BAL. '+Math.round(P.rsHp/RS_MAX*100)+'%');
  if(P.adrenT>0)bar(148,P.adrenT/ADR_T,'#ffa020','ADRENALINA');
  c.font='bold 20px sans-serif';c.fillStyle='#ffd27a';c.fillText(w.short+(w.melee?'':'   '+w.ammo+' / '+(w.reserve===Infinity?'∞':w.reserve)),14,176);
  const cs=inv.indexOf(curW);c.font='14px sans-serif';c.fillText([0,1,2,3].map(i=>(i===cs?'[':' ')+(i+1)+' '+slotLabel(i)+(i===cs?']':' ')).join(' '),14,206);
  c.drawImage($('radar'),356,64,142,142);
  c.font='bold 17px sans-serif';c.fillStyle='#fff';
  const msg=game.state==='dead'?'PARTITA FINITA — guarda il menu davanti a te':game.bannerT>0?$('bh').textContent+'  '+$('bp').textContent:$('hint').textContent;
  c.fillText(msg.slice(0,46),14,240);c.fillText(msg.slice(46,92),14,262);
  if(!P.alive){c.fillStyle='#ff6a5a';c.fillText('SEI CADUTO — rientri tra '+Math.ceil(Math.max(0,P.respawnT))+' s',14,288);}
  if(game.state!=='playing'&&game.state!=='down')vrFlash.visible=false;
  vrTex.needsUpdate=true;
}
async function enterVR(){
  if(VR.on||!navigator.xr)return;
  try{
    applyQuality('vr'); // light but sharp: 1x resolution, antialiasing on the XR layer, 2048 shadows, no post-processing
    const s=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor','bounded-floor']});
    renderer.xr.setReferenceSpaceType('local-floor');renderer.xr.setFramebufferScaleFactor(1);try{renderer.xr.setFoveation(.25);}catch(_){}
    await renderer.xr.setSession(s);
    VR.session=s;VR.on=true;VR.prev={};VR.prevUI={};s.addEventListener('end',vrEnd);
    camera.add(shieldG);
    for(const id of ['menu','pause','keysm','legm','mpm','invm','quitm','setm'])show(id,false);
    if(game.state==='menu')uiOpen('main'); // the menu appears in the headset: set things up, then start
    else if(game.state==='paused')uiOpen('pause');
    else if(game.state==='dead')uiOpen('end');
  }catch(e){applyQuality($('quality').value);alert('VR non disponibile: '+e.message);}
}
function vrEnd(){
  uiClose();VR.on=false;VR.session=null;VR.ctl=VR.left=null;
  camera.add(vm);vm.scale.setScalar(VM_S);vm.position.set(0,0,0);vm.rotation.set(0,0,0);vm.quaternion.identity();
  vm.add(shieldG);shieldG.scale.setScalar(1);shieldG.position.set(0,0,-.55);shieldG.rotation.set(0,0,0);
  vrPanel.removeFromParent();vrHand.removeFromParent();vrArm.visible=false;vrLaser.visible=vrDot.visible=false;vrVig.visible=false;
  rig.position.set(0,0,0);rig.rotation.set(0,0,0);vrFlash.visible=false;
  tj.x=tj.y=0;tj.sprint=tj.jump=tj.crouch=false;mouse.l=mouse.r=false;VR.snap=VR.sw=0;VR.prev={};VR.prevUI={};
  applyQuality($('quality').value);
  VR.pausing=true;pauseGame();VR.pausing=false; // back on the flat page: pause menu
}
const _vz=new V3(0,0,-1);
// the arm that holds the shield reaches forward with it (only in VR)
const vrArm=new THREE.Group();vrArm.visible=false;shieldG.add(vrArm);
{const Z=new V3(0,0,1),limb=(a,b,w,m)=>{const A=new V3(...a),D=new V3(...b).sub(A),l=D.length(),e=new THREE.Mesh(new THREE.BoxGeometry(w,w,l),m);e.position.copy(A).addScaledVector(D,.5);e.quaternion.setFromUnitVectors(Z,D.normalize());vrArm.add(e);};
 limb([-.78,-.95,.55],[-.5,-.55,.18],.16,M.sleeve);limb([-.5,-.55,.18],[-.34,-.36,.03],.12,M.sleeve);
 const g=new THREE.Mesh(new THREE.BoxGeometry(.2,.16,.2),M.glove);g.position.set(-.3,-.32,.03);vrArm.add(g);}
// laser sight while aiming (grip)
const vrLaser=new THREE.Mesh(CYZ(.004,1,6),new THREE.MeshBasicMaterial({color:new THREE.Color(6,.25,.15),fog:false}));vrLaser.visible=false;vrLaser.frustumCulled=false;scene.add(vrLaser);
const vrDot=new THREE.Mesh(new THREE.SphereGeometry(.03,8,8),vrLaser.material);vrDot.visible=false;scene.add(vrDot);
function vrLaserUpdate(){
  const w=W[curW],on=adsT>.25&&VR.ctl&&!vrUI.open&&w.muzzle.parent;vrLaser.visible=vrDot.visible=!!on;if(!on)return;
  muzzleWorld(w,_t1);aimRay(_o,_d);ray.set(_t1,_d);ray.far=40;
  const hs=ray.intersectObjects(solids,false),len=hs.length?hs[0].distance:40;
  vrLaser.position.copy(_t1).addScaledVector(_d,len/2);vrLaser.scale.set(1,1,len);vrLaser.lookAt(_t2.copy(_t1).addScaledVector(_d,len));vrDot.position.copy(_t1).addScaledVector(_d,len);
}
// dark edges while moving or snap turning: less motion sickness
const vrVig=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),g=x.createRadialGradient(128,128,70,128,128,128);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,1)');x.fillStyle=g;x.fillRect(0,0,256,256);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(2.6,2.6),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,opacity:0,depthTest:false,depthWrite:false}));m.position.z=-.45;m.renderOrder=996;m.visible=false;camera.add(m);return m;})();

// ---- menu inside the headset: a panel in front of you, the right controller is the pointer, the trigger clicks
const vrUI={open:false,screen:'main',regs:[],hover:-1,code:'',t:0};
const uiCv=document.createElement('canvas');uiCv.width=1280;uiCv.height=800;
const uiCx=uiCv.getContext('2d'),uiTex=new THREE.CanvasTexture(uiCv);uiTex.colorSpace=THREE.SRGBColorSpace;
const uiMesh=new THREE.Mesh(new THREE.PlaneGeometry(2,1.25),new THREE.MeshBasicMaterial({map:uiTex,transparent:true,depthTest:false}));uiMesh.renderOrder=1000;uiMesh.visible=false;scene.add(uiMesh);
const uiRay=new THREE.Mesh(CYZ(.006,1,6),new THREE.MeshBasicMaterial({color:0xdff4ff,fog:false,depthTest:false,transparent:true,opacity:.9,toneMapped:false}));
// the ray is transparent: opaque objects are drawn before the dark dome (vrBack) and would be hidden by it
uiRay.renderOrder=1001;uiRay.frustumCulled=false;uiRay.visible=false;scene.add(uiRay);
const uiRC=new THREE.Raycaster();
// menu and end screens hide the arena behind a dark dome that follows the head; during the pause it only dims the world
const vrBack=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);
  g.addColorStop(0,'#04070b');g.addColorStop(.62,'#0a1018');g.addColorStop(1,'#2d1b0a');x.fillStyle=g;x.fillRect(0,0,256,256);
  const m=new THREE.Mesh(new THREE.SphereGeometry(30,24,16),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),side:THREE.BackSide,transparent:true,opacity:1,depthTest:false,depthWrite:false,fog:false,toneMapped:false}));
  m.renderOrder=990;m.frustumCulled=false;m.visible=false;scene.add(m);return m;})();
const SELS={foes:[['both','Droni e soldati'],['drones','Solo droni'],['soldiers','Solo soldati']],diff:[['easy','Facile'],['normal','Normale'],['hard','Difficile']],dur:[['5','5 minuti'],['10','10 minuti'],['15','15 minuti'],['20','20 minuti'],['30','30 minuti'],['0','Illimitata']]};
const vrName=()=>{let n=null;try{n=localStorage.getItem('up_name');}catch(_){}return n||'Giocatore VR';};
function uiCycle(id,dir){const l=SELS[id],i=Math.max(0,l.findIndex(o=>o[0]===$(id).value)),v=l[(i+dir+l.length)%l.length][0];$(id).value=v;const m={dur:'mpdur',foes:'mpfoes',diff:'mpdiff'}[id];if(m)$(m).value=v;try{localStorage.setItem('up_'+id,v);}catch(_){}uiDraw();}
function uiBtn(x,y,w,h,label,fn,o={}){
  const c=uiCx,i=vrUI.regs.length;vrUI.regs.push({x,y,w,h,fn});const hv=vrUI.hover===i;
  c.fillStyle=hv?'rgba(255,184,102,.97)':o.prim?'rgba(255,143,46,.92)':'rgba(255,255,255,.13)';c.fillRect(x,y,w,h);
  c.strokeStyle=hv?'#fff':'rgba(255,184,102,.65)';c.lineWidth=3;c.strokeRect(x,y,w,h);
  c.fillStyle=hv||o.prim?'#10100c':'#fff';c.font='bold '+(o.fs||38)+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(label,x+w/2,y+h/2+2);
}
function uiText(s,x,y,fs,col,al){const c=uiCx;c.fillStyle=col||'#fff';c.font=(fs||30)+'px sans-serif';c.textAlign=al||'center';c.textBaseline='top';c.fillText(s,x,y);}
function uiSelRow(y,label,id){
  uiText(label,90,y+16,34,'#e8e8e8','left');uiBtn(640,y,90,70,'‹',()=>uiCycle(id,-1),{fs:48});
  const l=SELS[id];uiText((l.find(o=>o[0]===$(id).value)||l[0])[1],885,y+16,36,'#ffd9a8');uiBtn(1040,y,90,70,'›',()=>uiCycle(id,1),{fs:48});
}
function uiDrawMp(){
  const r=MP.room;uiText('MULTIPLAYER',640,70,52);
  if(!r){
    uiBtn(60,160,380,90,'CREA COOP',()=>vrCreate('coop'),{prim:1,fs:36});uiBtn(460,160,380,90,'CREA 1V1',()=>vrCreate('duel'),{prim:1,fs:36});uiBtn(860,160,360,90,'IMPOSTAZIONI',()=>uiOpen('set'),{fs:28});
    uiText('Oppure entra con il codice:   '+(vrUI.code+'____').slice(0,4).split('').join(' '),640,272,44,'#ffd9a8');
    const ls='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    for(let i=0;i<26;i++){const col=i%9,row=(i/9)|0;uiBtn(80+col*124,350+row*76,112,66,ls[i],()=>{if(vrUI.code.length<4)vrUI.code+=ls[i];uiDraw();},{fs:34});}
    uiBtn(80+8*124,350+2*76,112,66,'⌫',()=>{vrUI.code=vrUI.code.slice(0,-1);uiDraw();},{fs:34});
    uiBtn(240,596,380,84,'UNISCITI',()=>mpGo({t:'join',code:vrUI.code,name:vrName()}),{prim:1,fs:36});uiBtn(660,596,380,84,'INDIETRO',()=>uiOpen('main'),{fs:34});
  }else{
    uiText('STANZA  '+r.code,640,120,64,'#ffb866');
    uiText((r.mode==='duel'?'1v1':'Cooperativo')+' · Durata '+(r.dur?r.dur+' min':'illimitata')+(r.mode==='duel'?'':' · '+FOES_L[r.foes||'both']+' · '+DIFF_L[r.diff||'normal']),640,205,28,'#e8e8e8');
    r.players.forEach((p,i)=>uiText((p.id===r.host?'★ ':'')+p.name+(p.id===MP.id?' (tu)':''),640,275+i*44,32));
    if(MP.id===r.host)uiBtn(340,520,600,96,'AVVIA PARTITA',()=>mpSend({t:'start'}),{prim:1,fs:42});else uiText('In attesa che il leader avvii…',640,545,34,'#ffd9a8');
    uiBtn(340,636,600,84,'ESCI DALLA STANZA',()=>{mpSend({t:'leave'});if(MP.ws){const w=MP.ws;MP.ws=null;w.close();}MP.room=null;MP.id=0;uiDraw();});
  }
  uiText($('mpmsg').textContent,640,742,26,'#ff9a8a');
}
function vrCreate(mode){mpGo({t:'create',name:vrName(),dur:+$('mpdur').value,mode,foes:$('mpfoes').value,diff:$('mpdiff').value});}
function uiToggleRow(y,label,get,set){uiText(label,90,y+16,34,'#e8e8e8','left');uiBtn(900,y,230,70,get()?'SÌ':'NO',()=>{set(!get());uiDraw();},{fs:36});}
function uiStepRow(y,label,txt,dec,inc){uiText(label,90,y+16,34,'#e8e8e8','left');uiBtn(640,y,90,70,'‹',dec,{fs:48});uiText(txt,885,y+16,36,'#ffd9a8');uiBtn(1040,y,90,70,'›',inc,{fs:48});}
function uiVol(d){$('vol').value=clamp(+$('vol').value+d,0,1);$('vol').dispatchEvent(new Event('input'));uiDraw();}
function uiSummary(y){uiText('Nemici: '+FOES_L[$('foes').value]+'   ·   Difficoltà: '+DIFF_L[$('diff').value]+'   ·   Durata: '+(+$('dur').value?$('dur').value+' min':'illimitata'),640,y,28,'#ffd9a8');}
function uiDraw(){
  const c=uiCx,S=vrUI.screen;vrUI.regs=[];c.clearRect(0,0,1280,800);
  c.fillStyle='rgba(5,9,13,.93)';c.fillRect(0,0,1280,800);c.strokeStyle='#ffb866';c.lineWidth=6;c.strokeRect(3,3,1274,794);
  if(S!=='main')uiText('ULTIMO PRESIDIO',640,26,34,'#ffb866');
  if(S==='main'){ // home: start leads to the settings of the mission, everything else is one click away
    uiText('SPARATUTTO IN PRIMA PERSONA',640,46,24,'#ffb866');uiText('ULTIMO PRESIDIO',640,86,92);
    uiBtn(340,240,600,104,'INIZIA MISSIONE',()=>uiOpen('prep'),{prim:1,fs:46});
    uiBtn(340,362,290,84,'MULTIPLAYER',()=>uiOpen('mp'),{fs:30});uiBtn(650,362,290,84,'IMPOSTAZIONI',()=>uiOpen('set'),{fs:30});
    uiBtn(340,464,290,84,'COMANDI',()=>uiOpen('keys'),{fs:30});uiBtn(650,464,290,84,'ESCI DALLA VR',()=>{if(VR.session)VR.session.end();},{fs:30});
    uiSummary(610);uiText('Volume '+Math.round(SET.vol*100)+'%   ·   Rotazione a scatti '+SET.snap+'°',640,660,24,'#9aa');
  }else if(S==='prep'){
    uiText('PRIMA DELLA MISSIONE',640,90,52);uiSelRow(190,'Nemici','foes');uiSelRow(290,'Difficoltà','diff');uiSelRow(390,'Durata','dur');
    uiText('Scegli come vuoi giocare, poi avvia.',640,490,26,'#aaa');
    uiBtn(240,560,440,104,'AVVIA MISSIONE',()=>{uiClose();startGame();},{prim:1,fs:42});uiBtn(720,560,320,104,'INDIETRO',()=>uiOpen('main'),{fs:34});
  }else if(S==='set'){
    uiText('IMPOSTAZIONI PARTITA',640,90,48);uiSelRow(190,'Nemici','foes');uiSelRow(290,'Difficoltà','diff');uiSelRow(390,'Durata','dur');
    uiBtn(340,500,600,84,'AUDIO, COMFORT E VIBRAZIONE',()=>uiOpen('set2'),{fs:30});
    uiText('Valgono per le partite da soli e per le stanze che crei.',640,610,24,'#aaa');uiBtn(440,670,400,84,'INDIETRO',()=>uiOpen('main'),{fs:34});
  }else if(S==='set2'){
    uiText('AUDIO, COMFORT E VIBRAZIONE',640,80,46);
    uiStepRow(180,'Volume',Math.round(SET.vol*100)+'%',()=>uiVol(-.1),()=>uiVol(.1));
    uiStepRow(270,'Rotazione a scatti',SET.snap+'°',()=>{SET.snap=Math.max(15,SET.snap-15);vrSave();uiDraw();},()=>{SET.snap=Math.min(60,SET.snap+15);vrSave();uiDraw();});
    uiToggleRow(360,'Vignettatura di comfort',()=>SET.vig,v=>{SET.vig=v;vrSave();});uiToggleRow(450,'Vibrazione dei controller',()=>SET.hapt,v=>{SET.hapt=v;vrSave();});
    uiBtn(440,610,400,90,'INDIETRO',()=>uiOpen(game.state==='menu'?'set':'pause'));
  }else if(S==='keys'){
    uiText('COMANDI VR',640,70,48);
    ['Stick sinistro: muoviti (spinto al massimo: corsa)','Stick destro ←/→: giri a scatti · ↑/↓: cambia arma','Grilletto destro: fuoco · lancio · coltello','Grip (una mano qualsiasi): mira / alza lo scudo','A: salta · B: ricarica · X: arma successiva','Grilletto sinistro: prendi / scambia arma a terra','Y: menu di pausa (abbandona, esci dalla VR)','Accovacciarsi: ti abbassi tu · niente scivolata','Il fucile e la pompa si impugnano con una mano sola'].forEach((s,i)=>uiText(s,640,150+i*52,30,'#e8e8e8'));
    uiBtn(440,650,400,90,'INDIETRO',()=>uiOpen(game.state==='menu'?'main':'pause'));
  }else if(S==='mp'){uiDrawMp();}
  else if(S==='pause'){
    uiText('PAUSA',640,80,64);uiBtn(340,180,600,100,'RIPRENDI',uiResume,{prim:1,fs:46});
    uiBtn(340,296,290,84,'IMPOSTAZIONI',()=>uiOpen('set2'),{fs:28});uiBtn(650,296,290,84,'COMANDI',()=>uiOpen('keys'),{fs:28});
    if(MP.on&&MP.room)uiText('Stanza '+MP.room.code,640,404,34,'#ffd9a8');
    uiBtn(340,480,600,84,'ABBANDONA PARTITA',()=>uiOpen('confirm'));uiBtn(340,580,600,84,'ESCI DALLA VR',()=>{if(VR.session)VR.session.end();});
  }else if(S==='confirm'){
    uiText('ABBANDONARE?',640,150,60);uiText(MP.on&&MP.host?'Sei il leader: la partita finisce per tutti.':MP.on?'Lascerai la squadra: gli altri continuano.':'Perderai i progressi di questa partita.',640,260,32,'#ffd9a8');
    uiBtn(240,420,360,100,'SÌ, ABBANDONA',()=>{quitToMenu();uiOpen('main');},{fs:38});uiBtn(680,420,360,100,'NO',()=>uiOpen('pause'),{prim:1});
  }else if(S==='end'){
    uiText($('deadh3').textContent.toUpperCase(),640,100,34,'#ffb866');uiText($('deadh1').textContent,640,150,60);
    $('deadtxt').innerHTML.split(/<br\s*\/?>/).slice(0,3).forEach((s,i)=>uiText(s.replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim(),640,290+i*50,32,'#e8e8e8'));
    uiBtn(340,520,600,96,'TORNA AL MENU',()=>{quitToMenu();uiOpen('main');},{prim:1,fs:42});uiBtn(340,636,600,84,'ESCI DALLA VR',()=>{if(VR.session)VR.session.end();});
  }
  uiTex.needsUpdate=true;
}
function uiOpen(screen){
  vrUI.screen=screen;vrUI.hover=-1;const was=vrUI.open;vrUI.open=true;uiMesh.visible=true;
  if(game.state==='menu'){rig.position.set(0,0,36);rig.rotation.set(0,0,0);uiMesh.position.set(0,1.5,34.1);uiMesh.rotation.set(0,0,0);} // menu: the panel is re-placed every time, also after leaving a match (the rig has just been moved)
  else if(!was){camera.getWorldPosition(_t1);camera.getWorldDirection(_d);_d.y=0;_d.normalize();uiMesh.position.set(_t1.x+_d.x*1.9,_t1.y-.08,_t1.z+_d.z*1.9);uiMesh.rotation.set(0,Math.atan2(-_d.x,-_d.z),0);}
  if(screen==='pause'&&(game.state==='playing'||game.state==='down')){VR.pausing=true;pauseGame();VR.pausing=false;}
  vrBack.visible=true;
  uiDraw();
}
function uiClose(){vrUI.open=false;uiMesh.visible=false;uiRay.visible=false;vrBack.visible=false;}
function uiResume(){uiClose();if(game.state==='paused')resumeGame();}
function vrUiUpdate(dt){
  const R=VR.ctl,L=vrC.find(c=>c.userData.hand==='left'&&c.userData.gp),gpR=R&&R.userData.gp,pv=VR.prevUI;
  const bR=i=>!!(gpR&&gpR.buttons[i]&&gpR.buttons[i].pressed),bL=i=>!!(L&&L.userData.gp.buttons[i]&&L.userData.gp.buttons[i].pressed);
  const yEdge=bL(5)&&!pv.y,tEdge=bR(0)&&!pv.t;pv.y=bL(5);pv.t=bR(0);
  if(game.state==='dead'&&!(vrUI.open&&vrUI.screen==='end'))uiOpen('end');
  if(yEdge){if(!vrUI.open&&(game.state==='playing'||game.state==='down'))uiOpen('pause');else if(vrUI.open&&vrUI.screen==='pause')uiResume();}
  if(!vrUI.open)return;
  vrBack.visible=true;camera.getWorldPosition(vrBack.position);vrBack.material.opacity=(game.state==='menu'||game.state==='dead')?1:.6;
  vrUI.t-=dt;if(vrUI.t<=0){vrUI.t=.5;uiDraw();} // lobby players, messages...
  let hv=-1;
  if(R){R.getWorldPosition(_t1);R.getWorldQuaternion(_vq);_d.set(0,0,-1).applyQuaternion(_vq);uiRC.set(_t1,_d);
    const h=uiRC.intersectObject(uiMesh,false)[0];let len=3;
    if(h){len=h.distance;const x=h.uv.x*1280,y=(1-h.uv.y)*800;hv=vrUI.regs.findIndex(g=>x>=g.x&&x<=g.x+g.w&&y>=g.y&&y<=g.y+g.h);}
    uiRay.visible=true;uiRay.position.copy(_t1).addScaledVector(_d,len/2);uiRay.scale.set(1,1,len);uiRay.lookAt(_t2.copy(_t1).addScaledVector(_d,len));}
  if(hv!==vrUI.hover){vrUI.hover=hv;uiDraw();}
  if(tEdge&&hv>=0){vrPulse(R,.5,30);vrUI.regs[hv].fn();}
}
$('vrbtn').onclick=$('vrbtn2').onclick=enterVR;
if(navigator.xr&&navigator.xr.isSessionSupported)navigator.xr.isSessionSupported('immersive-vr').then(ok=>{if(ok){show('vrbtn',true);show('vrbtn2',true);}}).catch(()=>{});

