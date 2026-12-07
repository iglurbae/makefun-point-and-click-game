// Every sound is synthesised with WebAudio: no audio files, nothing fetched.
// The context is created on the first user gesture (browsers demand that), and
// every call before then is a silent no-op. M toggles mute.

export function createAudio() {
  let context = null;
  let master = null;
  let muted = false;
  let ambient = null;

  function ensure() {
    if (context !== null) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      context = new AC();
      master = context.createGain();
      master.gain.value = muted ? 0 : 0.5;
      master.connect(context.destination);
      return true;
    } catch {
      return false;
    }
  }

  function tone(freq, dur, type, vol, when, slideTo) {
    if (!ensure() || muted) return;
    const t0 = context.currentTime + (when || 0);
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol || 0.2, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, vol, filterFreq, when, slideTo) {
    if (!ensure() || muted) return;
    const t0 = context.currentTime + (when || 0);
    const len = Math.max(1, Math.floor(context.sampleRate * dur));
    const buffer = context.createBuffer(1, len, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
    const src = context.createBufferSource();
    src.buffer = buffer;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq || 1200, t0);
    if (slideTo) filter.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), t0 + dur);
    const gain = context.createGain();
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol || 0.2, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(t0);
    src.stop(t0 + dur + 0.05);
  }

  return {
    get muted() { return muted; },
    unlock() { ensure(); },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    /** Soft click when a hotspot is pressed. */
    click() { tone(660, 0.07, 'triangle', 0.12); },
    /** Bright two-note chime when an item is picked up. */
    pickup() { tone(880, 0.12, 'sine', 0.18); tone(1318, 0.18, 'sine', 0.14, 0.07); },
    /** Low wooden clunk when the drawer unlocks. */
    clunk() { tone(140, 0.16, 'square', 0.16, 0, 70); noise(0.08, 0.12, 500); },
    /** Glug-glug pour when oil goes into the lantern. */
    pour() { noise(0.5, 0.14, 700, 0, 220); tone(220, 0.4, 'sine', 0.05, 0.05, 160); },
    /** Flint spark: a bright crackle and a high ping. */
    strike() { noise(0.09, 0.3, 5200); tone(2093, 0.5, 'sine', 0.12, 0.02, 1568); },
    /** A soft purr: a low oscillator wobbling slowly. */
    purr() {
      if (!ensure() || muted) return;
      const t0 = context.currentTime;
      const osc = context.createOscillator();
      const lfo = context.createOscillator();
      const lfoGain = context.createGain();
      const gain = context.createGain();
      osc.type = 'sawtooth';
      osc.frequency.value = 52;
      lfo.type = 'sine';
      lfo.frequency.value = 11;
      lfoGain.gain.value = 18;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      gain.gain.setValueAtTime(0, t0);
      gain.gain.linearRampToValueAtTime(0.1, t0 + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.6);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t0);
      lfo.start(t0);
      osc.stop(t0 + 1.7);
      lfo.stop(t0 + 1.7);
    },
    /** The win arpeggio: warm major notes climbing, then a soft landing. */
    win() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      for (let i = 0; i < notes.length; i += 1) tone(notes[i], 0.5, 'sine', 0.16, i * 0.13);
      tone(261.63, 1.4, 'triangle', 0.08, 0.65);
    },
    /** A wrong-combination thunk, gentle, never punishing. */
    nope() { tone(196, 0.14, 'triangle', 0.12, 0, 147); },
    /** Start the barely-there evening wind under the scene. */
    startAmbient() {
      if (!ensure() || ambient !== null) return;
      const len = context.sampleRate * 3;
      const buffer = context.createBuffer(1, len, context.sampleRate);
      const data = buffer.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i += 1) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 3.2;
      }
      const src = context.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      const filter = context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 320;
      const gain = context.createGain();
      gain.gain.value = 0.05;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      src.start();
      ambient = src;
    },
  };
}
