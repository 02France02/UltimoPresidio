/* ================================================================== OBJECTIVE MARKERS: page elements on PC and phone (edge arrow when out of view), sprites in the headset */
const MK_COL={go:'#ffd27a',hold:'#ffd27a',hack:'#5fe0ff',bomb:'#ff8a5a',kill:'#ff5a4a',item:'#7aff9a',exit:'#7aff9a',idea:'#6fe3ff',eye:'#f4f4f4'},MK_ST=['#f0f0f0','#5ab4ff','#ff5a4a'];
const MK_GL={go:'M12 21L3 11H8.500V3H15.500V11H21Z',eye:GICON.eye,idea:'M12 2A7 7 0 0 0 8 14.500V17H16V14.500A7 7 0 0 0 12 2ZM8.500 18.500H15.500V20H8.500ZM10 21H14V22.500H10Z',hold:'M12 2L20 5V12Q19 18.500 12 22Q5 18.500 4 12V5Z',hack:'M2 4H22V17H14V19H17V21H7V19H10V17H2ZM4.500 6.500V14.500H19.500V6.500Z',bomb:'M10 7A7.500 7.500 0 1 0 15 9L17 6.500Q19 5 21 7L22.500 5.500Q19 1.500 15.500 5L13.500 7.500Z',kill:GICON.skull,item:'M12 2L21 12L12 22L3 12Z',exit:'M3 3H13V6H6V18H13V21H3ZM15 6L22 12L15 18V14H9V10H15Z'};
const marks=new Map(); // id -> {el,sp,...}
const _mv=new V3(),MKS={k:1},mkPos=[]; // k: same scale steps as --hz in the css
function mkDom(kind){
  const el=document.createElement('div'),L=kind.length===1;el.className='mk';
  el.innerHTML='<svg viewBox="-26 -26 52 52"><path class="ar" d="M0-31L7-22H-7Z"/><rect class="bx" x="-12" y="-12" width="24" height="24" transform="rotate(45)"/>'+(L?'<text y="6">'+kind+'</text>':'<path class="gl" fill-rule="evenodd" transform="translate(-8.500 -8.500) scale(.71)" d="'+(MK_GL[kind]||MK_GL.item)+'"/>')+'<circle class="pr" r="22" stroke-dasharray="138.2" stroke-dashoffset="138.2"/></svg><p></p>';
  $('mks').append(el);const p=el.lastChild,ds=document.createElement('b'),lb=document.createElement('span');p.append(ds,lb);return {el,ds,lb,ar:el.querySelector('.ar'),pr:el.querySelector('.pr')};
}
function mkSprite(){const cv=document.createElement('canvas');cv.width=cv.height=192;const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,depthTest:false,transparent:true,fog:false,toneMapped:false}));sp.renderOrder=900;scene.add(sp);return {cv,tx,sp};}
function mkFree(k){if(k.el)k.el.remove();if(k.sp){scene.remove(k.sp);k.tx.dispose();k.sp.material.dispose();}}
function updateMarkers(){
  const seen=new Set(),st=game.state,vr=VR.on,on=st==='playing'||st==='down'||(st==='paused'&&(vr||MP.on)),Wd=vpW,Hd=vpH;
  if(on&&game.ob.m.length){camera.updateMatrixWorld();mkPos.length=0;MKS.k=TOUCH?1:Hd>=1700?2:Hd>=1200?1.5:Hd>=900?1.2:1;
    for(const e of game.ob.m){
      const [id,kind,x,y,z,label,pr,s]=e,key=id+(vr?'|v':'|')+kind;seen.add(key);let k=marks.get(key);if(!k){k=vr?mkSprite():mkDom(kind);marks.set(key,k);}
      const col=mkCol(e),d=Math.round(Math.hypot(x-player.pos.x,z-player.pos.z)),p=_hq(pr);
      if(vr){k.sp.position.set(x,y,z);const q=Math.max(1,k.sp.position.distanceTo(eyeW))*.13;k.sp.scale.set(q,q,1);
        const ky=[label,p,s,d].join('|');if(ky!==k.k){k.k=ky;mkPaint(k,kind,col,label,p,d,s);}continue;}
      _mv.set(x,y,z).applyMatrix4(camera.matrixWorldInverse);const back=_mv.z>-.1;let vx=_mv.x,vy=_mv.y;
      if(!back){_mv.applyMatrix4(camera.projectionMatrix);vx=_mv.x*Wd/2;vy=-_mv.y*Hd/2;}else{const l=Math.hypot(vx,vy)||1;vx=vx/l*Wd*2;vy=Math.max(.15,-vy/l)*Hd*2;} // behind you: at the bottom edge, on the shorter side
      const ax=Wd/2-(TOUCH?70:64),ay=Hd/2-(vy<0?(TOUCH?100:150):TOUCH?110:150)*MKS.k,m=Math.max(Math.abs(vx)/ax,Math.abs(vy)/ay),off=m>1;if(off){vx/=m;vy/=m;if(vx<-Wd/2+290*MKS.k)vy=Math.max(vy,-Hd/2+(TOUCH?232:300)*MKS.k);} // clear of the objective panel
      if(TOUCH&&(SET.lefty?-vx:vx)>Wd/2-250)vy=Math.min(vy,-60); // and of the buttons
      for(let i=0;i<3&&mkPos.some(q=>Math.abs(q[0]-vx)<56&&Math.abs(q[1]-vy)<58);i++)vy-=60;mkPos.push([vx,vy]);
      k.el.style.transform='translate('+(Wd/2+vx).toFixed(1)+'px,'+(Hd/2+vy).toFixed(1)+'px)';
      const near=!off&&Math.hypot(vx,vy)<Hd*.09,op=near?(adsT>.4?.15:.6):off?.92:1;if(k.op!==op){k.op=op;k.el.style.opacity=op;}
      if(off)k.ar.setAttribute('transform','rotate('+Math.round(Math.atan2(vx,-vy)*57.3)+')');
      if(k.off!==off||k.s!==s){k.off=off;k.s=s;k.el.className='mk s'+(s||0)+(off?' off':'');}
      if(k.col!==col){k.col=col;k.el.style.setProperty('--mc',col);}if(k.d!==d){k.d=d;k.ds.textContent=d+' m';}if(k.l!==label){k.l=label;k.lb.textContent=label||'';}
      if(k.p!==p){k.p=p;k.pr.style.strokeDashoffset=138.2*(1-p);}
    }}
  for(const [id,k] of marks)if(!seen.has(id)){mkFree(k);marks.delete(id);}
}
function mkPaint(k,kind,col,label,p,d,s){ // sprite of the headset
  const c=k.cv.getContext('2d');c.clearRect(0,0,192,192);c.save();c.translate(96,66);c.save();c.rotate(Math.PI/4);c.fillStyle=s===1?'rgba(20,90,180,.7)':s===2?'rgba(180,30,15,.7)':'rgba(6,10,14,.7)';c.fillRect(-30,-30,60,60);c.strokeStyle=col;c.lineWidth=5;c.strokeRect(-30,-30,60,60);c.restore();
  if(p>0){c.beginPath();c.arc(0,0,56,-Math.PI/2,-Math.PI/2+6.283*p);c.strokeStyle=col;c.lineWidth=8;c.stroke();}
  c.textAlign='center';if(kind.length===1){c.fillStyle=s?'#fff':col;c.font='bold 44px sans-serif';c.fillText(kind,0,16);}else drawIcon(c,MK_GL[kind]||MK_GL.item,-21,-21,42,24,col);
  c.restore();c.textAlign='center';c.lineWidth=5;c.strokeStyle='rgba(0,0,0,.85)';c.font='bold 25px sans-serif';const a=d+' m';c.strokeText(a,96,152);c.fillStyle='#fff';c.fillText(a,96,152);
  if(label){c.font='bold 20px sans-serif';c.strokeText(label,96,178,188);c.fillStyle=col;c.fillText(label,96,178,188);}k.tx.needsUpdate=true;
}
