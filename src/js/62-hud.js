/* ================================================================== ICONS (SVG path data: the page uses them inline, the headset panels through Path2D) */
const WICON={ // weapon silhouettes, box 64x24, muzzle to the right
  rifle:'M1 9.500L11 8L13 6H21L22 3.500H32L33 6H44V7.500H59V6.500H62V10H46V13H35L38 20.500H32L29.500 13H22L20 19.500H15L17 13H12L2 16.500Z',
  carbine:'M3 8.500L12 8L14 6H22V3H26V4.500H33V3H36V6H47V7.500H57V10H47V12.500H34L35 19H29.500L28.500 12.500H22L20 19H15L17 12.500H12.500L4 15Z',
  smg:'M8 9L20 8V6H27V4H36V6H46V7.500H54V10H46V13H37V22H32V13H26L24.500 19.500H19.500L21 13H18L9 13.500Z',
  sniper:'M0 10L10 8.500L13 7H21V5.500L17 5V1.500H22L24 2.500H33L35 1.500H39V5.500L34 5V7H42V8H60V7H64V10.500H42V12H30V15.500H25V12H21L18 18H13.500L15 12.500L1 17Z',
  lmg:'M1 9L10 7.500L13 5.500H22L23 3.500H33V5.500H46V7H60V6H63V10H47V11.500L51 21H48.500L44.500 11.500H41L37 21H34.500L36 13H35V20H23.500V13H21L19 19.500H14.500L16 13H11L2 16Z',
  shotgun:'M1 10L13 8L16 6H27V7H62V9.500H50V12.500H34V10.500H27L26 12.500H20L18 17.500H13.500L14.500 13L2 17.500Z',
  pistol:'M17 5H46V6.500H48V10.500H46V11.500H33L31.500 15H26.500L24.500 22H17L19.500 12L17 10Z',
  magnum:'M14 6L18 4.500H28L30 3.500H54V8.500H37V12.500H31.500L30 15.500H25.500L25 14L22.500 22.500H15L18 12L14 8.500Z',
  knife:'M3 9.500H21V8H24V9.500H52Q58 10 62 14Q50 15.500 24 14.500V16H21V14.500H3Q1.500 12 3 9.500Z',
  shield:'M20 2H44V16Q40 21 32 23Q24 21 20 16ZM25 6.500V10H39V6.500Z',
  gren:'M28 1.500H39L42 7L39.500 8.200L37.500 4.800H36V7A8 8 0 1 1 28 7Z',
  launcher:'M2 6.500L8 5H22V3H29V5H52L59 2.500L63 7.500L59 12.500L52 10.500H37L36 17.500H31.500L32 10.500H25L23.500 16.500H19L20 10.500H8L2 9Z',
  flash:'M28 2H38L41 7L38.500 8L37 5H36V7H38V21H26V7H28ZM29 10.500V13H35V10.500ZM29 15V17.500H35V15Z',
  smoke:'M25 2H35L38 7L35.500 8L34 5H33V7H35V21H23V7H25ZM41 9A3.500 3.500 0 1 0 46 6A4 4 0 1 1 51 11A3.500 3.500 0 1 1 45.500 14A3.500 3.500 0 0 1 41 9Z',
  bull:'M3 8L6 6H22L24 3.500H34L35 6H45L48 8H57V7H61V10.500H48L44 12H40L38 14L36 12.500L32 19H27.500L29 13H21L23 22H16L14.500 13H3Z',
  dmr:'M0 9L9 7.500L12 6H20V4H22V2H34V4H32V6H46V7.500H60V6.500H64V10H46V12H34L35 18.500H28.500L28 12.500H22L20 19H15L17 12.500H12L1 16.500Z',
  pdw:'M9 8L12 6V3.500H44V6L47 8H54V10.500H47L43 13L41 20H36.500L36 14H31L27.500 21H22.500L24 13.500L17 14L15 17.500H9Z',
  auto12:'M1 7.500H11L13 5.500H46V7H60V11H46V12.500H38.500A6 6 0 1 1 28 13H22L20 19.500H15L17 13H12V10H4.500V16.500H1Z',
  minig:'M8 11L12 8H18L20 3H34L36 8V7H60V9H62V10.500H60V12H62V13.500H60V15.500H37L35 17.500H30V22H20V16.500L17.500 21H13L15 15.500H10ZM22 5L21 8H33L32 5Z',
  xbow:'M1 9L12 8L14 6.500H20V4H34V6.500H36V8H48L50 1.500L53 2L52 8.500L60 9.500V11H52L53 18.500L50 19L48 11.500H38L37 17.500H33L32.500 12H23L21 18.500H16.500L18 12H13L2 16.500Z',
  mpist:'M13 5.500H44V7H53V11H44V12L43 18.500H38.500L38 12.500H32L31 15H27L26 22.500H18.500L19.500 12L13 11Z',
  sawed:'M12 8L15 5.500H26L27 5H57V10.500H44L42 12.500H30L28.500 15H24L23 13.500L17 22L10 19.500L15 13Z',
  axe:'M3 13.500L4 10.500H44V8L41 3Q50 0 58 3L55 8V10.500H58V14H54L52 20L48 14H4Z',
  glaunch:'M1 6.500H12L14 5H23V3.500H36V5.500H38V6.500H56V12H42L41 18.500H36.500L37 15.500H36V16.500H23V15L21 20.500H16L18 14H13V9.500H4.500V16H1Z',
  molo:'M29 1.500L33 3L38 1.500L36.500 5H35V8.500Q38.500 10 38.500 13V22.500H26.500V13Q26.500 10 30 8.500V5ZM29 14.500V18.500H36V14.500Z',
};
const GICON={ // glyphs, box 24x24
  heal:'M9 3H15V9H21V15H15V21H9V15H3V9H9Z',skull:'M12 2A9 9 0 0 0 3 11Q3 15 6.500 17V21H17.500V17Q21 15 21 11A9 9 0 0 0 12 2ZM8.500 9A2.200 2.200 0 1 1 8.490 9ZM15.500 9A2.200 2.200 0 1 1 15.490 9ZM11 15H13L12 13Z',
  star:'M12 2L15 9L22 9.500L16.500 14L18.500 21.500L12 17.300L5.500 21.500L7.500 14L2 9.500L9 9Z',bolt:'M14 1L4 14H11L9 23L20 9H12.500Z',shield:'M12 2L20 5V12Q19 18.500 12 22Q5 18.500 4 12V5Z',
  eye:'M12 5Q19 5 23 12Q19 19 12 19Q5 19 1 12Q5 5 12 5ZM12 8A4 4 0 1 0 12.010 8Z',run:'M14 2A2.200 2.200 0 1 1 13.990 2ZM8 7L14 6.500L17 10H21V12H16L14.500 10.500L13 14L17 17V22.500H14.500V18.500L10 15.500L8.500 19H2.500V16.500H7L10 9H8.500L6.500 12L4.500 11Z',
  ghost:'M12 2Q20 2 20 11V22L16.500 19L14.500 22L12 19L9.500 22L7.500 19L4 22V11Q4 2 12 2ZM8.700 8.500A1.700 1.700 0 1 0 8.710 8.500ZM15.300 8.500A1.700 1.700 0 1 0 15.310 8.500Z',
  turret:'M4 7H14V9H22V11H14V13H11V15L17 22H14L10 17L6 22H3L9 15V13H4Z',target:'M11 1H13V4.100A8 8 0 0 1 19.900 11H23V13H19.900A8 8 0 0 1 13 19.900V23H11V19.900A8 8 0 0 1 4.100 13H1V11H4.100A8 8 0 0 1 11 4.100ZM12 7A5 5 0 1 0 12.010 7ZM12 10.500A1.500 1.500 0 1 1 11.990 10.500Z',
  box:'M3 7L12 3L21 7V17L12 21L3 17ZM11 11.500V18L5 15.300V9ZM13 11.500V18L19 15.300V9Z',flame:'M13 1Q14 7 18 10Q21 14 18 18.500Q16 22 12 22.500Q6 22 5 16Q5 11 9 8Q9 11 11 12Q13 7 13 1Z',medal:'M7 1H17L14.500 8.500A7 7 0 1 1 9.500 8.500Z',
  flag:'M5 2H7V3.500H20L16.500 8.500L20 13.500H7V22.500H5Z',chev:'M12 3L22 12V17L12 8L2 17V12ZM12 11L22 20V22L12 16L2 22V20Z',
};
const SQ=/^(gren|flash|smoke|molo)$/,wSvg=id=>'<svg viewBox="'+(SQ.test(id)?'20 0 26':'0 0 64')+' 24"><path fill-rule="evenodd" d="'+(WICON[id]||WICON.rifle)+'"/></svg>';   // weapon icon as markup
const gSvg=k=>'<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="'+(GICON[k]||GICON.star)+'"/></svg>';
const _p2={};function drawIcon(c,d,x,y,w,vb,col){const p=_p2[d]||(_p2[d]=new Path2D(d));c.save();c.translate(x,y);c.scale(w/vb,w/vb);c.fillStyle=col;c.fill(p,'evenodd');c.restore();} // same icon on a canvas
const skGlyph=k=>{k=String(k||'');for(const [r,g] of [[/cur|med|heal|soin|ripr/,'heal'],[/torr|turr|sentin/,'turret'],[/scud|shield|armor|corazz|barr/,'shield'],[/ombra|occult|mimet|invis|cloak/,'ghost'],[/scan|radar|sonar|uav|vist|occhi/,'eye'],[/scatt|dash|corsa|sprint|adren/,'run'],[/riforn|cass|ammo|suppl|muniz/,'box'],[/foc|mira|aim|conc|fiato/,'target'],[/furia|rage|fire|fuoc|incend/,'flame']])if(r.test(k))return g;return 'bolt';}; // ability id -> glyph
// little portrait for the radio, drawn from the name (known cast, otherwise a helmet)
function portrait(c,who,S){
  const n=String(who||'').toLowerCase(),vega=n.includes('vega'),bit=n.includes('bit'),foe=/corvo|nero|nemic|oracolo|titano|falcone|dogana|adler/.test(n),col=foe?'#ff5a4a':bit?'#5fe0ff':'#ffb866',k=S/56;
  c.save();c.scale(k,k);c.clearRect(0,0,56,56);const g=c.createLinearGradient(0,0,0,56);g.addColorStop(0,foe?'#4a1510':bit?'#12404c':'#4a3216');g.addColorStop(1,'#0a0f14');c.fillStyle=g;c.fillRect(0,0,56,56);
  const E=(x,y,a,b,f)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,6.283);c.fillStyle=f;c.fill();},P=(d,f)=>{c.fillStyle=f;c.fill(new Path2D(d));};
  if(vega)P('M14 26Q12 8 28 7Q44 8 42 26L43 42H37V24H19V42H13Z','#2a1a12');
  P('M4 56Q5 44 20 42L28 47L36 42Q51 44 52 56Z',foe?'#1d1f22':bit?'#24505c':'#3b4632');P('M22 36H34V43L28 48L22 43Z','#a87a5c');
  if(foe){P('M13 26Q12 7 28 6Q44 7 43 26L40 38Q34 46 28 46Q22 46 16 38Z','#17191c');P('M16 22H40V28L30 29L28 27L26 29L16 28Z','#ff4a3a');}
  else{E(28,26,11.5,14,bit?'#c79a78':'#d3a27e');
    if(vega){P('M16 25Q15 10 28 9Q42 10 40 25Q36 17 28 17Q20 17 16 25Z','#38241a');E(23.500,26,1.6,1.2,'#1a1210');E(32.500,26,1.6,1.2,'#1a1210');P('M24 34H32L28 36Z','#a04a3e');}
    else if(bit){P('M15 23Q13 8 28 8Q43 8 41 23L38 18Q28 14 18 18Z','#20262c');P('M17 22H27V29H18.500ZM29 22H39L37.500 29H29Z','#0c1c22');P('M18.500 23.500H25L22 27.500H19ZM30.500 23.500H37L34 27.500H31Z','#5fe0ff');P('M24 35Q28 37 32 35L28 36.500Z','#6a3b2e');}
    else{P('M14 24Q13 8 28 7Q43 8 42 24L39 21H17Z','#4a5038');P('M17 23H39V28H17Z','#141a1c');}}
  c.strokeStyle=col;c.lineWidth=2.2;c.beginPath();c.arc(28,23,15.5,-2.9,-.24);c.stroke();E(13,26,3.2,5,col);E(43,26,3.2,5,col);c.beginPath();c.moveTo(43,31);c.quadraticCurveTo(42,39,34,38.500);c.lineWidth=1.6;c.stroke();
  c.fillStyle='rgba(0,0,0,.16)';for(let y=0;y<56;y+=3)c.fillRect(0,y,56,1);c.strokeStyle=col;c.lineWidth=2;c.strokeRect(1,1,54,54);c.restore();
}
/* ================================================================== HUD (page) + MAP */
const hudCache={};
function setTxt(id,v){if(hudCache[id]!==v){hudCache[id]=v;$(id).textContent=v;}}
const _hc={},_hq=v=>Math.round(clamp(v||0,0,1)*200)/200; // the page is touched only when a value really changes
function setCls(id,cl,on){const k=id+'.'+cl;on=!!on;if(_hc[k]!==on){_hc[k]=on;$(id).classList.toggle(cl,on);}}
function setBar(id,v){v=_hq(v);const k=id+'|';if(_hc[k]!==v){_hc[k]=v;$(id).style.transform='scaleX('+v+')';}}
function setCss(id,p,v){const k=id+':'+p;if(_hc[k]!==v){_hc[k]=v;$(id).style.setProperty(p,v);}}
function setHtml(id,v){const k=id+'<';if(_hc[k]!==v){_hc[k]=v;$(id).innerHTML=v;}}
const hudOn=(id,on)=>setCls(id,'hidden',!on);
function hudAdd(box,el,ms,max){const b=$(box);b.prepend(el);while(b.children.length>max)b.lastChild.remove();setTimeout(()=>el.remove(),ms);return el;}
function feed(t){const d=document.createElement('div');d.textContent=t;hudAdd('feed',d,2600,4);}
function banner(h,p,dur=2.6){mpEv(['ban',h,p||'']);$('bh').textContent=h;$('bp').textContent=p||'';$('banner').style.opacity=1;game.bannerT=dur;}
const fmtT=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
// eliminations: killPop() is for the local player, killFeed() (host) tells everybody about the others
const xpAcc={n:0,t:0};
function xpPop(n,label){xpAcc.n=xpAcc.t>0?xpAcc.n+n:n;xpAcc.t=1.7;xpAcc.l=label||'';setTxt('xpn','+'+xpAcc.n);setTxt('xpl',xpAcc.l);const e=$('xp');e.classList.remove('bump');void e.offsetWidth;e.classList.add('on','bump');}
function kfAdd(k,v,foe,head,mine){const d=document.createElement('div'),s=(t,c)=>{const e=document.createElement('span');e.textContent=t;e.className=c;d.append(e);};
  if(mine)d.className='me';if(k)s(k,mine?'y':foe?'a':'e');d.insertAdjacentHTML('beforeend',mine?wSvg(W[curW].id):gSvg('target'));if(head)d.insertAdjacentHTML('beforeend',gSvg('skull').replace('<svg','<svg class="hs"'));s(v,foe?'e':'a');hudAdd('kf',d,5000,TOUCH?3:5);}
