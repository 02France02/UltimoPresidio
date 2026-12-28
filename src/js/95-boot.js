/* ================================================================== BOOT */
let savedQ=null;try{for(const id of ['foes','diff','dur','quality']){const v=localStorage.getItem('up_'+id);if(v!==null)$(id).value=v;}savedQ=localStorage.getItem('up_quality');}catch(_){}
if(TOUCH)show('thint',true);
loadMap('deposito');
if(savedQ===null)$('quality').value=autoLevel(); // no choice saved: measured (see 34-post)
applyQuality($('quality').value);warm();
renderHelp();
try{const s=JSON.parse(localStorage.getItem('up_set')||'null');if(s)for(const id in s){const el=$(id);if(el){if(el.type==='checkbox')el.checked=!!s[id];else el.value=s[id];}}}catch(_){}
applySettings();
$('mpdur').value=$('dur').value;$('mpfoes').value=$('foes').value;$('mpdiff').value=$('diff').value;
$('best').textContent=game.best?'Record: '+game.best:'';
{const q=(new URLSearchParams(location.search).get('room')||'').trim().toUpperCase();if(/^[A-Z]{4}$/.test(q)){$('mpbtn').onclick();$('mpcode').value=q;}} // invite link
vm.visible=false;game.state='menu';
show('loading',false);show('menu',true);
window.__booted=true;
window.__game={composer,autoRes,get Q(){return Q;},sun,sunFar,sky,cloudM,GR,applyEnv,smoke,fire,sparks,impactFx,addDecal,addFire,explodeFx,applyQuality,shocks,get level(){return $('quality').value;},get resK(){return resK;},get MAP(){return MAP;},MAPS,MODES,ET,DT,MOD,loadMap,world,solids,damageSoldier,damageDrone,endMatch,timers,award,loadout,ENV0,game,player,drones,W,camera,renderer,scene,keys,mouse,startGame,spawnDrone,explode,get fps(){return fpsA;},get curW(){return curW;},switchWeapon,bunkers,breakables,pickups,spawnPickup,hurt,supplyDrop,colliders,npcs,spawnSoldier,bunkerHit,KB,bolts,MP,step,mpOnMsg,duel,spawnAt,duelTick,dealPlayer,pdHit,VR,vrC,vrInput,vrHud,vrCamera,aimRay,vrEnd,rig,vrUI,uiOpen,uiClose,uiDraw,vrUiUpdate,uiMesh,vrNextSlot,quitToMenu,takeWeapon,equipSwap,get swapId(){return game.swapId;},inv,IDX,grenades,spawnGrenade,placeMapWeapons,bunkerCut,TL,get shieldUp(){return player.shieldUp;}};
renderer.setAnimationLoop(frame); // drives both the page and WebXR sessions
