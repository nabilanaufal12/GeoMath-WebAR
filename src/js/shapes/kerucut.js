// ============================================================
// shapes/kerucut.js — Cone (circle base + cone surface)
// ============================================================

import * as THREE from 'three';
import { createShapeMaterial, addEdges, storeOriginalTransform, FACE_COLORS } from './shape-utils.js';

export function createKerucut(radius = 1.2, height = 2.5) {
  const group = new THREE.Group();
  group.userData.shapeName = 'kerucut';
  group.userData.isUnfolded = false;

  const faces = {};

  // Base circle
  const baseGeo = new THREE.CircleGeometry(radius, 48);
  const baseMat = createShapeMaterial(FACE_COLORS.bottom);
  faces.bottom = new THREE.Mesh(baseGeo, baseMat);
  faces.bottom.rotation.x = -Math.PI / 2;
  faces.bottom.position.y = 0;
  faces.bottom.userData.isBase = true;
  faces.bottom.castShadow = true;

  // Cone surface
  const coneGeo = new THREE.ConeGeometry(radius, height, 48, 1, true);
  const coneMat = createShapeMaterial(FACE_COLORS.side1, { opacity: 0.88 });
  faces.surface = new THREE.Mesh(coneGeo, coneMat);
  faces.surface.position.y = height / 2;
  faces.surface.castShadow = true;

  Object.values(faces).forEach(f => {
    storeOriginalTransform(f);
    addEdges(f, 0xffffff, 0.1);
    group.add(f);
  });

  group.userData.faces = faces;
  group.userData.faceOrder = ['surface'];
  group.userData.dimensions = { radius, height };

  return group;
}
