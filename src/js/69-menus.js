/* ================================================================== MENUS: screens written from the registries, over the live map */
const fmtN=n=>Math.round(n||0).toLocaleString('it-IT',{useGrouping:'always'});
const TITLES={home:'',camp:'Campagna',play:'Gioca',arm:'Armeria',cls:'Classi',prof:'Profilo'};
let scr='home',menuPick=null,armSel=0,vestSel='',clsSel=null,kitSlot=-1,menuMsg='';
const lsGet=k=>{try{return localStorage.getItem(k)||'';}catch(e){return '';}},lsSet=(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}};
const myName=()=>lsGet('up_name')||'Falco';
const mapName=id=>MAPS[id]?MAPS[id].name:'Mappa in arrivo';
const soloModes=()=>Object.keys(MODES).filter(k=>k!=='duel'&&k!=='camp');
const stars=n=>'<span class="st" role="img" aria-label="'+n+' stelle su 3">'+[0,1,2].map(i=>'<i'+(i<n?' class="on"':'')+'></i>').join('')+'</span>';
const optText=id=>{const o=$(id).selectedOptions[0];return o?o.textContent:'';};
const btn=(a,html,cls='',off=false)=>'<button data-a="'+a+'" class="'+cls+'"'+(off?' disabled':'')+'>'+html+'</button>';
// buttons bound to one of the <select> of the settings (they stay the only place where the choice lives)
const seg=(id,label,short)=>'<div class="seg" role="group" aria-label="'+label+'"><span>'+label+'</span><div>'+[...$(id).options].map(o=>'<button data-a="opt:'+id+':'+o.value+'" aria-pressed="'+(o.value===$(id).value)+'">'+(short?short(o):o.textContent)+'</button>').join('')+'</div></div>';
const durS=o=>o.value==='0'?'∞':o.value+'′';
// class emblems: one path each, 24x24
const EMB={assalto:'M12 3l9 8-2.4 2.6L12 7.6l-6.6 6L3 11zM12 11l9 8-2.4 2.6-6.6-6-6.600 6L3 19z',supporto:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',ricognitore:'M12 5c5 0 8.500 4 10 7-1.500 3-5 7-10 7S3.500 15 2 12c1.500-3 5-7 10-7zm0 3a4 4 0 100 8 4 4 0 000-8zm0 2.500a1.500 1.500 0 110 3 1.500 1.500 0 010-3z',
  pesante:'M12 2l9 3v7c0 5-4 8.500-9 10-5-1.500-9-5-9-10V5zm0 3L6 7v5c0 3.500 2.600 5.900 6 7.100z',geniere:'M14.500 2.500a6 6 0 00-5.700 7.900L2.500 16.700l4.800 4.800 6.300-6.300a6 6 0 007.900-7.500l-3.600 3.600-3.700-1-1-3.700 3.600-3.600a6 6 0 00-2.300-.5z',cecchino:'M11 1h2v4.100A7 7 0 0118.900 11H23v2h-4.100A7 7 0 0113 18.900V23h-2v-4.100A7 7 0 015.100 13H1v-2h4.100A7 7 0 0111 5.100zm1 6a5 5 0 100 10 5 5 0 000-10zm0 3.500a1.500 1.500 0 110 3 1.500 1.500 0 010-3z'};
const emb=c=>'<svg class="emb" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="'+EMB[c]+'"/></svg>';
const icoUrl=new WeakMap();
function wIcon(i){ // portrait made by 40-weapons (data URL, markup or canvas), or nothing
  if(typeof weaponIcon!=='function')return '';let v=weaponIcon(i,i.g?{w:256,h:128,yaw:-1.2,pitch:.1}:{w:256,h:128});
  if(v&&v.toDataURL){let u=icoUrl.get(v);if(!u)icoUrl.set(v,u=v.toDataURL());v=u;}return !v?'':typeof v==='string'&&v[0]==='<'?v:'<img src="'+esc(v)+'" alt="">';
}
const STATS=[['danno','Danno'],['cadenza','Cadenza'],['precisione','Precisione'],['controllo','Controllo'],['mobilita','Mobilità']];
function barsOf(w){ // 0..1 from the numbers actually in use (upgrades and attachments included)
  if(typeof wStats==='function')return wStats(w);
  const c=v=>clamp(v,.04,1);if(w.melee)return {danno:c(w.dmg/120),cadenza:c(w.rpm/900),mobilita:1};
  if(w.grenade||w.res0<=5)return null;
  return {danno:c(Math.sqrt(w.dmg*(w.pellets||1)/210)),cadenza:c(w.rpm/1000),precisione:c(1-w.adsSpread*40-w.spread*20),controllo:c(1-w.kick*8),mobilita:c(((w.spd||1)-.6)/.5)};
}

// ---------------------------------------------------------------- screens
const vestG=k=>{const g=new THREE.Group();g.add(vestMesh(k));return g;};
const armList=()=>'<h4>Corazze</h4><div class="wl">'+VID.map(k=>{const v=VESTS[k],own=PROF.vests[k];return btn('vsel:'+k,'<i class="wi">'+wIcon({id:k,g:vestG(k)})+'</i><span><b>'+esc(v.name.split(' ').slice(-1)[0]==='Volante'?'Cervo Volante':v.name.split(' ').pop())+'</b><small>'+(own?(PROF.vest===k?'Indossata':'Tua'):PROF.lvl<v.lv?'Livello '+v.lv:fmtN(v.c)+' crediti')+'</small></span>',(vestSel===k?'on ':'')+(own?'own':''));}).join('')+'</div>'
  +SLOT_N.map((n,s)=>'<h4>'+n+'</h4><div class="wl">'+W.map((x,i)=>wSlot(x)!==s?'':btn('wsel:'+i,'<i class="wi">'+wIcon(i)+'</i><span><b>'+esc(x.short||x.name)+'</b><small>'+(PROF.own.includes(x.id)?'Tua':PROF.lvl<wLvl(x)?'Livello '+wLvl(x):fmtN(wCost(x))+' crediti')+'</small></span>',(!vestSel&&i===armSel?'on ':'')+(PROF.own.includes(x.id)?'own':''))).join('')+'</div>').join('');
