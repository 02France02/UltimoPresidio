/* ================================================================== PROFILE: level, credits, unlocks, classes, abilities */
const PROF_V=1,LVL_MAX=50,CLVL_MAX=10,UPG_MAX=3;
const lvlNeed=l=>2500+900*(l-1);        // XP from level l to l+1
const clsNeed=l=>2500+1500*(l-1);       // the same for the level of a class
const lvlBonus=l=>100+10*l;             // credits for reaching level l
// slot: 0 main, 1 side arm, 2 melee, 3 gear; lv: player level that opens the purchase; c: price when the weapon has no `cost`
const WLV={rifle:{s:0,lv:1,c:0},pistol:{s:1,lv:1,c:0},knife:{s:2,lv:1,c:0},gren:{s:3,lv:1,c:0},smoke:{s:3,lv:2,c:300},smg:{s:0,lv:2,c:600},flash:{s:3,lv:3,c:400},shotgun:{s:0,lv:3,c:700},
  carbine:{s:0,lv:4,c:900},shield:{s:1,lv:5,c:900},lmg:{s:0,lv:5,c:1200},magnum:{s:1,lv:7,c:1100},sniper:{s:0,lv:7,c:1400},launcher:{s:3,lv:10,c:2200},
  mpist:{s:1,lv:3},axe:{s:2,lv:5},bull:{s:0,lv:6},sawed:{s:1,lv:8},molo:{s:3,lv:9},pdw:{s:0,lv:9},dmr:{s:0,lv:11},xbow:{s:0,lv:13},auto12:{s:0,lv:15},glaunch:{s:3,lv:18},minig:{s:0,lv:22}};
