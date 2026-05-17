// ============================================================
// animation-controller.js — GSAP-driven unfold/fold animations
// ============================================================
//
// For box-like shapes (kubus, balok), uses the hierarchical
// pivot group system. Each pivot is pre-positioned on the hinge
// edge, so we only animate .rotation — NO position tweens.
//
// Unfold sequence:
//   1. Front pivot  → rotation.x = -π/2  (falls forward)
//   2. Back pivot   → rotation.x = +π/2  (falls backward)
//      ↳ Top (chained inside back) travels with it
//   3. Left pivot   → rotation.z = +π/2  (falls left)
//   4. Right pivot  → rotation.z = -π/2  (falls right)
//   5. Top pivot    → rotation.x = -π/2  (unfolds from back)
// ============================================================

import * as THREE from 'three';
import gsap from 'gsap';
import { playSound } from './audio-manager.js';

const UNFOLD_DURATION = 0.6;     // seconds per face
const STAGGER_DELAY = 0.15;     // seconds between faces
const EASING = 'power4.inOut';  // easeInOutQuart equivalent

/**
 * Animate shape unfolding (3D → flat net)
 */
export function unfoldShape(shapeGroup) {
  return new Promise((resolve) => {
    const { faces, faceOrder, shapeName, pivots } = shapeGroup.userData;
    if (!faces || !faceOrder) { resolve(); return; }

    const tl = gsap.timeline({
      onComplete: () => {
        shapeGroup.userData.isUnfolded = true;
        resolve();
      }
    });

    // Dispatch based on shape type
    switch (shapeName) {
      case 'kubus':
      case 'balok':
        unfoldBoxLike(tl, pivots);
        break;
      case 'prisma':
        unfoldPrisma(tl, faces, shapeGroup);
        break;
      case 'limas':
        unfoldLimas(tl, faces, shapeGroup);
        break;
      case 'kerucut':
        unfoldKerucut(tl, faces, shapeGroup);
        break;
      case 'tabung':
        unfoldTabung(tl, faces, shapeGroup);
        break;
      case 'bola':
        unfoldBola(tl, faces, shapeGroup);
        break;
      default:
        unfoldGeneric(tl, faces, faceOrder, shapeGroup);
    }
  });
}

/**
 * Animate shape folding back (flat net → 3D)
 */
export function foldShape(shapeGroup) {
  return new Promise((resolve) => {
    const { faces, shapeName, pivots } = shapeGroup.userData;
    if (!faces) { resolve(); return; }

    const tl = gsap.timeline({
      onComplete: () => {
        shapeGroup.userData.isUnfolded = false;
        resolve();
      }
    });

    // Box-like shapes: fold pivots back to rotation 0
    if (shapeName === 'kubus' || shapeName === 'balok') {
      foldBoxLike(tl, pivots);
    } else {
      // For non-box shapes, restore original transforms
      foldGeneric(tl, faces);
    }
  });
}

/**
 * Highlight a specific part with pulse/glow effect
 */
export function highlightPart(shapeGroup, partName) {
  const { faces } = shapeGroup.userData;
  if (!faces) return;

  // Reset all faces
  Object.values(faces).forEach(face => {
    if (face.material) {
      gsap.to(face.material, {
        emissiveIntensity: 0,
        opacity: 0.92,
        duration: 0.3,
      });
      face.material.emissive = face.material.emissive || new THREE.Color(0x000000);
    }
  });

  // Highlight target
  const targets = partName === 'all' ? Object.values(faces)
    : partName === 'alas' ? [faces.bottom].filter(Boolean)
    : partName === 'satu_sisi' ? [faces.front || Object.values(faces)[0]].filter(Boolean)
    : partName === 'semua_sisi' ? Object.values(faces)
    : partName === 'tinggi' ? [faces.front, faces.back, faces.left, faces.right].filter(Boolean)
    : partName === 'puncak' ? [faces.front, faces.back, faces.left, faces.right].filter(Boolean)
    : partName === 'selimut' ? [faces.surface].filter(Boolean)
    : partName === 'irisan' ? []
    : partName === 'kulit' ? Object.values(faces)
    : [faces[partName]].filter(Boolean);

  targets.forEach(face => {
    if (face && face.material) {
      face.material.emissive = new THREE.Color(0x6C8EF2);
      gsap.to(face.material, {
        emissiveIntensity: 0.3,
        duration: 0.4,
        yoyo: true,
        repeat: 2,
        ease: 'sine.inOut',
      });
    }
  });
}

