/* ================================================================== OBJECTIVE PROPS: rings on the ground, console, charges, cases... */
// Everything here is drawn from game.ob (r, o) on every client: guests and late joiners see the same things without extra messages.
const pMat={}; // materials of the props, made on first use
const PM=(k)=>pMat[k]||(pMat[k]=({
  cyan:()=>new THREE.MeshBasicMaterial({color:new THREE.Color(.5,3.2,4.4)}),orange:()=>new THREE.MeshBasicMaterial({color:new THREE.Color(4.6,2.1,.5)}),red:()=>new THREE.MeshBasicMaterial({color:new THREE.Color(5,.35,.22)}),green:()=>new THREE.MeshBasicMaterial({color:new THREE.Color(.6,4.4,1.1)}),
  off:()=>new THREE.MeshStandardMaterial({color:0x1b1d20,roughness:.6}),
  shell:()=>std(T.metal,{color:0x39424a,metalness:.45,roughness:.75}),olive:()=>std(T.metal,{color:0x4c5236,metalness:.25,roughness:.85}),
  hazard:()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#d8a21e';x.fillRect(0,0,64,64);x.fillStyle='#17181a';for(let i=-64;i<128;i+=32){x.beginPath();x.moveTo(i,64);x.lineTo(i+16,64);x.lineTo(i+80,0);x.lineTo(i+64,0);x.fill();}return new THREE.MeshStandardMaterial({map:toTex(c,true),roughness:.8,metalness:.1});},
  tnt:()=>new THREE.MeshStandardMaterial({color:0xb23a22,roughness:.7}),
  laser:()=>new THREE.MeshBasicMaterial({color:new THREE.Color(3.4,.25,.18),transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false}),
  beamC:()=>new THREE.MeshBasicMaterial({color:new THREE.Color(.2,1.1,1.4),vertexColors:true,transparent:true,opacity:.07,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),
})[k]());
const fadeUp=g=>{const p=g.attributes.position,c=new Float32Array(p.count*3);g.computeBoundingBox();const {min,max}=g.boundingBox;for(let i=0;i<p.count;i++){const k=1-(p.getY(i)-min.y)/(max.y-min.y);c[i*3]=c[i*3+1]=c[i*3+2]=k*k*k;}g.setAttribute('color',new THREE.BufferAttribute(c,3));return g;}; // bright at the foot, gone at the top
const pGeo={}; // merged parts, cached by name: a prop is a handful of draw calls
function parts(name,list){ // list: [material, geometry, x,y,z, rx,ry,rz]
  let g=pGeo[name];if(!g){g=pGeo[name]={};const by={};for(const [m,geo,x=0,y=0,z=0,rx=0,ry=0,rz=0] of list()){const q=(geo.index?geo.toNonIndexed():geo).applyMatrix4(new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new V3(1,1,1)));(by[m]||(by[m]=[])).push(q);}
    for(const m in by)g[m]=mergeGeometries(by[m]);}
  const o=new THREE.Group();for(const m in g){const h=new THREE.Mesh(g[m],M[m]||PM(m));h.castShadow=!!(M[m]?M[m].isMeshStandardMaterial:PM(m).isMeshStandardMaterial);h.receiveShadow=h.castShadow;h.name=m;o.add(h);}return o;
}
// ---- ring: a disc drawn by a small shader (edge, progress arc, slow sweep) and a low curtain of light
const RCOL=[[.92,.94,.95],[.3,.72,1.25],[1.3,.32,.24],[1.35,.95,.2],[1.6,.3,.12]]; // neutral, ours, theirs, contested, danger
const ringVS='varying vec2 vP;varying float vH;uniform float uCur;void main(){vP=position.xz;vH=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
const ringFS=`varying vec2 vP;varying float vH;uniform vec3 uC;uniform float uPr,uT,uR,uSt,uCur;
void main(){float d=length(vP),m=(1.0-d)*uR,a=0.0,an=fract(atan(vP.x,-vP.y)/6.28318+1.0); // m: metres inside the edge
 if(uCur>0.5){a=pow(max(0.0,1.0-vH),2.6)*(0.26+0.06*sin(uT*2.0+an*50.0));if(uPr>0.0&&an<uPr)a*=1.8;}
 else{float aa=fwidth(m)+0.004;a+=smoothstep(0.0,aa,m)*(1.0-smoothstep(0.09,0.09+aa,m));
  float band=smoothstep(0.22,0.22+aa,m)*(1.0-smoothstep(0.50,0.50+aa,m)),n=floor(uR*12.0),t=abs(fract(an*n)-0.5)*2.0;a+=band*step(t,0.72)*(an<uPr?0.95:0.16);
  a+=smoothstep(1.4,0.0,m)*step(0.0,m)*0.16;
  if(uSt>0.5&&uSt<3.5){float s=fract(uT*0.3)*uR;s=uSt>1.5&&uSt<2.5?uR-s:s;a+=smoothstep(0.55,0.0,abs(m-s))*0.13*step(0.0,m);}
  if(uSt>3.5)a=max(a,(0.17+0.15*sin(uT*14.0)+0.12*step(fract((vP.x+vP.y)*uR*0.6),0.4))*step(0.0,m));}
 if(a<0.004)discard;gl_FragColor=vec4(uC*1.5,min(a,1.0));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
let ringGeo=null,curtGeo=null;
function mkRing(){
  if(!ringGeo){ringGeo=new THREE.PlaneGeometry(2.04,2.04);ringGeo.rotateX(-Math.PI/2);curtGeo=new THREE.CylinderGeometry(1,1,1,56,1,true);curtGeo.translate(0,.5,0);}
  const g=new THREE.Group(),u={uC:{value:new THREE.Color()},uPr:{value:0},uT:{value:0},uR:{value:5},uSt:{value:0}};
  g.ms=[ringGeo,curtGeo].map((q,i)=>{const m=new THREE.ShaderMaterial({uniforms:Object.assign({uCur:{value:i}},u),vertexShader:ringVS,fragmentShader:ringFS,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:!i,polygonOffsetFactor:-5,polygonOffsetUnits:-5});const h=new THREE.Mesh(q,m);h.renderOrder=3+i;g.add(h);return m;});
  g.children[0].position.y=.035;g.u=u;g.pr=0;return g;
}
// ---- the props. make(): group; upd(g,st,v,dt,e): optional; box: [w,h,d] solid
const rackParts=()=>{const l=[];
  l.push(['frame',B(2,.14,1.2),0,.07,0]);for(const s of[-1,1])for(const z of[-1,1])l.push(['frame',B(.1,1.35,.1),s*.92,.74,z*.52]);l.push(['frame',B(2,.08,1.2),0,1.4,0]);
  for(const y of[.34,.74,1.12])for(const x of[-.6,-.2,.2,.6])l.push(['olive',CYZ(.155,1.02,14),x,y,0],['steel',CYZ(.11,.08,14),x,y,.55],['steel',CYZ(.06,.12,10),x,y,.6]);
  for(const y of[.54,.94])l.push(['frame',B(1.9,.05,1.05),0,y,0]);l.push(['hazard',B(2.02,.16,.03),0,1.4,.61],['hazard',B(2.02,.16,.03),0,1.4,-.61],['hazard',B(2.02,.1,.03),0,.07,.61]);return l;};
const consParts=()=>{const l=[['frame',B(1.5,.12,.85),0,.06,0],['shell',B(1.36,.78,.62),0,.5,-.04],['frame',B(1.4,.05,.7),0,.9,-.02],['shell',B(1.3,.1,.42),0,.98,.12,.32],['off',B(1.12,.02,.3),0,1.05,.13,.32],
    ['shell',B(1.3,.78,.09),0,1.5,-.26,-.12],['frame',B(.14,.4,.12),0,1.1,-.26],['frame',B(.5,1.5,.4),.98,.75,-.1],['hazard',B(1.38,.09,.02),0,.17,.28],['steel',CYY(.012,.9,6),1.12,1.95,-.2],['steel',CYY(.012,.6,6),.86,1.8,-.2]];
  for(let i=0;i<6;i++)l.push(['off',B(.4,.05,.02),.98,.3+i*.17,.11],[i%3?'cyan':'orange',B(.03,.025,.02),.84+.05*(i%3),.38+i*.17,.112]);
  for(let i=0;i<9;i++)l.push([i%4===1?'orange':'cyan',B(.05,.012,.03),-.46+i*.115,1.075-(i%2)*.03,.1+(i%2)*.09,.32]);
  for(const s of[-1,1])l.push(['frame',CYZ(.03,.9,8),s*.3,.05,-.75],['frame',B(.2,.5,.03),s*.38,.5,.285]);return l;};
const screenCv=()=>{const c=document.createElement('canvas');c.width=256;c.height=144;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return {c,t};};
function drawScreen(g,st,v){ // the terminal's screen: waiting, copying, done
  const x=g.sc.c.getContext('2d'),col=st===2?'#5dff9a':st===1?'#ffb866':'#5fe0ff';x.fillStyle='#04121a';x.fillRect(0,0,256,144);x.fillStyle='rgba(95,224,255,.07)';for(let y=0;y<144;y+=4)x.fillRect(0,y,256,1);
  x.fillStyle=col;x.font='bold 17px monospace';x.fillText('ORACOLO // NODO',12,24);x.fillRect(12,32,232,2);x.font='12px monospace';x.globalAlpha=.75;
  for(let i=0;i<4;i++){const r=mulberry(i+1+((v*24)|0)*7);let s='';for(let k=0;k<26;k++)s+='0123456789ABCDEF'[(r()*16)|0]+(k%4===3?' ':'');x.fillText(s,12,52+i*14);}x.globalAlpha=1;
  x.strokeStyle=col;x.lineWidth=2;x.strokeRect(12,108,170,18);x.fillRect(15,111,164*clamp(v,0,1),12);x.font='bold 18px monospace';x.fillText(st===2?'OK':Math.round(v*100)+'%',192,124);g.sc.t.needsUpdate=true;}
const PK={
  con:{box:[1.9,1.5,.9],make(){const g=parts('con',consParts);g.sc=screenCv();const m=new THREE.Mesh(new THREE.PlaneGeometry(1.18,.66),new THREE.MeshBasicMaterial({map:g.sc.t,color:new THREE.Color(1.7,1.7,1.7)}));m.position.set(0,1.507,-.21);m.rotation.x=-.12;g.add(m);g.own=[m.geometry,m.material,g.sc.t];g.k='';return g;},
    upd(g,st,v){const k=st+'|'+Math.round(v*40);if(k!==g.k){g.k=k;drawScreen(g,st,v);}}},
  charge:{box:[2,1.4,1.2],make(){const g=parts('rack',rackParts),c=parts('chg',()=>{const l=[['shell',B(.62,.4,.1),0,0,0],['steel',B(.66,.03,.14),0,.17,.02],['steel',B(.66,.03,.14),0,-.17,.02],['off',B(.2,.12,.05),.17,.03,.12]];for(let i=0;i<3;i++)l.push(['tnt',CYY(.062,.3,14),-.23+i*.13,0,.09],['off',CYY(.064,.03,14),-.23+i*.13,.06,.09]);l.push(['orange',B(.012,.012,.02),.1,-.09,.12],['orange',B(.05,.012,.02),.2,-.09,.12]);return l;});
      c.position.set(0,.8,.7);g.add(c);const l=new THREE.Mesh(B(.15,.07,.02),PM('red'));l.position.set(.17,.03,.142);c.add(l);g.c=c;g.l=l;
      const h=parts('chghole',()=>{const l=[];for(const s of[-1,1])l.push(['cyan',B(.8,.018,.018),0,s*.28,.1],['cyan',B(.018,.56,.018),s*.4,0,.1],['cyan',B(.12,.05,.02),s*.34,.28,.1],['cyan',B(.12,.05,.02),s*.34,-.28,.1]);return l;});h.position.set(0,.8,.66);g.add(h);g.h=h;return g;},
    upd(g,st,v){g.c.visible=st===1;g.h.visible=st!==1;g.h.scale.setScalar(1+.08*Math.sin(time*5));if(st===1)g.l.visible=Math.sin(time*(v<4?26:11))>0;}},
  case:{make(){const g=new THREE.Group(),c=parts('case',()=>{const l=[['shell',B(.62,.2,.42),0,.12,0],['shell',B(.62,.09,.42),0,.275,0],['frame',B(.64,.025,.44),0,.225,0],['steel',B(.18,.03,.03),0,.3,.25],['cyan',B(.44,.02,.012),0,.27,.214],['cyan',B(.1,.012,.1),.18,.323,0]];
        for(const s of[-1,1])l.push(['steel',B(.03,.07,.03),s*.08,.27,.23],['steel',B(.07,.09,.02),s*.22,.23,.215],['frame',B(.06,.3,.06),s*.29,.16,.19],['frame',B(.06,.3,.06),s*.29,.16,-.19]);return l;});c.position.y=.02;g.add(c);
      const b=new THREE.Mesh(fadeUp(new THREE.CylinderGeometry(.16,.4,4,16,8,true)),PM('beamC'));b.position.y=2.05;g.add(b);g.own=[b.geometry];g.c=c;return g;},upd(g,st,v,dt){g.c.rotation.y+=dt*.5;g.c.position.y=.1+Math.sin(time*2)*.05;}},
  disc:{make(){const g=new THREE.Group(),c=parts('disc',()=>[['off',new THREE.CylinderGeometry(.13,.13,.025,6)],['cyan',new THREE.TorusGeometry(.105,.01,6,6),0,.014,0,Math.PI/2],['steel',CYY(.035,.04,12)],['orange',CYY(.014,.05,8)]]);c.rotation.x=.9;c.position.y=.42;g.add(c);g.c=c;return g;},upd(g,st,v,dt){g.c.rotation.y+=dt*1.3;g.c.position.y=.42+Math.sin(time*1.7)*.04;}},
  pod:{box:[1.5,1.9,1.5],make(){const g=parts('pod',()=>{const l=[['frame',new THREE.CylinderGeometry(.78,.86,.2,8),0,.1,0],['olive',new THREE.CylinderGeometry(.66,.74,1.3,8),0,.85,0],['shell',new THREE.CylinderGeometry(.4,.68,.4,8),0,1.7,0],['steel',CYY(.05,.5,8),0,2.05,0],['hazard',new THREE.CylinderGeometry(.735,.745,.14,8),0,.36,0],['orange',new THREE.CylinderGeometry(.685,.69,.05,8),0,1.32,0]];
        for(let i=0;i<4;i++){const a=i*Math.PI/2+.4;l.push(['frame',B(.1,1.1,.3),Math.cos(a)*.78,.62,Math.sin(a)*.78,0,-a,0]);}return l;});g.a=0;return g;},
    upd(g,st,v,dt){g.a+=dt*(st?0:15);while(g.a>1){g.a--;smoke.add(g.position.x+rand(-.2,.2),2.3,g.position.z+rand(-.2,.2),rand(.1,.6),rand(1.6,2.6),rand(-.2,.3),rand(2.2,3.8),.45,2.6,.8,.3,.05,.75,-.1,.35);}}},
  bomba:{box:[1.3,.95,.8],make(){const g=parts('bomba',()=>{const l=[['frame',B(1.3,.1,.8),0,.05,0],['olive',B(1.16,.42,.66),0,.31,0],['hazard',B(1.18,.08,.68),0,.2,0],['shell',B(.62,.3,.1),0,.72,.2,-.25],['steel',B(.04,.2,.04),-.26,.6,.12],['steel',B(.04,.2,.04),.26,.6,.12]];
      for(let i=0;i<5;i++)l.push(['tnt',CYZ(.075,.6,12),-.4+i*.2,.6,-.12],['off',CYZ(.077,.05,12),-.4+i*.2,.6,.02],['orange',B(.012,.012,.3),-.4+i*.2,.68,.05]);for(const s of[-1,1])l.push(['steel',B(.03,.1,.3),s*.62,.42,0]);return l;});
      const c=document.createElement('canvas');c.width=128;c.height=56;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;g.sc={c,t};const m=new THREE.Mesh(new THREE.PlaneGeometry(.54,.236),new THREE.MeshBasicMaterial({map:t,color:new THREE.Color(1.9,1.9,1.9)}));m.position.set(0,.735,.2535);m.rotation.x=-.25;g.add(m);g.own=[m.geometry,m.material,t];g.k='';return g;},
    upd(g,st,v){const k=st+'|'+v;if(k===g.k)return;g.k=k;const x=g.sc.c.getContext('2d'),col=st===2?'#5dff9a':st===1?'#ffb866':'#ff4a34';x.fillStyle='#120605';x.fillRect(0,0,128,56);x.fillStyle=col;x.font='bold 42px monospace';x.textAlign='center';x.fillText(st===2?'OK':fmtT(v),64,43);g.sc.t.needsUpdate=true;
      const d=Math.hypot(g.position.x-player.pos.x,g.position.z-player.pos.z);if(st<2&&d<26)SND.beep(d+(v<15?0:6));}},
  ost:{make(){return new THREE.Group();},upd(g,st,v,dt){if(!g.fig){const p=g.fig=st?vipFigure():townFigure();vipPose(p,1,0,0);g.add(p.g);g.own=[p.mesh.skeleton];}vipPose(g.fig,1,0,dt);}}, // a prisoner on the knees
  van:{box:[2.1,2.3,4.5],make:()=>vanModel().g},
  flare:{make(){const g=parts('flare',()=>[['steel',CYY(.035,.3,8),0,.05,0,0,0,1.45],['green',SPH(.05,8),.17,.07,0]]);g.a=0;return g;},upd(g,st,v,dt){g.a+=dt*18;while(g.a>1){g.a--;smoke.add(g.position.x+rand(-.2,.2),.2,g.position.z+rand(-.2,.2),rand(.2,.9),rand(1.8,3.2),rand(-.3,.3),rand(2.8,4.8),.45,3.2,.07,.5,.14,.8,-.15,.3);if(Math.random()<.35)fire.add(g.position.x+.17,.12,g.position.z,rand(-1,1),rand(1,2.4),rand(-1,1),.35,.09,.02,.8,6,1.6,1,5,1);}}},
  cage:{make(){const g=parts('cage',()=>{const l=[];for(const a of[-1,1])for(const b of[-1,1])l.push(['frame',B(.22,.16,.22),a*1.2,.08,b*1.2],['shell',B(.12,2.3,.12),a*1.2,1.2,b*1.2],['red',B(.05,1.9,.02),a*1.2,1.25,b*1.2+b*.065]);
      l.push(['frame',B(2.6,.1,.12),0,2.38,1.2],['frame',B(2.6,.1,.12),0,2.38,-1.2],['frame',B(.12,.1,2.6),1.2,2.38,0],['frame',B(.12,.1,2.6),-1.2,2.38,0]);
      for(const y of[.35,.75,1.15,1.55,1.95])l.push(['laser',B(2.3,.022,.022),0,y,1.2],['laser',B(2.3,.022,.022),0,y,-1.2],['laser',B(.022,.022,2.3),1.2,y,0],['laser',B(.022,.022,2.3),-1.2,y,0]);return l;});
      const p=vipFigure();vipPose(p,1,0,0);p.g.rotation.y=.6;g.add(p.g);g.fig=p;g.own=[p.mesh.skeleton];return g;},upd(g,st,v,dt){vipPose(g.fig,1,0,dt);}},
};
const props=new Map();
function propOff(id){const p=props.get(id);props.delete(id);scene.remove(p.g);if(p.ring)p.g.ms.forEach(m=>m.dispose());(p.g.own||[]).forEach(x=>x.dispose());if(p.col){colDrop(p.col);cut(solids,p.hit);p.hit.geometry.dispose();}}
function updateProps(dt){ // every frame, on every client
  radioTick(dt);useNear();dimTick(dt);const on=game.state==='playing'||game.state==='down'||game.state==='paused'||game.state==='dead',seen=new Set(),k=clamp(.62/renderer.toneMappingExposure,.15,2); // k: same brightness on screen by day and by night
  if(on)for(const e of game.ob.r||[]){const id='r:'+e[0];seen.add(id);let p=props.get(id);if(!p){const g=mkRing();scene.add(g);props.set(id,p={g,ring:true});g.pr=e[5];}
    const g=p.g,c=RCOL[e[4]]||RCOL[0],u=g.u;g.position.set(e[1],0,e[2]);g.scale.set(e[3],1.1,e[3]);g.pr=e[5]<g.pr-.3?e[5]:damp(g.pr,e[5],10,dt);u.uPr.value=g.pr;u.uT.value=time;u.uR.value=e[3];u.uSt.value=e[4];u.uC.value.setRGB(c[0],c[1],c[2]).multiplyScalar(k);}
  if(on)for(const e of game.ob.o||[]){const id='o:'+e[0]+e[1],K=PK[e[1]];if(!K)continue;seen.add(id);let p=props.get(id);
    if(p&&(p.x!==e[2]||p.z!==e[3])){propOff(id);p=null;}
    if(!p){const g=K.make();g.position.set(e[2],0,e[3]);g.rotation.y=e[4];scene.add(g);props.set(id,p={g,x:e[2],z:e[3]});
      if(K.box){const [w,h,d]=K.box,s=Math.abs(Math.sin(e[4]))>.7,W0=s?d:w,D0=s?w:d; // solid: one cannot walk or shoot through it
        p.col={min:new V3(e[2]-W0/2,0,e[3]-D0/2),max:new V3(e[2]+W0/2,h,e[3]+D0/2),prop:true};colBack(p.col);
        p.hit=new THREE.Mesh(new THREE.BoxGeometry(W0,h,D0),M.frame);p.hit.position.set(e[2],h/2,e[3]);p.hit.userData.surface='metal';p.hit.updateMatrixWorld();solids.push(p.hit);}}
    if(K.upd)K.upd(p.g,e[5]||0,e[6]||0,dt);}
  for(const id of [...props.keys()])if(!seen.has(id))propOff(id);
}

// ---------------------------------------------------------------- the two units of the missions
// antenna: jammer / pump (team e) or relay / generator (team a). It stands still and takes damage like any unit
const antParts=()=>{const l=[['frame',new THREE.CylinderGeometry(.75,.9,.22,8),0,.11,0],['shell',B(.9,.8,.7),0,.6,0],['frame',B(.96,.06,.76),0,1.02,0],['steel',CYY(.07,2.4,10),0,2.2,0],['steel',CYY(.045,1,8),0,3.6,0],['hazard',B(.92,.1,.72),0,.3,0]];
  for(let i=0;i<3;i++){const a=i*2.094+.5,x=Math.cos(a),z=Math.sin(a);l.push(['frame',CYY(.035,2.5,6),x*.55,1.1,z*.55,-z*.45,0,x*.45],['frame',B(.3,.06,.3),x*1.08,.03,z*1.08]);}
  for(const y of[1.7,2.3,2.9])l.push(['frame',B(.7,.04,.04),0,y,0],['frame',B(.04,.04,.7),0,y,0]);for(let i=0;i<5;i++)l.push(['off',B(.6,.05,.02),0,.45+i*.1,.36]);return l;};
function buildAntenna(team){
  const g=parts('ant',antParts),d=parts('dish',()=>[['shell',new THREE.SphereGeometry(.55,16,8,0,6.283,0,1),0,-.42,0],['steel',CYY(.02,.5,6),0,.3,0],['frame',SPH(.06,8),0,.55,0],['frame',B(.2,.2,.2),0,-.1,0]]),h=new THREE.Group();
  d.rotation.x=1.15;h.position.set(0,3.35,0);h.add(d);g.add(h);const lt=team==='a'?'cyan':'red',L=new THREE.Group();for(const [w,q,e,x,y,z] of [[.12,.12,.12,0,4.15,0],[.5,.05,.02,0,.86,.36],[.05,.6,.05,.44,.6,.33],[.05,.6,.05,-.44,.6,.33]]){const m=new THREE.Mesh(bx(w,q,e),PM(lt));m.position.set(x,y,z);L.add(m);}g.add(L);
  return {g,h,L,hk:0,hd:1};
}
const antAnim=(n,dt)=>{n.s.h.rotation.y+=dt*.9;n.s.L.children[0].visible=Math.sin(time*6)>-.2;
  const p=n.obj.position,x=player.pos.x-p.x,z=player.pos.z-p.z,d=Math.hypot(x,z);if(n.alive&&d<.95&&d>.01&&player.pos.y<3){player.pos.x=p.x+x/d*.95;player.pos.z=p.z+z/d*.95;}}; // solid for the player (a collider would hide it from the enemies' aim)
ET.antenna={label:'Impianto',score:150,hp:1000,speed:0,range:[0,1],dmg:0,bspd:1,burst:[0,0],burstDt:1,cd:[9,9],acc:1,sight:0,still:true,metal:true,r:.7,h:3.4,hit:[[.6,.75,1],[1.5,.4,1],[2.4,.4,1],[3.35,.6,1]],
  build:buildAntenna,anim:antAnim,
  upd(n,dt){antAnim(n,dt);const p=n.obj.position;if(n.hp<n.maxHp*.5&&Math.random()<dt*9)smoke.add(p.x+rand(-.3,.3),1.2,p.z+rand(-.3,.3),0,rand(1,1.8),0,rand(1.2,2.4),.3,1.6,.08,.08,.08,.55,-.3,.6);},
  die(n){const p=n.obj.position;if(!n.boomed){n.boomed=true;n.obj.visible=false;if(!isGuest())explode(new V3(p.x,1.2,p.z),5.5,45,n,0);spawnDebris(new V3(p.x,1.6,p.z),1.4,3,1.4,16,M.frame);}n.dying+=1/60;if(n.dying>2&&!isGuest())removeSoldier(n);}};
// mezzo: the van of the convoys (front towards +z). It goes round the walls, through what is light, and is solid for the player
const vanParts=()=>{const l=[['frame',B(1.9,.22,4.3),0,.5,0],['olive',B(2.05,1.35,2.75),0,1.32,-.75],['olive',B(2.0,.62,1.55),0,.94,1.4],['olive',B(1.9,.62,.95),0,1.52,1.06],['off',B(1.7,.44,.05),0,1.55,1.555,-.14],['frame',B(2.1,.08,2.85),0,2.02,-.75],['frame',B(2.1,.26,.2),0,.56,2.24],['steel',B(1.5,.3,.05),0,.92,2.2],['hazard',B(2.08,.13,.04),0,.6,2.35],['hazard',B(2.0,.13,.04),0,.62,-2.15],['frame',B(.05,1.1,.05),0,1.32,-2.14]];
  for(const s of[-1,1]){l.push(['off',B(.04,.36,.6),s*.955,1.56,1.02],['orange',B(.26,.14,.04),s*.72,.96,2.19],['red',B(.16,.2,.04),s*.86,.95,-2.14],['shell',B(.05,.5,2.5),s*1.045,1.0,-.75],['frame',B(.06,.08,2.4),s*1.04,1.72,-.75],['steel',B(.05,.16,.22),s*1.08,1.5,1.42],['frame',B(.4,.4,1.0),s*.86,.72,1.45],['frame',B(.4,.4,1.0),s*.86,.72,-1.35]);for(let i=0;i<4;i++)l.push(['frame',B(.03,.5,.06),s*1.075,1.0,-1.8+i*.7]);l.push(['orange',B(.2,.08,.2),s*.6,2.1,.2]);}
  l.push(['steel',B(1.5,.05,.05),0,2.12,-.3],['steel',B(1.5,.05,.05),0,2.12,-1.3],['shell',B(1.2,.16,.7),0,2.16,-.8]);return l;};
function vanModel(){const g=parts('van',vanParts),wh=[];for(const x of[-.9,.9])for(const z of[1.45,-1.35]){const w=parts('vanw',()=>[['off',CYZ(.4,.26,18),0,0,0,0,Math.PI/2],['steel',CYZ(.2,.28,8),0,0,0,0,Math.PI/2],['frame',B(.29,.3,.06)]]);w.position.set(x,.4,z);g.add(w);wh.push(w);}return {g,wh,hk:0,hd:1};}
const vanAnim=(n,dt)=>{const p=n.obj.position,sn=Math.sin(n.yaw),cs=Math.cos(n.yaw);for(const w of n.s.wh)w.rotation.x+=(n.vel.x*sn+n.vel.z*cs)*dt/.4;
  if(!n.alive||!player.alive||player.pos.y>2)return;const x=player.pos.x-p.x,z=player.pos.z-p.z,f=x*sn+z*cs,l=x*cs-z*sn,a=1.45-Math.abs(l),b=2.65-Math.abs(f);if(a<=0||b<=0)return; // inside the box: out by the shortest way
  const u=a<b?Math.sign(l||1)*a:0,v=a<b?0:Math.sign(f||1)*b;player.pos.x+=cs*u+sn*v;player.pos.z+=-sn*u+cs*v;};
ET.mezzo={label:'Furgone',noTag:true,score:0,hp:2600,speed:2.7,range:[0,1],dmg:0,bspd:1,burst:[0,0],burstDt:1,cd:[9,9],acc:1,sight:0,still:true,metal:true,r:1.3,h:2.2,hit:[[.8,1.1,1],[1.6,1,1]],
  build:vanModel,anim:vanAnim,init(n){n.soft=new Set();n.crush=c=>n.soft.has(c);n.sfT=n.stk=0;},
  upd(n,dt){const p=n.obj.position,g=n.goal,go=n.go&&g;let v=0;
    if(go){if(n.gx!==g[0]||n.gz!==g[1]||!n.path){const r=navPath(p.x,p.z,g[0],g[1],1.3);if(r){n.path=r;n.pi=0;n.gx=g[0];n.gz=g[1];}}
      if((n.sfT-=dt)<=0){n.sfT=.2;n.soft.clear();for(const b of breakables)if(b.alive&&b.minR<5){for(const c of b.cols)n.soft.add(c);if(b.pos.y<2.5&&Math.hypot(b.pos.x-p.x,b.pos.z-p.z)<1.7+b.rad*.6)wkBreak(b);}for(const b of barrels.slice())if(!b.dead){n.soft.add(b.collider);if(Math.hypot(b.pos.x-p.x,b.pos.z-p.z)<2){removeBarrel(b);barrelFx(b);}}}
      if(n.path){while(n.pi<n.path.length-2&&Math.hypot(n.path[n.pi]-p.x,n.path[n.pi+1]-p.z)<1.5)n.pi+=2;
        const a=angDiff(Math.atan2(n.path[n.pi]-p.x,n.path[n.pi+1]-p.z),n.yaw);n.yaw+=clamp(a,-1.5*dt,1.5*dt);v=n.K.speed*clamp(1.15-Math.abs(a)*1.1,.12,1);}
      const m=Math.hypot(p.x-n.px,p.z-n.pz);if(m>.5){n.px=p.x;n.pz=p.z;n.stk=0;}else if((n.stk+=dt)>5&&n.path){n.stk=0;p.x=n.path[n.pi];p.z=n.path[n.pi+1];n.path=null;}} // wedged: put back on its way
    else n.stk=0;
    walkStep(n,dt,Math.sin(n.yaw)*v,Math.cos(n.yaw)*v,5);n.obj.rotation.y=n.yaw;vanAnim(n,dt);
    if(n.hp<n.maxHp*.5&&Math.random()<dt*9)smoke.add(p.x+Math.sin(n.yaw)*1.7,1.3,p.z+Math.cos(n.yaw)*1.7,0,rand(1,1.8),0,rand(1.2,2.4),.3,1.6,.08,.08,.08,.55,-.3,.6);},
  die(n){ET.antenna.die(n);}};
// vip: the doctor. Unarmed, she walks along the paths when somebody of the squad is close, crouches when she is waiting
const vipFigure=()=>{const s=mkSoldier('civile','a');s.g.scale.setScalar(.94);return s;}; // body in 51-soldier-look.js
const townFigure=()=>{const s=mkSoldier('paesano','a');s.g.scale.setScalar(.96);return s;};
function vipPose(s,kneel,w,dt,amp=0){s.cr=damp(s.cr,kneel?1:0,dt?7:1e3,dt||1);s.br+=dt;const c=s.cr,b=s.b,sn=Math.sin(w)*amp,cs=Math.cos(w)*amp;let y=0;
  for(const i of[0,1]){const S=i?-1:1,t=lerp(-S*sn-amp*.1,i?-1.42:.12,c),k=lerp(Math.max(0,S*cs)*1.5+amp*.25+.04,i?1.45:1.62,c),q=i?'L':'R';b['th'+q].rotation.set(t,0,(i?1:-1)*.03);b['sh'+q].rotation.x=k;b['ft'+q].rotation.x=clamp(-(t+k)+Math.max(0,S*cs)*.6+(i?0:1.9*c),-1.6,1.1);
    y=Math.max(y,TH*Math.cos(t)+Math.max(SHN*Math.cos(t+k)+.085,.07));
    b['ua'+q].rotation.set(lerp(S*sn*.9+.03,-.75,c),0,(i?1:-1)*lerp(.07,-.22,c));b['fa'+q].rotation.x=lerp(-.22-amp*.7,-1.5,c);}
  b.hip.position.y=.02+y;b.hip.rotation.y=-sn*.12;b.chest.rotation.set(lerp(.03+amp*.10,.34,c)+Math.sin(s.br*1.8)*.012,sn*.2,0);b.head.rotation.set(lerp(-.03-amp*.06,-.12,c),-sn*.1+Math.sin(s.br*.5)*.12,0);}
ET.vip={label:'Dott.ssa Sarti',score:0,hp:480,speed:4,range:[0,1],dmg:0,bspd:1,burst:[0,0],burstDt:1,cd:[9,9],acc:1,sight:0,still:true,r:.4,h:1.7,hit:[[1.5,.16,1],[1,.3,1],[.4,.25,1]],
  build:()=>vipFigure(),
  anim(n,dt){const v=Math.hypot(n.vel.x,n.vel.z);n.walk+=v*dt*3.1;vipPose(n.s,v<.3&&n.fl===1,n.walk,dt,Math.min(.65,v*.2));},
  upd(n,dt){const p=n.obj.position,g=n.goal;let v=0;
    if(g&&n.go&&Math.hypot(p.x-g[0],p.z-g[1])>1.6&&mnDir(p.x,p.z,g[0],g[1],_mn)){v=n.K.speed;n.yaw+=angDiff(Math.atan2(_mn.x,_mn.z),n.yaw)*Math.min(1,dt*7);}
    n.vel.x=damp(n.vel.x,v?_mn.x*v:0,9,dt);n.vel.z=damp(n.vel.z,v?_mn.z*v:0,9,dt);p.x+=n.vel.x*dt;p.z+=n.vel.z*dt;p.y=0;
    n.fl=!v?1:0;n.obj.rotation.y=n.yaw;n.K.anim(n,dt);},
  die(n,dt){n.dying+=dt;n.obj.rotation.x=-1.5*Math.min(1,n.dying/.6);if(n.dying>5)removeSoldier(n);}};
ET.civile={...ET.vip,label:'Civile',hp:420,speed:4.6,build:()=>townFigure()};ET.tecnico={...ET.vip,label:'Tecnico',hp:420,speed:4.6};
// fuggitivo: the target of a chase. The mission sets where he goes (goal) and when he runs; standing still he shoots like a rifleman
infantry('fuggitivo',{label:'Fuggitivo',noTag:true,desc:'Corre verso la via di fuga e si ferma a sparare: tagliagli la strada',score:400,hp:520,speed:5.1,range:[8,22],dmg:6,burst:[3,5],burstDt:.1,cd:[.7,1.4],mag:24,rl:2,
  build:team=>mkSoldier('fuggitivo',team),
  upd(n,dt){if(!n.run||!n.goal){n.hold=true;soldierAI(n,dt);return;}
    const p=n.obj.position,ok=mnDir(p.x,p.z,n.goal[0],n.goal[1],_mn),v=n.K.speed*(ok?1:.6),x=ok?_mn.x:n.goal[0]-p.x,z=ok?_mn.z:n.goal[1]-p.z,l=Math.hypot(x,z)||1;walkStep(n,dt,x/l*v,z/l*v,9);
    n.yaw+=angDiff(Math.atan2(n.vel.x,n.vel.z),n.yaw)*Math.min(1,dt*10);n.obj.rotation.y=n.yaw;n.cr=n.burst=0;n.fl=0;animUnit(n,dt);}});
