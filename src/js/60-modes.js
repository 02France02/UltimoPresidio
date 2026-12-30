/* ================================================================== MODES */
// A mode is an object in MODES. Only the host (or the single player) runs start/tick/onKill; the guests see the result through game.ob.
//   name, desc            shown in the menus
//   start()               the match begins (map loaded, player ready)
//   tick(dt)              every frame while the match is live
//   onKill(by,u)          someone (player id, 0 = nobody/bot) killed `u` (a drone or a ground unit, u.team 'e' enemy / 'a' ally)
//   onDeath(id)           a player died (id)
//   spawn(initial)        optional: [x,z] where the player (re)enters
//   noFoes                true if the "Nemici" setting does not apply; noTime: the duration setting does not apply
const MODES={};
// What the HUD shows about the objective (written by the mode on the host, mirrored on the guests):
//   t title, s detail, p progress 0..1 (or -1), a/b team scores, g score to reach, boss [name, 0..1] or null,
//   m markers: [id, kind, x, y, z, label, progress 0..1, state] - kind: 'go' 'hold' 'hack' 'bomb' 'kill' 'item' 'exit' 'A' 'B' 'C', state: 0 neutral 1 ours 2 theirs
//   r rings on the ground: [id, x, z, radius, state (3 = contested), progress 0..1], o props: [id, kind, x, z, yaw, state, value] (drawn by 65-props.js on every client)
//   sp [x,z] where the players re-enter (campaign), lv reserves left (campaign), sd secondary objective [text, 0 open / 1 done / 2 failed]
//   u things to use with the key: [id, x, z, reach, what it does, 1 = uniform], di ids of the disguised, dk 1 = no current, hs 1 hidden 2 suspicion 3 radio call 4 alarm (65-tactics.js)
const obNew=()=>({t:'',s:'',p:-1,a:null,b:null,g:0,boss:null,m:[],r:[],o:[],sp:null,lv:null,sd:null,u:null,di:null,dk:0,hs:0});
const foesAlive=()=>drones.reduce((a,d)=>a+(d.alive?1:0),0)+npcs.reduce((a,n)=>a+(n.alive&&n.team!=='a'?1:0),0);
const playersIn=(x,z,r)=>{let k=player.alive&&Math.hypot(player.pos.x-x,player.pos.z-z)<r?1:0;for(const q of MP.remotes.values())if(q.alive&&Math.hypot(q.pos.x-x,q.pos.z-z)<r)k++;return k;}; // living players inside a circle
const pt=k=>MAP.pts[k]||[0,0]; // named place of the map
const players=()=>1+MP.remotes.size;
const foe=(k,o={})=>{ // spawns an enemy or a drone by id; if that kind does not exist yet, a stand-in of similar weight
  if(DT[k])return spawnDrone(k,Object.assign({},o,o.x===undefined?{}:{y:o.y||rand(9,14)}));
  if(ET[k])return spawnSoldier(k,o);
  const f=FALL[k]||['fante',1],q=Object.assign({},o,{hpK:(o.hpK||1)*f[1]});return DT[f[0]]?foe(f[0],q):spawnSoldier('fante',q);};
const FALL={assalto:['fante',1],cecchino:['fante',1],granatiere:['fante',1.2],scudato:['fante',1.6],corazzato:['fante',4],segugio:['seeker',1],torretta:['fante',2],titano:['fante',16],bomber:['scout',1.5],falcone:['heavy',7]};
const awardAll=(type,xp,label)=>{award(type,xp,label);mpEv(['aw',type,xp,label]);}; // something the whole squad achieved
NETA.aw=(type,xp,label)=>award(String(type),+xp||0,String(label));
// end of the match for everybody. r = {win:true|false|null, h3, h1, html, stars}
function endMatch(r){
  if(game.over)return;game.over=r;game.timeLeft=Math.max(0,game.timeLeft||0);
  if(MP.host){mpSnap();mpAll(['ov',r]);mpSend({t:'end'});} // the last snapshot first: score, objective, events still waiting. 'ov' before 'end': after it the server stops relaying
  finishMatch(r);
}

