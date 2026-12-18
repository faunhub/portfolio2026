// Works page load animation: the polaroids fade in as one messy stack where the
// first card sits, then get dealt out one by one to their places in the row.
//
// The cards are hidden until this runs (.deal-pending is set by an inline script
// in pages/works.html), so they don't flash in their final spots first.
// Uses the `translate` property, so it doesn't fight the random tilt (`rotate`
// on each card's .image-wrapper) or the hover zoom.

(() => {
  const FADE_IN = 600;   // ms for the stack to fade in
  const HOLD = 250;      // ms the stack sits still before dealing starts
  const DEAL = 700;      // ms for each card to slide to its place
  const STAGGER = 90;    // ms between cards leaving the stack
  const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

  const root = document.documentElement;
  const cards = [...document.querySelectorAll('.works-container .works-card')];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const reveal = () => root.classList.remove('deal-pending');

  if (reduceMotion || cards.length < 2 || !Element.prototype.animate) {
    reveal();
    return;
  }

  // how far each card is from the first one: that's where the stack sits
  const stackX = cards[0].getBoundingClientRect().left;
  const offsets = cards.map((card) => stackX - card.getBoundingClientRect().left);

  // first card on top of the pile, the rest underneath in order
  cards.forEach((card, i) => {
    card.style.zIndex = String(cards.length - i);
  });

  // 1. the stack fades in, in place
  const fadeIns = cards.map((card, i) =>
    card.animate(
      [
        { opacity: 0, translate: `${offsets[i]}px 0` },
        { opacity: 1, translate: `${offsets[i]}px 0` },
      ],
      { duration: FADE_IN, easing: 'ease-out', fill: 'both' }
    )
  );

  // the first frame of the animations above is now in place: safe to show the cards
  reveal();

  // 2. deal: the top card stays, the others slide out from under it, nearest first
  fadeIns[0].finished.then(() => {
    cards.forEach((card, i) => {
      const deal = card.animate(
        [{ translate: `${offsets[i]}px 0` }, { translate: '0 0' }],
        { duration: DEAL, delay: HOLD + i * STAGGER, easing: EASE, fill: 'backwards' }
      );
      fadeIns[i].cancel(); // the deal's backwards fill holds the stacked spot now
      deal.finished.then(() => {
        card.style.zIndex = '';
      });
    });
  });
})();
