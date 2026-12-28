/* ================================================================== GAME FLOW + HUD */
const game={state:'boot',wave:0,score:0,kills:0,queue:[],spawnT:0,between:0,dmgFx:0,dmgDirT:0,dmgAng:0,hitT:0,hitKill:false,best:0,bannerT:0,mode:'coop',map:'deposito',mission:null,ob:obNew(),over:null,myKills:0};
game.sel={mode:'coop',map:'deposito',mission:null}; // single player choice, set by the menus
try{game.best=+(localStorage.getItem('up_best')||0);}catch(e){}
function resetGame(){applyClass();player.maxHp=MOD.hp;game.over=null;game.ob=obNew();game.myKills=0;
  drones.slice().forEach(removeDrone);npcs.slice().forEach(removeSoldier);grenades.forEach(g=>scene.remove(g.m));grenades.length=0;bloods.forEach(m=>{m.visible=false;});bolts.forEach(b=>{b.on=false;b.m.visible=false;});pickups.forEach(p=>scene.remove(p.g));pickups.length=0;timers.length=0;
  barrelSpecs.forEach(sp=>{if(!sp.alive)spawnBarrel(sp);});restoreBreakables(true);restoreBunkers(true);
  Object.assign(player,{hp:player.maxHp,cloak:0,shield:0,armor:0,adrenT:0,adrK:0,shieldUp:false,rsHp:RS_MAX,rsT:3,rsBroken:false,slideT:0,slideCd:0,cPrev:false,lastHurt:9,invT:0,respawnT:0,yaw:0,pitch:0,alive:true,recP:0,recY:0,shake:0,dip:0,deadT:0,crouchT:0});{const sp=spawnAt(true);player.pos.set(sp[0],0,sp[1]);}player.vel.set(0,0,0);
  W.forEach(w=>{w.ammo=w.mag;w.reserve=w.res0===Infinity?Infinity:Math.min(w.resMax,Math.round(w.res0*MOD.ammo));w.reloading=false;w.cool=0;w.g.visible=false;});
  {const l=loadout();for(let i=0;i<4;i++)inv[i]=l[i]&&IDX[l[i]]!==undefined?IDX[l[i]]:-1;}curW=inv.find(i=>i>=0);switchTo=-1;switchT=0;W[curW].g.visible=true;hudWeapon();
  Object.assign(game,{duel:{},supT:10,deaths:0,wave:0,score:0,kills:0,queue:[],between:2.2,dmgFx:0,dmgDirT:0,hitT:0});
}
function show(id,on){$(id).classList.toggle('hidden',!on);}
function startGame(){if(VR.on)uiClose();
  initAudio();sens=+$('sens').value;applyQuality(VR.on?'vr':$('quality').value);
  // what to play: the room decides online, the menu (game.sel) when alone
  const o=MP.on?{mode:MP.room.mode,map:MP.room.map,mission:MP.room.mission}:game.sel;
  game.mode=MODES[o.mode]?o.mode:'coop';game.mission=o.mission||null;{const m=MODES[game.mode];if(m.mapFor)o.map=m.mapFor(game.mission);} // a mission brings its own map
  if(MAP.id!==o.map){restoreBunkers(true);loadMap(o.map);}
  resetGame();if(!isGuest()&&!MODES[game.mode].noCrates)placeMapWeapons();
  game.duration=((MP.on?(MP.room&&MP.room.dur)||0:+$('dur').value)||0)*60;game.timeLeft=game.duration;
  game.foes=MP.on?(MP.room&&MP.room.foes)||'both':$('foes').value;game.diff=MP.on?(MP.room&&MP.room.diff)||'normal':$('diff').value;
  try{for(const id of ['dur','foes','diff','quality'])localStorage.setItem('up_'+id,$(id).value);}catch(_){}
  if(!isGuest())MODES[game.mode].start();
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
  if(isGuest())mpToHost(['dn']);else{const m=MODES[game.mode];if(m.onDeath)m.onDeath(me());}
  if(duel()){const k=player.lastAtk&&time-player.lastAtk.t<4?player.lastAtk.id:0;player.lastAtk=null;if(isGuest())mpToHost(['kl',k,MP.id]);else duelKill(k,MP.id);}
}
$('start').onclick=()=>startGame();$('retry').onclick=()=>{if(MP.on)location.reload();else startGame();};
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
const SET={ads:.55,fov:75,vol:.85,invy:false,xhair:true,fps:false,snap:30,vig:true,hapt:true,turn:false,tspd:90,lefty:false,seat:false,vrH:0};
function vrSave(){try{localStorage.setItem('up_vr',JSON.stringify({snap:SET.snap,vig:SET.vig,hapt:SET.hapt,turn:SET.turn,tspd:SET.tspd,lefty:SET.lefty,seat:SET.seat,vrH:SET.vrH}));}catch(_){}}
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
    if(!e.repeat){if(KB.reload.includes(e.code))startReload(W[curW]);if(KB.take.includes(e.code))takeWeapon();if(KB.skill.includes(e.code))useSkill();if(KB.gren.includes(e.code))quickGrenade();['w1','w2','w3','w4'].forEach((a,i)=>{if(KB[a].includes(e.code))switchWeapon(i);});}}
  keys[e.code]=true;if(e.code==='ShiftRight')keys.ShiftLeft=true;});
addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='ShiftRight')keys.ShiftLeft=false;});
addEventListener('mousemove',e=>{if(game.state!=='playing')return;if(!NOLOCK&&document.pointerLockElement!==canvas)return;
  const k=.0022*sens*(1-adsT*(1-SET.ads))*zoomK();player.yaw-=e.movementX*k;player.pitch=clamp(player.pitch-e.movementY*k*(SET.invy?-1:1),-1.5,1.5);mouse.dx+=e.movementX;mouse.dy+=e.movementY;});
canvas.addEventListener('mousedown',e=>{if(game.state!=='playing')return;if(!NOLOCK&&document.pointerLockElement!==canvas){lock();return;}
  if(e.button===0){mouse.l=true;mouse.buf=.18;}if(e.button===2)mouse.r=true;});
addEventListener('mouseup',e=>{if(e.button===0)mouse.l=false;if(e.button===2)mouse.r=false;});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('wheel',e=>{if(game.state==='playing'){const cs=inv.indexOf(curW),d=e.deltaY>0?1:3;for(let k=1;k<=4;k++){const s=(cs+d*k)%4;if(inv[s]>=0){switchWeapon(s);break;}}}},{passive:true});

