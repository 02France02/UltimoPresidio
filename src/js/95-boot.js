/* ================================================================== BOOT */
let savedQ=null;try{for(const id of ['foes','diff','dur','quality']){const v=localStorage.getItem('up_'+id);if(v!==null)$(id).value=v;}savedQ=localStorage.getItem('up_quality');}catch(_){}
if(TOUCH)show('thint',true);
// The page is drawn between one step and the next: the loading sign says what is going on
const bootStep=t=>{$('loadt').textContent=t;return new Promise(r=>setTimeout(r,document.hidden?0:50));};
await bootStep('Costruisco il campo');
loadMap('deposito');
await bootStep('Preparo luci ed effetti');
if(savedQ===null){applyQuality(TOUCH?'media':'alta');await warmWait();$('quality').value=autoLevel();} // no choice saved: measured (see 34-post)
applyQuality($('quality').value);await warmWait();
try{const s=JSON.parse(localStorage.getItem('up_set')||'null');if(s)for(const id in s){const el=$(id);if(el){if(el.type==='checkbox')el.checked=!!s[id];else el.value=s[id];}}}catch(_){}
applySettings();renderHelp();
$('mpdur').value=$('dur').value;$('mpfoes').value=$('foes').value;$('mpdiff').value=$('diff').value;
$('best').textContent=game.best?'Record: '+game.best:'';
{const q=(new URLSearchParams(location.search).get('room')||'').trim().toUpperCase();if(/^[A-Z]{4}$/.test(q)){$('mpbtn').onclick();$('mpcode').value=q;}} // invite link
{const lazy=function(f){if(this.visible)THREE.Object3D.prototype.updateMatrixWorld.call(this,f);}; // pools and weapons put away: no matrices while they are hidden
  for(const o of [...scene.children.filter(o=>!o.visible),...W.map(w=>w.g)])o.updateMatrixWorld=lazy;}
drawCompass();drawRadar(); // loads the fonts of the canvases now, not in the first fight
vm.visible=false;game.state='menu';mpSync();nav('home');
show('loading',false);show('menu',$('mpm').classList.contains('hidden')); // with an invite the room panel is already open
accBoot();
window.__booted=true;
window.__game={mpSnap,mpDrop,remoteShot,tpGun,NETH,NETA,get MAP(){return MAP;},MAPS,MODES,ET,DT,MOD,loadMap,world,solids,damageSoldier,damageDrone,endMatch,timers,award,loadout,ENV0,game,player,drones,W,camera,renderer,scene,keys,mouse,startGame,spawnDrone,explode,get fps(){return fpsA;},get curW(){return curW;},switchWeapon,bunkers,breakables,pickups,spawnPickup,hurt,supplyDrop,colliders,npcs,spawnSoldier,bunkerHit,KB,bolts,MP,step,mpOnMsg,duel,spawnAt,duelTick,dealPlayer,pdHit,VR,vrC,vrInput,vrHud,vrCamera,aimRay,vrEnd,rig,vrUI,uiOpen,uiClose,uiDraw,vrUiUpdate,uiMesh,vrNextSlot,quitToMenu,takeWeapon,equipSwap,get swapId(){return game.swapId;},inv,IDX,grenades,spawnGrenade,placeMapWeapons,piece,wkHurt,wkSet,WRK,wkBlast,wkFull,TL,get shieldUp(){return player.shieldUp;},weaponIcon,applyAtt,ATT,attFits,composer,smokeBlocks,quickGrenade,SND,shotBuffer,foleyBuffer,vm,initAudio,get adsT(){return adsT;},navDir,updateWeather,setAmbience,sun,hemi,THREE,segBlocked,chest,DIFF,waveQueue,protos,coverPoints,navPath,COV,lobs,lob,UM,smoke,fire,mpSnapshot,mpApplySnap,updateFoeFx,mpHandleEvents,foesAlive,PAL_E};
renderer.setAnimationLoop(frame); // drives both the page and WebXR sessions
// profile and menus
Object.assign(window.__game,{PROF,profMerge,accPush,acc:()=>ACC,pauseGame,profSave,CLASSES,SKILLS,useSkill,skillTick,applyClass,gainXp,matchReward,nav,drawScr,crates,turrets,kitOf,lvlNeed,pickTarget,TGT,scr:()=>scr,composer,mpSnapshot});
