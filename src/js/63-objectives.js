/* ================================================================== OBJECTIVES: campaign engine, radio, intel */
// ---- radio messages: queued, one at a time on every client. game.radio={who,txt,t} while one is on the air (t = seconds left), otherwise null
const RQ=[];
function radioPush(who,txt){RQ.push({who,txt,t:clamp(2.4+txt.length*.05,3,8),at:time});if(RQ.length>6)RQ.splice(0,RQ.length-6);}
function radio(who,txt){radioPush(who,txt);mpEv(['rad',who,txt]);} // leader / single player: everybody hears it
NETA.rad=(who,txt)=>radioPush(String(who).slice(0,16),String(txt).slice(0,240));
function radioTick(dt){
  const r=game.radio;if(r){r.t-=dt;if(r.t<=0)game.radio=null;}
  while(RQ.length>1&&(time-RQ[0].at>9||time<RQ[0].at))RQ.shift(); // old news is dropped
  if(!game.radio&&RQ.length){game.radio=RQ.shift();SND.click(.12,2200);SND.click(.08,1500,.07);}
}
// ---- intel discs: three per map, hidden in corners; each one is a note and some XP
const IT={l:[],n:0};
const discs=()=>{if(MAP.pts.intel)return MAP.pts.intel.map(p=>mnNear(p[0],p[1]));
  mnGrid();const rn=mulberry((MAP.seed||1)+77),l=[],P=Object.keys(MAP.pts).map(k=>MAP.pts[k]).concat(MAP.spawn);let best=[]; // tucked between obstacles, away from the places everybody visits
  for(let i=0;i<500;i++){const x=(rn()*2-1)*(MNAV.b-2),z=(rn()*2-1)*(MNAV.b-2),k=mnCell(x,z),X=mnX(k),Z=mnZ(k);if(Math.hypot(X-x,Z-z)>1)continue;
    let near=0;for(let a=0;a<8;a++){const c=MN8[a],gx=(k%MNAV.n)+c[0]*2,gz=((k/MNAV.n)|0)+c[1]*2;if(gx<0||gz<0||gx>=MNAV.n||gz>=MNAV.n||MNAV.g[gz*MNAV.n+gx])near++;}
    best.push([near+Math.min(12,Math.min(...P.map(p=>Math.hypot(p[0]-X,p[1]-Z))))*.25,X,Z]);}
  best.sort((a,b)=>b[0]-a[0]);for(const b of best)if(l.length<3&&l.every(q=>Math.hypot(q[0]-b[1],q[1]-b[2])>MAP.b*.6))l.push([b[1],b[2]]);
  while(l.length<3)l.push(mnSpot(0,0,10,MNAV.b));return l;};
function intelReset(){IT.l=discs().map(p=>({x:p[0],z:p[1],got:false}));IT.n=0;}
function intelTick(){IT.l.forEach((d,i)=>{if(d.got||!playersIn(d.x,d.z,1.5))return;d.got=true;IT.n++;awardAll('intel',150,'Intel '+IT.n+'/'+IT.l.length);
  const c=game.mode==='camp'&&INTEL[CP.m.c],t=c||INTEL[MAP.id]||INTEL.deposito;radio('Bit',(IT.n===IT.l.length?'Ultimo disco. ':'Disco di intel. ')+t[(i+(c?CP.m.n:0))%t.length]);});}
const intelProps=()=>IT.l.map((d,i)=>['d'+i,'disc',r2(d.x),r2(d.z),0,0,0]).filter((_,i)=>!IT.l[i].got);

// ---------------------------------------------------------------- campaign
const missionOf=id=>MISSIONS.find(m=>m.id===id)||MISSIONS[0];
const missionOpen=(l,i)=>!i||l[i-1].c!==l[i].c||!!PROF.done[l[i-1].id]; // the first of every campaign, then one after the other
const campOf=m=>CAMPAIGNS.find(c=>c.id===m.c);
const CP={m:null,i:0,S:null,used:0,peak:1,wait:false,t:0,obT:0,vip:null,quiet:true,vipMin:1,allies:[]};
const resMax=()=>({easy:9,hard:5}[game.diff]||6)+(CP.peak-1)*2; // reserves of the squad
const scl=c=>Math.max(1,Math.round(c*Math.min(1.25,dm().n)*(1+.3*(players()-1))));
const place=k=>{if(Array.isArray(k))return mnNear(k[0],k[1]);if(/^s\d$/.test(k)){const s=MAP.spawn[+k[1]]||MAP.spawn[1];return mnNear(s[0],s[1]);}
  if(/^k\d$/.test(k)){const b=bunkers[+k[1]]||bunkers[0];if(b)return b.down?mnNear(b.outX,b.outZ):[b.x,b.z];}const p=pt(k);return mnNear(p[0],p[1]);};
const clearOf=r=>(x,z)=>!anyIn(q=>Math.hypot(q.x-x,q.z-z)<r);
const nearAny=(x,z)=>{let d=player.alive?Math.hypot(player.pos.x-x,player.pos.z-z):1e3,p=player.pos;for(const r of MP.remotes.values())if(r.alive){const q=Math.hypot(r.pos.x-x,r.pos.z-z);if(q<d){d=q;p=r.pos;}}return {d,p};};
const nPl=()=>(player.alive?1:0)+[...MP.remotes.values()].filter(r=>r.alive).length;