function killPop(score,label,head){game.hitHead=!!head;xpPop(score,head?label+' · testa':label);kfAdd('Tu',label,true,head,true);}
function killFeed(by,u,head){const foe=u.team!=='a',v=u.name||(u.K||u.D).label,k=duel()?'Avversario':by>0&&MP.on?pname(by):npcs.some(n=>n.team==='a')?(foe?'Alleato':'Corvo Nero'):'';
  mpEv(['kf',by,k,v,foe?1:0,head?1:0]);if(by!==me())kfAdd(k,v,foe,head);}
NETA.kf=(by,k,v,foe,head)=>{if(by!==MP.id)kfAdd(k,v,!!foe,!!head);};

// ---- weapon block
function slotLabel(i){return inv[i]>=0?W[inv[i]].short:'—';}
function updateSlotLabels(){document.querySelectorAll('#slots span').forEach((s,i)=>{const h=(KB['w'+(i+1)][0]?keyName(KB['w'+(i+1)][0]):'')+(inv[i]>=0?wSvg(W[inv[i]].id):' —');if(s._h!==h){s._h=h;s.innerHTML=h;}});setTxt('skk',keyName(KB.skill[0]||KB.skill[1]));setTxt('grk',keyName(KB.gren[0]||KB.gren[1]));}
const XH={rifle:'rifle',carbine:'rifle',smg:'smg',lmg:'lmg',shotgun:'shotgun',sniper:'sniper',launcher:'launcher',bull:'rifle',dmr:'rifle',pdw:'smg',mpist:'smg',auto12:'shotgun',sawed:'shotgun',minig:'lmg',glaunch:'launcher'},xhair=w=>'x-'+(w.melee?'melee':w.grenade?'throw':XH[w.id]||'pistol');
const throwSlot=()=>{const g=IDX.gren;return inv.includes(g)?W[g]:W[inv.find(i=>i>=0&&W[i].grenade)]||null;}; // grenades carried (frag first)
function hudWeapon(){
  const slot=inv.indexOf(curW),w=W[curW];setTxt('wname',w.name);setHtml('wic',wSvg(w.id));
  document.querySelectorAll('#slots span').forEach((s,i)=>{s.classList.toggle('on',i===slot);s.classList.toggle('off',inv[i]<0);});
  document.querySelectorAll('.wb').forEach(b=>{const i=+b.dataset.w,h=inv[i]>=0?wSvg(W[inv[i]].id):'';b.classList.toggle('on',i===slot);b.classList.toggle('off',inv[i]<0);if(b._h!==h){b._h=h;b.innerHTML=h;}});
  $('tb_aim').classList.toggle('sh',!!w.shield);const x=$('cross'),f=x.classList.contains('foe');x.className=xhair(w)+(f?' foe':'');updateSlotLabels();
}

