/* ================================================================== SOLDIERS: look and animation */
// Corvo Nero (enemies): dark kit, red visor and markings. Presidio (allies): lighter blue-grey and tan, orange panels, cyan visor. The cloth changes with the map.
const PAL_E={deposito:{uni:0x4d504a,vest:0x212327,helm:0x282b2f,pack:0x30322c},citta:{uni:0x66635f,vest:0x2a2e36,helm:0x343a44,pack:0x383e48},artico:{uni:0xa9b0b6,vest:0x1c1f24,helm:0x30353b,pack:0x3a3f45},deserto:{uni:0x6b5a42,vest:0x1f1c19,helm:0x2b2621,pack:0x3a3126},strade:{uni:0x545c67,vest:0x1c1f25,helm:0x282c33,pack:0x31353d}};
const PAL_A={deposito:{uni:0x5d6b78,vest:0x7d6444,helm:0x4a5661,pack:0x57503f},citta:{uni:0x9c9a90,vest:0xa0845e,helm:0x71859a,pack:0x7a725e},artico:{uni:0xc3c9cc,vest:0x86704f,helm:0x8a959d,pack:0x6d6552},deserto:{uni:0x9a8f78,vest:0x5b5340,helm:0x7a7263,pack:0x55503f},strade:{uni:0x7a8a9a,vest:0x6b573b,helm:0x566a7d,pack:0x4a4a40}};
for(const k in PAL_E)Object.assign(PAL_E[k],{acc:0xa81810,glow:0xff0e05,strap:0x0e0f11,boot:0x101113,glove:0x121315,mask:0x1b1c1f,palm:0x2c2d2f,skin:0xa87458});
for(const k in PAL_A)Object.assign(PAL_A[k],{acc:0xe8761c,glow:0x28b8ff,strap:0x2a2822,boot:0x2b2620,glove:0x2a2b2c,mask:0x2f3439,palm:0x6d604a,skin:0xb98262});
const palOf=team=>{const P=team==='a'?PAL_A:PAL_E;return P[MAP&&MAP.id]||P.deposito;};
const HIP=.94,TH=.43,SHN=.41; // hip height, thigh, shin (metres)
const SBON=[['hip',-1,0,HIP,0],['chest',0,0,.1,0],['head',1,0,.425,.012],['uaR',1,-.195,.365,0],['faR',3,0,-.28,0],['uaL',1,.195,.365,0],['faL',5,0,-.28,0],['gun',1,-.08,.33,.28],
  ['thR',0,-.095,-.02,0],['shR',8,0,-TH,0],['ftR',9,0,-SHN,0],['thL',0,.095,-.02,0],['shL',11,0,-TH,0],['ftL',12,0,-SHN,0],['ext',1,0,.2,-.2],['p1',1,0,0,0],['p2',1,0,0,0],['p3',0,0,0,0],['haR',4,0,-.25,0],['haL',6,0,-.25,0]];
// weapons in the space of the grip (barrel along +z). lh: support hand (the bottom of the fore-end), mz: muzzle
const GUNS={
  rifle:{lh:[0,.02,.27],mz:.66,f(a,P){a('gun',cb(.045,.085,.3,.012),0x17181b,SF.gun,0,.045,.06);a('gun',cb(.05,.066,.26,.016),0x232528,SF.hard,0,.055,.33);a('gun',cylZ(.011,.011,.2,8),0x0d0e10,SF.gun,0,.062,.54);a('gun',cylZ(.018,.016,.06,8),0x0d0e10,SF.gun,0,.062,.63);
    a('gun',cb(.034,.17,.06,.01),0x111214,SF.hard,0,-.06,.13,.22);a('gun',pad(.034,.11,.046,.01),0x111214,SF.rubber,0,-.03,0,-.3);a('gun',cb(.034,.05,.16,.012),0x17181b,SF.gun,0,.035,-.15);a('gun',cb(.042,.12,.05,.014),0x1b1c1f,SF.rubber,0,.01,-.25);
    a('gun',cb(.04,.055,.11,.014),0x0d0e10,SF.hard,0,.122,.1);a('gun',cylZ(.017,.017,.006,10),P.glow,SF.glow,0,.125,.158);if(LD<2)for(let i=0;i<5;i++)a('gun',cb(.03,.006,.012,.002),0x0d0e10,SF.gun,0,.091,.22+i*.045);}},
  shotgun:{lh:[0,.0,.33],mz:.62,f(a,P){a('gun',cb(.055,.095,.26,.016),0x1a1b1e,SF.gun,0,.045,.05);a('gun',cylZ(.017,.017,.46,10),0x0f1012,SF.gun,0,.075,.4);a('gun',cylZ(.02,.02,.4,10),0x141517,SF.gun,0,.035,.36);a('gun',pad(.06,.17,.064,.02,{e:2.6}),0x2a2116,SF.rubber,0,.03,.36,1.57);
    a('gun',cylZ(.026,.026,.05,10),0x0d0e10,SF.gun,0,.075,.61);a('gun',pad(.034,.11,.046,.01),0x111214,SF.rubber,0,-.03,0,-.35);a('gun',cb(.04,.09,.2,.016,1,1),0x17181b,SF.rubber,0,.005,-.18,.16);if(LD<2)for(let i=0;i<4;i++)a('gun',cylZ(.011,.011,.055,8),0x9c1a12,SF.hard,.034,.055,-.02+i*.03,0,1.57);}},
  sniper:{lh:[0,.017,.31],mz:1.02,f(a,P){a('gun',cb(.05,.09,.38,.016),0x24251f,SF.hard,0,.045,.08);a('gun',cylZ(.014,.012,.66,8),0x0d0e10,SF.gun,0,.066,.62);a('gun',cb(.034,.036,.1,.01),0x0d0e10,SF.gun,0,.066,.98);a('gun',cb(.05,.056,.34,.016),0x2c2d26,SF.hard,0,.045,.4);
    a('gun',cylZ(.022,.022,.2,12),0x0b0c0d,SF.gun,0,.145,.1);a('gun',cylZ(.022,.032,.08,12),0x0b0c0d,SF.gun,0,.145,.24);a('gun',cylZ(.026,.026,.008,12),P.glow,SF.glow,0,.145,.282);a('gun',cb(.03,.04,.05,.006),0x0b0c0d,SF.gun,0,.11,.1);
    a('gun',cb(.034,.11,.075,.012),0x111214,SF.hard,0,-.04,.13);a('gun',pad(.034,.11,.046,.01),0x111214,SF.rubber,0,-.03,0,-.3);a('gun',cb(.044,.11,.26,.018),0x24251f,SF.hard,0,.0,-.2);for(const s of[-1,1])a('gun',cyl(.007,.007,.24,5),0x111214,SF.gun,s*.05,-.07,.56,.25,0,s*.35);
    if(LD<2)for(let i=0;i<5;i++)a('gun',leaf(.05,.09,.01,.01),i%2?P.uni:P.pack,SF.camo,(i%2?1:-1)*.027,.06,.27+i*.05,0,(i%2?1:-1)*1.4,.1);}},
  launcher:{lh:[0,.0,.29],mz:.56,f(a,P){a('gun',cb(.055,.08,.24,.014),0x1a1b1e,SF.gun,0,.04,.03);a('gun',cylZ(.075,.075,.13,lq(16,10,8)),0x2b2d2a,SF.armor,0,.03,.17);for(let i=0;i<6;i++)a('gun',cylZ(.018,.018,.012,8),0xb8861c,SF.hard,Math.cos(i*1.047)*.05,.03+Math.sin(i*1.047)*.05,.24);
    a('gun',cylZ(.034,.034,.28,12),0x111214,SF.gun,0,.07,.4);a('gun',cylZ(.04,.04,.05,12),0x0b0c0d,SF.gun,0,.07,.54);a('gun',pad(.05,.16,.05,.014,{e:2.8}),0x232528,SF.rubber,0,.02,.33,1.57);a('gun',pad(.034,.11,.046,.01),0x111214,SF.rubber,0,-.03,-.02,-.3);a('gun',cb(.04,.1,.18,.018),0x17181b,SF.rubber,0,.01,-.18);}},
  smg:{lh:[.02,-.03,.2],mz:.36,f(a,P){a('gun',cb(.045,.08,.24,.014),0x17181b,SF.gun,0,.04,.06);a('gun',cylZ(.013,.013,.14,8),0x0d0e10,SF.gun,0,.05,.27);a('gun',cylZ(.02,.02,.09,8),0x0d0e10,SF.gun,0,.05,.32);a('gun',cb(.032,.19,.042,.01),0x111214,SF.hard,0,-.08,.02,.08);a('gun',cb(.038,.05,.06,.012),0x0d0e10,SF.hard,0,.1,.06);}},
  minigun:{lh:[.05,.095,.17],mz:.86,f(a,P){a('gun',pad(.17,.36,.19,.05,{e:3}),0x202226,SF.armor,0,.02,.08,1.57);a('gun',cylZ(.075,.075,.1,lq(16,10,8)),0x3a3d42,SF.steel,0,.02,.29);a('gun',strap([[.05,.1,.05],[.05,.155,.08],[.05,.155,.24],[.05,.1,.27]],.03,.03,{loc:1}),0x141517,SF.gun);a('gun',pad(.12,.2,.024,.01),P.acc,SF.plate,0,.118,.06,1.57);}},
};
const KGUN={fante:'rifle',assalto:'shotgun',cecchino:'sniper',granatiere:'launcher',scudato:'smg',corazzato:'minigun'};
const JBON=SBON.concat([['p4',7,0,.02,.3],['p5',2,0,0,0]]); // spinning barrels, helmet that comes off
const HO=[0,1.465,.012],LT=[-1,1],STOR=surf(BODY.torso),SLEG=LT.map(s=>surf(BODY.leg,{mx:s})),SARM=LT.map(s=>surf(BODY.arm,{mx:s})),SHEAD=surf(HEAD,{o:HO});
const SBOOT=LT.map(s=>surf([[.05,.095,.212,0,.040,.043,.045],[.07,.095,.19,.001,.050,.054,.055],[.12,.095,.14,.004,.047,.055,.052],[.165,.095,.095,.010,.045,.062,.054],[.20,.095,.06,.013,.043,.066,.056]],{mx:s}));
const SFOOT=surf([[-.082,0,-.040,-.082,.026,.030,.036],[-.066,0,-.036,-.066,.038,.050,.044],[-.03,0,-.034,-.03,.042,.070,.044],[.03,0,-.036,.03,.043,.064,.042],[.075,0,-.040,.075,.046,.044,.038],[.12,0,-.044,.12,.048,.030,.034],[.16,0,-.046,.16,.044,.024,.032],[.19,0,-.048,.19,.031,.018,.028]],{ref:'y'}),
  SSOLE=surf([[0,0,-.087,.055,.045,.150,.142,2.6],[.007,0,-.080,.055,.0485,.156,.148,2.6],[.024,0,-.063,.055,.0480,.155,.148,2.6],[.032,0,-.055,.055,.0440,.148,.142,2.6]]);
