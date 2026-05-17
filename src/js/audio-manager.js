// ============================================================
// audio-manager.js — SFX and Text-to-Speech (TTS) handler
// ============================================================

const audioElements = {};
let isTTSEnabled = false;

// Preload SFX
export function initAudio() {
  const sfxList = {
    unfold: '/assets/audio/unfold.mp3',
    pop: '/assets/audio/pop.mp3'
  };

  for (const [key, src] of Object.entries(sfxList)) {
    const audio = new Audio(src);
    audio.preload = 'auto';
    audioElements[key] = audio;
  }
}

/**
 * Play a preloaded sound effect
 * @param {string} name - The key of the sound (e.g. 'unfold', 'pop')
 */
export function playSound(name) {
  const audio = audioElements[name];
  if (audio) {
    // Clone node to allow rapid overlapping playback (e.g., multiple pops)
    const clone = audio.cloneNode();
    clone.volume = 0.5; // adjust default volume
    clone.play().catch(e => {
      // Browser autoplay policy might block this if user hasn't interacted
      console.warn(`Could not play audio ${name}:`, e);
    });
  }
}

/**
 * Enable or disable TTS
 * @param {boolean} enabled 
 */
export function setTTSEnabled(enabled) {
  isTTSEnabled = enabled;
  if (!enabled) {
    window.speechSynthesis.cancel();
  }
}

/**
 * Speak text using Web Speech API
 * @param {string} text - The text to read out
 */
export function speakText(text) {
  if (!isTTSEnabled || !('speechSynthesis' in window)) return;

  // Stop any currently playing speech to avoid overlap
  window.speechSynthesis.cancel();

  // Create utterance
  const utterance = new SpeechSynthesisUtterance(text);
  
  // Try to set language to Indonesian
  utterance.lang = 'id-ID';
  utterance.rate = 1.0; // normal speed
  utterance.pitch = 1.0; // normal pitch
  
  // Note: Finding a specific voice is optional, setting lang to 'id-ID' usually works
  // if the OS supports it.
  
  window.speechSynthesis.speak(utterance);
}
