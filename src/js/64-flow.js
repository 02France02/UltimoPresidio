/* ================================================================== GAME FLOW + HUD */
const game={state:'boot',wave:0,score:0,kills:0,queue:[],spawnT:0,between:0,dmgFx:0,dmgDirT:0,dmgAng:0,hitT:0,hitKill:false,best:0,bannerT:0,mode:'coop',map:'deposito',mission:null,ob:obNew(),over:null,myKills:0};
game.sel={mode:'coop',map:'deposito',mission:null}; // single player choice, set by the menus and remembered
try{const s=JSON.parse(localStorage.getItem('up_sel')||'null');if(s)for(const k of ['mode','map','mission'])if(typeof s[k]==='string')game.sel[k]=s[k];}catch(e){}
try{game.best=+(localStorage.getItem('up_best')||0);}catch(e){}
function resetGame(){TC.lost=false;applyClass();$('kf').textContent=$('feed').textContent='';player.maxHp=MOD.hp;game.over=null;game.ob=obNew();game.myKills=0;
  drones.slice().forEach(removeDrone);npcs.slice().forEach(removeSoldier);grenades.forEach(g=>scene.remove(g.m));grenades.length=0;clearFoeFx();bloods.forEach(m=>{m.visible=false;});bolts.forEach(b=>{b.on=false;b.m.visible=false;});pickups.forEach(p=>scene.remove(p.g));pickups.length=0;timers.length=0;
  barrelSpecs.forEach(sp=>{if(!sp.alive)spawnBarrel(sp);});restoreBreakables(true);restoreBunkers(true);
  Object.assign(player,{hp:player.maxHp,cloak:0,shield:MOD.sh,armor:0,adrenT:0,adrK:0,shieldUp:false,rsHp:RS_MAX,rsT:3,rsBroken:false,slideT:0,slideCd:0,cPrev:false,vault:null,roll:0,lastHurt:9,invT:0,respawnT:0,yaw:0,pitch:0,alive:true,recP:0,recY:0,shake:0,dip:0,deadT:0,crouchT:0});{const sp=spawnAt(true);player.pos.set(sp[0],0,sp[1]);}player.vel.set(0,0,0);
  W.forEach(w=>{w.ammo=w.mag;w.reserve=w.res0===Infinity?Infinity:Math.min(w.resMax,Math.round(w.res0*MOD.ammo));w.reloading=false;w.cool=0;w.g.visible=false;});
  {const l=loadout();for(let i=0;i<4;i++)inv[i]=l[i]&&IDX[l[i]]!==undefined?IDX[l[i]]:-1;}for(const i of inv)if(i>=0)SND.prep(W[i]);curW=inv.find(i=>i>=0);switchTo=-1;switchT=0;W[curW].g.visible=true;hudWeapon();
  Object.assign(game,{duel:{},supT:10,deaths:0,wave:0,score:0,kills:0,queue:[],between:2.2,dmgFx:0,dmgDirT:0,hitT:0,medals:[],xpM:0,crM:0,ups:[],end:null,t0:time,lv0:PROF.lvl});
}
// Shows the loading sign, lets the browser paint it, then does the heavy work
function busy(txt,fn){$('loadt').textContent=txt;show('loading',true);setTimeout(()=>{try{fn();}finally{show('loading',false);}},60);}
function playNow(){const m=MODES[game.sel.mode],id=m&&m.mapFor?m.mapFor(game.sel.mission):game.sel.map;if(MAP.id===id&&AC)startGame();else busy(MAP.id===id?'Preparo la partita':'Carico la mappa',startGame);}
function show(id,on){$(id).classList.toggle('hidden',!on);}
function startGame(){if(VR.on)uiClose();
  initAudio();sens=+$('sens').value;
  // what to play: the room decides online, the menu (game.sel) when alone
  const o=MP.on?{mode:MP.room.mode,map:MP.room.map,mission:MP.room.mission}:game.sel;menuLeave();
  game.mode=MODES[o.mode]?o.mode:'coop';game.mission=o.mission||null;{const m=MODES[game.mode];if(m.mapFor)o.map=m.mapFor(game.mission);} // a mission brings its own map
  if(MAP.id!==o.map){restoreBunkers(true);loadMap(o.map);}applyQuality(VR.on?'vr':$('quality').value);warm();
  resetGame();if(VR.on)vrFace(player.yaw);if(!isGuest()&&!MODES[game.mode].noCrates)placeMapWeapons();
  game.duration=(MODES[game.mode].noTime?0:(MP.on?(MP.room&&MP.room.dur)||0:+$('dur').value)||0)*60;game.timeLeft=game.duration;
  game.foes=MP.on?(MP.room&&MP.room.foes)||'both':$('foes').value;game.diff=MP.on?(MP.room&&MP.room.diff)||'normal':$('diff').value;
  try{for(const id of ['dur','foes','diff','quality'])localStorage.setItem('up_'+id,$(id).value);if(!MP.on)localStorage.setItem('up_sel',JSON.stringify(game.sel));}catch(_){}
  if(!isGuest())MODES[game.mode].start();
  show('menu',false);show('dead',false);show('pause',false);show('hud',true);vm.visible=true;game.state='playing';lock();
  if(TOUCH)try{const de=document.documentElement,r=de.requestFullscreen&&de.requestFullscreen({navigationUI:'hide'});if(r)r.then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})).catch(()=>{});}catch(e){}
}
function lock(n=9){if(NOLOCK)return;const again=()=>{if(n>0&&['playing','down','paused'].includes(game.state))setTimeout(()=>lock(n-1),200);}; // after Esc the browser refuses for about a second: ask again
  try{const p=canvas.requestPointerLock();if(p&&p.catch)p.catch(again);}catch(e){again();}}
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
$('fsbtn').onclick=$('fsbtn2').onclick=$('rotfs').onclick=toggleFullscreen;
if(!document.fullscreenEnabled&&!document.webkitFullscreenEnabled)show('rotfs',false); // iPhone: not possible from the page
function pauseGame(){if(VR.on&&!VR.pausing)return; // blur/visibility events fire when a VR session starts
  if(game.state!=='playing'&&game.state!=='down')return;game.prev=game.state;game.state='paused';pauseInfo();show('pause',true);show('addplayer',MP.on);mouse.l=mouse.r=false;for(const k in keys)keys[k]=false;if(document.pointerLockElement)document.exitPointerLock();}
