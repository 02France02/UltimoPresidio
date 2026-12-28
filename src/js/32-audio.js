/* ================================================================== AUDIO */
let AMB='wind'; // ambience of the map
// Quiet bed of each map: soft wind (f = cutoff, g = level) and/or rain. Always low: the shots must stay in front, nothing must hum.
const AMBS={wind:{f:550,g:.03},snow:{f:430,g:.026},desert:{f:640,g:.022},city:{f:320,g:.012},rain:{f:300,g:.008,rain:.25}};
// far away, seldom and quiet events: [min,max] seconds between two
const AMB_EV={
  wind:[25,60,[()=>sTone(.9,{type:'triangle',f0:310,f1:250,gain:.012,att:.3,pan:rand(-.8,.8)})]],
  snow:[20,50,[()=>sNoise(1.8,{type:'bandpass',f0:380,f1:620,q:2,gain:.05,att:.8,pan:rand(-.7,.7)})]],
  desert:[18,45,[()=>sNoise(1.8,{type:'bandpass',f0:700,f1:1100,q:1.2,gain:.035,att:.7,pan:rand(-.7,.7)}),()=>sTone(.7,{type:'triangle',f0:420,f1:330,gain:.012,att:.2,pan:rand(-.8,.8)})]],
};
AMB_EV.city=AMB_EV.rain=[22,55,[
  ()=>{const p=rand(-.7,.7);sTone(2.4,{type:'triangle',f0:104,f1:101,gain:.05,att:.6,pan:p});sTone(2.4,{f0:156,f1:152,gain:.03,att:.7,pan:p});}, // ship
  ()=>{const p=rand(-.8,.8);for(const d of[0,.9])sTone(1.6,{f0:655,f1:650,gain:.014,delay:d,pan:p});},                                          // buoy bell
  ()=>{const p=rand(-.8,.8);for(const d of[0,.32])sNoise(.13,{type:'bandpass',f0:620,f1:420,q:3,gain:.06,delay:d,pan:p});},                      // dog
  ()=>sNoise(.35,{type:'bandpass',f0:900,f1:500,q:2,gain:.03,att:.05,pan:rand(-.8,.8)})]];                                                       // shutter
