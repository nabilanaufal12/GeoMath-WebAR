// ============================================================
// gesture-controller.js — Native Multi-Touch Interactions
// ============================================================

import { clamp } from './utils.js';

let activeShape = null;

// State
let isDragging = false;
let previousTouch = null;
let initialPinchDistance = null;
let initialScale = null;

// Damping / Inertia state
let velocityX = 0;
let velocityY = 0;
const DAMPING_FACTOR = 0.92;
const ROTATION_SENSITIVITY = 0.01;
const SCALE_MIN = 0.5;
const SCALE_MAX = 3.0;
let animationFrameId = null;

/**
 * Initialize touch gesture listeners on a container
 * @param {HTMLElement} container - The element to listen on
 * @param {Function} getShapeFn - A callback returning the current shape group
 */
export function initGestures(container, getShapeFn) {
  
  // Update the reference dynamically when interaction starts
  const updateShapeRef = () => {
    activeShape = getShapeFn();
  };

  container.addEventListener('touchstart', (e) => {
    updateShapeRef();
    if (!activeShape) return;

    // Stop existing inertia
    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }

    if (e.touches.length === 1) {
      isDragging = true;
      previousTouch = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY
      };
      velocityX = 0;
      velocityY = 0;
    } 
    else if (e.touches.length === 2) {
      isDragging = false;
      initialPinchDistance = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      initialScale = activeShape.scale.x; // Uniform scale assumed
    }
  }, { passive: true });

  container.addEventListener('touchmove', (e) => {
    if (!activeShape) return;

    if (e.touches.length === 1 && isDragging && previousTouch) {
      // 1 Finger: Rotate
      const currentX = e.touches[0].clientX;
      const currentY = e.touches[0].clientY;

      const deltaX = currentX - previousTouch.x;
      const deltaY = currentY - previousTouch.y;

      // Apply immediate rotation (Y axis rotation for X drag, X axis for Y drag)
      activeShape.rotation.y += deltaX * ROTATION_SENSITIVITY;
      activeShape.rotation.x += deltaY * ROTATION_SENSITIVITY;

      // Store velocity for inertia
      velocityX = deltaX * ROTATION_SENSITIVITY;
      velocityY = deltaY * ROTATION_SENSITIVITY;

      previousTouch = { x: currentX, y: currentY };
    } 
    else if (e.touches.length === 2 && initialPinchDistance) {
      // 2 Fingers: Pinch/Zoom
      const currentDistance = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );

      const ratio = currentDistance / initialPinchDistance;
      const newScale = clamp(initialScale * ratio, SCALE_MIN, SCALE_MAX);

      activeShape.scale.set(newScale, newScale, newScale);
    }
  }, { passive: true });

  container.addEventListener('touchend', (e) => {
    if (e.touches.length < 2) {
      initialPinchDistance = null;
      initialScale = null;
    }
    
    if (e.touches.length === 0) {
      isDragging = false;
      previousTouch = null;
      
      // Start inertia loop if we have some velocity
      if (Math.abs(velocityX) > 0.001 || Math.abs(velocityY) > 0.001) {
        startInertia();
      }
    }
  });

  // Handle touch cancel identically to touchend
  container.addEventListener('touchcancel', () => {
    isDragging = false;
    previousTouch = null;
    initialPinchDistance = null;
    initialScale = null;
    startInertia();
  });
}

function startInertia() {
  if (!activeShape) return;

  const loop = () => {
    if (Math.abs(velocityX) < 0.0001 && Math.abs(velocityY) < 0.0001) {
      animationFrameId = null;
      return; // fully stopped
    }

    // Apply decayed velocity
    activeShape.rotation.y += velocityX;
    activeShape.rotation.x += velocityY;

    // Decay velocity
    velocityX *= DAMPING_FACTOR;
    velocityY *= DAMPING_FACTOR;

    animationFrameId = requestAnimationFrame(loop);
  };

  loop();
}
