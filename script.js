if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
  import('https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js');
}

const header = document.querySelector('.site-header');
const headerInner = header.querySelector('.header-inner');
const menu = document.querySelector('#site-menu');
const links = Array.from(menu.querySelectorAll('a'));
const sections = links.map(link => document.querySelector(link.hash)).filter(Boolean);
const demo = document.querySelector('.agent-demo');
const motion = demo.querySelector('.motion');

let lastInlineFit = null;
let collapsedWidth = 0;

function syncHeaderLayout() {
  const wasWide = header.classList.contains('is-wide');
  const currentWidth = headerInner.clientWidth;

  // Avoid thrashing from inline->collapsed->inline on every narrow shrink.
  if (!wasWide && lastInlineFit !== null && currentWidth <= collapsedWidth) return;

  const wasOpen = !wasWide && menu.matches(':popover-open');
  header.classList.add('is-measuring', 'is-wide');
  menu.removeAttribute('popover');

  const fits = headerInner.scrollWidth <= headerInner.clientWidth + 1;
  lastInlineFit = fits;

  if (!fits) {
    header.classList.remove('is-wide');
    menu.setAttribute('popover', 'auto');
    collapsedWidth = currentWidth;
    if (wasOpen) menu.showPopover?.();
  }

  requestAnimationFrame(() => header.classList.remove('is-measuring'));
}

const headerObserver = new ResizeObserver(syncHeaderLayout);
headerObserver.observe(headerInner);
headerObserver.observe(menu);
syncHeaderLayout();

menu.addEventListener('click', event => {
  if (event.target.closest('a') && !header.classList.contains('is-wide')) {
    menu.hidePopover?.();
  }
});

let activeLink = links[0];
let pendingFrame = false;
function updateNavigation() {
  pendingFrame = false;
  const threshold = header.offsetHeight + Math.min(160, window.innerHeight * .2);
  const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  const index = atEnd ? links.length - 1 : sections.findLastIndex(section => section.getBoundingClientRect().top <= threshold);
  const current = links[Math.max(0, index)];
  if (current === activeLink) return;

  activeLink.removeAttribute('aria-current');
  current.setAttribute('aria-current', 'location');
  activeLink = current;
}
function queueNavigationUpdate() {
  if (pendingFrame) return;
  pendingFrame = true;
  requestAnimationFrame(updateNavigation);
}
window.addEventListener('scroll', queueNavigationUpdate, { passive: true });
new ResizeObserver(queueNavigationUpdate).observe(document.body);
updateNavigation();

