'use strict';

// Optional art direction. Unlisted folders get a cover and an album automatically.
// Each circuit entry represents one race weekend. Use identical circuit names for repeat visits.
const editions = [
  {
    folder: 'ELMS 4hrs Spa 2026 Accredited', title: 'ELMS 4H Spa', circuit: 'Spa-Francorchamps',
    feature: 'DSC00636', cover: 'DSC04521-2', sequence: ['DSC01596', 'DSC07568'], alt: 'Prototypes emerging from tyre smoke at Spa',
    description: 'Number 86 Ferrari in black and orange, racing at Spa-Francorchamps'
  },
  {
    folder: 'Magny-Cours GTWC 2026 Accredited', title: 'GTWC Magny-Cours', circuit: 'Magny-Cours',
    feature: 'DSC06376', cover: 'DSC06437', sequence: ['DSC06287', 'DSC09379'], alt: 'A single car under the orange evening sky at Magny-Cours',
    description: 'Three sets of tail lights against the sunset at Magny-Cours'
  },
  {
    folder: 'Zolder 24hrs 2026 Accredited', title: '24H Zolder', circuit: 'Zolder',
    feature: 'DSC06165', cover: 'DSC05423', sequence: ['DSC03634', 'DSC06720'], alt: 'A helmeted driver in blue and orange in the paddock',
    description: 'An orange Porsche racing a white car into the evening at Zolder'
  },
  {
    folder: 'Barcelona 24hrs 2026 Accredited', title: '24H Barcelona', circuit: 'Barcelona',
    feature: 'DSC06521', cover: 'DSC02019', sequence: ['DSC00835', 'DSC07959'], alt: 'Gold Porsche cutting across the kerb in Barcelona',
    description: 'A backlit car following the racing line into the sun in Barcelona'
  },
  {
    folder: 'WEC 6hrs Spa 2026', title: 'WEC 6H Spa', circuit: 'Spa-Francorchamps',
    feature: 'DSC00842', cover: 'DSC02664', sequence: ['DSC00003', 'DSC03345'], alt: 'Race traffic alongside the red and yellow kerbs at Spa',
    description: 'A side view of the number 54 Ferrari in motion at Spa'
  },
  {
    folder: 'Gjerdrum', title: 'Gjerdrum', cover: 'DSC00794', sequence: ['DSC01460-2', 'DSC01809'],
    alt: 'A driver looking out from between two metal pillars'
  }
];

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const pad = number => String(number).padStart(2, '0');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const ease = 'cubic-bezier(.2,.75,.2,1)';

function animate(element, frames, duration) {
  if (!reduced.matches) return element.animate(frames, { duration, easing: ease });
}

function make(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined) node.textContent = content;
  return node;
}

function touchGestures(element, { swipe, ignore, startPan }) {
  let gesture;
  let suppressClick = false;

  element.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch') {
      suppressClick = false;
      return;
    }
    if (!event.isPrimary) {
      if (gesture) suppressClick = true;
      gesture = null;
      return;
    }
    suppressClick = false;
    if (ignore?.(event.target)) return;
    gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, pan: startPan?.() };
  });

  function move(event) {
    const x = event.clientX - gesture.x;
    const y = event.clientY - gesture.y;
    if (!gesture.axis && Math.hypot(x, y) >= 10) {
      gesture.axis = Math.abs(x) > Math.abs(y) * 1.25 ? 'horizontal' : 'vertical';
      suppressClick = true;
    }
    if (gesture.axis && gesture.pan) gesture.pan(x, y);
    return x;
  }

  element.addEventListener('pointermove', event => {
    if (gesture?.id === event.pointerId) move(event);
  });
  element.addEventListener('pointerup', event => {
    if (gesture?.id !== event.pointerId) return;
    const x = move(event);
    if (!gesture.pan && gesture.axis === 'horizontal' && Math.abs(x) >= 36) swipe(x < 0 ? 1 : -1);
    gesture = null;
  });
  element.addEventListener('pointercancel', event => {
    if (gesture?.id === event.pointerId) gesture = null;
  });
  element.addEventListener('click', event => {
    if (!suppressClick || !event.detail || event.pointerType === 'mouse') return;
    suppressClick = false;
    event.preventDefault();
    event.stopPropagation();
  }, true);
}

