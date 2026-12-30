/* ================================================================== WEAPONS (view models + table) */
const vm=new THREE.Group();vm.scale.setScalar(VM_S);camera.add(vm);
const oct=(w,t,b,c)=>[[w,-b+c],[w,t-c],[w-c,t],[-w+c,t],[-w,t-c],[-w,-b+c],[-w+c,-b],[w-c,-b]];
const mirX=(fn)=>{fn(1);fn(-1);};
const RHD=new V3(.34,-.5,1),LHD=new V3(-.72,-1,.42); // forearm directions
const mirDir=d=>new V3(-d.x,d.y,d.z);
// common end of every model: muzzle, aiming pose from the sight on the rail, attachment points
function wDone(o){
  const {g}=o,mz=wGroup(g,0,o.bore||0,o.mz);
  Object.assign(o,{muzzle:mz,mzF:o.mz,hipRot:o.hipRot??.06});
  o.hip=new V3(...o.hipP);if(o.adsP)o.ads=new V3(...o.adsP);
  return o;
}
const handGeo={}; // the same hand is shared by every weapon that holds it the same way
function wHand(g,type,x,y,f,o){const h=wGroup(g),key=type+JSON.stringify(o);if(!handGeo[key])handGeo[key]=kHand(new WKit(),type,0,0,0,o).mesh();const m=handGeo[key].clone();m.position.set(x,y,-f);h.add(m);return h;} // h stays in the origin: the animations move it
const rHand=(g,x,y,f,o={})=>wHand(g,'grip',x,y,f,{dir:RHD,rx:.3,...o});
const lHand=(g,type,x,y,f,o={})=>wHand(g,type,x,y,f,{dir:LHD,len:.5,watch:true,...o});
function trigger(k,f,y,fin='blk'){k.t(fin,[[0,y+.012,f+.085],[0,y-.020,f+.078],[0,y-.027,f+.045],[0,y-.022,f+.012],[0,y-.004,f+.002]],.0038,6);k.p('stl',.007,[[f+.046,y+.012],[f+.056,y+.012],[f+.049,y-.004],[f+.054,y-.017],[f+.048,y-.018],[f+.041,y-.004]],.0015);}

