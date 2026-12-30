/* ================================================================== TOUCH CONTROLS */
/* global zoomK */
let tchOn=false,jid=null,lid=null,jx=0,jy=0,lx=0,ly=0,TEDIT=false,TEDIT_FROM='menu';
const TL=(()=>{try{return JSON.parse(localStorage.getItem('up_tl')||'{}')||{};}catch(e){return {};}})(); // saved button layout: {s: scale, p: {id: [x,y] as fractions of the screen}}
const JR=56;
function tchReset(){jid=lid=null;tj.x=tj.y=0;tj.sprint=tj.jump=tj.crouch=false;mouse.l=mouse.r=false;$('jbase').style.display='none';document.querySelectorAll('.tb.on:not(.wb)').forEach(e=>e.classList.remove('on'));}
function tchShow(on){if(on===tchOn)return;tchOn=on;$('touch').classList.toggle('hidden',!on);if(!on)tchReset();}
// aim help (touch only): the view turns slower over an enemy and, while aiming or firing, leans softly towards it. Strength 0..1 from the settings
const aimHelp=()=>+$('aassist').value||0;
let afOn=false; // the automatic fire is holding the trigger
function touchAssist(dt){
  const k=aimHelp(),w=W[curW],live=game.state==='playing';
  if(live&&k>0&&aimT.u&&aimT.ang<.09&&!w.grenade&&(adsT>.5||mouse.l)){const q=1-Math.exp(-dt*k*(adsT>.5?5:2.6)*(1-aimT.ang/.09)),dy=angDiff(aimT.yaw,player.yaw),dp=aimT.pit-player.pitch;if(!aimT.on){player.yaw+=dy*q;player.pitch=clamp(player.pitch+dp*q,-1.5,1.5);}}
  const af=live&&$('autofire').checked&&aimT.on&&!w.grenade&&!w.shield&&!w.rocket&&!w.gl&&w.ammo>0&&aimT.dist<Math.min(w.range,w.pellets>1?w.fall[1]*.5:70);
  if(af){mouse.l=true;if(!w.auto&&w.cool<=0)mouse.buf=.1;afOn=true;}else if(afOn){afOn=false;if(!$('tb_fire').classList.contains('on'))mouse.l=false;}
}
function touchHud(w,s,g,gn){ // state of the buttons
  setCls('tb_take','hidden',!(game.swapId||game.use||TEDIT));setCls('tb_reload','hot',!w.melee&&!w.grenade&&!w.reloading&&w.ammo<=w.mag*.2&&w.reserve>0);setCls('tb_crouch','sl',player.sprinting||player.slideT>0);
  const b=$('tb_gren').firstChild,h=wSvg(g?g.id:'gren');if(b._h!==h){b._h=h;b.innerHTML=h;}setTxt('tgn',gn);setCls('tb_gren','no',!gn);setCls('jbase','run',tj.sprint);
  setCls('tb_skill','hidden',!(s||TEDIT));if(!s)return;
  const cd=Math.max(0,+s.cd||0),wait=cd>0&&!s.on,e=$('tb_skill').children[1],q=gSvg(skGlyph(s.id+' '+s.name));if(e._h!==q){e._h=q;e.innerHTML=q;}
  setCss('tb_skill','--p',wait?_hq(1-cd/(s.cdMax||1)):1);setTxt('tsk',wait?Math.ceil(cd):'');setCls('tb_skill','wait',wait);setCls('tb_skill','rdy',!wait&&!s.on);setCls('tb_skill','using',s.on);
}
if(TOUCH){
  $('tc').append($('radio')); // on phones the radio sits under the scores: the bottom belongs to the buttons
  const cap=(el,e)=>{try{el.setPointerCapture(e.pointerId);}catch(_){}};
  const z=$('tzone'),jb=$('jbase'),jk=$('jknob');
  const lookBy=(dx,dy)=>{const k=.0044*sens*(1-adsT*(1-SET.ads))*(typeof zoomK==='function'?zoomK():1)*(aimT.u&&aimT.ang<.05?1-.5*aimHelp()*(1-aimT.ang/.05):1);player.yaw-=dx*k;player.pitch=clamp(player.pitch-dy*k*(SET.invy?-1:1),-1.5,1.5);mouse.dx+=dx;mouse.dy+=dy;};
  const standUp=()=>{if(tj.crouch){tj.crouch=false;$('tb_crouch').classList.remove('on');}}; // the button stays down by itself: running or jumping gets you up
  const stick=e=>{let dx=e.clientX-jx,dy=e.clientY-jy;const l=Math.hypot(dx,dy);if(l>JR){dx*=JR/l;dy*=JR/l;}
    jk.style.transform='translate('+dx+'px,'+dy+'px)';
    const was=tj.sprint;stickMove(dx/JR,-dy/JR,.12);if(tj.sprint&&!was)standUp();};
  z.addEventListener('pointerdown',e=>{if(TEDIT)return;e.preventDefault();cap(z,e);
    if(e.isPrimary)jid=lid=null; // first finger on the screen: if the phone lost the release of an earlier one, stick and view would stay blocked
    if((SET.lefty?innerWidth-e.clientX:e.clientX)<innerWidth*.45&&jid===null){jid=e.pointerId;jx=e.clientX;jy=e.clientY;jb.style.left=jx+'px';jb.style.top=jy+'px';jb.style.display='block';stick(e);}
    else if(lid===null){lid=e.pointerId;lx=e.clientX;ly=e.clientY;}});
  z.addEventListener('pointermove',e=>{
    if(e.pointerId===jid)stick(e);
    else if(e.pointerId===lid){lookBy(e.clientX-lx,e.clientY-ly);lx=e.clientX;ly=e.clientY;}});
  const end=e=>{if(e.pointerId===jid){jid=null;tj.x=tj.y=0;tj.sprint=false;jb.style.display='none';jk.style.transform='';}else if(e.pointerId===lid)lid=null;};
  z.addEventListener('pointerup',end);z.addEventListener('pointercancel',end);
  const bind=(el,dn,up,look)=>{ // look: dragging the pressed button turns the view (fire + look with one thumb)
    el.addEventListener('pointerdown',e=>{if(TEDIT)return;e.preventDefault();cap(el,e);if(look){el._lp=e.pointerId;el._lx=e.clientX;el._ly=e.clientY;}dn(el);});
    if(look)el.addEventListener('pointermove',e=>{if(TEDIT||el._lp!==e.pointerId)return;lookBy(e.clientX-el._lx,e.clientY-el._ly);el._lx=e.clientX;el._ly=e.clientY;});
    const u=e=>{if(el._lp===e.pointerId)el._lp=null;if(up&&!TEDIT)up(el);};
    el.addEventListener('pointerup',u);el.addEventListener('pointercancel',u);
  };
  bind($('tb_fire'),b=>{mouse.l=true;mouse.buf=.18;b.classList.add('on');},b=>{mouse.l=false;b.classList.remove('on');},true);
  bind($('tb_aim'),b=>{mouse.r=!mouse.r;b.classList.toggle('on',mouse.r);},null,true);
  bind($('tb_jump'),b=>{standUp();tj.jump=true;b.classList.add('on');},b=>{tj.jump=false;b.classList.remove('on');});
  bind($('tb_crouch'),b=>{tj.crouch=!tj.crouch;b.classList.toggle('on',tj.crouch);});
  bind($('tb_reload'),()=>startReload(W[curW]));
  bind($('tb_gren'),b=>{b.classList.add('on');quickGrenade();},b=>b.classList.remove('on'),true);
  bind($('tb_skill'),b=>{b.classList.add('on');useSkill();},b=>b.classList.remove('on'),true);
  bind($('tb_take'),()=>useKey());
  bind($('tb_pause'),()=>pauseGame());
  document.querySelectorAll('.wb').forEach(b=>bind(b,()=>switchWeapon(+b.dataset.w)));
  // layout editor: drag every button where you like, pick a size, it is saved on the phone
  const TL_IDS=['tb_fire','tb_aim','tb_jump','tb_crouch','tb_reload','tb_gren','tb_skill','tb_take','tb_pause','wbs'];
  const sideX=x=>SET.lefty?1-x:x; // the layout is saved as a right-handed one
  function tlApply(){const s=TL.s||1;
    for(const id of TL_IDS){const el=$(id),p=TL.p&&TL.p[id];
      if(p){el.style.left=sideX(p[0])*100+'%';el.style.top=p[1]*100+'%';el.style.right=el.style.bottom='auto';el.style.transform='translate(-50%,-50%) scale('+s+')';}
      else{el.style.left=el.style.top=el.style.right=el.style.bottom='';el.style.transform=s!==1?'scale('+s+')':'';}}}
  const tlSave=()=>{try{localStorage.setItem('up_tl',JSON.stringify(TL));}catch(_){}};
  let drag=null;
  for(const id of TL_IDS){const el=$(id);
    el.addEventListener('pointerdown',e=>{if(!TEDIT)return;e.preventDefault();cap(el,e);drag={id,pid:e.pointerId};});
    el.addEventListener('pointermove',e=>{if(!TEDIT||!drag||drag.id!==id||e.pointerId!==drag.pid)return;(TL.p=TL.p||{})[id]=[sideX(clamp(e.clientX/innerWidth,.04,.96)),clamp(e.clientY/innerHeight,.2,.94)];tlApply();});
    const up=()=>{if(drag&&drag.id===id){drag=null;tlSave();}};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);}
  const edOpen=()=>{TEDIT=true;TEDIT_FROM=game.state;show('menu',false);show('pause',false);show('keysm',false);for(const i of ['tb_take','tb_skill'])setCls(i,'hidden',false);const t=$('touch');t.classList.remove('hidden');t.classList.add('edit');show('tedit',true);$('tsz').value=TL.s||1;tchOn=true;hudWeapon();touchHud(W[curW],game.skill||{id:''},throwSlot(),grenLeft());};
  const edClose=()=>{TEDIT=false;$('touch').classList.remove('edit');show('tedit',false);tlSave();show(TEDIT_FROM==='paused'?'pause':'menu',true);show('keysm',true);for(const i of ['tb_take','tb_skill'])setCls(i,'hidden',true);};
  $('tlbtn').onclick=edOpen;$('tldone').onclick=edClose;
  $('tlreset').onclick=()=>{TL.p={};TL.s=1;$('tsz').value=1;tlApply();tlSave();};
  $('tsz').oninput=()=>{TL.s=+$('tsz').value;tlApply();};
  if(!TL.v){TL.v=1;TL.p={};} // the old layout was made for other buttons
  tlApply();$('lefty').addEventListener('input',tlApply);
  {const l=$('adssens').closest('label');l.insertAdjacentHTML('afterend','<label class="'+l.className+'">Aiuto alla mira<input id="aassist" type="range" min="0" max="1" step="0.05" value="0.6"></label><label class="'+l.className+'">Fuoco automatico<input id="autofire" type="checkbox"></label>');}
  for(const id of ['aassist','autofire']){SET_IDS.push(id);$(id).addEventListener('input',()=>$('sens').dispatchEvent(new Event('input')));} // saved together with the other settings
  addEventListener('resize',()=>{if(innerHeight>innerWidth)pauseGame();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGame();if(AC&&!VR.on){if(document.hidden)AC.suspend();else AC.resume();}}); // no rain and wind from a game that is no longer on the screen
}