// ---- plan of the map: drawn once per map from the colliders, then only rotated
const MPX=5;let planCv=null,planId='';
function mapPlan(){
  if(planId===MAP.id&&planCv)return planCv;planId=MAP.id;
  const B=MAP.b+2,n=Math.ceil(B*2*MPX),cv=planCv||(planCv=document.createElement('canvas'));cv.width=cv.height=n; /* made again by wkTick after a change */const c=cv.getContext('2d');
  c.fillStyle='rgba(66,80,91,.85)';c.fillRect(2*MPX,2*MPX,MAP.b*2*MPX,MAP.b*2*MPX);
  c.strokeStyle='rgba(255,255,255,.07)';c.lineWidth=1;for(let i=10;i<MAP.b*2;i+=10){const q=(i+2)*MPX;c.beginPath();c.moveTo(q,0);c.lineTo(q,n);c.moveTo(0,q);c.lineTo(n,q);c.stroke();}
  const R=[];for(const k of colliders){const w=k.max.x-k.min.x,d=k.max.z-k.min.z;if(k.max.y<.4||Math.max(w,d)<.7)continue;R.push([(k.min.x+B)*MPX,(k.min.z+B)*MPX,w*MPX,d*MPX,k.min.y>1.7?2:k.max.y>2?1:0]);}
  c.fillStyle='rgba(20,27,33,.5)';for(const r of R)if(r[4]===2&&r[2]*r[3]>250)c.fillRect(r[0],r[1],r[2],r[3]);           // roofs
  c.strokeStyle='#fff';c.lineWidth=4;for(const r of R)if(r[4]===1)c.strokeRect(r[0],r[1],r[2],r[3]);                   // outline of the union
  c.fillStyle='#b9c7d1';for(const r of R)if(r[4]===1)c.fillRect(r[0],r[1],r[2],r[3]);
  c.fillStyle='#8496a3';for(const r of R)if(r[4]===0)c.fillRect(r[0],r[1],r[2],r[3]);                      // low cover
  return cv;
}
if(TOUCH){$('radar').width=$('radar').height=220;$('comp').width=620;$('comp').height=48;} // drawn at the size a phone really shows
const rctx=$('radar').getContext('2d'),hudGr={}; // gradients, made once
const mkCol=e=>e[1]==='eye'?['#f4f4f4','#f4f4f4','#ff5a4a','#ffb040'][e[7]||0]:e[1].length===1?MK_ST[e[7]||0]:MK_COL[e[1]]||'#fff';
const unitShown=n=>n.team==='a'||game.ob.a==null||time-(n._sh||-9)<2.5||n.mark||Math.hypot(n.obj.position.x-player.pos.x,n.obj.position.z-player.pos.z)<16; // team modes: an enemy shows up when it fires or is near
function drawRadar(){
  const c=rctx,S=328,H=S/2,R0=H-10,rad=TOUCH?30:36,sc=R0/rad,P=player,B=MAP.b+2,yaw=P.yaw;
  c.setTransform(c.canvas.width/S,0,0,c.canvas.width/S,0,0);c.clearRect(0,0,S,S);c.save();c.beginPath();c.arc(H,H,R0,0,6.283);c.fillStyle='rgba(9,14,18,.72)';c.fill();c.clip();
  c.translate(H,H);c.rotate(yaw);c.scale(sc/MPX,sc/MPX);c.drawImage(mapPlan(),-(P.pos.x+B)*MPX,-(P.pos.z+B)*MPX);c.restore();
  c.save();c.translate(H,H);c.beginPath();c.moveTo(0,0);c.arc(0,0,R0,-Math.PI/2-.62,-Math.PI/2+.62);c.closePath();if(!hudGr.r){const g=hudGr.r=c.createRadialGradient(0,0,0,0,0,R0);g.addColorStop(0,'rgba(255,255,255,.3)');g.addColorStop(1,'rgba(255,255,255,0)');}c.fillStyle=hudGr.r;c.fill(); // field of view
  const sy=Math.sin(yaw),cy=Math.cos(yaw);let X=0,Y=0,far=false;
  const at=(x,z)=>{const tx=x-P.pos.x,tz=z-P.pos.z;X=(tx*cy-tz*sy)*sc;Y=(tx*sy+tz*cy)*sc;const l=Math.hypot(X,Y),m=R0-14;far=l>m;if(far){X*=m/l;Y*=m/l;}};
  c.lineWidth=2;c.strokeStyle='rgba(0,0,0,.75)';
  for(const e of game.ob.m)if(e[1].length===1||e[1]==='hold'){at(e[2],e[4]);if(!far){c.beginPath();c.arc(X,Y,5*sc,0,6.283);c.fillStyle=mkCol(e);c.globalAlpha=.28;c.fill();c.globalAlpha=1;}}
  for(const p of pickups){at(p.g.position.x,p.g.position.z);if(far)continue;c.fillStyle=PKC[p.kind]||'#ffe27a';c.fillRect(X-4,Y-4,8,8);}
  const dot=(r,col)=>{c.beginPath();c.arc(X,Y,r,0,6.283);c.fillStyle=col;c.fill();c.stroke();};
  const arrow=(yw,r,col)=>{c.save();c.translate(X,Y);c.rotate(yaw-yw);c.beginPath();c.moveTo(0,-r*1.35);c.lineTo(r,r);c.lineTo(0,r*.45);c.lineTo(-r,r);c.closePath();c.fillStyle=col;c.fill();c.stroke();c.restore();};
  for(const d of drones)if(d.alive){at(d.obj.position.x,d.obj.position.z);c.globalAlpha=far?.6:1;const q=d.r>1.2?12:d.type==='seeker'?6:8;c.save();c.translate(X,Y);c.rotate(.785);c.fillStyle=d.type==='seeker'?'#ff2a2a':'#ff7a3a';c.fillRect(-q*.7,-q*.7,q*1.4,q*1.4);c.strokeRect(-q*.7,-q*.7,q*1.4,q*1.4);c.restore();}
  for(const n of npcs)if(n.alive&&unitShown(n)){at(n.obj.position.x,n.obj.position.z);c.globalAlpha=far?.6:1;if(n.K.r>1)dot(13,'#ff3030');else if(far)dot(6,n.team==='a'?'#5ac8ff':'#ff3a2c');else arrow(n.yaw+Math.PI,8,n.team==='a'?'#5ac8ff':'#ff3a2c');}
  c.globalAlpha=1;if(!duel())for(const r of MP.remotes.values()){at(r.pos.x,r.pos.z);if(r.alive)arrow(r.yaw,9,'#7dffb0');else dot(5,'#667');} // no radar for the opponent in a duel
  c.textAlign='center';c.textBaseline='middle';c.font='bold 21px Bahnschrift,sans-serif';
  for(const e of game.ob.m){at(e[2],e[4]);c.save();c.translate(X,Y);c.save();c.rotate(.785);c.fillStyle='rgba(6,10,14,.85)';c.fillRect(-13,-13,26,26);c.strokeStyle=mkCol(e);c.lineWidth=3;c.strokeRect(-13,-13,26,26);c.restore();if(e[1].length===1){c.fillStyle=mkCol(e);c.fillText(e[1],0,1);}else{c.beginPath();c.arc(0,0,5,0,6.283);c.fillStyle=mkCol(e);c.fill();}c.restore();}
  X=Y=0;c.strokeStyle='rgba(0,0,0,.8)';arrow(yaw,11,'#fff');
  c.beginPath();c.arc(0,0,R0,0,6.283);c.strokeStyle='rgba(6,10,14,.8)';c.lineWidth=8;c.stroke();c.strokeStyle='rgba(235,242,246,.75)';c.lineWidth=2.5;c.stroke();
  const nx=-sy*0+Math.sin(yaw)*R0,ny=-Math.cos(yaw)*R0;c.fillStyle='rgba(6,10,14,.95)';c.beginPath();c.arc(nx*.97,ny*.97,12,0,6.283);c.fill();c.fillStyle='#ffb866';c.font='bold 19px Bahnschrift,sans-serif';c.fillText('N',nx*.97,ny*.97+1);
  c.restore();
}
// ---- compass: heading, objectives and the enemies that are firing
const cctx=$('comp').getContext('2d'),CARD={0:'N',45:'NE',90:'E',135:'SE',180:'S',225:'SO',270:'O',315:'NO'};
function drawCompass(){
  const c=cctx,Wd=880,k=Wd/150,hd=-player.yaw*57.2958;c.setTransform(c.canvas.width/Wd,0,0,c.canvas.width/Wd,0,0);c.clearRect(0,0,Wd,68);
  if(!hudGr.c){const g=hudGr.c=c.createLinearGradient(0,0,Wd,0);g.addColorStop(0,'rgba(7,11,15,0)');g.addColorStop(.2,'rgba(7,11,15,.6)');g.addColorStop(.8,'rgba(7,11,15,.6)');g.addColorStop(1,'rgba(7,11,15,0)');}c.fillStyle=hudGr.c;c.fillRect(0,14,Wd,40);
  c.textAlign='center';c.textBaseline='middle';
  for(let a=Math.ceil((hd-74)/15)*15;a<=hd+74;a+=15){const x=Wd/2+(a-hd)*k,q=((a%360)+360)%360,t=CARD[q],al=1-Math.pow(Math.abs(a-hd)/76,3);c.globalAlpha=al;
    if(t){c.font='bold '+(t.length===1?30:23)+'px Bahnschrift,sans-serif';c.fillStyle=q===0?'#ffb866':'#fff';c.fillText(t,x,35);}else{c.fillStyle='rgba(255,255,255,.75)';c.fillRect(x-1.5,26,3,17);}}
  const pos=(x,z)=>{let d=angDiff(Math.atan2(x-player.pos.x,-(z-player.pos.z)),-player.yaw)*57.2958;return Wd/2+clamp(d,-68,68)*k;};
  const tri=(x,col,al)=>{c.globalAlpha=al;c.fillStyle=col;c.beginPath();c.moveTo(x-10,2);c.lineTo(x+10,2);c.lineTo(x,17);c.closePath();c.fill();c.strokeStyle='rgba(0,0,0,.8)';c.lineWidth=2;c.stroke();};
  if(!duel())for(const l of [npcs,drones])for(const n of l)if(n.alive&&n.team!=='a'){const t=time-(n._sh||-9);if(t<1.6)tri(pos(n.obj.position.x,n.obj.position.z),'#ff4a3a',1-t/1.7);}
  c.globalAlpha=1;for(const e of game.ob.m){const x=pos(e[2],e[4]),col=mkCol(e);c.save();c.translate(x,54);c.rotate(.785);c.fillStyle='rgba(6,10,14,.9)';c.fillRect(-9,-9,18,18);c.strokeStyle=col;c.lineWidth=3.5;c.strokeRect(-9,-9,18,18);c.restore();if(e[1].length===1){c.font='bold 17px Bahnschrift,sans-serif';c.fillStyle='#fff';c.fillText(e[1],x,55);}}
  c.fillStyle='#ffb866';c.beginPath();c.moveTo(Wd/2-8,68);c.lineTo(Wd/2+8,68);c.lineTo(Wd/2,57);c.closePath();c.fill();
}
// ---- what the aim points at (red crosshair, touch aim help, automatic fire)
const aimT={u:null,on:false,ang:9,dist:0,yaw:0,pit:0,t:0},_ao=new V3(),_ad=new V3(),_ap=new V3(),AIM_H=[[1.17,.34]];
function aimScan(dt){
  aimT.t-=dt;if(aimT.t>0)return;aimT.t=.07;aimRay(_ao,_ad);let best=null,ba=.3,bon=false;
  const test=(u,x,y,z,r)=>{const dx=x-_ao.x,dy=y-_ao.y,dz=z-_ao.z,d=Math.hypot(dx,dy,dz)||1,t=(dx*_ad.x+dy*_ad.y+dz*_ad.z)/d;if(t<.7||d>90)return;const a=Math.acos(Math.min(1,t)),e=Math.max(0,a-Math.atan(r/d));
    if(e<ba||(e===0&&d<aimT.dist)){ba=e;best=u;bon=e===0;aimT.dist=d;aimT.yaw=Math.atan2(-dx,-dz);aimT.pit=Math.atan2(dy,Math.hypot(dx,dz));_ap.set(x,y,z);}};
  aimT.dist=99;
  for(const n of npcs)if(n.alive&&n.team!=='a'){const p=n.obj.position;for(const h of n.K.hit||AIM_H)test(n,p.x,p.y+h[0],p.z,h[1]);}
  for(const d of drones)if(d.alive){const p=d.obj.position;test(d,p.x,p.y,p.z,d.r);}
  if(duel())for(const r of MP.remotes.values())if(r.alive&&!(time<r.cloakU))test(r,r.pos.x,r.pos.y+1.1,r.pos.z,.35);
  if(best&&segBlocked(_ao,_ap))best=null;
  aimT.u=best;aimT.ang=best?ba:9;aimT.on=!!best&&bon;
}
// who is firing: every new bolt marks the unit it comes from (works on the guests too, where only the bolts arrive)
function scanBolts(){for(const b of bolts){if(b.on&&!b._o&&b.team!=='a'){const p=isGuest()?b.m.position:b.src;let u=null,bd=36;for(const l of [npcs,drones])for(const n of l){const q=n.obj.position,d=(q.x-p.x)**2+(q.z-p.z)**2;if(n.alive&&n.team!=='a'&&d<bd){bd=d;u=n;}}if(u)u._sh=time;}b._o=b.on;}}

