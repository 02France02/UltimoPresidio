/* ================================================================== MODES */
// A mode is an object in MODES. Only the host (or the single player) runs start/tick/onKill; the guests see the result through game.ob.
//   name, desc            shown in the menus
//   start()               the match begins (map loaded, player ready)
//   tick(dt)              every frame while the match is live
//   onKill(by,u)          someone (player id, 0 = nobody/bot) killed `u` (a drone or a ground unit, u.team 'e' enemy / 'a' ally)
//   onDeath(id)           a player died (id)
//   spawn(initial)        optional: [x,z] where the player (re)enters
//   noFoes                true if the "Nemici" setting does not apply
const MODES={};
// What the HUD shows about the objective (written by the mode on the host, mirrored on the guests):
//   t title, s detail, p progress 0..1 (or -1), a/b team scores, g score to reach, boss [name, 0..1] or null,
//   m markers: [id, kind, x, y, z, label, progress 0..1, state] - kind: 'go' 'hold' 'hack' 'bomb' 'kill' 'item' 'exit' 'A' 'B' 'C', state: 0 neutral 1 ours 2 theirs
const obNew=()=>({t:'',s:'',p:-1,a:null,b:null,g:0,boss:null,m:[]});
const foesAlive=()=>drones.reduce((a,d)=>a+(d.alive?1:0),0)+npcs.reduce((a,n)=>a+(n.alive&&n.team!=='a'?1:0),0);
const playersIn=(x,z,r)=>{let k=player.alive&&Math.hypot(player.pos.x-x,player.pos.z-z)<r?1:0;for(const q of MP.remotes.values())if(q.alive&&Math.hypot(q.pos.x-x,q.pos.z-z)<r)k++;return k;}; // living players inside a circle
const pt=k=>MAP.pts[k]||[0,0]; // named place of the map
// end of the match for everybody. r = {win:true|false|null, h3, h1, html, stars}
function endMatch(r){
  if(game.over)return;game.over=r;game.timeLeft=Math.max(0,game.timeLeft||0);
  if(MP.on)mpAll(['ov',r]);if(MP.host)mpSend({t:'end'}); // 'ov' must go out first: after 'end' the server stops relaying
  finishMatch(r);
}

// ---------------------------------------------------------------- survival (the original mode): endless waves
MODES.coop={name:'Sopravvivenza',desc:'Ondate infinite di droni e soldati: resisti il più a lungo possibile.',
  start(){game.between=2.2;},
  tick(dt){
    if(game.between>0){game.between-=dt;if(game.between<=0)startWave(game.wave+1);return;}
    if(game.queue.length&&foesAlive()<11){game.spawnT-=dt;if(game.spawnT<=0){game.spawnT=rand(.6,1.4);const k=game.queue.pop();if(ET[k])spawnSoldier(k);else spawnDrone(k);}}
    if(!game.queue.length&&foesAlive()===0&&drones.length===0){
      game.between=6;game.score+=game.wave*150;waveBonus();mpEv(['wd']);
      restoreBunkers();restoreBreakables();const arm=supplyDrop();
      banner('ONDATA COMPLETATA','Bonus +'+game.wave*150+' · rifornimenti nei bunker'+(arm?' · ARMATURA disponibile':''));
      barrelSpecs.forEach(sp=>{if(!sp.alive&&!anyIn(q=>Math.hypot(sp.x-q.x,sp.z-q.z)<=6))spawnBarrel(sp);});
    }
  },
};
function waveBonus(){player.hp=Math.min(player.maxHp,player.hp+20);for(const w of ownedW())if(w.reserve<w.resMax)w.reserve=Math.min(w.resMax,w.reserve+w.mag);}
function startWave(n){
  game.wave=n;if(MP.host)reviveAll();const q=[];
  const dr=game.foes!=='soldiers',so=game.foes!=='drones',k=dm().n; // which enemies take part and how many
  if(dr){for(let i=0;i<Math.round((3+n)*k);i++)q.push('scout');
    if(n>=2)for(let i=0;i<Math.floor(n*1.1*k);i++)q.push('seeker');
    if(n>=3)for(let i=0;i<Math.floor((n-1)/2*k);i++)q.push('heavy');}
  if(so)for(let i=0;i<Math.min(10,Math.ceil((dr?n*.8:n*1.4+1)*k));i++)q.push('fante');
  for(let i=q.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[q[i],q[j]]=[q[j],q[i]];}
  game.queue=q;game.spawnT=.5;banner('ONDATA '+n,q.length+' ostili in avvicinamento');
}
// ---------------------------------------------------------------- 1v1 duel (online only)
MODES.duel={name:'Duello 1v1',desc:'Uno contro uno: niente nemici, vince chi fa più eliminazioni.',noFoes:true,start(){banner('1V1','Vince chi fa più eliminazioni allo scadere del tempo',3);},tick(dt){duelTick(dt);}};