const SLOT_N=['Arma principale','Arma secondaria','Corpo a corpo','Equipaggiamento'];
const wSlot=w=>WLV[w.id]?WLV[w.id].s:0,wLvl=w=>w.lvl||(WLV[w.id]||{lv:1}).lv,wCost=w=>w.cost??(WLV[w.id]||{c:1000}).c;
const UPG=[['dmg','Danno','+4% danno'],['ctl','Controllo','−8% rinculo e dispersione'],['rel','Ricarica','+7% velocità di ricarica'],['mag','Capienza','+10% colpi nel caricatore']]; // effect of each level
const upgFor=w=>w.melee?['dmg']:w.res0<=5?['mag']:w.mag<3?['dmg','ctl','rel']:w.pellets&&w.reload?['dmg','ctl','rel','mag']:['dmg'];
const upgCost=l=>[250,600,1200][l];
const CLASSES={
  assalto:{name:'Assalto',lv:1,desc:'Prima linea. Avanza, cambia posizione, non lascia respirare.',prim:['rifle','carbine','shotgun','bull','auto12'],kit:['rifle','pistol','knife','gren'],
    perks:[['Passo svelto','+8% velocità'],['Mano ferma','−15% rinculo']],mod:{speed:1.08,recoil:.85},skill:'adren'},
  supporto:{name:'Supporto',lv:1,desc:'Tiene in piedi la squadra e non resta mai a secco.',prim:['carbine','rifle','lmg','pdw','dmr'],kit:['carbine','pistol','knife','smoke'],
    perks:[['Scorte','+40% munizioni'],['Ripresa','La salute torna il 60% più in fretta']],mod:{ammo:1.4,regen:1.6},skill:'cassa'},
  ricognitore:{name:'Ricognitore',lv:2,desc:'Veloce e silenzioso: vede il nemico prima di essere visto.',prim:['smg','shotgun','carbine','bull','pdw','xbow'],kit:['smg','pistol','knife','flash'],
    perks:[['Leggero','+14% velocità'],['Mani rapide','+35% cambio arma, +15% ricarica']],mod:{speed:1.14,switch:1.35,reload:1.15},skill:'scan'},
  pesante:{name:'Pesante',lv:4,desc:'Lento e corazzato. Dove si pianta, si passa solo da lì.',prim:['lmg','shotgun','rifle','auto12','minig'],kit:['lmg','pistol','knife','gren'],
    perks:[['Costituzione','+35 salute'],['Piastre','−30% danni da esplosioni']],mod:{hp:135,blast:.7,speed:.93},skill:'corazza'},
  geniere:{name:'Geniere',lv:6,desc:'Porta sul campo un’arma in più: quella che spara da sola.',prim:['shotgun','smg','rifle','bull','auto12'],kit:['shotgun','pistol','knife','gren'],
    perks:[['Tuta antischegge','−50% danni da esplosioni'],['Officina','Abilità pronta il 20% prima']],mod:{blast:.5,cool:.8},skill:'torretta'},
  cecchino:{name:'Cecchino',lv:8,desc:'Un colpo, poi il silenzio. Colpisce da dove nessuno guarda.',prim:['sniper','carbine','dmr','xbow'],kit:['sniper','pistol','knife','smoke'],
    perks:[['Respiro','+35% rapidità di mira'],['Tiro teso','+10% danno, −25% dispersione']],mod:{ads:1.35,dmg:1.1,spread:.75},skill:'ombra'},
};
const SKILLS={
  adren:{name:'Adrenalina',cd:40,dur:8,desc:'Per 8 secondi corri, spari e ricarichi più in fretta.'},
  cassa:{name:'Cassa rifornimenti',cd:45,dur:14,desc:'Lascia a terra una cassa che per 14 secondi cura e rifornisce chi sta vicino, compagni compresi.'},
  scan:{name:'Scansione',cd:35,dur:6,desc:'Per 6 secondi tutta la squadra vede i nemici attraverso i muri.'},
  corazza:{name:'Corazza',cd:45,dur:8,desc:'Ricarica lo scudo e per 8 secondi subisci metà dei danni.'},
  torretta:{name:'Torretta',cd:60,dur:0,desc:'Piazza davanti a te una torretta alleata che resta 35 secondi. Le sue eliminazioni sono tue.'},
  ombra:{name:'Occultamento',cd:45,dur:8,desc:'Per 8 secondi i nemici ti perdono di vista. Se spari ti scopri.'},
};
const MEDALS={ // id -> name, how to get it, XP
  testa:['Colpo alla testa','Elimina con un colpo alla testa',25],lontano:['Da lontano','Elimina da oltre 40 metri',50],lama:['Corpo a corpo','Elimina con il coltello',50],
  doppia:['Doppia','2 eliminazioni in 4 secondi',50],tripla:['Tripla','3 eliminazioni in 4 secondi',100],strage:['Strage','4 o più eliminazioni ravvicinate',150],
  multipla:['Colpo multiplo','2 nemici con un solo colpo',100],serie5:['Inarrestabile','5 eliminazioni senza cadere',100],serie10:['Implacabile','10 eliminazioni senza cadere',250],serie20:['Leggenda','20 eliminazioni senza cadere',500],
  gigante:['Gigante abbattuto','Elimina un boss',500],obiettivo:['Obiettivo','Completa un obiettivo',0],vittoria:['Vittoria','Vinci una partita',0]};

