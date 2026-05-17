// ============================================================
// shapes/balok.js — Rectangular Prism with hierarchical pivots
// ============================================================
//
// Same architectural approach as kubus.js but with asymmetric
// dimensions (panjang × lebar × tinggi).
//
// Architecture:
//   mainGroup (y = ht)
//   ├── faces.bottom (static base, p × l, flat on XZ)
//   ├── pivots.front (at z = +hl edge, front wall p × t)
//   │   └── faces.front
//   ├── pivots.back (at z = -hl edge, back wall p × t)
//   │   ├── faces.back
//   │   └── pivots.top (at top edge of back, chained)
//   │       └── faces.top (p × l)
//   ├── pivots.left (at x = -hp edge, left wall l × t)
//   │   └── faces.left
//   └── pivots.right (at x = +hp edge, right wall l × t)
//       └── faces.right
// ============================================================

import * as THREE from 'three';
import { createShapeMaterial, addEdges, FACE_COLORS } from './shape-utils.js';

/**
 * Create a Balok (Rectangular Prism) with hinge pivots
 * @param {number} p - panjang (length, X axis)
 * @param {number} l - lebar  (width,  Z axis)
 * @param {number} t - tinggi (height, Y axis)
 * @returns {THREE.Group}
 */
export function createBalok(p = 2.5, l = 1.5, t = 2) {
  const group = new THREE.Group();
  group.userData.shapeName = 'balok';
  group.userData.isUnfolded = false;
  group.userData.shapeType = 'box';
  group.userData.dimensions = { p, l, t };

  const faces = {};
  const pivots = {};

  // ─── Initialize empty meshes and pivots ───
  faces.bottom = makeFace(1, 1, FACE_COLORS.bottom);
  faces.bottom.rotation.x = -Math.PI / 2;
  faces.bottom.userData.isBase = true;
  group.add(faces.bottom);

  pivots.front = new THREE.Group();
  faces.front = makeFace(1, 1, FACE_COLORS.front);
  pivots.front.add(faces.front);
  group.add(pivots.front);

  pivots.back = new THREE.Group();
  faces.back = makeFace(1, 1, FACE_COLORS.back);
  pivots.back.add(faces.back);
  
  pivots.top = new THREE.Group();
  faces.top = makeFace(1, 1, FACE_COLORS.top);
  faces.top.rotation.x = Math.PI / 2;
  pivots.top.add(faces.top);
  pivots.back.add(pivots.top); // Chained
  group.add(pivots.back);

  pivots.left = new THREE.Group();
  faces.left = makeFace(1, 1, FACE_COLORS.left);
  faces.left.rotation.y = -Math.PI / 2;
  pivots.left.add(faces.left);
  group.add(pivots.left);

  pivots.right = new THREE.Group();
  faces.right = makeFace(1, 1, FACE_COLORS.right);
  faces.right.rotation.y = Math.PI / 2;
  pivots.right.add(faces.right);
  group.add(pivots.right);

  // Store references
  group.userData.faces = faces;
  group.userData.pivots = pivots;
  group.userData.faceOrder = ['front', 'back', 'left', 'right', 'top'];

  /**
   * Update the dimensions of the balok dynamically
   */
  group.updateDimensions = function(newP, newL, newT) {
    p = newP; l = newL; t = newT;
    const hp = p / 2;
    const hl = l / 2;
    const ht = t / 2;
    group.userData.dimensions = { p, l, t };

    // Update Bottom
    replaceGeometry(faces.bottom, p, l);
    faces.bottom.position.y = -ht;

    // Update Front
    replaceGeometry(faces.front, p, t);
    pivots.front.position.set(0, -ht, hl);
    faces.front.position.set(0, ht, 0);

    // Update Back
    replaceGeometry(faces.back, p, t);
    pivots.back.position.set(0, -ht, -hl);
    faces.back.position.set(0, ht, 0);

    // Update Top
    replaceGeometry(faces.top, p, l);
    pivots.top.position.set(0, t, 0);
    faces.top.position.set(0, 0, -hl);

    // Update Left
    replaceGeometry(faces.left, l, t);
    pivots.left.position.set(-hp, -ht, 0);
    faces.left.position.set(0, ht, 0);

    // Update Right
    replaceGeometry(faces.right, l, t);
    pivots.right.position.set(hp, -ht, 0);
    faces.right.position.set(0, ht, 0);

    // Update Edges
    Object.values(faces).forEach(f => {
      // Remove old edges
      const oldEdges = f.children.filter(c => c.type === 'LineSegments');
      oldEdges.forEach(edge => {
        edge.geometry.dispose();
        edge.material.dispose();
        f.remove(edge);
      });
      // Add new edges
      addEdges(f);
    });

    group.position.y = ht;
  };

  // Apply initial dimensions
  group.updateDimensions(p, l, t);

  return group;
}

// ── Helpers ──
function makeFace(w, h, color) {
  const geo = new THREE.PlaneGeometry(w, h);
  const mat = createShapeMaterial(color);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function replaceGeometry(mesh, w, h) {
  mesh.geometry.dispose();
  mesh.geometry = new THREE.PlaneGeometry(w, h);
}
