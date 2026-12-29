// Kramer Design: small behaviours shared by every page.
const root = document.documentElement;

// Windows shows a scrollbar that takes up width; let the layout subtract it.
const measureScrollbar = () => {
  const width = matchMedia('(hover: hover)').matches ? innerWidth - root.clientWidth : 0;
  root.style.setProperty('--scrollbar', `${Math.max(0, width)}px`);
};
measureScrollbar();
addEventListener('resize', measureScrollbar);

// Home page logo: each layer follows the mouse, by data-follow pixels at most.
const layers = [...document.querySelectorAll('[data-follow]')];
if (layers.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let mouse = { x: innerWidth / 2, y: innerHeight / 2 };
  const follow = () => {
    if (!layers[0].offsetParent) return; // hidden on phones
    const stage = layers[0].offsetParent.getBoundingClientRect();
    const cx = stage.left + layers[0].offsetLeft + layers[0].offsetWidth / 2;
    const cy = stage.top + layers[0].offsetTop + layers[0].offsetHeight / 2;
    const x = (mouse.x - cx) / Math.max(cx, innerWidth - cx);
    const y = (mouse.y - cy) / Math.max(cy, innerHeight - cy);
    // Never move a layer past the top of the page, or its tip would be cut off.
    const highest = 4 - (stage.top + scrollY + layers[0].offsetTop);
    for (const layer of layers) {
      const reach = Number(layer.dataset.follow);
      layer.style.transform = `translate(${x * reach}px, ${Math.max(y * reach, highest)}px)`;
    }
  };
  addEventListener('scroll', follow, { passive: true });
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    mouse = { x: e.clientX, y: e.clientY };
    follow();
  });
}

// Click a video (or press Enter/Space on it) to pause or play.
for (const video of document.querySelectorAll('.video')) {
  const toggle = () => {
    video.toggleAttribute('data-stopped', !video.paused);
    if (video.paused) video.play();
    else video.pause();
  };
  video.addEventListener('click', toggle);
  video.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggle();
    }
  });
}

// Videos marked data-play-in-view load and play only while on screen, unless you paused them.
const playInView = document.querySelectorAll('[data-play-in-view]');
if (playInView.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) target.pause();
      else if (!target.hasAttribute('data-stopped')) target.play().catch(() => {});
    }
  }, { threshold: 0.25 });
  for (const video of playInView) observer.observe(video);
}

// Side menu: highlight the section you are in.
const links = [...document.querySelectorAll('.page-nav a')];
if (links.length) {
  const update = () => {
    const passed = links.filter(
      (a) => document.querySelector(a.hash).getBoundingClientRect().top <= 91,
    );
    const current = passed.at(-1);
    for (const a of links) {
      if (a === current) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    }
  };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
}