// ---- save file (localStorage.up_prof). Everything read is checked: a broken or hand-edited value falls back to its default
function profClean(o){
  if(!o||typeof o!=='object'||Array.isArray(o))o={}; // when the format changes: convert here from o.v to PROF_V
  const ob=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},n=(v,a,b,d)=>Number.isFinite(v)?clamp(Math.floor(v),a,b):d,pick=(v,keys,f)=>{const r={};for(const k in ob(v))if(keys(k)){const q=f(v[k]);if(q)r[k]=q;}return r;};
  const isW=k=>Object.hasOwn(IDX,k),isC=k=>Object.hasOwn(CLASSES,k),isV=k=>Object.hasOwn(VESTS,k),word=v=>typeof v==='string'&&/^[a-z0-9_]{1,20}$/i.test(v)?v:'';
  return {v:PROF_V,xp:n(o.xp,0,1e6,0),lvl:n(o.lvl,1,LVL_MAX,1),cr:n(o.cr,0,1e7,300),own:[...new Set(['rifle','pistol','knife','gren'].concat(Array.isArray(o.own)?o.own.filter(isW):[]))],
    upg:pick(o.upg,isW,u=>pick(u,k=>UPG.some(q=>q[0]===k),v=>n(v,0,UPG_MAX,0))),att:pick(o.att,isW,a=>pick(a,word,word)),attOwn:Array.isArray(o.attOwn)?o.attOwn.filter(v=>typeof v==='string'&&v.length<48).slice(0,400):[],
    cls:isC(o.cls)?o.cls:'assalto',clsXp:pick(o.clsXp,isC,v=>n(v,0,1e6,0)),kits:pick(o.kits,isC,k=>Array.isArray(k)&&k.length===4?k.map(v=>isW(v)?v:null):0),
    done:pick(o.done,word,v=>n(v,0,3,0)),stats:pick(o.stats,word,v=>n(v,0,1e9,0)),wk:pick(o.wk,isW,v=>n(v,0,1e9,0)),vest:isV(o.vest)?o.vest:'',vests:pick(o.vests,isV,v=>n(v,1,UPG_MAX+1,0)), // vests: 1 = bought, then one more for each reinforcement
    med:pick(o.med,k=>Object.hasOwn(MEDALS,k),v=>n(v,0,1e9,0))};
}
const PROF=(()=>{let o=null,raw=null;try{raw=localStorage.getItem('up_prof');o=JSON.parse(raw);}catch(e){try{localStorage.setItem('up_prof_bad',raw);}catch(_){}}return profClean(o);})(); // unreadable: keep a copy, start again
let savT=0,savOff=false;
function profSave(){savT=time;try{localStorage.setItem('up_prof',JSON.stringify(PROF));}catch(e){if(!savOff){savOff=true;feed('Memoria del browser non disponibile: i progressi non si salvano');}}accDirty();}
addEventListener('pagehide',()=>{if(savT!==time)profSave();});
const stat=(k,n=1)=>{PROF.stats[k]=(PROF.stats[k]||0)+n;};
const clsOpen=c=>PROF.lvl>=CLASSES[c].lv;
function clsLevel(c){let x=PROF.clsXp[c]||0,l=1;while(l<CLVL_MAX&&x>=clsNeed(l)){x-=clsNeed(l);l++;}return {l,k:l<CLVL_MAX?x/clsNeed(l):1};}
function grant(){for(const c in CLASSES)if(clsOpen(c))for(const id of CLASSES[c].kit.slice(0,3))if(IDX[id]!==undefined&&!PROF.own.includes(id))PROF.own.push(id);} // an open class brings its own weapons; the gear of slot 4 is bought (everybody has the frag grenades)
grant();if(!clsOpen(PROF.cls))PROF.cls='assalto';
const unlocksAt=l=>[...Object.values(CLASSES).filter(c=>c.lv===l).map(c=>'Classe '+c.name),...W.filter(w=>wLvl(w)===l&&!PROF.own.includes(w.id)).map(w=>w.name+' in armeria'),...VID.filter(k=>VESTS[k].lv===l&&!PROF.vests[k]).map(k=>VESTS[k].name+' in armeria')];

// ---- loadout: the ids of W in the 4 slots at the start of a match; null = empty slot
const canUse=(c,w)=>wSlot(w)!==0||CLASSES[c].prim.includes(w.id);
const kitChoices=(c,s)=>W.filter(w=>wSlot(w)===s&&canUse(c,w));
function kitOf(c){const k=PROF.kits[c]||CLASSES[c].kit;
  return [0,1,2,3].map(s=>{const ok=id=>id&&IDX[id]!==undefined&&wSlot(W[IDX[id]])===s&&PROF.own.includes(id)&&canUse(c,W[IDX[id]]);
    if(ok(k[s]))return k[s];if(ok(CLASSES[c].kit[s]))return CLASSES[c].kit[s];const w=kitChoices(c,s).find(x=>PROF.own.includes(x.id));return w?w.id:s===0?'rifle':null;});}
