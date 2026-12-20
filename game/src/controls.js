export function createControls(canvas, actions) {
  const keys = new Set();
  const controls = { pitch: 0, roll: 0, rudder: 0, throttle: 0, pointerPitch: 0 };
  const update = () => {
    controls.pitch = (keys.has('ArrowDown') ? 1 : 0) - (keys.has('ArrowUp') ? 1 : 0);
    controls.roll = (keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('KeyA') ? 1 : 0);
    controls.rudder = (keys.has('KeyE') ? 1 : 0) - (keys.has('KeyQ') ? 1 : 0);
    controls.throttle = (keys.has('KeyW') ? 1 : 0) - (keys.has('KeyS') ? 1 : 0);
    if (!keys.has('ArrowUp') && !keys.has('ArrowDown')) controls.pitch = controls.pointerPitch;
  };
  window.addEventListener('keydown', event => {
    const code = event.code;
    if (['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(code)) event.preventDefault();
    if (event.repeat && ['KeyC','KeyF','KeyG','KeyP','KeyM','KeyR','KeyX','Digit1','Digit2','Enter','Space'].includes(code)) return;
    keys.add(code); update();
    if (code === 'Space') actions.drop();
    if (code === 'KeyF') actions.coolant();
    if (code === 'KeyG') actions.gear();
    if (code === 'KeyX') actions.lift();
    if (code === 'KeyC') actions.cockpit();
    if (code === 'KeyP' || code === 'Escape') actions.pause();
    if (code === 'KeyM') actions.mute();
    if (code === 'KeyR') actions.restart();
    if (code === 'Digit1') actions.decision(0);
    if (code === 'Digit2') actions.decision(1);
    if (code === 'Enter') actions.confirm();
  });
  window.addEventListener('keyup', event => { keys.delete(event.code); update(); });
  canvas.addEventListener('pointermove', event => {
    if (event.buttons) controls.pointerPitch = Math.max(-1, Math.min(1, (event.clientY / innerHeight - 0.5) * 2));
  });
  canvas.addEventListener('pointerdown', event => {
    const x = event.clientX / innerWidth, y = event.clientY / innerHeight;
    if (actions.click(x, y)) return;
    if (actions.flight() && y > 0.25 && y < 0.72) controls.pointerPitch = (y - 0.48) * 1.6;
  });
  return { state: controls, blur: () => keys.clear() };
}
