/* ================================================================== AUDIO */
let AMB='wind'; // ambience of the map
function setAmbience(id){AMB=id;}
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
  { // outdoor ambience: soft wind, cutoff and level drifting slowly (replaces the flat noise bed)
    const s=AC.createBufferSource();s.buffer=noiseBuf;s.loop=true;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=550;f.Q.value=.5;const g=AC.createGain();g.gain.value=.03;
    for(const [rate,depth,param] of [[.07,250,f.frequency],[.11,.015,g.gain]]){const l=AC.createOscillator(),d=AC.createGain();l.frequency.value=rate;d.gain.value=depth;l.connect(d);d.connect(param);l.start();}
    s.connect(f);f.connect(g);g.connect(master);s.start();}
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

