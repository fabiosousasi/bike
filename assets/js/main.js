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
  initTrailPillars();
  initContactForm();
  initShopFilters();
  initFaqAccordion();
  initShopShowcase();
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

    // Parallax sutil nos equipamentos 3D do CTA
    const ctaGear = document.querySelector('.cta-box-dark__gear-img');
    if (ctaGear) {
      gsap.fromTo(
        ctaGear,
        { y: 18, scale: 0.97 },
        {
          y: -16,
          scale: 1.02,
          ease: 'none',
          scrollTrigger: {
            trigger: '.cta-box-dark--popout',
            start: 'top 85%',
            end: 'bottom 20%',
            scrub: 0.4
          }
        }
      );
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
  });
}

function initScrollBikeTrack() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  const track = document.getElementById('scroll-track');
  if (!track) return;

  const fill = track.querySelector('.scroll-track__fill');
  const bike = track.querySelector('.scroll-track__bike');
  const wheels = track.querySelectorAll('.scroll-track__wheel');

  if (!fill || !bike) return;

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
        start: 0,
        end: () => ScrollTrigger.maxScroll(window),
        scrub: 0.25,
        refreshPriority: -1,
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

  mm.add('(prefers-reduced-motion: reduce)', () => {
    gsap.to(fill, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: document.documentElement,
        start: 0,
        end: () => ScrollTrigger.maxScroll(window),
        scrub: true,
        refreshPriority: -1,
        invalidateOnRefresh: true
      }
    });
  });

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

function initTrailPillars() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  const section = document.getElementById('nossa-historia');
  const stage = document.getElementById('history-trail-stage');
  const path = document.getElementById('history-trail-active');
  const runner = document.getElementById('history-trail-wheel');
  const cards = Array.from(document.querySelectorAll('.history-feat-card'));

  if (!section || !stage || !path || !runner || !cards.length) return;

  const mm = gsap.matchMedia();

  // DESKTOP: Trava a seção (pin), desenha a trilha em S com a roda e revela cada card no seu ponto
  mm.add('(prefers-reduced-motion: no-preference) and (min-width: 1081px)', () => {
    const wheelSvg = runner.querySelector('.history-trail-wheel__svg');
    const totalLength = path.getTotalLength();

    path.style.strokeDasharray = `${totalLength}`;
    path.style.strokeDashoffset = `${totalLength}`;

    // Garante que os 3 cards comecem invisíveis antes da roda chegar neles
    gsap.set(cards, { opacity: 0, y: 26, scale: 0.96 });

    const updateRunnerPosition = (progress) => {
      const clamped = Math.max(0, Math.min(1, progress));
      const drawLength = totalLength * clamped;
      path.style.strokeDashoffset = `${totalLength - drawLength}`;

      const pt = path.getPointAtLength(drawLength);
      const x = (pt.x / 360) * stage.clientWidth;
      const y = (pt.y / 540) * stage.clientHeight;

      gsap.set(runner, { x, y });
      if (wheelSvg) {
        gsap.set(wheelSvg, { rotation: clamped * 1260 });
      }
    };

    updateRunnerPosition(0);

    const state = { progress: 0 };

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top 68px',
        end: '+=1300',
        pin: true,
        pinSpacing: true,
        scrub: 0.4,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onRefresh: () => updateRunnerPosition(state.progress)
      }
    });

    // 0 -> 1: Desenha toda a linha em S e move/gira a roda do topo até o fim da seção
    tl.to(
      state,
      {
        progress: 1,
        duration: 1,
        ease: 'none',
        onUpdate: () => updateRunnerPosition(state.progress)
      },
      0
    );

    // Cada card aparece suavemente no momento em que a roda passa pela altura dele
    const cardWindows = [
      { start: 0.10, dur: 0.24 }, // 1º card: DNA do Pedal
      { start: 0.38, dur: 0.24 }, // 2º card: Precisão Técnica
      { start: 0.66, dur: 0.22 }  // 3º card: Foco no Ciclista
    ];

    cards.forEach((card, idx) => {
      const win = cardWindows[idx] || { start: idx * 0.28, dur: 0.22 };
      tl.to(
        card,
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: win.dur,
          ease: 'power2.out'
        },
        win.start
      );
    });
  });

  // TABLET / MOBILE: Sem pin para não travar a rolagem no touch; cards surgem em cascata
  mm.add('(prefers-reduced-motion: no-preference) and (max-width: 1080px)', () => {
    gsap.from(cards, {
      y: 20,
      opacity: 0,
      duration: 0.6,
      stagger: 0.14,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger: stage,
        start: 'top 84%',
        once: true
      }
    });
  });
}

