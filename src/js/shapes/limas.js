// ============================================================
// shapes/limas.js — Square Pyramid (5 faces)
// ============================================================

import * as THREE from 'three';
import { createShapeMaterial, addEdges, storeOriginalTransform, FACE_COLORS } from './shape-utils.js';

export function createLimas(baseSize = 2, height = 2.5) {
  const group = new THREE.Group();
  group.userData.shapeName = 'limas';
  group.userData.isUnfolded = false;
  const hb = baseSize / 2;

  const faces = {};

  // Bottom (square base)
  faces.bottom = makeFace(baseSize, baseSize, FACE_COLORS.bottom);
  faces.bottom.position.set(0, 0, 0);
  faces.bottom.rotation.x = -Math.PI / 2;
  faces.bottom.userData.isBase = true;

  // 4 triangular side faces
  const slantHeight = Math.sqrt(height * height + hb * hb);
  const sideAngle = Math.atan2(height, hb);

  // Front triangle
  faces.front = makeTriFace(baseSize, slantHeight, FACE_COLORS.front);
  faces.front.position.set(0, height / 2, hb);
  faces.front.rotation.x = Math.PI / 2 - sideAngle;

  // Back triangle
  faces.back = makeTriFace(baseSize, slantHeight, FACE_COLORS.back);
  faces.back.position.set(0, height / 2, -hb);
  faces.back.rotation.x = -(Math.PI / 2 - sideAngle);
  faces.back.rotation.y = Math.PI;

  // Left triangle
  faces.left = makeTriFace(baseSize, slantHeight, FACE_COLORS.left);
  faces.left.position.set(-hb, height / 2, 0);
  faces.left.rotation.y = -Math.PI / 2;
  faces.left.rotation.x = Math.PI / 2 - sideAngle;

  // Right triangle
  faces.right = makeTriFace(baseSize, slantHeight, FACE_COLORS.right);
  faces.right.position.set(hb, height / 2, 0);
  faces.right.rotation.y = Math.PI / 2;
  faces.right.rotation.x = Math.PI / 2 - sideAngle;

  Object.values(faces).forEach(f => {
    storeOriginalTransform(f);
    addEdges(f);
    group.add(f);
  });

  group.userData.faces = faces;
  group.userData.faceOrder = ['front', 'back', 'left', 'right'];
  group.userData.dimensions = { baseSize, height };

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

function makeTriFace(base, slantHeight, color) {
  const shape = new THREE.Shape();
  shape.moveTo(-base / 2, 0);
  shape.lineTo(base / 2, 0);
  shape.lineTo(0, slantHeight);
  shape.closePath();

  const geo = new THREE.ShapeGeometry(shape);
  const mat = createShapeMaterial(color);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  return mesh;
}
