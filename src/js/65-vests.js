/* ================================================================== BODY ARMOUR: bought in the armoury, worn in every match except the duel */
// cut: share of every damage taken away; sh: energy shield at the start and after every fall (it also raises the maximum); blast, spd: multipliers; rg: shield points per second that come back by themselves, up to sh
const VESTS={
  riccio:{name:'Giubbotto Riccio',lv:1,c:500,cut:.07,sh:20,desc:'Leggero, non rallenta. Il primo acquisto da fare.'},
  istrice:{name:'Corazza antischegge Istrice',lv:4,c:1300,cut:.09,sh:25,blast:.6,spd:.98,desc:'Imbottita contro granate, razzi e barili.'},
  testuggine:{name:'Armatura tattica Testuggine',lv:7,c:2600,cut:.15,sh:45,spd:.97,desc:'Piastre davanti e dietro: il giusto mezzo.'},
  cervo:{name:'Esoscheletro Cervo Volante',lv:12,c:5200,cut:.11,sh:50,spd:1.04,rg:7,desc:'Ti spinge mentre corri e ricarica da solo lo scudo energetico.'},
  rinoceronte:{name:'Corazza pesante Rinoceronte',lv:17,c:7800,cut:.24,sh:75,blast:.8,spd:.92,desc:'La protezione massima. Si paga in velocità.'},
};
const VID=Object.keys(VESTS),VEST_UP=[.02,10]; // each reinforcement: a bit more cut, more shield
const vestStat=(id,l=1)=>{const v=VESTS[id];return {cut:v.cut+VEST_UP[0]*(l-1),sh:v.sh+VEST_UP[1]*(l-1),blast:v.blast||1,spd:v.spd||1,rg:v.rg||0};}; // l: 1 as bought ... 4 fully reinforced
const vestOn=()=>duel()||!PROF.vests[PROF.vest]?'':PROF.vest; // same rule as the upgrades of the weapons: in a duel nobody has an advantage
const vestGeo={};
function vestMesh(id){ // laid on the torso of the soldiers (51-soldier-look), feet at y=0, front towards +z
  if(!vestGeo[id]){const k=new WKit(),ld=LD;LD=0;try{vestMake(k,id);}finally{LD=ld;}vestGeo[id]=k.mesh().geometry;}
  const m=new THREE.Mesh(vestGeo[id],WMAT);m.castShadow=m.receiveShadow=true;return m;
}
function vestMake(k,id){
  const P=(fin,g)=>k.push(fin,g),pl=(fin,s,a,w,h,t,l,o={})=>P(fin,slab(STOR.on(s,a,l,o.rot||0),w,h,t,o)),two=f=>{f(1);f(-1);};
  const shell=(fin,l,s0=1.05)=>P(fin,tube(STOR,{rows:[[s0,l*.6],[s0+.02,l],[1.2,l],[1.33,l],[1.4,l*.95],[1.43,l*.8],[1.455,l*.55]],n:34}));
  const straps=(fin,w,l)=>two(s=>P(fin,strap([[s*.1,1.33,.14+l],[s*.108,1.39,.122+l],[s*.114,1.44+l*.6,.066],[s*.116,1.455+l*.7,.004],[s*.114,1.435+l*.6,-.064],[s*.106,1.37,-.12-l],[s*.1,1.31,-.138-l]],w,.016)));
  const pouch=(fin,a,s,w,h,t,l)=>{pl(fin,s,a,w,h,t,l,{r:.014});pl(fin,s+h*.34,a,w*1.06,h*.34,.008,l+t*.98,{r:.01});};
  if(id==='riccio'){shell('olv',.046);straps('olv',.07,.03);P('blk',band(STOR,1.1,1.135,.054,{n:30}));pl('blk',1.24,0,.022,.34,.008,.046,{r:.006});
    pl('gla',1.36,.5,.085,.045,.006,.046,{r:.008});two(s=>pouch('olv',s*.55,1.17,.085,.1,.026,.046));pl('org',1.36,-.5,.07,.022,.006,.046,{r:.005});}
  else if(id==='istrice'){shell('tan',.062,1.0);straps('tan',.1,.05);P('tan',tube(STOR,{rows:[[1.43,.03],[1.45,.052],[1.5,.066],[1.515,.05],[1.5,.03]],n:30,a0:.35,a1:5.93})); // high collar
    for(let i=0;i<4;i++)P('gla',band(STOR,1.075+i*.075,1.095+i*.075,.07,{n:30}));pl('tan',.95,0,.24,.2,.034,.03,{r:.05});pl('blk',1.25,0,.2,.05,.01,.066,{r:.01});
    two(s=>P('tan',slab(SARM[s<0?0:1].on(.1,1.45,.02),.17,.15,.03,{r:.05,dm:.5})));}
  else if(id==='testuggine'){shell('blk',.046);straps('blk',.075,.034);for(const a of [0,3.1416])pl('gry',1.27,a,.255,.27,.03,.046,{r:.055,ed:.014,dm:.1});
    P('blk',band(STOR,1.07,1.15,.058,{n:30}));for(const a of [-.42,0,.42])pouch('gry',a,1.115,.082,.125,.036,.052);two(s=>pl('gry',1.17,s*1.5708,.14,.14,.02,.05,{r:.03}));
    pl('blk',1.375,.52,.05,.1,.034,.056,{r:.01});P('blk',strap([[.075,1.42,.17],[.085,1.5,.16],[.09,1.56,.15]],.007,.007));pl('org',1.36,-.42,.075,.022,.006,.078,{r:.005});}
  else if(id==='cervo'){shell('gry',.04);straps('met',.05,.034);pl('wht',1.29,0,.21,.17,.026,.044,{r:.05,tap:1.15});pl('org',1.29,0,.05,.05,.01,.072,{r:.025});
    for(let i=0;i<6;i++)pl('stl',1.06+i*.062,3.1416,.09-.004*i,.045,.04,.046,{r:.012});two(s=>{pl('org',1.24,s*2.9,.012,.3,.012,.05,{r:.005}); // spine, lit strips, arms of the frame
      P('stl',strap([[s*.05,1.38,-.2],[s*.14,1.44,-.17],[s*.215,1.45,-.09],[s*.245,1.40,-.01]],.03,.022));P('blk',slab(SARM[s<0?0:1].on(.07,1.4,.03),.1,.1,.03,{r:.045,dm:.6}));
      P('met',strap([[s*.06,1.08,-.19],[s*.17,1.03,-.13],[s*.205,1.0,0]],.03,.02));pl('met',1.13,s*.9,.07,.16,.018,.042,{r:.02});});}
  else{shell('blk',.055,1.0);straps('met',.12,.056);pl('met',1.33,0,.33,.18,.036,.055,{r:.05,ed:.012,dm:.1});for(let i=0;i<3;i++)pl('met',1.195-i*.075,0,.3-.02*i,.07,.03,.052,{r:.02,ed:.01,dm:.1}); // chest and three belly plates
    pl('met',1.26,3.1416,.32,.32,.036,.055,{r:.05,ed:.012,dm:.1});two(s=>{for(let i=0;i<2;i++)pl('met',1.21-i*.09,s*1.5708,.17,.08,.024,.056,{r:.02});
      P('met',slab(SARM[s<0?0:1].on(.07,1.4,.035),.2,.13,.034,{r:.05,dm:.6,ed:.014}));P('met',slab(SARM[s<0?0:1].on(.18,1.45,.022),.17,.1,.026,{r:.04,dm:.5,ed:.012}));pl('org',1.33,s*.62,.02,.1,.01,.088,{r:.006});});
    P('met',tube(STOR,{rows:[[1.43,.04],[1.45,.06],[1.49,.074],[1.5,.06],[1.49,.04]],n:30,a0:.5,a1:5.78}));}
}
// on the chest of a body made by mkSoldier: the operator of the menu and the other players
function wearVest(s,id){if(s.vest===id)return;if(s.vestM)s.vestM.removeFromParent();s.vest=id;s.vestM=null;if(!id)return;const m=s.vestM=vestMesh(id);m.position.y=-HIP-.1;s.b.chest.add(m);}
