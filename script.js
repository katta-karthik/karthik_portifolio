const nav = document.querySelector('.site-header');
const links = Array.from(nav.querySelectorAll('a'));
const sections = links.map(link => document.querySelector(link.hash));
const portrait = document.querySelector('.portrait');
const motion = portrait.querySelector('.motion');

let activeLink = links[0];
let pendingFrame = false;
function updateNavigation() {
  pendingFrame = false;
  const threshold = nav.offsetHeight + Math.min(160, window.innerHeight * .2);
  const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  const index = atEnd ? links.length - 1 : sections.findLastIndex(section => section.getBoundingClientRect().top <= threshold);
  const current = links[Math.max(0, index)];
  if (current === activeLink) return;

  activeLink.removeAttribute('aria-current');
  current.setAttribute('aria-current', 'location');
  activeLink = current;
  if (nav.scrollWidth > nav.clientWidth) {
    nav.scrollLeft = current.offsetLeft - (nav.clientWidth - current.offsetWidth) / 2;
  }
}
function queueNavigationUpdate() {
  if (pendingFrame) return;
  pendingFrame = true;
  requestAnimationFrame(updateNavigation);
}
window.addEventListener('scroll', queueNavigationUpdate, { passive: true });
new ResizeObserver(queueNavigationUpdate).observe(document.body);
updateNavigation();

motion.hidden = false;
motion.addEventListener('click', () => {
  const paused = portrait.classList.toggle('still');
  motion.setAttribute('aria-label', paused ? 'Resume animation' : 'Pause animation');
  motion.querySelector('path').setAttribute('d', paused ? 'M6 4l9 6-9 6z' : 'M6 4v12m8-12v12');
});

const observer = new IntersectionObserver(([entry]) => {
  portrait.classList.toggle('offscreen', !entry.isIntersecting);
});
observer.observe(portrait);
