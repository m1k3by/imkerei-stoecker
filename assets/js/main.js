/* ============================================================
   IMKEREI STÖCKER — Main JavaScript
   ============================================================ */
'use strict';

/* ---- Utilities ---- */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ============================================================
   COOKIE BANNER
   ============================================================ */
function initCookieBanner() {
  const banner = $('#cookie-banner');
  if (!banner) return;
  if (localStorage.getItem('cookieOk')) { banner.style.display = 'none'; return; }
  const btn = $('#cookie-accept');
  if (btn) btn.addEventListener('click', () => {
    localStorage.setItem('cookieOk', '1');
    banner.style.display = 'none';
  });
}

/* ============================================================
   NAVIGATION — hamburger + active link
   ============================================================ */
function initNav() {
  const hamburger = $('.hamburger');
  const navLinks  = $('.nav-links');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      navLinks.classList.toggle('mobile-open');
    });
    // close on outside click
    document.addEventListener('click', e => {
      if (!hamburger.contains(e.target) && !navLinks.contains(e.target)) {
        hamburger.classList.remove('open');
        navLinks.classList.remove('mobile-open');
      }
    });
  }
  // active link
  const path = window.location.pathname.split('/').pop() || 'index.html';
  $$('.nav-links a').forEach(a => {
    const href = a.getAttribute('href').split('/').pop();
    if (href === path || (path === '' && href === 'index.html')) a.classList.add('active');
  });
}

/* ============================================================
   HERO SLIDER
   ============================================================ */
function initHeroSlider() {
  const slides = $$('.hero-slide');
  if (!slides.length) return;
  let current = 0, timer;

  function goTo(n) {
    slides[current].classList.remove('active');
    const dots = $$('.hero-dot');
    if (dots[current]) dots[current].classList.remove('active');
    current = (n + slides.length) % slides.length;
    slides[current].classList.add('active');
    if (dots[current]) dots[current].classList.add('active');
  }

  function autoPlay() { timer = setInterval(() => goTo(current + 1), 6000); }
  function resetTimer() { clearInterval(timer); autoPlay(); }

  // build dots
  const dotsContainer = $('#hero-dots');
  if (dotsContainer) {
    slides.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.className = 'hero-dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', `Slide ${i + 1}`);
      dot.addEventListener('click', () => { goTo(i); resetTimer(); });
      dotsContainer.appendChild(dot);
    });
  }

  slides[0].classList.add('active');
  autoPlay();
}

/* ============================================================
   COUNTDOWN TIMER
   ============================================================ */
function initCountdown() {
  const container = $('#countdown');
  if (!container) return;
  const target = new Date(container.dataset.target);

  function update() {
    const now  = new Date();
    const diff = target - now;
    if (diff <= 0) { container.closest('.countdown-section').innerHTML = '<div class="container text-center"><p style="color:var(--honey-light);font-size:1.3rem;font-family:var(--font-serif)">Die Zeit ist gekommen! 🐝</p></div>'; return; }
    const days    = Math.floor(diff / 86400000);
    const hours   = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000)  / 60000);
    const seconds = Math.floor((diff % 60000)    / 1000);
    const pad = n => String(n).padStart(2, '0');
    $('#cd-days',    container).textContent = pad(days);
    $('#cd-hours',   container).textContent = pad(hours);
    $('#cd-minutes', container).textContent = pad(minutes);
    $('#cd-seconds', container).textContent = pad(seconds);
  }
  update();
  setInterval(update, 1000);
}

/* ============================================================
   LIGHTBOX
   ============================================================ */
let lightboxImages = [];
let lightboxIndex  = 0;

