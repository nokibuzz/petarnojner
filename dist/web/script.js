const menuButton = document.querySelector('.menu-toggle');
const mobileMenu = document.querySelector('.mobile-menu');

menuButton?.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Open menu' : 'Close menu');
  mobileMenu.hidden = isOpen;
});

mobileMenu?.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    mobileMenu.hidden = true;
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open menu');
  });
});

const filterButtons = [...document.querySelectorAll('.filter')];
const projectCards = [...document.querySelectorAll('.project-card, .archive-card, .viper-collection')];
const archiveGrid = document.querySelector('.archive-grid');

filterButtons.forEach(button => button.addEventListener('click', () => {
  const selected = button.dataset.filter;
  filterButtons.forEach(item => {
    const active = item === button;
    item.classList.toggle('active', active);
    item.setAttribute('aria-pressed', String(active));
  });
  projectCards.forEach(card => {
    card.hidden = selected !== 'all' && !card.dataset.category.split(' ').includes(selected);
  });
  archiveGrid.hidden = ![...archiveGrid.querySelectorAll('.archive-card')].some(card => !card.hidden);
}));

const trailer = document.querySelector('.reef-preview video');
if (trailer && 'IntersectionObserver' in window) {
  let offeredPreview = false;
  trailer.addEventListener('play', () => { offeredPreview = true; });
  const visibility = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) {
      trailer.pause();
    } else if (entry.intersectionRatio >= 0.5 && !offeredPreview &&
        !document.documentElement.classList.contains('motion-paused') &&
        !matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData) {
      offeredPreview = true;
      trailer.play().catch(() => {});
    }
  }, { threshold: [0, 0.5] });
  visibility.observe(trailer);
}
