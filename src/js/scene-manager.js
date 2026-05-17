// ============================================================
// scene-manager.js — Three.js scene, camera, renderer, lighting
// ============================================================

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

/**
 * Create a complete Three.js scene setup for the preview mode
 * @param {HTMLElement} container - DOM element to render into
 * @param {Object} options - Configuration options
 * @returns {Object} scene, camera, renderer, controls, helpers
 */
export function createScene(container, options = {}) {
  const {
    enableControls = true,
    backgroundColor = 0xF8FAFC,
    cameraDistance = 6,
    antialias = true,
  } = options;

  // Scene
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(backgroundColor);
  scene.fog = new THREE.FogExp2(backgroundColor, 0.02);

  // Camera
  const aspect = container.clientWidth / container.clientHeight || 1;
  const camera = new THREE.PerspectiveCamera(50, aspect, 0.1, 100);
  camera.position.set(cameraDistance * 0.7, cameraDistance * 0.5, cameraDistance * 0.7);
  camera.lookAt(0, 0, 0);

  // Renderer
  const renderer = new THREE.WebGLRenderer({
    antialias,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  container.appendChild(renderer.domElement);

  // Controls
  let controls = null;
  if (enableControls) {
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minDistance = 3;
    controls.maxDistance = 15;
    controls.maxPolarAngle = Math.PI * 0.85;
    controls.autoRotate = false;
    controls.autoRotateSpeed = 1.5;
  }

  // Lighting
  setupLighting(scene);

  // Grid (subtle)
  const grid = createGrid();
  scene.add(grid);

  // Handle resize
  const handleResize = () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (w === 0 || h === 0) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener('resize', handleResize);

  // Animation loop
  let animationId = null;
  const clock = new THREE.Clock();
  
  const animate = () => {
    animationId = requestAnimationFrame(animate);
    const delta = clock.getDelta();
    
    if (controls) {
      controls.update();
    }
    
    renderer.render(scene, camera);
  };

  const start = () => {
    if (!animationId) {
      clock.start();
      animate();
    }
  };

  const stop = () => {
    if (animationId) {
      cancelAnimationFrame(animationId);
      animationId = null;
    }
  };

  const dispose = () => {
    stop();
    window.removeEventListener('resize', handleResize);
    if (controls) controls.dispose();
    renderer.dispose();
    if (renderer.domElement.parentNode) {
      renderer.domElement.parentNode.removeChild(renderer.domElement);
    }
  };

  return {
    scene,
    camera,
    renderer,
    controls,
    start,
    stop,
    dispose,
    handleResize,
  };
}

/**
 * Setup lights for the scene
 */
function setupLighting(scene) {
  // Ambient light (brighter for light theme)
  const ambient = new THREE.AmbientLight(0xffffff, 0.7);
  scene.add(ambient);

  // Main directional light
  const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
  dirLight.position.set(5, 8, 5);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.width = 1024;
  dirLight.shadow.mapSize.height = 1024;
  dirLight.shadow.camera.near = 0.5;
  dirLight.shadow.camera.far = 50;
  dirLight.shadow.camera.left = -10;
  dirLight.shadow.camera.right = 10;
  dirLight.shadow.camera.top = 10;
  dirLight.shadow.camera.bottom = -10;
  scene.add(dirLight);

  // Fill light (subtle blue)
  const fillLight = new THREE.DirectionalLight(0x6C8EF2, 0.3);
  fillLight.position.set(-3, 2, -5);
  scene.add(fillLight);

  // Rim light (teal)
  const rimLight = new THREE.DirectionalLight(0x5EEAD4, 0.2);
  rimLight.position.set(0, -2, -5);
  scene.add(rimLight);
}

/**
 * Create a subtle grid helper
 */
function createGrid() {
  const group = new THREE.Group();

  // Grid (subtle light gray for bright theme)
  const gridHelper = new THREE.GridHelper(20, 20, 0xCBD5E1, 0xE2E8F0);
  gridHelper.position.y = -0.01;
  gridHelper.material.opacity = 0.5;
  gridHelper.material.transparent = true;
  group.add(gridHelper);

  return group;
}

/**
 * Create a mini scene for shape card previews
 */
export function createMiniScene(container) {
  const scene = new THREE.Scene();
  scene.background = null;

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(3, 2.5, 3);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
  });
  renderer.setSize(80, 80);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  container.appendChild(renderer.domElement);

  // Simple lighting
  const ambient = new THREE.AmbientLight(0xffffff, 0.9);
  scene.add(ambient);
  const dirLight = new THREE.DirectionalLight(0xffffff, 1.0);
  dirLight.position.set(3, 5, 3);
  scene.add(dirLight);

  return { scene, camera, renderer };
}

/**
 * Create a Three.js scene for AR mode (transparent background, overlaid on camera)
 * @param {HTMLElement} container - DOM element to render into
 * @returns {Object} scene manager object
 */
export function createARScene(container) {
  // Scene with NO background (transparent)
  const scene = new THREE.Scene();
  // No background color — canvas will be transparent over video

  // Camera
  const aspect = container.clientWidth / container.clientHeight || 1;
  const camera = new THREE.PerspectiveCamera(50, aspect, 0.1, 100);
  camera.position.set(4.5, 3.5, 4.5);
  camera.lookAt(0, 0, 0);

  // Renderer with alpha for transparency
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0); // Fully transparent
  renderer.shadowMap.enabled = false; // Disable shadows for AR perf
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.4;
  container.appendChild(renderer.domElement);

  // Controls (OrbitControls for AR interaction)
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.minDistance = 3;
  controls.maxDistance = 15;
  controls.maxPolarAngle = Math.PI * 0.85;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.0;

  // Lighting (brighter for AR overlay)
  const ambient = new THREE.AmbientLight(0xffffff, 1.0);
  scene.add(ambient);
  const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
  dirLight.position.set(5, 8, 5);
  scene.add(dirLight);
  const fillLight = new THREE.DirectionalLight(0x6C8EF2, 0.4);
  fillLight.position.set(-3, 2, -5);
  scene.add(fillLight);

  // Handle resize
  const handleResize = () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (w === 0 || h === 0) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener('resize', handleResize);

  // Animation loop
  let animationId = null;
  const animate = () => {
    animationId = requestAnimationFrame(animate);
    if (controls) controls.update();
    renderer.render(scene, camera);
  };

  const start = () => {
    if (!animationId) animate();
  };

  const stop = () => {
    if (animationId) {
      cancelAnimationFrame(animationId);
      animationId = null;
    }
  };

  const dispose = () => {
    stop();
    window.removeEventListener('resize', handleResize);
    if (controls) controls.dispose();
    renderer.dispose();
    if (renderer.domElement.parentNode) {
      renderer.domElement.parentNode.removeChild(renderer.domElement);
    }
  };

  return { scene, camera, renderer, controls, start, stop, dispose, handleResize };
}