const albums = (window.KINGSTON_ALBUMS || []).filter(album => album.photos.length).map(album => {
  const info = editions.find(item => item.folder === album.name);
  const title = info?.title || album.name.replace(/\s+Accredited$/i, '');
  return {
    ...album, ...info, title,
    year: info ? album.name.match(/\b20\d\d\b/)?.[0] : null,
    href: '#album/' + encodeURIComponent(album.name),
    order: info ? editions.indexOf(info) : editions.length,
    hero: album.photos.find(photo => photo.name === info?.feature),
    art: album.photos.find(photo => photo.name === info?.cover) || album.photos[0]
  };
}).sort((a, b) => a.order - b.order);

function loadImage(image, photo, sizes) {
  image.width = photo.width || 3;
  image.height = photo.height || 2;
  if (photo.preview && sizes && photo.width > 720) {
    image.sizes = sizes;
    image.srcset = photo.preview + ' 720w, ' + photo.src + ' ' + photo.width + 'w';
    image.onerror = () => {
      image.onerror = null;
      image.removeAttribute('srcset');
      image.src = photo.src;
    };
  }
  image.src = photo.src;
}

function photoElement(photo, alt = '', sizes = '50vw') {
  const image = new Image();
  image.loading = 'lazy';
  image.decoding = 'async';
  image.alt = alt;
  loadImage(image, photo, sizes);
  return image;
}

// The cover is user-controlled. Decode the incoming plate before lifting the mask.
const features = albums.filter(album => album.hero);
if (!features.length && albums.length) {
  const album = albums[0];
  features.push({ ...album, hero: album.photos.find(p => p.width > p.height) || album.art });
}

const stage = $('.stage');
const frames = $('.frames');
const silhouettes = { DSC00636: 'roof', DSC00842: 'wec-roof', DSC06165: 'zolder-roof' };
let current = 0;
let changeId = 0;

function transitionCover(slide, previous, direction) {
  stage.append(slide);
  if (!previous || reduced.matches) {
    previous?.remove();
    return;
  }

  // On rapid navigation, complete both halves of the incoming wipe together.
  for (const layer of previous.children) {
    layer.getAnimations().forEach(animation => animation.finish());
  }

  const left = 'inset(0 100% 0 0)';
  const right = 'inset(0 0 0 100%)';
  const full = 'inset(0 0 0 0)';
  const enter = [{ clipPath: direction > 0 ? right : left }, { clipPath: full }];
  const exit = [{ clipPath: full }, { clipPath: direction > 0 ? left : right }];
  const [background, foreground] = slide.children;
  const outgoing = previous.querySelector('.foreground');
  const wipe = animate(background, enter, 750);
  if (foreground) animate(foreground, enter, 750);
  if (outgoing) animate(outgoing, exit, 750);
  wipe.finished.then(() => previous.remove());
  for (const plate of slide.querySelectorAll('.plate')) {
    animate(plate, [{ transform: 'scale(1.075)' }, { transform: 'scale(1)' }], 1050);
  }
}

async function showFeature(index, direction = 1) {
  current = (index + features.length) % features.length;
  const id = ++changeId;
  const album = features[current];
  const photo = album.hero;
  const slide = document.importNode($('#cover').content.firstElementChild, true);
  slide.dataset.shot = photo.name;
  const image = slide.querySelector('.shot');
  loadImage(image, photo, '(orientation: portrait) 115svh, 100vw');
  const previous = stage.querySelector('.slide:last-child');
  if (previous) {
    await image.decode().catch(() => {});
    if (id !== changeId) return;
  }
  if (silhouettes[photo.name]) {
    const foreground = slide.firstElementChild.cloneNode(true);
    foreground.classList.add('foreground');
    foreground.querySelector('.plate').style.clipPath = 'url(#' + silhouettes[photo.name] + ')';
    slide.append(foreground);
  }
  transitionCover(slide, previous, direction);
  $('#feature').href = album.href;
  $('#feature').setAttribute('aria-label', 'View ' + album.title + ' album. ' + (album.description || ''));
  $('.frame-number').textContent = pad(current + 1) + ' / ' + pad(features.length);
  const title = $('.feature-title span');
  title.textContent = [album.title, album.year].filter(Boolean).join(' ');
  animate(title, [{ opacity: 0, transform: 'translateY(60%)' }, { opacity: 1, transform: 'none' }], 500);
  [...frames.children].forEach((button, i) => button.setAttribute('aria-pressed', i === current));
}

