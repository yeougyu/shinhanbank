'use strict';

document.addEventListener('DOMContentLoaded', () => {
  /* ========================================================================
     0. 인트로 로딩 화면 (0% -> 100% 드로잉 로딩 후 시작 버튼 표시)
     ======================================================================== */
  const introPreloader = document.getElementById('intro_preloader');
  const introProgressBar = document.getElementById('intro_progress_bar');
  const introProgressText = document.getElementById('intro_progress_text');
  const introEnterBtn = document.getElementById('intro_enter_btn');

  if (introPreloader) {
    const startTime = performance.now();
    const loadDuration = 1450;

    window.requestAnimationFrame(() => {
      introPreloader.classList.add('is_loading');
    });

    function stepIntroProgress(now) {
      const progress = Math.min(1, (now - startTime) / loadDuration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const percent = Math.round(eased * 100);

      if (introProgressBar) introProgressBar.style.width = `${percent}%`;
      if (introProgressText) introProgressText.textContent = `${percent}%`;

      if (progress < 1) {
        window.requestAnimationFrame(stepIntroProgress);
      } else {
        introPreloader.classList.add('is_ready');
      }
    }

    window.requestAnimationFrame(stepIntroProgress);

    function dismissIntro() {
      if (introPreloader.classList.contains('is_closing')) return;
      const heroVideo = document.getElementById('hero_bg_video');
      const introLogoStage = introPreloader.querySelector('.intro_logo_stage');
      const introLogoImg = introPreloader.querySelector('.intro_logo_img');
      const headerLogoImg = document.querySelector('#site_header .brand_logo img');

      if (heroVideo) {
        try {
          heroVideo.play().catch(() => {});
        } catch (e) {
          // 자동재생 정책 예외 무시
        }
      }

      // 헤더 로고 실제 렌더링 영역(object-fit: contain 반영)으로 정확히 이동·축소
      if (introLogoStage && introLogoImg && headerLogoImg) {
        document.body.classList.remove('is_intro_locked');
        void introLogoStage.offsetWidth;

        const fromRect = introLogoImg.getBoundingClientRect();
        const toBox = headerLogoImg.getBoundingClientRect();
        const natW = headerLogoImg.naturalWidth || fromRect.width;
        const natH = headerLogoImg.naturalHeight || fromRect.height;
        const natRatio = natW / natH;

        let targetW = toBox.width;
        let targetH = toBox.height;
        if (targetW / targetH > natRatio) {
          targetW = targetH * natRatio;
        } else {
          targetH = targetW / natRatio;
        }

        const fromCX = fromRect.left + fromRect.width * 0.5;
        const fromCY = fromRect.top + fromRect.height * 0.5;
        const toCX = toBox.left + toBox.width * 0.5;
        const toCY = toBox.top + toBox.height * 0.5;

        const dx = toCX - fromCX;
        const dy = toCY - fromCY;
        const scale = fromRect.width > 0 ? targetW / fromRect.width : 0.23;

        headerLogoImg.classList.add('is_flying_target');
        introPreloader.classList.add('is_closing');

        window.requestAnimationFrame(() => {
          introLogoStage.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
        });

        setTimeout(() => {
          headerLogoImg.classList.remove('is_flying_target');
          introLogoStage.classList.add('is_docked');
        }, 1140);
      } else {
        document.body.classList.remove('is_intro_locked');
        introPreloader.classList.add('is_closing');
      }

      setTimeout(() => {
        introPreloader.remove();
      }, 1900);
    }

    if (introEnterBtn) {
      introEnterBtn.addEventListener('click', dismissIntro);
    }

    window.addEventListener('keydown', (event) => {
      if (introPreloader.classList.contains('is_ready') && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
        dismissIntro();
      }
    });
  }

  const siteHeader = document.getElementById('site_header');
  const menuTrigger = document.getElementById('menu_trigger');
  const primaryNav = document.querySelector('.primary_nav');
  const primaryNavLinks = document.querySelectorAll('.primary_nav_link[data-menu]');
  const gnbDropdown = document.getElementById('gnb_dropdown');
  const gnbPanels = document.querySelectorAll('.gnb_dropdown_panel[data-panel]');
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

  let lastScrollY = window.scrollY;

  function handleHeaderScroll() {
    if (!siteHeader) return;
    const currentScrollY = window.scrollY;
    const isMenuOpen = primaryNav && primaryNav.classList.contains('is_open');
    const isDropdownOpen = siteHeader.classList.contains('is_dropdown_open');

    siteHeader.classList.toggle('is_scrolled', currentScrollY > 24);

    if (currentScrollY <= 80 || isMenuOpen || isDropdownOpen) {
      siteHeader.classList.remove('is_hidden');
    } else if (currentScrollY > lastScrollY + 4) {
      siteHeader.classList.add('is_hidden');
    } else if (currentScrollY < lastScrollY - 4) {
      siteHeader.classList.remove('is_hidden');
    }

    lastScrollY = currentScrollY;
  }

  function openGnbDropdown(link) {
    if (!siteHeader || !gnbDropdown || window.innerWidth <= 1180) return;
    const menuKey = link.dataset.menu;
    let activePanel = null;

    primaryNavLinks.forEach((item) => {
      item.classList.toggle('is_active', item === link);
    });

    gnbPanels.forEach((panel) => {
      const isMatch = panel.dataset.panel === menuKey;
      panel.classList.toggle('is_active', isMatch);
      if (isMatch) activePanel = panel;
    });

    if (activePanel) {
      const isTall = activePanel.classList.contains('gnb_dropdown_panel_tall');
      gnbDropdown.classList.toggle('is_tall', isTall);

      const linkRect = link.getBoundingClientRect();
      const panelWidth = activePanel.offsetWidth || (isTall ? 420 : 180);
      const maxLeft = Math.max(24, window.innerWidth - panelWidth - 24);
      const targetLeft = Math.max(24, Math.min(linkRect.left, maxLeft));
      activePanel.style.left = `${Math.round(targetLeft)}px`;

      siteHeader.classList.add('is_dropdown_open');
      siteHeader.classList.remove('is_hidden');
      gnbDropdown.setAttribute('aria-hidden', 'false');
    }
  }

  function closeGnbDropdown() {
    if (!siteHeader || !gnbDropdown) return;
    siteHeader.classList.remove('is_dropdown_open');
    gnbDropdown.classList.remove('is_tall');
    gnbDropdown.setAttribute('aria-hidden', 'true');
    primaryNavLinks.forEach((item) => item.classList.remove('is_active'));
    gnbPanels.forEach((panel) => panel.classList.remove('is_active'));
  }

  primaryNavLinks.forEach((link) => {
    link.addEventListener('mouseenter', () => openGnbDropdown(link));
    link.addEventListener('focus', () => openGnbDropdown(link));
    link.addEventListener('click', (event) => {
      event.preventDefault();
      openGnbDropdown(link);
    });
  });

  if (siteHeader) {
    siteHeader.addEventListener('mouseleave', closeGnbDropdown);
  }

  if (gnbDropdown) {
    gnbDropdown.querySelectorAll('a').forEach((subLink) => {
      subLink.addEventListener('click', (event) => {
        event.preventDefault();
        const label = subLink.textContent.trim();
        const targetHref = subLink.getAttribute('href');
        closeGnbDropdown();
        showStatusToast(`${label} 페이지 링크 (${targetHref})`);
      });
    });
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

    // 저축금액 숫자만 입력 및 천 단위 콤마 자동 포맷
    const savingsAmountInput = document.getElementById('savings_amount');
    if (savingsAmountInput) {
      savingsAmountInput.addEventListener('input', () => {
        const digitsOnly = savingsAmountInput.value.replace(/[^0-9]/g, '');
        savingsAmountInput.value = digitsOnly ? Number(digitsOnly).toLocaleString('ko-KR') : '';
      });
    }

    // 체크형 상품 조회: '전체' 체크박스 ↔ 개별 항목 양방향 연동
    const checkboxGroups = productFilterForm.querySelectorAll('.checkbox_group');
    checkboxGroups.forEach((group) => {
      const allBox = group.querySelector('input[type="checkbox"][value="전체"]');
      if (!allBox) return;
      const itemBoxes = Array.from(group.querySelectorAll('input[type="checkbox"]')).filter((box) => box !== allBox);

      if (allBox.checked) {
        itemBoxes.forEach((box) => {
          box.checked = true;
        });
      }

      allBox.addEventListener('change', () => {
        itemBoxes.forEach((box) => {
          box.checked = allBox.checked;
        });
      });

      itemBoxes.forEach((box) => {
        box.addEventListener('change', () => {
          allBox.checked = itemBoxes.every((item) => item.checked);
        });
      });
    });
  }
  if (topBtn) {
    topBtn.addEventListener('click', handleScrollTop);
  }

  /* ========================================================================
     히어로 동영상 -> 두 번째 섹션 '포용 금융' 3번째 이미지 스크롤 모핑 안착
     ======================================================================== */
  const heroSectionEl = document.getElementById('hero_section');
  const heroPanelEl = document.getElementById('hero_panel');
  const heroMorphLayer = document.getElementById('hero_morph_layer');
  const heroCopyWrap = document.getElementById('hero_copy_wrap');
  const communitySectionEl = document.getElementById('community_initiatives_section');
  const inclusiveTargetBox = document.getElementById('inclusive_target_box');
  const prefersReducedMotionGlobal = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (heroSectionEl && heroPanelEl && heroMorphLayer && inclusiveTargetBox && !prefersReducedMotionGlobal) {
    let morphRafId = 0;
    let lastFrameTs = 0;
    let targetP = 0;
    let currentP = 0;

    if (communitySectionEl) {
      communitySectionEl.classList.add('is_morph_ready');
    }

    function easeInOutSine(t) {
      return -(Math.cos(Math.PI * t) - 1) / 2;
    }

    function easeInOutQuad(t) {
      return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    }

    function computeTargetProgress() {
      const heroHeight = heroSectionEl.offsetHeight || window.innerHeight;
      const morphEnd = heroHeight * 1.04;
      return Math.max(0, Math.min(1, window.scrollY / morphEnd));
    }

    function renderHeroVideoMorph(p) {
      if (window.innerWidth <= 1180) {
        heroMorphLayer.classList.remove('is_morphing', 'is_docked');
        heroMorphLayer.style.transform = '';
        heroMorphLayer.style.width = '';
        heroMorphLayer.style.height = '';
        heroMorphLayer.style.opacity = '';
        inclusiveTargetBox.classList.remove('is_morph_hidden');
        if (communitySectionEl) {
          communitySectionEl.classList.add('is_cards_revealed');
        }
        if (heroCopyWrap) {
          heroCopyWrap.style.opacity = '';
          heroCopyWrap.style.transform = '';
        }
        return;
      }

      // 히어로 카피는 스크롤 초반(0~42%)에 서서히 위로 페이드 아웃
      if (heroCopyWrap) {
        const copyProgress = Math.min(1, p / 0.42);
        const copyAlpha = 1 - easeInOutQuad(copyProgress);
        const copyShiftY = -copyProgress * 42;
        heroCopyWrap.style.opacity = copyAlpha.toFixed(3);
        heroCopyWrap.style.transform = `translate3d(0, ${copyShiftY.toFixed(1)}px, 0)`;
      }

      // 동영상이 1열 포용 금융 이미지 자리에 완전히 안착한 뒤(97% 이상)
      // 1열 글씨·해시태그가 먼저 올라오고, 이어서 2열 → 3열 카드가 순차 등장
      if (communitySectionEl) {
        if (p >= 0.97) {
          communitySectionEl.classList.add('is_cards_revealed');
        } else if (p < 0.25) {
          communitySectionEl.classList.remove('is_cards_revealed');
        }
      }

      if (p <= 0.002) {
        heroMorphLayer.classList.remove('is_morphing', 'is_docked');
        heroMorphLayer.style.transform = '';
        heroMorphLayer.style.width = '';
        heroMorphLayer.style.height = '';
        heroMorphLayer.style.opacity = '';
        heroMorphLayer.style.boxShadow = '';
        inclusiveTargetBox.classList.add('is_morph_hidden');
        return;
      }

      if (p >= 0.992) {
        heroMorphLayer.classList.remove('is_morphing');
        heroMorphLayer.classList.add('is_docked');
        heroMorphLayer.style.transform = '';
        heroMorphLayer.style.width = '';
        heroMorphLayer.style.height = '';
        heroMorphLayer.style.opacity = '0';
        heroMorphLayer.style.boxShadow = '';
        inclusiveTargetBox.classList.remove('is_morph_hidden');
        return;
      }

      const heroRect = heroPanelEl.getBoundingClientRect();
      const targetRect = inclusiveTargetBox.getBoundingClientRect();
      const heroHeight = heroSectionEl.offsetHeight || window.innerHeight;
      const morphEnd = heroHeight * 1.04;
      const heroTopDoc = heroRect.top + window.scrollY;
      const startTop = heroTopDoc - p * morphEnd;
      const eased = easeInOutSine(p);

      const curLeft = heroRect.left + (targetRect.left - heroRect.left) * eased;
      const curTop = startTop + (targetRect.top - startTop) * eased;
      const curW = heroRect.width + (targetRect.width - heroRect.width) * eased;
      const curH = heroRect.height + (targetRect.height - heroRect.height) * eased;

      // 안착에 가까워질수록 그림자를 서서히 줄여 자연스럽게 스며들도록 처리
      const shadowAlpha = Math.max(0, 0.14 * (1 - Math.pow(p, 2)));

      heroMorphLayer.classList.remove('is_docked');
      heroMorphLayer.classList.add('is_morphing');
      heroMorphLayer.style.transform = `translate3d(${curLeft.toFixed(1)}px, ${curTop.toFixed(1)}px, 0)`;
      heroMorphLayer.style.width = `${curW.toFixed(1)}px`;
      heroMorphLayer.style.height = `${curH.toFixed(1)}px`;
      heroMorphLayer.style.opacity = '1';
      heroMorphLayer.style.boxShadow = `0 22px 48px rgba(17, 36, 92, ${shadowAlpha.toFixed(3)})`;

      // 완전히 안착하기 전까지는 원본 이미지를 숨겨 이중 겹침을 방지
      inclusiveTargetBox.classList.add('is_morph_hidden');
    }

    function stepHeroMorph(ts) {
      morphRafId = 0;
      const dt = lastFrameTs ? Math.min(0.05, (ts - lastFrameTs) / 1000) : 1 / 60;
      lastFrameTs = ts;

      targetP = computeTargetProgress();
      // 프레임률 독립적 감쇠 보간 (느긋하고 부드럽게 따라오는 관성)
      const smoothFactor = 1 - Math.exp(-3.4 * dt);
      currentP += (targetP - currentP) * smoothFactor;

      const diff = Math.abs(targetP - currentP);
      if (diff < 0.0005) {
        currentP = targetP;
      }

      renderHeroVideoMorph(currentP);

      // 모핑 중이거나 목표치에 도달하지 않았으면 계속 부드럽게 보간
      if (diff >= 0.0005) {
        morphRafId = window.requestAnimationFrame(stepHeroMorph);
      } else {
        lastFrameTs = 0;
      }
    }

    function scheduleHeroMorph() {
      targetP = computeTargetProgress();
      if (!morphRafId) {
        lastFrameTs = 0;
        morphRafId = window.requestAnimationFrame(stepHeroMorph);
      }
    }

    // 초기 로드 시 현재 스크롤 위치에 맞춰 즉시 동기화
    currentP = computeTargetProgress();
    targetP = currentP;
    renderHeroVideoMorph(currentP);

    window.addEventListener('scroll', scheduleHeroMorph, { passive: true });
    window.addEventListener('resize', scheduleHeroMorph, { passive: true });
  }

  /* ========================================================================
     은행에서 추천하는 상품: 60fps 최적화 포인터 밀어내기 + 방사형 입자
     ======================================================================== */
  const recommendedSection = document.getElementById('recommended_products_section');
  const recommendedStage = document.getElementById('recommended_stage');
  const floatingCards = document.querySelectorAll('#recommended_stage .floating_card');
  const particleCanvas = document.getElementById('recommended_3d_particles');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let isSectionVisible = false;
  let hasEntered = false;
  let enterStartTime = 0;
  let entranceComplete = false;

  if (recommendedSection && 'IntersectionObserver' in window) {
    const visObserver = new IntersectionObserver(
      (entries) => {
        isSectionVisible = entries[0].isIntersecting;
      },
      { rootMargin: '120px' }
    );
    visObserver.observe(recommendedSection);

    const revealObserver = new IntersectionObserver(
      (entries) => {
        if (!hasEntered && entries[0].isIntersecting) {
          hasEntered = true;
          enterStartTime = performance.now();
          recommendedSection.classList.add('is_revealed');
          revealObserver.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    revealObserver.observe(recommendedSection);
  } else if (recommendedSection) {
    isSectionVisible = true;
    hasEntered = true;
    entranceComplete = true;
    recommendedSection.classList.add('is_revealed');
  }

  if (recommendedSection && recommendedStage && floatingCards.length > 0 && !prefersReducedMotion) {
    const STAGE_CX = 960;
    const STAGE_CY = 540;
    const ORBIT_ASPECT = 1.92;
    const ORBIT_SPEED = 0.0018;
    const ENTER_DURATION = 580;

    // 1~2장씩 아래에서 위로 뿅뿅뿅 올라오는 순차 등장 타이밍(ms)
    const enterDelayMap = {
      floating_card_01: 240,
      floating_card_03: 290,
      floating_card_02: 500,
      floating_card_07: 680,
      floating_card_06: 730,
      floating_card_04: 920,
      floating_card_08: 970,
      floating_card_05: 1160
    };
    const TOTAL_ENTER_MS = 1160 + ENTER_DURATION;

    function easeOutBack(t) {
      const c1 = 1.55;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    }

    const cardStates = Array.from(floatingCards).map((el) => {
      const matchedClass = Object.keys(enterDelayMap).find((cls) => el.classList.contains(cls));
      return {
        el,
        enterDelay: matchedClass ? enterDelayMap[matchedClass] : 400,
        baseX: 0,
        baseY: 0,
        relX: 0,
        relY: 0,
        orbitR: 0,
        startAngle: 0,
        orbitDeltaX: 0,
        orbitDeltaY: 0,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0
      };
    });

    function cacheCardBaseCenters() {
      cardStates.forEach((state) => {
        state.baseX = state.el.offsetLeft + state.el.offsetWidth * 0.5;
        state.baseY = state.el.offsetTop + state.el.offsetHeight * 0.5;
        state.relX = state.baseX - STAGE_CX;
        state.relY = state.baseY - STAGE_CY;
        const nx = state.relX / ORBIT_ASPECT;
        const ny = state.relY;
        state.orbitR = Math.hypot(nx, ny);
        state.startAngle = Math.atan2(ny, nx);
      });
    }

    cacheCardBaseCenters();
    window.addEventListener('resize', cacheCardBaseCenters, { passive: true });

    let orbitAngle = 0;
    let orbitRamp = 0;
    let lastPointerX = null;
    let lastPointerY = null;

    function handleCardPush(event) {
      if (!isSectionVisible || !entranceComplete) return;
      const stageRect = recommendedStage.getBoundingClientRect();
      const px = event.clientX - stageRect.left;
      const py = event.clientY - stageRect.top;
      const pvx = lastPointerX === null ? 0 : Math.max(-45, Math.min(45, px - lastPointerX));
      const pvy = lastPointerY === null ? 0 : Math.max(-45, Math.min(45, py - lastPointerY));
      lastPointerX = px;
      lastPointerY = py;

      const pushRadius = 230;

      for (let i = 0; i < cardStates.length; i += 1) {
        const state = cardStates[i];
        const cx = state.baseX + state.orbitDeltaX + state.x;
        const cy = state.baseY + state.orbitDeltaY + state.y;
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
      }
    }

    function handlePointerLeaveSection() {
      lastPointerX = null;
      lastPointerY = null;
    }

    recommendedSection.addEventListener('pointermove', handleCardPush, { passive: true });
    recommendedSection.addEventListener('pointerleave', handlePointerLeaveSection);

    function animatePushedCards(now) {
      if (isSectionVisible && hasEntered) {
        const elapsed = now - enterStartTime;

        if (!entranceComplete) {
          for (let i = 0; i < cardStates.length; i += 1) {
            const state = cardStates[i];
            const rawT = (elapsed - state.enterDelay) / ENTER_DURATION;
            if (rawT <= 0) {
              state.el.style.opacity = '0';
              state.el.style.transform = `translate3d(0px, 140px, var(--base-z)) rotateZ(var(--base-rot)) scale(0.8)`;
            } else if (rawT < 1) {
              const eased = easeOutBack(rawT);
              const popY = (1 - eased) * 140;
              const popScale = 0.8 + eased * 0.2;
              const popOpacity = Math.min(1, rawT * 2.2);
              state.el.style.opacity = popOpacity.toFixed(3);
              state.el.style.transform = `translate3d(0px, ${popY.toFixed(1)}px, var(--base-z)) rotateZ(var(--base-rot)) scale(${popScale.toFixed(3)})`;
            } else {
              state.el.style.opacity = '1';
              state.el.style.transform = `translate3d(0px, 0px, var(--base-z)) rotateZ(var(--base-rot))`;
            }
          }

          if (elapsed >= TOTAL_ENTER_MS) {
            entranceComplete = true;
            cardStates.forEach((state) => {
              state.el.style.opacity = '1';
            });
          }
        } else {
          // 등장 완료 후 섹션 유지 시: 공전 속도를 부드럽게 가속해 기존 공전 + 포인터 밀어내기 연계
          orbitRamp = Math.min(1, orbitRamp + 0.025);
          orbitAngle += ORBIT_SPEED * orbitRamp;

          const spring = 0.0018;
          const damping = 0.955;
          const maxOffset = 220;

          for (let i = 0; i < cardStates.length; i += 1) {
            const state = cardStates[i];

            const curAngle = state.startAngle + orbitAngle;
            const orbitX = Math.cos(curAngle) * state.orbitR * ORBIT_ASPECT;
            const orbitY = Math.sin(curAngle) * state.orbitR;
            state.orbitDeltaX = orbitX - state.relX;
            state.orbitDeltaY = orbitY - state.relY;

            if (state.x !== 0 || state.y !== 0 || state.vx !== 0 || state.vy !== 0) {
              state.vx = (state.vx - state.x * spring) * damping;
              state.vy = (state.vy - state.y * spring) * damping;
              state.x += state.vx;
              state.y += state.vy;

              if (state.x > maxOffset) state.x = maxOffset;
              if (state.x < -maxOffset) state.x = -maxOffset;
              if (state.y > maxOffset) state.y = maxOffset;
              if (state.y < -maxOffset) state.y = -maxOffset;

              if (Math.abs(state.x) < 0.05 && Math.abs(state.vx) < 0.05 && Math.abs(state.y) < 0.05 && Math.abs(state.vy) < 0.05) {
                state.x = 0;
                state.y = 0;
                state.vx = 0;
                state.vy = 0;
              }
            }

            const totalX = (state.orbitDeltaX + state.x).toFixed(1);
            const totalY = (state.orbitDeltaY + state.y).toFixed(1);
            const tiltX = (-state.y * 0.08).toFixed(2);
            const tiltY = (state.x * 0.08).toFixed(2);
            state.el.style.transform = `translate3d(${totalX}px, ${totalY}px, var(--base-z)) rotateZ(var(--base-rot)) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
          }
        }
      }

      window.requestAnimationFrame(animatePushedCards);
    }

    window.requestAnimationFrame(animatePushedCards);
  }

  if (particleCanvas && !prefersReducedMotion) {
    const ctx = particleCanvas.getContext('2d', { alpha: true });
    let width = 0;
    let height = 0;
    const shardCount = 48;
    const palette = [
      'rgba(182, 165, 255, 0.42)',
      'rgba(145, 206, 255, 0.38)',
      'rgba(222, 168, 255, 0.36)',
      'rgba(255, 255, 255, 0.65)',
      'rgba(120, 170, 255, 0.32)'
    ];

    function resizeParticleCanvas() {
      const rect = particleCanvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      particleCanvas.width = Math.floor(width);
      particleCanvas.height = Math.floor(height);
    }

    function createShard(initialSpread) {
      const angle = Math.random() * Math.PI * 2;
      const dist = initialSpread ? Math.random() * Math.max(width, height) * 0.55 : 20 + Math.random() * 90;
      return {
        angle,
        dist,
        speed: 0.35 + Math.random() * 0.85,
        size: 3 + Math.random() * 13,
        spin: Math.random() * Math.PI * 2,
        spinSpeed: (Math.random() - 0.5) * 0.018,
        color: palette[Math.floor(Math.random() * palette.length)],
        isDot: Math.random() < 0.35
      };
    }

    resizeParticleCanvas();
    const shards = Array.from({ length: shardCount }, () => createShard(true));
    window.addEventListener('resize', resizeParticleCanvas, { passive: true });

    function renderParticles() {
      if (isSectionVisible) {
        ctx.clearRect(0, 0, width, height);
        const cx = width * 0.5;
        const cy = height * 0.5;
        const maxDist = Math.hypot(cx, cy) + 80;

        for (let i = 0; i < shards.length; i += 1) {
          const s = shards[i];
          s.dist += s.speed * (0.4 + (s.dist / maxDist) * 1.4);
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
      }

      window.requestAnimationFrame(renderParticles);
    }

    window.requestAnimationFrame(renderParticles);
  }
});