function groupSpawn(S,g){const [k,c,at,rad,o={}]=g,p=place(at||'B'),mk=S.s.mark,marked=mk&&(mk===k||mk.includes&&mk.includes(k)),n=marked?c:scl(c);
  for(let i=0;i<n;i++){if(!marked&&foesAlive()>9)break;const s=mnSpot(p[0],p[1],marked?0:1.5,rad||8,clearOf(S.s.quiet?SEE+3:S.i?15:20));if(S.s.quiet&&!marked&&nearAny(s[0],s[1]).d<SEE)continue; // no room far enough from the players: better one sentry less
    const u=foe(k,Object.assign({x:s[0],z:s[1]},o));
    u.goal=p;u.gr=rad||8;if(marked||S.s.k==='clear'){u.mk=1;S.u.push(u);}
    if(S.s.quiet&&u.K){u.sl=1;u.h0=u.hp;u.hp=u.maxHp=Math.min(u.hp,32);u.p0=s;u.p1=mnSpot(s[0],s[1],3,8);{const q=nearAny(s[0],s[1]).p;u.sy=Math.atan2(s[0]-q.x,s[1]-q.z)+rand(-.8,.8);}u.wt=rand(3,6);}}}
function flowSpot(){const l=MAP.spawn.slice(1).map(s=>({s,d:nearAny(s[0],s[1]).d+Math.random()*25})).filter(o=>o.d>24).sort((a,b)=>a.d-b.d),s=(l[(Math.random()*Math.min(3,l.length))|0]||{s:MAP.spawn[1]}).s;return mnSpot(s[0],s[1],0,5,clearOf(18));}
function flowTick(S,dt){const f=S.s.flow;if(!f||S.fl<=0||(S.s.quiet&&CP.quiet))return;
  S.fc-=dt;if(S.fc>0)return;const mx=Math.min(10,Math.max(2,f.max*.6)*Math.min(1.25,dm().n)*(1+.25*(players()-1)));if(foesAlive()-S.u.filter(u=>u.alive&&u.mk).length>=mx)return;
  S.fc=f.every*rand(.9,1.4)*(1+(S.fn=(S.fn||0)+1)*.25)/dm().n;S.fl--;const s=flowSpot(),any=()=>f.k[(Math.random()*f.k.length)|0];let k=any();if(LIGHT.test(k))k=any(); // they thin out, and drones and dogs are the exception
  const u=foe(k,{x:s[0],z:s[1]});
  const go=S.s.k==='protect'||S.s.k==='hold'||S.s.k==='survive'?S.g:null;if(go&&u.K&&Math.random()<.6){u.goal=mnSpot(go[0],go[1],0,6);u.gr=6;}}
const SEE=19,LIGHT=/^(scout|seeker|bomber|segugio)$/; // SEE: metres at which a sentry notices somebody standing
// sentries: they walk their round and only look ahead; seeing you (or a companion being hit nearby) raises the alarm
const wake=n=>{n.sl=0;n.hold=false;const lost=n.maxHp-n.hp;n.maxHp=n.h0;n.hp=n.h0-lost;}; // off guard one shot to the head is enough; awake it has its full health
function sleepTick(dt){let up=null;
  for(const n of npcs){if(!n.sl||!n.alive)continue;const p=n.obj.position;n.fireT=Math.max(n.fireT||0,1.3);n.burst=0;n.hold=true;
    const g=n.wt>0?null:n.p1;let v=0;n.wt-=dt;
    if(g){const d=Math.hypot(g[0]-p.x,g[1]-p.z);if(d<1||n.wt<-12){n.wt=rand(2,5);[n.p0,n.p1]=[n.p1,n.p0];}else if(mnDir(p.x,p.z,g[0],g[1],_mn)){v=1.5;n.sy+=angDiff(Math.atan2(_mn.x,_mn.z),n.sy)*Math.min(1,dt*4);}}
    n.vel.x=v?Math.sin(n.sy)*v:0;n.vel.z=v?Math.cos(n.sy)*v:0;n.yaw=n.sy;n.obj.rotation.y=n.sy;
    let s=n.hp<n.maxHp?9:0;const see=(q,c,cr)=>{const dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);if(d>SEE*(cr>.5?.5:1))return;
      const f=(dx*Math.sin(n.sy)+dz*Math.cos(n.sy))/(d||1);if(d<2||(f>.5&&!segBlocked(n.eye.set(p.x,p.y+1.6,p.z),c)))s=Math.max(s,(d<5?1.6:d<11?.65:.33)*(cr>.5?.6:1));};
    if(player.alive)see(player.pos,chest,player.crouchT);for(const r of MP.remotes.values())if(r.alive)see(r.pos,r.chest,r.crouch);
    n.al=clamp((n.al||0)+(s?s*dt:-dt*.3),0,1);if(n.al>=1)up=n;}
  if(!up)return;const q=up.obj.position; // the ones around him wake up too
  for(const n of npcs)if(n.sl&&(n===up||Math.hypot(n.obj.position.x-q.x,n.obj.position.z-q.z)<26)){wake(n);n.goal=null;n.fireT=rand(.4,1.4);}
  if(CP.quiet){CP.quiet=false;banner('ALLARME','Ti hanno scoperto',2.4);radio('Vega','Ti hanno visto! Addio sorpresa: spara e muoviti.');SND.beep(4);}
}