function openLightbox(images, index) {
  lightboxImages = images;
  lightboxIndex  = index;
  const lb = $('#lightbox');
  if (!lb) return;
  showLightboxImage();
  lb.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function showLightboxImage() {
  const img = $('#lightbox-img');
  const cap = $('#lightbox-caption');
  if (img) {
    img.style.opacity = '0';
    img.src = lightboxImages[lightboxIndex].src || lightboxImages[lightboxIndex];
    img.onload = () => { img.style.opacity = '1'; };
  }
  if (cap) cap.textContent = lightboxImages[lightboxIndex].caption || `${lightboxIndex + 1} / ${lightboxImages.length}`;
}

function closeLightbox() {
  const lb = $('#lightbox');
  if (lb) lb.classList.remove('open');
  document.body.style.overflow = '';
}

function initLightbox() {
  const lb = $('#lightbox');
  if (!lb) return;

  $('#lightbox-close')?.addEventListener('click', closeLightbox);
  $('#lightbox-prev')?.addEventListener('click', () => {
    lightboxIndex = (lightboxIndex - 1 + lightboxImages.length) % lightboxImages.length;
    showLightboxImage();
  });
  $('#lightbox-next')?.addEventListener('click', () => {
    lightboxIndex = (lightboxIndex + 1) % lightboxImages.length;
    showLightboxImage();
  });
  lb.addEventListener('click', e => { if (e.target === lb) closeLightbox(); });
  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft')  { lightboxIndex = (lightboxIndex - 1 + lightboxImages.length) % lightboxImages.length; showLightboxImage(); }
    if (e.key === 'ArrowRight') { lightboxIndex = (lightboxIndex + 1) % lightboxImages.length; showLightboxImage(); }
  });
}

function initGalleryLightbox(selector) {
  const items = $$(selector);
  if (!items.length) return;
  const images = items.map(el => ({
    src: el.dataset.src || el.querySelector('img')?.src || '',
    caption: el.dataset.caption || ''
  }));
  items.forEach((el, i) => el.addEventListener('click', () => openLightbox(images, i)));
}

/* ============================================================
   SCROLL ANIMATIONS
   ============================================================ */
function initScrollAnimations() {
  const els = $$('.fade-up');
  if (!els.length) return;
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  els.forEach(el => obs.observe(el));
}

/* ============================================================
   LAZY LOADING IMAGES
   ============================================================ */
function initLazyImages() {
  const imgs = $$('img[data-src]');
  if (!imgs.length) return;
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const img = e.target;
        img.src = img.dataset.src;
        img.classList.add('lazy');
        img.onload = () => img.classList.add('loaded');
        obs.unobserve(img);
      }
    });
  }, { rootMargin: '200px' });
  imgs.forEach(img => { img.classList.add('lazy'); obs.observe(img); });
}

/* ============================================================
   CONTACT FORM (Netlify)
   ============================================================ */
function initContactForm() {
  const form = $('#contact-form');
  if (!form) return;
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Wird gesendet…';

    const data = new FormData(form);
    try {
      const res = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(data).toString() });
      if (res.ok) {
        form.innerHTML = '<div style="text-align:center;padding:40px 0"><div style="font-size:3rem">✅</div><h3 style="font-family:var(--font-serif);color:var(--brown-deep);margin:1rem 0 0.5rem">Vielen Dank!</h3><p style="color:var(--text-light)">Ihre Nachricht wurde erfolgreich gesendet. Wir melden uns bald bei Ihnen.</p></div>';
      } else {
        throw new Error('Network error');
      }
    } catch {
      btn.disabled = false;
      btn.textContent = 'Nachricht senden';
      showToast('Fehler beim Senden. Bitte versuchen Sie es erneut.');
    }
  });
}

/* ============================================================
   TOAST NOTIFICATION
   ============================================================ */
function showToast(msg, type = 'error') {
  let toast = $('#toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.style.background = type === 'error' ? '#dc3545' : 'var(--green)';
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 4000);
}

/* ============================================================
   BLOG — Dynamic rendering from JSON
   ============================================================ */
