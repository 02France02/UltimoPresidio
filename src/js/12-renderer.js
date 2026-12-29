/* ================================================================== RENDERER */
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({canvas, antialias:true, powerPreference:'high-performance'}); // phones and the low setting draw straight on the (multisampled) canvas: see 34-post
renderer.shadowMap.enabled = true;
renderer.xr.enabled = true; // WebXR (Meta Quest): has no effect until a VR session starts
renderer.shadowMap.type = THREE.PCFShadowMap; // the filter is ours (getShadow below)
renderer.toneMapping = THREE.CustomToneMapping; // ACES + the colour grading of the map (below)
renderer.toneMappingExposure = 0.62;
Object.defineProperty(THREE.Material.prototype,'forceSinglePass',{get:()=>true,set(){}}); // see-through two-sided things in one draw: in two, three.js also looks for their program again at every frame
const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), TOUCH?4:8);

/* Changes to the three.js shader pieces shared by every material. GR is one array handed by reference to all of them (filled by applyEnv in 14-sky):
   0 gain-1, saturation-1 | 1 lift, contrast-1 | 2 1/gamma-1, - | 3 fog colour, fog thinning with height | 4 sun direction, sun glow in the fog | 5 colour of that glow, reflections-1 | 6 colour of the cover (snow, sand), amount
   All zeros = no change, so a shader without the uniform still works. */