function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const phoneInput = document.getElementById('telefone');
  const feedback = document.getElementById('form-feedback');
  const submitBtn = document.getElementById('contact-submit-btn');
  const btnLabel = submitBtn?.querySelector('.btn__label');

  // Máscara automática para telefone/WhatsApp BR
  if (phoneInput) {
    phoneInput.addEventListener('input', (event) => {
      const digits = event.target.value.replace(/\D/g, '').slice(0, 11);
      if (digits.length <= 2) {
        event.target.value = digits.length ? `(${digits}` : '';
      } else if (digits.length <= 6) {
        event.target.value = `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
      } else if (digits.length <= 10) {
        event.target.value = `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
      } else {
        event.target.value = `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
      }
    });
  }

  const showFeedback = (type, text) => {
    if (!feedback) return;
    feedback.hidden = false;
    feedback.className = `form-feedback ${type === 'success' ? 'is-success' : 'is-error'}`;
    feedback.textContent = text;
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector(':invalid');
      showFeedback('error', 'Por favor, preencha todos os campos obrigatórios corretamente.');
      firstInvalid?.focus();
      return;
    }

    if (submitBtn) submitBtn.disabled = true;
    if (btnLabel) btnLabel.textContent = 'Enviando...';
    if (feedback) feedback.hidden = true;

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.ok) {
        throw new Error(data.message || 'Erro ao enviar mensagem.');
      }

      showFeedback('success', data.message || 'Mensagem enviada com sucesso!');
      form.reset();
    } catch (error) {
      showFeedback(
        'error',
        error.message || 'Não foi possível concluir o envio. Tente novamente ou chame no WhatsApp.'
      );
    } finally {
      if (submitBtn) submitBtn.disabled = false;
      if (btnLabel) btnLabel.textContent = 'Enviar Mensagem';
    }
  });
}

function initShopFilters() {
  const filterButtons = document.querySelectorAll('.shop-filter-btn');
  const cards = Array.from(document.querySelectorAll('.product-card'));
  const countEl = document.getElementById('shop-count');

  if (!filterButtons.length || !cards.length) return;

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const selected = btn.dataset.filter || 'all';

      filterButtons.forEach((item) => {
        const active = item === btn;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });

      const visibleCards = [];

      cards.forEach((card) => {
        const match = selected === 'all' || card.dataset.category === selected;
        card.hidden = !match;
        if (match) visibleCards.push(card);
      });

      if (countEl) {
        const total = visibleCards.length;
        countEl.textContent =
          total === 1 ? 'Exibindo 1 produto' : `Exibindo ${total} produtos`;
      }

      if (typeof gsap !== 'undefined' && visibleCards.length) {
        gsap.fromTo(
          visibleCards,
          { y: 14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.38,
            stagger: 0.04,
            ease: 'power2.out',
            clearProps: 'transform,opacity'
          }
        );
      }
    });
  });
}

function initFaqAccordion() {
  const triggers = document.querySelectorAll('.faq-item__trigger');
  if (!triggers.length) return;

  triggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.faq-item');
      if (!item) return;

      const isOpen = item.classList.toggle('is-open');
      trigger.setAttribute('aria-expanded', String(isOpen));
    });
  });
}

function initShopShowcase() {
  const showcase = document.getElementById('shop-showcase');
  if (!showcase || typeof gsap === 'undefined') return;

  if (typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }

  const mm = gsap.matchMedia();

  mm.add(
    {
      isDesktop: '(min-width: 769px)',
      isMobile: '(max-width: 768px)',
      reduceMotion: '(prefers-reduced-motion: reduce)'
    },
    (context) => {
      const { isDesktop, reduceMotion } = context.conditions;
      const items = Array.from(showcase.querySelectorAll('.shop-showcase__item'));
      if (!items.length) return;

      if (reduceMotion) {
        gsap.set(items, { opacity: 1, clearProps: 'transform' });
        return;
      }

      const spreadX = isDesktop ? 75 : 38;
      const spreadY = isDesktop ? 52 : 28;

      // Direção de entrada individual para cada peça formar a composição
      const entryVectors = {
        'shop-showcase__item--bike': { x: 0, y: spreadY, rotation: 0, scale: 0.9, delay: 0 },
        'shop-showcase__item--farol': { x: -spreadX, y: -spreadY, rotation: -14, scale: 0.84, delay: 0.12 },
        'shop-showcase__item--capacete': { x: spreadX, y: -spreadY, rotation: 14, scale: 0.84, delay: 0.2 },
        'shop-showcase__item--bomba': { x: -spreadX * 1.1, y: spreadY, rotation: -12, scale: 0.84, delay: 0.28 },
        'shop-showcase__item--garrafa': { x: spreadX * 1.1, y: spreadY, rotation: 12, scale: 0.84, delay: 0.36 }
      };

      const startFloating = (el) => {
        const floatY = parseFloat(el.dataset.floatY || '-10');
        const floatRot = parseFloat(el.dataset.floatRot || '1.5');
        const floatDur = parseFloat(el.dataset.floatDur || '2.8');

        gsap.to(el, {
          y: floatY,
          rotation: floatRot,
          duration: floatDur,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut'
        });
      };

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: showcase,
          start: 'top 84%',
          once: true
        }
      });

      items.forEach((item) => {
        const key = Object.keys(entryVectors).find((cls) => item.classList.contains(cls));
        const fromVars = entryVectors[key] || { x: 0, y: 35, rotation: 0, scale: 0.9, delay: 0 };

        gsap.set(item, {
          opacity: 0,
          x: fromVars.x,
          y: fromVars.y,
          rotation: fromVars.rotation,
          scale: fromVars.scale
        });

        tl.to(
          item,
          {
            opacity: 1,
            x: 0,
            y: 0,
            rotation: 0,
            scale: 1,
            duration: 0.85,
            ease: 'power3.out',
            onComplete: () => startFloating(item)
          },
          fromVars.delay
        );
      });
    }
  );
}