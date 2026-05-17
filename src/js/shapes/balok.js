// ============================================================
// shapes/balok.js — Programmatic Rectangular Prism (6 faces)
// ============================================================

import * as THREE from 'three';
import { createShapeMaterial, addEdges, storeOriginalTransform, FACE_COLORS } from './shape-utils.js';

export function createBalok(p = 2.5, l = 1.5, t = 2) {
  const group = new THREE.Group();
  group.userData.shapeName = 'balok';
  group.userData.isUnfolded = false;
  const hp = p / 2, hl = l / 2, ht = t / 2;

  const faces = {};

  // Bottom (alas)
  faces.bottom = makeFace(p, l, FACE_COLORS.bottom);
  faces.bottom.position.set(0, -ht, 0);
  faces.bottom.rotation.x = -Math.PI / 2;
  faces.bottom.userData.isBase = true;

  // Front
  faces.front = makeFace(p, t, FACE_COLORS.front);
  faces.front.position.set(0, 0, hl);

  // Back
  faces.back = makeFace(p, t, FACE_COLORS.back);
  faces.back.position.set(0, 0, -hl);
  faces.back.rotation.y = Math.PI;

  // Left
  faces.left = makeFace(l, t, FACE_COLORS.left);
  faces.left.position.set(-hp, 0, 0);
  faces.left.rotation.y = -Math.PI / 2;

  // Right
  faces.right = makeFace(l, t, FACE_COLORS.right);
  faces.right.position.set(hp, 0, 0);
  faces.right.rotation.y = Math.PI / 2;

  // Top
  faces.top = makeFace(p, l, FACE_COLORS.top);
  faces.top.position.set(0, ht, 0);
  faces.top.rotation.x = Math.PI / 2;

  Object.values(faces).forEach(f => {
    storeOriginalTransform(f);
    addEdges(f);
    group.add(f);
  });

  group.userData.faces = faces;
  group.userData.faceOrder = ['front', 'back', 'left', 'right', 'top'];
  group.userData.dimensions = { p, l, t };
  group.position.y = ht;

  return group;
}

function makeFace(w, h, color) {
  const geo = new THREE.PlaneGeometry(w, h);
  const mat = createShapeMaterial(color);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
