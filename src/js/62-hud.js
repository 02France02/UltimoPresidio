/* ================================================================== HUD (page) + RADAR */
const hudCache={};function setTxt(id,v){if(hudCache[id]!==v){hudCache[id]=v;$(id).textContent=v;}}
function feed(t){const d=document.createElement('div');d.textContent=t;$('feed').prepend(d);setTimeout(()=>d.remove(),2300);}
function banner(h,p,dur=2.6){mpEv(['ban',h,p||'']);$('bh').textContent=h;$('bp').textContent=p||'';$('banner').style.opacity=1;game.bannerT=dur;}
const fmtT=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
function slotLabel(i){return inv[i]>=0?W[inv[i]].short:'—';}
function updateSlotLabels(){document.querySelectorAll('#slots span').forEach((s,i)=>{s.textContent=keyName(KB['w'+(i+1)][0])+' '+slotLabel(i);});}
function hudWeapon(){
  const slot=inv.indexOf(curW);setTxt('wname',W[curW].name);
  document.querySelectorAll('#slots span').forEach((s,i)=>s.classList.toggle('on',i===slot));
  document.querySelectorAll('.wb').forEach(b=>{const i=+b.dataset.w;b.classList.toggle('on',i===slot);b.classList.toggle('off',inv[i]<0);});
  $('tb_aim').textContent=W[curW].shield?'Scudo':'Mira';updateSlotLabels();
}
const rctx=$('radar').getContext('2d');
function drawRadar(){
  const c=rctx,R0=70;c.clearRect(0,0,150,150);c.save();c.translate(75,75);
  c.beginPath();c.arc(0,0,R0,0,6.283);c.fillStyle='rgba(8,12,10,.5)';c.fill();c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=1.5;c.stroke();
  c.beginPath();c.arc(0,0,R0/2,0,6.283);c.strokeStyle='rgba(255,255,255,.12)';c.stroke();
  const sy=Math.sin(player.yaw),cy=Math.cos(player.yaw),sc=R0/55;
  const plot=(x,z,col,s,sq)=>{const tx=x-player.pos.x,tz=z-player.pos.z;let lx=(tx*cy-tz*sy)*sc,ly=(-tx*sy-tz*cy)*sc;const l=Math.hypot(lx,ly);if(l>R0-4){lx*=(R0-4)/l;ly*=(R0-4)/l;}
    c.beginPath();if(sq)c.rect(lx-s,-ly-s,2*s,2*s);else c.arc(lx,-ly,s,0,6.283);c.fillStyle=col;c.fill();};
  for(const b of bunkers)plot(b.x,b.z,'rgba(170,190,180,.45)',4,true);
  for(const p of pickups)plot(p.g.position.x,p.g.position.z,PKC[p.kind]||'#ffe27a',p.kind==='armor'?4:2.5);
  for(const d of drones)if(d.alive)plot(d.obj.position.x,d.obj.position.z,d.type==='seeker'?'#ff2a2a':'#ff7a3a',d.type==='heavy'?5:3.2);
  for(const n of npcs)if(n.alive)plot(n.obj.position.x,n.obj.position.z,n.team==='a'?'#5ac8ff':'#ff3030',3.4);
  for(const e of game.ob.m)plot(e[2],e[4],e[1].length===1?MK_ST[e[7]||0]:MK_COL[e[1]]||'#fff',4.5,true);
  if(!duel())for(const r of MP.remotes.values())plot(r.pos.x,r.pos.z,r.alive?'#5ac8ff':'#456',3.8); // no radar for the opponent in a duel
  c.beginPath();c.moveTo(0,-6);c.lineTo(4.5,5);c.lineTo(-4.5,5);c.closePath();c.fillStyle='#fff';c.fill();c.restore();
}
const hintKey=a=>VR.on?{reload:'B',take:'il grilletto sinistro'}[a]:TOUCH?{reload:'RIC.',take:'PRENDI'}[a]:keyName(KB[a][0]||KB[a][1]); // button names of the device in use (headset / phone / keyboard)
function updateHud(dt){
  const w=W[curW];
  setTxt('wave',game.wave||1);setTxt('left',isGuest()?(game.left||0):foesAlive()+game.queue.length);setTxt('score',game.score);setTxt('tleft',game.duration?fmtT(game.timeLeft):'∞');
  if(duel()){const my=game.duel[MP.id]||0,opp=Object.keys(game.duel).reduce((a,k)=>a+(+k!==MP.id?game.duel[k]:0),0);setTxt('lw','Tu');setTxt('wave',my);setTxt('ll','Avversario');setTxt('left',opp);setTxt('ls','Cadute');setTxt('score',game.deaths||0);}
  else{setTxt('lw','Ondata');setTxt('ll','Ostili');setTxt('ls','Punti');}
  setTxt('hpnum',Math.ceil(player.hp));$('hpfill').style.width=player.hp/player.maxHp*100+'%';$('hpfill').style.background=player.hp<30?'#ff4a3a':'#e9efe6';
  setTxt('shnum',Math.ceil(player.shield));$('shfill').style.width=player.shield/shieldMax()*100+'%';
  setTxt('armor',player.armor?ARM_NAME[player.armor]+' · −'+Math.round(ARM[player.armor]*100)+'% danni':'');
  $('adrow').classList.toggle('hidden',!(player.adrenT>0));$('adfill').style.width=player.adrenT/ADR_T*100+'%';
  const rp=player.rsHp/RS_MAX*100;setTxt('rsnum',Math.round(rp)+'%');$('rsfill').style.width=rp+'%';$('rsfill').style.background=player.rsBroken?'#ff4a3a':(player.rsT<3?'#ffb040':'#b8c4d0');$('rsrow').classList.toggle('hidden',!hasShield());
  const mel=!!w.melee;setTxt('ain',mel?'—':w.ammo);setTxt('ares',mel?'':'/ '+(w.reserve===Infinity?'∞':w.reserve));$('ain').style.color=(!mel&&w.ammo<=w.mag*.25)?'#ff6a5a':'#fff';
  const press=VR.on||!TOUCH?'Premi ':'Tocca ',swm=game.swapId?press+hintKey('take')+' per prendere '+game.swapName+' al posto di '+w.short:'';
  setTxt('hint',swm||(mel?'':w.reloading?'Ricarica in corso…':(w.ammo===0&&w.reserve<=0)?'Munizioni esaurite — cambia arma':(w.ammo<=w.mag*.2?press+hintKey('reload')+' per ricaricare':'')));
  $('tb_take').classList.toggle('hidden',!(game.swapId||TEDIT));
  const cr=$('cross');cr.style.setProperty('--g',(5+curSpread*520)+'px');cr.style.opacity=clamp(1-adsT*(w.shield?0:2.2),0,1)*(1-sprintT*.6);
  game.hitT=Math.max(0,game.hitT-dt*4);$('hit').style.opacity=game.hitT;$('hitp').setAttribute('stroke',game.hitKill?'#ff4030':'#fff');
  game.dmgDirT=Math.max(0,game.dmgDirT-dt*.9);const dd=$('dmgdir');dd.style.opacity=game.dmgDirT;dd.style.transform='rotate('+game.dmgAng+'rad)';
  if(game.bannerT>0){game.bannerT-=dt;if(game.bannerT<=0)$('banner').style.opacity=0;}
  drawRadar();
  if(SET.fps)setTxt('fpsb',Math.round(fpsA)+' FPS');
}
