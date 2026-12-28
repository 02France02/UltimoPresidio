/* ================================================================== GAME FLOW + HUD */
const game={state:'boot',wave:0,score:0,kills:0,queue:[],spawnT:0,between:0,dmgFx:0,dmgDirT:0,dmgAng:0,hitT:0,hitKill:false,best:0,bannerT:0};
try{game.best=+(localStorage.getItem('up_best')||0);}catch(e){}
const hudCache={};function setTxt(id,v){if(hudCache[id]!==v){hudCache[id]=v;$(id).textContent=v;}}
function feed(t){const d=document.createElement('div');d.textContent=t;$('feed').prepend(d);setTimeout(()=>d.remove(),2300);}
function banner(h,p,dur=2.6){mpEv(['ban',h,p||'']);$('bh').textContent=h;$('bp').textContent=p||'';$('banner').style.opacity=1;game.bannerT=dur;}
const fmtT=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
function slotLabel(i){return inv[i]>=0?W[inv[i]].short:'—';}
function updateSlotLabels(){document.querySelectorAll('#slots span').forEach((s,i)=>{s.textContent=keyName(KB['w'+(i+1)][0])+' '+slotLabel(i);});}
function hudWeapon(){
  const slot=inv.indexOf(curW);setTxt('wname',W[curW].name);
  document.querySelectorAll('#slots span').forEach((s,i)=>s.classList.toggle('on',i===slot));
  document.querySelectorAll('.wb').forEach(b=>{const i=+b.dataset.w;b.classList.toggle('on',i===slot);b.classList.toggle('off',inv[i]<0);});
  $('tb_aim').textContent=W[curW].shield?'Scudo':'Mira';updateSlotLabels();
}
function startWave(n){
  game.wave=n;if(MP.host)reviveAll();const q=[];
  const dr=game.foes!=='soldiers',so=game.foes!=='drones',k=dm().n; // which enemies take part and how many
  if(dr){for(let i=0;i<Math.round((3+n)*k);i++)q.push('scout');
    if(n>=2)for(let i=0;i<Math.floor(n*1.1*k);i++)q.push('seeker');
    if(n>=3)for(let i=0;i<Math.floor((n-1)/2*k);i++)q.push('heavy');}
  if(so)for(let i=0;i<Math.min(10,Math.ceil((dr?n*.8:n*1.4+1)*k));i++)q.push('soldier');
  for(let i=q.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[q[i],q[j]]=[q[j],q[i]];}
  game.queue=q;game.spawnT=.5;banner('ONDATA '+n,q.length+' ostili in avvicinamento');
}
function updateWaves(dt){
  if(game.between>0){game.between-=dt;if(game.between<=0)startWave(game.wave+1);return;}
  const alive=drones.filter(d=>d.alive).length+npcs.filter(n=>n.alive).length;
  if(game.queue.length&&alive<11){game.spawnT-=dt;if(game.spawnT<=0){game.spawnT=rand(.6,1.4);const k=game.queue.pop();if(k==='soldier')spawnSoldier();else spawnDrone(k);}}
  if(!game.queue.length&&drones.length===0&&!npcs.some(n=>n.alive)){
    game.between=6;game.score+=game.wave*150;player.hp=Math.min(100,player.hp+20);mpEv(['wd']);
    for(const w of ownedW())if(w.reserve<w.resMax)w.reserve=Math.min(w.resMax,w.reserve+w.mag);
    restoreBunkers();restoreBreakables();const arm=supplyDrop();
    banner('ONDATA COMPLETATA','Bonus +'+game.wave*150+' · rifornimenti nei bunker'+(arm?' · ARMATURA disponibile':''));
    barrelSpecs.forEach(sp=>{if(!sp.alive&&!anyIn(q=>Math.hypot(sp.x-q.x,sp.z-q.z)<=6))spawnBarrel(sp);});
  }
}
const rctx=$('radar').getContext('2d');
function drawRadar(){
  const c=rctx,R0=70;c.clearRect(0,0,150,150);c.save();c.translate(75,75);
  c.beginPath();c.arc(0,0,R0,0,6.283);c.fillStyle='rgba(8,12,10,.5)';c.fill();c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=1.5;c.stroke();
  c.beginPath();c.arc(0,0,R0/2,0,6.283);c.strokeStyle='rgba(255,255,255,.12)';c.stroke();
  const sy=Math.sin(player.yaw),cy=Math.cos(player.yaw),sc=R0/55;
  const plot=(x,z,col,s,sq)=>{const tx=x-player.pos.x,tz=z-player.pos.z;let lx=(tx*cy-tz*sy)*sc,ly=(-tx*sy-tz*cy)*sc;const l=Math.hypot(lx,ly);if(l>R0-4){lx*=(R0-4)/l;ly*=(R0-4)/l;}
    c.beginPath();if(sq)c.rect(lx-s,-ly-s,2*s,2*s);else c.arc(lx,-ly,s,0,6.283);c.fillStyle=col;c.fill();};
  for(const b of bunkers)plot(b.x,b.z,'rgba(170,190,180,.45)',4,true);
  for(const p of pickups)plot(p.g.position.x,p.g.position.z,PKC[p.kind],p.kind==='armor'?4:2.5);
  for(const d of drones)if(d.alive)plot(d.obj.position.x,d.obj.position.z,d.type==='seeker'?'#ff2a2a':'#ff7a3a',d.type==='heavy'?5:3.2);
  for(const n of npcs)if(n.alive)plot(n.obj.position.x,n.obj.position.z,'#ff3030',3.4);
  if(!duel())for(const r of MP.remotes.values())plot(r.pos.x,r.pos.z,r.alive?'#5ac8ff':'#456',3.8); // no radar for the opponent in a duel
  c.beginPath();c.moveTo(0,-6);c.lineTo(4.5,5);c.lineTo(-4.5,5);c.closePath();c.fillStyle='#fff';c.fill();c.restore();
}
const hintKey=a=>VR.on?{reload:'B',take:'il grilletto sinistro'}[a]:TOUCH?{reload:'RIC.',take:'PRENDI'}[a]:keyName(KB[a][0]||KB[a][1]); // button names of the device in use (headset / phone / keyboard)
function updateHud(dt){
  const w=W[curW];
  setTxt('wave',game.wave||1);setTxt('left',isGuest()?(game.left||0):drones.filter(d=>d.alive).length+npcs.filter(n=>n.alive).length+game.queue.length);setTxt('score',game.score);setTxt('tleft',game.duration?fmtT(game.timeLeft):'∞');
  if(duel()){const my=game.duel[MP.id]||0,opp=Object.keys(game.duel).reduce((a,k)=>a+(+k!==MP.id?game.duel[k]:0),0);setTxt('lw','Tu');setTxt('wave',my);setTxt('ll','Avversario');setTxt('left',opp);setTxt('ls','Cadute');setTxt('score',game.deaths||0);}
  else{setTxt('lw','Ondata');setTxt('ll','Ostili');setTxt('ls','Punti');}
  setTxt('hpnum',Math.ceil(player.hp));$('hpfill').style.width=player.hp+'%';$('hpfill').style.background=player.hp<30?'#ff4a3a':'#e9efe6';
  setTxt('shnum',Math.ceil(player.shield));$('shfill').style.width=player.shield/shieldMax()*100+'%';
  setTxt('armor',player.armor?ARM_NAME[player.armor]+' · −'+Math.round(ARM[player.armor]*100)+'% danni':'');
  $('adrow').classList.toggle('hidden',!(player.adrenT>0));$('adfill').style.width=player.adrenT/ADR_T*100+'%';
  const rp=player.rsHp/RS_MAX*100;setTxt('rsnum',Math.round(rp)+'%');$('rsfill').style.width=rp+'%';$('rsfill').style.background=player.rsBroken?'#ff4a3a':(player.rsT<3?'#ffb040':'#b8c4d0');$('rsrow').classList.toggle('hidden',!hasShield());
  const mel=!!w.melee;setTxt('ain',mel?'—':w.ammo);setTxt('ares',mel?'':'/ '+(w.reserve===Infinity?'∞':w.reserve));$('ain').style.color=(!mel&&w.ammo<=w.mag*.25)?'#ff6a5a':'#fff';
  const press=VR.on||!TOUCH?'Premi ':'Tocca ',swm=game.swapId?press+hintKey('take')+' per prendere '+game.swapName+' al posto di '+w.short:'';
  setTxt('hint',swm||(mel?'':w.reloading?'Ricarica in corso…':(w.ammo===0&&w.reserve<=0)?'Munizioni esaurite — cambia arma':(w.ammo<=w.mag*.2?press+hintKey('reload')+' per ricaricare':'')));
  $('tb_take').classList.toggle('hidden',!(game.swapId||TEDIT));
  const cr=$('cross');cr.style.setProperty('--g',(5+curSpread*520)+'px');cr.style.opacity=clamp(1-adsT*(w.shield?0:2.2),0,1)*(1-sprintT*.6);
  game.hitT=Math.max(0,game.hitT-dt*4);$('hit').style.opacity=game.hitT;$('hitp').setAttribute('stroke',game.hitKill?'#ff4030':'#fff');
  game.dmgDirT=Math.max(0,game.dmgDirT-dt*.9);const dd=$('dmgdir');dd.style.opacity=game.dmgDirT;dd.style.transform='rotate('+game.dmgAng+'rad)';
  if(game.bannerT>0){game.bannerT-=dt;if(game.bannerT<=0)$('banner').style.opacity=0;}
  drawRadar();
  if(SET.fps)setTxt('fpsb',Math.round(fpsA)+' FPS');
}
function resetGame(){
  drones.slice().forEach(removeDrone);npcs.slice().forEach(removeSoldier);grenades.forEach(g=>scene.remove(g.m));grenades.length=0;bloods.forEach(m=>{m.visible=false;});bolts.forEach(b=>{b.on=false;b.m.visible=false;});pickups.forEach(p=>scene.remove(p.g));pickups.length=0;timers.length=0;
  barrelSpecs.forEach(sp=>{if(!sp.alive)spawnBarrel(sp);});restoreBreakables(true);restoreBunkers(true);
  Object.assign(player,{hp:100,shield:0,armor:0,adrenT:0,adrK:0,shieldUp:false,rsHp:RS_MAX,rsT:3,rsBroken:false,slideT:0,slideCd:0,cPrev:false,lastHurt:9,invT:0,respawnT:0,yaw:0,pitch:0,alive:true,recP:0,recY:0,shake:0,dip:0,deadT:0,crouchT:0});{const sp=spawnAt(true);player.pos.set(sp[0],0,sp[1]);}player.vel.set(0,0,0);
  W.forEach(w=>{w.ammo=w.mag;w.reserve=w.res0;w.reloading=false;w.cool=0;w.g.visible=false;});curW=0;switchTo=-1;switchT=0;inv[0]=0;inv[1]=1;inv[2]=2;inv[3]=-1;W[0].g.visible=true;hudWeapon();
  Object.assign(game,{duel:{},supT:10,deaths:0,wave:0,score:0,kills:0,queue:[],between:2.2,dmgFx:0,dmgDirT:0,hitT:0});
}
function show(id,on){$(id).classList.toggle('hidden',!on);}
function startGame(){if(VR.on)uiClose();
  initAudio();sens=+$('sens').value;applyQuality($('quality').value);resetGame();if(!isGuest())placeMapWeapons();
  game.duration=((MP.on?(MP.room&&MP.room.dur)||0:+$('dur').value)||0)*60;game.timeLeft=game.duration;
  game.foes=MP.on?(MP.room&&MP.room.foes)||'both':$('foes').value;game.diff=MP.on?(MP.room&&MP.room.diff)||'normal':$('diff').value;
  try{for(const id of ['dur','foes','diff','quality'])localStorage.setItem('up_'+id,$(id).value);}catch(_){}
  if(duel())banner('1V1','Vince chi fa più eliminazioni allo scadere del tempo',3);
  show('menu',false);show('dead',false);show('pause',false);show('hud',true);vm.visible=true;game.state='playing';lock();
  if(TOUCH)try{const de=document.documentElement,r=de.requestFullscreen&&de.requestFullscreen({navigationUI:'hide'});if(r)r.then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})).catch(()=>{});}catch(e){}
}
function lock(){if(NOLOCK)return;try{const p=canvas.requestPointerLock();if(p&&p.catch)p.catch(()=>{});}catch(e){}}
const fsActive=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
async function toggleFullscreen(){
  const de=document.documentElement,rq=de.requestFullscreen||de.webkitRequestFullscreen;
  try{
    if(fsActive())await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
    else if(rq){await rq.call(de,{navigationUI:'hide'});try{await screen.orientation.lock('landscape');}catch(_){}}
    else alert("Questo browser non permette lo schermo intero dalla pagina. Su iPhone: Condividi → Aggiungi alla schermata Home, poi apri il gioco da lì.");
  }catch(e){alert('Schermo intero non disponibile: '+e.message);}
}
const fsLabel=()=>{for(const id of ['fsbtn','fsbtn2'])$(id).textContent=fsActive()?'Esci da schermo intero':'Schermo intero';};
document.addEventListener('fullscreenchange',fsLabel);document.addEventListener('webkitfullscreenchange',fsLabel);
$('fsbtn').onclick=$('fsbtn2').onclick=toggleFullscreen;
function pauseGame(){if(VR.on&&!VR.pausing)return; // blur/visibility events fire when a VR session starts
  if(game.state!=='playing'&&game.state!=='down')return;game.prev=game.state;game.state='paused';show('pause',true);show('addplayer',MP.on);mouse.l=mouse.r=false;for(const k in keys)keys[k]=false;}