function vestScr(){ // armoury with a body armour chosen
  const k=vestSel,v=VESTS[k],l=PROF.vests[k]||0,q=vestStat(k,l||1),open=PROF.lvl>=v.lv,on=PROF.vest===k,bar=(n,x,t)=>'<div><span>'+n+'</span><i><i style="width:'+Math.round(clamp(x,.04,1)*100)+'%"></i></i><em>'+t+'</em></div>',mx=l>UPG_MAX,p=upgCost(l-1);
  return '<div class="col scroll">'+armList()+'</div><div class="mid"></div><div class="col pn det"><div class="scroll"><small class="kick">Corazza, tutte le classi</small><h3>'+esc(v.name)+'</h3><p>'+esc(v.desc)+'</p>'
    +'<div class="bars vb">'+bar('Danni subiti',q.cut/.3,'−'+Math.round(q.cut*100)+'%')+bar('Scudo iniziale',q.sh/105,'+'+q.sh)+(q.blast<1?bar('Esplosioni',1-q.blast,'−'+Math.round((1-q.blast)*100)+'%'):'')+bar('Velocità',(q.spd-.85)/.2,q.spd===1?'Normale':(q.spd>1?'+':'−')+Math.round(Math.abs(q.spd-1)*100)+'%')+'</div>'
    +'<p class="mut">'+(q.rg?'Lo scudo torna da solo dopo 4 secondi senza colpi. ':'')+'Lo scudo riparte pieno a ogni rientro. Nel Duello 1v1 le corazze non valgono.</p>'
    +(l?'<h4>Potenziamenti</h4><div class="upg">'+btn('vup','<span><b>Rinforzo</b><small>−2% danni, +10 scudo</small></span><i class="pip">'+[1,2,3].map(i=>'<i'+(i<l?' class="on"':'')+'></i>').join('')+'</i><em>'+(mx?'Massimo':fmtN(p))+'</em>','',mx||PROF.cr<p)+'</div>':'')+'</div>'
    +'<div class="act"><span class="rew">'+(l?on?'Indossata':'Nel tuo armadio':open?PROF.cr<v.c?'Ti mancano '+fmtN(v.c-PROF.cr)+' crediti':'Hai '+fmtN(PROF.cr)+' crediti':'Si sblocca al livello '+v.lv)+'</span>'+(l?btn('vwear',on?'Togli':'Indossa','btn'+(on?' sec':'')):btn('vbuy',open?'Acquista, '+fmtN(v.c):'Bloccata','btn',!open||PROF.cr<v.c))+'</div></div>';
}
const starsOf=c=>missions().reduce((a,m)=>a+(!c||m.c===c?PROF.done[m.id]||0:0),0);
// index of the mission to propose: the next to do in this campaign (in none: in the one played last), then in the others
function nextIn(c){const l=missions(),k=c||(l.find(m=>m.id===game.sel.mission)||l[0]).c,f=t=>l.findIndex((m,i)=>t(m)&&missionOpen(l,i)&&!PROF.done[m.id]);
  const i=f(m=>m.c===k);return i>=0?i:c?l.findIndex(m=>m.c===c):Math.max(0,f(()=>true));}
