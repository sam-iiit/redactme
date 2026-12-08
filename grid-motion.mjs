const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const surface = document.documentElement;
const travel = 8;
let targetX = 0;
let targetY = 0;
let x = 0;
let y = 0;
let frame = null;

function moveGrid() {
  x += (targetX - x) * 0.12;
  y += (targetY - y) * 0.12;
  const settled = Math.abs(targetX - x) < 0.06 && Math.abs(targetY - y) < 0.06;
  if (settled) {
    x = targetX;
    y = targetY;
  }
  surface.style.setProperty('--grid-x', x.toFixed(2) + 'px');
  surface.style.setProperty('--grid-y', y.toFixed(2) + 'px');
  frame = settled ? null : window.requestAnimationFrame(moveGrid);
}

function centerGrid() {
  targetX = 0;
  targetY = 0;
  if (frame !== null) window.cancelAnimationFrame(frame);
  frame = null;
  if (reducedMotion.matches || !finePointer.matches) {
    x = y = 0;
    surface.style.removeProperty('--grid-x');
    surface.style.removeProperty('--grid-y');
  } else if (x !== 0 || y !== 0) {
    frame = window.requestAnimationFrame(moveGrid);
  }
}

window.addEventListener('pointermove', event => {
  if (!finePointer.matches || reducedMotion.matches || event.pointerType !== 'mouse') return;
  targetX = Math.max(-travel, Math.min(travel, (event.clientX / window.innerWidth * 2 - 1) * travel));
  targetY = Math.max(-travel, Math.min(travel, (event.clientY / window.innerHeight * 2 - 1) * travel));
  if (frame === null) frame = window.requestAnimationFrame(moveGrid);
}, { passive: true });
surface.addEventListener('pointerleave', centerGrid);
window.addEventListener('blur', centerGrid);
reducedMotion.addEventListener('change', centerGrid);
finePointer.addEventListener('change', centerGrid);