const hintKey=a=>VR.on?{reload:vrKey('reload'),take:vrKey('take')}[a]:TOUCH?{reload:'⟳',take:'⇄'}[a]:keyName(KB[a][0]||KB[a][1]); // button names of the device in use (headset / phone / keyboard)
const zoneEls=[];
function hudZones(){const z=game.ob.m.filter(e=>e[1].length===1);hudOn('zones',z.length>0);
  z.forEach((e,i)=>{let d=zoneEls[i];if(!d){d=document.createElement('div');d.innerHTML='<i></i><b></b>';$('zones').append(d);zoneEls[i]=d;}const k=e[1]+(e[7]||0)+'|'+_hq(e[6]);if(d._k!==k){d._k=k;d.className='s'+(e[7]||0);d.style.display='';d.lastChild.textContent=e[1];d.firstChild.style.transform='scale('+(e[6]>0&&e[6]<1?_hq(e[6]):0)+')';}});
  for(let i=z.length;i<zoneEls.length;i++)if(zoneEls[i]._k){zoneEls[i]._k='';zoneEls[i].style.display='none';}}
function teamScore(){ // [left name, left, right name, right, goal] or null: both the page and the headset use it
  const o=game.ob;if(duel()){let opp=0;for(const k in game.duel)if(+k!==MP.id)opp+=game.duel[k];return ['Tu',game.duel[MP.id]||0,'Avversario',opp,o.g||0];}
  return o.a==null?null:['Presidio',o.a,'Corvo Nero',o.b||0,o.g||0];}