// ---- the kinds of objective. init(S): prepare; tick(S,dt): true when done; draw(S,o): what the players see. s = step definition
const mark=(o,id,kind,x,y,z,label,pr,st)=>o.m.push([id,kind,r2(x),r2(y),r2(z),label||'',r2(pr||0),st||0]);
const ring3=(o,id,x,z,r,st,pr)=>o.r.push([id,r2(x),r2(z),r,st||0,r2(pr||0)]);
const spots=S=>{const l=S.s.at,n=Array.isArray(l)&&!Number.isFinite(l[0])?l:[l];S.pts=n.map(k=>{const p=place(k);return {x:p[0],z:p[1],yw:r2(Math.round(Math.atan2(-p[0],-p[1])/1.5708)*1.5708),pr:0,done:false,us:0,them:0};});S.g=[S.pts[0].x,S.pts[0].z];};
const bar=S=>{let a=0;for(const p of S.pts)a+=p.done?1:p.pr;return a/S.pts.length;};
const foesIn=(p,r)=>npcs.reduce((a,n)=>a+(n.alive&&n.team==='e'&&!n.K.still&&Math.hypot(n.obj.position.x-p.x,n.obj.position.z-p.z)<r?1:0),0);
function fill(S,dt,r,sec,contest,decay){ // proximity progress on every spot that is still open
  for(const p of S.pts){if(p.done)continue;p.us=playersIn(p.x,p.z,r);p.them=contest?foesIn(p,r):0;
    if(p.us&&!p.them)p.pr+=dt*(1+.35*(p.us-1))/sec;else if(!p.us)p.pr=Math.max(0,p.pr-dt*decay/sec);
    if(p.pr>=1){p.pr=1;p.done=true;SND.pickup();awardAll('obj',60,S.s.t.length<26?S.s.t:'Obiettivo raggiunto');if(S.s.k==='plant')p.fuse=S.s.fuse;}}
  const o=S.pts.find(p=>!p.done);if(o)S.g=[o.x,o.z];return !o;}
