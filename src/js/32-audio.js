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
// ---- weapon sounds: computed once into a buffer (crack + body + thump + dark tail with two echoes), then played with a slightly different pitch every time
// len, crack [gain,decay], body [gain,from Hz,to Hz,decay], thump [gain,from Hz,to Hz,decay], tail [gain,decay], drive, vol
const SHOTS={
  rifle:{len:.75,crack:[.9,.010],body:[1.5,5200,520,.060],thump:[1.0,165,52,.060],tail:[.55,.20],drive:1.7,vol:.80,mech:[.045,2600,.10]},
  carbine:{len:.7,crack:[1.1,.008],body:[1.3,6400,700,.046],thump:[.8,190,64,.048],tail:[.45,.18],drive:1.6,vol:.74,mech:[.035,3100,.10]},
  smg:{len:.5,crack:[.8,.006],body:[1.2,4300,750,.034],thump:[.65,225,85,.034],tail:[.26,.12],drive:1.5,vol:.60,mech:[.028,3500,.14]},
  lmg:{len:.85,crack:[.8,.012],body:[1.7,4200,380,.075],thump:[1.3,140,44,.080],tail:[.60,.23],drive:2.0,vol:.84,mech:[.040,1900,.14]},
  sniper:{len:1.9,crack:[1.5,.014],body:[2.0,7000,300,.110],thump:[1.5,125,33,.140],tail:[1.0,.52],drive:2.4,vol:1.15},
  shotgun:{len:1.2,crack:[.8,.018],body:[2.2,3800,240,.120],thump:[1.6,118,36,.125],tail:[.75,.32],drive:2.3,vol:1.05},
  pistol:{len:.55,crack:[1.0,.008],body:[1.2,4800,820,.040],thump:[.75,215,78,.044],tail:[.30,.14],drive:1.5,vol:.68,mech:[.030,3300,.10]},
  magnum:{len:1.2,crack:[1.3,.013],body:[1.8,5600,380,.085],thump:[1.4,150,40,.110],tail:[.70,.33],drive:2.1,vol:1.0},
  launcher:{len:1.5,crack:[.35,.030],body:[1.8,2100,260,.260],thump:[1.5,96,30,.180],tail:[.80,.45],drive:1.6,vol:1.0},
  quiet:{len:.32,crack:[.22,.006],body:[.9,2300,600,.038],thump:[.55,170,80,.030],tail:[.08,.06],drive:1.1,vol:.46,mech:[.022,2900,.20]},
};
const FOLEY={ // little mechanical sounds: hits [time, Hz, decay, gain, noise share]; slide [from s, to s, Hz, gain]
  out:{h:[[.0,1500,.018,.7,.6],[.05,900,.02,.4,.5]],s:[.01,.10,2600,.16]},in:{h:[[.03,780,.030,.9,.5],[.062,1750,.022,.9,.5]],s:[0,.03,2000,.14]},tap:{h:[[0,420,.03,.9,.7],[.012,1300,.014,.4,.5]]},
  rack:{h:[[.01,1200,.02,.5,.5],[.10,900,.024,.6,.6],[.155,1500,.03,1,.5],[.162,2600,.02,.6,.4]],s:[.02,.10,2300,.22]},dry:{h:[[0,2500,.010,.5,.4],[.012,1500,.010,.3,.4]]},
  pumpB:{h:[[.09,760,.032,.9,.6]],s:[0,.09,1500,.26]},pumpF:{h:[[.08,980,.034,1,.6],[.088,1900,.022,.6,.4]],s:[0,.08,1900,.24]},boltB:{h:[[0,2100,.016,.6,.4],[.13,1150,.026,.7,.5]],s:[.03,.13,2500,.2]},boltF:{h:[[.08,1350,.026,.8,.5],[.17,2200,.018,.8,.4]],s:[0,.08,2700,.2]},
  cover:{h:[[0,620,.045,.9,.6],[.02,1400,.03,.6,.4]]},cyl:{h:[[0,1900,.02,.7,.4],[.045,2700,.012,.35,.3],[.075,2700,.012,.3,.3],[.105,2700,.012,.25,.3]]},cases:{h:[[.02,4200,.05,.35,.05],[.07,4900,.05,.3,.05],[.10,3900,.06,.32,.05],[.16,5200,.05,.25,.05],[.24,4500,.06,.2,.05]]},
  shell:{h:[[0,1050,.02,.7,.5],[.045,1700,.022,.8,.5]],s:[0,.045,1800,.16]},draw:{h:[[.05,1500,.016,.35,.5]],s:[0,.09,1100,.16]},scope:{h:[[0,900,.012,.18,.7]]},
};
const sBuf={};
function shotBuffer(id){
  if(sBuf[id])return sBuf[id];const o=SHOTS[id],sr=AC.sampleRate,N=Math.floor(sr*o.len),b=AC.createBuffer(1,N,sr),d=b.getChannelData(0),W2=6.28318/sr;let h=0,l1=0,l2=0,tl=0,t2=0,ph=0;
  for(let i=0;i<N;i++){const t=i/sr,n=Math.random()*2-1;h+=.4*(n-h);const [bg,f0,f1,bd]=o.body,fc=f1+(f0-f1)*Math.exp(-t/bd*1.6),a=1-Math.exp(-W2*fc);l1+=a*(n-l1);l2+=a*(l1-l2);
    const [tg,g0,g1,td]=o.thump;ph+=W2*(g1+(g0-g1)*Math.exp(-t/td*1.4));tl+=.075*(n-tl);t2+=.09*(tl-t2);
    let y=(n-h)*o.crack[0]*Math.exp(-t/o.crack[1])+l2*bg*1.5*Math.exp(-t/bd)+Math.sin(ph)*tg*Math.exp(-t/td)+t2*4.2*o.tail[0]*Math.exp(-t/o.tail[1])*Math.min(1,t/.03);
    if(o.mech&&t>o.mech[0]){const q=t-o.mech[0];y+=Math.sin(W2*sr*o.mech[1]*q)*o.mech[2]*Math.exp(-q/.012);}
    d[i]=Math.tanh(y*o.drive)*Math.min(1,i/12);}
  for(const [dl,g] of [[.083,.16],[.147,.10]]){const D=Math.floor(dl*sr);for(let i=N-1;i>=D;i--)d[i]+=d[i-D]*g*o.tail[0];}
  for(let i=0;i<N;i++)d[i]*=Math.min(1,(N-i)/(N*.25));return sBuf[id]=b;
}
function foleyBuffer(id){
  const key='f_'+id;if(sBuf[key])return sBuf[key];const o=FOLEY[id],sr=AC.sampleRate,end=Math.max(...o.h.map(q=>q[0]+q[2]*6),o.s?o.s[1]:0)+.02,N=Math.floor(sr*end),b=AC.createBuffer(1,N,sr),d=b.getChannelData(0);
  for(const [t0,f,dc,g,nz] of o.h){let h=0;for(let i=Math.floor(t0*sr);i<N;i++){const t=i/sr-t0,e=Math.exp(-t/dc),n=Math.random()*2-1;h+=.45*(n-h);
    d[i]+=g*.5*Math.min(1,t*4000)*((1-nz)*(Math.sin(6.283*f*t)*e+.6*Math.sin(6.283*f*1.53*t)*e*e+.4*Math.sin(6.283*f*2.41*t)*e*e*e)+nz*(n-h)*1.4*Math.exp(-t/(dc*.45)));}}
  if(o.s){const [a,z,f,g]=o.s;let l=0,h=0;const k=1-Math.exp(-6.283*f/sr);for(let i=Math.floor(a*sr);i<Math.min(N,z*sr);i++){const t=(i/sr-a)/(z-a),n=Math.random()*2-1;l+=k*(n-l);h+=.12*(l-h);d[i]+=(l-h)*g*Math.sin(Math.PI*t);}}
  return sBuf[key]=b;
}
function sPlay(buf,gain,rate=1,pan){const s=AC.createBufferSource(),g=AC.createGain();s.buffer=buf;s.playbackRate.value=rate;g.gain.value=gain;s.connect(g);aOut(g,pan);s.start();}
const SND={
  shot(id,quiet){if(!AC)return;const k=quiet?'quiet':SHOTS[id]?id:id==='shield'?'pistol':'rifle';sPlay(shotBuffer(k),SHOTS[k].vol,rand(.96,1.05)*(quiet&&id==='pistol'?1.12:1));},
  gun(id,gain=.55){if(AC)sPlay(foleyBuffer(id),gain,rand(.95,1.06));},
  click(g=.3,f=3000,d=0){sNoise(.035,{type:'bandpass',f0:f,q:3,gain:g,delay:d});},
  boom(dist){const g=1/(1+dist*.045);sNoise(1.7,{f0:900,f1:45,gain:1.7*g});sTone(.75,{f0:72,f1:27,gain:1.4*g});sNoise(.25,{type:'highpass',f0:800,gain:.5*g});},
  bolt(dist,pan){const g=1/(1+dist*.09);sTone(.14,{type:'sawtooth',f0:1500,f1:230,gain:.16*g,pan});sNoise(.08,{type:'bandpass',f0:2600,q:2,gain:.22*g,pan});},
  hit(head){sNoise(.03,{type:'bandpass',f0:head?6200:4600,q:3,gain:.30});sTone(.045,{type:'triangle',f0:head?2700:1750,f1:head?2300:1350,gain:.13});if(head)sTone(.09,{type:'sine',f0:3600,f1:3300,gain:.09,delay:.012});},
  kill(){sNoise(.05,{f0:1400,f1:300,gain:.35});sTone(.08,{type:'triangle',f0:980,f1:900,gain:.22});sTone(.16,{type:'triangle',f0:1470,f1:1440,gain:.18,delay:.06});},
  hurt(){sNoise(.2,{f0:520,f1:110,gain:.9});sTone(.15,{f0:110,f1:60,gain:.5});},
  step(){sNoise(.07,{f0:440,f1:150,gain:.2});},
  land(){sNoise(.12,{f0:380,f1:90,gain:.4});},
  pickup(){sTone(.1,{type:'triangle',f0:660,gain:.2});sTone(.16,{type:'triangle',f0:990,gain:.2,delay:.08});},
  shell(d){sTone(.05,{f0:4300+Math.random()*900,f1:3900,gain:.035,delay:d});},
  impact(dist,sf){const g=.25/(1+dist*.12);sNoise(.05,{type:'bandpass',f0:(sf==='wood'?900:2200)+Math.random()*(sf==='wood'?400:1500),q:2,gain:g});if(sf==='metal'&&dist<30&&Math.random()<.5)sTone(.09,{f0:2400+Math.random()*1800,f1:2000,gain:g*.35});},
  bang(dist){const g=1/(1+dist*.05);sNoise(.5,{f0:5200,f1:180,gain:1.3*g});sNoise(.07,{type:'highpass',f0:2600,gain:.9*g});sTone(.2,{f0:150,f1:45,gain:1*g});},
  beep(dist){sTone(.06,{type:'square',f0:1800,gain:.07/(1+dist*.1)});},
  shield(broke){sTone(.12,{type:'triangle',f0:1500,f1:600,gain:.2});sNoise(.09,{type:'bandpass',f0:3200,q:3,gain:.25});if(broke)sTone(.35,{type:'sawtooth',f0:420,f1:80,gain:.22});},
  shieldUp(){sTone(.35,{f0:500,f1:1500,gain:.2});sTone(.25,{type:'triangle',f0:1000,f1:2000,gain:.1,delay:.1});},
  adren(){sTone(.3,{type:'sawtooth',f0:180,f1:900,gain:.12});sNoise(.12,{type:'highpass',f0:2500,gain:.2});sTone(.12,{f0:70,f1:55,gain:.5,delay:.3});sTone(.12,{f0:70,f1:55,gain:.5,delay:.5});},
  armor(){sNoise(.18,{f0:1200,f1:300,gain:.5});sTone(.2,{type:'square',f0:320,f1:190,gain:.08});sTone(.4,{type:'triangle',f0:660,f1:990,gain:.15,delay:.12});},
  clang(){sTone(.12,{type:'square',f0:1800,f1:900,gain:.1});sNoise(.05,{type:'bandpass',f0:3500,q:4,gain:.3});},
  npcShot(dist,pan){const g=1/(1+dist*.06);sNoise(.12,{f0:2600,f1:600,gain:.35*g,pan});sTone(.07,{f0:150,f1:60,gain:.3*g,pan});},
  knife(){sNoise(.14,{type:'bandpass',f0:900,f1:3800,q:1.2,gain:.45,att:.03});},
  crash(dist){const g=.5/(1+dist*.08);sNoise(.25,{f0:1800,f1:300,gain:g});sNoise(.08,{type:'bandpass',f0:900,q:1.5,gain:g*.8});},
};