function resumeGame(){if(game.state!=='paused')return;game.state=game.prev||'playing';show('pause',false);if(AC)AC.resume();}
function die(){ // you drop, the world goes on, and you are back 2 seconds later
  player.alive=false;game.state='down';mouse.l=mouse.r=false;vm.visible=false;player.deadT=0;player.respawnT=2;
  if(game.score>game.best){game.best=game.score;try{localStorage.setItem('up_best',game.best);}catch(e){}}
  game.deaths=(game.deaths||0)+1;banner('SEI CADUTO','Rientri tra 2 secondi',2);
  if(isGuest())mpToHost(['dn']);
  if(duel()){const k=player.lastAtk&&time-player.lastAtk.t<4?player.lastAtk.id:0;player.lastAtk=null;if(isGuest())mpToHost(['kl',k,MP.id]);else duelKill(k,MP.id);}
}
$('start').onclick=startGame;$('retry').onclick=()=>{if(MP.on)location.reload();else startGame();};
$('resume').onclick=()=>{if(NOLOCK)resumeGame();else lock();};
document.addEventListener('pointerlockchange',()=>{if(NOLOCK)return;if(document.pointerLockElement===canvas)resumeGame();else pauseGame();});
addEventListener('blur',()=>{if(!NOLOCK)pauseGame();});
let capture=null;
function saveKeys(){try{localStorage.setItem('up_keys',JSON.stringify(KB));}catch(e){}}
function keyName(c){if(!c)return '—';let m;if((m=/^Key(.)$/.exec(c)))return m[1];if((m=/^Digit(\d)$/.exec(c)))return m[1];
  return ({Space:'Spazio',ShiftLeft:'Shift',ShiftRight:'Shift',ControlLeft:'Ctrl',ControlRight:'Ctrl',AltLeft:'Alt',AltRight:'Alt',Tab:'Tab',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',CapsLock:'Bloc Maiusc'})[c]||c.replace(/^Numpad/,'Num ');}
function renderKeys(){
  const box=$('kbody');box.textContent='';
  for(const [a,label] of ACTIONS){const r=document.createElement('div');r.className='kr';const s=document.createElement('span');s.textContent=label;r.append(s);
    for(let i=0;i<2;i++){const b=document.createElement('button'),w=capture&&capture.a===a&&capture.i===i;b.className='kb'+(w?' wait':'');b.textContent=w?'Premi un tasto…':keyName(KB[a][i]);
      b.onclick=()=>{capture={a,i};renderKeys();};r.append(b);}
    box.append(r);}
}
function renderHelp(){
  const n=a=>KB[a].filter(Boolean).map(keyName).join(' / ')||'—',box=$('keyhelp');box.textContent='';
  const row=(b,s)=>{const x=document.createElement('b');x.textContent=b;const y=document.createElement('span');y.textContent=s;box.append(x,y);};
  if(TOUCH){
    row('Joystick','Trascina a sinistra · spingi al massimo per correre');
    row('Schermo','Trascina a destra per guardare · puoi guardare anche tenendo premuto Fuoco o Mira e trascinando lo stesso dito');
    row('Tasti','Fuoco · Mira o scudo · Salto · Giù · Ricarica · Prendi · slot 1-4');
    row('Scivolata','Corri col joystick e tocca Giù');
    row('Prendi / scambia',"Con gli slot pieni il tasto Prendi compare vicino a un'arma a terra e sostituisce quella che hai in mano");
  }else{
    row(['forward','left','back','right'].map(n).join('  '),'Movimento');
    row('Mouse','Mira · clic sinistro: fuoco / lancio / coltellata · clic destro: mira di precisione / alza lo scudo');
    row(n('sprint')+' · '+n('jump')+' · '+n('crouch'),'Corsa · salto · accovacciati');
    row('Scivolata',n('sprint')+' poi '+n('crouch')+' mentre corri');
    row(n('reload'),'Ricarica');
    row(['w1','w2','w3','w4'].map(n).join('  '),'Cambio slot (anche rotellina)');
    row('Prendi / scambia',n('take')+": con gli slot pieni sostituisce l'arma che hai in mano con quella a terra (la tua resta lì)");
    row('Esc','Pausa');
  }
  row('1v1','Modalità duello (si sceglie alla creazione della partita online): niente droni né soldati, vince chi fa più eliminazioni allo scadere del tempo · rientri dopo 2 s lontano dall\'avversario che non vedi sul radar');
  row('Impostazioni','Dal menu o dalla pausa: sensibilità (anche in mira), campo visivo, volume, inverti asse verticale, mirino, FPS e qualità grafica; si applicano subito e restano salvate');
  row('Nemici e difficoltà','Da Impostazioni (da soli) o alla creazione della partita online: solo droni, solo soldati o entrambi; difficoltà facile, normale o difficile');
  row('Durata','La partita ha un tempo scelto alla creazione (5-30 minuti o illimitata): allo scadere finisce per tutti e vedi il riepilogo');
  row('Salute','Si rigenera piano piano dopo 2 secondi senza essere colpito · se cadi rientri dopo 2 secondi con 2 secondi di protezione');
  row('Bonus a terra','Medikit · Scudo · Adrenalina · Armatura (più protezione e scudo)');
  row('Equipaggiamento','Fino a 4 armi: fucile, pistola e coltello + una trovata (pompa, scudo o granate nei bunker o lasciate dai nemici)');
  row('Bunker','Ti ripari dentro · le esplosioni interne staccano i muri e alla 3ª crolla');
  row('Scudo balistico',(TOUCH?'Pulsante Mira/Scudo':'Clic destro')+': copre quasi tutto il corpo davanti (piedi scoperti) · altrimenti sta sulla schiena · barra grigia = integrità, si rigenera dopo 3 s senza colpi');
  row('VR (Meta Quest)','Apri il gioco nel browser del Quest e premi Entra in VR: il menu è nel visore · stick sinistro: muovi (a fondo = corsa) · stick destro: gira a scatti, su/giù cambia slot · grilletto destro: fuoco · grip: mira o scudo · A salta · B ricarica · X arma successiva · grilletto sinistro: prendi/scambia · Y pausa · ti abbassi davvero con il corpo');
  updateSlotLabels();
}
$('openkeys').onclick=$('openkeys2').onclick=()=>{capture=null;renderKeys();show('legm',false);show('keysm',true);};
$('legbtn').onclick=$('legbtn2').onclick=()=>{show('keysm',false);show('legm',true);};$('legclose').onclick=()=>show('legm',false);
const SET={ads:.55,fov:75,vol:.85,invy:false,xhair:true,fps:false,snap:30,vig:true,hapt:true};
function vrSave(){try{localStorage.setItem('up_vr',JSON.stringify({snap:SET.snap,vig:SET.vig,hapt:SET.hapt}));}catch(_){}}
try{Object.assign(SET,JSON.parse(localStorage.getItem('up_vr')||'{}'));}catch(_){} // VR: snap-turn angle, comfort vignette, vibration // in-game settings, live and remembered
const SET_IDS=['sens','adssens','fovs','vol','invy','xhair','showfps'];
function applySettings(){
  sens=+$('sens').value;SET.ads=+$('adssens').value;SET.fov=+$('fovs').value;SET.vol=+$('vol').value;SET.invy=$('invy').checked;SET.xhair=$('xhair').checked;SET.fps=$('showfps').checked;
  if(masterG)masterG.gain.value=SET.vol;$('cross').style.display=SET.xhair?'':'none';$('fpsb').classList.toggle('hidden',!SET.fps);
}
for(const id of SET_IDS)$(id).addEventListener('input',()=>{applySettings();try{const o={};for(const k of SET_IDS)o[k]=$(k).type==='checkbox'?$(k).checked:$(k).value;localStorage.setItem('up_set',JSON.stringify(o));}catch(_){}});
$('setbtn').onclick=$('setbtn2').onclick=()=>{show('setmatch',game.state==='menu');show('setm',true);}; // from the pause menu only the in-game settings show
$('setclose').onclick=()=>{show('setm',false);$('mpdur').value=$('dur').value;$('mpfoes').value=$('foes').value;$('mpdiff').value=$('diff').value;};
$('quality').onchange=()=>applyQuality($('quality').value);
for(const id of ['foes','diff','dur','quality'])$(id).addEventListener('change',()=>{try{localStorage.setItem('up_'+id,$(id).value);}catch(_){}}); // settings are remembered as soon as they change
$('kclose').onclick=()=>{capture=null;show('keysm',false);};
$('kreset').onclick=()=>{for(const a in KB_DEF)KB[a]=KB_DEF[a].slice();capture=null;saveKeys();renderKeys();renderHelp();};
addEventListener('keydown',e=>{
  if(capture){e.preventDefault();if(e.repeat)return;const {a,i}=capture;capture=null;
    if(e.code==='Backspace'||e.code==='Delete')KB[a][i]='';
    else if(e.code!=='Escape'){for(const x in KB)KB[x]=KB[x].map(c=>c===e.code?'':c);KB[a][i]=e.code;}
    saveKeys();renderKeys();renderHelp();return;}
  if(game.state==='playing'){if(Object.values(KB).some(l=>l.includes(e.code))||['Tab','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();
    if(!e.repeat){if(KB.reload.includes(e.code))startReload(W[curW]);if(KB.take.includes(e.code))takeWeapon();['w1','w2','w3','w4'].forEach((a,i)=>{if(KB[a].includes(e.code))switchWeapon(i);});}}
  keys[e.code]=true;if(e.code==='ShiftRight')keys.ShiftLeft=true;});
addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='ShiftRight')keys.ShiftLeft=false;});
addEventListener('mousemove',e=>{if(game.state!=='playing')return;if(!NOLOCK&&document.pointerLockElement!==canvas)return;
  const k=.0022*sens*(1-adsT*(1-SET.ads));player.yaw-=e.movementX*k;player.pitch=clamp(player.pitch-e.movementY*k*(SET.invy?-1:1),-1.5,1.5);mouse.dx+=e.movementX;mouse.dy+=e.movementY;});
canvas.addEventListener('mousedown',e=>{if(game.state!=='playing')return;if(!NOLOCK&&document.pointerLockElement!==canvas){lock();return;}
  if(e.button===0){mouse.l=true;mouse.buf=.18;}if(e.button===2)mouse.r=true;});
addEventListener('mouseup',e=>{if(e.button===0)mouse.l=false;if(e.button===2)mouse.r=false;});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('wheel',e=>{if(game.state==='playing'){const cs=inv.indexOf(curW),d=e.deltaY>0?1:3;for(let k=1;k<=4;k++){const s=(cs+d*k)%4;if(inv[s]>=0){switchWeapon(s);break;}}}},{passive:true});