const tag=(S,i)=>S.pts.length>1?String.fromCharCode(65+i):'';
const drawFill=(kind,r,prop)=>(S,o)=>{S.pts.forEach((p,i)=>{if(prop)o.o.push([prop+i,prop,r2(p.x),r2(p.z),p.yw,p.done?2:p.us?1:0,r2(p.pr)]);if(p.done)return;const st=p.us?(p.them?3:1):p.them?2:0;ring3(o,'z'+i,p.x,p.z,r(S),st,p.pr);mark(o,'z'+i,kind,p.x,2.5,p.z,tag(S,i),p.pr,st);});o.p=r2(bar(S));};
const allOut=S=>S.u.every(u=>!u.alive);
const drawUnits=(S,o,nm)=>{const l=S.u.filter(u=>u.alive);l.forEach((u,i)=>{if(i<6)mark(o,'u'+(u.id||i)+(u.D?'d':''),'kill',u.obj.position.x,u.obj.position.y+(u.D?1.6:2.5),u.obj.position.z,nm,u.hp/u.maxHp,2);});o.p=r2(1-l.length/Math.max(1,S.u.length));};
const structure=(p,team,hp,o)=>{const u=spawnSoldier('antenna',{team,x:p[0],z:p[1],hpK:hp/1000/(team==='a'?1.6:dm().hp),hold:true,name:o});return u;};
const slack=()=>({easy:1.3,hard:.9})[game.diff]||1; // countdowns: longer when it is easy
const routeLeft=(u,S)=>{const p=u.obj.position;let l=mnLen(p.x,p.z,...S.w[S.wi]);for(let i=S.wi+1;i<S.w.length;i++)l+=Math.hypot(S.w[i][0]-S.w[i-1][0],S.w[i][1]-S.w[i-1][1]);return Math.max(0,l);};
const pathLen=w=>w.reduce((a,p,i)=>a+(i?Math.hypot(p[0]-w[i-1][0],p[1]-w[i-1][1]):0),0);
const OBJ={
  // bombs, each with its own countdown (cd): stand next to one to disarm it (sec). One goes off: the step starts again
  defuse:{init(S){spots(S);S.pts.forEach((p,i)=>{p.c=S.s.cd[i]*slack();});},
    tick(S,dt){const all=fill(S,dt,3,S.s.sec,false,.25);
      for(const p of S.pts)if(!p.done&&(p.c-=dt)<=0){explode(new V3(p.x,.8,p.z),9,90,null,0);return stepFail('Una bomba è esplosa');}return all;},
    draw(S,o){let c=1e9;S.pts.forEach((p,i)=>{o.o.push(['b'+i,'bomba',r2(p.x),r2(p.z),p.yw,p.done?2:p.us?1:0,Math.ceil(p.c)]);if(p.done)return;c=Math.min(c,p.c);ring3(o,'z'+i,p.x,p.z,3,p.us?1:2,p.pr);mark(o,'z'+i,'bomb',p.x,2.5,p.z,fmtT(p.c),p.pr,p.us?1:p.c<30?2:0);});o.p=r2(bar(S));if(c<1e9)o.s='Prossima esplosione '+fmtT(c);}},
  // prisoners: get close with no guard around, then each one follows the nearest player to the shelter (to). who: kind of unit, nm: names
  rescue:{init(S){spots(S);S.saf=place(S.s.to);S.hs=[];S.ft=0;},
    tick(S,dt){
      for(const p of S.pts){if(p.done)continue;p.us=playersIn(p.x,p.z,2.8);p.them=p.us?foesIn(p,8):0;p.pr=p.us&&!p.them?p.pr+dt/2.5:Math.max(0,p.pr-dt);
        if(p.pr>=1){p.done=true;const i=S.pts.indexOf(p),h=spawnSoldier(S.s.who||'civile',{team:'a',x:p.x,z:p.z,name:S.s.nm[i]});h.pt=p;S.hs.push(h);SND.pickup();awardAll('obj',60,'Prigioniero liberato');}}
      const go=(S.ft-=dt)<=0;if(go)S.ft=.4;
      for(const h of S.hs.slice()){const q=h.obj.position;if(!h.alive)return stepFail('Hanno colpito '+h.name);
        h.hp=Math.min(h.maxHp,h.hp+dt*7);CP.vipMin=Math.min(CP.vipMin,h.hp/h.maxHp);
        const ds=Math.hypot(q.x-S.saf[0],q.z-S.saf[1]);if(ds<3.4){h.pt.safe=true;S.hs.splice(S.hs.indexOf(h),1);removeSoldier(h);awardAll('obj',60,h.name+' è al sicuro');continue;}
        if(go){const n=nearAny(q.x,q.z),i=S.hs.indexOf(h);h.go=n.d<14;h.goal=ds<12?S.saf:[n.p.x+Math.cos(i*2.1)*1.3,n.p.z+Math.sin(i*2.1)*1.3];}}
      return S.pts.every(p=>p.safe);},
    draw(S,o){const lost=S.hs.find(h=>!h.go),near=S.pts.find(p=>!p.done&&p.us&&p.them);
      S.pts.forEach((p,i)=>{if(p.done)return;o.o.push(['h'+i,'ost',r2(p.x),r2(p.z),p.yw+.6,S.s.who==='tecnico'?1:0,0]);ring3(o,'z'+i,p.x,p.z,2.8,p.us?(p.them?3:1):0,p.pr);mark(o,'z'+i,'item',p.x,2.3,p.z,S.s.nm[i],p.pr,0);});
      S.hs.forEach((h,i)=>{const p=h.obj.position;mark(o,'f'+i,'go',p.x,p.y+2.3,p.z,h.name,h.hp/h.maxHp,1);});
      if(S.hs.length){ring3(o,'sf',S.saf[0],S.saf[1],3.4,1,0);mark(o,'sf','exit',S.saf[0],2.6,S.saf[1],'Rifugio',0,1);}
      const k=S.pts.filter(p=>p.safe).length;o.p=r2(k/S.pts.length);o.s='Al sicuro '+k+' di '+S.pts.length+(near?'  ·  Elimina le guardie vicine':lost?'  ·  Torna a prendere '+lost.name:'');}},
  // somebody runs along `way` and stops now and then to breathe (stop seconds) and shoot: bring him down before the last point
  chase:{init(S){S.w=S.s.way.map(place);S.wi=1;S.wt=0;S.g=S.w[0];const u=S.b=foe('fuggitivo',{x:S.w[0][0],z:S.w[0][1],hpK:(S.s.hpK||1)*(1+.6*(players()-1)),name:S.s.name});u.mk=u.boss=1;S.u=[u];S.L=Math.max(1,routeLeft(u,S));banner(S.s.name.toUpperCase(),S.s.t,3);},
    tick(S,dt){const u=S.b,p=u.obj.position;if(!u.alive)return true;S.wt=Math.max(0,S.wt-dt);
      if(S.wt<(S.s.stop||4)-1.2&&nearAny(p.x,p.z).d<7)S.wt=0; // caught up with: off again
      if(Math.hypot(p.x-S.w[S.wi][0],p.z-S.w[S.wi][1])<1.2){if(++S.wi>=S.w.length){removeSoldier(u);return stepFail(S.s.name+' ci è sfuggito');}S.wt=S.s.stop||4;}
      u.run=S.wt<=0;u.goal=u.run?S.w[S.wi]:null;return false;},
    draw(S,o){const u=S.b,e=S.w[S.w.length-1];o.boss=[S.s.name,r2(Math.max(0,u.hp/u.maxHp))];if(!u.alive)return;const p=u.obj.position,l=S.wi<S.w.length?routeLeft(u,S):0;
      mark(o,'bo','kill',p.x,p.y+2.5,p.z,'',0,2);mark(o,'ex','exit',e[0],2.6,e[1],'Via di fuga',0,2);o.p=r2(clamp(l/S.L,0,1));o.s='Gli mancano '+Math.round(l)+' m alla fuga';}},
  // the van goes along `way` only with somebody near and nobody in front; destroyed: the step starts again from the last point it reached
  convoy:{init(S){S.w=S.s.way.map(place);S.wi=1;this.put(S);S.L=Math.max(1,pathLen(S.w));},
    put(S){const a=S.w[S.wi-1],b=S.w[S.wi];S.b=spawnSoldier('mezzo',{team:'a',x:a[0],z:a[1],hpK:(S.s.hp||2600)/2600*(1+.2*(players()-1))/Math.max(.8,dm().dmg),name:S.s.name});S.b.yaw=S.b.obj.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);},
    tick(S){const u=S.b,p=u.obj.position;if(!u.alive)return stepFail(S.s.name+' distrutto');CP.vipMin=Math.min(CP.vipMin,u.hp/u.maxHp);
      const sn=Math.sin(u.yaw),cs=Math.cos(u.yaw),ahead=(q,w,l)=>{const x=q.x-p.x,z=q.z-p.z,f=x*sn+z*cs;return f>0&&f<l&&Math.abs(x*cs-z*sn)<w;};
      S.why=!playersIn(p.x,p.z,15)?1:npcs.some(n=>n.alive&&n.team==='e'&&ahead(n.obj.position,5,11)&&!segBlocked(n.eye.set(p.x,1.6,p.z),_cv.set(n.obj.position.x,1.4,n.obj.position.z)))?2:(player.alive&&ahead(player.pos,1.3,4.2))||[...MP.remotes.values()].some(r=>r.alive&&ahead(r.pos,1.3,4.2))?3:0;
      u.go=!S.why;u.goal=S.g=S.w[S.wi];if(Math.hypot(p.x-S.g[0],p.z-S.g[1])<2.4)S.wi++;return S.wi>=S.w.length;},
    done(S){removeSoldier(S.b);},
    draw(S,o){const u=S.b,p=u.obj.position,e=S.w[S.w.length-1],h=Math.max(0,u.hp/u.maxHp);ring3(o,'cv',p.x,p.z,4,S.why?2:1,0);mark(o,'cv','hold',p.x,3.6,p.z,S.s.name,h,h<.35?2:1);mark(o,'z0','go',e[0],2.5,e[1],'');
      o.p=r2(clamp(1-(S.wi<S.w.length?routeLeft(u,S):0)/S.L,0,1));o.s=S.s.name+' '+Math.ceil(h*100)+'%'+['','  ·  Fermo: stagli vicino','  ·  Fermo: nemici sulla strada','  ·  Fermo: togliti da davanti'][S.why||0];}},
  reach:{init(S){spots(S);S.r=S.s.r||5;},tick:S=>playersIn(S.pts[0].x,S.pts[0].z,S.r)>0,draw(S,o){const p=S.pts[0];ring3(o,'z0',p.x,p.z,S.r,0,0);mark(o,'z0','go',p.x,2.5,p.z,'');}},
  exit:{init(S){spots(S);S.r=5;S.n=0;},tick(S,dt){const p=S.pts[0],k=playersIn(p.x,p.z,S.r);S.n=k&&k*2>=nPl()?S.n+dt:Math.max(0,S.n-dt);return S.n>=2.5;}, // half of the living squad is enough
    draw(S,o){const p=S.pts[0];ring3(o,'z0',p.x,p.z,S.r,1,S.n/2.5);mark(o,'z0','exit',p.x,2.6,p.z,'Estrazione',S.n/2.5,1);o.o.push(['ex','flare',r2(p.x),r2(p.z),0,0,0]);}},
  hold:{init:spots,tick:(S,dt)=>fill(S,dt,S.s.r||6,S.s.sec,true,.35),draw:drawFill('hold',S=>S.s.r||6)},
  hack:{init:spots,tick:(S,dt)=>fill(S,dt,3.4,S.s.sec,false,.3),draw:drawFill('hack',()=>3.4,'con')},
  plant:{init:spots,tick(S,dt){fill(S,dt,3,S.s.sec,false,.6);
      for(const p of S.pts)if(p.fuse>0){const a=Math.ceil(p.fuse);p.fuse-=dt;if(Math.ceil(p.fuse)!==a)SND.beep(6);if(p.fuse<=0){p.out=true;explode(new V3(p.x,.8,p.z),8.5,80,null,0);const q={x:p.x,z:p.z};after(.35,()=>explode(new V3(q.x+1.6,1.4,q.z-1.2),5,30,null,0));}}
      return S.pts.every(p=>p.out);},
    draw(S,o){S.pts.forEach((p,i)=>{if(p.out)return;o.o.push(['c'+i,'charge',r2(p.x),r2(p.z),p.yw,p.done?1:0,p.done?Math.ceil(p.fuse):r2(p.pr)]);
      if(p.done){ring3(o,'z'+i,p.x,p.z,8.5,4,1-p.fuse/S.s.fuse);mark(o,'z'+i,'bomb',p.x,2.5,p.z,'ALLONTANATI '+Math.ceil(p.fuse)+'s',1-p.fuse/S.s.fuse,2);}
      else{ring3(o,'z'+i,p.x,p.z,3,p.us?1:0,p.pr);mark(o,'z'+i,'bomb',p.x,2.5,p.z,tag(S,i),p.pr);}});o.p=r2(bar(S));}},
  collect:{init(S){spots(S);S.got=0;},tick(S){for(const p of S.pts)if(!p.done&&playersIn(p.x,p.z,1.9)){p.done=true;S.got++;SND.pickup();awardAll('obj',60,'Recuperato '+S.got+'/'+S.pts.length);}return S.got>=(S.s.n||S.pts.length);},
    draw(S,o){S.pts.forEach((p,i)=>{if(p.done)return;o.o.push(['i'+i,'case',r2(p.x),r2(p.z),0,0,0]);mark(o,'i'+i,'item',p.x,1.9,p.z,'');});o.p=r2(S.got/S.pts.length);o.s=S.got+' di '+S.pts.length+' recuperati';}},
  hunt:{init(){},tick:allOut,draw(S,o){drawUnits(S,o,S.s.nm);}},
  clear:{init:spots,tick:allOut,draw(S,o){const l=S.u.filter(u=>u.alive).length;if(l<4)drawUnits(S,o,'');else{const p=S.pts[0];mark(o,'z0','kill',p.x,2.5,p.z,'',0,2);o.p=r2(1-l/S.u.length);}o.s='Nemici rimasti '+l;}},
  kill:{init(S){S.k=0;},tick:S=>S.k>=scl(S.s.n),draw(S,o){const n=scl(S.s.n);o.p=r2(Math.min(1,S.k/n));o.s='Eliminati '+Math.min(S.k,n)+' di '+n;npcs.concat(drones).filter(n=>n.alive&&n.team!=='a').sort((a,b)=>nearAny(a.obj.position.x,a.obj.position.z).d-nearAny(b.obj.position.x,b.obj.position.z).d).slice(0,3).forEach((u,i)=>mark(o,'k'+i,'kill',u.obj.position.x,u.obj.position.y+(u.D?1.4:2.4),u.obj.position.z,'',0,2));}},
  destroy:{init(S){spots(S);S.u=S.pts.map(p=>structure([p.x,p.z],'e',S.s.hp,S.s.nm||'Disturbatore'));S.u.forEach((u,i)=>{u.mk=1;S.pts[i].u=u;});},tick:allOut,draw(S,o){S.u.forEach((u,i)=>{if(u.alive)mark(o,'j'+i,'bomb',S.pts[i].x,4.6,S.pts[i].z,S.s.nm||'',u.hp/u.maxHp,2);});o.p=r2(1-S.u.filter(u=>u.alive).length/S.u.length);o.s=S.u.filter(u=>!u.alive).length+' di '+S.u.length+' distrutti';}},
  boss:{init(S){const p=place(S.s.at),far=clearOf(16),s=far(p[0],p[1])?p:mnSpot(p[0],p[1],4,14,far),u=S.b=foe(S.s.who,{x:s[0],z:s[1],hpK:(S.s.hpK||1)*(1+.6*(players()-1)),y:S.s.who==='falcone'?16:undefined,name:S.s.name});u.mk=u.boss=1;S.u=[u];S.g=s;banner(S.s.name.toUpperCase(),S.s.t,3);},tick:allOut,
    draw(S,o){const u=S.b;o.boss=[S.s.name,r2(Math.max(0,u.hp/u.maxHp))];if(u.alive)mark(o,'bo','kill',u.obj.position.x,u.obj.position.y+(u.D?u.r+1.4:(u.K.h||1.8)+1.2),u.obj.position.z,'',0,2);}},
  protect:{init(S){spots(S);S.b=structure(S.g,'a',S.s.hp*(1+.2*(players()-1))/Math.max(.8,dm().dmg),S.s.name);S.c=S.s.sec;},tick(S,dt){if(!S.b.alive)return stepFail(S.s.name+' distrutto');S.c-=dt;return S.c<=0;},done(S){if(S.b.alive)removeSoldier(S.b);},
    draw(S,o){const p=S.pts[0],h=S.b.hp/S.b.maxHp;o.p=r2(1-S.c/S.s.sec);o.s=S.s.name+' '+Math.ceil(h*100)+'%  ·  '+fmtT(S.c);mark(o,'z0','hold',p.x,4.6,p.z,S.s.name,h,h>.35?1:2);}},
  survive:{init(S){spots(S);S.c=S.s.sec;},tick(S,dt){S.c-=dt;return S.c<=0;},draw(S,o){const p=S.pts[0];o.p=r2(1-S.c/S.s.sec);o.s='Resisti '+fmtT(S.c);ring3(o,'z0',p.x,p.z,7,0,1-S.c/S.s.sec);mark(o,'z0','hold',p.x,2.5,p.z,'',1-S.c/S.s.sec);}},
  escort:{init(S){const p=place(S.s.to);S.pts=[{x:p[0],z:p[1],pr:0}];S.g=p;const v=CP.vip.obj.position;S.d0=Math.max(1,mnLen(v.x,v.z,p[0],p[1]));},
    tick(S){const v=CP.vip,p=v.obj.position,q=S.pts[0];v.goal=S.g;v.go=nearAny(p.x,p.z).d<13;return Math.hypot(p.x-q.x,p.z-q.z)<3&&playersIn(p.x,p.z,14)>0;},
    draw(S,o){const v=CP.vip,p=v.obj.position,q=S.pts[0];mark(o,'z0','go',q.x,2.5,q.z,'');ring3(o,'z0',q.x,q.z,3.5,0,0);o.p=r2(clamp(1-mnLen(p.x,p.z,q.x,q.z)/S.d0,0,1));o.s=v.go?'':'Torna dalla dottoressa: da sola non si muove';}},
};
function vipTick(dt){const v=CP.vip;if(!v)return true;if(v.alive)v.hp=Math.min(v.maxHp,v.hp+dt*7);if(!v.alive)return stepFail('La dottoressa è stata colpita');CP.vipMin=Math.min(CP.vipMin,v.hp/v.maxHp);if(CP.S.s.k!=='escort'){v.go=true;v.goal=CP.S.g||null;}return true;}
function vipSpawn(p){CP.vip=spawnSoldier('vip',{team:'a',x:p[0],z:p[1],name:'Dott.ssa Sarti'});CP.vip.goal=null;}
function alliesTick(S){ // squad bots of the step: they stay around the nearest player and are replaced at the checkpoints
  if(time<(S.at||0))return;S.at=time+1.2;for(const n of CP.allies)if(n.alive){const q=nearAny(n.obj.position.x,n.obj.position.z);if(q.d>1e2&&!nPl())continue;if(!n.goal||Math.hypot(n.goal[0]-q.p.x,n.goal[1]-q.p.z)>6){n.goal=mnSpot(q.p.x,q.p.z,2,6);n.gr=5;}}}
