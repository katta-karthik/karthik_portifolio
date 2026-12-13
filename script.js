const header = document.querySelector('.site-header');
const menu = header.querySelector('.menu');
const nav = header.querySelector('nav');
const mobile = matchMedia('(max-width: 900px)');

function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}

function syncMenu() {
  menu.hidden = !mobile.matches;
  setMenu(false);
}

header.classList.add('enhanced');
syncMenu();
mobile.addEventListener('change', syncMenu);
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));

function updateHeaderOffset() {
  document.documentElement.style.setProperty('--header-height', header.offsetHeight + 'px');
}
updateHeaderOffset();
new ResizeObserver(updateHeaderOffset).observe(header);

const hero = document.querySelector('.hero');
const crew = hero.querySelector('.crew');
const cue = crew.querySelector('.cue');
cue.hidden = false;
if (matchMedia('(pointer: coarse)').matches) cue.querySelector('span').textContent = 'Tap an agent';
const motion = hero.querySelector('.motion');
const agents = hero.querySelectorAll('.agent');
const allowMotion = matchMedia('(prefers-reduced-motion: no-preference)');

function selectAgent(selected) {
  for (const agent of agents) {
    agent.setAttribute('aria-expanded', String(agent === selected));
    if (agent === selected) agent.setAttribute('aria-describedby', agent.getAttribute('aria-controls'));
    else agent.removeAttribute('aria-describedby');
  }
}

for (const agent of agents) {
  agent.disabled = false;
  agent.addEventListener('click', () => {
    selectAgent(agent.getAttribute('aria-expanded') === 'true' ? null : agent);
  });
}

document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
  if (!event.target.closest('.agent')) selectAgent(null);
});
document.addEventListener('focusin', event => {
  if (!header.contains(event.target)) setMenu(false);
  if (!crew.contains(event.target)) selectAgent(null);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
  selectAgent(null);
});

motion.hidden = false;
motion.addEventListener('click', () => {
  const paused = hero.classList.toggle('still');
  motion.setAttribute('aria-label', paused ? 'Resume animation' : 'Pause animation');
  motion.querySelector('path').setAttribute('d', paused ? 'M6 4l9 6-9 6z' : 'M6 4v12m8-12v12');
});

const observer = new IntersectionObserver(([entry]) => {
  hero.classList.toggle('offscreen', !entry.isIntersecting);
});
observer.observe(hero);

crew.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse' || !allowMotion.matches || hero.classList.contains('still')) return;
  const bounds = crew.getBoundingClientRect();
  crew.style.setProperty('--x', ((event.clientX - bounds.left) / bounds.width - .5) * 16 + 'px');
  crew.style.setProperty('--y', ((event.clientY - bounds.top) / bounds.height - .5) * 14 + 'px');
});
crew.addEventListener('pointerleave', () => {
  crew.style.removeProperty('--x');
  crew.style.removeProperty('--y');
});
