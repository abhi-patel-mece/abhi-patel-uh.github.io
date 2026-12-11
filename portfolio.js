/* Progressive enhancements: all pages and case-study links work without JS. */
const $ = (q, root = document) => root.querySelector(q);
const $$ = (q, root = document) => [...root.querySelectorAll(q)];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const root = document.documentElement;
const themeButton = $('.theme-button');
function syncTheme() {
  const light = root.dataset.theme === 'light';
  if (themeButton) {
    themeButton.textContent = light ? '☾' : '☀';
    themeButton.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
  }
  $('meta[name="theme-color"]')?.setAttribute('content', light ? '#f5f7fa' : '#10151c');
}
themeButton?.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  try { localStorage.setItem('portfolio-theme', root.dataset.theme); } catch {}
  syncTheme();
});
syncTheme();

// 21st.dev / Kara UI Bento Grid pattern: pointer-tracking radial spotlight.
if (matchMedia('(hover: hover) and (pointer: fine)').matches && !reducedMotion.matches) {
  $$('.spotlight').forEach(tile => tile.addEventListener('pointermove', event => {
    const bounds = tile.getBoundingClientRect();
    tile.style.setProperty('--mx', (event.clientX - bounds.left) + 'px');
    tile.style.setProperty('--my', (event.clientY - bounds.top) + 'px');
  }));
}
const filters = $$('[data-filter]');
const tiles = $$('.project-tile');
const query = $('#project-search');
const filterStatus = $('.filter-status');
let category = 'all';
function applyFilters() {
  const search = (query?.value || '').toLowerCase().trim();
  let count = 0;
  tiles.forEach(tile => {
    const match = (category === 'all' || tile.dataset.category.split(' ').includes(category)) &&
      search.split(/\s+/).every(word => tile.dataset.search.toLowerCase().includes(word));
    tile.hidden = !match;
    if (match) count++;
  });
  if (filterStatus) filterStatus.textContent = count === 0 ? 'No matching projects. Try another search or category.' : count + ' of ' + tiles.length + ' projects';
}
filters.forEach(button => button.addEventListener('click', () => {
  category = button.dataset.filter;
  filters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  applyFilters();
}));
query?.addEventListener('input', applyFilters);
applyFilters();

// Scroll progress and active standalone case-study section.
const progress = document.createElement('div');
progress.className = 'reading-progress';
progress.setAttribute('aria-hidden', 'true');
document.body.prepend(progress);
const tocLinks = $$('.toc a[href^="#"]');
function updateScroll() {
  const max = root.scrollHeight - innerHeight;
  progress.style.width = (max > 0 ? Math.min(100, scrollY / max * 100) : 0) + '%';
  let active;
  tocLinks.forEach(link => {
    if (document.getElementById(link.hash.slice(1))?.getBoundingClientRect().top <= 180) active = link;
  });
  tocLinks.forEach(link => link.classList.toggle('active', link === active));
}
let scheduled = false;
addEventListener('scroll', () => {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(() => { updateScroll(); scheduled = false; });
}, {passive:true});
addEventListener('resize', updateScroll);
updateScroll();
if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('reveal-shown');
      entry.target.classList.remove('reveal-pending');
      observer.unobserve(entry.target);
    }
  }), {threshold:.06});
  $$('.stat, .project-tile, .experience-panel').forEach(element => {
    if (element.getBoundingClientRect().top > innerHeight) {
      element.classList.add('reveal-pending');
      observer.observe(element);
    }
  });
}

