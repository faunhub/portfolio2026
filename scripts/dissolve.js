// Pixel-dissolve load animation.
// Lays a canvas "cover" over each image, then clears it in random blocks so
// the image underneath appears piece by piece. Images go in page order,
// overlapping: each starts once the previous one is HANDOFF revealed.
//
// Used on:
//   works page  - every .works-card .image-wrapper (waits for .thumbnail-default)
//   index page  - .info-container .image-wrapper (waits for .description-pic)
//   vault page  - .folder-button (waits for .folder-icon)
//
// Nothing starts before START_DELAY (counted from page load); a target can
// override it with its own delay.

const TARGETS = [
  { wrapper: '.works-card .image-wrapper', img: '.thumbnail-default' },
  { wrapper: '.info-container .image-wrapper', img: '.description-pic' },
  { wrapper: '.vault-text .folder-button', img: '.folder-icon' },
];

const COVER_COLOR = '#F5F5F2'; // page background (html in styles/main.css)
const BLOCK = 4;               // block size in CSS px
const START_DELAY = 500;       // ms after load before the first image starts
const DURATION = 600;          // ms per image
const HANDOFF = 0.5;           // start the next image once this share of the current one is revealed

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const wait = (ms) => new Promise((res) => setTimeout(res, ms));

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

// Puts a solid cover over the wrapper straight away (CSS stretches it to the
// wrapper, so it fits even before the image has loaded) and returns a
// function that dissolves it. That function resolves at the handoff point.
function cover(wrapper) {
  const canvas = document.createElement('canvas');
  canvas.className = 'dissolve-cover';
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = COVER_COLOR;
  ctx.fillRect(0, 0, 1, 1);
  wrapper.appendChild(canvas);
  wrapper.classList.add('is-dissolving');

  const finish = () => {
    canvas.remove();
    wrapper.classList.remove('is-dissolving');
  };

  return () =>
    new Promise((handoff) => {
      // Size the canvas now that the image has its real dimensions.
      const dpr = window.devicePixelRatio || 1;
      const w = wrapper.offsetWidth;
      const h = wrapper.offsetHeight;
      if (!w || !h) {
        finish();
        handoff();
        return;
      }

      canvas.width = Math.ceil(w * dpr);
      canvas.height = Math.ceil(h * dpr);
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
        else finish();
      };

      requestAnimationFrame(frame);
    });
}

async function run() {
  // Cover everything first so nothing flashes before its turn.
  const queue = [];
  for (const target of TARGETS) {
    document.querySelectorAll(target.wrapper).forEach((wrapper) => {
      queue.push({
        img: wrapper.querySelector(target.img),
        delay: wait(target.delay ?? START_DELAY), // starts counting now, at load
        play: cover(wrapper),
      });
    });
  }

  // Covers are on: the images can be shown (the inline script in the page's
  // <head> hid them so they wouldn't flash before this ran).
  document.documentElement.classList.remove('dissolve-pending');

  for (const { img, delay, play } of queue) {
    await Promise.all([imageReady(img), delay]);
    await play(); // resolves at the handoff point, not at the end
  }
}

if (!reduceMotion) run();
else document.documentElement.classList.remove('dissolve-pending');