function alliesFill(k){CP.allies=CP.allies.filter(n=>n.alive);const w=Math.max(0,k-(players()-1)),a=nearAny(...MAP.spawn[0]).p;while(CP.allies.length<w){const s=mnSpot(a.x,a.z,2,6),n=spawnSoldier(ET.assalto&&CP.allies.length%2?'assalto':'fante',{team:'a',x:s[0],z:s[1],hpK:2,name:NOMI.find(q=>!CP.allies.some(x=>x.name===q))});CP.allies.push(n);}}

const _cv=new V3();
function squadBack(){const [x,z]=CP.cp;toCheck(x,z);mpEv(['tc',r2(x),r2(z)]);} // the target starts running again from the beginning: so does the squad
function toCheck(x,z){if(!player.alive)return;const s=mnSpot(x,z,0,3);player.pos.set(s[0],0,s[1]);player.vel.set(0,0,0);player.vault=null;}
NETA.tc=(x,z)=>{if(Number.isFinite(x)&&Number.isFinite(z))toCheck(x,z);};
function stepStart(i,again){
  const q0=CP.S,s=CP.m.steps[i],q=nearAny(...MAP.spawn[0]).p,S=CP.S={s,i,t:0,u:[],pts:[],fl:s.flow?s.k==='kill'?99:Math.ceil(Math.min(12,s.flow.tot)*.55*(1+.3*(players()-1))):0,fc:2.5,say:again?[]:(s.say||[]).map(x=>x.slice()),g:null,shT:4,blT:2};CP.i=i;
  if(!again){CP.cp=i?mnNear(q.x,q.z):MAP.spawn[0].slice();const v=CP.vip&&CP.vip.obj.position;CP.vp=v?[v.x,v.z]:null;}
  else{CP.old=q0; // checkpoint: the field is cleared and the step begins again
    for(const n of npcs.slice())if(!n.alive||n.team!=='a'||n.K.still)removeSoldier(n);drones.slice().forEach(removeDrone);for(const b of bolts){b.on=false;b.m.visible=false;}
    if(CP.vip){removeSoldier(CP.vip);CP.vip=null;if(CP.vp)vipSpawn(CP.vp);}restoreBunkers();restoreBreakables();waveBonus();mpEv(['wd']);}
  game.ob.sp=CP.cp.map(r2);
  if(s.vip&&!CP.vip){vipSpawn(place('vip'));CP.vp=place('vip');}
  if(s.allies)alliesFill(s.allies);else{CP.allies.forEach(n=>{if(n.alive)removeSoldier(n);});CP.allies=[];}
  const old=again===2?CP.old:null;OBJ[s.k].init(S);
  if(again){const q=CP.old; // what was already saved, driven or hit stays so
    if(s.k==='rescue')S.pts.forEach((p,j)=>{p.done=p.safe=!!q.pts[j].safe;});
    else if(s.k==='convoy'&&q.wi>1){S.wi=Math.min(q.wi,S.w.length-1);removeSoldier(S.b);OBJ.convoy.put(S);}
    else if(s.k==='chase'){S.b.hp=clamp(Math.max(0,q.b.hp)+S.b.maxHp*.35,1,S.b.maxHp);if(again!==2)squadBack();}}
  if(old){ // fallen, not failed: the zones keep their progress and the boss its wounds
    if(s.k==='hold'||s.k==='hack'||s.k==='defuse')S.pts.forEach((p,j)=>{p.pr=old.pts[j].pr;p.done=old.pts[j].done;});
    else if(s.k==='boss'&&old.b)S.b.hp=Math.min(S.b.maxHp,Math.max(0,old.b.hp)+S.b.maxHp*.1);
    else if(s.k==='survive')S.c=old.c;}
  (s.foes||[]).forEach(g=>groupSpawn(S,g));
  if(again)banner('PUNTO DI CONTROLLO',s.t,2.6);else if(s.k!=='boss')banner(i?'NUOVO OBIETTIVO':CP.m.name.toUpperCase(),s.t,3.2);
}
function stepDone(){
  const S=CP.S,s=S.s;if(OBJ[s.k].done)OBJ[s.k].done(S);
  if(s.end)radio(s.end[0],s.end[1]);game.score+=250;awardAll('obj',150,'Obiettivo completato');
  if(CP.i+1>=CP.m.steps.length){missionEnd();return;}
  waveBonus();mpEv(['wd']);if(CP.i%2===1)supplyDrop();
  for(const n of npcs.slice())if(n.alive&&n.team==='e'&&nearAny(n.obj.position.x,n.obj.position.z).d>32)removeSoldier(n); // stragglers out of the fight
  for(const n of npcs)if(n.sl)wake(n);
  stepStart(CP.i+1);
}
function useReserve(){CP.used++;if(CP.used<=resMax()){if(CP.used===resMax())radio('Vega','Era l’ultima riserva. La prossima caduta chiude la missione.');return true;}
  endMatch({win:false,mission:CP.m.id,stars:0,h3:CP.m.name,h1:'MISSIONE FALLITA',w:0,k:game.kills,s:game.score,html:'Riserve esaurite al passo <b>'+(CP.i+1)+'</b> di '+CP.m.steps.length+'<br>Nemici abbattuti: <b>'+game.kills+'</b> &nbsp;·&nbsp; Punteggio: <b>'+game.score+'</b>'});return false;}
