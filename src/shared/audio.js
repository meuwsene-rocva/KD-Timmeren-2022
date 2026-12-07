const MIN_GAIN = 0.0001;
const NOISE_DURATION_SEC = 0.3;

export function createAudioEngine({
  initialMuted = false,
  onMuteChange = null,
  audioContextFactory = null,
} = {}) {
  let muted = Boolean(initialMuted);
  let ctx = null;
  let noiseBuffer = null;

  function resolveAudioContextCtor() {
    if (typeof window === 'undefined') return null;
    return window.AudioContext || window.webkitAudioContext || null;
  }

  function unlock() {
    if (muted) return null;
    try {
      if (!ctx) {
        if (typeof audioContextFactory === 'function') {
          ctx = audioContextFactory();
        } else {
          const Ctor = resolveAudioContextCtor();
          if (!Ctor) return null;
          ctx = new Ctor();
        }
      }
      if (!ctx) return null;
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        const res = ctx.resume();
        if (res && typeof res.catch === 'function') {
          res.catch(() => {});
        }
      }
      return ctx;
    } catch {
      return null;
    }
  }

  function getNoiseBuffer(activeCtx) {
    if (noiseBuffer) return noiseBuffer;
    const sampleRate = activeCtx.sampleRate || 44100;
    const length = Math.max(1, Math.floor(sampleRate * NOISE_DURATION_SEC));
    const buffer = activeCtx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    noiseBuffer = buffer;
    return noiseBuffer;
  }

  function prepareContext() {
    if (muted) return null;
    return unlock();
  }

  function scheduleTone(activeCtx, {
    type = 'triangle',
    startFreq,
    endFreq = null,
    startTime,
    duration,
    peakGain,
    attack = 0.008,
    filterType = null,
    filterFreq = 1200,
  }) {
    const osc = activeCtx.createOscillator();
    const gain = activeCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, startTime);
    if (endFreq !== null && endFreq !== startFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);
    }

    gain.gain.setValueAtTime(MIN_GAIN, startTime);
    gain.gain.linearRampToValueAtTime(Math.max(MIN_GAIN, peakGain), startTime + attack);
    gain.gain.exponentialRampToValueAtTime(MIN_GAIN, startTime + duration);

    if (filterType && typeof activeCtx.createBiquadFilter === 'function') {
      const filter = activeCtx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(filterFreq, startTime);
      osc.connect(filter);
      filter.connect(gain);
    } else {
      osc.connect(gain);
    }

    gain.connect(activeCtx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.01);
  }

  function scheduleNoise(activeCtx, {
    startTime,
    duration,
    peakGain,
    filterType = 'bandpass',
    startFreq = 1000,
    endFreq = null,
    q = 1.5,
  }) {
    if (typeof activeCtx.createBufferSource !== 'function') return;
    const src = activeCtx.createBufferSource();
    src.buffer = getNoiseBuffer(activeCtx);

    const filter = activeCtx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(startFreq, startTime);
    if (endFreq !== null && endFreq !== startFreq) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), startTime + duration);
    }
    if (filter.Q && typeof filter.Q.setValueAtTime === 'function') {
      filter.Q.setValueAtTime(q, startTime);
    }

    const gain = activeCtx.createGain();
    gain.gain.setValueAtTime(MIN_GAIN, startTime);
    gain.gain.linearRampToValueAtTime(Math.max(MIN_GAIN, peakGain), startTime + 0.004);
    gain.gain.exponentialRampToValueAtTime(MIN_GAIN, startTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(activeCtx.destination);
    src.start(startTime);
    src.stop(startTime + duration + 0.01);
  }

  function playOk() {
    try {
      const activeCtx = prepareContext();
      if (!activeCtx) return false;
      const t = activeCtx.currentTime || 0;
      scheduleTone(activeCtx, {
        type: 'triangle',
        startFreq: 523.25,
        startTime: t,
        duration: 0.13,
        peakGain: 0.11,
      });
      scheduleTone(activeCtx, {
        type: 'triangle',
        startFreq: 659.25,
        startTime: t + 0.075,
        duration: 0.135,
        peakGain: 0.11,
      });
      return true;
    } catch {
      return false;
    }
  }

  function playErr() {
    try {
      const activeCtx = prepareContext();
      if (!activeCtx) return false;
      const t = activeCtx.currentTime || 0;
      scheduleTone(activeCtx, {
        type: 'triangle',
        startFreq: 175,
        endFreq: 112,
        startTime: t,
        duration: 0.22,
        peakGain: 0.1,
        filterType: 'lowpass',
        filterFreq: 420,
      });
      scheduleTone(activeCtx, {
        type: 'sawtooth',
        startFreq: 172,
        endFreq: 108,
        startTime: t,
        duration: 0.19,
        peakGain: 0.04,
        filterType: 'lowpass',
        filterFreq: 420,
      });
      return true;
    } catch {
      return false;
    }
  }

  function playStep() {
    try {
      const activeCtx = prepareContext();
      if (!activeCtx) return false;
      const t = activeCtx.currentTime || 0;
      scheduleNoise(activeCtx, {
        startTime: t,
        duration: 0.018,
        peakGain: 0.06,
        filterType: 'highpass',
        startFreq: 1800,
        q: 1,
      });
      scheduleTone(activeCtx, {
        type: 'sine',
        startFreq: 880,
        startTime: t,
        duration: 0.055,
        peakGain: 0.08,
        attack: 0.004,
      });
      return true;
    } catch {
      return false;
    }
  }

  function playWin() {
    try {
      const activeCtx = prepareContext();
      if (!activeCtx) return false;
      const t = activeCtx.currentTime || 0;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const start = t + idx * 0.09;
        scheduleTone(activeCtx, {
          type: 'triangle',
          startFreq: freq,
          startTime: start,
          duration: 0.34,
          peakGain: 0.11,
        });
        scheduleTone(activeCtx, {
          type: 'sine',
          startFreq: freq * 2,
          startTime: start,
          duration: 0.22,
          peakGain: 0.035,
        });
      });
      return true;
    } catch {
      return false;
    }
  }

  function playWood() {
    try {
      const activeCtx = prepareContext();
      if (!activeCtx) return false;
      const t = activeCtx.currentTime || 0;
      scheduleNoise(activeCtx, {
        startTime: t,
        duration: 0.024,
        peakGain: 0.12,
        filterType: 'bandpass',
        startFreq: 950,
        q: 3,
      });
      scheduleTone(activeCtx, {
        type: 'sine',
        startFreq: 260,
        endFreq: 135,
        startTime: t,
        duration: 0.075,
        peakGain: 0.14,
        attack: 0.003,
      });
      return true;
    } catch {
      return false;
    }
  }

  function playMeasure() {
    try {
      const activeCtx = prepareContext();
      if (!activeCtx) return false;
      const t = activeCtx.currentTime || 0;
      scheduleNoise(activeCtx, {
        startTime: t,
        duration: 0.012,
        peakGain: 0.05,
        filterType: 'highpass',
        startFreq: 3200,
        q: 1.2,
      });
      scheduleTone(activeCtx, {
        type: 'sine',
        startFreq: 2400,
        startTime: t,
        duration: 0.05,
        peakGain: 0.07,
        attack: 0.003,
      });
      scheduleTone(activeCtx, {
        type: 'sine',
        startFreq: 3600,
        startTime: t + 0.006,
        duration: 0.044,
        peakGain: 0.045,
        attack: 0.003,
      });
      return true;
    } catch {
      return false;
    }
  }

  function playSaw() {
    try {
      const activeCtx = prepareContext();
      if (!activeCtx) return false;
      const t = activeCtx.currentTime || 0;
      scheduleNoise(activeCtx, {
        startTime: t,
        duration: 0.22,
        peakGain: 0.06,
        filterType: 'bandpass',
        startFreq: 1400,
        endFreq: 2100,
        q: 2.2,
      });
      scheduleTone(activeCtx, {
        type: 'sawtooth',
        startFreq: 145,
        endFreq: 165,
        startTime: t,
        duration: 0.21,
        peakGain: 0.03,
        filterType: 'lowpass',
        filterFreq: 680,
      });
      return true;
    } catch {
      return false;
    }
  }

  function playLevel() {
    try {
      const activeCtx = prepareContext();
      if (!activeCtx) return false;
      const t = activeCtx.currentTime || 0;
      scheduleTone(activeCtx, {
        type: 'sine',
        startFreq: 1046.5,
        startTime: t,
        duration: 0.22,
        peakGain: 0.09,
        attack: 0.005,
      });
      scheduleTone(activeCtx, {
        type: 'sine',
        startFreq: 1567.98,
        startTime: t + 0.015,
        duration: 0.2,
        peakGain: 0.055,
        attack: 0.005,
      });
      return true;
    } catch {
      return false;
    }
  }

  function isMuted() {
    return muted;
  }

  function setMuted(nextMuted) {
    muted = Boolean(nextMuted);
    if (typeof onMuteChange === 'function') {
      try {
        onMuteChange(muted);
      } catch {
        // Ignore persistence errors from mute listener
      }
    }
    return muted;
  }

  function toggleMute() {
    const next = setMuted(!muted);
    if (!next) {
      unlock();
      playStep();
    }
    return next;
  }

  function dispose() {
    try {
      if (ctx && typeof ctx.close === 'function') {
        const res = ctx.close();
        if (res && typeof res.catch === 'function') {
          res.catch(() => {});
        }
      }
    } catch {
      // Ignore close errors
    } finally {
      ctx = null;
      noiseBuffer = null;
    }
  }

  return {
    isMuted,
    setMuted,
    toggleMute,
    unlock,
    dispose,
    playOk,
    playErr,
    playStep,
    playWin,
    playWood,
    playMeasure,
    playSaw,
    playLevel,
  };
}
