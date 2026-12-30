/* ================================================================== PLACES: reachable floor grid (modes, missions, bots) */
// A coarse grid of the free floor, rebuilt when the colliders change (blasts, barrels). Used to place things only where one can walk
// and to steer units towards their orders (n.goal). Flow fields: one breadth-first search per goal cell, shared by every unit.
const MNAV={c:.8,n:0,b:0,g:null,home:null,map:null,cols:-1,ff:new Map(),q:new Int32Array(1)};
function mnGrid(){
  if(MNAV.map===MAP&&(MNAV.cols===colV||time>=MNAV.t&&time-MNAV.t<.3))return;MNAV.t=time;
  const b=MAP.lim,c=MNAV.c,n=Math.floor(2*b/c)+1,g=new Uint8Array(n*n),cl=v=>clamp(v,0,n-1);
  for(const k of colliders){if(k.prop||!k.ply&&(k.min.y>1.5||k.max.y<.35))continue; // prop: scenery of an objective (one stands around it); ply: water and the like
    const x0=cl(Math.ceil((k.min.x-.42+b)/c)),x1=cl(Math.floor((k.max.x+.42+b)/c)),z0=cl(Math.ceil((k.min.z-.42+b)/c)),z1=cl(Math.floor((k.max.z+.42+b)/c));
    if(k.max.x+.42<-b||k.min.x-.42>b||k.max.z+.42<-b||k.min.z-.42>b)continue;
    for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)g[z*n+x]=1;}
  Object.assign(MNAV,{n,b,g,map:MAP,cols:colV});MNAV.ff.clear();if(MNAV.q.length<n*n)MNAV.q=new Int32Array(n*n);
  MNAV.home=null;MNAV.home=mnFlood(mnCell(MAP.spawn[0][0],MAP.spawn[0][1]));
}
const mnX=i=>(i%MNAV.n)*MNAV.c-MNAV.b,mnZ=i=>((i/MNAV.n)|0)*MNAV.c-MNAV.b;
const mnOk=i=>!MNAV.g[i]&&(!MNAV.home||MNAV.home[i]>=0); // free and connected to the squad's starting point
function mnCell(x,z){ // nearest usable cell
  const n=MNAV.n,cx=clamp(Math.round((x+MNAV.b)/MNAV.c),0,n-1),cz=clamp(Math.round((z+MNAV.b)/MNAV.c),0,n-1);
  for(let r=0;r<n;r++){let best=-1,bd=1e9;
    for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i+=(Math.abs(j)===r||!r)?1:2*r){const a=cx+i,o=cz+j;if(a<0||o<0||a>=n||o>=n)continue;const k=o*n+a;if(mnOk(k)){const d=i*i+j*j;if(d<bd){bd=d;best=k;}}}
    if(best>=0)return best;}
  return cz*n+cx;
}
const MN8=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
function mnFlood(s){ // steps from every cell to s (-1 = unreachable)
  const n=MNAV.n,g=MNAV.g,q=MNAV.q,d=new Int16Array(n*n).fill(-1);let h=0,t=0;d[s]=0;q[t++]=s;
  while(h<t){const k=q[h++],x=k%n,z=(k/n)|0;
    for(const [i,j] of MN8){const a=x+i,o=z+j;if(a<0||o<0||a>=n||o>=n)continue;const m=o*n+a;if(d[m]>=0||g[m]||(i&&j&&(g[z*n+a]||g[o*n+x])))continue;d[m]=d[k]+1;q[t++]=m;}}
  return d;
}
function mnField(x,z){mnGrid();const k=mnCell(x,z);let f=MNAV.ff.get(k);if(!f){if(MNAV.ff.size>=24)MNAV.ff.delete(MNAV.ff.keys().next().value);f=mnFlood(k);MNAV.ff.set(k,f);}return f;}
function mnNear(x,z){mnGrid();const k=mnCell(x,z);return Math.hypot(mnX(k)-x,mnZ(k)-z)<MNAV.c*.75?[x,z]:[mnX(k),mnZ(k)];} // the point itself if one can stand there, otherwise the nearest place
function mnSpot(x,z,r0,r1,ok){mnGrid(); // random reachable place at distance r0..r1; ok(x,z) optional extra condition (given up if nothing fits)
  let fb=null;for(let i=0;i<60;i++){const a=Math.random()*6.283,r=Math.sqrt(lerp(r0*r0,r1*r1,Math.random())),px=clamp(x+Math.cos(a)*r,-MNAV.b,MNAV.b),pz=clamp(z+Math.sin(a)*r,-MNAV.b,MNAV.b),k=mnCell(px,pz),q=[mnX(k),mnZ(k)];
    if(Math.hypot(q[0]-px,q[1]-pz)>1.5)continue;if(!ok||ok(q[0],q[1]))return q;fb=fb||q;}
  return fb||mnNear(x,z);
}
const mnLen=(x,z,gx,gz)=>{const f=mnField(gx,gz);return f[mnCell(x,z)]*MNAV.c;}; // walking distance (approximate)
function mnDir(x,z,gx,gz,out){ // direction to walk from (x,z) to reach the goal; false when already there
  const f=mnField(gx,gz),n=MNAV.n;let k=mnCell(x,z);if(f[k]<=0)return false;
  for(let s=0;s<2;s++){const cx=k%n,cz=(k/n)|0;let b=k;for(const [i,j] of MN8){const a=cx+i,o=cz+j;if(a<0||o<0||a>=n||o>=n)continue;const m=o*n+a;if(f[m]>=0&&f[m]<f[b]&&!(i&&j&&(MNAV.g[cz*n+a]||MNAV.g[o*n+cx])))b=m;}k=b;}
  const dx=mnX(k)-x,dz=mnZ(k)-z,l=Math.hypot(dx,dz)||1;out.x=dx/l;out.z=dz/l;return true;
}
// ---- orders: n.goal=[x,z], n.gr = how close is enough. The unit's own AI follows them; this steps in when it is not getting nearer.
const _mn={x:0,z:0};
function goalAssist(dt){
  for(const n of npcs){if(!n.alive||!n.goal||n.sl||n.K.still)continue; // still: it moves by its own rules (civilians, the van) and must be able to wait
    const p=n.obj.position,g=n.goal;
    if(Math.hypot(p.x-g[0],p.z-g[1])<(n.gr||3)){n.gt=0;n.gd=1e9;if(n.gh>0){n.gh=0;n.hold=false;}continue;}
    if(n.gx!==g[0]||n.gz!==g[1]){n.gx=g[0];n.gz=g[1];n.gd=1e9;n.gt=0;}
    if(n.gh>0){n.gh-=dt;if(mnDir(p.x,p.z,g[0],g[1],_mn)){n.hold=true;n.vel.x=_mn.x*n.K.speed;n.vel.z=_mn.z*n.K.speed;}if(n.gh<=0){n.hold=false;n.gd=1e9;n.gt=0;}continue;}
    n.gc=(n.gc||0)-dt;if(n.gc>0){n.gt=(n.gt||0)+dt;}else{n.gc=.25;const d=mnLen(p.x,p.z,g[0],g[1]);if(d<n.gd-.6){n.gd=d;n.gt=0;}else n.gt=(n.gt||0)+dt;}
    if(!n.hold&&n.gt>(n.los?3:1))n.gh=rand(1.6,2.6);}
}
