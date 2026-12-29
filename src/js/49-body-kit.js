/* ================================================================== PEOPLE: soft surfaces, anatomy, clothes, padded kit */
// Everything a person wears is laid on the surface of the body: surf() = cross sections along a line, tube() skins it, slab() lays a cushion on it (pouch, plate, pad), band() goes around it.
const lq=(near,mid,far)=>LD?LD>1?far:mid:near;
const gs=(x,m,s)=>{x=(x-m)/s;return Math.exp(-x*x);};
// keys: [s (distance along the line), x,y,z, half width, front, back, roundness (2 = ellipse, more = squarer)]. o: {o: origin, ref:'y' for lines along z (front = up), X: fixed side direction, mx:-1 mirrored}
function surf(keys,o={}){
  const n=keys.length,[ox,oy,oz]=o.o||O0,K=keys.map(k=>[k[0],k[1]+ox,k[2]+oy,k[3]+oz,k[4],k[5],k[6]===undefined?k[5]:k[6],k[7]||2.2]),ry=o.ref==='y',mx=o.mx||1,fx=o.X;
  const D=K.map((k,i)=>{const a=K[i?i-1:0],b=K[i<n-1?i+1:i],d=b[0]-a[0]||1;return k.map((v,j)=>(b[j]-a[j])/d);}),up=!ry&&K[n-1][2]>K[0][2]?-1:1;
  const r=new Float64Array(8),T=new Float64Array(3),X=new Float64Array(3),Z=new Float64Array(3),len=new Map();let ls=NaN;
  const row=s=>{ls=s;let i=0;s=clamp(s,K[0][0],K[n-1][0]);while(i<n-2&&s>K[i+1][0])i++;
    const A=K[i],B=K[i+1],E=D[i],F=D[i+1],h=B[0]-A[0],q=(s-A[0])/h,q2=q*q,q3=q2*q,a=2*q3-3*q2+1,b=(q3-2*q2+q)*h,c=3*q2-2*q3,d=(q3-q2)*h;
    for(let j=1;j<8;j++)r[j]=a*A[j]+b*E[j]+c*B[j]+d*F[j];r[4]=Math.max(r[4],1e-4);r[5]=Math.max(r[5],1e-4);r[6]=Math.max(r[6],1e-4);
    const u=(6*q2-6*q)/h,w=3*q2-4*q+1,y=3*q2-2*q;let l=0;for(let j=0;j<3;j++){T[j]=u*(A[j+1]-B[j+1])+w*E[j+1]+y*F[j+1];l+=T[j]*T[j];}l=Math.sqrt(l)||1;for(let j=0;j<3;j++)T[j]/=l;
    const R=fx||(ry?AY:AZ),P=fx?X:Z,Q=fx?Z:X,k=T[0]*R[0]+T[1]*R[1]+T[2]*R[2];let m=0;for(let j=0;j<3;j++){P[j]=R[j]-T[j]*k;m+=P[j]*P[j];}m=Math.sqrt(m)||1;for(let j=0;j<3;j++)P[j]/=m;
    const g=fx?1:up;Q[0]=(P[1]*T[2]-P[2]*T[1])*g;Q[1]=(P[2]*T[0]-P[0]*T[2])*g;Q[2]=(P[0]*T[1]-P[1]*T[0])*g;};
  const S={mx,up:up<0?1:-1,s0:K[0][0],s1:K[n-1][0],r,T,row,
    at(s,a,h,out,k=1){ // point at angle a (0 = front, + = outer side), h metres above the surface; k shrinks the section
      if(s!==ls)row(s);const c=Math.cos(a),q=Math.sin(a),e=r[7],p=2/e,d=c>0?r[5]:r[6],w=r[4],C=Math.abs(c),V=Math.abs(q);let x=Math.sign(q)*V**p*w*k,z=Math.sign(c)*C**p*d*k;
      if(h){const nx=Math.sign(q)*V**(2-p)/w,nz=Math.sign(c)*C**(2-p)/d,l=h/(Math.hypot(nx,nz)||1);x+=nx*l;z+=nz*l;}
      out[0]=(r[1]+X[0]*x+Z[0]*z)*mx;out[1]=r[2]+X[1]*x+Z[1]*z;out[2]=r[3]+X[2]*x+Z[2]*z;return out;},
    tab(s){const k=Math.round(s*50);let t=len.get(k);if(!t){t=[0];const a=[0,0,0],b=[0,0,0],m=mx;S.at(k/50,0,0,a);for(let i=1;i<=32;i++){S.at(k/50,i/32*Math.PI,0,b);t.push(t[i-1]+Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]));a[0]=b[0];a[1]=b[1];a[2]=b[2];}len.set(k,t);}return t;}, // metres around the section, from the front
    arc(s,a){const t=S.tab(s),q=Math.abs(a)/Math.PI*32,i=Math.min(31,q|0);return Math.sign(a)*lerp(t[i],t[i+1],q-i);},
    ang(s,l){const t=S.tab(s),L=t[32];let k=0;while(l>L){l-=2*L;}while(l<-L){l+=2*L;}const m=Math.abs(l);let i=0;while(i<31&&t[i+1]<m)i++;k=(i+(m-t[i])/(t[i+1]-t[i]||1))/32*Math.PI;return Math.sign(l)*k;},
    on(s,a,lift=0,rot=0){const l0=S.arc(s,a),c=Math.cos(rot),q=Math.sin(rot);return (x,y,h,out)=>{const X1=x*c-y*q,Y1=x*q+y*c;return S.at(s+S.up*Y1,S.ang(s,l0+X1),lift+h,out);};}}; // map for slab(): x around, y up, h outwards
  return S;
}
const AY=[0,1,0],AZ=[0,0,1];
// flat map (or bent around a vertical axis with radius R) for slab(), in the space of the bone: faces +z
function flat(x=0,y=0,z=0,rx=0,ry=0,rz=0,R=0){const m=new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new V3(1,1,1)),v=new V3();
  const f=(a,b,h,o)=>{if(R)v.set(Math.sin(a/R)*(R+h),b,Math.cos(a/R)*(R+h)-R);else v.set(a,b,h);v.applyMatrix4(m);o[0]=v.x;o[1]=v.y;o[2]=v.z;return o;};f.loc=true;return f;}
