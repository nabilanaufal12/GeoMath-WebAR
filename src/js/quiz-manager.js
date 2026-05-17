import { FORMULA_DATA } from './formula-data.js';
import { playSound } from './audio-manager.js';
import gsap from 'gsap';

let currentAnswer = 0;
let currentShape = null;

export function initQuizManager() {
  const btnClose = document.getElementById('btn-close-quiz');
  const btnSubmit = document.getElementById('btn-submit-quiz');
  
  if (btnClose) {
    btnClose.addEventListener('click', hideQuizPanel);
  }
  
  if (btnSubmit) {
    btnSubmit.addEventListener('click', checkAnswer);
  }
}

export function toggleQuizPanel(shapeName, shapeGroup) {
  const panel = document.getElementById('quiz-panel');
  if (!panel) return;
  
  if (panel.classList.contains('visible')) {
    hideQuizPanel();
  } else {
    currentShape = shapeGroup;
    generateQuiz(shapeName);
    panel.classList.add('visible');
  }
}

export function hideQuizPanel() {
  const panel = document.getElementById('quiz-panel');
  if (panel) {
    panel.classList.remove('visible');
  }
  // Reset fields
  const inputEl = document.getElementById('quiz-input-answer');
  const feedbackEl = document.getElementById('quiz-feedback');
  if (inputEl) inputEl.value = '';
  if (feedbackEl) {
    feedbackEl.textContent = '';
    feedbackEl.className = 'quiz-feedback';
  }
}

function generateQuiz(shapeName) {
  const data = FORMULA_DATA[shapeName];
  if (!data || !data.dimensi) return;

  // Generate random dimensions (between 2 and 10)
  const randomDims = {};
  const questionParts = [];
  
  Object.keys(data.dimensi).forEach(key => {
    const randomVal = Math.floor(Math.random() * 9) + 2; // 2 to 10
    randomDims[key] = randomVal;
    
    // Fallback label to key if dimensiLabels isn't completely mapped
    const label = (data.dimensiLabels && data.dimensiLabels[key]) ? data.dimensiLabels[key] : key;
    questionParts.push(`${key}=${randomVal}`);
  });
  
  // Update question text
  const questionEl = document.getElementById('quiz-question-text');
  if (questionEl) {
    questionEl.textContent = `Berapa volume ${data.nama.toLowerCase()} jika ${questionParts.join(', ')}?`;
  }
  
  // Calculate correct answer
  if (data.rumus && data.rumus.volume && data.rumus.volume.calculate) {
    currentAnswer = data.rumus.volume.calculate(randomDims);
  }
  
  // Update unit label
  const unitEl = document.getElementById('quiz-unit-label');
  if (unitEl && data.rumus && data.rumus.volume) {
    unitEl.textContent = data.rumus.volume.satuan || 'cm³';
  }
  
  // Reset feedback and input
  const feedbackEl = document.getElementById('quiz-feedback');
  const inputEl = document.getElementById('quiz-input-answer');
  if (feedbackEl) {
    feedbackEl.textContent = '';
    feedbackEl.className = 'quiz-feedback';
  }
  if (inputEl) {
    inputEl.value = '';
    inputEl.focus();
  }
}

function checkAnswer() {
  const inputEl = document.getElementById('quiz-input-answer');
  const feedbackEl = document.getElementById('quiz-feedback');
  if (!inputEl || !feedbackEl) return;
  
  const userAnswer = parseFloat(inputEl.value);
  
  if (isNaN(userAnswer)) {
    feedbackEl.textContent = 'Masukkan angka yang valid!';
    feedbackEl.className = 'quiz-feedback incorrect';
    playSound('pop');
    return;
  }
  
  // We use Math.abs to allow tiny floating point differences if any, 
  // though we are using integers so it should be exact.
  if (Math.abs(userAnswer - currentAnswer) < 0.01) {
    // Correct!
    feedbackEl.textContent = 'Benar! Luar biasa 🎉';
    feedbackEl.className = 'quiz-feedback correct';
    
    triggerVictoryCelebration();
  } else {
    // Incorrect
    feedbackEl.textContent = 'Wah, masih kurang tepat. Coba lagi!';
    feedbackEl.className = 'quiz-feedback incorrect';
    playSound('pop');
  }
}

function triggerVictoryCelebration() {
  // 1. Play success sound (if we have one, otherwise just pop or multiple pops)
  playSound('pop');
  setTimeout(() => playSound('pop'), 150);
  setTimeout(() => playSound('pop'), 300);
  
  // 2. Confetti
  if (typeof confetti === 'function') {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#6C8EF2', '#FF9F43', '#28C76F', '#EA5455', '#9D65FF']
    });
  }
  
  // 3. GSAP Victory Jump on the 3D model
  if (currentShape) {
    // A quick jump and spin
    const originalY = currentShape.position.y;
    const tl = gsap.timeline();
    
    tl.to(currentShape.position, {
      y: originalY + 1.5,
      duration: 0.3,
      ease: 'power2.out',
      yoyo: true,
      repeat: 1
    }, 0);
    
    tl.to(currentShape.rotation, {
      y: currentShape.rotation.y + Math.PI * 2,
      duration: 0.6,
      ease: 'power2.inOut'
    }, 0);
  }
}
