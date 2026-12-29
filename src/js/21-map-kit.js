/* ================================================================== MAP KIT (pieces shared by the maps) */
// Everything here adds to `world` while a map is being built. Geometry is merged by bakeWorld: many pieces, few materials.
// Visual meshes and collisions are separate: KIT.add(...) is only seen (o.solid: also stops the bullets), KIT.col(...) is an invisible AABB.
const KIT=(()=>{
  let tgt=world;const cache={},tU={get value(){return time;}}; // tU: shader clock
  const once=(k,fn)=>cache[k]||(cache[k]=fn());
  // ---------------------------------------------------------------- geometry
  const uvMul=(g,a,b)=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*a,u.getY(i)*b);return g;};
  const cylGeo=(r,h,o={})=>uvMul(new THREE.CylinderGeometry(o.r2??r,r,h,o.seg||14,o.hs||1,!!o.open),6.283*r/(o.ts||1.5),h/(o.ts||1.5)); // r bottom, r2 top
  function rbox(w,h,d,c=.06,ts=1.5){ // box with rounded edges (vehicles, modules)
    const g=new THREE.BoxGeometry(1,1,1,3,3,3),p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv,s=[w/2,h/2,d/2],a=[0,0,0],q=[0,0,0];
    for(let i=0;i<p.count;i++){const v=[p.getX(i),p.getY(i),p.getZ(i)],nn=[Math.abs(n.getX(i)),Math.abs(n.getY(i)),Math.abs(n.getZ(i))];
      for(let k=0;k<3;k++){const m=s[k]-c;a[k]=Math.abs(v[k])>.4?Math.sign(v[k])*s[k]:Math.sign(v[k])*m;q[k]=clamp(a[k],-m,m);}
      let x=a[0]-q[0],y=a[1]-q[1],z=a[2]-q[2];const l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;
      p.setXYZ(i,q[0]+x*c,q[1]+y*c,q[2]+z*c);n.setXYZ(i,x,y,z);
      if(nn[0]>.5)uv.setXY(i,a[2]/ts,a[1]/ts);else if(nn[1]>.5)uv.setXY(i,a[0]/ts,a[2]/ts);else uv.setXY(i,a[0]/ts,a[1]/ts);}
    return g;}
  // ---------------------------------------------------------------- basic pieces
  function add(geo,mat,x,y,z,o={}){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);if(o.rx||o.ry||o.rz){m.rotation.order=o.ord||'YXZ';m.rotation.set(o.rx||0,o.ry||0,o.rz||0);}
    m.castShadow=o.cast!==false&&!mat.transparent;m.receiveShadow=true;if(o.ro)m.renderOrder=o.ro;tgt.add(m);
    if(o.raw)m.userData.raw=true;if(o.out)m.userData.out=true;
    if(o.solid){solids.push(m);m.userData.isSolid=true;m.userData.surface=o.surface||'metal';}return m;}
  const box=(mat,x,y,z,w,h,d,o={})=>add(o.c?rbox(w,h,d,o.c,o.ts):boxGeo(w,h,d,o.ts||1.5),mat,x,y+h/2,z,o); // y = bottom, like addBox; no collision
  const cyl=(mat,x,y,z,r,h,o={})=>add(cylGeo(r,h,o),mat,x,y+h/2,z,o);
  const sol=(x,y,z,w,h,d,surface='metal')=>{const m=new THREE.Mesh(boxGeo(w,h,d),M.frame);m.position.set(x,y+h/2,z);m.visible=false;m.userData.keep=true;m.userData.surface=surface;m.matrixAutoUpdate=false;m.updateMatrix();world.add(m);solids.push(m);}; // invisible, only stops the bullets
  const col=(x,y,z,w,h,d)=>{const c={min:new V3(x-w/2,y,z-d/2),max:new V3(x+w/2,y+h,z+d/2)};colliders.push(c);return c;};
  // brk(kind,fn,o): whatever fn() adds (meshes, colliders, CBatch geometry) becomes one breakable piece (see piece() in 20-world); what is already a piece stays on its own
  const brk=(mt,fn,o)=>{const g=tgt,n0=g.children.length,w0=world.children.length,c0=colliders.length,s0=solids.length,b0=cbs.map(b=>b.p.length/3);fn();
    const ms=g.children.slice(n0).concat(g===world?[]:world.children.slice(w0)).filter(m=>!m.userData.pc),p=piece(mt,ms.filter(m=>m.isMesh?m.visible:true),colliders.slice(c0).filter(c=>!c.pc),o);
    for(const m of solids.slice(s0))if(!m.userData.pc){m.userData.pc=p;if(!m.visible)p.sol.push(m);}
    cbs.forEach((b,i)=>{const a=b0[i]||0,e=b.p.length/3;if(e>a)p.cb.push([b,a,e-a]);});return p;};
  const solid_=fn=>{const c0=colliders.length;fn();for(const c of colliders.slice(c0))if(!c.pc)c.fix=true;}; // what carries other things never breaks
  function obb(x,z,ry,l,w,h,y=0){const n=Math.max(1,Math.round(l/w)),c=Math.cos(ry),s=Math.sin(ry),q=l/n,a=Math.abs(c),b=Math.abs(s),e=(q*a+w*b)*.5+.5*q*(1-Math.max(a,b)),f=(q*b+w*a)*.5+.5*q*(1-Math.max(a,b)); // rotated box as a row of AABB
    for(let i=0;i<n;i++){const t=(i+.5-n/2)*q;col(x+t*c,y,z-t*s,Math.min(2*e,q*a+w*b),h,Math.min(2*f,q*b+w*a));}}
  function round(x,z,r,h,y=0){col(x,y,z,r*1.94,h,r*.7);col(x,y,z,r*.7,h,r*1.94);col(x,y,z,r*1.46,h,r*1.46);} // upright cylinder as three AABB
  function group(x,y,z,ry,fn){const g=new THREE.Group(),p=tgt;g.position.set(x,y,z);g.rotation.y=ry;tgt=g;fn();tgt=p;g.updateMatrix();for(const m of g.children.slice()){m.applyMatrix4(g.matrix);tgt.add(m);}} // local coordinates, front = +x
  function anim(o,fn,mesh=o){o.userData.keep=mesh.userData.keep=true;mesh.frustumCulled=false;mesh.onBeforeRender=()=>fn(o,time);return o;} // called every frame
  function line(mat,a,b,r,o={}){const A=new V3(...a),D=new V3(...b).sub(A),l=D.length(),g=o.sq?boxGeo(r*2,l,r*2,1.5):cylGeo(r,l,{seg:o.seg||6,open:o.open!==false}),m=add(g,mat,0,0,0,o);
    m.position.copy(A).addScaledVector(D,.5);m.quaternion.setFromUnitVectors(new V3(0,1,0),D.normalize());return m;}
  function cable(mat,a,b,sag=.6,r=.02){const A=new V3(...a),C=new V3(...b),M_=A.clone().lerp(C,.5);M_.y-=sag*2;return add(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(A,M_,C),10,r,4),mat,0,0,0,{cast:false});}
  // ---------------------------------------------------------------- textures and materials (made once, on the first map that needs them)
  const tex={
    plate:()=>once('tplate',()=>buildTex(512,(u,v,o,x,y)=>{ // painted sheet metal with panel seams, rivets, streaks and chips: light, to be tinted
      const n=fbm(u,v,5,4,4,501),st=fbm(u,v,4,40,2,517),ch=fbm(u,v,5,9,9,533),px=(u*2)%1,py=(v*2)%1,e=Math.min(px,1-px,py,1-py),seam=1-smooth(.004,.010,e);
      const rx=(u*16)%1-.5,ry=(v*16)%1-.5,rv=e>.018&&e<.045&&rx*rx+ry*ry<.05?1:0,rust=smooth(.80,.86,ch*.8+st*.26+seam*.05),dirt=Math.max(0,st-.5)*.45;
      o.h=.6-seam*.6+rv*.35+n*.12-rust*.12;const c=(.90+(n-.5)*.16-dirt*.6)*(1-seam*.45);
      o.r=lerp(c,.33,rust);o.g=lerp(c,.17,rust);o.b=lerp(c,.09,rust);o.ro=lerp(.46+dirt*.6+(n-.5)*.2,.95,rust);},3)),
    corr:()=>once('tcorr',()=>buildTex(512,(u,v,o,x,y)=>{const t=(u*8)%1,rib=smooth(.08,.3,t)-smooth(.58,.8,t),n=fbm(u,v,5,5,5,641),st=fbm(u,v,4,40,2,647),j=1-smooth(.003,.008,Math.min(v,1-v)); // corrugated sheet, light and clean, to be tinted
      o.h=rib-j*.5;const c=(.86+(n-.5)*.18-Math.max(0,st-.5)*.45)*(.86+.14*rib)*(1-j*.4);o.r=o.g=o.b=c;o.ro=clamp(.46+(n-.5)*.4+Math.max(0,st-.5)*.7,.2,1);},4)),
    grate:()=>once('tgrate',()=>buildTex(128,(u,v,o)=>{const a=(u*8)%1,b=(v*4)%1,s=a<.28||b<.16;o.h=s?1:0;o.r=o.g=o.b=s?.85:.10;o.ro=s?.5:1;},3)),
    chain:()=>once('tchain',()=>{const N=128,c=cnv(N),x=c.getContext('2d');x.clearRect(0,0,N,N);x.lineWidth=5;x.strokeStyle='#fff';x.lineCap='round';
      for(const q of[-1,0,1,2])for(const s of[-1,1]){x.beginPath();x.moveTo(q*64-64,s>0?0:128);x.lineTo(q*64+64,s>0?128:0);x.stroke();}return toTex(c,true);}),
    glow:()=>once('tglow',()=>radialTex([[0,'rgba(255,255,255,1)'],[.3,'rgba(255,255,255,.45)'],[.65,'rgba(255,255,255,.12)'],[1,'rgba(255,255,255,0)']])),
    screen:()=>once('tscr',()=>{const c=cnv(256),x=c.getContext('2d');x.fillStyle='#04171b';x.fillRect(0,0,256,256);x.strokeStyle='#1d5f63';for(let i=0;i<9;i++){x.strokeRect(8,8+i*27,150,27);}x.fillStyle='#7fe8d8';for(let i=0;i<9;i++)x.fillRect(14,16+i*27,30+Math.random()*100,7);
      x.strokeStyle='#ffb45a';x.lineWidth=3;x.beginPath();for(let i=0;i<12;i++)x.lineTo(168+i*7,90-Math.random()*60);x.stroke();for(let i=0;i<6;i++){x.fillStyle=i%3?'#3fb8a8':'#e0603a';x.fillRect(170+i*13,240-Math.random()*90,9,120);}x.fillStyle='#04171b';x.fillRect(165,240,90,16);return toTex(c,true);}),
    tread:()=>once('ttread',()=>{ // two tyre ruts across v, repeated along u; alpha map
      const N=256,c=cnv(N),x=c.getContext('2d'),im=x.createImageData(N,N);
      for(let j=0;j<N;j++)for(let i=0;i<N;i++){const v=j/N,u=i/N,k=(j*N+i)*4,d=Math.min(Math.abs(v-.2),Math.abs(v-.8)),e=1-smooth(.09,.15,d+(fbm(u,v,3,8,8,611)-.5)*.05),t=((u*12+Math.abs(d)*14)%1)<.5?1:.55;
        im.data[k]=im.data[k+1]=im.data[k+2]=e*t*255*(.7+.5*fbm(u,v,3,5,5,617));im.data[k+3]=255;}
      x.putImageData(im,0,0);return toTex(c);}),
  };
  const flat=(o)=>std(T.metal,{metalness:0,...o}); // even plain surfaces carry the same maps: materials with the same set of maps share one shader program (each costs hundreds of ms to compile)
  const mat={
    paint:(hex,o={})=>once('paint'+hex+(o.metalness??''),()=>std(tex.plate(),{color:hex,metalness:.25,...o})),        // painted steel
    corr:(hex,two)=>once('corr'+hex+(two||''),()=>std(tex.corr(),{color:hex,metalness:.2,side:two?THREE.DoubleSide:THREE.FrontSide})), // corrugated sheets
    conc:(hex)=>once('conc'+hex,()=>std(T.concrete,{color:hex})),
    metal:(hex,m=.5,r=.8)=>once('met'+hex,()=>std(T.metal,{color:hex,metalness:m,roughness:r})),
    plain:(hex,r=.8,o={})=>once('pl'+hex,()=>flat({color:hex,roughness:r*1.7,...o})),          // cloth, rubber, plastic
    grate:()=>once('grate',()=>std(tex.grate(),{color:0x6a6e72,metalness:.6})),
    chain:()=>once('chain',()=>new THREE.MeshStandardMaterial({color:0x777d83,map:tex.chain(),transparent:true,roughness:.6,metalness:.6,side:THREE.DoubleSide,depthWrite:false})),
    glass:()=>once('glass',()=>flat({color:0x0d141a,roughness:.16,metalness:.6})),
    emis:(r,g,b,i=4)=>once('em'+[r,g,b,i],()=>flat({color:0x181818,emissive:new THREE.Color(r,g,b),emissiveIntensity:i})),
    glow:(r,g,b,a=.5)=>once('gl'+[r,g,b,a],()=>new THREE.MeshBasicMaterial({color:new THREE.Color(r,g,b),map:tex.glow(),transparent:true,opacity:a,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3})),
    screen:()=>once('mscr',()=>new THREE.MeshBasicMaterial({map:tex.screen(),color:new THREE.Color(1.5,1.5,1.5)})),
    rubber:()=>mat.plain(0x16171a,.92),
  };
  // Snow or dust lying on every upward face, dirt near the ground, dark rooms. dress() swaps the materials of the whole map for versions that do this.
  // o: {col:[r,g,b] (linear), top:0-1 how much lies on top, low:0-1 dirt near the ground, lowH: its height, rough, rooms:[[x0,y0,z0,x1,y1,z1],...max 3], dim: ambient light left in the rooms}
  function dress(id,o){
    const rm=o.rooms||[],U={uKn:{value:T.wet},uKc:{value:new THREE.Color(...o.col)},uKd:{value:new THREE.Color(...(o.dirt||o.col))},uKp:{value:new THREE.Vector4(o.top,o.low,o.lowH||1,o.rough??.9)},uKdim:{value:o.dim??.35},uKr:{value:o.rust??.6},
      uKa:{value:[0,1,2].map(i=>rm[i]?new V3(rm[i][0],rm[i][1],rm[i][2]):new V3(9e5,9e5,9e5))},uKb:{value:[0,1,2].map(i=>rm[i]?new V3(rm[i][3],rm[i][4],rm[i][5]):new V3(9e5,9e5,9e5))}};
    const U2={...U,uKa:{value:[0,1,2].map(()=>new V3(9e5,9e5,9e5))}};
    const conv=(m,out)=>once('dress'+id+m.uuid+(out?'o':''),()=>{const c=m.clone(),pre=m.onBeforeCompile,pk=m.customProgramCacheKey(),worn=pre!==THREE.Material.prototype.onBeforeCompile,V={...(out?U2:U)}; // worn: the material already has its own dirt
      if(worn){V.uKp={value:U.uKp.value.clone()};V.uKp.value.y*=.5;V.uKr={value:U.uKr.value*.4};}
      c.onBeforeCompile=(sh,r)=>{Object.assign(sh.uniforms,V);
        sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vKp,vKn;').replace('#include <begin_vertex>','#include <begin_vertex>\nvKp=(modelMatrix*vec4(position,1.0)).xyz;vKn=normalize(mat3(modelMatrix)*normal);');
        sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vKp,vKn;uniform sampler2D uKn;uniform vec3 uKc,uKd,uKa[3],uKb[3];uniform vec4 uKp;uniform float uKdim,uKr;float kT,kIn,kR;')
          .replace('#include <map_fragment>',`#include <map_fragment>
            kIn=0.0;for(int i=0;i<3;i++){vec3 a=step(uKa[i],vKp)*step(vKp,uKb[i]);kIn=max(kIn,a.x*a.y*a.z);}
            vec4 kA=texture2D(uKn,vKp.xz/9.0+vKp.y*0.03),kB=texture2D(uKn,vec2(vKp.x+vKp.z,vKp.y+vKp.x*0.3)/2.7),kC=texture2D(uKn,vec2(vKp.x-vKp.z,vKp.y*0.7+vKp.x*0.2)/6.1);
            float kN=kA.r*0.55+kB.r*0.45,kS=kC.b,kF=kB.g*0.6+kB.a*0.4;
            kT=smoothstep(0.55,0.80,vKn.y+(kN-0.5)*1.1+uKp.x*0.5-0.35)*step(0.01,uKp.x)*(1.0-kIn);
            float kL=(1.0-smoothstep(0.0,uKp.z,vKp.y+(kN-0.5)*uKp.z*1.4))*uKp.y;
            diffuseColor.rgb*=mix(1.0,0.72+0.45*kS,min(1.0,uKp.y+0.25))*mix(0.62,1.0,smoothstep(-0.05,0.55,vKp.y));
            kR=step(0.1,metalness)*uKr*smoothstep(0.565,0.63,kC.r*0.58+kF*0.32+kS*0.12+0.05*(1.0-smoothstep(0.0,1.2,vKp.y)));
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.115,0.046,0.022)*(0.35+1.3*kF),kR);
            diffuseColor.rgb=mix(diffuseColor.rgb,uKd,kL*(1.0-0.6*kIn));
            diffuseColor.rgb=mix(diffuseColor.rgb,uKc*(0.88+0.24*kN),kT);`)
          .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(roughnessFactor,0.95,kR),uKp.w,max(kT,kL));')
          .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor*=1.0-max(kR,max(kT,kL));')
          .replace('#include <normal_fragment_maps>','vec3 kG=normal;\n#include <normal_fragment_maps>\nnormal=normalize(mix(normal,kG,kT*0.8));')
          .replace('#include <aomap_fragment>','#include <aomap_fragment>\n{float kq=mix(1.0,uKdim,kIn);reflectedLight.indirectDiffuse*=kq;reflectedLight.indirectSpecular*=kq*kq;}');
        pre.call(m,sh,r);}; // after: its additions stay closer to the original lines, so snow and dust go over them
      c.customProgramCacheKey=()=>'kit'+pk;c.userData.sig='kit'+id+(out?'o':'')+(pre!==THREE.MeshStandardMaterial.prototype.onBeforeCompile?m.uuid:'');return c;});
    world.traverse(m=>{const q=m.material;if(m.isMesh&&!m.userData.raw&&q.isMeshStandardMaterial&&!q.transparent&&q.map)m.material=conv(q,m.userData.out);});
  }
  // Ground of a map (snow, sand): sampled in world space, so heaps and drifts match the plane. o: {scale (m per tile), col2, amt}
  const ground=(id,t,o)=>once('gr'+id,()=>{const m=std(t,o.mat||{}),U={uGn:{value:T.wet},uGc:{value:new THREE.Color(...o.col2)},uGa:{value:o.amt??.5}};m.normalScale.setScalar(o.ns??1);
    m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vGp;').replace('#include <begin_vertex>',`#include <begin_vertex>\nvGp=(modelMatrix*vec4(position,1.0)).xyz;vMapUv=vNormalMapUv=vRoughnessMapUv=vGp.xz*${(1/o.scale).toFixed(5)};`);
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vGp;uniform sampler2D uGn;uniform vec3 uGc;uniform float uGa;float gM,gD;')
        .replace('#include <map_fragment>',`#include <map_fragment>
          gD=length(vGp-cameraPosition);gM=texture2D(uGn,vGp.xz/61.0).r*0.6+texture2D(uGn,vGp.zx/17.0+0.3).r*0.4;
          vec3 g2=texture2D(map,vMapUv.yx*0.23+0.17).rgb;diffuseColor.rgb=mix(diffuseColor.rgb,g2,0.45);
          diffuseColor.rgb*=mix(vec3(1.0),uGc,smoothstep(0.40,0.62,gM)*uGa);${o.frag||''}`)
        .replace('#include <normal_fragment_maps>','vec3 gN=normal;\n#include <normal_fragment_maps>\nnormal=normalize(mix(normal,gN,smoothstep(18.0,95.0,gD)*0.8));')
        .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>'+(o.rough||''));};
    m.customProgramCacheKey=()=>'gr'+id;return m;});
  // hills around the arena. h(x,z,d) -> height, d = metres beyond the walls; colour by slope: col on the flat, rock on the steep parts
  function terrain(o){
    const A=MAP.b+(o.gap??5),NA=o.na||200,NR=o.nr||46,R1=o.r1||1500,pos=[],idx=[],uv=[];
    for(let j=0;j<=NR;j++)for(let i=0;i<=NA;i++){const a=i/NA*6.28318,c=Math.cos(a),s=Math.sin(a),r0=A/Math.max(Math.abs(c),Math.abs(s)),t=j/NR,r=r0+(R1-r0)*Math.pow(t,2.3),x=c*r,z=s*r,d=Math.max(Math.abs(x),Math.abs(z))-A;
      pos.push(x,j===0?-.3:o.h(x,z,d),z);uv.push(x/6,z/6);}
    for(let j=0;j<NR;j++)for(let i=0;i<NA;i++){const a=j*(NA+1)+i,b=a+NA+1;idx.push(a,a+1,b,b,a+1,b+1);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
    const m=once('terr'+MAP.id,()=>{const q=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.95}),U={uGn:{value:T.wet},uC:{value:new THREE.Color(...o.col)},uR:{value:new THREE.Color(...o.rock)},uS:{value:new THREE.Vector2(...(o.slope||[.62,.86]))}};
      q.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vGp,vGn;').replace('#include <begin_vertex>','#include <begin_vertex>\nvGp=position;vGn=normal;');
        sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vGp,vGn;uniform sampler2D uGn;uniform vec3 uC,uR;uniform vec2 uS;')
          .replace('#include <map_fragment>',`float t1=texture2D(uGn,vGp.xz/310.0).r,t2=texture2D(uGn,vec2(vGp.x+vGp.z,vGp.y*2.2)/83.0).r,t3=texture2D(uGn,vec2(vGp.x-vGp.z,vGp.y*3.0)/23.0).r;
            float k=smoothstep(uS.x,uS.y,normalize(vGn).y+(t1-0.5)*0.35+(t2-0.5)*0.5+(t3-0.5)*0.25);diffuseColor.rgb=mix(uR*(0.45+t2*0.7+t3*0.45),uC*(0.86+0.28*t2),k);`);};
      q.customProgramCacheKey=()=>'kterr';return q;});
    const me=new THREE.Mesh(g,m);me.userData.keep=me.userData.raw=true;me.receiveShadow=false;world.add(me);return me;}
  const ridged=(x,z,s,sc)=>{let a=0,w=.5,q=1/sc;for(let i=0;i<5;i++){const n=1-Math.abs(vnoise(x*q+500,z*q+500,1e6,1e6,s+i)*2-1);a+=n*n*w;w*=.5;q*=2.07;}return a;}; // mountain profile, 0..1
  function heap(m,x,z,w,d,h,o={}){ // heap or drift of the ground's own material: flat footprint w x d, height h; o.side: '+x' '-x' '+z' '-z' = leans on a wall on that side
    const nx=o.nx||clamp(Math.round(w*1.5),12,22),nz=o.nz||clamp(Math.round(d*1.5),12,22),g=new THREE.PlaneGeometry(w,d,nx,nz);g.rotateX(-Math.PI/2);const p=g.attributes.position,s=(R()*900)|0;
    for(let i=0;i<p.count;i++){let u=p.getX(i)/w*2,v=p.getZ(i)/d*2;const X=p.getX(i),Z=p.getZ(i);
      let e;if(o.side){const t=o.side[1]==='x'?u*(o.side[0]==='+'?1:-1):v*(o.side[0]==='+'?1:-1),l=o.side[1]==='x'?v:u;e=Math.pow(clamp((t+1)/2,0,1),2)*smooth(0,.55,1-Math.abs(l));}
      else{const q=Math.min(w,d)/2;e=Math.pow(clamp(1-(Math.hypot(Math.max(0,Math.abs(X)-w/2+q),Math.max(0,Math.abs(Z)-d/2+q))/q)**2,0,1),1.6);}
      p.setY(i,e*h*(.55+.9*vnoise(X*.55+50,Z*.55+50,4096,4096,s))-.02*(1-smooth(0,.03,e)));}
    g.computeVertexNormals();return add(g,m,x,.005,z,{ry:o.ry||0,cast:o.cast!==false});}
  const cap=(m,x,y,z,w,d,h=.14)=>add(rbox(w,h*2,d,Math.min(h*.95,.3)),m,x,y,z,{cast:false}); // layer (snow, sand) lying on a flat top
  const tint=m=>{for(const b of bunkers)for(const q of b.pieces)if(q.material===M.concrete)q.material=m;for(const b of breakables)if(b.mt==='conc')for(const q of b.meshes)if(q.material===M.concrete)q.material=m;};
  function brand(list){ // company names on the long sides of the containers
    contRec.forEach((c,i)=>{const X=c.x1-c.x0>4,q=list[i%list.length];if(!q)return;const y=c.lvl*2.59+1.62,cx=(c.x0+c.x1)/2,cz=(c.z0+c.z1)/2;for(const s of[-1,1])brk('skin',()=>sign(q[0],X?cx:(s>0?c.x1:c.x0)+s*.03,y,X?(s>0?c.z1:c.z0)+s*.03:cz,X?(s>0?0:Math.PI):s*Math.PI/2,3.1,.82,{fg:q[1]||'#f0ebdd',bg:'clear',sub:q[2]}),{bases:c.segs,any:true});});}
  function capAll(m){ // on bunkers, containers and barriers: it goes away with them
    for(const b of bunkers){const q=b.roof.position,g=b.roof.geometry.parameters;b.pieces.push(cap(m,q.x,q.y+g.height/2,q.z,g.width-.05,g.depth-.05,.2));}
    for(const c of contRec)if(!contRec.some(o=>o.lvl===c.lvl+1&&o.x0<c.x1-.5&&o.x1>c.x0+.5&&o.z0<c.z1-.5&&o.z1>c.z0+.5))for(const p of c.segs){const a=p.collider.min,e=p.collider.max;p.meshes.push(cap(m,(a.x+e.x)/2,(c.lvl+1)*2.59,(a.z+e.z)/2,e.x-a.x-.02,e.z-a.z-.02,.13));}}
  function ribbon(m,pts,w,y=.012){ // flat strip along a path (tyre tracks, painted lines); u runs along it
    const pos=[],uv=[],nor=[],idx=[];let L=0;pts.forEach((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;if(i)L+=Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1]);
      pos.push(p[0]-dz/l*w/2,y,p[1]+dx/l*w/2,p[0]+dz/l*w/2,y,p[1]-dx/l*w/2);uv.push(L/w,0,L/w,1);nor.push(0,1,0,0,1,0);if(i){const k=i*2;idx.push(k-2,k-1,k,k-1,k+1,k);}});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    // both windings are possible: make it face up
    {const ax=pos[3]-pos[0],az=pos[5]-pos[2],bx_=pos[6]-pos[0],bz=pos[8]-pos[2];g.setIndex(az*bx_-ax*bz>0?idx:idx.reverse());}
    return add(g,m,0,0,0,{cast:false,ro:1});}
  // worn slab (road, concrete yard, cleared patch): the ground eats its edges and part of its surface. o: {scale, col, cov 0..1 how much is left}
  const slabMat=(id,t,o)=>once('slab'+id,()=>{const m=std(t,{transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,}),U={uGn:{value:T.wet},uGk:{value:new THREE.Vector3(1/o.scale,o.cov>=1?-1:.66-o.cov*.36,o.cov>=1?-.9:.72-o.cov*.30)}};m.normalScale.setScalar(o.ns??.6);if(o.col)m.color.setRGB(...o.col);
    m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vGp;varying vec2 vGu;uniform vec3 uGk;').replace('#include <begin_vertex>','#include <begin_vertex>\nvGu=uv;vGp=(modelMatrix*vec4(position,1.0)).xyz;vMapUv=vNormalMapUv=vRoughnessMapUv=vGp.xz*uGk.x;');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vGp;varying vec2 vGu;uniform sampler2D uGn;uniform vec3 uGk;')
        .replace('#include <map_fragment>','#include <map_fragment>\nfloat q1=texture2D(uGn,vGp.xz/13.0).r*0.6+texture2D(uGn,vGp.zx/3.7).r*0.4;float qd=min(vGu.x,vGu.y);diffuseColor.a*=smoothstep(0.0,0.35,qd-(q1-0.25)*1.6)*smoothstep(uGk.y,uGk.z,q1);diffuseColor.rgb*=0.75+0.5*q1;');};
    m.customProgramCacheKey=()=>'slab';return m;});
  function slab(m,x,z,w,d,o={}){const g=new THREE.PlaneGeometry(w,d,2,2),u=g.attributes.uv;for(let i=0;i<9;i++)u.setXY(i,(1-Math.abs(u.getX(i)*2-1))*w/2,(1-Math.abs(u.getY(i)*2-1))*d/2);return add(g,m,x,o.y||.008,z,{rx:-Math.PI/2,rz:o.ry||0,cast:false});} // uv = metres from the edge
  function board(m,x,y,z,w,h){const o=add(new THREE.PlaneGeometry(w,h),m,x,y+h/2,z,{cast:false});o.renderOrder=3;return anim(o,q=>{q.rotation.y=Math.atan2(camera.matrixWorld.elements[12]-x,camera.matrixWorld.elements[14]-z);});} // upright plane that always faces the eye
  const flame=()=>once('flame',()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{uT:tU,uN:{value:T.wet}},vertexShader:'varying vec2 vU;varying float vS;void main(){vU=uv;vS=modelMatrix[3][0];gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:`varying vec2 vU;varying float vS;uniform sampler2D uN;uniform float uT;void main(){vec2 p=vU;float t=uT+vS;float n=texture2D(uN,vec2(p.x*0.5+vS,p.y*0.55-t*0.55)).r*0.6+texture2D(uN,vec2(p.x*1.3-vS,p.y*1.1-t*1.1)).r*0.4;p.x+=(n-0.5)*0.55*p.y+0.10*p.y*sin(t*1.7);
      float w=0.40*pow(max(1.0-p.y,0.0),0.65)*smoothstep(0.0,0.10,p.y+0.03);float a=1.0-smoothstep(w*0.25,w+0.001,abs(p.x-0.5));a*=smoothstep(0.24,0.56,n+0.38*(1.0-p.y));gl_FragColor=vec4(mix(vec3(5.5,1.1,0.12),vec3(9.0,5.2,1.6),a*(1.0-p.y))*a,a);}`}));
  const plume=(r=.05,g=.045,b=.04,a=.8)=>once('plume'+[r,g,b,a],()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uT:tU,uN:{value:T.wet},uC:{value:new THREE.Vector4(r,g,b,a)}},vertexShader:'varying vec2 vU;varying float vS;void main(){vU=uv;vS=modelMatrix[3][0];gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:`varying vec2 vU;varying float vS;uniform sampler2D uN;uniform float uT;uniform vec4 uC;void main(){vec2 p=vU;float t=uT*0.05+vS;float n=texture2D(uN,vec2(p.x*0.7+vS*0.13,p.y*0.6-t)).r*0.62+texture2D(uN,vec2(p.x*2.1,p.y*1.9-t*2.1)).r*0.38;float c=0.5+0.34*pow(p.y,1.4);p.x+=(n-0.5)*0.35*p.y;
      float w=0.05+0.24*pow(p.y,0.75);float dd=abs(p.x-c)/w;float a=smoothstep(0.0,0.42,n*1.5-0.22-dd*0.62-0.30*p.y);a*=(1.0-smoothstep(0.55,1.0,p.y))*smoothstep(0.0,0.04,p.y)*(1.0-smoothstep(0.8,1.0,dd));gl_FragColor=vec4(uC.rgb*(0.6+1.3*n)+vec3(0.9,0.3,0.05)*pow(max(1.0-p.y*9.0,0.0),2.0),a*uC.a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`}));
  const curve=(pts,n=24)=>new THREE.CatmullRomCurve3(pts.map(p=>new V3(p[0],0,p[1]))).getPoints(n).map(p=>[p.x,p.z]);
  const glow=(m,x,z,r,y=.03)=>add(new THREE.PlaneGeometry(r*2,r*2),m,x,y,z,{rx:-Math.PI/2,cast:false,ro:2}); // pool of light on the ground
  function halo(m,x,y,z,r){const s=once('hs'+m.uuid,()=>new THREE.SpriteMaterial({map:tex.glow(),color:m.color,transparent:true,opacity:m.opacity,blending:THREE.AdditiveBlending,depthWrite:false})),q=new THREE.Sprite(s);q.position.set(x,y,z);q.scale.setScalar(r);world.add(q);return q;}
  function loft(m,x,y,z,secs,o={}){ // hull along +x through rounded sections [x, width, height, centre y, squareness .4-1]
    const n=o.n||16,pos=[],uv=[],idx=[];secs.forEach(([t,w,h,cy,e=.7],i)=>{for(let k=0;k<=n;k++){const a=k/n*6.28318,c=Math.cos(a),s=Math.sin(a);pos.push(t,cy+Math.sign(s)*Math.pow(Math.abs(s),e)*h/2,Math.sign(c)*Math.pow(Math.abs(c),e)*w/2);uv.push(t/2.2,k/n*(w+h)/2.2);}
      if(i)for(let k=0;k<n;k++){const b=i*(n+1)+k,a=b-n-1;idx.push(a,a+1,b,b,a+1,b+1);}});
    for(const [i,r] of[[0,0],[secs.length-1,1]]){const q=pos.length/3,b=i*(n+1);pos.push(secs[i][0],secs[i][3],0);uv.push(0,0);for(let k=0;k<n;k++)r?idx.push(q,b+k,b+k+1):idx.push(q,b+k+1,b+k);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return add(g,m,x,y,z,{solid:true,...o});}
  function shed(m,cx,cz,len,ax,h,open=[],o={}){ // straight wall with openings [{c,w,y0,y1}] sorted by c (like wall() but with any material), in panels that can be blown out. o.brk: kind of piece, o.free: nothing rests on it; the corners and whatever is under .7 m from floor to ceiling are pillars and stay
    const th=o.th||.2,y=o.y||0,X=ax==='x',mt=o.brk||(o.surface==='concrete'||th>=.24?'wall':'sheet'),ts=o.ts||2,ps=[],put=(a0,a1,y0,y1)=>{if(a1-a0<.05||y1-y0<.05)return;const full=y1-y0>h-.05;if(full&&!o.free&&a1-a0>1.2){if(a0<.1-len/2){put(a0,a0+.4,y0,y1);a0+=.4;}if(a1>len/2-.1){put(a1-.4,a1,y0,y1);a1-=.4;}}const pil=full&&a1-a0<.7;
      for(const [a,b] of cuts(a1-a0)){const u0=a0+a+len/2,u1=a0+b+len/2,c=(u0+u1-len)/2,l=b-a,fn=()=>{add(X?cutGeo(len,h,th,u0,y0,0,u1,y1,th,ts):cutGeo(th,h,len,0,y0,X?0:u0,th,y1,u1,ts),m,X?cx+c:cx,y+(y0+y1)/2,X?cz:cz+c,{solid:true,surface:o.surface||'metal'});return col(X?cx+c:cx,y+y0,X?cz:cz+c,X?l:th,y1-y0,X?th:l);};
        if(pil)fn().fix=true;else{const p=brk(mt,fn,{pan:ax,top:!o.free});p.a=a0+a;p.b=a0+b;ps.push(p);}}};
    let a=-len/2;for(const q of open){put(a,q.c-q.w/2,0,h);put(q.c-q.w/2,q.c+q.w/2,0,q.y0||0);put(q.c-q.w/2,q.c+q.w/2,q.y1,h);a=q.c+q.w/2;}
    put(a,len/2,0,h);
    if(o.trim)for(const q of open)brk('trim',()=>{const e=th+.1,y0=q.y0||0,H=q.y1-y0;for(const s of[-1,1]){const t=q.c+s*(q.w/2+.04);box(o.trim,X?cx+t:cx,y+y0,X?cz:cz+t,X?.1:e,H,X?e:.1);}box(o.trim,X?cx+q.c:cx,y+q.y1,X?cz:cz+q.c,X?q.w+.2:e,.1,X?e:q.w+.2);if(y0)box(o.trim,X?cx+q.c:cx,y+y0-.08,X?cz:cz+q.c,X?q.w+.2:e+.12,.08,X?e+.12:q.w+.2);},
      {any:true,bases:ps.filter(p=>p.a<q.c+q.w/2+.1&&p.b>q.c-q.w/2-.1)});}
  // ---------------------------------------------------------------- signs: one atlas per map, so all of them cost one draw call
  function sign(text,x,y,z,ry,w,h,o={}){ // o: bg, fg, sub (second line), stripe (hazard border)
    const A=once('atlas'+MAP.id,()=>{const c=cnv(1024);return {c,x:0,y:0,h:0,k:{},m:new THREE.MeshStandardMaterial({map:toTex(c,true),roughness:.7,metalness:.05,alphaTest:.4,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})};});
    const key=[text,w,h,o.bg,o.fg,o.sub].join('|');let q=A.k[key];
    if(!q){const H=clamp(Math.round(h*110),40,220),W_=Math.min(1000,Math.round(H*w/h));if(A.x+W_>1024){A.x=0;A.y+=A.h+2;A.h=0;}q=A.k[key]=[A.x,A.y,W_,H];A.x+=W_+2;A.h=Math.max(A.h,H);
      const c=A.c.getContext('2d'),[X,Y]=q;c.save();c.beginPath();c.rect(X,Y,W_,H);c.clip();if(o.bg!=='clear'){c.fillStyle=o.bg||'#d8d4c8';c.fillRect(X,Y,W_,H);}
      if(o.stripe){c.fillStyle='#e0a81e';c.fillRect(X,Y,W_,H);c.fillStyle='#17181a';for(let i=-H;i<W_+H;i+=H*.3){c.beginPath();c.moveTo(X+i,Y+H);c.lineTo(X+i+H*.15,Y+H);c.lineTo(X+i+H*1.15,Y);c.lineTo(X+i+H,Y);c.fill();}if(text){c.fillStyle=o.bg||'#d8d4c8';c.fillRect(X+H*.12,Y+H*.12,W_-H*.24,H*.76);}}
      c.fillStyle=o.fg||'#1c1e20';c.textAlign='center';c.textBaseline='middle';let f=H*(o.sub?.46:.62);c.font=`900 ${f}px "Arial Narrow",Arial,sans-serif`;const mw=c.measureText(text).width;if(mw>W_*.84){f*=W_*.84/mw;c.font=`900 ${f}px "Arial Narrow",Arial,sans-serif`;}
      c.fillText(text,X+W_/2,Y+H*(o.sub?.36:.53));if(o.sub){c.font=`700 ${H*.2}px Arial,sans-serif`;c.fillText(o.sub,X+W_/2,Y+H*.75,W_*.86);}
      if(o.bg==='clear'){c.globalCompositeOperation='destination-out';for(let i=0;i<W_*H/90;i++){c.fillStyle=`rgba(0,0,0,${Math.random()*.7})`;c.fillRect(X+Math.random()*W_,Y+Math.random()*H,1+Math.random()*4,1+Math.random()*12);}}
      else for(let i=0;i<W_*H/260;i++){c.fillStyle=`rgba(${40+60*Math.random()|0},${35+30*Math.random()|0},25,${Math.random()*.16})`;c.fillRect(X+Math.random()*W_,Y+Math.random()*H,1+Math.random()*3,1+Math.random()*9);}
      c.restore();A.m.map.needsUpdate=true;}
    const g=new THREE.PlaneGeometry(w,h),u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,(q[0]+u.getX(i)*q[2])/1024,1-(q[1]+(1-u.getY(i))*q[3])/1024);
    if(o.two){const b=g.clone();add(b,A.m,x-Math.sin(ry)*.05,y,z-Math.cos(ry)*.05,{ry:ry+Math.PI,cast:false});}
    return add(g,A.m,x,y,z,{ry,cast:false});}
  // ---------------------------------------------------------------- walkways
  function rail(m,x0,z0,x1,z1,y,o={}){ // handrail: stops the player, not the bullets
    const l=Math.hypot(x1-x0,z1-z0);if(o.col!==false&&!o.one){const n=Math.max(1,Math.round(l/3.2));for(let i=0;i<n;i++)brk('trim',()=>rail(m,lerp(x0,x1,i/n),lerp(z0,z1,i/n),lerp(x0,x1,(i+1)/n),lerp(z0,z1,(i+1)/n),y,{...o,one:true}));return;}
    const n=Math.max(1,Math.round(l/1.6)),ry=-Math.atan2(z1-z0,x1-x0),cx=(x0+x1)/2,cz=(z0+z1)/2,ax=Math.abs(x1-x0)>Math.abs(z1-z0);
    for(let i=0;i<=n;i++)box(m,x0+(x1-x0)*i/n,y,z0+(z1-z0)*i/n,.05,1.05,.05,{cast:false});
    for(const h of[1.02,.55])box(m,cx,y+h,cz,l,.05,.05,{ry});if(o.kick!==false)box(m,cx,y,cz,l,.12,.02,{ry,cast:false});
    if(o.col!==false)col(cx,y,cz,ax?l:.08,1.02,ax?.08:l);}
  const deck=(...a)=>solid_(()=>deck_(...a)),stairs=(...a)=>solid_(()=>stairs_(...a)),tank=(...a)=>solid_(()=>tank_(...a)),rock=(...a)=>{let h;solid_(()=>{h=rock_(...a);});return h;};
  function deck_(x,z,w,d,y,o={}){ // raised platform with its top at y. o: rails:'nsew' sides with a handrail (n=-z,s=+z), legs, gap:[side,centre,width] openings
    const g=o.mat||mat.grate(),f=o.frame||M.frame,rm=o.rail||f;
    const m=box(g,x,y-.08,z,w,.08,d,{ts:1,solid:true});m.userData.surface='metal';col(x,y-.18,z,w,.18,d);
    for(const s of[-1,1]){box(f,x,y-.3,z+s*(d/2-.05),w,.24,.1);box(f,x+s*(w/2-.05),y-.3,z,.1,.24,d);}
    if(o.legs!==false){const nx=Math.max(1,Math.round(w/4)),nz=Math.max(1,Math.round(d/4));for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++)if(i===0||i===nx||j===0||j===nz){const px=x-w/2+.1+(w-.2)*i/nx,pz=z-d/2+.1+(d-.2)*j/nz;box(f,px,0,pz,.14,y-.3,.14,{solid:true});col(px,0,pz,.16,y-.2,.16);}}
    const R_={n:[x-w/2,z-d/2,x+w/2,z-d/2],s:[x-w/2,z+d/2,x+w/2,z+d/2],w:[x-w/2,z-d/2,x-w/2,z+d/2],e:[x+w/2,z-d/2,x+w/2,z+d/2]};
    for(const k of o.rails||''){const q=R_[k],h=k==='n'||k==='s',gs=(o.gap||[]).filter(v=>v[0]===k).sort((a,b)=>a[1]-b[1]);let a=h?q[0]:q[1];const end=h?q[2]:q[3];
      const seg=(s,e)=>{if(e-s>.3)h?rail(rm,s,q[1],e,q[1],y):rail(rm,q[0],s,q[0],e,y);};
      for(const v of gs){seg(a,v[1]-v[2]/2);a=v[1]+v[2]/2;}seg(a,end);}}
  function stairs_(x,z,dir,w,y1,o={}){ // flight that ends at (x,z) with its top at y1, climbing towards dir; steps of at most .3 m (also walked by touch and VR)
    const n=Math.ceil(y1/.29),r=y1/n,t=.31,ax=dir[1],s=dir[0]==='+'?1:-1,f=o.mat||mat.grate(),fr=o.frame||M.frame,L=n*t;
    for(let i=0;i<n;i++){const h=r*(i+1),q=(i-n+.5)*t*s,px=ax==='x'?x+q:x,pz=ax==='z'?z+q:z;
      if(o.block)box(o.block,px,0,pz,ax==='x'?t:w,h,ax==='x'?w:t,{solid:true,surface:'concrete',ts:3});else box(f,px,h-.05,pz,ax==='x'?t+.02:w,.05,ax==='x'?w:t+.02,{ts:1,solid:true});
      col(px,o.block?0:Math.max(0,h-1.2),pz,ax==='x'?t:w,o.block?h:Math.min(h,1.2),ax==='x'?w:t);}
    if(o.block)return;
    const a=Math.atan2(y1,L),len=Math.hypot(L,y1);
    for(const e of[-1,1]){const px=ax==='x'?x-s*L/2:x+e*w/2,pz=ax==='z'?z-s*L/2:z+e*w/2,rot=ax==='x'?{rz:a*s}:{rx:-a*s};
      const b=(yy,hh,th)=>box(fr,px,y1/2+yy-hh/2,pz,ax==='x'?len:th,hh,ax==='z'?len:th,rot);b(-.1,.26,.05);
      if(o.rails!==false){b(1.0,.05,.05);b(.55,.04,.04);for(let i=0;i<=3;i++){const k=i/3,qx=ax==='x'?x-s*L*(1-k):px,qz=ax==='z'?z-s*L*(1-k):pz;box(fr,qx,y1*k,qz,.05,1.02,.05,{cast:false});}
        // handrail collision: a few steps high boxes along the slope
        for(let i=0;i<4;i++){const c=(i+.5)/4,qx=ax==='x'?x-s*L*(1-c):px,qz=ax==='z'?z-s*L*(1-c):pz;col(qx,Math.max(0,y1*c-.5),qz,ax==='x'?L/4:.06,1.5,ax==='z'?L/4:.06);}}}}
  function ladder(m,x,z,ry,h,y=0){group(x,y,z,ry,()=>{for(const s of[-1,1])box(m,0,0,s*.22,.05,h,.05,{cast:false});for(let i=.3;i<h;i+=.32)box(m,0,i,0,.03,.03,.44,{cast:false});});} // decoration
  // ---------------------------------------------------------------- cover and fences
  const bagGeo=()=>{const g=new THREE.SphereGeometry(1,7,4),p=g.attributes.position;for(let i=0;i<p.count;i++){const f=v=>Math.sign(v)*Math.pow(Math.abs(v),.55);p.setXYZ(i,f(p.getX(i))*.33,f(p.getY(i))*.115,f(p.getZ(i))*.2);}g.computeVertexNormals();return g;};
  const wrap=(mt,f,o)=>(...a)=>{brk(mt,()=>f(...a),o);}; // the whole object is one piece
  const bags=wrap('bags',(m,x,z,len,ax,rows=4,o={})=>{ // sandbag wall
    const c=ax==='x';for(let r=0;r<rows;r++)for(let i=0,n=Math.round(len/.6);i<n+(r%2);i++){const t=clamp((i+.5-(r%2)/2)*len/n-len/2,-len/2+.15,len/2-.15);
      add(bagGeo(),m,c?x+t:x+(R()-.5)*.05,(o.y||0)+r*.205+.11,c?z+(R()-.5)*.05:z+t,{ry:(c?0:Math.PI/2)+(R()-.5)*.16,cast:false});}
    const h=rows*.205;const y=o.y||0;box(m,x,y,z,c?len-.1:.24,h-.06,c?.24:len-.1);sol(x,y,z,c?len:.3,h,c?.3:len,'wood');col(x,y,z,c?len:.4,h,c?.4:len);if(!y)contact(x,z,c?len:.5,c?.5:len);});
  function fence(x0,z0,x1,z1,h=2.8,o={}){ // chain link with barbed wire, a piece per bay; o.col=false: only seen
    const L=Math.hypot(x1-x0,z1-z0),n=o.col===false?1:Math.max(1,Math.round(L/3)),ry=-Math.atan2(z1-z0,x1-x0),m=o.mat||M.steel,nx=-Math.sin(ry),nz=-Math.cos(ry),h2=h+.05;
    const post=(px,pz)=>{add(cylGeo(.045,h+.1,{seg:6}),m,px,h/2+.05,pz);if(o.barb!==false)line(m,[px,h2,pz],[px+nx*.35,h+.5,pz+nz*.35],.025,{cast:false});};
    const bay=i=>{const l=L/n,t=(i+.5)/n,cx=lerp(x0,x1,t),cz=lerp(z0,z1,t),g=new THREE.PlaneGeometry(l,h);uvMul(g,l/.42,h/.42);add(g,mat.chain(),cx,h/2+.05,cz,{ry,cast:false});
      box(m,cx,h,cz,l,.05,.05,{ry,cast:false});if(o.barb!==false)for(const k of[.3,.65,1])box(m,cx+nx*.35*k,h2+.45*k,cz+nz*.35*k,l,.018,.018,{ry,cast:false});
      if(o.col===false){for(let k=0,q=Math.max(1,Math.round(L/3));k<=q;k++)post(lerp(x0,x1,k/q),lerp(z0,z1,k/q));return;}
      post(lerp(x0,x1,i/n),lerp(z0,z1,i/n));if(i===n-1)post(x1,z1);Math.abs(x1-x0)>Math.abs(z1-z0)?col(cx,0,cz,l,h+.6,.12):col(cx,0,cz,.12,h+.6,l);};
    for(let i=0;i<n;i++)o.col===false?bay(i):brk('fence',()=>bay(i));}
  function reserve(fn,more=[]){ // runs the random scattering keeping the named places free, and more=[[x,z,half side],...] (doors, stairs)
    const tmp=[];for(const k in MAP.pts){const p=MAP.pts[k],r={A:5,B:5,C:5,boss:9.2,extract:4}[k]||2.5;tmp.push(col(p[0],0,p[1],r*2,1,r*2));}
    for(const q of more)tmp.push(col(q[0],0,q[1],q[2]*2,1,q[2]*2));
    fn();for(const c of tmp)colliders.splice(colliders.indexOf(c),1);}
  function limits(h=7){const A=MAP.b;solid_(()=>{for(const s of[-1,1]){col(0,0,s*(A+.5),2*A+2,h,1);col(s*(A+.5),0,0,1,h,2*A);}});} // invisible walls on the border: every map must close its square
  // ---------------------------------------------------------------- pipes and tanks
  function pipe(m,a,b,r,o={}){ // straight pipe along an axis, with flanges; o.col: also blocks people
    const D=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...D),q=line(m,a,b,r,{seg:o.seg||10,solid:o.solid!==false});
    if(o.fl!==0)for(let i=0,n=Math.max(1,Math.round(l/(o.fl||5)));i<=n;i++){const t=i/n,p=[0,1,2].map(k=>a[k]+D[k]*t),d=[0,1,2].map(k=>D[k]/l*.05);line(o.fm||m,p.map((v,k)=>v-d[k]),p.map((v,k)=>v+d[k]),r*1.28,{seg:o.seg||10,open:false,cast:false});}
    if(o.col)col((a[0]+b[0])/2,Math.min(a[1],b[1])-(D[1]?0:r),(a[2]+b[2])/2,Math.abs(D[0])||2*r,D[1]?l:2*r,Math.abs(D[2])||2*r);return q;}
  const elbow=(m,x,y,z,r)=>add(new THREE.SphereGeometry(r*1.06,10,7),m,x,y,z);
  function valve(m,x,y,z,r=.22,ry=0){add(new THREE.TorusGeometry(r,.025,5,16),m,x,y,z,{ry,cast:false});box(m,x,y-.02,z,r*2,.03,.03,{ry,cast:false});}
  function tank_(m,x,z,r,h,o={}){ // upright tank with a domed roof, ring beams and a railing
    add(cylGeo(r,h,{seg:o.seg||28,ts:o.ts||3,open:true}),m,x,h/2,z,{solid:true});add(new THREE.SphereGeometry(r*1.6,o.seg||28,4,0,6.2832,0,Math.asin(1/1.6)),m,x,h-r*1.6*Math.cos(Math.asin(1/1.6)),z);
    for(let i=0,n=Math.round(h/2.5);i<=n;i++)add(new THREE.TorusGeometry(r+.02,.045,5,o.seg||28),o.ring||M.frame,x,h*i/n,z,{rx:Math.PI/2,cast:false});
    round(x,z,r,h);contact(x,z,r*1.9,r*1.9);}
  const drum=wrap('metal',(m,x,z,ax,r,l,y,o={})=>{ // horizontal tank on saddles, centre at height y
    const g=cylGeo(r,l,{seg:20,ts:2.5,open:true});g.rotateZ(Math.PI/2);add(g,m,x,y,z,{ry:ax==='x'?0:Math.PI/2,solid:true});
    for(const s of[-1,1]){const e=new THREE.SphereGeometry(r,20,6,0,6.2832,0,Math.PI/2);e.scale(1,.4,1);e.rotateZ(-s*Math.PI/2);add(e,m,x+(ax==='x'?s*l/2:0),y,z+(ax==='x'?0:-s*l/2),{ry:ax==='x'?0:Math.PI/2});
      const f=s*l*.3;box(o.leg||M.concrete,x+(ax==='x'?f:0),0,z+(ax==='x'?0:f),ax==='x'?.4:r*1.7,y-r*.55,ax==='x'?r*1.7:.4,{solid:true,surface:'concrete'});add(new THREE.TorusGeometry(r+.02,.05,5,20),M.frame,x+(ax==='x'?f:0),y,z+(ax==='x'?0:f),{ry:ax==='x'?Math.PI/2:0,cast:false});}
    const L=l+r*.6;col(x,0,z,ax==='x'?L:r*1.8,y+r*.85,ax==='x'?r*1.8:L);contact(x,z,ax==='x'?L:r*2,ax==='x'?r*2:L);});
  // ---------------------------------------------------------------- vehicles (front = +x of the group). They stand still; blocks at any angle through obb()
  const monitor=(x,y,z,ry,w=.8,h=.5)=>group(x,y,z,ry,()=>{box(M.frame,0,.06,0,w,h,.06,{cast:false});add(new THREE.PlaneGeometry(w-.06,h-.06),mat.screen(),0,.06+h/2,.035,{cast:false});box(M.frame,0,0,-.02,.1,.08,.06,{cast:false});}); // front = +z
  function wheel(x,z,r=.5,w=.34,m=mat.rubber()){add(cylGeo(r,w,{seg:16}),m,x,r,z,{rx:Math.PI/2});for(const s of[-1,1])add(cylGeo(r*.55,.03,{seg:10}),M.steel,x,r,z+s*(w/2+.005),{rx:Math.PI/2,cast:false});}
  const truck=wrap('car',(x,z,ry,o={})=>{ // o: col (cab), load: 'box' 'tank' 'flat' 'tarp' or null, lcol, wreck
    const p=o.wreck?mat.metal(0x2a2320,.3,1):mat.paint(o.col||0x9b3b22),L=o.load===null?0:o.len||6.4,f=M.frame,g=mat.glass(),b=o.wreck?f:g;
    group(x,0,z,ry,()=>{const c=L/2; // cab ahead of the load
      box(f,-.6,.62,0,L+3.2,.24,.9);
      box(p,c+1.25,.75,0,1.9,1.25,2.35,{c:.12,solid:true});box(p,c+.95,1.9,0,1.35,1.05,2.2,{c:.18,solid:true});
      box(b,c+1.62,2.02,0,.08,.66,1.9,{rz:-.12,cast:false});for(const s of[-1,1]){box(b,c+1.0,2.05,s*1.09,.85,.6,.05,{cast:false});box(f,c+1.75,1.75,s*1.28,.08,.5,.22,{cast:false});}
      box(f,c+2.2,.5,0,.2,.45,2.4,{c:.05});box(f,c+2.17,1.1,0,.08,.5,1.3,{cast:false});if(!o.wreck)for(const s of[-1,1])box(M.medBox,c+2.21,1.05,s*.92,.06,.22,.34,{cast:false});
      cyl(M.steel,c+.12,.9,.95,.07,2.4,{seg:8});
      for(const s of[-1,1]){if(!(o.wreck&&s>0))wheel(c+1.35,s*1.0);for(const q of L?[-c+.7,-c+1.85]:[-c-.9])wheel(q,s*.98,.5,.5);box(f,c+1.35,1.0,s*1.05,1.3,.08,.42,{cast:false});}
      if(!L)return;
      if(o.load==='tank'){const m=mat.paint(o.lcol||0xb9bcc0,{metalness:.5}),q=cylGeo(1.05,L-.3,{seg:20,ts:2.4,open:true});q.rotateZ(Math.PI/2);add(q,m,-.35,1.95,0,{solid:true});for(const s of[-1,1]){const e=new THREE.SphereGeometry(1.05,18,6,0,6.2832,0,Math.PI/2);e.scale(1,.3,1);e.rotateZ(-s*Math.PI/2);add(e,m,-.35+s*(L-.3)/2,1.95,0);}
        for(const q2 of[-1.6,0,1.6])cyl(f,q2-.35,2.95,0,.3,.14,{seg:12});box(f,-.35,2.96,.5,L-1,.05,.4);}
      else if(o.load==='box'){box(mat.corr(o.lcol||0xd8dade),-.35,.95,0,L-.2,2.4,2.4,{ts:2.4,solid:true});for(const s of[-1,1])box(f,-.35,.95,s*1.2,L-.1,.12,.06);}
      else{box(M.wood,-.35,.88,0,L-.2,.12,2.4,{solid:true,surface:'wood'});for(const s of[-1,1])box(p,-.35,1,s*1.18,L-.2,.42,.06,{solid:true});box(p,-L/2-.2,1,0,.06,.42,2.35);
        if(o.load==='tarp'){const q=new THREE.CylinderGeometry(1.22,1.22,L-.4,12,1,true,-Math.PI/2,Math.PI);q.rotateZ(Math.PI/2);q.rotateX(0);uvMul(q,2,3);const t=add(q,mat.plain(o.lcol||0x4d5236,.95,{side:THREE.DoubleSide}),-.35,1.4,0,{solid:true,surface:'wood'});t.scale.y=1.15;}}
    });
    const c=Math.cos(ry),s=Math.sin(ry),cx=L/2+1.2;obb(x+cx*c,z-cx*s,ry,2.2,2.3,2.8);if(L)obb(x-.35*c,z+.35*s,ry,L-.1,2.35,o.load==='flat'?1.42:3.1);
    if(Math.abs(Math.sin(2*ry))<.05)contact(x+.5*c,z-.5*s,Math.abs(c)>.5?L+3:2.4,Math.abs(c)>.5?2.4:L+3);});
  const jeep=wrap('car',(x,z,ry,o={})=>{const p=o.wreck?mat.metal(0x2a2320,.3,1):mat.paint(o.col||0x59603f),f=M.frame,g=mat.glass();
    group(x,0,z,ry,()=>{box(p,0,.5,0,4.1,.62,1.8,{c:.1,solid:true});box(p,-.55,1.1,0,2.4,.72,1.66,{c:.16,solid:true});box(f,2.05,.42,0,.16,.36,1.8,{c:.04});box(f,-2.07,.42,0,.14,.3,1.75);
      box(o.wreck?f:g,.68,1.2,0,.06,.5,1.45,{rz:-.3,cast:false});for(const s of[-1,1]){box(o.wreck?f:g,-.5,1.24,s*.82,2,.4,.05,{cast:false});for(const q of[-1.28,1.3]){if(o.wreck&&s*q<0)continue;wheel(q,s*.86,.42,.28);}for(const q of[-1.28,1.3])box(f,q,.88,s*.9,.98,.07,.2,{cast:false});if(!o.wreck)box(M.medBox,2.06,.8,s*.65,.05,.17,.24,{cast:false});}
      if(!o.wreck){box(f,-.6,1.84,0,1.7,.06,1.3);add(cylGeo(.4,.24,{seg:14}),mat.rubber(),-2.2,1.05,0,{rz:Math.PI/2});}});
    obb(x,z,ry,4.2,1.9,1.75);if(Math.abs(Math.sin(2*ry))<.05)contact(x,z,Math.abs(Math.cos(ry))>.5?4.1:1.9,Math.abs(Math.cos(ry))>.5?1.9:4.1);});
  const forklift=wrap('car',(x,z,ry,hex=0xd19a1c)=>{const p=mat.paint(hex),f=M.frame;group(x,0,z,ry,()=>{box(p,-.3,.3,0,1.7,.75,1.1,{c:.08,solid:true});box(p,-1.0,1.0,0,.45,.35,1.05,{c:.06});for(const s of[-1,1]){box(f,.45,1,s*.48,.06,1.15,.06);box(f,-.75,1,s*.48,.06,1.15,.06);box(f,.72,.1,s*.35,.1,2.3,.1);box(f,1.25,.12,s*.28,1,.05,.12);wheel(.35,s*.5,.3,.2);wheel(-.85,s*.5,.26,.2);}
      box(f,-.15,2.12,0,1.35,.06,1.1);box(mat.plain(0x1b1c1f,.8),-.35,1.05,0,.45,.5,.5,{c:.06});});obb(x,z,ry,2.2,1.2,2.1);});
  // ---------------------------------------------------------------- small things
  function pallet(x,z,ry=0,y=0){group(x,y,z,ry,()=>{for(const s of[-.5,0,.5])box(M.wood,0,0,s*.9,1.2,.1,.1,{cast:false});for(let i=0;i<6;i++)box(M.wood,-.5+i*.2,.1,0,.14,.03,1);});}
  const sacks=wrap('bags',(m,x,z,ry=0,rows=4)=>{pallet(x,z,ry);group(x,.13,z,ry,()=>{for(let r=0;r<rows;r++)for(let i=0;i<2;i++)for(let j=0;j<3;j++){const g=bagGeo();g.scale(.9,.9,.95);add(g,m,(i-.5)*.56,.1+r*.19,(j-1)*.36,{cast:false});}box(m,0,0,0,.9,rows*.19-.05,.9);});col(x,0,z,1.15,.13+rows*.19,1.15);contact(x,z,1,1);sol(x,0,z,.95,.13+rows*.19,.95,'wood');}); // pallet of sacks: low cover
  const tyres=wrap('bags',(x,z,n=4)=>{for(let i=0;i<n;i++)add(new THREE.TorusGeometry(.33,.13,7,14),mat.rubber(),x+(R()-.5)*.08,.13+i*.25,z+(R()-.5)*.08,{rx:Math.PI/2});col(x,0,z,.85,n*.25,.85);sol(x,0,z,.7,n*.25,.7,'wood');contact(x,z,.7,.7);});
  function weeds(m,x,z,s=1){const pos=[];for(let i=0,n=14+(R()*9|0);i<n;i++){const a=R()*6.283,l=(.10+R()*.30)*s,b=(.04+R()*.17)*s,c=Math.cos(a),q=Math.sin(a),w=.010+.010*s,ox=(R()-.5)*.34*s,oz=(R()-.5)*.34*s;pos.push(ox-q*w,0,oz+c*w,ox+q*w,0,oz-c*w,ox+c*b,l,oz+q*b);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(pos.map((v,i)=>i%3===1?1:0),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));add(g,m,x,0,z,{cast:false,raw:true});}
  const spool=wrap('wood',(x,z,r=.75,w=.8)=>{for(const s of[-1,1])add(cylGeo(r,.07,{seg:18,ts:1}),M.wood,x+s*w/2,r,z,{rz:Math.PI/2});add(cylGeo(r*.55,w,{seg:12}),mat.rubber(),x,r,z,{rz:Math.PI/2});sol(x,0,z,w,r*1.8,r*1.5,'wood');col(x,0,z,w+.08,r*2-.05,r*1.5);contact(x,z,w,r*1.4);}); // cable drum
  function rails(x0,z0,x1,z1){const X=z0===z1,l=X?x1-x0:z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2;for(const s of[-.72,.72]){box(M.steel,X?cx:cx+s,.0,X?cz+s:cz,X?l:.07,.13,X?.07:l,{cast:false});box(M.frame,X?cx:cx+s,.0,X?cz+s:cz,X?l:.16,.03,X?.16:l,{cast:false});}
    for(let t=.4;t<l;t+=.75)box(M.wood,X?x0+t:cx,-.06,X?cz:z0+t,X?.24:2.5,.1,X?2.5:.24,{cast:false});} // railway track, flat enough to walk on
  function wagon(x,z,ax,o={}){ // o.open: boxcar with both doors open (floor at 1.12 m), otherwise a flat wagon
    const p=mat.paint(o.col||0x7a3320),f=M.frame,L=11,X=ax==='x',C=(lx,y,lz,w,h,d)=>X?col(x+lx,y,z+lz,w,h,d):col(x+lz,y,z-lx,d,h,w);
    const pn=[]; // the side panels: they can be blown out, the frame and the floor carry whoever walks on them
    group(x,0,z,X?0:Math.PI/2,()=>{box(f,0,.78,0,L,.26,2.5,{solid:true});box(M.wood,0,1.04,0,L,.08,2.7,{solid:true,surface:'wood'});for(const q of[-3.6,3.6]){box(f,q,.4,0,2.6,.34,1.7);for(const e of[-.85,.85])for(const s of[-1,1])add(cylGeo(.44,.12,{seg:16}),f,q+e,.52,s*.72,{rx:Math.PI/2});}for(const s of[-1,1]){box(f,s*(L/2+.3),.82,0,.6,.16,.2);for(const e of[-.8,.8])add(cylGeo(.2,.08,{seg:10}),f,s*(L/2+.5),.92,e,{rz:Math.PI/2});}
      if(!o.open){for(let i=0;i<6;i++)for(const s of[-1,1])box(f,-L/2+.6+i*2,1.12,s*1.3,.1,.9,.08);return;}
      const h=2.5,y=1.12,sd=(L-3)/2;for(const s of[-1,1]){for(const e of[-1,1])for(const k of[0,1]){const q=[box(p,e*(1.5+sd*(k+.5)/2),y,s*1.32,sd/2,h,.1,{ts:2,solid:true})];for(let i=0;i<2;i++)q.push(box(p,e*(1.7+(i+k*2)*1.2),y,s*1.4,.1,h,.08,{cast:false}));pn.push(q);}pn.push([box(p,s*(L/2-.05),y,0,.1,h,2.6,{ts:2,solid:true})]);box(p,2.6,y+.05,s*1.48,2.8,h-.15,.07,{ts:2,solid:true});box(f,1,y+h-.08,s*1.5,6,.1,.08);}
      const g=new THREE.CylinderGeometry(1.75,1.75,L+.2,10,1,true,-.88,1.76);g.rotateZ(Math.PI/2);g.rotateX(-Math.PI/2);uvMul(g,2,4);add(g,mat.corr(0x8c8f90,1),0,y+h-1.12,0,{solid:true});for(const s of[-1,1])add(new THREE.CircleGeometry(1.74,10,Math.PI/2-.88,1.76),p,s*(L/2-.03),y+h-1.12,0,{ry:s*Math.PI/2});});
    C(0,0,0,L+.6,1.12,2.7).fix=true;if(o.open){const sd=(L-3)/2,pl=(c,pan)=>piece('sheet',pn.shift(),[c],{pan,top:true}),a=X?'x':'z',b=X?'z':'x';for(const s of[-1,1]){for(const e of[-1,1])for(const k of[0,1])pl(C(e*(1.5+sd*(k+.5)/2),1.12,s*1.32,sd/2,2.5,.14),a);pl(C(s*(L/2-.05),1.12,0,.14,2.5,2.6),b);}C(0,3.6,0,L,.3,2.7).fix=true;}
    contact(x,z,X?L:2.6,X?2.6:L);}
  function rock_(m,x,z,s,o={}){const g=s<.3?new THREE.SphereGeometry(1,6,4):new THREE.SphereGeometry(1,11,8),p=g.attributes.position,k=(R()*9e3)|0,sy=o.sy||.85;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),q=.5+.95*vnoise(X*1.6+9+Y*.7,Y*1.9+Z*1.3+9,64,64,k)+.18*vnoise(X*5+20,Z*5+Y*3+20,256,256,k+3);p.setXYZ(i,X*q*s,Y*q*s*sy,Z*q*s);}uvMul(g,s*3,s*1.6);g.computeVertexNormals();
    const h=add(g,m,x,s*sy*(o.sink??.4),z,{ry:R()*6.28,solid:s>.3,surface:'concrete',cast:s>.3});if(o.col!==false&&s>.45){const t=s*.95;col(x,0,z,t*1.7,s*sy*(.75+(o.sink??.4)),t*1.1);col(x,0,z,t*1.1,s*sy*(.75+(o.sink??.4)),t*1.7);}return h;}
  function mast(m,x,z,h,w=1.2,y=0){ // lattice tower
    const c=[[-1,-1],[1,-1],[1,1],[-1,1]],n=Math.round(h/(w*1.6)),k=t=>w/2*(1-.45*t);
    for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n;for(let j=0;j<4;j++){const p=c[j],q=c[(j+1)%4];line(m,[x+p[0]*k(a),y+h*a,z+p[1]*k(a)],[x+p[0]*k(b),y+h*b,z+p[1]*k(b)],.05,{sq:true});line(m,[x+p[0]*k(a),y+h*a,z+p[1]*k(a)],[x+q[0]*k(b),y+h*b,z+q[1]*k(b)],.025,{sq:true,cast:false});line(m,[x+p[0]*k(b),y+h*b,z+p[1]*k(b)],[x+q[0]*k(b),y+h*b,z+q[1]*k(b)],.025,{sq:true,cast:false});}}}
  const lamp=wrap('trim',(x,z,h,ry,m,o={})=>{ // street light: thin post, arm towards ry
    const f=o.post||M.frame,dx=Math.cos(ry),dz=-Math.sin(ry);cyl(f,x,0,z,.09,h,{r2:.06,seg:8});cyl(f,x,0,z,.16,.5,{seg:8});line(f,[x,h-.1,z],[x+dx*1.5,h+.15,z+dz*1.5],.04);box(f,x+dx*1.6,h+.1,z+dz*1.6,.7,.1,.28,{ry});box(m,x+dx*1.6,h+.07,z+dz*1.6,.6,.035,.22,{ry,cast:false});
    col(x,0,z,.24,h,.24);if(o.pool)glow(o.pool,x+dx*2,z+dz*2,o.r||6);if(o.halo)halo(o.halo,x+dx*1.6,h+.02,z+dz*1.6,2.4);});
  return {once,brk,wrap,fix:solid_,add,box,sol,cyl,cylGeo,rbox,uvMul,col,obb,round,group,anim,line,cable,tex,mat,dress,ground,terrain,ridged,heap,cap,capAll,brand,tint,slab,slabMat,board,flame,plume,loft,shed,monitor,ribbon,curve,glow,halo,sign,rail,deck,stairs,ladder,bagGeo,bags,fence,limits,reserve,pipe,elbow,valve,tank,drum,wheel,truck,jeep,forklift,pallet,sacks,tyres,weeds,spool,rails,wagon,rock,mast,lamp};
})();
// height of the floor one can stand on at ground level: roofs, bridges and catwalks above do not count (groundAt would answer with the roof)
function floorAt(x,z){let g=0;for(const c of colNear(x,z))if(c.min.y<1.6&&x>c.min.x&&x<c.max.x&&z>c.min.z&&z<c.max.z&&c.max.y>g)g=c.max.y;return g;}
// Barrels disappear one by one and come back as new meshes: they are drawn here as one mesh per material, whose triangles are collapsed or restored.
// The original meshes stay, invisible, for raycasts.
function batchDynamic(){
  const G=new Map(),all=[];for(const sp of barrelSpecs)if(sp.cur)sp.cur.mesh.traverse(m=>{const id=m.material.uuid,e=[m,()=>sp.alive];(G.get(id)||G.set(id,[]).get(id)).push(e);if(plainShadow(m))all.push(e);});
  if(all.length)shadowMesh(all.map(e=>e[0]),all.map(e=>e[1]));
  for(const l of G.values()){
    const n=mergeMeshes(l.map(e=>e[0])),P=n.geometry.attributes.position,src=P.array.slice();let o=0;
    const parts=l.map(([m,on])=>{const g=m.geometry,c=(g.index?g.index.count:g.attributes.position.count)*3,q={o,c,on,s:true};o+=c;return q;});
    for(const e of l)e[0].visible=false;
    n.castShadow=false;n.frustumCulled=false;n.userData.keep=true;world.add(n);
    n.onBeforeRender=()=>{let ch=false;for(const q of parts){const s=!!q.on();if(s===q.s)continue;q.s=s;ch=true;if(s)P.array.set(src.subarray(q.o,q.o+q.c),q.o);else P.array.fill(0,q.o,q.o+q.c);}if(ch)P.needsUpdate=true;
      for(const b of barrels)b.mesh.visible=false;}; // barrels that come back are new meshes
  }
}