function stepFail(why){if(CP.wait)return false;if(useReserve()){feed(why);radio('Vega',why+'. Ricominciamo da qui.');stepStart(CP.i,true);}return false;}
function bonusState(end){const b=CP.m.bonus; // 0 still possible, 1 done, 2 lost
  if(b.k==='quiet')return !CP.quiet?2:CP.m.steps.some((s,i)=>s.quiet&&i>=CP.i)?0:1;if(b.k==='time')return CP.t>b.v?2:end?1:0;if(b.k==='intel')return IT.n>=b.v?1:end?2:0;
  if(b.k==='vip')return CP.vipMin<b.v?2:end?1:0;if(b.k==='nodeath')return CP.used?2:end?1:0;return 0;}
function missionEnd(){const m=CP.m,bo=bonusState(true)===1,sv=CP.used<resMax()||!CP.used,stars=1+(sv?1:0)+(bo?1:0);
  endMatch({win:true,mission:m.id,stars,h3:m.name,h1:'MISSIONE COMPIUTA',w:0,k:game.kills,s:game.score,html:'<b style="color:#ffb866;font-size:30px;letter-spacing:6px">'+'★'.repeat(stars)+'<span style="opacity:.3">'+'★'.repeat(3-stars)+'</span></b><br>Tempo: <b>'+fmtT(CP.t)+'</b> &nbsp;·&nbsp; Riserve usate: <b>'+CP.used+'</b> &nbsp;·&nbsp; Nemici abbattuti: <b>'+game.kills+'</b><br>'+(bo?'★ ':'☆ ')+m.bonus.t});}
