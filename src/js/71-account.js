/* ================================================================== ACCOUNT: name and password, the progress is kept by the server */
// up_acc={user,rev,dirty,out}: who is signed in here. up_prof is then the local copy of that account; what was earned without an account waits in up_prof_guest
let ACC=null,accOn=false,accT=0,accBusy=false,accNew=false,accS='';
try{const a=JSON.parse(lsGet('up_acc')||'null');if(a&&typeof a.user==='string')ACC={user:a.user,rev:+a.rev||0,dirty:!!a.dirty,out:!!a.out};}catch(_){}
const accIn=()=>!!ACC&&!ACC.out;
const lsDel=k=>{try{localStorage.removeItem(k);}catch(_){}};
const accKeep=()=>{if(ACC)lsSet('up_acc',JSON.stringify(ACC));else lsDel('up_acc');};
const accData=()=>({...PROF,stats:{...PROF.stats,best:Math.max(game.best,PROF.stats.best||0)}});
if(ACC&&!ACC.dirty)accS=JSON.stringify(accData());
async function api(what,body,keep){
  try{const r=await fetch('/api/'+what,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body||{}),keepalive:!!keep,signal:AbortSignal.timeout(25000)});
    return {...await r.json(),st:r.status};}catch(e){return {st:0,error:'Il server non risponde. Riprova tra poco'};}
}
// The best of the two: no device can take away what another one earned. Credits too, so after a real conflict a purchase may come for free
function profMerge(a,b){
  a=profClean(a);b=profClean(b);
  const m=(x,y,k)=>typeof x==='number'&&typeof y==='number'?Math.max(x,y):Array.isArray(x)?(k==='own'||k==='attOwn'?[...new Set(x.concat(y))]:x):x&&y&&typeof x==='object'?Object.fromEntries([...new Set([...Object.keys(x),...Object.keys(y)])].map(q=>[q,m(x[q],y[q],q)])):x||y;
  const r=m(a,b);if(a.lvl!==b.lvl)r.xp=(a.lvl>b.lvl?a:b).xp;return r;
}
function profLoad(o){
  Object.assign(PROF,profClean(o));grant();if(!clsOpen(PROF.cls))PROF.cls='assalto';
  game.best=PROF.stats.best||0;lsSet('up_best',game.best);lsSet('up_prof',JSON.stringify(PROF));
  opKey=showKey='';if(game.state==='menu'){tuneAll();clsSel=PROF.cls;kitSlot=-1;mpSync();drawScr();}
}
// ---- to the server: at most every 10 seconds, and when the page goes away
function accDirty(){
  if(!ACC||JSON.stringify(accData())===accS)return;
  if(!ACC.dirty){ACC.dirty=true;accKeep();}
  if(!accT&&!accBusy)accT=setTimeout(accPush,10000);
}
async function accPush(keep){
  clearTimeout(accT);accT=0;if(!accIn()||!ACC.dirty||accBusy)return;
  const who=ACC,data=accData();accBusy=true;who.dirty=false; // in up_acc it stays marked until the answer: if the page dies now, the next start sends it again
  const r=await api('save',{rev:who.rev,data},keep===true);accBusy=false;if(ACC!==who)return;
  if(r.st===200){who.rev=r.rev;accS=JSON.stringify(data);}
  else{who.dirty=true;if(r.st===409){who.rev=r.rev;profLoad(profMerge(accData(),r.data));}else if(r.st===401)accLost();}
  accKeep();if(who.dirty&&!who.out)accT=setTimeout(accPush,r.st===200?10000:r.st===409?200:30000);
  if(scr==='prof'&&game.state==='menu')drawScr();
}
for(const ev of ['pagehide','visibilitychange'])addEventListener(ev,()=>{if(ev==='pagehide'||document.hidden){accDirty();accPush(true);}});
function accLost(){ACC.out=true;accKeep();feed('Accesso scaduto: entra di nuovo per salvare i progressi');accUI();}
// ---- the account answers: its progress becomes the one of this device, plus what this device had not sent yet
function accEnter(r){
  const late=ACC&&ACC.user===r.user&&(ACC.dirty||accBusy);if(!ACC)lsSet('up_prof_guest',JSON.stringify(accData()));
  ACC={user:r.user,rev:r.rev,dirty:false,out:false};accKeep();lsSet('up_name',r.user);
  profLoad(late?profMerge(accData(),r.data):r.data);accS=late?'':JSON.stringify(accData());accDirty();accPush();accUI();
}
async function accBoot(){
  if(location.protocol==='file:')return; // opened with a double click: no server
  const r=await api('me');accOn=r.st>0&&!r.off;
  if(r.st===200&&!r.off){if(r.user)accEnter(r);else if(accIn())accLost();}
  else if(ACC&&!r.off)setTimeout(accBoot,30000);
  accUI();
}
function accUI(){
  const on=accIn();show('accbtn',accOn&&!on);$('mpname').readOnly=on;if(on)$('mpname').value=ACC.user;
  if(game.state==='menu')drawScr();
}
const accCard=()=>accIn()?'<div class="acc"><span><b>'+esc(ACC.user)+'</b><small>'+(ACC.dirty?'Progressi in attesa di essere salvati':'Progressi salvati nel tuo account')+'</small></span>'+btn('accout','Esci','btn sec')+'</div>'
  :(accOn?'<div class="acc"><span><b>Nessun account</b><small>I progressi restano solo su questo dispositivo</small></span>'+btn('acc','Accedi','btn')+'</div>':'')+'<label class="fld">Nome in codice<input class="inp" id="pname" maxlength="16" autocomplete="off" value="'+esc(myName())+'"></label>';
