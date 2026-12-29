/* ================================================================== MAP: QUARTIERE VECCHIO (old town, late afternoon) */
// Lanes north-south: west alley | main street, bent at the square | courtyard with a portico. The cross street, two passages and four premises join them.
// Facades and street furniture come from the harbour map (24), walls of the premises are breakable pieces of about 2 m.
MAPS.strade={id:'strade',name:'Quartiere Vecchio',desc:'Strade strette e botteghe nel sole del pomeriggio: vicolo, corso, portici e un tetto da contendersi.',b:41,seed:8123,
  spawn:[[1.5,35.5],[-2.5,-35.5],[-30.5,31.5],[30.5,-31.5],[30.5,32],[-30.5,-32]],
  pts:{A:[-36,0],B:[3,3.6],C:[32,-1],extract:[28,-35],hack1:[-8.4,14.6],hack2:[8.4,-15],bomb1:[-31,-23],bomb2:[33,21],boss:[-13,-35.6],vip:[13.7,15.2]},
  menu:{r:7,h:5.2,y:3.4},
  env:{el:47,az:306,turb:3.2,ray:1.5,mie:.004,mieG:.78,sunC:[1,.83,.60],sunI:9,hemi:[0xccd4dc,0xc9a078,1.6],fog:[.66,.68,.70],fogD:.0024,exp:.56,envI:1.2,skyI:.62,skySat:1.15,
    gnd:[.36,.28,.20],cLit:[1.5,1.36,1.2],cSun:[2.4,1.9,1.4],cShade:[.60,.60,.66],cCov:-.03,wet:0,rays:.35,grade:{con:1.08,sat:1.08,gain:[1.03,1,.96]},amb:'borgo'},
  build(){
    const K=KIT,mt=K.mat,PI=Math.PI,A=MAP.b,{C,B,pick,mul,IRON,STONE,DARK,UB,BUSH,solid,block,bar,cyl,side,P,lb,lq,street,flat,hip,bld,shutter,shop,door,awning,car,dumpster,planter,sandbags,jersey,bench,table,laundry}=MAPS.citta.build(true);
    const OCRA=[.66,.43,.20],TERRA=[.58,.25,.15],CREMA=[.70,.60,.43],ROSA=[.64,.37,.29],SALVIA=[.42,.47,.33],BIANCO=[.72,.68,.60],hex=c=>new THREE.Color(...c).getHex(),lights=[],lamp=(x,y,z,c,r)=>lights.push({x,y,z,c,r});
    // ---- plaster with bare bricks here and there
    const tx=(id,g,k)=>K.once(id,()=>{const t=bakeTex(TEX_N,g,k);flushBakes();return t;}),plaster=tx('tplas',`void tex(vec2 u,out vec3 c,out float h,out float r){vec4 a=texture2D(uN,u),b=texture2D(uN,u*3.0+0.3),d=texture2D(uN,u*2.0+0.6);
      float y=floor(u.y*40.0);vec2 q=vec2(u.x*12.0+0.5*mod(y,2.0),u.y*40.0),f=fract(q);float m=smoothstep(0.0,0.12,min(f.x,1.0-f.x)*2.6)*smoothstep(0.03,0.2,min(f.y,1.0-f.y)),t=fract(sin(mod(floor(q.x),12.0)*12.99+y*78.23)*43758.5);
      float k=a.r*0.62+b.g*0.34+(b.a-0.5)*0.07,x=smoothstep(0.625,0.635,k),e=smoothstep(0.585,0.622,k)*(1.0-x),run=smoothstep(0.5,0.8,a.b);
      float v=0.83+(a.g-0.5)*0.22+(d.r-0.5)*0.14+(b.a-0.5)*0.05-run*0.06-e*0.09;c=mix(v*mix(vec3(1.0,0.99,0.96),vec3(0.97,0.94,0.86),run),mix(vec3(0.70,0.66,0.60),vec3(0.62+t*0.16,0.45+t*0.12,0.37+t*0.10),m),x);
      h=mix(1.0+b.r*0.12+b.a*0.05,0.45+m*0.3+b.a*0.08,x);r=0.93-(a.g-0.5)*0.12;}`,1.3),plasM=K.once('plas',()=>std(plaster,{vertexColors:true}));B.plas=new CBatch();
    const casa=(x0,z0,x1,z1,fl,t,o={})=>{bld(x0,z0,x1,z1,fl,t,{...o,open:true});low(x0,z0,x1,z1,o.sides||'nsew',o.base||mul(t,.93));}; // whole building: floors above and closed ground floor
    // ---- ground
    const pave=(id,t,rgb)=>K.once('pave'+id,()=>{const m=wear(std(t,{polygonOffset:true}),{macro:.5,grime:0}),f=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{f(s,r);lmShader(s);};m.customProgramCacheKey=()=>'wearlm';m.color.setRGB(...rgb);return m;}); // dirt of wear() + dark under the roofs
    const FL=new Map(),flr=(m,x0,z0,x1,z1,y,ts)=>(FL.get(m)||FL.set(m,new CBatch()).get(m)).quad(x0,y,z1,x1-x0,0,0,0,0,z0-z1,[1,1,1],x0/ts,-z1/ts,x1/ts,-z0/ts);
    const setts=pave('setts',C.setts,[5.6,4.7,3.75]),tar=pave('tar',C.setts,[3.9,3.35,2.75]),flag=pave('flag',tx('tflag',`void tex(vec2 u,out vec3 c,out float h,out float r){ // stone slabs, 3 m
      float y=floor(u.y*5.0);vec2 q=vec2(u.x*3.0+0.37*mod(y*2.0,5.0),u.y*5.0),f=fract(q);vec4 a=texture2D(uN,u),b=texture2D(uN,u*4.0+0.2);float t=fract(sin(mod(floor(q.x),3.0)*12.99+y*78.23)*43758.5),m=smoothstep(0.006,0.022,min(f.x,1.0-f.x)+(b.r-0.5)*0.01)*smoothstep(0.01,0.036,min(f.y,1.0-f.y)+(b.g-0.5)*0.015);
      c=mix(vec3(0.34,0.31,0.27),(0.60+t*0.13+(a.r-0.5)*0.16+(b.a-0.5)*0.10+(b.g-0.5)*0.08)*vec3(1.0,0.965,0.90),m);h=m*(0.8+t*0.15)+b.r*0.12+b.a*0.08;r=0.86-t*0.12;}`,1.6),[1,.96,.88]),cotto=pave('cotto',C.brick,[1.05,.84,.66]);
    flr(setts,-470,-470,470,470,0,2.4);flr(tar,-3,8,6,75,.012,3.1);flr(tar,-7,-75,2,-8,.012,3.1);flr(cotto,28,-29,41,29,.012,1.5);
    const walk=(x0,z0,x1,z1)=>{flr(flag,x0,z0,x1,z1,.014,3);const X=x1-x0>z1-z0;for(const e of X?[z0,z1]:[x0,x1])X?B.wall.box(x0,0,e-.09,x1,.03,e+.09,mul(STONE,1.25),2):B.wall.box(e-.09,0,z0,e+.09,.03,z1,mul(STONE,1.25),2);}; // pavement with its kerb, flush: nobody trips on it
    walk(-5,8,-3,41);walk(6,8,8,41);walk(-9,-41,-7,-8);walk(2,-41,4,-8);
    // ---- solid ground floor under an upper building, and the beam over an open one
    const low=(x0,z0,x1,z1,sides,tint=[.62,.56,.46],h=3.8)=>{solid(x0,0,z0,x1,h,z1).userData.collider.fix=true;for(const s of sides){const S=side(x0,z0,x1,z1,s);lq('plas',S,0,S.len,0,h,0,tint,[0,0,S.len/3,h/3]);lb('wall',S,0,S.len,0,.6,0,.03,mul(STONE,.8),2);}};
    const slab=(x0,z0,x1,z1,y=3.1,c=BIANCO)=>block('plas',x0,y,z0,x1,3.8,z1,c,3);
    // ---- shop signs, posters, shop fronts in a row
    const RY={s:0,n:PI,e:PI/2,w:-PI/2},ins=K.wrap('metal',(t,s,S,a,y,w,h,o={})=>{const [x,z]=P(S,a,o.d||.12);if(!o.flat)lb('paint',S,a-w/2-.05,a+w/2+.05,y-h/2-.05,y+h/2+.05,0,(o.d||.12)-.01,DARK);K.sign(t,x,y,z,RY[s],w,h,o);},{hp:30});
    const poster=(S,a,y=1.1)=>lq('sign',S,a-.45,a+.45,y,y+1.2,.02,[.34,.32,.29],SIGN[pick(['post1','post2'])]),STR=[[.62,.10,.07],[.07,.28,.20],[.10,.20,.42],[.70,.44,.10],[.42,.10,.12]];
    const NAMES=[['MERCERIA','#5a1f2a','#f3e6c8'],['PANIFICIO','#d9b35a','#3a2412'],['FERRAMENTA','#23343c','#f0ead8'],['BARBIERE','#eee6d2','#8a1f1a'],['CALZOLAIO','#4b3423','#f0dcae'],['LIBRI USATI','#2d4a3a','#f2e8cc'],['TIPOGRAFIA','#e9e2cf','#22262a'],['OROLOGI','#1f2c4a','#e8d6a0'],['FRUTTA','#3f6b2d','#fff3d0'],['TESSUTI','#7a2f55','#f6e6dc'],['ELETTRICISTA','#d5c23c','#1c1c1c'],['CORNICI','#6a4a2a','#f2e2c0']];let nm=0;
    const row=(s,S,a=2.5,step=3.6)=>{for(;a<S.len-1.5;a+=step){const r=R();if(r<.3)shutter(S,a);else if(r<.5)door(S,a);else if(r<.62){poster(S,a-.5);poster(S,a+.5);}else{shop(S,a,2.6,2.5,.42);const q=NAMES[nm++%NAMES.length],t=R()<.55;ins(q[0],s,S,a,t?3.66:3.02,2.7,t?.36:.46,{bg:q[1],fg:q[2],d:t?.3:.12});if(t)awning(S,a,3.1,2.95,pick(STR),[.72,.67,.56]);}}};
    // ---- breakable pieces: [material,x,y,z,w,h,d] boxes that go away together. c: collider [x,y,z,w,h,d]
    const pc=(kind,ms,c,o)=>piece(kind,ms,[c],o); // kind: wood, metal, wall. o: {pan: which way a wall runs, top: something rests on it}
    const brk=(kind,list,c)=>pc(kind,list.map((q,i)=>q.isMesh?q:K.box(...q,{ts:2,solid:!i,surface:kind})),K.col(...c));
    const GOODS=[0x8f3b2a,0xb98f3e,0x4f6a44,0xcfc4aa,0x36506a,0x54402f].map(c=>mt.plain(c,.7));
    const wuv=(m,ts=3)=>{const p=m.geometry.attributes.position,n=m.geometry.attributes.normal,u=m.geometry.attributes.uv,o=m.position;for(let i=0;i<p.count;i++){const x=p.getX(i)+o.x,y=p.getY(i)+o.y,z=p.getZ(i)+o.z;Math.abs(n.getY(i))>.5?u.setXY(i,x/ts,z/ts):u.setXY(i,(Math.abs(n.getX(i))>.5?z:x)/ts,y/ts);}return m;}; // the plaster goes on from piece to piece
    const base=mt.conc(hex(mul(STONE,.8)));
    const wal=(ax,at,a0,a1,h,col,ops=[],tr=0x2e4034)=>{ // wall of a shop with openings [from,to,y0,y1]; frames belong to the piece above the opening
      const m=K.once('pl'+hex(col)+'s',()=>std(plaster,{color:hex(col)})),f=mt.paint(tr),X=ax==='x',th=.3,bx=(q,a,y,w,hh,d,s)=>K.box(q,X?a:at,y,X?at:a,X?w:d,hh,X?d:w,{ts:3,solid:s,surface:'concrete'});
      const put=(p,q,u,v,op)=>{if(q-p<.05||v-u<.05)return;const n=op?1:Math.max(1,Math.round((q-p)/2)),l=(q-p)/n;for(let i=0;i<n;i++){const c=p+(i+.5)*l,ms=[wuv(bx(m,c,u,l,v-u,th,true))];if(!u)ms.push(bx(base,c,0,l,Math.min(.6,v),th+.1,false));
          if(op&&u){const [a,b,y0,y1]=op,H=y1-y0;for(const e of[a+.05,b-.05])ms.push(bx(f,e,y0,.1,H,th+.06,false));ms.push(bx(f,c,y1-.1,b-a,.1,th+.06,false));if(y0){ms.push(bx(f,c,y0,.07,H,.08,false));ms.push(bx(base,c,y0-.06,b-a+.3,.07,th+.22,false));}}
          pc('wall',ms,K.col(X?c:at,u,X?at:c,X?l:th,v-u,X?th:l),{pan:ax,top:true});}};
      let a=a0;for(const o of ops){put(a,o[0],0,h);put(o[0],o[1],0,o[2],o);put(o[0],o[1],o[3],h,o);a=o[1];}put(a,a1,0,h);};
    const pier=(x,z,h,c=STONE,s=.5)=>{block('plas',x-s/2,0,z-s/2,x+s/2,h,z+s/2,mul(c,1.3),2);B.wall.cbox(x,0,z,s+.1,.6,s+.1,mul(STONE,.75),2);}; // corners stay: they carry the floors above
    const tiles=(x0,z0,x1,z1,a,b,n=1)=>{for(let x=x0,i=0;x<x1-.01;x+=n,i++)for(let z=z0,j=0;z<z1-.01;z+=n,j++)B.paint.quad(x,.016,Math.min(z+n,z1),Math.min(n,x1-x),0,0,0,0,-Math.min(n,z1-z),(i+j)%2?a:b,x/3,z/3,(x+n)/3,(z+n)/3);};
    const pend=(x,z,y=2.5)=>{cyl('paint',x,y+.1,z,.012,.012,3.1-y,DARK,5);B.paint.geo(new THREE.ConeGeometry(.3,.22,14,1,true),cmat(x,y+.08,z),[.10,.16,.13]);B.glow.cbox(x,y-.05,z,.13,.09,.13,[3,2.3,1.3]);lamp(x,y,z,[2.6,1.95,1.25],10);};
    const arch=(x,z,ry,w,r,h=3.8,d=.6)=>{const s=new THREE.Shape(),y=h-r*.75-.55;s.moveTo(-w/2,0);s.lineTo(-r,0);s.lineTo(-r,y);s.absellipse(0,y,r,r*.75,PI,0,true);s.lineTo(r,0);s.lineTo(w/2,0);s.lineTo(w/2,h);s.lineTo(-w/2,h);
      const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:12}),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/3,u.getY(i)/3);B.plas.geo(g,cmat(x,0,z,ry),mul(STONE,1.45));};

    // ================================================================ BLOCK SW: house, bar, covered passage
    bld(-28.5,4,-15,18,3,TERRA,{open:true,sides:'nwe',hip:true,bal:.35});low(-28.5,4,-15,18,'nw',mul(TERRA,.95));low(-28.5,17.7,-15,18,'s',CREMA);
    {const n=side(-28.5,4,-15,18,'n'),w=side(-28.5,4,-15,18,'w');row('n',n,2.4);row('w',w,2.6);const e=side(-28.5,4,-15,8,'e');low(-15.1,4,-15,8,'e',mul(TERRA,.95));door(e,2);}
    bld(-15,8,-5,18,2,OCRA,{open:true,sides:'nes',bal:.45});slab(-15,8,-5,18,3.1,CREMA);
    wal('x',8.15,-14.5,-5.5,3.1,OCRA,[[-13.6,-11.4,.95,2.4],[-10.7,-8.9,0,2.4],[-8.2,-6,.95,2.4]],0x5a1a16);wal('z',-5.15,8.5,17.5,3.1,OCRA,[[9.4,11.6,.95,2.4],[12.6,14.4,0,2.4],[15.2,16.9,.95,2.4]],0x5a1a16);wal('x',17.85,-14.5,-5.5,3.1,CREMA,[[-13.6,-12,0,2.4]],0x5a1a16);
    for(const [x,z] of[[-14.75,8.25],[-5.25,8.25],[-5.25,17.75],[-14.75,17.75]])pier(x,z,3.1);
    tiles(-14.9,8.2,-5.2,17.8,[.30,.26,.21],[.10,.045,.035],.8);
    {const S=side(-15,8,-5,18,'n'),E=side(-15,8,-5,18,'e');ins('BAR DEL POZZO','n',S,5.2,3.45,4.4,.56,{bg:'#6b1a18',fg:'#f6e3b4'});ins('CAFFÈ · GELATI','e',E,4.6,3.45,3.6,.5,{bg:'#6b1a18',fg:'#f6e3b4'});awning(S,8.4,2.6,2.62,STR[0],[.75,.70,.60]);awning(S,2.0,2.6,2.62,STR[0],[.75,.70,.60]);awning(E,7.4,2.6,2.62,STR[0],[.75,.70,.60]);
      lb('wood',side(-14.98,8,-14.9,18,'e'),.4,9.6,0,3.1,0,.05,[.30,.17,.10],1.2);for(let r=0;r<3;r++){B.wood.box(-14.9,1.25+r*.55,9.6,-14.6,1.3+r*.55,16,[.45,.25,.14],1);for(let z=9.75;z<15.9;z+=.17+R()*.12){const h=.22+R()*.18;B.glass.cbox(-14.75,1.3+r*.55,z,.08,h,.08,pick([[.06,.28,.09],[.45,.20,.04],[.5,.5,.46],[.35,.04,.03],[.05,.15,.35]]));}}
      const wd=mt.paint(0x5b2c1c),top=mt.conc(0xb8ac98);for(const z of[10.4,12.6,14.8])brk('wood',[[wd,-13.2,0,z,.75,1.02,2.2],[top,-13.2,1.02,z,.9,.06,2.2]],[-13.2,0,z,.8,1.08,2.2]);
      B.paint.cbox(-13.25,1.08,11,.5,.42,.9,[.5,.5,.5]);B.paint.cbox(-13.25,1.5,11,.44,.07,.84,[.35,.05,.04]);for(const z of[9.6,12,13.2,14.4,15.5]){cyl('paint',-12.3,.68,z,.19,.19,.07,[.45,.06,.05],12);cyl('paint',-12.3,0,z,.035,.035,.68,[.5,.5,.5],6);}
      for(const [x,z] of[[-9.8,15.9],[-6.8,10.9],[-10.2,10.8]])table(x,z);for(const [x,z] of[[-11.6,11.2],[-11.6,15],[-7.6,11.8],[-7.6,15.6]])pend(x,z);
      brk('metal',[[mt.paint(0xb32a1e),-5.75,0,17.1,.8,1.75,.7],[mt.emis(.9,.7,.4,1.6),-5.75,.75,16.74,.6,.7,.02]],[-5.75,0,17.1,.8,1.75,.7]);}
    bld(-28.5,18,-5,30,2,CREMA,{open:true,sides:'wes',hip:true,bal:.3});low(-28.5,22,-5,30,'wes',mul(CREMA,.9));low(-28.5,22,-5,22.3,'n',CREMA);slab(-28.5,18,-5,22,3.4,CREMA);
    for(const [x,ry,t] of[[-5,-PI/2,1],[-28.5,PI/2,-1]]){arch(x,20,ry,4,1.3);for(const s of[-1,1])solid(Math.min(x,x-t*.6),0,s>0?21.3:18,Math.max(x,x-t*.6),3.4,s>0?22:18.7);}
    {const e=side(-28.5,18,-5,30,'e'),w=side(-28.5,18,-5,30,'w'),s=side(-28.5,18,-5,30,'s');shutter(e,1.8);shop(e,5.6,2.6,2.5,.42);ins('BARBIERE','e',e,5.6,3.66,2.7,.36,{d:.3,bg:'#eee6d2',fg:'#8a1f1a'});awning(e,5.6,3.1,2.95,STR[2],[.75,.70,.60]);door(w,9);shutter(w,5.6,2.2);row('s',s,2.6);ins('VICOLO DEI TINTORI','e',e,10,3.55,2.6,.34,{bg:'#e8e2d2',fg:'#1d3557'});ins('VICOLO DEI TINTORI','w',w,2,3.55,2.6,.34,{bg:'#e8e2d2',fg:'#1d3557'});
      const t=side(-28.5,22,-5,30,'n');for(const a of[5,11.4,18.4])door(t,a);for(let i=0;i<8;i++)lb('paint',t,7.2+(i%4)*.42,7.58+(i%4)*.42,1.1+((i/4)|0)*.4,1.44+((i/4)|0)*.4,0,.14,[.34,.30,.22]);}
    for(const x of[-23,-15.6,-9])pend(x,20,2.85);
    for(const [x,z,s] of[[-20.2,18.7,.9],[-12.4,21.2,1.2],[-24.8,21.3,.9]]){crate(x,0,z,s);contact(x,z,s,s);}

    // ================================================================ BLOCK SE: grocery, passage, portico on the courtyard
    bld(8,8,16,17,2,SALVIA,{open:true,sides:'nw',bal:.4});slab(8,8,16,17,3.1,BIANCO);
    wal('z',8.15,8.5,16.5,3.1,SALVIA,[[9.3,11.5,.8,2.4],[12.2,14,0,2.4],[14.6,16.2,.95,2.4]],0x24483a);wal('x',8.15,8.5,15.5,3.1,SALVIA,[[9.3,11.3,.8,2.4],[12.4,14.2,0,2.4]],0x24483a);wal('x',16.85,8.5,15.5,3.1,BIANCO,[[10.4,12,0,2.4]],0x24483a);
    for(const [x,z] of[[8.25,8.25],[15.75,8.25],[8.25,16.75],[15.75,16.75]])pier(x,z,3.1);
    tiles(8.2,8.2,16,16.8,[.36,.33,.27],[.27,.25,.20],.6);
    {const W_=side(8,8,16,17,'w'),N=side(8,8,16,17,'n');ins('ALIMENTARI NINA','w',W_,4.6,3.45,4.6,.56,{bg:'#24483a',fg:'#f3e9cc'});ins('FRUTTA E VINO','n',N,4.4,3.45,3.8,.5,{bg:'#24483a',fg:'#f3e9cc'});awning(W_,2.4,2.7,2.62,STR[1],[.75,.70,.60]);awning(W_,7.4,2.4,2.62,STR[1],[.75,.70,.60]);awning(N,5.7,2.5,2.62,STR[1],[.75,.70,.60]);
      const shelf=(x,z,ax,l)=>{const X=ax==='x',L=[[M.wood,x,0,z,X?l:.5,.12,X?.5:l]];for(let r=0;r<4;r++){L.push([M.wood,x,.12+r*.45,z,X?l:.5,.04,X?.5:l]);if(r<3)for(let i=0,n=Math.round(l/.26);i<n;i++)if(R()<.88){const a=-l/2+(i+.5)*l/n;L.push([pick(GOODS),X?x+a:x,.16+r*.45,X?z:z+a,X?.21:.36,.16+R()*.2,X?.36:.21]);}}L.push([M.wood,x,0,z,X?l:.05,1.5,X?.05:l]);
        brk('wood',L,[x,0,z,X?l:.5,1.55,X?.5:l]);};
      shelf(12.2,11.2,'x',3);shelf(12.2,13.6,'x',3);shelf(15.6,10.6,'z',2.8);shelf(9.2,15.9,'x',1.4);
      brk('metal',[[mt.paint(0xd9d5c8),14.6,0,16.1,1.6,.95,.7],[mt.glass(),14.6,.95,16.1,1.5,.35,.6]],[14.6,0,16.1,1.6,1.3,.7]);for(const [x,z] of[[10,10],[14.2,10],[10,14.6],[13.6,14.8]])pend(x,z);}
    bld(8,17,16,30,2,ROSA,{open:true,sides:'ws',hip:true,bal:.3});low(8,20.5,16,30,'ws',mul(ROSA,.95));bld(16,4,27.5,30,3,CREMA,{open:true,sides:'nesw',bal:.35,hip:true});low(16,4,24,17,'nes',mul(CREMA,.85));low(8,20.5,24,30,'ens',mul(CREMA,.85));low(15.9,4,16,8,'w',mul(CREMA,.85));low(15.85,8.3,16,16.7,'w',BIANCO,3.1);
    slab(8,17,16,20.5,3.4,CREMA);B.plas.quad(16,3.79,4,11.5,0,0,0,0,26,CREMA,0,0,4,9);solid(24,3.78,4,27.5,3.8,30);
    arch(8,18.75,PI/2,3.5,1.25);for(const s of[-1,1])solid(8,0,s>0?20:17,8.6,3.4,s>0?20.5:17.5);
    for(let i=0;i<6;i++)arch(27.5,4+(i+.5)*4.333,-PI/2,4.333,1.8);for(let i=0;i<=6;i++){const c=4+i*4.333,a=Math.max(4,c-.37),b=Math.min(30,c+.37);solid(26.88,0,a,27.52,3.8,b);B.wall.box(26.8,0,a-.05,27.6,.4,b+.05,STONE,2);B.wall.box(26.8,2.0,a-.05,27.6,2.16,b+.05,mul(STONE,1.3),2);}
    {const w=side(8,17,16,30,'w'),s=side(8,20.5,27.5,30,'s'),n=side(16,4,24,17,'n'),e=side(16,4,24,17,'e'),f=side(8,20.5,24,30,'e');shop(w,6.2,2.6,2.5,.42);ins('PANIFICIO','w',w,6.2,3.66,2.7,.36,{d:.3,bg:'#d9b35a',fg:'#3a2412'});awning(w,6.2,3.1,2.95,STR[3],[.75,.70,.60]);door(w,9.4);shutter(w,11.7,1.9);row('s',s,2.4);shutter(n,2.2);door(n,5.8);
      for(const [S,a,t] of[[e,2.4,1],[e,6.2,0],[e,10.4,2],[f,2.3,2],[f,6.2,1]])if(t===1)shop(S,a,2.6,2.5,.42);else if(t)shutter(S,a);else door(S,a);ins('LIBRI USATI','e',e,2.4,3.02,2.7,.46,{bg:'#2d4a3a',fg:'#f2e8cc'});ins('OROLOGI','e',f,6.2,3.02,2.7,.46,{bg:'#1f2c4a',fg:'#e8d6a0'});ins('PASSAGGIO DEI PORTICI','w',w,1.75,3.6,2.8,.34,{bg:'#e8e2d2',fg:'#1d3557'});}
    for(const [x,z] of[[25.6,8.3],[25.6,19],[25.6,25.8]]){cyl('paint',x,3.35,z,.015,.015,.45,DARK,5);B.paint.cbox(x,2.95,z,.3,.42,.3,IRON);B.glow.cbox(x,3.0,z,.22,.3,.22,[1.7,1.4,.9]);lamp(x,3,z,[.9,.65,.4],8);}for(const x of[11,18])pend(x,18.75,2.85);
    planter(22.8,19.95,1.6,.7);crate(13.4,0,17.6,.9);contact(13.4,17.6,.9,.9);

    // ================================================================ BLOCK NE: garage with a terrace on top, houses behind
    const RT=3.8;slab(4,-20,15,-8,3.5,[.52,.47,.40]);
    wal('x',-8.15,4.5,14.5,3.5,BIANCO,[[5,8,0,3],[8.9,11.2,1.1,2.4],[11.9,14,0,3]],0x2f4f66);wal('z',4.15,-19.5,-8.5,3.5,BIANCO,[[-18.8,-16.4,1.1,2.4],[-14.6,-12,0,3],[-11,-9.4,1.1,2.4]],0x2f4f66);wal('z',14.85,-19.5,-8.5,3.5,BIANCO,[[-18.6,-16.8,0,2.4]],0x2f4f66);
    for(const [x,z] of[[4.25,-8.25],[14.75,-8.25],[4.25,-19.75],[14.75,-19.75]])pier(x,z,3.5);low(4,-20.05,15,-19.95,'s',BIANCO,3.5);
    tiles(4.2,-19.8,14.8,-8.2,[.125,.12,.11],[.115,.11,.10],2);
    {const S=side(4,-20,15,-8,'s'),W_=side(4,-20,15,-8,'w');ins('OFFICINA FERRANTI','s',S,5.5,3.62,6.6,.62,{bg:'#2f4f66',fg:'#f2e8d0',sub:0});ins('GOMME · FRENI · REVISIONI','w',W_,6.7,3.62,5.2,.5,{bg:'#2f4f66',fg:'#f2e8d0'});
      for(const [a,b] of[[5,8],[11.9,14]]){B.slat.cbox((a+b)/2,2.62,-8.02,b-a,.4,.08,[.20,.30,.36]);cyl('paint',(a+b)/2,3.0,-8.4,.17,.17,b-a,[.2,.3,.36],10,0,0,PI/2);}
      // lift with a car on it, benches, tyres
      for(const s of[-1,1]){block('paint',8.4+s*1.35,0,-15.1,8.4+s*1.35+.25,2.6,-14.8,[.55,.09,.05],1,'','metal');B.paint.box(8.4+s*.3-.12,1.28,-15.1,8.4+s*1.4+.12,1.38,-14.85,[.55,.09,.05]);}
      const y0=B.paint.p.length,y1=B.glass.p.length,y2=B.glow.p.length,nc=colliders.length,ns=solids.length;car(8.45,-15,'z',{c:[.250,.210,.140]});for(const [b,i] of[[B.paint,y0],[B.glass,y1],[B.glow,y2]])for(let k=i+1;k<b.p.length;k+=3)b.p[k]+=1.32;for(let k=nc;k<colliders.length;k++){colliders[k].min.y+=1.32;colliders[k].max.y+=1.32;}for(let k=ns;k<solids.length;k++){solids[k].position.y+=1.32;solids[k].updateMatrix();}
      const bl=mt.paint(0x2c5a73),red=mt.paint(0xa3281b);for(const [x,z,l] of[[9.6,-19.2,2.6],[12.6,-19.2,2]])brk('wood',[[M.wood,x,.86,z,l,.09,.8],[bl,x,0,z,l-.2,.86,.65],[red,x-.5,.95,z,.5,.28,.35]],[x,0,z,l,.95,.8]);
      for(let i=0;i<16;i++)B.paint.cbox(8.6+(i%8)*.42,1.5+((i/8)|0)*.5,-19.9,.06+R()*.12,.2+R()*.2,.04,[.3,.3,.32]);B.wood.box(8.3,1.35,-19.94,12.4,2.6,-19.92,[.45,.33,.22],1);
      brk('metal',[[red,14.2,0,-15,.6,1.15,1],[M.frame,14.2,1.15,-15,.5,.04,.9]],[14.2,0,-15,.6,1.15,1]);K.tyres(5.2,-19,4);K.tyres(6.2,-19.2,3);K.tyres(13.9,-9.6,3);addBarrel(5,-9.2,true);addBarrel(13.9,-11.4,false);
      for(const [x,z] of[[6.6,-11],[11.8,-11],[6.6,-17.6],[11.8,-17]]){B.paint.cbox(x,3.36,z,1.5,.07,.3,[.6,.6,.58]);B.glow.cbox(x,3.33,z,1.4,.03,.2,[2.3,2.5,2.6]);lamp(x,3,z,[2.2,2.3,2.3],10);}
      // terrace: parapet with a gap at the top of the stairs
      B.brick.quad(4,RT+.012,-8,11,0,0,0,0,-12,[.95,.70,.52],0,0,5.5,6);const pr=(x0,z0,x1,z1)=>{block('plas',x0,RT,z0,x1,RT+.85,z1,BIANCO,3);B.wall.box(x0-.05,RT+.85,z0-.05,x1+.05,RT+.95,z1+.05,mul(STONE,1.2),2);colliders[colliders.length-1].max.y=RT+.95;};
      pr(4,-8.3,8,-8);pr(9.6,-8.3,15,-8);pr(4,-20,4.3,-8.3);pr(14.7,-13.5,15,-8.3);pr(14.7,-20,15,-15.1);B.iron.cbox(8.8,RT+.8,-8.15,1.6,.05,.05,IRON);B.iron.cbox(8.8,RT+.4,-8.15,1.6,.04,.04,IRON);for(const x of[8.3,8.8,9.3])B.iron.cbox(x,RT,-8.15,.04,.85,.04,IRON);K.col(8.8,RT,-8.15,1.6,.86,.1);
      K.stairs(15.85,-13.5,'-z',1.5,RT,{block:mt.conc(hex(mul(STONE,1.1)))});block('wall',15,0,-15.1,16.6,RT,-13.5,STONE,3);pr(15,-15.1,16.6,-14.85);pr(16.35,-14.85,16.6,-13.5);
      block('paint',11.4,RT,-18.9,13.4,RT+1.2,-17.5,[.55,.55,.52],1,'','metal');for(const s of[-.45,.45])cyl('paint',12.4+s,RT+1.2,-18.2,.36,.36,.05,DARK,12);cyl('paint',6,RT,-17.6,.75,.75,1.5,[.62,.64,.64],16);solid(5.4,RT,-18.2,6.6,RT+1.5,-17,'metal');K.bags(mt.plain(0xa08a62,.97),6.6,-9,2.6,'x',4,{y:RT});
      bar('paint',[5.2,RT,-14.6],[5.2,RT+2.1,-14.6],.05,IRON);bar('paint',[10.8,RT,-14.6],[10.8,RT+2.1,-14.6],.05,IRON);laundry(5.2,10.8,RT+2,-14.6);}
    casa(4,-30,24,-20,2,ROSA,{hip:true,bal:.3,sides:'nsew'});casa(18.5,-20,24,-4,3,OCRA,{bal:.35,sides:'wse'});
    {const n=side(4,-30,24,-20,'n'),w=side(4,-30,24,-20,'w'),e=side(18.5,-30,24,-4,'e'),s=side(18.5,-20,24,-4,'s'),q=side(18.5,-20,24,-4,'w');row('n',n,2.6);shop(w,3,2.6,2.5,.42);ins('CALZOLAIO','w',w,3,3.66,2.7,.36,{d:.3,bg:'#4b3423',fg:'#f0dcae'});awning(w,3,3.1,2.95,STR[4],[.75,.70,.60]);door(w,7.2);row('e',e,2.6);door(s,1.5);shutter(s,3.9,2);door(q,4);poster(q,8);poster(q,9);shutter(q,12.4,2);}

    // ================================================================ BLOCK NW: house with an open entrance hall, narrow lane, houses
    bld(-28.5,-16.5,-15,-4,2,OCRA,{open:true,sides:'nswe',hip:true,bal:.4});low(-28.5,-16.5,-15,-4,'nsw',mul(OCRA,.9));low(-15.1,-8,-15,-4,'e',mul(OCRA,.9));
    bld(-15,-16.5,-9,-8,3,BIANCO,{open:true,sides:'nse',bal:.6});slab(-15,-16.5,-9,-8,3.1,BIANCO);low(-15.1,-16.5,-15,-8,'e',[.62,.55,.42],3.1);
    wal('x',-8.15,-14.5,-9.5,3.1,BIANCO,[[-13,-11,0,2.6]],0x4a2f1d);wal('z',-9.15,-16,-8.5,3.1,BIANCO,[[-15,-13.4,1,2.4],[-12.6,-10.8,0,2.6]],0x4a2f1d);wal('x',-16.35,-14.5,-9.5,3.1,BIANCO,[[-12.9,-11.2,0,2.4]],0x4a2f1d);for(const [x,z] of[[-9.25,-8.25],[-14.75,-8.25],[-9.25,-16.25],[-14.75,-16.25]])pier(x,z,3.1);
    tiles(-14.9,-16.3,-9.2,-8.2,[.36,.32,.26],[.13,.055,.04],.75);
    {const S=side(-15,-16.5,-9,-8,'s'),E=side(-15,-16.5,-9,-8,'e');ins('PALAZZO SALIMBENI','s',S,3,3.4,3.4,.42,{bg:'#e8e2d2',fg:'#3a2a1c'});ins('CORSO VECCHIO','e',E,1.3,3.45,2,.34,{bg:'#e8e2d2',fg:'#1d3557'});
      for(let k=0;k<7;k++)block('wall',-14.9,0,-15.6+k*.36,-13.5,(7-k)*.3,-15.6+(k+1)*.36,mul(STONE,1.2),2);for(let i=0;i<10;i++)B.paint.cbox(-14.93,1.1+((i/5)|0)*.42,-11.6+(i%5)*.4,.14,.36,.35,[.42,.33,.16]);pend(-12,-12.4,2.45);pend(-12,-9.6,2.45);
      brk('wood',[[mt.paint(0x6b4a2c),-9.75,0,-9.5,.7,.95,1.6]],[-9.75,0,-9.5,.7,.95,1.6]);const w=side(-28.5,-16.5,-15,-4,'w'),s=side(-28.5,-16.5,-15,-4,'s'),n=side(-28.5,-16.5,-9,-4,'n');row('w',w,2.4);row('s',s,2.3);shutter(n,10,2.2);door(n,14);poster(n,16.6);poster(n,17.6);}
    casa(-28.5,-30,-9,-20,3,SALVIA,{hip:true,bal:.35});{const n=side(-28.5,-30,-9,-20,'n'),e=side(-28.5,-30,-9,-20,'e'),w=side(-28.5,-30,-9,-20,'w'),s=side(-28.5,-30,-9,-20,'s');row('n',n,2.8);shop(e,3,2.6,2.5,.42);ins('TESSUTI','e',e,3,3.66,2.7,.36,{d:.3,bg:'#7a2f55',fg:'#f6e6dc'});awning(e,3,3.1,2.95,STR[4],[.75,.70,.60]);door(e,7);shutter(w,3);door(w,7);for(const a of[3,8,13.5])door(s,a);shutter(s,17,2.2);}

    // ================================================================ WEST HOUSES, LIMITS
    casa(-41,-27,-33.5,-6,2,CREMA,{hip:true,bal:.45,sides:'nse'});casa(-41,6,-33.5,27,2,ROSA,{hip:true,bal:.45,sides:'nse'});
    {const a=side(-41,-27,-33.5,-6,'e'),b=side(-41,6,-33.5,27,'e'),c=side(-41,-27,-33.5,-6,'s'),d=side(-41,6,-33.5,27,'n');row('e',a,2.6);row('e',b,2.8);door(c,2.4);shutter(c,5.4,2.4);shutter(d,2.2,2.2);door(d,5.2);door(side(-41,-27,-33.5,-6,'n'),4);shutter(side(-41,6,-33.5,27,'s'),4);}
    K.limits();
    for(const s of[-1,1])for(const [z0,z1,fl,t,h] of s<0?[[-41,-14,3,TERRA,1],[-14,12,3,SALVIA],[12,41,3,BIANCO,1]]:[[-41,-16,3,CREMA,1],[-16,14,3,TERRA],[14,41,3,OCRA,1]]){const x0=s<0?-53:41,x1=x0+12,k=s<0?'e':'w';casa(x0,z0,x1,z1,fl,t,{sides:k,hip:h});row(k,side(x0,z0,x1,z1,k),2.6);}
    for(const s of[-1,1])for(const [x0,x1,fl,t,h,d] of s<0?[[-41,-24,3,ROSA,1,12],[-24,-9,4,CREMA,0,34],[4,20,3,SALVIA,1,34],[20,41,4,OCRA,0,12]]:[[-41,-22,4,OCRA,0,12],[-22,-5,3,BIANCO,1,34],[8,24,4,ROSA,0,34],[24,41,3,CREMA,1,12]]){const z0=s<0?-41-d:41,z1=z0+d,k=s<0?'s':'n';casa(x0,z0,x1,z1,fl,t,{sides:k+(d>12?(x1<0?'e':'w'):''),hip:h});row(k,side(x0,z0,x1,z1,k),2.6);if(d>12)row(x1<0?'e':'w',side(x0,z0,x1,z1,x1<0?'e':'w'),3);}
    for(const [s,x] of[[-1,-2.5],[1,1.5]]){jersey(x,s*41.4,'x',6);for(const o of[-4,0,4]){B.paint.cbox(x+o,.9,s*41.4,.05,.5,.05,IRON);B.glow.cbox(x+o,1.4,s*41.4,.14,.14,.14,[3,1.4,.2]);}car(x-3,s*47,'z',{van:true,c:[.050,.070,.045],flip:s>0});K.truck(x+2.4,s*50,PI/2,{col:0x59603f,load:'tarp',lcol:0x5a6040});}
    // town behind: facades in the haze, hills, a bell tower
    const far=(x,z,w,d,f)=>{const t=mul(pick([OCRA,CREMA,BIANCO,ROSA,TERRA]),.9);for(const s of 'nsew'){const [nx,nz]=SIDE[s];if(nx*x+nz*z>0)continue;const S=side(x-w/2,z-d/2,x+w/2,z+d/2,s),n=Math.round(S.len/3),u=16*((R()*50)|0);lq('fac',S,0,S.len,0,f*3.2,0,t,[u,u,u+n,u+f]);}hip(x-w/2,z-d/2,x+w/2,z+d/2,f*3.2);};
    far(-2,-88,34,12,5);far(2,88,34,12,5);for(let i=0;i<54;i++){const a=i/54*6.283,r=72+R()*70;if(Math.abs(Math.sin(a)*r)<24&&r<100)continue;far(Math.sin(a)*r*1.05,Math.cos(a)*r*1.05,12+R()*10,11+R()*8,3+((R()*4)|0));}
    {const x=-46,z=-66;B.brick.cbox(x,0,z,7,30,7,[.95,.68,.52],2);for(const y of[12,21,30])B.wall.cbox(x,y,z,7.8,.7,7.8,mul(STONE,1.3),3);for(const i of[-1,1])for(const j of[-1,1])B.wall.cbox(x+i*2.8,30.7,z+j*2.8,1.2,5,1.2,mul(STONE,1.3),2);B.wall.cbox(x,35.7,z,7.8,.8,7.8,mul(STONE,1.3),2);B.corr.geo(new THREE.ConeGeometry(5.2,7,4),cmat(x,40,z,PI/4),[.34,.13,.08]);cyl('paint',x,31.4,z,.7,1.1,1.8,[.22,.17,.07],14);
      for(const s of 'se'){const S=side(x-3.5,z-3.5,x+3.5,z+3.5,s),[u,v]=P(S,3.5,.08);B.wall.geo(new THREE.CircleGeometry(1.6,24),cmat(u,25.6,v,RY[s]),[.75,.72,.64]);const [p,q]=P(S,3.5,.16);B.paint.geo(UB,cmat(p,26.1,q,RY[s],.14,1.1,.05),DARK);B.paint.geo(UB,cmat(p,25.6,q,RY[s],.12,1.4,.05,0,1.1),DARK);}}
    ring(480,20,120,417,0x66757c);

    // ================================================================ COURTYARD: gallery along the east wall, garden
    K.deck(39.2,0,3.6,22,3.3,{mat:M.wood,frame:M.frame,rail:mt.paint(0x2b3a33),rails:'wns',gap:[['n',39.2,1.7],['s',39.2,1.7]]});for(const s of[-1,1])K.stairs(39.2,s*11,s>0?'-z':'+z',1.6,3.3,{block:mt.conc(hex(mul(STONE,1.15)))});
    {const S=side(41,-16,53,14,'w');for(const a of[8,15,22])lb('wood',S,a-.55,a+.55,3.3,5.4,0,.06,[.20,.32,.24],1);for(const [x,z] of[[38.2,-6],[38.4,7.6]])planterPot(x,z,3.3);laundry(29,37.3,5.6,-9.4);}
    function planterPot(...a){K.brk('conc',()=>pot(...a),{hp:60});}
    function pot(x,z,y=0){cyl('wall',x,y,z,.2,.3,.45,[.50,.22,.12],12);for(let i=0;i<4;i++)B.wall.geo(BUSH,cmat(x+(R()-.5)*.3,y+.65+R()*.25,z+(R()-.5)*.3,R()*6,.24,.28,.24),[.07+R()*.05,.20+R()*.08,.05]);if(y<1)solid(x-.27,0,z-.27,x+.27,.6,z+.27);}
    // trees: trunk, branches and cards of leaves lit like a round crown
    const leafM=K.once('leaf',()=>{const c=cnv(128),x=c.getContext('2d');for(let i=0;i<46;i++){const a=R()*6.3,r=Math.sqrt(R())*50;x.save();x.translate(64+Math.cos(a)*r,64+Math.sin(a)*r);x.rotate(R()*6.3);x.fillStyle=`hsl(${78+R()*26},${32+R()*18}%,${52+R()*26}%)`;x.beginPath();x.ellipse(0,0,10.5,4.6,0,0,6.3);x.fill();x.restore();}
      return new THREE.MeshStandardMaterial({map:toTex(c,true),vertexColors:true,alphaTest:.45,side:THREE.DoubleSide,roughness:.85});}),LV=new CBatch(),BARK=[.23,.17,.12];
    const tree=K.wrap('wood',(x,z,h,r)=>{cyl('wood',x,0,z,.24,.17,h*.55,BARK,9);for(let i=0;i<6;i++){const a=i*1.05+R()*.5,q=r*(.45+R()*.35);bar('wood',[x,h*(.42+R()*.12),z],[x+Math.cos(a)*q,h*(.72+R()*.2),z+Math.sin(a)*q],.09,BARK);}
      for(let i=0,n=Math.round((TOUCH?20:44)*r);i<n;i++){const a=R()*6.283,e=Math.asin(R()*1.7-.7),q=Math.pow(R(),.4),dx=Math.cos(a)*Math.cos(e),dy=Math.sin(e),dz=Math.sin(a)*Math.cos(e),px=x+dx*r*q,py=h*.8+dy*r*.72*q,pz=z+dz*r*q,s=TOUCH?1.5:1.1,t=R()*6.283,u=new V3(Math.cos(t),(R()-.5)*.9,Math.sin(t)).normalize(),v=new V3(R()-.5,R()*.6+.5,R()-.5).cross(u).normalize(),g=.55+q*.45,k=LV.n.length;
        LV.quad(px-(u.x+v.x)*s/2,py-(u.y+v.y)*s/2,pz-(u.z+v.z)*s/2,u.x*s,u.y*s,u.z*s,v.x*s,v.y*s,v.z*s,[.42*g,.50*g,.24*g]);for(let j=k;j<k+12;j+=3){LV.n[j]=dx*.8;LV.n[j+1]=dy*.8+.45;LV.n[j+2]=dz*.8;}}
      solid(x-.24,0,z-.24,x+.24,h*.6,z+.24,'wood');B.wall.geo(new THREE.RingGeometry(.75,1.05,4),cmat(x,.03,z,0,1,1,1,-PI/2,PI/4),mul(STONE,1.2));B.wall.geo(new THREE.CircleGeometry(.8,12),cmat(x,.022,z,0,1,1,1,-PI/2),[.20,.13,.08]);contact(x,z,.6,.6);},{hp:170});
    tree(-11.5,-4.6,5.6,2.6);tree(12.4,4.2,5.2,2.4);tree(33.4,12.5,6.2,3);tree(31.6,-13.5,5.4,2.5);tree(-39,3.6,4.6,1.9);tree(-20,34.6,5.2,2.3);
    // garden walls and beds in the courtyard, a well in the west square
    planter(33,5.6,2.4,1);planter(35.7,5.6,3,1);planter(32.6,-6.6,2.6,1);planter(35.4,-6.6,3,1);
    K.fix(()=>{const x=-38.6,z=-2.6;B.wall.geo(new THREE.CylinderGeometry(1.05,1.15,.85,12,1,true),cmat(x,.42,z),mul(STONE,1.2));B.wall.geo(new THREE.CylinderGeometry(.78,.78,.85,12,1,true),cmat(x,.42,z,0,-1,1,1),mul(STONE,.6));B.wall.geo(new THREE.RingGeometry(.76,1.18,12),cmat(x,.85,z,0,1,1,1,-PI/2),mul(STONE,1.4));B.glass.geo(new THREE.CircleGeometry(.8,12),cmat(x,.3,z,0,1,1,1,-PI/2),[.02,.04,.05]);
      for(const s of[-1,1])bar('paint',[x+s*.95,.8,z],[x,2.35,z],.05,IRON);B.paint.geo(new THREE.TorusGeometry(.17,.03,6,14),cmat(x,2.15,z),IRON);bar('iron',[x,2,z],[x,1.15,z],.015,DARK);cyl('paint',x,.92,z,.13,.16,.26,[.35,.36,.37],10);K.round(x,z,1.12,.88);solid(x-.8,0,z-.8,x+.8,.86,z+.8);contact(x,z,2,2);});

    // ================================================================ SQUARE AND STREETS
    { // newspaper kiosk
      const x=-1.6,z=-1.2,g=mt.paint(0x1f4a3c),d=mt.paint(0x163329),L=[[g,x,0,z,2.6,2.55,2.6],[d,x,2.55,z,3.3,.12,3.3],[d,x,0,z,2.7,.25,2.7]];for(const s of[-1,1])for(let i=0;i<7;i++)for(let j=0;j<4;j++){const t=-1.05+i*.35,y=.7+j*.42;if(R()<.93)L.push([pick(GOODS),x+t,y,z+s*1.31,.27,.35,.03]);if(R()<.93)L.push([pick(GOODS),x+s*1.31,y,z+t,.03,.35,.27]);}
      L.push(K.add(new THREE.ConeGeometry(2.1,.8,4),d,x,3.07,z,{ry:PI/4}));for(const [s,a,b] of[['s',0,1],['n',0,-1],['e',1,0],['w',-1,0]])L.push(K.sign('GIORNALI',x+a*1.67,2.72,z+b*1.67,RY[s],2.4,.42,{bg:'#1f4a3c',fg:'#f3e2a8'}));
      brk('metal',L,[x,0,z,2.6,2.67,2.6]);contact(x,z,2.6,2.6);}
    const stall=(x,z,c,fr)=>{const cl=mt.plain(c,.95,{side:THREE.DoubleSide}),L=[[M.wood,x,0,z,2.6,.86,1.05]];for(const i of[-1.25,1.25])for(const j of[-.75,.75])L.push([M.frame,x+i,0,z+j,.05,2.3+(j>0?0:.35),.05]);
      const g=new THREE.PlaneGeometry(2.9,1.9,1,1);L.push(K.add(g,cl,x,2.49,z,{rx:-PI/2+.23}));L.push(K.add(new THREE.PlaneGeometry(2.9,.24),cl,x,2.16,z+.93));for(let i=0;i<5;i++)for(let j=0;j<2;j++)L.push([fr[(R()*fr.length)|0],x-1.02+i*.51,.86,z-.24+j*.48,.44,.17,.42]);brk('wood',L,[x,0,z,2.6,.92,1.05]);contact(x,z,2.6,1.1);};
    const fru=[mt.plain(0xc2481c,.7),mt.plain(0x6f8f2a,.7),GOODS[1]];
    stall(6.6,-4.6,0xb9452c,fru);stall(10,-4.4,0xd9b25a,fru);stall(-12.4,33.8,0x3f6d5a,fru);stall(-16,34.2,0xb9452c,fru);stall(20.5,-34.6,0xd9b25a,fru);
    for(const [x,z,u] of[[-13,5.6,[.62,.12,.08]],[-9.6,5.2,[.72,.66,.54]],[-6.2,5.8,[.62,.12,.08]]])table(x,z,u);
    for(const [x,z] of[[-4.1,9.4],[-4.1,24],[7,16.6],[7,27.4],[-8.1,-14.4],[-8.1,-27],[3.1,-14],[3.1,-26],[-13.6,-6.4],[14.2,6.6],[-34.6,-5],[-34.6,5]])street(x,z,[.42,.40,.35]);
    for(const [x,z,a] of[[-17.6,-3.45,'x'],[9.4,6.6,'x'],[33.4,8.6,'x'],[-36.6,4.7,'x'],[32.6,-9.6,'x']])bench(x,z,a);
    planter(-18.4,3.5,2.4,.8);planter(9.9,-7.1,2,.7);
    for(const [x,z] of[[-5.6,7.3],[-14.3,7.3],[8.5,7.4],[15.3,7.4],[24.6,3.4],[-8.4,-7.4],[-15.6,3.4],[-29.1,12],[-33,17.6],[-29.1,-9],[-33,-20.4],[24.6,-21]])planterPot(x,z);
    // vehicles and barricades: they break the long views
    K.truck(-3.9,-14.6,1.3,{load:'tarp',wreck:true,lcol:0x3a332b,len:4.6});K.jeep(24,34.4,.35,{col:0x7a6b4a});K.jeep(13,-33.4,-.4,{wreck:true});
    car(6.9,25.4,'z',{c:[.250,.060,.040]});car(.4,21.8,'z',{c:[.080,.140,.210]});car(-3.9,27.4,'z',{van:true,c:[.310,.300,.270]});car(-7.9,-24.4,'z',{c:[.300,.260,.100],flip:true});car(2.9,-20.2,'z',{c:[.275,.270,.250]});car(-21.4,-2.7,'x',{van:true,c:[.090,.150,.170]});car(19.6,2.6,'x',{c:[.120,.170,.120]});car(35.4,25,'z',{c:[.290,.275,.230]});car(29,-24.4,'z',{van:true,c:[.260,.100,.050],flip:true});car(5,-34.2,'x',{c:[.080,.085,.095]});car(-24.6,-38.6,'x',{c:[.250,.060,.040]});car(19.4,38.8,'x',{c:[.310,.300,.270],flip:true});car(-36.6,-30.6,'x',{c:[.210,.180,.120]});
    for(const d of[[-37.4,27.7,'x'],[-35,-27.7,'x',[.05,.09,.16]],[17.6,-19,'x'],[25,-12,'z',[.05,.09,.16]],[-10,31,'x'],[-20.4,-30.7,'x',[.05,.09,.16]],[40.2,17.4,'z']])dumpster(...d);
    for(const [x,z,r] of[[2.4,16.4,0],[-1,16.8,0],[.6,28.4,0],[-5,-24.6,0],[-1.6,-24.8,0],[-24.6,1.8,1],[16.4,-1.4,1],[-31,3.2,0],[28.6,-17.6,0],[34.4,17.4,0],[8.6,31.4,1],[-10.6,-32.4,1],[25.4,-36.4,1]])barrier(x,z,r);
    sandbags(4.6,9.6,'x',4);sandbags(-6.4,-8.8,'x',4);sandbags(-34.3,-3.5,'x',3);sandbags(-26.4,33.6,'x',3);sandbags(34,2.4,'x',4);sandbags(35.4,-2.6,'z',4);sandbags(-37.4,2.2,'z',3);sandbags(12.4,34.2,'z',5);sandbags(-8.6,-37.2,'z',4);
    for(const [x,z,s,t] of[[-32.6,-16.6,1.2,1],[-29.4,-24.8,1.2],[-32.7,22.4,1.2,1],[-29.4,15.4,.9],[-26.6,3.1,.9],[-17,-18.9,.9],[-24.4,-17.4,1.2,1],[26,12.4,.9],[29.4,16.4,1.2,1],[36.4,-15.6,1.2,1],[30.4,-28,1.2],[12,1.4,.9],[17.4,-16.8,.9],[4.6,32.4,1.2],[-2.2,31.8,.9],[-6.6,-30.8,1.2,1],[20.4,31.4,1.2,1],[-19.6,38.6,1.2,1],[8.6,-38,1.2,1],[38,30,1.2],[-14.6,3.4,.9],[37.6,-22.4,1.2,1],[24.9,28.8,.9]]){const c=crate(x,0,z,s);contact(x,z,s,s);if(t)crate(x+.1,s,z-.05,.8,c);}
    for(const [x,z,r] of[[-29.2,7.2,1],[-32.8,-24.4,1],[-19.2,-17.3,0],[16.2,-8.6,1],[25.2,16,0],[33,27.4,1],[-1.4,-18.6,1],[7.2,16.8,1],[-15.6,31,0],[26.6,-31.2,1],[37.4,10.6,0]])addBarrel(x,z,!!r);
    K.sacks(mt.plain(0xb7a684,.97),36.4,-19.4,.2);K.sacks(mt.plain(0xb7a684,.97),-26.6,31.4,0,3);K.pallet(35,-20.6,.6);
    // across the streets: washing, cables, coloured flags
    for(const [z,y] of[[-22,6.2],[-14.6,7.4],[-10,5.6],[9.6,6],[14.8,7.3],[24.4,5.9]])laundry(-33.4,-28.6,y,z);laundry(15.1,18.4,6.2,-17.8);
    const span=(a,b,sag,n,fl)=>{const v=t=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)-sag*4*t*(1-t),lerp(a[2],b[2],t)];for(let i=0;i<n;i++){const p=v(i/n),q=v((i+1)/n);bar('iron',p,q,.018,DARK);if(!fl)continue;const dx=(q[0]-p[0])*.62,dy=(q[1]-p[1])*.62,dz=(q[2]-p[2])*.62,c=STR[i%5],k=B.wall.p.length/3;B.wall.p.push(...p,p[0]+dx,p[1]+dy,p[2]+dz,p[0]+dx/2,p[1]+dy/2-.4,p[2]+dz/2);const l=Math.hypot(dx,dz)||1;for(const s of[1])for(let j=0;j<3;j++){B.wall.n.push(dz/l*s,.3,-dx/l*s);B.wall.c.push(...mul(c,1.25));B.wall.u.push(.1,.1);}B.wall.i.push(k,k+1,k+2,k,k+2,k+1);}};
    span([-15,6.6,7.9],[4,6.4,-8],1,26,1);span([-9,6.8,-8],[8,6.6,8.2],1.1,26,1);span([-5,7,20],[8,7.4,22],.7,18,1);span([-9,7,-18],[4,4.6,-16],.6,18,1);
    for(const [a,b] of[[[-5,8.6,12],[8,8.2,13]],[[-9,8.4,-26],[4,8,-25]],[[-28.5,8.8,0],[-41,8,1]],[[24,9,-12],[41,8.4,-11]],[[27.5,9.4,22],[41,9,20]]])span(a,b,.5,8);
    // supply posts (bunkers), dressed as a garage, a florist, a checkpoint and a storehouse
    [[-36.4,35.4,'+x',0xb7a98c,0x7a3b22,'AUTORIMESSA','#7a3b22'],[36.4,-35.4,'-x',0xb7a98c,0x35523a,'POSTO DI BLOCCO','#35523a'],[-36.4,-35.6,'+x',0xc4a98a,0x7a3b22,'DEPOSITO MERCI','#2f4f66'],[36.4,35.6,'-x',0xc4a98a,0x35523a,'VIVAIO','#3f6b2d']].forEach(([x,z,d,c,r,t,bg])=>{bunker(x,z,d);const b=bunkers[bunkers.length-1],s=d[0]==='+'?1:-1,k=s>0?'e':'w',f=mt.conc(c),cp=mt.corr(r);
      for(const m of b.pieces){m.castShadow=m.position.y>3.3;if(m.material===M.concrete)m.material=f;}for(let i=0;i<2;i++)b.pieces.push(deco(boxGeo(4.4,.08,7,1.4),cp,x+(i-.5)*4.25,3.78,z));const l=b.pieces.length;for(let i=0;i<2;i++)b.pieces[l-1-i].rotation.z=(i?1:-1)*.10*1;
      b.pieces.push(K.sign(t,x+s*4.24,3.0,z,RY[k],4.2,.5,{bg,fg:'#f3e9cc'}));b.pieces.push(deco(boxGeo(1.3,.06,2.6,1),cp,x+s*4.6,2.66,z));lamp(x,2.8,z,[1.5,1.1,.65],8);});
    for(const [x,y,z] of[[-9.6,2.4,12.8],[9.6,2.9,-13]]){const l=new THREE.PointLight(0xffd6a0,9,9,1.8);l.position.set(x,y,z);world.add(l);} // the two lights every map has

    // ================================================================ ASSEMBLE
    const day=K.once('facday',()=>facadeMat(C,2)); // the same facades with every window unlit
    for(const k in B)B[k].mesh(k==='fac'?day:k==='iron'?C.paint:k==='plas'?plasM:C[k],!['glow','sign','glass','iron',...(TOUCH?['paint','wood','slat']:[])].includes(k),k!=='glow'&&k!=='sign');
    for(const [m,b] of FL){const q=b.mesh(m,false,true);q.renderOrder=m===setts?2:1;q.userData.surface='concrete';solids.push(q);} // last: only what can be seen of it is worth painting
    LV.mesh(leafM,true);for(const b of breakables)for(const m of b.meshes)if(!m.userData.isSolid&&!m.material.side)m.castShadow=false; // fewer shadow draws
    cityLight(lights);cityLamps.length=0; // light map only: the reflections on wet ground are of the other map
  }
};