// Original image zoom, now with a keyboard-navigable set of images.
$$('figure.optional').forEach(figure => {
  const image = $('img', figure);
  if (!image) return;
  image.addEventListener('load', () => { figure.hidden = false; });
  image.addEventListener('error', () => { figure.hidden = true; });
  if (image.dataset.src) image.src = image.dataset.src;
});
const lightbox = $('dialog[aria-label="Enlarged project image"]');
const zoomLinks = $$('[data-zoom]');
if (lightbox && typeof lightbox.showModal === 'function') {
  let current = 0;
  const controls = document.createElement('div');
  controls.className = 'lightbox-controls';
  controls.innerHTML = '<button type="button" aria-label="Previous image">← Previous</button><p aria-live="polite"></p><button type="button" aria-label="Next image">Next →</button>';
  lightbox.append(controls);
  const buttons = $$('button', controls);
  function displayImage(index) {
    current = (index + zoomLinks.length) % zoomLinks.length;
    const anchor = zoomLinks[current];
    const image = $('img', lightbox);
    image.src = anchor.href;
    image.alt = $('img', anchor)?.alt || '';
    $('p', lightbox).textContent = anchor.closest('figure')?.querySelector('figcaption')?.textContent || image.alt;
    $('p', controls).textContent = (current + 1) + ' / ' + zoomLinks.length;
    controls.hidden = zoomLinks.length < 2;
  }
  zoomLinks.forEach((anchor, index) => anchor.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault(); displayImage(index); lightbox.showModal();
  }));
  buttons[0].addEventListener('click', () => displayImage(current - 1));
  buttons[1].addEventListener('click', () => displayImage(current + 1));
  $('button', lightbox).addEventListener('click', () => lightbox.close());
  lightbox.addEventListener('click', event => { if (event.target === lightbox) lightbox.close(); });
  lightbox.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); displayImage(current - 1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); displayImage(current + 1); }
  });
}

// Quick navigation: searchable command dialog, available from any page.
const destinations = [
  ['Home','index.html'], ['All projects','projects.html'], ['Experience & education','experience.html'],
  ['Resume','resume.html'], ['Contact','about.html'],
  ['HALO-8 helmet drying station','projects.html#helmet-dryer'],
  ['Claw-and-ramp collection robot','projects.html#collection-robot'],
  ['Bracket finite element analysis','projects.html#bracket-fea'],
  ['Press-fit design and load test','projects.html#press-fit'],
  ['Lighting retrofit at 1111 Main','projects.html#lighting-retrofit'],
  ['Multi-floor workstation replacement','projects.html#workstations'],
  ['Stormflow through Brays Bayou','projects.html#stormflow'],
  ['Laboratory instrumentation and validation','projects.html#laboratory']
];
const command = document.createElement('dialog');
command.className = 'command-dialog';
command.setAttribute('aria-label', 'Quick navigation');
command.innerHTML = '<div class="visual-top"><span>QUICK NAVIGATION</span><button type="button" aria-label="Close quick navigation">Esc ×</button></div><input type="search" placeholder="Jump to a page or project…" aria-label="Search navigation"><p class="meta">Pages &amp; case studies</p><div class="command-results"></div>';
const resultList = $('.command-results', command);
destinations.forEach(([name, href]) => {
  const link = document.createElement('a');
  link.href = href;
  link.textContent = name + ' ↗';
  resultList.append(link);
});
const empty = document.createElement('p');
empty.textContent = 'No matching destinations.';
empty.hidden = true;
resultList.append(empty);
document.body.append(command);
const commandInput = $('input', command);
function filterCommands() {
  const search = commandInput.value.trim().toLowerCase();
  let count = 0;
  $$('a', command).forEach(link => { link.hidden = !link.textContent.toLowerCase().includes(search); if (!link.hidden) count++; });
  empty.hidden = count > 0;
}
function openCommand() {
  if (typeof command.showModal !== 'function' || command.open || lightbox?.open) return;
  commandInput.value = ''; filterCommands(); command.showModal(); commandInput.focus();
}
$('.command-trigger')?.addEventListener('click', openCommand);
$('button', command).addEventListener('click', () => command.close());
command.addEventListener('click', event => { if (event.target === command || event.target.closest('a')) command.close(); });
commandInput.addEventListener('input', filterCommands);
command.addEventListener('keydown', event => {
  const visible = $$('a:not([hidden])', command);
  if (event.key === 'Enter' && document.activeElement === commandInput && visible.length) { event.preventDefault(); visible[0].click(); }
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    const index = visible.indexOf(document.activeElement);
    const next = index + (event.key === 'ArrowDown' ? 1 : -1);
    (visible[next] || commandInput).focus();
  }
});
addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); openCommand(); }
});

// Existing engineering model and print functionality are retained.
const range = $('#clearance');
if (range) {
  const update = () => {
    const h = Number(range.value), ratio = (10 / h) ** 3;
    $('#hvalue').textContent = h + ' mm';
    $('#ratio').textContent = ratio.toFixed(2) + '×';
    $('#pressurebar').style.width = Math.min(100, ratio / 8 * 100) + '%';
  };
  range.addEventListener('input', update); update();
}
$('#print-resume')?.addEventListener('click', () => window.print());
