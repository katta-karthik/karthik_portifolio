const nav = document.querySelector('.site-header');
const links = Array.from(nav.querySelectorAll('a'));
const sections = links.map(link => document.querySelector(link.hash));
const demo = document.querySelector('.agent-demo');
const motion = demo.querySelector('.motion');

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

// Keep one copy of the scene and its controls at every screen size.
const narrow = matchMedia('(max-width: 680px)');
function placeDemo() {
  document.querySelector(narrow.matches ? '.statement' : '.profile .actions').after(demo);
}
placeDemo();
narrow.addEventListener('change', placeDemo);

// All cues share a clock. Times in seconds, distances relative to the stage width.
function shoppingSequence() {
  const clips = [];
  const duration = 12.5;
  function animate(selector, frames) {
    const keyframes = frames.map(([time, opacity, transform = 'none']) => ({
      offset: time / duration, opacity, transform, easing: 'ease-in-out'
    }));
    clips.push(demo.querySelector(selector).animate(keyframes, {
      duration: duration * 1000, iterations: Infinity
    }));
  }
  function caption(selector, ...windows) {
    const cues = windows.flatMap(([start, end]) => [
      [start, 0, 'translateY(4px)'], [start + .16, 1], [end - .14, 1], [end, 0]
    ]);
    // Explicit endpoints keep the static answer hidden during the search.
    if (cues[0][0] > 0) cues.unshift([0, 0]);
    if (cues.at(-1)[0] < duration) cues.push([duration, 0]);
    animate(selector, cues);
  }

  caption('.finding', [0, 1.9]);
  caption('.checking', [1.9, 3.5], [7.1, 8.7]);
  caption('.sold', [3.5, 5.55]);
  caption('.retry', [5.55, 7.1]);
  caption('.found', [8.7, duration]);

  // Search picks a pair and sends it across. The stock agent leans in to check.
  const offer = start => [
    [start, 0, 'translateX(-23cqw) scale(.2)'],
    [start + .55, 1, 'translate(-10cqw, -8px) scale(.8)'],
    [start + 1, 1]
  ];
  animate('.first-pair', [
    ...offer(.65), [4.7, 1], [5.35, 0, 'translate(-23cqw, 12px) scale(.2)']
  ]);
  animate('.next-pair', [
    [0, 0], ...offer(5.35), [12.1, 1], [duration, 0, 'scale(.85)']
  ]);
  animate('.finder img', [
    [0, 1], [.55, 1, 'translate(-3px, 5px) rotate(-10deg)'],
    [1.25, 1, 'translate(9px, -6px) rotate(12deg)'], [1.9, 1],
    [4.8, 1], [5.15, 1, 'translateX(-5px) rotate(-9deg)'],
    [5.4, 1, 'translateY(6px) rotate(-6deg)'],
    [6, 1, 'translate(9px, -6px) rotate(12deg)'], [6.75, 1],
    [9.85, 1], [10.16, 1, 'translateY(-9px) rotate(8deg)'], [10.55, 1]
  ]);
  animate('.checker img', [
    [1.7, 1], [2.3, 1, 'translate(-8px, 4px) rotate(-10deg)'], [3.35, 1],
    [3.5, 1, 'translateX(4px)'], [3.65, 1, 'translateX(-4px)'], [3.8, 1],
    [4.22, 1, 'translate(-6px, -4px) rotate(-8deg)'], [4.65, 1],
    [6.9, 1], [7.5, 1, 'translate(-8px, 4px) rotate(-10deg)'], [8.55, 1],
    [8.85, 1, 'translateY(-8px) rotate(7deg)'], [9.2, 1],
    [9.45, 1, 'translate(-6px, -4px) rotate(-8deg)'], [9.85, 1]
  ]);
  const send = start => [
    [start, 0], [start + .12, 1, 'translateX(6cqw)'],
    [start + .58, 1, 'translateX(48cqw)'], [start + .7, 0, 'translateX(52cqw)']
  ];
  animate('.send', [...send(1.2), ...send(6.4)]);
  const inspect = start => [
    [start, 0, 'translateX(23cqw) scale(.3)'],
    [start + .42, 1, 'translate(10px, -8px)'],
    [start + 1, 1, 'translate(-13px, 8px)'],
    [start + 1.3, 1, 'translate(12px, 6px)'],
    [start + 1.6, 0, 'translateX(23cqw) scale(.3)']
  ];
  animate('.lens', [
    [0, 1, 'translateX(-12px)'], [.46, 1, 'translate(13px, -6px)'],
    [.9, 0, 'translateX(-8px) scale(.6)'], ...inspect(1.9), ...inspect(7.1)
  ]);

  // The first reply triggers a retry. Hold the confirmed pair for a few seconds.
  function reply(pair, signal, start) {
    animate(pair + ' .stamp', [
      [0, 0], [start, 0, 'scale(.2)'], [start + .22, 1, 'scale(1.2)'],
      [start + .4, 1], [duration, 1]
    ]);
    animate(signal, [
      [start + .5, 0, 'translateX(52cqw) scale(.4)'],
      [start + .75, 1, 'translate(44cqw, -17px)'],
      [start + 1, 1, 'translate(26cqw, -32px)'],
      [start + 1.25, 1, 'translate(8cqw, -17px)'],
      [start + 1.5, 0, 'scale(.4)']
    ]);
  }
  reply('.first-pair', '.rejected', 3.5);
  reply('.next-pair', '.accepted', 8.7);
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