function resumeGame(){if(game.state!=='paused')return;game.state=game.prev||'playing';show('pause',false);if(AC)AC.resume();}
function die(){ // you drop, the world goes on, and you are back 2 seconds later
  profDeath();player.alive=false;player.vault=null;game.state='down';mouse.l=mouse.r=false;vm.visible=false;player.deadT=0;player.respawnT=2;
  if(game.score>game.best){game.best=game.score;try{localStorage.setItem('up_best',game.best);}catch(e){}}
  game.deaths=(game.deaths||0)+1;banner('SEI CADUTO','Rientri tra 2 secondi',2);
  if(isGuest())mpToHost(['dn']);else{const m=MODES[game.mode];if(m.onDeath)m.onDeath(me());}
  if(duel()){const k=player.lastAtk&&time-player.lastAtk.t<4?player.lastAtk.id:0;player.lastAtk=null;if(isGuest())mpToHost(['kl',k,MP.id]);else duelKill(k,MP.id);}
}
$('start').onclick=$('retry').onclick=playNow;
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
// The guide is written from the registries: whatever a file adds (weapon, enemy, mode, class) shows up here
const TIPS={fante:'Fuciliere: cerca la distanza media',assalto:'Pompa in mano, ti carica: fermalo da lontano',cecchino:'Il laser rosso avvisa: spostati prima del colpo',granatiere:'Lancia granate: non restare fermo dietro un riparo',scudato:'Scudo davanti: aggiralo o usa esplosivi',
  corazzato:'Minigun e piastre: mira alla testa quando ricarica',segugio:'Robot veloce, attacca da vicino',torretta:'Fissa: colpiscila di lato o con esplosivi',titano:'Boss a terra: colpisci i punti che brillano',
  scout:'Leggero e veloce',heavy:'Cannoniera corazzata, raffiche lunghe',seeker:'Si lancia su di te ed esplode: abbattilo prima',bomber:'Sgancia bombe dall’alto: esci dalla sua rotta',falcone:'Boss in volo: usa i ripari e colpiscilo quando vira'};
