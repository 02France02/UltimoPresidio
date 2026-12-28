/* ================================================================== WEATHER */
// Everything moves in the vertex shader inside a box around the head (eyeW, also in VR): one draw for the drops, one for the splashes or the haze.
let WTH=null; // current weather of the map: null | 'rain' | 'snow' | 'dust'
const WX={h:new Float32Array(128*128),tex:null,S:120,dirty:true,fall:null,extra:null,roof:0,roofT:0,next:20,flash:9,qT:0,k:1};
const WXU={uT:{value:0},uEye:{value:eyeW0()},uH:{value:null},uHS:{value:120},uCol:{value:new THREE.Color()},uLM:LMU.uLM,uLS:LMU.uLS};
function eyeW0(){return new V3(0,2,0);}
const WX_HEAD=`attribute vec4 seed;uniform float uT,uHS,uLS;uniform vec3 uEye,uCol;uniform sampler2D uH,uLM;varying vec2 vQ;varying vec4 vC;
  vec3 lit(vec3 p){return texture2D(uLM,p.xz/uLS+0.5).rgb*exp(-max(p.y-4.5,0.0)*0.4);}\n`;
function wxMesh(n,vert,frag,additive){
  const g=new THREE.InstancedBufferGeometry(),s=new Float32Array(n*4);for(let i=0;i<s.length;i++)s[i]=Math.random();
  g.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('seed',new THREE.InstancedBufferAttribute(s,4));
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:WXU,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:additive?THREE.AdditiveBlending:THREE.NormalBlending,vertexShader:WX_HEAD+vert,
    fragmentShader:'varying vec2 vQ;varying vec4 vC;void main(){'+frag+'\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));m.frustumCulled=false;m.renderOrder=5;m.userData.n=n;scene.add(m);return m;
}
const WX_WRAP=(bx,by,vel)=>`vec3 bx=vec3(${bx},${by},${bx});vec3 p=mod(seed.xyz*bx+(${vel})*uT-uEye,bx)-bx*0.5;p.y+=${by}*0.22;float d=length(p);p+=uEye;float gone=step(p.y,texture2D(uH,p.xz/uHS+0.5).r);\n`;
const WX_ROUND=(size,alpha)=>`vec4 m=viewMatrix*vec4(p,1.0);vQ=position.xy*2.0-vec2(0.0,1.0);m.xy+=(position.xy-vec2(0.0,0.5))*(${size});vC=vec4(uCol+lit(p)*0.5,(${alpha})*(1.0-gone)*smoothstep(0.35,1.4,d)*smoothstep(bx.x*0.5,bx.x*0.36,d));gl_Position=projectionMatrix*m;if(vC.a<0.004)gl_Position=vec4(2.0,2.0,2.0,1.0);`;
const WX_KIND={
  rain:()=>[wxMesh(2600,`void main(){float sp=11.0+4.0*seed.w;${WX_WRAP('26.0','15.0','vec3(1.1,-sp,0.5)')}
     vec3 v=normalize(vec3(1.1,-sp,0.5)),s=normalize(cross(v,normalize(p-cameraPosition)));float w=0.0045+0.00115*d;p+=s*position.x*w-v*position.y*(0.30+0.35*seed.w);
     vQ=vec2(position.x*2.0,position.y);vC=vec4(uCol+lit(p)*0.85,(1.0-gone)*smoothstep(0.5,1.8,d)*smoothstep(13.0,9.0,d)*(0.24+0.18*seed.w));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.0);if(vC.a<0.004)gl_Position=vec4(2.0,2.0,2.0,1.0);}`,
     `float a=(1.0-vQ.x*vQ.x)*smoothstep(0.0,0.25,vQ.y)*smoothstep(1.0,0.4,vQ.y);gl_FragColor=vec4(vC.rgb,vC.a*a);`),
    wxMesh(420,`float h1(float a){return fract(sin(a)*43758.5453);}
     void main(){float t=uT*(2.2+seed.w*1.4)+seed.x*9.0,c=floor(t),f=fract(t);vec2 q=vec2(h1(c*1.7+seed.y*91.0),h1(c*2.3+seed.z*57.0))*22.0;q=mod(q-uEye.xz,22.0)-11.0;float d=length(q);vec3 p=vec3(q.x+uEye.x,0.0,q.y+uEye.z);p.y=texture2D(uH,p.xz/uHS+0.5).r+0.02;
     bool flat_=seed.w>0.6;float r=flat_?0.02+0.09*f:0.018+0.028*f;vec3 o;if(flat_){o=vec3(position.x,0.0,position.y-0.5)*r*2.0;}else{vec3 s=normalize(cross(vec3(0.0,1.0,0.0),cameraPosition-p));o=s*position.x*r*2.0+vec3(0.0,position.y*r*3.2,0.0);}
     vQ=vec2(position.x*2.0,flat_?position.y*2.0-1.0:position.y+4.0);vC=vec4(uCol*1.5+lit(p)*0.7,(1.0-f)*smoothstep(11.0,7.0,d)*(flat_?0.30:0.55)*step(p.y,uEye.y+2.0));gl_Position=projectionMatrix*viewMatrix*vec4(p+o,1.0);}`,
     `float a;if(vQ.y>3.0){float y=vQ.y-4.0,x=abs(vQ.x);a=smoothstep(0.28,0.0,abs(x-0.25-0.55*y))*(1.0-y)+0.5*smoothstep(0.3,0.0,x+y);}else{float d=length(vQ);a=smoothstep(0.3,0.0,abs(d-0.68));}gl_FragColor=vec4(vC.rgb,vC.a*a);`)],
  snow:()=>[wxMesh(2400,`void main(){float sp=0.9+0.7*seed.w;${WX_WRAP('24.0','14.0','vec3(1.5+seed.w,-sp,0.7)')}
     p.x+=sin(uT*(0.8+seed.w)+seed.x*40.0)*0.35;p.z+=cos(uT*(0.7+seed.y)+seed.z*40.0)*0.35;${WX_ROUND('0.022+0.030*seed.y+0.0012*d','0.85')}}`,`float r=dot(vQ,vQ);gl_FragColor=vec4(vC.rgb,vC.a*smoothstep(1.0,0.25,r));`),
    wxHaze('vec3(2.6,-0.05,0.9)','0.05')],
  dust:()=>[wxMesh(1300,`void main(){${WX_WRAP('26.0','9.0','vec3(6.5+4.0*seed.w,-0.25,2.0+seed.x)')}
     p.y+=sin(uT*(1.0+seed.w*2.0)+seed.x*40.0)*0.3;${WX_ROUND('vec2(0.05,0.014)*(0.5+seed.y)+0.0011*d','0.42')}}`,`float r=dot(vQ,vQ);gl_FragColor=vec4(vC.rgb,vC.a*smoothstep(1.0,0.1,r));`),
    wxHaze('vec3(4.2,0.0,1.4)','0.10')],
};
function wxHaze(vel,alpha){ // big soft clouds carried by the wind, low on the ground
  return wxMesh(22,`void main(){vec3 bx=vec3(64.0,1.0,64.0);vec3 p=mod(seed.xyz*bx+${vel}*(0.7+0.6*seed.w)*uT-uEye,bx)-bx*0.5;float d=length(p.xz);p.xz+=uEye.xz;p.y=0.6+seed.y*2.6;float gone=step(p.y,texture2D(uH,p.xz/uHS+0.5).r)*0.0;
    vec4 m=viewMatrix*vec4(p,1.0);vQ=position.xy*2.0-vec2(0.0,1.0);m.xy+=(position.xy-vec2(0.0,0.5))*vec2(13.0,5.0)*(0.7+0.7*seed.w);vC=vec4(uCol,${alpha}*(0.5+0.5*sin(uT*0.3+seed.x*30.0))*smoothstep(4.0,12.0,d)*smoothstep(32.0,22.0,d));gl_Position=projectionMatrix*m;}`,
    `float r=dot(vQ,vQ);gl_FragColor=vec4(vC.rgb,vC.a*smoothstep(1.0,0.0,r));`);
}
const wxDome=new THREE.Mesh(new THREE.SphereGeometry(9000,16,10),new THREE.MeshBasicMaterial({color:0,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.BackSide,fog:false}));wxDome.visible=false;wxDome.frustumCulled=false;scene.add(wxDome); // sheet lightning
function setWeather(w){ // called by applyEnv before the new map is built
  cityOff();M.beam.opacity=ENV.night?.035:.16;WTH=WX_KIND[w]?w:null;WX.dirty=true;WX.next=rand(12,30);WX.flash=9;
  for(const k of ['fall','extra'])if(WX[k]){WX[k].removeFromParent();WX[k].geometry.dispose();WX[k].material.dispose();WX[k]=null;}
  if(WTH)[WX.fall,WX.extra]=WX_KIND[WTH]();
}
function wxRoofs(){ // height of the highest thing at every point: it does not rain under a roof
  WX.dirty=false;WX.S=WXU.uHS.value=2*MAP.b+4;const N=128,h=WX.h.fill(0),S=WX.S;
  for(const c of colliders){if(c.ply)continue;const f=v=>(v/S+.5)*N-.5,x0=Math.max(0,Math.ceil(f(c.min.x))),x1=Math.min(N-1,Math.floor(f(c.max.x))),z0=Math.max(0,Math.ceil(f(c.min.z))),z1=Math.min(N-1,Math.floor(f(c.max.z)));
    for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++)if(c.max.y>h[j*N+i])h[j*N+i]=c.max.y;}
  if(!WX.tex){WX.tex=new THREE.DataTexture(h,N,N,THREE.RedFormat,THREE.FloatType);WXU.uH.value=WX.tex;}WX.tex.needsUpdate=true;
}
function updateWeather(dt){
  if(WX.dirty)wxRoofs();
  if(MAP.tick)MAP.tick(dt);cityTick(dt);ambTick(dt);
  const e=eyeW,i=clamp(Math.floor((e.x/WX.S+.5)*128),0,127),j=clamp(Math.floor((e.z/WX.S+.5)*128),0,127);WX.roof=damp(WX.roof,WX.h[j*128+i]>e.y+.4?1:0,3,dt); // 1 = under a roof (muffles the rain)
  if(!WTH)return;
  WX.qT-=dt;if(WX.qT<=0){WX.qT=1;WX.k=VR.on?.35:(TOUCH?.4:1)*($('quality').value==='bassa'?.45:1);for(const m of [WX.fall,WX.extra])m.geometry.instanceCount=Math.max(8,Math.round(m.userData.n*(m.userData.n<50?Math.max(.6,WX.k):WX.k)));}
  WXU.uT.value=time%4000;WXU.uEye.value.copy(e);
  const c=WXU.uCol.value;if(WTH==='rain')c.copy(FOG).multiplyScalar(2.6);else if(WTH==='snow')c.copy(FOG).multiplyScalar(1.25).addScalar(.12);else c.copy(FOG).multiplyScalar(1.05);
  if(WTH==='rain'){ // rare sheet lightning far away, with a low rumble a few seconds later
    WX.next-=dt;if(WX.next<=0){WX.next=rand(28,70);WX.flash=0;const s=rand(2.5,5);sNoise(1.9,{f0:130,f1:60,gain:.16,att:.7,delay:s,pan:rand(-.6,.6)});sNoise(1.8,{f0:90,f1:45,gain:.13,att:.5,delay:s+1.1});}
    if(WX.flash<1){WX.flash+=dt;const t=WX.flash,k=Math.max(0,Math.exp(-t*14)+.8*Math.exp(-Math.abs(t-.19)*26)-.02);hemi.intensity=ENV.hemi[2]*(1+k*2.2);wxDome.visible=k>.01;wxDome.position.copy(e);wxDome.material.color.setRGB(.10*k,.12*k,.19*k);if(t>=1){hemi.intensity=ENV.hemi[2];wxDome.visible=false;}}}
}
