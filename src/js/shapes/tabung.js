// ============================================================
// shapes/tabung.js — Cylinder (2 circles + rectangular surface)
// ============================================================

import * as THREE from 'three';
import { createShapeMaterial, addEdges, storeOriginalTransform, FACE_COLORS } from './shape-utils.js';

export function createTabung(radius = 1, height = 2.5) {
  const group = new THREE.Group();
  group.userData.shapeName = 'tabung';
  group.userData.isUnfolded = false;
  const hh = height / 2;

  const faces = {};

  // Bottom circle
  const circleGeo = new THREE.CircleGeometry(radius, 48);

  faces.bottom = new THREE.Mesh(circleGeo, createShapeMaterial(FACE_COLORS.bottom));
  faces.bottom.rotation.x = -Math.PI / 2;
  faces.bottom.position.y = -hh;
  faces.bottom.userData.isBase = true;
  faces.bottom.castShadow = true;

  // Top circle
  faces.top = new THREE.Mesh(circleGeo.clone(), createShapeMaterial(FACE_COLORS.top));
  faces.top.rotation.x = Math.PI / 2;
  faces.top.position.y = hh;
  faces.top.castShadow = true;

  // Cylinder surface
  const surfaceGeo = new THREE.CylinderGeometry(radius, radius, height, 48, 1, true);
  faces.surface = new THREE.Mesh(surfaceGeo, createShapeMaterial(FACE_COLORS.side1, { opacity: 0.85 }));
  faces.surface.castShadow = true;

  Object.values(faces).forEach(f => {
    storeOriginalTransform(f);
    addEdges(f, 0xffffff, 0.1);
    group.add(f);
  });

  group.userData.faces = faces;
  group.userData.faceOrder = ['top', 'surface'];
  group.userData.dimensions = { radius, height };
  group.position.y = hh;

  return group;
}