// ---- radio, medals: game.radio={who,txt}, game.medals=[{id,label,xp}]. Both are read here once and shown on the page or in the headset
const radioS={key:'',t:0,who:'',txt:''},medalS={t:0,m:null},MEDI=[[/test|head/,'skull'],[/doppi|tripl|multi|serie|streak|furia|stermin|mass/,'flame'],[/vitt/,'medal'],[/obj|obiet|zona|cattur|bomb|hack|miss|ondat/,'flag'],[/gigant|boss/,'turret'],[/coltel|knife|lama|corp/,'bolt'],[/cecch|dist|lung|snip/,'target'],[/salv|difes|scud|prot/,'shield'],[/liv|level|lvl|grado/,'chev']];
const medGlyph=m=>{const s=((m.id||'')+' '+(m.label||'')).toLowerCase();for(const [r,g] of MEDI)if(r.test(s))return g;return 'star';};
function hudRadioMedals(dt){
  const r=game.radio,k=r&&r.txt?(r.who||'')+'|'+r.txt+'|'+(r.id||r.n||''):'';
  if(k!==radioS.key){radioS.key=k;if(k){radioS.who=String(r.who||'Radio');radioS.txt=String(r.txt);radioS.t=clamp(1.8+radioS.txt.length*.06,3.2,9);setTxt('radwho',radioS.who);setTxt('radtxt',radioS.txt);portrait($('radpic').getContext('2d'),radioS.who,112);}}
  if(!k)radioS.t=Math.min(radioS.t,1.2); // off the air (also: a new match has begun)
  if(!(TOUCH&&game.bannerT>0))radioS.t=Math.max(0,radioS.t-dt);setCls('radio','on',radioS.t>0&&!(TOUCH&&game.bannerT>0));
  medalS.t=Math.max(0,medalS.t-dt);
  if(!medalS.t){medalS.m=null;const q=game.medals;if(Array.isArray(q)&&q.length){const m=medalS.m=q.shift()||{};medalS.t=q.length>2?1.1:1.9;
    setHtml('medi','<svg viewBox="0 0 50 50"><path d="M25 1L46 13V37L25 49L4 37V13Z" fill="#10171d" stroke="#ffb866" stroke-width="2.6"/><path d="M25 6L41.500 15.500V34.500L25 44L8.500 34.500V15.500Z" fill="#c9752a"/><g transform="translate(13 13)" fill="#fff"><path fill-rule="evenodd" d="'+GICON[medGlyph(m)]+'"/></g></svg>');
    setTxt('medn',m.label||'');setTxt('medx',m.xp?'+'+m.xp+' XP':'');const e=$('medal');e.classList.remove('on');void e.offsetWidth;e.classList.add('on');}}
}
// ---- damage: up to four arcs that keep pointing at where the shot came from while you turn
const dmgA=[0,1,2,3].map(()=>{const e=document.createElement('i');$('dmgs').append(e);return {e,t:0,w:0};});let dmgPrev=0;
function hudDamage(dt){
  if(game.dmgDirT>dmgPrev+.001){const w=game.dmgAng-player.yaw;let s=dmgA.find(q=>q.t>0&&Math.abs(angDiff(q.w,w))<.35)||dmgA.reduce((a,b)=>b.t<a.t?b:a);s.t=1;s.w=w;}
  game.dmgDirT=Math.max(0,game.dmgDirT-dt*.9);dmgPrev=game.dmgDirT;
  for(const s of dmgA)if(s.t>0){s.t=Math.max(0,s.t-dt*.85);if(!VR.on){s.e.style.opacity=Math.min(1,s.t*1.6);s.e.style.transform='rotate('+(s.w+player.yaw).toFixed(3)+'rad)';}}
}
const gw={d:99,a:0}; // nearest live grenade (g.k: 1 flash, 2 and 4 smoke, 3 rocket)
function hudGrenades(){
  gw.d=99;for(const g of grenades){if(g.k===1||g.k===2||g.k===4||g.k===7||((g.k===3||g.k>4)&&g.owner===me()))continue;const p=g.m.position,d=Math.hypot(p.x-player.pos.x,p.z-player.pos.z);if(d<8&&d<gw.d&&Math.abs(p.y-player.pos.y)<4){gw.d=d;const tx=p.x-player.pos.x,tz=p.z-player.pos.z,s=Math.sin(player.yaw),c=Math.cos(player.yaw);gw.a=Math.atan2(tx*c-tz*s,-tx*s-tz*c);}}
  const on=gw.d<8;setCss('gwarn','opacity',on?(Math.sin(time*18)>-.3?1:.55):0);if(on&&!VR.on){const r=Math.min(vpW,vpH)*.27;$('gwarn').style.transform='translate('+Math.round(Math.sin(gw.a)*r)+'px,'+Math.round(-Math.cos(gw.a)*r)+'px)';setTxt('gwd',Math.round(gw.d)+' m');}
}
// blood at the edges when health is low: one picture made at start
(()=>{const w=TOUCH?192:384,h=TOUCH?108:216,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),im=x.createImageData(w,h),d=im.data;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const u=i/w,v=j/h,r=Math.hypot((u-.5)*1.12,(v-.5)*1.05)*1.75,n=fbm(u,v,5,5,5,31),q=fbm(u,v,28,16,3,77),a=smooth(.93,1.12,r*.8+n*.62)*.92+smooth(.6,.72,q)*smooth(.62,.95,r)*.5,k=(j*w+i)*4;
    d[k]=70+q*60;d[k+1]=2+q*8;d[k+2]=0;d[k+3]=255*Math.min(1,Math.max(a,smooth(.7,1.15,r)*.5));}
  x.putImageData(im,0,0);$('blood').style.backgroundImage='url('+c.toDataURL()+')';})();
