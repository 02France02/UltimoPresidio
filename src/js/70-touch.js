/* ================================================================== TOUCH CONTROLS */
let tchOn=false,jid=null,lid=null,jx=0,jy=0,lx=0,ly=0,TEDIT=false,TEDIT_FROM='menu';
const TL=(()=>{try{return JSON.parse(localStorage.getItem('up_tl')||'{}')||{};}catch(e){return {};}})(); // saved button layout: {s: scale, p: {id: [x,y] as fractions of the screen}}
const JR=56;
function tchReset(){jid=lid=null;tj.x=tj.y=0;tj.sprint=tj.jump=tj.crouch=false;mouse.l=mouse.r=false;$('jbase').style.display='none';document.querySelectorAll('.tb.on:not(.wb)').forEach(e=>e.classList.remove('on'));}
function tchShow(on){if(on===tchOn)return;tchOn=on;$('touch').classList.toggle('hidden',!on);if(!on)tchReset();}
if(TOUCH){
  const cap=(el,e)=>{try{el.setPointerCapture(e.pointerId);}catch(_){}};
  const z=$('tzone'),jb=$('jbase'),jk=$('jknob');
  const lookBy=(dx,dy)=>{const k=.0044*sens*(1-adsT*(1-SET.ads))*zoomK();player.yaw-=dx*k;player.pitch=clamp(player.pitch-dy*k*(SET.invy?-1:1),-1.5,1.5);mouse.dx+=dx;mouse.dy+=dy;};
  const stick=e=>{let dx=e.clientX-jx,dy=e.clientY-jy;const l=Math.hypot(dx,dy);if(l>JR){dx*=JR/l;dy*=JR/l;}
    jk.style.transform='translate('+dx+'px,'+dy+'px)';
    const nx=dx/JR,ny=-dy/JR,m=Math.hypot(nx,ny);tj.x=m<.12?0:nx;tj.y=m<.12?0:ny;tj.sprint=m>.92&&ny>.5;};
  z.addEventListener('pointerdown',e=>{if(TEDIT)return;e.preventDefault();cap(z,e);
    if(e.clientX<innerWidth*.45&&jid===null){jid=e.pointerId;jx=e.clientX;jy=e.clientY;jb.style.left=jx+'px';jb.style.top=jy+'px';jb.style.display='block';stick(e);}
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
  bind($('tb_jump'),b=>{tj.jump=true;b.classList.add('on');},b=>{tj.jump=false;b.classList.remove('on');});
  bind($('tb_crouch'),b=>{tj.crouch=!tj.crouch;b.classList.toggle('on',tj.crouch);});
  bind($('tb_reload'),()=>startReload(W[curW]));
  bind($('tb_take'),()=>takeWeapon());
  bind($('tb_pause'),()=>pauseGame());
  document.querySelectorAll('.wb').forEach(b=>bind(b,()=>switchWeapon(+b.dataset.w)));
  // layout editor: drag every button where you like, pick a size, it is saved on the phone
  const TL_IDS=['tb_fire','tb_aim','tb_jump','tb_crouch','tb_reload','tb_take','tb_pause','wbs'];
  function tlApply(){const s=TL.s||1;
    for(const id of TL_IDS){const el=$(id),p=TL.p&&TL.p[id];
      if(p){el.style.left=p[0]*100+'%';el.style.top=p[1]*100+'%';el.style.right=el.style.bottom='auto';el.style.transform='translate(-50%,-50%) scale('+s+')';}
      else{el.style.left=el.style.top=el.style.right=el.style.bottom='';el.style.transform=s!==1?'scale('+s+')':'';}}}
  const tlSave=()=>{try{localStorage.setItem('up_tl',JSON.stringify(TL));}catch(_){}};
  let drag=null;
  for(const id of TL_IDS){const el=$(id);
    el.addEventListener('pointerdown',e=>{if(!TEDIT)return;e.preventDefault();cap(el,e);drag={id,pid:e.pointerId};});
    el.addEventListener('pointermove',e=>{if(!TEDIT||!drag||drag.id!==id||e.pointerId!==drag.pid)return;(TL.p=TL.p||{})[id]=[clamp(e.clientX/innerWidth,.04,.96),clamp(e.clientY/innerHeight,.2,.94)];tlApply();});
    const up=()=>{if(drag&&drag.id===id){drag=null;tlSave();}};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);}
  const edOpen=()=>{TEDIT=true;TEDIT_FROM=game.state;show('menu',false);show('pause',false);show('keysm',false);$('tb_take').classList.remove('hidden');const t=$('touch');t.classList.remove('hidden');t.classList.add('edit');show('tedit',true);$('tsz').value=TL.s||1;tchOn=true;};
  const edClose=()=>{TEDIT=false;$('touch').classList.remove('edit');show('tedit',false);tlSave();show(TEDIT_FROM==='paused'?'pause':'menu',true);show('keysm',true);$('tb_take').classList.add('hidden');};
  $('tlbtn').onclick=edOpen;$('tldone').onclick=edClose;
  $('tlreset').onclick=()=>{TL.p={};TL.s=1;$('tsz').value=1;tlApply();tlSave();};
  $('tsz').oninput=()=>{TL.s=+$('tsz').value;tlApply();};
  tlApply();
  addEventListener('resize',()=>{if(innerHeight>innerWidth)pauseGame();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGame();});
}