function renderHelp(){
  const n=a=>KB[a].filter(Boolean).map(keyName).join(' / ')||'—',box=$('keyhelp'),[jd,ld]=SET.lefty?['destra','sinistra']:['sinistra','destra'];let h='';$('tside').textContent='A '+jd+' il joystick (in avanti fino in fondo si corre), a '+ld+' trascini per guardare.';
  const sec=(t,rows)=>{h+='<section><h4>'+t+'</h4><dl>'+rows.map(([a,b])=>'<div><dt>'+esc(a)+'</dt><dd>'+esc(b)+'</dd></div>').join('')+'</dl></section>';};
  sec('Comandi',TOUCH?[['Muoviti','Trascina a '+jd+'; più spingi, più vai veloce. In avanti fino in fondo corri'],['Guarda','Trascina a '+ld+', anche mentre tieni premuto Fuoco o Mira'],['Pulsanti','Fuoco, Mira o scudo, Salto, Giù, Ricarica, Abilità, Granata, Prendi, armi 1-4'],['Scivolata','Tocca Giù mentre corri'],['Scavalca','Tocca Salto andando contro un ostacolo basso'],['Posizione dei tasti','Comandi, poi Layout pulsanti']]
   :[['Movimento',['forward','left','back','right'].map(n).join(' ')],['Corsa','Automatica quando vai avanti'],['Mirino del cecchino',n('sprint')+' trattiene il respiro'],['Salto e scavalcamento',n('jump')+' (contro un ostacolo basso lo scavalchi)'],['Accovacciati e scivolata',n('crouch')+' (scivoli se stai correndo)'],['Fuoco e mira',(SET.mswap?'Clic destro e clic sinistro':'Clic sinistro e clic destro')+' (con lo scudo: lo alzi)'],['Ricarica',n('reload')],['Abilità della classe',n('skill')],['Granata rapida',n('gren')],['Armi',['w1','w2','w3','w4'].map(n).join(' ')+' o rotellina'],['Prendi o scambia arma',n('take')],['Pausa','Esc']]);
  sec('Modalità',Object.values(MODES).map(m=>[m.name,m.desc]));
  sec('Astuzia (campagna)',[['Occhio sopra una guardia','Bianco: ti sta notando. Arancione: viene a controllare. Rosso: chiama rinforzi, hai un paio di secondi per fermarla'],['Restare nascosto','Accovacciati, passa alle spalle, usa gli angoli e il fumo. Se ti perdono di vista l’allarme rientra'],['Armi silenziose','In campagna la pistola P9 ha il silenziatore; anche coltello, ascia e balestra non fanno rumore'],['Lampadina azzurra','Un’idea: avvicinati e premi il tasto Prendi. Corrente, diversivi, divise, bevande, carichi sospesi, cariche'],['Cariche a distanza','Piazzale, allontanati e premi di nuovo lo stesso tasto'],['Telecamere','Passa quando guardano altrove, rompile con un colpo o stacca la corrente'],['Ufficiali','Scudati e corazzati riconoscono un uomo travestito']]);
  sec('Classi',Object.values(CLASSES).map(c=>[c.name+(c.lv>1?' (liv. '+c.lv+')':''),SKILLS[c.skill].name+': '+SKILLS[c.skill].desc]));
  sec('Nemici',[...Object.entries(ET).filter(([k,K])=>K.desc||TIPS[k]),...Object.entries(DT)].map(([k,K])=>[K.label,K.desc||TIPS[k]||'']));
  sec('Sul campo',[['Salute','Torna da sola dopo 2 secondi senza colpi. Se cadi rientri dopo 2 secondi'],['Bonus a terra','Medikit, scudo, munizioni, adrenalina, piastre (si sommano alla corazza)'],['Bunker','Riparo e rifornimenti; dopo tre esplosioni crolla'],['Scudo balistico','Alzato copre davanti, abbassato protegge la schiena; si rigenera'],['Barili rossi','Esplodono: usali contro i gruppi']]);
  sec('Progressi',[['Esperienza','Eliminazioni, medaglie, obiettivi e vittorie fanno salire giocatore e classe'],['Crediti','Si guadagnano giocando e comprano armi, corazze, accessori e potenziamenti. Niente soldi veri'],['Duello 1v1','Corazze, potenziamenti e accessori non valgono: equipaggiamento alla pari'],['Salvataggio','I progressi restano in questo browser']]);
  sec('Visore (Meta Quest)',[['Stick sinistro','Muoviti: più spingi, più vai veloce; in avanti fino in fondo corri'],['Stick destro','Giri a scatti; su e giù cambia arma'],['Grilletto destro e grip','Fuoco; mira o scudo'],['A, B, X, Y','Salta, ricarica, arma successiva, pausa'],['Grilletto sinistro','Prendi o scambia arma'],['Clic degli stick','Sinistro: abilità; destro: granata rapida'],['Accovacciarti','Abbassati davvero'],['Mancini e seduti','Impostazioni nel visore: arma nella sinistra, gioco da seduti, rotazione fluida']]);
  box.innerHTML=h;updateSlotLabels();
}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
$('openkeys').onclick=$('openkeys2').onclick=()=>{capture=null;renderKeys();show('legm',false);show('keysm',true);};
$('legbtn').onclick=$('legbtn2').onclick=()=>{show('keysm',false);show('legm',true);};$('legclose').onclick=()=>show('legm',false);
const SET={ads:.55,fov:75,vol:.85,invy:false,xhair:true,fps:false,snap:30,vig:true,hapt:true,turn:false,tspd:90,lefty:false,seat:false,vrH:0};
function vrSave(){try{localStorage.setItem('up_vr',JSON.stringify({snap:SET.snap,vig:SET.vig,hapt:SET.hapt,turn:SET.turn,tspd:SET.tspd,lefty:SET.lefty,seat:SET.seat,vrH:SET.vrH}));}catch(_){}}
try{Object.assign(SET,JSON.parse(localStorage.getItem('up_vr')||'{}'));}catch(_){} // VR: snap-turn angle, comfort vignette, vibration // in-game settings, live and remembered
// Left-handed: weapon, HUD and touch buttons on the other side (one switch, also in the headset). On the PC the untouched default keys move under the right hand and the mouse buttons swap
const leftyLook=()=>{$('lefty').checked=SET.lefty;document.body.classList.toggle('lefty',SET.lefty);};
function setLefty(v){SET.lefty=v;vrSave();leftyLook();
  if(!TOUCH&&!VR.on){const [a,b]=v?[KB_DEF,KB_LEFT]:[KB_LEFT,KB_DEF];if(Object.keys(KB_DEF).every(k=>KB[k].join()===a[k].join())){for(const k in b)KB[k]=b[k].slice();saveKeys();}
    $('mswap').checked=v;$('mswap').dispatchEvent(new Event('input'));}
  renderHelp();}
