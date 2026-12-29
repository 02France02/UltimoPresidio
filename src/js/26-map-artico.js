/* ================================================================== MAP: BASE ARTICA */
MAPS.artico={id:'artico',name:'Base Artica',desc:'Avamposto di ricerca tra i ghiacci: hangar, moduli abitativi e trincee di neve all\'alba.',b:56,seed:7741,
  spawn:[[0,50],[0,-50],[-49,8],[52,-3],[-31,48],[35,-50]],
  pts:{A:[-28,6],B:[0,0],C:[34,-14],extract:[30,46],hack1:[25,8],hack2:[-20.5,-20],bomb1:[37,-40],bomb2:[-49,-22],boss:[0,0],vip:[34,23]},
  env:{el:9,az:236,turb:3.2,ray:1.5,mie:.004,mieG:.86,sunC:[1,.66,.40],sunI:10,hemi:[0x6f98e0,0x8ea6cc,.5],fog:[.50,.60,.76],fogD:.0014,exp:.5,envI:1,
    gnd:[.42,.50,.66],cLit:[1.15,.80,.72],cSun:[2.6,1.5,.9],cShade:[.40,.46,.62],cCov:.02,weather:'snow',amb:'snow'},
  build(){
    const K=KIT,{add,box,cyl,col,line,pipe,sign}=K,mt=K.mat,A=MAP.b;
    const tSnow=K.once('tsnow',()=>buildTex(512,(u,v,o,x,y)=>{ // wind-packed snow: soft ridges, crust, grain
      const w=fbm(u,v,4,3,3,701),r=fbm(u+w*.12,v,4,5,16,711),n=fbm(u,v,4,24,24,723),g=hash(x,y,17);
      const cr=smooth(.46,.60,r);o.h=cr*.75+r*.7+n*.35+g*.07;const c=.80+(r-.5)*.10+cr*.05+(n-.5)*.06+(g-.5)*.03;o.r=c*.965;o.g=c*.985;o.b=c*1.01;o.ro=clamp(.80-cr*.16+(g-.5)*.12,.4,1);},2.6));
    const snow=K.ground('snow',tSnow,{scale:5.2,col2:[.78,.86,.97],amt:.75,ns:.8, // sparkle: rare ice crystals that catch the light near the eye
      frag:'vec2 gc=floor(vGp.xz*70.0);float gh=fract(sin(dot(gc,vec2(12.98,78.23)))*43758.5);vec3 gv=normalize(cameraPosition-vGp);float gs=step(0.9975,gh)*step(0.82,fract(gh*917.0+dot(gv,vec3(7.0,5.0,9.0))))*(1.0-smoothstep(2.0,13.0,gD));diffuseColor.rgb+=gs*2.5;'});
    const white=mt.paint(0xd6dbe0),orange=mt.paint(0xc4511a),navy=mt.paint(0x24384c),steel=M.steel,fr=M.frame,conc=mt.conc(0xb9c0c8),skin=mt.corr(0xaebccb),warm=mt.emis(1,.62,.26,5),ice=K.once('ice',()=>std(T.metal,{color:0xcfe6f5,roughness:.2,metalness:.1})),
      canvas=mt.plain(0x7d8478,.95),bag=mt.plain(0x8b8a7a,.97),pool=mt.glow(2.6,1.2,.38,.4),halo=mt.glow(3,1.7,.7,.6),red=M.redLamp;
    M.cont.white=mt.corr(0xe4e9ee);M.cont.org=mt.corr(0xe06a22);
    // ---- ground: a flat square, then hills, fjord and mountains
    {const g=new THREE.Mesh(new THREE.PlaneGeometry(2*A+14,2*A+14),snow);g.rotation.x=-Math.PI/2;g.receiveShadow=true;g.userData.surface='concrete';g.userData.keep=true;world.add(g);solids.push(g);}
    const fj=(x,z)=>smooth(.50,.80,(x-z*.12)/Math.hypot(x,z));
    K.terrain({h:(x,z,d)=>{const f=fj(x,z),r=Math.hypot(x,z),m=K.ridged(x,z,31,560),far=smooth(560,900,r),land=.1+smooth(0,60,d)*(2+5*vnoise(x/40+90,z/40+90,4096,4096,5))+smooth(30,620,d)*Math.pow(m,2.1)*420;
        return lerp(land,lerp(-1-smooth(6,30,d)*8,Math.pow(m,1.7)*430-20,far),f);},col:[.78,.85,.97],rock:[.10,.115,.15],r1:1700,na:200,nr:52,slope:[.50,.74]});
    {const w=new THREE.Mesh(new THREE.PlaneGeometry(1800,2600),K.once('sea',()=>std(T.metal,{color:0x0c2030,roughness:.3,metalness:.2,normalMap:T.concrete.normalMap,normalScale:new THREE.Vector2(.25,.25)})));w.geometry.attributes.uv.array.forEach((v,i,a)=>a[i]=v*160);w.rotation.x=-Math.PI/2;w.position.set(A+900,-1.1,0);w.userData.keep=true;world.add(w);
      const fl=mt.plain(0xdfe8f2,.8);for(let i=0;i<70;i++){const x=A+34+R()*330,z=(R()-.5)*x*1.5,s=2+R()*9;add(new THREE.CylinderGeometry(s,s*.92,.9,5+(R()*4|0)),fl,x,-.95,z,{ry:R()*6,cast:false}).scale.z=.5+R()*.6;}}
    // border: concrete and sheet walls towards the land, only a fence towards the fjord
    K.limits();
    K.fence(A,-A,A,A,2.6,{col:false});K.fence(A,A,-A,A,3,{col:false});K.fence(-A,A,-A,-A,3,{col:false});K.fence(-A,-A,A,-A,3,{col:false});
    for(const s of[-1,1])for(let i=0;i<9;i++){const x=-A+7+i*12.4;K.heap(snow,x,s*(A+2.5),15,8,1.7+R()*1.3,{cast:false});K.heap(snow,-A-2.5,x,8,15,1.7+R()*1.5,{cast:false});}
    for(const [x,z] of[[A-1.2,-30],[A-1.2,6],[A-1.2,34],[-20,A-1.2],[24,A-1.2],[-A+1.2,-34],[-A+1.2,26],[18,-A+1.2],[-24,-A+1.2]])K.lamp(x,z,7,Math.atan2(z,-x),warm,{pool,halo,r:7});
    // ---- HANGAR: x -42..-16, z -24..12, straight walls to 3 m and a vault above
    const hx=-29,hz=-6,hw=26,hl=36,wh=3,ah=6.8,arch=(x)=>wh+ah*Math.sqrt(Math.max(0,1-(x*x)/(hw*hw/4)));
    box(mt.conc(0x8f959b),hx,0,hz,hw,.03,hl,{ts:4,cast:false});
    K.shed(skin,hx-hw/2,hz,hl,'z',wh,[{c:-11,w:2.6,y1:2.5}],{ts:2,trim:orange});K.shed(skin,hx+hw/2,hz,hl,'z',wh,[{c:-10,w:3.4,y1:2.6},{c:12,w:3.4,y1:2.6}],{ts:2,trim:orange});
    {const n=18;let p=[hw/2,wh];for(let i=1;i<=n;i++){const a=i/n*Math.PI,q=[Math.cos(a)*hw/2,wh+Math.sin(a)*ah],l=Math.hypot(q[0]-p[0],q[1]-p[1]),mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2,r=Math.atan2(q[1]-p[1],q[0]-p[0]);
        add(boxGeo(l+.05,.14,hl+1,2),skin,hx+mx,my+.07,hz,{rz:r,solid:true});add(boxGeo(l+.12,.08,hl+1.1,2),skin,hx+mx*1.012,my+.2,hz,{rz:r,out:true});col(hx+mx,Math.min(p[1],q[1]),hz,Math.abs(q[0]-p[0])+.05,Math.abs(q[1]-p[1])+.2,hl+1);
        for(let k=0;k<=6;k++)box(k%6?fr:orange,hx+mx*(k%6?.985:1.012),my-(k%6?.22:.02),hz-hl/2+k*hl/6+(k===0?-.35:k===6?.35:0),l+.1,.24,k%6?.16:.34,{rz:r,cast:k%6===0});p=q;}
      for(const s of[-1,1])box(orange,hx+s*hw/2,wh-.12,hz,.34,.34,hl+1,{out:true});
      for(let k=1;k<6;k++)for(const s of[-1,1])box(fr,hx+s*(hw/2-.2),0,hz-hl/2+k*hl/6,.18,wh,.2);
      // gables: sheet strips up to the vault, around the doors
      const gable=(z,dw,dh)=>{for(let x=-hw/2+.5;x<hw/2;x++){const y1=arch(Math.abs(x)-.45),d=Math.abs(x)<dw/2,y0=d?dh:0;if(y1-y0>.1){box(skin,hx+x,y0,z,1,y1-y0,.16,{ts:2,solid:true});}}
        for(const s of[-1,1]){const w=(hw-dw)/2;col(hx+s*(dw/2+w/2),0,z,w,wh+2,.24);box(orange,hx+s*(dw/2+.1),0,z,.26,dh,.34);}box(orange,hx,dh,z,dw+.46,.3,.36);col(hx,dh,z,hw-3,9.8-dh,.24);};
      gable(hz+hl/2,14,5.6);gable(hz-hl/2,6,3.4);
      // sliding doors, half open
      for(const s of[-1,1]){box(navy,hx+s*8.7,.05,hz+hl/2+.32,4.2,5.7,.14,{solid:true,ts:2});for(const y of[1.6,3.6])box(fr,hx+s*8.7,y,hz+hl/2+.42,4.1,.14,.06);col(hx+s*8.7,0,hz+hl/2+.32,4.2,5.7,.2);}
      box(fr,hx,5.85,hz+hl/2+.32,23,.22,.3);sign('HANGAR 2',hx,7.6,hz+hl/2+.12,0,7.5,1.5,{bg:'#c4511a',fg:'#f2ede2',sub:'STAZIONE ARTICA "BOREA"'});
      sign('07',hx+hw/2+.12,1.75,hz+1,Math.PI/2,2,1.5,{bg:'#24384c',fg:'#e8e4d8'});}
    for(let i=0;i<34;i++){const s=i<20,x=s?hx-6.8+R()*13.6:hx-2.8+R()*5.6,l=.2+R()*.65;add(new THREE.ConeGeometry(.045+l*.04,l,5),ice,x,(s?5.6:3.4)-l/2,s?hz+hl/2+.1+R()*.2:hz-hl/2-.12,{rx:Math.PI,cast:false});}
    { // inside: catwalk along the west wall with a stair at each end, lamps, benches, crane beam
      const cx=hx-hw/2+1.4;K.deck(cx,hz-1,2.1,22,3,{rails:'nse',gap:[['e',hz-11,1.5],['e',hz+9,1.5]],rail:orange});K.stairs(cx+1.05,hz-11,'-x',1.4,3,{rail:orange});K.stairs(cx+1.05,hz+9,'-x',1.4,3);
      for(const z of[hz-12,hz,hz+12])for(const s of[-6,6]){line(fr,[hx+s,arch(6),z],[hx+s,6.7,z],.02,{cast:false});add(cylGeo_(.42,.3),fr,hx+s,6.6,z,{cast:false});add(new THREE.CircleGeometry(.36,14),warm,hx+s,6.44,z,{rx:Math.PI/2,cast:false});K.glow(pool,hx+s,z,4.5,.05);}
      box(orange,hx,7.6,hz-3,22.5,.5,.34);for(const s of[-1,1])box(fr,hx+s*11,7.2,hz,.24,.36,hl-1);box(fr,hx+3,7.1,hz-3,1.1,.6,.9);line(fr,[hx+3,7.1,hz-3],[hx+3,4.1,hz-3],.03);add(new THREE.TorusGeometry(.16,.05,6,12,4.6),fr,hx+3,3.9,hz-3);
      for(const z of[-19,-13]){box(steel,hx+11.6,.9,z,1.1,.07,3,{solid:true});for(const s of[-1,1])box(fr,hx+11.6,0,z+s*1.4,1,.9,.08);box(navy,hx+11.7,.1,z+.6,.8,.75,1.1);col(hx+11.6,0,z,1.1,.97,3);for(let i=0;i<5;i++)box([orange,fr,steel][i%3],hx+11.4+R()*.4,.97,z-1.2+i*.55,.2+R()*.2,.12+R()*.2,.25);}
      box(navy,hx-11.9,0,hz+15.2,.7,2,2.8,{c:.03,solid:true});col(hx-11.9,0,hz+15.2,.7,2,2.8);sign('OFFICINA',hx-10.9,2.5,hz-hl/2+.12,0,2.2,.55,{bg:'#24384c',fg:'#fff'});
      for(const x of[-10,-6.4,6.4,10])box(M.paint,hx+x,.034,hz+9,.14,.005,16,{cast:false});
      sign('NON SOSTARE SOTTO I CARICHI',hx+7.2,2.2,hz-hl/2+.12,0,3.2,.6,{stripe:true});}
    // transport helicopter being repaired, engine out and blades on the stands
    K.brk('car',()=>{K.group(hx,0,hz-2.5,-Math.PI/2,()=>{const p=mt.paint(0x4a5a63),g=mt.glass();
      K.loft(p,0,0,0,[[5.0,.3,.3,1.25,.9],[4.6,1.1,.9,1.35,.85],[3.8,1.75,1.55,1.6,.7],[2.6,2.15,2.15,1.85,.6],[1,2.2,2.3,1.92,.55],[-1.6,2.2,2.3,1.95,.55],[-2.8,1.7,1.7,2.2,.65],[-3.8,.9,.95,2.45,.8],[-7.4,.42,.5,2.75,.9]],{n:20});
      K.loft(g,0,0,0,[[4.35,1.05,.45,1.72,.8],[3.85,1.6,.85,1.95,.7],[2.75,2.0,1.1,2.22,.6],[2.55,1.6,.9,2.25,.6]],{solid:false});box(p,3.5,1.6,0,1.9,1.2,.09,{rz:-.25});
      for(const s of[-1,1]){box(g,1.75,1.75,s*1.09,.95,.75,.06,{cast:false});box(mt.plain(0x101214,1),0,1.0,s*1.07,1.6,1.55,.1,{cast:false});box(p,-1.55,1.0,s*1.17,1.5,1.55,.06,{c:.02});line(fr,[.2,.95,s*.9],[-.1,.4,s*1.5],.07);K.wheel(-.1,s*1.6,.36,.22);}
      box(orange,-6.2,2.55,0,.55,.45,.62);box(p,-7.2,2.9,0,1.1,1.9,.12,{rz:.35});add(cylGeo_(.12,.3),fr,-7.35,3.9,.2,{rx:Math.PI/2});for(let i=0;i<4;i++)box(fr,-7.35,3.86,.32,1.9,.14,.03,{rz:i*Math.PI/4});
      box(p,-.2,3.05,0,2.6,.35,1.3,{c:.12});box(fr,.4,3.35,.2,1.2,.5,.6);cyl(steel,.2,3.3,0,.16,.95,{r2:.12});cyl(fr,.2,4.05,0,.34,.2);for(let i=0;i<4;i++)box(fr,.2+Math.cos(i*1.57)*.55,4.12,Math.sin(i*1.57)*.55,.7,.1,.16,{ry:-i*1.57});
      line(fr,[3.4,.9,0],[3.5,.35,0],.06);K.wheel(3.5,0,.3,.2);for(const s of[-1,1]){cyl(orange,-2.6,0,s*1.0,.06,1.25,{seg:8});box(orange,-2.6,0,s*1.0,.6,.06,.6);}});
    K.obb(hx,hz-2,Math.PI/2,8,2.3,3.1);col(hx,2,hz-8,.6,1,4);},{hp:650});
    for(const s of[-1,1]){const x=hx+s*5.2;box(mt.plain(0x202326,.7),x,1.02,hz-4,.42,.07,8.4,{solid:true});for(const z of[-3,0,3]){box(fr,x,0,hz-4+z,.5,1,.08);box(fr,x,0,hz-4+z,.9,.06,.4);}col(x,0,hz-4,.5,1.08,8.2);} // blades
    box(fr,hx+6.6,.15,hz+3.4,2.2,.16,1.1);K.loft(steel,hx+6.6,0,hz+3.4,[[-.9,.5,.5,.85],[-.6,.8,.8,.85],[.3,.7,.7,.85],[.5,.9,.9,.85],[.95,.5,.5,.85]],{n:12});for(const s of[-1,1])box(fr,hx+6.6+s*.5,.25,hz+3.4,.1,.4,.8);col(hx+6.6,0,hz+3.4,2.2,1.25,1.1);
    K.forklift(hx-7,hz+11,.5);K.sacks(canvas,hx+8.5,hz+13.5,0,5);
    // ---- helipad with sandbag nests
    add(new THREE.CircleGeometry(8.6,40),mt.conc(0x5b6168),0,.012,0,{rx:-Math.PI/2,cast:false,raw:true}).userData.surface='concrete';
    {const yl=K.once('padp',()=>std(T.metal,{color:0xd8a01e,roughness:1.4}));add(new THREE.RingGeometry(7.4,7.8,48),yl,0,.02,0,{rx:-Math.PI/2,cast:false,raw:true});for(const s of[-1,1])box(yl,s*1.7,.018,0,.7,.005,5,{cast:false,raw:true});box(yl,0,.018,0,3,.005,.7,{cast:false,raw:true});
      for(let i=0;i<12;i++){const a=i/12*6.283;cyl(warm,Math.cos(a)*8.9,0,Math.sin(a)*8.9,.07,.12,{seg:8,cast:false});}}
    K.bags(bag,-3,12.2,5,'x');K.bags(bag,6.2,11.4,4,'x');K.bags(bag,3,-12.4,5,'x');K.bags(bag,-7,-11.6,4,'x');K.bags(bag,11.6,-4,4,'z');K.bags(bag,-12,5,4,'z');
    // ---- centre lane
    { // snow groomer
      K.brk('car',()=>{K.group(-6,0,27,.35,()=>{const t=mt.rubber();for(const s of[-1,1]){add(K.rbox(4.6,1.0,1.0,.42),t,-.2,.55,s*1.25,{solid:true});for(let i=0;i<13;i++){box(steel,-2.3+i*.36,1.03,s*1.25,.08,.07,1.06,{cast:false});}for(let i=0;i<4;i++)add(cylGeo_(.34,.06),fr,-1.6+i*.95,.52,s*1.78,{rx:Math.PI/2,cast:false});}
        box(orange,-.3,.7,0,4.0,.7,1.7,{c:.1,solid:true});K.loft(orange,0,0,0,[[1.6,1.9,.5,1.6,.5],[1.35,2.1,1.1,1.75,.45],[.5,2.15,1.75,2.1,.4],[-.75,2.1,1.7,2.1,.4],[-.9,1.9,1.4,2.05,.4]]);
        box(mt.glass(),1.02,1.95,0,.1,.85,1.85,{rz:.42});for(const s of[-1,1])box(mt.glass(),-.05,2.0,s*1.06,1.05,.7,.06,{cast:false});box(fr,-.1,2.98,0,1.6,.08,1.9);for(const s of[-.7,-.25,.25,.7])box(warm,.72,3.02,s,.12,.16,.26,{cast:false});
        box(orange,-1.8,1.4,0,1.3,.75,1.9,{c:.08});for(const s of[-1,1])line(steel,[1.5,.7,s*.7],[2.7,.6,s*.9],.08);for(let i=0;i<7;i++)box(steel,3.0+Math.cos((i-3)*.45)*.3-.25,.12+.0,(i-3)*.55,.1,1.15,.57,{ry:-(i-3)*.12,solid:true});
        cyl(fr,-2.4,.2,0,.4,2.3,{seg:10,cast:false}).rotation.x=Math.PI/2;});
      K.obb(-6,27,.35,4.6,3.5,2.9);K.obb(-6+3*Math.cos(.35),27-3*Math.sin(.35),.35,.7,4,1.25);},{hp:450});}
    container(10,22,'x','white');container(10,22,'x','org',1);container(16.5,25,'z','white');container(7,-22,'x','org');container(-5,-27,'z','white');container(-5,-27,'z','white',1);container(13.2,-22,'x','white');
    container(-18.5,31,'z','white');container(-29,41,'x','org');container(22,38,'z','white');container(51,18,'z','org');container(-49,-38,'x','white');container(17,-42,'z','org');
    [[-6,40,0],[7,39,0],[1,18,0],[-12,18,1],[14,8,1],[0,-18.5,0],[-10,-19,0],[-20,18.5,0],[-36,18.5,0],[25,30,0],[21,-14,1],[42,-22,0],[-46,14,0],[-14,-36,1]].forEach(b=>barrier(...b));
    bunker(0,-36,'+z');bunker(-45,34,'+x');bunker(46,34,'-x');bunker(48,-34,'-x');
    // ---- living modules
    const mod=(x,z,ax,l,c,o={})=>{const w=4.4,h=3;K.group(x,0,z,ax==='x'?0:Math.PI/2,()=>{box(c,0,.55,0,l,h,w,{c:.42,ts:3,solid:true});box(orange,0,1.0,0,l+.03,.34,w+.03,{c:.17});
        for(let i=-l/2+1.2;i<l/2-.5;i+=2.6)for(const s of[-1,1]){box(fr,i,.0,s*1.6,.22,.7,.22,{cast:false});if(!(o.door===s&&Math.abs(i-(-l/2+1.2))<.1)){box(fr,i+.3,1.75,s*(w/2-.01),1.25,.85,.1,{c:.04,cast:false});K.brk('glass',()=>box((i+s*3+x)%3<1.7?warm:mt.glass(),i+.3,1.84,s*(w/2+.03),1.05,.66,.06,{cast:false}),{face:ax==='x'?[0,s]:[s,0]});}}
        if(o.door){const s=o.door;box(navy,-l/2+1.4,.62,s*(w/2),1.05,2.1,.12,{c:.03});box(warm,-l/2+1.4,2.95,s*(w/2+.08),.5,.12,.12,{cast:false});for(let i=0;i<2;i++)box(mt.grate(),-l/2+1.4,.27-i*.26+.0,s*(w/2+.35+i*.35),1.4,.05,.4);}
        box(fr,-1,3.55,.6,1.6,.7,1.1,{c:.05});cyl(steel,1.8,3.5,-.8,.14,1.3,{seg:10});box(fr,3.2,3.55,0,.9,.35,.9);});
      col(x,0,z,ax==='x'?l:w,3.6,ax==='x'?w:l).fix=true;contact(x,z,ax==='x'?l:w,ax==='x'?w:l);};
    mod(46,8,'z',12,white,{door:-1});mod(46,-13,'z',12,white,{door:-1});mod(-49.5,-6,'z',9,white,{door:1});
    pipe(steel,[46,2.9,1.9],[46,2.9,-6.9],.45,{fl:1.6});
    { // canteen: can be entered from both ends and from the side
      const x=34,z=22,w=6.4,l=15,h=3.1,wl=mt.paint(0xb9c4cc);
      K.shed(wl,x-w/2,z,l,'z',h,[{c:-4.6,w:1.5,y0:1.1,y1:2.1},{c:.6,w:2.6,y1:2.35},{c:4.8,w:1.5,y0:1.1,y1:2.1}],{trim:orange,ts:3});K.shed(wl,x+w/2,z,l,'z',h,[{c:-4.6,w:1.8,y0:1.1,y1:2.1},{c:0,w:1.8,y0:1.1,y1:2.1},{c:4.6,w:1.8,y0:1.1,y1:2.1}],{trim:orange,ts:3});
      for(const s of[-1,1])K.shed(wl,x,z+s*l/2,w,'x',h,[{c:0,w:2.6,y1:2.35}],{trim:orange,ts:3});
      box(wl,x,h,z,w+.7,.3,l+.7,{ts:3,solid:true,c:.1});col(x,h,z,w+.7,.3,l+.7);box(mt.conc(0x6f675c),x,0,z,w-.2,.03,l-.2,{cast:false});
      for(const s of[-4.5,0,4.5])box(warm,x,h-.1,z+s,.3,.06,1.6,{cast:false});
      for(const [a,b] of[[1.7,-4.9],[-1.7,-4.4],[1.8,3.6]]){box(M.wood,x+a,.74,z+b,.9,.06,2.2,{solid:true,surface:'wood'});for(const s of[-1,1]){box(fr,x+a,0,z+b+s*.9,.7,.74,.06);box(M.wood,x+a+s*.72,.42,z+b,.3,.05,2.1);}col(x+a,0,z+b,1.5,.8,2.2);box(steel,x+a,.8,z+b-.4,.3,.12,.24);box(orange,x+a+.15,.8,z+b+.5,.12,.16,.12);}
      box(navy,x+2.7,0,z+6.2,.7,1.9,1.3,{c:.03});col(x+2.7,0,z+6.2,.7,1.9,1.3);
      sign('MENSA',x-w/2-.16,2.72,z+.6,-Math.PI/2,1.9,.5,{bg:'#c4511a',fg:'#fff'});sign('MODULO C',x,2.72,z+l/2+.16,0,2.2,.5,{bg:'#24384c',fg:'#fff'});K.glow(pool,x-5,z+.6,4);K.glow(pool,x,z+l/2+2.5,4);}
    // ---- operations block: its roof is reached by two stairs, radar on top
    { const x=25,z=-1,w=7,h=3.36,c=mt.paint(0x8a979f);box(c,x,0,z,w,h-.12,w,{ts:3,solid:true});col(x,0,z,w,h,w);box(mt.grate(),x,h-.12,z,w+.5,.12,w+.5,{ts:1,solid:true});contact(x,z,w,w);
      for(const s of[-1,1]){box(orange,x,2.55,z+s*(w/2+.01),w+.04,.3,.06);box(orange,x+s*(w/2+.01),2.55,z,.06,.3,w+.04);for(const q of[-2,0,2]){box(fr,x+q,1.25,z+s*w/2,1.35,.95,.1,{cast:false});K.brk('glass',()=>box(warm,x+q,1.34,z+s*(w/2+.03),1.15,.77,.07,{cast:false}),{face:[0,s]});}}
      const e=w/2+.1;K.stairs(x+2.4,z-e,'+z',1.5,h);K.stairs(x-2.4,z+e,'-z',1.5,h);
      K.rail(orange,x-e,z-e,x+1.6,z-e,h);K.rail(orange,x+3.2,z-e,x+e,z-e,h,{});K.rail(orange,x-e,z+e,x-3.2,z+e,h);K.rail(orange,x-1.6,z+e,x+e,z+e,h);K.rail(orange,x-e,z-e,x-e,z+e,h);K.rail(orange,x+e,z-e,x+e,z+e,h);
      K.bags(bag,x-2.2,z-2.6,2.4,'x',3,{y:h});
      box(navy,x+2.3,h,z+2.0,1.6,2.1,1.6,{c:.05,solid:true});col(x+2.3,h,z+2,1.6,2.1,1.6).fix=true;cyl(fr,x+2.3,h+2.1,z+2,.12,1.4);
      const g=new THREE.Group();g.position.set(x+2.3,h+3.7,z+2);const d=new THREE.SphereGeometry(1.9,20,6,0,6.283,0,.62);d.scale(1,1,.62);d.rotateX(-Math.PI/2);const di=new THREE.Mesh(d,mt.paint(0xe6e9ec,{side:THREE.DoubleSide}));di.position.z=1.75;di.castShadow=true;const ar=new THREE.Mesh(boxGeo(.08,.08,1.5),fr);ar.position.z=.75;g.add(di,ar);world.add(g);K.anim(g,(o,t)=>{o.rotation.y=t*.8;},di);
      sign('COMANDO',x,2.0,z-w/2-.09,Math.PI,2.4,.5,{bg:'#24384c',fg:'#fff'});K.glow(pool,x-w/2-1.5,z,4);K.mast(fr,x-2.6,z+2.4,11,.9,h);add(new THREE.SphereGeometry(.14,8,6),red,x-2.6,h+11.1,z+2.4,{cast:false});col(x-2.6,h,z+2.4,.9,3,.9);
      K.cable(fr,[x-2.6,h+10,z+2.4],[-16,8,6],2);K.cable(fr,[x-2.6,h+10,z+2.4],[46,3.6,8],1.4);}
    // ---- snow trenches: two rows of banks with sandbags on top
    const bank=(x,z,l,ax,h=1.25)=>{const w=3.4;K.heap(snow,x,z,ax==='x'?l+1.6:w,ax==='x'?w:l+1.6,h*1.12,{nx:ax==='x'?18:14,nz:ax==='x'?14:18});col(x,0,z,ax==='x'?l-.8:1.5,h*.8,ax==='x'?1.5:l-.8);K.sol(x,0,z,ax==='x'?l-.8:1.1,h*.75,ax==='x'?1.1:l-.8,'wood');};
    bank(20,-27,7,'x');bank(29.5,-26,7,'x');bank(38,-27,6,'x');bank(24,-34,7,'x');bank(33,-33.4,7,'x');bank(-22,-34,7,'x');bank(-33,-33,8,'x');bank(-40,-44,7,'x');bank(-13,45,7,'z');bank(13,44,7,'z');bank(-38,26,8,'x');bank(-25,24.5,6,'x');bank(40,-3,5,'z',1.1);bank(-48,20,6,'z');bank(-24,-44,7,'x');bank(8,-45,6,'x');
    K.bags(bag,24.5,-22.6,3,'x');K.bags(bag,-14,-14,3.6,'z');K.bags(bag,38,2.5,3,'x');
    // ---- fuel farm
    for(const [x,z] of[[30,-41],[42,-46]]){K.brk('metal',()=>{K.drum(white,x,z,'x',1.5,7,2.1);{const q=K.cylGeo(1.525,.8,{seg:20,open:true});q.rotateZ(Math.PI/2);add(q,orange,x+2.6,2.1,z,{cast:false});}sign('CARBURANTE',x,2.2,z+1.56,0,3,.6,{bg:'#c4511a',fg:'#fff'});},{hp:420});}
    pipe(steel,[33.5,.5,-41],[33.5,.5,-46],.12);pipe(steel,[33.5,.5,-46],[38.9,.5,-46],.12);K.valve(orange,33.5,.95,-43.5);
    K.brk('metal',()=>{box(mt.paint(0x5d6b45),-49,0,-28,3.4,1.9,1.9,{c:.08,solid:true});col(-49,0,-28,3.4,1.9,1.9);box(fr,-49.5,1.9,-28,1.2,.3,1);cyl(fr,-48,1.9,-28,.09,1.1);sign('GRUPPO 1',-49,1.2,-27.03,0,1.6,.4,{stripe:true});},{hp:260,fl:true});
    K.drum(orange,-50.5,-15,'z',1.05,4,1.5);K.jeep(-12.5,-44,.25,{col:0xdfe3e6});K.truck(-9,15.6-1,Math.PI/2+.12,{col:0xc4511a,load:'tarp',lcol:0x6b7a80,len:5.6});
    K.sacks(canvas,17.5,14,0,4);K.sacks(canvas,40.5,16,0,4);K.sacks(canvas,-47,1.5,0,4);K.tyres(-20,21,3);K.pallet(-21.4,22.4,.3);
    for(const [x,z] of[[-14.2,-20],[14.6,-9]])K.brk('trim',()=>{cyl(fr,x,0,z,.08,3.4);sign('SETTORE',x,2.9,z+.1,0,1.2,.8,{bg:'#24384c',fg:'#fff',sub:x<0?'HANGAR':'MODULI',two:true});col(x,0,z,.2,3.4,.2);});
    K.reserve(()=>{scatterCrates(15);scatterBarrels(16,6);},[[-29,-24,4],[-29,13,6],[-16,-16,2.5],[-16,6,2.5],[-42,-17,2],[-34.5,-17,2],[-34.5,3,2],[-29,-19,3],[30,22.6,2],[34,31,2],[34,13,2],[27.4,-9,2],[22.6,7,2]]);
    K.brand([['BOREA','#24384c','STAZIONE ARTICA'],0,['BOREA','#f2ede2','STAZIONE ARTICA'],['RICERCA','#24384c']]);K.tint(conc);K.capAll(snow);
    // drifts against the buildings
    for(const [x,z,w,d,h,s] of[[-14.8,-9,3,11,1,'-x'],[-14.8,1.5,3,7,.9,'-x'],[-43.4,2,3,12,1.1,'+x'],[-43.4,-20,3,7,.9,'+x'],[-38,13.6,5,2.6,.8,'-z'],[-38,-25.4,8,2.8,1,'+z'],[-20,-25.4,7,2.8,1.1,'+z'],[29.7,16.4,2,4,.7,'+x'],[38.2,23,2.2,14,.8,'-x'],[29.6,-1,2.2,6.6,.7,'-x'],[50,8,3.4,12,.8,'-x'],[50,-13,3.4,12,.8,'-x'],[10,24,6.4,1.8,.6,'-z'],[-20.6,31,2,6,.7,'+x'],[-46.2,-6,2,8,.6,'-x']])K.heap(snow,x,z,w,d,h,{side:s,cast:false,nx:10,nz:10});
    for(let i=0;i<46;i++){const x=(R()*2-1)*(A-4),z=(R()*2-1)*(A-4);if(Math.hypot(x,z)>11&&!(x>-43&&x<-15&&z>-25&&z<13)&&free(x,z,1,1,.2))K.heap(snow,x,z,3+R()*4,2.5+R()*3.5,.16+R()*.16,{ry:R()*3,cast:false,nx:7,nz:7});}
    // tyre tracks
    const tr=K.once('trk',()=>new THREE.MeshStandardMaterial({color:0x8494ab,alphaMap:K.tex.tread(),transparent:true,opacity:.62,roughness:.9,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
    for(const c of[[[-4,54],[-3,40],[2,30],[4,17],[14,13],[19,2],[17,-12],[14,-30],[2,-44]],[[-3,40],[-14,34],[-24,29],[-28.6,18],[-29,12.6]],[[14,13],[24,12],[28,30],[36,40],[52,44]],[[-29,-25],[-28,-31],[-14,-39],[0,-46],[30,-52]],[[-48,46],[-52,20],[-46,-1],[-46,-30],[-30,-40]]])K.ribbon(tr,K.curve(c,46),2.2);
    // ---- skyline: giant radome, masts, dish
    { const rx=62,rz=-168,by=16;cyl(conc,rx,-8,rz,13,by+10,{seg:24,ts:5});const dg=new THREE.IcosahedronGeometry(22,3);dg.deleteAttribute('normal');dg.computeVertexNormals();add(dg,mt.plain(0xe9edf2,.6),rx,by+18,rz);
      add(new THREE.TorusGeometry(14.5,.8,6,32),orange,rx,by+2.4,rz,{rx:Math.PI/2});add(new THREE.SphereGeometry(.7,8,6),red,rx,by+40.6,rz,{cast:false});
      box(white,rx-30,2,rz+6,26,9,12,{c:.6,ts:4});for(let i=0;i<7;i++)box(warm,rx-40+i*3.4,7,rz+12.1,1.8,1.2,.2,{cast:false});
      for(const [x,z,h] of[[-70,-150,62],[-96,-128,48],[-120,40,54]]){K.mast(fr,x,z,h,4,2);add(new THREE.SphereGeometry(.6,8,6),red,x,h+3,z,{cast:false});}
      const d=new THREE.SphereGeometry(32,32,8,0,6.283,0,.47);d.translate(0,-32,0);d.rotateX(.95);const q=(px,py,pz,ry)=>K.group(px,py,pz,ry-Math.PI/2+Math.PI/2,()=>{add(d,mt.paint(0xe6e9ec,{side:THREE.DoubleSide}),0,0,0);const f=[0,Math.cos(.95)*13,Math.sin(.95)*13];for(let i=0;i<3;i++){const a=i*2.09,c=Math.cos(a)*13,e=Math.sin(a)*13;line(fr,[c,-e*Math.sin(.95)+5.5*Math.cos(.95),e*Math.cos(.95)+5.5*Math.sin(.95)],f,.22,{sq:true});}cyl(fr,f[0],f[1]-1,f[2],1.1,2);cyl(conc,0,-34,-3,4,31,{r2:2.6,ts:4});box(fr,0,-5,-3,9,4,4);});q(-104,38,-92,.55);}
    K.dress('artico',{col:[.80,.87,.98],dirt:[.70,.78,.90],top:1,low:.22,lowH:.3,rust:.55,rough:.85,rooms:[[hx-hw/2-.05,-.1,hz-hl/2-.02,hx+hw/2+.05,12,hz+hl/2+.02],[30.9,-.1,14.55,37.1,3.12,29.45]],dim:.7});
    for(const [x,y,z,i,d] of[[hx,6.0,hz+3,420,34],[34,2.6,22,30,14]]){const l=new THREE.PointLight(0xffa552,i,d,1.8);l.position.set(x,y,z);world.add(l);}
    function cylGeo_(r,h){return K.cylGeo(r,h,{seg:12});}
  }
};