/**
 * Reset highlight on all faces
 */
export function resetHighlight(shapeGroup) {
  const { faces } = shapeGroup.userData;
  if (!faces) return;

  Object.values(faces).forEach(face => {
    if (face.material) {
      gsap.to(face.material, {
        emissiveIntensity: 0,
        opacity: 0.92,
        duration: 0.3,
      });
    }
  });
}

// ============================================================
// BOX-LIKE UNFOLD/FOLD (Kubus & Balok)
// ============================================================
// Pure rotation-only. No position calculations needed because
// each pivot group is already placed on the hinge edge.
// ============================================================

/**
 * Unfold a box-like shape by rotating its pivot groups
 * Sequence: Front → Back (carries Top along) → Left → Right → Top unfolds from Back
 */
function unfoldBoxLike(tl, pivots) {
  if (!pivots) return;
  playSound('unfold');

  // 1) Front: rotate forward (around X axis, negative = falls toward +Z)
  if (pivots.front) {
    tl.to(pivots.front.rotation, {
      x: -Math.PI / 2,
      duration: UNFOLD_DURATION,
      ease: EASING,
    }, 0);
  }

  // 2) Back: rotate backward (around X axis, positive = falls toward -Z)
  //    The Top face is a child of Back, so it travels along automatically!
  if (pivots.back) {
    tl.to(pivots.back.rotation, {
      x: Math.PI / 2,
      duration: UNFOLD_DURATION,
      ease: EASING,
    }, STAGGER_DELAY);
  }

  // 3) Left: rotate left (around Z axis, positive = falls toward -X)
  if (pivots.left) {
    tl.to(pivots.left.rotation, {
      z: Math.PI / 2,
      duration: UNFOLD_DURATION,
      ease: EASING,
    }, STAGGER_DELAY * 2);
  }

  // 4) Right: rotate right (around Z axis, negative = falls toward +X)
  if (pivots.right) {
    tl.to(pivots.right.rotation, {
      z: -Math.PI / 2,
      duration: UNFOLD_DURATION,
      ease: EASING,
    }, STAGGER_DELAY * 3);
  }

  // 5) Top: unfold from back face (chained pivot)
  //    After back has fallen flat, top unfolds further flat
  if (pivots.top) {
    tl.to(pivots.top.rotation, {
      x: -Math.PI / 2,
      duration: UNFOLD_DURATION,
      ease: EASING,
    }, STAGGER_DELAY * 4);
  }
}

/**
 * Fold a box-like shape back by resetting all pivot rotations to 0
 * Reverse order: Top → Right → Left → Back → Front
 */
function foldBoxLike(tl, pivots) {
  if (!pivots) return;
  playSound('unfold');

  // Fold in reverse order for natural visual
  if (pivots.top) {
    tl.to(pivots.top.rotation, {
      x: 0,
      duration: UNFOLD_DURATION,
      ease: EASING,
    }, 0);
  }

  if (pivots.right) {
    tl.to(pivots.right.rotation, {
      z: 0,
      duration: UNFOLD_DURATION,
      ease: EASING,
    }, STAGGER_DELAY);
  }

  if (pivots.left) {
    tl.to(pivots.left.rotation, {
      z: 0,
      duration: UNFOLD_DURATION,
      ease: EASING,
    }, STAGGER_DELAY * 2);
  }

  if (pivots.back) {
    tl.to(pivots.back.rotation, {
      x: 0,
      duration: UNFOLD_DURATION,
      ease: EASING,
    }, STAGGER_DELAY * 3);
  }

  if (pivots.front) {
    tl.to(pivots.front.rotation, {
      x: 0,
      duration: UNFOLD_DURATION,
      ease: EASING,
    }, STAGGER_DELAY * 4);
  }
}