// helmet: the rim runs high over the brow and low on the nape
const SHELM=surf([[.05,0,.05,-.010,.098,.114,.117],[.10,0,.10,-.010,.103,.121,.124],[.15,0,.15,-.010,.106,.125,.128],[.20,0,.20,-.010,.106,.125,.129],[.24,0,.24,-.010,.100,.118,.122],[.275,0,.275,-.010,.083,.099,.103],[.302,0,.302,-.010,.057,.069,.072],[.317,0,.317,-.010,.031,.038,.040],[.324,0,.324,-.010,.004,.004,.004]],{o:HO});
const rimY=a=>{const c=Math.cos(a);return c>0?lerp(.158,.206,smooth(0,.75,c)):lerp(.158,.092,smooth(.05,.75,-c));};
const helmet=(a,col,sf,o={})=>a('head',tube(o.S||SHELM,{rows:lq([[0,-.016],[0,-.002],[.03,.0022],[.09,.0015],[.12,0],[.32,0],[.52,0],[.7,0],[.83,0],[.93,0],[1,0]],[[0,-.01],[0,.001],[.3,0],[.55,0],[.8,0],[1,0]],[[0,0],[.35,0],[.7,0],[1,0]]),n:lq(26,14,9),sf:(v,an)=>lerp((o.rim||rimY)(an),.324,v),f:sf===SF.camo||sf===SF.cloth?(s,an)=>LD?0:.0011*Math.sin(an*7+s*40)*Math.sin(s*70+an*3):null}),col,sf);
function fillSoldier(kind,P,v,ally){return function*(a){
  const jug=kind==='corazzato',asl=kind==='assalto',snp=kind==='cecchino',gr=kind==='granatiere',shd=kind==='scudato',U=P.uni,V=P.vest,uni=SF.camo,near=LD<2,top=!LD,AR=ally?SF.plate:SF.armor,dk=0x15161a;
  const T=(s,an,w,h,t,col,sf,lift=0,o={},bone='chest')=>a(bone,slab(STOR.on(s,an,lift,o.rot||0),w,h,t,o),col,sf); // cushion on the torso: height, angle, width, height, thickness
  // ---- jacket and trousers: one skin each, bent by two bones at the joints
  a(wrTorso,tube(STOR,{ss:lq([.825,.842,.865,.90,.94,.985,1.03,1.065,1.12,1.20,1.28,1.34,1.38,1.41,1.44,1.475],[.825,.86,.91,.98,1.04,1.10,1.18,1.27,1.34,1.39,1.43,1.475],[.825,.90,1.04,1.2,1.34,1.41,1.475]),n:lq(20,12,8),c0:.03,f:fTor}),U,uni);
  a(wrTorso,tube(STOR,{rows:lq([[1.425,-.004],[1.436,.013],[1.482,.021],[1.486,.012]],[[1.425,-.003],[1.44,.014],[1.484,.02],[1.482,.008]],[[1.43,.0],[1.484,.02]]),n:lq(24,14,8),a0:.22,a1:6.063}),U,uni); // collar, open in front
  yield;
  for(const i of[0,1]){const s=LT[i],L=SLEG[i],A=SARM[i],B=SBOOT[i],t=s<0?'thR':'thL',k=s<0?'shR':'shL',f=s<0?'ftR':'ftL',u=s<0?'uaR':'uaL',fa=s<0?'faR':'faL',W=wrLeg(s);
    a(W,tube(L,{ss:SS.leg(),n:lq(16,9,6),seam:-1.57,f:fLeg(i*2.1)}),U,uni);
    if(near){a(t,slab(L.on(.24,1.57,.003),.125,.15,.018,{r:.014,dm:.25}),U,uni);a(t,slab(L.on(.175,1.57,.012),.13,.045,.012,{r:.01}),U,uni);} // cargo pocket and its flap
    // boots: leather shaft, laces, foot, sole
    a(W,tube(B,{m:lq(5,3,2),n:lq(14,8,6),seam:-1.57,f:(q,an)=>LD?0:.0022*fold(q,an,75,i)}),P.boot,SF.boot);
    a(f,tube(SFOOT,{m:lq(6,4,3),n:lq(12,8,6),c0:.012,c1:.016,seam:3.14159,loc:1}),P.boot,SF.boot);
    a(f,tube(SSOLE,{ss:lq([0,.007,.03],[0,.03],[0,.03]),n:lq(18,10,8),c0:0,loc:1,f:(q,an)=>-.006*gs(Math.cos(an),-.12,.35)*(LD?0:1)}),0x0c0c0d,SF.rubber);
    if(top){for(let j=0;j<4;j++)a(j<2?k:f,slab(B.on(.08+j*.032,0,.001,(j%2?1:-1)*.16),.05,.008,.006,{d:2}),P.strap,SF.web);}
    // knee pad: soft base, hard cap, two straps behind the knee
    a(W,slab(L.on(.47,0,.001),.125,.165,.018,{r:.04,dm:.3}),P.strap,SF.cloth);a(k,slab(L.on(.462,0,.012),.10,.12,.022,{r:.045,dm:.55,ed:.016,f:(x,y)=>top?-.004*gs(y,.012,.007)-.004*gs(y,-.022,.007):0}),V,SF.plate);
    if(near)for(const q of[.425,.525])a(W,band(L,q-.011,q+.011,.006,{a0:.7,a1:5.58,n:lq(10,5,4)}),P.strap,SF.web);
    yield;
    // sleeve with cuff, elbow pad, team band
    const Wa=wrArm(s);a(Wa,tube(A,{ss:SS.arm(),n:lq(14,8,6),seam:-1.57,f:fArm(i*1.7+.6)}),U,uni);
    a(fa,band(A,.572,.604,.004,{n:lq(14,9,6)}),U,uni);a(Wa,slab(A.on(.365,3.1416,.001),.085,.12,.02,{r:.036,dm:.5}),V,SF.plate);
    a(u,band(A,.205,.25,.0065,{n:lq(14,8,6),seam:-1.57}),P.acc,SF.cloth);if(near)a(u,slab(A.on(.16,1.57,.002),.07,.075,.004,{r:.012}),ally?P.acc:P.pack,SF.cloth);
    // glove cuff and hand
    a(fa,tube(surf([[0,s*.195,.905,.002,.034,.036],[.02,s*.195,.888,.002,.036,.038],[.04,s*.195,.868,.002,.031,.033],[.052,s*.195,.856,.002,.026,.028]]),{m:lq(3,2,2),n:lq(10,6,6),c1:.012}),P.glove,SF.rubber);
    mkHand(a,s<0?'haR':'haL',s<0?'grip':jug||shd?'fist':'fore',P.glove,SF.glove,P.palm);
    if(asl||shd||jug){a(u,slab(A.on(.14,1.35,.006),.19,.17,.022,{r:.06,dm:.8,tap:.86,ed:.02}),V,SF.plate);if(near)a(u,slab(A.on(.215,1.45,.012),.17,.05,.016,{r:.02,dm:.5}),V,SF.plate);} // shoulder guard
    if(asl){a(u,slab(A.on(.17,1.35,.042),.13,.024,.008,{r:.01}),P.acc,SF.plate);a(fa,slab(A.on(.48,2.6,.004),.09,.15,.016,{r:.03,dm:.5}),V,SF.plate);}
    if(jug||asl)a(k,slab(L.on(.635,0,.004),.115,.19,.02,{r:.04,dm:.5}),V,jug?AR:SF.plate);
    if(jug){const gv=y0=>(x,y)=>top?-.005*gs(y,y0,.007):0;a(t,slab(L.on(.24,.3,.006),.2,.25,.028,{r:.045,dm:.15,ed:.014,d:lq(5,3,2),f:gv(.05)}),V,AR);a(k,slab(L.on(.47,0,.02),.14,.14,.032,{r:.05,dm:.35,ed:.014}),V,AR);a(k,slab(L.on(.64,0,.012),.135,.2,.024,{r:.04,dm:.15,ed:.012,d:lq(5,3,2),f:gv(-.05)}),V,AR);a(fa,slab(A.on(.48,2.4,.004),.12,.17,.026,{r:.04,dm:.5}),V,AR);}
    yield;
  }
  if(!snp){const L=SLEG[0];a('thR',slab(L.on(.25,1.65,.004),.085,.17,.036,{r:.02,tap:1.12}),dk,SF.hard);a('thR',slab(L.on(.15,1.72,.02,-.12),.046,.075,.03,{r:.014}),0x0c0d0f,SF.rubber);if(near)for(const q of[.2,.31])a('thR',band(L,q-.012,q+.012,.006,{n:lq(16,9,6)}),P.strap,SF.web);} // holster with its straps
  // ---- belt
  a('hip',band(STOR,.985,1.03,.012,{n:lq(24,14,8)}),P.strap,SF.web);if(near)a('hip',slab(STOR.on(1.007,0,.011),.055,.036,.01,{r:.008}),0x3a3b3a,SF.steel);
  for(const [q,w,h,t] of near?[[1.75,.085,.13,.05],[-2.5,.095,.105,.05],[2.55,.1,.11,.055],[-1.1,.07,.09,.035]]:[[1.75,.085,.13,.05],[2.9,.2,.11,.05]]){T(.965,q,w,h,t,V,SF.cloth,.01,{r:.018},'hip');if(near)T(.965+h*.33,q,w*1.02,h*.34,.012,V,SF.cloth,.01+t*1.02,{r:.012},'hip');}
  yield;
  // ---- torso
  if(snp){ // ghillie: a ragged cape over the shoulders, strips on the hips and thighs
    a('chest',tube(STOR,{rows:lq([[1.02,.02],[1.10,.034],[1.20,.034],[1.30,.034],[1.37,.036],[1.405,.034],[1.435,.026],[1.46,.022]],[[1.03,.02],[1.2,.036],[1.36,.036],[1.42,.03],[1.46,.022]],[[1.05,.02],[1.36,.036],[1.45,.022]]),n:lq(26,16,9),f:(s,q)=>.007*Math.sin(q*9+s*30)*(LD?0:1)}),P.pack,SF.cloth);
    const o=[0,0,0],rag=(bone,S,s,q,h,w,l,c,k,b0)=>{S.at(s,q,h,o);const B=b0;a(bone,leaf(w,l,.022,.02*Math.sin(k*2.3)),c,SF.camo,o[0]-B[0],o[1]-B[1],o[2]-B[2],-.12-.2*Math.abs(Math.sin(k*1.7)),q*1,.25*Math.sin(k*3.1));},CC=[U,P.pack,V,new THREE.Color(U).multiplyScalar(.7)];
    const N=lq(20,10,7),R4=lq(6,4,4);for(let r=0;r<R4;r++)for(let i=0;i<N;i++){const k=r*31+i*7,q=(i+(r%2)*.5)/N*6.283;if(Math.abs(angDiff(q,0))<.34&&r<R4/2)continue;rag('chest',STOR,1.435-r*.38/R4+.012*Math.sin(k*2.1),q+.12*Math.sin(k*1.3),.034+(r?0:.01),lq(.046,.1,.15)*(1+.35*Math.sin(k*3.7)),.13+.06*Math.sin(k),CC[k%4],k,[0,1.04,0]);}
    for(let i=0;i<N;i++)rag('hip',STOR,1.0-.03*(i%3),i/N*6.283,.02,lq(.052,.11,.16),.17+.07*Math.sin(i*2.6),CC[(i*3)%4],i,[0,HIP,0]);
    if(near)LT.forEach((s,i)=>{for(let j=0;j<7;j++){const q=.5+j*.75;SLEG[i].at(.2+.07*(j%3),q,.004,o);a(s<0?'thR':'thL',leaf(.055,.13,.018,.012),CC[(j*3+i)%4],SF.camo,o[0]-s*.095,o[1]-.92,o[2],-.1,s*q,.2*Math.sin(j*2));}
      for(let j=0;j<6;j++){const q=.3+j*.55;SARM[i].at(.14+.05*(j%3),q,.004,o);a(s<0?'uaR':'uaL',leaf(.05,.12,.016,.01),CC[(j+i)%4],SF.camo,o[0]-s*.195,o[1]-1.405,o[2],-.1,s*q,.2*Math.sin(j*2));}});
  }else{ // plate carrier: panels with the plate showing under the cloth, side bands, shoulder straps, pouches
    a('chest',band(STOR,1.075,1.205,.02,{n:lq(26,14,8)}),V,SF.cloth);
    const bag=(x,y)=>top?.0016*Math.sin(x*60+y*20)*Math.sin(y*50):0;
    T(1.215,0,.33,.31,.038,V,SF.cloth,.004,{r:.05,tap:.72,ed:.02,f:bag});T(1.225,Math.PI,.34,.33,.036,V,SF.cloth,.004,{r:.05,tap:.76,ed:.02,f:bag});
    T(1.255,0,.235,.225,.012,V,SF.plate,.034,{r:.055,tap:.78,dm:.6});
    if(top){for(let j=0;j<4;j++)T(1.145+j*.05,Math.PI,.25,.021,.0045,P.strap,SF.web,.041,{r:.004});for(const j of[1.2,1.3])T(j,0,.2,.018,.0045,P.strap,SF.web,.05,{r:.004});}
    for(const s of LT){a('chest',strap([[s*.098,1.335,.138],[s*.105,1.385,.122],[s*.112,1.43,.068],[s*.114,1.442,.005],[s*.112,1.425,-.062],[s*.105,1.37,-.118],[s*.1,1.32,-.136]],.058,.02,{m:lq(9,5,4)}),V,SF.cloth);
      if(near)a('chest',slab(flat(s*.113,.4,.012,-1.5,0,s*-.25),.066,.10,.012,{r:.018}),P.pack,SF.cloth);}
    if(!jug)for(let i=-1;i<2;i++){const an=i*.62;T(1.105,an,.08,.115,.034,P.pack,SF.cloth,.03,{r:.012,ed:.014});if(near){T(1.165,an,.056,.05,.02,dk,SF.hard,.036,{r:.008});T(1.128,an,.083,.03,.005,P.strap,SF.web,.064,{r:.004});}} // magazines
    for(const s of LT)T(1.125,s*1.5,.085,.13,.034,V,SF.cloth,.018,{r:.016});
    T(1.305,-.45,.075,.095,.026,dk,SF.hard,.036,{r:.014});if(near)a('chest',strap([[-.075,1.35,.15],[-.082,1.42,.145],[-.090,1.47,.13],[-.098,1.52,.115]],.006,.006,{e:2,n:5,m:4}),0x0d0e10,SF.rubber); // radio
    if(near){T(1.30,.42,.085,.07,.018,P.pack,SF.cloth,.038,{r:.012});T(1.335,.42,.07,.02,.005,P.acc,SF.cloth,.052,{r:.004});}
  }
  yield;
  if((v&1)&&!jug&&!snp&&!gr){ // backpack and bedroll
    const K=sack(.31,.38,.17,1.06,-.175),k=(s,q,w,h,t,l,o)=>a('chest',slab(K.on(s,q,l),w,h,t,o),P.pack,SF.cloth);
    a('chest',tube(K,{m:lq(8,4,2),n:lq(18,10,7),c0:.02,c1:.03,seam:0,f:top?(s,q)=>.0035*fold(s,q,60,2):null}),P.pack,SF.cloth);
    a('chest',tube(K,{rows:lq([[1.335,-.004],[1.345,.012],[1.39,.016],[1.43,.016]],[[1.335,.002],[1.36,.015],[1.43,.015]],[[1.34,.01],[1.43,.012]]),n:lq(18,10,7),c1:.045,seam:0}),P.pack,SF.cloth); // lid
    k(1.155,Math.PI,.19,.17,.05,-.002,{r:.05,dm:.3});if(near)k(1.215,Math.PI,.19,.05,.012,.05,{r:.02});for(const s of LT){k(1.17,s*1.75,.10,.2,.045,-.004,{r:.035,dm:.4});if(near)a('chest',strap([1.44,1.37,1.3,1.22,1.12,1.07].map((y,i)=>K.at(y,s*2.62,i>2&&i<5?.055:i>4?.012:.02,[0,0,0])),.022,.006),P.strap,SF.web);}
    a('chest',pad(.11,.36,.105,.02,{e:2,n:lq(14,9,6),m:lq(6,2,0),f:top?(s,q)=>.0035*Math.sin(s*70+q)-.007*(gs(s,.1,.012)+gs(s,-.1,.012)):null}),U,uni,0,.475,-.225,0,0,1.5708);if(near)for(const s of LT)a('chest',cylZ(.0535,.0535,.02,lq(14,9,6)),P.strap,SF.web,s*.1,.475,-.225,0,1.5708);
  }else if(!jug&&!snp&&!gr){ // water bag and radio
    T(1.24,Math.PI,.19,.27,.045,P.pack,SF.cloth,.036,{r:.05,dm:.35,tap:.85});T(1.27,-2.45,.07,.17,.05,dk,SF.hard,.03,{r:.018});a('chest',strap([[-.125,1.35,-.17],[-.13,1.5,-.18],[-.132,1.68,-.2],[-.128,1.84,-.235]],.006,.006,{e:2,n:5,m:lq(6,4,2)}),0x0d0e10,SF.rubber);
    if(near)a('chest',strap([[.06,1.33,-.15],[.1,1.44,-.075],[.12,1.45,.02],[.115,1.38,.12],[.1,1.3,.165]],.014,.014,{e:2,n:6,m:lq(10,6,3)}),0x1b1d20,SF.rubber);
  }
  yield;
  // ---- head
  const bare=(v&2)&&!asl&&!jug&&!snp&&ally,HM=(s,an,w,h,t,col,sf,lift=0,o={})=>a('head',slab(SHEAD.on(s,an,lift),w,h,t,o),col,sf),HE=(s,an,w,h,t,col,sf,lift=0,o={})=>a('head',slab(SHELM.on(s,an,lift,o.rot||0),w,h,t,o),col,sf);
  if(bare){mkHead(a,P.skin,{S:SHEAD,beard:.55});a('chest',band(STOR,1.445,1.50,.012,{n:lq(16,10,6)}),P.mask,SF.cloth);}else balaclava(a,P.mask,SHEAD,jug?P.skin:0); // the juggernaut shows it when the helmet flies off
  yield;
  const lens=(S,y,lift,w=.158,h=.054)=>{const wy=(x,q)=>q<0?.013*gs(x,0,.02):0;const d=lq(6,4,2);a('head',slab(S.on(y,0,lift),w+.018,h+.018,.02,{r:.026,ed:.01,wy,d}),0x0c0d0f,SF.rubber);a('head',slab(S.on(y,0,lift+.016),w,h,.009,{r:.022,dm:.5,ed:.007,wy,d,tint:(x,q)=>{const k=.35+.5*smooth(.45,-.35,q/h)+.6*gs(q,-h*.42,h*.16)+.5*gs(Math.abs(x),w*.47,w*.06);return [k,k,k];}}),P.glow,SF.lens);};
  if(snp){ // hood with rags, face veil, one-eyed sight
    const hood=surf([[-.05,0,-.05,-.03,.125,.075,.125],[.02,0,.02,-.026,.108,.075,.122],[.09,0,.09,-.022,.106,.09,.128],[.16,0,.16,-.02,.108,.108,.132],[.23,0,.23,-.02,.102,.112,.126],[.28,0,.28,-.022,.076,.09,.096],[.305,0,.305,-.026,.04,.05,.055],[.315,0,.315,-.028,.004,.004,.004]],{o:HO}),op=(y,q)=>y<.225?.62*smooth(.24,.15,y)*smooth(-.06,.04,y):0;
    a('head',tube(hood,{ss:lq([-.05,-.02,.02,.06,.1,.14,.18,.21,.24,.265,.285,.303,.315],[-.05,.03,.1,.17,.23,.28,.315],[-.05,.1,.22,.315]),n:lq(26,16,9),f:(y,q)=>{const c=Math.abs(angDiff(q,0));return (LD?0:.004*Math.sin(q*8+y*50))-(c<.95?.055*smooth(.95,.7,c)*smooth(.25,.19,y):0);}}),P.pack,SF.cloth);
    const CC=[U,P.pack,V,U],o=[0,0,0],N=lq(15,8,5);for(let r=0;r<4;r++)for(let i=0;i<N;i++){const q=(i+r*.5+.25*Math.sin(i*4+r))/N*6.283;if(Math.abs(angDiff(q,0))<(r<2?.5:.9))continue;hood.at(.29-r*.072,q,.003,o);a('head',leaf(lq(.040,.075,.11),.10+.035*Math.sin(i*5+r),.02,.014*Math.sin(i*3)),CC[(i*3+r)%4],SF.camo,o[0],o[1]-HO[1],o[2]-HO[2],-.15,q,.25*Math.sin(i*2.7+r));}
    lens(SHEAD,.163,.004,.135,.034);a('head',cylZ(.021,.024,.045,lq(14,9,6)),0x0d0e10,SF.hard,-.033,.165,.112);a('head',ball(.017,10),P.glow,SF.glow,-.033,.165,.131,0,0,0,1,1,.4);
  }else if(jug){ // bomb-suit helmet: one big dome, dark window, breathing filters
    const J=surf([[-.045,0,-.045,-.01,.125,.125,.13,2.4],[.03,0,.03,-.008,.140,.148,.145,2.5],[.12,0,.12,-.008,.146,.158,.152,2.5],[.2,0,.2,-.008,.143,.154,.150,2.4],[.26,0,.26,-.008,.120,.128,.126,2.3],[.305,0,.305,-.008,.078,.084,.084,2.1],[.325,0,.325,-.008,.036,.04,.04,2],[.332,0,.332,-.008,.004,.004,.004,2]],{o:HO}),JJ=(s,q,w,h,t,c,sf,l=0,o={})=>a('p5',slab(J.on(s,q,l),w,h,t,o),c,sf);
    a('p5',tube(J,{ss:lq([-.045,-.02,.02,.06,.1,.14,.18,.215,.245,.27,.292,.31,.323,.332],[-.045,.03,.1,.17,.23,.28,.31,.332],[-.045,.08,.2,.29,.332]),n:lq(30,18,10)}),P.helm,SF.armor);
    JJ(.155,0,.25,.105,.016,0x101216,SF.armor,0,{r:.045,ed:.012});JJ(.157,0,.215,.07,.008,0x050607,SF.glass,.012,{r:.032,dm:.4});JJ(.157,0,.18,.014,.004,P.glow,SF.glow,.02,{r:.006});
    JJ(.055,0,.15,.085,.03,V,SF.armor,0,{r:.034,dm:.4});for(const s of LT){a('p5',cylZ(.03,.027,.05,lq(16,10,7)),0x141517,SF.hard,s*.052,.045,.178,.1,s*.35);if(top)a('p5',cylZ(.022,.022,.006,14),0x2c2f33,SF.steel,s*.06,.043,.203,.1,s*.35);JJ(.13,s*1.57,.09,.12,.02,V,SF.armor,0,{r:.04,dm:.4});}
    JJ(.27,0,.05,.09,.008,P.acc,SF.plate,0,{r:.012});a('chest',tube(surf([[0,0,1.36,-.01,.205,.165,.165,2.6],[.06,0,1.42,-.01,.196,.172,.17,2.6],[.12,0,1.48,-.005,.178,.172,.172,2.5],[.14,0,1.50,-.005,.168,.164,.164,2.5]]),{m:lq(6,4,2),n:lq(26,16,9),c1:-.04}),V,AR);
  }else{
    const cov=gr||(v&1)&&!asl&&!shd;helmet(a,cov?U:P.helm,cov?SF.camo:SF.shell,gr?{rim:q=>rimY(q)-.012*(1-Math.abs(Math.cos(q)))}:{});
    // rails, mount for the night vision, patches, ear cups, chin strap
    if(near){HE(.245,0,.046,.05,.010,dk,SF.hard,0,{r:.012});HE(.246,0,.026,.028,.006,0x2a2c30,SF.steel,.009,{r:.006});}
    for(const s of LT){if(near)HE(.196,s*1.62,.13,.026,.009,dk,SF.hard,0,{r:.008});
      a('head',pad(.040,.092,.074,.018,{e:2.7}),0x191b1e,SF.hard,s*.093,.125,-.008,0,0,s*.06);if(near){if(top)a('head',pad(.026,.066,.05,.012,{e:2.4}),0x2b2e32,SF.hard,s*.112,.125,-.008,0,0,s*.06);
        a('head',strap([[s*.09,1.465+.155,.045],[s*.082,1.465+.10,.056],[s*.066,1.465+.052,.068],[s*.036,1.465+.030,.088],[0,1.465+.027,.094]],.014,.005,{X:[0,0,1],m:lq(8,4,3)}),P.strap,SF.web);}}
    if(near&&!asl)a('head',strap([[.105,1.465+.105,.03],[.10,1.465+.082,.07],[.066,1.465+.074,.108],[.034,1.465+.078,.122]],.007,.007,{e:2,n:5,m:lq(8,5,3)}),0x0d0e10,SF.rubber),a('head',pad(.024,.014,.014,.006,{e:2}),0x0d0e10,SF.rubber,.028,.079,.124); // microphone
    HE(.268,Math.PI,.075,.045,.004,P.acc,SF.cloth,0,{r:.008});a('head',strap([[.262,0],[.291,0],[.312,0],[.3235,0],[.312,Math.PI],[.291,Math.PI]].map(q=>SHELM.at(q[0],q[1],.002,[0,0,0])),.034,.006,{m:lq(9,5,3)}),P.acc,SF.cloth);if(near)HE(.262,2.2,.03,.045,.014,dk,SF.hard,0,{r:.01});
    const gl=()=>a('head',tube(SHELM,{rows:lq([[.176,-.002],[.178,.004],[.206,.004],[.208,-.002]],[[.176,0],[.18,.004],[.206,.004]],[[.178,.003],[.206,.003]]),n:lq(20,12,7),a0:.72,a1:5.563,f:null}),P.strap,SF.web); // strap of the goggles
    if(asl){ // ballistic mask with slanted eyes
      a('head',tube(SHEAD,{rows:lq([[.028,.002],[.034,.014],[.05,.019],[.066,.02],[.082,.02],[.098,.02],[.112,.02],[.126,.02],[.14,.02],[.153,.02],[.166,.02],[.18,.02],[.194,.02],[.206,.016],[.21,.004]],[[.028,.002],[.036,.016],[.06,.02],[.09,.02],[.12,.02],[.145,.02],[.166,.02],[.19,.02],[.21,.004]],[[.028,.004],[.06,.02],[.12,.02],[.2,.018]]),as:nearL(-1.62,1.62,lq(26,14,8)),f:(y,q)=>face(.55)(y,q)+.007*gs(q,0,.35)*gs(y,.075,.03)}),P.helm,SF.shell);
      for(const s of LT){HM(.163,s*.43,.062,.026,.007,P.glow,SF.lens2,.021,{r:.01,wy:x=>x*s*.22});if(near)for(let j=0;j<3;j++)HM(.092-j*.014,s*(.30-j*.03),.03,.006,.004,0x050505,SF.rubber,.020,{r:.002});a('head',cylZ(.021,.019,.028,lq(14,9,6)),dk,SF.hard,s*.052,.065,.092,.1,s*.75);}
    }else if(bare){lens(SHELM,.228,.004,.15,.048);gl();} // goggles pushed up on the helmet: the face is free
    else{lens(SHEAD,.163,.004);gl();if((v&2)&&near)a('head',tube(SHEAD,{rows:[[-.03,.006],[-.01,.022],[.02,.027],[.05,.017],[.08,.012],[.1,.004]],n:lq(26,14,8),f:(y,q)=>(LD?0:.004*Math.sin(y*150+q*3)*(1-gs(q,0,.3)*.5))+.012*gs(q,0,.5)*gs(y,.05,.03)}),V,SF.cloth);}
  }
  yield;
  // ---- kit of the kind
  if(gr){ // ammo pack with four tubes, bandolier of shells
    {const K=sack(.40,.44,.2,1.02,-.17,2.9);a('chest',tube(K,{m:lq(8,4,2),n:lq(20,11,7),c0:.02,c1:.03,seam:0,f:top?(s,q)=>.003*fold(s,q,50,1):null}),P.pack,SF.cloth);if(near)for(const y of[1.12,1.3])a('chest',tube(K,{rows:[[y-.014,0],[y,.007],[y+.014,0]],n:lq(20,11,7),seam:0}),P.strap,SF.web);a('chest',slab(K.on(1.2,Math.PI,0),.17,.2,.035,{r:.05,dm:.4}),P.pack,SF.cloth);}for(const s of LT)for(const k of[0,1]){a('chest',cyl(.054,.054,.52,lq(16,10,6)),0x23262a,SF.armor,s*(.075+k*.115),.40,-.33+k*.06);a('chest',pad(.112,.05,.112,.018,{e:2}),P.acc,SF.plate,s*(.075+k*.115),.67,-.33+k*.06);if(near)a('chest',cyl(.0565,.0565,.03,lq(16,10,6)),dk,SF.hard,s*(.075+k*.115),.5,-.33+k*.06);}
    const o=[0,0,0];a('chest',strap([[-.15,1.40,.08],[-.12,1.34,.163],[-.02,1.23,.188],[.09,1.12,.182],[.155,1.05,.11]],.05,.012,{X:[.5,.8,.1],m:lq(10,6,4)}),0x2a2218,SF.web);for(let i=0;i<7;i++){const q=i/6;a('chest',pad(.036,.075,.036,.014,{e:2,n:lq(10,7,5)}),i%2?0xb8861c:P.acc,SF.hard,lerp(-.115,.115,q),lerp(.295,.05,q),.19+.008*Math.sin(q*3.14),0,0,-.82);}
  }
  if(shd)T(1.345,0,.16,.03,.008,P.acc,SF.plate,.04,{r:.008});
  if(asl){T(1.24,-.42,.045,.23,.01,P.acc,SF.plate,.044,{r:.014});a('chest',tube(surf([[0,0,1.385,-.008,.142,.108,.112,2.3],[.04,0,1.425,-.008,.122,.108,.112,2.3],[.085,0,1.47,-.006,.108,.108,.112,2.2],[.095,0,1.48,-.006,.100,.100,.104,2.2]]),{m:lq(5,3,2),n:lq(24,14,8),c1:-.03}),V,SF.cloth);
    for(let i=0;i<5;i++)a('chest',pad(.027,.062,.027,.008,{e:2,n:lq(10,7,5)}),0x9c1a12,SF.hard,.035+i*.029,.205,.186-i*i*.0022);T(1.225,.55,.17,.03,.014,dk,SF.web,.044,{r:.006});}
  if(jug){ // juggernaut: plates on p1 (front), p2 (shoulders), p3 (belt) come off; ammo drum with the glowing cell on the back
    a('p1',slab(STOR.on(1.235,0,.045),.44,.36,.045,{r:.075,tap:.86,dm:.22,ed:.018,d:lq(9,4,2),f:(x,y)=>top?-.007*gs(y,-.075,.007)-.006*gs(Math.abs(x),.125+y*.12,.007):0}),V,AR);a('p1',slab(STOR.on(1.31,0,.094),.2,.028,.01,{r:.012}),P.acc,SF.plate);a('p1',slab(STOR.on(1.03,0,.03),.34,.12,.036,{r:.04,dm:.15,ed:.016}),V,AR);if(near)for(const [x,y] of[[.17,1.36],[.19,1.11]])for(const s of LT)a('p1',slab(STOR.on(y,s*x/.17,.09),.022,.022,.008,{r:.011}),0x4a4d52,SF.steel);
    LT.forEach((s,i)=>{const M=flat(s*.255,.425,0,-1.5708,0,s*-.5,.15),b=l=>{const f=(x,y,h,o)=>M(x,y,h+l,o);f.loc=true;return f;};a('p2',slab(b(0),.26,.27,.03,{r:.08,dm:.3,ed:.014,d:lq(6,4,2),f:(x,y)=>top?-.005*gs(Math.abs(x),.07,.007):0}),V,AR);if(near)a('p2',slab(b(-.03),.29,.3,.028,{r:.09,dm:.1,ed:.012,d:lq(6,4,2)}),0x15171a,SF.armor);{const f=(x,y,h,o)=>M(x+s*.095,y,h+.032,o);f.loc=true;a('p2',slab(f,.03,.2,.01,{r:.012}),P.acc,SF.plate);}
      a('p3',slab(STOR.on(.87,s*1.57,.02),.24,.25,.03,{r:.06,dm:.15,ed:.014,d:lq(5,3,2),f:(x,y)=>top?-.005*gs(y,-.04,.007):0}),V,AR);});
    a('p3',slab(STOR.on(.87,0,.03),.23,.24,.03,{r:.06,dm:.15,ed:.014,tap:1.15,d:lq(5,3,2),f:(x,y)=>top?-.005*gs(y,-.04,.007):0}),V,AR);
    {const K=sack(.44,.48,.2,1.0,-.16,3);a('chest',tube(K,{m:lq(8,4,2),n:lq(22,12,8),c0:.02,c1:.03,seam:0}),0x1b1d20,SF.armor);if(near)for(const y of[1.08,1.37])a('chest',tube(K,{rows:[[y-.02,0],[y-.012,.012],[y+.012,.012],[y+.02,0]],n:lq(22,12,8),seam:0}),0x2a2d31,SF.steel);}a('chest',pad(.32,.17,.32,.03,{e:2,n:lq(26,16,9)}),0x2a2d31,SF.armor,0,.18,-.36,1.5708);a('ext',cylZ(.085,.1,.05,lq(20,14,9)),0xff5a10,SF.glow,0,-.02,-.26);
    for(let i=0;i<6;i++)a('chest',pad(.024,.12,.026,.01,{e:2.6,n:8}),0x3a3d42,SF.steel,Math.cos(i*1.047)*.115,.18+Math.sin(i*1.047)*.115,-.45,0,0,i*1.047+1.57);
    for(let i=0;i<8;i++)a('chest',pad(.022,.058,.05,.008,{e:2,n:lq(10,7,5)}),0x8f7326,SF.steel,-.25-.03*Math.sin(i*.55),.07-.012*Math.sin(i*.5),-.2+i*.055,0,0,1.5708);
    for(let i=0;i<6;i++)a('p4',cylZ(.017,.017,.56,lq(8,6,5)),0x17181b,SF.gun,Math.cos(i*1.047)*.045,Math.sin(i*1.047)*.045,.28);for(const z of[.16,.5])a('p4',cylZ(.07,.07,.03,lq(18,12,8)),0x2a2d31,SF.steel,0,0,z);
  }
  if(shd){ // ballistic shield (bone ext): .7 x 1.2 m, curved, with window, frame and red chevron
    const S=0x23262b,F=(x,y,z,o,w,h,t,c,sf)=>a('ext',slab(flat(0,0,z,0,0,0,1.1),w,h,t,{...o,wy:(p,q)=>y,f:o.f}),c,sf),R=1.1,at=(x,y,z,rz=0)=>{const M=flat(0,y,z,0,0,0,R),c=Math.cos(rz),q=Math.sin(rz);const f=(u,w,h,o)=>M(x+u*c-w*q,u*q+w*c,h,o);f.loc=true;return f;};
    a('ext',slab(at(0,-.03,-.012),.70,1.2,.034,{r:.09,ed:.016,dm:.05,d:lq(10,6,4)}),S,SF.armor);{const M=flat(0,-.03,-.012,0,0,0,R),b=(x,y,h,o)=>M(-x,y,-h,o);b.loc=true;a('ext',slab(b,.70,1.2,.012,{r:.09,ed:.01,dm:0,d:lq(8,5,3)}),0x17191c,SF.rubber);}
    a('ext',slab(at(0,.36,.022),.44,.2,.014,{r:.045}),dk,SF.hard);a('ext',slab(at(0,.36,.028),.38,.145,.012,{r:.03}),0x2a3a44,SF.glass);
    for(const s of LT){a('ext',slab(at(s*.337,-.03,.016),.036,1.08,.022,{r:.016}),0x15171a,SF.hard);a('ext',slab(at(s*.125,-.1,.021,s*.55),.32,.06,.008,{r:.014}),P.acc,SF.plate);a('ext',slab(at(s*.272,.47,.022),.055,.055,.02,{r:.02}),P.glow,SF.glow);}
    a('ext',slab(at(0,-.42,.022),.5,.05,.014,{r:.02}),0x3a3d42,SF.steel);a('ext',strap([[0,-.08,-.03],[0,-.05,-.075],[0,.1,-.075],[0,.14,-.03]],.03,.03,{loc:1,e:2}),0x0d0e10,SF.rubber);
  }
  yield;
  if(kind!=='giocatore')GUNS[KGUN[kind]||'rifle'].f(a,P); // a player holds the real weapon: 78-avatars.js
};}
// ---- the doctor of the missions: white coat over shirt and trousers, hair in a bun, glasses
const STORF=surf(BODY.torsoF),SHEADF=surf(HEAD.map(k=>{const w=k[0]>.03&&k[0]<.13?.92:.96;return [k[0],0,k[2],k[3],k[4]*w,k[5]*(k[0]<.1?.95:.98),k[6]*.98,k[7]];}),{o:HO}),
  SLEGF=LT.map(s=>surf([[0,.070,.965,0,.080,.086,.100],[.06,.080,.905,0,.090,.092,.116],[.14,.087,.825,0,.090,.094,.104],[.26,.090,.705,.002,.078,.086,.084],[.38,.092,.585,.002,.064,.070,.068],[.47,.093,.495,.002,.057,.061,.057],[.60,.094,.365,-.004,.055,.055,.063],[.75,.095,.215,-.002,.054,.055,.058],[.86,.095,.105,.004,.056,.062,.058]],{mx:s})),
  SARMF=LT.map(s=>surf(BODY.arm.map(k=>[k[0],k[1]-(k[0]<.3?.022:.008),k[2]-.010,k[3],k[4]*(k[0]<.2?.78:.9),k[5]*(k[0]<.2?.80:.9),k[6]*(k[0]<.2?.80:.9)]),{mx:s})),
  SCOAT=surf([[.60,0,.60,-.004,.196,.150,.168,2.3],[.75,0,.75,-.004,.190,.138,.162,2.3],[.92,0,.92,0,.184,.120,.144,2.3],[1.0,0,1.0,0,.162,.113,.120,2.3],[1.07,0,1.07,0,.142,.108,.103,2.3],[1.14,0,1.14,0,.140,.110,.101,2.3],[1.22,0,1.22,.004,.154,.130,.105,2.3],[1.275,0,1.275,.006,.164,.141,.108,2.3],[1.34,0,1.34,0,.172,.120,.109,2.3],[1.39,0,1.39,-.009,.162,.090,.099,2.2],[1.43,0,1.43,-.014,.108,.070,.080,2.1],[1.452,0,1.452,-.013,.082,.062,.068,2]]),
  coatA=y=>.14+.42*smooth(1.16,1.42,y)+.16*smooth(.95,.6,y); // half opening at the front
