/* ================================================================== MAP: PORTO VECCHIO (harbour town, rainy night) */
// Lanes north-south: west street with arcades | avenue + square | canal | quay with the warehouse. Alleys, a bar and five bridges join them.
const SIDE={s:[0,1],n:[0,-1],e:[1,0],w:[-1,0]};
const WARM=[3.5,2.15,1.05],COLD=[2.1,2.6,3.1];
MAPS.citta={id:'citta',name:'Porto Vecchio',desc:'Quartiere portuale di notte, sotto la pioggia: piazza, vicoli, canale e banchina.',b:54,seed:4711,
  spawn:[[0,46],[0,-46],[-49,-3],[34.5,-3],[-40,-46],[40,46]],
  pts:{A:[-49,2],B:[12,0],C:[43.5,-5],extract:[43,-46],hack1:[-39,-49],hack2:[51.2,18],bomb1:[-27.5,-24],bomb2:[21.5,31],boss:[0,-44.5],vip:[-30,2]},
  menu:{r:15,h:4.6,y:4.2},
  env:{el:29,az:157,sunC:[.62,.74,1],sunI:1.5,hemi:[0x7186c0,0x3c3638,1.4],fog:[.052,.062,.092],fogD:.0088,exp:.95,gnd:[.02,.022,.03],
    clouds:true,cLit:[.085,.085,.12],cSun:[.42,.46,.6],cShade:[.03,.033,.05],cCov:.02,
    night:{top:[.010,.016,.040],bot:[.060,.066,.100],glow:[.17,.105,.065],stars:.5},weather:'rain',amb:'rain'},
  build(kit){ // kit: only the helpers, for the other town map (27)
    const C=cityMats(),K=KIT,lights=[],B={},PI=Math.PI;for(const k of ['fac','wall','brick','corr','slat','wood','paint','iron','quay','glass','glow','sign'])B[k]=new CBatch();const HA=new CBatch(),CO=new CBatch();
    const pick=a=>a[(R()*a.length)|0],IRON=[.018,.02,.022],STONE=[.42,.40,.37],DARK=[.03,.03,.034];
    // ---- basic pieces
    const pcs=(mt,f,o)=>(...a)=>{const n=lights.length,p=K.brk(mt,()=>f(...a),typeof o==='function'?o(...a):o);if(lights.length>n)p.li=lights.slice(n);}; // the whole object breaks as one piece; on a facade o gives the side it looks to
    const out=(hp,pan)=>S=>({hp,face:[S.nx,S.nz]});
    const solid=(x0,y0,z0,x1,y1,z1,surface)=>{const m=addBox((x0+x1)/2,y0,(z0+z1)/2,x1-x0,y1-y0,z1-z0,M.concrete,{surface});m.visible=false;m.userData.keep=true;m.updateMatrix();m.matrixAutoUpdate=false;return m;};
    const ply=(x0,z0,x1,z1)=>colliders.push({min:new V3(x0,0,z0),max:new V3(x1,4,z1),ply:true}); // stops whoever walks, not the bullets
    const block=(b,x0,y0,z0,x1,y1,z1,col,ts,skip,surface)=>{B[b].box(x0,y0,z0,x1,y1,z1,col,ts,skip);solid(x0,y0,z0,x1,y1,z1,surface);};
    const halo=(x,y,z,s,c)=>{const k=HA.p.length/3;for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){HA.p.push(x,y,z);HA.n.push(s,0,0);HA.u.push(u,v);HA.c.push(...c);}HA.i.push(k,k+1,k+2,k,k+2,k+3);};
    const mul=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];
    const bar=(b,a,e,t,col)=>{const A=new V3(...a),D=new V3(...e).sub(A),l=D.length();B[b].geo(UB,_cm.compose(A.addScaledVector(D,.5),_cq.setFromUnitVectors(new V3(0,1,0),D.normalize()),new V3(t,l,t)),col);},UB=new THREE.BoxGeometry(1,1,1);
    const cyl=(b,x,y,z,r0,r1,h,col,n=10,ry=0,rx=0,rz=0)=>B[b].geo(new THREE.CylinderGeometry(r1,r0,h,n),cmat(x,y+(rx||rz?0:h/2),z,ry,1,1,1,rx,rz),col);
    // a side of a building seen from outside: a = metres from the left, d = metres out of the wall
    const side=(x0,z0,x1,z1,s)=>{const [nx,nz]=SIDE[s];return {nx,nz,rx:nz,rz:-nx,ox:s==='s'||s==='w'?x0:x1,oz:s==='s'||s==='e'?z1:z0,len:s==='s'||s==='n'?x1-x0:z1-z0};};
    const P=(S,a,d)=>[S.ox+S.rx*a+S.nx*d,S.oz+S.rz*a+S.nz*d];
    const lb=(b,S,a0,a1,y0,y1,d0,d1,col,ts,sk)=>{const [x,z]=P(S,a0,d0),[u,v]=P(S,a1,d1);B[b].box(Math.min(x,u),y0,Math.min(z,v),Math.max(x,u),y1,Math.max(z,v),col,ts,sk);};
    const lq=(b,S,a0,a1,y0,y1,d,col,u=[0,0,1,1])=>{const [x,z]=P(S,a0,d),l=a1-a0;B[b].quad(x,y0,z,S.rx*l,0,S.rz*l,0,y1-y0,0,col,...u);};
    // ---- lights
    const lamp=(x,y,z,c,r,o={})=>lights.push({x,y,z,c,r,...o});
    const cone=(x,y,z,r,c)=>CO.geo(new THREE.CylinderGeometry(.12,r,y,16,1,true),cmat(x,y/2,z),mul(c,.035));
    const lantern=(x,y,z,c)=>{B.paint.cbox(x,y+.42,z,.5,.05,.5,IRON);B.paint.cbox(x,y+.47,z,.26,.12,.26,IRON);B.glow.cbox(x,y,z,.27,.4,.27,mul(c,1.5));for(const i of[-1,1])for(const j of[-1,1])B.paint.cbox(x+i*.17,y-.02,z+j*.17,.03,.46,.03,IRON);halo(x,y+.2,z,1.5,mul(c,.16));halo(x,y+.2,z,4.6,mul(c,.022));};
    const street=(x,z,c=WARM,h=4.3)=>K.fix(()=>{cyl('paint',x,0,z,.16,.12,.7,IRON);cyl('paint',x,.7,z,.07,.05,h-.75,IRON,8);B.paint.cbox(x,h-.06,z,.3,.06,.3,IRON);solid(x-.13,0,z-.13,x+.13,h,z+.13,'metal');lantern(x,h,z,c);cone(x,h,z,2.6,c);lamp(x,h+.2,z,c,15);});
    const wlamp=(S,a,y=3.35,c=WARM)=>{const [x,z]=P(S,a,.75),[u,v]=P(S,a,0);bar('paint',[u,y+.75,v],[x,y+.6,z],.04,IRON);bar('paint',[u,y+.15,v],[x,y+.55,z],.03,IRON);lantern(x,y,z,c);cone(x,y,z,2.1,c);lamp(x,y+.2,z,c,13);};
    const LCOL={nettuno:[3,.5,1.1],lanterna:[3,1.7,.5],aurora:[.6,2.1,3],onda:[.5,2.7,2],faro:[3,.7,.4],sala:[1.9,.7,3],aperto:[.5,2.6,.8],dogana:[.7,.9,1.4],mag9:[1.4,.9,.4],tabacchi:[.6,.8,1.4],film:[2.2,2,1.5],farm:[.5,1.8,.9],ormeggio:[.6,1,1.2],vhotel:[3,.7,.4],vbar:[3,.6,1.8],vpizza:[.9,1.9,.5],croce:[.4,3,1]};
    const sign=pcs('metal',(id,S,a,y,h,o={})=>{const q=SIGN[id],w=h*q[4],d=o.d||.22,k=o.k||2.3;lb('paint',S,a-w/2-.05,a+w/2+.05,y-.05,y+h+.05,d-.16,d-.01,DARK);lq('sign',S,a-w/2,a+w/2,y,y+h,d,[k,k,k],q);const c=LCOL[id],[x,z]=P(S,a,d+.4);
      if(c){lamp(x,y+h/2,z,mul(c,o.i||.75),o.r||11,{nx:S.nx,nz:S.nz});halo(...[x,y+h/2,z],Math.max(1.6,w*.62),mul(c,.05));}},{hp:30});
    const vsign=pcs('metal',(id,S,a,y,h)=>{const q=SIGN[id],w=h*q[4],[x,z]=P(S,a,.45+w/2),c=LCOL[id]; // hangs out of the wall, readable along the street
      const x0=x-Math.abs(S.nx)*w/2-Math.abs(S.nz)*.09,x1=x+Math.abs(S.nx)*w/2+Math.abs(S.nz)*.09,z0=z-Math.abs(S.nz)*w/2-Math.abs(S.nx)*.09,z1=z+Math.abs(S.nz)*w/2+Math.abs(S.nx)*.09;B.paint.box(x0,y-.06,z0,x1,y+h+.06,z1,DARK);
      for(const s of S.nx?'ns':'ew')lq('sign',side(x0,z0,x1,z1,s),0,w,y,y+h,.01,[2.4,2.4,2.4],q);for(const e of[.12,.88])lb('paint',S,a-.03,a+.03,y+h*e,y+h*e+.05,0,.5,IRON);lamp(x,y+h/2,z,mul(c,.8),12);halo(x,y+h/2,z,h*.8,mul(c,.05));},{hp:30});
    // ---- facades
    const low=(x0,y0,z0,x1,y1,z1,col,cap,top)=>{const X=x1-x0>z1-z0;for(const [a,b] of cuts(X?x1-x0:z1-z0,2.2))K.brk('conc',()=>{const q=X?[x0+a,z0,x0+b,z1]:[x0,z0+a,x1,z0+b];block('wall',q[0],y0,q[1],q[2],y1,q[3],col,2);if(cap){B.wall.box(q[0]-(X?0:.06),y1,q[1]-(X?.06:0),q[2]+(X?0:.06),top,q[3]+(X?.06:0),cap,2);colliders[colliders.length-1].max.y=top;}},{pan:X?'x':'z'});}; // parapet in pieces
    const railing=(S,a0,a1,y,d0,d1)=>{const n=Math.max(2,Math.round((a1-a0)/.17)),fr=S.nx?'udns':'udew',sd=S.nx?'udew':'udns';lb('iron',S,a0,a1,y+.98,y+1.03,d1-.05,d1,IRON);for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;lb('iron',S,a-.013,a+.013,y,y+1,d1-.036,d1-.012,IRON,2,fr);}
      for(const e of[a0,a1-.04]){lb('iron',S,e,e+.04,y+.98,y+1.03,d0,d1,IRON);for(let d=d0+.15;d<d1;d+=.17)lb('iron',S,e+.008,e+.032,y,y+1,d-.013,d+.013,IRON,2,sd);}};
    const face=(S,y0,fl,tint,o)=>{const n=Math.max(1,Math.round(S.len/3)),w=S.len/n,u0=16*((R()*50)|0),v0=16*((R()*50)|0),H=y0+fl*3.2;
      lq('fac',S,0,S.len,y0,H,0,tint,[u0,v0,u0+n,v0+fl]);lb('wall',S,-.06,S.len+.06,y0-.28,y0+.04,0,.16,STONE,3);
      const cor=(a,b,e,g)=>{lb('wall',S,a-e*.18,b+g*.18,H-.42,H-.2,0,.2,STONE,3);lb('wall',S,a-e*.35,b+g*.35,H-.2,H+.06,0,.42,STONE,3);};
      if(o.far){cor(0,S.len,1,1);return;}
      cuts(S.len,3).forEach(([a,b],i,l)=>K.brk('conc',()=>cor(a,b,i?0:1,i<l.length-1?0:1),{hp:120})); // cornice, windows, balconies: they come off one by one, the building stays
      for(let f=0;f<fl;f++)for(let i=0;i<n;i++){const [x,z]=P(S,(i+.5)*w-.57,0),[u,v]=P(S,(i+.5)*w+.57,.02),y=y0+f*3.2;piece('glass',[],[],{face:[S.nx,S.nz],box:new THREE.Box3(new V3(Math.min(x,u),y+.5,Math.min(z,v)),new V3(Math.max(x,u),y+2.6,Math.max(z,v)))});}
      for(let f=0;f<fl;f++)for(let i=0;i<n;i++){const a=(i+.5)*w,y=y0+f*3.2,r=R();
        if(r<(o.bal??.2))K.brk('conc',()=>{lb('wall',S,a-1.15,a+1.15,y+.02,y+.17,0,.95,STONE,2);for(const e of[-.8,.8])lb('wall',S,a+e-.09,a+e+.09,y-.25,y+.02,0,.6,STONE,2);railing(S,a-1.12,a+1.12,y+.17,0,.93);
          if(R()<.6)for(let k=0;k<3;k++){const e=a-.9+R()*1.8;lb('wall',S,e-.14,e+.14,y+.17,y+.42,.62,.86,[.35,.14,.07],1);const [gx,gz]=P(S,e,.74);B.wall.geo(ICO,cmat(gx,y+.55,gz,R()*6,.22,.26,.22),[.05,.13,.04]);}},{hp:130});
        else if(r<.36)K.brk('metal',()=>{const e=a+(R()<.5?-1:1)*w*.5*.94;lb('paint',S,e-.38,e+.38,y+.5,y+1.02,.1,.42,[.42,.43,.42]);lb('paint',S,e-.28,e+.1,y+.57,y+.95,.42,.43,[.05,.05,.05]);},{hp:40});}
      for(const a of[.12,S.len-.2])if(R()<.75)lb('paint',S,a,a+.1,0,H-.4,.02,.13,[.09,.075,.06],2,'ud');};
    const BUSH=new THREE.IcosahedronGeometry(1,1),ICO=new THREE.IcosahedronGeometry(1,0);
    const flat=(x0,z0,x1,z1,H)=>{B.wall.quad(x0,H,z1,x1-x0,0,0,0,0,z0-z1,[.12,.12,.125],0,0,(x1-x0)/3,(z1-z0)/3);for(const s of 'nsew'){const S=side(x0,z0,x1,z1,s);lb('wall',S,-.2,S.len+.2,H,H+.55,-.25,.05,STONE,3);}
      for(let k=0;k<2;k++){const x=lerp(x0+1.5,x1-1.5,R()),z=lerp(z0+1.5,z1-1.5,R());B.brick.cbox(x,H,z,.8,1.5+R(),.7,[.7,.5,.4],1);if(R()<.6){bar('paint',[x+1,H,z],[x+1,H+3.2,z],.04,IRON);for(let i=0;i<4;i++)bar('paint',[x+.5+i*.06,H+2.3+i*.25,z],[x+1.5-i*.06,H+2.3+i*.25,z],.025,IRON);}}};
    const q4=(b,p,col)=>{const [a,e,c,d]=p,k=b.p.length/3,n=new V3(...e).sub(new V3(...a)).cross(new V3(...d).sub(new V3(...a))).normalize();for(const v of p){b.p.push(...v);b.n.push(n.x,n.y,n.z);b.c.push(...col);b.u.push((v[0]+v[2])/2.4,(v[1]+(Math.abs(n.x)>Math.abs(n.z)?v[0]:v[2]))/2.4);}b.i.push(k,k+1,k+2,k,k+2,k+3);};
    const hip=(x0,z0,x1,z1,H)=>{const e=.6,h=Math.min(x1-x0,z1-z0)*.23,c=[.30,.115,.07];x0-=e;x1+=e;z0-=e;z1+=e;const X=x1-x0>z1-z0,m=Math.min(x1-x0,z1-z0)/2,a=X?[x0+m,H+h,(z0+z1)/2]:[(x0+x1)/2,H+h,z0+m],b=X?[x1-m,H+h,(z0+z1)/2]:[(x0+x1)/2,H+h,z1-m];
      const p=[[x0,H,z0],[x1,H,z0],[x1,H,z1],[x0,H,z1]];if(X){q4(B.corr,[p[3],p[2],b,a],c);q4(B.corr,[p[1],p[0],a,b],c);q4(B.corr,[p[2],p[1],b,b],c);q4(B.corr,[p[0],p[3],a,a],c);}else{q4(B.corr,[p[2],p[1],a,b],c);q4(B.corr,[p[0],p[3],b,a],c);q4(B.corr,[p[3],p[2],b,b],c);q4(B.corr,[p[1],p[0],a,a],c);}
      B.brick.cbox(lerp(x0,x1,.3),H+.3,lerp(z0,z1,.6),.9,h+1,.8,[.7,.5,.4],1);};
    // building: solid from the ground (or from y0 when `open`: the ground floor is made by hand)
    const bld=(x0,z0,x1,z1,fl,tint,o={})=>{const y0=o.y0||3.8,H=y0+fl*3.2;solid(x0,o.open?y0:0,z0,x1,H,z1);
      for(const s of o.sides||'nsew'){const S=side(x0,z0,x1,z1,s);face(S,y0,fl,tint,o);if(!o.open)lq('wall',S,0,S.len,0,y0,0,o.base||mul(STONE,.8),[0,0,S.len/3,y0/3]);if(!o.open&&!o.far)lb('wall',S,0,S.len,0,.55,0,.09,mul(STONE,.6),2);}
      (o.hip?hip:flat)(x0,z0,x1,z1,H);return H;};
    // ground floor units: a = centre
    const frame=(S,a,w,h,col=STONE)=>{lb('wall',S,a-w/2-.2,a-w/2,0,h+.2,0,.14,col,2);lb('wall',S,a+w/2,a+w/2+.2,0,h+.2,0,.14,col,2);lb('wall',S,a-w/2,a+w/2,h,h+.2,0,.14,col,2);};
    const shutter=pcs('metal',(S,a,w=2.6,h=2.7,col=pick([[.16,.17,.18],[.10,.14,.17],[.17,.13,.10],[.10,.13,.10]]))=>{frame(S,a,w,h);const [x,z]=P(S,a+w/2,.03);B.slat.quad(x,0,z,0,h,0,-S.rx*w,0,-S.rz*w,col,0,0,h/.9,w/.9);lb('paint',S,a-w/2,a+w/2,h-.3,h,.03,.12,mul(col,.5));},out(110));
    const shop=(S,a,w=2.6,h=2.6,k=1)=>{frame(S,a,w,h,[.12,.08,.05]);lb('wood',S,a-w/2,a+w/2,0,.5,.02,.1,[.17,.12,.09],1);const [x,z]=P(S,a,.5);lamp(x,1.6,z,[1.9*k,1.15*k,.5*k],8,{nx:S.nx,nz:S.nz});
      K.brk('glass',()=>lq('sign',S,a-w/2,a+w/2,.5,h,.05,[1.5*k,1.4*k,1.25*k],SIGN[pick(['shop1','shop2','shop3'])]),{face:[S.nx,S.nz]}).li=lights.slice(-1);};
    const door=pcs('wood',(S,a,w=1.5,h=2.5,col=pick([[.075,.055,.042],[.035,.075,.055],[.045,.06,.085],[.10,.06,.04]]))=>{frame(S,a,w,h);lq('wood',S,a-w/2,a+w/2,0,h,.04,mul(col,2.2),[0,0,w,h]);for(const e of[-w/4,w/4])for(const [y0,y1] of[[.2,1.1],[1.3,h-.2]])lb('wood',S,a+e-w*.17,a+e+w*.17,y0,y1,.04,.08,mul(col,2.7),1);lb('paint',S,a-.05,a-.01,1.1,1.25,.08,.14,[.5,.35,.12]);},out(90));
    const awning=pcs('trim',(S,a,w,y,c1,c2=[.55,.52,.45])=>{const n=Math.round(w/.4),q=w/n;for(let i=0;i<n;i++){const c=i%2?c1:c2,e=a-w/2+i*q,[x,z]=P(S,e,1.35),[u,v]=P(S,e+q,1.35),up=[-S.nx*1.35,.55,-S.nz*1.35];B.wall.quad(x,y,z,S.rx*q,0,S.rz*q,...up,c,0,0,.1,.4);B.wall.quad(u,y,v,-S.rx*q,0,-S.rz*q,...up,mul(c,.6),0,0,.1,.4);lq('wall',S,e,e+q,y-.24,y,1.35,c,[0,0,.1,.1]);const [bx,bz]=P(S,e+q,1.34);B.wall.quad(bx,y-.24,bz,-S.rx*q,0,-S.rz*q,0,.24,0,mul(c,.6),0,0,.1,.1);}
      for(const e of[a-w/2+.03,a+w/2-.03]){const [x,z]=P(S,e,0),[u,v]=P(S,e,1.33);bar('paint',[x,y-.1,z],[u,y,v],.03,IRON);}},{hp:25});
    const poster=(S,a,y=1.1)=>{lq('sign',S,a-.45,a+.45,y,y+1.2,.02,[.10,.10,.11],SIGN[pick(['post1','post2','post3'])]);};
    // ---- props
    if(!CG.car){const ex=(pts,w,b=.09)=>{const s=new THREE.Shape();pts.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));const g=new THREE.ExtrudeGeometry(s,{depth:w-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b*.7,bevelSegments:2,steps:1});g.translate(0,0,-(w-2*b)/2);g.computeVertexNormals();return g;};
      const arch=(cx,r,y=.3)=>{const l=[];for(let i=0;i<=8;i++){const a=PI*i/8;l.push([cx+Math.cos(a)*r,y+Math.sin(a)*r]);}return l;}; // wheel arches, from the front backwards
      CG.car=ex([[-2.0,.32],[-2.08,.5],[-2.06,.72],[-1.98,.86],[-1.5,.93],[.98,.92],[1.7,.83],[2.0,.7],[2.06,.5],[2.0,.3],...arch(1.3,.42),...arch(-1.28,.42)],1.76,.07);CG.cab=ex([[-1.66,.9],[-1.2,1.3],[-1.05,1.38],[.2,1.4],[.34,1.34],[1.02,.9]],1.46,.1);
      const win=(...l)=>{const s=new THREE.Shape();l.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));return s;},wg=(l,w)=>{const g=new THREE.ExtrudeGeometry(l,{depth:w,bevelEnabled:false});g.translate(0,0,-w/2);return g;};
      CG.win=wg([win([-.27,.96],[-.27,1.29],[.2,1.3],[.8,.96]),win([-.37,.96],[-.37,1.29],[-1.02,1.27],[-1.42,.96])],1.482);
      CG.vwin=wg([win([.55,1.35],[.55,1.95],[1.1,1.95],[1.5,1.35])],2.0);
      CG.van=ex([[-2.45,.38],[-2.48,2.05],[-2.35,2.2],[1.15,2.2],[1.75,1.32],[2.38,1.12],[2.46,.8],[2.44,.38],...arch(1.55,.43,.36),...arch(-1.5,.43,.36)],1.95,.09);
      CG.hull=(()=>{const s=new THREE.Shape();s.moveTo(-2.6,-.62);s.quadraticCurveTo(-2.7,0,-2.2,.62);s.lineTo(1,.72);s.quadraticCurveTo(2.5,.55,3.1,0);s.quadraticCurveTo(2.5,-.55,1,-.72);s.lineTo(-2.2,-.62);const g=new THREE.ExtrudeGeometry(s,{depth:.55,bevelEnabled:true,bevelThickness:.25,bevelSize:-.22,bevelSegments:2});g.rotateX(-PI/2);return g;})();}
    const CCOL=[[.22,.018,.015],[.02,.045,.12],[.17,.17,.18],[.012,.013,.016],[.26,.19,.06],[.03,.09,.06],[.20,.18,.14]];
    const car=pcs('car',(x,z,ax,o={})=>{const van=o.van,L=van?5:4.2,W=van?2:1.85,ry=(ax==='x'?0:PI/2)+(o.flip?PI:0)+(R()-.5)*.07,c=o.c||pick(CCOL),m=(px,py,pz,...r)=>{const v=new V3(px,py,pz).applyAxisAngle(new V3(0,1,0),ry);return [x+v.x,v.y,z+v.z,ry,...r];},bx=(b,px,py,pz,sx,sy,sz,col)=>B[b].geo(UB,cmat(...m(px,py,pz,sx,sy,sz)),col);
      if(van){B.paint.geo(CG.van,cmat(...m(0,0,0)),c);bx('glass',1.47,1.78,0,.05,1,1.62,DARK);{const g=UB;B.glass.geo(g,cmat(...m(1.5,1.78,0,.06,1.02,1.66,0,.6)),[.03,.035,.04]);}B.glass.geo(CG.vwin,cmat(...m(0,0,0)),[.03,.035,.04]);for(const s of[-1,1]){bx('paint',-.7,1.3,s*.985,2.3,.04,.02,mul(c,.4));bx('paint',.45,1.2,s*.985,.025,1.5,.015,mul(c,.3));bx('paint',-1.9,1.25,s*.985,.025,1.6,.015,mul(c,.3));bx('paint',1.45,1.42,s*1.08,.1,.26,.16,DARK);}}
      else{B.paint.geo(CG.car,cmat(...m(0,0,0)),c);B.paint.geo(CG.cab,cmat(...m(0,0,0)),c);B.glass.geo(CG.win,cmat(...m(0,0,0)),[.03,.035,.04]);B.glass.geo(UB,cmat(...m(.735,1.135,0,.78,.03,1.26,0,-.572)),[.03,.035,.04]);B.glass.geo(UB,cmat(...m(-1.46,1.12,0,.52,.03,1.2,0,.716)),[.03,.035,.04]);for(const s of[-1,1]){bx('paint',-.32,.68,s*.885,.018,.46,.012,mul(c,.3));bx('paint',.72,.68,s*.885,.018,.42,.012,mul(c,.3));bx('paint',-.5,.8,s*.892,.16,.03,.02,[.3,.3,.3]);bx('paint',.62,1.0,s*.86,.12,.12,.2,c);bx('paint',0,.36,s*.86,1.7,.1,.06,DARK);}}
      const fx=van?1.55:1.3,bk=van?-1.5:-1.28,hw=van?.86:.78;for(const wx of[fx,bk])for(const s of[-1,1]){B.paint.geo(WHEEL,cmat(...m(wx,.33,s*hw,1.06,1.06,1,PI/2)),[.012,.012,.013]);B.paint.geo(WHEEL,cmat(...m(wx,.33,s*(hw+.05),.55,.6,.55,PI/2)),[.3,.3,.31]);}
      const e=van?2.47:2.03;for(const s of[-1,1]){bx('glow',e,van?.85:.64,s*.62,.06,.13,.3,o.on?[5,4.6,3.8]:[.16,.16,.17]);bx('glow',-e-.02,van?1:.68,s*.7,.06,.16,.2,o.on||o.tail?[2.6,.1,.05]:[.12,.008,.006]);}
      bx('paint',e+.02,.42,0,.08,.16,1.5,DARK);bx('paint',-e-.03,.42,0,.08,.16,1.5,DARK);bx('paint',-e-.06,.62,0,.03,.12,.46,[.5,.5,.46]);
      const sx=ax==='x'?L:W,sz=ax==='x'?W:L;if(van)solid(x-sx/2,0,z-sz/2,x+sx/2,2.2,z+sz/2,'metal');else{solid(x-sx/2,0,z-sz/2,x+sx/2,.92,z+sz/2,'metal');const q=o.flip?1:-1,cx=ax==='x'?x+q*.35:x,cz=ax==='x'?z:z-q*.35;solid(cx-(ax==='x'?1.05:.75),.9,cz-(ax==='x'?.75:1.05),cx+(ax==='x'?1.05:.75),1.42,cz+(ax==='x'?.75:1.05),'metal');}
      contact(x,z,sx,sz);if(o.on){const v=new V3(1,0,0).applyAxisAngle(new V3(0,1,0),ry);lamp(x+v.x*(e+.6),.8,z+v.z*(e+.6),[3.4,3.1,2.6],15,{nx:v.x,nz:v.z});for(const s of[-1,1]){const w=new V3(e+.1,.64,s*.62).applyAxisAngle(new V3(0,1,0),ry);halo(x+w.x,.66,z+w.z,1.3,[.5,.46,.38]);}}});
    const WHEEL=new THREE.CylinderGeometry(.33,.33,.22,14);
    const dumpster=pcs('metal',(x,z,ax,c=[.018,.065,.036])=>{const w=ax==='x'?1.9:1.1,d=ax==='x'?1.1:1.9;block('paint',x-w/2,.12,z-d/2,x+w/2,1.12,z+d/2,c,1,'','metal');B.paint.cbox(x,1.12,z,w+.08,.07,d+.08,mul(c,.5));B.paint.cbox(x,1.19,z,w*.9,.08,d*.75,mul(c,.7));for(let i=-2;i<=2;i++)ax==='x'?B.paint.cbox(x+i*.38,.2,z,.05,.85,d+.05,mul(c,.7)):B.paint.cbox(x,.2,z+i*.38,w+.05,.85,.05,mul(c,.7));for(const i of[-1,1])for(const j of[-1,1])cyl('paint',x+i*w*.36,0,z+j*d*.36,.08,.08,.14,DARK,8);contact(x,z,w,d);});
    const planter=pcs('conc',(x,z,w=2.2,d=.9)=>{block('wall',x-w/2,0,z-d/2,x+w/2,.62,z+d/2,STONE,1.5);B.wall.cbox(x,.62,z,w+.1,.08,d+.1,mul(STONE,1.15),1.5);for(let i=0;i<w*2.4;i++)B.wall.geo(BUSH,cmat(x+(R()-.5)*(w-.4),.86+R()*.1,z+(R()-.5)*(d-.4),R()*6,.3+R()*.12,.3+R()*.14,.3+R()*.1),[.03+R()*.03,.10+R()*.05,.035]);const m=colliders[colliders.length-1];m.max.y=1.08;contact(x,z,w,d);});
    const sandbags=pcs('bags',(x,z,ax,n=5,rows=4)=>{const w=n*.56;for(let r=0;r<rows;r++)for(let i=0;i<n-(r%2);i++){const a=-w/2+.28+i*.56+(r%2)*.28,q=.40+R()*.06;B.wall.geo(BAG,cmat(ax==='x'?x+a:x+(R()-.5)*.05,.13+r*.235,ax==='x'?z+(R()-.5)*.05:z+a,(ax==='x'?0:PI/2)+(R()-.5)*.12,.3,.145,.2),[q*.72,q*.6,q*.4]);}
      const hw=ax==='x'?w/2:.24,hd=ax==='x'?.24:w/2;solid(x-hw,0,z-hd,x+hw,rows*.235+.02,z+hd,'dirt');contact(x,z,hw*2,hd*2);});
    const BAG=(()=>{const g=new THREE.SphereGeometry(1,7,5),p=g.attributes.position;for(let i=0;i<p.count;i++){const f=v=>Math.sign(v)*Math.pow(Math.abs(v),.55);p.setXYZ(i,f(p.getX(i)),f(p.getY(i)),f(p.getZ(i)));}g.computeVertexNormals();return g;})();
    const jersey=(x,z,ax,n=1)=>{for(let i=0;i<n;i++)K.brk('conc',()=>{const a=(i-(n-1)/2)*2.05,cx=ax==='x'?x+a:x,cz=ax==='x'?z:z+a,c=(i%2)?[.36,.065,.045]:[.5,.5,.48];const w=ax==='x'?2:.55,d=ax==='x'?.55:2,w2=ax==='x'?2:.24,d2=ax==='x'?.24:2;B.wall.cbox(cx,0,cz,w,.3,d,c,2);B.wall.cbox(cx,.3,cz,w2,.6,d2,c,2);
      const L=2.05/2;solid(cx-(ax==='x'?L:.28),0,cz-(ax==='x'?.28:L),cx+(ax==='x'?L:.28),.9,cz+(ax==='x'?.28:L));},{pan:ax});};
    const bench=pcs('wood',(x,z,ax)=>{const w=ax==='x'?1.8:.55,d=ax==='x'?.55:1.8;B.wood.cbox(x,.42,z,w,.07,d,[.5,.3,.18],1);for(const s of[-1,1])ax==='x'?B.paint.cbox(x+s*.7,0,z,.07,.42,.5,IRON):B.paint.cbox(x,0,z+s*.7,.5,.42,.07,IRON);solid(x-w/2,0,z-d/2,x+w/2,.49,z+d/2,'wood');});
    const table=pcs('metal',(x,z,um)=>{cyl('paint',x,.72,z,.42,.42,.04,[.5,.5,.5],14);cyl('paint',x,0,z,.05,.04,.72,IRON,6);cyl('paint',x,0,z,.25,.2,.04,IRON,10);for(const s of[0,2.1,4.2]){const a=s+R(),cx=x+Math.cos(a)*.75,cz=z+Math.sin(a)*.75;B.paint.cbox(cx,.44,cz,.38,.03,.38,[.25,.05,.04]);for(const i of[-1,1])for(const j of[-1,1])B.paint.cbox(cx+i*.16,0,cz+j*.16,.025,.44,.025,IRON);}
      solid(x-.4,0,z-.4,x+.4,.76,z+.4,'metal');if(um){cyl('paint',x,.7,z,.025,.025,1.9,IRON,6);B.wall.geo(new THREE.ConeGeometry(1.5,.5,8,1,true),cmat(x,2.75,z),um);B.wall.geo(new THREE.ConeGeometry(1.5,.5,8,1,true),cmat(x,2.745,z,0,-1,1,1),mul(um,.5));}});
    const boat=(x,z,ry,c)=>{B.paint.geo(CG.hull,cmat(x,-1.5,z,ry,1,1.15,1),c);B.wood.geo(CG.hull,cmat(x,-1.18,z,ry,.86,.9,.8),[.42,.33,.26]);B.wood.cbox(x,-.75,z,.3,.05,1.1,[.4,.25,.15],1);};
    const festoon=(a,b,sag,n,c)=>{const v=t=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)-sag*4*t*(1-t),lerp(a[2],b[2],t)];for(let i=0;i<n;i++){bar('iron',v(i/n),v((i+1)/n),.018,DARK);if(i){const p=v(i/n);B.glow.cbox(p[0],p[1]-.17,p[2],.09,.13,.09,c);halo(p[0],p[1]-.1,p[2],.55,mul(c,.06));}}};
    const laundry=(x0,x1,y,z)=>{bar('paint',[x0,y,z],[x1,y,z],.012,[.3,.3,.3]);for(let x=x0+.7;x<x1-.8;x+=.75+R()*.5){const w=.4+R()*.35,h=.5+R()*.6,c=pick([[.6,.6,.6],[.35,.1,.08],[.12,.2,.35],[.55,.5,.38]]);B.wall.quad(x,y-h,z,w,0,0,0,h,0,c,0,0,.2,.2);B.wall.quad(x+w,y-h,z,-w,0,0,0,h,0,c,0,0,.2,.2);}};

    if(kit)return {C,B,pick,mul,IRON,STONE,DARK,UB,ICO,BUSH,solid,ply,block,bar,cyl,side,P,lb,lq,street,wlamp,railing,face,flat,hip,bld,frame,shutter,shop,door,awning,car,dumpster,planter,sandbags,jersey,bench,table,laundry};
    // ================================================================ GROUND AND WATER
    const flr=(mat,x0,z0,x1,z1,y,ts,surf)=>{const b=new CBatch();b.quad(x0,y,z1,x1-x0,0,0,0,0,z0-z1,[1,1,1],x0/ts,-z1/ts,x1/ts,-z0/ts);const m=b.mesh(mat,false,true);m.renderOrder=-1;m.userData.surface=surf;solids.push(m);return m;};
    flr(C.setts,-260,-260,24,260,0,2.4,'concrete');flr(C.slab,31,-260,54.7,260,0,3000,'concrete');
    flr(C.water,24,-80,31,130,-1.4,3,'water');flr(C.water,54.7,-300,420,300,-1.4,3,'water');
    for(const [x,s] of[[24.44,1],[30.56,-1],[54.76,1]])s>0?B.quay.quad(x,-1.9,130,0,0,-260,0,1.9,0,[.4,.36,.33],0,0,130,1):B.quay.quad(x,-1.9,-130,0,0,260,0,1.9,0,[.4,.36,.33],0,0,130,1);
    // canal: low walls, bridges at every cross street
    const BR=[[-44,3],[-21,1.8],[0,4],[21,1.8],[44,3]];
    {let z=-54;for(const [c,w] of [...BR,[56,2]]){for(const x of[24.18,30.82]){low(x-.18,0,z,x+.18,.82,c-w,STONE,mul(STONE,1.2),.94);}ply(24.36,z,30.64,c-w);z=c+w;}
      for(const [c,w] of BR){const st=w>2,col=st?STONE:IRON,b=st?'wall':'paint';B[st?'wall':'wood'].box(24,-.35,c-w,31,.012,c+w,st?mul(STONE,.75):[.3,.2,.13],st?2.4:1);
        for(const s of[-1,1]){const z=c+s*(w-.15);if(st){for(let i=0;i<7;i++){const h=.86+.34*Math.sin((i+.5)/7*PI);B.wall.box(24+i,0,z-.16,25+i,h,z+.16,col,2);}B.wall.cbox(27.5,-.75,c+s*(w-.35),7,.75,.7,mul(col,.6),2);}
          else{for(let i=0;i<=7;i++)B.paint.cbox(24.1+i*.97,0,z,.06,1.02,.06,col);for(const y of[.3,.62,.98])B.paint.box(24,y,z-.03,31,y+.05,z+.03,col);}
          K.fix(()=>solid(24,0,z-.16,31,1.02,z+.16,st?'concrete':'metal'));}}}
    // sea wall with bollards
    block('wall',54,0,-54,54.7,.5,54,STONE,2);ply(54,-54,56,54);for(let z=-50;z<54;z+=8){cyl('paint',54.35,.5,z,.2,.16,.4,[.05,.05,.05],10);cyl('paint',54.35,.86,z,.24,.24,.12,[.05,.05,.05],10);}
    [[25.6,-33,1.57,[.2,.35,.5]],[29.6,-10,1.5,[.6,.2,.12]],[25.5,12,1.6,[.5,.5,.5]],[29.5,33,1.57,[.15,.3,.2]],[25.7,49.5,1.5,[.5,.4,.2]]].forEach(b=>boat(...b));
    for(const [x,z] of[[26.9,-31],[28.4,-12],[26.8,10],[28.3,30],[28.2,35]])cyl('wood',x,-1.9,z,.12,.1,3.1,[.3,.2,.13],7);

    // ================================================================ BUILDINGS
    const OCRA=[.60,.38,.17],TERRA=[.50,.20,.115],CREMA=[.62,.53,.38],ROSA=[.56,.30,.235],BLU=[.27,.34,.42],SALVIA=[.34,.40,.28];
    // arcade on the west side of a block: columns and arches, upper floors above the walkway
    const arcade=(x0,z0,x1,z1,fl,tint,o)=>{bld(x0,z0,x1,z1,fl,tint,{...o,open:true});solid(x0+3,0,z0,x1,3.8,z1);
      for(const s of 'nse'){const S=side(x0+3,z0,x1,z1,s);lq('wall',S,0,S.len,0,3.8,0,mul(STONE,.8),[0,0,S.len/3,1.27]);lb('wall',S,0,S.len,0,.55,0,.09,mul(STONE,.6),2);}
      const I=side(x0+3,z0,x1,z1,'w');lq('wall',I,0,I.len,0,3.8,0,mul(tint,.8),[0,0,I.len/3,1.27]);B.wall.quad(x0,3.8,z0,x1-x0,0,0,0,0,z1-z0,[.45,.42,.36],0,0,(x1-x0)/3,(z1-z0)/3);
      const n=Math.round((z1-z0)/4.5),w=(z1-z0)/n,s=new THREE.Shape(),r=w/2-.35;s.moveTo(-w/2,0);s.lineTo(-r,0);s.lineTo(-r,2.35);s.absellipse(0,2.35,r,1.05,PI,0,true);s.lineTo(r,0);s.lineTo(w/2,0);s.lineTo(w/2,3.8);s.lineTo(-w/2,3.8);
      const g=new THREE.ExtrudeGeometry(s,{depth:.6,bevelEnabled:false,curveSegments:12}),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/3,u.getY(i)/3);
      for(let i=0;i<n;i++)B.wall.geo(g,cmat(x0+.6,0,z0+(i+.5)*w,-PI/2),mul(STONE,1.05));for(let i=0;i<=n;i++){const c=z0+i*w,a=Math.max(z0,c-.38),b=Math.min(z1,c+.38);solid(x0-.02,0,a,x0+.62,3.8,b);B.wall.box(x0-.09,0,a-.04,x0+.69,.4,b+.04,mul(STONE,.8),2);B.wall.box(x0-.09,2.2,a-.04,x0+.69,2.38,b+.04,mul(STONE,1.1),2);}
      for(let i=0;i<n;i++){const c=z0+(i+.5)*w;if(i%2===0){B.paint.cbox(x0+1.7,3.35,c,.03,.45,.03,IRON);lantern(x0+1.7,2.9,c,WARM);lamp(x0+1.7,3,c,mul(WARM,.75),9);}}return I;};
    const S1=arcade(-44,18,-24,36,2,OCRA,{hip:true}),N1=arcade(-44,-36,-30,-18,2,ROSA,{hip:true});
    shop(S1,3);door(S1,6.6);shop(S1,10);shutter(S1,14.4);shutter(N1,3.2);shop(N1,7);door(N1,10.4);shop(N1,14.5);sign('tabacchi',S1,10,2.95,.5,{d:.2,k:1.2,r:7});sign('farm',N1,7,2.95,.5,{d:.2,k:1.1,r:7});
    {const S=side(-44,-36,-30,-18,'s');door(S,9);sign('croce',S,11.6,2.3,1.1,{r:9});poster(S,6);poster(S,7);}
    {const S=side(-44,18,-24,36,'n');shutter(S,5);door(S,9.5);poster(S,12);poster(S,13);wlamp(S,15);const e=side(-44,18,-24,36,'e');shutter(e,4);door(e,8.5);wlamp(e,11);wlamp(e,2);shutter(e,14.5);const q=side(-44,18,-24,36,'s');shop(q,4);awning(q,4,3.2,2.85,[.06,.2,.12]);door(q,8);shutter(q,12);wlamp(q,10);sign('sala',q,4,3.15,.62);}
    {const S=side(-44,-36,-30,-18,'e');shutter(S,4);door(S,8);wlamp(S,12);poster(S,15);const q=side(-44,-36,-30,-18,'n');shop(q,4);awning(q,4,3.2,2.85,[.3,.05,.04]);door(q,8);wlamp(q,6);}
    // west block with the bar in the middle (open on both sides)
    bld(-43,-13,-26,13,2,CREMA,{open:true,bal:.35});solid(-43,0,-13,-26,3.8,-5);solid(-43,0,5,-26,3.8,13);
    for(const [a,b] of[[-13,-5],[5,13]])for(const s of 'nsew'){const S=side(-43,a,-26,b,s);lq('wall',S,0,S.len,0,3.8,0,(s==='n'&&a===5)||(s==='s'&&b===-5)?[.42,.2,.13]:mul(STONE,.8),[0,0,S.len/3,1.27]);if('ew'.includes(s))lb('wall',S,0,S.len,0,.55,0,.09,mul(STONE,.6),2);}
    const wal=(b,ax,at,th,a0,a1,y0,y1,ops,col,ts=2)=>{ // wall with openings [from,to,y0,y1] (sorted, not overlapping), in panels that can be blown out up to 3.7 m; narrow pillars and what is above stay. Gives back the panels
      const ps=[],bl=(p,q,u,v)=>ax==='x'?block(b,p,u,at-th/2,q,v,at+th/2,col,ts,'',b==='corr'?'metal':undefined):block(b,at-th/2,u,p,at+th/2,v,q,col,ts,'',b==='corr'?'metal':undefined);
      const put=(p,q,u,v)=>{if(q-p<.03||v-u<.03)return;if(u>=3.6||q-p<.7&&v-u>3){K.fix(()=>bl(p,q,u,v));return;}if(v>4.2){K.fix(()=>bl(p,q,3.7,v));v=3.7;}
        for(const [d,e] of cuts(q-p)){const k=K.brk(b==='corr'?'sheet':'wall',()=>bl(p+d,p+e,u,v),{pan:ax,top:true});k.a=p+d;k.b=p+e;ps.push(k);}};
      let a=a0;for(const [p,q,u,v] of ops){put(a,p,y0,y1);put(p,q,y0,u);put(p,q,v,y1);a=q;}put(a,a1,y0,y1);return ps;};
    for(const x of[-42.85,-26.15]){const ps=wal('wall','z',x,.3,-5,5,0,3.8,[[-4.5,-1.6,.9,2.5],[-1.05,1.05,0,2.5],[1.6,4.5,.9,2.5]],[.16,.07,.05]);for(const s of[-1,1])K.brk('trim',()=>{for(const z of[1.6,3.05,4.5])B.wood.cbox(x,.9,s*z,.12,1.6,.07,[.25,.13,.08],1);B.wood.cbox(x,2.0,s*3.05,.1,.06,2.9,[.25,.13,.08],1);},{any:true,bases:ps.filter(p=>p.a*s>0&&Math.min(p.a*s,p.b*s)>1.3)});}
    for(let i=0;i<17;i++)for(let j=0;j<10;j++)B.paint.quad(-43+i,.014,-4+j,1,0,0,0,0,-1,(i+j)%2?[.30,.27,.22]:[.05,.045,.045]);
    B.wall.quad(-43,3.78,-5,17,0,0,0,0,10,[.4,.3,.2],0,0,6,3);
    for(const [a,b] of cuts(8.5))K.brk('wood',()=>{block('wood',-39.5+a,0,-3.7,-39.5+b,1.08,-2.95,[.38,.25,.17],1,'','wood');B.paint.box(-39.5+a,1.08,-3.8,-39.5+b,1.14,-2.85,[.12,.1,.09]);},{pan:'x'});
    for(let r=0;r<3;r++){B.wood.box(-39.5,1.2+r*.62,-4.98,-31,1.25+r*.62,-4.62,[.4,.22,.12],1);for(let x=-39.3;x<-31.2;x+=.17+R()*.1){const h=.24+R()*.2,c=pick([[.05,.25,.08],[.35,.16,.03],[.4,.4,.38],[.3,.03,.03],[.04,.12,.3]]);B.glass.cbox(x,1.25+r*.62,-4.8,.08,h,.08,c);}B.glow.box(-39.4,1.17+r*.62,-4.99,-31.1,1.2+r*.62,-4.96,[2.4,1.1,.4]);}
    for(const x of[-38.5,-36.5,-34.5,-32.3]){cyl('paint',x,.7,-2.4,.19,.19,.06,[.3,.04,.03],12);cyl('paint',x,0,-2.4,.03,.03,.7,[.4,.4,.4],6);}
    for(const [x,z] of[[-39.5,3.6],[-35.6,3.6],[-28.6,3.7]])table(x,z);
    for(const x of[-40,-35,-29.5]){cyl('paint',x,3,-.5,.012,.012,.8,DARK,5);B.paint.geo(new THREE.ConeGeometry(.34,.24,14,1,true),cmat(x,2.98,-.5),[.05,.12,.08]);B.glow.cbox(x,2.84,-.5,.13,.1,.13,[4,2.4,1]);lamp(x,2.9,-.5,[2.5,1.5,.65],10);halo(x,2.85,-.5,.9,[.28,.16,.07]);}
    B.paint.box(-41.2,0,4.3,-40.2,1.5,4.95,[.2,.03,.03]);B.glow.box(-41.1,.7,4.27,-40.3,1.3,4.3,[1.6,.5,2.4]);B.glow.box(-41.15,1.36,4.27,-40.25,1.44,4.3,[3,1.5,.3]);solid(-41.2,0,4.3,-40.2,1.5,4.95,'metal');
    {const E=side(-43,-13,-26,13,'e'),Wd=side(-43,-13,-26,13,'w');sign('nettuno',E,13,2.72,.85,{r:14,i:.95});sign('aperto',Wd,13,2.75,.7);awning(E,17,3.2,2.62,[.35,.04,.04]);awning(E,9,3.2,2.62,[.35,.04,.04]);
      shop(E,3);awning(E,3,3.1,2.85,[.06,.12,.3]);door(E,5.8);shutter(E,22);door(E,19.3);vsign('vbar',E,20.7,4.4,2.6);shutter(Wd,3.5);door(Wd,6.4);shop(Wd,21.5);door(Wd,18.6);wlamp(Wd,5);wlamp(Wd,20);wlamp(E,6.9);wlamp(E,24.6);
      const n=side(-43,-13,-26,13,'n'),s=side(-43,-13,-26,13,'s');door(n,5);shutter(n,10);wlamp(n,7.5);poster(n,13);door(s,12);shutter(s,6);wlamp(s,9);poster(s,3);poster(s,2);}
    // south: corner house, terrace house with stairs
    bld(-19,18,-6,36,2,ROSA,{hip:true,bal:.3});
    {const n=side(-19,18,-6,36,'n'),e=side(-19,18,-6,36,'e'),w=side(-19,18,-6,36,'w'),s=side(-19,18,-6,36,'s');shop(n,3.4,3);shop(n,9.4,3);door(n,6.4);sign('lanterna',n,6.5,2.85,.8,{r:13});awning(n,3.4,3.4,2.75,[.3,.16,.03]);awning(n,9.4,3.4,2.75,[.3,.16,.03]);
      shutter(e,3.5);shop(e,8);awning(e,8,3.2,2.85,[.05,.18,.12]);door(e,12);shutter(e,15);wlamp(e,5.8);wlamp(e,13.5);vsign('vpizza',e,10.3,4.2,2.6);door(w,5);shutter(w,10);wlamp(w,7.4);poster(w,13);door(s,4);shutter(s,9);wlamp(s,6.5);}
    const terrace=(x0,z0,x1,z1,open,tint)=>{solid(x0,0,z0,x1,3.3,z1).userData.collider.low=true;for(const s of 'nsew'){const S=side(x0,z0,x1,z1,s);lq('wall',S,0,S.len,0,3.3,0,tint,[0,0,S.len/3,1.1]);lb('wall',S,0,S.len,0,.55,0,.09,mul(STONE,.6),2);}
      for(let i=0;i<x1-x0;i++)for(let j=0;j<z1-z0;j++)B.wall.quad(x0+i,3.3,z0+j+1,Math.min(1,x1-x0-i),0,0,0,0,-1,(i+j)%2?[.20,.125,.095]:[.165,.11,.09],0,0,.4,.4);
      for(const [a,b,c,d] of open){low(a,3.3,b,c,4.12,d,mul(tint,1.05),STONE,4.22);}};
    const stairs=(x0,x1,z,dir,rail)=>K.fix(()=>{for(let k=0;k<11;k++){const a=z+dir*(10-k)*.42,b=a+dir*.42;block('wall',x0,0,Math.min(a,b),x1,(k+1)*.3,Math.max(a,b),mul(STONE,.95),2,'d');B.wall.box(x0,(k+1)*.3-.05,Math.min(a,b)-(dir<0?0:0),x1,(k+1)*.3+.004,Math.max(a,b)+.03,mul(STONE,1.3),2);
        block('wall',rail,0,Math.min(a,b),rail+.16,(k+1)*.3+.85,Math.max(a,b),mul(STONE,.85),2,'d');}});
    terrace(6,18,19.6,24,[[6,18,19.6,18.25],[6,18.25,6.25,24],[19.35,18.25,19.6,24]],[.45,.36,.26]);stairs(18,19.44,24,1,19.44);
    bld(6,24,18,36,2,SALVIA,{hip:true,bal:.25});
    {const n=side(6,18,19.6,24,'n');shop(n,3.4,3);shutter(n,7);shop(n,10.6,3);sign('onda',n,7,2.42,.75,{r:13});const w=side(6,18,18,36,'w');shutter(w,3);door(w,8.5);shop(w,12);awning(w,12,3.2,2.85,[.3,.05,.04]);door(w,15.5);wlamp(w,10.2);wlamp(w,5.2);const t=side(6,24,18,36,'n');for(const a of[3.2,8])lb('wood',t,a-.5,a+.5,3.3,5.3,0,.06,[.2,.3,.22],1);
      const s=side(6,24,18,36,'s'),e=side(6,24,18,36,'e');door(s,4);shutter(s,8.5);wlamp(s,6);shutter(e,2.5);door(e,4.7,1.2);wlamp(e,3.9);vsign('vhotel',s,10.6,4,2.8);sign('faro',s,4,2.85,.7);}
    planter(8.2,20.6,1.6,.6);sandbags(13,19,'x',4,4);sandbags(16.8,20.5,'z',3,3);
    // north: terrace house, cinema
    terrace(-25,-24,-6,-18,[[-25,-18.25,-6,-18],[-6.25,-24,-6,-18.25],[-25,-24,-24.75,-18.25]],[.42,.40,.36]);stairs(-24.84,-23.4,-24,-1,-25);
    bld(-23.4,-36,-6,-24,2,TERRA,{hip:true,bal:.3});
    {const s=side(-25,-24,-6,-18,'s');shutter(s,3);shop(s,7,3);awning(s,7,3.4,2.6,[.05,.13,.3]);door(s,10.2);shutter(s,13.4);shop(s,16.8);wlamp(s,4.9,2.3);wlamp(s,15.2,2.3);const e=side(-23.4,-36,-6,-18,'e');shop(e,4);shutter(e,9);door(e,12.4);wlamp(e,6.6);wlamp(e,14.4);awning(e,4,3.2,2.75,[.3,.16,.03]);
      const w=side(-23.4,-36,-6,-24,'w'),n=side(-23.4,-36,-6,-24,'n'),t=side(-23.4,-36,-6,-24,'s');for(const a of[4,9.6,14])lb('wood',t,a-.5,a+.5,3.3,5.3,0,.06,[.25,.13,.08],1);door(n,5);shutter(n,9);shop(n,13.5);wlamp(n,7);wlamp(n,11.4);door(w,3,1.2);wlamp(w,1.6);}
    sandbags(-15,-19,'x',4,4);sandbags(-9,-19.2,'x',3,4);{const t=side(-23.4,-36,-6,-24,'s'),u=side(6,24,18,36,'n');for(const [s,a] of[[t,6.8],[t,15.4],[u,5.6]])wlamp(s,a,5.7);}planter(-20.5,-21,1.6,.6);
    bld(6,-36,18,-18,2,BLU,{bal:.08});
    {const s=side(6,-36,18,-18,'s'),w=side(6,-36,18,-18,'w'),e=side(6,-36,18,-18,'e'),n=side(6,-36,18,-18,'n');sign('aurora',s,6,4.3,1.35,{d:1.75,r:17,i:1.15,k:2.6});lb('paint',s,1.2,10.8,3.35,4.15,0,1.7,[.05,.05,.06]);lq('sign',s,1.4,10.6,3.42,4.08,1.72,[1.15,1.1,1],SIGN.film);for(let i=0;i<22;i++)for(const y of[3.33,4.12])lb('glow',s,1.35+i*.43,1.43+i*.43,y,y+.07,1.7,1.77,[4.5,2.8,1]);
      for(let i=0;i<8;i++)for(let j=0;j<3;j++)lb('glow',s,1.8+i*1.15,1.95+i*1.15,3.33,3.36,.3+j*.5,.45+j*.5,[4,3,1.8]);shop(s,2.7,2.2);shop(s,9.3,2.2);door(s,5.1);door(s,6.9);poster(s,.7);poster(s,11.3);
      lb('glow',s,.3,.4,3.4,10,.05,.13,[.5,2,3.2]);lb('glow',s,11.6,11.7,3.4,10,.05,.13,[.5,2,3.2]);shutter(w,4);door(w,8);shutter(w,12.5);wlamp(w,6);wlamp(w,15);shutter(e,5);door(e,9);wlamp(e,7);wlamp(e,14);poster(e,11);door(n,3);shutter(n,8);wlamp(n,5.4);poster(n,10.6);}
    // warehouse on the quay: two storeys high inside, doors on every side, gallery with stairs
    {const G=[.12,.185,.20],X0=37,X1=49,Z0=-14,Z1=14,H=7.4,I=(a,b)=>[[a[0],a[1],0,3.2],[b[0],b[1],0,2.85]];
      wal('corr','z',X0+.12,.24,Z0,Z1,0,3.7,I([-10.8,-7.4],[7.4,10.4]),G,2.2);wal('corr','z',X0+.12,.24,Z0,Z1,3.7,H,[[4,6.6,4.2,5.7],[8,10.6,4.2,5.7]],G,2.2);
      wal('corr','z',X1-.12,.24,Z0,Z1,0,3.7,[[-6.6,-3.2,0,3.2],[6.4,9.8,0,3.2]],G,2.2);wal('corr','z',X1-.12,.24,Z0,Z1,3.7,H,[],G,2.2);
      wal('corr','x',Z0+.12,.24,X0,X1,0,H,[[41.2,44.8,0,3.4]],G,2.2);wal('corr','x',Z1-.12,.24,X0,X1,0,H,[[42.2,45.6,0,3.4]],G,2.2);
      solid(X0-.3,H,Z0-.3,X1+.3,H+.3,Z1+.3,'metal');q4(B.corr,[[X0-.5,H,Z1+.5],[43,H+1.7,Z1+.5],[43,H+1.7,Z0-.5],[X0-.5,H,Z0-.5]].reverse(),mul(G,.8));q4(B.corr,[[43,H+1.7,Z1+.5],[X1+.5,H,Z1+.5],[X1+.5,H,Z0-.5],[43,H+1.7,Z0-.5]],mul(G,.8));B.corr.quad(X0,H-.02,Z0,12,0,0,0,0,28,mul(G,.6),0,0,5,12);
      for(const z of[Z0-.5,Z1+.5])for(const s of[1,-1])q4(B.corr,s>0?[[X0-.5,H,z],[X1+.5,H,z],[43,H+1.7,z],[43,H+1.7,z]]:[[X1+.5,H,z],[X0-.5,H,z],[43,H+1.7,z],[43,H+1.7,z]],mul(G,.7));
      for(let z=Z0+2.3;z<Z1;z+=4.65){for(const x of[X0+.4,X1-.4])B.paint.cbox(x,0,z,.22,H,.22,[.25,.09,.03]);B.paint.box(X0+.3,H-.55,z-.1,X1-.3,H-.3,z+.1,[.25,.09,.03]);}
      B.paint.quad(X0+.2,.012,Z1-.2,11.6,0,0,0,0,-27.6,[.16,.16,.165]);for(const x of[39.8,46.6])B.paint.box(x,.013,-13,x+.12,.018,2,[.5,.36,.03]);
      solid(37.24,3,3,40.6,3.3,13.76,'metal');B.wood.box(37.24,3.05,3,40.6,3.3,13.76,[.4,.28,.2],1.4);B.paint.box(40.5,2.95,3,40.66,3.32,13.76,[.3,.2,.03]);for(let z=3.1;z<=13.7;z+=1.5)B.paint.cbox(40.58,3.3,z,.05,1,.05,IRON);B.paint.box(40.55,4.25,3,40.61,4.31,13.76,IRON);B.paint.box(40.55,3.8,3,40.61,3.84,13.76,IRON);solid(40.52,3.3,3,40.64,4.3,13.76,'metal');for(const z of[5,9,13])bar('paint',[40.5,3.1,z],[40.5,H,z],.06,IRON);
      for(let k=0;k<11;k++){const b=3-(10-k)*.42,a=b-.42;block('paint',37.26,0,a,38.7,(k+1)*.3,b,[.10,.105,.11],1,'d','metal');B.paint.box(37.26,(k+1)*.3-.03,a-.02,38.7,(k+1)*.3+.004,b,[.32,.24,.03]);}
      for(let k=0;k<6;k++)bar('paint',[38.68,(k*2+1)*.3,-1.4+k*.84],[38.68,(k*2+1)*.3+.9,-1.4+k*.84],.04,IRON);bar('paint',[38.68,1.15,-1.5],[38.68,4.2,3],.05,IRON);
      for(const z of[-9,0,9]){cyl('paint',43,5.6,z,.02,.02,1.6,DARK,5);B.paint.geo(new THREE.ConeGeometry(.55,.4,16,1,true),cmat(43,5.7,z),[.05,.12,.09]);B.glow.cbox(43,5.52,z,.3,.12,.3,[4.4,5.2,5.6]);halo(43,5.5,z,1.6,[.2,.26,.3]);CO.geo(new THREE.CylinderGeometry(.3,3,5.4,18,1,true),cmat(43,2.7,z),mul(COLD,.022));lamp(43,5.4,z,mul(COLD,.95),13);}
      const E=side(X0,Z0,X1,Z1,'w'),F=side(X0,Z0,X1,Z1,'e'),N=side(X0,Z0,X1,Z1,'n'),S=side(X0,Z0,X1,Z1,'s');sign('mag9',E,13,4.4,.95,{k:1.3,i:.9});sign('ormeggio',S,3,3.8,.8,{k:1.2});for(const [s,a] of[[E,2],[E,14.8],[F,5.8],[F,14],[N,2.8],[N,9.6],[S,9.8]])wlamp(s,a,3.7,COLD);
      // racks and goods inside
      for(const [x,z] of[[47.6,2.8],[47.6,-10.8]])K.brk('metal',()=>{solid(x-.6,0,z-2,x+.9,3.4,z+2,'metal');for(const y of[.1,1.3,2.5]){B.paint.box(x-.6,y,z-2,x+.9,y+.08,z+2,[.35,.12,.02]);for(let i=0;i<3;i++)if(R()<.85){const s=.7+R()*.4;B.wood.cbox(x+.1,y+.08,z-1.3+i*1.3,s,s*.85,s,mul([.75,.6,.42],.7+R()*.5),s);}}for(const i of[-.6,.86])for(const j of[-2,1.94])B.paint.box(x+i,0,z+j,x+i+.06,3.4,z+j+.06,[.04,.10,.2]);},{hp:200});}

    // ================================================================ LIMITS AND BACKDROP
    for(const [z0,z1,fl,t,h] of[[-54,-31,4,TERRA],[-31,-9,3,CREMA,1],[-9,13,4,BLU],[13,35,3,OCRA,1],[35,54,4,SALVIA]]){bld(-68,z0,-54,z1,fl,t,{sides:'e',hip:h});const S=side(-68,z0,-54,z1,'e'),L=z1-z0;for(let a=2.6;a<L-1.5;a+=3.6)(q=>q<.3?shutter(S,a):q<.5?door(S,a):q<.8?shop(S,a,2.4):poster(S,a))(R());for(let a=4.4;a<L;a+=9)wlamp(S,a);}
    for(const s of[-1,1]){const z=a=>s<0?[-a[1],-a[0]]:a; // rows beyond the north and south limits; the avenue goes on behind the roadblock
      for(const [x0,x1,fl,t,h] of[[-54,-36,4,CREMA],[-36,-20,3,ROSA,1],[-20,-6,4,s<0?OCRA:BLU],[6,23.6,4,s<0?SALVIA:TERRA]]){const [a,b]=z([54,x0===-20||x0===6?92:68]);bld(x0,a,x1,b,fl,t,{sides:(s<0?'s':'n')+(x0===-20?'e':x0===6?'we':''),hip:h});const S=side(x0,a,x1,b,s<0?'s':'n'),L=x1-x0;for(let q=2.4;q<L-1.4;q+=3.5)(r=>r<.35?shutter(S,q):r<.5?door(S,q):r<.85?shop(S,q,2.4):poster(S,q))(R());for(let q=4.1;q<L;q+=8)wlamp(S,q);}
      {const [a,b]=z([96,112]);bld(-14,a,14,b,3,CREMA,{far:true});}}
    ply(-6,-56,6,-54);ply(-6,54,6,56);ply(24,-56,31,-54);ply(24,54,31,56);
    for(const s of[-1,1]){jersey(0,s*54.4,'x',5);for(const x of[-4.6,-1.5,1.5,4.6]){B.paint.cbox(x,.9,s*54.4,.05,.5,.05,IRON);B.glow.cbox(x,1.4,s*54.4,.14,.14,.14,[5,2.2,.2]);halo(x,1.47,s*54.4,.8,[.4,.18,.02]);}car(-3.4,s*62,'z',{van:true,c:[.03,.04,.06],flip:s>0,on:s<0});car(3.2,s*66,'z',{});for(const q of[60,74,88])for(const x of[-5.2,5.2]){lantern(x,4.3,s*q,WARM);cyl('paint',x,0,s*q,.08,.06,4.3,IRON,6);}
      // port fence on the quay
      B.wall.box(31,0,s>0?54:-54.4,54.7,.8,s>0?54.4:-54,STONE,2);for(let x=31.3;x<54.7;x+=.24)B.iron.cbox(x,.8,s*54.2,.03,2,.03,IRON);for(const y of[1,2.7])B.paint.box(31,y,s*54.2-.03,54.7,y+.05,s*54.2+.03,IRON);solid(31,0,s>0?54:-54.4,54.7,.8,s>0?54.4:-54);ply(31,s>0?54:-55.5,54.7,s>0?55.5:-54);}
    // far city: dark blocks with lit windows, all around but the sea
    const far=(x,z,w,d,h)=>{const f=Math.max(2,Math.round(h/3.2)),t=mul(pick([OCRA,CREMA,BLU,ROSA]),.55);for(const s of 'nsew'){const [nx,nz]=SIDE[s];if(nx*x+nz*z>0&&Math.abs(nx*x+nz*z)>30)continue;const S=side(x-w/2,z-d/2,x+w/2,z+d/2,s),n=Math.round(S.len/3),u=16*((R()*50)|0);lq('fac',S,0,S.len,0,f*3.2,0,t,[u,u,u+n,u+f]);}B.wall.cbox(x,f*3.2,z,w+.6,.6,d+.6,[.1,.1,.1],3);};
    for(let i=0;i<46;i++){const a=.55+i/46*5.3,r=92+R()*75,x=Math.sin(a)*r*1.02,z=Math.cos(a)*r;if(x>20)continue;far(x,z,13+R()*12,12+R()*10,14+R()*R()*34);}
    for(let i=0;i<9;i++)far(31+i*0+(i%3)*9+4,(i<5?-1:1)*(92+(i%4)*17),8,12,9+R()*14);
    { // bell tower (north-west) with a lit clock: the landmark
      const x=-82,z=-86;B.brick.cbox(x,0,z,8,34,8,[.8,.55,.42],2);B.wall.cbox(x,34,z,9.4,.9,9.4,STONE,3);for(const i of[-1,1])for(const j of[-1,1])B.wall.cbox(x+i*3.4,34.9,z+j*3.4,1.3,5.5,1.3,STONE,2);B.wall.cbox(x,40.4,z,9,.8,9,STONE,2);B.corr.geo(new THREE.ConeGeometry(6,10,4),cmat(x,46.2,z,PI/4),[.16,.24,.2]);B.glow.cbox(x,35.5,z,2,3,2,[1.6,.9,.35]);halo(x,37,z,9,[.12,.07,.03]);
      for(const s of 'se'){const S=side(x-4,z-4,x+4,z+4,s),[u,v]=P(S,4,.1);B.glow.geo(new THREE.CircleGeometry(2,28),cmat(u,29,v,s==='s'?0:PI/2),[2.3,1.9,1.2]);const [p,q]=P(S,4,.2);B.paint.geo(UB,cmat(p,29.6,q,s==='s'?0:PI/2,.16,1.3,.05),DARK);B.paint.geo(UB,cmat(p,29,q,s==='s'?0:PI/2,.14,1.7,.05,0,1.1),DARK);halo(u,29,v,6,[.1,.08,.05]);}}
    { // cargo ship moored off the quay
      const s=new THREE.Shape();s.moveTo(-58,-9);s.lineTo(44,-9);s.quadraticCurveTo(58,-7,66,0);s.quadraticCurveTo(58,7,44,9);s.lineTo(-58,9);const g=new THREE.ExtrudeGeometry(s,{depth:1,bevelEnabled:false});g.rotateX(-PI/2);const x=80,z=-6;
      B.paint.geo(g,cmat(x,-2,z,PI/2,1,3.4,1),[.16,.022,.016]);B.paint.geo(g,cmat(x,1.4,z,PI/2,1,8,1),[.02,.028,.04]);B.paint.geo(g,cmat(x,9.4,z,PI/2,1.004,.35,1.01),[.4,.4,.4]);
      const T0=side(x-8,z+38,x+8,z+52,'w');for(const q of 'wnse'){const S=side(x-8,z+38,x+8,z+52,q);lq('fac',S,0,S.len,9.7,25.7,0,[.75,.75,.72],[800,800,800+Math.round(S.len/3),805]);}B.paint.box(x-9.5,25.7,z+37,x+9.5,28.6,z+48,[.6,.6,.58]);lq('glow',side(x-9.5,z+37,x+9.5,z+48,'w'),.6,10.4,26.6,27.9,.05,[.5,.62,.55]);lq('glow',side(x-9.5,z+37,x+9.5,z+48,'n'),.6,18.4,26.6,27.9,.05,[.5,.62,.55]);cyl('paint',x,28.6,z+44,1.6,1.4,5,[.35,.03,.02],14);bar('paint',[x,28,z+40],[x,38,z+40],.3,[.5,.5,.5]);B.glow.cbox(x,38,z+40,.5,.5,.5,[6,.3,.2]);halo(x,38.2,z+40,4,[.4,.03,.02]);
      for(let i=0;i<7;i++)for(let j=0;j<5;j++)for(let k=0;k<2+((R()*3)|0);k++)B.corr.box(x-7.4+j*3,9.8+k*2.6,z-40+i*10.6,x-4.9+j*3,12.3+k*2.6,z-31+i*10.6,pick([[.1,.2,.34],[.4,.1,.06],[.12,.24,.16],[.45,.3,.07],[.3,.3,.3]]),1.2,'d');
      for(let i=0;i<9;i++){B.glow.cbox(x-8.9,10.4,z-46+i*11,.25,.25,.25,[5,4.2,3]);halo(x-9,10.5,z-46+i*11,2.6,[.22,.18,.12]);}
      for(const zz of[-50,48])bar('paint',[54.4,.7,z+zz*.8],[x-9,9,z+zz],.07,[.25,.22,.17]);}
    const crane=(x,z,up)=>{const c=[.30,.13,.02],b=(...a)=>B.paint.box(...a);for(const i of[-9,9])for(const j of[-8,8]){b(x+i-.7,0,z+j-.7,x+i+.7,34,z+j+.7,c);}for(const j of[-8,8]){b(x-9,14,z+j-.6,x+9,15.4,z+j+.6,c);bar('paint',[x-9,15,z+j],[x+9,33,z+j],.7,c);}for(const i of[-9,9])b(x+i-.6,32,z-8,x+i+.6,34,z+8,c);
      b(x-9,34,z-1.6,x+26,36,z+1.6,c);bar('paint',[x-9,58,z],[x+2,36,z],.8,c);bar('paint',[x-9,34,z-3],[x-9,58,z],.8,c);bar('paint',[x-9,34,z+3],[x-9,58,z],.8,c);if(up){bar('paint',[x-9,35,z],[x-26,74,z],1.6,c);bar('paint',[x-9,58,z],[x-20,60,z],.3,c);}else{b(x-46,34,z-1.4,x-9,35.6,z+1.4,c);bar('paint',[x-9,58,z],[x-40,35.6,z],.35,c);b(x-24,31,z-1.5,x-20,34,z+1.5,[.5,.5,.5]);}
      for(const p of[[x-9,58.6,z],up?[x-26,74.6,z]:[x-46,36,z]]){B.glow.cbox(...p,.8,.8,.8,[7,.3,.2]);halo(p[0],p[1]+.4,p[2],5,[.5,.04,.02]);}for(const j of[-8,8]){B.glow.cbox(x-9.6,30,z+j,.6,.6,.6,[6,5.4,4]);halo(x-10,30,z+j,5,[.3,.26,.18]);}};
    crane(118,-52,false);crane(118,6,true);crane(122,64,false);B.wall.box(106,-2,-160,420,.6,160,[.12,.12,.12],6);for(let i=0;i<20;i++)far(170+R()*160,(R()*2-1)*190,20,16,12+R()*R()*50);for(let i=0;i<26;i++){const x=128+R()*30,z=-100+i*8;for(let k=0;k<1+R()*4;k++)B.corr.box(x,.6+k*2.6,z,x+12,3.1+k*2.6,z+2.4,pick([[.1,.2,.34],[.4,.1,.06],[.45,.3,.07]]),1.2,'d');}
    ring(430,12,70,902,0x0b0d13);

    // ================================================================ SQUARE AND STREET FURNITURE
    K.fix(()=>{ // fountain: basin, column, bronze anchor
      const x=-1,z=0;B.wall.geo(new THREE.CylinderGeometry(3.45,3.6,.22,8),cmat(x,.11,z,PI/8),mul(STONE,.9));B.wall.geo(new THREE.CylinderGeometry(3.1,3.2,.62,8,1,true),cmat(x,.42,z,PI/8),STONE);B.wall.geo(new THREE.CylinderGeometry(2.75,2.75,.62,8,1,true),cmat(x,.42,z,PI/8,-1,1,1),mul(STONE,.7));B.wall.geo(new THREE.RingGeometry(2.7,3.25,8),cmat(x,.74,z,0,1,1,1,-PI/2,PI/8),mul(STONE,1.3));
      B.glass.geo(new THREE.CircleGeometry(2.8,8),cmat(x,.58,z,0,1,1,1,-PI/2,PI/8),[.03,.07,.08]);cyl('wall',x,.4,z,1.2,.95,.9,STONE,8);cyl('wall',x,1.3,z,.62,.5,2.2,mul(STONE,1.1),8);B.wall.cbox(x,3.5,z,1.35,.22,1.35,mul(STONE,1.2),2);cyl('wall',x,1.25,z,1.55,1.75,.2,mul(STONE,1.1),16);
      const br=[.075,.075,.055];bar('paint',[x,3.7,z],[x,6.1,z],.17,br);bar('paint',[x-.75,5.65,z],[x+.75,5.65,z],.12,br);B.paint.geo(new THREE.TorusGeometry(.26,.06,8,18),cmat(x,6.35,z),br);B.paint.geo(new THREE.TorusGeometry(1.05,.11,8,20,PI),cmat(x,4.85,z,0,1,1,1,0,PI),br);for(const s of[-1,1])B.paint.geo(new THREE.ConeGeometry(.24,.55,4),cmat(x+s*1.05,4.98,z,0,1,1,.5,0,-s*.25),br);
      for(const [w,d] of[[6.4,2.9],[2.9,6.4],[5.1,5.1]])solid(x-w/2,0,z-d/2,x+w/2,.76,z+d/2);solid(x-.75,.7,z-.75,x+.75,3.7,z+.75);for(const [i,j] of[[1.9,0],[-1.9,0],[0,1.9],[0,-1.9]]){B.glow.cbox(x+i,.5,z+j,.22,.08,.22,[1.2,3,3.4]);halo(x+i,.8,z+j,1.3,[.05,.16,.19]);}lamp(x,1.6,z,[.3,.9,1.0],8);contact(x,z,7,7);this.jets=[x,z];});
    for(const [x,z] of[[-12,-14],[-12,14],[10,-14.5],[10,14.5],[21.8,-7],[21.8,7],[-7.5,-6.5],[-7.5,6.5],[21.8,-30],[21.8,26],[21.8,41],[21.8,-41]])street(x,z);
    for(const [x,z] of[[33,-5.5],[33,5.5],[33,-26],[33,26],[52.6,-28],[52.6,0],[52.6,28],[34,-50],[34,50],[52.6,48],[52.6,-50],[46.4,-41.5],[38.4,-40.5],[47,45]])street(x,z,COLD,5.2);
    for(const [x,z] of[[-30,42],[-12,41],[9.5,44],[-27,-40],[-12,-39],[10.5,-39.5],[-46,42],[-46,-41]])street(x,z);
    festoon([-26,6.6,-12],[-1,4.9,0],1.1,16,[3.6,2,.7]);festoon([-26,6.6,12],[-1,4.9,0],1.1,16,[3.6,2,.7]);festoon([6,6.8,-18],[-1,4.9,0],.9,13,[3.6,2,.7]);festoon([6,6.4,18],[-1,4.9,0],.9,13,[3.6,2,.7]);
    laundry(-24,-19,6.4,22);laundry(-24,-19,7.3,30);laundry(-30,-25,6.2,-33);laundry(-30,-23.4,7.6,-28);
    for(const [x,z] of[[-10.5,-9.2],[-10.5,9.2],[7,-9.4],[7,9.4]])planter(x,z);planter(-19.5,-12.5,.9,2.2);planter(-19.5,12.5,.9,2.2);planter(19.6,-4.8,.9,1.8);planter(19.6,4.8,.9,1.8);
    for(const [x,z,u] of[[-22.6,-3.4,[.35,.05,.05]],[-22.4,3.6,[.35,.05,.05]],[-20,-6.4,[.4,.36,.28]],[-19.8,6.8,[.4,.36,.28]]])table(x,z,u);
    for(const [x,z,c,g] of[[-15.2,-8.6,[.05,.16,.3],0],[-15.2,8.8,[.3,.12,.03],1]])pcs('wood',()=>{ // market stalls
      block('wood',x-1.3,0,z-.55,x+1.3,.92,z+.55,[.27,.235,.20],1,'','wood');for(const i of[-1.35,1.35])for(const j of[-.9,.9])B.paint.cbox(x+i,0,z+j,.05,2.35,.05,IRON);for(const s of[-1,1]){B.wall.quad(x-s*1.6,2.35,z+s*1.1,s*3.2,0,0,0,.45,-s*1.1,c,0,0,1,.4);B.wall.quad(x+s*1.6,2.35,z+s*1.1,-s*3.2,0,0,0,.45,-s*1.1,mul(c,.5),0,0,1,.4);}
      for(let i=0;i<9;i++)B.wood.cbox(x-1+((i%5)*.5),.92,z-.25+((i/5)|0)*.45,.42,.16,.38,mul(pick([[.8,.3,.1],[.3,.5,.12],[.8,.6,.15],[.5,.45,.4]]),.6),1);B.glow.cbox(x,2.2,z,.12,.14,.12,[4,2.4,.9]);halo(x,2.2,z,1,[.28,.17,.06]);lamp(x,2.1,z,[1.9,1.1,.45],7);})();
    pcs('metal',()=>{ // news kiosk
      const x=17,z=-11.5;solid(x-1.3,0,z-1.3,x+1.3,2.7,z+1.3,'metal');B.paint.cbox(x,0,z,2.6,2.6,2.6,[.03,.09,.07]);B.paint.cbox(x,2.6,z,3.2,.14,3.2,[.02,.06,.045]);B.paint.geo(new THREE.ConeGeometry(2,.8,4),cmat(x,3.1,z,PI/4),[.02,.06,.045]);for(const s of 'sew'){const S=side(x-1.3,z-1.3,x+1.3,z+1.3,s);lq('sign',S,.3,2.3,.9,2.3,.02,[1,.95,.85],SIGN.shop2);}lamp(x-1.8,1.8,z,[1.4,.9,.45],7,{nx:-1,nz:0});lamp(x,1.8,z+1.8,[1.4,.9,.45],7,{nx:0,nz:1});contact(x,z,2.6,2.6);},{hp:240})();
    for(const [x,z,a] of[[-5.6,-12.6,'x'],[3.6,12.8,'x'],[-6.6,0,'z'],[14.5,13.5,'x']])bench(x,z,a);
    // barricades and vehicles
    sandbags(1.5,16.6,'x',6);sandbags(-3.6,-16.4,'x',6);sandbags(-48.8,14.5,'x',5);sandbags(-47.6,-15.6,'x',5);sandbags(20.6,-15.5,'x',4);sandbags(21,15.2,'x',4);sandbags(34,-13,'x',4);sandbags(33.6,13.6,'x',4);sandbags(-7.5,39.5,'x',6);sandbags(6.5,39,'x',5);sandbags(-11.2,-39.8,'z',5);sandbags(11.4,-42.5,'z',4);
    jersey(-2.6,27.6,'x',2);jersey(2.8,-28.4,'x',2);jersey(-26.6,40,'x',2);jersey(-33,-40,'x',2);jersey(-49.5,38.4,'x',2);jersey(-48,-38,'x',2);jersey(35.6,-18,'x',1);jersey(51,11.2,'x',1);jersey(20.8,38.2,'x',1);jersey(20.6,-38,'x',1);
    car(4.75,30.5,'z',{});car(-4.8,22.2,'z',{van:true,c:[.2,.2,.19]});car(-4.7,-29.5,'z',{});car(4.8,-22,'z',{on:true,c:[.012,.013,.016],flip:true});car(-52.8,24,'z',{});car(-52.7,31,'z',{c:[.26,.19,.06]});car(-52.8,-21,'z',{van:true,c:[.02,.05,.12]});car(-52.7,-29,'z',{});car(-10,50.5,'x',{van:true,c:[.05,.07,.05]});car(13.8,40.2,'x',{tail:true});car(-34,51.8,'x',{});car(15.8,-51.8,'x',{});car(-33.5,-51.7,'x',{van:true,c:[.3,.05,.03]});car(-17,-39.4,'x',{});car(35.2,20.2,'z',{van:true,c:[.5,.36,.03]});car(51.8,-12.4,'z',{});car(34.4,-37,'z',{});
    for(const d of[[-22.9,34.4,'z'],[-20.2,24.5,'z',[.05,.09,.16]],[-28.9,-20.4,'z'],[-41,14.3,'x'],[-31,-14.4,'x',[.05,.09,.16]],[-29,16.9,'x'],[19.2,-26,'z'],[-52.9,-11,'z'],[-52.9,9.2,'z',[.05,.09,.16]],[16.5,37.1,'x']])dumpster(...d);
    // breakable cover
    [[46.8,-24.5,'z',0],[46.8,-24.5,'z',1,1],[41.5,-20.5,'x',3],[50.8,-36,'z',2],[36.3,31.5,'z',1],[36.3,31.5,'z',2,1],[43.5,21,'x',0],[50.6,26,'z',3],[42.5,48.8,'x',1]].forEach(c=>container(...c));
    for(const [x,z,s,t] of[[41.2,-12,1.2,1],[42.5,-12.2,.9],[45,12,1.2,1],[42.4,5.2,1.2,1],[43.6,5.6,.9],[-21.5,28,1.2],[-27,-31,1.2,1],[-26.8,-20.6,.9],[-40.2,-15,1.2],[-36,15.2,1.2,1],[19.6,34,.9],[8.6,-49.8,1.2],[-14.8,-51,1.2,1],[-21.5,40.8,1.2],[33.4,-33,1.2,1],[34.6,41,1.2],[51.6,38,1.2,1],[13.2,47,1.2,1],[-49,48,1.2,1],[-49.5,-48,1.2]]){const c=crate(x,0,z,s);contact(x,z,s,s);if(t)crate(x+.1,s,z-.05,.8,c);}
    [[48.4,-18,1],[45.2,24,1],[33.6,36,1],[-23,20.5,1],[-29,-34.6,1],[18.8,-20,1],[38.6,-23,0],[52.4,34,0],[-20,-15.8,1]].forEach(b=>addBarrel(b[0],b[1],!!b[2]));
    // supply posts (bunkers) painted as customs booths
    const n0=bunkers.length;[[-21,47,'+x'],[-22,-47.5,'+x'],[44,38,'-x'],[44,-33,'+x']].forEach(b=>bunker(...b));
    {const k=C.mSky.uniforms;k.uTop.value.set(...ENV.night.top);k.uBot.value.set(...ENV.night.bot);k.uCl.value.set(...ENV.cLit).multiplyScalar(1.5);const m=new THREE.Mesh(new THREE.SphereGeometry(900,24,8,0,6.2832,PI/2,PI/2),C.mSky);m.frustumCulled=false;m.userData.keep=true;world.add(m);}
    C.post=C.post||[std(T.concrete,{color:0x8d8672}),new THREE.MeshStandardMaterial({color:0x8a2a12,roughness:.5,metalness:.3})];
    for(const b of bunkers.slice(n0)){for(const m of b.pieces){m.castShadow=!!m.userData.roof;if(m.material===M.concrete)m.material=C.post[0];}b.pieces.push(deco(boxGeo(8.5,.22,6.5),C.post[1],b.x,3.24,b.z));lamp(b.outX,2.6,b.outZ,[.5,1.8,.8],8);lamp(b.x,2.8,b.z,[2,1.4,.8],7);}

    // ================================================================ ASSEMBLE
    const ms={};for(const k in B)ms[k]=B[k].mesh(k==='iron'?C.paint:k==='quay'?C.brick:C[k],!['glow','sign','glass','iron','quay',...(TOUCH?['paint','wood','slat','brick']:[])].includes(k),k!=='glow'&&k!=='sign');
    for(const [k,m] of[['fac','mFac'],['wall','mWall'],['brick','mWall'],['corr','mWall'],['paint','mWall'],['glow','mGlow'],['sign','mSign']].filter(([k])=>!TOUCH||!['paint','brick','corr'].includes(k))){const q=new THREE.Mesh(ms[k].geometry,C[m]);q.scale.y=-1;q.updateMatrix();q.matrixAutoUpdate=false;q.frustumCulled=false;q.userData.keep=true;world.add(q);} // the city upside down, seen through the wet ground
    const h=HA.mesh(C.halo),c=CO.mesh(C.cone);h.renderOrder=c.renderOrder=3;h.receiveShadow=c.receiveShadow=false;
    for(const b of breakables)for(const m of b.meshes)if(!m.userData.isSolid||(TOUCH&&b.mat===M.wood))m.castShadow=false; // fewer shadow draws
    cityLight(lights);LMU.uRim.value.setRGB(.085,.11,.165);
  },
  tick(dt){ // fountain jets, only when somebody can see them
    const [x,z]=this.jets;if(Math.hypot(eyeW.x-x,eyeW.z-z)>34)return;this.jt=(this.jt||0)+dt*(TOUCH?18:42);while(this.jt>1){this.jt--;const a=((Math.random()*8)|0)*PI4,r=1.6;smoke.add(x+Math.cos(a)*r,1.45,z+Math.sin(a)*r,Math.cos(a)*.9,rand(.9,1.5),Math.sin(a)*.9,.55,.05,.16,.5,.75,.8,.5,9,0);}
  }
};
const CG={},PI4=Math.PI/4; // shared source geometries (never drawn directly)