function buildRifle(){ // VK-7: modern piston rifle, sand furniture
  const g=new THREE.Group(),k=new WKit();
  k.p('met',.054,[[-.045,-.012],[.31,-.012],[.31,.046],[-.012,.046],[-.045,.030]],.007);                       // upper receiver
  k.s('tan',.305,.625,oct(.031,.046,.025,.013),.004);                                                         // handguard
  k.s('blk',.622,.634,oct(.029,.043,.022,.012),.002);
  mirX(s=>{for(let i=0;i<4;i++){k.b('drk',.002,.013,.046,s*.0305,.012,.352+i*.068,0);k.b('blk',.0024,.0165,.052,s*.0301,.012,.352+i*.068,.001);}});
  mirX(s=>{for(let i=0;i<4;i++)k.b('drk',.002,.009,.046,s*.0252,.0402,.352+i*.068,0,0,0,s*.78);});
  k.rail(-.012,.622,.0515);
  k.rail(.335,.55,-.029,'blk',.026,0,Math.PI);
  k.b('tan',.047,.012,.05,0,.049,.60,.003);                                                                   // front block
  k.p('met',.046,[[-.055,-.010],[.205,-.010],[.208,-.044],[.092,-.044],[.080,-.052],[.012,-.050],[-.030,-.036],[-.058,-.022]],.005); // lower receiver
  k.p('met',.050,[[.090,-.036],[.210,-.036],[.216,-.082],[.206,-.090],[.106,-.084],[.092,-.070]],.005);       // magazine well
  mirX(s=>{for(let i=0;i<3;i++)k.b('blk',.003,.030,.005,s*.0252,-.062,.125+i*.028,.001);});
  trigger(k,.004,-.050);
  // left side: selector, bolt catch, pins, charging handle; right side: ejection port, assist
  k.cx('stl',.0085,.006,-.024,-.018,.018,14);k.b('stl',.005,.007,.028,-.027,-.016,.028,.002,.35);k.b('wht',.0012,.003,.012,-.0236,-.004,.036,0);k.b('red',.0012,.003,.006,-.0236,-.031,.036,0);
  k.b('stl',.005,.026,.012,-.0245,-.024,.082,.002);k.screw(-.0235,-.022,.062);k.screw(-.0235,-.024,-.030);k.screw(.0235,-.022,.062);
  k.b('drk',.002,.008,.13,-.0268,.020,.195,0);k.b('stl',.020,.010,.014,-.034,.020,.232,.003);k.c('stl',.0055,.018,-.042,.020,.232,10);
  k.b('drk',.003,.024,.072,.0262,.014,.155,.001);k.b('stl',.003,.016,.055,.0272,.014,.158,.001);k.b('met',.010,.020,.018,.029,.012,.092,.004);
  k.b('wht',.0010,.0055,.034,-.0272,.034,.075,0);k.b('org',.0010,.0055,.006,-.0272,.034,.108,0);                 // markings
  // barrel, gas block, brake
  k.l('blk',[[.62,.0135],[.70,.0135],[.703,.0105],[.835,.0105],[.838,.0125],[.845,.0125]],0,.012);
  k.b('blk',.026,.036,.034,0,.020,.668,.005);k.l('met',[[.62,.006],[.655,.006]],0,.034,10);
  k.l('met',[[.842,0],[.842,.0150],[.846,.0165],[.862,.0165],[.864,.0145],[.870,.0145],[.872,.0165],[.884,.0165],[.886,.0145],[.892,.0145],[.894,.0165],[.908,.0165],[.912,.0145],[.912,.0085],[.900,.0085],[.900,0]],0,.012);
  // laser box on the right side
  k.b('blk',.026,.030,.070,.046,.020,.560,.005);k.c('stl',.0065,.006,.046,.026,.597,12);k.c('drk',.0045,.008,.046,.026,.597,10);k.b('org',.002,.010,.012,.0592,.022,.540,0);k.b('blk',.012,.014,.036,.032,.030,.560,.002);
  k.b('blk',.018,.010,.040,0,.063,.600,.002);k.b('blk',.026,.010,.030,0,.058,.600,.003);                          // folded front sight
  // pistol grip
  k.p('pol',.034,[[.012,-.044],[.026,-.052],[.018,-.100],[-.006,-.158],[-.050,-.152],[-.046,-.132],[-.032,-.095],[-.036,-.060],[-.040,-.036]],.009,0,.9);
  const st=new WKit(); // stock: hidden while aiming, the eye is there
  st.c('blk',.0165,.18,0,.012,-.125);st.b('blk',.030,.040,.012,0,.010,-.050,.004);
  st.p('tan',.036,[[-.098,.032],[-.262,.036],[-.274,.026],[-.274,-.086],[-.258,-.098],[-.224,-.086],[-.180,-.030],[-.108,-.014],[-.098,-.006]],.007,0,.9);
  st.b('rub',.038,.126,.016,0,-.030,-.280,.005);st.p('pol',.0385,[[-.112,.020],[-.238,.024],[-.238,.004],[-.118,-.002]],.003);
  const mk=new WKit(); // magazine
  mk.p('pol',.027,[[.118,.02],[.184,.02],[.189,-.070],[.202,-.135],[.216,-.185],[.150,-.202],[.134,-.140],[.121,-.070]],.004);
  mirX(s=>{for(let i=0;i<3;i++)mk.b('pol',.003,.006,.058,s*.0135,-.052-i*.030,.158+i*.006,.001,.16+i*.05);});
  mk.p('org',.030,[[.147,-.196],[.218,-.178],[.222,-.190],[.150,-.209]],.003);mk.b('brs',.012,.010,.05,0,.022,.150,.003);
  k.mesh(g);const stock=st.mesh(g),mag=wGroup(g,0,-.062,0);mk.mesh(mag);
  const rh=rHand(g,0,-.090,-.012),lh=lHand(g,'fore',0,.010,.415);
  return wDone({g,rh,lh,magM:mag,hideAds:[stock],mz:.92,bore:.012,railY:.0585,railF:.105,sight0:'dot',grF:.43,grY:-.032,magP:[.006,-.105,-.255],chP:[.0,.055,-.175],silR:.021,
    hipP:[.146,-.120,-.250]});
}
function buildSmg(){ // SC-9: compact, curved thin magazine, foregrip
  const g=new THREE.Group(),k=new WKit();
  k.p('blk',.050,[[-.050,-.014],[.275,-.014],[.275,.030],[.262,.046],[-.030,.046],[-.050,.030]],.007);
  k.p('pol',.044,[[-.045,-.012],[.262,-.012],[.262,-.032],[.170,-.040],[.166,-.072],[.112,-.072],[.106,-.050],[.012,-.050],[-.045,-.030]],.006);
  k.s('pol',.262,.420,oct(.027,.040,.020,.010),.004);
  mirX(s=>{for(let i=0;i<3;i++)k.b('drk',.002,.018,.022,s*.0265,.010,.292+i*.042,0,.35);});
  k.rail(-.035,.415,.051);
  k.l('blk',[[.41,.017],[.425,.017],[.428,.0205],[.560,.0205],[.566,.018],[.566,.010],[.552,.010],[.552,0]],0,.012,20); // fat shroud
  for(let i=0;i<6;i++)for(const a of [0,2.094,4.189])k.e('drk',Math.sin(a+(i%2)*1.047)*.0198,.012+Math.cos(a+(i%2)*1.047)*.0198,.448+i*.0185,.0042,.0042,.006,6);
  trigger(k,.002,-.050);
  k.cx('stl',.0080,.006,-.0235,-.018,.014,14);k.b('stl',.005,.006,.026,-.026,-.016,.024,.002,.35);k.b('red',.0012,.003,.006,-.0230,-.030,.034,0);
  k.b('drk',.002,.008,.15,-.0250,.026,.165,0);k.b('stl',.014,.009,.012,-.031,.026,.215,.003);k.cx('org',.0065,.010,-.042,.026,.215,12);
  k.b('drk',.003,.022,.060,.0245,.014,.135,.001);k.b('stl',.003,.014,.045,.0252,.014,.138,.001);k.screw(-.0225,-.024,.090);k.screw(-.0225,-.024,-.028);
  k.b('org',.0010,.018,.004,-.0254,.010,.060,0);k.b('org',.0010,.018,.004,-.0254,.010,.068,0);k.b('wht',.0010,.005,.026,-.0254,.006,.040,0);
  k.p('pol',.033,[[.010,-.044],[.024,-.052],[.016,-.100],[-.006,-.152],[-.046,-.146],[-.044,-.130],[-.031,-.095],[-.034,-.060],[-.038,-.036]],.009,0,.9);
  // vertical foregrip
  k.b('blk',.030,.012,.050,0,-.024,.345,.003);k.p('rub',.028,[[.326,-.026],[.366,-.026],[.360,-.060],[.362,-.112],[.328,-.112],[.332,-.060]],.009,0,.9);
  const st=new WKit(); // folding wire stock
  st.b('blk',.040,.050,.014,0,.010,-.056,.004);mirX(s=>st.t('blk',[[s*.012,.026,-.058],[s*.012,.028,-.16],[s*.010,.026,-.24]],.0055,8));
  st.p('rub',.030,[[-.232,.036],[-.252,.036],[-.258,-.070],[-.240,-.076],[-.232,-.010]],.006);st.t('blk',[[0,.004,-.058],[0,-.010,-.14],[0,-.045,-.238]],.0055,8);
  const mk=new WKit();mk.p('blk',.022,[[.120,.02],[.158,.02],[.160,-.075],[.172,-.150],[.186,-.205],[.150,-.214],[.134,-.150],[.122,-.075]],.004);
  mirX(s=>{for(let i=0;i<5;i++)mk.e('drk',s*.0108,-.040-i*.030,.141+i*i*.0014,.0012,.0045,.006,6);});mk.b('pol',.026,.010,.042,0,-.212,.168,.003,.26);mk.b('brs',.010,.010,.03,0,.022,.138,.003);
  k.mesh(g);const stock=st.mesh(g),mag=wGroup(g,0,-.045,0);mk.mesh(mag);
  const rh=rHand(g,0,-.088,-.012),lh=lHand(g,'fist',0,-.072,.345,{mirror:true,dir:mirDir(LHD)});
  return wDone({g,rh,lh,magM:mag,hideAds:[stock],mz:.572,bore:.012,railY:.058,railF:.095,sight0:'dot',magP:[.004,-.012,-.205],chP:[-.012,.095,-.130],silR:.0225,
    hipP:[.142,-.118,-.27]});
}
function buildCarbine(){ // CR-3: urban grey, straight magazine, long skeleton handguard, angled grip
  const g=new THREE.Group(),k=new WKit();
  k.p('gry',.052,[[-.045,-.012],[.29,-.012],[.29,.046],[.02,.046],[-.045,.034]],.008);
  k.p('blk',.0535,[[.045,.004],[.285,.004],[.285,.026],[.060,.026]],.003);                                   // dark band along the receiver
  k.s('gry',.285,.690,oct(.027,.046,.024,.017),.004);
  mirX(s=>{for(let i=0;i<5;i++){k.p('drk',.0016,[[.318+i*.072,.000],[.362+i*.072,.000],[.350+i*.072,.022],[.306+i*.072,.022]],0,s*.0268);}});
  mirX(s=>{for(let i=0;i<5;i++)k.b('drk',.002,.008,.040,s*.0192,.0382,.330+i*.072,0,0,0,s*.78);});
  k.rail(-.030,.686,.0515);
  k.p('gry',.044,[[-.055,-.010],[.195,-.010],[.198,-.046],[.088,-.048],[.076,-.052],[.010,-.050],[-.055,-.024]],.005);
  k.p('blk',.048,[[.088,-.030],[.198,-.030],[.204,-.086],[.094,-.080]],.005);
  trigger(k,.002,-.050);
  k.cx('stl',.0085,.006,-.0235,-.018,.016,14);k.b('stl',.005,.007,.028,-.0265,-.020,.022,.002,-.5);
  for(let i=0;i<3;i++)k.b('wht',.0010,.0065,.0035,-.0226,-.034,.030+i*.007,0);                               // three-round mark
  k.b('stl',.005,.026,.012,-.0240,-.024,.078,.002);k.screw(-.0230,-.022,.060);k.screw(-.0230,-.022,-.032);
  k.b('blk',.044,.010,.026,0,.050,-.034,.003);k.b('stl',.010,.008,.016,-.026,.050,-.036,.002);                // rear charging handle
  k.b('drk',.003,.022,.066,.0252,.014,.150,.001);k.b('stl',.003,.014,.050,.0262,.014,.153,.001);k.b('org',.0010,.0045,.030,-.0272,.015,.070,0);
  k.l('blk',[[.685,.0125],[.770,.0125],[.774,.0100],[.850,.0100]],0,.012);
  k.s('met',.846,.908,oct(.0165,.0165,.0165,.006),.003,0,.012);for(let i=0;i<3;i++)k.b('drk',.0345,.010,.007,0,.012,.862+i*.015,0);k.c('drk',.0070,.004,0,.012,.908,10);
  k.b('blk',.018,.010,.040,0,.063,.655,.002);k.b('blk',.026,.010,.030,0,.058,.655,.003); // folded front sight
  k.p('pol',.033,[[.012,-.044],[.026,-.052],[.020,-.100],[.000,-.158],[-.042,-.154],[-.042,-.132],[-.030,-.095],[-.034,-.060],[-.040,-.036]],.009,0,.9);
  k.p('pol',.030,[[.360,-.022],[.500,-.022],[.500,-.030],[.420,-.062],[.392,-.062],[.360,-.030]],.007,0,.9); // angled foregrip
  const st=new WKit();st.p('gry',.034,[[-.050,.036],[-.268,.036],[-.276,.026],[-.276,-.090],[-.256,-.096],[-.236,-.070],[-.090,-.018],[-.050,-.012]],.007,0,.9);
  st.p('drk',.0345,[[-.110,.012],[-.225,.012],[-.225,-.036],[-.120,-.006]],.001);st.b('rub',.036,.128,.016,0,-.028,-.282,.005);
  const mk=new WKit();mk.p('pol',.026,[[.112,.02],[.180,.02],[.184,-.150],[.186,-.175],[.120,-.182],[.114,-.150]],.004);mk.p('gry',.0275,[[.128,-.02],[.166,-.02],[.168,-.130],[.130,-.130]],.002);
  mk.b('gry',.030,.012,.076,0,-.182,.152,.003,-.09);mk.b('brs',.012,.010,.05,0,.022,.146,.003);
  k.mesh(g);const stock=st.mesh(g),mag=wGroup(g,0,-.062,0);mk.mesh(mag);
  const rh=rHand(g,0,-.090,-.010),lh=lHand(g,'fore',0,.008,.470);
  return wDone({g,rh,lh,magM:mag,hideAds:[stock],mz:.912,bore:.012,railY:.0585,railF:.105,sight0:'holo',grF:.43,grY:-.032,magP:[.006,-.055,-.325],chP:[.010,.070,-.480],silR:.021,
    hipP:[.146,-.120,-.250]});
}
function buildSniper(){ // LR-50: chassis bolt action, big scope
  const g=new THREE.Group(),k=new WKit();
  k.p('olv',.050,[[-.060,-.012],[.400,-.012],[.455,-.006],[.700,-.002],[.700,-.030],[.460,-.040],[.205,-.046],[.200,-.066],[.092,-.066],[.084,-.050],[.010,-.050],[-.060,-.034]],.008); // chassis
  k.s('olv',.300,.700,oct(.0285,.026,.018,.010),.004);
  mirX(s=>{for(let i=0;i<5;i++){k.b('drk',.002,.013,.044,s*.0280,.004,.345+i*.070,0);k.b('blk',.0022,.0165,.050,s*.0277,.004,.345+i*.070,.001);}});
  k.l('met',[[-.055,0],[-.055,.0215],[-.045,.0235],[.300,.0235],[.306,.0205]],0,.020,22);                       // round action
  k.rail(-.045,.310,.048,'blk',.030);k.b('blk',.022,.016,.350,0,.040,.130,.003);
  k.b('drk',.012,.022,.090,.0190,.026,.115,.002);                                                             // port
  k.l('met',[[.30,.0185],[.42,.0175],[.44,.0150],[.96,.0128]],0,.020,20);
  for(let i=0;i<6;i++){const a=i*1.047+.5;k.b('drk',.0036,.0022,.40,Math.sin(a)*.0142,.020+Math.cos(a)*.0142,.72,0,0,0,-a);} // flutes
  k.l('blk',[[.955,0],[.955,.0150],[.962,.0225],[.985,.0225],[.990,.0165],[.998,.0165],[1.002,.0225],[1.022,.0225],[1.027,.0165],[1.035,.0165],[1.039,.0225],[1.062,.0225],[1.068,.019],[1.068,.009],[1.05,.009],[1.05,0]],0,.020,20);
  trigger(k,.002,-.050);k.screw(-.0255,-.028,.040);k.screw(-.0255,-.028,.230);k.screw(-.0255,-.024,.300);k.b('wht',.0010,.007,.036,-.0258,-.026,.130,0);k.b('org',.0010,.007,.005,-.0258,-.026,.158,0);
  k.p('pol',.036,[[.014,-.042],[.026,-.052],[.020,-.100],[.000,-.158],[-.046,-.154],[-.046,-.132],[-.032,-.095],[-.036,-.060],[-.044,-.032]],.010,0,.9);
  // bipod folded forward
  k.b('blk',.040,.018,.034,0,-.034,.660,.004);mirX(s=>{k.t('met',[[s*.020,-.040,.665],[s*.022,-.044,.78],[s*.022,-.047,.86]],.0058,8);k.t('blk',[[s*.022,-.044,.78],[s*.022,-.047,.86]],.0080,8);k.e('rub',s*.022,-.047,.872,.009,.009,.012,8);});
  // scope
  const SY=.099;
  for(const f of [.085,.215]){k.b('blk',.030,.022,.026,0,.062,f,.003);k.s('blk',f-.013,f+.013,circ(.0265,22),.002,0,SY,circ(.0205,22));k.cx('stl',.0035,.044,0,SY-.012,f+.006,8);}
  k.l('blk',[[-.060,.0205],[-.060,.0275],[-.018,.0275],[-.006,.0215],[.255,.0215],[.300,.0335],[.395,.0335],[.395,.0295],[.30,.0290]],0,SY,26);
  k.l('met',[[-.040,.0282],[-.022,.0282]],0,SY,26);k.l('org',[[.384,.0340],[.388,.0340]],0,SY,26);
  k.cy('blk',.0145,.026,0,SY+.030,.150,18,.0165);k.cy('stl',.0125,.004,0,SY+.0445,.150,18);k.cx('blk',.0145,.024,.032,SY,.150,18);k.cx('blk',.0145,.022,-.031,SY,.150,18);k.cx('stl',.0100,.003,-.0425,SY,.150,18);
  for(let i=0;i<10;i++){const a=i*.628;k.b('drk',.002,.020,.002,Math.sin(a)*.0156,SY+.031,.150+Math.cos(a)*.0156,0);}
  const st=new WKit();st.p('olv',.040,[[-.055,-.004],[-.110,-.010],[-.300,-.006],[-.308,-.020],[-.308,-.110],[-.290,-.118],[-.215,-.092],[-.150,-.050],[-.055,-.034]],.008,0,.9);
  st.p('olv',.036,[[-.105,.030],[-.255,.034],[-.262,.022],[-.255,.004],[-.105,.000]],.009,0,.9);for(const f of [-.14,-.22])st.cy('stl',.006,.03,0,-.004,f,10);st.b('rub',.042,.120,.020,0,-.058,-.316,.006);st.c('stl',.006,.05,0,-.004,-.18,8);
  const mk=new WKit();mk.p('blk',.032,[[.112,.02],[.194,.02],[.196,-.075],[.118,-.080]],.004);mirX(s=>mk.b('blk',.003,.050,.05,s*.0158,-.040,.154,.001));mk.b('pol',.036,.012,.090,0,-.080,.157,.003,-.05);mk.b('cop',.014,.012,.066,0,.022,.152,.004);
  const bk=new WKit();bk.l('stl',[[-.03,0],[-.03,.0125],[-.026,.0140],[.10,.0140],[.10,0]],0,0,14);bk.c('blk',.0165,.026,0,0,-.040,14);bk.t('stl',[[.012,0,.0],[.034,-.010,-.003],[.056,-.026,-.008]],.0060,8);bk.e('blk',.063,-.031,-.010,.0135,.0135,.017,12);
  k.mesh(g);const stock=st.mesh(g),mag=wGroup(g,0,-.050,0);mk.mesh(mag);const bolt=wGroup(g,0,.020,.030);bk.mesh(bolt);
  const lz=new THREE.Mesh(new THREE.CircleGeometry(.0205,26),LENS[3]);lz.position.set(0,SY,.052);lz.renderOrder=3;g.add(lz);const lo=new THREE.Mesh(new THREE.CircleGeometry(.0295,26),LENS[3]);lo.position.set(0,SY,-.385);lo.rotation.y=Math.PI;lo.renderOrder=3;g.add(lo);
  const rh=rHand(g,0,-.090,-.012),lh=lHand(g,'fore',0,.000,.50);
  return wDone({g,rh,lh,magM:mag,bolt,hideAds:[stock],mz:1.075,bore:.020,magP:[.006,-.030,-.345],silR:.025,hipP:[.150,-.142,-.260],adsP:[0,-SY,-.26],bolP:[.050,.085,-.030]});
}
function buildLmg(){ // MG-58: belt fed, box under the receiver
  const g=new THREE.Group(),k=new WKit();
  k.p('met',.064,[[-.060,-.030],[.350,-.030],[.350,.034],[-.060,.034]],.006);
  k.p('blk',.066,[[-.055,-.012],[.345,-.012],[.345,-.004],[-.055,-.004]],.002);k.p('met',.048,[[-.055,-.026],[.200,-.026],[.196,-.050],[.012,-.056],[-.055,-.044]],.005);
  mirX(s=>{for(let i=0;i<6;i++)k.cx('stl',.0042,.003,s*.0325,.018,-.030+i*.066,8);});
  k.s('blk',.345,.560,oct(.030,.030,.030,.012),.004,0,.006);
  mirX(s=>{for(let i=0;i<4;i++)for(const y of [.018,-.008])k.b('drk',.002,.013,.026,s*.0296,y,.375+i*.050,0);});
  k.b('pol',.050,.026,.200,0,-.036,.452,.008);
  k.l('blk',[[.555,.016],[.80,.0145],[.804,.0185],[.835,.0185],[.838,.0125],[.905,.0125]],0,.012,18);
  for(let i=0;i<7;i++)k.l('blk',[[.585+i*.028,.0145],[.587+i*.028,.0195],[.592+i*.028,.0195],[.594+i*.028,.0145]],0,.012,18); // cooling rings
  k.l('met',[[.900,0],[.900,.0135],[.950,.0195],[.956,.0195],[.956,.0150],[.930,.0100],[.930,0]],0,.012,18);
  k.l('blk',[[.56,.0095],[.80,.0095]],0,-.022,12);
  k.b('blk',.012,.030,.012,0,.036,.820,.002);k.b('blk',.004,.022,.005,0,.060,.820,.001);                      // front sight
  k.b('blk',.014,.020,.020,-.018,.040,.565,.003);k.t('met',[[-.018,.044,.565],[-.040,.074,.550],[-.046,.082,.500],[-.046,.082,.440]],.0050,8);k.t('pol',[[-.046,.082,.530],[-.046,.082,.430]],.0125,12); // carrying handle, turned left
  mirX(s=>{k.t('met',[[s*.018,-.030,.800],[s*.024,-.040,.70],[s*.024,-.044,.600]],.0062,8);k.e('rub',s*.024,-.044,.590,.0095,.0095,.014,8);});k.b('blk',.048,.016,.020,0,-.020,.812,.004); // bipod folded back
  trigger(k,.004,-.054);k.cx('stl',.0085,.006,-.0265,-.034,.020,14);k.b('stl',.005,.007,.028,-.0295,-.034,.030,.002,.35);
  k.p('pol',.035,[[.012,-.046],[.026,-.056],[.020,-.104],[-.002,-.162],[-.048,-.156],[-.046,-.136],[-.032,-.099],[-.036,-.062],[-.042,-.040]],.009,0,.9);
  k.b('drk',.002,.009,.13,.0325,.004,.220,0);k.b('stl',.024,.010,.014,.044,.004,.262,.003);k.b('org',.0010,.006,.030,-.0336,.0225,.010,0);k.b('wht',.0010,.006,.020,-.0336,.0225,-.022,0);
  k.b('blk',.012,.014,.10,-.038,.030,.180,.003);                                                             // feed lip
  // feed cover (opens during the reload)
  const cv=new WKit();cv.p('met',.058,[[0,-.006],[.250,-.006],[.250,.010],[.235,.020],[.020,.022],[0,.014]],.006);cv.rail(.015,.232,.027);cv.b('blk',.030,.006,.018,0,.012,.254,.002);for(let i=0;i<4;i++)cv.b('blk',.0595,.003,.010,0,.006,.05+i*.05,.001);
  const st=new WKit();st.p('pol',.042,[[-.058,.030],[-.290,.024],[-.300,.012],[-.300,-.104],[-.280,-.112],[-.200,-.080],[-.110,-.034],[-.058,-.034]],.010,0,.9);st.b('rub',.044,.130,.018,0,-.042,-.306,.006);st.p('blk',.0425,[[-.120,.010],[-.240,.006],[-.240,-.030],[-.150,-.018]],.002);
  // ammo box with the belt
  const mk=new WKit();mk.p('olv',.086,[[.090,-.034],[.226,-.034],[.230,-.050],[.230,-.168],[.218,-.178],[.098,-.178],[.086,-.168],[.086,-.050]],.007,-.016);
  mk.b('olv',.090,.010,.140,-.016,-.054,.158,.003);mk.b('olv',.004,.080,.090,-.0605,-.116,.158,.004);mk.b('wht',.0012,.012,.050,-.0632,-.100,.158,0);mk.b('org',.0012,.006,.050,-.0632,-.118,.158,0);mk.b('blk',.050,.008,.020,-.016,-.030,.158,.002);
  const bt=new WKit();for(let i=0;i<9;i++){const a=i/8,x=-.028-.052*Math.sin(a*1.9),y=.036-.080*a+.018*Math.sin(a*3.1);bt.l('brs',[[-.034,0],[-.034,.0062],[.012,.0062],[.018,.0042],[.022,.0042],[.022,0]],x,y,10);bt.l('cop',[[.022,.0040],[.040,.0005]],x,y,10);bt.b('drk',.011,.0135,.010,x,y,-.010,.001);}
  k.mesh(g);const stock=st.mesh(g),mag=wGroup(g);mk.mesh(mag);const belt=wGroup(mag,0,0,.180);bt.mesh(belt);const cover=wGroup(g,0,.042,-.010);cv.mesh(cover);
  const rh=rHand(g,0,-.094,-.012),lh=lHand(g,'fore',0,-.018,.455);
  return wDone({g,rh,lh,magM:mag,belt,cover,hideAds:[stock],mz:.958,bore:.012,railY:.0755,railF:.140,sight0:'holo',grF:.45,grY:-.050,magP:[-.030,-.140,-.295],chP:[.010,.105,-.280],silR:.024,
    hipP:[.150,-.135,-.240]});
}
function buildShotgun(){ // M12: walnut and steel
  const g=new THREE.Group(),k=new WKit();
  k.p('met',.050,[[-.045,-.030],[-.020,-.044],[.180,-.044],[.262,-.034],[.262,.034],[.250,.042],[.000,.042],[-.045,.018]],.009);
  k.b('drk',.003,.024,.076,.0242,.008,.140,.001);k.b('stl',.003,.016,.068,.0250,.008,.140,.001);
  k.p('drk',.026,[[.085,-.046],[.175,-.046],[.165,-.040],[.095,-.040]],.001);                                    // loading port
  k.l('blk',[[.255,.0170],[.270,.0170],[.274,.0148],[.885,.0140],[.890,.0125],[.890,.0095],[.870,.0095],[.870,0]],0,.020,20);
  k.l('blk',[[.255,.0150],[.740,.0142],[.744,.0160],[.772,.0160],[.780,.0120],[.780,0]],0,-.013,18);            // tube magazine
  k.b('blk',.016,.046,.022,0,.004,.720,.004);k.l('met',[[.712,.0180],[.716,.0195],[.726,.0195],[.730,.0180]],0,.020,18);
  k.p('blk',.010,[[.010,.040],[.840,.034],[.840,.039],[.010,.047]],.0015);for(let i=0;i<26;i++)k.b('drk',.0104,.0014,.006,0,.0465-i*.0003,.03+i*.031,0); // vent rib
  k.b('blk',.020,.012,.018,0,.050,.018,.002);mirX(s=>k.b('blk',.0055,.012,.010,s*.0068,.060,.018,.001));k.b('blk',.006,.012,.012,0,.044,.838,.001);k.e('brs',0,.0530,.838,.0046,.0046,.006,10);
  mirX(s=>{k.screw(s*.0245,-.024,.060);k.screw(s*.0245,-.024,.205);});k.b('stl',.0014,.030,.120,-.0252,.004,.140,.003);k.b('drk',.0018,.020,.100,-.0254,.004,.140,.002);
  // side saddle with spare shells
  k.b('pol',.006,.034,.150,-.0285,.004,.120,.002);for(let i=0;i<5;i++){k.cy('red',.0098,.044,-.0410,.010,.060+i*.030,12);k.cy('brs',.0102,.012,-.0410,-.016,.060+i*.030,12);k.b('pol',.024,.008,.024,-.0400,.006,.060+i*.030,.002);}
  trigger(k,.004,-.044);k.cx('red',.0050,.054,0,-.020,-.012,10);
  k.p('wod',.036,[[.004,-.034],[.018,-.048],[.010,-.096],[-.016,-.146],[-.056,-.138],[-.050,-.120],[-.040,-.086],[-.044,-.054],[-.050,-.020]],.011,0,.9);
  const st=new WKit();st.p('wod',.042,[[-.044,.012],[-.300,-.020],[-.308,-.034],[-.308,-.138],[-.294,-.146],[-.110,-.074],[-.060,-.060],[-.044,-.040]],.012,0,.9);st.b('rub',.044,.128,.020,0,-.084,-.316,.007);
  const pk=new WKit();pk.l('wod',[[.395,.018],[.398,.0275],[.410,.030],[.560,.030],[.572,.0275],[.575,.018]],0,-.012,20);for(let i=0;i<7;i++)pk.l('drk',[[.425+i*.020,.0285],[.427+i*.020,.0309],[.432+i*.020,.0309],[.434+i*.020,.0285]],0,-.012,20);
  mirX(s=>pk.b('stl',.0035,.010,.15,s*.0175,-.006,.330,.001));
  k.mesh(g);const stock=st.mesh(g),pump=wGroup(g);pk.mesh(pump);
  const rh=rHand(g,0,-.086,-.018),lh=lHand(g,'fore',0,-.012,.490);
  const sk=new WKit();sk.l('red',[[-.024,0],[-.024,.0098],[.022,.0098],[.022,0]],0,0,12);sk.l('brs',[[-.036,0],[-.036,.0108],[-.032,.0104],[-.022,.0100]],0,0,12);const shell=wGroup(lh,.004,-.012,.500);sk.mesh(shell);shell.visible=false;
  return wDone({g,rh,lh,pump,shell,hideAds:[stock],mz:.895,bore:.020,magP:[.0,-.045,-.370],silR:.024,hipP:[.146,-.118,-.250],adsP:[0,-.0608,-.255],railY:.052,railF:.100});
}
function pistolModel(){
  const g=new THREE.Group(),k=new WKit();
  // frame with rail, grip, magazine base
  k.p('pol',.027,[[-.030,-.010],[.182,-.010],[.182,-.030],[.120,-.036],[.112,-.040],[-.012,-.038],[-.044,-.026],[-.048,-.012]],.005);
  k.rail(.118,.180,-.036,'pol',.022,0,Math.PI);
  k.p('pol',.031,[[.008,-.034],[.016,-.042],[.012,-.090],[-.002,-.142],[-.046,-.136],[-.044,-.110],[-.034,-.080],[-.040,-.050],[-.046,-.030]],.008,0,.9);
  mirX(s=>{for(let i=0;i<9;i++)k.b('drk',.0012,.0030,.032,s*.0154,-.062-i*.0078,-.018-i*.0018,0,.24);});
  trigger(k,.002,-.038,'pol');
  k.b('stl',.004,.006,.020,-.0145,-.021,.030,.0015);k.b('stl',.0035,.007,.026,-.0145,-.019,.062,.0015);k.cx('stl',.0055,.004,-.0160,-.052,.010,10);k.cx('drk',.0025,.0285,0,-.028,.050,8);
  // slide
  const sl=new THREE.Group(),s=new WKit();
  s.s('met',-.012,.196,[[.0142,-.014],[.0142,.010],[.0098,.0175],[-.0098,.0175],[-.0142,.010],[-.0142,-.014]],.0025);
  mirX(q=>{for(let i=0;i<6;i++)s.b('drk',.0018,.022,.0034,q*.0140,-.001,.000+i*.0068,0,.12);for(let i=0;i<4;i++)s.b('drk',.0018,.022,.0034,q*.0140,-.001,.160+i*.0068,0,.12);});
  s.b('stl',.018,.010,.044,.0040,.0118,.092,.002);s.b('drk',.012,.004,.036,.006,.0168,.092,.001);                         // barrel in the port
  s.b('blk',.020,.0085,.011,0,.0205,.002,.0015);mirX(q=>{s.b('blk',.0055,.0075,.009,q*.0062,.0262,.002,.001);s.e('wht',q*.0062,.0262,-.0035,.0017,.0017,.001,8);});
  s.b('blk',.0045,.0105,.010,0,.0225,.184,.001);s.e('org',0,.0258,.1788,.0018,.0018,.001,8);s.b('wht',.0008,.004,.020,-.0143,.0045,.120,0);
  s.mesh(sl);k.c('stl',.0072,.030,0,.0015,.190,14);k.c('drk',.0048,.004,0,.0015,.2045,12);k.c('drk',.0048,.012,0,-.0095,.194,10);
  const mk=new WKit();mk.p('met',.020,[[-.030,-.020],[.004,-.020],[-.004,-.118],[-.038,-.112]],.003);mk.p('pol',.032,[[-.050,-.132],[.002,-.139],[.004,-.149],[-.050,-.146]],.004);mk.b('brs',.009,.008,.022,0,-.018,-.012,.002);
  k.mesh(g);g.add(sl);const mag=wGroup(g);mk.mesh(mag);
  return {g,slide:sl,magM:mag};
}
function buildPistol(shield){
  const m=pistolModel(),rh=rHand(m.g,0,-.070,-.012,{rx:.18,dir:new V3(.24,-.62,1)}),lh=shield?null:lHand(m.g,'pist',0,-.070,-.012,{rx:.18,dir:new V3(-.42,-.62,1),len:.42});
  return wDone({...m,rh,lh:lh||undefined,mz:.206,bore:.0015,magP:[.0,-.075,-.030],silR:.0165,hipP:[.108,-.108,-.315],adsP:[0,-.0275,-.36],railY:.018,railF:.045});
}
function buildMagnum(){ // "Giudice" .44: stainless revolver
  const g=new THREE.Group(),k=new WKit();
  k.p('stl',.028,[[-.052,.018],[-.040,.030],[.118,.030],[.118,.014],[.108,.012],[.108,-.036],[.112,-.050],[.000,-.050],[-.020,-.046],[-.046,-.030],[-.058,-.004]],.004); // frame (the window is covered by the cylinder)
  k.p('stl',.022,[[.112,.030],[.345,.030],[.345,.016],[.332,-.022],[.312,-.028],[.112,-.030]],.005);              // barrel with full underlug
  k.l('stl',[[.112,.0145],[.340,.0140],[.346,.0125],[.346,.0070],[.325,.0070],[.325,0]],0,.010,20);k.c('drk',.0068,.004,0,.010,.330,12);
  k.p('stl',.010,[[-.030,.028],[.340,.028],[.340,.037],[-.030,.037]],.0015);for(let i=0;i<5;i++)k.b('drk',.0112,.0050,.024,0,.0305,.140+i*.040,.001); // vented rib
  k.p('blk',.0045,[[.300,.036],[.336,.036],[.334,.050],[.324,.050]],.001);k.b('red',.0047,.007,.004,0,.0455,.3185,.0008,.55);k.b('blk',.018,.010,.018,0,.0400,-.022,.0015);mirX(s=>k.b('blk',.0060,.008,.010,s*.0060,.0475,-.024,.001));
  trigger(k,.002,-.046,'stl');k.cx('stl',.0050,.005,-.015,.000,-.020,10);k.b('stl',.005,.014,.018,-.0155,-.004,-.012,.002);k.screw(-.0140,-.036,.020,.0035);k.screw(-.0140,-.030,.080,.0035);
  k.p('wod',.034,[[-.020,-.040],[.000,-.050],[.006,-.072],[.002,-.100],[.000,-.140],[-.010,-.156],[-.052,-.150],[-.050,-.120],[-.038,-.085],[-.044,-.055],[-.052,-.030]],.012,0,.9);mirX(s=>{k.cx('brs',.0075,.003,s*.0168,-.098,-.022,14);});
  const hk=new WKit();hk.p('stl',.009,[[-.006,-.010],[.008,-.008],[.006,.020],[-.004,.032],[-.024,.040],[-.026,.033],[-.012,.022]],.002);for(let i=0;i<3;i++)hk.b('drk',.0095,.0012,.003,0,.0385,-.0215+i*.004,0);
  const ck=new WKit();ck.l('stl',[[0,0],[0,.0255],[.003,.0280],[.078,.0280],[.086,.0245],[.086,0]],0,0,30);
  for(let i=0;i<6;i++){const a=i*1.0472;ck.e('drk',Math.sin(a+.5236)*.0292,Math.cos(a+.5236)*.0292,.055,.0058,.0058,.032,8);ck.c('brs',.0082,.004,Math.sin(a)*.0165,Math.cos(a)*.0165,-.001,12);ck.c('drk',.0022,.0046,Math.sin(a)*.0165,Math.cos(a)*.0165,-.0014,8);ck.c('cop',.0066,.006,Math.sin(a)*.0165,Math.cos(a)*.0165,.085,10);}
  k.mesh(g);const hammer=wGroup(g,0,-.003,-.040);hk.mesh(hammer);
  const crane=wGroup(g,-.004,-.034,.014),cyl=wGroup(crane,.004,.026,0);ck.mesh(cyl);const ak=new WKit();ak.b('stl',.008,.026,.010,.002,.014,.092,.002);ak.mesh(crane);
  const rh=rHand(g,0,-.082,-.016,{rx:.18,dir:new V3(.24,-.62,1)}),lh=lHand(g,'pist',0,-.082,-.016,{rx:.18,dir:new V3(-.42,-.62,1),len:.42});
  const lk=new WKit();lk.c('blk',.021,.014,0,0,-.030,18);for(let i=0;i<6;i++){const a=i*1.0472;lk.l('brs',[[-.022,0],[-.022,.0075],[.010,.0075],[.014,.0060],[.022,.002]],Math.sin(a)*.0165,Math.cos(a)*.0165,10);}const loader=wGroup(lh,-.034,-.030,.050);lk.mesh(loader);loader.visible=false;
  return wDone({g,rh,lh,crane,cyl,hammer,loader,mz:.350,bore:.010,magP:[-.02,.030,-.02],hipP:[.112,-.115,-.32],adsP:[0,-.0505,-.37]});
}
function buildLauncher(){ // LR-7: shoulder tube, rocket in front
  const g=new THREE.Group(),k=new WKit();
  const st=new WKit();st.l('olv',[[-.420,.0400],[-.420,.0520],[-.405,.0520],[-.330,.0360],[-.320,.0360],[-.320,.0325]],0,.030,24);     // venturi
  st.l('olv',[[-.325,.0330],[-.322,.0375],[.045,.0375]],0,.030,26);for(const f of [-.250,-.060])st.l('blk',[[f-.010,.0370],[f-.008,.0405],[f+.008,.0405],[f+.010,.0370]],0,.030,26);
  st.l('wod',[[-.200,.0380],[-.196,.0440],[-.090,.0440],[-.086,.0380]],0,.030,24);                                // heat guard
  k.l('drk',[[.040,0],[.040,.0370]],0,.030,26);k.l('olv',[[.040,.0370],[.042,.0375],[.520,.0375],[.522,.0330],[.500,.0320],[.300,.0300]],0,.030,26);
  for(const f of [.052,.180,.360,.500])k.l('blk',[[f-.010,.0370],[f-.008,.0405],[f+.008,.0405],[f+.010,.0370]],0,.030,26);
  k.l('org',[[.462,.0380],[.474,.0380]],0,.030,26);k.l('org',[[.480,.0380],[.484,.0380]],0,.030,26);
  k.b('wht',.0010,.010,.060,-.0378,.034,.250,0);k.b('wht',.0010,.004,.040,-.0378,.022,.260,0);k.b('org',.0010,.010,.008,-.0378,.034,.206,0);
  k.p('blk',.030,[[-.050,-.004],[.150,-.004],[.150,-.022],[.140,-.034],[.010,-.050],[-.046,-.044]],.005);
  trigger(k,.004,-.046);k.p('pol',.034,[[.012,-.040],[.026,-.050],[.020,-.100],[.000,-.158],[-.044,-.154],[-.044,-.132],[-.032,-.095],[-.036,-.060],[-.042,-.036]],.009,0,.9);
  k.b('blk',.022,.014,.050,0,-.014,.330,.003);k.p('pol',.030,[[.312,-.016],[.352,-.016],[.346,-.050],[.350,-.112],[.312,-.112],[.316,-.050]],.009,0,.9); // front grip
  // sight box on the left side
  k.b('blk',.030,.016,.050,-.046,.044,.130,.003);k.s('blk',.075,.200,rrect(.050,.056,.008),.004,-.078,.066,rrect(.038,.042,.005));k.b('blk',.018,.014,.060,-.078,.099,.140,.003);k.cx('stl',.0075,.006,-.106,.072,.150,14);k.b('org',.006,.002,.020,-.078,.1065,.140,0);
  const rk=new WKit();rk.l('blk',[[.300,.0190],[.500,.0190],[.520,.0260],[.540,.0260]],0,0,20);rk.l('olv',[[.525,.0250],[.545,.0440],[.560,.0465],[.620,.0465],[.735,.0150]],0,0,24);rk.l('org',[[.566,.0470],[.578,.0470]],0,0,24);rk.l('stl',[[.733,.0150],[.750,.0125],[.768,.0060],[.768,0]],0,0,16);
  k.mesh(g);const tail=st.mesh(g),rocket=wGroup(g,0,.030,0);rk.mesh(rocket);
  const ln=new THREE.Mesh(new THREE.PlaneGeometry(.038,.042),LENS[1]);ln.position.set(-.078,.066,-.120);ln.renderOrder=3;g.add(ln);
  const rh=rHand(g,0,-.090,-.012),lh=lHand(g,'fist',0,-.064,.330,{mirror:true,dir:mirDir(LHD)});
  return wDone({g,rh,lh,rocket,hideAds:[tail],mz:.80,bore:.030,magP:[0,.075,.140],hipP:[.168,-.155,-.30],adsP:[.078,-.066,-.23],hipRot:.02});
}
function buildKnife(){
  const g=new THREE.Group(),k=new WKit(),bl=[[.020,-.013],[.150,-.016],[.200,-.008],[.238,.010],[.170,.013],[.150,.017],[.020,.017]];
  k.p('bld',.0065,bl,.003);k.p('drk',.0068,[[.050,.004],[.140,.004],[.146,.008],[.140,.011],[.050,.011]],.0005);          // fuller
  for(let i=0;i<7;i++)k.b('drk',.0070,.005,.004,0,.0165,.040+i*.013,0,.5);                                              // saw back
  k.p('blk',.018,[[.006,-.034],[.020,-.034],[.022,.026],[.012,.030],[.006,.026]],.003);
  k.p('rub',.026,[[.008,-.015],[.008,.016],[-.040,.019],[-.110,.016],[-.122,.008],[-.122,-.014],[-.108,-.017],[-.080,-.011],[-.050,-.017],[-.020,-.012]],.008,0,.9);for(let i=0;i<4;i++)k.b('org',.0266,.003,.004,0,.004,-.030-i*.018,.001);
  k.p('stl',.018,[[-.120,-.013],[-.120,.012],[-.134,.008],[-.134,-.009]],.003);
  // hammer grip: the blade goes up through the fist, leaning forward and to the left
  const q=wGroup(g),kn=wGroup(q);kn.scale.set(1,1,1/.72);kn.rotation.set(Math.PI/2,.75,0,'YXZ');kn.position.set(-.002,.052,-.012);k.mesh(kn);
  const h=wGroup(g);kHand(new WKit(),'fist',0,0,0,{dir:new V3(.36,-.95,.60),vz:1}).mesh(h);q.rotation.set(-.62,.15,.42);h.rotation.copy(q.rotation);
  return wDone({g,rh:h,mz:.2,hipP:[.150,-.120,-.36],adsP:[.150,-.120,-.36],hipRot:.05});
}
// thrown weapons share the hand; the body changes
function thrownKit(kind,k=new WKit()){
  if(kind==='gren'){k.e('olv',0,0,0,.037,.043,.037/.72,16);for(let i=-2;i<=2;i++)k.cy('drk',Math.sqrt(1-(i*.24)**2)*.0374,.0022,0,i*.0135,0,22);k.cy('stl',.013,.018,0,.046,0,14);k.b('stl',.012,.010,.030,0,.057,.004,.002);}
  else if(kind==='flash'){k.cy('met',.024,.082,0,0,0,20);for(const y of [-.040,.040])k.cy('stl',.0285,.010,0,y,0,6);for(let i=0;i<6;i++)for(const y of [-.018,.004,.022])k.push('drk',new THREE.SphereGeometry(1,8,6),Math.sin(i*1.047)*.0235,y,Math.cos(i*1.047)*.0235,0,0,0,.0052,.0062,.0052);k.cy('stl',.012,.016,0,.052,0,12);k.b('stl',.012,.010,.030,0,.061,.004,.002);}
  else if(kind==='molo'){ // bottle with a burning rag
    k.push('olv',toCreasedNormals(new THREE.LatheGeometry([[.0001,-.052],[.026,-.052],[.029,-.048],[.029,.010],[.024,.026],[.0125,.040],[.0110,.066],[.0135,.068],[.0135,.074],[.0001,.074]].map(q=>new THREE.Vector2(...q)),22),.6));k.cy('org',.0295,.030,0,-.018,0,22);k.cy('wht',.0297,.004,0,.000,0,22);k.cy('wht',.0297,.004,0,-.036,0,22);
    k.push('gla',wTube([[0,.068,0],[.004,.092,.002],[.016,.104,.004],[.026,.092,.006]],[.0095,.0110,.0100,.0050],8,.12));k.e('org',.027,.088,-.006,.0060,.0085,.0060,8);return k;}
  else{k.cy('gry',.0285,.094,0,0,0,22);k.cy('wht',.0288,.012,0,.018,0,22);k.cy('org',.0288,.006,0,.030,0,22);for(const y of [-.046,.046])k.cy('stl',.0295,.005,0,y,0,22);k.cy('stl',.012,.016,0,.056,0,12);k.b('stl',.012,.010,.030,0,.065,.004,.002);}
  const y=kind==='gren'?.050:kind==='flash'?.054:.058;
  k.t('stl',[[.004,y+.010,.010],[.016,y,.034],[.030,y-.040,.036]],.0036,6);                                              // lever
  k.push('stl',new THREE.TorusGeometry(.012,.0017,6,16),-.020,y+.006,.006,0,.6,0);return k;
}
function buildThrown(kind){
  const g=new THREE.Group(),b=wGroup(g,-.004,.012,.012);thrownKit(kind).mesh(b);const h=wHand(g,'fist',0,0,0,{dir:RHD});
  return wDone({g,rh:h,body:b,mz:.05,hipP:[.125,-.105,-.34],adsP:[.110,-.090,-.36],hipRot:.12});
}
// ---------------------------------------------------------------- table
// auto: hold to fire · burst: rounds per pull · fall [from,to,share]: damage drop with distance · rec: horizontal recoil of the successive shots · rl: reload animation
// pen: goes through wood (1) or bodies too (2) · fl: size of the flash · sc: size of the case · adsK: aiming speed · spd: walking speed
// hs: metres within which one shot to the head kills a human (beyond: two shots)
const W=[
  {...buildRifle(),id:'rifle',desc:'Tuttofare: preciso a media distanza e facile da controllare.',short:'Fucile',name:"Fucile d'assalto VK-7",cls:'assalto',cost:0,key:'rifle',auto:true,rpm:680,dmg:26,mag:30,res0:150,resMax:240,reload:2.1,spread:.0045,adsSpread:.001,bloom:.0022,kick:.013,rec:[0,.2,-.3,.4,.6,.3,-.4,-.8,-.5,.2],pellets:1,adsFov:46,range:400,hs:42,fall:[45,110,.75],pen:1,rl:'mag',fl:1,sc:1,adsK:1,spd:1,vrs:.72},
  {...buildPistol(),id:'pistol',desc:'Munizioni illimitate: ti salva quando il resto è scarico.',short:'Pistola',name:'Pistola P9',cls:'pistola',cost:0,key:'pistol',auto:false,rpm:420,dmg:40,mag:12,res0:Infinity,resMax:Infinity,reload:1.4,spread:.006,adsSpread:.0015,bloom:.004,kick:.03,rec:[.2,-.3,.4,-.2],pellets:1,adsFov:58,range:250,hs:22,fall:[20,50,.6],rl:'mag',fl:.7,sc:.8,adsK:1.3,spd:1.05,vrs:1.15},
  {...buildKnife(),id:'knife',desc:'Veloce e silenzioso, per chi ti arriva addosso.',short:'Coltello',name:'Coltello da combattimento',cls:'corpo',cost:0,key:'knife',melee:true,auto:false,rpm:130,dmg:55,mag:Infinity,res0:Infinity,resMax:Infinity,reload:1,spread:0,adsSpread:0,bloom:0,kick:0,pellets:1,adsFov:75,range:2.4,adsK:1,spd:1.08,vrs:.85},
  {...buildShotgun(),id:'shotgun',desc:'Un colpo solo da vicino basta. Oltre i 20 metri lascia perdere.',short:'Pompa',name:'Fucile a pompa M12',cls:'pesante',cost:1800,key:'shotgun',auto:false,rpm:68,dmg:13,mag:7,res0:28,resMax:56,reload:.55,spread:.042,adsSpread:.03,bloom:0,kick:.07,rec:[.3,-.3],pellets:10,adsFov:60,range:90,hs:10,fall:[9,32,.35],rl:'shell',fl:1.5,sc:1.6,adsK:.95,spd:.97,vrs:.72},
  {...buildPistol(true),id:'shield',desc:'Avanza al riparo dello scudo; abbassato, protegge la schiena.',short:'Scudo',name:'Pistola + scudo balistico',cls:'pistola',cost:2500,key:'pistol',shield:true,auto:false,rpm:420,dmg:36,mag:12,res0:48,resMax:96,reload:1.5,spread:.006,adsSpread:.002,bloom:.004,kick:.025,rec:[.2,-.3,.4,-.2],pellets:1,adsFov:60,range:250,hs:22,fall:[20,50,.6],rl:'mag',fl:.7,sc:.8,adsK:1,spd:.95,vrs:1.15},
  {...buildThrown('gren'),id:'gren',desc:'Rimbalza ed esplode dopo due secondi: stana chi sta al coperto.',short:'Granate',name:'Granate a frammentazione',cls:'lancio',cost:0,key:'grenade',grenade:true,gk:0,auto:false,rpm:60,dmg:0,mag:1,res0:2,resMax:5,reload:.9,spread:0,adsSpread:0,bloom:0,kick:0,pellets:1,adsFov:75,range:1,adsK:1,spd:1.03,vrs:1.2},
  {...buildSmg(),id:'smg',desc:'Cadenza alta e mano leggera: per correre dentro gli edifici.',short:'Mitraglietta',name:'Mitraglietta SC-9 Vespa',cls:'smg',cost:1500,key:'smg',auto:true,rpm:920,dmg:19,mag:34,res0:170,resMax:306,reload:1.75,spread:.0085,adsSpread:.0028,bloom:.0014,kick:.0085,rec:[.3,-.2,.5,-.6,.2,.6,-.5],pellets:1,adsFov:54,range:200,hs:25,fall:[15,42,.5],rl:'mag',fl:.75,sc:.8,adsK:1.35,spd:1.07,vrs:.85},
  {...buildSniper(),id:'sniper',desc:'Un colpo, un nemico, a qualsiasi distanza. Lento in tutto il resto.',short:'Cecchino',name:'Fucile di precisione LR-50 Orizzonte',cls:'precisione',cost:5500,key:'sniper',scope:true,auto:false,rpm:46,dmg:135,mag:5,res0:25,resMax:40,reload:2.9,spread:.05,adsSpread:.0001,bloom:0,kick:.085,rec:[.25,-.2,.3],pellets:1,adsFov:17,range:600,hs:1e9,fall:[200,400,.9],pen:2,rl:'mag',fl:1.5,sc:1.7,adsK:.62,spd:.92,vrs:.66},
  {...buildLmg(),id:'lmg',desc:'Cento colpi per tenere una posizione. Pesante da portare.',short:'Mitragliatrice',name:'Mitragliatrice MG-58 Martello',cls:'pesante',cost:4800,key:'lmg',auto:true,rpm:760,dmg:25,mag:100,res0:200,resMax:300,reload:4.6,spread:.013,adsSpread:.0028,bloom:.0009,kick:.0125,rec:[.4,.6,-.3,-.7,.5,-.6,.3,.7,-.5],pellets:1,adsFov:50,range:400,hs:40,fall:[50,120,.75],pen:1,rl:'box',fl:1.25,sc:1.15,adsK:.6,spd:.84,vrs:.66},
  {...buildCarbine(),id:'carbine',desc:'Raffiche da tre molto precise: premia chi mira bene.',short:'Carabina',name:'Carabina CR-3 Tridente',cls:'assalto',cost:2800,key:'carbine',auto:true,burst:3,gap:.27,rpm:950,dmg:32,mag:27,res0:135,resMax:216,reload:2,spread:.0055,adsSpread:.0005,bloom:.0012,kick:.0125,rec:[0,.15,-.2],pellets:1,adsFov:42,range:450,hs:45,fall:[60,140,.8],pen:1,rl:'mag',fl:.95,sc:1,adsK:.95,spd:.99,vrs:.72},
  {...buildMagnum(),id:'magnum',desc:'Pochi colpi, ma due fermano quasi chiunque.',short:'Magnum',name:'Revolver .44 Giudice',cls:'pistola',cost:3200,key:'magnum',auto:false,rpm:165,dmg:88,mag:6,res0:30,resMax:48,reload:2.5,spread:.008,adsSpread:.0008,bloom:.006,kick:.075,rec:[.3,-.25,.2],pellets:1,adsFov:52,range:300,hs:35,fall:[30,80,.6],pen:1,rl:'cyl',fl:1.2,sc:1.2,adsK:1.1,spd:1.03,vrs:1.05},
  {...buildLauncher(),id:'launcher',desc:'Contro mezzi, boss e muri. Pochissimi razzi.',short:'Lanciarazzi',name:'Lanciarazzi LR-7 Tuono',cls:'pesante',cost:7500,key:'launcher',auto:false,rpm:60,dmg:95,mag:1,res0:3,resMax:5,reload:2.9,spread:.02,adsSpread:.001,bloom:0,kick:.06,rec:[.1],pellets:1,adsFov:50,range:300,rl:'rkt',fl:1.8,adsK:.6,spd:.82,vrs:.6},
  {...buildThrown('flash'),id:'flash',desc:'Acceca chi guarda: lanciala, poi entra.',short:'Accecanti',name:'Granate accecanti',cls:'lancio',cost:900,key:'grenade',grenade:true,gk:1,auto:false,rpm:60,dmg:0,mag:1,res0:2,resMax:4,reload:.9,spread:0,adsSpread:0,bloom:0,kick:0,pellets:1,adsFov:75,range:1,adsK:1,spd:1.03,vrs:1.2},
  {...buildThrown('smoke'),id:'smoke',desc:'Una nube che copre la vista per quindici secondi.',short:'Fumogeni',name:'Granate fumogene',cls:'lancio',cost:900,key:'grenade',grenade:true,gk:2,auto:false,rpm:60,dmg:0,mag:1,res0:2,resMax:4,reload:.9,spread:0,adsSpread:0,bloom:0,kick:0,pellets:1,adsFov:75,range:1,adsK:1,spd:1.03,vrs:1.2},
  // second batch (models in 41-weapons-new.js). spinUp: seconds before it fires · mute: always silent · gl: launches grenades · pack: rounds in an ammunition box
  {...buildBull(),id:'bull',short:'Bullpup',desc:'Corto e rapido: spara bene in corsa, si perde da lontano.',name:"Fucile compatto BX-21 Lince",cls:'assalto',cost:2200,key:'rifle',auto:true,rpm:790,dmg:22,mag:30,res0:150,resMax:240,reload:2.35,spread:.0050,adsSpread:.0018,bloom:.0017,kick:.0105,rec:[.1,-.3,.4,.3,-.5,-.2,.5,-.3],pellets:1,adsFov:50,range:350,hs:30,fall:[28,75,.6],pen:1,rl:'mag',fl:.9,sc:.95,adsK:1.2,spd:1.06,vrs:.78},
  {...buildDmr(),id:'dmr',short:'Tiratore',desc:'Un colpo per clic, forte e preciso: la via di mezzo fra fucile e cecchino.',name:'Fucile da tiratore DM-7 Falce',cls:'precisione',cost:4800,key:'rifle',auto:false,rpm:270,dmg:58,mag:15,res0:75,resMax:120,reload:2.4,spread:.011,adsSpread:.0004,bloom:.004,kick:.034,rec:[.2,-.25,.3,-.15],pellets:1,adsFov:32,range:550,hs:90,fall:[80,170,.85],pen:1,rl:'mag',fl:1.15,sc:1.25,adsK:.85,spd:.95,vrs:.68},
  {...buildPdw(),id:'pdw',short:'PDW',desc:'Cinquanta colpi in tre secondi: inonda una stanza, graffia da lontano.',name:'Arma compatta PX-5 Calabrone',cls:'smg',cost:3600,key:'smg',auto:true,rpm:1000,dmg:16,mag:50,res0:200,resMax:350,reload:2.5,spread:.0095,adsSpread:.0036,bloom:.0010,kick:.0068,rec:[.3,-.4,.2,.5,-.6,.3,-.3],pellets:1,adsFov:56,range:180,hs:20,fall:[14,38,.5],rl:'mag',fl:.65,sc:.75,adsK:1.3,spd:1.05,vrs:.9},
  {...buildAuto12(),id:'auto12',short:'Automatico',desc:'Tieni premuto e avanza: meno forte del pompa, ma non smette mai.',name:'Fucile automatico AS-12 Maglio',cls:'pesante',cost:6500,key:'shotgun',auto:true,rpm:200,dmg:8.5,mag:12,res0:36,resMax:60,reload:3.3,spread:.050,adsSpread:.038,bloom:.002,kick:.042,rec:[.4,-.5,.6,-.3],pellets:8,adsFov:60,range:70,hs:7,fall:[8,26,.3],rl:'mag',fl:1.4,sc:1.6,adsK:.85,spd:.9,vrs:.7},
  {...buildMinig(),id:'minig',short:'Rotante',desc:'Le canne girano prima di sparare; poi nessuno resta in piedi. Mira per tenerle pronte.',name:'Mitragliatrice rotante M6 Vulcano',cls:'pesante',cost:12000,key:'lmg',auto:true,rpm:1150,dmg:19,mag:150,res0:150,resMax:300,pack:60,reload:6,spread:.022,adsSpread:.010,bloom:.0004,kick:.0078,rec:[.5,-.6,.3,.7,-.5,-.4,.6],pellets:1,adsFov:58,range:300,hs:25,fall:[35,90,.65],pen:1,rl:'box',fl:1.2,sc:1,adsK:.5,spd:.72,vrs:.62},
  {...buildXbow(),id:'xbow',short:'Balestra',desc:'Muta e micidiale: nessuna vampata, nessun rumore. Un dardo alla volta.',name:'Balestra BL-3 Silenzio',cls:'precisione',cost:5200,key:'xbow',mute:true,auto:false,rpm:60,dmg:125,dmgD:75,mag:1,res0:14,resMax:24,pack:4,reload:1.9,spread:.012,adsSpread:.0006,bloom:0,kick:.022,rec:[.1],pellets:1,adsFov:36,range:160,hs:60,fall:[35,80,.6],pen:1,rl:'xb',fl:0,adsK:.95,spd:1.02,vrs:.72},
  {...buildMpist(),id:'mpist',short:'Raffica',desc:'Una mitraglietta da fondina: venti colpi in un secondo e mezzo.',name:'Pistola automatica MP-9 Sciame',cls:'pistola',cost:1300,key:'pistol',auto:true,rpm:880,dmg:16,mag:20,res0:100,resMax:180,reload:1.6,spread:.013,adsSpread:.005,bloom:.0022,kick:.0125,rec:[.4,-.3,.6,-.7,.5,-.4],pellets:1,adsFov:60,range:130,hs:14,fall:[10,30,.45],rl:'mag',fl:.65,sc:.75,adsK:1.25,spd:1.05,vrs:1.1},
  {...buildSawed(),id:'sawed',short:'Lupara',desc:'Due colpi devastanti a contatto. Oltre dieci metri fa solo rumore.',name:'Lupara LU-2 Vendetta',cls:'pistola',cost:2600,key:'shotgun',auto:false,rpm:210,dmg:14,mag:2,res0:16,resMax:30,reload:2.1,spread:.078,adsSpread:.066,bloom:0,kick:.085,rec:[.5,-.5],pellets:12,adsFov:64,range:45,hs:6,fall:[5,16,.2],rl:'brk',fl:1.7,sc:1.6,adsK:1.15,spd:1.03,vrs:1},
  {...buildAxe(),id:'axe',short:'Ascia',desc:'Lenta, ma un colpo basta per un soldato. Arriva più lontano del coltello.',name:'Ascia tattica Mannaia',cls:'corpo',cost:1500,key:'knife',melee:true,auto:false,rpm:68,dmg:118,dmgD:70,mag:Infinity,res0:Infinity,resMax:Infinity,reload:1,spread:0,adsSpread:0,bloom:0,kick:0,pellets:1,adsFov:75,range:2.9,adsK:1,spd:1.02,vrs:.85},
  {...buildGlaunch(),id:'glaunch',short:'Lanciagranate',desc:'Sei granate ad arco che esplodono all’impatto: ripulisce dietro i ripari.',name:'Lanciagranate LG-6 Grandine',cls:'pesante',cost:9000,key:'launcher',auto:false,rpm:85,dmg:40,mag:6,res0:3,resMax:6,pack:2,reload:.85,spread:.02,adsSpread:.002,bloom:0,kick:.045,rec:[.2,-.2],pellets:1,adsFov:58,range:120,rl:'shell',fl:.8,adsK:.75,spd:.86,vrs:.68},
  {...buildThrown('molo'),id:'molo',short:'Incendiarie',desc:'Si rompe a terra e brucia per sei secondi: chiude un passaggio. Anche a te.',name:'Bottiglie incendiarie',cls:'lancio',cost:1600,key:'grenade',grenade:true,gk:6,auto:false,rpm:60,dmg:0,mag:1,res0:1,resMax:4,reload:.9,spread:0,adsSpread:0,bloom:0,kick:0,pellets:1,adsFov:75,range:1,adsK:1,spd:1.03,vrs:1.2},
];
// ---------------------------------------------------------------- attachments (data + effects + visible part)
// ATT[slot][id] = {name, desc, m:{stat: multiplier}, s:{stat: value}, cost}. attFits(w,slot,id): can this weapon mount it?
const ATT={
  sight:{dot:{name:'Punto rosso',desc:'Mira veloce e pulita',cost:400,m:{adsK:1.08},s:{adsFov:48}},holo:{name:'Olografico',desc:'Reticolo ampio, ottimo in movimento',cost:600,m:{spread:.94},s:{adsFov:46}},x2:{name:'Ottica 2x',desc:'Più ingrandimento, mira più lenta',cost:900,m:{adsK:.85,adsSpread:.75},s:{adsFov:32}}},
  muzzle:{sil:{name:'Silenziatore',desc:'Nessuna vampata, meno rinculo, un po\' meno danno',cost:900,m:{dmg:.93,kick:.88,bloom:.85},s:{quiet:true,fl:0}},brake:{name:'Freno di bocca',desc:'Molto meno rinculo, vampata più grande',cost:700,m:{kick:.74,fl:1.25,adsK:.96},s:{}}},
  mag:{ext:{name:'Caricatore esteso',desc:'+40% colpi, ricarica più lenta',cost:800,m:{mag:1.4,reload:1.12},s:{}},fast:{name:'Caricatore rapido',desc:'Ricarica molto più veloce',cost:800,m:{reload:.74},s:{}}},
  grip:{vert:{name:'Impugnatura verticale',desc:'Più controllo nel tiro continuo',cost:600,m:{kick:.86,bloom:.8},s:{}},angle:{name:'Impugnatura angolata',desc:'Mira più rapida',cost:600,m:{adsK:1.25,spread:.95},s:{}}},
};
const attFits=(w,slot,id)=>!!(ATT[slot]&&(!id||ATT[slot][id])&&(slot==='sight'?w.sight0:slot==='muzzle'?w.silR&&!w.shield&&(w.key!=='shotgun'||id!=='sil'):slot==='mag'?(w.rl==='mag'&&!(w.noExt&&id==='ext'))||(w.rl==='box'&&id==='fast'):w.grF));
const BASEK=['dmg','rpm','mag','reload','spread','adsSpread','bloom','kick','adsFov','adsK','spd','fl','range'];
const wStats=w=>{ // bars of the armoury, 0..1
  const c=v=>Math.round(clamp(v,.04,1)*100)/100;
  if(w.grenade)return {danno:w.gk===0?.8:w.gk===6?.7:.04,cadenza:.2,precisione:.5,controllo:.6,mobilita:.9};
  if(w.melee)return {danno:c(w.dmg/120),cadenza:c(w.rpm/370),precisione:.3,controllo:1,mobilita:c((w.spd-.78)/.3)};
  const shot=w.dmg*w.pellets*(w.rocket||w.gl?2.2:1);
  return {danno:c(Math.sqrt(shot/210)),cadenza:c(w.rpm/1000*(w.burst?.8:1)),precisione:w.pellets>1?.25:c(1-w.adsSpread*40-w.spread*(w.scope?0:22)),controllo:c(1-w.kick*(w.auto?26:7.5)-(w.auto?0:.05)),mobilita:c((w.spd-.78)/.3*.6+(w.adsK-.5)*.45)};
};
function setSight(w,id){ // swaps the optic on the rail and moves the eye behind it
  const P=w.cover||w.g;if(w.sightG){P.remove(w.sightG);w.sightG.traverse(m=>{if(m.isMesh)m.geometry.dispose();});w.sightG=null;}
  if(!w.sight0)return;const S=SIGHTS[id];w.sightG=buildSight(id);w.sightG.position.set(0,w.railY,-w.railF);if(w.cover)w.sightG.position.sub(w.cover.position);P.add(w.sightG); // on the machine gun it opens with the cover
  w.ads=new V3(0,-(w.railY+S.h),-Math.max(.165,S.er-w.railF*.72));
}
function applyAtt(w,a={}){ // a: {sight,muzzle,mag,grip} ids or null. Recomputes the weapon from w.base every time
  for(const k of BASEK)w[k]=w.base[k];w.quiet=!!w.mute;w.att={};
  for(const s in ATT){const id=a[s];if(!id||!ATT[s][id]||!attFits(w,s,id))continue;w.att[s]=id;const A=ATT[s][id];
    for(const k in A.m)if(typeof w[k]==='number')w[k]*=A.m[k];Object.assign(w,A.s);}
  if(isFinite(w.mag))w.mag=Math.round(w.mag);if(w.ammo>w.mag)w.ammo=w.mag;
  if(w.sight0)setSight(w,w.att.sight||w.sight0);
  if(w.attG){w.g.remove(w.attG);w.attG.geometry.dispose();}w.attG=null;const k=new WKit();let mz=w.mzF;
  if(w.silR&&w.att.muzzle==='sil'){const r=w.silR,l=w.key==='pistol'?.15:.21,f=w.mzF-(w.key==='pistol'?.004:.06);k.l('blk',[[f,0],[f,r*.86],[f+.006,r],[f+l-.006,r],[f+l,r*.86],[f+l,r*.35],[f+l-.02,r*.35],[f+l-.02,0]],0,w.bore,22);for(let i=0;i<4;i++)k.l('drk',[[f+.02+i*.012,r*1.004],[f+.026+i*.012,r*1.004]],0,w.bore,22);mz=f+l;}
  else if(w.silR&&w.att.muzzle==='brake'){const r=w.silR*.95,f=w.mzF-.055;k.l('stl',[[f,0],[f,r*.8],[f+.006,r],[f+.016,r],[f+.018,r*.78],[f+.026,r*.78],[f+.028,r],[f+.038,r],[f+.040,r*.78],[f+.048,r*.78],[f+.050,r],[f+.066,r],[f+.070,r*.85],[f+.070,r*.5],[f+.055,r*.5],[f+.055,0]],0,w.bore,20);mz=f+.072;}
  if(w.grF&&w.att.grip==='vert'){k.b('blk',.028,.012,.050,0,w.grY-.004,w.grF,.003);k.p('rub',.027,[[w.grF-.020,w.grY-.006],[w.grF+.020,w.grY-.006],[w.grF+.015,w.grY-.040],[w.grF+.018,w.grY-.092],[w.grF-.016,w.grY-.092],[w.grF-.014,w.grY-.040]],.009,0,.9);}
  else if(w.grF&&w.att.grip==='angle')k.p('rub',.029,[[w.grF-.075,w.grY],[w.grF+.075,w.grY],[w.grF+.075,w.grY-.008],[w.grF-.005,w.grY-.044],[w.grF-.035,w.grY-.044],[w.grF-.075,w.grY-.010]],.008,0,.9);
  if(k.g.length)w.attG=k.mesh(w.g);
  w.muzzle.position.z=-mz;
  if(w.grF){ // the left hand follows the grip
    const v=w.att.grip==='vert';if(v&&!w.lhV){w.lhV=lHand(w.lh,'fist',0,w.grY-.050,w.grF,{mirror:true,dir:mirDir(LHD)}).children[0];w.lh.add(w.lhV);}
    w.lh.children[0].visible=!v;if(w.lhV)w.lhV.visible=v;}
  if(w.magM&&w.rl==='mag')w.magM.scale.y=w.att.mag==='ext'?1.32:1;
  w.stats=wStats(w);return w;
}
// ballistic shield: plate with a small glass window; the pistol muzzle pokes through it
const shieldG=new THREE.Group();shieldG.position.z=-.55;shieldG.visible=false;vm.add(shieldG);
{const k=new WKit(),W0=.92;
 k.s('blk',-.014,.014,rrect(W0,1.20,.07,5),.006,0,-.20,rrect(.42,.19,.025).map(q=>[q[0],q[1]+.215]));
 k.s('met',-.020,.020,rrect(W0+.02,1.22,.08,5),.006,0,-.20,rrect(W0-.035,1.165,.06,5));
 k.s('stl',-.026,.024,rrect(.475,.245,.035),.006,0,.015,rrect(.40,.17,.02));
 mirX(s=>{for(const y of [.32,.12,-.12,-.36,-.60,-.74])k.c('stl',.011,.012,s*.40,y,-.018,10);for(const y of [-.30,-.62])k.b('met',.07,.05,.02,s*.24,y,-.02,.006);});
 k.b('met',.66,.022,.014,0,-.18,-.016,.005);k.b('met',.66,.022,.014,0,-.52,-.016,.005);k.b('org',W0-.10,.022,.004,0,.355,-.016,.001);k.b('rub',.20,.09,.05,0,-.36,-.03,.018);
 k.mesh(shieldG);const gl=new THREE.Mesh(new THREE.PlaneGeometry(.40,.17),M.lens);gl.position.set(0,.015,0);shieldG.add(gl);}