// ---------------------------------------------------------------- survival (the original mode): endless waves
MODES.coop={name:'Sopravvivenza',desc:'Ondate infinite di droni e soldati: resisti il più a lungo possibile.',
  start(){game.between=2.2;},
  tick(dt){
    game.ob.boss=bossBar();
    if(game.between>0){game.between-=dt;if(game.between<=0)startWave(game.wave+1);return;}
    if(game.queue.length&&foesAlive()<(game.ob.boss?6:11)){game.spawnT-=dt;if(game.spawnT<=0){game.spawnT=rand(.6,1.4);const k=game.queue.pop();if(ET[k])spawnSoldier(k);else spawnDrone(k);}}
    if(!game.queue.length&&foesAlive()===0&&drones.length===0){
      game.between=6;game.score+=game.wave*150;waveBonus();mpEv(['wd']);
      restoreBunkers();restoreBreakables();const arm=supplyDrop();
      banner('ONDATA COMPLETATA','Bonus +'+game.wave*150+' · rifornimenti nei bunker'+(arm?' · ARMATURA disponibile':''));
      barrelSpecs.forEach(sp=>{if(!sp.alive&&!anyIn(q=>Math.hypot(sp.x-q.x,sp.z-q.z)<=6))spawnBarrel(sp);});
    }
  },
};
function waveBonus(){player.hp=Math.min(player.maxHp,player.hp+20);for(const w of ownedW())if(w.reserve<w.resMax)w.reserve=Math.min(w.resMax,w.reserve+Math.max(w.mag,Math.ceil(w.resMax*.35)));}
function startWave(n){
  game.wave=n;if(MP.host)reviveAll();const q=waveQueue(n,game.foes,dm().n); // who comes: table in 54-soldier-kinds.js
  game.queue=q;game.spawnT=.5;banner('ONDATA '+n,q.length+' ostili in avvicinamento');
}
// Something to do during a wave (every second wave, in turn): it never stops the waves, it pays if you leave your corner.
const CE={w:0,k:'',t:0,pr:0,x:0,z:0,u:null,n:0,op:0};
{const {start,tick}=MODES.coop;Object.assign(MODES.coop,{start(){coopReset();start.call(this);},tick(dt){coopEvents(dt);tick.call(this,dt);}});}
function coopReset(){Object.assign(CE,{w:0,k:'',t:0,n:0,op:0});intelReset();}
function coopStart(){
  const k=['rif','cac','con'][CE.n++%3],far=(x,z)=>!anyIn(q=>Math.hypot(q.x-x,q.z-z)<22);
  const spots=['A','B','C','hack1','hack2','vip'].filter(n=>MAP.pts[n]).map(n=>mnNear(...MAP.pts[n])).sort(()=>Math.random()-.5),s=spots.find(q=>far(q[0],q[1]))||spots[0]||mnNear(0,0);
  Object.assign(CE,{k,pr:0,x:s[0],z:s[1],u:null,t:k==='rif'?80:k==='con'?65:80});
  if(k==='rif')radio('Vega','Capsula di rifornimento a terra. Tieni la zona finché non si apre.');
  else if(k==='con')radio('Bit','Una centralina di ORACOLO è scoperta: se la raggiungi friggo tutti i droni in volo.');
  else{const o=mnSpot(0,0,MAP.lim*.6,MAP.lim,far);CE.u=foe(game.foes==='drones'?'heavy':'corazzato',{x:o[0],z:o[1],hpK:1.2});radio('Vega','Un caposquadra di Corvo Nero è sul campo. Abbattilo prima che si ritiri.');}
}
function coopEnd(ok){const k=CE.k;CE.k='';CE.op=k==='rif'?8:0;if(!ok){radio('Vega',k==='cac'?'Niente premio: il caposquadra è ancora là fuori.':'Occasione persa. Concentrati sulla prossima.');return;}
  const xz=CE.u?CE.u.obj.position:CE,put=(kind,i)=>{const s=mnSpot(xz.x,xz.z,1,2.6);spawnPickup(kind,s[0],s[1],true,true);};
  if(k==='rif'){['med','shield','ammo','ammo'].forEach(put);if(player.armor<3)put('armor');restoreBunkers();}
  else if(k==='cac'){['armor','adren','ammo'].forEach(put);}
  else{for(const d of drones.slice())if(d.alive)damageDrone(d,1e5,null,0);for(const n of npcs.slice())if(n.alive&&n.team==='e')damageSoldier(n,45,null,false,0);SND.shield(true);
    if(!isGuest())mpEv(['emp']);}
  game.score+=500;awardAll('obj',250,k==='rif'?'Rifornimento assicurato':k==='cac'?'Caposquadra eliminato':'Impulso EMP');}