leftyLook();$('lefty').addEventListener('input',()=>setLefty($('lefty').checked));
const SET_IDS=['mswap','sens','adssens','fovs','vol','invy','xhair','showfps','autores'];
function applySettings(){
  sens=+$('sens').value;SET.ads=+$('adssens').value;SET.fov=+$('fovs').value;SET.vol=+$('vol').value;SET.invy=$('invy').checked;SET.xhair=$('xhair').checked;SET.fps=$('showfps').checked;SET.mswap=!TOUCH&&$('mswap').checked;
  $('kmouse').textContent=SET.mswap?'Mouse: destro spara, sinistro mira o alza lo scudo.':'Mouse: sinistro spara, destro mira o alza lo scudo.';
  if(masterG)masterG.gain.value=SET.vol;$('cross').style.display=SET.xhair?'':'none';$('fpsb').classList.toggle('hidden',!SET.fps);
}
for(const id of SET_IDS)$(id).addEventListener('input',()=>{applySettings();try{const o={};for(const k of SET_IDS)o[k]=$(k).type==='checkbox'?$(k).checked:$(k).value;localStorage.setItem('up_set',JSON.stringify(o));}catch(_){}});
$('mswap').addEventListener('input',renderHelp);
$('setbtn').onclick=$('setbtn2').onclick=()=>{show('setmatch',game.state==='menu');show('setm',true);}; // from the pause menu only the in-game settings show
$('setclose').onclick=()=>{show('setm',false);$('mpdur').value=$('dur').value;$('mpfoes').value=$('foes').value;$('mpdiff').value=$('diff').value;};
$('quality').onchange=()=>applyQuality($('quality').value);
for(const id of ['foes','diff','dur','quality'])$(id).addEventListener('change',()=>{try{localStorage.setItem('up_'+id,$(id).value);}catch(_){}}); // settings are remembered as soon as they change
$('kclose').onclick=()=>{capture=null;show('keysm',false);};
$('kreset').onclick=()=>{for(const a in KB_DEF)KB[a]=(SET.lefty?KB_LEFT:KB_DEF)[a].slice();capture=null;saveKeys();renderKeys();renderHelp();};
addEventListener('keydown',e=>{
  if(capture){e.preventDefault();if(e.repeat)return;const {a,i}=capture;capture=null;
    if(e.code==='Backspace'||e.code==='Delete')KB[a][i]='';
    else if(e.code!=='Escape'){for(const x in KB)KB[x]=KB[x].map(c=>c===e.code?'':c);KB[a][i]=e.code;}
    saveKeys();renderKeys();renderHelp();return;}
  if(e.code==='Escape'&&(game.state==='playing'||game.state==='down')){pauseGame();return;} // reaches the page only when the mouse is not captured
  if(game.state==='playing'){if(Object.values(KB).some(l=>l.includes(e.code))||['Tab','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();
    if(!e.repeat){if(KB.reload.includes(e.code))startReload(W[curW]);if(KB.take.includes(e.code))useKey();if(KB.skill.includes(e.code))useSkill();if(KB.gren.includes(e.code))quickGrenade();['w1','w2','w3','w4'].forEach((a,i)=>{if(KB[a].includes(e.code))switchWeapon(i);});}}
  keys[e.code]=true;if(e.code==='ShiftRight')keys.ShiftLeft=true;});
addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='ShiftRight')keys.ShiftLeft=false;});
addEventListener('mousemove',e=>{if(game.state!=='playing')return;if(!NOLOCK&&document.pointerLockElement!==canvas)return;
  const k=.0022*sens*(1-adsT*(1-SET.ads))*zoomK();player.yaw-=e.movementX*k;player.pitch=clamp(player.pitch-e.movementY*k*(SET.invy?-1:1),-1.5,1.5);mouse.dx+=e.movementX;mouse.dy+=e.movementY;});
canvas.addEventListener('mousedown',e=>{if(game.state!=='playing')return;if(!NOLOCK&&document.pointerLockElement!==canvas){lock();return;}
  if(e.button===(SET.mswap?2:0)){mouse.l=true;mouse.buf=.18;}if(e.button===(SET.mswap?0:2))mouse.r=true;});
addEventListener('mouseup',e=>{if(e.button===(SET.mswap?2:0))mouse.l=false;if(e.button===(SET.mswap?0:2))mouse.r=false;});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('wheel',e=>{if(game.state==='playing'){const cs=inv.indexOf(curW),d=e.deltaY>0?1:3;for(let k=1;k<=4;k++){const s=(cs+d*k)%4;if(inv[s]>=0){switchWeapon(s);break;}}}},{passive:true});