// ============================================================
// NON-BOX SHAPES (unchanged logic, uses position + rotation)
// ============================================================

/**
 * Generic fold-back for non-box shapes (restores original transforms)
 */
function foldGeneric(tl, faces) {
  Object.values(faces).forEach((face, i) => {
    const orig = face.userData;
    if (!orig.originalPosition) return;

    tl.to(face.position, {
      x: orig.originalPosition.x,
      y: orig.originalPosition.y,
      z: orig.originalPosition.z,
      duration: UNFOLD_DURATION,
      ease: EASING,
    }, i * STAGGER_DELAY);

    tl.to(face.rotation, {
      x: orig.originalRotation.x,
      y: orig.originalRotation.y,
      z: orig.originalRotation.z,
      duration: UNFOLD_DURATION,
      ease: EASING,
    }, i * STAGGER_DELAY);

    if (orig.originalScale) {
      tl.to(face.scale, {
        x: orig.originalScale.x,
        y: orig.originalScale.y,
        z: orig.originalScale.z,
        duration: UNFOLD_DURATION,
        ease: EASING,
      }, i * STAGGER_DELAY);
    }
  });
}

function unfoldPrisma(tl, faces, group) {
  const d = group.userData.dimensions || {};
  const baseY = 0;

  // Spread triangles forward/backward
  if (faces.frontTri) {
    tl.to(faces.frontTri.rotation, { x: -Math.PI / 2, duration: UNFOLD_DURATION, ease: EASING }, 0);
    tl.to(faces.frontTri.position, { y: baseY, z: d.depth / 2 + d.triHeight / 2, duration: UNFOLD_DURATION, ease: EASING }, 0);
  }

  if (faces.backTri) {
    tl.to(faces.backTri.rotation, { x: Math.PI / 2, y: Math.PI, duration: UNFOLD_DURATION, ease: EASING }, STAGGER_DELAY);
    tl.to(faces.backTri.position, { y: baseY, z: -(d.depth / 2 + d.triHeight / 2), duration: UNFOLD_DURATION, ease: EASING }, STAGGER_DELAY);
  }

  // Slant faces fold outward
  if (faces.leftSlant) {
    tl.to(faces.leftSlant.rotation, { x: -Math.PI / 2, y: -Math.PI / 2, duration: UNFOLD_DURATION, ease: EASING }, STAGGER_DELAY * 2);
    tl.to(faces.leftSlant.position, { y: baseY, x: -(d.base / 2 + 0.5), duration: UNFOLD_DURATION, ease: EASING }, STAGGER_DELAY * 2);
  }

  if (faces.rightSlant) {
    tl.to(faces.rightSlant.rotation, { x: Math.PI / 2, y: Math.PI / 2, duration: UNFOLD_DURATION, ease: EASING }, STAGGER_DELAY * 3);
    tl.to(faces.rightSlant.position, { y: baseY, x: d.base / 2 + 0.5, duration: UNFOLD_DURATION, ease: EASING }, STAGGER_DELAY * 3);
  }
}

