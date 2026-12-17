// Pixel-dissolve load animation for the works cards.
// Lays a canvas "cover" over each thumbnail, then clears it in random blocks
// so the image underneath appears piece by piece. Cards go left to right,
// overlapping: each starts once the previous one is HANDOFF revealed.

const COVER_COLOR = '#F5F5F5'; // page background (html in styles/main.css)
const BLOCK = 12;              // block size in CSS px
const DURATION = 600;          // ms per card
const HANDOFF = 0.5;           // start the next card once this share of the current one is revealed

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function imageReady(img) {
  if (!img) return Promise.resolve();
  if (img.decode) return img.decode().catch(() => {});
  if (img.complete) return Promise.resolve();
  return new Promise((res) => {
    img.addEventListener('load', res, { once: true });
    img.addEventListener('error', res, { once: true });
  });
}

// Puts a solid cover over the card's thumbnail and returns a function that
// dissolves it (resolving when done), or null if the card can't be covered.
function cover(card) {
  const wrapper = card.querySelector('.image-wrapper');
  if (!wrapper) return null;

  const w = wrapper.offsetWidth;
  const h = wrapper.offsetHeight;
  if (!w || !h) return null;

  const dpr = window.devicePixelRatio || 1;
  const canvas = document.createElement('canvas');
  canvas.className = 'dissolve-cover';
  canvas.width = Math.ceil(w * dpr);
  canvas.height = Math.ceil(h * dpr);
  wrapper.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  ctx.fillStyle = COVER_COLOR;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const size = BLOCK * dpr;
  const cols = Math.ceil(canvas.width / size);
  const rows = Math.ceil(canvas.height / size);
  const cells = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) cells.push([x * size, y * size]);
  }
  shuffle(cells);

  // Resolves once HANDOFF of the blocks are cleared (when the next card may
  // start); the dissolve itself carries on to the end.
  return () =>
    new Promise((handoff) => {
      const handoffAt = Math.floor(cells.length * HANDOFF);
      let handedOff = false;
      let cleared = 0;
      let start = null;

      const frame = (now) => {
        if (start === null) start = now;
        const t = Math.min((now - start) / DURATION, 1);
        const target = Math.floor(easeOutCubic(t) * cells.length);

        for (; cleared < target; cleared++) {
          const [x, y] = cells[cleared];
          ctx.clearRect(x, y, size, size);
        }

        if (!handedOff && (cleared >= handoffAt || t >= 1)) {
          handedOff = true;
          handoff();
        }

        if (t < 1) requestAnimationFrame(frame);
        else canvas.remove();
      };

      requestAnimationFrame(frame);
    });
}

async function run() {
  // Cover every card first so none flash before its turn.
  const queue = [...document.querySelectorAll('.works-card')]
    .map((card) => ({ card, play: cover(card) }))
    .filter((item) => item.play);

  for (const { card, play } of queue) {
    await imageReady(card.querySelector('.thumbnail-default'));
    await play(); // resolves at the handoff point, not at the end
  }
}

if (!reduceMotion) run();
