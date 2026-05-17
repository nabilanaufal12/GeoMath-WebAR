// ============================================================
// ui-controller.js — Page navigation, HUD, formula panel
// ============================================================

import { FORMULA_DATA, SHAPE_ORDER } from './formula-data.js';
import { formatNumber, $ } from './utils.js';
import { playSound, speakText } from './audio-manager.js';

// Current state
let currentStep = 0;
let totalSteps = 0;

export const getCurrentStep = () => currentStep;

/**
 * Navigate between page sections
 */
export function navigateTo(pageId) {
  // Hide all sections
  document.querySelectorAll('.page-section').forEach(section => {
    section.classList.remove('active');
  });

  // Show target section
  const target = document.getElementById(pageId);
  if (target) {
    target.classList.add('active');
  }

  // Toggle bg decor visibility
  const bgDecor = document.getElementById('bg-decor');
  if (bgDecor) {
    bgDecor.style.display = pageId === 'page-ar' ? 'none' : 'block';
  }
}

/**
 * Build the shape selection grid
 */
export function buildShapeGrid(onShapeSelect) {
  const grid = document.getElementById('shape-grid');
  if (!grid) return;

  grid.innerHTML = '';

  SHAPE_ORDER.forEach(shapeName => {
    const data = FORMULA_DATA[shapeName];
    if (!data) return;

    const card = document.createElement('button');
    card.className = 'shape-card';
    card.id = `shape-card-${shapeName}`;
    card.style.setProperty('--shape-color', data.color);
    card.setAttribute('aria-label', `Pilih ${data.nama}`);

    card.innerHTML = `
      <div class="shape-card-preview" id="preview-${shapeName}">
        <span class="shape-card-icon">${data.icon}</span>
      </div>
      <span class="shape-card-name">${data.nama}</span>
      <span class="shape-card-formula">${data.rumus.volume.formula}</span>
    `;

    card.addEventListener('click', () => onShapeSelect(shapeName));
    grid.appendChild(card);
  });
}

/**
 * Update AR HUD with shape info
 */
export function updateARHud(shapeName) {
  const data = FORMULA_DATA[shapeName];
  if (!data) return;

  const nameEl = document.getElementById('ar-shape-name');
  if (nameEl) nameEl.textContent = data.nama;

  // Reset formula panel
  hideFormulaPanel();
  hideDescriptionPanel();
  
  // Show tap hint
  const tapHint = document.getElementById('tap-hint');
  if (tapHint) {
    tapHint.classList.add('visible');
    tapHint.textContent = `Tap objek 3D untuk membuka jaring-jaring ${data.nama}`;
  }
}

/**
 * Show formula step in the panel
 */
export function showFormulaStep(shapeName, stepIndex) {
  const data = FORMULA_DATA[shapeName];
  if (!data) return;

  const steps = data.animationSteps;
  currentStep = stepIndex;
  totalSteps = steps.length;

  const panel = document.getElementById('formula-panel');
  const textEl = document.getElementById('formula-step-text');
  const subEl = document.getElementById('formula-step-subtext');
  const indicator = document.getElementById('formula-step-indicator');

  if (!panel || !textEl || !subEl) return;

  const step = steps[stepIndex];
  if (!step) return;

  // Show panel
  panel.classList.add('visible');
  
  // Hide tap hint
  const tapHint = document.getElementById('tap-hint');
  if (tapHint) tapHint.classList.remove('visible');

  // Update text
  textEl.textContent = step.text;
  subEl.textContent = step.subText || '';
  
  // Play SFX and TTS
  playSound('pop');
  speakText(`${step.text}. ${step.subText || ''}`);

  // Update step indicator dots
  if (indicator) {
    indicator.innerHTML = '';
    for (let i = 0; i < totalSteps; i++) {
      const dot = document.createElement('div');
      dot.className = 'formula-step-dot';
      if (i === stepIndex) dot.classList.add('active');
      else if (i < stepIndex) dot.classList.add('completed');
      indicator.appendChild(dot);
    }
  }

  // Show full formula card if flagged
  const fullCard = document.getElementById('formula-full-card');
  if (step.showFullFormula && fullCard) {
    const volFormula = data.rumus.volume;
    const labelEl = document.getElementById('formula-full-label');
    const formulaEl = document.getElementById('formula-full-text');
    const valueEl = document.getElementById('formula-full-value');

    if (labelEl) labelEl.textContent = volFormula.label;
    if (formulaEl) formulaEl.textContent = volFormula.formula;

    // Calculate value
    if (volFormula.calculate && data.dimensi) {
      const val = volFormula.calculate(data.dimensi);
      if (valueEl) valueEl.textContent = `= ${formatNumber(val)} ${volFormula.satuan}`;
    }

    // Animate in
    setTimeout(() => fullCard.classList.add('visible'), 100);
  }
}