NETA.emp=()=>SND.shield(true);
function coopEvents(dt){
  const o=game.ob;intelTick();
  if(game.wave!==CE.w){CE.w=game.wave;if(CE.w>=2&&CE.w%2===0&&!CE.k)coopStart();}
  o.m=[];o.r=[];o.o=intelProps();o.t='';o.s='';o.p=-1;
  if(CE.op>0){CE.op-=dt;o.o.push(['pod','pod',r2(CE.x),r2(CE.z),.6,1,0]);}
  if(!CE.k)return;CE.t-=dt;
  if(CE.k==='cac'){const p=CE.u.obj.position;o.t='Elimina il caposquadra';o.m=[['cs','kill',r2(p.x),r2(p.y+2.4),r2(p.z),'Caposquadra',CE.u.hp/CE.u.maxHp,2]];if(!CE.u.alive){coopEnd(true);return;}}
  else{const hold=CE.k==='rif',R0=hold?5:3.2,us=playersIn(CE.x,CE.z,R0),them=hold&&npcs.some(n=>n.alive&&n.team==='e'&&Math.hypot(n.obj.position.x-CE.x,n.obj.position.z-CE.z)<R0);
    if(us&&!them)CE.pr+=dt*(1+.35*(us-1))/(hold?12:10);if(CE.pr>=1){coopEnd(true);return;}
    o.t=hold?'Tieni la zona di rifornimento':'Hackera la centralina';o.p=r2(CE.pr);const st=us?(them?3:1):0;
    o.r=[['ev',r2(CE.x),r2(CE.z),R0,st,r2(CE.pr)]];o.m=[['ev',hold?'hold':'hack',r2(CE.x),2.4,r2(CE.z),hold?'Rifornimento':'Centralina',r2(CE.pr),st]];
    o.o.push(hold?['pod','pod',r2(CE.x),r2(CE.z),.6,0,r2(CE.pr)]:['con','con',r2(CE.x),r2(CE.z),0,us?1:0,r2(CE.pr)]);}
  o.s='Tempo '+fmtT(CE.t);if(CE.t<=0)coopEnd(false);
}
// ---------------------------------------------------------------- team modes: the squad + allied bots against Corvo Nero bots
const NOMI=['Lupo','Grifo','Lince','Orso','Tasso','Astore'],TM={a:0,e:0,rt:{a:0,e:0},half:0,near:0,lead:0};
const teamUnits=t=>npcs.filter(n=>n.alive&&n.team===t&&!n.K.still&&!n.owner); // n.owner: a player's turret, not a member of the team
const teamSize=t=>t==='a'?Math.max(0,5-players()):({easy:4,hard:6}[game.diff]||5);
const oppDist=(t,x,z)=>{let d=t==='e'?(player.alive?Math.hypot(player.pos.x-x,player.pos.z-z):1e3):1e3;if(t==='e')for(const r of MP.remotes.values())if(r.alive)d=Math.min(d,Math.hypot(r.pos.x-x,r.pos.z-z));
  for(const n of npcs)if(n.alive&&n.team!==t)d=Math.min(d,Math.hypot(n.obj.position.x-x,n.obj.position.z-z));return d;}; // distance of the nearest opponent
function teamBase(t){ // where a team re-enters: its own base, unless the enemy is already there
  const S=MAP.spawn,own=t==='a'?S[0]:S[1];if(oppDist(t,own[0],own[1])>20)return own;
  let b=own,bd=-1;for(const s of S){const d=oppDist(t,s[0],s[1])-Math.hypot(s[0]-own[0],s[1]-own[1])*.25;if(d>bd){bd=d;b=s;}}return b;}
function teamKind(t){const lv=game.ob.g?Math.max(TM.a,TM.e)/game.ob.g:0,has=k=>npcs.some(n=>n.alive&&n.team===t&&n.kind===k),r=Math.random(); // the longer the match, the heavier the opponents; more so if they are losing
  if(t==='a')return r<.18&&!has('cecchino')?'cecchino':r<.42?'assalto':'fante';
  const l=lv+clamp((TM.a-TM.e)/Math.max(1,game.ob.g)*1.2,-.2,.35);
  if(l>.6&&r<.16&&!has('corazzato'))return 'corazzato';if(l>.45&&r<.32&&!has('scudato'))return 'scudato';if(l>.25&&r<.46&&!has('granatiere'))return 'granatiere';if(l>.15&&r<.6&&!has('cecchino'))return 'cecchino';return r<.78?'assalto':'fante';}
