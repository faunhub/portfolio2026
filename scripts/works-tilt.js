// Works page: give each polaroid its own random tilt on every page load.
// The angle goes into --tilt, which .works-card .image-wrapper uses in styles/main.css.

const MAX_TILT = 4; // degrees either way
const MIN_TILT = 1; // never quite straight, so every card looks dropped by hand

document.querySelectorAll('.works-card').forEach((card) => {
  const angle = MIN_TILT + Math.random() * (MAX_TILT - MIN_TILT);
  const sign = Math.random() < 0.5 ? -1 : 1;
  card.style.setProperty('--tilt', `${(sign * angle).toFixed(2)}deg`);
});
