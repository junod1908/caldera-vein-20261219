export function createAudioEngine() {
  let context, engine, gain, thermal, thermalGain;
  return {
    start() {
      if (context) { context.resume(); return; }
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      context = new AudioContext();
      engine = context.createOscillator();
      engine.type = 'sawtooth';
      gain = context.createGain();
      gain.gain.value = 0;
      engine.connect(gain).connect(context.destination);
      engine.start();
      thermal = context.createOscillator();
      thermal.type = 'triangle';
      thermalGain = context.createGain();
      thermalGain.gain.value = 0;
      thermal.connect(thermalGain).connect(context.destination);
      thermal.start();
    },
    update(state) {
      if (!context) return;
      const on = state.screen === 'flight' && !state.muted;
      engine.frequency.setTargetAtTime(38 + state.throttle * 72, context.currentTime, 0.1);
      gain.gain.setTargetAtTime(on ? 0.025 : 0, context.currentTime, 0.1);
      thermal.frequency.setTargetAtTime(70 + state.heat * 2, context.currentTime, 0.2);
      thermalGain.gain.setTargetAtTime(on && state.inThermal ? 0.035 : 0, context.currentTime, 0.2);
    },
    tone(type, muted = false) {
      if (!context || muted) return;
      const notes = type === 'win' ? [262, 330, 392, 523, 659] : type === 'seal' ? [140, 440, 660] : type === 'alarm' ? [180, 140] : [520, 780];
      notes.forEach((frequency, index) => {
        const osc = context.createOscillator();
        const envelope = context.createGain();
        const start = context.currentTime + index * 0.09;
        osc.frequency.value = frequency;
        osc.type = type === 'alarm' ? 'sawtooth' : 'sine';
        envelope.gain.setValueAtTime(0, start);
        envelope.gain.linearRampToValueAtTime(0.07, start + 0.01);
        envelope.gain.exponentialRampToValueAtTime(0.001, start + 0.22);
        osc.connect(envelope).connect(context.destination);
        osc.start(start);
        osc.stop(start + 0.25);
      });
    }
  };
}