async function initBlog() {
  const blogList = $('#blog-list');
  if (!blogList) return;

  let depth = '';
  const p = window.location.pathname;
  if (p.includes('/blog/')) depth = '../';

  try {
    const res   = await fetch(depth + 'assets/data/data.json');
    const data  = await res.json();
    const posts = data.blogPosts;

    const perPage = 4;
    const page    = parseInt(new URLSearchParams(window.location.search).get('page') || '1');
    const start   = (page - 1) * perPage;
    const slice   = posts.slice(start, start + perPage);

    blogList.innerHTML = slice.map(post => `
      <article class="blog-post-card fade-up">
        <div class="blog-post-img-placeholder">🐝</div>
        <div class="blog-post-body">
          <div class="blog-post-meta">
            <span>📅 ${post.date}</span>
            <span>✍️ ${post.author}</span>
            <span>🏷️ ${post.category}</span>
          </div>
          <h2 class="blog-post-title"><a href="post.html?id=${post.id}">${post.title}</a></h2>
          <p class="blog-post-excerpt">${post.excerpt}</p>
          <div class="blog-post-read-more">
            <a href="post.html?id=${post.id}" class="btn btn-outline">Weiterlesen →</a>
          </div>
        </div>
      </article>
    `).join('');

    // pagination
    const totalPages = Math.ceil(posts.length / perPage);
    const pagination = $('#blog-pagination');
    if (pagination && totalPages > 1) {
      let html = '';
      if (page > 1) html += `<a href="?page=${page - 1}">‹</a>`;
      for (let i = 1; i <= totalPages; i++) {
        html += i === page ? `<span class="current">${i}</span>` : `<a href="?page=${i}">${i}</a>`;
      }
      if (page < totalPages) html += `<a href="?page=${page + 1}">›</a>`;
      pagination.innerHTML = html;
    }

    // sidebar categories
    const cats = [...new Set(posts.map(p => p.category))];
    const catList = $('#blog-categories');
    if (catList) catList.innerHTML = cats.map(c => `<li><a href="#">${c} (${posts.filter(p=>p.category===c).length})</a></li>`).join('');

    // sidebar archive
    const months = [...new Set(posts.map(p => p.month))];
    const archList = $('#blog-archive');
    if (archList) archList.innerHTML = months.map(m => `<li><a href="#">${m} (${posts.filter(p=>p.month===m).length})</a></li>`).join('');

    initScrollAnimations();
  } catch(e) {
    console.error('Blog load failed', e);
    blogList.innerHTML = '<p style="color:var(--text-light)">Blog-Beiträge konnten nicht geladen werden.</p>';
  }
}

async function initBlogPost() {
  const article = $('#blog-article-content');
  if (!article) return;

  const id   = new URLSearchParams(window.location.search).get('id');
  const depth = window.location.pathname.includes('/blog/') ? '../' : '';

  try {
    const res  = await fetch(depth + 'assets/data/data.json');
    const data = await res.json();
    const post = data.blogPosts.find(p => p.id == id) || data.blogPosts[0];

    document.title = post.title + ' — Imkerei Stöcker';
    $('#post-title') && (document.getElementById('post-title').textContent = post.title);
    $('#post-meta')  && (document.getElementById('post-meta').innerHTML = `<span>📅 ${post.date}</span> &nbsp;•&nbsp; <span>✍️ ${post.author}</span> &nbsp;•&nbsp; <span>🏷️ ${post.category}</span>`);
    article.innerHTML = post.content || `<p>${post.excerpt}</p><p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Die Bienen sind fleißige Wesen, die täglich für uns arbeiten und unsere Natur bereichern. Ihre Arbeit ist unermesslich wertvoll für das Ökosystem.</p><blockquote>Unsere Bienen sind der Mittelpunkt unserer Familie und unserer Leidenschaft für die Natur.</blockquote><p>Mehr Informationen folgen in Kürze.</p>`;
  } catch(e) {
    article.innerHTML = '<p>Artikel konnte nicht geladen werden.</p>';
  }
}

/* ============================================================
   SHOP — Dynamic rendering from JSON
   ============================================================ */
async function initShop() {
  const grid = $('#products-grid');
  if (!grid) return;
  try {
    const res  = await fetch('assets/data/data.json');
    const data = await res.json();
    grid.innerHTML = data.products.map(p => `
      <div class="product-card fade-up">
        <div class="product-img-placeholder">${p.icon || '🍯'}</div>
        <div class="product-body">
          <h3 class="product-name">${p.name}</h3>
          <div class="product-price">${p.price}</div>
          <p class="product-desc">${p.description}</p>
        </div>
        <div class="product-footer">
          ${p.tag ? `<span class="product-tag ${p.tagClass || ''}">${p.tag}</span>` : ''}
          ${p.externalLink ? `<a href="${p.externalLink}" target="_blank" rel="noopener" class="btn btn-outline" style="margin-top:10px;display:inline-block">Zur Website →</a>` : ''}
        </div>
      </div>
    `).join('');
    initScrollAnimations();
  } catch(e) { console.error('Shop load failed', e); }
}