const SCREENS={
  camp(){
    const l=missions();if(!l.length)return '<div class="pn void"><h4>La campagna non è disponibile</h4><p>In questa versione non ci sono missioni. Puoi giocare le altre modalità.</p>'+btn('nav:play','Vai a Gioca','btn')+'</div>';
    let i=l.findIndex(m=>m.id===menuPick);if(i<0||!missionOpen(l,i))i=nextIn();
    const m=l[i],C=campOf(m),own=l.filter(x=>x.c===m.c);menuPick=m.id;menuMap(m.map);
    return '<div class="col scroll"><div class="seg cps" role="group" aria-label="Campagna"><div>'+CAMPAIGNS.map(c=>'<button data-a="cmp:'+c.id+'" aria-pressed="'+(c===C)+'">'+esc(c.name)+'<small>'+starsOf(c.id)+' di '+l.filter(x=>x.c===c.id).length*3+' stelle</small></button>').join('')+'</div></div><p class="cpd">'+esc(C.desc)+'</p><div class="ml">'+own.map(x=>{const op=missionOpen(l,l.indexOf(x));
      return btn('mis:'+x.id,'<em>'+x.n+'</em><span><b>'+esc(op?x.name:'Bloccata')+'</b><small>'+esc(op?mapName(x.map):'Completa la missione '+(x.n-1))+'</small></span>'+(op?stars(PROF.done[x.id]||0):''),x===m?'on':'',!op);}).join('')+'</div></div>'
      +'<div class="col pn det"><div class="scroll"><small class="kick">Missione '+m.n+', '+esc(mapName(m.map))+'</small><h3>'+esc(m.name)+'</h3><p>'+esc(m.brief)+'</p>'
      +'<div class="brf"><div><h4>Obiettivi</h4><ol>'+(m.objs||[]).map(o=>'<li>'+esc(o)+'</li>').join('')+'</ol>'+(m.plan?'<h4>Idee per il piano</h4><ul class="pln">'+m.plan.map(o=>'<li>'+esc(o)+'</li>').join('')+'</ul>':'')+(m.bonus&&m.bonus.t?'<p class="bon">Facoltativo: '+esc(m.bonus.t)+'</p>':'')+'</div><canvas class="plan" width="220" height="220" data-pts="mis"></canvas></div>'
      +seg('diff','Difficoltà')+'</div><div class="act"><span class="rew">+'+fmtN(m.xp)+' XP<br>+'+fmtN(m.cr)+' crediti</span>'+btn('go','Inizia missione','btn')+'</div></div>';
  },
  play(){
    const S=game.sel,ml=soloModes();if(!ml.includes(S.mode))S.mode='coop';if(!MAPS[S.map])S.map='deposito';menuMap(S.map);const M_=MODES[S.mode],mp=MAPS[S.map];
    return '<div class="col scroll"><div class="ml md">'+ml.map(k=>btn('mode:'+k,'<span><b>'+esc(MODES[k].name)+'</b><small>'+esc(MODES[k].desc)+'</small></span>',k===S.mode?'on':'')).join('')+'</div>'
      +'<div class="maps">'+Object.values(MAPS).map(m=>'<button data-a="map:'+m.id+'" class="mapc'+(m.id===S.map?' on':'')+'" style="'+thumb(m)+'"><b>'+esc(m.name)+'</b></button>').join('')+'</div></div>'
      +'<div class="col pn det"><div class="scroll"><small class="kick">'+esc(M_.name)+'</small><h3>'+esc(mp.name)+'</h3><div class="brf"><p>'+esc(mp.desc)+'<small class="mdd">'+esc(M_.desc)+'</small></p><canvas class="plan" width="220" height="220" data-pts="'+S.mode+'"></canvas></div>'
      +seg('diff','Difficoltà')+(M_.noTime?'':seg('dur','Durata',durS))+(M_.noFoes?'':seg('foes','Nemici',o=>({both:'Tutti',drones:'Droni',soldiers:'Soldati'})[o.value]))+'</div>'
      +'<div class="act"><span class="rew">'+esc(CLASSES[PROF.cls].name)+', livello '+clsLevel(PROF.cls).l+'</span>'+btn('go','Inizia','btn')+'</div></div>';
  },
  arm(){
    if(vestSel)return vestScr();
    const w=W[armSel],own=PROF.own.includes(w.id),lv=wLvl(w),open=PROF.lvl>=lv,c=wCost(w),u=PROF.upg[w.id]||{},st=barsOf(w);
    const list=armList();
    const who=wSlot(w)?'Tutte le classi':Object.keys(CLASSES).filter(k=>canUse(k,w)).map(k=>CLASSES[k].name).join(', ');
    let d='<small class="kick">'+esc(who)+'</small><h3>'+esc(w.name).replace(/\S+-\S+/g,'<span class="nw">$&</span>')+'</h3>'+(w.desc?'<p>'+esc(w.desc)+'</p>':'');
    if(st)d+='<div class="bars">'+STATS.filter(([k])=>st[k]!==undefined).map(([k,n])=>'<div><span>'+n+'</span><i><i style="width:'+Math.round(st[k]*100)+'%"></i></i></div>').join('')+'</div>';
    const mg=isFinite(w.mag)&&!w.grenade?fmtN(w.mag)+' colpi, riserva '+(isFinite(w.res0)?fmtN(w.res0):'illimitata'):w.grenade||w.res0<=5?'Ne porti '+fmtN(w.mag+w.res0):'';
    if(mg||PROF.wk[w.id])d+='<p class="mut">'+[mg,PROF.wk[w.id]?fmtN(PROF.wk[w.id])+' eliminazioni':''].filter(Boolean).join('. ')+'</p>';
    if(own){
      d+='<h4>Potenziamenti</h4><div class="upg">'+UPG.filter(q=>upgFor(w).includes(q[0])).map(([k,n,t])=>{const l=u[k]||0,mx=l>=UPG_MAX,p=upgCost(l),gear=upgFor(w)[0]==='mag';
        return btn('upg:'+k,'<span><b>'+n+'</b><small>'+(gear?'+1 pezzo':t)+'</small></span><i class="pip">'+[0,1,2].map(i=>'<i'+(i<l?' class="on"':'')+'></i>').join('')+'</i><em>'+(mx?'Massimo':fmtN(p))+'</em>','',mx||PROF.cr<p);}).join('')+'</div>';
      const at=attFor(w);if(at.length)d+='<h4>Accessori</h4>'+at.map(([s,n,l])=>{const cur=(PROF.att[w.id]||{})[s]||'';
        return '<div class="att"><span>'+n+'</span><div>'+l.map(o=>{const has=!o.id||PROF.attOwn.includes(w.id+'.'+o.id),op=PROF.lvl>=(o.lv||1);
          return '<button data-a="att:'+s+':'+o.id+'" aria-pressed="'+(cur===o.id)+'"'+(has||(op&&PROF.cr>=o.c)?'':' disabled')+' title="'+esc(o.desc||'')+'"><b>'+esc(o.name)+'</b><small>'+(has?esc(o.desc||''):op?fmtN(o.c)+' crediti':'Livello '+o.lv)+'</small></button>';}).join('')+'</div></div>';}).join('');
    }
    return '<div class="col scroll">'+list+'</div><div class="mid"></div><div class="col pn det"><div class="scroll">'+d+'</div>'
      +(own?'':'<div class="act"><span class="rew">'+(open?PROF.cr<c?'Ti mancano '+fmtN(c-PROF.cr)+' crediti':'Hai '+fmtN(PROF.cr)+' crediti':'Si sblocca al livello '+lv)+'</span>'+btn('buy',open?'Acquista, '+fmtN(c):'Bloccata','btn',!open||PROF.cr<c)+'</div>')+'</div>';
  },
  cls(){
    const c=clsSel||(clsSel=PROF.cls),C=CLASSES[c],S=SKILLS[C.skill],op=clsOpen(c),L=clsLevel(c),kit=kitOf(c);
    return '<div class="col scroll"><div class="ml cl">'+Object.entries(CLASSES).map(([k,x])=>btn('csel:'+k,emb(k)+'<span><b>'+x.name+'</b><small>'+(clsOpen(k)?(k===PROF.cls?'In uso, livello ':'Livello ')+clsLevel(k).l:'Dal livello '+x.lv)+'</small></span>',(k===c?'on ':'')+(clsOpen(k)?'':'lk'))).join('')+'</div></div><div class="mid"></div>'
      +'<div class="col pn det"><div class="scroll"><h3>'+C.name+'</h3><p>'+C.desc+'</p>'
      +(op?'<div class="clv"><span>Livello classe '+L.l+'</span><i class="xpb"><i style="width:'+Math.round(L.k*100)+'%"></i></i><small>Ogni livello: +2 salute, abilità pronta il 2% prima</small></div>':'')
      +'<div class="abil"><b>'+S.name+'</b><small>Abilità, ricarica '+Math.round(S.cd*(C.mod.cool||1)*(1-.02*(L.l-1)))+' s</small><p>'+S.desc+'</p></div>'
      +'<ul class="prk">'+C.perks.map(p=>'<li><b>'+p[0]+'</b>'+p[1]+'</li>').join('')+'</ul>'
      +'<h4>Equipaggiamento</h4><div class="kit">'+kit.map((id,s)=>{const w=id&&W[IDX[id]];return btn('slot:'+s,'<small>'+SLOT_N[s]+'</small><b>'+(w?esc(w.short||w.name):'Nessuno')+'</b><i class="wi">'+(w?wIcon(IDX[id]):'')+'</i>',s===kitSlot?'on':'',!op);}).join('')+btn('gov','<small>Corazza, per tutte le classi</small><b>'+(PROF.vest?esc(VESTS[PROF.vest].name):'Nessuna')+'</b>','vk')+'</div>'
      +(op&&kitSlot>=0?'<div class="pick">'+kitChoices(c,kitSlot).map(w=>{const has=PROF.own.includes(w.id);return btn((has?'kit:':'shop:')+w.id,esc(w.short||w.name)+(has?'':'<small>In armeria</small>'),(kit[kitSlot]===w.id?'on':'')+(has?'':' lk'));}).join('')+'</div>':'')
      +'</div><div class="act">'+(op?c===PROF.cls?'<span class="rew">Classe in uso</span>':btn('use','Usa questa classe','btn'):'<span class="rew">Raggiungi il livello '+C.lv+' per sbloccarla</span>')+'</div></div>';
  },
  prof(){
    const s=PROF.stats,mx=PROF.lvl>=LVL_MAX,row=(t,v)=>'<div><dt>'+t+'</dt><dd>'+v+'</dd></div>';let nx='';for(let l=PROF.lvl+1;l<=LVL_MAX&&!nx;l++){const u=unlocksAt(l);if(u.length)nx='Livello '+l+': '+u.join(', ');}
    return '<div class="col pn"><div class="scroll">'+accCard()
      +'<div class="plv"><b>'+PROF.lvl+'</b><span>'+(mx?'Livello massimo':fmtN(PROF.xp)+' di '+fmtN(lvlNeed(PROF.lvl))+' XP')+'<i class="xpb"><i style="width:'+(mx?100:PROF.xp/lvlNeed(PROF.lvl)*100)+'%"></i></i>'+(nx?'<small>'+esc(nx)+'</small>':'')+'</span></div>'
      +'<dl class="sts">'+row('Partite',fmtN(s.games))+row('Vittorie',fmtN(s.wins))+row('Eliminazioni',fmtN(s.kills))+row('Alla testa',fmtN(s.heads))+row('Cadute',fmtN(s.falls))+row('Rapporto',((s.kills||0)/Math.max(1,s.falls||0)).toFixed(1).replace('.',','))+row('Serie migliore',fmtN(s.serie))+row('Record punti',fmtN(Math.max(game.best,s.best||0)))+row('Minuti in campo',fmtN(s.minutes))+row('Abilità usate',fmtN(s.skills))+'</dl></div></div>'
      +'<div class="col pn"><div class="scroll"><h4>Medaglie</h4><div class="mds">'+Object.entries(MEDALS).map(([k,m])=>'<div class="'+(PROF.med[k]?'on':'')+'"><em>'+fmtN(PROF.med[k])+'</em><span><b>'+m[0]+'</b><small>'+m[1]+'</small></span></div>').join('')+'</div></div></div>';
  },
};
// attachments (ATT and attFits in 40-weapons.js) that this weapon can mount: [slot, label, [{id,name,desc,lv,c}]]; the standard piece is always there
const ATT_N={sight:'Mirino',muzzle:'Volata',mag:'Caricatore',grip:'Impugnatura'},ATT_LV={sight:2,muzzle:4,mag:6,grip:8};

