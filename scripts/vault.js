// Vault page: clicking the folder slides the panel in from the right.
// Close with the × button, the Escape key, or a click outside the panel.

const panel = document.getElementById('vault-panel');
const folder = document.querySelector('.vault-text');
const folderButton = document.querySelector('.folder-button');
const closeButton = document.getElementById('vault-close');

function setOpen(open) {
  panel.classList.toggle('is-open', open);
  panel.setAttribute('aria-hidden', String(!open));
  panel.inert = !open; // closed panel can't be tabbed into
  folderButton?.setAttribute('aria-expanded', String(open));

  if (open) closeButton?.focus({ preventScroll: true });
  else folderButton?.focus({ preventScroll: true });
}

if (panel && folder) {
  folder.addEventListener('click', () => setOpen(true));
  closeButton?.addEventListener('click', () => setOpen(false));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && panel.classList.contains('is-open')) setOpen(false);
  });

  document.addEventListener('click', (e) => {
    if (!panel.classList.contains('is-open')) return;
    if (panel.contains(e.target) || folder.contains(e.target)) return;
    setOpen(false);
  });
}
