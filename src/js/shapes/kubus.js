// ============================================================
// shapes/kubus.js — Programmatic Cube (6 faces)
// ============================================================

import * as THREE from 'three';
import { createShapeMaterial, FACE_COLORS } from './shape-utils.js';

/**
 * Create a Kubus (Cube) shape group with separable faces for unfold
 * @param {number} size - side length
 * @returns {THREE.Group} with userData.faces for animation
 */
export function createKubus(size = 2) {
  const group = new THREE.Group();
  group.userData.shapeName = 'kubus';
  group.userData.isUnfolded = false;
  const half = size / 2;

  // Create 6 faces as separate planes
  const faces = {};

  // Bottom (alas) — stays in place
  faces.bottom = createFace(size, size, FACE_COLORS.bottom);
  faces.bottom.position.set(0, -half, 0);
  faces.bottom.rotation.x = -Math.PI / 2;
  faces.bottom.userData.pivotAxis = 'x';
  faces.bottom.userData.isBase = true;

  // Front
  faces.front = createFace(size, size, FACE_COLORS.front);
  faces.front.position.set(0, 0, half);
  faces.front.userData.pivotAxis = 'x';
  faces.front.userData.unfoldRotation = Math.PI / 2;
  faces.front.userData.pivotY = -half;
  faces.front.userData.pivotZ = half;

  // Back
  faces.back = createFace(size, size, FACE_COLORS.back);
  faces.back.position.set(0, 0, -half);
  faces.back.rotation.y = Math.PI;
  faces.back.userData.pivotAxis = 'x';
  faces.back.userData.unfoldRotation = -Math.PI / 2;
  faces.back.userData.pivotY = -half;
  faces.back.userData.pivotZ = -half;

  // Left
  faces.left = createFace(size, size, FACE_COLORS.left);
  faces.left.position.set(-half, 0, 0);
  faces.left.rotation.y = -Math.PI / 2;
  faces.left.userData.pivotAxis = 'z';
  faces.left.userData.unfoldRotation = Math.PI / 2;
  faces.left.userData.pivotY = -half;
  faces.left.userData.pivotX = -half;

  // Right
  faces.right = createFace(size, size, FACE_COLORS.right);
  faces.right.position.set(half, 0, 0);
  faces.right.rotation.y = Math.PI / 2;
  faces.right.userData.pivotAxis = 'z';
  faces.right.userData.unfoldRotation = -Math.PI / 2;
  faces.right.userData.pivotY = -half;
  faces.right.userData.pivotX = half;

  // Top
  faces.top = createFace(size, size, FACE_COLORS.top);
  faces.top.position.set(0, half, 0);
  faces.top.rotation.x = Math.PI / 2;
  faces.top.userData.pivotAxis = 'x';
  faces.top.userData.unfoldRotation = Math.PI / 2;
  faces.top.userData.pivotY = half;
  faces.top.userData.pivotZ = -half;
  faces.top.userData.dependsOn = 'back';

  // Store original transforms
  Object.values(faces).forEach(face => {
    face.userData.originalPosition = face.position.clone();
    face.userData.originalRotation = face.rotation.clone();
  });

  // Add edges for wireframe effect
  Object.values(faces).forEach(face => {
    const edges = new THREE.EdgesGeometry(face.geometry);
    const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.15,
    }));
    face.add(line);
    group.add(face);
  });

  group.userData.faces = faces;
  group.userData.faceOrder = ['front', 'back', 'left', 'right', 'top'];
  group.userData.size = size;

  // Center the group vertically
  group.position.y = half;

  return group;
}

function createFace(width, height, color) {
  const geometry = new THREE.PlaneGeometry(width, height);
  const material = createShapeMaterial(color);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
