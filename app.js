/* Local-only progressive enhancement. No network requests, storage or dependencies. */
(() => {
  'use strict';
  document.documentElement.classList.add('js');

  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  function closeMenu() {
    nav.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.querySelector('span').textContent = '+';
  }
  menuButton.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    menuButton.querySelector('span').textContent = open ? '−' : '+';
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      closeMenu();
      menuButton.focus();
    }
  });

  const tabs = Array.from(document.querySelectorAll('.expertise-tab'));
  const tablist = document.querySelector('.expertise-controls');
  const panels = Array.from(document.querySelectorAll('.expertise-panel'));
  tablist.setAttribute('role', 'tablist');
  tablist.setAttribute('aria-orientation', 'vertical');
  function selectTopic(index, focus) {
    tabs.forEach((tab, i) => {
      const selected = index === i;
      tab.classList.toggle('is-active', selected);
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[i].hidden = !selected;
    });
    if (focus) tabs[index].focus();
  }
  tabs.forEach((tab, index) => {
    tab.id = 'topic-' + tab.dataset.topic;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panels[index].id);
    panels[index].setAttribute('role', 'tabpanel');
    panels[index].setAttribute('aria-labelledby', tab.id);
    panels[index].tabIndex = 0;
    tab.addEventListener('click', event => {
      event.preventDefault();
      selectTopic(index, false);
    });
    tab.addEventListener('keydown', event => {
      let next = index;
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else if (event.key === ' ') { event.preventDefault(); selectTopic(index, false); return; }
      else return;
      event.preventDefault();
      selectTopic(next, true);
    });
  });
  const initialTopic = panels.findIndex(panel => '#' + panel.id === window.location.hash);
  selectTopic(initialTopic >= 0 ? initialTopic : 0, false);

  const filters = document.querySelector('.research-filters');
  const publications = Array.from(document.querySelectorAll('[data-kind]'));
  filters.hidden = false;
  filters.querySelectorAll('button').forEach(button => {
    button.addEventListener('click', () => {
      const kind = button.dataset.filter;
      let count = 0;
      publications.forEach(item => {
        const show = kind === 'all' || item.dataset.kind === kind;
        item.hidden = !show;
        if (show) count++;
      });
      filters.querySelectorAll('button').forEach(item => {
        const active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      document.querySelector('.publication-list').classList.toggle('is-empty', kind === 'article');
      document.querySelector('.article-grid').classList.toggle('is-empty', kind === 'preprint');
      document.querySelector('#filter-status').textContent = 'Showing ' + count + (kind === 'all' ? ' research and writing entries.' : kind === 'article' ? ' articles.' : ' preprints.');
    });
  });

  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        nav.querySelectorAll('a').forEach(link => {
          if (link.getAttribute('href') === '#' + entry.target.id) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-15% 0px -55% 0px', threshold: 0 });
    ['work', 'expertise', 'research', 'about', 'connect', 'home'].forEach(id => sectionObserver.observe(document.getElementById(id)));
  }

  const canvas = document.querySelector('#orbit-canvas');
  const context = canvas.getContext('2d');
  if (!context) return;
  const scene = document.querySelector('.hero-art');
  const motionButton = document.querySelector('.motion-toggle');
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  let motion = !media.matches;
  let visible = true;
  let frame = 0;
  let lastTime = 0;
  let angle = 0.48;
  let pointerX = 0;
  let pointerY = 0;
  let size = 600;
  const TAU = Math.PI * 2;

  function project(x, y, z, rotation) {
    const a = x * Math.cos(rotation) + z * Math.sin(rotation);
    const b = -x * Math.sin(rotation) + z * Math.cos(rotation);
    const tilt = -0.23 + pointerY * 0.07;
    const yy = y * Math.cos(tilt) - b * Math.sin(tilt);
    const zz = y * Math.sin(tilt) + b * Math.cos(tilt);
    return { x: 300 + a * (1 + zz / 1500), y: 300 + yy * (1 + zz / 1500), z: zz };
  }
  function line(points, opacity, width) {
    context.beginPath();
    points.forEach((point, index) => {
      if (index === 0) context.moveTo(point.x, point.y);
      else context.lineTo(point.x, point.y);
    });
    context.strokeStyle = 'rgba(172,218,125,' + opacity + ')';
    context.lineWidth = width || 0.65;
    context.stroke();
  }
  function draw() {
    const ratio = size / 600;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, 600, 600);
    const glow = context.createRadialGradient(300, 300, 15, 300, 300, 240);
    glow.addColorStop(0, 'rgba(175,236,111,.055)');
    glow.addColorStop(.58, 'rgba(138,195,84,.045)');
    glow.addColorStop(1, 'rgba(138,195,84,0)');
    context.fillStyle = glow;
    context.fillRect(0, 0, 600, 600);
    const rotation = angle + pointerX * 0.1;
    const radius = 171;
    for (let latitude = -70; latitude <= 70; latitude += 14) {
      const phi = latitude * Math.PI / 180;
      const points = [];
      for (let i = 0; i <= 96; i++) {
        const theta = i / 96 * TAU;
        points.push(project(radius * Math.cos(phi) * Math.cos(theta), radius * Math.sin(phi), radius * Math.cos(phi) * Math.sin(theta), rotation));
      }
      line(points, 0.17);
    }
    for (let longitude = 0; longitude < 24; longitude++) {
      const theta = longitude / 24 * TAU;
      const points = [];
      for (let i = 0; i <= 64; i++) {
        const phi = -Math.PI / 2 + i / 64 * Math.PI;
        points.push(project(radius * Math.cos(phi) * Math.cos(theta), radius * Math.sin(phi), radius * Math.cos(phi) * Math.sin(theta), rotation));
      }
      line(points, 0.2);
    }
    for (let latitude = -70; latitude <= 70; latitude += 14) {
      const phi = latitude * Math.PI / 180;
      for (let longitude = 0; longitude < 24; longitude++) {
        const theta = longitude / 24 * TAU;
        const point = project(radius * Math.cos(phi) * Math.cos(theta), radius * Math.sin(phi), radius * Math.cos(phi) * Math.sin(theta), rotation);
        const alpha = 0.14 + (point.z + radius) / (radius * 2) * 0.62;
        context.fillStyle = 'rgba(191,239,151,' + alpha + ')';
        context.beginPath();
        context.arc(point.x, point.y, point.z > 40 ? 1.1 : .65, 0, TAU);
        context.fill();
      }
    }
    [ [-0.52, 249, 88], [.66, 230, 102], [1.7, 210, 90] ].forEach((orbit, index) => {
      const points = [];
      function orbitPoint(t) {
        const x = Math.cos(t) * orbit[1];
        const y = Math.sin(t) * orbit[2];
        return { x: 300 + x * Math.cos(orbit[0]) - y * Math.sin(orbit[0]), y: 300 + x * Math.sin(orbit[0]) + y * Math.cos(orbit[0]) };
      }
      for (let i = 0; i <= 140; i++) points.push(orbitPoint(i / 140 * TAU));
      line(points, index === 0 ? .48 : .2, .7);
      const node = orbitPoint(angle * (index % 2 ? -.8 : 1.2) + index * 2.3);
      context.beginPath();
      context.arc(node.x, node.y, 4, 0, TAU);
      context.fillStyle = '#c2f88a';
      context.shadowColor = '#b6ed7c';
      context.shadowBlur = 15;
      context.fill();
      context.shadowBlur = 0;
      context.beginPath();
      context.arc(node.x, node.y, 10, 0, TAU);
      context.strokeStyle = 'rgba(194,248,138,.3)';
      context.lineWidth = .7;
      context.stroke();
    });
    context.beginPath();
    context.arc(300, 300, 185, 0, TAU);
    context.setLineDash([1, 6]);
    context.strokeStyle = 'rgba(158,196,115,.2)';
    context.lineWidth = .8;
    context.stroke();
    context.setLineDash([]);
  }
  function animate(time) {
    frame = 0;
    if (!motion || !visible || document.hidden) return;
    if (time - lastTime > 33) {
      angle += Math.min(time - lastTime, 70) * .00011;
      lastTime = time;
      draw();
    }
    frame = requestAnimationFrame(animate);
  }
  function syncAnimation() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    lastTime = performance.now();
    if (motion && visible && !document.hidden) frame = requestAnimationFrame(animate);
    else draw();
  }
  function updateMotion() {
    document.documentElement.classList.toggle('motion-paused', !motion);
    motionButton.setAttribute('aria-pressed', String(motion));
    motionButton.setAttribute('aria-label', motion ? 'Motion on' : 'Motion off');
    motionButton.querySelector('.motion-label').textContent = motion ? 'Motion on' : 'Motion off';
    motionButton.querySelector('.motion-icon').textContent = motion ? 'Ⅱ' : '▷';
    syncAnimation();
  }
  function resize() {
    size = Math.max(300, Math.round(canvas.getBoundingClientRect().width * Math.min(window.devicePixelRatio || 1, 2)));
    canvas.width = size;
    canvas.height = size;
    draw();
  }
  motionButton.hidden = false;
  motionButton.addEventListener('click', () => { motion = !motion; updateMotion(); });
  function changedMotion(event) { motion = !event.matches; updateMotion(); }
  if (media.addEventListener) media.addEventListener('change', changedMotion);
  else media.addListener(changedMotion);
  scene.addEventListener('pointermove', event => {
    if (!motion || event.pointerType === 'touch') return;
    const bounds = scene.getBoundingClientRect();
    pointerX = (event.clientX - bounds.left) / bounds.width - .5;
    pointerY = (event.clientY - bounds.top) / bounds.height - .5;
  });
  scene.addEventListener('pointerleave', () => { pointerX = 0; pointerY = 0; });
  document.addEventListener('visibilitychange', syncAnimation);
  window.addEventListener('resize', resize, { passive: true });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => { visible = entries[0].isIntersecting; syncAnimation(); }, { threshold: .05 }).observe(scene);
  }
  resize();
  scene.classList.add('canvas-ready');
  updateMotion();
})();
