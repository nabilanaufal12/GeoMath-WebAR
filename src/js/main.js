// ============================================================
// main.js — Entry point, orchestrates all modules
// ============================================================

// Styles
import '../css/main.css';
import '../css/landing.css';
import '../css/safety.css';
import '../css/menu.css';
import '../css/ar-ui.css';

// Modules
import * as THREE from 'three';
import { FORMULA_DATA } from './formula-data.js';
import { createScene, createMiniScene, createARScene } from './scene-manager.js';
import { createShape, createSimpleShape } from './shapes/index.js';
import { unfoldShape, foldShape, highlightPart, resetHighlight } from './animation-controller.js';
import {
  navigateTo, buildShapeGrid, updateARHud,
  showFormulaStep, hideFormulaPanel,
  toggleDescriptionPanel, hideDescriptionPanel,
  showLoading, hideLoading
} from './ui-controller.js';
import { initScanner, startScanning, stopScanning } from './qr-scanner.js';
import { delay } from './utils.js';

// ========================
// App State
// ========================
const state = {
  currentPage: 'page-landing',
  currentShape: null,
  currentShapeGroup: null,
  isUnfolded: false,
  isAnimating: false,
  mode: 'preview',          // 'preview' or 'ar'
  previewScene: null,        // Three.js scene manager
  arScene: null,             // Three.js AR scene manager
  landingScene: null,        // Landing 3D preview
  miniScenes: [],            // Card preview scenes
  autoRotateId: null,
  toastTimeout: null,        // Toast auto-hide timer
};

// ========================
// Initialize
// ========================
document.addEventListener('DOMContentLoaded', () => {
  initLanding();
  initSafety();
  initMenu();
  initARControls();
  initLandingPreview();
});

// ========================
// Landing Page
// ========================
function initLanding() {
  const btnStart = document.getElementById('btn-start');
  if (btnStart) {
    btnStart.addEventListener('click', () => {
      goToPage('page-safety');
    });
  }
}

function initLandingPreview() {
  const container = document.getElementById('landing-3d-preview');
  if (!container || container.clientWidth === 0) return;

  try {
    const { scene, camera, renderer } = createMiniScene(container);
    renderer.setSize(200, 200);
    camera.position.set(3.5, 3, 3.5);
    camera.lookAt(0, 0, 0);

    // Create a rotating composition of shapes
    const group = new THREE.Group();

    const cube = createSimpleShape('kubus', 1.2);
    cube.position.set(0, 0.6, 0);
    group.add(cube);

    scene.add(group);

    // Animate
    const animateLanding = () => {
      state.landingAnimId = requestAnimationFrame(animateLanding);
      group.rotation.y += 0.008;
      group.rotation.x = Math.sin(Date.now() * 0.001) * 0.1;
      renderer.render(scene, camera);
    };
    animateLanding();

    state.landingScene = { scene, renderer, animId: state.landingAnimId };
  } catch (e) {
    console.warn('Landing 3D preview failed:', e);
  }
}

// ========================
// Safety Page
// ========================
function initSafety() {
  const btnContinue = document.getElementById('btn-safety-continue');
  if (btnContinue) {
    btnContinue.addEventListener('click', () => {
      goToPage('page-menu');
    });
  }
}

// ========================
// Menu Page
// ========================
function initMenu() {
  // Build shape grid
  buildShapeGrid(onShapeSelected);

  // Mode toggle
  const btnPreview = document.getElementById('btn-mode-preview');
  const btnAR = document.getElementById('btn-mode-ar');

  if (btnPreview) {
    btnPreview.addEventListener('click', () => {
      state.mode = 'preview';
      btnPreview.classList.add('active');
      if (btnAR) btnAR.classList.remove('active');
    });
  }

  if (btnAR) {
    btnAR.addEventListener('click', () => {
      state.mode = 'ar';
      if (btnAR) btnAR.classList.add('active');
      if (btnPreview) btnPreview.classList.remove('active');
    });
  }
}

