/* ================================================================== SOLDIERS: look and animation */
// Corvo Nero (enemies): dark kit, red visor and markings. Presidio (allies): lighter blue-grey and tan, orange panels, cyan visor. The cloth changes with the map.
const PAL_E={deposito:{uni:0x4d504a,vest:0x212327,helm:0x282b2f,pack:0x30322c},citta:{uni:0x66635f,vest:0x2a2e36,helm:0x343a44,pack:0x383e48},artico:{uni:0xa9b0b6,vest:0x1c1f24,helm:0x30353b,pack:0x3a3f45},deserto:{uni:0x6b5a42,vest:0x1f1c19,helm:0x2b2621,pack:0x3a3126}};
const PAL_A={deposito:{uni:0x5d6b78,vest:0x7d6444,helm:0x4a5661,pack:0x57503f},citta:{uni:0x9c9a90,vest:0xa0845e,helm:0x71859a,pack:0x7a725e},artico:{uni:0xc3c9cc,vest:0x86704f,helm:0x8a959d,pack:0x6d6552},deserto:{uni:0x9a8f78,vest:0x5b5340,helm:0x7a7263,pack:0x55503f}};
for(const k in PAL_E)Object.assign(PAL_E[k],{acc:0xa81810,glow:0xff0e05,strap:0x0e0f11,boot:0x101113,glove:0x121315,mask:0x141517});
for(const k in PAL_A)Object.assign(PAL_A[k],{acc:0xe8761c,glow:0x28b8ff,strap:0x2a2822,boot:0x2b2620,glove:0x2a2b2c,mask:0x2a2e33});
const palOf=team=>{const P=team==='a'?PAL_A:PAL_E;return P[MAP&&MAP.id]||P.deposito;};
const HIP=.94,TH=.43,SHN=.41; // hip height, thigh, shin (metres)
const SBON=[['hip',-1,0,HIP,0],['chest',0,0,.1,0],['head',1,0,.425,.012],['uaR',1,-.195,.365,0],['faR',3,0,-.28,0],['uaL',1,.195,.365,0],['faL',5,0,-.28,0],['gun',1,-.08,.33,.28],
  ['thR',0,-.095,-.02,0],['shR',8,0,-TH,0],['ftR',9,0,-SHN,0],['thL',0,.095,-.02,0],['shL',11,0,-TH,0],['ftL',12,0,-SHN,0],['ext',1,0,.2,-.2],['p1',1,0,0,0],['p2',1,0,0,0],['p3',0,0,0,0]];
