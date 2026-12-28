/* ================================================================== WEAPONS (view model) */
const VM_S=0.3;
const vm=new THREE.Group();vm.scale.setScalar(VM_S);camera.add(vm);
const B=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
const CYZ=(r,l,s=14)=>{const g=new THREE.CylinderGeometry(r,r,l,s);g.rotateX(Math.PI/2);return g;};
const CYY=(r,l,s=14)=>new THREE.CylinderGeometry(r,r,l,s);
const CAPX=(r,l)=>{const g=new THREE.CapsuleGeometry(r,l,4,8);g.rotateZ(Math.PI/2);return g;};
const CAPZ=(r,l)=>{const g=new THREE.CapsuleGeometry(r,l,4,10);g.rotateX(Math.PI/2);return g;};
const SPH=(r,s=14)=>new THREE.SphereGeometry(r,s,s);
function part(parent,geo,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.receiveShadow=true;parent.add(m);return m;}
function fist(parent,x,y,z,rx,mirror,dir,len=.36){
  const g=new THREE.Group();g.position.set(x,y,z);g.rotation.x=rx;if(mirror)g.scale.x=-1;parent.add(g);
  part(g,CAPZ(.02,.06),M.glove,.036,0,.004).scale.set(1,2.1,1);
  for(let i=0;i<4;i++)part(g,CAPX(.0118,.05),M.glove,.002,-.033+i*.022,-.036);
  part(g,B(.016,.084,.04),M.glove,-.03,0,-.016);
  part(g,CAPZ(.0125,.045),M.glove,-.024,.05,-.004);
  const fa=new THREE.Group();fa.position.set(.03,-.006,.05);fa.quaternion.setFromUnitVectors(new V3(0,0,1),dir.clone().normalize());g.add(fa);
  {const tg=new THREE.CylinderGeometry(.052,.035,len,12);tg.rotateX(Math.PI/2);part(fa,tg,M.sleeve,0,0,len/2+.03);}part(fa,CYZ(.041,.05),M.glove,0,0,.03);
  return g;
}
function flashGroup(parent,z,y,s){const g=new THREE.Group();g.position.set(0,y,z);g.visible=false;parent.add(g);
  const mat=new THREE.MeshBasicMaterial({map:T.flash,color:new THREE.Color(5,3.6,1.8),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
  const a=new THREE.Mesh(new THREE.PlaneGeometry(.3*s,.3*s),mat);g.add(a);
  for(const r of[0,Math.PI/2]){const p=new THREE.Mesh(new THREE.PlaneGeometry(.13*s,.5*s),mat);p.rotation.set(Math.PI/2,0,0);p.rotateY(r);p.position.z=-.2*s;g.add(p);}
  return g;}
function buildRifle(){
  const g=new THREE.Group();
  part(g,B(.058,.085,.30),M.gun,0,0,-.15);
  part(g,B(.03,.012,.60),M.gun,0,.049,-.31);
  for(let i=0;i<10;i++)part(g,B(.034,.006,.012),M.dark,0,.056,-.2-i*.04);
  part(g,B(.054,.062,.32),M.poly,0,.008,-.46);
  for(let i=0;i<5;i++)part(g,B(.056,.012,.036),M.dark,0,.014,-.335-i*.058);
  part(g,CYZ(.0115,.27),M.gun,0,.012,-.75);part(g,B(.03,.046,.034),M.gun,0,.022,-.655);
  part(g,CYZ(.017,.075,12),M.gun,0,.012,-.905);part(g,CYZ(.0125,.02,12),M.dark,0,.012,-.936);
  const hideAds=[part(g,CYZ(.02,.2),M.gun,0,.006,.1),part(g,B(.042,.12,.2),M.poly,0,-.022,.155),part(g,B(.044,.13,.026),M.dark,0,-.024,.266)];
  part(g,B(.038,.11,.048),M.poly,0,-.092,.014,.3);
  part(g,B(.01,.008,.075),M.gun,0,-.058,-.055);part(g,B(.006,.026,.008),M.gun,0,-.046,-.045,.2);
  const mag=part(g,B(.03,.19,.062),M.gun,0,-.135,-.125,-.16);mag.userData.y0=-.135;
  part(g,B(.004,.022,.07),M.dark,.03,.014,-.14);part(g,B(.05,.01,.02),M.gun,0,.036,.0);
  part(g,CYY(.017,.09,10),M.poly,0,-.072,-.47);
  // red-dot sight
  part(g,B(.034,.016,.07),M.gun,0,.064,-.12);
  part(g,B(.004,.044,.05),M.gun,.021,.094,-.12);part(g,B(.004,.044,.05),M.gun,-.021,.094,-.12);part(g,B(.046,.004,.05),M.gun,0,.118,-.12);
  part(g,new THREE.PlaneGeometry(.038,.04),M.lens,0,.095,-.135);
  part(g,new THREE.CircleGeometry(.0013,10),M.dot,0,.095,-.134);
  fist(g,0,-.088,.014,.3,false,new V3(.34,-.5,1));
  const lh=fist(g,0,-.078,-.47,0,true,new V3(.55,-1.0,.6),.5); // support hand: hidden in VR
  const muzzle=new THREE.Object3D();muzzle.position.set(0,.012,-.95);g.add(muzzle);
  return {g,lh,magM:mag,hideAds,muzzle,flash:flashGroup(g,-.97,.012,1),hip:new V3(.135,-.165,-.3),ads:new V3(0,-.095,-.3),hipRot:.03};
}
function buildShotgun(){
  const g=new THREE.Group();
  part(g,B(.05,.075,.27),M.gun,0,0,-.135);
  part(g,CYZ(.0135,.58),M.gun,0,.02,-.55);part(g,CYZ(.0125,.45),M.gun,0,-.012,-.48);
  part(g,B(.012,.03,.02),M.gun,0,.004,-.7);
  const pump=new THREE.Group();g.add(pump);
  part(pump,CYZ(.028,.18,12),M.poly,0,-.012,-.47);for(let i=0;i<6;i++)part(pump,CYZ(.0295,.008,12),M.dark,0,-.012,-.40-i*.028);
  part(pump,CYY(.017,.085,10),M.poly,0,-.075,-.47);
  const lh=fist(pump,0,-.082,-.47,0,true,new V3(.55,-1.0,.6),.5);
  const hideAds=[part(g,B(.04,.085,.25),M.gwood,0,-.06,.15,.16),part(g,B(.042,.1,.022),M.dark,0,-.08,.275,.16)];
  part(g,B(.036,.1,.046),M.gwood,0,-.082,.012,.3);
  part(g,B(.01,.008,.07),M.gun,0,-.052,-.05);
  part(g,B(.004,.02,.07),M.dark,.026,.006,-.12);
  part(g,B(.024,.01,.2),M.gun,0,.041,-.13);part(g,B(.006,.012,.012),M.gun,.009,.05,-.04);part(g,B(.006,.012,.012),M.gun,-.009,.05,-.04);
  part(g,B(.004,.016,.004),M.gun,0,.042,-.83);part(g,SPH(.0045,8),M.brass,0,.051,-.83);
  fist(g,0,-.08,.012,.3,false,new V3(.34,-.5,1));
  const muzzle=new THREE.Object3D();muzzle.position.set(0,.02,-.85);g.add(muzzle);
  return {g,lh,pump,hideAds,muzzle,flash:flashGroup(g,-.88,.02,1.5),hip:new V3(.135,-.16,-.3),ads:new V3(0,-.051,-.34),hipRot:.03};
}
function buildPistol(){
  const g=new THREE.Group();
  const slide=new THREE.Group();g.add(slide);
  part(slide,B(.028,.03,.19),M.gun,0,0,-.095);for(let i=0;i<5;i++)part(slide,B(.029,.022,.004),M.dark,0,0,-.012-i*.008);
  part(slide,B(.006,.007,.006),M.dark,-.008,.018,-.008);part(slide,B(.006,.007,.006),M.dark,.008,.018,-.008);part(slide,B(.004,.007,.006),M.dark,0,.018,-.182);
  part(g,B(.026,.022,.15),M.poly,0,-.024,-.085);part(g,CYZ(.0065,.012),M.dark,0,.001,-.189);
  part(g,B(.028,.1,.046),M.poly,0,-.078,-.004,.2);
  const mag=part(g,B(.02,.1,.034),M.gun,0,-.08,-.004,.2);mag.userData.y0=-.08;
  part(g,B(.008,.006,.05),M.poly,0,-.048,-.062);part(g,B(.008,.03,.006),M.poly,0,-.036,-.088);
  fist(g,0,-.07,-.004,.2,false,new V3(.28,-.9,.8));
  const muzzle=new THREE.Object3D();muzzle.position.set(0,0,-.2);g.add(muzzle);
  return {g,slide,magM:mag,muzzle,flash:flashGroup(g,-.215,0,.7),hip:new V3(.13,-.15,-.36),ads:new V3(0,-.0225,-.46),hipRot:.03};
}
function buildKnife(){
  const g=new THREE.Group();
  part(g,B(.012,.03,.2),M.steel,0,0,-.13);part(g,B(.008,.012,.06),M.steel,0,.012,-.23);
  part(g,B(.02,.04,.012),M.gun,0,0,0);part(g,CYZ(.014,.1,10),M.poly,0,0,.06);
  fist(g,0,-.03,.05,.25,false,new V3(.34,-.5,1));
  return {g,muzzle:new THREE.Object3D(),flash:new THREE.Object3D(),hip:new V3(.12,-.13,-.34),ads:new V3(.12,-.13,-.34),hipRot:.1};
}
function buildGrenade(){
  const g=new THREE.Group();
  part(g,SPH(.045,12),M.vest,0,0,-.1);part(g,CYY(.018,.03,8),M.steel,0,.05,-.1);part(g,B(.01,.02,.05),M.steel,.02,.06,-.1);
  fist(g,0,-.06,0,.2,false,new V3(.34,-.5,1));
  return {g,muzzle:new THREE.Object3D(),flash:new THREE.Object3D(),hip:new V3(.12,-.14,-.34),ads:new V3(.12,-.14,-.34),hipRot:0};
}
const W=[
  Object.assign(buildRifle(),{id:'rifle',name:"Fucile d'assalto VK-7",key:'rifle',auto:true,rpm:680,dmg:26,mag:30,res0:150,resMax:240,reload:2.1,spread:.0045,adsSpread:.001,bloom:.0022,kick:.013,pellets:1,adsFov:46,range:400}),
  Object.assign(buildPistol(),{id:'pistol',name:'Pistola P9',key:'pistol',auto:false,rpm:420,dmg:40,mag:12,res0:Infinity,resMax:Infinity,reload:1.4,spread:.006,adsSpread:.0015,bloom:.004,kick:.03,pellets:1,adsFov:58,range:250}),
  Object.assign(buildKnife(),{id:'knife',name:'Coltello da combattimento',key:'knife',melee:true,auto:false,rpm:130,dmg:55,mag:Infinity,res0:Infinity,resMax:Infinity,reload:1,spread:0,adsSpread:0,bloom:0,kick:0,pellets:1,adsFov:75,range:2.4}),
  Object.assign(buildShotgun(),{id:'shotgun',name:'Fucile a pompa M12',key:'shotgun',auto:false,rpm:68,dmg:13,mag:7,res0:28,resMax:56,reload:2.7,spread:.042,adsSpread:.03,bloom:0,kick:.07,pellets:10,adsFov:60,range:90}),
  Object.assign(buildPistol(),{id:'shield',name:'Pistola + scudo balistico',key:'pistol',shield:true,auto:false,rpm:420,dmg:36,mag:12,res0:48,resMax:96,reload:1.5,spread:.006,adsSpread:.002,bloom:.004,kick:.025,pellets:1,adsFov:60,range:250}),
  Object.assign(buildGrenade(),{id:'gren',name:'Granate a frammentazione',key:'grenade',grenade:true,auto:false,rpm:60,dmg:0,mag:1,res0:2,resMax:5,reload:.9,spread:0,adsSpread:0,bloom:0,kick:0,pellets:1,adsFov:75,range:1}),
];
// riot shield view model: plate with a small glass window; the pistol muzzle pokes through it
const shieldG=new THREE.Group();shieldG.position.z=-.55;shieldG.visible=false;vm.add(shieldG);
{const pm=std(T.metal,{color:0x232a31,metalness:.55,roughness:.6}),rim=std(T.metal,{color:0x8a8d90,metalness:.8,roughness:.5}),str=new THREE.MeshStandardMaterial({color:0xc9a227,roughness:.7});
 const bar=(x,y,w,h,m=pm,d=.03)=>{const e=new THREE.Mesh(boxGeo(w,h,d,.5),m);e.position.set(x,y,0);shieldG.add(e);return e;};
 bar(0,.25,.92,.30);bar(0,-.435,.92,.73);bar(-.33,.015,.26,.17);bar(.33,.015,.26,.17);
 bar(0,.10,.44,.012,rim,.04);bar(0,-.07,.44,.012,rim,.04);bar(-.2,.015,.012,.17,rim,.04);bar(.2,.015,.012,.17,rim,.04);
 bar(0,.34,.92,.025,str,.032);
 const gl=new THREE.Mesh(new THREE.PlaneGeometry(.4,.17),M.lens);gl.position.set(0,.015,0);shieldG.add(gl);}
['Fucile','Pistola','Coltello','Pompa','Scudo','Granate'].forEach((n,i)=>{W[i].short=n;});
[.72,1.15,1.5,.72,1.15,1.25].forEach((v,i)=>{W[i].vrs=v;}); // VR: model scale in the hand (a pistol was too small)
const IDX={};W.forEach((w,i)=>{IDX[w.id]=i;}); // weapon id -> index in W (the index travels on the network: always append new weapons at the end)
const inv=[0,1,2,-1]; // 4 equipment slots: rifle, pistol, knife + one special (shotgun / riot shield / grenades) found on the map or dropped
const ownedW=()=>inv.filter(i=>i>=0).map(i=>W[i]);
const hasShield=()=>inv.includes(IDX.shield),freeSlot=()=>inv.indexOf(-1);
W.forEach(w=>{vm.add(w.g);w.g.scale.set(1,1,.72);w.g.visible=false;w.ammo=w.mag;w.reserve=w.res0;w.cool=0;w.reloading=false;w.rt=0;w.rs=0;w.pumpT=9;w.pumpS=0;w.slideK=0;});
let curW=0,switchTo=-1,switchT=0,adsT=0,sprintT=0,kickZ=0,kickR=0,swayX=0,swayY=0,spreadBloom=0,flashT=0,curSpread=.01;
const muzzleLight=new THREE.PointLight(0xffb060,0,16,2);scene.add(muzzleLight);

// shells
const shells=[];
{const g1=CYZ(.006,.03,8),g2=CYZ(.011,.06,8);
 for(let i=0;i<18;i++){const m=new THREE.Mesh(g1,M.brass);m.visible=false;scene.add(m);shells.push({m,v:new V3(),w:new V3(),t:9,g1,g2,b:0});}}
let shellI=0;

