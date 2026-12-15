'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const siteHeader = document.getElementById('site_header');
  const menuTrigger = document.getElementById('menu_trigger');
  const primaryNav = document.querySelector('.primary_nav');
  const categoryTabs = document.querySelectorAll('.category_tab');
  const trendingItems = document.querySelectorAll('.trending_product_item');
  const finderTabs = document.querySelectorAll('.finder_tab');
  const periodBtns = document.querySelectorAll('.period_btn');
  const quickSearchForm = document.getElementById('quick_search_form');
  const productFilterForm = document.getElementById('product_filter_form');
  const topBtn = document.getElementById('top_btn');
  const statusToast = document.getElementById('status_toast');

  let toastTimer = null;

  function showStatusToast(message) {
    if (!statusToast) return;
    statusToast.textContent = message;
    statusToast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      statusToast.hidden = true;
    }, 3000);
  }

  function handleHeaderScroll() {
    if (!siteHeader) return;
    siteHeader.classList.toggle('is_scrolled', window.scrollY > 24);
  }

  function handleMenuToggle() {
    if (!primaryNav || !menuTrigger) return;
    const isOpen = primaryNav.classList.toggle('is_open');
    menuTrigger.setAttribute('aria-expanded', String(isOpen));
  }

  function handleCategoryChange(event) {
    const clickedTab = event.currentTarget;
    const selectedCategory = clickedTab.dataset.category;

    categoryTabs.forEach((tab) => {
      const isSelected = tab === clickedTab;
      tab.classList.toggle('is_active', isSelected);
      tab.setAttribute('aria-selected', String(isSelected));
    });

    trendingItems.forEach((item) => {
      const matches = selectedCategory === 'all' || item.dataset.category === selectedCategory;
      item.classList.toggle('is_hidden', !matches);
    });
  }

  function handleProductTabChange(event) {
    const clickedTab = event.currentTarget;
    finderTabs.forEach((tab) => {
      const isSelected = tab === clickedTab;
      tab.classList.toggle('is_active', isSelected);
      tab.setAttribute('aria-selected', String(isSelected));
    });
  }

  function handlePeriodChange(event) {
    const clickedBtn = event.currentTarget;
    periodBtns.forEach((btn) => {
      btn.classList.toggle('is_active', btn === clickedBtn);
    });
  }

  function handleQuickSearchSubmit(event) {
    event.preventDefault();
    const formData = new FormData(quickSearchForm);
    const type = String(formData.get('product_type') || '').trim() || '전체';
    const goal = String(formData.get('financial_goal') || '').trim() || '전체';
    const target = String(formData.get('eligibility') || '').trim() || '전체';
    showStatusToast(`빠른 검색 조건 적용: 유형(${type}) · 목적(${goal}) · 대상(${target})`);
  }

  function handleProductFilterSubmit(event) {
    event.preventDefault();
    const activeTab = document.querySelector('.finder_tab.is_active');
    const activePeriod = document.querySelector('.period_btn.is_active');
    const tabName = activeTab ? activeTab.dataset.type : '정기예금';
    const periodName = activePeriod ? activePeriod.dataset.period : '1개월';
    showStatusToast(`${tabName} (${periodName}) 조건으로 상품을 조회했습니다.`);
  }

  function handleScrollTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  window.addEventListener('scroll', handleHeaderScroll, { passive: true });
  handleHeaderScroll();

  if (menuTrigger) {
    menuTrigger.addEventListener('click', handleMenuToggle);
  }

  categoryTabs.forEach((tab) => tab.addEventListener('click', handleCategoryChange));
  finderTabs.forEach((tab) => tab.addEventListener('click', handleProductTabChange));
  periodBtns.forEach((btn) => btn.addEventListener('click', handlePeriodChange));

  if (quickSearchForm) {
    quickSearchForm.addEventListener('submit', handleQuickSearchSubmit);
  }
  if (productFilterForm) {
    productFilterForm.addEventListener('submit', handleProductFilterSubmit);
  }
  if (topBtn) {
    topBtn.addEventListener('click', handleScrollTop);
  }

  /* ========================================================================
     은행에서 추천하는 상품: 마우스 포인터 밀어내기(탄성 복귀) + 방사형 빛 조각 입자
     ======================================================================== */
  const recommendedSection = document.getElementById('recommended_products_section');
  const recommendedStage = document.getElementById('recommended_stage');
  const floatingCards = document.querySelectorAll('#recommended_stage .floating_card');
  const particleCanvas = document.getElementById('recommended_3d_particles');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (recommendedSection && recommendedStage && floatingCards.length > 0 && !prefersReducedMotion) {
    const cardStates = Array.from(floatingCards).map((el) => ({
      el,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0
    }));

    let lastPointerX = null;
    let lastPointerY = null;

    function handleCardPush(event) {
      const px = event.clientX;
      const py = event.clientY;
      const pvx = lastPointerX === null ? 0 : Math.max(-45, Math.min(45, px - lastPointerX));
      const pvy = lastPointerY === null ? 0 : Math.max(-45, Math.min(45, py - lastPointerY));
      lastPointerX = px;
      lastPointerY = py;

      const pushRadius = 230;

      cardStates.forEach((state) => {
        const rect = state.el.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        const dx = cx - px;
        const dy = cy - py;
        const dist = Math.hypot(dx, dy);

        if (dist < pushRadius && dist > 0.001) {
          const falloff = 1 - dist / pushRadius;
          const repel = falloff * falloff * 0.55;
          state.vx += (dx / dist) * repel + pvx * 0.03 * falloff;
          state.vy += (dy / dist) * repel + pvy * 0.03 * falloff;

          const speed = Math.hypot(state.vx, state.vy);
          if (speed > 4.5) {
            state.vx = (state.vx / speed) * 4.5;
            state.vy = (state.vy / speed) * 4.5;
          }
        }
      });
    }

    function handlePointerLeaveSection() {
      lastPointerX = null;
      lastPointerY = null;
    }

    recommendedSection.addEventListener('pointermove', handleCardPush, { passive: true });
    recommendedSection.addEventListener('pointerleave', handlePointerLeaveSection);

    function animatePushedCards() {
      const spring = 0.0018;
      const damping = 0.955;
      const maxOffset = 220;

      cardStates.forEach((state) => {
        state.vx = (state.vx - state.x * spring) * damping;
        state.vy = (state.vy - state.y * spring) * damping;
        state.x += state.vx;
        state.y += state.vy;

        if (state.x > maxOffset) state.x = maxOffset;
        if (state.x < -maxOffset) state.x = -maxOffset;
        if (state.y > maxOffset) state.y = maxOffset;
        if (state.y < -maxOffset) state.y = -maxOffset;

        if (Math.abs(state.x) < 0.05 && Math.abs(state.vx) < 0.05) {
          state.x = 0;
          state.vx = 0;
        }
        if (Math.abs(state.y) < 0.05 && Math.abs(state.vy) < 0.05) {
          state.y = 0;
          state.vy = 0;
        }

        const tiltX = (-state.y * 0.08).toFixed(2);
        const tiltY = (state.x * 0.08).toFixed(2);
        state.el.style.transform = `translate3d(${state.x.toFixed(1)}px, ${state.y.toFixed(1)}px, var(--base-z)) rotateZ(var(--base-rot)) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
      });

      window.requestAnimationFrame(animatePushedCards);
    }

    window.requestAnimationFrame(animatePushedCards);
  }

  if (particleCanvas && !prefersReducedMotion) {
    const ctx = particleCanvas.getContext('2d');
    let width = 0;
    let height = 0;
    const shardCount = 90;
    const palette = [
      'rgba(182, 165, 255, 0.42)',
      'rgba(145, 206, 255, 0.38)',
      'rgba(222, 168, 255, 0.36)',
      'rgba(255, 255, 255, 0.65)',
      'rgba(120, 170, 255, 0.32)'
    ];

    function resizeParticleCanvas() {
      const rect = particleCanvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      particleCanvas.width = Math.floor(width * dpr);
      particleCanvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function createShard(initialSpread) {
      const angle = Math.random() * Math.PI * 2;
      const dist = initialSpread ? Math.random() * Math.max(width, height) * 0.55 : 20 + Math.random() * 90;
      return {
        angle,
        dist,
        speed: 0.35 + Math.random() * 0.9,
        size: 3 + Math.random() * 14,
        spin: Math.random() * Math.PI * 2,
        spinSpeed: (Math.random() - 0.5) * 0.02,
        color: palette[Math.floor(Math.random() * palette.length)],
        isDot: Math.random() < 0.35
      };
    }

    resizeParticleCanvas();
    const shards = Array.from({ length: shardCount }, () => createShard(true));
    window.addEventListener('resize', resizeParticleCanvas);

    function renderParticles() {
      ctx.clearRect(0, 0, width, height);
      const cx = width * 0.5;
      const cy = height * 0.5;
      const maxDist = Math.hypot(cx, cy) + 80;

      for (let i = 0; i < shards.length; i += 1) {
        const s = shards[i];
        s.dist += s.speed * (0.4 + s.dist / maxDist * 1.4);
        s.spin += s.spinSpeed;

        if (s.dist > maxDist) {
          shards[i] = createShard(false);
          continue;
        }

        const progress = s.dist / maxDist;
        const x = cx + Math.cos(s.angle) * s.dist;
        const y = cy + Math.sin(s.angle) * s.dist;
        const scale = 0.35 + progress * 1.35;
        const alpha = Math.sin(progress * Math.PI);

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(s.spin);
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        ctx.fillStyle = s.color;

        if (s.isDot) {
          ctx.beginPath();
          ctx.arc(0, 0, s.size * 0.22 * scale, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const r = s.size * scale;
          ctx.beginPath();
          ctx.moveTo(0, -r);
          ctx.lineTo(r * 0.78, r * 0.55);
          ctx.lineTo(-r * 0.65, r * 0.72);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      window.requestAnimationFrame(renderParticles);
    }

    window.requestAnimationFrame(renderParticles);
  }
});