function onShapeSelected(shapeName) {
  state.currentShape = shapeName;
  goToPage('page-ar');

  if (state.mode === 'ar') {
    startARMode(shapeName);
  } else {
    startPreviewMode(shapeName);
  }
}

// ========================
// Preview Mode (existing)
// ========================
function startPreviewMode(shapeName) {
  const container = document.getElementById('preview-container');
  const arContainer = document.getElementById('ar-container');

  // Cleanup previous
  cleanupPreview();
  cleanupAR();

  // Hide AR containers, show preview
  hideARElements();
  if (arContainer) arContainer.style.display = 'none';
  if (container) container.style.display = 'block';

  showLoading('Memuat model 3D...');
  updateARHud(shapeName);

  // Create scene
  setTimeout(() => {
    try {
      const sceneManager = createScene(container, {
        backgroundColor: 0xF8FAFC,
        cameraDistance: 7,
      });

      state.previewScene = sceneManager;

      // Create shape
      const shapeGroup = createShape(shapeName);
      state.currentShapeGroup = shapeGroup;
      state.isUnfolded = false;

      sceneManager.scene.add(shapeGroup);

      // Enable auto-rotate
      if (sceneManager.controls) {
        sceneManager.controls.autoRotate = true;
        sceneManager.controls.autoRotateSpeed = 1.0;
      }

      // Start rendering
      sceneManager.start();

      // Setup raycasting for tap
      setupTapInteraction(sceneManager);

      hideLoading();
    } catch (e) {
      console.error('Failed to create preview:', e);
      hideLoading();
    }
  }, 100);
}

function cleanupPreview() {
  if (state.previewScene) {
    state.previewScene.dispose();
    state.previewScene = null;
  }
  state.currentShapeGroup = null;
  state.isUnfolded = false;
  state.isAnimating = false;
  hideFormulaPanel();
  hideDescriptionPanel();
}

// ========================
// AR Mode (NEW)
// ========================
function startARMode(shapeName) {
  // Cleanup any previous state
  cleanupPreview();
  cleanupAR();

  const previewContainer = document.getElementById('preview-container');
  if (previewContainer) previewContainer.style.display = 'none';

  // Show QR reader fullscreen
  const qrReader = document.getElementById('qr-reader');
  if (qrReader) qrReader.style.display = 'block';

  // Show scanning overlay
  showScanningOverlay(shapeName);
  showLoading('Membuka kamera...');

  // Initialize QR scanner
  initScanner('qr-reader');

  // Start scanning
  setTimeout(() => {
    startScanning(
      // onSuccess: QR matched
      (scannedShape) => {
        onQRCodeScanned(scannedShape);
      },
      // onError: wrong QR or camera error
      (errorMessage) => {
        showToast(errorMessage);
      },
      // expectedShape: must match
      shapeName
    );
    hideLoading();
  }, 500);

  updateARHud(shapeName);
}

/**
 * Called when a valid QR code is successfully scanned
 */
function onQRCodeScanned(shapeName) {
  // Flash green success
  showScanSuccess();

  // Hide QR reader
  const qrReader = document.getElementById('qr-reader');
  if (qrReader) qrReader.style.display = 'none';

  // Hide scanning overlay
  hideScanningOverlay();

  // Show camera feed as background (using getUserMedia directly)
  startCameraBackground();

  // Show AR overlay container
  const overlayContainer = document.getElementById('ar-overlay-container');
  if (overlayContainer) overlayContainer.style.display = 'block';

  // Create transparent Three.js scene over camera
  setTimeout(() => {
    try {
      const arScene = createARScene(overlayContainer);
      state.arScene = arScene;

      // Create shape
      const shapeGroup = createShape(shapeName);
      state.currentShapeGroup = shapeGroup;
      state.currentShape = shapeName;
      state.isUnfolded = false;

      arScene.scene.add(shapeGroup);
      arScene.start();

      // Setup tap interaction
      setupTapInteraction(arScene);

      // Update HUD
      updateARHud(shapeName);
    } catch (e) {
      console.error('Failed to create AR scene:', e);
    }
  }, 300);
}

