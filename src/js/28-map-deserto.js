/* ================================================================== MAP: RAFFINERIA */
MAPS.deserto={id:'deserto',name:'Raffineria',desc:'Impianto petrolifero nel deserto a mezzogiorno: tubi, passerelle e barili ovunque.',b:58,seed:5512,
  spawn:[[0,52],[0,-52],[-52,20],[53,-8],[-14,50],[30,-52]],
  pts:{A:[-34,18],B:[0,5],C:[38,-3],extract:[46,47],hack1:[-22.4,38],hack2:[38,-26.5],bomb1:[-36,-20],bomb2:[27,-24],boss:[2,-28],vip:[-45,-42]},
  env:{el:50,az:58,turb:7,ray:1.1,mie:.005,mieG:.8,sunC:[1,.92,.77],sunI:9.5,hemi:[0xc9d2dc,0xc08a50,.6],fog:[.84,.69,.47],fogD:.0030,exp:.44,envI:1,
    gnd:[.52,.36,.20],cLit:[1.5,1.42,1.3],cSun:[2.2,2,1.7],cShade:[.72,.70,.70],cCov:-.10,weather:'dust',amb:'desert'},
  build(){
    const K=KIT,{add,box,cyl,col,line,pipe,sign}=K,mt=K.mat,A=MAP.b,P2=Math.PI/2;
    const tSand=K.once('tsand',()=>buildTex(512,(u,v,o,x,y)=>{ // wind ripples that fork and fade, grain, small stones
      const w=fbm(u,v,4,3,3,801),w2=fbm(u,v,3,7,7,809),n=fbm(u,v,4,20,20,823),g=hash(x,y,23),t=(v*13+u*2+(w-.5)*5.5+(w2-.5)*1.2)%1,f=t<0?t+1:t,rp=f<.68?smooth(0,.68,f):1-smooth(.68,1,f),k=smooth(.34,.62,w2*.5+w*.5),st=vnoise(u*90,v*90,90,90,829)>.93?1:0;
      o.h=rp*k*.9+n*.25+g*.10+st*.5;const c=.92+(rp-.5)*.10*k+(n-.5)*.16+(g-.5)*.08-st*.18;o.r=.80*c;o.g=.625*c;o.b=.43*c;o.ro=.93;},2.4));
    const sand=K.ground('sand',tSand,{scale:4.4,col2:[.84,.76,.68],amt:.8,ns:.9});
    const beige=mt.paint(0xcfc3a6),white=mt.paint(0xd9d7cf),rustP=mt.paint(0x8a5a3c),yel=mt.paint(0xd59a16),redP=mt.paint(0xa8301d),blue=mt.paint(0x2f5d74),steel=M.steel,fr=mt.metal(0x4a443c,.5,.85),conc=mt.conc(0xd6bf9a),dark=mt.metal(0x2a2320,.3,1),pA=mt.paint(0xb8b2a2),pB=mt.paint(0x9a6b46),pC=mt.paint(0x6f7f7c),
      bag=mt.plain(0xb09468,.97),canvas=mt.plain(0xb7a27a,.95,{side:THREE.DoubleSide}),canv2=mt.plain(0x7c8a78,.95,{side:THREE.DoubleSide}),rockM=mt.conc(0xb98a5c),pipes=[pA,pB,steel,pC,pA,yel];
    M.cont.tan=mt.corr(0xb79a68);M.cont.rust=mt.corr(0x93512e);M.cont.teal=mt.corr(0x3f6f70);
    // ---- ground: flat square, then dunes and table mountains
    {const g=new THREE.Mesh(new THREE.PlaneGeometry(2*A+14,2*A+14),sand);g.rotation.x=-P2;g.receiveShadow=true;g.userData.surface='concrete';g.userData.keep=true;world.add(g);solids.push(g);}
    K.terrain({gap:5,na:180,nr:46,r1:1700,col:[.60,.36,.165],rock:[.30,.145,.07],slope:[.55,.80],h:(x,z,d)=>{
      const wx=x+30*vnoise(x/90+80,z/90+80,4096,4096,3),q=(wx*.8+z*.6)/58+2*vnoise(x/160+40,z/160+40,4096,4096,8),f=q-Math.floor(q),du=f<.7?smooth(0,.7,f):1-smooth(.7,1,f),r=Math.hypot(x,z);
      const me=smooth(.56,.60,fbm((x+3000)/6000,(z+3000)/6000,3,9,9,77))*smooth(620,820,r);return .05+smooth(0,55,d)*(1.5+du*9*vnoise(x/120+70,z/120+70,4096,4096,5)+smooth(150,900,d)*30)+me*(150+30*vnoise(x/50+90,z/50+90,4096,4096,6));}});
    const road=K.slabMat('road',T.asphalt,{scale:5,col:[1.5,1.3,1.05],cov:.86,ns:.5}),yard=K.slabMat('yard',T.concrete,{scale:4,col:[.72,.55,.36],cov:.93,ns:.7});
    K.slab(road,0,0,10,2*A+10);K.slab(road,0,18,2*A+6,7,{y:.011});K.slab(yard,-31,-3,30,30);K.slab(yard,38,-3,24,42);K.slab(yard,-26,38,22,16);K.slab(yard,34,-39,34,26);K.slab(yard,2,-28,24,22,{y:.014});
    // ---- border: blast walls to the north and south, fence and drifting sand on the sides
    K.limits();
    for(const s of[-1,1])for(let i=0;i<50;i++){const x=-A+1.16+i*2.36,h=3.6;if(s>0&&i>21&&i<28)continue;box(conc,x,.0,s*(A-.1),2.3,h,.34,{ts:3,solid:true,surface:'concrete'});box(conc,x,0,s*(A-.1),2.3,.5,1.1,{ts:3,c:.08});}
    K.fence(-3-4,A-.1,9,A-.1,3.4,{col:false});for(const s of[-1,1])K.fence(s*A,s*A,s*A,-s*A,3,{col:false});
    for(let i=0;i<9;i++)for(const s of[-1,1])K.heap(sand,s*(A+3),-A+7+i*12.6,10,16,1.2+R()*1.6,{cast:false});
    // ---- PIPE RACK from west to east with a walkway beside it
    const Y=4.06;
    for(let x=-24;x<=38;x+=6.2){for(const z of[-8.2,-12]){box(fr,x,0,z,.26,7.4,.26,{solid:true});col(x,0,z,.3,7.4,.3);box(conc,x,0,z,.7,.25,.7,{surface:'concrete'});}for(const y of[5.0,6.9])box(fr,x,y,-10.1,.2,.24,4.4);line(fr,[x,5.1,-8.2],[x,6.9,-12],.05,{sq:true,cast:false});}
    for(const z of[-8.2,-12])for(const y of[5.1,7])box(fr,7,y,z,62.4,.16,.12);
    [[-8.9,5.42,.17],[-9.5,5.47,.22],[-10.25,5.55,.30],[-11.1,5.45,.20],[-11.6,5.4,.15],[-9.1,7.3,.22],[-9.9,7.4,.32],[-10.8,7.27,.19],[-11.4,7.25,.17]].forEach(([z,y,r],i)=>pipe(pipes[i%6],[-26.5,y,z],[40,y,z],r,{fl:12.4,seg:9}));
    K.deck(-29,-6,12,6,Y,{rails:'nsew',gap:[['s',-32,1.7],['n',-25.4,1.7],['e',-6,2.2]],frame:fr,rail:yel});K.stairs(-32,-3,'-z',1.6,Y,{frame:fr});K.stairs(-25.4,-9,'+z',1.6,Y,{frame:fr});
    K.deck(-2,-6,42,2.2,Y,{rails:'ns',frame:fr,rail:yel,legs:false});for(const x of[-17.8,-5.4,7,16])for(const s of[-1,1]){box(fr,x,0,-6+s,.16,Y-.3,.16,{solid:true});col(x,0,-6+s,.2,Y-.2,.2);}
    K.deck(22,-6,6,6,Y,{rails:'nsew',gap:[['s',23,1.7],['n',20.6,1.7],['w',-6,2.2]],frame:fr,rail:yel});K.stairs(23,-3,'-z',1.6,Y,{frame:fr});K.stairs(20.6,-9,'+z',1.6,Y,{frame:fr});
    sign('ALTEZZA MAX 4 m',0,Y-.62,-4.83,0,3,.55,{stripe:true});sign('ALTEZZA MAX 4 m',0,Y-.62,-7.17,Math.PI,3,.55,{stripe:true});
    // ---- DISTILLATION UNIT
    const column=(x,z,r,h,m,n)=>{cyl(conc,x,0,z,r+.5,.6,{seg:20,ts:3});add(K.cylGeo(r,h,{seg:22,ts:3}),m,x,h/2+.5,z,{solid:true});add(K.uvMul(new THREE.SphereGeometry(r,22,6,0,6.283,0,P2),4,1),m,x,h+.5,z);K.round(x,z,r+.35,h);contact(x,z,r*2,r*2);
      for(let i=1;i<=n;i++){const y=h*i/(n+.3),a0=i*1.7;for(let k=0;k<9;k++){const a=a0+k*.5;box(mt.grate(),x+Math.cos(a)*(r+.6),y,z+Math.sin(a)*(r+.6),1.1,.07,.95,{ry:-a});box(yel,x+Math.cos(a)*(r+1.1),y+.95,z+Math.sin(a)*(r+1.1),.05,.05,.98,{ry:-a});box(yel,x+Math.cos(a)*(r+1.1),y,z+Math.sin(a)*(r+1.1),.05,1,.05,{ry:-a,cast:false});}
        K.ladder(yel,x+Math.cos(a0+.3)*(r+.18),z+Math.sin(a0+.3)*(r+.18),-a0-.3,h/(n+.3),y-h/(n+.3));add(new THREE.TorusGeometry(r+.03,.07,5,22),fr,x,y-.9,z,{rx:P2,cast:false});}
      add(new THREE.SphereGeometry(.16,8,6),M.redLamp,x,h+r+.6,z,{cast:false});};
    column(-41,-6,2.2,25,beige,5);column(-29,-14.2,1.5,33,white,6);column(-39.5,5.5,1.6,17,beige,3);
    { // furnace with its stack
      const x=-23.5,z=7;box(rustP,x,1.2,z,6,5.2,5,{ts:3,solid:true});for(const a of[-1,0,1])for(const b of[-1,1]){box(fr,x+a*2.8,0,z+b*2.3,.35,6.6,.35);}box(conc,x,0,z,5.4,1.2,4.4,{ts:3,solid:true});col(x,0,z,6,6.4,5);contact(x,z,6,5);box(rustP,x,6.4,z,3.4,1.6,3,{c:.3,ts:3});cyl(beige,x,8,z,.85,14,{r2:.7,seg:16});for(const y of[11,15,19])add(new THREE.TorusGeometry(.86,.07,5,16),redP,x,y,z,{rx:P2,cast:false});
      for(let i=0;i<4;i++)pipe(pB,[x-2.2+i*1.4,1.6+i*.5,z+2.62],[x-2.2+i*1.4,5.6,z+2.62],.1,{fl:0});sign('H-101',x,4.6,z+2.53,0,1.6,.7,{bg:'#a8301d',fg:'#fff'});sign('PERICOLO',x-3.03,2.2,z,-P2,1.8,.6,{stripe:true});}
    pipe(pA,[-38.6,8.5,-6],[-26.5,8.5,-6],.26);pipe(pA,[-26.5,8.5,-6],[-26.5,8.5,-9.5],.26,{fl:0});pipe(pA,[-26.5,5.47,-9.5],[-26.5,8.5,-9.5],.26,{fl:0});K.elbow(pA,-26.5,8.5,-6,.26);K.elbow(pA,-26.5,8.5,-9.5,.26);K.elbow(pA,-26.5,5.47,-9.5,.26);
    pipe(pB,[-39.5,3.2,3.9],[-39.5,3.2,-3.8],.2);pipe(steel,[-29,22,-12.7],[-29,22,-9],.2,{fl:0});pipe(steel,[-29,7.4,-9],[-29,22,-9],.2);K.elbow(steel,-29,22,-9,.2);pipe(steel,[-37.9,6.4,5.5],[-26.5,6.4,5.5],.18);
    // heat exchangers and pumps: cover at chest height
    for(const [x,z,ax] of[[-33,8,'x'],[-20,-16.5,'x']]){K.drum(beige,x,z,ax,.7,4.4,1.15);}
    for(const [x,z] of[[-35.5,-13.5],[-16.5,1.5],[30.5,3]]){box(conc,x,0,z,1.8,.3,1.1,{surface:'concrete',solid:true});K.loft(blue,x,0,z,[[-.8,.5,.5,.75],[-.75,.62,.62,.75],[.1,.62,.62,.75],[.15,.3,.3,.75],[.4,.3,.3,.75],[.42,.8,.8,.72],[.7,.8,.8,.72],[.74,.35,.35,.72]],{n:12});cyl(blue,x+.55,1,z,.13,.7,{seg:8});col(x,0,z,1.8,1.12,1.1);contact(x,z,1.8,1.1);}
    // ---- ground pipelines: low cover with gaps to go through
    const bundle=(x0,z0,x1,z1,n)=>{const X=x0!==x1,l=X?x1-x0:z1-z0;for(let i=0;i<n;i++){const o=(i-(n-1)/2)*.5,r=.17+(i%3)*.04,y=.62,a=X?[x0,y,z0+o]:[x0+o,y,z0],b=X?[x1,y,z1+o]:[x1+o,y,z1],m=pipes[(i+n)%6];pipe(m,a,b,r,{fl:4,seg:9});for(const e of[a,b]){K.elbow(m,...e,r);pipe(m,[e[0],0,e[2]],[e[0],y,e[2]],r,{fl:0,seg:9});}}
      for(let t=1.2;t<l;t+=2.8)box(conc,X?x0+t:x0,0,X?z0:z0+t,X?.3:n*.5+.2,.42,X?n*.5+.2:.3,{surface:'concrete'});const w=n*.5+.1;col((x0+x1)/2,0,(z0+z1)/2,X?l+.3:w,.9,X?w:l+.3);contact((x0+x1)/2,(z0+z1)/2,X?l:w,X?w:l);};
    bundle(-15,12.5,-6.5,12.5,3);bundle(6.5,13,15,13,3);bundle(-14,-18.5,-7,-18.5,4);bundle(12,-17,19,-17,3);bundle(50,-44,50,-24,3);bundle(50,-14,50,4,3);bundle(50,10,50,20,3);bundle(-49,-4,-49,8,3);bundle(-20,26,-9,26,4);bundle(20,30,28,30,3);bundle(18,2,18,9,3);bundle(-14,-38,-14,-30,3);bundle(18,-37,18,-30,2);
    for(const [x,z] of[[-11,12.5],[10,13],[-10,-18.5],[50,-34],[50,-5],[-15,26],[-49,2]])K.valve(redP,x,1.12,z,.24,R()*3);
    // ---- SPHERES on legs: one can walk underneath
    for(const z of[-16,10]){const x=38,r=6,y=8.3;add(K.uvMul(new THREE.SphereGeometry(r,36,22),10,5),white,x,y,z,{solid:true});for(let i=0;i<10;i++){const a=i/10*6.283+.31,c=Math.cos(a),s=Math.sin(a);cyl(beige,x+c*5.75,0,z+s*5.75,.22,y,{seg:9,solid:true});col(x+c*5.75,0,z+s*5.75,.42,y,.42);const b=a+.6283;line(fr,[x+c*5.75,.6,z+s*5.75],[x+Math.cos(b)*5.75,5.6,z+Math.sin(b)*5.75],.04,{cast:false});}
      add(new THREE.TorusGeometry(r+.1,.12,6,40),yel,x,y,z,{rx:P2});for(let i=0;i<20;i++){const a=i/20*6.283;box(yel,x+Math.cos(a)*6.7,y+.1,z+Math.sin(a)*6.7,.05,1,.05,{cast:false});}for(const h of[.6,1.1])add(new THREE.TorusGeometry(6.7,.03,4,40),yel,x,y+h,z,{rx:P2,cast:false});add(new THREE.RingGeometry(6.02,6.75,40),mt.grate(),x,y+.1,z,{rx:-P2});
      col(x,2.3,z,6,12,6);col(x,3.7,z,9.4,9.2,9.4);pipe(redP,[x,.0,z],[x,2.6,z],.26,{fl:1.2,col:true});K.valve(redP,x,1.3,z+.45,.3);cyl(steel,x,14.2,z,.3,1);sign('GPL',x-5.36,8.9,z+3.34,-P2+.55,2.6,1.4,{bg:'#a8301d',fg:'#fff',sub:z<0?'S-201':'S-202'});}
    // ---- TANK FARM inside low walls
    K.tank(white,42,-41,6.5,8.5,{ring:fr});K.tank(beige,25,-39.5,5,7,{ring:fr});sign('T-07',42-4.62,5.6,-41+4.62,-Math.PI/4,3.2,1.7,{bg:'#d9d7cf',fg:'#a8301d'});sign('T-05',25-3.56,4.6,-39.5+3.56,-Math.PI/4,2.4,1.3,{bg:'#cfc3a6',fg:'#23211d'});
    for(let i=0;i<26;i++){const a=.6+i*.13,y=.3+i*.31;box(mt.grate(),42+Math.cos(a)*7.0,y,-41+Math.sin(a)*7.0,.35,.05,.95,{ry:-a+P2});if(i%3===0)box(yel,42+Math.cos(a)*7.4,y,-41+Math.sin(a)*7.4,.04,1,.04,{cast:false});for(const h of[1,-.05])if(i)line(yel,[42+Math.cos(a-.13)*7.4,y-.31+h,-41+Math.sin(a-.13)*7.4],[42+Math.cos(a)*7.4,y+h,-41+Math.sin(a)*7.4],.03,{sq:true,cast:false});}
    for(const [x,z,w,d] of[[25,-32,8,.35],[36,-32,8,.35],[48,-32.2,5,.35],[18.6,-44,.35,8],[33,-45,.35,7]]){box(conc,x,0,z,w,.95,d,{ts:3,solid:true,surface:'concrete'});col(x,0,z,w,.95,d);contact(x,z,w,d);}
    pipe(pA,[30,1,-39.5],[36,1,-39.5],.2,{fl:2});K.valve(redP,33,1.5,-39.5,.28);col(32.6,.6,-39.5,4,.7,.4);
    // ---- CONTROL ROOM, with a walkable roof
    { const x=-26,z=38,w=14,d=9,h=3.4,wl=mt.conc(0xe2cfa9);
      K.shed(wl,x,z-d/2,w,'x',h,[{c:-4.4,w:3,y0:1.1,y1:2.2},{c:0,w:2.4,y1:2.4},{c:4.4,w:3,y0:1.1,y1:2.2}],{th:.35,ts:3,trim:fr,surface:'concrete'});K.shed(wl,x,z+d/2,w,'x',h,[{c:-3.6,w:2.4,y1:2.4},{c:3.2,w:3,y0:1.1,y1:2.2}],{th:.35,ts:3,trim:fr,surface:'concrete'});
      K.shed(wl,x+w/2,z,d,'z',h,[{c:0,w:2.4,y1:2.4}],{th:.35,ts:3,trim:fr,surface:'concrete'});K.shed(wl,x-w/2,z,d,'z',h,[{c:1.5,w:2.4,y0:1.1,y1:2.2}],{th:.35,ts:3,trim:fr,surface:'concrete'});
      box(wl,x,h,z,w+.5,.3,d+.5,{ts:3,solid:true,surface:'concrete'});col(x,h,z,w+.5,.3,d+.5);box(mt.conc(0x7d7264),x,0,z,w-.3,.03,d-.3,{cast:false});const y=h+.3,e=w/2+.1,f=d/2+.1;
      for(const s of[-1,1]){box(wl,x,y,z+s*f,w+.5,.75,.25,{ts:3,solid:true,surface:'concrete'});col(x,y,z+s*f,w+.5,.75,.25);}box(wl,x+e,y,z,.25,.75,d+.2,{ts:3,solid:true,surface:'concrete'});col(x+e,y,z,.25,.75,d+.2);for(const s of[-1,1]){box(wl,x-e,y,z+s*2.8,.25,.75,3.8,{ts:3,solid:true,surface:'concrete'});col(x-e,y,z+s*2.8,.25,.75,3.8);}
      K.stairs(x-e-.1,z,'+x',1.7,y,{block:conc});
      box(beige,x+3.5,y,z-1.8,2,1.1,1.5,{c:.05,solid:true});col(x+3.5,y,z-1.8,2,1.1,1.5);add(K.cylGeo(.55,.05,{seg:14}),fr,x+3.5,y+1.12,z-1.8);cyl(fr,x-3,y,z+2.5,.05,5,{seg:6});K.bags(bag,x-2,z-3.2,3,'x',3,{y});
      for(const [a,b,l] of[[-1.7,-1.2,4.2],[-1.7,1.6,4.2]]){box(mt.paint(0x6d7772),x+a,0,z+b,l,.95,.8,{c:.04,solid:true});col(x+a,0,z+b,l,1,.8);for(let i=0;i<4;i++){K.monitor(x+a-1.5+i,.95,z+b-.1,0);}}
      box(fr,x+6.5,.0,z-3.2,.5,2.1,1.6);col(x+6.5,0,z-3.2,.5,2.1,1.6);for(let i=0;i<8;i++)box(mt.emis(i%3?.1:1,.8,.25,2),x+6.24,.4+(i%4)*.42,z-3.6+(i>3?.7:0),.02,.05,.22,{cast:false});
      sign('SALA CONTROLLO',x,2.95,z-d/2-.19,Math.PI,4.6,.7,{bg:'#23424a',fg:'#f0e6cf'});sign('SALA CONTROLLO',x+w/2+.19,2.95,z,P2,4,.65,{bg:'#23424a',fg:'#f0e6cf'});}
    // ---- wrecks, camp, containers
    K.truck(6,24,.55,{load:'tank',lcol:0x3a2c22,wreck:true,len:7});K.jeep(-6,33,-.7,{wreck:true});K.jeep(33,24,2.5,{col:0xb79a68});K.truck(-22,-29,Math.PI/2,{col:0xb79a68,load:'tarp',lcol:0x8b7b58});K.truck(49.5,32,-P2,{col:0xd8d4c8,load:'tank',lcol:0xd9d7cf,len:6});
    for(const [x,z,h] of[[3.6,25.2,3.2],[9.8,21.8,2.2]])K.board(K.flame(),x,1.2,z,h*.7,h);K.board(K.plume(.04,.036,.033,.62),5,1.8,24,20,26);
    container(-50,-20,'z','tan');container(-50,-20,'z','rust',1);container(-38,-31,'x','teal');container(13,-24,'z','teal');container(-54,40,'z','rust');container(-41,28,'x','tan');container(24,40,'x','rust');container(24,40,'x','tan',1);container(33.5,46,'z','teal');container(-7,-44,'x','tan');container(54,-50,'x','rust');container(-19,-45,'z','rust');
    bunker(-34,-49,'+x');bunker(15,-48,'-x');bunker(48,24-1,'-x');bunker(14,39,'-x');
    [[-6,42,0],[6,43,0],[-3,-14.6,0],[4,-14.6,0],[-7,1,1],[8.5,-1,1],[0,12.4,0],[-22,20,1],[24,17,0],[-46,14,0],[-28,25,0],[-40,-24.6,0],[30,-10,1],[44,-32+4.4,0],[-1,-40,0],[8,-38.5,0],[-4,-20,0]].forEach(b=>barrier(...b));
    K.bags(bag,-7.6,-26,4,'z');K.bags(bag,12,-31.5,4,'z');K.bags(bag,-28,14,4.5,'x');K.bags(bag,-41.5,19,4,'z');K.bags(bag,31,-3,3.6,'z');K.bags(bag,45,-3,3.6,'z');K.bags(bag,36,18.5,4,'x');K.bags(bag,0,45.5,4,'x');K.bags(bag,-48,-34,4,'x');K.bags(bag,-15,42,3,'z');
    const tarp=K.wrap('trim',(x,z,w,d,m,ry=0)=>K.group(x,0,z,ry,()=>{const g=new THREE.PlaneGeometry(w,d,10,8);g.rotateX(-P2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)/w*2,v=p.getZ(i)/d*2;p.setY(i,2.75-.42*(1-u*u)*(1-v*v)+.35*u*v+.08*Math.sin(u*7+v*5));}K.uvMul(g,w/2,d/2);g.computeVertexNormals();add(g,m,0,0,0);for(const a of[-1,1])for(const b of[-1,1]){const h=2.75+.35*a*b;line(fr,[a*w/2,0,b*d/2],[a*w/2,h+.1,b*d/2],.045);line(fr,[a*w/2,h,b*d/2],[a*(w/2+1),0,b*(d/2+.7)],.012,{cast:false});}}));
    tarp(-44,-41,7,6,canvas,.08);tarp(-15,20.5,6,5,canv2,-.1);tarp(29,37,6.5,5,canvas,.12);
    for(const [x,z] of[[-47,-39.6],[-41.8,-43.4]]){box(M.wood,x,.7,z,1.8,.06,.9,{solid:true,surface:'wood'});for(const s of[-1,1])box(fr,x+s*.8,0,z,.06,.7,.8);col(x,0,z,1.8,.78,.9);box(mt.paint(0x59603f),x+.3,.76,z,.6,.3,.4);}
    for(const [x,z] of[[-13,20.6],[-16.8,21.6],[30.5,37.6],[27.4,36],[22.6,-27.6],[-9.6,-33],[44.5,14.5],[-51,-10]])K.sacks(bag,x,z,R(),4);
    for(const [x,z,n] of[[-10,30,4],[11.5,8,3],[-20,-22,4],[45,37,4],[-52,30,3]])K.tyres(x,z,n);
    K.forklift(22,-21,.4);K.forklift(-12.5,36,2.2,0x2f5d74);
    // pumpjack: it works
    const jack=(x,z,ry,k=1)=>{const W_=(lx,lz)=>[x+(lx*Math.cos(ry)+lz*Math.sin(ry))*k,z+(-lx*Math.sin(ry)+lz*Math.cos(ry))*k];
      K.group(x,0,z,ry,()=>{const n=world.children.length;box(conc,0,0,0,7.5*k,.35*k,2*k,{solid:true,surface:'concrete',ts:3});for(const s of[-1,1]){line(redP,[-.7*k,.3*k,s*.8*k],[.3*k,4.6*k,s*.15*k],.12*k,{sq:true});line(redP,[1.3*k,.3*k,s*.8*k],[.3*k,4.6*k,s*.15*k],.12*k,{sq:true});}box(fr,-2.6*k,.3*k,0,1.2*k,1.5*k,1.1*k);cyl(steel,3.3*k,0,0,.09*k,3.2*k,{seg:8});cyl(redP,3.3*k,.3*k,0,.25*k,.9*k,{seg:10});});
      const g=new THREE.Group(),[px,pz]=W_(.3,0);g.position.set(px,4.7*k,pz);g.rotation.order='YXZ';const parts=[boxGeo(6.2*k,.42*k,.3*k,1.5).translate(-.1*k,0,0),boxGeo(.7*k,1.7*k,.36*k,1.5).translate(2.95*k,-.25*k,0),boxGeo(.9*k,.8*k,.7*k,1.5).translate(-2.9*k,-.1*k,0)].map(q=>q.toNonIndexed()),b=new THREE.Mesh(mergeGeometries(parts),redP);b.castShadow=true;g.add(b);world.add(g);
      const c=new THREE.Group(),[cx,cz]=W_(-2.4,0);c.position.set(cx,1.9*k,cz);const cm=new THREE.Mesh(mergeGeometries([-1,1].map(s=>boxGeo(.5*k,2*k,.22*k,1.5).translate(0,-.6*k,s*.72*k).toNonIndexed())),fr);cm.castShadow=true;c.add(cm);world.add(c);c.userData.keep=true;
      K.anim(g,(o,t)=>{const a=t*1.1+x;o.rotation.set(0,ry,Math.sin(a)*.2);c.rotation.set(0,ry,a);},b);};
    jack(-46,-28.2+0,Math.PI);K.fix(()=>K.obb(-46,-28.2,0,7.5,2,2.6));jack(-88,20,.4,1.6);jack(-96,-34,1,1.6);jack(92,34,2.6,1.6);
    // ---- barrels everywhere, in chains
    for(const [x,z] of[[8.8,18],[9.6,18.7],[1,27.8],[1.7,28.5],[-18.4,3.3],[-18.1,4.2],[-17.6,10.4],[-35.6,-15.6],[-36.3,-15.1],[30.5,-6.5],[30.9,-7.3],[32,14.4],[31.3,14.9],[21.3,-32.8],[22,-33.4],[29.6,-33],[45.2,-24],[45.9,-23.4],[-45,-15],[-45.6,-15.7],[-32,-26],[-31.2,-26.4],[13.4,-12.2],[14.1,-13],[-9.6,-9.6],[-10.3,-10.1],[-17.2,-24],[38,31],[38.8,31.4],[-37.6,33.2],[-21,31.6],[-20.3,31.1]])addBarrel(x,z,true);
    K.reserve(()=>{scatterBarrels(8,8);scatterCrates(14);},[[-32,3,2],[-25.4,-15,2],[23,3,2],[20.6,-15,2],[-38.5,38,2],[-26,32,2],[-29.6,44,2],[-17.5,38,2]]);
    // ---- palms, rocks, sand creeping in
    const palm=K.wrap('wood',(x,z,h,ry)=>{const lean=.12*h,q=[];for(let i=0;i<=6;i++){const t=i/6;q.push([lean*t*t,h*t]);}for(let i=0;i<6;i++)add(K.cylGeo(.21-.017*i+.05,h/6+.06,{r2:.19-.017*i,seg:8,ts:.7}),mt.plain(0x7a5c3c,1),x+(q[i][0]+q[i+1][0])/2*Math.cos(ry),(q[i][1]+q[i+1][1])/2,z-(q[i][0]+q[i+1][0])/2*Math.sin(ry),{ry,rz:-(q[i+1][0]-q[i][0])/(h/6)});
      const pos=[],n=13;for(let f=0;f<n;f++){const a=f/n*6.283+R()*.3,l=2.3+R()*.8,up=.75-(f%3)*.5+R()*.2,c=Math.cos(a),s=Math.sin(a),pt_=t=>[t*l,up*t*l-1.05*l*t*t*.75];for(let i=1;i<11;i++){const t=i/11,[r,y]=pt_(t),[r2,y2]=pt_(t+.075),w=.62*Math.sin(Math.PI*Math.min(1,t*.86+.12));for(const k of[-1,1])pos.push(r*c,y,r*s, r2*c,y2,r2*s, (r2+.16)*c-k*w*s,y2-.24-w*.35,(r2+.16)*s+k*w*c);}}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));g.computeVertexNormals();add(g,mt.plain(0x5f7236,.85,{side:THREE.DoubleSide}),x+lean*Math.cos(ry),h,z-lean*Math.sin(ry));col(x,0,z,.42,h*.7,.42);});
    palm(41,43,6.5,.5);palm(37.5,39.5,5.2,2.4);palm(53,42,6,4);palm(-52,49,6.2,1);palm(-44,52,5,3);palm(-55,-52,6,.3);
    for(const [x,z,s] of[[40,36,1.5],[43.5,39.6,.9],[53,14,1.3],[-54,-30,1.6],[-52.5,14,1.1],[-46,46,1.7],[-42,44,.8],[7,-54,1],[-13,-54,1.4],[54.5,-20,1.2],[20,52,1.5],[23,53,.8]])K.rock(rockM,x,z,s);
    for(let i=0;i<40;i++)K.rock(rockM,(R()*2-1)*(A-2),(R()*2-1)*(A-2),.08+R()*.16,{col:false,sy:.6});
    for(let i=0;i<34;i++){const a=R()*6.28,q=A+18+R()*120;K.rock(rockM,Math.cos(a)*q*1.25,Math.sin(a)*q*1.25,1+R()*4,{col:false,sink:.9});}
    K.brand([['SAHRA OIL','#f3e8cc','PERFORAZIONI'],0,['SAHRA OIL','#f3e8cc','PERFORAZIONI'],['GIBLI','#f3e8cc','TRASPORTI']]);K.tint(conc);K.capAll(sand);
    for(const [x,z,w,d,h,s] of[[-33.6,34,2.4,3,.6,'+x'],[-26+3.8,43.6,6,2,.7,'-z'],[13,42.7,8,2,.7,'-z'],[49,26.8,8,2,.6,'-z'],[52.7,23,2,6,.8,'-x'],[-50,-15.6,3,2,.8,'-z'],[-40.9,26,6,2,.6,'+z'],[24,42.1,7,2,.7,'-z'],[42,-49.2,12,3,1.2,'+z'],[25,-45.6,10,3,1,'+z'],[-20.2,8,1.6,6,.8,'-x'],[-34,-53,8,2,.8,'+z']])K.heap(sand,x,z,w,d,h,{side:s,cast:false,nx:10,nz:10});
    for(const [x,z,w,d,h] of[[40,38,11,8,1.0],[-46,48,12,9,1.1],[-54,-31,7,10,.9],[21,52.5,9,6,.8],[54,15,6,9,.8]])K.heap(sand,x,z,w,d,h,{});
    for(let i=0;i<40;i++){const x=(R()*2-1)*(A-4),z=(R()*2-1)*(A-4);if(free(x,z,1,1,.2)&&!(Math.abs(x+26)<8&&Math.abs(z-38)<5.5))K.heap(sand,x,z,3+R()*5,2+R()*3,.10+R()*.14,{ry:R()*3,cast:false,nx:7,nz:7});}
    const tr=K.once('trkd',()=>new THREE.MeshStandardMaterial({color:0x6e5030,alphaMap:K.tex.tread(),transparent:true,opacity:.4,roughness:1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
    for(const c of[[[3,56],[2,36],[-3,24],[-2,8],[2,-10],[-2,-30],[-3,-54]],[[2,36],[14,30],[26,27],[44,40],[52,52]],[[-2,18],[-20,22],[-46,22],[-54,8],[-52,-14],[-44,-34]],[[-2,-30],[16,-27],[34,-26],[53,-22],[55,-44]]])K.ribbon(tr,K.curve(c,46),2.1,.02);
    // ---- skyline: the rest of the refinery and the flare
    { for(const [x,z,r,h] of[[-92,-120,3,46],[-80,-128,2.2,58],[-70,-118,2.6,38],[-104,-112,2,52],[52,-140,3,44],[64,-146,2,56],[-30,-150,2.4,40]]){add(K.cylGeo(r,h,{seg:14,ts:5}),h>45?white:beige,x,h/2,z);for(let i=1;i<6;i++)add(K.cylGeo(r+1,.35,{seg:14}),fr,x,h*i/6,z);add(new THREE.SphereGeometry(.45,6,5),M.redLamp,x,h+.6,z,{cast:false});}
      for(const [x,z,r,h] of[[10,-128,13,13],[-20,-122,11,12],[92,-96,15,14],[118,-60,13,12],[-126,-60,14,13],[100,92,12,12]])add(K.cylGeo(r,h,{seg:28,ts:5}),white,x,h/2,z);
      for(let i=0;i<5;i++)box(fr,-112+i*14,0,-104,1,16,1);for(let i=0;i<4;i++)pipe(pipes[i],[-114,12+i,-104+(i%2)*1.5],[-54,12+i,-104+(i%2)*1.5],.5,{fl:0});
      const fx=26,fz=-172;K.mast(fr,fx,fz,62,5);cyl(steel,fx,0,fz,.8,66,{seg:10});K.board(K.flame(),fx,65,fz,15,24);K.board(K.plume(.05,.043,.038,.8),fx,70,fz-3,130,130);
      for(let i=0;i<5;i++){const x=150,z=-200+i*95;K.mast(fr,x,z,34,5);box(fr,x,30,z,.6,.6,16);box(fr,x,25,z,.6,.6,12);if(i)for(const s of[-7,7])K.cable(fr,[x,30,z-95+s],[x,30,z+s],4,.06);}}
    for(const x of[-29.5,-22.5]){box(mt.emis(1,.82,.55,4),x,3.3,38,.3,.06,2,{cast:false});const l=new THREE.PointLight(0xffd9a0,22,9,1.8);l.position.set(x,2.9,38);world.add(l);} // every map has two lights: a different number would recompile all the materials
    K.dress('deserto',{col:[.60,.36,.165],dirt:[.50,.30,.14],top:.04,low:.45,lowH:.75,rust:.85,rough:.95,rooms:[[-33.1,-.1,33.4,-18.9,3.42,42.6]],dim:1.15});
  }
};
