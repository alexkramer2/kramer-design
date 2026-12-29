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

// "See More" buttons: the pill is pulled toward the mouse and springs back when the mouse leaves.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const PULL = 0.28; // how far the pill moves, as a share of the mouse's distance from the center
  const LABEL = 0.12; // how much further the words move than the pill
  const REACH = 2; // how far away the button feels the mouse, in button heights
  const STIFFNESS = 290;
  const DAMPING = 13.5; // lower is bouncier
  for (const button of document.querySelectorAll('.pull-button')) {
    const top = button.querySelector('.pull-top');
    const label = button.querySelector('.pull-label');
    const pos = { x: 0, y: 0 };
    const speed = { x: 0, y: 0 };
    let target = { x: 0, y: 0 };
    let last = 0;
    let running = false;
    const frame = (now) => {
      // Small fixed steps keep the spring the same on slow and fast screens.
      let left = Math.min((now - last) / 1000, 0.05);
      last = now;
      while (left > 0) {
        const dt = Math.min(left, 0.004);
        for (const axis of ['x', 'y']) {
          speed[axis] += ((target[axis] - pos[axis]) * STIFFNESS - speed[axis] * DAMPING) * dt;
          pos[axis] += speed[axis] * dt;
        }
        left -= dt;
      }
      const moving = ['x', 'y'].some(
        (axis) => Math.abs(target[axis] - pos[axis]) > 0.0005 || Math.abs(speed[axis]) > 0.01,
      );
      if (!moving) Object.assign(pos, target);
      top.style.transform = `translate(${pos.x * PULL}px, ${pos.y * PULL}px)`;
      label.style.transform = `translate(${pos.x * LABEL}px, ${pos.y * LABEL}px)`;
      if (moving) requestAnimationFrame(frame);
      else running = false;
    };
    const pullTo = (x, y) => {
      target = { x, y };
      if (running) return;
      running = true;
      last = performance.now();
      requestAnimationFrame(frame);
    };
    const release = () => {
      if (!button.classList.contains('is-pulled')) return;
      button.classList.remove('is-pulled');
      pullTo(0, 0);
    };
    const limit = (value, most) => Math.max(-most, Math.min(most, value));
    let mouse = null;
    const feel = () => {
      if (!mouse) return;
      const box = button.getBoundingClientRect();
      const x = mouse.x - box.left - box.width / 2;
      const y = mouse.y - box.top - box.height / 2;
      const gap = Math.hypot(
        Math.max(0, Math.abs(x) - box.width / 2),
        Math.max(0, Math.abs(y) - box.height / 2),
      );
      const strength = 1 - gap / (box.height * REACH); // full on the button, fading to nothing
      if (strength <= 0) return release();
      button.classList.add('is-pulled');
      pullTo(limit(x, box.width * 0.6) * strength, limit(y, box.height * 0.7) * strength);
    };
    addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      mouse = { x: e.clientX, y: e.clientY };
      feel();
    });
    addEventListener('scroll', feel, { passive: true });
    const forget = () => {
      mouse = null;
      release();
    };
    root.addEventListener('pointerleave', forget); // the mouse left the window
    addEventListener('pageshow', forget); // coming back with the Back button
  }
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