function teamSpot(t){ // domination: near a zone of ours with nobody around, otherwise the base (it also runs on the guests: only game.ob is read)
  const z=game.mode==='dom'?game.ob.m.filter(m=>m[7]===(t==='a'?1:2)&&oppDist(t,m[2],m[4])>16):[];if(!z.length)return mnSpot(...teamBase(t),0,5);
  const e=z[(Math.random()*z.length)|0];return mnSpot(e[2],e[4],7,12,(x,y)=>oppDist(t,x,y)>14);}
function teamSpawn(t){const s=teamSpot(t),used=npcs.map(n=>n.name);return foe(teamKind(t),{team:t,x:s[0],z:s[1],hpK:t==='a'?(game.diff==='hard'?1:.7):game.mode==='dom'?1.2:1.4,name:t==='a'?NOMI.find(n=>!used.includes(n))||'Presidio':''});}
function teamStart(g){Object.assign(TM,{a:0,e:0,half:0,near:0,lead:0,rt:{a:0,e:0},ot:0});game.ob.g=g;for(const t of['a','e'])for(let i=teamSize(t);i>0;i--)teamSpawn(t);}
function teamTick(dt,orders){
  for(const t of['a','e'])if(teamUnits(t).length<teamSize(t)){TM.rt[t]+=dt;if(TM.rt[t]>3.5){TM.rt[t]=0;teamSpawn(t);}}else TM.rt[t]=0;
  TM.ot-=dt;if(TM.ot<=0){TM.ot=2.5;orders();}
  goalAssist(dt);duelTick(dt); // duelTick: a bonus in a bunker every now and then
  const o=game.ob,m=Math.max(TM.a,TM.e);o.a=Math.floor(TM.a);o.b=Math.floor(TM.e);
  if(!TM.half&&m>=o.g/2){TM.half=1;radio('Vega',TM.a>=TM.e?'Siamo a metà e conduciamo noi. Non mollate adesso.':'Siamo a metà e siamo sotto. Servono risultati, Falco.');}
  if(!TM.near&&m>=o.g*.88){TM.near=1;radio('Vega',TM.a>=TM.e?'Ancora un ultimo sforzo e il campo è nostro!':'Stanno per vincere. Tutti addosso, ora!');}
  if(m>=o.g)teamEnd();
}
function teamEnd(){const a=Math.floor(TM.a),e=Math.floor(TM.e),win=a===e?null:a>e;
  endMatch({win,h3:MODES[game.mode].name,h1:win===null?'PAREGGIO':win?'VITTORIA':'SCONFITTA',a,b:e,stars:win?(a-e>=game.ob.g*.4?3:a-e>=game.ob.g*.15?2:1):0,w:0,k:game.kills,s:game.score,html:'Presidio <b>'+a+'</b> &nbsp;·&nbsp; Corvo Nero <b>'+e+'</b>'});}
