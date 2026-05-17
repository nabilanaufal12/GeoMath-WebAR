// ============================================================
// shapes/bola.js — Sphere with "orange peel" visualization
// ============================================================

import * as THREE from 'three';
import { createShapeMaterial, addEdges, storeOriginalTransform, FACE_COLORS } from './shape-utils.js';

export function createBola(radius = 1.5) {
  const group = new THREE.Group();
  group.userData.shapeName = 'bola';
  group.userData.isUnfolded = false;

  const faces = {};
  const segments = 6; // Number of orange peel slices

  // Create sphere slices (like orange peel segments)
  for (let i = 0; i < segments; i++) {
    const phiStart = (i / segments) * Math.PI * 2;
    const phiLength = (Math.PI * 2) / segments;

    const sliceGeo = new THREE.SphereGeometry(
      radius, 24, 16,
      phiStart, phiLength,
      0, Math.PI
    );

    const colors = [
      FACE_COLORS.front, FACE_COLORS.back, FACE_COLORS.left,
      FACE_COLORS.right, FACE_COLORS.top, FACE_COLORS.bottom
    ];

    const slice = new THREE.Mesh(sliceGeo, createShapeMaterial(colors[i % colors.length], { opacity: 0.88 }));
    slice.castShadow = true;

    faces[`slice${i}`] = slice;
  }

  // Add a wireframe sphere overlay for reference
  const wireGeo = new THREE.SphereGeometry(radius * 1.001, 24, 16);
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    wireframe: true,
    transparent: true,
    opacity: 0.06,
  });
  const wireframe = new THREE.Mesh(wireGeo, wireMat);
  group.add(wireframe);

  // Great circle indicator
  const circleGeo = new THREE.RingGeometry(radius - 0.02, radius + 0.02, 64);
  const circleMat = new THREE.MeshBasicMaterial({
    color: 0xA78BFA,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.3,
  });
  const greatCircle = new THREE.Mesh(circleGeo, circleMat);
  greatCircle.rotation.x = Math.PI / 2;
  group.add(greatCircle);
  group.userData.greatCircle = greatCircle;

  Object.values(faces).forEach(f => {
    storeOriginalTransform(f);
    group.add(f);
  });

  group.userData.faces = faces;
  group.userData.faceOrder = Object.keys(faces);
  group.userData.dimensions = { radius };
  group.position.y = radius;

  return group;
}