function attFor(w){if(typeof ATT==='undefined')return [];
  return Object.keys(ATT).map(s=>[s,ATT_N[s]||s,Object.keys(ATT[s]).filter(k=>attFits(w,s,k)).map((k,i)=>({id:k,name:ATT[s][k].name,desc:ATT[s][k].desc,c:ATT[s][k].cost||0,lv:(ATT_LV[s]||2)+i*2}))]).filter(x=>x[2].length).map(([s,n,l])=>[s,n,[{id:'',name:'Di serie',desc:'',c:0},...l]]);}
const lookOf=c=>{const k={pesante:'corazzato',geniere:'assalto',cecchino:'cecchino'}[c],s=mkSoldier(k||'giocatore','a',0);if(!k){const m=new THREE.Mesh(tpGun(IDX.rifle),WMAT);m.castShadow=m.receiveShadow=true;s.b.gun.add(m);s.gun={lh:TPG};}return s;}; // the operator holds the real rifle


const ACT={
  nav:s=>nav(s),
  opt(id,v){$(id).value=v;$(id).dispatchEvent(new Event('change'));$('mp'+id).value=v;drawScr();},
  mode(k){game.sel.mode=k;drawScr();},map(k){game.sel.map=k;drawScr();},mis(k){menuPick=k;drawScr();},cmp(c){menuPick=missions()[nextIn(c)].id;drawScr();const b=$('s_gen').querySelector('.col.scroll');if(b)b.scrollTop=0;},
  go(){if(scr==='camp'){const m=missions().find(x=>x.id===menuPick);if(!m)return;game.sel={mode:'camp',map:m.map,mission:m.id};}else game.sel.mission=null;playNow();},
  wsel(i){armSel=+i;vestSel='';drawScr();},vsel(k){vestSel=k;drawScr();},gov(){vestSel=PROF.vest||VID[0];nav('arm');},
  vbuy(){const k=vestSel,v=VESTS[k];if(!v||PROF.vests[k]||PROF.lvl<v.lv||PROF.cr<v.c)return;PROF.cr-=v.c;PROF.vests[k]=1;PROF.vest=k;bought();},
  vup(){const k=vestSel,l=PROF.vests[k]||0;if(!l||l>UPG_MAX||PROF.cr<upgCost(l-1))return;PROF.cr-=upgCost(l-1);PROF.vests[k]=l+1;bought();},
  vwear(){const k=vestSel;if(!PROF.vests[k])return;PROF.vest=PROF.vest===k?'':k;bought();},
  buy(){const w=W[armSel],c=wCost(w);if(PROF.own.includes(w.id)||PROF.lvl<wLvl(w)||PROF.cr<c)return;PROF.cr-=c;PROF.own.push(w.id);bought(w.name+' è tuo');},
  upg(k){const w=W[armSel],u=PROF.upg[w.id]||(PROF.upg[w.id]={}),l=u[k]||0;if(l>=UPG_MAX||PROF.cr<upgCost(l))return;PROF.cr-=upgCost(l);u[k]=l+1;bought();},
  att(s,id){const w=W[armSel],o=(attFor(w).find(x=>x[0]===s)||[,,[]])[2].find(x=>x.id===id),key=w.id+'.'+id;if(!o)return;
    if(id&&!PROF.attOwn.includes(key)){if(PROF.lvl<(o.lv||1)||PROF.cr<o.c)return;PROF.cr-=o.c;PROF.attOwn.push(key);}
    const a=PROF.att[w.id]||(PROF.att[w.id]={});if(id)a[s]=id;else delete a[s];showKey='';bought();},
  csel(k){clsSel=k;kitSlot=-1;drawScr();},use(){PROF.cls=clsSel;bought();},
  slot(s){kitSlot=kitSlot===+s?-1:+s;drawScr();},
  kit(id){const k=kitOf(clsSel);k[kitSlot]=id;PROF.kits[clsSel]=k;opKey='';bought();},
  shop(id){armSel=IDX[id];vestSel='';nav('arm');},
};
function bought(){profSave();tuneAll();initAudio();SND.pickup();drawScr();}

