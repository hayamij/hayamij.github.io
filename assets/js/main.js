(() => {
  const html = document.documentElement;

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
    if (lb.classList.contains('open')) renderLightbox();
  }

  function setTheme(theme) {
    html.dataset.theme = theme;
    try { localStorage.setItem('theme', theme); } catch {}
  }

  const langBtn = document.getElementById('lang-toggle');
  if (langBtn) {
    langBtn.addEventListener('click', () => {
      setLang(html.dataset.lang === 'vi' ? 'en' : 'vi');
    });
  }

  const themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      setTheme(html.dataset.theme === 'dark' ? 'light' : 'dark');
    });
  }

  /* ---------- Sticky header & mobile nav ---------- */
  const header = document.querySelector('.site-header');
  const navLinks = document.getElementById('nav-links');
  const menuBtn = document.getElementById('menu-btn');

  window.addEventListener('scroll', () => {
    if (header) header.classList.toggle('scrolled', window.scrollY > 12);
  }, { passive: true });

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

  /* ---------- Active section spy ---------- */
  const sections = document.querySelectorAll('main section[id]');
  const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');
  if ('IntersectionObserver' in window && sections.length) {
    const spy = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        navAnchors.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + id));
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    sections.forEach(s => spy.observe(s));
  }

  /* ---------- Scroll reveal ---------- */
  const reveals = [...document.querySelectorAll('.reveal')];
  function checkVisibleReveals() {
    const vh = window.innerHeight || 900;
    reveals.forEach(el => {
      if (el.classList.contains('in')) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh + 60 && r.bottom > -60) el.classList.add('in');
    });
  }
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    html.classList.add('js-reveal');
    if (location.hash) {
      try { document.querySelector(location.hash)?.classList.add('in'); } catch {}
    }
    checkVisibleReveals();
    window.addEventListener('load', checkVisibleReveals);
    const revObs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0, rootMargin: '80px 0px 80px 0px' });
    reveals.forEach(el => { if (!el.classList.contains('in')) revObs.observe(el); });
    window.addEventListener('hashchange', () => {
      try { document.querySelector(location.hash)?.classList.add('in'); } catch {}
      setTimeout(checkVisibleReveals, 50);
    });
    window.addEventListener('scroll', checkVisibleReveals, { passive: true });
  } else {
    reveals.forEach(el => el.classList.add('in'));
  }

  /* ---------- Project filters ---------- */
  const filterBtns = document.querySelectorAll('.filter[data-filter]');
  const projectCards = document.querySelectorAll('.project[data-cat]');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.filter;
      filterBtns.forEach(b => b.classList.toggle('active', b === btn));
      projectCards.forEach(card => {
        const match = cat === 'all' || (card.dataset.cat || '').split(' ').includes(cat);
        card.classList.toggle('hidden', !match);
      });
    });
  });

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

  // Named project galleries (multi-image sets)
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

  // Bind triggers
  document.querySelectorAll('[data-gallery]').forEach(el => {
    el.addEventListener('click', e => {
      if (el.tagName === 'A') e.preventDefault();
      const key = el.dataset.gallery;
      if (GALLERIES[key]) {
        openLightbox(GALLERIES[key], Number(el.dataset.index || 0));
        return;
      }
      // Group DOM elements sharing the same data-gallery key (e.g. research, photography)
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

  // Update footer year cleanly
  const yr = document.getElementById('year');
  if (yr) yr.textContent = String(new Date().getFullYear());
})();