/**
 * Start camera video as AR background
 */
async function startCameraBackground() {
  const cameraFeed = document.getElementById('ar-camera-feed');
  const video = document.getElementById('ar-video');
  if (!cameraFeed || !video) return;

  cameraFeed.style.display = 'block';

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: false,
    });
    video.srcObject = stream;
    await video.play();
  } catch (err) {
    console.warn('Camera background failed:', err);
    // Fallback: just show dark background
    cameraFeed.style.background = '#1E293B';
  }
}

/**
 * Stop camera background feed
 */
function stopCameraBackground() {
  const video = document.getElementById('ar-video');
  if (video && video.srcObject) {
    const tracks = video.srcObject.getTracks();
    tracks.forEach(track => track.stop());
    video.srcObject = null;
  }
  const cameraFeed = document.getElementById('ar-camera-feed');
  if (cameraFeed) cameraFeed.style.display = 'none';
}

/**
 * Show scanning overlay with reticle and instructions
 */
function showScanningOverlay(shapeName) {
  const data = FORMULA_DATA[shapeName];
  const nama = data?.nama || shapeName;

  // Remove existing overlay if any
  hideScanningOverlay();

  const overlay = document.createElement('div');
  overlay.className = 'ar-scan-overlay';
  overlay.id = 'ar-scan-overlay';
  overlay.innerHTML = `
    <div class="ar-scan-reticle"></div>
    <div class="ar-scan-instruction">
      Arahkan kamera ke QR Code <strong>${nama}</strong>
    </div>
  `;

  const pageAR = document.getElementById('page-ar');
  if (pageAR) pageAR.appendChild(overlay);
}

function hideScanningOverlay() {
  const overlay = document.getElementById('ar-scan-overlay');
  if (overlay) overlay.remove();
}

/**
 * Show green flash when QR is successfully scanned
 */
function showScanSuccess() {
  const flash = document.createElement('div');
  flash.className = 'ar-scan-success visible';
  const pageAR = document.getElementById('page-ar');
  if (pageAR) pageAR.appendChild(flash);

  setTimeout(() => flash.remove(), 700);
}

/**
 * Show error toast
 */
function showToast(message) {
  const toast = document.getElementById('ar-toast');
  const text = document.getElementById('ar-toast-text');
  if (!toast || !text) return;

  text.textContent = message;
  toast.classList.add('visible');

  // Clear previous timeout
  if (state.toastTimeout) clearTimeout(state.toastTimeout);

  // Auto-hide after 3 seconds
  state.toastTimeout = setTimeout(() => {
    toast.classList.remove('visible');
  }, 3000);
}

/**
 * Hide all AR-specific elements
 */
function hideARElements() {
  const elements = ['ar-camera-feed', 'qr-reader', 'ar-overlay-container'];
  elements.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });
  hideScanningOverlay();
}

/**
 * Cleanup AR mode fully
 */
function cleanupAR() {
  // Stop QR scanner
  stopScanning();

  // Stop camera
  stopCameraBackground();

  // Dispose AR scene
  if (state.arScene) {
    state.arScene.dispose();
    state.arScene = null;
  }

  // Hide AR elements
  hideARElements();

  // Reset state
  state.currentShapeGroup = null;
  state.isUnfolded = false;
  state.isAnimating = false;
  hideFormulaPanel();
  hideDescriptionPanel();
}