function unfoldLimas(tl, faces, group) {
  const d = group.userData.dimensions || {};
  const hb = d.baseSize / 2;
  const slantH = Math.sqrt(d.height * d.height + hb * hb);

  // Fold triangles outward flat
  if (faces.front) {
    tl.to(faces.front.rotation, { x: -Math.PI / 2, duration: UNFOLD_DURATION, ease: EASING }, 0);
    tl.to(faces.front.position, { y: 0, z: hb + slantH / 2, duration: UNFOLD_DURATION, ease: EASING }, 0);
  }

  if (faces.back) {
    tl.to(faces.back.rotation, { x: Math.PI / 2, y: Math.PI, duration: UNFOLD_DURATION, ease: EASING }, STAGGER_DELAY);
    tl.to(faces.back.position, { y: 0, z: -(hb + slantH / 2), duration: UNFOLD_DURATION, ease: EASING }, STAGGER_DELAY);
  }

  if (faces.left) {
    tl.to(faces.left.rotation, { x: -Math.PI / 2, y: -Math.PI / 2, z: 0, duration: UNFOLD_DURATION, ease: EASING }, STAGGER_DELAY * 2);
    tl.to(faces.left.position, { y: 0, x: -(hb + slantH / 2), duration: UNFOLD_DURATION, ease: EASING }, STAGGER_DELAY * 2);
  }

  if (faces.right) {
    tl.to(faces.right.rotation, { x: Math.PI / 2, y: Math.PI / 2, z: 0, duration: UNFOLD_DURATION, ease: EASING }, STAGGER_DELAY * 3);
    tl.to(faces.right.position, { y: 0, x: hb + slantH / 2, duration: UNFOLD_DURATION, ease: EASING }, STAGGER_DELAY * 3);
  }
}

function unfoldKerucut(tl, faces, group) {
  const d = group.userData.dimensions || {};

  // Separate cone from base, flatten
  if (faces.surface) {
    tl.to(faces.surface.position, { y: d.height + 0.5, duration: UNFOLD_DURATION * 1.5, ease: EASING }, 0);
    tl.to(faces.surface.scale, { x: 1.3, z: 1.3, y: 0.1, duration: UNFOLD_DURATION * 1.5, ease: EASING }, 0);
    tl.to(faces.surface.rotation, { y: Math.PI, duration: UNFOLD_DURATION * 1.5, ease: EASING }, 0);
  }
}

function unfoldTabung(tl, faces, group) {
  const d = group.userData.dimensions || {};
  const hh = d.height / 2;

  // Move top circle up
  if (faces.top) {
    tl.to(faces.top.position, { y: hh + d.radius + 0.5, duration: UNFOLD_DURATION, ease: EASING }, 0);
  }

  // Flatten cylinder surface
  if (faces.surface) {
    tl.to(faces.surface.scale, { x: 1.2, z: 0.01, duration: UNFOLD_DURATION * 1.5, ease: EASING }, STAGGER_DELAY);
    tl.to(faces.surface.position, { x: d.radius + 1.5, duration: UNFOLD_DURATION * 1.5, ease: EASING }, STAGGER_DELAY);
  }
}

function unfoldBola(tl, faces, group) {
  const d = group.userData.dimensions || {};
  const r = d.radius || 1.5;

  // "Orange peel" — spread slices outward
  const keys = Object.keys(faces);
  const count = keys.length;

  keys.forEach((key, i) => {
    const face = faces[key];
    const angle = (i / count) * Math.PI * 2;
    const spreadDist = r * 1.8;

    tl.to(face.position, {
      x: Math.sin(angle) * spreadDist,
      z: Math.cos(angle) * spreadDist,
      y: -r * 0.5,
      duration: UNFOLD_DURATION * 1.5,
      ease: EASING,
    }, i * STAGGER_DELAY * 0.5);

    tl.to(face.rotation, {
      x: Math.PI / 6,
      y: angle + Math.PI,
      duration: UNFOLD_DURATION * 1.5,
      ease: EASING,
    }, i * STAGGER_DELAY * 0.5);
  });
}

function unfoldGeneric(tl, faces, faceOrder, group) {
  // Generic: just spread faces outward
  faceOrder.forEach((name, i) => {
    const face = faces[name];
    if (!face) return;

    const angle = (i / faceOrder.length) * Math.PI * 2;
    tl.to(face.position, {
      x: Math.sin(angle) * 3,
      z: Math.cos(angle) * 3,
      y: 0,
      duration: UNFOLD_DURATION,
      ease: EASING,
    }, i * STAGGER_DELAY);
  });
}
