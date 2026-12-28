/* ================================================================== POST */
const composer=new EffectComposer(renderer,new THREE.WebGLRenderTarget(innerWidth,innerHeight,{type:THREE.HalfFloatType,samples:4}));
composer.addPass(new RenderPass(scene,camera));
const bloom=new UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),0.32,0.75,1.6);composer.addPass(bloom);
composer.addPass(new OutputPass());
const fxaa=new ShaderPass(FXAAShader);composer.addPass(fxaa);fxaa.enabled=false; // smooths the jagged edges on phones (runs on the final sRGB image)
const fx=new ShaderPass({uniforms:{tDiffuse:{value:null},uTime:{value:0},uDamage:{value:0},uLow:{value:0}},
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader:`uniform sampler2D tDiffuse;uniform float uTime,uDamage,uLow;varying vec2 vUv;
   void main(){vec2 c=vUv-0.5;float r=length(c);float ca=0.0018*r*2.0+uDamage*0.006*r;
     vec3 col=vec3(texture2D(tDiffuse,vUv+c*ca).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-c*ca).b);
     col*=1.0-smoothstep(0.35,0.95,r)*0.55;
     float dv=smoothstep(0.18,0.72,r);col=mix(col,vec3(0.55,0.02,0.0),dv*clamp(uDamage+uLow,0.0,1.0)*0.75);
     float n=fract(sin(dot(gl_FragCoord.xy+uTime*61.0,vec2(12.9898,78.233)))*43758.5453);col+=(n-0.5)*0.028;
     gl_FragColor=vec4(col,1.0);}`});
composer.addPass(fx);
const dpr=devicePixelRatio||1;
// phones render at (close to) their real pixel density plus FXAA instead of the old 0.75 scale; no multisampling there (half-float MSAA is not safe on every phone)
const QUAL=TOUCH?{alta:{pr:Math.min(dpr,2),sh:2048,ms:0,bloom:true,aa:true},media:{pr:Math.min(dpr,1.5),sh:1024,ms:0,bloom:false,aa:true},bassa:{pr:Math.min(dpr,1.15),sh:1024,ms:0,bloom:false,aa:true},vr:{pr:1,sh:2048,ms:0,bloom:false}}
:{alta:{pr:Math.min(dpr,1.5),sh:4096,ms:4,bloom:true},media:{pr:1,sh:2048,ms:4,bloom:true},bassa:{pr:.75,sh:1024,ms:0,bloom:false},vr:{pr:1,sh:2048,ms:0,bloom:false}};
let curPR=1;
function applyQuality(q){const Q=QUAL[q]||QUAL.alta;curPR=Q.pr;
  if(sun.shadow.mapSize.x!==Q.sh){sun.shadow.mapSize.set(Q.sh,Q.sh);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}}
  bloom.enabled=Q.bloom;fxaa.enabled=!!Q.aa;
  for(const rt of [composer.renderTarget1,composer.renderTarget2]){if(rt.samples!==Q.ms){rt.samples=Q.ms;rt.dispose();}}
  resize();}
function resize(){const w=innerWidth,h=innerHeight;renderer.setPixelRatio(curPR);renderer.setSize(w,h,false);composer.setPixelRatio(curPR);composer.setSize(w,h);fxaa.material.uniforms['resolution'].value.set(1/(w*curPR),1/(h*curPR));camera.aspect=w/h;camera.updateProjectionMatrix();}
addEventListener('resize',resize);

