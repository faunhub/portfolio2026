// Index page: hovering a "what i do" row pops up that skill's hand-drawn icon
// (assets/icons/*.svg) at a random spot on screen, slightly tilted. It fades
// out when the row is left; the next hover picks a new spot.
// Rows and icons are matched by data-doodle in index.html. Mouse only.

(() => {
  const MARGIN = 24;   // px kept clear of the screen edges and the page content
  const MAX_TILT = 15; // degrees either way
  const TRIES = 30;    // attempts at finding a spot that doesn't cover the content

  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const rand = (min, max) => Math.random() * (max - min) + min;

  // the parts of the page a doodle shouldn't land on
  const avoid = () =>
    [...document.querySelectorAll('nav, .text-wrapper, .info-container .image-wrapper')]
      .map((el) => el.getBoundingClientRect());

  const overlaps = (a, b) =>
    a.left < b.right + MARGIN && a.right > b.left - MARGIN &&
    a.top < b.bottom + MARGIN && a.bottom > b.top - MARGIN;

  function place(doodle) {
    const size = doodle.offsetWidth;
    const maxX = window.innerWidth - size - MARGIN;
    const maxY = window.innerHeight - size - MARGIN;
    const blocked = avoid();

    let x = rand(MARGIN, maxX);
    let y = rand(MARGIN, maxY);
    for (let i = 0; i < TRIES; i++) {
      const box = { left: x, top: y, right: x + size, bottom: y + size };
      if (!blocked.some((r) => overlaps(box, r))) break;
      x = rand(MARGIN, maxX);
      y = rand(MARGIN, maxY);
    }

    doodle.style.left = `${x}px`;
    doodle.style.top = `${y}px`;
    doodle.style.setProperty('--tilt', `${rand(-MAX_TILT, MAX_TILT).toFixed(1)}deg`);
  }

  document.querySelectorAll('.skill-row[data-doodle]').forEach((row) => {
    const doodle = document.querySelector(`.doodle[data-doodle="${row.dataset.doodle}"]`);
    if (!doodle) return;

    row.addEventListener('mouseenter', () => {
      doodle.classList.remove('is-shown');
      place(doodle);
      void doodle.offsetWidth; // restart the pop-in from the new spot
      doodle.classList.add('is-shown');
    });

    row.addEventListener('mouseleave', () => doodle.classList.remove('is-shown'));
  });
})();
