// ============================================================
// qr-scanner.js — QR Code scanning via camera using html5-qrcode
// ============================================================

import { Html5Qrcode } from 'html5-qrcode';
import { SHAPE_ORDER } from './formula-data.js';

let html5QrCode = null;
let isScanning = false;

/**
 * Initialize the QR scanner
 * @param {string} containerId - DOM element ID for the scanner
 */
export function initScanner(containerId) {
  if (html5QrCode) {
    html5QrCode = null;
  }
  html5QrCode = new Html5Qrcode(containerId);
}

/**
 * Start scanning for QR codes
 * @param {Function} onSuccess - Callback with (shapeName) when valid QR is found
 * @param {Function} onError - Callback with (message) on error
 * @param {string|null} expectedShape - If set, only accept this shape's QR code
 * @returns {Promise<void>}
 */
export async function startScanning(onSuccess, onError, expectedShape = null) {
  if (!html5QrCode || isScanning) return;

  try {
    isScanning = true;

    await html5QrCode.start(
      { facingMode: 'environment' },  // Use back camera
      {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0,
        disableFlip: false,
      },
      (decodedText) => {
        // Validate the QR code content
        const shapeName = decodedText.trim().toLowerCase();

        if (!SHAPE_ORDER.includes(shapeName)) {
          // Not a valid GeoMath AR QR code — ignore silently
          return;
        }

        if (expectedShape && shapeName !== expectedShape) {
          // QR doesn't match the selected shape
          if (onError) {
            onError(`QR ini untuk "${shapeName}", bukan "${expectedShape}". Coba scan QR yang benar ya!`);
          }
          return;
        }

        // Valid QR found! Stop scanning and notify
        stopScanning().then(() => {
          onSuccess(shapeName);
        });
      },
      (_errorMessage) => {
        // QR code not found in this frame — this is normal, do nothing
      }
    );
  } catch (err) {
    isScanning = false;
    console.error('QR Scanner error:', err);
    if (onError) {
      onError('Tidak bisa membuka kamera. Pastikan kamu mengizinkan akses kamera ya!');
    }
  }
}

/**
 * Stop the scanner and release camera
 * @returns {Promise<void>}
 */
export async function stopScanning() {
  if (!html5QrCode || !isScanning) return;

  try {
    await html5QrCode.stop();
  } catch (err) {
    console.warn('Error stopping scanner:', err);
  }
  isScanning = false;
}

/**
 * Get the video element from the scanner for AR background
 * @returns {HTMLVideoElement|null}
 */
export function getScannerVideo() {
  if (!html5QrCode) return null;
  // html5-qrcode creates a video element inside the container
  const container = document.getElementById('qr-reader');
  if (container) {
    return container.querySelector('video');
  }
  return null;
}

/**
 * Check if scanner is currently active
 * @returns {boolean}
 */
export function isScannerActive() {
  return isScanning;
}
