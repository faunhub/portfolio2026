// Page outro: clicking a nav link (tabs or logo) or a works card slides the
// nav up out of frame and fades the rest, then goes to the new page.
//
// Wrapped in its own scope: the site's scripts share one global scope, and
// names like reduceMotion are also used by dissolve.js and project-images.js.
(() => {
  const OUTRO_MS = 600; // keep in step with the page-transition CSS in styles/main.css
  const LINKS = 'nav a, a.works-card, a.back-link';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.addEventListener('click', (e) => {
    const link = e.target.closest(LINKS);
    if (!link || reduceMotion) return;

    // let the browser handle new-tab clicks and anything off-site
    if (e.defaultPrevented || e.button !== 0) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (link.target && link.target !== '_self') return;

    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin) return;

    e.preventDefault();
    document.body.classList.add('is-leaving');
    setTimeout(() => {
      location.href = url.href;
    }, OUTRO_MS);
  });

  // Coming back with the Back button can restore the faded-out page from cache:
  // make it visible again.
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) document.body.classList.remove('is-leaving');
  });
})();