let ambBed=null,ambT=20,rainBuf=null;
function setAmbience(id){AMB=AMBS[id]?id:'wind';ambT=rand(12,30);if(AC)ambStart();}
function mkRain(){ // four seconds of single soft drops over a very faint hiss: not white noise
  const sr=AC.sampleRate,n=sr*4,b=AC.createBuffer(2,n,sr);
  for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let a=0,c=0;for(let i=0;i<n;i++){a+=((Math.random()*2-1)-a)*.22;c+=(a-c)*.3;d[i]=c*.10;}
    for(let k=0;k<1500;k++){const p=(Math.random()*n)|0,f=(700+Math.random()*2300)*6.283/sr,dc=sr*(.002+Math.random()*.006),g=.02+.16*Math.pow(Math.random(),5),l=(dc*5)|0;for(let i=0;i<l;i++)d[(p+i)%n]+=Math.sin(i*f)*Math.exp(-i/dc)*Math.min(1,i/25)*g;}}
  return b;
}
function ambStart(){
  const t=AC.currentTime,A=AMBS[AMB],o=ambBed;if(o){o.out.gain.setTargetAtTime(0,t,.5);for(const s of o.src)s.stop(t+3);}
  const out=AC.createGain(),src=[];out.gain.value=0;out.gain.setTargetAtTime(1,t,.9);out.connect(masterG);
  { // outdoor air: soft wind, cutoff and level drifting slowly
    const s=AC.createBufferSource();s.buffer=noiseBuf;s.loop=true;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=A.f;f.Q.value=.5;const g=AC.createGain();g.gain.value=A.g;
    for(const [rate,depth,param] of [[.07,A.f*.45,f.frequency],[.11,A.g*.5,g.gain]]){const l=AC.createOscillator(),d=AC.createGain();l.frequency.value=rate;d.gain.value=depth;l.connect(d);d.connect(param);l.start();src.push(l);}
    s.connect(f);f.connect(g);g.connect(out);s.start();src.push(s);}
  let lp=null;if(A.rain){const s=AC.createBufferSource();s.buffer=rainBuf||(rainBuf=mkRain());s.loop=true;lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2100;lp.Q.value=.3;const g=AC.createGain();g.gain.value=A.rain;s.connect(lp);lp.connect(g);g.connect(out);s.start();src.push(s);}
  ambBed={out,src,lp,roof:-1};
}
function ambTick(dt){ // rare events; under a roof the rain sounds muffled
  if(!AC||!ambBed)return;if(ambBed.lp&&Math.abs(WX.roof-ambBed.roof)>.08){ambBed.roof=WX.roof;ambBed.lp.frequency.setTargetAtTime(lerp(2100,450,WX.roof),AC.currentTime,.2);}
  if(game.state!=='playing')return;ambT-=dt;if(ambT>0)return;const E=AMB_EV[AMB];ambT=rand(E[0],E[1]);E[2][(Math.random()*E[2].length)|0]();
}
let AC=null,sfxBus,noiseBuf,masterG=null;
function initAudio(){
  if(AC){AC.resume();return;}
  try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){return;}
  const master=AC.createGain();masterG=master;master.gain.value=SET.vol;const comp=AC.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=6;master.connect(comp);comp.connect(AC.destination);
  sfxBus=AC.createGain();sfxBus.connect(master);
  const sr=AC.sampleRate,len=Math.floor(sr*2.6),ir=AC.createBuffer(2,len,sr);
  for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);let lp=0;for(let i=0;i<len;i++){const t=i/len;lp+=((Math.random()*2-1)-lp)*(.55-.45*t);d[i]=lp*Math.pow(1-t,3.4);}}
  const conv=AC.createConvolver();conv.buffer=ir;const wet=AC.createGain();wet.gain.value=.4;sfxBus.connect(conv);conv.connect(wet);wet.connect(master);
  noiseBuf=AC.createBuffer(1,sr*2,sr);{const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}
  ambStart();
}
function aOut(node,pan){if(pan&&VR.on&&AC.createPanner){const p=AC.createPanner();p.panningModel='HRTF';p.refDistance=3;if(p.positionX){p.positionX.value=clamp(pan,-1,1)*4;p.positionY.value=0;p.positionZ.value=-1.5;}else p.setPosition(clamp(pan,-1,1)*4,0,-1.5);node.connect(p);p.connect(sfxBus);} // spatial in the headset
  else if(pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=clamp(pan,-1,1);node.connect(p);p.connect(sfxBus);}else node.connect(sfxBus);}
function aEnv(g,t,peak,dur,att=.002){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(peak,.0002),t+att);g.gain.exponentialRampToValueAtTime(.0001,t+dur);}
function sNoise(dur,o={}){if(!AC)return;const t=AC.currentTime+(o.delay||0),s=AC.createBufferSource();s.buffer=noiseBuf;
  const f=AC.createBiquadFilter();f.type=o.type||'lowpass';f.frequency.setValueAtTime(o.f0||1000,t);f.frequency.exponentialRampToValueAtTime(o.f1||o.f0||1000,t+dur);f.Q.value=o.q||.7;
  const g=AC.createGain();aEnv(g,t,o.gain||1,dur,o.att);s.connect(f);f.connect(g);aOut(g,o.pan);s.start(t,Math.random());s.stop(t+dur+.05);}
function sTone(dur,o={}){if(!AC)return;const t=AC.currentTime+(o.delay||0),s=AC.createOscillator();s.type=o.type||'sine';
  s.frequency.setValueAtTime(o.f0||200,t);s.frequency.exponentialRampToValueAtTime(o.f1||o.f0||200,t+dur);
  const g=AC.createGain();aEnv(g,t,o.gain||1,dur,o.att);s.connect(g);aOut(g,o.pan);s.start(t);s.stop(t+dur+.05);}