MODES.camp={name:'Campagna',desc:'Tre campagne contro Corvo Nero: infiltrazioni, salvataggi, bombe da disinnescare, inseguimenti, scorte e boss.',noFoes:true,noTime:true,
  mapFor:id=>missionOf(id).map,
  start(){const m=missionOf(game.mission);game.mission=m.id;campDiff(m.d||m.n);Object.assign(CP,{m,i:0,used:0,peak:players(),wait:false,t:0,obT:0,vip:null,vp:null,quiet:true,vipMin:1,allies:[],bs:0});RQ.length=0;intelReset();stepStart(0);},
  spawn(initial){return initial?null:game.ob.sp;},
  onKill(by,u){const S=CP.S;if(S&&u.team!=='a'&&!(u.K&&u.K.still))S.k=(S.k||0)+1;},
  onDeath(){if(!useReserve())return;if(!nPl())CP.wait=true;}, // nobody standing: back to the checkpoint as soon as someone re-enters
  tick(dt){
    CP.t+=dt;CP.peak=Math.max(CP.peak,players());const S=CP.S;S.t+=dt;
    if(CP.wait){if(nPl()){CP.wait=false;stepStart(CP.i,2);}return;}
    for(let i=S.say.length-1;i>=0;i--)if(S.t>=S.say[i][0]){radio(S.say[i][1],S.say[i][2]);S.say.splice(i,1);}
    intelTick();sleepTick(dt);flowTick(S,dt);goalAssist(dt);if(CP.allies.length)alliesTick(S);
    if(S.s.shell)shellTick(S,dt);if(S.s.blast)blastTick(S,dt);
    vipTick(dt);if(CP.S!==S||game.over)return;
    const done=OBJ[S.s.k].tick(S,dt);if(CP.S!==S||game.over)return;
    if(S.s.lim&&S.t>S.s.lim&&!done){stepFail('Tempo scaduto');return;}
    if(done){stepDone();if(game.over)return;CP.obT=0;}
    CP.obT-=dt;if(CP.obT<=0){CP.obT=.1;this.show();}
  },
  show(){const o=game.ob,S=CP.S,s=S.s;Object.assign(o,{t:s.t,s:'',p:-1,boss:null,m:[],r:[],o:intelProps(),lv:Math.max(0,resMax()-CP.used),sd:[CP.m.bonus.t,bonusState(false)]});
    OBJ[s.k].draw(S,o);if(s.lim)o.s=(o.s?o.s+'  ·  ':'')+'Tempo '+fmtT(s.lim-S.t);
    o.s=(o.s?o.s+'  ·  ':'')+'Riserve '+o.lv;if(o.sd[1]!==CP.bs){CP.bs=o.sd[1];if(CP.bs===1)awardAll('obj',200,'Facoltativo riuscito');else if(CP.bs===2)radio('Vega','Obiettivo facoltativo perso. Pazienza, conta la missione.');}
    if(s.park)o.o.push(['pk','van',s.park[0],s.park[1],s.park[2]||0,0,0]);
    if(s.cage){const p=place('vip');o.o.push(['cage','cage',r2(p[0]),r2(p[1]),0,0,0]);}
    const v=CP.vip;if(v&&v.alive){const p=v.obj.position;mark(o,'vip','go',p.x,p.y+2.3,p.z,'Sarti',v.hp/v.maxHp,1);}
    if(S.sh)S.sh.forEach((h,i)=>ring3(o,'h'+i,h.x,h.z,4.5,4,1-h.t/2.2));},
};
function shellTick(S,dt){ // bombardment: a red circle, two seconds, a blast
  S.sh=S.sh||[];S.shT-=dt;if(S.shT<=0){S.shT=S.s.shell*rand(.75,1.3);const l=[player.alive&&player.pos,...[...MP.remotes.values()].filter(r=>r.alive).map(r=>r.pos)].filter(Boolean);
    if(l.length){const q=l[(Math.random()*l.length)|0];S.sh.push({x:clamp(q.x+rand(-5,5),-MAP.lim,MAP.lim),z:clamp(q.z+rand(-5,5),-MAP.lim,MAP.lim),t:2.2});}}
  for(const h of S.sh.slice()){h.t-=dt;if(h.t<=0){S.sh.splice(S.sh.indexOf(h),1);explode(new V3(h.x,.6,h.z),4.5,34*dm().dmg,null,0);}}}
function blastTick(S,dt){S.blT-=dt;if(S.blT>0)return;S.blT=rand(1.6,3.4);const l=nearAny(0,0).p,s=mnSpot(l.x,l.z,11,24,clearOf(9));explode(new V3(s[0],.8,s[1]),6,30,null,0);}