const IDX={};W.forEach((w,i)=>{IDX[w.id]=i;}); // weapon id -> index in W (the index travels on the network: always append new weapons at the end)
const inv=[0,1,2,-1]; // 4 equipment slots, filled by loadout() + what is found on the map
const ownedW=()=>inv.filter(i=>i>=0).map(i=>W[i]);
const hasShield=()=>inv.includes(IDX.shield),freeSlot=()=>inv.indexOf(-1);
W.forEach(w=>{vm.add(w.g);w.g.scale.set(1,1,.72);w.g.visible=false;w.base={};for(const k of BASEK)w.base[k]=w[k];applyAtt(w);
  if(w.magM)w.magM.userData.p0=w.magM.position.clone();w.ammo=w.mag;w.reserve=w.res0;w.cool=0;w.reloading=false;w.rt=0;w.rs=0;w.pumpT=9;w.pumpS=9;w.slideK=0;w.hamK=0;w.shotN=0;w.bq=0;});
let curW=0,switchTo=-1,switchT=0,adsT=0,sprintT=0,kickZ=0,kickR=0,kickY=0,swayX=0,swayY=0,spreadBloom=0,flashT=0,curSpread=.01;
const muzzleLight=new THREE.PointLight(0xffb060,0,16,2);scene.add(muzzleLight);
// muzzle flash: one for all, it jumps on the muzzle that fires; four different drawings
const mFlash=new THREE.Group();mFlash.name='mflash';mFlash.visible=false;
{const N=128,c=document.createElement('canvas');c.width=N*4;c.height=N*2;const x=c.getContext('2d'),r=mulberry(77);
 for(let i=0;i<4;i++){ // top row: star seen from behind; bottom row: tongue seen from the side
   x.save();x.beginPath();x.rect(i*N,0,N,N);x.clip();x.translate(i*N+N/2,N/2);let g=x.createRadialGradient(0,0,0,0,0,N*.34);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(255,220,140,.8)');g.addColorStop(1,'rgba(255,110,20,0)');x.fillStyle=g;x.fillRect(-N/2,-N/2,N,N);
   const n=5+(i%3);for(let j=0;j<n;j++){const a=j/n*6.283+r()*.5,l=N*(.26+r()*.22),w=N*(.03+r()*.05);x.save();x.rotate(a);g=x.createLinearGradient(0,0,l,0);g.addColorStop(0,'rgba(255,245,210,.95)');g.addColorStop(.5,'rgba(255,180,80,.6)');g.addColorStop(1,'rgba(255,90,10,0)');x.fillStyle=g;x.beginPath();x.moveTo(0,-w);x.quadraticCurveTo(l*.5,-w*.7,l,0);x.quadraticCurveTo(l*.5,w*.7,0,w);x.fill();x.restore();}x.restore();
   x.save();x.beginPath();x.rect(i*N,N,N,N);x.clip();x.translate(i*N,N*1.5);for(let j=0;j<4;j++){const l=N*(.55+r()*.42),w=N*(.10+r()*.10)*(j?.7:1),b=(r()-.5)*N*.16;g=x.createLinearGradient(0,0,l,0);g.addColorStop(0,'rgba(255,250,225,.9)');g.addColorStop(.35,'rgba(255,190,90,.65)');g.addColorStop(1,'rgba(255,80,10,0)');x.fillStyle=g;x.beginPath();x.moveTo(0,-w*.3);x.quadraticCurveTo(l*.35,-w*1.3+b,l,b*1.6);x.quadraticCurveTo(l*.35,w*1.3+b,0,w*.3);x.fill();}x.restore();}
 T.mflash=new THREE.CanvasTexture(c);T.mflash.colorSpace=THREE.SRGBColorSpace;T.mflash.repeat.set(.25,1);
 const mat=new THREE.MeshBasicMaterial({map:T.mflash,color:new THREE.Color(5.5,4,2.3),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
 const pl=(w,h,v0,v1)=>{const g=new THREE.PlaneGeometry(w,h),u=g.attributes.uv;for(let i=0;i<4;i++)u.setY(i,u.getY(i)?v1:v0);return g;};
 mFlash.add(new THREE.Mesh(pl(.34,.34,.5,1),mat));for(const a of [0,Math.PI/2]){const g=pl(.52,.20,0,.5);g.translate(.26,0,0);g.rotateY(Math.PI/2);g.rotateZ(a);mFlash.add(new THREE.Mesh(g,mat));}
 W[0].muzzle.add(mFlash);} // in the scene from the start: its shader is compiled with the others

// empty cases
const shells=[];
{const g1=CYZ(.006,.03,8),g2=CYZ(.011,.06,8);
 for(let i=0;i<24;i++){const m=new THREE.Mesh(g1,M.brass);m.visible=false;scene.add(m);shells.push({m,v:new V3(),w:new V3(),t:9,g1,g2,b:0});}}
let shellI=0;

// ---------------------------------------------------------------- picture of a weapon for the menus: canvas with transparent background, made once per look
const wIcons=new Map();let wStudio=null;
function weaponIcon(i,o={}){ // i: index in W, or {id,g} for anything else. o: {w,h,yaw,pitch,fit}. Returns a canvas (canvas.toDataURL() for an <img>)
  const w=i.g?i:W[i],key=(i.g?i.id:i)+JSON.stringify([w.att,o]);if(wIcons.has(key))return wIcons.get(key);
  const PW=o.w||512,PH=o.h||256,cv=document.createElement('canvas');cv.width=PW;cv.height=PH;
  if(!wStudio){ // small photo studio: dark box with three soft boxes
    const s=new THREE.Scene(),es=new THREE.Scene(),bg=new THREE.Mesh(new THREE.SphereGeometry(20,16,12),new THREE.MeshBasicMaterial({color:new THREE.Color(.16,.17,.20),side:THREE.BackSide}));es.add(bg);
    for(const [x,y,z,a,b,v] of [[0,9,4,9,5,9],[-9,3,6,3,7,5],[9,1,-3,3,8,4],[0,-8,5,10,3,.8]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(a,b),new THREE.MeshBasicMaterial({color:new THREE.Color(v,v,v*1.05),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m);}
    const pm=new THREE.PMREMGenerator(renderer);s.environment=pm.fromScene(es,.03).texture;pm.dispose();
    const l=new THREE.DirectionalLight(0xfff0dd,2.4);l.position.set(-3,6,5);s.add(l);const r=new THREE.DirectionalLight(0xffa050,2);r.position.set(4,2,-5);s.add(r);
    wStudio={s,cam:new THREE.OrthographicCamera(-1,1,1,-1,.01,20)};}
  const {s,cam}=wStudio,G=new THREE.Group(),inner=w.g.clone(true);inner.visible=true;inner.position.set(0,0,0);inner.rotation.set(0,0,0);
  const hide=[w.rh,w.lh];w.g.children.forEach((c,j)=>{if(hide.includes(c))inner.children[j].visible=false;else if(w.hideAds&&w.hideAds.includes(c))inner.children[j].visible=true;});inner.traverse(m=>{if(m.isMesh)m.receiveShadow=false;});
  if(w.melee){const a=inner.children[0],b=a.children[0];a.rotation.set(0,0,0);b.rotation.set(0,0,0);b.scale.set(1,1,1);} // the knife lies flat
  if(w.shield){const s=shieldG.clone();s.visible=true;s.rotation.set(0,Math.PI/2,0);s.scale.set(.42,.42,.6);s.position.set(.12,-.01,.16);s.traverse(m=>{if(m.isGroup&&m!==s)m.visible=false;});inner.add(s);}
  G.add(inner);inner.rotation.y=Math.PI/2+(o.yaw??.18);const T2=new THREE.Group();T2.add(G);G.rotation.x=o.pitch??.14;if(w.grenade)G.rotation.z=.25;s.add(T2);T2.updateMatrixWorld(true); // side view, muzzle to the left
  const bx3=new THREE.Box3(),tmp=new THREE.Box3();inner.traverseVisible(m=>{if(m.isMesh&&m.parent!==mFlash){m.geometry.computeBoundingBox();tmp.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld);bx3.union(tmp);}});
  const c=bx3.getCenter(new V3()),z=bx3.getSize(new V3()),k=Math.max(z.x/PW,z.y/PH)*(o.fit||1.06)/2;cam.left=-PW*k;cam.right=PW*k;cam.top=PH*k;cam.bottom=-PH*k;cam.position.set(c.x,c.y,c.z+5);cam.updateProjectionMatrix();
  const rt=new THREE.WebGLRenderTarget(PW,PH,{type:THREE.HalfFloatType,samples:4}),R0=renderer,sv={t:R0.getRenderTarget(),xr:R0.xr.enabled,sh:R0.shadowMap.autoUpdate,c:R0.getClearColor(new THREE.Color()),a:R0.getClearAlpha(),ac:R0.autoClear};
  const buf=new Uint16Array(PW*PH*4);
  try{R0.xr.enabled=false;R0.shadowMap.autoUpdate=false;R0.autoClear=true;R0.setClearColor(0x000000,0);R0.setRenderTarget(rt);R0.render(s,cam);R0.readRenderTargetPixels(rt,0,0,PW,PH,buf);}
  finally{R0.setRenderTarget(sv.t);R0.setClearColor(sv.c,sv.a);R0.autoClear=sv.ac;R0.xr.enabled=sv.xr;R0.shadowMap.autoUpdate=sv.sh;s.remove(T2);rt.dispose();}
  const x=cv.getContext('2d'),im=x.createImageData(PW,PH),hf=THREE.DataUtils.fromHalfFloat;
  for(let y=0;y<PH;y++)for(let q=0;q<PW;q++){const a=((PH-1-y)*PW+q)*4,b=(y*PW+q)*4,al=clamp(hf(buf[a+3]),0,1);im.data[b+3]=al*255;if(al>0)for(let j=0;j<3;j++)im.data[b+j]=255*Math.pow(1-Math.exp(-hf(buf[a+j])/Math.max(al,.2)*1.25),.4545);}
  x.putImageData(im,0,0);wIcons.set(key,cv);return cv;
}
