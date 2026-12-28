/* ================================================================== GROUND NAVIGATION */
// Flow field towards a target (Dijkstra on a grid built from the colliders): works on every map, follows destroyed walls.
// navDir(x,z,tx,tz,r) -> {x,z} unit vector to walk along (shared object: copy it), or null when there is no way. r = body radius.
const NAV={C:.75,occ:new Map(),fields:[],key:'',t:0,out:{x:0,z:0},q:Array.from({length:16},()=>[])};
function navOcc(r){ // 1 = blocked, 2 = free but next to a wall (a little more expensive)
  const k=MAP.id+colliders.length;if(NAV.key!==k||time-NAV.t>5||time<NAV.t){NAV.key=k;NAV.t=time;NAV.occ.clear();}
  const b=r>.9?1.6:r>.6?.85:.42;let o=NAV.occ.get(b);if(o)return o;
  const C=NAV.C,L=MAP.lim,n=Math.ceil(2*L/C)+1;o={n,g:new Uint8Array(n*n),b};NAV.occ.set(b,o);
  const mark=(c,m,v)=>{const x0=Math.max(0,Math.ceil((c.min.x-m+L)/C)),x1=Math.min(n-1,Math.floor((c.max.x+m+L)/C)),z0=Math.max(0,Math.ceil((c.min.z-m+L)/C)),z1=Math.min(n-1,Math.floor((c.max.z+m+L)/C));
    for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++)if(o.g[j*n+i]!==1)o.g[j*n+i]=v;};
  for(const c of colliders){if(c.min.y>1.5||c.max.y<.3)continue;mark(c,b+.5,2);mark(c,b,1);}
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
