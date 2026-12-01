/**
 * Doctor Bike Store — Interações & GSAP
 * Princípios: GPU-only (transform/opacity), zero CLS e suporte a prefers-reduced-motion.
 */

document.addEventListener('DOMContentLoaded', () => {
  initCurrentYear();
  initScrollHeader();
  initMobileMenu();
  initAnimations();
  initBikeButtonEffects();
  initScrollBikeTrack();
  initOfferVideoScroll();
});

function initCurrentYear() {
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
}

function initScrollHeader() {
  const header = document.getElementById('site-header');
  if (!header) return;

  const onScroll = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  };

  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

function initMobileMenu() {
  const toggleBtn = document.getElementById('menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  const header = document.getElementById('site-header');
  if (!toggleBtn || !drawer) return;

  const syncDrawerPosition = () => {
    if (!header) return;
    const headerBottom = Math.max(0, Math.round(header.getBoundingClientRect().bottom));
    drawer.style.setProperty('--drawer-top', `${headerBottom}px`);
  };

  const setOpen = (isOpen) => {
    if (isOpen) syncDrawerPosition();

    toggleBtn.classList.toggle('is-open', isOpen);
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
    drawer.classList.toggle('is-open', isOpen);
    drawer.setAttribute('aria-hidden', String(!isOpen));

    if (header) {
      header.classList.toggle('is-menu-open', isOpen);
    }

    document.body.style.overflow = isOpen ? 'hidden' : '';
  };

  toggleBtn.addEventListener('click', () => {
    const currentlyOpen = toggleBtn.classList.contains('is-open');
    setOpen(!currentlyOpen);
  });

  // Fecha ao clicar fora do painel
  drawer.addEventListener('click', (event) => {
    if (event.target === drawer) setOpen(false);
  });

  // Recalcula a altura caso a tela gire ou redimensione com o menu aberto
  window.addEventListener('resize', () => {
    if (toggleBtn.classList.contains('is-open')) {
      syncDrawerPosition();
    }
  });

  // Fecha com tecla ESC
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggleBtn.classList.contains('is-open')) {
      setOpen(false);
      toggleBtn.focus();
    }
  });
}


function initAnimations() {
  if (typeof gsap === 'undefined') return;

  if (typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }

  // Usa gsap.matchMedia para respeitar usuários com movimento reduzido
  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // Entrada do Hero (rápida e precisa)
    const heroItems = document.querySelectorAll('.hero-stagger');
    if (heroItems.length) {
      gsap.from(heroItems, {
        y: 22,
        opacity: 0,
        duration: 0.72,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity'
      });
    }

    // Assentamento cinematográfico + parallax sutil na imagem de fundo do Hero
    const heroBg = document.querySelector('.hero__bg-img');
    if (heroBg) {
      gsap.from(heroBg, {
        scale: 1.09,
        duration: 1.35,
        ease: 'power3.out'
      });

      if (typeof ScrollTrigger !== 'undefined') {
        gsap.to(heroBg, {
          yPercent: 10,
          ease: 'none',
          scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom top',
            scrub: true
          }
        });
      }
    }

    // Revelação suave das seções no scroll
    if (typeof ScrollTrigger !== 'undefined') {
      document.querySelectorAll('.gs-reveal').forEach((el) => {
        gsap.from(el, {
          y: 28,
          opacity: 0,
          duration: 0.7,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true
          }
        });
      });

      // Cards de serviço em cascata
      const serviceCards = document.querySelectorAll('.gs-stagger-card');
      if (serviceCards.length) {
        gsap.from(serviceCards, {
          y: 24,
          opacity: 0,
          duration: 0.65,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.services-grid',
            start: 'top 84%',
            once: true
          }
        });
      }
    }
  });
}

// Dentro do document.addEventListener('DOMContentLoaded', () => { ... })
// adicione esta linha:
// initBikeButtonEffects();

function initBikeButtonEffects() {
  if (typeof gsap === 'undefined') return;

  const mm = gsap.matchMedia();

  // Ativa apenas em desktops/mouse e para quem não restringiu animações
  mm.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)', () => {
    // 1. Giro de Catraca Livre (Freehub Spin) nas rodas dos botões e na logo
    const spinTriggers = document.querySelectorAll('.btn, .brand');

    spinTriggers.forEach((trigger) => {
      const wheel = trigger.querySelector('.btn__wheel, .brand__mark svg');
      if (!wheel) return;

      trigger.addEventListener('mouseenter', () => {
        gsap.to(wheel, {
          rotation: '+=360',
          duration: 0.95,
          ease: 'power3.out',
          overwrite: 'auto'
        });
      });
    });

    // 2. Tração Magnética sutil nos botões grandes (.btn--lg)
    const magneticButtons = document.querySelectorAll('.btn--lg');

    magneticButtons.forEach((btn) => {
      const xTo = gsap.quickTo(btn, 'x', { duration: 0.35, ease: 'power3.out' });
      const yTo = gsap.quickTo(btn, 'y', { duration: 0.35, ease: 'power3.out' });

      btn.addEventListener('mousemove', (event) => {
        const rect = btn.getBoundingClientRect();
        const relX = event.clientX - (rect.left + rect.width / 2);
        const relY = event.clientY - (rect.top + rect.height / 2);

        // Movimento contido (máx ~6px) para manter precisão sem parecer "molenga"
        xTo(relX * 0.14);
        yTo(relY * 0.18);
      });

      btn.addEventListener('mouseleave', () => {
        xTo(0);
        yTo(0);
      });
    });
  });
}

// Dentro do document.addEventListener('DOMContentLoaded', () => { ... })
// adicione esta linha:
// initScrollBikeTrack();

function initScrollBikeTrack() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  const track = document.getElementById('scroll-track');
  if (!track) return;

  const fill = track.querySelector('.scroll-track__fill');
  const bike = track.querySelector('.scroll-track__bike');
  const wheels = track.querySelectorAll('.scroll-track__wheel');

  if (!fill || !bike) return;

  // Mostra a bike assim que o usuário começa a rolar a página
  const toggleVisibility = () => {
    track.classList.toggle('is-visible', window.scrollY > 12);
  };

  toggleVisibility();
  window.addEventListener('scroll', toggleVisibility, { passive: true });

  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: document.documentElement,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.25,
        invalidateOnRefresh: true
      }
    });

    tl.to(fill, { scaleX: 1, ease: 'none' }, 0)
      .to(
        bike,
        {
          x: () => Math.max(0, track.clientWidth - bike.offsetWidth - 6),
          ease: 'none'
        },
        0
      )
      .to(
        wheels,
        {
          rotation: 1440,
          transformOrigin: '50% 50%',
          ease: 'none'
        },
        0
      );
  });

  // Para quem usa movimento reduzido: mantém apenas a barra de progresso limpa
  mm.add('(prefers-reduced-motion: reduce)', () => {
    gsap.to(fill, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: document.documentElement,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true
      }
    });
  });

  // Recalcula o comprimento total depois que imagens e fontes carregarem
  window.addEventListener('load', () => ScrollTrigger.refresh());
}

function initOfferVideoScroll() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  const video = document.getElementById('offer-bike-video');
  const section = document.getElementById('oferta-aro29');
  if (!video || !section) return;

  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    ScrollTrigger.create({
      trigger: section,
      start: 'top 75%',
      once: true,
      onEnter: () => {
        const playPromise = video.play();
        if (playPromise !== undefined) {
          playPromise.catch(() => {});
        }
      }
    });
  });
}