// weapons in the space of the grip (barrel along +z). lh: support hand, mz: muzzle
const GUNS={
  rifle:{lh:[.02,-.01,.33],mz:.66,f(a,P){a('gun',cb(.045,.085,.3,.012),0x17181b,SF.gun,0,.045,.06);a('gun',cb(.05,.066,.26,.012),0x232528,SF.hard,0,.055,.33);a('gun',cylZ(.011,.011,.2,8),0x0d0e10,SF.gun,0,.062,.54);a('gun',cylZ(.018,.016,.06,8),0x0d0e10,SF.gun,0,.062,.63);
    a('gun',cb(.036,.17,.06,.01),0x111214,SF.hard,0,-.06,.13,.22);a('gun',cb(.036,.1,.045,.01),0x111214,SF.rubber,0,-.03,0,-.3);a('gun',cb(.034,.05,.16,.01),0x17181b,SF.gun,0,.035,-.15);a('gun',cb(.042,.12,.05,.012),0x1b1c1f,SF.rubber,0,.01,-.25);
    a('gun',cb(.04,.055,.11,.012),0x0d0e10,SF.hard,0,.122,.1);a('gun',cylZ(.017,.017,.006,8),P.glow,SF.glow,0,.125,.158);a('gun',cb(.026,.07,.03,.008),0x111214,SF.rubber,0,.0,.36);}},
  shotgun:{lh:[.02,-.02,.36],mz:.62,f(a,P){a('gun',cb(.055,.095,.26,.014),0x1a1b1e,SF.gun,0,.045,.05);a('gun',cylZ(.017,.017,.46,10),0x0f1012,SF.gun,0,.075,.4);a('gun',cylZ(.02,.02,.4,10),0x141517,SF.gun,0,.035,.36);a('gun',cb(.062,.066,.17,.016),0x2a2116,SF.rubber,0,.03,.36);
    a('gun',cylZ(.026,.026,.05,10),0x0d0e10,SF.gun,0,.075,.61);a('gun',cb(.036,.1,.045,.01),0x111214,SF.rubber,0,-.03,0,-.35);a('gun',cb(.04,.09,.2,.014,1,1),0x17181b,SF.rubber,0,.005,-.18,.16);for(let i=0;i<4;i++)a('gun',cylZ(.011,.011,.055,6),0x9c1a12,SF.hard,.034,.055,-.02+i*.03,0,1.57);}},
  sniper:{lh:[.02,-.01,.36],mz:1.02,f(a,P){a('gun',cb(.05,.09,.38,.014),0x24251f,SF.hard,0,.045,.08);a('gun',cylZ(.014,.012,.66,8),0x0d0e10,SF.gun,0,.066,.62);a('gun',cb(.034,.036,.1,.008),0x0d0e10,SF.gun,0,.066,.98);a('gun',cb(.05,.056,.34,.012),0x2c2d26,SF.hard,0,.045,.4);
    a('gun',cylZ(.022,.022,.2,10),0x0b0c0d,SF.gun,0,.145,.1);a('gun',cylZ(.022,.032,.08,10),0x0b0c0d,SF.gun,0,.145,.24);a('gun',cylZ(.026,.026,.008,10),P.glow,SF.glow,0,.145,.282);a('gun',cb(.03,.04,.05,.006),0x0b0c0d,SF.gun,0,.11,.1);
    a('gun',cb(.034,.11,.075,.01),0x111214,SF.hard,0,-.04,.13);a('gun',cb(.036,.1,.045,.01),0x111214,SF.rubber,0,-.03,0,-.3);a('gun',cb(.044,.11,.26,.014),0x24251f,SF.hard,0,.0,-.2);for(const s of[-1,1])a('gun',cyl(.007,.007,.24,5),0x111214,SF.gun,s*.05,-.07,.56,.25,0,s*.35);}},
  launcher:{lh:[.02,-.02,.3],mz:.56,f(a,P){a('gun',cb(.055,.08,.24,.012),0x1a1b1e,SF.gun,0,.04,.03);a('gun',cylZ(.075,.075,.13,8),0x2b2d2a,SF.armor,0,.03,.17);for(let i=0;i<6;i++)a('gun',cylZ(.018,.018,.012,6),0xb8861c,SF.hard,Math.cos(i*1.047)*.05,.03+Math.sin(i*1.047)*.05,.24);
    a('gun',cylZ(.034,.034,.28,10),0x111214,SF.gun,0,.07,.4);a('gun',cylZ(.04,.04,.05,10),0x0b0c0d,SF.gun,0,.07,.54);a('gun',cb(.05,.05,.16,.012),0x232528,SF.rubber,0,.02,.33);a('gun',cb(.036,.1,.045,.01),0x111214,SF.rubber,0,-.03,-.02,-.3);a('gun',cb(.04,.1,.18,.012),0x17181b,SF.rubber,0,.01,-.18);}},
  smg:{lh:[.02,-.03,.2],mz:.36,f(a,P){a('gun',cb(.045,.08,.24,.012),0x17181b,SF.gun,0,.04,.06);a('gun',cylZ(.013,.013,.14,8),0x0d0e10,SF.gun,0,.05,.27);a('gun',cylZ(.02,.02,.09,8),0x0d0e10,SF.gun,0,.05,.32);a('gun',cb(.032,.19,.042,.008),0x111214,SF.hard,0,-.08,.02,.08);a('gun',cb(.038,.05,.06,.01),0x0d0e10,SF.hard,0,.1,.06);}},
  minigun:{lh:[.12,.09,.24],mz:.86,f(a,P){a('gun',cb(.17,.19,.34,.03),0x202226,SF.armor,0,.02,.08);a('gun',cylZ(.075,.075,.1,10),0x3a3d42,SF.steel,0,.02,.29);a('gun',cb(.05,.05,.22,.012),0x141517,SF.gun,.05,.15,.16);a('gun',cb(.13,.02,.2,.006),P.acc,SF.plate,0,.125,.06);}},
};
const KGUN={fante:'rifle',assalto:'shotgun',cecchino:'sniper',granatiere:'launcher',scudato:'smg',corazzato:'minigun'};
const JBON=SBON.concat([['p4',7,0,.02,.3],['p5',2,0,0,0]]); // spinning barrels, helmet that comes off
function fillSoldier(kind,P,v,ally){return a=>{
  const jug=kind==='corazzato',asl=kind==='assalto',snp=kind==='cecchino',gr=kind==='granatiere',shd=kind==='scudato',U=P.uni,V=P.vest,uni=SF.camo;
  // ---- pelvis and legs
  a('hip',loft([[-.13,.09,.09],[-.06,.155,.115],[.03,.162,.118],[.12,.15,.11]],10,2.6),U,uni);
  a('hip',loft([[.045,.17,.127],[.095,.168,.125]],10,3),P.strap,SF.cloth);a('hip',cb(.07,.035,.02,.006),0x4a4a46,SF.steel,0,.07,.13);
  a('hip',cb(.07,.13,.06,.014),V,SF.cloth,.185,.0,.0,0,0,.08);a('hip',cb(.08,.1,.06,.014),V,SF.cloth,.09,.0,-.135);a('hip',cb(.09,.11,.065,.014),V,SF.cloth,-.08,-.01,-.135);
  for(const [s,t,k,f] of[[-1,'thR','shR','ftR'],[1,'thL','shL','ftL']]){
    a(t,loft([[.07,.075,.09],[-.02,.098,.108],[-.15,.09,.1,.004],[-.3,.074,.082,.004],[-TH,.06,.066]],10,2.5),U,uni);
    a(t,cb(.045,.15,.11,.014),U,SF.camo,s*.092,-.19,0,0,0,s*.05);
    a(k,loft([[.03,.058,.062],[-.07,.064,.07,-.01],[-.17,.057,.064,-.012],[-.27,.048,.052,-.004]],9,2.4),U,uni);
    a(k,cb(.105,.13,.05,.018,.8,.8),V,SF.plate,0,.0,.058,-.08);a(k,cb(.108,.02,.12,.006),P.strap,SF.cloth,0,-.055,.0);
    a(k,loft([[-.22,.056,.06,-.002],[-.33,.05,.056],[-SHN+.02,.052,.07,.008]],9,2.6),P.boot,SF.rubber);
    a(f,cb(.098,.085,.16,.025,.85,.8,-.01),P.boot,SF.rubber,0,-.015,.0);a(f,cb(.1,.06,.16,.024,.8,.7,-.03),P.boot,SF.rubber,0,-.032,.11);a(f,cb(.106,.03,.3,.01),0x0a0a0a,SF.rubber,0,-.072,.05);
    if(jug||asl)a(k,cb(.115,.2,.05,.02,.85),V,SF.plate,0,-.17,.055);
    if(jug){a(t,cb(.17,.24,.06,.024,.9),V,SF.armor,0,-.17,.095);a(k,cb(.14,.24,.07,.026,.8),V,SF.armor,0,-.17,.07);}
  }
  if(!snp){a('thR',cb(.05,.17,.09,.014),P.strap,SF.hard,-.11,-.16,.02);a('thR',cb(.03,.07,.05,.01),0x111214,SF.rubber,-.115,-.06,-.01,-.3);} // holster
  // ---- torso
  a('chest',loft([[-.07,.148,.108],[.04,.146,.108],[.16,.165,.12],[.28,.198,.128],[.355,.2,.12,-.004],[.4,.16,.1,-.008],[.445,.095,.08,-.006],[.48,.066,.066,0]],12,2.6),U,uni);
  if(snp){ // ghillie: ragged cape and hood
    a('chest',loft([[-.02,.17,.13],[.1,.176,.142],[.3,.185,.148],[.36,.15,.13]],10,3),V,SF.cloth);
    for(let r=0;r<4;r++)for(let i=0;i<9;i++){const t=.75+(i+(r%2)*.5)*.6,R=1+r*.09,x=Math.sin(t)*.19*R,z=-Math.cos(t)*-.145*R-.01;a('chest',cb(.115,.17,.02,.006,.75),(i+r)%3?U:P.pack,SF.camo,x,.33-r*.12,z,-.22,t,((i*7+r*3)%5-2)*.07);}
    for(let i=0;i<10;i++){const t=.7+i*.55;a('hip',cb(.12,.26,.018,.005,.8),i%2?U:P.pack,SF.camo,Math.sin(t)*.19,-.06-(i%3)*.02,Math.cos(t)*.15,-.12,t,((i*7)%5-2)*.07);}
  }else{ // plate carrier
    a('chest',loft([[-.035,.16,.122],[-.01,.172,.14],[.12,.18,.152],[.27,.182,.156],[.335,.15,.142],[.37,.1,.12]],12,3.4),V,SF.cloth);
    a('chest',cb(.25,.26,.035,.014,.82,1),V,SF.plate,0,.2,.15,-.03);a('chest',cb(.27,.3,.04,.016,.85,1),V,SF.plate,0,.19,-.15,.03);
    for(let i=-1;i<2;i++)if(!jug){a('chest',cb(.076,.125,.045,.012),P.pack,SF.cloth,i*.085,.05,.178);a('chest',cb(.05,.02,.03,.005),0x111214,SF.hard,i*.085,.115,.176);}
    for(const s of[-1,1]){a('chest',cb(.055,.045,.27,.012),V,SF.cloth,s*.115,.385,0,0,0,s*-.22);a('chest',cb(.05,.14,.12,.014),V,SF.cloth,s*.185,.06,.01);}
    a('chest',cb(.05,.1,.035,.01),0x0d0e10,SF.hard,.13,.27,.17);a('chest',cyl(.004,.003,.22,4),0x0d0e10,SF.rubber,.15,.42,.15,-.15);
  }
  if((v&1)&&!jug&&!snp&&!gr){a('chest',cb(.28,.32,.13,.035,.9,.85),P.pack,SF.cloth,0,.2,-.235);a('chest',cb(.2,.12,.05,.02),P.pack,SF.cloth,0,.13,-.32);a('chest',cylZ(.05,.05,.3,8),P.uni,SF.camo,0,.385,-.23,0,1.57);} // backpack and bedroll
  else if(!jug&&!snp&&!gr){a('chest',cb(.17,.24,.06,.02),P.pack,SF.cloth,0,.2,-.19);a('chest',cb(.05,.17,.05,.012),0x141517,SF.hard,.11,.24,-.2);a('chest',cyl(.004,.002,.42,4),0x0d0e10,SF.rubber,.12,.5,-.2,-.08);}
  // ---- arms
  for(const [s,u,f] of[[-1,'uaR','faR'],[1,'uaL','faL']]){
    a(u,loft([[.075,.03,.035],[.05,.062,.066],[0,.074,.076],[-.09,.062,.066],[-.2,.051,.054],[-.28,.046,.05]],9,2.3),U,uni);
    a(u,loft([[-.075,.068,.072],[-.125,.064,.068]],9,2.3),P.acc,SF.cloth); // team band
    a(f,loft([[.03,.047,.05],[-.05,.052,.053],[-.15,.042,.044],[-.2,.036,.038]],9,2.3),U,uni);a(f,cb(.07,.08,.05,.018),V,SF.plate,0,.0,-.045);
    a(f,loft([[-.17,.041,.044],[-.215,.038,.042]],8,2.4),P.glove,SF.rubber);a(f,cb(.075,.085,.05,.02,1,1),P.glove,SF.rubber,0,-.25,0);a(f,cb(.07,.045,.06,.016),P.glove,SF.rubber,0,-.28,.012);
    if(asl||shd||jug)a(u,cb(.12,.17,.16,.034,.75,.8),V,SF.plate,s*.035,.0,0,0,0,s*.14);
    if(asl){a(u,cb(.125,.03,.165,.01),P.acc,SF.plate,s*.045,-.05,0,0,0,s*.14);a(f,cb(.085,.17,.085,.022,.9,.9),V,SF.plate,0,-.09,0);}
    if(ally)a(u,cb(.015,.09,.09,.006),P.acc,SF.plate,s*.07,.0,0);
  }
  // ---- head
  a('head',loft([[-.03,.068,.07,-.006],[.08,.06,.066,.0]],8,2),P.mask,SF.cloth);
  const face=(v&2)&&!asl&&!jug;
  a('head',loft([[.045,.03,.04,.03],[.06,.052,.07,.014],[.11,.07,.09,.01],[.17,.078,.098,.004],[.24,.077,.098,0],[.29,.05,.065,0]],10,2.3),face?0x8d6248:P.mask,face?SF.skin:SF.cloth);
  if(face)a('head',loft([[.04,.034,.042,.03],[.06,.056,.074,.016],[.105,.073,.094,.011]],10,2.3),P.mask,SF.cloth);
  if(snp){a('head',loft([[.06,.1,.105,-.035],[.14,.112,.122,-.022],[.23,.11,.12,-.018],[.3,.075,.085,-.024],[.325,.02,.03,-.03]],10,2.3),U,uni);for(let i=0;i<9;i++){const t=.9+i*.56;a('head',cb(.085,.12,.018,.005,.7),i%2?P.pack:U,SF.camo,Math.sin(t)*.115,.17-(i%3)*.03,-.025+Math.cos(t)*.115,-.2,t,((i*7)%5-2)*.1);}
    a('head',cb(.13,.045,.03,.012),0x0d0e10,SF.glass,0,.165,.098);a('head',cb(.035,.02,.012,.004),P.glow,SF.glow,-.034,.166,.112);}
  else if(jug){a('p5',loft([[-.02,.13,.135],[.05,.142,.15],[.2,.142,.152],[.28,.115,.12],[.325,.04,.05]],10,3),P.helm,SF.armor);a('p5',cb(.2,.05,.03,.01),0x060606,SF.glass,0,.165,.148);a('p5',cb(.17,.018,.014,.004),P.glow,SF.glow,0,.167,.16);
    a('p5',cb(.13,.09,.05,.02),V,SF.armor,0,.06,.15);for(const s of[-1,1])a('p5',cylZ(.026,.026,.05,8),0x141517,SF.hard,s*.05,.055,.18);a('chest',loft([[.34,.2,.17],[.42,.18,.17],[.5,.165,.165]],12,2.6),V,SF.armor);}
  else{
    a('head',loft([[.13,.094,.118,-.012],[.17,.104,.128,-.006],[.23,.105,.13,-.004],[.28,.088,.112,-.006],[.315,.055,.072,-.008],[.33,.015,.02,-.01]],12,2.3),P.helm,SF.plate);
    a('head',cb(.2,.016,.045,.006),P.helm,SF.plate,0,.19,.122,.25);a('head',cb(.055,.045,.03,.01),0x111214,SF.hard,0,.245,.125,-.3);
    for(const s of[-1,1]){a('head',cb(.035,.09,.085,.016),0x101113,SF.hard,s*.1,.13,-.005);a('head',cb(.012,.03,.12,.004),0x111214,SF.hard,s*.108,.21,0);}
    if(asl){a('head',cb(.17,.17,.05,.03,1,.8),P.helm,SF.plate,0,.1,.105);a('head',cb(.15,.026,.03,.008),P.glow,SF.glow,0,.15,.126);a('head',cb(.07,.05,.04,.012),0x111214,SF.hard,0,.055,.13);}
    else{a('head',cb(.155,.06,.05,.018),0x0c0d0f,SF.hard,0,.158,.092);a('head',cb(.135,.034,.012,.005),P.glow,SF.glow,0,.16,.116);} // goggles: the red (or cyan) glow tells the sides apart from far away
    if(gr)a('head',cb(.26,.02,.3,.008),P.helm,SF.plate,0,.18,0);
    a('head',cb(.03,.02,.19,.006,.8,.8),P.acc,SF.plate,0,.322,-.012,-.02);
  }
  // ---- kit of the kind
  if(gr){ // big ammo pack with four tubes, bandolier of shells
    a('chest',cb(.38,.42,.2,.04,.92,.9),P.pack,SF.plate,0,.2,-.27);for(const s of[-1,1])for(const k of[0,1]){a('chest',cyl(.055,.055,.52,8),0x23262a,SF.armor,s*(.08+k*.11),.36,-.27-k*.02);a('chest',cyl(.048,.045,.03,8),P.acc,SF.plate,s*(.08+k*.11),.63,-.27-k*.02);}
    for(let i=0;i<7;i++)a('chest',cylZ(.022,.02,.07,7),i%2?0xb8861c:P.acc,SF.hard,-.13+i*.043,.31-i*.045,.185,.2);
  }
  if(shd)a('chest',cb(.22,.05,.03,.01),P.acc,SF.plate,0,.31,.17);
  if(asl){a('chest',cb(.05,.24,.02,.006),P.acc,SF.plate,-.09,.2,.175,-.03);a('chest',loft([[.36,.15,.14],[.43,.13,.13]],12,2.6),V,SF.plate);for(let i=0;i<5;i++)a('chest',cyl(.013,.013,.06,6),0x9c1a12,SF.hard,.05+i*.03,.17,.183);}
  if(jug){ // juggernaut: plates on p1 (front), p2 (shoulders), p3 (belt) come off; ammo drum with the glowing cell on the back
    a('p1',cb(.44,.36,.1,.04,.86,.9),V,SF.armor,0,.2,.19,-.05);a('p1',cb(.3,.05,.03,.01),P.acc,SF.plate,0,.29,.25,-.05);a('p1',cb(.34,.13,.09,.03,.9),V,SF.armor,0,-.03,.18,.12);
    for(const s of[-1,1]){a('p2',cb(.2,.1,.27,.04,.7,.8),V,SF.armor,s*.27,.44,0,0,0,s*-.3);a('p2',cb(.03,.11,.28,.01),P.acc,SF.plate,s*.36,.4,0,0,0,s*-.3);a('p3',cb(.09,.26,.2,.03),V,SF.armor,s*.2,-.1,0,0,0,s*.1);}
    a('p3',cb(.24,.24,.05,.02,.9),V,SF.armor,0,-.1,.15,.1);
    a('chest',cb(.4,.44,.16,.05),0x1b1d20,SF.armor,0,.18,-.23);a('chest',cylZ(.15,.15,.16,12),0x2a2d31,SF.armor,0,.18,-.36);a('ext',cylZ(.085,.1,.05,12),0xff5a10,SF.glow,0,-.02,-.26);
    for(let i=0;i<6;i++)a('chest',cb(.022,.13,.03,.006),0x3a3d42,SF.steel,Math.cos(i*1.047)*.115,.18+Math.sin(i*1.047)*.115,-.445,0,0,i*1.047+1.57);
    for(let i=0;i<7;i++)a('chest',cb(.05,.03,.055,.008),0x8f7326,SF.steel,-.25-.02*Math.sin(i*.6),.06,-.2+i*.07);
    for(let i=0;i<6;i++)a('p4',cylZ(.017,.017,.56,6),0x17181b,SF.gun,Math.cos(i*1.047)*.045,Math.sin(i*1.047)*.045,.28);for(const z of[.16,.5])a('p4',cylZ(.07,.07,.03,10),0x2a2d31,SF.steel,0,0,z);
  }
  if(shd){ // ballistic shield (bone ext): 0.68 x 1.2 m, window slit, red chevron
    const S=0x23262b;a('ext',cb(.68,.86,.035,.012),S,SF.armor,0,-.14,0);a('ext',cb(.68,.12,.035,.012,.86),S,SF.armor,0,.49,0);for(const s of[-1,1])a('ext',cb(.17,.14,.035,.01),S,SF.armor,s*.255,.36,0);
    a('ext',cb(.36,.15,.02,.006),0x2a3a44,SF.glass,0,.36,0);for(const s of[-1,1]){a('ext',cb(.05,1.1,.05,.014),0x15171a,SF.hard,s*.345,-.03,0);a('ext',cb(.36,.06,.012,.004),P.acc,SF.plate,s*.13,-.1,.026,0,0,s*.55);a('ext',cb(.05,.05,.03,.01),P.glow,SF.glow,s*.27,.47,.02);}
    a('ext',cb(.5,.05,.02,.006),0x3a3d42,SF.steel,0,-.42,.022);a('ext',cb(.06,.2,.06,.014),0x0d0e10,SF.rubber,0,.05,-.05);
  }
  if(kind!=='giocatore')GUNS[KGUN[kind]||'rifle'].f(a,P); // a player holds the real weapon: 78-avatars.js
};}
function mkSoldier(kind,team){ // -> pose state `s`: {g, b (bones), cr, aim, rl, ...}
  const v=Math.random()<.5?1:2,key='sold:'+kind+team+(MAP?MAP.id:'')+v;
  const s=mkRig(rigGeo(key,kind==='corazzato'?JBON:SBON,fillSoldier(kind,palOf(team),v,team==='a'),1.7,.95));
  return Object.assign(s,{gun:GUNS[KGUN[kind]||'rifle'],kind,cr:0,aim:1,pit:0,rl:0,thr:0,hy:0,br:Math.random()*6,fk:0,hk:0,hd:1,shU:1});
}
const buildSoldier=blue=>mkSoldier('fante',blue?'a':'e'); // also used for the other players
// one frame of animation. walk: phase of the step, amp: 0 still .. 0.7 running, lat/fwd: direction of travel seen from the body (-1..1).
// State read from s: cr crouch 0..1, aim 0 weapon low .. 1 at the shoulder, pit pitch of the aim (radians, up +), rl reload 0..1, thr throw 0..1, fk recoil, hk flinch, shU shield up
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
  G.updateMatrix();_hR.set(0,-.05,-.005).applyMatrix4(G.matrix);const lh=s.gun.lh;_hL.set(lh[0],lh[1],lh[2]).applyMatrix4(G.matrix);
  if(rl>0){const k=smooth(.1,.3,s.rl)-smooth(.55,.75,s.rl);_hL.lerp(_e1.set(.12,.03,.17),k);} // hand to the pouch and back
  if(s.thr>0){const t=s.thr;_hL.set(lerp(.26,.12,smooth(.4,.7,t)),lerp(lerp(.2,.62,smooth(0,.4,t)),.35,smooth(.5,.9,t)),lerp(-.22,.42,smooth(.4,.65,t)));}
  if(shd){const u=s.shU;b.ext.position.set(lerp(.3,.04,u),lerp(.05,.12+cr*.04,u),lerp(.22,.44,u));b.ext.rotation.set(-lean+.02,lerp(.9,0,u)+s.hk*.2,lerp(.25,0,u));_hL.copy(b.ext.position);_hL.y+=.05;_hL.z-=.07;}
  limbIK(b.uaR,b.faR,.28,.25,_hR.x,_hR.y,_hR.z,-.75,-1,-.35);limbIK(b.uaL,b.faL,.28,.25,_hL.x,_hL.y,_hL.z,.55,-1,-.1);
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
  limbIK(b.uaR,b.faR,.28,.25,lerp(-.1,-.5,L),lerp(.3,.16+sp[0]*.34,L),lerp(.3,fz,L),-.5,-.6,F?.4:-.6);limbIK(b.uaL,b.faL,.28,.25,lerp(.05,.52,L),lerp(.3,.12+sp[1]*.34,L),lerp(.4,fz,L),.5,-.6,F?.4:-.6);
  o.position.y=n.y0+.13*q+air-(t>5.5?(t-5.5)*.2:0);
  if(t>.7&&!n.thud){n.thud=1;SND.thud(Math.hypot(o.position.x-player.pos.x,o.position.z-player.pos.z));if(!n.K.metal&&n.y0<.3){const f=F?-1:1;addBlood(o.position.x-Math.sin(o.rotation.y)*f,o.position.z-Math.cos(o.rotation.y)*f,rand(.9,1.5));}}
  if(t>7&&!isGuest())removeSoldier(n);
}