const wrCoat=(x,y)=>y>.99?wrTorso(x,y):['hip',x>0?'thL':'thR',.9*smooth(.95,.70,y)*smooth(.0,.05,Math.abs(x))];
const TOWN=[[0x6b4a30,0xa89a82,0x2e3a4c,0xc08e6c,0x3a2a1e],[0x3f5244,0xb9a98c,0x3b3129,0xd2a184,0x6a4a2c]]; // people of the old town: coat, shirt, trousers, skin, hair
const fillCivil=function*(a,[W,SH,TR,SKN,HR]=[0xb9bcb8,0x7f97ac,0x2b3038,0xd2a184,0x2c1a10]){
  const top=!LD;
  a(wrTorso,tube(STORF,{ss:lq([.90,.94,.99,1.06,1.14,1.22,1.275,1.33,1.38,1.42,1.45],[.90,1.0,1.1,1.22,1.32,1.42,1.45],[.9,1.2,1.44]),n:lq(18,11,8),f:fTor}),SH,SF.cloth);a('chest',band(STORF,1.435,1.475,.010,{n:lq(16,10,6),a0:.3,a1:5.98}),SH,SF.cloth);
  a('hip',tube(STORF,{ss:lq([.825,.85,.89,.945],[.83,.88,.945],[.84,.94]),n:lq(18,11,8),c0:.02,f:()=>-.004}),TR,SF.cloth);
  yield;
  LT.forEach((s,i)=>{const L=SLEGF[i],A=SARMF[i],f=s<0?'ftR':'ftL',fa=s<0?'faR':'faL';
    a(wrLeg(s),tube(L,{ss:lq([0,.05,.12,.2,.3,.38,.43,.47,.51,.57,.66,.74,.79,.83,.86],[0,.1,.25,.4,.48,.58,.75,.86],[0,.2,.47,.86]),n:lq(14,9,6),seam:-1.57,f:(q,an)=>(.0035*gs(q,.84,.05)+.0025*gs(q,.46,.07)+.001)*fold(q,an,80,i)*lq(1,.6,0)}),TR,SF.cloth);
    a(f,tube(SFOOT,{m:lq(7,4,3),n:lq(12,8,6),c0:.010,c1:.014,seam:3.14159,loc:1}),0x1a1412,SF.boot);a(f,tube(SSOLE,{ss:[0,.03],n:lq(16,10,7),c0:0,loc:1}),0x0c0c0d,SF.rubber);
    a(wrArm(s),tube(A,{ss:SS.arm(),n:lq(14,8,6),seam:-1.57,f:fArm(i*1.7+.6)}),W,SF.cloth);a(fa,band(A,.565,.603,.005,{n:lq(14,8,6),seam:-1.57}),W,SF.cloth);openHand(a,s,SKN,SF.skin);
    a('hip',slab(SCOAT.on(.86,s*1.0,.001,s*-.05),.12,.14,.010,{r:.02}),W,SF.cloth);if(top)a('hip',slab(SCOAT.on(.925,s*1.0,.008,s*-.05),.122,.018,.005,{r:.004}),W,SF.cloth);
    // lapels: from the neck to the first button
    a('chest',strap([1.452,1.42,1.37,1.31,1.25,1.19].map((y,j)=>{const p=SCOAT.at(y,s*(coatA(y)+.17-.02*j),.008,[0,0,0]);return [p[0],p[1],p[2],[1.5,1.6,1.5,1.35,1,.35][j]];}),.045,.007,{X:[1,.15*s,0],m:lq(8,5,3)}),W,SF.cloth);
  });
  yield;
  const co={as:nearL(-1,1,lq(26,16,10)),af:(y,t)=>Math.PI+t*(Math.PI-coatA(y)),ss:lq([.60,.65,.71,.78,.85,.92,.98,1.03,1.08,1.14,1.20,1.26,1.32,1.37,1.41,1.44,1.452],[.60,.7,.82,.93,1.03,1.14,1.25,1.34,1.41,1.452],[.6,.8,1.0,1.2,1.35,1.452]),f:(y,q)=>LD>1?0:(.006*smooth(.98,.62,y)*Math.sin(q*6+.6)+.0025*gs(y,1.07,.06)*fold(y,q,75,3))};
  a(wrCoat,tube(SCOAT,co),W,SF.cloth);a(wrCoat,tube(SCOAT,{...co,ss:lq([.60,.7,.82,.93,1.03],[.6,.75,.92,1.03],[.6,.8,1.0]),inv:true,f:(y,q)=>co.f(y,q)-.005}),0x8b8e8c,SF.cloth);
  if(LD<2){for(const y of[.80,.90,1.0,1.1])a(y<1?'hip':'chest',ball(.0085,8),0x55585c,SF.hard,...(p=>[p[0],p[1]-(y<1?HIP:1.04),p[2]])(SCOAT.at(y,coatA(y)+.13,.002,[0,0,0])),0,0,0,1,1,.5);
    a('chest',slab(SCOAT.on(1.285,.86,.003),.075,.085,.006,{r:.012}),W,SF.cloth);a('chest',cyl(.0045,.0045,.05,6),0x1c4f8c,SF.hard,.134,.285,.104);
    a('chest',slab(SCOAT.on(1.262,-.80,.006),.055,.075,.004,{r:.006}),0xdfe4e6,SF.hard);a('chest',slab(SCOAT.on(1.285,-.80,.010),.055,.018,.002,{r:.003}),0xe8761c,SF.plate);}
  yield;
  mkHead(a,SKN,{S:SHEADF,fem:1,iris:0x3f5a3a,brow:0x2c1a10});
  yield;
  const hl=q=>{const c=Math.abs(angDiff(q,0));return c<1.15?.236-.02*smooth(.5,1.15,c):lerp(.216,c<1.9?.135:.02,c<1.9?smooth(1.15,1.6,c):1)-(c>=1.9?0:0)+(c>=1.9&&c<2.3?.115*(1-smooth(1.9,2.3,c)):0);};
  a('head',tube(SHEADF,{rows:lq([[0,-.002],[.03,.007],[.10,.012],[.22,.014],[.36,.016],[.5,.017],[.64,.018],[.78,.018],[.90,.017],[1,.016]],[[0,.0],[.08,.011],[.3,.015],[.55,.017],[.8,.018],[1,.016]],[[0,.004],[.4,.016],[1,.016]]),n:lq(34,18,10),sf:(v,q)=>lerp(hl(q),.287,v),f:(y,q)=>LD?0:.0016*Math.sin(q*13+y*30)-.003*gs(q-.35,0,.05)*smooth(.2,.25,y)}),HR,SF.hair);
  a('head',ball(.047,14),HR,SF.hair,0,.215,-.138,.4,0,0,1.08,.9,.85);if(top)a('head',new THREE.TorusGeometry(.030,.012,6,14),HR,SF.hair,0,.218,-.168,.25);
  if(LD<2)for(const s of LT){a('head',leaf(.016,.085,.012,s*.004),HR,SF.hair,s*.070,.212,.040,-.1,s*1.1,0);
    a('head',new THREE.TorusGeometry(.0205,.0014,lq(5,3),lq(20,12)),0x16181b,SF.hard,s*.0305,.1605,.0915,0,s*.16,0,1.08,.86,1);a('head',strap([[s*.0525,.164,.087],[s*.074,.166,.055],[s*.079,.165,.0]],.0025,.0025,{e:2,n:4,m:lq(4,2),loc:1}),0x16181b,SF.hard);}
  if(LD<2)a('head',strap([[-.0095,.163,.0945],[0,.1655,.0975],[.0095,.163,.0945]],.0025,.0025,{e:2,n:4,m:3,loc:1,X:[0,1,0]}),0x16181b,SF.hard);
};
// ---- levels of detail: each shape exists in three weights (LD in 48), made when somebody needs them. All share the skeleton: changing is a matter of swapping the geometry
let shapeMap='';
const kindBones=k=>k==='corazzato'?JBON:SBON;
function* shapeMake(kind,team,v,l){ // builds (or finds) one weight of one shape, a slice at a time
  if(shapeMap!==MAP.id){shapeMap=MAP.id;for(const k in RIGS)if(/^(sold|hound|turret|titan)/.test(k)&&!k.includes(MAP.id)){RIGS[k].geo.dispose();delete RIGS[k];}} // the uniforms of the old map
  const g=rigMake('sold:'+kind+team+MAP.id+v+'|'+l,kindBones(kind),kind==='civile'?fillCivil:kind==='paesano'?a=>fillCivil(a,TOWN[v-1]):kind==='fuggitivo'?fillSoldier('fante',{...palOf(team),uni:0xd8620f,vest:0x35200f,pack:0x5a3a1c},v):fillSoldier(kind,palOf(team),v,team==='a'),1.7,.95);
  for(;;){let r;LD=l;try{r=g.next();}finally{LD=1;}if(r.done)return r.value;yield;}
}
function shapeOf(...a){const g=shapeMake(...a);for(;;){const r=g.next();if(r.done)return r.value;}}
const lodMin=()=>TOUCH||VR.on||$('quality').value==='bassa'?1:0;
function lodPick(r,sc,cam){ // before every draw: which weight for this distance (as it looks on the screen: the scope counts; phones and headset drop to the light one sooner)
  const e=this.matrixWorld.elements,o=this.userData,d=Math.hypot(e[12]-eyeW.x,e[13]-eyeW.y,e[14]-eyeW.z)*(VR.on?1:Math.tan(camera.fov*.00873)*1.4),m=lodMin(),k=o.l,w=Math.max(m,d<(k===0?12:10.5)?0:d<(k<2?27:24)*(m?.6:1)?1:2);
  if(w===k||!cam.isPerspectiveCamera)return;const K='sold:'+o.kind+o.team+MAP.id+o.v+'|'+w;
  if(!RIGS[K]&&game.state!=='menu'){askShape(K,o.kind,o.team,o.v,w);return;} // it will come in a few frames: no stutter
  this.geometry=shapeOf(o.kind,o.team,o.v,w).geo;o.l=w;
}
function mkSoldier(kind,team,l){ // -> pose state `s`: {g, b (bones), cr, aim, rl, ...}. l: this weight and no other (menu), otherwise the first one ready
  const v=Math.random()<.5?1:2,fix=l!==undefined;if(!fix)l=[lodMin(),1,2].find(i=>RIGS['sold:'+kind+team+MAP.id+v+'|'+i]);if(l===undefined)l=2;
  const s=mkRig(shapeOf(kind,team,v,l));Object.assign(s.mesh.userData,{kind,team,v,l});if(!fix)s.mesh.onBeforeRender=lodPick;
  return Object.assign(s,{gun:GUNS[KGUN[kind]||'rifle'],kind,cr:0,aim:1,pit:0,rl:0,thr:0,hy:0,br:Math.random()*6,fk:0,hk:0,hd:1,shU:1});
}
const buildSoldier=blue=>mkSoldier('fante',blue?'a':'e'); // also used for the other players
// one frame of animation. walk: phase of the step, amp: 0 still .. 0.7 running, lat/fwd: direction of travel seen from the body (-1..1).
// State read from s: cr crouch 0..1, aim 0 weapon low .. 1 at the shoulder, pit pitch of the aim (radians, up +), rl reload 0..1, thr throw 0..1, fk recoil, hk flinch, shU shield up
const WR=handCones('grip').W1.map((x,i)=>i===1?x:-x),WL=handCones('fore').W1.map((x,i)=>i===1?x:-x),WF=[0,0,-.06]; // wrists, from the point that is held
const FREE=['grip','fore'].map(t=>{const c=handCones(t);return new THREE.Quaternion().setFromUnitVectors(new V3(c.W0[0]-c.W1[0],c.W1[1]-c.W0[1],c.W0[2]-c.W1[2]).normalize(),new V3(0,1,0));}),_hdq=new THREE.Quaternion();
function hands(b,r,l){ // r, l: 1 = on the weapon, 0 = in line with the forearm
  b.haR.quaternion.copy(FREE[0]).slerp(_hdq.copy(b.uaR.quaternion).multiply(b.faR.quaternion).invert().multiply(b.gun.quaternion),r);b.haL.quaternion.copy(FREE[1]).slerp(_hdq.copy(b.uaL.quaternion).multiply(b.faL.quaternion).invert().multiply(b.gun.quaternion),l);
}
const _hR=new V3(),_hL=new V3(),_e1=new V3();
function animSoldier(s,walk,amp,dt,lat=0,fwd=1){
  const b=s.b;s.br+=dt;s.fk=damp(s.fk,0,16,dt);s.hk=damp(s.hk,0,8,dt);
  // legs point where the body goes, the torso keeps facing the target
  let hy=0;if(amp>.05&&(lat||fwd!==1)){hy=Math.atan2(lat,Math.abs(fwd)+.05);if(fwd<-.25)hy=-hy;hy=clamp(hy,-1.25,1.25);}
  s.hy=damp(s.hy,hy,9,dt);
  const A=amp*1.05,sn=Math.sin(walk),cs=Math.cos(walk),cr=s.cr,br=Math.sin(s.br*1.6),run=clamp((amp-.35)*3,0,1);
  let tR=-A*sn-A*.12,tL=A*sn-A*.12,kR=Math.max(0,cs)*A*1.75+A*.25+.06,kL=Math.max(0,-cs)*A*1.75+A*.25+.06;
  const still=(1-Math.min(1,amp*4))*s.aim;tR+=.17*still;tL-=.2*still;kR+=.08*still;kL+=.12*still; // stance behind the weapon
  if(cr>.01){const m=1-Math.min(1,amp*2.2); // kneeling when still, low walk when moving
    tR=lerp(tR,lerp(-.75-A*sn*.6,.12,m),cr);kR=lerp(kR,lerp(1.25+Math.max(0,cs)*.4,1.62,m),cr);tL=lerp(tL,lerp(-.75+A*sn*.6,-1.42,m),cr);kL=lerp(kL,lerp(1.25+Math.max(0,-cs)*.4,1.45,m),cr);}
  b.thR.rotation.set(tR,-.25*still,-.03-.05*cr-.06*still);b.thL.rotation.set(tL,.1*still,.03+.05*cr+.05*still);b.shR.rotation.x=kR;b.shL.rotation.x=kL;
  const foot=(t,k)=>Math.max(TH*Math.cos(t)+SHN*Math.cos(t+k)+.085,TH*Math.cos(t)+.07);
  b.ftR.rotation.x=clamp(-(tR+kR)+Math.max(0,cs)*A*.7+(tR+kR>1.5?1.9:0)*cr,-1.6,1.1);b.ftL.rotation.x=clamp(-(tL+kL)+Math.max(0,-cs)*A*.7,-1.6,1.1);
  b.hip.position.y=.02+Math.max(foot(tR,kR),foot(tL,kL));b.hip.rotation.set(0,s.hy,0);
  const lean=amp*.16*(fwd<-.25?-.5:1)*(1+run)+.05+cr*.1;
  b.chest.rotation.set(lean-s.pit*.45*s.aim-s.fk*.05+s.hk*.22+br*.012,-s.hy*.96+sn*amp*.12*(1-s.aim*.7)+s.hk*s.hd*.3,s.hk*s.hd*.12);
  b.head.rotation.set(-lean*.8-s.pit*.4+.05+s.hk*.2,-sn*amp*.08-s.aim*.06,-s.aim*.07);
  // weapon: from low ready (running) to the shoulder, tilted for the reload; the hands follow it
  const low=1-s.aim,rl=s.rl>0?Math.sin(Math.PI*clamp(s.rl,0,1)):0,G=b.gun,jug=s.kind==='corazzato',shd=s.kind==='scudato';
  if(jug)G.position.set(-.2,-.02+br*.006-s.fk*.01,.24-s.fk*.03);
  else if(shd)G.position.set(-.3,.3+br*.004,.3-s.fk*.05);
  else G.position.set(lerp(-.03,-.105,s.aim)+sn*amp*.02*low,lerp(.13,.4,s.aim)+br*.005-rl*.1+Math.abs(cs)*amp*.02,lerp(.25,.27,s.aim)-s.fk*.06);
  G.rotation.set((jug?0:lerp(.55,0,s.aim))-lean-s.pit*.55*s.aim-s.fk*.07-rl*.45,lerp(jug||shd?0:.75,-(sn*amp*.036),s.aim),rl*.5-low*.15,'YXZ');
  if(s.sl>0){const q=Math.sin(s.sl*3.14);G.position.x+=.34*q*(s.sl-.35);G.position.z+=.2*q;G.position.y+=.06*q;} // knife
  // the arms end at the wrists: the hands keep the angle of the weapon and stay closed on it; free, they follow the forearm
  G.updateMatrix();_hR.set(WR[0],WR[1]-.022,WR[2]).applyMatrix4(G.matrix);const lh=s.gun.lh,LW=jug||shd?WF:WL;_hL.set(lh[0]+LW[0],lh[1]+LW[1]+.032,lh[2]+LW[2]).applyMatrix4(G.matrix);let on=jug?0:1;
  if(rl>0){const k=smooth(.1,.3,s.rl)-smooth(.55,.75,s.rl);_hL.lerp(_e1.set(.12,.03,.17),k);on*=1-k;} // hand to the pouch and back
  if(s.thr>0){const t=s.thr;on=0;_hL.set(lerp(.26,.12,smooth(.4,.7,t)),lerp(lerp(.2,.62,smooth(0,.4,t)),.35,smooth(.5,.9,t)),lerp(-.22,.42,smooth(.4,.65,t)));}
  if(shd){const u=s.shU;on=0;b.ext.position.set(lerp(.3,.04,u),lerp(.05,.12+cr*.04,u),lerp(.22,.44,u));b.ext.rotation.set(-lean+.02,lerp(.9,0,u)+s.hk*.2,lerp(.25,0,u));_hL.copy(b.ext.position);_hL.y+=.03;_hL.z-=.16;}
  limbIK(b.uaR,b.faR,.28,.25,_hR.x,_hR.y,_hR.z,-.75,-1,-.35);limbIK(b.uaL,b.faL,.28,.25,_hL.x,_hL.y,_hL.z,.55,-1,-.1);hands(b,1,on);
  if(b.p4){s.spin=(s.spin||0)+dt*(s.rpm||0)*22;b.p4.rotation.z=s.spin;}
}
// deaths: knees buckle and back (1), face down (2), spin to the side (3), thrown by an explosion (4)
function soldierDeath(n,dt){
  const o=n.obj,s=n.s,b=s.b,t=n.dying+=dt;
  if(!n.dk){const f=n.fy===undefined?0:Math.cos(angDiff(n.fy,o.rotation.y)); // shot from the front -> f>0
    n.dk=n.blast?4:f>.3?(Math.random()<.65?1:3):f<-.3?2:Math.random()<.5?3:2;n.side=Math.random()<.5?-1:1;n.y0=o.position.y;n.spl=[0,1,2,3].map(()=>rand(-1,1));if(s.beam)s.beam.visible=false;}
  const k=smooth(0,n.dk===2?.95:.75,t),q=k*k,bn=t>.75?Math.max(0,.06*Math.sin((t-.75)*18)*Math.exp(-(t-.75)*6)):0,sp=n.spl,bk=Math.sin(Math.min(1,t*2)*3.14);
  s.rl=s.thr=0;const G=b.gun,hx=G.position.x,hy=G.position.y,hz=G.position.z;
  if(n.dk===1)o.rotation.x=-1.52*q-bn;
  else if(n.dk===2)o.rotation.x=1.5*q+bn;
  else if(n.dk===3){o.rotation.z=1.5*q*n.side+bn;o.rotation.y+=dt*(1-k)*2.6*n.side;}
  else{o.rotation.x=-1.52*k-bn;o.rotation.y+=dt*(1-k)*4*n.side;}
  const air=n.dk===4?Math.max(0,1.1*Math.sin(Math.min(1,t/.75)*3.14)):0;
  if(air&&n.bd){const c=MAP.lim;o.position.x=clamp(o.position.x+n.bd[0]*dt*4,-c,c);o.position.z=clamp(o.position.z+n.bd[1]*dt*4,-c,c);}
  if(isGuest()){const q=1-Math.exp(-12*dt);o.position.x+=(n.tx-o.position.x)*q;o.position.z+=(n.tz-o.position.z)*q;}
  // limbs loosen
  const L=k*.9,F=n.dk===2;b.hip.position.y=damp(b.hip.position.y,.98-(F?0:.12)*bk*(1-L),12,dt);b.hip.rotation.y=damp(b.hip.rotation.y,0,6,dt);
  b.thR.rotation.set(-.25*L+sp[0]*.35*L-(1-L)*.5*bk,0,-.18*L);b.thL.rotation.set(-.4*L*Math.abs(sp[1])-(1-L)*.6*bk,0,.22*L);
  b.shR.rotation.x=(F?.2:.55)*L*Math.abs(sp[2])+(1-L)*.9*bk;b.shL.rotation.x=(F?.3:.9)*L*Math.abs(sp[1])+(1-L)*bk;b.ftR.rotation.x=b.ftL.rotation.x=.5*L;
  b.chest.rotation.set((F?-.05:.1)*L,sp[3]*.3*L,sp[2]*.12*L);b.head.rotation.set((F?-.35:.2)*L,sp[0]*.7*L,sp[1]*.3*L);
  const fz=F?.1:-.06;G.position.set(lerp(hx,-.42,L*.12),lerp(hy,.2,L*.12),lerp(hz,fz,L*.12));G.rotation.x*=1-L*.1;G.rotation.y=lerp(G.rotation.y,1.2+sp[1]*.4,L*.1);
  limbIK(b.uaR,b.faR,.28,.25,lerp(-.1,-.5,L),lerp(.3,.16+sp[0]*.34,L),lerp(.3,fz,L),-.5,-.6,F?.4:-.6);limbIK(b.uaL,b.faL,.28,.25,lerp(.05,.52,L),lerp(.3,.12+sp[1]*.34,L),lerp(.4,fz,L),.5,-.6,F?.4:-.6);hands(b,1-L,1-Math.min(1,L*3));
  o.position.y=n.y0+.13*q+air-(t>5.5?(t-5.5)*.2:0);
  if(t>.7&&!n.thud){n.thud=1;SND.thud(Math.hypot(o.position.x-player.pos.x,o.position.z-player.pos.z));if(!n.K.metal&&n.y0<.3){const f=F?-1:1;addBlood(o.position.x-Math.sin(o.rotation.y)*f,o.position.z-Math.cos(o.rotation.y)*f,rand(.9,1.5));}}
  if(t>7&&!isGuest())removeSoldier(n);
}
