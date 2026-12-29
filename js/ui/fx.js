// Sounds and vibration. Sounds are made in code, so there are no files to download.
// Call sound() and haptic() only from a tap: iOS does not allow them at other times.

// Each tone is [frequency, start, length], times in seconds.
const SOUNDS = {
  digit: [[523, 0, 0.07]],
  note: [[880, 0, 0.04]],
  mistake: [[196, 0, 0.16]],
  unit: [[523, 0, 0.1], [659, 0.08, 0.1], [784, 0.16, 0.2]],
  won: [[523, 0, 0.14], [659, 0.12, 0.14], [784, 0.24, 0.14], [1047, 0.36, 0.45]],
  lost: [[392, 0, 0.2], [330, 0.18, 0.2], [262, 0.36, 0.4]],
};
const VOLUME = 0.12;

function playTone(audio, [frequency, start, length]) {
  const from = audio.currentTime + start;
  const tone = audio.createOscillator();
  const volume = audio.createGain();
  tone.type = 'triangle';
  tone.frequency.value = frequency;
  volume.gain.setValueAtTime(0, from);
  volume.gain.linearRampToValueAtTime(VOLUME, from + 0.01);
  volume.gain.exponentialRampToValueAtTime(0.001, from + length);
  tone.connect(volume).connect(audio.destination);
  tone.start(from);
  tone.stop(from + length + 0.02);
}

// iPhones have no vibrate(), but switching a hidden switch gives a light tap.
function tapSwitch() {
  const label = document.createElement('label');
  label.style.display = 'none';
  label.innerHTML = '<input type="checkbox" switch>';
  document.head.append(label);
  label.click();
  label.remove();
}

export function createFx(settings) {
  let audio = null;

  function sound(name) {
    if (!settings.sounds) return;
    try {
      if (!audio) {
        // Mixes with music and follows the silent switch.
        if (navigator.audioSession) navigator.audioSession.type = 'ambient';
        audio = new window.AudioContext();
      }
      if (audio.state !== 'running') audio.resume().catch(() => {});
      for (const tone of SOUNDS[name]) playTone(audio, tone);
    } catch { /* no audio on this phone: the game goes on without it */ }
  }

  function haptic() {
    if (!settings.vibration) return;
    try {
      if (navigator.vibrate) navigator.vibrate(10);
      else tapSwitch();
    } catch { /* not supported */ }
  }

  return { sound, haptic };
}
