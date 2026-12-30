/* ================================================================== END OF THE MATCH */
// html may come from another player's browser: only its text is used, one line per <br>
const plainLines=html=>String(html||'').split(/<br\s*\/?>/i).map(s=>(new DOMParser().parseFromString(s,'text/html').body.textContent||'').replace(/\s+/g,' ').trim()).filter(Boolean).slice(0,8);
let endT=[]; // timers of the counters
function endScreen(h3,h1,html,r){
  game.state='dead';mouse.l=mouse.r=false;vm.visible=false;$('deadh3').textContent=h3;$('deadh1').textContent=h1;
  if(game.score>game.best){game.best=game.score;try{localStorage.setItem('up_best',game.best);}catch(_){}}
  const lines=plainLines(html),w=matchReward(r||null);skillEnd();
  game.end={h3,h1,lines,stars:w.stars,xp:w.xp,cr:w.cr,rows:w.rows,ups:w.ups,win:r?r.win:null,camp:game.mode==='camp',lvl:PROF.lvl,up:PROF.lvl-game.lv0}; // the headset draws this too
  $('deadtxt').innerHTML=lines.map(esc).join('<br>');
  const next=game.end.camp&&r&&r.win&&nextMission(game.mission);
  show('endnext',!!next&&!MP.on);show('retry',!MP.on);show('endstars',game.end.camp);
  $('dead').className='ov hidden '+(r&&r.win===true?'win':r&&r.win===false?'lose':'');
  setTimeout(()=>{if(game.state!=='dead')return;show('dead',true);show('hud',false);if(document.pointerLockElement)document.exitPointerLock();endAnim();},1400);
}
function endAnim(){ // stars one by one, then XP and credits count up, then the unlocks
  endT.forEach(clearTimeout);endT=[];const E=game.end,at=(ms,f)=>endT.push(setTimeout(f,ms));
  [...$('endstars').children].forEach((s,i)=>{s.classList.remove('on');if(i<E.stars)at(250+i*320,()=>{s.classList.add('on');SND.pickup();});});
  $('endrows').innerHTML=E.rows.map(([t,x])=>'<div><span>'+esc(t)+'</span><b>+'+fmtN(x)+'</b></div>').join('');
  $('endups').innerHTML='';const t0=performance.now()+(E.stars?E.stars*320:0)+250;
  const run=()=>{if(game.end!==E||$('dead').classList.contains('hidden'))return;const k=clamp((performance.now()-t0)/1300,0,1),e=1-(1-k)*(1-k);$('endxp').textContent='+'+fmtN(Math.round(E.xp*e));$('endcr').textContent='+'+fmtN(Math.round(E.cr*e));
    $('endbar').style.width=(PROF.lvl>=LVL_MAX?100:PROF.xp/lvlNeed(PROF.lvl)*100*e)+'%';if(k<1)requestAnimationFrame(run);};run();
  $('endlvl').textContent=PROF.lvl;$('endneed').textContent=PROF.lvl>=LVL_MAX?'Livello massimo':fmtN(lvlNeed(PROF.lvl)-PROF.xp)+' XP al livello '+(PROF.lvl+1);
  at(1700+E.stars*320,()=>{$('endups').innerHTML=E.ups.slice(0,4).map(u=>'<li>'+esc(u)+'</li>').join('');});
}
const mpEndScreen=msg=>{if(game.state!=='dead')endScreen('Partita interrotta','PARTITA TERMINATA',msg,null);}; // already over: the result stays
function timeUp(){ // time is over: the mode may have its own verdict
  game.timeLeft=0;const m=MODES[game.mode];if(m.timeUp){m.timeUp();return;}
  endMatch({win:null,h3:'Tempo scaduto',h1:'FINE DELLA PARTITA',w:game.wave,k:game.kills,s:game.score});
}
function finishMatch(r){ // every player: r comes from endMatch() of the host
  if(duel()){const my=game.duel[MP.id]||0,opp=Object.keys(game.duel).reduce((a,id)=>a+(+id!==MP.id?game.duel[id]:0),0);
    endScreen('Tempo scaduto',my>opp?'HAI VINTO':my<opp?'HAI PERSO':'PAREGGIO','Eliminazioni: tu '+my+', avversario '+opp+'<br>Cadute: '+(game.deaths||0),{...r,win:my>opp?true:my<opp?false:null});return;}
  endScreen(r.h3||'',r.h1||'',r.html||((game.mode==='coop'?'Ondata raggiunta: '+(r.w||1)+'<br>':'')+'Nemici abbattuti: '+(r.k||0)+'<br>Punteggio'+(MP.on?' squadra':'')+': '+(r.s||0)+(game.best?' (record '+Math.max(game.best,r.s||0)+')':'')+'<br>Cadute: '+(game.deaths||0)),r);
}
const nextMission=id=>{const l=missions(),i=l.findIndex(m=>m.id===id),n=l[i+1];return i>=0&&n&&n.c===l[i].c?n:null;}; // of the same campaign
$('endnext').onclick=()=>{const n=nextMission(game.mission);quitToMenu();if(n){menuPick=n.id;nav('camp');}};
$('endmenu').onclick=()=>quitToMenu();
