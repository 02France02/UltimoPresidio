/* ================================================================== GROUND NAVIGATION */
// Flow field towards a target (Dijkstra on a grid built from the colliders): works on every map, follows destroyed walls.
// navDir(x,z,tx,tz,r) -> {x,z} unit vector to walk along (shared object: copy it), or null when there is no way. r = body radius.
const NAV={C:.75,occ:new Map(),fields:[],key:'',t:0,out:{x:0,z:0},q:Array.from({length:16},()=>[])};
function navOcc(r){ // 1 = blocked, 2 = free but next to a wall (a little more expensive)
  const k=MAP.id+colV;if(NAV.key!==k&&(time-NAV.t>.25||NAV.map!==MAP)||time-NAV.t>5||time<NAV.t){NAV.key=k;NAV.map=MAP;NAV.t=time;NAV.occ.clear();} // not at every piece that falls: a few times per second at most
  const b=r>.9?1.6:r>.6?.85:.42;let o=NAV.occ.get(b);if(o)return o;
  const C=NAV.C,L=MAP.lim,n=Math.ceil(2*L/C)+1;o={n,g:new Uint8Array(n*n),b};NAV.occ.set(b,o);
  const mark=(c,m,v)=>{const x0=Math.max(0,Math.ceil((c.min.x-m+L)/C)),x1=Math.min(n-1,Math.floor((c.max.x+m+L)/C)),z0=Math.max(0,Math.ceil((c.min.z-m+L)/C)),z1=Math.min(n-1,Math.floor((c.max.z+m+L)/C));
    for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++)if(o.g[j*n+i]!==1)o.g[j*n+i]=v;};
  const soft=new Set();if(r>1.2){for(const k of breakables)if(k.minR<5)for(const c of k.cols)soft.add(c);for(const k of barrels)soft.add(k.collider);} // giants walk through crates, barriers and barrels
  for(const c of colliders){if(!c.ply&&(c.min.y>1.5||c.max.y<.3)||soft.has(c))continue;mark(c,b+.5,2);mark(c,b,1);} // ply: water and the like, stops only who walks
  return o;
}
function navCell(o,x,z){ // nearest free cell
  const n=o.n,i0=clamp(Math.round((x+MAP.lim)/NAV.C),0,n-1),j0=clamp(Math.round((z+MAP.lim)/NAV.C),0,n-1);if(o.g[j0*n+i0]!==1)return j0*n+i0;
  for(let r=1;r<14;r++){let b=-1,bd=1e9;for(let j=Math.max(0,j0-r);j<=Math.min(n-1,j0+r);j++)for(let i=Math.max(0,i0-r);i<=Math.min(n-1,i0+r);i++){
    if(Math.max(Math.abs(i-i0),Math.abs(j-j0))!==r||o.g[j*n+i]===1)continue;const d=(i-i0)*(i-i0)+(j-j0)*(j-j0);if(d<bd){bd=d;b=j*n+i;}}if(b>=0)return b;}
  return -1;
}
function navField(o,t){
  const n=o.n,ti=t%n,tj_=(t/n)|0;let f=null;
  for(const e of NAV.fields)if(e.o===o&&time-e.t<(e.c===t?1.5:.4)&&time>=e.t&&Math.abs(e.c%n-ti)<3&&Math.abs(((e.c/n)|0)-tj_)<3&&(!f||e.c===t))f=e;
  if(f)return f;
  if(NAV.fields.length<8){f={d:null};NAV.fields.push(f);}else{f=NAV.fields[0];for(const e of NAV.fields)if(e.t<f.t||e.t>time)f=e;}
  if(!f.d||f.d.length!==n*n)f.d=new Uint16Array(n*n);
  f.o=o;f.c=t;f.t=time;const d=f.d.fill(65535),g=o.g,q=NAV.q;for(const b of q)b.length=0;d[t]=0;q[0].push(t);
  for(let v=0,left=1;left>0;v++){const b=q[v&15];
    for(let k=0;k<b.length;k++){const c=b[k];left--;if(d[c]!==v)continue;const i=c%n,j=(c/n)|0;
      for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const a=i+di,e=j+dj;if(a<0||e<0||a>=n||e>=n)continue;const m=e*n+a;if(g[m]===1)continue;
        if(di&&dj&&(g[j*n+a]===1||g[e*n+i]===1))continue; // no cutting corners
        const w=v+(di&&dj?7:5)+(g[m]===2?3:0);if(w<d[m]){d[m]=w;q[w&15].push(m);left++;}}}
    b.length=0;}
  return f;
}
function navDir(x,z,tx,tz,r=.42){
  const o=navOcc(r),n=o.n,t=navCell(o,tx,tz);let c=navCell(o,x,z);if(t<0||c<0)return null;
  const d=navField(o,t).d;if(d[c]===65535)return null;
  const p=c;for(let s=0;s<3&&d[c]>0;s++){const i=c%n,j=(c/n)|0;let b=c; // walk three cells down the slope: smoother than one
    for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const a=i+di,e=j+dj;if(a<0||e<0||a>=n||e>=n)continue;const m=e*n+a;if(d[m]<d[b]&&!(di&&dj&&(o.g[j*n+a]===1||o.g[e*n+i]===1)))b=m;}
    if(b===c)break;c=b;}
  let dx=(c%n)*NAV.C-MAP.lim-x,dz=((c/n)|0)*NAV.C-MAP.lim-z;if(c===p&&d[c]===0){dx=tx-x;dz=tz-z;}
  const l=Math.hypot(dx,dz)||1;NAV.out.x=dx/l;NAV.out.z=dz/l;return NAV.out;
}
// straight walk from a to b without touching an obstacle?
function navLine(o,x0,z0,x1,z1){
  const L=MAP.lim,d=Math.hypot(x1-x0,z1-z0),k=Math.ceil(d/.3)||1;
  for(let i=1;i<=k;i++){const x=x0+(x1-x0)*i/k,z=z0+(z1-z0)*i/k,a=Math.round((x+L)/NAV.C),b=Math.round((z+L)/NAV.C);if(a<0||b<0||a>=o.n||b>=o.n||o.g[b*o.n+a]===1)return false;}
  return true;
}
// A* for a personal destination (cover, flank...): navDir is for targets shared by many units. -> [x,z,x,z,...], null = no way, undefined = too many requests in this frame, ask again
const AS={n:0,t:-1,k:0,id:0};
function navPath(x,z,tx,tz,r=.42){
  if(AS.t!==time){AS.t=time;AS.k=0;}if(++AS.k>2)return undefined;
  const o=navOcc(r),n=o.n,C=NAV.C,L=MAP.lim,g=o.g,s=navCell(o,x,z),t=navCell(o,tx,tz);if(s<0||t<0)return null;
  if(AS.n!==n*n){AS.n=n*n;AS.g=new Uint32Array(AS.n);AS.s=new Uint32Array(AS.n);AS.p=new Int32Array(AS.n);AS.hv=new Uint32Array(AS.n*2);AS.hc=new Int32Array(AS.n*2);}
  const G=AS.g,S=AS.s,P=AS.p,V=AS.hv,H=AS.hc,id=++AS.id,ti=t%n,tj_=(t/n)|0;let hn=0,found=false;
  const est=c=>{const a=Math.abs(c%n-ti),b=Math.abs(((c/n)|0)-tj_);return 5*Math.max(a,b)+2*Math.min(a,b);};
  const push=(v,c)=>{if(hn>=V.length)return;let i=hn++;while(i){const q=(i-1)>>1;if(V[q]<=v)break;V[i]=V[q];H[i]=H[q];i=q;}V[i]=v;H[i]=c;};
  S[s]=id;G[s]=0;P[s]=-1;push(est(s),s);
  while(hn){const c=H[0],f=V[0],lv=V[--hn],lc=H[hn];let i=0;for(;;){let q=2*i+1;if(q>=hn)break;if(q+1<hn&&V[q+1]<V[q])q++;if(V[q]>=lv)break;V[i]=V[q];H[i]=H[q];i=q;}V[i]=lv;H[i]=lc;
    if(c===t){found=true;break;}if(f>G[c]+est(c))continue; // an older, longer entry
    const ci=c%n,cj=(c/n)|0;
    for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const a=ci+di,e=cj+dj;if(a<0||e<0||a>=n||e>=n)continue;const m=e*n+a;if(g[m]===1||(di&&dj&&(g[cj*n+a]===1||g[e*n+ci]===1)))continue;
      const w=G[c]+(di&&dj?7:5)+(g[m]===2?3:0);if(S[m]===id&&G[m]<=w)continue;S[m]=id;G[m]=w;P[m]=c;push(w+est(m),m);}}
  if(!found)return null;
  const pts=[];for(let c=t;c>=0;c=P[c])pts.push((c%n)*C-L,((c/n)|0)*C-L);
  const out=[];let i=pts.length-2,cx=x,cz=z; // pull the string: keep only the corners
  if(g[Math.round((z+L)/C)*n+Math.round((x+L)/C)]===1){cx=pts[i];cz=pts[i+1];out.push(cx,cz);}
  while(i>0){let j=0;const far=Math.max(0,i-60);for(j=far;j<i-2;j+=2)if(navLine(o,cx,cz,pts[j],pts[j+1]))break;j=Math.min(j,i-2);cx=pts[j];cz=pts[j+1];out.push(cx,cz);i=j;}
  if(g[Math.round((tz+L)/C)*n+Math.round((tx+L)/C)]!==1){if(out.length)out.length-=2;out.push(tx,tz);}
  return out;
}