function loadout(){return kitOf(PROF.cls);}

// ---- weapons with upgrades and attachments: always computed from the factory values
const W0=W.map(w=>({dmg:w.dmg,kick:w.kick,spread:w.spread,adsSpread:w.adsSpread,bloom:w.bloom,reload:w.reload,mag:w.mag,res0:w.res0,resMax:w.resMax}));
function tuneWeapon(i,plain,sil){ // sil: the campaign gives everybody a silenced side arm
  const w=W[i],u=plain?{}:PROF.upg[w.id]||{},q=upgFor(w);Object.assign(w,W0[i]);
  applyAtt(w,plain?{}:sil&&w.id==='pistol'?{...PROF.att[w.id],muzzle:'sil'}:PROF.att[w.id]||{});if(plain&&w.dmgD)w.dmg=w.dmgD; // dmgD: damage in a duel, where nothing but a head shot or the sniper rifle may kill at once
  if(q[0]==='mag'){w.res0+=u.mag||0;w.resMax+=u.mag||0;return;} // thrown things: one more in the pocket per level
  const c=1-.08*(u.ctl||0);w.dmg*=1+.04*(u.dmg||0);w.kick*=c;w.spread*=c;w.bloom*=c;w.reload/=1+.07*(u.rel||0);if(u.mag&&isFinite(w.mag))w.mag=Math.ceil(w.mag*(1+.1*u.mag));
}
const tuneAll=sil=>W.forEach((w,i)=>tuneWeapon(i,duel(),sil)); // in a duel upgrades and attachments do not count: same weapons for both

// ---- class: fills MOD (42-player.js) at the start of a match
function applyClass(){
  resetMod();const C=CLASSES[PROF.cls],S=SKILLS[C.skill],l=clsLevel(PROF.cls).l;Object.assign(MOD,C.mod);
  MOD.hp+=2*(l-1);MOD.cool*=1-.02*(l-1);
  const v=vestOn();if(v){const q=vestStat(v,PROF.vests[v]);MOD.cut=q.cut;MOD.sh=q.sh;MOD.rg=q.rg;MOD.blast*=q.blast;MOD.speed*=q.spd;}
  skillEnd();skillClear();tuneAll(game.mode==='camp');
  game.skill={id:C.skill,name:S.name,cd:0,cdMax:Math.round(S.cd*MOD.cool),on:0,onMax:S.dur};
}