/* ============================================================
   TEAM — Dynamic rendering from JSON
   ============================================================ */
async function initTeam() {
  const grid = $('#team-grid');
  if (!grid) return;
  try {
    const res  = await fetch('assets/data/data.json');
    const data = await res.json();
    grid.innerHTML = data.teamMembers.map(m => `
      <div class="team-card fade-up">
        <div class="team-card-img-placeholder">${m.icon || '👤'}</div>
        <div class="team-card-body">
          <h3 class="team-card-name">${m.name}</h3>
          <div class="team-card-role">${m.role}</div>
          <p class="team-card-text">${m.description}</p>
        </div>
      </div>
    `).join('');
    initScrollAnimations();
  } catch(e) { console.error('Team load failed', e); }
}

/* ============================================================
   LOCATIONS — Dynamic rendering from JSON
   ============================================================ */
async function initLocations() {
  const container = $('#locations-container');
  if (!container) return;
  try {
    const res  = await fetch('assets/data/data.json');
    const data = await res.json();
    container.innerHTML = data.locations.map(loc => `
      <section class="location-section fade-up">
        <div class="location-header">
          <div class="location-badge">${loc.icon}</div>
          <div>
            <h2 class="location-name">${loc.name}</h2>
            <div class="location-count">${loc.hives} Bienenvölker</div>
          </div>
        </div>
        <p style="color:var(--text-light);margin-bottom:25px;max-width:600px">${loc.description}</p>
        <div class="location-gallery">
          ${Array.from({length: loc.imageCount}, (_, i) => `
            <div class="location-img-wrap" data-src="assets/images/placeholder-${loc.id}-${i+1}.jpg" data-caption="${loc.name} - Bild ${i+1}" onclick="openLightbox([{src:'assets/images/placeholder.svg',caption:'${loc.name}'}], 0)">
              <img src="assets/images/placeholder.svg" alt="${loc.name} Bild ${i+1}" loading="lazy">
              <div class="impression-overlay"><span>🔍</span></div>
            </div>
          `).join('')}
        </div>
      </section>
    `).join('<hr style="border:none;border-top:2px solid var(--cream-dark);margin:40px 0">');
    initScrollAnimations();
  } catch(e) { console.error('Locations load failed', e); }
}

/* ============================================================
   GALLERY PAGE — Dynamic rendering from JSON
   ============================================================ */
async function initGallery() {
  const grid = $('#gallery-grid');
  if (!grid) return;

  try {
    const res  = await fetch('assets/data/data.json');
    const data = await res.json();

    const loading = $('#gallery-loading');
    if (loading) loading.remove();

    grid.innerHTML = data.galleryImages.map((img, i) => `
      <div class="gallery-item fade-up" data-src="${img.src}" data-caption="${img.caption}">
        <img src="${img.src}" alt="${img.caption}" loading="lazy">
        <div class="gallery-overlay">🔍</div>
      </div>
    `).join('');

    initScrollAnimations();
    initGalleryLightbox('.gallery-item');
  } catch(e) {
    console.error('Gallery load failed', e);
    const grid2 = $('#gallery-grid');
    if (grid2) grid2.innerHTML = '<p style="color:var(--text-light);text-align:center;padding:40px 0">Galerie konnte nicht geladen werden.</p>';
  }
}

/* ============================================================
   INIT ALL
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  initCookieBanner();
  initNav();
  initHeroSlider();
  initCountdown();
  initLightbox();
  initScrollAnimations();
  initLazyImages();
  initContactForm();
  initBlog();
  initBlogPost();
  initShop();
  initTeam();
  initLocations();
  initGallery();

  // lightbox for statically rendered items
  initGalleryLightbox('.impression-item');
});

// expose for inline HTML
window.openLightbox = openLightbox;
window.closeLightbox = closeLightbox;