// ---- the window
function accMode(n){
  accNew=n;$('acct').textContent=n?'Crea account':'Accedi';$('accgo').textContent=n?'Crea account':'Accedi';$('accsw').textContent=n?'Ho già un account':'Crea un account';
  $('accp').autocomplete=n?'new-password':'current-password';show('accnote',n);$('accmsg').textContent='';
}
ACT.acc=()=>{accMode(false);show('accf',true);show('accask',false);$('accu').value=ACC?ACC.user:'';$('accp').value='';$('accshow').checked=false;$('accp').type='password';show('accm',true);if(!TOUCH)$(ACC?'accp':'accu').focus();};
ACT.accout=async()=>{
  const say=t=>{const e=document.querySelector('.acc small');if(e)e.textContent=t;};say('Salvo i progressi');
  accDirty();while(accBusy)await new Promise(r=>setTimeout(r,100));await accPush();
  if(!ACC)return;if(ACC.dirty&&!ACC.out)return say('Progressi non ancora salvati: controlla la connessione e riprova');
  const r=await api('logout');if(r.st!==200)return say(r.error);
  clearTimeout(accT);accT=0;ACC=null;accKeep();lsDel('up_name');let g=null;try{g=JSON.parse(lsGet('up_prof_guest')||'null');}catch(_){}lsDel('up_prof_guest');profLoad(g);$('mpname').value='';accUI();
};
$('accsw').onclick=()=>accMode(!accNew);$('accclose').onclick=()=>show('accm',false);
$('accshow').onchange=()=>{$('accp').type=$('accshow').checked?'text':'password';};
$('accf').onsubmit=async e=>{
  e.preventDefault();if($('accgo').disabled)return;const mk=accNew;$('accgo').disabled=true;$('accmsg').textContent='';
  const r=await api(mk?'register':'login',{user:$('accu').value,pass:$('accp').value,data:mk?accData():undefined});$('accgo').disabled=false;
  if(!r.user){$('accmsg').textContent=r.error||'Il server non risponde. Riprova tra poco';return;}
  const fresh=!ACC;$('accp').value='';accEnter(r);if(mk)lsDel('up_prof_guest'); // a new account starts from the progress of this device
  let g=null;if(fresh&&!mk)try{g=profClean(JSON.parse(lsGet('up_prof_guest')));}catch(_){}
  if(!g||(g.lvl===1&&!g.xp&&!g.stats.games)){show('accm',false);return;}
  $('accasktxt').textContent='Su questo dispositivo ci sono progressi fatti senza account (livello '+g.lvl+'). Il tuo account è al livello '+PROF.lvl+'. Vuoi unirli?';
  $('accyes').onclick=()=>{profLoad(profMerge(accData(),g));lsDel('up_prof_guest');accDirty();accPush();show('accm',false);};
  show('accf',false);show('accask',true);
};
$('accno').onclick=()=>show('accm',false);