const missions=()=>typeof MISSIONS==='undefined'?[]:MISSIONS;
// ---------------------------------------------------------------- XP, medals
let mkN=0,mkT=-9,lastKill=-9,life=0; // kills in a row, time of the last one, kills since the last fall
function gainXp(xp){
  if(!(xp>0))return;xp=Math.round(xp);game.xpM=(game.xpM||0)+xp;PROF.clsXp[PROF.cls]=(PROF.clsXp[PROF.cls]||0)+xp;
  if(PROF.lvl<LVL_MAX){PROF.xp+=xp;while(PROF.lvl<LVL_MAX&&PROF.xp>=lvlNeed(PROF.lvl)){PROF.xp-=lvlNeed(PROF.lvl);PROF.lvl++;const b=lvlBonus(PROF.lvl);PROF.cr+=b;game.crM=(game.crM||0)+b;
    (game.ups=game.ups||[]).push(...unlocksAt(PROF.lvl));grant();pushMedal('livello','Livello '+PROF.lvl,0);}if(PROF.lvl>=LVL_MAX)PROF.xp=0;}
  if(time-savT>4)profSave();
}
function pushMedal(id,label,xp){const q=game.medals||(game.medals=[]);q.push({id,label,xp});if(q.length>8)q.shift();} // the HUD takes them out one by one
function medal(id){const m=MEDALS[id];PROF.med[id]=(PROF.med[id]||0)+1;pushMedal(id,m[0],m[2]);gainXp(m[2]);}
// Something worth XP happened to the local player: type 'kill' | 'head' | anything else ('zona', 'obiettivo', 'ondata'...: shown as a medal with its label)
function award(type,xp,label){
  gainXp(+xp||0);
  if(type!=='kill'&&type!=='head'){const id=Object.hasOwn(MEDALS,type)?type:'obiettivo';PROF.med[id]=(PROF.med[id]||0)+1;pushMedal(id,label||MEDALS[id][0],Math.round(+xp||0));return;}
  const w=W[curW];stat('kills');life++;if(life>(PROF.stats.serie||0))PROF.stats.serie=life;
  if(w.cool>0)PROF.wk[w.id]=(PROF.wk[w.id]||0)+1;
  if(type==='head'){stat('heads');medal('testa');}
  if(w.melee&&w.cool>0)medal('lama');
  else if(w.cool>0&&!w.grenade&&_e.distanceTo(player.pos)>40)medal('lontano'); // _e = where the last shot landed
  if(xp>=1000)medal('gigante');
  if(time-lastKill<.05)medal('multipla');lastKill=time;
  mkN=time-mkT<4?mkN+1:1;mkT=time;if(mkN===2)medal('doppia');else if(mkN===3)medal('tripla');else if(mkN>3)medal('strage');
  if(life===5)medal('serie5');else if(life===10)medal('serie10');else if(life%20===0)medal('serie20');
}
function profDeath(){life=0;stat('falls');skillEnd();}
// End of the match: what the local player earns; the end screen shows it. r = result of endMatch(), or null if the match broke off
function matchReward(r){
  const rows=[['Combattimento',game.xpM||0]],add=(t,x)=>{if(x>0){rows.push([t,x]);gainXp(x);}};let cr=Math.round((game.xpM||0)*.15)+(r?50:0),stars=0;
  const mi=game.mode==='camp'&&missions().find(m=>m.id===game.mission);
  if(r){stat('games');stat('minutes',Math.round(((game.t0?time-game.t0:0))/60));
    if(r.win){stat('wins');medal('vittoria');cr+=150;}
    if(mi){if(r.win){stars=clamp(Math.floor(+r.stars)||1,1,3);const first=!PROF.done[mi.id],k=first?1:.4;add('Missione compiuta',Math.round((mi.xp||1500)*k));if(stars>1)add('Stelle',stars*150);cr+=Math.round((mi.cr||300)*k);PROF.done[mi.id]=Math.max(PROF.done[mi.id]||0,stars);}}
    else if(game.mode==='coop')add('Ondate superate',Math.max(0,game.wave-1)*150);
    else add(r.win?'Vittoria':'Partita conclusa',r.win?1000:400);}
  if(game.score>(PROF.stats.best||0))PROF.stats.best=game.score;
  PROF.cr+=cr;const out={xp:game.xpM||0,cr:cr+(game.crM||0),stars,rows,ups:game.ups||[]};profSave();return out;
}

// ---------------------------------------------------------------- active abilities
// The player who uses one applies the personal part at once; what the others see goes through skillWorld() on the host and skillShow() on everybody
const near=(a,x,z,r)=>Math.hypot(a.x-x,a.z-z)<r;
const roomAt=(x,z,y,r=.38)=>!colliders.some(c=>c.max.y>y+.34&&c.min.y<y+1.6&&x>c.min.x-r&&x<c.max.x+r&&z>c.min.z-r&&z<c.max.z+r); // can somebody stand here with the feet at y?
function useSkill(){
  const s=game.skill,P=player;if(!s||s.cd>0||game.state!=='playing'||!P.alive)return;const D=SKILLS[s.id];
  s.cd=s.cdMax;s.on=D.dur;SND.adren();feed(D.name);stat('skills');
  if(s.id==='adren')P.adrenT=Math.max(P.adrenT,D.dur);
  else if(s.id==='corazza'){P.shield=shieldMax();MOD.resist=.5;SND.shieldUp();}
  else if(s.id==='ombra'){P.cloak=1;ghost(vm,true);skAmmo=W[curW].ammo;}
  if(s.id!=='adren'&&s.id!=='corazza')skillSend(s.id);
}
function skillSend(k){const p=player.pos;if(isGuest())mpToHost(['sk',k]);else skillWorld(k,me(),p.x,p.z,p.y,player.yaw);}
NETH.sk=(from,k)=>{const r=MP.remotes.get(from);if(!r||!r.alive||!['cassa','scan','torretta','ombra','luce'].includes(k))return;
  if(k!=='luce'){if(time-(r.skT??-99)<20)return;r.skT=time;}skillWorld(k,from,r.pos.x,r.pos.z,r.pos.y,r.yaw);};