const GR=new Float32Array(28),UG='#ifndef UG_ON\n#define UG_ON\nuniform vec4 uG[7];\n#endif\n'; // UG: its declaration, for the shaders that need it
for(const k in THREE.ShaderLib)THREE.ShaderLib[k].uniforms.uG={value:GR};
{const C=THREE.ShaderChunk,sub=(k,a,b)=>{if(!C[k].includes(a))console.error('shader '+k);C[k]=C[k].split(a).join(b);};
  C.common=UG+C.common;
  // colour grading right after the tone mapping, in a perceptual space: the same in the final pass, on phones and in VR
  C.tonemapping_pars_fragment=C.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',UG+`
    vec3 gradeCol(vec3 c){c=sqrt(max(c,0.0));c=c*(1.0+uG[0].rgb)+uG[1].rgb*(1.0-c);c=mix(vec3(0.42),c,1.0+uG[1].w);
      c=pow(clamp(c,0.0,1.0),1.0+uG[2].rgb);float l=dot(c,vec3(0.2126,0.7152,0.0722));c=clamp(mix(vec3(l),c,1.0+uG[0].w),0.0,1.0);return c*c;}
    vec3 CustomToneMapping(vec3 color){vec3 a=ACESFilmicToneMapping(color);float m=max(color.r,max(color.g,color.b)),k=max(a.r,max(a.g,a.b)); // ACES turns every strong light white: keep part of the hue
     return gradeCol(mix(a,color/max(m,1e-4)*k,0.35*smoothstep(0.8,4.0,m)));}`);
  // fog: warmer towards the sun, thinner higher up; before the tone mapping when we draw straight on the screen or in the headset
  C.fog_pars_vertex='#ifdef USE_FOG\nvarying vec3 vFogW;\n#endif';
  C.fog_vertex='#ifdef USE_FOG\nvFogW=(vec4(mvPosition.xyz,0.0)*viewMatrix).xyz;\n#endif';
  C.fog_pars_fragment=UG+C.fog_pars_fragment.replace('varying float vFogDepth;','varying vec3 vFogW;').replace(/#endif\s*$/,`#define FOG_FN
    vec3 fogMix(vec3 c){float d=length(vFogW);vec3 r=vFogW/max(d,0.001);
     #ifdef FOG_EXP2
      float f=1.0-exp(-fogDensity*fogDensity*d*d);
     #else
      float f=smoothstep(fogNear,fogFar,d);
     #endif
      f/=1.0+max(vFogW.y,0.0)*uG[3].w;float s=max(dot(r,uG[4].xyz),0.0);s*=s;s*=s;
      return mix(c,mix(uG[3].rgb,uG[5].rgb,s*uG[4].w),f);}
   #endif`);
  C.fog_fragment='#if defined(USE_FOG)&&!defined(TONE_MAPPING)\ngl_FragColor.rgb=fogMix(gl_FragColor.rgb);\n#endif';
  C.tonemapping_fragment='#if defined(TONE_MAPPING)\n#if defined(USE_FOG)&&defined(FOG_FN)\ngl_FragColor.rgb=fogMix(gl_FragColor.rgb);\n#endif\ngl_FragColor.rgb=toneMapping(gl_FragColor.rgb);\n#endif';
  sub('envmap_physical_pars_fragment','* envMapIntensity','* envMapIntensity * (1.0+uG[5].w)');
  // lights: a point light that is off or out of reach costs nothing; the sun uses two shadow maps (near the player, whole arena)
  const re='RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';
  const L=C.lights_fragment_begin,i=L.indexOf('DirectionalLight directionalLight;');
  const pt=L.slice(0,i).split(re).join('if(directLight.visible){'+re+'}');
  let dl=L.slice(i);const a=dl.indexOf('#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX'),b=dl.indexOf(re)+re.length;
  C.lights_fragment_begin=pt+dl.slice(0,a)+`#if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>1
     #if UNROLLED_LOOP_INDEX==0
      if(receiveShadow&&dot(geometryNormal,directLight.direction)>0.0){vec3 q0=vDirectionalShadowCoord[0].xyz;vec2 e=abs(q0.xy-0.5);float k=smoothstep(0.43,0.49,max(e.x,e.y)),s=1.0;
       if(k<1.0)s=getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowBias,1.0,vDirectionalShadowCoord[0]);
       if(k>0.0)s=mix(s,getShadow(directionalShadowMap[1],directionalLightShadows[1].shadowMapSize,directionalLightShadows[1].shadowBias,1.0,vDirectionalShadowCoord[1]),k);
       directLight.color*=s;}
      ${re}
     #elif UNROLLED_LOOP_INDEX>1
      ${re}
     #endif
    #else
     ${re}
    #endif`+dl.slice(b);
  // shadow filter: bilinear-weighted 4x4 texels (3x3 on phones and headsets): soft edge, no visible steps
  const S=C.shadowmap_pars_fragment,g0=S.indexOf('#if defined( SHADOWMAP_TYPE_PCF )'),g1=S.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )');
  C.shadowmap_pars_fragment=S.slice(0,g0)+`#if defined( SHADOWMAP_TYPE_PCF )
      vec2 tx=1.0/shadowMapSize,pp=shadowCoord.xy*shadowMapSize-${TOUCH?'1.0':'0.5'},ff=fract(pp),b0=(floor(pp)+0.5)*tx;float z=shadowCoord.z;
      #define SM(x,y) texture2DCompare(shadowMap,b0+vec2(x,y)*tx,z)
      ${TOUCH?`#define SR(y) (SM(0.0,y)*(1.0-ff.x)+SM(1.0,y)+SM(2.0,y)*ff.x)
      shadow=(SR(0.0)*(1.0-ff.y)+SR(1.0)+SR(2.0)*ff.y)*0.25;`
      :`#define SR(y) (SM(-1.0,y)*(1.0-ff.x)+SM(0.0,y)+SM(1.0,y)+SM(2.0,y)*ff.x)
      shadow=(SR(-1.0)*(1.0-ff.y)+SR(0.0)+SR(1.0)+SR(2.0)*ff.y)/9.0;`}
      `+S.slice(g1);
}

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, innerWidth/innerHeight, 0.03, 40000);
camera.rotation.order = 'YXZ';
const rig = new THREE.Group(); scene.add(rig); rig.add(camera); // in VR the headset pose is applied relative to this rig (it follows the player)

// Full-screen drawing for the texture generator and the final pass
const fsCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),fsTri=new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3)));fsTri.frustumCulled=false;
const fsMat=(uniforms,fragmentShader,o)=>new THREE.ShaderMaterial(Object.assign({uniforms,depthTest:false,depthWrite:false,toneMapped:false,fog:false,
  vertexShader:'varying vec2 vUv;void main(){vUv=position.xy*0.5+0.5;gl_Position=vec4(position.xy,0.0,1.0);}',fragmentShader:'varying vec2 vUv;\n'+fragmentShader},o||{}));
// draw into a texture also during a VR session: there three.js would use the headset cameras and leave it black
function offXR(fn){const x=renderer.xr.enabled,t=renderer.getRenderTarget();renderer.xr.enabled=false;try{return fn();}finally{renderer.xr.enabled=x;if(x&&renderer.xr.isPresenting)renderer.setRenderTarget(t);}}
function fsDraw(mat,rt){fsTri.material=mat;renderer.setRenderTarget(rt||null);if(rt)offXR(()=>{renderer.setRenderTarget(rt);renderer.render(fsTri,fsCam);});else renderer.render(fsTri,fsCam);}