/**
 * Hide the formula panel
 */
export function hideFormulaPanel() {
  const panel = document.getElementById('formula-panel');
  const fullCard = document.getElementById('formula-full-card');
  if (panel) panel.classList.remove('visible');
  if (fullCard) fullCard.classList.remove('visible');
  currentStep = 0;
}

/**
 * Toggle description panel
 */
export function toggleDescriptionPanel(shapeName) {
  const panel = document.getElementById('description-panel');
  if (!panel) return;

  const isVisible = panel.classList.contains('visible');
  
  if (isVisible) {
    panel.classList.remove('visible');
    return;
  }

  // Populate description
  const data = FORMULA_DATA[shapeName];
  if (!data) return;

  const titleEl = document.getElementById('desc-title');
  const textEl = document.getElementById('desc-text');
  const formulasEl = document.getElementById('desc-formulas');

  if (titleEl) titleEl.innerHTML = `${data.icon} ${data.nama}`;
  if (textEl) textEl.textContent = data.deskripsi;

  if (formulasEl) {
    formulasEl.innerHTML = '';
    Object.values(data.rumus).forEach(r => {
      const item = document.createElement('div');
      item.className = 'description-formula-item';
      item.innerHTML = `
        <div class="description-formula-label">${r.label}</div>
        <div class="description-formula-text">${r.formula}</div>
        <div class="description-formula-desc">${r.penjelasan}</div>
      `;
      formulasEl.appendChild(item);
    });
  }

  panel.classList.add('visible');
}

/**
 * Hide description panel
 */
export function hideDescriptionPanel() {
  const panel = document.getElementById('description-panel');
  if (panel) panel.classList.remove('visible');
}

/**
 * Show loading overlay
 */
export function showLoading(text = 'Memuat model 3D...') {
  const loading = document.getElementById('ar-loading');
  const textEl = loading?.querySelector('.ar-loading-text');
  if (loading) loading.classList.remove('hidden');
  if (textEl) textEl.textContent = text;
}

/**
 * Hide loading overlay
 */
export function hideLoading() {
  const loading = document.getElementById('ar-loading');
  if (loading) loading.classList.add('hidden');
}

/**
 * Toggle dimension panel
 */
export function toggleDimensionPanel(shapeName, onDimensionChange) {
  const panel = document.getElementById('dimension-panel');
  if (!panel) return;

  const isVisible = panel.classList.contains('visible');
  
  if (isVisible) {
    panel.classList.remove('visible');
    return;
  }

  // Populate sliders
  buildDimensionSliders(shapeName, onDimensionChange);
  panel.classList.add('visible');
}

/**
 * Hide dimension panel
 */
export function hideDimensionPanel() {
  const panel = document.getElementById('dimension-panel');
  if (panel) panel.classList.remove('visible');
}

/**
 * Build dynamic dimension sliders based on shape
 */
export function buildDimensionSliders(shapeName, onChange) {
  const container = document.getElementById('dimension-sliders-container');
  if (!container) return;
  container.innerHTML = '';

  const data = FORMULA_DATA[shapeName];
  if (!data || !data.dimensi) return;

  Object.entries(data.dimensi).forEach(([key, val]) => {
    const label = data.dimensiLabels?.[key] || key;
    
    const group = document.createElement('div');
    group.className = 'slider-group';
    
    const row = document.createElement('div');
    row.className = 'slider-label-row';
    row.innerHTML = `<span>${label} (${key})</span> <span class="slider-val" id="val-${key}">${val}</span>`;
    
    const input = document.createElement('input');
    input.type = 'range';
    input.min = '1';
    input.max = '10';
    input.step = '0.5';
    input.value = val;
    
    input.addEventListener('input', (e) => {
      const newVal = parseFloat(e.target.value);
      document.getElementById(`val-${key}`).textContent = newVal;
      onChange(key, newVal);
    });

    group.appendChild(row);
    group.appendChild(input);
    container.appendChild(group);
  });
}