// ========================
// Tap Interaction (Raycasting)
// ========================
function setupTapInteraction(sceneManager) {
  const { renderer, camera, scene } = sceneManager;
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  const handleTap = (event) => {
    event.preventDefault();

    const rect = renderer.domElement.getBoundingClientRect();
    const clientX = event.touches ? event.touches[0].clientX : event.clientX;
    const clientY = event.touches ? event.touches[0].clientY : event.clientY;

    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);
    const intersects = raycaster.intersectObjects(scene.children, true);

    if (intersects.length > 0 && !state.isAnimating) {
      handleObjectTap();
    }
  };

  renderer.domElement.addEventListener('click', handleTap);
  renderer.domElement.addEventListener('touchend', (e) => {
    // Only handle single tap, not multi-touch (orbit)
    if (e.changedTouches && e.changedTouches.length === 1) {
      // Detect if it was a tap vs drag
      // Simple heuristic: if touch duration < 300ms, it's a tap
    }
  });
}

async function handleObjectTap() {
  if (state.isAnimating || !state.currentShapeGroup) return;
  state.isAnimating = true;

  const shapeName = state.currentShape;
  const data = FORMULA_DATA[shapeName];
  const activeScene = state.arScene || state.previewScene;

  try {
    if (!state.isUnfolded) {
      // ===== UNFOLD =====
      state.isUnfolded = true;

      // Stop auto-rotate during animation
      if (activeScene?.controls) {
        activeScene.controls.autoRotate = false;
      }

      // Play unfold animation
      await unfoldShape(state.currentShapeGroup);

      // Run formula steps with stagger
      if (data?.animationSteps) {
        for (let i = 0; i < data.animationSteps.length; i++) {
          const step = data.animationSteps[i];
          if (i > 0) {
            await delay(step.delay - (data.animationSteps[i - 1]?.delay || 0));
          } else {
            await delay(300);
          }
          highlightPart(state.currentShapeGroup, step.highlight);
          showFormulaStep(shapeName, i);
          await delay(step.duration);
        }
      }

    } else {
      // ===== FOLD =====
      state.isUnfolded = false;
      hideFormulaPanel();
      resetHighlight(state.currentShapeGroup);

      await foldShape(state.currentShapeGroup);

      // Resume auto-rotate
      if (activeScene?.controls) {
        activeScene.controls.autoRotate = true;
      }
    }
  } catch (e) {
    console.error('Animation error:', e);
  }

  state.isAnimating = false;
}

// ========================
// AR Controls (HUD Buttons)
// ========================
function initARControls() {
  // Back button
  const btnBack = document.getElementById('btn-ar-back');
  if (btnBack) {
    btnBack.addEventListener('click', () => {
      cleanupPreview();
      cleanupAR();
      goToPage('page-menu');
    });
  }

  // Rotate controls
  const btnRotLeft = document.getElementById('btn-rotate-left');
  const btnRotRight = document.getElementById('btn-rotate-right');

  if (btnRotLeft) {
    btnRotLeft.addEventListener('click', () => {
      if (state.currentShapeGroup) {
        state.currentShapeGroup.rotation.y -= Math.PI / 12; // 15°
      }
    });
  }

  if (btnRotRight) {
    btnRotRight.addEventListener('click', () => {
      if (state.currentShapeGroup) {
        state.currentShapeGroup.rotation.y += Math.PI / 12;
      }
    });
  }

  // Unfold button
  const btnUnfold = document.getElementById('btn-unfold');
  if (btnUnfold) {
    btnUnfold.addEventListener('click', () => {
      handleObjectTap();
    });
  }

  // Description button
  const btnDesc = document.getElementById('btn-description');
  if (btnDesc) {
    btnDesc.addEventListener('click', () => {
      if (state.currentShape) {
        toggleDescriptionPanel(state.currentShape);
      }
    });
  }
}

// ========================
// Page Navigation
// ========================
function goToPage(pageId) {
  state.currentPage = pageId;
  navigateTo(pageId);

  // Cleanup landing preview when leaving
  if (pageId !== 'page-landing' && state.landingAnimId) {
    cancelAnimationFrame(state.landingAnimId);
  }
}

// ========================
// Keyboard shortcuts (dev)
// ========================
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (state.currentPage === 'page-ar') {
      cleanupPreview();
      cleanupAR();
      goToPage('page-menu');
    }
  }
});
