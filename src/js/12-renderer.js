/* ================================================================== RENDERER */
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({canvas, antialias:!TOUCH, powerPreference:'high-performance'});
renderer.shadowMap.enabled = true;
renderer.xr.enabled = true; // WebXR (Meta Quest): has no effect until a VR session starts
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.62;
const maxAniso = renderer.capabilities.getMaxAnisotropy();

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, innerWidth/innerHeight, 0.03, 40000);
camera.rotation.order = 'YXZ';
const rig = new THREE.Group(); scene.add(rig); rig.add(camera); // in VR the headset pose is applied relative to this rig (it follows the player)

