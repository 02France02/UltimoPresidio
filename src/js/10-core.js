import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

window.__js=true; // the engine has arrived: from here on it is only a matter of waiting (see page.html)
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
let vpW=innerWidth,vpH=innerHeight;addEventListener('resize',()=>{vpW=innerWidth;vpH=innerHeight;}); // reading innerWidth every frame makes the browser lay the page out again
const tj = {x:0,y:0,sprint:false,jump:false,crouch:false}; // virtual joystick + buttons
// Stick of the phone and of the headset (x right, y forward, -1..1): the further you push, the faster you walk; all the way forward you run
function stickMove(x,y,dead){
  const m=Math.hypot(x,y),k=m<dead?0:Math.min(1,(m-dead)/(.85-dead))/m;tj.x=x*k;tj.y=y*k;
  tj.sprint=m>(tj.sprint?.78:.87)&&y>m*.5; // two thresholds: no flicker between walking and running
}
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
    const o=[...MP.remotes.values()][0],k=MP.id===MP.room.host?0:1;let best=null,bd=-1; // both down together: each has his own half of the points, so they never come back side by side
    for(const [i,p] of MAP.spawn.entries()){if(!free(p[0],p[1])||(o&&!o.alive&&i%2!==k))continue;const d=o?Math.hypot(o.pos.x-p[0],o.pos.z-p[1]):0;if(d>bd){bd=d;best=p;}}
    if(best)return best;
  }
  const m=MODES[game.mode],s=(m&&m.spawn&&m.spawn(initial))||MAP.spawn[0];
  return [s[0]+(MP.on?-3+Math.max(0,MP.room.players.findIndex(q=>q.id===MP.id))*2:0),s[1]]; // by seat: the ids keep growing when people come and go
}
const VR = {on:false,session:null,ctl:null,left:null,snap:0,sw:0,prev:{},prevUI:{},pausing:false,vig:0,snapT:0,hx:0,hz:0,hold:false,face:null}; // ctl = right controller (weapon), left = wrist panel + shield
const anyIn = f => f(player.pos) || [...MP.remotes.values()].some(r => f(r.pos)); // any player (local or remote) satisfies f(pos)

