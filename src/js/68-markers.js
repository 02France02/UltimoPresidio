/* ================================================================== OBJECTIVE MARKERS (3D sprites: the same on PC, phone and headset) */
const MK_COL={go:'#ffd27a',hold:'#ffd27a',hack:'#5fe0ff',bomb:'#ff6a4a',kill:'#ff4a3a',item:'#7aff9a',exit:'#7aff9a'},MK_ST=['#e8e8e8','#5ab4ff','#ff5a4a'];
const marks=new Map(); // id -> {sp,cv,key}
function updateMarkers(){
  const seen=new Set();
  if(game.state==='playing'||game.state==='down'||game.state==='paused')for(const e of game.ob.m){
    const [id,kind,x,y,z,label,pr,st]=e;seen.add(id);let k=marks.get(id);
    if(!k){const cv=document.createElement('canvas');cv.width=128;cv.height=128;const tx=new THREE.CanvasTexture(cv);
      k={cv,tx,sp:new THREE.Sprite(new THREE.SpriteMaterial({map:tx,depthTest:false,transparent:true,fog:false,toneMapped:false})),key:''};k.sp.renderOrder=900;scene.add(k.sp);marks.set(id,k);}
    k.sp.position.set(x,y,z);const d=Math.hypot(x-player.pos.x,z-player.pos.z),s=Math.max(1,k.sp.position.distanceTo(eyeW))*.085;k.sp.scale.set(s,s,1);
    const key=kind+'|'+label+'|'+Math.round((pr||0)*40)+'|'+(st||0)+'|'+Math.round(d);
    if(key!==k.key){k.key=key;const c=k.cv.getContext('2d'),col=kind.length===1?MK_ST[st||0]:MK_COL[kind]||'#fff';
      c.clearRect(0,0,128,128);c.save();c.translate(64,48);c.rotate(Math.PI/4);c.fillStyle='rgba(5,8,12,.6)';c.fillRect(-22,-22,44,44);c.strokeStyle=col;c.lineWidth=4;c.strokeRect(-22,-22,44,44);c.restore();
      if(pr>0){c.beginPath();c.arc(64,48,40,-Math.PI/2,-Math.PI/2+6.283*pr);c.strokeStyle=col;c.lineWidth=6;c.stroke();}
      c.textAlign='center';c.fillStyle=col;c.font='bold 26px sans-serif';c.fillText(kind.length===1?kind:{go:'▼',hold:'◎',hack:'⌨',bomb:'✸',kill:'✕',item:'◆',exit:'➤'}[kind]||'•',64,57);
      c.font='bold 17px sans-serif';c.lineWidth=4;c.strokeStyle='rgba(0,0,0,.8)';const s=(label?label+' ':'')+Math.round(d)+' m';c.strokeText(s,64,112);c.fillStyle='#fff';c.fillText(s,64,112);k.tx.needsUpdate=true;}
  }
  for(const [id,k] of marks)if(!seen.has(id)){scene.remove(k.sp);k.tx.dispose();k.sp.material.dispose();marks.delete(id);}
}
