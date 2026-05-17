// ============================================================
// shapes/prisma.js — Triangular Prism (5 faces)
// ============================================================

import * as THREE from 'three';
import { createShapeMaterial, addEdges, storeOriginalTransform, FACE_COLORS } from './shape-utils.js';

export function createPrisma(base = 2, triHeight = 1.73, depth = 3) {
  const group = new THREE.Group();
  group.userData.shapeName = 'prisma';
  group.userData.isUnfolded = false;
  const hd = depth / 2;
  const hb = base / 2;

  const faces = {};

  // Bottom (rectangular base)
  faces.bottom = makeFace(base, depth, FACE_COLORS.bottom);
  faces.bottom.position.set(0, 0, 0);
  faces.bottom.rotation.x = -Math.PI / 2;
  faces.bottom.userData.isBase = true;

  // Front triangle
  faces.frontTri = makeTriangle(base, triHeight, FACE_COLORS.front);
  faces.frontTri.position.set(0, triHeight / 2, hd);

  // Back triangle
  faces.backTri = makeTriangle(base, triHeight, FACE_COLORS.back);
  faces.backTri.position.set(0, triHeight / 2, -hd);
  faces.backTri.rotation.y = Math.PI;

  // Left slant face
  const slantWidth = Math.sqrt(hb * hb + triHeight * triHeight);
  const slantAngle = Math.atan2(triHeight, hb);
  faces.leftSlant = makeFace(slantWidth, depth, FACE_COLORS.left);
  faces.leftSlant.position.set(-hb / 2, triHeight / 2, 0);
  faces.leftSlant.rotation.y = -Math.PI / 2;
  faces.leftSlant.rotation.x = -(Math.PI / 2 - slantAngle);

  // Right slant face
  faces.rightSlant = makeFace(slantWidth, depth, FACE_COLORS.right);
  faces.rightSlant.position.set(hb / 2, triHeight / 2, 0);
  faces.rightSlant.rotation.y = Math.PI / 2;
  faces.rightSlant.rotation.x = (Math.PI / 2 - slantAngle);

  Object.values(faces).forEach(f => {
    storeOriginalTransform(f);
    addEdges(f);
    group.add(f);
  });

  group.userData.faces = faces;
  group.userData.faceOrder = ['frontTri', 'backTri', 'leftSlant', 'rightSlant'];
  group.userData.dimensions = { base, triHeight, depth };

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

function makeTriangle(base, height, color) {
  const shape = new THREE.Shape();
  shape.moveTo(-base / 2, -height / 2);
  shape.lineTo(base / 2, -height / 2);
  shape.lineTo(0, height / 2);
  shape.closePath();

  const geo = new THREE.ShapeGeometry(shape);
  const mat = createShapeMaterial(color);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  return mesh;
}
