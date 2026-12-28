/* ================================================================== END OF THE MATCH */
function endScreen(h3,h1,html){
  game.state='dead';mouse.l=mouse.r=false;vm.visible=false;$('deadh3').textContent=h3;$('deadh1').textContent=h1;$('deadtxt').innerHTML=html;$('retry').textContent=MP.on?'Torna al menu':'Riprova';
  if(game.score>game.best){game.best=game.score;try{localStorage.setItem('up_best',game.best);}catch(_){}}
  setTimeout(()=>{show('dead',true);show('hud',false);if(document.pointerLockElement)document.exitPointerLock();},1400);
}
const mpEndScreen=html=>endScreen('Partita interrotta','PARTITA TERMINATA',html);
const best=s=>game.best?' &nbsp;·&nbsp; Record: <b>'+Math.max(game.best,s)+'</b>':'';
function timeUp(){ // time is over: the mode may have its own verdict
  game.timeLeft=0;const m=MODES[game.mode];if(m.timeUp){m.timeUp();return;}
  endMatch({win:null,h3:'Tempo scaduto',h1:'FINE DELLA PARTITA',w:game.wave,k:game.kills,s:game.score});
}
function finishMatch(r){ // every player: r comes from endMatch() of the host
  if(duel()){const my=game.duel[MP.id]||0,opp=Object.keys(game.duel).reduce((a,id)=>a+(+id!==MP.id?game.duel[id]:0),0);
    endScreen('Tempo scaduto',my>opp?'HAI VINTO':my<opp?'HAI PERSO':'PAREGGIO','Eliminazioni: tu <b>'+my+'</b> &nbsp;·&nbsp; avversario <b>'+opp+'</b><br>Cadute: <b>'+(game.deaths||0)+'</b>');return;}
  endScreen(r.h3||'',r.h1||'',r.html||((game.mode==='coop'?'Ondata raggiunta: <b>'+(r.w||1)+'</b> &nbsp;·&nbsp; ':'')+'Nemici abbattuti: <b>'+(r.k||0)+'</b><br>Punteggio '+(MP.on?'squadra':'')+': <b>'+(r.s||0)+'</b> &nbsp;·&nbsp; Cadute: <b>'+(game.deaths||0)+'</b>'+best(r.s||0)));
}

