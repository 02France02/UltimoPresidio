/* ================================================================== PROCEDURAL TEXTURES */
function hash(x,y,s){let n=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(s,1442695041);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296;}
function vnoise(x,y,px,py,s){const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
  const x0=((xi%px)+px)%px,x1=(x0+1)%px,y0=((yi%py)+py)%py,y1=(y0+1)%py;
  const a=hash(x0,y0,s),b=hash(x1,y0,s),c=hash(x0,y1,s),d=hash(x1,y1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
function fbm(u,v,oct,bx,by,s){let a=0,amp=.5,tot=0;for(let i=0;i<oct;i++){a+=amp*vnoise(u*bx,v*by,bx,by,s+i*19);tot+=amp;amp*=.5;bx*=2;by*=2;}return a/tot;}
function cnv(n){const c=document.createElement('canvas');c.width=c.height=n;return c;}
function toTex(c,srgb){const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=maxAniso;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t;}
function buildTex(N,fn,ns){
  const H=new Float32Array(N*N),cC=cnv(N),cR=cnv(N),cN=cnv(N);
  const xC=cC.getContext('2d'),xR=cR.getContext('2d'),xN=cN.getContext('2d');
  const iC=xC.createImageData(N,N),iR=xR.createImageData(N,N),iN=xN.createImageData(N,N),o={h:0,r:0,g:0,b:0,ro:0};
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){fn(x/N,y/N,o,x,y);const i=y*N+x,k=i*4;H[i]=o.h;
    iC.data[k]=o.r*255;iC.data[k+1]=o.g*255;iC.data[k+2]=o.b*255;iC.data[k+3]=255;
    iR.data[k]=iR.data[k+1]=iR.data[k+2]=o.ro*255;iR.data[k+3]=255;}
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=(y*N+x)*4;
    const hx=H[y*N+((x+1)%N)]-H[y*N+((x+N-1)%N)],hy=H[((y+1)%N)*N+x]-H[((y+N-1)%N)*N+x];
    let nx=-hx*ns,ny=hy*ns,nz=1;const l=Math.hypot(nx,ny,nz);
    iN.data[k]=(nx/l*.5+.5)*255;iN.data[k+1]=(ny/l*.5+.5)*255;iN.data[k+2]=(nz/l*.5+.5)*255;iN.data[k+3]=255;}
  xC.putImageData(iC,0,0);xR.putImageData(iR,0,0);xN.putImageData(iN,0,0);
  return {map:toTex(cC,true),normalMap:toTex(cN),roughnessMap:toTex(cR)};
}
const T = {};
T.asphalt = buildTex(512,(u,v,o,x,y)=>{
  const n=fbm(u,v,5,6,6,11),g=hash(x,y,3),g2=vnoise(u*170,v*170,170,170,5);
  const c=Math.abs(fbm(u,v,4,5,5,29)-.5),crack=1-smooth(0,.011,c),stone=g>.93?1:0;
  o.h=g2*.55+g*.25+n*.2+stone*.25-crack*.9;
  const col=.31+(n-.5)*.15+(g2-.5)*.10+stone*.15-crack*.2;
  o.r=col*1.02;o.g=col;o.b=col*.97;o.ro=clamp(.9-stone*.25+(n-.5)*.15,.5,1);
},2.0);
T.concrete = buildTex(512,(u,v,o,x,y)=>{
  const n=fbm(u,v,6,4,4,41),st=fbm(u,v,4,3,3,53),streak=fbm(u,v,4,26,2,67),pore=vnoise(u*150,v*150,150,150,71);
  const p=pore>.8?(pore-.8)*5:0,seam=Math.min(Math.min(u,1-u),Math.min(v,1-v)),sm=1-smooth(0,.008,seam);
  o.h=n*.6+hash(x,y,9)*.08-p*.6-sm*.8;
  const col=.58+(n-.5)*.22-Math.max(0,st-.5)*.4-Math.max(0,streak-.55)*.35-p*.15-sm*.2;
  o.r=col*1.03;o.g=col;o.b=col*.94;o.ro=clamp(.84+(n-.5)*.25,.5,1);
},2.4);
function corrugated(pr,pg,pb,seed){return buildTex(512,(u,v,o,x,y)=>{
  const t=(u*8)%1,rib=smooth(.08,.3,t)-smooth(.58,.8,t);
  const n=fbm(u,v,5,5,5,seed),streak=fbm(u,v,4,30,2,seed+7),fine=hash(x,y,seed);
  const rust=smooth(.60,.72,n*.78+streak*.34),dirt=Math.max(0,streak-.5)*.7;
  o.h=rib+rust*fine*.2;
  const sh=.86+(n-.5)*.22-dirt*.5;
  o.r=lerp(pr*sh,.34+fine*.1,rust);o.g=lerp(pg*sh,.16+fine*.05,rust);o.b=lerp(pb*sh,.075,rust);
  o.ro=lerp(.40+dirt*.45,.95,rust);
},4.0);}
T.cont=[corrugated(.10,.24,.46,300),corrugated(.52,.13,.08,320),corrugated(.14,.32,.21,340),corrugated(.74,.52,.12,360)];
T.hangar=corrugated(.62,.63,.62,380);
T.wood = buildTex(512,(u,v,o,x,y)=>{
  const frame=(u<.09||u>.91||v<.09||v>.91);let pl,gu,gv,edge;
  if(frame){const hz=(v<.09||v>.91);gu=hz?v:u;gv=hz?u:v;pl=hz?7:8;edge=1;}
  else{pl=Math.floor(u*5);const t=(u*5)%1;edge=smooth(0,.05,Math.min(t,1-t));gu=u;gv=v;}
  const grain=fbm(gu,gv,4,64,3,100+pl*13),tone=hash(pl,7,5);
  o.h=(frame?.75:.35)*edge+grain*.25;
  const c=(.72+grain*.42)*(.85+tone*.25)*(frame?1.05:.92)*(.4+.6*edge);
  o.r=.62*c;o.g=.45*c;o.b=.27*c;o.ro=.8+grain*.15;
},3.0);
T.metal = buildTex(256,(u,v,o,x,y)=>{
  const n=fbm(u,v,5,6,6,201),sc=fbm(u,v,3,3,90,222),f=hash(x,y,31),s=sc>.62?1:0;
  o.h=n*.3+s*.4+f*.1;const c=.86+(n-.5)*.2-s*.08;o.r=o.g=o.b=c;o.ro=clamp(.5+(n-.5)*.6+s*.25,.15,1);
},1.2);
T.grain = buildTex(128,(u,v,o,x,y)=>{const f=hash(x,y,77),n=fbm(u,v,4,8,8,88);o.h=f*.6+n*.4;o.r=o.g=o.b=.9;o.ro=clamp(.42+(f-.5)*.25+(n-.5)*.35,.2,.9);},1.1);
for(const k of ['normalMap','roughnessMap'])T.grain[k].repeat.set(6,6);
T.wet = (()=>{const N=256,c=cnv(N),x=c.getContext('2d'),im=x.createImageData(N,N);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=(j*N+i)*4,v=fbm(i/N,j/N,5,4,4,777)*255;im.data[k]=im.data[k+1]=im.data[k+2]=v;im.data[k+3]=255;}
  x.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;})();
