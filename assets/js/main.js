(function() {
  "use strict";

  // Global prefers-reduced-motion check
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /**
   * Header toggle
   */
  const headerToggleBtn = document.querySelector('.header-toggle');

  function headerToggle() {
    document.querySelector('#header').classList.toggle('header-show');
    headerToggleBtn.classList.toggle('bi-list');
    headerToggleBtn.classList.toggle('bi-x');
  }
  headerToggleBtn.addEventListener('click', headerToggle);

  /**
   * Hide mobile nav on same-page/hash links
   */
  document.querySelectorAll('#navmenu a').forEach(navmenu => {
    navmenu.addEventListener('click', () => {
      if (document.querySelector('.header-show')) {
        headerToggle();
      }
    });

  });

  /**
   * Toggle mobile nav dropdowns
   */
  document.querySelectorAll('.navmenu .toggle-dropdown').forEach(navmenu => {
    navmenu.addEventListener('click', function(e) {
      e.preventDefault();
      this.parentNode.classList.toggle('active');
      this.parentNode.nextElementSibling.classList.toggle('dropdown-active');
      e.stopImmediatePropagation();
    });
  });

  /**
   * Preloader
   * Removes the loading spinner once the page is fully loaded.
   * A timeout safety net ensures it never gets stuck if the load
   * event never fires (e.g. blocked resource or restricted environment).
   */
  const preloader = document.querySelector('#preloader');
  if (preloader) {
    const removePreloader = () => preloader.remove();
    window.addEventListener('load', removePreloader);
    setTimeout(removePreloader, 1500);
  }

  /**
   * Scroll top button
   */
  let scrollTop = document.querySelector('.scroll-top');

  function toggleScrollTop() {
    if (scrollTop) {
      window.scrollY > 100 ? scrollTop.classList.add('active') : scrollTop.classList.remove('active');
    }
  }
  scrollTop.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });

  window.addEventListener('load', toggleScrollTop);
  document.addEventListener('scroll', toggleScrollTop);

  /**
   * Scroll Progress Indicator
   */
  function initScrollProgress() {
    const progressBar = document.getElementById('scroll-progress');
    if (!progressBar) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function updateProgress() {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? scrollTop / docHeight : 0;

      if (prefersReducedMotion) {
        progressBar.style.transform = `scaleX(${progress})`;
      } else {
        progressBar.style.transform = `scaleX(${progress})`;
      }
    }

    document.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    updateProgress(); // Initial
  }
  initScrollProgress();

  /**
   * Copy Email/Phone on Click (Ctrl/Cmd + Click)
   */
  function initCopyContact() {
    const toast = document.getElementById('copy-toast');
    if (!toast) return;

    document.querySelectorAll('a[href^="mailto:"], a[href^="tel:"]').forEach(link => {
      link.addEventListener('click', (e) => {
        // Only trigger on Ctrl/Cmd + click
        if (!e.ctrlKey && !e.metaKey) return;

        e.preventDefault();
        const text = link.textContent.trim();

        navigator.clipboard.writeText(text).then(() => {
          toast.textContent = `Copied: ${text}`;
          toast.className = 'show success';
          setTimeout(() => toast.className = '', 2500);
        }).catch(() => {
          toast.textContent = 'Failed to copy';
          toast.className = 'show';
          setTimeout(() => toast.className = '', 2500);
        });
      });
    });
  }
  initCopyContact();

  /**
   * Animation on scroll function and init
   */
  function aosInit() {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    AOS.init({
      duration: prefersReducedMotion ? 0 : 600,
      easing: 'ease-in-out',
      once: true,
      mirror: false,
      disable: prefersReducedMotion
    });
  }
  window.addEventListener('load', aosInit);

  /**
   * Init typed.js
   */
  const selectTyped = document.querySelector('.typed');
  if (selectTyped) {
    let typed_strings = selectTyped.getAttribute('data-typed-items');
    typed_strings = typed_strings.split(',');
    new Typed('.typed', {
      strings: typed_strings,
      loop: !prefersReducedMotion,
      typeSpeed: prefersReducedMotion ? 0 : 100,
      backSpeed: prefersReducedMotion ? 0 : 50,
      backDelay: prefersReducedMotion ? 0 : 2000
    });
  }

  /**
   * Initiate Pure Counter
   */
  new PureCounter({
    duration: prefersReducedMotion ? 0 : 2000
  });

  /**
   * Animate the skills items on reveal
   */
  const skillsSection = document.querySelector('#skills');
  if (skillsSection && 'IntersectionObserver' in window) {
    const progressFills = document.querySelectorAll('.progress-fill');
    progressFills.forEach(fill => {
      fill.dataset.targetWidth = fill.dataset.width || '75%';
      fill.style.width = '0%';
      if (!prefersReducedMotion) {
        fill.style.transition = 'width 1.2s cubic-bezier(0.4, 0, 0.2, 1)';
      }
    });

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          progressFills.forEach(fill => {
            fill.style.width = fill.dataset.targetWidth || '75%';
          });
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    observer.observe(skillsSection);
  }

  // Instant fill for reduced motion
  if (prefersReducedMotion && skillsSection) {
    const progressFills = document.querySelectorAll('.progress-fill');
    progressFills.forEach(fill => {
      fill.style.width = fill.dataset.targetWidth || '75%';
    });
  }

  /**
   * Initiate glightbox
   */
  const glightbox = GLightbox({
    selector: '.glightbox'
  });

  /**
   * Init isotope layout and filters
   */
  document.querySelectorAll('.isotope-layout').forEach(function(isotopeItem) {
    let layout = isotopeItem.getAttribute('data-layout') ?? 'masonry';
    let filter = isotopeItem.getAttribute('data-default-filter') ?? '*';
    let sort = isotopeItem.getAttribute('data-sort') ?? 'original-order';

    let initIsotope;
    imagesLoaded(isotopeItem.querySelector('.isotope-container'), function() {
      initIsotope = new Isotope(isotopeItem.querySelector('.isotope-container'), {
        itemSelector: '.isotope-item',
        layoutMode: layout,
        filter: filter,
        sortBy: sort
      });
    });

    isotopeItem.querySelectorAll('.isotope-filters li').forEach(function(filters) {
      filters.addEventListener('click', function() {
        isotopeItem.querySelector('.isotope-filters .filter-active').classList.remove('filter-active');
        this.classList.add('filter-active');
        initIsotope.arrange({
          filter: this.getAttribute('data-filter')
        });
        if (typeof aosInit === 'function') {
          aosInit();
        }
      }, false);
    });

  });

  /**
   * Init swiper sliders
   */
  function initSwiper() {
    document.querySelectorAll(".init-swiper").forEach(function(swiperElement) {
      let config = JSON.parse(
        swiperElement.querySelector(".swiper-config").innerHTML.trim()
      );

      if (swiperElement.classList.contains("swiper-tab")) {
        initSwiperWithCustomPagination(swiperElement, config);
      } else {
        new Swiper(swiperElement, config);
      }
    });
  }

  window.addEventListener("load", initSwiper);

  /**
   * Correct scrolling position upon page load for URLs containing hash links.
   */
  window.addEventListener('load', function(e) {
    if (window.location.hash) {
      if (document.querySelector(window.location.hash)) {
        setTimeout(() => {
          let section = document.querySelector(window.location.hash);
          let scrollMarginTop = getComputedStyle(section).scrollMarginTop;
          window.scrollTo({
            top: section.offsetTop - parseInt(scrollMarginTop),
            behavior: 'smooth'
          });
        }, 100);
      }
    }
  });

  /**
   * Navmenu Scrollspy
   */
  let navmenulinks = document.querySelectorAll('.navmenu a');

  function navmenuScrollspy() {
    navmenulinks.forEach(navmenulink => {
      if (!navmenulink.hash) return;
      let section = document.querySelector(navmenulink.hash);
      if (!section) return;
      let position = window.scrollY + 200;
      if (position >= section.offsetTop && position <= (section.offsetTop + section.offsetHeight)) {
        document.querySelectorAll('.navmenu a.active').forEach(link => link.classList.remove('active'));
        navmenulink.classList.add('active');
      } else {
        navmenulink.classList.remove('active');
      }
    })
  }
  window.addEventListener('load', navmenuScrollspy);
  document.addEventListener('scroll', navmenuScrollspy);

  /**
   * Dynamic Age and Year
   */
  function updateDynamicInfo() {
    const ageEl = document.getElementById('user-age');
    if (ageEl) {
      const birth = new Date(2003, 9, 9); // October 9, 2003
      const today = new Date();
      let age = today.getFullYear() - birth.getFullYear();
      const m = today.getMonth() - birth.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
        age--;
      }
      ageEl.textContent = age;
    }

    const yearEl = document.getElementById('current-year');
    if (yearEl) {
      yearEl.textContent = new Date().getFullYear();
    }
  }
  updateDynamicInfo();

  /**
   * WhatsApp Contact Form Submission
   * Opens WhatsApp with pre-filled message containing form data
   */
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
      e.preventDefault();

      const loadingEl = document.getElementById('form-loading');
      const errorEl = document.getElementById('form-error');
      const successEl = document.getElementById('form-success');
      const submitBtn = document.getElementById('submit-btn');

      // Get form values
      const name = document.getElementById('name-field').value.trim();
      const email = document.getElementById('email-field').value.trim();
      const subject = document.getElementById('subject-field').value.trim();
      const message = document.getElementById('message-field').value.trim();

      // Validate required fields
      if (!name || !email || !subject || !message) {
        if (errorEl) {
          errorEl.textContent = 'Please fill in all required fields.';
          errorEl.style.display = 'block';
        }
        return;
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        if (errorEl) {
          errorEl.textContent = 'Please enter a valid email address.';
          errorEl.style.display = 'block';
        }
        return;
      }

      if (loadingEl) loadingEl.style.display = 'block';
      if (errorEl) errorEl.style.display = 'none';
      if (successEl) successEl.style.display = 'none';
      if (submitBtn) submitBtn.disabled = true;

      // Build WhatsApp message
      const whatsappNumber = '256743626433';
      const whatsappMessage = `*New Contact Form Submission*\n\n*Name:* ${encodeURIComponent(name)}\n*Email:* ${encodeURIComponent(email)}\n*Subject:* ${encodeURIComponent(subject)}\n*Message:* ${encodeURIComponent(message)}`;
      const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`;

      // Open WhatsApp in new tab
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

      // Show success message
      setTimeout(() => {
        if (loadingEl) loadingEl.style.display = 'none';
        if (successEl) successEl.style.display = 'block';
        contactForm.reset();
        if (submitBtn) submitBtn.disabled = false;
      }, 500);
    });
  }

  /**
   * Register service worker for PWA support
   */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js')
        .then((registration) => {
          console.log('SW registered: ', registration.scope);
        })
        .catch((registrationError) => {
          console.log('SW registration failed: ', registrationError);
        });
    });
  }

  /**
   * Web Vitals — send Core Web Vitals to Plausible Analytics
   * https://github.com/GoogleChrome/web-vitals
   */
  function initWebVitals() {
    // Load web-vitals from CDN (ESM)
    import('https://cdn.jsdelivr.net/npm/web-vitals@4/dist/web-vitals.js')
      .then(({ onCLS, onFID, onLCP, onTTFB, onINP }) => {
        function sendToPlausible(name, value, rating) {
          if (window.plausible) {
            window.plausible('web-vital', {
              props: {
                metric_name: name,
                metric_value: Math.round(value),
                metric_rating: rating,
                metric_delta: Math.round(value),
              },
            });
          }
          // Also log to console in development
          console.log(`[Web Vitals] ${name}: ${Math.round(value)}ms (${rating})`);
        }

        function getRating(name, value) {
          const thresholds = {
            LCP: [2500, 4000],
            FID: [100, 300],
            CLS: [0.1, 0.25],
            TTFB: [800, 1800],
            INP: [200, 500],
          };
          const [good, poor] = thresholds[name] || [0, 0];
          if (value <= good) return 'good';
          if (value >= poor) return 'poor';
          return 'needs-improvement';
        }

        onCLS((metric) => sendToPlausible('CLS', metric.value * 1000, getRating('CLS', metric.value * 1000)));
        onFID((metric) => sendToPlausible('FID', metric.value, getRating('FID', metric.value)));
        onLCP((metric) => sendToPlausible('LCP', metric.value, getRating('LCP', metric.value)));
        onTTFB((metric) => sendToPlausible('TTFB', metric.value, getRating('TTFB', metric.value)));
        onINP((metric) => sendToPlausible('INP', metric.value, getRating('INP', metric.value)));
      })
      .catch((err) => console.warn('Web Vitals failed to load:', err));
  }
  // Initialize after load to not block critical path
  window.addEventListener('load', initWebVitals);

  /**
   * PWA install prompt — shows an install banner on full load for capable
   * browsers (Android Chrome/Edge). iOS Safari shows an "Add to Home Screen"
   * hint instead, since it does not fire beforeinstallprompt.
   */
  let deferredPrompt = null;
  const installBanner = document.getElementById('pwa-install-banner');
  const installBtn = document.getElementById('pwa-install-btn');
  const dismissBtn = document.getElementById('pwa-dismiss-btn');

  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

  if (installBanner && installBtn && dismissBtn) {
    // Capture the beforeinstallprompt event
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt = e;
      showInstallBanner();
    });

    // If already installed, never show the banner
    window.addEventListener('appinstalled', () => {
      installBanner.style.display = 'none';
      deferredPrompt = null;
    });

    function showInstallBanner() {
      // Only show on mobile/tablet, not desktop
      const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
      if (!isMobile) return;
      installBanner.style.display = 'flex';
      installBanner.classList.add('is-visible');
    }

    installBtn.addEventListener('click', () => {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then((choiceResult) => {
          if (choiceResult.outcome === 'accepted') {
            console.log('PWA installed');
          }
          deferredPrompt = null;
        });
      }
      installBanner.style.display = 'none';
      installBanner.classList.remove('is-visible');
    });

    dismissBtn.addEventListener('click', () => {
      installBanner.style.display = 'none';
      installBanner.classList.remove('is-visible');
    });

    // iOS: show an "Add to Home Screen" hint on full load
    if (isIOS && installBanner) {
      window.addEventListener('load', () => {
        // Small delay so it doesn't compete with the preloader
        setTimeout(() => {
          const alreadyInstalled = window.navigator.standalone === true;
          if (!alreadyInstalled) {
            installBanner.querySelector('.pwa-banner-text').textContent =
              'Install this app: tap Share → Add to Home Screen';
            installBtn.style.display = 'none';
            installBanner.style.display = 'flex';
            installBanner.classList.add('is-visible');
          }
        }, 2500);
      });
    }
  }

})();