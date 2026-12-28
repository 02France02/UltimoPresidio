/* ================================================================== PARTICLES */
class PSys{
  constructor(max,additive){this.max=max;this.additive=additive;this.list=[];this.pos=new Float32Array(max*3);this.col=new Float32Array(max*4);this.siz=new Float32Array(max);
    const g=this.geo=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.BufferAttribute(this.pos,3));g.setAttribute('pcolor',new THREE.BufferAttribute(this.col,4));g.setAttribute('psize',new THREE.BufferAttribute(this.siz,1));
    this.mat=new THREE.ShaderMaterial({uniforms:{uScale:{value:600}},transparent:true,depthWrite:false,blending:additive?THREE.AdditiveBlending:THREE.NormalBlending,
      vertexShader:`attribute vec4 pcolor;attribute float psize;uniform float uScale;varying vec4 vC;void main(){vC=pcolor;vec4 mv=modelViewMatrix*vec4(position,1.0);gl_PointSize=psize*uScale/max(0.1,-mv.z);gl_Position=projectionMatrix*mv;}`,
      fragmentShader:`varying vec4 vC;void main(){float d=length(gl_PointCoord-0.5);float a=smoothstep(0.5,0.05,d);gl_FragColor=vec4(vC.rgb,vC.a*a);}`});
    this.pts=new THREE.Points(g,this.mat);this.pts.frustumCulled=false;g.setDrawRange(0,0);scene.add(this.pts);}
  add(x,y,z,vx,vy,vz,ttl,s0,s1,r,g,b,a,grav=0,drag=0){if(this.list.length>=this.max)this.list.shift();this.list.push({x,y,z,vx,vy,vz,t:0,ttl,s0,s1,r,g,b,a,grav,drag});}
  update(dt){const L=this.list;let n=0;
    for(let i=0;i<L.length;i++){const p=L[i];p.t+=dt;if(p.t>=p.ttl)continue;const k=Math.exp(-p.drag*dt);
      p.vx*=k;p.vy=p.vy*k-p.grav*dt;p.vz*=k;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
      if(p.grav>0&&p.y<.03){p.y=.03;p.vy*=-.3;p.vx*=.6;p.vz*=.6;}
      const f=p.t/p.ttl;this.pos[n*3]=p.x;this.pos[n*3+1]=p.y;this.pos[n*3+2]=p.z;
      this.col[n*4]=p.r;this.col[n*4+1]=p.g;this.col[n*4+2]=p.b;this.col[n*4+3]=p.a*(1-f)*(this.additive?1:Math.min(1,f*10));
      this.siz[n]=lerp(p.s0,p.s1,f);L[n++]=p;}
    L.length=n;const g=this.geo;g.attributes.position.needsUpdate=g.attributes.pcolor.needsUpdate=g.attributes.psize.needsUpdate=true;g.setDrawRange(0,n);}
}
const smoke=new PSys(700,false), fire=new PSys(900,true);
const _rv=new V3();
function rsphere(s){_rv.set(Math.random()*2-1,Math.random()*2-1,Math.random()*2-1);if(_rv.lengthSq()>1)return rsphere(s);return _rv.multiplyScalar(s);}
function sparks(p,n,speed,nrm){for(let i=0;i<n;i++){const v=rsphere(speed);if(nrm)v.addScaledVector(nrm,speed*.7);
  fire.add(p.x,p.y,p.z,v.x,v.y,v.z,rand(.2,.6),.07,.02,9,5.5,2,1,9,.5);}}
function dust(p,nrm,r,g,b,n=5){for(let i=0;i<n;i++){const v=rsphere(.8);v.addScaledVector(nrm,rand(.5,2));
  smoke.add(p.x,p.y,p.z,v.x,v.y,v.z,rand(.4,.9),.12,rand(.5,.9),r,g,b,.45,-.2,2);}}

// transient lights
const flashes=[];for(let i=0;i<3;i++){const l=new THREE.PointLight(0xffaa55,0,34,2);scene.add(l);flashes.push({l,t:1,dur:1,peak:0});}
function flashLight(p,peak,dur,color=0xffa050){let f=flashes[0];for(const x of flashes)if(x.t/x.dur>f.t/f.dur)f=x;f.l.position.copy(p);f.l.color.set(color);f.peak=peak;f.dur=dur;f.t=0;}

// decals
const decalGeo=new THREE.PlaneGeometry(1,1);
const holeMat=new THREE.MeshBasicMaterial({map:T.hole,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
const scorchMat=new THREE.MeshBasicMaterial({map:T.scorch,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
const decals=[];let decalI=0;
for(let i=0;i<90;i++){const m=new THREE.Mesh(decalGeo,holeMat);m.visible=false;scene.add(m);decals.push(m);}
const scorches=[];let scorchI=0;
for(let i=0;i<24;i++){const m=new THREE.Mesh(decalGeo,scorchMat);m.visible=false;m.rotation.x=-Math.PI/2;scene.add(m);scorches.push(m);}
const _dv=new V3();
const bloodMat=new THREE.MeshBasicMaterial({map:T.blood,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
const bloods=[];let bloodI=0;for(let i=0;i<50;i++){const m=new THREE.Mesh(decalGeo,bloodMat);m.visible=false;m.rotation.x=-Math.PI/2;scene.add(m);bloods.push(m);}
function addBlood(x,z,size){const m=bloods[bloodI++%bloods.length];m.position.set(x,.016,z);m.rotation.z=Math.random()*6.28;m.scale.setScalar(size);m.visible=true;}
function bloodSpray(p,dir,n){for(let i=0;i<n;i++){const v=rsphere(1.6);smoke.add(p.x,p.y,p.z,v.x+(dir?dir.x*2.5:0),v.y+1.2+(dir?dir.y*1.5:0),v.z+(dir?dir.z*2.5:0),rand(.35,.8),.05,.2,.55,.02,.02,.85,9,1.4);}}
function bloodSplat(p){bloodSpray({x:p.x,y:p.y+1.2,z:p.z},null,18);addBlood(p.x,p.z,rand(1.6,2.4));addBlood(p.x+rand(-.8,.8),p.z+rand(-.8,.8),rand(.7,1.2));}
function addDecal(p,n,size){const m=decals[decalI++%decals.length];m.position.copy(p).addScaledVector(n,.006);m.lookAt(_dv.copy(p).add(n));m.rotateZ(Math.random()*6.28);m.scale.setScalar(size);m.visible=true;}
function addScorch(x,z,y,size){const m=scorches[scorchI++%scorches.length];m.position.set(x,y+.014,z);m.scale.setScalar(size);m.visible=true;}

// tracers
const tracerGeo=new THREE.CylinderGeometry(.012,.012,1,5);tracerGeo.rotateX(Math.PI/2);
const tracerMat=new THREE.MeshBasicMaterial({color:new THREE.Color(7,4.6,2),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});
const tracers=[];for(let i=0;i<28;i++){const m=new THREE.Mesh(tracerGeo,tracerMat);m.visible=false;m.frustumCulled=false;scene.add(m);tracers.push({m,from:new V3(),to:new V3(),t:0,dur:0,dist:0,on:false});}
function addTracer(from,to){const tr=tracers.find(t=>!t.on);if(!tr)return;tr.from.copy(from);tr.to.copy(to);tr.dist=from.distanceTo(to);if(tr.dist<3)return;tr.dur=tr.dist/260;tr.t=0;tr.on=true;tr.m.visible=true;}