features.forEach((album, index) => {
  const button = make('button');
  button.type = 'button';
  button.setAttribute('aria-label', 'Feature ' + album.title);
  button.append(photoElement(album.hero, '', '90px'));
  button.onclick = () => { if (index !== current) showFeature(index, index - current); };
  frames.append(button);
});
if (features.length) showFeature(0);
else $('.deck').hidden = true;
$('.picker').hidden = features.length < 2;
$('.picker .prev').onclick = () => showFeature(current - 1, -1);
$('.picker .next').onclick = () => showFeature(current + 1);
touchGestures($('#top'), {
  ignore: target => target.closest('.deck a, .deck button'),
  swipe: delta => {
    if (features.length > 1) showFeature(current + delta, delta);
  }
});
// Archive totals are scoped to the folders actually in this edition.
const races = albums.filter(album => album.circuit);
const stats = {
  photos: albums.reduce((total, album) => total + album.photos.length, 0),
  races: races.length,
  circuits: new Set(races.map(album => album.circuit)).size,
  albums: albums.length
};

function onArrival(element, action) {
  if (reduced.matches || !('IntersectionObserver' in window)) return action();
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    action();
  });
  observer.observe(element);
}

for (const [key, count] of Object.entries(stats)) {
  const number = $('#total-' + key);
  number.textContent = pad(count);
  onArrival(number, () => {
    if (reduced.matches) return;
    const start = performance.now();
    function tick(now) {
      const t = Math.min(1, (now - start) / 1000);
      number.textContent = pad(Math.round(count * (1 - (1 - t) ** 4)));
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}

// Move across a cover to preview more of the sequence without leaving the index.
const portfolio = $('.albums');
function addWork(album, index) {
  const link = make('a', 'work');
  link.href = album.href;
  const print = make('div', 'print');
  const sizes = '(max-width: 700px) 90vw, 50vw';
  const cover = photoElement(album.art, album.alt || album.title, sizes);
  const marker = make('div', 'scrub');
  const previews = [album.art, ...(album.sequence || []).map(name => album.photos.find(p => p.name === name))]
    .filter(Boolean);
  print.append(cover);
  if (previews.length > 1) {
    previews.forEach(() => marker.append(make('i')));
    let displayed = 0;
    let request = 0;
    async function preview(next) {
      if (next === displayed) return;
      displayed = next;
      const ticket = ++request;
      const incoming = next ? photoElement(previews[next], '', sizes) : cover;
      if (next) {
        incoming.loading = 'eager';
        await incoming.decode().catch(() => {});
        if (ticket !== request || !incoming.naturalWidth) return;
      }
      print.firstElementChild.replaceWith(incoming);
      [...marker.children].forEach((item, i) => item.classList.toggle('current', i === next));
      animate(incoming, [{ opacity: .7, transform: 'scale(1.055)' }, {}], 480);
    }
    marker.children[0].className = 'current';
    print.append(marker);
    print.onpointermove = event => {
      if (portfolio.dataset.layout === 'index' || reduced.matches || event.pointerType !== 'mouse') return;
      const { x, width } = print.getBoundingClientRect();
      preview(Math.max(0, Math.min(previews.length - 1, Math.floor((event.clientX - x) / width * previews.length))));
    };
    print.onpointerleave = event => {
      if (event.pointerType === 'mouse') preview(0);
    };
    touchGestures(print, {
      ignore: () => portfolio.dataset.layout === 'index',
      swipe: delta => preview((displayed + delta + previews.length) % previews.length)
    });
  }
  const count = album.photos.length;
  const detail = make('span', 'work-detail micro', [album.year, pad(count) + (count === 1 ? ' photo' : ' photos')].filter(Boolean).join('   /   '));
  const title = make('h3', '', album.title);
  link.append(make('span', 'work-id micro', pad(index + 1)), print, title, detail, $('.book svg').cloneNode(true));
  portfolio.append(link);
  onArrival(link, () => link.classList.add('arrived'));
}
albums.forEach(addWork);
if (!albums.length) portfolio.textContent = 'The photo archive is currently empty.';

function switchView(selector, key, target, afterSwitch) {
  const buttons = $$(selector + ' button');
  for (const button of buttons) {
    button.onclick = () => {
      if (target.dataset[key] === button.dataset[key]) return;
      buttons.forEach(item => item.setAttribute('aria-pressed', item === button));
      target.dataset[key] = button.dataset[key];
      afterSwitch?.();
      animate(target, [{ opacity: .25, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], 450);
    };
  }
}
switchView('.portfolio .switch', 'layout', portfolio);

const portraitAlbum = albums.find(album => album.folder === 'ELMS 4hrs Spa 2026 Accredited');
const portrait = portraitAlbum?.photos.find(p => p.name === 'DSC08798');
if (portrait) {
  const link = $('.portrait');
  const label = make('span', 'micro', 'Driver portrait  /  ELMS 4H Spa');
  label.append($('.book svg').cloneNode(true));
  link.hidden = false;
  link.href = portraitAlbum.href;
  link.append(photoElement(portrait, 'A driver adjusting his helmet strap at Spa', '45vw'), label);
  onArrival(link, () => link.classList.add('arrived'));
}

const copy = $('.copy');
copy.hidden = !navigator.clipboard;
let clearCopy;
copy.onclick = async () => {
  try {
    await navigator.clipboard.writeText($('.details a').textContent);
    $('.copied').textContent = 'Copied';
  } catch {
    $('.copied').textContent = 'Select the address to copy';
  }
  clearTimeout(clearCopy);
  clearCopy = setTimeout(() => { $('.copied').textContent = ''; }, 2500);
};

// Justified rows preserve the original crops, even when portrait and landscape
// frames are mixed. Set each row's relative widths once per density change.
const wall = $('.photos');
const narrowWall = matchMedia('(max-width: 700px)');
let activeAlbum;
function arrangeWall() {
  const [large, compact] = narrowWall.matches ? [1.65, 3.3] : [3.85, 6.9];
  const target = wall.dataset.size === 'large' ? large : compact;
  const photos = activeAlbum.photos;
  let row = [];
  let weight = 0;
  function justify(last) {
    const total = last ? Math.max(weight, target) : weight;
    for (const { tile, ratio } of row) {
      const fraction = ratio / total;
      tile.style.width = 'calc(' + fraction * 100 + '% - var(--gap) * ' + (row.length - 1) * fraction + ')';
      tile.style.aspectRatio = ratio;
      if (tile.firstChild.srcset) tile.firstChild.sizes = Math.ceil(fraction * 92) + 'vw';
    }
    row = [];
    weight = 0;
  }
  photos.forEach((photo, index) => {
    const ratio = photo.width && photo.height ? photo.width / photo.height : 1.5;
    if (row.length && weight + ratio / 2 > target) justify(false);
    row.push({ tile: wall.children[index], ratio });
    weight += ratio;
  });
  justify(true);
}

narrowWall.addEventListener('change', () => {
  if (activeAlbum) arrangeWall();
});

switchView('.toolbar .switch', 'size', wall, () => {
  const anchor = [...wall.children].find(tile => tile.getBoundingClientRect().bottom > innerHeight / 3);
  const wasScrolled = wall.getBoundingClientRect().top < 0;
  arrangeWall();
  if (anchor && wasScrolled) anchor.scrollIntoView({ block: 'center', behavior: 'instant' });
});

function openAlbum(album) {
  const index = albums.indexOf(album);
  activeAlbum = album;
  $('.album-head .tracks').textContent = ['Album ' + pad(index + 1), album.year].filter(Boolean).join(' / ');
  $('.album-head h1').textContent = album.title;
  $('#photo-total').textContent = album.photos.length + (album.photos.length === 1 ? ' photograph' : ' photographs');
  document.title = album.title + ' — Kingston Photography';
  const next = albums[(index + 1) % albums.length];
  $('.next-work').hidden = albums.length < 2;
  $('.next-work').href = next.href;
  $('.next-work .display').textContent = next.title;
  const tiles = album.photos.map((photo, i) => {
    const button = make('button', 'tile');
    button.type = 'button';
    button.setAttribute('aria-label', 'View photograph ' + (i + 1) + ' of ' + album.photos.length);
    button.append(photoElement(photo, '', '32vw'));
    button.onclick = () => openViewer(i);
    return button;
  });
  wall.replaceChildren(...tiles);
  arrangeWall();
}

// Bring navigation back on upward scroll without obscuring the galleries.
const header = $('.masthead');
const menuToggle = $('.menu-toggle');
function toggleMenu(open) {
  header.classList.toggle('menu-open', open);
  menuToggle.setAttribute('aria-expanded', open);
  if (open) {
    const cover = stage.querySelector('.slide:last-child .shot');
    if (cover) header.style.setProperty('--menu-image', 'url("' + cover.currentSrc + '")');
  }
}
menuToggle.onclick = () => toggleMenu(!header.classList.contains('menu-open'));
matchMedia('(max-width: 960px)').addEventListener('change', () => toggleMenu(false));
const sections = ['top', 'photos', 'about', 'contact'].map(id => document.getElementById(id));
const navLinks = $$('nav a');
let activeLink = 0;
let lastY = 0;
function updateHeader() {
  const y = window.scrollY;
  const away = !activeAlbum && y > innerHeight * .85;
  header.classList.toggle('scrolled', y > 32);
  header.classList.toggle('away', away);
  if (!away || Math.abs(y - lastY) > 8) {
    header.classList.toggle('returning', away && y < lastY);
    lastY = y;
  }
  if (activeAlbum && activeLink === 1) return;
  const visible = sections.filter(item => item.getBoundingClientRect().top <= innerHeight * .47);
  const index = activeAlbum ? 1 : Math.max(0, visible.length - 1);
  if (index === activeLink) return;
  activeLink = index;
  navLinks.forEach((item, i) => {
    if (i === index) item.setAttribute('aria-current', 'location');
    else item.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', updateHeader, { passive: true });

const homeTitle = document.title;
const viewer = $('#viewer');
const home = $('#home');
const detail = $('#album');

// Preserve the user's place on Back, including when returning from a long album.
history.scrollRestoration = 'manual';
function route(restore = false) {
  toggleMenu(false);
  const album = albums.find(item => item.href === location.hash);
  const changedView = Boolean(album || activeAlbum);
  if (viewer.open) viewer.close();
  home.hidden = Boolean(album);
  detail.hidden = !album;
  document.body.classList.toggle('in-album', !!album);
  if (album) {
    openAlbum(album);
    $('.album-head h1').focus({ preventScroll: true });
  } else {
    document.title = homeTitle;
    activeAlbum = null;
    wall.replaceChildren();
  }
  const target = document.getElementById(location.hash.slice(1)) || home;
  if (restore && history.state?.scrollY != null) {
    window.scrollTo({ top: history.state.scrollY, behavior: 'instant' });
  } else if (album || changedView || restore) {
    (album ? detail : target).scrollIntoView({ behavior: 'instant' });
  } else {
    target.scrollIntoView();
  }
  updateHeader();
  if (changedView) animate(album ? detail : home, [{ opacity: .15 }, { opacity: 1 }], 420);
}

document.addEventListener('click', event => {
  const anchor = event.target.closest('a[href^="#"]');
  if (!anchor || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (location.hash !== anchor.hash) {
    history.replaceState({ scrollY }, '');
    history.pushState(null, '', anchor.hash);
  }
  route();
  if (!activeAlbum) {
    const section = document.getElementById(location.hash.slice(1));
    if (section) {
      section.tabIndex = -1;
      section.focus({ preventScroll: true });
    }
  }
});

window.addEventListener('popstate', () => route(true));
route(true);

// Full-resolution viewer. Keep just the active thumbnail in the tab sequence.
const canvas = $('.canvas');
const rail = $('.rail');
let selected = 0;
let imageRequest = 0;

function centerThumbnail() {
  const thumb = rail.children[selected];
  rail.scrollTo({ left: thumb.offsetLeft + (thumb.offsetWidth - rail.clientWidth) / 2, behavior: 'instant' });
}

function fillWindow(expanded) {
  viewer.classList.toggle('expanded', expanded);
  $('.expand').setAttribute('aria-pressed', expanded);
  if (!expanded && viewer.open) centerThumbnail();
  if (expanded && rail.contains(document.activeElement)) $('.expand').focus();
  revealControls();
}

let controlsTimer;
let touchControls = matchMedia('(hover: none)').matches;
function revealControls() {
  clearTimeout(controlsTimer);
  viewer.classList.remove('idle');
  if (viewer.classList.contains('expanded') && !touchControls) {
    controlsTimer = setTimeout(() => viewer.classList.add('idle'), 1600);
  }
}
viewer.addEventListener('pointerdown', event => {
  touchControls = event.pointerType === 'touch';
  revealControls();
});
viewer.addEventListener('pointermove', event => {
  if (event.pointerType === 'mouse') touchControls = false;
  if (viewer.classList.contains('expanded')) revealControls();
});

$('.expand').onclick = () => fillWindow(!viewer.classList.contains('expanded'));

const zoomFactor = 2.2;
canvas.style.setProperty('--zoom', zoomFactor);
let zoomX = .5;
let zoomY = .5;

// Only pan along an axis when the zoomed photograph fills it. The image
// element also includes the black margins added by object-fit: contain.
function limitOrigin(position, frame, photo) {
  const inset = Math.min(.5, (1 - photo / frame) * zoomFactor / (2 * (zoomFactor - 1)));
  return Math.max(inset, Math.min(1 - inset, position));
}

function setZoom(zoomed, x = .5, y = .5) {
  const image = canvas.querySelector('img');
  if (zoomed && image.naturalWidth && image.clientWidth && image.clientHeight) {
    const scale = Math.min(image.clientWidth / image.naturalWidth, image.clientHeight / image.naturalHeight);
    x = limitOrigin(x, image.clientWidth, image.naturalWidth * scale);
    y = limitOrigin(y, image.clientHeight, image.naturalHeight * scale);
  }
  zoomX = x;
  zoomY = y;
  canvas.classList.toggle('zoomed', zoomed);
  $('.magnify').setAttribute('aria-pressed', zoomed);
  canvas.style.setProperty('--x', zoomX * 100 + '%');
  canvas.style.setProperty('--y', zoomY * 100 + '%');
}

new ResizeObserver(() => {
  if (!viewer.open) return;
  if (canvas.classList.contains('zoomed')) setZoom(true, zoomX, zoomY);
  if (!viewer.classList.contains('expanded')) centerThumbnail();
}).observe(canvas);

function point(event) {
  const box = canvas.getBoundingClientRect();
  return [(event.clientX - box.x) / box.width, (event.clientY - box.y) / box.height];
}

canvas.onpointermove = event => {
  if (event.pointerType !== 'touch' && canvas.classList.contains('zoomed')) setZoom(true, ...point(event));
};
canvas.onclick = event => setZoom(!canvas.classList.contains('zoomed'), ...point(event));
$('.magnify').onclick = () => setZoom(!canvas.classList.contains('zoomed'));
touchGestures(canvas, {
  swipe: delta => {
    if (viewer.open && activeAlbum.photos.length > 1) showPhoto(selected + delta);
  },
  startPan: () => {
    if (!canvas.classList.contains('zoomed')) return;
    const image = canvas.querySelector('img');
    const [x, y] = [zoomX, zoomY];
    const width = Math.max(1, image.offsetWidth) * (zoomFactor - 1);
    const height = Math.max(1, image.offsetHeight) * (zoomFactor - 1);
    return (dx, dy) => {
      if (canvas.classList.contains('zoomed')) setZoom(true, x - dx / width, y - dy / height);
    };
  }
});

async function showPhoto(index) {
  setZoom(false);
  const album = activeAlbum;
  const length = album.photos.length;
  const old = rail.children[selected];
  old?.setAttribute('aria-pressed', 'false');
  if (old) old.tabIndex = -1;
  selected = (index + length) % length;
  const thumb = rail.children[selected];
  thumb.setAttribute('aria-pressed', 'true');
  thumb.tabIndex = 0;
  if (rail.contains(document.activeElement)) thumb.focus({ preventScroll: true });
  centerThumbnail();
  $('.counter').textContent = pad(selected + 1) + ' / ' + pad(length);
  const photo = album.photos[selected];
  const ticket = ++imageRequest;
  const status = $('.canvas p');
  const pending = setTimeout(() => {
    if (ticket === imageRequest) status.textContent = 'Loading photograph…';
  }, 300);
  const image = new Image();
  image.src = photo.src;
  image.alt = (photo === album.art && album.alt) || (photo === album.hero && album.description)
    || album.title + ', photograph ' + (selected + 1) + ' of ' + length;
  await image.decode().catch(() => {});
  clearTimeout(pending);
  if (ticket !== imageRequest || !viewer.open) return;
  status.textContent = image.naturalWidth ? '' : 'This photograph could not be loaded.';
  image.hidden = !image.naturalWidth;
  $('.canvas img').replaceWith(image);
  animate(image, [{ opacity: .35 }, { opacity: 1 }], 280);
}

function openViewer(index) {
  const { photos, title } = activeAlbum;
  $('#viewer-title').textContent = title;
  $('.canvas img').hidden = true;
  $('.canvas p').textContent = '';
  rail.replaceChildren(...photos.map((photo, i) => {
    const button = make('button');
    button.type = 'button';
    button.tabIndex = -1;
    button.setAttribute('aria-label', 'Photograph ' + (i + 1));
    button.onclick = () => showPhoto(i);
    button.append(photoElement(photo, '', '90px'));
    return button;
  }));
  viewer.showModal();
  showPhoto(index);
  animate(viewer, [{ opacity: 0 }, { opacity: 1 }], 250);
}

$('.exit').onclick = () => viewer.close();
$('#viewer .prev').onclick = () => showPhoto(selected - 1);
$('#viewer .next').onclick = () => showPhoto(selected + 1);
viewer.onclose = () => {
  imageRequest++;
  fillWindow(false);
  rail.replaceChildren();
  $('.canvas img').removeAttribute('src');
};
rail.onwheel = event => {
  if (event.deltaY && !event.deltaX && rail.scrollWidth > rail.clientWidth) {
    event.preventDefault();
    rail.scrollLeft += event.deltaY;
  }
};

document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (header.classList.contains('menu-open')) {
    if (event.key === 'Escape') toggleMenu(false);
    return;
  }
  const delta = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
  if (viewer.open) {
    if (delta) showPhoto(selected + delta);
    else if (event.key === 'f') fillWindow(!viewer.classList.contains('expanded'));
    else if (event.key === 'Home') showPhoto(0);
    else if (event.key === 'End') showPhoto(activeAlbum.photos.length - 1);
    else if (event.key === 'Escape' && canvas.classList.contains('zoomed')) setZoom(false);
    else if (event.key === 'Escape' && viewer.classList.contains('expanded')) fillWindow(false);
    else return;
  } else if (delta && !activeAlbum && features.length > 1 && scrollY < innerHeight / 2) {
    showFeature(current + delta, delta);
    if (frames.contains(document.activeElement)) frames.children[current].focus({ preventScroll: true });
  } else return;
  event.preventDefault();
});
