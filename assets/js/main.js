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
  initDemoNotice();
  initCounters();
});

function initDemoNotice() {
  const notice = document.getElementById('demo-notice');
  const closeBtn = document.getElementById('demo-notice-close');
  if (!notice || !closeBtn) return;

  const storageKey = 'doctorbike_demo_notice_dismissed';

  if (sessionStorage.getItem(storageKey) === '1') {
    notice.remove();
    return;
  }

  closeBtn.addEventListener('click', () => {
    notice.classList.add('is-hidden');
    sessionStorage.setItem(storageKey, '1');
    setTimeout(() => notice.remove(), 300);
  });
}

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

  // Revelação suave de blocos e textos em cascata no scroll
  if (typeof ScrollTrigger !== 'undefined') {
    // 1. Cards e mídia (mantém a revelação limpa)
    document.querySelectorAll('.gs-reveal').forEach((el) => {
      // Evita animar duas vezes os blocos que já têm cascata de texto abaixo
      if (el.matches('.offer-grid, .location__info')) return;

      gsap.from(el, {
        y: 24,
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

    // 2. Faixa de confiança (4 itens em sequência rápida)
    const trustItems = document.querySelectorAll('.trust-item');
    if (trustItems.length) {
      gsap.from(trustItems, {
        y: 18,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.trust-strip',
          start: 'top 88%',
          once: true
        }
      });
    }

    // 3. Textos e diferenciais da Oferta Aro 29
    const offerTexts = document.querySelectorAll(
      '#oferta-aro29 .offer-pill, #oferta-aro29 .offer-title, #oferta-aro29 .offer-subtitle, #oferta-aro29 .offer-copy, #oferta-aro29 .offer-pill-bar, #oferta-aro29 .offer-price-card'
    );
    if (offerTexts.length) {
      gsap.from(offerTexts, {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.07,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '#oferta-aro29',
          start: 'top 78%',
          once: true
        }
      });
    }

    const offerFeats = document.querySelectorAll('.offer-feat');
    if (offerFeats.length) {
      gsap.from(offerFeats, {
        y: 20,
        scale: 0.96,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.offer-features__grid',
          start: 'top 86%',
          once: true
        }
      });
    }

    // 4. Textos em cascata na Loja Online e na Localização
    const textGroups = [
      '.promo-banner__content > *',
      '.location__info > .eyebrow, .location__info > .section-title, .location__info > .section-desc, .location__info .info-item, .location__actions'
    ];

    textGroups.forEach((selector) => {
      const items = document.querySelectorAll(selector);
      if (!items.length) return;

      gsap.from(items, {
        y: 22,
        opacity: 0,
        clipPath: 'inset(-10% -5% 100% -5%)',
        duration: 0.68,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity,clipPath',
        scrollTrigger: {
          trigger: items[0].closest('section') || items[0],
          start: 'top 82%',
          once: true
        }
      });
    });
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

    // Movimento contínuo sutil (Ken Burns) + Parallax no scroll e no mouse
    const heroSection = document.querySelector('.hero');
    const heroBg = document.querySelector('.hero__bg-img');

    if (heroBg) {
      // Começa levemente ampliada para nunca mostrar as bordas durante o movimento
      gsap.set(heroBg, { scale: 1.06 });

      // 1. Movimento contínuo bem leve (respiração + deslocamento horizontal)
      gsap.to(heroBg, {
        scale: 1.11,
        xPercent: -1.5,
        duration: 9,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true
      });

      // 2. Parallax vertical ao rolar a página
      if (typeof ScrollTrigger !== 'undefined') {
        gsap.to(heroBg, {
          yPercent: 9,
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

  });
}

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

    // Movimento contínuo sutil nas páginas internas com banner de fundo
    const pageHeroBg = document.querySelector('.page-hero__bg-img');
    if (pageHeroBg) {
      gsap.set(pageHeroBg, { scale: 1.05 });

      gsap.to(pageHeroBg, {
        scale: 1.1,
        xPercent: -1.2,
        duration: 9,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true
      });
    }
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
          playPromise.catch(() => { });
        }
      }
    });
  });
}

function initCounters() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  const counters = document.querySelectorAll('[data-count-target]');
  if (!counters.length) return;

  const formatNumber = (val) => Math.round(val).toLocaleString('pt-BR');

  counters.forEach((el) => {
    const target = Number(el.dataset.countTarget || 0);
    const prefix = el.dataset.countPrefix || '';
    const suffix = el.dataset.countSuffix || '';
    const state = { val: 0 };

    ScrollTrigger.create({
      trigger: el,
      start: 'top 88%',
      once: true,
      onEnter: () => {
        gsap.to(state, {
          val: target,
          duration: 1.4,
          ease: 'power2.out',
          onUpdate: () => {
            el.textContent = `${prefix}${formatNumber(state.val)}${suffix}`;
          }
        });
      }
    });
  });
}