(() => {
  if (!('IntersectionObserver' in window) || typeof Element.prototype.animate !== 'function') return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const desktopLayout = window.matchMedia('(min-width: 761px)');
  const targets = [...document.querySelectorAll([
    '.hero-copy > *',
    '.system-panel',
    '.section-heading',
    '.featured-project',
    '.project-grid > .project-card',
    '.independent-grid > .project-card',
    '.supporting-heading',
    '.supporting-projects',
    '.expertise-grid > .expertise-group',
    '.experience-intro',
    '.timeline > .timeline-item',
    '.education-grid > .education-card',
    '.more-work-grid > div',
    '.contact-inner > div',
  ].join(', '))];
  const revealed = new WeakSet();
  const activeAnimations = new Map();

  const staggerDelay = (target) => {
    const parent = target.parentElement;
    const position = [...parent.children].indexOf(target);
    if (parent.matches('.hero-copy')) return Math.min(position * 45, 180);
    if (desktopLayout.matches && parent.matches('.project-grid, .independent-grid, .education-grid, .expertise-grid, .more-work-grid')) {
      return Math.min(position, 2) * 65;
    }
    return 0;
  };

  const reveal = (target) => {
    if (revealed.has(target)) return;
    revealed.add(target);
    observer.unobserve(target);
    if (reducedMotion.matches || target.contains(document.activeElement)) return;

    const animation = target.animate([
      { opacity: 0, transform: 'translateY(18px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ], {
      duration: 580,
      delay: staggerDelay(target),
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      fill: 'backwards',
    });
    activeAnimations.set(target, animation);
    const cleanup = () => activeAnimations.delete(target);
    animation.finished.then(cleanup, cleanup);
  };

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) reveal(entry.target);
    }
  }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });

  const stopAnimations = () => {
    observer.disconnect();
    for (const animation of activeAnimations.values()) animation.cancel();
    activeAnimations.clear();
  };

  const configureMotion = () => {
    stopAnimations();
    if (reducedMotion.matches) return;
    for (const target of targets) {
      if (!revealed.has(target)) observer.observe(target);
    }
  };

  document.addEventListener('focusin', (event) => {
    for (const target of targets) {
      if (!target.contains(event.target)) continue;
      revealed.add(target);
      observer.unobserve(target);
      activeAnimations.get(target)?.cancel();
    }
  });

  reducedMotion.addEventListener('change', configureMotion);
  window.addEventListener('beforeprint', stopAnimations);
  window.addEventListener('afterprint', configureMotion);
  configureMotion();
})();
