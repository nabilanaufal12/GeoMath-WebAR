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

  const hp = p / 2; // half panjang
  const hl = l / 2; // half lebar
  const ht = t / 2; // half tinggi
  const faces = {};
  const pivots = {};

  // ─── Bottom (alas) ─── p × l, static ───
  faces.bottom = makeFace(p, l, FACE_COLORS.bottom);
  faces.bottom.rotation.x = -Math.PI / 2;
  faces.bottom.position.y = -ht;
  faces.bottom.userData.isBase = true;
  group.add(faces.bottom);

  // ─── Front ─── p × t, hinge at front edge (z = +hl) ───
  pivots.front = new THREE.Group();
  pivots.front.position.set(0, -ht, hl);
  faces.front = makeFace(p, t, FACE_COLORS.front);
  faces.front.position.set(0, ht, 0); // local: half-height up from hinge
  addEdges(faces.front);
  pivots.front.add(faces.front);
  group.add(pivots.front);

  // ─── Back ─── p × t, hinge at back edge (z = -hl) ───
  pivots.back = new THREE.Group();
  pivots.back.position.set(0, -ht, -hl);
  faces.back = makeFace(p, t, FACE_COLORS.back);
  faces.back.position.set(0, ht, 0);
  addEdges(faces.back);
  pivots.back.add(faces.back);

  //   ─── Top ─── p × l, CHAINED inside back pivot ───
  //   Hinge at top edge of back face
  pivots.top = new THREE.Group();
  pivots.top.position.set(0, t, 0); // top edge of back face (local)
  faces.top = makeFace(p, l, FACE_COLORS.top);
  faces.top.position.set(0, 0, -hl);  // extends inward (local -Z)
  faces.top.rotation.x = Math.PI / 2;  // perpendicular = forms top
  addEdges(faces.top);
  pivots.top.add(faces.top);
  pivots.back.add(pivots.top);

  group.add(pivots.back);

  // ─── Left ─── l × t, hinge at left edge (x = -hp) ───
  pivots.left = new THREE.Group();
  pivots.left.position.set(-hp, -ht, 0);
  faces.left = makeFace(l, t, FACE_COLORS.left);
  faces.left.position.set(0, ht, 0);
  faces.left.rotation.y = -Math.PI / 2;
  addEdges(faces.left);
  pivots.left.add(faces.left);
  group.add(pivots.left);

  // ─── Right ─── l × t, hinge at right edge (x = +hp) ───
  pivots.right = new THREE.Group();
  pivots.right.position.set(hp, -ht, 0);
  faces.right = makeFace(l, t, FACE_COLORS.right);
  faces.right.position.set(0, ht, 0);
  faces.right.rotation.y = Math.PI / 2;
  addEdges(faces.right);
  pivots.right.add(faces.right);
  group.add(pivots.right);

  // Edges for bottom (not in a pivot)
  addEdges(faces.bottom);

  // Store references
  group.userData.faces = faces;
  group.userData.pivots = pivots;
  group.userData.faceOrder = ['front', 'back', 'left', 'right', 'top'];

  // Center vertically
  group.position.y = ht;

  return group;
}

// ── Helper ──
function makeFace(w, h, color) {
  const geo = new THREE.PlaneGeometry(w, h);
  const mat = createShapeMaterial(color);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
