// ============================================================
// qr-generator.js — Generate QR codes for each shape
// ============================================================

import QRCode from 'qrcode';
import { FORMULA_DATA, SHAPE_ORDER } from './formula-data.js';

/**
 * Generate a QR code as a data URL
 * @param {string} shapeName - The shape identifier (e.g. 'kubus')
 * @param {Object} options - QR code options
 * @returns {Promise<string>} Data URL of the QR code image
 */
export async function generateQRDataURL(shapeName, options = {}) {
  const {
    width = 256,
    margin = 2,
    colorDark = '#1E293B',
    colorLight = '#FFFFFF',
  } = options;

  try {
    return await QRCode.toDataURL(shapeName, {
      width,
      margin,
      color: {
        dark: colorDark,
        light: colorLight,
      },
      errorCorrectionLevel: 'M',
    });
  } catch (err) {
    console.error(`Failed to generate QR for ${shapeName}:`, err);
    return null;
  }
}

/**
 * Generate a QR code and render it to a canvas element
 * @param {HTMLCanvasElement} canvas - Target canvas
 * @param {string} shapeName - The shape identifier
 * @param {Object} options - QR code options
 */
export async function generateQRToCanvas(canvas, shapeName, options = {}) {
  const {
    width = 256,
    margin = 2,
    colorDark = '#1E293B',
    colorLight = '#FFFFFF',
  } = options;

  try {
    await QRCode.toCanvas(canvas, shapeName, {
      width,
      margin,
      color: {
        dark: colorDark,
        light: colorLight,
      },
      errorCorrectionLevel: 'M',
    });
  } catch (err) {
    console.error(`Failed to render QR for ${shapeName}:`, err);
  }
}

/**
 * Generate all 7 QR codes as data URLs
 * @returns {Promise<Object>} Map of shapeName -> dataURL
 */
export async function generateAllQRCodes() {
  const results = {};

  for (const shapeName of SHAPE_ORDER) {
    const data = FORMULA_DATA[shapeName];
    if (!data) continue;
    results[shapeName] = {
      dataURL: await generateQRDataURL(shapeName),
      nama: data.nama,
      icon: data.icon,
      formula: data.rumus.volume.formula,
    };
  }

  return results;
}