// ---------------------------------------------------------------- navigation
function nav(s){
  scr=TITLES[s]===undefined?'home':s;const h=scr==='home';if(scr==='cls'){clsSel=PROF.cls;kitSlot=-1;}
  show('s_home',h);show('s_gen',!h);show('mback',!h);$('mtitle').textContent=TITLES[scr];$('s_gen').className='g_'+scr+(h?' hidden':'');$('menu').dataset.scr=scr;
  $('s_gen').textContent='';drawScr();
  const f=h?$('start'):$('s_gen').querySelector('.on,.btn');if(f&&kbNav)f.focus({preventScroll:true});
  if(!h&&!THUMB[MAP.id])shot=time+.4;
}
function drawScr(){
  $('mlvl').textContent=PROF.lvl;$('mname').textContent=myName();$('mxpb').style.width=(PROF.lvl>=LVL_MAX?100:PROF.xp/lvlNeed(PROF.lvl)*100)+'%';$('mcrn').textContent=fmtN(PROF.cr);
  if(scr==='home'){
    const l=missions(),nx=l.length&&l[nextIn()],S=game.sel,C=CLASSES[PROF.cls],mi=S.mode==='camp'&&l.find(m=>m.id===S.mission);
    if(!MODES[S.mode]||S.mode==='duel'||(S.mode==='camp'&&!mi))S.mode='coop';if(!MAPS[S.map])S.map='deposito';
    $('h_camp').textContent=!nx?'In arrivo':PROF.done[nx.id]?'Completate, '+starsOf()+' stelle':campOf(nx).name+', missione '+nx.n+': '+nx.name;
    $('h_play').textContent=soloModes().map(k=>MODES[k].name).join(', ');
    $('h_arm').textContent=PROF.own.filter(k=>IDX[k]!==undefined).length+' armi su '+W.length+', '+(PROF.vest?'con corazza':'nessuna corazza');$('h_cls').textContent=C.name+' in uso';
    $('h_sel').textContent=(mi?mi.name:MODES[S.mode].name)+', '+mapName(S.map)+', '+optText('diff').toLowerCase();
    let up='';for(let v=PROF.lvl+1;v<=LVL_MAX&&!up;v++){const u=unlocksAt(v);if(u.length)up='<p><b>Livello '+v+'</b>'+esc(u[0])+'</p>';}
    $('h_card').innerHTML=emb(PROF.cls)+'<div><h3>'+C.name+'</h3><small>'+kitOf(PROF.cls).filter(Boolean).map(id=>esc(W[IDX[id]].short||W[IDX[id]].name)).join(', ')+'</small>'+up+'</div>';
    $('best').textContent=game.best?'Record '+fmtN(game.best):'';return;
  }
  const box=$('s_gen'),pos=[...box.querySelectorAll('.scroll')].map(e=>e.scrollTop),fa=document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.a;
  if(scr==='arm')tuneAll();
  box.innerHTML=SCREENS[scr]();box.querySelectorAll('.scroll').forEach((e,i)=>{e.scrollTop=pos[i]||0;});
  if(fa){const e=[...box.querySelectorAll('[data-a]')].find(x=>x.dataset.a===fa);if(e)e.focus({preventScroll:true});}
  if(scr==='cls'&&kitSlot>=0){const k=box.querySelector('.pick');if(k)k.scrollIntoView({block:'nearest'});}
  drawPlan();midSpot();
}
let midX=0,midW=.3; // free space between the two columns, where the operator and the weapon stand (-1..1 from the centre, share of the width)
function midSpot(){const m=document.querySelector('#s_gen .mid');if(!m)return;const r=m.getBoundingClientRect();midX=(r.left+r.width/2)/innerWidth*2-1;midW=r.width/innerWidth;}
addEventListener('resize',midSpot);
$('menu').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const [f,...a]=b.dataset.a.split(':');ACT[f](...a);});
$('menu').addEventListener('input',e=>{if(e.target.id==='pname'){lsSet('up_name',e.target.value.trim());$('mname').textContent=myName();}});
$('openkeys').addEventListener('click',()=>{if(TOUCH)show('thint',true);});
for(const id of ['setclose'])$(id).addEventListener('click',()=>{if(game.state==='menu')drawScr();});
let kbNav=false;addEventListener('keydown',()=>{kbNav=true;},true);addEventListener('pointerdown',()=>{kbNav=false;},true); // the focus follows the screens only for who uses the keyboard
const isOpen=id=>!$(id).classList.contains('hidden');
addEventListener('keydown',e=>{
  if(game.state==='playing'||game.state==='down'||capture)return;
  if(e.code==='Escape'){for(const [id,b] of [['accm','accclose'],['invm','invclose'],['quitm','quitno'],['setm','setclose'],['legm','legclose'],['keysm','kclose'],['mpm','mpleave']])if(isOpen(id)){$(b).click();return;}
    if(game.state==='menu'&&scr!=='home')nav('home');return;}
  if(!/^Arrow(Up|Down|Left|Right)$/.test(e.code)||/^(INPUT|SELECT)$/.test(e.target.tagName))return; // arrows walk through the buttons
  const top=[...document.querySelectorAll('.ov:not(.hidden)')].pop();if(!top)return;e.preventDefault();
  const r0=document.activeElement&&top.contains(document.activeElement)?document.activeElement.getBoundingClientRect():{left:0,right:0,top:0,bottom:0,width:0,height:0},v=/Up|Down/.test(e.code),sg=/Down|Right/.test(e.code)?1:-1;let best=null,bs=1e9;
  for(const b of top.querySelectorAll('button:not(:disabled)')){const r=b.getBoundingClientRect();if(!r.width||b===document.activeElement)continue;const dx=(r.left+r.width/2)-(r0.left+r0.width/2),dy=(r.top+r.height/2)-(r0.top+r0.height/2),m=(v?dy:dx)*sg,o=Math.abs(v?dx:dy);if(m<4)continue;const s=m+o*2.5;if(s<bs){bs=s;best=b;}}
  if(best){best.focus();best.scrollIntoView({block:'nearest'});}
});

