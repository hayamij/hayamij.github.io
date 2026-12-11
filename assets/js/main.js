(() => {
  const html = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Language & Theme ---------- */
  const TITLES = {
    en: 'Tuan-Phuong Nguyen-Quang — Software Engineer & Research Assistant',
    vi: 'Nguyễn Quang Tuấn Phương — Kỹ sư Phần mềm & Trợ lý Nghiên cứu'
  };

  function setLang(lang) {
    html.dataset.lang = lang;
    html.lang = lang;
    document.title = TITLES[lang] || TITLES.en;
    try { localStorage.setItem('lang', lang); } catch {}
    if (lb && lb.classList.contains('open')) renderLightbox();
  }

  function setTheme(theme) {
    html.dataset.theme = theme;
    try { localStorage.setItem('theme', theme); } catch {}
  }

  document.getElementById('lang-toggle')?.addEventListener('click', () => {
    setLang(html.dataset.lang === 'vi' ? 'en' : 'vi');
  });

  document.getElementById('theme-toggle')?.addEventListener('click', () => {
    setTheme(html.dataset.theme === 'dark' ? 'light' : 'dark');
  });

  /* ---------- Mobile Nav ---------- */
  const header = document.querySelector('.site-header');
  const navLinks = document.getElementById('nav-links');
  const menuBtn = document.getElementById('menu-btn');

  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    navLinks.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        navLinks.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- Active section spy & ambient nature crossfade ---------- */
  const sections = [...document.querySelectorAll('main section[id]')];
  const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');
  const ambientLayers = [...document.querySelectorAll('.ambient-layer[data-for]')];

  function activateSection(id) {
    navAnchors.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + id));
    let matched = false;
    ambientLayers.forEach(layer => {
      const on = (layer.dataset.for || '').split(' ').includes(id);
      layer.classList.toggle('active', on);
      if (on) matched = true;
    });
    if (!matched && ambientLayers[0]) ambientLayers[0].classList.add('active');
  }

  if ('IntersectionObserver' in window && sections.length) {
    const spy = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) activateSection(entry.target.id);
      });
    }, { rootMargin: '-32% 0px -52% 0px' });
    sections.forEach(s => spy.observe(s));
  }
  activateSection('about');

  /* ---------- Scroll-linked continuous parallax (rAF) ---------- */
  const progressBar = document.getElementById('scroll-progress');
  const heroArtImg = document.querySelector('.hero-art img');
  const portrait = document.querySelector('.portrait');
  const panoBands = [...document.querySelectorAll('.pano-band')];

  let ticking = false;
  function onScrollFrame() {
    ticking = false;
    const y = window.scrollY || 0;
    const vh = window.innerHeight || 900;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
    const pct = Math.min(1, Math.max(0, y / maxScroll));

    if (header) header.classList.toggle('scrolled', y > 12);
    if (progressBar) progressBar.style.transform = `scaleX(${pct})`;

    if (reducedMotion) return;

    document.documentElement.style.setProperty('--bg-shift', `${((pct - 0.5) * -90).toFixed(1)}px`);

    if (heroArtImg && y < vh * 1.4) {
      heroArtImg.style.setProperty('--hero-parallax', `${(y * 0.24).toFixed(1)}px`);
    }
    if (portrait && y < vh * 1.4) {
      const p = Math.min(1, y / vh);
      portrait.style.transform = `translate3d(0, ${(p * -22).toFixed(1)}px, 0)`;
      portrait.style.setProperty('--frame-parallax', `${(p * 20).toFixed(1)}px`);
    }

    panoBands.forEach((band, idx) => {
      const r = band.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const norm = (r.top + r.height * 0.5 - vh * 0.5) / vh;
      band.style.setProperty('--pano-y', `${(norm * -64).toFixed(1)}px`);
      const dir = idx % 2 === 0 ? 1 : -1;
      band.style.setProperty('--pano-x', `${(norm * 38 * dir).toFixed(1)}px`);
    });
  }

  function scheduleScrollFrame() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScrollFrame);
    }
  }

  window.addEventListener('scroll', scheduleScrollFrame, { passive: true });
  window.addEventListener('resize', scheduleScrollFrame, { passive: true });
  scheduleScrollFrame();

  /* ---------- Directional Scroll Entrances ---------- */
  document.querySelectorAll('.fig-grid .anim, .gallery .anim').forEach(el => {
    const siblings = [...el.parentElement.children];
    const idx = siblings.indexOf(el);
    el.style.setProperty('--d', `${(idx % 4) * 75}ms`);
  });

  const animTargets = [...document.querySelectorAll('.anim')];

  function checkVisibleAnims() {
    const vh = window.innerHeight || 900;
    animTargets.forEach(el => {
      if (el.classList.contains('in')) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh + 60 && r.bottom > -60) el.classList.add('in');
    });
  }

  if ('IntersectionObserver' in window && !reducedMotion) {
    html.classList.add('js-reveal');
    if (location.hash) {
      try {
        document.querySelector(location.hash)?.querySelectorAll('.anim').forEach(c => c.classList.add('in'));
      } catch {}
    }
    checkVisibleAnims();
    window.addEventListener('load', checkVisibleAnims);
    const revObs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0, rootMargin: '60px 0px 60px 0px' });
    animTargets.forEach(el => { if (!el.classList.contains('in')) revObs.observe(el); });
    window.addEventListener('hashchange', () => {
      try {
        document.querySelector(location.hash)?.querySelectorAll('.anim').forEach(c => c.classList.add('in'));
      } catch {}
      setTimeout(checkVisibleAnims, 50);
    });
    window.addEventListener('scroll', checkVisibleAnims, { passive: true });
  } else {
    animTargets.forEach(el => el.classList.add('in'));
  }

  /* ---------- Full-Width Auto-Sliding Projects Banner Carousel ---------- */
  const carouselShell = document.getElementById('projects-carousel');
  const track = document.getElementById('carousel-track');
  const allSlides = [...document.querySelectorAll('.carousel-slide')];
  const dotsWrap = document.getElementById('carousel-dots');
  const slideNumEl = document.getElementById('slide-num');
  const prevBtn = document.getElementById('car-prev');
  const nextBtn = document.getElementById('car-next');
  const filterBtns = document.querySelectorAll('.filter[data-filter]');

  const AUTO_MS = 5500;
  let visibleSlides = [...allSlides];
  let currentSlide = 0;
  let autoTimer = null;
  let paused = false;

  function pad2(n) { return String(n).padStart(2, '0'); }

  function buildDots() {
    if (!dotsWrap) return;
    dotsWrap.innerHTML = '';
    visibleSlides.forEach((_, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'car-dot' + (i === currentSlide ? ' active' : '');
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-label', `Project ${i + 1} of ${visibleSlides.length}`);
      btn.setAttribute('aria-selected', String(i === currentSlide));
      btn.addEventListener('click', () => {
        goToSlide(i);
        restartAuto();
      });
      dotsWrap.appendChild(btn);
    });
  }

  function updateCarouselUI() {
    if (!track || !visibleSlides.length) return;
    track.style.transform = `translate3d(-${currentSlide * 100}%, 0, 0)`;
    if (slideNumEl) slideNumEl.textContent = `${pad2(currentSlide + 1)} / ${pad2(visibleSlides.length)}`;
    // Rebuild active dot to cleanly restart its CSS progress animation
    buildDots();
    const multi = visibleSlides.length > 1;
    if (prevBtn) prevBtn.style.visibility = multi ? 'visible' : 'hidden';
    if (nextBtn) nextBtn.style.visibility = multi ? 'visible' : 'hidden';
  }

  function goToSlide(idx) {
    if (!visibleSlides.length) return;
    currentSlide = (idx + visibleSlides.length) % visibleSlides.length;
    updateCarouselUI();
  }

  function startAuto() {
    stopAuto();
    if (reducedMotion || paused || visibleSlides.length <= 1) return;
    autoTimer = setInterval(() => {
      if (!paused && !document.hidden && !lb?.classList.contains('open')) {
        goToSlide(currentSlide + 1);
      }
    }, AUTO_MS);
  }

  function stopAuto() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
  }

  function restartAuto() {
    stopAuto();
    startAuto();
  }

  function setPaused(val) {
    paused = val;
    carouselShell?.classList.toggle('paused', val);
    if (val) stopAuto();
    else startAuto();
  }

  prevBtn?.addEventListener('click', () => { goToSlide(currentSlide - 1); restartAuto(); });
  nextBtn?.addEventListener('click', () => { goToSlide(currentSlide + 1); restartAuto(); });

  carouselShell?.addEventListener('mouseenter', () => setPaused(true));
  carouselShell?.addEventListener('mouseleave', () => setPaused(false));
  carouselShell?.addEventListener('focusin', () => setPaused(true));
  carouselShell?.addEventListener('focusout', () => setPaused(false));

  carouselShell?.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { goToSlide(currentSlide - 1); restartAuto(); }
    if (e.key === 'ArrowRight') { goToSlide(currentSlide + 1); restartAuto(); }
  });

  // Touch swipe support for mobile
  let touchX = null;
  carouselShell?.addEventListener('touchstart', e => {
    touchX = e.touches[0].clientX;
    setPaused(true);
  }, { passive: true });
  carouselShell?.addEventListener('touchend', e => {
    if (touchX !== null) {
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 45) goToSlide(currentSlide + (dx < 0 ? 1 : -1));
      touchX = null;
    }
    setPaused(false);
  }, { passive: true });

  // Category filter integration
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.filter;
      filterBtns.forEach(b => b.classList.toggle('active', b === btn));
      visibleSlides = [];
      allSlides.forEach(slide => {
        const match = cat === 'all' || (slide.dataset.cat || '').split(' ').includes(cat);
        slide.classList.toggle('hidden', !match);
        if (match) visibleSlides.push(slide);
      });
      currentSlide = 0;
      updateCarouselUI();
      restartAuto();
    });
  });

  updateCarouselUI();
  startAuto();

  /* ---------- BibTeX toggle & copy ---------- */
  const bibToggle = document.getElementById('bib-toggle');
  const citeBox = document.getElementById('cite-box');
  const copyBib = document.getElementById('copy-bib');

  if (bibToggle && citeBox) {
    bibToggle.addEventListener('click', () => {
      const open = citeBox.classList.toggle('open');
      bibToggle.setAttribute('aria-expanded', String(open));
    });
  }

  if (copyBib && citeBox) {
    copyBib.addEventListener('click', async () => {
      const pre = citeBox.querySelector('code');
      if (!pre) return;
      try {
        await navigator.clipboard.writeText(pre.textContent.trim());
        const en = copyBib.querySelector('.en');
        const vi = copyBib.querySelector('.vi');
        const oldEn = en ? en.textContent : '';
        const oldVi = vi ? vi.textContent : '';
        if (en) en.textContent = 'Copied!';
        if (vi) vi.textContent = 'Đã chép!';
        setTimeout(() => {
          if (en) en.textContent = oldEn;
          if (vi) vi.textContent = oldVi;
        }, 1600);
      } catch {}
    });
  }

  /* ---------- Lightbox ---------- */
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbCap = document.getElementById('lb-cap');
  const lbCounter = document.getElementById('lb-counter');
  const lbPrev = document.getElementById('lb-prev');
  const lbNext = document.getElementById('lb-next');
  const lbClose = document.getElementById('lb-close');

  let activeItems = [];
  let activeIndex = 0;

  const GALLERIES = {
    motorbike: [
      { src: 'assets/img/motorbike/home.webp', en: 'MotorbikeShop — Storefront catalog with filtering & search', vi: 'MotorbikeShop — Trang chủ danh mục xe máy & phụ kiện, lọc và tìm kiếm' },
      { src: 'assets/img/motorbike-arch.svg', en: 'MotorbikeShop — Clean Architecture dependency flow (Infrastructure → Adapters → Business → Domain)', vi: 'MotorbikeShop — Sơ đồ Clean Architecture (Infrastructure → Adapters → Business → Domain)' },
      { src: 'assets/img/motorbike/product.webp', en: 'MotorbikeShop — Product detail & technical specifications', vi: 'MotorbikeShop — Trang chi tiết sản phẩm và thông số kỹ thuật' },
      { src: 'assets/img/motorbike/cart.webp', en: 'MotorbikeShop — Shopping cart & live order summary', vi: 'MotorbikeShop — Giỏ hàng và tóm tắt đơn hàng' },
      { src: 'assets/img/motorbike/checkout.webp', en: 'MotorbikeShop — Checkout & delivery confirmation flow', vi: 'MotorbikeShop — Thanh toán và xác nhận thông tin giao hàng' },
      { src: 'assets/img/motorbike/admin-dashboard.webp', en: 'MotorbikeShop Admin — Revenue analytics & best-selling products dashboard', vi: 'MotorbikeShop Admin — Bảng điều khiển thống kê doanh thu & sản phẩm bán chạy' },
      { src: 'assets/img/motorbike/admin-products.webp', en: 'MotorbikeShop Admin — Product catalog CRUD management', vi: 'MotorbikeShop Admin — Quản lý danh mục sản phẩm' },
      { src: 'assets/img/motorbike/admin-import.webp', en: 'MotorbikeShop Admin — Bulk Excel import via Apache POI', vi: 'MotorbikeShop Admin — Nhập danh sách xe hàng loạt từ Excel (Apache POI)' },
      { src: 'assets/img/motorbike/admin-orders.webp', en: 'MotorbikeShop Admin — Order lifecycle & status management', vi: 'MotorbikeShop Admin — Quản lý trạng thái đơn hàng' },
      { src: 'assets/img/motorbike/login.webp', en: 'MotorbikeShop — Authentication screen', vi: 'MotorbikeShop — Giao diện đăng nhập' }
    ],
    hayahub: [
      { src: 'assets/img/projects/hayahub-dashboard1.webp', en: 'HayaHub — Main personal finance & productivity dashboard', vi: 'HayaHub — Bảng điều khiển tài chính & quản lý cá nhân' },
      { src: 'assets/img/projects/hayahub-live.webp', en: 'HayaHub — Live landing page (haya-hub-web.vercel.app)', vi: 'HayaHub — Trang đích bản triển khai trực tiếp (Vercel)' },
      { src: 'assets/img/projects/hayahub-dashboard2.webp', en: 'HayaHub — Dashboard widgets: calendar, quotes, wishlist, subscriptions', vi: 'HayaHub — Các widget: lịch, trích dẫn, wishlist, gói đăng ký' },
      { src: 'assets/img/projects/hayahub-spending.webp', en: 'HayaHub — Expense tracking with category filters and statistics', vi: 'HayaHub — Theo dõi chi tiêu kèm bộ lọc và thống kê' },
      { src: 'assets/img/projects/hayahub-calendar.webp', en: 'HayaHub — Monthly calendar & event scheduling', vi: 'HayaHub — Lịch tháng và quản lý sự kiện' },
      { src: 'assets/img/projects/hayahub-photos.webp', en: 'HayaHub — Cloudinary-backed personal photo gallery', vi: 'HayaHub — Thư viện ảnh tích hợp Cloudinary' }
    ],
    tetos: [
      { src: 'assets/img/projects/tetos-cli.webp', en: 'tetOS v0.1.0 — 32-bit protected mode kernel & interactive shell booting in QEMU', vi: 'tetOS v0.1.0 — Kernel chế độ 32-bit protected mode & shell tương tác chạy trên QEMU', photo: true }
    ]
  };

  function getCaption(item) {
    const lang = html.dataset.lang || 'en';
    return item[lang] || item.en || item.vi || '';
  }

  function renderLightbox() {
    if (!activeItems.length) return;
    const item = activeItems[activeIndex];
    lbImg.src = item.src;
    lbImg.alt = getCaption(item);
    lbImg.classList.toggle('photo', Boolean(item.photo));
    lbCap.textContent = getCaption(item);
    const multi = activeItems.length > 1;
    lbCounter.textContent = multi ? `${activeIndex + 1} / ${activeItems.length}` : '';
    lbPrev.style.display = multi ? 'grid' : 'none';
    lbNext.style.display = multi ? 'grid' : 'none';
  }

  function openLightbox(items, index = 0) {
    activeItems = items;
    activeIndex = index;
    renderLightbox();
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
    lbClose.focus();
  }

  function closeLightbox() {
    lb.classList.remove('open');
    document.body.style.overflow = '';
  }

  function step(delta) {
    if (activeItems.length <= 1) return;
    activeIndex = (activeIndex + delta + activeItems.length) % activeItems.length;
    renderLightbox();
  }

  document.querySelectorAll('[data-gallery]').forEach(el => {
    el.addEventListener('click', e => {
      if (el.tagName === 'A') e.preventDefault();
      const key = el.dataset.gallery;
      if (GALLERIES[key]) {
        openLightbox(GALLERIES[key], Number(el.dataset.index || 0));
        return;
      }
      const group = [...document.querySelectorAll(`[data-gallery="${key}"]`)];
      const items = group.map(node => ({
        src: node.dataset.src || node.querySelector('img')?.getAttribute('src') || '',
        en: node.dataset.en || node.querySelector('figcaption .en')?.textContent || node.querySelector('img')?.alt || '',
        vi: node.dataset.vi || node.querySelector('figcaption .vi')?.textContent || node.querySelector('img')?.alt || '',
        photo: node.dataset.photo === 'true'
      }));
      openLightbox(items, group.indexOf(el));
    });
  });

  document.querySelectorAll('[data-single-lightbox]').forEach(el => {
    el.addEventListener('click', () => {
      const img = el.querySelector('img');
      openLightbox([{
        src: el.dataset.src || img?.getAttribute('src') || '',
        en: el.dataset.en || img?.alt || '',
        vi: el.dataset.vi || img?.alt || '',
        photo: el.dataset.photo === 'true'
      }], 0);
    });
  });

  lbPrev?.addEventListener('click', () => step(-1));
  lbNext?.addEventListener('click', () => step(1));
  lbClose?.addEventListener('click', closeLightbox);
  lb?.addEventListener('click', e => { if (e.target === lb) closeLightbox(); });

  document.addEventListener('keydown', e => {
    if (!lb?.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });

  const yr = document.getElementById('year');
  if (yr) yr.textContent = String(new Date().getFullYear());
})();