const SND={
  rifle(){sNoise(.14,{type:'highpass',f0:1900,f1:900,gain:.5});sNoise(.26,{f0:2800,f1:320,gain:.95});sTone(.11,{f0:170,f1:55,gain:.8});},
  shotgun(){sNoise(.5,{f0:2300,f1:140,gain:1.3});sNoise(.2,{type:'highpass',f0:1200,gain:.5});sTone(.22,{f0:125,f1:38,gain:1.1});},
  pistol(){sNoise(.2,{f0:3400,f1:420,gain:.85});sNoise(.08,{type:'highpass',f0:2600,gain:.5});sTone(.09,{f0:210,f1:70,gain:.6});},
  click(g=.3,f=3000,d=0){sNoise(.035,{type:'bandpass',f0:f,q:3,gain:g,delay:d});},
  boom(dist){const g=1/(1+dist*.045);sNoise(1.7,{f0:900,f1:45,gain:1.7*g});sTone(.75,{f0:72,f1:27,gain:1.4*g});sNoise(.25,{type:'highpass',f0:800,gain:.5*g});},
  bolt(dist,pan){const g=1/(1+dist*.09);sTone(.14,{type:'sawtooth',f0:1500,f1:230,gain:.16*g,pan});sNoise(.08,{type:'bandpass',f0:2600,q:2,gain:.22*g,pan});},
  hit(){sNoise(.04,{type:'bandpass',f0:5200,q:4,gain:.22});sTone(.05,{type:'triangle',f0:1900,f1:1500,gain:.1});},
  kill(){sTone(.09,{type:'triangle',f0:880,f1:1320,gain:.2});sTone(.12,{type:'triangle',f0:1320,f1:1760,gain:.16,delay:.07});},
  hurt(){sNoise(.2,{f0:520,f1:110,gain:.9});sTone(.15,{f0:110,f1:60,gain:.5});},
  step(){sNoise(.07,{f0:440,f1:150,gain:.2});},
  land(){sNoise(.12,{f0:380,f1:90,gain:.4});},
  pickup(){sTone(.1,{type:'triangle',f0:660,gain:.2});sTone(.16,{type:'triangle',f0:990,gain:.2,delay:.08});},
  shell(d){sTone(.05,{f0:4300+Math.random()*900,f1:3900,gain:.035,delay:d});},
  impact(dist){const g=.25/(1+dist*.12);sNoise(.05,{type:'bandpass',f0:2200+Math.random()*1500,q:2,gain:g});},
  beep(dist){sTone(.06,{type:'square',f0:1800,gain:.07/(1+dist*.1)});},
  shield(broke){sTone(.12,{type:'triangle',f0:1500,f1:600,gain:.2});sNoise(.09,{type:'bandpass',f0:3200,q:3,gain:.25});if(broke)sTone(.35,{type:'sawtooth',f0:420,f1:80,gain:.22});},
  shieldUp(){sTone(.35,{f0:500,f1:1500,gain:.2});sTone(.25,{type:'triangle',f0:1000,f1:2000,gain:.1,delay:.1});},
  adren(){sTone(.3,{type:'sawtooth',f0:180,f1:900,gain:.12});sNoise(.12,{type:'highpass',f0:2500,gain:.2});sTone(.12,{f0:70,f1:55,gain:.5,delay:.3});sTone(.12,{f0:70,f1:55,gain:.5,delay:.5});},
  armor(){sNoise(.18,{f0:1200,f1:300,gain:.5});sTone(.2,{type:'square',f0:320,f1:190,gain:.08});sTone(.4,{type:'triangle',f0:660,f1:990,gain:.15,delay:.12});},
  clang(){sTone(.12,{type:'square',f0:1800,f1:900,gain:.1});sNoise(.05,{type:'bandpass',f0:3500,q:4,gain:.3});},
  npcShot(dist,pan){const g=1/(1+dist*.06);sNoise(.12,{f0:2600,f1:600,gain:.35*g,pan});sTone(.07,{f0:150,f1:60,gain:.3*g,pan});},
  knife(){sNoise(.12,{type:'highpass',f0:1500,f1:3500,gain:.3});},
  crash(dist){const g=.5/(1+dist*.08);sNoise(.25,{f0:1800,f1:300,gain:g});sNoise(.08,{type:'bandpass',f0:900,q:1.5,gain:g*.8});},
};

