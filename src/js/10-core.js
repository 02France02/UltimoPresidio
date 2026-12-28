import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V3 = THREE.Vector3;
const $ = id => document.getElementById(id);
const rand = (a=1,b)=> b===undefined ? Math.random()*a : a+Math.random()*(b-a);
const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
const lerp = (a,b,t)=>a+(b-a)*t;
const damp = (a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
const smooth = (a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);};
const angDiff = (a,b)=>{let d=(a-b)%(Math.PI*2); if(d>Math.PI)d-=Math.PI*2; if(d<-Math.PI)d+=Math.PI*2; return d;};
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const TOUCH = matchMedia('(pointer:coarse)').matches || new URLSearchParams(location.search).has('touch');
const NOLOCK = new URLSearchParams(location.search).has('nolock') || TOUCH; // no pointer lock on touch screens
const tj = {x:0,y:0,sprint:false,jump:false,crouch:false}; // virtual joystick + buttons
if(TOUCH)document.body.classList.add('touch');
const MP = {on:false,host:false,id:0,ws:null,room:null,remotes:new Map(),out:[],ev:[],sendT:0,snapT:0}; // multiplayer state (host simulates, guests mirror)
// Network events added by single files. NETH.name=(from,...args): guest -> host, send with mpToHost(['name',...args]).
// NETA.name=(...args): host -> guests, send with mpEv([...]) (everybody, with the snapshot), mpAll([...]) (everybody, now) or mpDirect(id,[...]) (one player).
// Arguments must be JSON (numbers rounded with r2); the host checks what it receives.
const NETH = {}, NETA = {};
const isGuest = () => MP.on && !MP.host;
const duel = () => MP.on && !!MP.room && MP.room.mode === 'duel'; // 1v1: no drones, no soldiers, players shoot each other
const me = () => MP.id||1; // my player id (1 when playing alone)
function spawnAt(initial){ // initial: fixed spot per player; later: the free spot farthest from the opponent
  const free=(x,z)=>!colliders.some(c=>c.min.y<1.5&&c.max.y>.2&&x>c.min.x-.6&&x<c.max.x+.6&&z>c.min.z-.6&&z<c.max.z+.6);
  if(duel()){
    if(initial){const ix=MP.room?MP.room.players.findIndex(q=>q.id===MP.id):0,p=MAP.spawn[Math.max(0,ix)%2];if(free(p[0],p[1]))return p;} // by seat in the room, not by id (a late joiner has id 3)
    const o=[...MP.remotes.values()].find(r=>r.alive);let best=null,bd=-1;
    for(const p of MAP.spawn){if(!free(p[0],p[1]))continue;const d=o?Math.hypot(o.pos.x-p[0],o.pos.z-p[1]):0;if(d>bd){bd=d;best=p;}}
    if(best)return best;
  }
  const m=MODES[game.mode],s=(m&&m.spawn&&m.spawn(initial))||MAP.spawn[0];
  return [s[0]+(MP.on?-3+(MP.id-1)*2:0),s[1]];
}
const VR = {on:false,session:null,ctl:null,left:null,snap:0,sw:0,prev:{},prevUI:{},pausing:false,vig:0,snapT:0}; // ctl = right controller (weapon), left = wrist panel + shield
const anyIn = f => f(player.pos) || [...MP.remotes.values()].some(r => f(r.pos)); // any player (local or remote) satisfies f(pos)