MODES.tdm={name:'Squadre contro',desc:'Presidio contro Corvo Nero: vince la squadra che arriva prima al numero di eliminazioni.',noFoes:true,timeUp:teamEnd,
  start(){teamStart(50);game.ob.t='Elimina la squadra avversaria';banner('SQUADRE CONTRO','Prima squadra a 50 eliminazioni',3);radio('Vega','Corvo Nero contende il campo. Restate uniti e colpite per primi.');},
  tick(dt){teamTick(dt,()=>{ // bots converge on a hot spot that moves around the map
    const z=['A','B','C','boss','vip'].filter(k=>MAP.pts[k]);if(!TM.hot||time>TM.hott||!MAP.pts[TM.hot]){TM.hot=z[(Math.random()*z.length)|0]||'B';TM.hott=time+28;}
    for(const n of npcs)if(n.alive&&!n.owner&&(!n.goal||time>n.gn)){const r=Math.random()<.65?TM.hot:z[(Math.random()*z.length)|0]||'B';n.goal=mnSpot(...pt(r),0,8);n.gr=5;n.gn=time+rand(14,24);}});},
  onKill(by,u){if(u.owner)return;if(u.team==='a')TM.e++;else if(u.K&&!u.K.still)TM.a++;},
  onDeath(){TM.e++;},
  spawn:initial=>initial?null:teamSpot('a'),
};
// ---- domination
const DZ=[];
MODES.dom={name:'Dominio',desc:'Conquista e tieni le zone A, B e C: ogni zona tua porta punti alla squadra.',noFoes:true,timeUp:teamEnd,
  start(){DZ.length=0;for(const k of['A','B','C']){const p=pt(k);DZ.push({k,x:p[0],z:p[1],v:0,own:0,st:0});}
    teamStart(250);game.ob.t='Conquista e tieni le zone';this.show();banner('DOMINIO','Tieni A, B e C · primi a 250 punti',3);radio('Vega','Tre zone, una sola regola: chi ne tiene di più vince. Muoversi!');},
  tick(dt){
    let mine=0,theirs=0;
    for(const z of DZ){const q=n=>Math.hypot(n.obj.position.x-z.x,n.obj.position.z-z.z)<5;let a=playersIn(z.x,z.z,5),e=0;for(const n of npcs)if(n.alive&&!n.owner&&q(n)){if(n.team==='a')a++;else e++;}
      z.ct=!!(a&&e);if(!z.ct&&(a||e)){const s=a?1:-1,k=Math.min(3,a||e),o=z.v;z.v=clamp(z.v+s*dt*(.55+.45*k)/6,-1,1); // 1 person: 6 s to full, 3: about half
        if(o*z.v<=0&&z.own&&Math.sign(z.v)!==(z.own===1?1:-1)){z.own=0;}
        const w=z.v>=1?1:z.v<=-1?2:0;if(w&&w!==z.own){z.own=w;TM.ot=0;if(w===1){awardAll('obj',100,'Zona '+z.k+' conquistata');}else radio('Vega','Abbiamo perso la zona '+z.k+'.');}}
      else if(!z.ct&&!a&&!e&&z.own)z.v=clamp(z.v+(z.own===1?1:-1)*dt*.06,-1,1);
      if(z.own===1)mine++;else if(z.own===2)theirs++;}
    TM.a+=mine*dt*.5;TM.e+=theirs*dt*.5;
    this.show();teamTick(dt,domOrders);
  },
  show(){const o=game.ob;o.m=DZ.map(z=>[z.k,z.k,z.x,2.6,z.z,'',r2(Math.abs(z.v)),z.own]);o.r=DZ.map(z=>[z.k,z.x,z.z,5,z.ct?3:z.own,r2(Math.abs(z.v)),z.v>0?1:2]);
    o.s=['A','B','C'].map((k,i)=>k+': '+(DZ[i].ct?'contesa':['neutrale','nostra','nemica'][DZ[i].own])).join('  ·  ');},
  spawn:initial=>initial?null:teamSpot('a'),
};
function domOrders(){ // attack what is not ours, leave one behind on what is
  for(const t of['a','e']){const own=t==='a'?1:2,l=teamUnits(t),load={};
    const val=(n,z)=>{const d=Math.hypot(n.obj.position.x-z.x,n.obj.position.z-z.z),L=load[z.k]||0;return d*.7+L*22+(z.own===own&&!z.ct&&Math.abs(z.v)>.9?(L?70:26):0);};
    for(const n of l){if(n.goal&&n.gz0&&time<n.gn){const z=DZ.find(q=>q.k===n.gz0);if(z&&!(z.own===own&&!z.ct&&(load[z.k]||0)>0)){load[z.k]=(load[z.k]||0)+1;continue;}}
      const z=DZ.slice().sort((a,b)=>val(n,a)-val(n,b))[0];load[z.k]=(load[z.k]||0)+1;n.gz0=z.k;n.gn=time+rand(10,18);n.goal=mnSpot(z.x,z.z,0,3.6);n.gr=2.2;}}
}
// ---------------------------------------------------------------- 1v1 duel (online only)
MODES.duel={name:'Duello 1v1',desc:'Uno contro uno: niente nemici, vince chi fa più eliminazioni.',noFoes:true,start(){banner('1V1','Vince chi fa più eliminazioni allo scadere del tempo',3);},tick(dt){duelTick(dt);}};
