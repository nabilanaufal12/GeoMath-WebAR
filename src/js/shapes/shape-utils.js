// ============================================================
// shapes/shape-utils.js — Shared utilities for shape creation
// ============================================================

import * as THREE from 'three';

/**
 * Color palette for shape faces
 */
export const FACE_COLORS = {
  bottom: 0x6C8EF2,   // blue
  top:    0xA78BFA,   // purple
  front:  0x5EEAD4,   // teal
  back:   0xF59E0B,   // amber
  left:   0xFB7185,   // rose
  right:  0x4ADE80,   // green
  side1:  0x38BDF8,   // sky
  side2:  0xF97316,   // orange
  side3:  0xE879F9,   // fuchsia
  base:   0x6C8EF2,   // blue (alias)
  slant:  0xFB7185,   // rose (alias)
};

/**
 * Create a standard material for shape faces
 */
export function createShapeMaterial(color, options = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    side: THREE.DoubleSide,
    metalness: 0.1,
    roughness: 0.4,
    transparent: true,
    opacity: options.opacity ?? 0.92,
    ...options,
  });
}

/**
 * Create edge lines for a mesh
 */
export function addEdges(mesh, color = 0xffffff, opacity = 0.15) {
  const edges = new THREE.EdgesGeometry(mesh.geometry);
  const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity,
  }));
  mesh.add(line);
  return line;
}

/**
 * Store original transforms for reset
 */
export function storeOriginalTransform(mesh) {
  mesh.userData.originalPosition = mesh.position.clone();
  mesh.userData.originalRotation = mesh.rotation.clone();
  mesh.userData.originalScale = mesh.scale.clone();
  mesh.userData.originalQuaternion = mesh.quaternion.clone();
}

/**
 * Create a triangle geometry from 3 vertices
 */
export function createTriangleGeometry(v1, v2, v3) {
  const geometry = new THREE.BufferGeometry();
  const vertices = new Float32Array([
    v1.x, v1.y, v1.z,
    v2.x, v2.y, v2.z,
    v3.x, v3.y, v3.z,
  ]);
  geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Create a simple 3D shape for card preview (single mesh, no unfold)
 */
export function createSimpleShape(shapeName, size = 1) {
  let geometry;
  const material = createShapeMaterial(FACE_COLORS.front, { opacity: 0.85 });

  switch (shapeName) {
    case 'kubus':
      geometry = new THREE.BoxGeometry(size, size, size);
      material.color.set(0x6C8EF2);
      break;
    case 'balok':
      geometry = new THREE.BoxGeometry(size * 1.4, size * 0.8, size);
      material.color.set(0xF2856C);
      break;
    case 'prisma':
      geometry = createPrismGeometry(size);
      material.color.set(0x8ED26C);
      break;
    case 'limas':
      geometry = createPyramidGeometry(size);
      material.color.set(0xF2D16C);
      break;
    case 'kerucut':
      geometry = new THREE.ConeGeometry(size * 0.5, size, 32);
      material.color.set(0xD26CE0);
      break;
    case 'tabung':
      geometry = new THREE.CylinderGeometry(size * 0.4, size * 0.4, size, 32);
      material.color.set(0x6CD2D2);
      break;
    case 'bola':
      geometry = new THREE.SphereGeometry(size * 0.5, 32, 32);
      material.color.set(0xF29C6C);
      break;
    default:
      geometry = new THREE.BoxGeometry(size, size, size);
  }

  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;

  // Add wireframe
  const wireframe = new THREE.EdgesGeometry(geometry);
  const lineMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.2 });
  mesh.add(new THREE.LineSegments(wireframe, lineMat));

  return mesh;
}

function createPrismGeometry(size) {
  const shape = new THREE.Shape();
  const half = size / 2;
  shape.moveTo(-half, -half);
  shape.lineTo(half, -half);
  shape.lineTo(0, half);
  shape.closePath();

  const extrudeSettings = { depth: size, bevelEnabled: false };
  const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geometry.center();
  return geometry;
}

function createPyramidGeometry(size) {
  const geometry = new THREE.ConeGeometry(size * 0.5 * Math.SQRT2, size, 4);
  geometry.rotateY(Math.PI / 4);
  return geometry;
}
