// ============================================================
// utils.js — Helper functions
// ============================================================

/**
 * Delay helper — returns a promise that resolves after ms milliseconds
 */
export const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Clamp a number between min and max
 */
export const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

/**
 * Linear interpolation
 */
export const lerp = (start, end, t) => start + (end - start) * t;

/**
 * Convert degrees to radians
 */
export const degToRad = (deg) => deg * (Math.PI / 180);

/**
 * Convert radians to degrees
 */
export const radToDeg = (rad) => rad * (180 / Math.PI);

/**
 * Format a number to fixed decimal places, removing trailing zeros
 */
export const formatNumber = (num, decimals = 2) => {
  return parseFloat(num.toFixed(decimals)).toString();
};

/**
 * Simple DOM selector shorthand
 */
export const $ = (selector) => document.querySelector(selector);
export const $$ = (selector) => document.querySelectorAll(selector);

/**
 * Add event listener with cleanup
 */
export const on = (el, event, handler, options) => {
  el.addEventListener(event, handler, options);
  return () => el.removeEventListener(event, handler, options);
};

/**
 * Detect if device is mobile
 */
export const isMobile = () => {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
};

/**
 * Check if camera API is available
 */
export const hasCameraSupport = () => {
  return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
};
