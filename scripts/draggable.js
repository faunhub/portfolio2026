// Drag the index-page photo around with the mouse.
// Moves .image-wrapper (not the <img>) so the dissolve cover travels with it.
// Mouse/trackpad only: on touch screens the photo stays put so the page still scrolls.

const wrapper = document.querySelector('.info-container .image-wrapper');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

if (wrapper && finePointer) {
  const img = wrapper.querySelector('.description-pic');
  img?.addEventListener('dragstart', (e) => e.preventDefault()); // no native ghost image

  let offsetX = 0; // current translate
  let offsetY = 0;
  let startX = 0;  // pointer position at drag start, minus the offset then
  let startY = 0;
  let bounds = null;

  wrapper.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    wrapper.setPointerCapture(e.pointerId);
    wrapper.classList.add('is-dragging');
    startX = e.clientX - offsetX;
    startY = e.clientY - offsetY;

    // keep the photo inside the viewport
    const r = wrapper.getBoundingClientRect();
    bounds = {
      minX: offsetX - r.left,
      maxX: offsetX + (window.innerWidth - r.right),
      minY: offsetY - r.top,
      maxY: offsetY + (window.innerHeight - r.bottom),
    };
  });

  wrapper.addEventListener('pointermove', (e) => {
    if (!wrapper.hasPointerCapture(e.pointerId)) return;
    const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
    offsetX = clamp(e.clientX - startX, bounds.minX, bounds.maxX);
    offsetY = clamp(e.clientY - startY, bounds.minY, bounds.maxY);
    wrapper.style.translate = `${offsetX}px ${offsetY}px`;
  });

  const end = (e) => {
    if (wrapper.hasPointerCapture(e.pointerId)) wrapper.releasePointerCapture(e.pointerId);
    wrapper.classList.remove('is-dragging');
  };
  wrapper.addEventListener('pointerup', end);
  wrapper.addEventListener('pointercancel', end);
}
