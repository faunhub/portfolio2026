// Project pages: each image in the content fades in (opacity) once it has
// loaded and scrolled into view. Images further down fade in as you reach them.

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const images = document.querySelectorAll('.project-content img');

function whenLoaded(img) {
  if (img.complete) return Promise.resolve();
  return new Promise((res) => {
    img.addEventListener('load', res, { once: true });
    img.addEventListener('error', res, { once: true });
  });
}

if (!reduceMotion && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        whenLoaded(entry.target).then(() => entry.target.classList.add('is-visible'));
      });
    },
    { rootMargin: '0px 0px -10% 0px' } // start just after the image peeks in
  );

  images.forEach((img) => {
    img.classList.add('fade-in'); // hidden only once JS is running
    observer.observe(img);
  });
}