const bloodK=()=>player.alive?clamp((38-player.hp/player.maxHp*100)/38,0,1):.7;
const grenLeft=()=>{const g=throwSlot();return g?g.ammo+(g.reserve===Infinity?0:g.reserve):0;};
let hudT=0,hudI=false;
function updateHud(dt){
  const w=W[curW],P=player,O=game.ob,mel=!!w.melee;
  hudT-=dt;const slow=hudT<=0;if(slow){hudT=VR.on?.1:TOUCH?.025:.015;hudI=!hudI;} // canvases: map and compass in turn, 15-30 times a second each (the wrist panel of the headset: 10)
  scanBolts();aimScan(dt);hudDamage(dt);hudGrenades();hudRadioMedals(dt);
  if(TOUCH)touchAssist(dt);
  if(xpAcc.t>0){xpAcc.t-=dt;if(xpAcc.t<=0)$('xp').classList.remove('on');}
  game.hitT=Math.max(0,game.hitT-dt*(game.hitKill?2.6:4));
  if(game.bannerT>0){game.bannerT-=dt;if(game.bannerT<=0)$('banner').style.opacity=0;}
  // texts also feed the headset (hint)
  const press=VR.on||!TOUCH?'Premi ':'Tocca ',swm=game.use&&!(game.use[0]==='boom'&&game.swapId)?press+hintKey('take')+' per '+game.use[4]:game.swapId?press+hintKey('take')+' per prendere '+game.swapName+' al posto di '+w.short:'';
  setTxt('hint',swm||(mel?'':w.reloading?'Ricarica in corso…':(w.ammo===0&&w.reserve<=0)?'Munizioni esaurite: cambia arma':(!w.grenade&&w.ammo<=w.mag*.2?press+hintKey('reload')+' per ricaricare':'')));
  if(slow&&(hudI||VR.on))drawRadar();
  if(VR.on)return; // nothing of the page is visible in the headset
  if(slow&&!hudI){drawCompass();hudZones();}
  // objective
  const ot=O.t||'';if(hudCache.obt!==ot&&ot){const e=$('objp');e.classList.remove('new');void e.offsetWidth;e.classList.add('new');}
  hudOn('objp',!!(ot||O.s));setTxt('obt',ot);setTxt('obs',O.s||'');hudOn('obbar',O.p>=0);if(O.p>=0)setBar('obf',O.p);
  {const h=O.hs||0,di=h<4&&(O.di||[]).includes(me());hudOn('stl',h>0);if(h){setTxt('stl',di&&h===1?'Travestito':HS_TXT[h]);const c='h'+(di&&h===1?5:h);if($('stl').className!==c)$('stl').className=c;}}
  hudOn('obd',!!O.sd);if(O.sd){setTxt('obd',O.sd[0]);setCls('obd','s1',O.sd[1]===1);setCls('obd','s2',O.sd[1]===2);}
  // scores and counters
  const T=teamScore(),coop=game.mode==='coop';hudOn('sbar',!!T);
  if(T){setTxt('san',T[0]);setTxt('sa',T[1]);setTxt('sbn',T[2]);setTxt('sb',T[3]);const g=T[4]||Math.max(T[1],T[3],1);setBar('saf',T[1]/g);setBar('sbf',T[3]/g);setTxt('sgoal',T[4]?'a '+T[4]:'');setTxt('stime',game.duration?fmtT(game.timeLeft):'∞');}
  hudOn('wavec',coop);hudOn('leftc',!T);hudOn('tleftc',!T);hudOn('top',!T||duel());hudOn('scorec',!T||duel());
  if(coop)setTxt('wave',game.wave||1);if(!T)setTxt('left',isGuest()?(game.left||0):foesAlive()+game.queue.length);
  setTxt('ls',duel()?'Cadute':'Punti');setTxt('score',duel()?game.deaths||0:game.score);
  setTxt('tleft',game.duration?fmtT(game.timeLeft):'∞');setCls('tleftc','low',game.duration&&game.timeLeft<30);
  hudOn('bossb',!!O.boss);if(O.boss){setTxt('bossn',O.boss[0]);setTxt('bossp',Math.ceil(O.boss[1]*100)+'%');setBar('bossf',O.boss[1]);}
  // body
  setTxt('hpnum',Math.ceil(P.hp));setBar('hpfill',P.hp/P.maxHp);setCls('bl','low',P.hp<P.maxHp*.3);setCss('blood','opacity',Math.round(bloodK()*20)/20);
  setTxt('shnum',Math.ceil(P.shield));setBar('shfill',P.shield/shieldMax());
  const ak=Math.round(armCut()*100);if(_hc.arm!==ak){_hc.arm=ak;$('armor').innerHTML=ak?gSvg('shield').repeat(P.armor+(MOD.cut?1:0)):'';if(ak)$('armor').append('−'+ak+'% danni');}
  hudOn('adrow',P.adrenT>0);if(P.adrenT>0)setBar('adfill',P.adrenT/ADR_T);
  hudOn('rsrow',hasShield());if(hasShield()){setBar('rsfill',P.rsHp/RS_MAX);setCss('rsfill','background',P.rsBroken?'#ff4a3a':P.rsT<3?'#ffb040':'#c3ced9');}
  // weapon, grenades, ability
  setTxt('ain',mel?'—':w.ammo);setTxt('ares',mel?'':w.reserve===Infinity?'∞':w.reserve);setCls('ammo','low',!mel&&!w.grenade&&w.ammo<=w.mag*.25);
  const g=throwSlot(),gn=grenLeft();setHtml('gric',wSvg(g?g.id:'gren'));setTxt('grn',gn);setCls('grw','no',!gn);
  const s=game.skill;hudOn('skw',!!s);
  if(s){const cd=Math.max(0,+s.cd||0),wait=cd>0&&!s.on;setHtml('skic',gSvg(skGlyph(s.id+' '+s.name)));setCss('skw','--p',wait?_hq(1-cd/(s.cdMax||1)):1);setTxt('skcd',wait?Math.ceil(cd):'');setCls('skw','wait',wait);setCls('skw','rdy',!wait&&!s.on);setCls('skw','using',s.on);}
  if(TOUCH)touchHud(w,s,g,gn);
  // crosshair, hit marks
  const cr=$('cross');setCss('cross','--g',Math.round((5+curSpread*520)*2)/2+'px');setCss('cross','opacity',!P.alive?0:Math.round(clamp(1-adsT*(w.shield?0:2.2),0,1)*(1-sprintT*.6)*20)/20);setCls('cross','foe',aimT.on);
  if(game.hitT>0||_hc.hit){_hc.hit=game.hitT>0;const h=$('hit'),kl=game.hitKill?'kill':game.hitHead?'head':game.hitArm?'arm':'';if(_hc.hitk!==kl){_hc.hitk=kl;h.setAttribute('class',kl);}h.style.opacity=Math.min(1,game.hitT*1.6);h.style.transform='scale('+(game.hitKill?1.25:game.hitHead?1.12:1)*(1+Math.max(0,game.hitT-.75)*1.6)+')';}
  if(SET.fps)setTxt('fpsb',Math.round(fpsA)+' FPS');
}