// One shared timeline for the simulated night shift, lesson and morning request.
// The unanimated DOM is the successful morning result, even without JavaScript.
function shoppingSequence() {
  const clips = [];
  const nightEnd = 7;
  const morning = 10.2;
  const duration = 16.8;

  function animate(selector, frames) {
    const keyframes = frames.map(([time, opacity, transform = 'none']) => ({
      offset: time / duration, opacity, transform, easing: 'ease-in-out'
    }));
    clips.push(demo.querySelector(selector).animate(keyframes, {
      duration: duration * 1000, iterations: Infinity
    }));
  }

  // Explicit endpoints keep each layer hidden outside its time window.
  function show(selector, ...windows) {
    const frames = windows.flatMap(([start, end]) => [
      [start, 0, 'translateY(3px)'], [start + .15, 1], [end - .15, 1], [end, 0]
    ]);
    if (windows[0][0] > 0) frames.unshift([0, 0]);
    if (windows.at(-1)[1] < duration) frames.push([duration, 0]);
    animate(selector, frames);
  }
  show('.evening', [0, nightEnd]);
  show('.overnight', [nightEnd, morning]);
  show('.morning', [morning, duration]);
  show('.night-task', [0, nightEnd]);
  show('.lesson', [nightEnd, morning]);
  show('.day-task', [morning, duration]);

  show('.finding', [0, 1.5]);
  show('.cheap', [1.5, 2.9]);
  show('.sold', [2.9, 5]);
  show('.retry', [5, nightEnd]);
  show('.learn', [nightEnd, morning]);
  show('.recall', [morning, 12.6]);
  show('.compare', [12.6, 14]);
  show('.found', [14, duration]);

  // A failed stock check sends the work back to the lead for a second try.
  show('.miss', [2.9, 4.45]);
  show('.available', [5, nightEnd], [12.6, duration]);
  show('.affordable', [1.5, 3.4], [4.65, nightEnd], [14, duration]);
  show('.remember', [8.28, 12.6]);

  // Each agent acknowledges a handoff when the message reaches it.
  function respond(agent, ...times) {
    animate(agent + ' img', times.flatMap(t => [
      [t, 1], [t + .27, 1, 'translateY(-6px) rotate(7deg)'], [t + .55, 1]
    ]));
  }
  respond('.lead', 0, 3.75, 6.05, nightEnd, morning, 15);
  respond('.search', .64, 4.14, 10.9);
  respond('.price', 1.32, 4.5, 13.75);
  respond('.stock', 2.67, 4.88, 8.25, 12.25);

  // Four equally spaced agents, one quarter of the stage width apart.
  function pass(selector, ...trips) {
    const point = (t, x, y, opacity) =>
      [t, opacity, 'translate(' + x * 25 + 'cqw, ' + y + 'px)'];
    animate(selector, trips.flatMap(([start, end, from, to, arc]) => {
      const travel = end - start;
      const distance = to - from;
      return [
        point(start, from, 0, 0),
        point(start + travel * .2, from + distance * .22, arc * .65, 1),
        point(start + travel * .5, from + distance / 2, arc, 1),
        point(start + travel * .8, to - distance * .22, arc * .65, 1),
        point(end, to, 0, 0)
      ];
    }));
  }
  pass('.send', [.22, .78, 0, 1, -12], [.89, 1.47, 1, 2, -12],
    [1.98, 2.82, 2, 3, -12], [3.98, 4.98, 0, 3, -19],
    [10.5, 11.08, 0, 1, -12], [11.64, 12.43, 1, 2, -12], [13, 13.9, 2, 3, -12]);
  pass('.rejected', [3.05, 3.92, 3, 0, -27]);
  pass('.accepted', [5.36, 6.23, 3, 0, -27], [14.25, 15.2, 3, 0, -27]);
  pass('.memory', [7.35, 8.35, 0, 3, -27]);

  // The team changes its process. Stock now filters options before Price ranks them.
  function swap(agent, initial, lift) {
    const before = 'translateX(' + initial + '%)';
    animate(agent, [
      [0, 1, before], [8.55, 1, before],
      [9.05, .95, 'translate(' + initial / 2 + '%, ' + lift + 'px) scale(.78)'],
      [9.55, 1], [duration - .26, 1], [duration, 0]
    ]);
  }
  swap('.stock', 100, -16);
  swap('.price', -100, 16);
  return clips;
}

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let clips = [];
let paused = false;
const initialBounds = demo.getBoundingClientRect();
let visible = initialBounds.top < innerHeight && initialBounds.bottom > 0;
function syncDemo() {
  if (!clips.length && visible && !reducedMotion.matches) clips = shoppingSequence();
  motion.hidden = !clips.length || reducedMotion.matches;
  for (const clip of clips) {
    if (reducedMotion.matches) clip.cancel();
    else if (paused || !visible || document.hidden) clip.pause();
    else clip.play();
  }
  if (reducedMotion.matches) clips = [];
}
motion.addEventListener('click', () => {
  paused = !paused;
  motion.setAttribute('aria-label', paused ? 'Resume animation' : 'Pause animation');
  motion.querySelector('path').setAttribute('d', paused ? 'M6 4l9 6-9 6z' : 'M6 4v12m8-12v12');
  syncDemo();
});
syncDemo();
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  syncDemo();
}).observe(demo);
document.addEventListener('visibilitychange', syncDemo);
reducedMotion.addEventListener('change', syncDemo);