// ---------------------------------------------------------------- multiplayer room: choices from the registries
function mpSync(){
  const fill=(id,l)=>{const v=$(id).value;const opt=([k,t,off])=>'<option value="'+esc(k)+'"'+(off?' disabled':'')+'>'+esc(t)+'</option>',gr=[...new Set(l.map(x=>x[3]))];$(id).innerHTML=gr[0]?gr.map(g=>'<optgroup label="'+esc(g)+'">'+l.filter(x=>x[3]===g).map(opt).join('')+'</optgroup>').join(''):l.map(opt).join('');if(l.some(x=>x[0]===v&&!x[2]))$(id).value=v;};
  const ms=missions();fill('mpmode',Object.keys(MODES).filter(k=>k!=='camp'||ms.length).map(k=>[k,MODES[k].name]));fill('mpmap',Object.values(MAPS).map(m=>[m.id,m.name]));fill('mpmis',ms.map((m,i)=>[m.id,m.n+'. '+m.name+(missionOpen(ms,i)?'':' (bloccata)'),!missionOpen(ms,i),campOf(m).name]));
  const k=$('mpmode').value,m=MODES[k]||MODES.coop,c=k==='camp';show('r_mpmis',c);show('r_mpmap',!c);show('r_mpfoes',!m.noFoes&&!c);show('r_mpdiff',k!=='duel');$('mpdesc').textContent=m.desc;
}
$('mpmode').addEventListener('change',mpSync);$('mpbtn').addEventListener('click',mpSync);
$('mpname').addEventListener('input',()=>lsSet('up_name',$('mpname').value.trim()));

