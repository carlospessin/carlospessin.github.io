// Keep the current section visible in navigation without hiding content when JS is unavailable.
const sectionLinks = Array.from(document.querySelectorAll('.section-nav a'));
const portfolioSections = sectionLinks.map(link => document.querySelector(link.hash));

function updateCurrentSection() {
  const marker = window.innerHeight * 0.35;
  let current = portfolioSections[0];

  for (const section of portfolioSections) {
    if (section.getBoundingClientRect().top <= marker) current = section;
  }

  for (const link of sectionLinks) {
    if (link.hash === `#${current.id}`) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

let pendingFrame = false;
window.addEventListener('scroll', () => {
  if (pendingFrame) return;
  pendingFrame = true;
  window.requestAnimationFrame(() => {
    updateCurrentSection();
    pendingFrame = false;
  });
}, { passive: true });
window.addEventListener('resize', updateCurrentSection);
updateCurrentSection();

// Match the light to the portfolio's green palette; touch and reduced motion stay static.
const spotlightPreference = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
let spotlightFrame = null;
let spotlightX = 0;
let spotlightY = 0;

function hideSpotlight() {
  if (spotlightFrame !== null) window.cancelAnimationFrame(spotlightFrame);
  spotlightFrame = null;
  document.body.classList.remove('spotlight-active');
}

window.addEventListener('pointermove', event => {
  if (!spotlightPreference.matches || event.pointerType !== 'mouse') return;
  spotlightX = event.clientX;
  spotlightY = event.clientY;
  if (spotlightFrame !== null) return;

  spotlightFrame = window.requestAnimationFrame(() => {
    document.body.style.setProperty('--spotlight-x', `${spotlightX}px`);
    document.body.style.setProperty('--spotlight-y', `${spotlightY}px`);
    document.body.classList.add('spotlight-active');
    spotlightFrame = null;
  });
}, { passive: true });

document.documentElement.addEventListener('pointerleave', hideSpotlight);
window.addEventListener('blur', hideSpotlight);
spotlightPreference.addEventListener('change', hideSpotlight);
