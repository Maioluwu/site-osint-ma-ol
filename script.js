document.addEventListener('DOMContentLoaded', () => {
  const jpGates = document.getElementById('jpGates');
  if (jpGates) {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const unlockPage = () => document.body.classList.remove('gates-locked');

    if (reduceMotion) {
      jpGates.remove();
      unlockPage();
    } else {
      let opened = false;
      const openGates = () => {
        if (opened) return;
        opened = true;
        jpGates.classList.add('is-open');
        setTimeout(unlockPage, 900);
        setTimeout(() => jpGates.remove(), 2400);
      };
      jpGates.addEventListener('click', openGates);
      document.addEventListener('keydown', openGates, { once: true });
      requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(openGates, 1100)));
    }
  }

  const themeToggle = document.getElementById('themeToggle');
  const updateThemeLabel = () => {
    if (!themeToggle) return;
    const isLight = document.documentElement.dataset.theme === 'light';
    const key = isLight ? 'theme.toDark' : 'theme.toLight';
    const fallback = isLight ? 'Passer au thème sombre' : 'Passer au thème clair';
    const label = window.siteI18n ? window.siteI18n.text(key, fallback) : fallback;
    themeToggle.setAttribute('aria-label', label);
    themeToggle.setAttribute('title', label);
  };
  themeToggle?.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
    updateThemeLabel();
  });
  document.addEventListener('langchange', updateThemeLabel);
  updateThemeLabel();

  const progressBar = document.getElementById('progressBar');
  const updateProgress = () => {
    if (!progressBar) return;
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  const navToggle = document.getElementById('navToggle');
  const mainNav = document.getElementById('mainNav');
  if (navToggle && mainNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });
  }

  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  const chapters = document.querySelectorAll('.chapter[id]');
  const tocLinks = document.querySelectorAll('.toc-link');
  if (chapters.length && tocLinks.length && 'IntersectionObserver' in window) {
    const tocObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            tocLinks.forEach((link) => {
              link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
            });
          }
        });
      },
      { rootMargin: '-25% 0px -60% 0px' }
    );
    chapters.forEach((chapter) => tocObserver.observe(chapter));
  }

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  document.querySelectorAll('[data-lightbox]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      if (!lightbox || !lightboxImg) return;
      const src = trigger.getAttribute('data-lightbox');
      const caption = trigger.getAttribute('data-caption') || '';
      lightboxImg.src = src;
      lightboxImg.alt = caption;
      if (lightboxCaption) lightboxCaption.textContent = caption;
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      lightboxClose?.focus();
    });
  });

  lightboxClose?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', (event) => {
    if (event.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && lightbox?.classList.contains('is-open')) {
      closeLightbox();
    }
  });

  document.querySelectorAll('.accordion-trigger').forEach((button) => {
    button.addEventListener('click', () => {
      const item = button.closest('.accordion-item');
      const icon = button.querySelector('.accordion-icon');
      const isOpen = item.classList.toggle('is-open');
      button.setAttribute('aria-expanded', String(isOpen));
      if (icon) icon.textContent = isOpen ? '−' : '+';
    });
  });

  const createFallback = (filePath) => {
    const box = document.createElement('div');
    box.className = 'media-fallback';
    box.innerHTML = `
      <span class="mono-meta" data-i18n="fb.title">PIÈCE À CONVICTION EN ATTENTE</span>
      <p style="margin:0;font-size:0.88rem;" data-i18n="fb.hint">Placez le fichier correspondant dans le dossier du projet :</p>
      <code></code>
    `;
    box.querySelector('code').textContent = filePath;
    window.siteI18n?.apply(box);
    return box;
  };

  document.querySelectorAll('img[data-fallback]').forEach((img) => {
    img.addEventListener('error', () => {
      const wrapper = img.closest('.lightbox-trigger') || img.parentElement;
      if (wrapper) {
        wrapper.replaceWith(createFallback(img.dataset.fallback));
      }
    });
  });

  document.querySelectorAll('video[data-fallback]').forEach((video) => {
    const source = video.querySelector('source');
    const handleVideoError = () => {
      const wrapper = video.closest('.video-wrapper');
      if (wrapper) {
        wrapper.replaceWith(createFallback(video.dataset.fallback));
      }
    };
    video.addEventListener('error', handleVideoError);
    source?.addEventListener('error', handleVideoError);
  });
});
