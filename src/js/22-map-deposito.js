/* ================================================================== MAP: DEPOSITO */
MAPS.deposito={id:'deposito',name:'Deposito 7',desc:'Scalo container al tramonto: corridoi stretti, bunker, gru e vagoni.',b:50,seed:20261,
  spawn:[[0,42],[2.2,-44.6],[-42,0],[42,1],[-30,35],[30,-37]],   // [0] = where the squad starts, the others: far corners (duels, enemy team)
  pts:{A:[-32,20],B:[0,-1],C:[33,-22.4],extract:[39,43],hack1:[-44,20],hack2:[20,-25],bomb1:[-22,-30],bomb2:[15,-2],boss:[-8,25],vip:[-43,-40]},  // named places used by modes and missions
  env:{el:18,az:230,turb:10,ray:2.8,mie:.0045,mieG:.71,sunC:[1,.67,.39],sunI:8.8,hemi:[0x8fb0d0,0x6a4a36,.9],fog:[.44,.35,.29],fogD:.0028,skyI:.45,skySat:1.35,exp:.74,envI:1.6,rays:.3, // low golden sun
    cLit:[1.0,.68,.48],cSun:[2.2,1.25,.65],cShade:[.32,.27,.33],grade:{con:1.12,sat:1.06,lift:[-.004,.002,.016],gain:[1.05,1,.94]}},
  build(){
    const K=KIT,{add,box,cyl,col,line,pipe,sign}=K,mt=K.mat,A=MAP.b,P2=Math.PI/2,fr=M.frame,steel=M.steel;
    const yel=mt.paint(0xd39a1a),conc=mt.conc(0xc9c4ba),office=mt.paint(0xc9c2ae),teal=mt.paint(0x2c5560),redP=mt.paint(0x9c2f1e),cream=mt.paint(0xbdb7a6),sheet=mt.corr(0x9aa3a8),warm=mt.emis(1,.68,.34,5),cool=mt.emis(.75,.9,1,4),pool=mt.glow(1.6,.85,.35,.28),halo=mt.glow(2.4,1.4,.6,.5),
      canvas=mt.plain(0x7d7a5e,.95),bag=mt.plain(0x8d8260,.97),grass=mt.plain(0x7f8a45,1,{side:THREE.DoubleSide}),dry=mt.plain(0xb39a58,1,{side:THREE.DoubleSide});
    { // asphalt of the yard, then fields and hills
      const g=new THREE.Mesh(new THREE.PlaneGeometry(2*A+130,2*A+130),M.ground),u=g.geometry.attributes.uv,k=(2*A+130)/3000;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*k,u.getY(i)*k);g.rotation.x=-P2;g.receiveShadow=true;g.userData.surface='concrete';g.userData.keep=true;world.add(g);solids.push(g);
      K.terrain({gap:62,na:170,nr:40,r1:1600,col:[.13,.115,.05],rock:[.12,.10,.085],slope:[.45,.72],h:(x,z,d)=>.02+smooth(0,90,d)*3*vnoise(x/60+80,z/60+80,4096,4096,4)+smooth(60,800,d)*Math.pow(K.ridged(x,z,57,620),1.8)*330});}
    // ---- border wall: panels, buttresses, barbed wire, pipes
    perimeter();
    for(const s of[-1,1]){for(const X of[true,false]){box(conc,X?0:s*(A-.08),0,X?s*(A-.08):0,X?2*A:.3,.7,X?.3:2*A,{ts:3,cast:false});box(conc,X?0:s*(A+.45),6,X?s*(A+.45):0,X?2*A+2:1.3,.22,X?1.3:2*A+2,{ts:3});}
      for(const q of[.35,.7])for(const X of[true,false])box(steel,X?0:s*(A+.3+q*.3),6.2+q,X?s*(A+.3+q*.3):0,X?2*A:.025,.025,X?.025:2*A,{cast:false});for(let i=-A;i<=A;i+=5){box(fr,i,6.2,s*(A+.4),.05,.8,.05,{cast:false});box(fr,s*(A+.4),6.2,i,.05,.8,.05,{cast:false});}}
    [[2.6,.2,teal],[3.1,.14,cream],[3.45,.1,redP]].forEach(([y,r,m])=>{pipe(m,[-A+1,y,-A+.5],[A-1,y,-A+.5],r,{fl:9});pipe(m,[-A+.5,y,-A+1],[-A+.5,y,8],r,{fl:9});});for(let i=-46;i<=46;i+=9.2){box(fr,i,2.3,-A+.35,.1,1.4,.6,{cast:false});if(i<8)box(fr,-A+.35,2.3,i,.6,1.4,.1,{cast:false});}
    M.cont.b=mt.corr(0x2b5c96);M.cont.r=mt.corr(0xa23222);M.cont.g=mt.corr(0x3c7850);M.cont.y=mt.corr(0xc9962a);
    // ---- containers: the corridors everybody knows
    [[-20,12,'z',0],[-20,12,'z',1,1],[-23.6,4,'x',2],[20,-12,'z',2],[20,-12,'z',3,1],[23.6,-4,'x',0],
     [-14,-24,'x',3],[-7.6,-24,'x',1],[-10.8,-24,'x',0,1],[14,25,'x',1],[7.6,25,'x',2],
     [-35,-31,'z',2],[35,31,'z',0],[34,-32,'x',3],[-34,31,'x',1],[-34,31,'x',2,1],
     [2,-38,'x',0],[32,7,'z',1],[-32,-9,'z',3],[-40,-9,'z',0],[38,8,'z',2],[-3,-41,'x',3]
    ].forEach(([x,z,a,c,l])=>container(x,z,a,'kbrgy'[c+1],l));
    K.brand([['MERIDIA','#f0ebdd','LINEE MARITTIME'],['TIRRENA CARGO'],0,['ORSA','#f4e9c8','CONTAINER'],['NORDICA'],0,['MERIDIA','#f0ebdd','LINEE MARITTIME'],['FALCO LOG.','#ffe0a0']]);
    // ---- central shelter: weighing station with a sheet roof
    { for(const sx of[-1,1])for(const sz of[-1,1]){addBox(sx*5.2,0,sz*3.6,.6,4,.6,M.concrete,{ts:3});sign('',sx*5.2,1,sz*3.6+.31,0,.6,.5,{stripe:true});sign('',sx*5.2,1,sz*3.6-.31,Math.PI,.6,.5,{stripe:true});}
      addBox(0,4,0,12.4,.4,9.2,M.concrete,{ts:3});for(const s of[-1,1]){box(teal,0,3.75,s*4.68,12.8,.95,.16);box(teal,s*6.28,3.75,0,.16,.95,9.2);sign('DEPOSITO 7',0,4.22,s*4.78,s>0?0:Math.PI,5,.75,{bg:'#2c5560',fg:'#f0e4c8'});}
      addBox(0,0,-3.6,6,1.1,.4,M.concrete,{ts:3});addBox(-5.2,0,0,.4,1.1,4,M.concrete,{ts:3});addBox(3,0,3.6,3.6,1.1,.4,M.concrete,{ts:3});for(const x of[-2.6,2.6]){box(fr,x,3.86,0,.5,.12,6);box(warm,x,3.82,0,.3,.05,5.6,{cast:false});K.glow(pool,x,0,4.2,.04);}
      for(const x of[-3,1.6])box(sheet,x,4.4,-1.5,2,.9,1.6,{c:.05});pipe(steel,[-5.6,4.75,3.4],[5.6,4.75,3.4],.12);cyl(steel,4.6,4.4,-3,.22,1.4);contact(0,0,11,8);}
    [[-5,35.8,0],[5,33,0],[-15,17.5,1],[13,17,1],[0,14,0],[-9,-10,1],[9,-10,1],[0,-17.6,0],[-27,24.4,0],[24,-27.6,0],[-29.6,-20,1],[27,17.4,1],[-40,8,1],[36.5,-10,1],[16,-34,0],[-14,37.5,0],[-3.3,14,0],[3.3,-17.6,0]].forEach(b=>barrier(...b));
    [[-32,-1,'+x'],[32,-1,'-x'],[0,-31,'+z'],[-24,42,'+x']].forEach(b=>bunker(...b));
    // ---- gantry crane over the northern yard
    { const z=-17,sx=27,h=12.5;for(const s of[-1,1]){K.rails(s*sx,-42,s*sx,-1);
        for(const e of[-1,1]){line(yel,[s*sx,.9,z+e*3.4],[s*(sx-.8),h,z+e*1.1],.32,{sq:true,solid:true});box(fr,s*sx,.1,z+e*3.4,.7,.8,1.7,{c:.08,solid:true});col(s*sx,0,z+e*3.4,.8,5,1.5);sign('',s*sx,1.6,z+e*3.4+.6,0,.62,1.2,{stripe:true});}
        line(yel,[s*(sx-.1),3.6,z-2.9],[s*(sx-.1),3.6,z+2.9],.18,{sq:true});line(yel,[s*(sx-.5),8,z-1.9],[s*(sx-.5),8,z+1.9],.15,{sq:true});line(yel,[s*sx,1.3,z-3.3],[s*(sx-.4),7.8,z+1.9],.09,{sq:true});K.ladder(steel,s*(sx-.75),z+3.0,s>0?0:Math.PI,11,1);}
      for(const e of[-1,1]){box(yel,0,h,z+e*1.2,2*sx+9,1.3,.5,{ts:2});box(yel,0,h+1.3,z+e*1.75,2*sx+9,.06,.6);K.rail(fr,-sx-4,z+e*2.0,sx+4,z+e*2.0,h+1.36,{col:false,kick:false});}for(let i=0;i<8;i++)box(fr,-28+i*8,h+.3,z,.3,.5,2);
      sign('PORTATA MAX 40 t',0,h+.66,z+1.47,0,9,1.05,{bg:'#d39a1a',fg:'#1b1c1e'});sign('GRU 3',-18,h+.66,z+1.47,0,4,1.05,{bg:'#1b1c1e',fg:'#e8b63a'});
      const cx=9.5;box(fr,cx,h+1.3,z,3,1,2.9,{c:.08});box(office,cx+3.2,h-2.2,z+1.3,1.8,2,1.7,{c:.1});box(mt.glass(),cx+3.2,h-1.6,z+2.17,1.5,1.1,.04);for(const a of[-1.1,1.1])for(const b of[-.5,.5])line(fr,[cx+a,h+1,z+b],[cx+a*2,8.9,z+b*1.6],.03,{cast:false});box(yel,cx,8.55,z,5.8,.35,2.2);
      box(M.cont.r,cx,5.9,z,6.06,2.59,2.44,{ts:1.2,solid:true});for(const q of[5.9,8.35])for(const s of[-1,1])box(fr,cx,q,z+s*1.2,6.1,.14,.1);for(const a of[-1,1])for(const s of[-1,1])box(fr,cx+a*2.98,5.9,z+s*1.17,.14,2.6,.14);col(cx,5.9,z,6.06,2.6,2.44);
      add(new THREE.SphereGeometry(.18,8,6),M.redLamp,-sx-3,h+2.6,z,{cast:false});add(new THREE.SphereGeometry(.18,8,6),M.redLamp,sx+3,h+2.6,z,{cast:false});}
    // ---- offices with a walkable roof and a walkway to the containers
    { const x=-44,z=20,w=9,d=14,h=3.1,y=h+.26;
      K.shed(office,x+w/2,z,d,'z',h,[{c:-4.6,w:2.2,y0:1.1,y1:2.2},{c:0,w:2.6,y1:2.35},{c:4.6,w:2.2,y0:1.1,y1:2.2}],{th:.25,trim:teal,ts:3});K.shed(office,x-w/2,z,d,'z',h,[{c:-4,w:1.8,y0:1.4,y1:2.2},{c:4,w:1.8,y0:1.4,y1:2.2}],{th:.25,ts:3});
      K.shed(office,x,z+d/2,w,'x',h,[{c:.6,w:2.4,y1:2.35}],{th:.25,trim:teal,ts:3});K.shed(office,x,z-d/2,w,'x',h,[{c:.6,w:2.4,y1:2.35}],{th:.25,trim:teal,ts:3});
      box(conc,x,h,z,w+.5,.26,d+.5,{ts:3,solid:true,surface:'concrete'});col(x,h,z,w+.5,.26,d+.5);for(const s of[-1,1]){box(teal,x+s*(w/2+.1),2.62,z,.1,.3,d+.3);box(teal,x,2.62,z+s*(d/2+.1),w+.3,.3,.1);}box(mt.conc(0x8d8a80),x,0,z,w-.2,.03,d-.2,{cast:false});contact(x,z,w,d);
      const e=w/2+.12,f=d/2+.12;K.rail(yel,x-e,z-f,x-e,z+f,y);K.rail(yel,x-e,z+f,x+e,z+f,y);K.rail(yel,x-e,z-f,x-.8,z-f,y);K.rail(yel,x+.8,z-f,x+e,z-f,y);K.rail(yel,x+e,z-f,x+e,z+5.1,y);
      K.stairs(x,z-f-.1,'+z',1.5,y);K.deck(-32.2,26.1,14.6,2,y,{rails:'ns',rail:yel,legs:false,gap:[]});for(const q of[-37.5,-31,-25.5])for(const s of[-1,1]){box(fr,q,0,26.1+s*.92,.14,y-.3,.14,{solid:true});col(q,0,26.1+s*.92,.16,y-.2,.16);}K.stairs(-24.9,26.1,'-x',1.6,y);
      for(const q of[-4,0,4])box(cool,x,h-.09,z+q,.35,.06,1.8,{cast:false});for(const [a,b] of[[-2.6,-4.2],[-2.6,.4],[-2.6,4.6]]){box(M.wood,x+a,.72,z+b,1.1,.06,2,{solid:true,surface:'wood'});for(const s of[-1,1])box(fr,x+a,0,z+b+s*.9,.9,.72,.05);col(x+a,0,z+b,1.1,.8,2);K.monitor(x+a,.78,z+b,P2,.7,.45);box(mt.plain(0x1c2024,.8),x+a+1.2,.42,z+b,.5,.08,.5,{c:.03,cast:false});box(mt.plain(0x1c2024,.8),x+a+1.45,.5,z+b,.08,.6,.46,{c:.03,cast:false});cyl(fr,x+a+1.2,0,z+b,.04,.42,{cast:false});}
      for(const q of[-2.2,2.3]){box(mt.paint(0x5b6a62),x+3.7,0,z+q,.6,1.9,1,{c:.02,solid:true});col(x+3.7,0,z+q,.6,1.9,1);}sign('TURNI  ·  SICUREZZA',x-w/2+.14,1.9,z,P2,2.4,1.1,{bg:'#e6dfc8',sub:'IL CASCO SALVA LA VITA'});
      sign('UFFICI',x+w/2+.14,2.78,z,P2,2.4,.5,{bg:'#2c5560',fg:'#fff'});sign('INGRESSO B',x+.6,2.78,z-d/2-.17,Math.PI,2.4,.42,{bg:'#2c5560',fg:'#fff'});for(const q of[-3.5,3.5]){box(cream,x+1.5,y,z+q,1.7,.95,1.3,{c:.05,solid:true});col(x+1.5,y,z+q,1.7,.95,1.3);add(K.cylGeo(.42,.04,{seg:12}),fr,x+1.5,y+.97,z+q);}cyl(fr,x-3.5,y,z-5.5,.04,4.5,{seg:6});K.glow(pool,x+w/2+2,z,3.6);}
    // ---- railway: loading platform, open boxcar, flat wagon
    { const tx=46.4;K.rails(tx,-A,tx,A);K.wagon(tx,-19,'z',{open:true,col:0x7a3320});K.wagon(tx,-32.5,'z',{open:true,col:0x3d5a4a});K.wagon(tx,17,'z',{});for(const [q,c] of[[13.6,'y'],[20.2,'r']])box(M.cont[c],tx,1.12,q,2.44,2.59,6.06,{ts:1.2,solid:true});for(const q of[13.6,20.2]){for(const s of[-1,1])for(const e of[-1,1])box(fr,tx+s*1.17,1.12,q+e*2.98,.14,2.6,.14);}col(tx,1.12,16.9,2.44,2.59,12.7);
      const px=42.8,pz=-23,l=24;box(conc,px,0,pz,3.8,1.12,l,{ts:3,solid:true,surface:'concrete'});col(px,0,pz,3.8,1.12,l);contact(px,pz,3.8,l);box(yel,px+1.8,1.12,pz,.14,.012,l,{cast:false});for(let i=0;i<6;i++)sign('',px-1.91,.85,pz-10+i*4,-P2,4,.35,{stripe:true});
      K.stairs(px,pz+l/2,'-z',2.4,1.12,{block:conc});K.stairs(px,pz-l/2,'+z',2.4,1.12,{block:conc});K.stairs(px-1.9,pz+1,'+x',2.4,1.12,{block:conc});
      for(const z of[pz-9,pz-1.5,pz+6]){for(const q of[px-1.5])box(fr,q,1.12,z,.2,3.3,.2,{solid:true}),col(q,1.12,z,.22,3.3,.22).fix=true;line(fr,[px-1.5,4.3,z],[px+1.9,4.75,z],.08,{sq:true});line(fr,[px-1.5,3.2,z],[px+.2,4.5,z],.05,{sq:true});}box(sheet,px+.2,4.6,pz-1.5,4.2,.08,19,{rz:.13,solid:true,ts:2});
      K.group(px,1.12,pz,0,()=>{for(const [a,b] of[[-.5,-8],[.2,-3.6],[-.7,4.2],[.1,8]]){K.pallet(a,b,.1);}});for(const [a,b,h] of[[-.5,-8,1.1],[.2,-3.6,.9],[.1,8,1.1]]){box(canvas,px+a,1.25,pz+b,1.05,h,1,{c:.12,solid:true,surface:'wood'});col(px+a,1.12,pz+b,1.1,h+.13,1.1);}sign('BINARIO 1',px-1.62,3.7,pz-1.5,-P2,2.6,.6,{bg:'#2c5560',fg:'#fff'});
      box(redP,tx,.5,A-1.6,2.4,.9,.5);for(const s of[-1,1])box(fr,tx+s*.8,0,A-1.4,.2,1.4,.8);}
    // ---- vehicles and goods
    K.truck(23,40.5,.16,{col:0x2c5560,load:'box',lcol:0xc9c4b4,len:7.4});K.truck(-17.5,-38,2.95,{col:0x9b3b22,load:'tarp',len:6});K.truck(-26,-41.5,.12,{col:0xc9a227,load:null});K.jeep(13.2,6.4,1.25,{col:0x59603f});K.jeep(38.6,24,-1.3,{wreck:true});
    K.forklift(-12.4,8.6,.9);K.forklift(10.5,-28.5,2.4);K.forklift(29,39.5,-1.2);
    for(const [x,z] of[[-28.6,12.6],[-14.4,3.6],[15.5,12.4],[26.6,24.5],[9.5,20.6],[-17.2,-16],[13.6,-20.4],[37,-3.5],[-38,-22],[-19.6,32]])K.sacks([canvas,bag][(x+99|0)%2],x,z,(x*z)%1,4);
    for(const [x,z,r] of[[-17,20.6,.8],[17.4,-31.2,.75],[-36.6,-17.6,.85],[25,11.5,.8],[-26.4,-33.6,.75]])K.spool(x,z,r);for(const [x,z,n] of[[-17.4,8,4],[30.6,28,4],[17.6,-7,3],[-42,-14,4],[4.5,-20.6,3]])K.tyres(x,z,n);
    for(const [x,z,r] of[[-29,8.8,.2],[11,29.4,1],[-6,-20.6,.6],[22.4,29,.3]]){for(let i=0;i<4;i++)K.pallet(x+(R()-.5)*.1,z,r,i*.13);col(x,0,z,1.2,.55,1.15);K.sol(x,0,z,1.1,.52,1,'wood');}
    K.bags(bag,-9.6,-3,4,'z');K.bags(bag,9.4,3.6,3.4,'z');K.bags(bag,-3,9.4,3.6,'x');K.bags(bag,4,-9.2,3.6,'x');K.bags(bag,-25,-12.4,4,'x');K.bags(bag,28,-14,3.6,'x');K.bags(bag,0,37.4,3.6,'x');K.bags(bag,-38,-33,3.6,'x');K.bags(bag,-6,-46,3.4,'x');
    // fences that split the lanes, with openings
    for(const q of[[-15.6,-20.4,-15.6,-12.8],[14,29.6,14,35.4],[-10.6,40.6,-4.4,40.6],[25.6,-41,25.6,-35.4],[29,13,35,13],[-38,-27,-31,-27]])K.fence(...q,2.5,{barb:false});
    K.brk('trim',()=>{sign('ATTENZIONE  TRENI',44.5,2.6,30,0,2.4,.6,{stripe:true,two:true});cyl(fr,44.5,0,29.97,.06,2.9);col(44.5,0,29.97,.16,2.9,.16);});
    for(const [t,x,z,ry] of[['A1',-49.35,-22,P2],['A2',-49.35,-38,P2],['B1',-14,-49.35,0],['B2',14,-49.35,0],['C1',49.35,32,-P2],['D1',-16,49.35,Math.PI],['D2',16,49.35,Math.PI]])sign(t,x,4.6,z,ry,2.6,2,{bg:'#c8c2b2',fg:'#2c5560'});
    sign('VIETATO L\'ACCESSO',0,4.4,49.35,Math.PI,5,1,{bg:'#a8301d',fg:'#fff'});sign('CORVO NERO',0,4.6,-49.3,0,8,1.6,{bg:'#17181a',fg:'#d8d2c4',sub:'LOGISTICA E SICUREZZA PRIVATA'});
    K.reserve(()=>{scatterCrates(24);scatterBarrels(15,8);},[[-39,20,2],[-43.4,28.5,2],[-43.4,11,2.5],[-44,7,2],[-19.5,26.1,1.5],[42.8,-7.5,2],[42.8,-38.5,2],[37.5,-22,2]]);
    for(const [x,z] of [[-26,-28],[26,27.6],[-28,34.6],[29.6,-28]])K.lamp(x,z,8.6,x>0?Math.PI:0,warm,{pool,halo,r:7});for(const [x,z,a] of[[-49.4,-10,0],[49.4,2,Math.PI],[12,49.4,P2],[-12,-49.4,-P2]]){box(fr,x,5.1,z,.4,.25,.4);box(warm,x+Math.cos(a)*.3,5.0,z-Math.sin(a)*.3,.3,.1,.3,{cast:false});K.glow(pool,x+Math.cos(a)*2.5,z-Math.sin(a)*2.5,4.5);}
    for(let z=-44;z<=44;z+=8){stripe(-8.5,z,.18,4.5);stripe(8.5,z,.18,4.5);}
    for(let x=-44;x<=38;x+=8){if(Math.abs(x)>10){stripe(x,8.8,4.5,.18);stripe(x,-8.8,4.5,.18);}}
    for(const [x,z] of[[-14,-24],[14,25],[20,-12],[-20,12]])for(const s of[-1,1]){stripe(x,z+s*4.4,7.5,.12);stripe(x+s*3.7,z,.12,8.8);}
    // weeds along the walls and in the cracks
    for(let i=0;i<150;i++){const e=i<125,s=R()<.5?-1:1,t=(R()*2-1)*(A-1),X=R()<.5;let x=e?(X?t:s*(A-.45-R()*.5)):(R()*2-1)*(A-4),z=e?(X?s*(A-.45-R()*.5):t):(R()*2-1)*(A-4);if(e||free(x,z,.1,.1,.05))K.weeds(R()<.6?grass:dry,x,z,e?1.4:.8);}
    for(const [x,z] of[[-1.2,44.6],[-42,-6],[36,-44]])for(let i=0;i<7;i++)K.weeds(grass,x+(R()-.5)*2,z+(R()-.5)*2,1);
    // ---- outside: warehouses, silos, harbour cranes, chimneys, water tower
    for(const [x,z,w,h,d,m] of [[-88,-84,54,17,36,sheet],[80,-92,46,13,30,redP],[102,28,30,18,58,sheet],[-100,34,36,15,62,cream],[4,104,74,15,30,sheet],[8,-98,34,11,24,teal]]){box(m,x,0,z,w,h,d,{ts:3});box(fr,x,h,z,w+.8,.5,d+.8);for(let i=-w/2+4;i<w/2-2;i+=6){box((i*7+x|0)%3?warm:mt.glass(),x+i,h*.62,z-Math.sign(z)*(d/2+.05),3,1.4,.1,{cast:false});}for(let i=0;i<3;i++)box(cream,x-w/4+i*w/4,h+.5,z,3,1.6,3,{c:.1});}
    for(const [x,z,h] of [[-150,-170,70],[-132,-176,58],[170,-120,64]]){cyl(conc,x,0,z,3.6,h,{r2:2.6,seg:20,ts:5});for(let i=0;i<3;i++)cyl(redP,x,h-4-i*8,z,2.75+i*.13,3.2,{r2:2.68+i*.13,seg:20});add(new THREE.SphereGeometry(.7,8,8),M.redLamp,x,h+.8,z,{cast:false});}
    K.board(K.plume(.30,.24,.22,.42),-150,69,-170,90,90);K.board(K.plume(.30,.24,.22,.38),170,63,-120,80,80);
    for(let i=0;i<4;i++){cyl(cream,46+i*11,0,-128,5,24,{seg:20,ts:4});cyl(cream,46+i*11,24,-128,5,3,{r2:.8,seg:20});}box(fr,62,27,-128,46,1.2,2);
    for(const [x,z,s] of[[-40,-190,1],[-4,-200,1.15],[-215,-60,1]]){const L=(a,b,r=.7)=>line(redP,[x+a[0]*s,a[1]*s,z+a[2]*s],[x+b[0]*s,b[1]*s,z+b[2]*s],r*s,{sq:true});for(const e of[-8,8]){L([-9,0,e],[-6,40,e]);L([9,0,e],[6,40,e]);L([-8,18,e],[8,18,e]);}L([-6,40,-8],[-6,40,8]);L([6,40,-8],[6,40,8]);L([0,41,-22],[0,41,50],1.2);L([0,62,0],[0,41,46],.3);L([0,62,0],[0,41,-20],.3);L([0,40,0],[0,62,0],.7);} // ship cranes
    {const x=74,z=84;for(const [a,b] of[[-4,-4],[4,-4],[4,4],[-4,4]])line(fr,[x+a*1.3,0,z+b*1.3],[x+a,20,z+b],.3,{sq:true});cyl(cream,x,20,z,6.4,7,{seg:22,ts:4});cyl(cream,x,27,z,6.7,2.4,{r2:.4,seg:22});sign('7',x-4.6,23.4,z-4.6,-2.36,4,4,{bg:'#bdb7a6',fg:'#9c2f1e'});}
    for(let i=0;i<6;i++){const x=-170+i*70,z=150;K.mast(fr,x,z,26,4);box(fr,x,22,z,.5,.5,12);if(i)for(const s of[-5,5])K.cable(fr,[x-70,22,z+s],[x,22,z+s],3,.05);}
    K.dress('deposito',{col:[.2,.16,.11],dirt:[.10,.083,.062],top:0,low:.42,lowH:.7,rust:.8,rough:.95,rooms:[[-48.4,-.1,13.1,-39.6,3.12,26.9]],dim:.75});
    {const l=new THREE.PointLight(0xffb060,60,16,1.8);l.position.set(0,3.4,0);world.add(l);const q=new THREE.PointLight(0xcfe4ff,45,14,1.8);q.position.set(-44,2.7,20);world.add(q);}
  }
};