// net of nu x nv points -> geometry; cen(j) = a point behind row j, tells the outside from the inside
function netGeo(pos,nu,nv,closed,uv,tint,cen,inv){
  const N=nu*nv,nor=new Float32Array(N*3),idx=[],at=(j,i)=>(j*nu+i)*3;let sg=0;
  for(let j=0;j<nv;j++){const j0=at(j?j-1:0,0),j1=at(j<nv-1?j+1:j,0),c=cen(j);for(let i=0;i<nu;i++){
    const k=at(j,i),l=(i?i-1:closed?nu-2:0)*3,r=(i<nu-1?i+1:closed?1:i)*3,o=at(j,0),a=j0+i*3,b=j1+i*3,
      ux=pos[o+r]-pos[o+l],uy=pos[o+r+1]-pos[o+l+1],uz=pos[o+r+2]-pos[o+l+2],vx=pos[b]-pos[a],vy=pos[b+1]-pos[a+1],vz=pos[b+2]-pos[a+2];
    let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const m=Math.hypot(x,y,z)||1;x/=m;y/=m;z/=m;nor[k]=x;nor[k+1]=y;nor[k+2]=z;sg+=x*(pos[k]-c[0])+y*(pos[k+1]-c[1])+z*(pos[k+2]-c[2]);}}
  if(inv)sg=-sg;if(sg<0)for(let i=0;i<N*3;i++)nor[i]=-nor[i];
  for(let j=0;j<nv-1;j++)for(let i=0;i<nu-1;i++){const a=j*nu+i,b=a+1,c=a+nu,d=c+1;if(sg>0)idx.push(a,b,c,b,d,c);else idx.push(a,c,b,b,c,d);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.userData.tint=tint;g.userData.uv=true;return g;
}
// o: sf(v,a) -> s when the rows are not level, af(s,t) -> angle when the columns are not straight, inv: seen from inside; n columns, m rows (or ss: list of s, or rows: [s, height]), a0/a1 (open strip instead of a closed tube), as: list of angles, seam: angle of the seam, f(s,a) -> height added, tint(s,a,p) -> [r,g,b], c0/c1: rounded ends (how far they stick out)
function tube(S,o={}){
  const s0=o.s0===undefined?S.s0:o.s0,s1=o.s1===undefined?S.s1:o.s1,m=o.m||6,R=[],open=o.a0!==undefined,A=o.as||[];
  const cap=(s,c,g)=>{const l=(c?lq([[.03,1],[.45,.89],[.85,.52]],[[.03,1],[.7,.7]],[[.03,.8]]):[[.03,1]]).map(q=>[s,0,q[0],q[1]*c*g]);R.push(...(g<0?l:l.reverse()));};
  if(o.c0!==undefined)cap(s0,o.c0,-1);if(o.rows)for(const q of o.rows)R.push([q[0],q[1],1,0]);else if(o.ss)for(const s of o.ss)R.push([s,0,1,0]);else for(let i=0;i<=m;i++)R.push([lerp(s0,s1,i/m),0,1,0]);if(o.c1!==undefined)cap(s1,o.c1,1);
  if(!o.as){const n=o.n||12,a0=open?o.a0:(o.seam===undefined?Math.PI:o.seam),a1=open?o.a1:a0+6.28319;for(let i=0;i<=n;i++)A.push(lerp(a0,a1,i/n));}
  const nu=A.length,rm=R[R.length>>1][0];S.row(o.sf?o.sf(rm,0):rm);const ur=(S.r[4]+S.r[5])*.5,pos=new Float32Array(nu*R.length*3),uv=new Float32Array(nu*R.length*2),p=[0,0,0],cs=[],tint=o.tint||o.f?new Float32Array(nu*R.length*3):null;let k=0,q=0,vl=0;
  for(const [s,h,sc,ps] of R){const k0=k;for(const t of A){const a=o.af?o.af(s,t):t,y=o.sf?o.sf(s,a):s,d=o.f?o.f(y,a):0;S.at(y,a,h+d,p,sc);for(let i=0;i<3;i++)pos[k+i]=p[i]+S.T[i]*ps*(i?1:S.mx);
      if(tint){const t=o.tint?o.tint(y,a,p):null,v=o.tint?1:clamp(1+d*38,.62,1.12);tint[k]=t?t[0]:v;tint[k+1]=t?t[1]:v;tint[k+2]=t?t[2]:v;}
      k+=3;uv[q]=a*ur;q+=2;}
    if(k0){let d=0;for(let i=k0;i<k;i+=3)d+=Math.hypot(pos[i]-pos[i-nu*3],pos[i+1]-pos[i-nu*3+1],pos[i+2]-pos[i-nu*3+2]);vl+=d/nu;}for(let i=k0/3;i<k/3;i++)uv[i*2+1]=vl;
    cs.push([S.r[1]*S.mx,S.r[2],S.r[3]]);}
  const g=netGeo(pos,nu,R.length,!open&&!o.as,uv,tint,j=>cs[j],o.inv);g.userData.ms=!o.loc;return g;
}
const band=(S,s0,s1,h,o={})=>tube(S,{rows:lq([[s0,-.002],[s0+(s1-s0)*.18,h*.95],[s1-(s1-s0)*.18,h*.95],[s1,-.002]],[[s0,0],[(s0+s1)/2,h*1.2],[s1,0]],[[s0,h*.4],[s1,h*.4]]),n:lq(14,8,6),...o});
// cushion w x h x t with round corners r on a map. ed: width of the rounded edge, dm: belly, tap: width of the top against the bottom, f(x,y) -> height added, wy(x,y) -> shift along y
function slab(M,w,h,t,o={}){
  const ed=Math.min(o.ed||t*.75,w*.4,h*.4),r=Math.min(o.r===undefined?Math.min(w,h)*.28:o.r,w/2,h/2),tap=o.tap||1,dm=o.dm===undefined?.12:o.dm;
  const ax=(l,d)=>{const e=ed/l*2,m=o.d||Math.max(1,Math.min(9,Math.round(l/(t<.012?lq(.03,.07,.2):lq(.055,.1,.2))))),L=lq(t>.012?[[0,0],[.22,.76],[1,1]]:[[0,0],[.7,1]],t>.03?[[0,0],[.3,.8],[1,1]]:[[0,0],[.6,1]],[[0,0],[.6,1]]).map(q=>[-1+q[0]*e,q[1]]);for(let i=1;i<m;i++)L.push([lerp(-1+e,1-e,i/m),1]);return L.concat(L.slice(0,-(m-1)||undefined).reverse().map(q=>[-q[0],q[1]]));};
  const X=ax(w),Y=ax(h),nu=X.length,nv=Y.length,pos=new Float32Array(nu*nv*3),uv=new Float32Array(nu*nv*2),p=[0,0,0],c=[0,0,0],tint=o.tint?new Float32Array(nu*nv*3):null;let k=0,q=0;M(0,0,-.05-w*.3,c);
  for(const [v,fv] of Y)for(const [u,fu] of X){let x=u*w/2,y=v*h/2;const cx=w/2-r,cy=h/2-r,dx=Math.abs(x)-cx,dy=Math.abs(y)-cy;if(dx>0&&dy>0&&r>0){const l=Math.max(dx,dy)/Math.hypot(dx,dy);x=Math.sign(x)*(cx+dx*l);y=Math.sign(y)*(cy+dy*l);}
    x*=lerp(1,tap,(y/h+.5));const e=Math.min(fu,fv);let z=e?t*(e+dm*(1-u*u)*(1-v*v)):-.004;if(e&&o.f)z+=o.f(x,y)*e;if(o.wy)y+=o.wy(x,y);M(x,y,z,p);pos[k]=p[0];pos[k+1]=p[1];pos[k+2]=p[2];
    if(tint){const T=o.tint(x,y);tint[k]=T[0];tint[k+1]=T[1];tint[k+2]=T[2];}k+=3;uv[q++]=x;uv[q++]=y;}
  const g=netGeo(pos,nu,nv,false,uv,tint,()=>c);g.userData.ms=!M.loc;return g;
}
// closed cushion centred in the origin. e: roundness of the section (2 = cylinder), r: radius of the ends
function pad(w,h,d,r=Math.min(w,h,d)*.4,o={}){
  const S=surf([[-h/2,0,-h/2,0,w/2,d/2,d/2,o.e||4],[h/2,0,h/2,0,w/2*(o.tap||1),d/2*(o.tap||1),d/2*(o.tap||1),o.e||4]]),b=Math.max(w,h,d)>.12,L=lq(b?[[1,0],[.45,.5],[0,1]]:[[.85,.12],[0,1]],[[.75,.2],[0,1]],[[.5,0],[0,1]]),q=Math.min(w,d)*.48,rs=[];
  for(const [i,j] of L)rs.push([-h/2+r*(1-Math.sqrt(1-i*i)),-r*i]);const e=rs.map(x=>[-x[0],x[1]]).reverse();if(o.m)for(let i=1;i<o.m;i++)rs.push([lerp(-h/2+r,h/2-r,i/o.m),0]);
  const g=tube(S,{rows:[[-h/2,-q],...rs,...e,[h/2,-q]],n:o.n||lq(b?12:8,6,5),f:o.f});if(!o.f)g.userData.tint=null;g.userData.ms=false;return g;
}
// flat strip through the points (straps, hoses with w = t). X: direction of its width
function strap(pts,w,t,o={}){let s=0;const K=pts.map((p,i)=>{if(i)s+=Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1],p[2]-pts[i-1][2]);return [s,p[0],p[1],p[2],(p[3]||1)*w/2,t/2,t/2,o.e||2.6];}),g=tube(surf(K,{X:o.X||[1,0,0],mx:o.mx}),{m:o.m||lq(pts.length*2-1,pts.length,pts.length-1),n:o.n||lq(6,5,4),c0:0,c1:0,f:o.f});g.userData.ms=!o.loc;return g;}
// rag, leaf, lock of hair: two-sided tapering strip hanging from the origin along -y, bent outwards (+z)
function leaf(w,l,b=.02,tw=0){const pos=[],uv=[],idx=[],n=lq(3,2,1);for(const k of[1,-1])for(let j=0;j<=n;j++){const v=j/n,q=w*.5*(1-v*v*.75);for(const s of[-1,1]){pos.push(s*q+tw*v*v,-l*v,b*Math.sin(v*2.6)+k*.001);uv.push(s*q,v*l);}}
  for(const k of[0,1])for(let j=0;j<n;j++){const a=(k*(n+1)+j)*2;if(k)idx.push(a,a+1,a+2,a+1,a+3,a+2);else idx.push(a,a+2,a+1,a+1,a+2,a+3);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();g.userData.uv=true;return g;}
const ball=(r,n=10)=>new THREE.SphereGeometry(r,Math.max(6,Math.round(n*lq(1,.7,.6))),Math.max(4,Math.round(n*lq(.7,.5,.4))));
// rucksack: flat against the shoulders (z), bulging behind; w, h, d outside sizes, y0 its bottom
const sack=(w,h,d,y0,z,e=2.7)=>surf([[0,0,y0,z,w*.36,d*.22,d*.50,e],[.12,0,y0+h*.05,z,w*.45,d*.26,d*.68,e],[.3,0,y0+h*.2,z,w*.5,d*.28,d*.76,e],[.6,0,y0+h*.55,z,w*.485,d*.28,d*.70,e],[.85,0,y0+h*.88,z,w*.44,d*.27,d*.60,e],[1,0,y0+h,z,w*.33,d*.2,d*.40,e]].map(k=>[k[2],...k.slice(1)]));
const nearL=(a,b,n)=>Array.from({length:n+1},(_,i)=>lerp(a,b,i/n));

/* ---------------------------------------------------------------- the body (rest pose: standing, arms down, metres, feet on y 0; x + = left) */
const wrTorso=(x,y)=>y<1.2?['hip','chest',smooth(.97,1.12,y)]:['chest','head',smooth(1.455,1.515,y)];
const wrLeg=s=>{const t=s>0?'thL':'thR',k=s>0?'shL':'shR',f=s>0?'ftL':'ftR';return (x,y)=>y>.7?['hip',t,smooth(.955,.80,y)]:y>.3?[t,k,smooth(.545,.435,y)]:[k,f,smooth(.135,.06,y)];};
const wrArm=s=>{const u=s>0?'uaL':'uaR',f=s>0?'faL':'faR';return (x,y)=>y>1.27?['chest',u,smooth(.115,.205,Math.abs(x)+Math.max(0,1.37-y)*.9)]:[u,f,smooth(1.175,1.075,y)];};
const BODY={
  torso:[[.825,0,.825,0,.070,.075,.090],[.86,0,.86,0,.140,.103,.124,2.3],[.92,0,.92,0,.172,.114,.130,2.4],[.99,0,.99,0,.163,.110,.114,2.4],[1.06,0,1.06,0,.150,.106,.100,2.4],[1.14,0,1.14,0,.154,.110,.102,2.4],[1.22,0,1.22,0,.167,.120,.109,2.5],[1.30,0,1.30,0,.181,.126,.117,2.5],[1.36,0,1.36,-.004,.186,.114,.114,2.4],[1.405,0,1.405,-.011,.168,.090,.098,2.2],[1.44,0,1.44,-.015,.116,.070,.080,2.1],[1.475,0,1.475,-.012,.074,.061,.067,2],[1.51,0,1.51,-.004,.060,.056,.060,2]],
  leg:[[0,.076,.965,0,.082,.092,.100],[.06,.086,.905,0,.092,.100,.116],[.14,.094,.825,0,.094,.102,.108],[.26,.096,.705,.004,.086,.096,.092],[.38,.095,.585,.004,.073,.080,.077],[.47,.095,.495,.004,.065,.070,.065],[.55,.095,.415,-.003,.063,.062,.075],[.64,.095,.325,-.006,.060,.056,.073],[.73,.095,.235,-.002,.056,.056,.062],[.775,.095,.19,0,.061,.063,.065],[.80,.095,.165,0,.057,.059,.061],[.815,.095,.15,0,.045,.048,.050]],
  arm:[[0,.095,1.392,-.008,.046,.058,.058],[.05,.142,1.404,-.007,.055,.062,.062],[.105,.188,1.385,-.004,.060,.066,.067],[.155,.206,1.335,-.002,.060,.067,.068],[.22,.206,1.27,0,.054,.062,.062],[.30,.202,1.19,0,.048,.055,.053],[.365,.199,1.125,0,.045,.050,.050],[.43,.197,1.06,.001,.048,.050,.048],[.52,.196,.97,.002,.042,.043,.043],[.585,.195,.905,.002,.036,.038,.038],[.605,.195,.885,.002,.030,.032,.032]],
  // the doctor (the whole figure is drawn a bit smaller)
  torsoF:[[.80,0,.80,0,.085,.07,.085],[.85,0,.85,0,.150,.096,.120,2.2],[.92,0,.92,0,.170,.104,.128,2.2],[.99,0,.99,0,.152,.098,.108,2.2],[1.06,0,1.06,0,.128,.092,.088,2.2],[1.14,0,1.14,0,.126,.094,.086,2.2],[1.22,0,1.22,.004,.140,.114,.090,2.2],[1.275,0,1.275,.006,.150,.126,.094,2.3],[1.34,0,1.34,0,.158,.106,.096,2.3],[1.39,0,1.39,-.009,.150,.078,.086,2.2],[1.43,0,1.43,-.014,.096,.058,.068,2.1],[1.465,0,1.465,-.012,.056,.049,.054,2],[1.51,0,1.51,-.004,.049,.047,.052,2]],
};
// folds: they gather where the cloth bunches up (g(s) = how much, metres)
const fold=(s,a,k,p)=>.6*Math.sin(s*k+1.8*Math.sin(a+p)+p)+.4*Math.sin(s*k*.57-2.4*Math.sin(a+p*2)+p*3);
const fLeg=p=>(s,a)=>(.0065*gs(s,.755,.05)+.004*gs(s,.45,.08)*(.6-.4*Math.cos(a))+.0045*gs(s,.09,.06)+.0016)*fold(s,a,88,p)*lq(1,.7,0);
const fArm=p=>(s,a)=>(.0045*gs(s,.35,.05)*(.75+.25*Math.cos(a))+.004*gs(s,.55,.04)+.003*gs(s,.16,.05)+.0013)*fold(s,a,96,p)*lq(1,.7,0);
const fTor=(s,a)=>(.004*gs(s,1.05,.05)+.0035*gs(s,.86,.05)+.0014)*fold(s,a,80,1)*lq(1,.6,0);
const SS={leg:()=>lq([0,.05,.10,.17,.25,.33,.39,.43,.465,.50,.55,.61,.66,.695,.72,.742,.762,.782,.80,.815],[0,.08,.2,.34,.43,.50,.60,.70,.76,.79,.815],[0,.12,.28,.44,.6,.75,.815]),
  arm:()=>lq([0,.045,.085,.12,.155,.20,.25,.295,.33,.36,.39,.43,.48,.52,.55,.575,.605],[0,.07,.13,.20,.29,.35,.40,.48,.56,.605],[0,.09,.16,.28,.37,.47,.605])};

// skull, seen as sections from the neck up, and the features of the face. Space of the head bone (chin .05, eyes .165, top .285)
const HEAD=[[-.06,0,-.06,-.016,.058,.056,.060,2],[0,0,0,-.016,.056,.055,.062,2],[.028,0,.028,-.014,.057,.064,.068,2.1],[.046,0,.046,-.010,.048,.091,.074,2.0],[.066,0,.066,-.008,.057,.097,.080,2.0],[.09,0,.09,-.008,.064,.097,.088,2.1],[.12,0,.12,-.008,.070,.097,.096,2.15],[.15,0,.15,-.008,.075,.097,.102,2.2],[.18,0,.18,-.008,.078,.099,.105,2.2],[.21,0,.21,-.008,.078,.098,.105,2.2],[.24,0,.24,-.008,.072,.090,.097,2.2],[.265,0,.265,-.008,.056,.071,.077,2.1],[.28,0,.28,-.008,.034,.044,.048,2],[.287,0,.287,-.008,.004,.004,.004,2]];
const face=(k=1,fem=0)=>(y,a)=>{ // k: how much shows through (1 = bare, less under a balaclava)
  if(Math.cos(a)<0)return 0;const x=Math.sin(a)*.078,X=Math.abs(x),t=clamp((.176-y)/.056,0,1),nz=y>.108&&y<.182?(.005+.019*t)*gs(x,0,.0065+.0045*t)*(y<.119?smooth(.108,.119,y):1)*smooth(.182,.17,y):0;
  return k*(nz*(fem?.85:1)+.006*gs(X,.0125,.0055)*gs(y,.119,.006)-.0155*gs(X,.030,.018)*gs(y,.164,.0125)+(fem?.002:.0060)*gs(X,.026,.02)*gs(y,.186,.0065)+(fem?.0055:.0062)*gs(X,.049,.014)*gs(y,.138,.013)-(fem?.004:.0065)*gs(X,.044,.013)*gs(y,.100,.016)-.0022*gs(X,.024+(.119-y)*.35,.0045)*gs(y,.110,.012)
    +(fem?.0055:.0042)*gs(x,0,.019)*(gs(y,.0985,.0035)+gs(y,.0885,.004))-.004*gs(x,0,.023)*gs(y,.0935,.0018)+(fem?.003:.006)*gs(x,0,.015)*gs(y,.06,.010)-.003*gs(x,0,.02)*gs(y,.077,.004)+(fem?0:.003)*gs(X,.052,.01)*gs(y,.068,.012));};
const headA=n=>{const l=[];for(let i=0;i<=n;i++){const t=i/n*2-1;l.push(Math.PI*(.42*t+.58*t*t*t));}return l;}; // more points on the face than on the nape
const headS=lq0=>lq0?[-.06,0,.03,.045,.056,.068,.078,.0845,.0885,.0935,.0985,.104,.111,.118,.126,.135,.144,.152,.159,.166,.173,.181,.189,.203,.225,.25,.27,.287]:[-.06,.02,.045,.06,.078,.0885,.0935,.0985,.109,.119,.135,.15,.165,.182,.21,.245,.287];
const SK=c=>{const C=new THREE.Color(c);return [C.r,C.g,C.b];};
function mkEyes(a,S,skin,o){ // eyes, lids, brows (and the ears of who wears no helmet)
  const cp=(r,n,q)=>new THREE.SphereGeometry(r,n,2,0,6.283,0,q);
  for(const s of[-1,1]){a('head',ball(.0125,12),0xc2b8ae,SF.eye,s*.0315,.1635,.0660,0,0,0,1.2,1,1);a('head',cp(.0127,lq(12,8),.50),o.iris||0x3b2616,SF.eye,s*.0315,.1635,.0661,1.60,s*-.03,0);if(!LD)a('head',cp(.0129,8,.22),0x050505,SF.eye,s*.0315,.1635,.0661,1.60,s*-.03,0);
    a('head',slab(S.on(.1865,s*.40,.0025,s*(o.fem?.12:.17)),.036,o.fem?.0055:.0085,.003,{r:.003,d:lq(3,1),wy:(x,y)=>-.0035*gs(s*x,.018,.012)}),o.brow||0x24170f,SF.cloth);
    // eyelids: two caps over the ball
    for(const u of[1,-1])a('head',new THREE.SphereGeometry(.0136,lq(10,7),lq(4,2),0,6.283,0,u>0?.99:.82),new THREE.Color(skin).multiplyScalar(u>0?.6:.8),SF.skin,s*.0315,.1635,.0656,u>0?.45:2.62,0,s*(u>0?-.12:.1),1.24,1,1);
    if(o.fem)a('head',pad(.012,.058,.034,.005,{e:2.2,m:3,f:(y,an)=>-.0035*gs(y,.004,.013)*(Math.cos(an-1.2)>0?1:0)}),skin,SF.skin,s*.079,.152,-.012,-.18,s*.35,s*-.08);}
}
function mkHead(a,skin,o={}){ // bare head: skin, eyes, ears. o: {fem (no helmet either), beard, S}
  const S=o.S||surf(HEAD,{o:[0,1.465,.012]}),fem=o.fem,sk=SK(skin),lip=fem?[.72,.30,.27]:[.74,.44,.38],F=face(1,fem);
  a('head',tube(S,{as:headA(lq(34,18,9)),ss:(LD>1?[-.06,.03,.05,.1,.16,.22,.265,.287]:headS(!LD)).filter(y=>fem||y<.24),f:F,tint:(y,an)=>{ // colour of the skin: lips, cheeks, brows, shadow of the beard
    const x=Math.sin(an)*.078,X=Math.abs(x),f=Math.cos(an)>0?1:0,l=f*Math.min(1,gs(x,0,.019)*(gs(y,.098,.005)+gs(y,.0885,.005))*1.2),ck=f*.14*gs(X,.046,.02)*gs(y,.128,.018),
      bd=o.beard?f*o.beard*smooth(.115,.095,y)*smooth(.03,.05,y)*(1-l)+(1-f)*0:0,e=f*.35*gs(X,.031,.016)*gs(y,.163,.010),k=(1-e)*(1-bd*.62)*lerp(.66,1,smooth(.034,.056,y+.02*(1-f)));
    return [k*lerp(1,lip[0],l)*(1+ck*.3),k*lerp(1,lip[1],l)*(1-ck*.55)*(1-bd*.06),k*lerp(1,lip[2],l)*(1-ck*.6)];}}),skin,SF.skin);
  if(LD<2)mkEyes(a,S,skin,o);
  return S;
}
function balaclava(a,col,S,skin){const c=SK(col),q=skin&&SK(skin),k=skin?1:.6,hole=(y,an)=>skin&&Math.cos(an)>0&&Math.abs(Math.sin(an))<.74&&y>.142&&y<.194;a('head',tube(S,{tint:skin?(y,an)=>hole(y,an)?q:c:null,as:headA(lq(22,13,8)),ss:(LD>1?[-.06,.03,.05,.1,.16,.24]:lq([-.06,-.02,.014,.034,.048,.066,.086,.105,.12,.137,.155,.175,.2,.24],[-.06,.01,.045,.08,.105,.125,.16,.2,.24],[])).flatMap(y=>!skin?y:y===.24?[.24,.265,.28,.287]:y===.155?[.147,.156,.165]:y===.175?[.175,.185]:y),f:(y,an)=>(hole(y,an)?0:.003)+face(k)(y,an)+(y<.05?.0025*fold(y,an,190,1):0)}),skin?0xffffff:col,SF.cloth);if(skin&&LD<2)mkEyes(a,S,skin,{});} // with a skin colour the eyes are uncovered

/* hands: the gloves of the first person view (39-weapon-kit.js) with fewer triangles, as seen from the wrist, which is where the forearm ends */
const HANDS={};
function handGeoOf(type){ // 'grip' right hand on a pistol grip, 'fore' left hand under a fore-end, 'fist' closed. Space of the hand bone: z forward, wrist in the origin. ax: direction of the forearm
  const k=type+LD;if(HANDS[k])return HANDS[k];const C=handCones(type),w=C.W1,ax=new V3(-(C.W1[0]-C.W0[0]),C.W1[1]-C.W0[1],-(C.W1[2]-C.W0[2])).normalize();let g;
  if(LD>1){g=ball(.043,8);g.scale(1,1.05,1.3);g.translate(-(C.W0[0]*.4-w[0]),C.W0[1]*.4-w[1],-(C.W0[2]*.3-w[2]));}
  else{ // palm in one piece, fingers as separate tubes that sink into it
    const pm=wBlob([...C.L.filter(c=>!c.f),{a:C.W0,b:[w[0]+(w[0]-C.W0[0])*.5,w[1]+(w[1]-C.W0[1])*.5,w[2]+(w[2]-C.W0[2])*.5],ra:.0235,rb:.0265,fin:'glv'}],LD?.022:.0155,LD?140:200),l=[pm],gl=pm.userData.fins.map(x=>x==='gla'?1:0);pm.userData={};
    for(const [f,p,r] of C.F){let s=0;const t=tube(surf(p.map((q,i)=>{if(i)s+=Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1],q[2]-p[i-1][2]);const k=r[Math.min(r.length-1,Math.round(i/(p.length-1)*(r.length-1)))];return [s,...q,k,k,k,2];}),{X:[0,1,0]}),{m:lq(p.length-1,Math.max(1,p.length-3)),n:lq(6,4),c1:r[r.length-1]});t.deleteAttribute('uv');t.userData={};l.push(t);for(let i=0;i<t.attributes.position.count;i++)gl.push(f==='gla'?1:0);}
    g=mergeGeometries(l);g.userData.gla=gl;g.translate(-w[0],-w[1],-w[2]);g.rotateY(Math.PI);}
  g.userData.ax=ax;g.userData.w=[-w[0],w[1],-w[2]];return HANDS[k]=g;
}
function mkHand(a,bone,type,col,sf,palm){const G=handGeoOf(type),g=G.clone(),l=G.userData.gla;g.userData={};if(l&&palm){const p=SK(palm),c=SK(col),t=g.userData.tint=new Float32Array(l.length*3);for(let i=0;i<l.length;i++)for(let j=0;j<3;j++)t[i*3+j]=l[i]?p[j]/Math.max(.004,c[j]):1;}a(bone,g,col,sf);}
function openHand(a,s,col,sf){ // relaxed bare hand along the arm (y), the palm towards the body, the thumb in front
  const bone=s>0?'haL':'haR',X=[0,0,1],mx=s;a(bone,tube(surf([[0,0,.02,0,.021,.019],[.02,0,0,0,.024,.018],[.05,0,-.03,0,.034,.017,.014],[.085,-.002,-.065,.001,.040,.014,.012],[.108,-.004,-.088,0,.037,.011,.010]],{X,mx}),{m:lq(5,3,2),n:lq(10,7,5),c1:.008,loc:1}),col,sf);
  if(LD>1){a(bone,pad(.02,.075,.07,.012),col,sf,s*-.012,-.115,0);return;}
  for(const [z,l,r] of[[.030,.070,.0085],[.0105,.078,.0088],[-.009,.072,.0085],[-.027,.056,.0076]])a(bone,tube(surf([[0,-.003,-.078,z,r,r*1.05],[l*.45,-.008,-.078-l*.45,z*1.04,r*.96,r],[l*.78,-.017,-.078-l*.75,z*1.04,r*.86,r*.9],[l,-.027,-.078-l*.92,z*1.03,r*.72,r*.75]],{X,mx}),{m:lq(4,2),n:lq(7,4),c1:r*.8,loc:1}),col,sf);
  a(bone,tube(surf([[0,-.004,-.022,.018,.013,.014],[.03,-.010,-.045,.038,.0115,.012],[.055,-.016,-.068,.047,.0095,.010],[.076,-.022,-.088,.049,.0075,.008]],{X:[1,0,0],mx}),{m:lq(4,2),n:lq(7,4),c1:.007,loc:1}),col,sf);
}