function radialTex(stops,srgb=true){const c=cnv(128),x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);
  stops.forEach(([p,col])=>g.addColorStop(p,col));x.fillStyle=g;x.fillRect(0,0,128,128);const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t;}
T.flash=radialTex([[0,'rgba(255,255,255,1)'],[.22,'rgba(255,225,150,.85)'],[.55,'rgba(255,140,40,.28)'],[1,'rgba(255,100,0,0)']]);
T.hole=radialTex([[0,'rgba(0,0,0,1)'],[.28,'rgba(8,8,8,.96)'],[.55,'rgba(30,28,25,.5)'],[1,'rgba(40,40,40,0)']]);
T.scorch=radialTex([[0,'rgba(0,0,0,.92)'],[.45,'rgba(0,0,0,.65)'],[1,'rgba(0,0,0,0)']]);
T.blood=radialTex([[0,'rgba(120,5,5,.95)'],[.5,'rgba(90,4,4,.7)'],[1,'rgba(70,0,0,0)']]);
T.contact=(()=>{const N=64,c=cnv(N),x=c.getContext('2d'),im=x.createImageData(N,N);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const px=Math.abs(i/(N-1)*2-1),py=Math.abs(j/(N-1)*2-1);
    const d=Math.hypot(Math.max(px-.55,0),Math.max(py-.55,0))/.45,a=(1-smooth(0,1,d))*.62*255,k=(j*N+i)*4;im.data[k]=im.data[k+1]=im.data[k+2]=a;im.data[k+3]=255;}
  x.putImageData(im,0,0);return new THREE.CanvasTexture(c);})();

