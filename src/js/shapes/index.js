// ============================================================
// shapes/index.js — Shape factory registry
// ============================================================

import { createKubus } from './kubus.js';
import { createBalok } from './balok.js';
import { createPrisma } from './prisma.js';
import { createLimas } from './limas.js';
import { createKerucut } from './kerucut.js';
import { createTabung } from './tabung.js';
import { createBola } from './bola.js';
import { createSimpleShape } from './shape-utils.js';

const shapeFactories = {
  kubus: createKubus,
  balok: createBalok,
  prisma: createPrisma,
  limas: createLimas,
  kerucut: createKerucut,
  tabung: createTabung,
  bola: createBola,
};

/**
 * Create a full interactive shape with separable faces
 */
export function createShape(shapeName) {
  const factory = shapeFactories[shapeName];
  if (!factory) {
    console.warn(`Shape "${shapeName}" not found, using kubus`);
    return createKubus();
  }
  return factory();
}

/**
 * Create a simple preview shape (single mesh, for card thumbnails)
 */
export { createSimpleShape };
