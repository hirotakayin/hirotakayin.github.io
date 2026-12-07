// nav fades while scrolling down, and returns on scrolling up or with the mouse near the top
(function () {
  const nav = document.querySelector('.nav');
  let lastY = window.scrollY;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y < 40 || y < lastY - 2) nav.classList.remove('hide');
    else if (y > lastY + 2) nav.classList.add('hide');
    lastY = y;
  }, { passive: true });
  window.addEventListener('mousemove', (e) => {
    if (e.clientY < nav.offsetHeight) nav.classList.remove('hide');
  }, { passive: true });
})();

// pictures and videos that aren't links open large on click; in a gallery or a grid of pictures, the arrows step through its others
(function () {
  const skip = 'a, button, .nav, .fuurin, .lightbox, .avatar, .no-zoom';
  const zoomable = (el) => (el.tagName === 'IMG' || el.tagName === 'VIDEO') && !el.closest(skip);
  const mark = () => document.querySelectorAll('img, video').forEach((el) => { if (zoomable(el)) el.classList.add('zoomable'); });
  mark();
  window.addEventListener('load', mark);

  const box = document.createElement('div');
  box.className = 'lightbox';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'enlarged picture');
  box.hidden = true;
  const tri = (d) => '<svg class="tri ' + d + '" viewBox="0 0 10 9" aria-hidden="true"><path d="M0 9 L5 0 L10 9 Z"/></svg>';
  box.innerHTML = '<div class="lb-stage"></div>' +
    '<button class="lb-close" type="button" aria-label="close">&times;</button>' +
    '<button class="lb-prev" type="button" aria-label="previous picture">' + tri('left') + '</button>' +
    '<button class="lb-next" type="button" aria-label="next picture">' + tri('right') + '</button>' +
    '<p class="lb-count"></p>';
  document.body.append(box);
  const stage = box.querySelector('.lb-stage'), count = box.querySelector('.lb-count');
  let items = [], at = 0, lastFocus = null;

  function show(i) {
    at = (i + items.length) % items.length;
    const src = items[at];
    stage.innerHTML = '';
    box.classList.remove('full');
    let el;
    if (src.tagName === 'VIDEO') {
      el = src.cloneNode(true);
      el.removeAttribute('class');
      el.removeAttribute('style');
      el.controls = true;
      el.muted = true;
      el.autoplay = true;
      el.currentTime = src.currentTime || 0;
    } else {
      el = document.createElement('img');
      el.src = src.currentSrc || src.src;
      el.alt = src.alt || '';
      // a picture bigger than the screen can be clicked again to see it at full size
      el.addEventListener('click', (e) => { e.stopPropagation(); if (el.naturalWidth > el.clientWidth + 8 || el.naturalHeight > el.clientHeight + 8 || box.classList.contains('full')) box.classList.toggle('full'); });
    }
    stage.append(el);
    const many = items.length > 1;
    box.querySelector('.lb-prev').hidden = box.querySelector('.lb-next').hidden = !many;
    count.textContent = many ? (at + 1) + ' / ' + items.length : '';
  }
  function open(el) {
    const group = el.closest('.gallery') || el.closest('.pics');
    items = group ? [...group.querySelectorAll('img, video')].filter(zoomable) : [el];
    lastFocus = document.activeElement;
    box.hidden = false;
    document.documentElement.classList.add('lb-open');
    show(Math.max(items.indexOf(el), 0));
    box.querySelector('.lb-close').focus();
  }
  function close() {
    box.hidden = true;
    stage.innerHTML = '';
    document.documentElement.classList.remove('lb-open');
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }

  document.addEventListener('click', (e) => {
    const el = e.target.closest('img, video');
    if (!el || !zoomable(el) || el.getBoundingClientRect().width < 100) return;
    e.preventDefault();
    e.stopPropagation();
    open(el);
  }, true);
  box.addEventListener('click', (e) => { if (!e.target.closest('button, video')) close(); });
  box.querySelector('.lb-close').addEventListener('click', close);
  box.querySelector('.lb-prev').addEventListener('click', () => show(at - 1));
  box.querySelector('.lb-next').addEventListener('click', () => show(at + 1));
  // the page behind stays put, even where the page eases its own scrolling
  box.addEventListener('wheel', (e) => { e.stopPropagation(); if (!box.classList.contains('full')) e.preventDefault(); }, { passive: false });
  document.addEventListener('keydown', (e) => {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft' && items.length > 1) show(at - 1);
    else if (e.key === 'ArrowRight' && items.length > 1) show(at + 1);
    else return;
    e.preventDefault();
    e.stopPropagation();
  }, true);
})();
