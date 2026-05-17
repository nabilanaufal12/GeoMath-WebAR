// ============================================================
// shapes/kubus.js — Cube with hierarchical pivot/hinge groups
// ============================================================
//
// Architecture:
//   mainGroup (y = half, positions cube above grid)
//   ├── faces.bottom (static base, flat on XZ plane)
//   ├── pivots.front (Group at front edge of base)
//   │   └── faces.front (mesh, local offset upward)
//   ├── pivots.back (Group at back edge of base)
//   │   ├── faces.back (mesh, local offset upward)
//   │   └── pivots.top (Group at top edge of back face) ← CHAINED
//   │       └── faces.top (mesh, local offset outward)
//   ├── pivots.left (Group at left edge of base)
//   │   └── faces.left (mesh, local offset upward)
//   └── pivots.right (Group at right edge of base)
//       └── faces.right (mesh, local offset upward)
//
// Unfold = rotate each pivot's .rotation.x or .rotation.z by ±π/2.
// No position tweens needed. Edges stay perfectly locked.
// ============================================================

import * as THREE from 'three';
import { createShapeMaterial, addEdges, FACE_COLORS } from './shape-utils.js';

// Pre-load dice texture
const textureLoader = new THREE.TextureLoader();
const diceTexture = textureLoader.load('/assets/textures/dice.png');
diceTexture.colorSpace = THREE.SRGBColorSpace;

function getDiceMaterial(num) {
  const tex = diceTexture.clone();
  tex.needsUpdate = true;
  tex.repeat.set(1/3, 1/3);
  
  // Map 1-6 to the 3x3 grid in the generated texture
  // 1: col 0, row 2 | 2: col 1, row 2 | 3: col 2, row 2
  // 4: col 0, row 1 | 5: col 1, row 1 | 6: col 2, row 1
  const idx = num - 1;
  const col = idx % 3;
  const row = 2 - Math.floor(idx / 3);
  
  tex.offset.set(col * (1/3), row * (1/3));
  
  return new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.7,
    metalness: 0.1,
    side: THREE.DoubleSide
  });
}

/**
 * Create a Kubus (Cube) with proper hinge pivots for cardboard-style unfolding
 * @param {number} size - side length
 * @returns {THREE.Group}
 */
export function createKubus(size = 2) {
  const group = new THREE.Group();
  group.userData.shapeName = 'kubus';
  group.userData.isUnfolded = false;
  group.userData.size = size;
  group.userData.shapeType = 'box'; // tells animation-controller which unfolder to use

  const half = size / 2;
  const faces = {};
  const pivots = {};

  // ─── Bottom (alas) ─── stays flat, no pivot needed ───
  faces.bottom = createFace(size, size, FACE_COLORS.bottom, 1);
  faces.bottom.rotation.x = -Math.PI / 2;  // lay flat on XZ
  faces.bottom.position.y = -half;
  faces.bottom.userData.isBase = true;
  group.add(faces.bottom);

  // ─── Front face ─── hinge at front edge of base ───
  pivots.front = new THREE.Group();
  pivots.front.position.set(0, -half, half); // front edge of bottom
  faces.front = createFace(size, size, FACE_COLORS.front, 2);
  faces.front.position.set(0, half, 0);      // local: rises upward from hinge
  addEdges(faces.front);
  pivots.front.add(faces.front);
  group.add(pivots.front);

  // ─── Back face ─── hinge at back edge of base ───
  pivots.back = new THREE.Group();
  pivots.back.position.set(0, -half, -half); // back edge of bottom
  faces.back = createFace(size, size, FACE_COLORS.back, 3);
  faces.back.position.set(0, half, 0);       // local: rises upward from hinge
  addEdges(faces.back);
  pivots.back.add(faces.back);

  //   ─── Top face ─── CHAINED inside back pivot ───
  //   Hinge sits at the top edge of the back face (local coords)
  pivots.top = new THREE.Group();
  pivots.top.position.set(0, size, 0); // top edge of back face (local)
  faces.top = createFace(size, size, FACE_COLORS.top, 6);
  faces.top.position.set(0, 0, -half); // local: extends inward toward center
  faces.top.rotation.x = Math.PI / 2;  // initially perpendicular = forms the top
  addEdges(faces.top);
  pivots.top.add(faces.top);
  pivots.back.add(pivots.top);         // ← top is child of back

  group.add(pivots.back);

  // ─── Left face ─── hinge at left edge of base ───
  pivots.left = new THREE.Group();
  pivots.left.position.set(-half, -half, 0); // left edge of bottom
  faces.left = createFace(size, size, FACE_COLORS.left, 4);
  faces.left.position.set(0, half, 0);        // local: rises upward from hinge
  faces.left.rotation.y = -Math.PI / 2;       // face inward
  addEdges(faces.left);
  pivots.left.add(faces.left);
  group.add(pivots.left);

  // ─── Right face ─── hinge at right edge of base ───
  pivots.right = new THREE.Group();
  pivots.right.position.set(half, -half, 0);  // right edge of bottom
  faces.right = createFace(size, size, FACE_COLORS.right, 5);
  faces.right.position.set(0, half, 0);        // local: rises upward from hinge
  faces.right.rotation.y = Math.PI / 2;        // face inward
  addEdges(faces.right);
  pivots.right.add(faces.right);
  group.add(pivots.right);

  // ─── Add edges to bottom face (done last since it's not in a pivot) ───
  addEdges(faces.bottom);

  // ─── Store references ───
  group.userData.faces = faces;
  group.userData.pivots = pivots;
  group.userData.faceOrder = ['front', 'back', 'left', 'right', 'top'];

  // Toggle texture method
  group.toggleRealWorldMode = function(isActive) {
    Object.values(faces).forEach(face => {
      if (isActive) {
        face.material = face.userData.texturedMaterial;
      } else {
        face.material = face.userData.originalMaterial;
      }
      face.material.needsUpdate = true;
    });
  };

  // Center the group so the bottom sits on y = 0
  group.position.y = half;

  return group;
}

// ── Helper ──
function createFace(width, height, color, diceNumber) {
  const geometry = new THREE.PlaneGeometry(width, height);
  const material = createShapeMaterial(color);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  
  // Store original solid material
  mesh.userData.originalMaterial = material;
  // Create and store real-world textured material
  mesh.userData.texturedMaterial = getDiceMaterial(diceNumber);
  
  return mesh;
}