NETA.ska=(k,by,x,z)=>{if(typeof k==='string'&&Number.isFinite(x)&&Number.isFinite(z))skillShow(k,by,x,z);};
let skAmmo=0,skClock=0;const crates=[],turrets=[],scanned=new Map();let scanT=0,scanC=0;
function skillWorld(k,by,x,z,y,yaw){ // host / single player
  if(k==='torretta'||k==='cassa'){ // a free spot in front of the player
    let tx=x,tz=z;for(const [d,a] of [[2,0],[2,.6],[2,-.6],[1.2,0],[1.4,1.6],[1.4,-1.6]]){const qx=x-Math.sin(yaw+a)*d,qz=z-Math.cos(yaw+a)*d;if(roomAt(qx,qz,0,.5)){tx=qx;tz=qz;break;}}x=tx;z=tz;}
  if(k==='torretta'){
    const old=turrets.findIndex(t=>t.by===by);if(old>=0)turretOff(old);
    const n=spawnSoldier(ET.torretta?'torretta':'fante',{team:duel()&&by!==me()?'e':'a',owner:by,x,z,hold:true,name:'Torretta'});n.yaw=yaw+Math.PI;n.fireT=.6;turrets.push({n,by,end:skClock+35});
  }
  mpEv(['ska',k,by,r2(x),r2(z)]);skillShow(k,by,x,z);
}
function turretOff(i){const {n}=turrets[i];turrets.splice(i,1);if(npcs.includes(n)&&n.alive){sparks(n.obj.position,14,3);removeSoldier(n);}} // removed, not killed: no points for the enemy
function skillShow(k,by,x,z){
  const r=by===me()?null:MP.remotes.get(by),foe=duel()&&by!==me();
  if(k==='scan'){if(!foe){scanT=SKILLS.scan.dur;scanC=0;if(r)feed(r.name+': scansione');}}
  else if(k==='cassa'){if(foe)return;const g=new THREE.Group(),mk=(geo,m,y)=>{const e=new THREE.Mesh(geo,m);e.position.y=y;e.castShadow=true;g.add(e);};
    mk(B(.8,.4,.5),M.frame,.2);mk(B(.82,.05,.52),M.glowG,.3);mk(B(.12,.02,.36),M.glowG,.41);mk(B(.36,.02,.12),M.glowG,.41);
    const ri=new THREE.Mesh(new THREE.RingGeometry(CRATE_R-.12,CRATE_R,48),M.glowG);ri.rotation.x=-Math.PI/2;ri.position.y=.03;g.add(ri);
    g.position.set(x,groundAt(x,z,2),z);scene.add(g);crates.push({g,x,z,end:skClock+SKILLS.cassa.dur,am:0});}
  else if(k==='ombra'){if(r){r.cloakU=time+SKILLS.ombra.dur;ghost(r.obj,true);r.gh=true;}}
  else if(k==='luce'){if(r)r.cloakU=0;}
  else if(k==='torretta'&&r)feed((foe?"L'avversario":r.name)+' ha piazzato una torretta');
}
const CRATE_R=4.5,ghostMat=new THREE.MeshBasicMaterial({color:0x6fc8e8,transparent:true,opacity:.13,depthWrite:false,blending:THREE.AdditiveBlending});
function ghost(o,on){o.traverse(m=>{if(!m.isMesh)return;if(on){if(!m.userData.m0){m.userData.m0=m.material;m.material=ghostMat;}}else if(m.userData.m0){m.material=m.userData.m0;delete m.userData.m0;}});}
// x-ray: every mesh of an enemy gets a twin drawn over the walls, for as long as the scan lasts
const xrayMat=new THREE.MeshBasicMaterial({color:0xff4a2a,transparent:true,opacity:.42,depthTest:false,depthWrite:false,fog:false,toneMapped:false});
function xray(o){if(scanned.has(o))return;const l=[];o.traverse(m=>{if(m.isMesh&&!m.isInstancedMesh&&m.material!==xrayMat)l.push(m);});scanned.set(o,l.map(m=>{let c;if(m.isSkinnedMesh){c=new THREE.SkinnedMesh(m.geometry,xrayMat);c.bind(m.skeleton,m.bindMatrix);}else c=new THREE.Mesh(m.geometry,xrayMat);c.frustumCulled=m.frustumCulled;c.renderOrder=890;m.add(c);return c;}));}
function xrayOff(){for(const l of scanned.values())l.forEach(m=>m.removeFromParent());scanned.clear();}
function skillEnd(){ // the personal part is over (time, death, new match)
  const s=game.skill;if(s)s.on=0;if(player.cloak){player.cloak=0;skillSend('luce');}ghost(vm,false);MOD.resist=0;
}
function skillClear(){crates.forEach(c=>{scene.remove(c.g);c.g.traverse(m=>{if(m.isMesh)m.geometry.dispose();});});crates.length=turrets.length=0;scanT=0;xrayOff();mkN=life=0;for(const r of MP.remotes.values())r.cloakU=0;}
function skillTick(dt){ // every frame while the local player is in the match
  const s=game.skill,P=player;if(!s)return;
  skClock+=dt;s.cd=Math.max(0,s.cd-dt);
  if(s.on>0){s.on=Math.max(0,s.on-dt);
    if(s.id==='ombra'&&P.cloak){const a=W[curW].ammo;if(a<skAmmo){s.on=0;feed('Ti sei scoperto');}skAmmo=a;}
    if(s.on===0&&s.id!=='cassa')skillEnd();}
  if(scanT>0){scanT=Math.max(0,scanT-dt);scanC-=dt;if(scanC<=0){scanC=.25;for(const n of npcs)if(n.alive&&n.team!=='a')xray(n.obj);for(const d of drones)if(d.alive)xray(d.obj);if(duel())for(const r of MP.remotes.values())if(r.alive&&!(time<r.cloakU))xray(r.obj);}
    xrayMat.opacity=.42*Math.min(1,scanT)*(.85+.15*Math.sin(time*9));if(scanT===0)xrayOff();}
  game.scanT=scanT;
  for(let i=crates.length-1;i>=0;i--){const c=crates[i];
    if(skClock>c.end){scene.remove(c.g);crates.splice(i,1);continue;}
    if(P.alive&&near(P.pos,c.x,c.z,CRATE_R)){P.hp=Math.min(P.maxHp,P.hp+16*dt);c.am-=dt;if(c.am<=0){c.am=2.5;for(const w of ownedW())if(!w.grenade&&w.reserve<w.resMax)w.reserve=Math.min(w.resMax,w.reserve+Math.ceil(w.mag*.5));}}
    if(!isGuest())for(const n of npcs)if(n.alive&&n.team==='a'&&near(n.obj.position,c.x,c.z,CRATE_R))n.hp=Math.min(n.maxHp,n.hp+20*dt);}
  if(!isGuest())for(let i=turrets.length-1;i>=0;i--)if(skClock>turrets[i].end||!turrets[i].n.alive)turretOff(i);
  for(const r of MP.remotes.values())if(r.gh&&!(time<r.cloakU)){r.gh=false;ghost(r.obj,false);}
}