const roomText=r=>{const m=MODES[r.mode]||MODES.coop,mi=r.mode==='camp'&&missions().find(x=>x.id===r.mission);return [m.name,mi?mi.name:mapName(r.map),m.noTime?'':r.dur?r.dur+' minuti':'senza limite di tempo',m.noFoes||mi?'':FOES_L[r.foes||'both'],r.mode==='duel'?'':'difficoltà '+DIFF_L[r.diff||'normal']].filter(Boolean).join(', ');};
for(const o of [...$('quality').options])if(!QUAL[o.value])o.remove(); // only the levels that 34-post.js knows
function pauseInfo(){
  const o=game.ob;$('pmode').textContent=MODES[game.mode].name+', '+MAP.name;
  $('pinfo').textContent=(o.t?o.t+(o.s?': '+o.s:''):game.mode==='coop'?'Ondata '+(game.wave||1)+', '+fmtN(game.score)+' punti':'')||'';
}

// ---------------------------------------------------------------- what is behind the menu: the map, an operator of your class, the weapon on show
let mapWait=null,opG=null,opS=null,opKey='',opMap=null,showG=null,showKey='',shot=0,mpx=0,mpy=0,camA=null,camOk=null;
addEventListener('pointermove',e=>{mpx=e.clientX/innerWidth-.5;mpy=e.clientY/innerHeight-.5;});
const THUMB=(()=>{try{const o=JSON.parse(localStorage.getItem('up_th')||'{}');for(const k in o)if(!/^data:image\/jpeg;base64,[\w+/=]+$/.test(o[k]))delete o[k];return o;}catch(e){return {};}})(); // photos of the maps already seen
const thumb=m=>{if(THUMB[m.id])return 'background-image:url('+THUMB[m.id]+')';const E={...ENV0,...m.env},c=(a,k)=>'rgb('+a.map(v=>Math.round(clamp(v*k,0,1)*255))+')';return 'background-image:linear-gradient('+(E.night?c(E.night.top,2)+','+c(E.night.bot,2):c(E.fog,.55)+','+c(E.fog,1)+' 60%,'+c(E.sunC,.55))+')';};
function menuMap(id){ // the chosen map is loaded behind the menu: the preview is the real thing
  if(!MAPS[id]||MAP.id===id||VR.on){if(mapWait&&MAP.id===id){clearTimeout(mapWait);mapWait=null;show('mload',false);}return;}
  clearTimeout(mapWait);show('mload',true);
  mapWait=setTimeout(()=>{mapWait=null;if(game.state!=='menu'){show('mload',false);return;}restoreBunkers(true);loadMap(id);warm();shot=time+.15;drawPlan();show('mload',false);},60);
}
function mapPhoto(){ // small picture of the current view for the map cards
  if(THUMB[MAP.id])return;composer.render();const c=document.createElement('canvas');c.width=256;c.height=144;const s=canvas,k=Math.min(s.width/256,s.height/144),w=256*k,h=144*k;
  c.getContext('2d').drawImage(s,(s.width-w)/2,(s.height-h)/2,w,h,0,0,256,144);THUMB[MAP.id]=c.toDataURL('image/jpeg',.72);lsSet('up_th',JSON.stringify(THUMB));
  const b=document.querySelector('[data-a="map:'+MAP.id+'"]');if(b)b.style.cssText=thumb(MAP);
}
function drawPlan(){ // tactical plan drawn from the real walls of the loaded map
  const cv=document.querySelector('#s_gen .plan');if(!cv)return;const c=cv.getContext('2d'),N=cv.width,k=N/(MAP.b*2),X=x=>(x+MAP.b)*k;c.clearRect(0,0,N,N);cv.style.visibility='hidden';
  const want=scr==='camp'?(missions().find(m=>m.id===menuPick)||{}).map:game.sel.map;if(want!==MAP.id)return;cv.style.visibility='';
  c.strokeStyle='rgba(255,255,255,.07)';c.lineWidth=1;c.beginPath();for(let i=1;i<6;i++){const q=Math.round(i*N/6)+.5;c.moveTo(q,0);c.lineTo(q,N);c.moveTo(0,q);c.lineTo(N,q);}c.stroke();
  for(const o of colliders){if(o.max.y<.5||o.min.y>3)continue;const h=clamp(o.max.y/5,0,1);c.fillStyle='rgba(214,220,226,'+(.2+.5*h)+')';c.fillRect(X(o.min.x),X(o.min.z),Math.max(1.5,(o.max.x-o.min.x)*k),Math.max(1.5,(o.max.z-o.min.z)*k));}
  const dot=(p,t,col)=>{if(!p)return;c.fillStyle=col;c.beginPath();c.arc(X(p[0]),X(p[1]),t?9:5,0,7);c.fill();if(t){c.fillStyle='#0c0f12';c.font='700 12px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(t,X(p[0]),X(p[1])+.5);}};
  if(cv.dataset.pts==='dom')for(const q of 'ABC')dot(MAP.pts[q],q,'#e8ebee');
  dot(MAP.spawn[0],'','#ffb866');if(cv.dataset.pts==='tdm'||cv.dataset.pts==='dom')dot(MAP.spawn[1],'','#ff4a3a');
}
function operator(){ // stands at the squad's entrance
  const c=scr==='cls'&&clsSel||PROF.cls,key=c+MAP.id;
  if(opKey!==key){opKey=key;if(opG){scene.remove(opG);freeRig(opS);}opS=lookOf(c);opG=opS.g;opG.scale.set(c==='pesante'?1.1:1,c==='ricognitore'?.97:1,c==='pesante'?1.08:1);scene.add(opG);}
  wearVest(opS,PROF.vest);
  if(opMap!==MAP){opMap=MAP;const [x,z]=MAP.spawn[0],s=Math.atan2(sunDir.x,sunDir.z);let bs=-1e9; // look for a side where the light is good, the view is open and the map is behind
    for(const o of [-1.9,-1.5,-1.1,-.7,.7,1.1,1.5,1.9]){const a=s+o,cx=x+Math.sin(a)*3.4,cz=z+Math.cos(a)*3.4;
      const hit=['x','z'].some(k=>Math.abs(k==='x'?cx:cz)>MAP.b-1)||segBlocked(new V3(cx,1.4,cz),new V3(x,1.2,z))||insideCollider(new V3(cx,1.4,cz));
      const sc=(hit?-9:0)+(Math.sin(a)*x+Math.cos(a)*z)/(Math.hypot(x,z)||1)*1.6-Math.abs(Math.abs(o)-1.1)*.6;if(sc>bs){bs=sc;camA=a;}}
    opG.position.set(x,0,z);}
  opG.position.set(MAP.spawn[0][0],0,MAP.spawn[0][1]);opG.rotation.y=camA+.55;
}
const _mc=new V3(),_ml=new V3();
function menuCam(dt){ // called by step() while the menu is on the page
  const op=scr==='home'||scr==='cls',arm=scr==='arm',pf=scr==='prof',asp=camera.aspect;let fov=60;
  if(op||arm||pf){
    operator();opG.visible=op;animSoldier(opS,0,0,dt,0,0);const [x,z]=MAP.spawn[0],sw=Math.sin(time*.22)*.06;fov=32;
    const d=op?3.35:4.3,a=camA+sw+mpx*.06,off=scr==='home'?.18:arm||pf?0:midX,hw=Math.tan(fov*Math.PI/360)*asp*d;
    _mc.set(x+Math.sin(a)*d,1.34+mpy*.12,z+Math.cos(a)*d);const rx=Math.cos(a),rz=-Math.sin(a); // right of the camera
    _ml.set(x-rx*off*hw,1.2,z-rz*off*hw);_mc.x-=rx*off*hw*.55;_mc.z-=rz*off*hw*.55;
    muzzleLight.color.setHex(0xffd9b0);muzzleLight.position.set(x+Math.sin(camA-.9)*2.6,2.5,z+Math.cos(camA-.9)*2.6);muzzleLight.intensity=op?16:0;
    if(arm){muzzleLight.position.set(_mc.x+rx*-1.2,2.6,_mc.z+rz*-1.2);muzzleLight.intensity=34;}
  }else{
    if(opG)opG.visible=false;muzzleLight.intensity=0;const a=time*.045+2.2,V=MAP.menu||{r:MAP.b*.78,h:11,y:1.5},q=V.r;
    _mc.set(Math.cos(a)*q,V.h+Math.sin(time*.1)*V.h*.22,Math.sin(a)*q);{const o=MAP.b*.3*(scr==='prof'?0:1);_ml.set(Math.sin(a)*o,V.y,-Math.cos(a)*o);}
    if(shot&&time>shot){shot=0;camera.position.copy(_mc);camera.lookAt(_ml);camera.updateMatrixWorld(true);mapPhoto();}
  }
  camera.position.copy(_mc);camera.rotation.set(0,0,0);camera.lookAt(_ml);
  if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix();}
  weaponShow(!arm?-1:vestSel?{id:vestSel,g:vestG(vestSel)}:armSel,dt);
}
function weaponShow(i,dt){ // the chosen weapon turns in front of the camera
  const v=!!i.g,key=v?i.id:i<0?'':i+JSON.stringify(PROF.att[W[i].id]||0);
  if(key!==showKey){showKey=key;if(showG)showG.removeFromParent();showG=null;
    if(v||i>=0){const w=v?i:W[i],m=w.g.clone(),b=new THREE.Box3();m.visible=true;m.position.set(0,0,0);m.rotation.set(0,0,0);m.scale.set(1,1,1);
      const A=[],Z=[];w.g.traverse(o=>A.push(o));m.traverse(o=>Z.push(o)); // same order: hide the hands and the flash of the copy, show the stock
      A.forEach((o,j)=>{if(o===w.rh||o===w.lh||o===w.flash||o.name==='mflash'||o.material===M.glove||o.material===M.sleeve)Z[j].visible=false;else if(w.hideAds&&w.hideAds.includes(o))Z[j].visible=true;});
      m.updateMatrixWorld(true);m.traverseVisible(o=>{if(o.isMesh){o.geometry.computeBoundingBox();b.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));}});const s=b.getSize(new V3()),c=b.getCenter(new V3()),k=1/Math.max(s.z,s.y*1.5,.001);m.position.copy(c).multiplyScalar(-1);
      showG=new THREE.Group();const p=new THREE.Group();p.add(m);showG.add(p);showG.userData.k=k;camera.add(showG);showG.rotation.y=1.2;}}
  if(!showG)return;const hw=Math.tan(camera.fov*Math.PI/360)*camera.aspect*2.6;showG.position.set(midX*hw,.13,-2.6);showG.scale.setScalar(showG.userData.k*Math.min(1,midW*hw*2));showG.rotation.set(.12,(v?0:1.57)+Math.sin(time*.45)*(v?1.1:.75),0,'XYZ');
}
function menuLeave(){if(opG)opG.visible=false;weaponShow(-1,0);muzzleLight.intensity=0;muzzleLight.color.setHex(0xffb060);clearTimeout(mapWait);mapWait=null;show('mload',false);}
