'use strict';

// 새로고침 시 브라우저의 이전 스크롤 복원을 비활성화하고 항상 맨 첫 화면(최상단)에서 시작
if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}
window.scrollTo(0, 0);
window.addEventListener('beforeunload', () => {
  window.scrollTo(0, 0);
});

document.addEventListener('DOMContentLoaded', () => {
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  window.addEventListener('load', () => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  });

  /* ========================================================================
     0. 인트로 로딩 화면 (0% -> 100% 드로잉 로딩 후 시작 버튼 표시)
     ======================================================================== */
  const introPreloader = document.getElementById('intro_preloader');
  const introProgressBar = document.getElementById('intro_progress_bar');
  const introProgressText = document.getElementById('intro_progress_text');
  const introEnterBtn = document.getElementById('intro_enter_btn');

  if (introPreloader) {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    document.documentElement.classList.add('is_intro_locked');
    document.body.classList.add('is_intro_locked');
    window.scrollTo({ top: 0, behavior: 'instant' });

    const blockIntroScroll = (event) => {
      if (document.documentElement.classList.contains('is_intro_locked')) {
        event.preventDefault();
      }
    };
    introPreloader.addEventListener('wheel', blockIntroScroll, { passive: false });
    introPreloader.addEventListener('touchmove', blockIntroScroll, { passive: false });

    const heroCopyIntroEl = document.getElementById('hero_copy_wrap');
    if (heroCopyIntroEl) {
      heroCopyIntroEl.classList.add('is_hero_waiting');
    }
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

    // 인트로 화면이 닫히기 전에는 48.6MB 메인 영상을 정지(0프레임 유지)해 엘리베이터 문 열림 GPU 자원 100% 확보
    const initialHeroVideo = document.getElementById('hero_bg_video');
    if (initialHeroVideo && !initialHeroVideo.paused) {
      initialHeroVideo.pause();
    }

    function launchIntroArcSweep() {
      const arcCanvas = document.getElementById('intro_arc_canvas');
      if (!arcCanvas) return;
      const ctx = arcCanvas.getContext('2d');
      if (!ctx) return;

      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 800;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      arcCanvas.width = Math.round(vw * dpr);
      arcCanvas.height = Math.round(vh * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // 로고가 헤더 자리로 이동하는 동안 흰 배경을 100% 유지
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, vw, vh);

      const startTs = performance.now();
      const delayMs = 780;
      const sweepDuration = 1120;

      function easeInOutCubic(t) {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      }

      function drawArcFrame(now) {
        const elapsed = now - startTs;
        if (elapsed < delayMs) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, vw, vh);
          if (introPreloader.isConnected) {
            window.requestAnimationFrame(drawArcFrame);
          }
          return;
        }

        const t = Math.min(1, (elapsed - delayMs) / sweepDuration);
        const sweep = easeInOutCubic(t);
        const diag = vw + vh;
        const cut = -180 + sweep * (diag + 360);

        ctx.clearRect(0, 0, vw, vh);

        // 대각선 곡선 경계 오른쪽 아래만 흰 배경을 남기고 왼쪽 위부터 메인 화면 노출
        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(cut, 0);
        ctx.quadraticCurveTo(cut - vh * 0.26, vh * 0.5, cut - vh * 0.85, vh);
        ctx.lineTo(vw + 220, vh);
        ctx.lineTo(vw + 220, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // 경계선을 따라 흐르는 신한 블루·라벤더 빛의 궤도 아크
        const lineAlpha = t < 0.14 ? t / 0.14 : t > 0.82 ? Math.max(0, (1 - t) / 0.18) : 1;
        ctx.save();
        ctx.globalAlpha = lineAlpha;

        ctx.strokeStyle = 'rgba(165, 208, 255, 0.42)';
        ctx.lineWidth = 34;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cut, -40);
        ctx.quadraticCurveTo(cut - vh * 0.26, vh * 0.5, cut - vh * 0.85, vh + 40);
        ctx.stroke();

        const grad = ctx.createLinearGradient(cut, 0, cut - vh * 0.85, vh);
        grad.addColorStop(0, 'rgba(106, 92, 255, 0.9)');
        grad.addColorStop(0.5, 'rgba(0, 70, 255, 0.95)');
        grad.addColorStop(1, 'rgba(165, 208, 255, 0.9)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(cut, -40);
        ctx.quadraticCurveTo(cut - vh * 0.26, vh * 0.5, cut - vh * 0.85, vh + 40);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cut, -40);
        ctx.quadraticCurveTo(cut - vh * 0.26, vh * 0.5, cut - vh * 0.85, vh + 40);
        ctx.stroke();
        ctx.restore();

        if (t < 1 && introPreloader.isConnected) {
          window.requestAnimationFrame(drawArcFrame);
        } else {
          ctx.clearRect(0, 0, vw, vh);
        }
      }

      window.requestAnimationFrame(drawArcFrame);
    }

    function dismissIntro() {
      if (introPreloader.classList.contains('is_closing')) return;
      window.scrollTo({ top: 0, behavior: 'instant' });
      const heroVideo = document.getElementById('hero_bg_video');
      const portalVideo = document.getElementById('portal_dive_video');
      const introLogoStage = introPreloader.querySelector('.intro_logo_stage');
      const introLogoImg = introPreloader.querySelector('.intro_logo_img');
      const headerLogoImg = document.querySelector('#site_header .brand_logo img');

      if (heroVideo && !heroVideo.paused) {
        try {
          heroVideo.pause();
        } catch (e) {
          // 예외 무시
        }
      }

      // 클래스 변경·레이아웃 재계산(Reflow) 전에 좌표를 먼저 측정해 첫 프레임 끊김 방지
      if (introLogoStage && introLogoImg && headerLogoImg) {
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
        launchIntroArcSweep();

        window.requestAnimationFrame(() => {
          introLogoStage.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
        });

        setTimeout(() => {
          headerLogoImg.classList.remove('is_flying_target');
          introLogoStage.classList.add('is_docked');
        }, 1140);
      } else {
        introPreloader.classList.add('is_closing');
        launchIntroArcSweep();
      }

      // 로고 도킹 후 빛의 궤도 아크 스윕이 화면을 열어준 시점에 스크롤 잠금 해제 + 메인 영상 재생 시작
      setTimeout(() => {
        document.documentElement.classList.remove('is_intro_locked');
        document.body.classList.remove('is_intro_locked');
        window.scrollTo({ top: 0, behavior: 'instant' });
        if (heroVideo) {
          try {
            if (heroVideo.currentTime > 0.25) heroVideo.currentTime = 0;
            heroVideo.play().catch(() => {});
          } catch (e) {
            // 자동재생 정책 예외 무시
          }
        }
      }, 1520);

      setTimeout(() => {
        if (heroCopyIntroEl) {
          heroCopyIntroEl.classList.add('is_hero_revealed');
        }
        // 전환이 끝난 뒤 블랙홀 진입 영상(screen1.mp4) 선로딩 시작
        if (portalVideo && portalVideo.preload !== 'auto') {
          portalVideo.preload = 'auto';
        }
      }, 1620);

      setTimeout(() => {
        introPreloader.remove();
      }, 2150);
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

  // 히어로 영상이 화면 밖으로 벗어나면 자동 일시정지, 돌아오면 자동 재생 (포털 스크럽 상태와 충돌 방지)
  let heroVideoPausedByScrub = false;
  const heroSectionForVideo = document.getElementById('hero_section');
  const heroBgVideoEl = document.getElementById('hero_bg_video');
  if (heroSectionForVideo && heroBgVideoEl && 'IntersectionObserver' in window) {
    const heroVideoObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          const isIntroActive = Boolean(introPreloader && introPreloader.isConnected);
          if (!document.body.classList.contains('is_intro_locked') && !isIntroActive && !heroVideoPausedByScrub) {
            heroBgVideoEl.play().catch(() => {});
          }
        } else {
          heroBgVideoEl.pause();
        }
      },
      { rootMargin: '120px' }
    );
    heroVideoObserver.observe(heroSectionForVideo);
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

  const globalSearchOverlay = document.getElementById('global_search_overlay');
  let lastScrollY = window.scrollY;

  function updateMainDrawerPush(pushPx) {
    document.documentElement.style.setProperty('--header-drawer-push', `${Math.max(0, Math.round(pushPx || 0))}px`);
  }

  function handleHeaderScroll() {
    if (!siteHeader) return;
    const currentScrollY = window.scrollY;
    const isMenuOpen = primaryNav && primaryNav.classList.contains('is_open');
    const isDropdownOpen = siteHeader.classList.contains('is_dropdown_open');
    const isSearchOpen = globalSearchOverlay && globalSearchOverlay.classList.contains('is_open');

    siteHeader.classList.toggle('is_scrolled', currentScrollY > 24);

    if (currentScrollY <= 80 || isMenuOpen || isDropdownOpen || isSearchOpen) {
      siteHeader.classList.remove('is_hidden');
    } else if (currentScrollY > lastScrollY + 4) {
      siteHeader.classList.add('is_hidden');
      setLangDropdownOpen(false);
    } else if (currentScrollY < lastScrollY - 4) {
      siteHeader.classList.remove('is_hidden');
    }

    lastScrollY = currentScrollY;
  }

  function openGnbDropdown(link) {
    if (!siteHeader || !gnbDropdown || window.innerWidth <= 1180) return;
    // 검색 드로어·언어 드롭다운과 동일 GNB 그룹으로 상호 배타 전환
    if (typeof setGlobalSearchOpen === 'function') {
      setGlobalSearchOpen(false, true);
    }
    if (typeof setLangDropdownOpen === 'function') {
      setLangDropdownOpen(false);
    }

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
      updateMainDrawerPush(isTall ? 360 : 230);
    }
  }

  function closeGnbDropdown(keepPush) {
    if (!siteHeader || !gnbDropdown) return;
    siteHeader.classList.remove('is_dropdown_open');
    gnbDropdown.classList.remove('is_tall');
    gnbDropdown.setAttribute('aria-hidden', 'true');
    primaryNavLinks.forEach((item) => item.classList.remove('is_active'));
    gnbPanels.forEach((panel) => panel.classList.remove('is_active'));
    if (keepPush !== true && (!globalSearchOverlay || !globalSearchOverlay.classList.contains('is_open'))) {
      updateMainDrawerPush(0);
    }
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
    siteHeader.addEventListener('mouseleave', () => closeGnbDropdown(false));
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

  const allMenuOverlay = document.getElementById('all_menu_overlay');
  const allMenuCloseBtn = document.getElementById('all_menu_close');
  const allMenuSearchBtn = document.getElementById('all_menu_search_btn');
  const allMenuLoginBtn = document.getElementById('all_menu_login_btn');
  const allMenuLangBtns = allMenuOverlay ? Array.from(allMenuOverlay.querySelectorAll('.all_menu_lang_btn')) : [];

  function setAllMenuOpen(isOpen) {
    if (!allMenuOverlay || !menuTrigger) return;
    allMenuOverlay.classList.toggle('is_open', isOpen);
    allMenuOverlay.setAttribute('aria-hidden', String(!isOpen));
    menuTrigger.setAttribute('aria-expanded', String(isOpen));
    document.body.classList.toggle('is_all_menu_open', isOpen);

    if (isOpen) {
      closeGnbDropdown(false);
      setGlobalSearchOpen(false);
      setLangDropdownOpen(false);
      if (allMenuCloseBtn) {
        window.setTimeout(() => allMenuCloseBtn.focus(), 60);
      }
    }
  }

  function handleMenuToggle() {
    if (!allMenuOverlay) {
      if (!primaryNav || !menuTrigger) return;
      const isOpen = primaryNav.classList.toggle('is_open');
      menuTrigger.setAttribute('aria-expanded', String(isOpen));
      return;
    }
    const willOpen = !allMenuOverlay.classList.contains('is_open');
    setAllMenuOpen(willOpen);
  }

  if (allMenuCloseBtn) {
    allMenuCloseBtn.addEventListener('click', () => setAllMenuOpen(false));
  }

  if (allMenuSearchBtn) {
    allMenuSearchBtn.addEventListener('click', () => {
      setAllMenuOpen(false);
      setGlobalSearchOpen(true);
    });
  }

  const loginAuthOverlay = document.getElementById('login_auth_overlay');
  const loginAuthForm = document.getElementById('login_auth_form');
  const loginSelectedBadge = document.getElementById('login_selected_badge');
  const loginAgreeAll = document.getElementById('login_agree_all');
  const loginTermPreview = document.getElementById('login_term_preview');
  const loginManualBtn = document.getElementById('login_manual_btn');
  const headerLoginBtn = document.querySelector('#site_header .login_action');

  const LOGIN_TERMS_TEXT = {
    privacy: '<strong>[개인정보 수집·이용 동의]</strong> 간편인증 본인확인을 위해 이름, 생년월일, 휴대폰 번호를 수집·이용하며 인증 완료 후 관련 법령에 따라 안전하게 파기됩니다.',
    third: '<strong>[개인정보 제3자 제공 동의]</strong> 선택하신 민간인증서 발급 기관으로 본인확인 요청을 전송하기 위해 입력하신 정보를 암호화하여 제공합니다.',
    unique: '<strong>[고유식별정보 처리 안내]</strong> 전자금융거래법 및 본인확인 절차에 따라 암호화된 연계정보(CI) 확인 목적으로만 최소한으로 처리됩니다.'
  };

  let activeCertName = '신한인증서';

  function setLoginModalOpen(isOpen) {
    if (!loginAuthOverlay) return;
    loginAuthOverlay.classList.toggle('is_open', isOpen);
    loginAuthOverlay.setAttribute('aria-hidden', String(!isOpen));
    document.body.classList.toggle('is_login_modal_open', isOpen);
    if (isOpen) {
      closeGnbDropdown(false);
      setGlobalSearchOpen(false);
      setAllMenuOpen(false);
    }
  }

  if (headerLoginBtn) {
    headerLoginBtn.addEventListener('click', () => {
      setLoginModalOpen(true);
    });
  }

  if (allMenuLoginBtn) {
    allMenuLoginBtn.addEventListener('click', () => {
      setLoginModalOpen(true);
    });
  }

  if (loginAuthOverlay) {
    loginAuthOverlay.querySelectorAll('[data-login-close]').forEach((el) => {
      el.addEventListener('click', () => setLoginModalOpen(false));
    });

    const certBtns = Array.from(loginAuthOverlay.querySelectorAll('.login_cert_btn'));
    certBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCertName = btn.dataset.cert || '신한인증서';
        certBtns.forEach((other) => {
          const matched = other === btn;
          other.classList.toggle('is_selected', matched);
          other.setAttribute('aria-pressed', String(matched));
        });
        if (loginSelectedBadge) loginSelectedBadge.textContent = activeCertName;
      });
    });

    const agreeItems = Array.from(loginAuthOverlay.querySelectorAll('.login_agree_item'));
    if (loginAgreeAll) {
      loginAgreeAll.addEventListener('change', () => {
        agreeItems.forEach((chk) => {
          chk.checked = loginAgreeAll.checked;
        });
      });
    }
    agreeItems.forEach((chk) => {
      chk.addEventListener('change', () => {
        if (loginAgreeAll) {
          loginAgreeAll.checked = agreeItems.every((item) => item.checked);
        }
      });
    });

    const termBtns = Array.from(loginAuthOverlay.querySelectorAll('.login_term_view_btn'));
    termBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.termKey;
        const alreadyActive = btn.classList.contains('is_active');
        termBtns.forEach((b) => b.classList.remove('is_active'));
        if (alreadyActive || !key || !LOGIN_TERMS_TEXT[key]) {
          if (loginTermPreview) loginTermPreview.hidden = true;
          return;
        }
        btn.classList.add('is_active');
        if (loginTermPreview) {
          loginTermPreview.innerHTML = LOGIN_TERMS_TEXT[key];
          loginTermPreview.hidden = false;
        }
      });
    });

    if (loginManualBtn) {
      loginManualBtn.addEventListener('click', () => {
        showStatusToast('민간인증서를 선택한 뒤 이름·생년월일·휴대폰 번호를 입력하고 [인증 요청]을 눌러주세요.');
      });
    }

    if (loginAuthForm) {
      const birthInput = document.getElementById('login_user_birth');
      const phoneInput = document.getElementById('login_user_phone');
      [birthInput, phoneInput].forEach((input) => {
        if (!input) return;
        input.addEventListener('input', () => {
          input.value = input.value.replace(/[^0-9]/g, '');
        });
      });

      loginAuthForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const nameVal = (document.getElementById('login_user_name')?.value || '').trim();
        const birthVal = (birthInput?.value || '').trim();
        const phoneVal = (phoneInput?.value || '').trim();

        if (!nameVal) {
          showStatusToast('이름을 입력해 주세요.');
          return;
        }
        if (birthVal.length !== 8) {
          showStatusToast('생년월일 8자리(예: 19900101)를 입력해 주세요.');
          return;
        }
        if (phoneVal.length < 7) {
          showStatusToast('휴대폰 번호를 정확히 입력해 주세요.');
          return;
        }
        if (!agreeItems.every((item) => item.checked)) {
          showStatusToast('서비스 이용 필수 동의 항목에 모두 체크해 주세요.');
          return;
        }

        setLoginModalOpen(false);
        showStatusToast(`[${activeCertName}] ${nameVal}님 휴대폰으로 간편인증 요청을 보냈습니다.`);
      });
    }

    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && loginAuthOverlay.classList.contains('is_open')) {
        setLoginModalOpen(false);
      }
    });
  }

  if (allMenuOverlay) {
    allMenuOverlay.querySelectorAll('.all_menu_quick_chip[data-menu-jump]').forEach((chip) => {
      chip.addEventListener('click', (event) => {
        event.preventDefault();
        const selector = chip.dataset.menuJump;
        setAllMenuOpen(false);
        const target = selector ? document.querySelector(selector) : null;
        if (!target) return;

        const vh = window.innerHeight || 900;
        const targetTop = target.getBoundingClientRect().top + window.scrollY;
        const targetH = target.offsetHeight;
        let destY = targetTop;

        if (selector === '#recommended_products_section') {
          // 상단 헤더(100px)에 카드가 가리지 않도록 섹션 정중앙 정렬
          destY = Math.max(0, targetTop + (targetH - vh) * 0.5);
        } else if (selector === '#product_search_insights_section' && window.innerWidth > 1180) {
          // 구체 파편 폭발 이후 별자리·검색창·행성 그래프·상품 목록이 100% 표시된 머무름 구간으로 이동
          destY = targetTop + Math.max(0, targetH - vh) * 0.66;
        } else if (selector === '#product_finder_section' && window.innerWidth > 1180) {
          // 중앙 등장 전환이 완료되어 맞춤 상품 찾기 폼이 100% 펼쳐진 구간으로 이동
          destY = targetTop + Math.max(0, targetH - vh) * 0.55;
        } else if (selector === '#frequently_used_services_section' && window.innerWidth > 1180) {
          // 자주 찾는 서비스(7개) + 진위 확인 서비스(5개) 12개 카드가 모두 완성된 구간으로 이동
          destY = targetTop + Math.max(0, targetH - vh) * 0.78;
        }

        window.scrollTo({ top: Math.round(destY), behavior: 'instant' });
        window.dispatchEvent(new Event('scroll'));
      });
    });

    allMenuOverlay.querySelectorAll('.all_menu_links a').forEach((link) => {
      link.addEventListener('click', (event) => {
        event.preventDefault();
        const label = link.textContent.trim();
        const href = link.getAttribute('href');
        setAllMenuOpen(false);
        showStatusToast(`${label} 페이지 링크 (${href})`);
      });
    });

    allMenuLangBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextLang = btn.dataset.allLang || 'KOR';
        allMenuLangBtns.forEach((item) => item.classList.toggle('is_active', item === btn));
        if (langLabel) langLabel.textContent = nextLang;
        langOptions.forEach((opt) => {
          const matched = opt.dataset.lang === nextLang;
          opt.classList.toggle('is_selected', matched);
          opt.setAttribute('aria-selected', String(matched));
        });
        showStatusToast(`언어가 ${nextLang}로 설정되었습니다.`);
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && allMenuOverlay.classList.contains('is_open')) {
        setAllMenuOpen(false);
      }
    });
  }

  /* ========================================================================
     헤더 언어 선택 드롭다운 (KOR · ENG · JPN · CHN)
     ======================================================================== */
  const langWrap = document.getElementById('language_dropdown_wrap');
  const langBtn = document.getElementById('language_switcher_btn');
  const langLabel = document.getElementById('language_current_label');
  const langOptions = langWrap ? Array.from(langWrap.querySelectorAll('.language_option')) : [];

  function setLangDropdownOpen(isOpen) {
    if (!langWrap || !langBtn) return;
    langWrap.classList.toggle('is_open', isOpen);
    langBtn.setAttribute('aria-expanded', String(isOpen));
  }

  if (langWrap && langBtn) {
    langBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      const willOpen = !langWrap.classList.contains('is_open');
      setLangDropdownOpen(willOpen);
    });

    langOptions.forEach((opt) => {
      opt.addEventListener('click', (event) => {
        event.stopPropagation();
        const selected = opt.dataset.lang || 'KOR';
        if (langLabel) langLabel.textContent = selected;
        langOptions.forEach((btn) => {
          const isMatch = btn === opt;
          btn.classList.toggle('is_selected', isMatch);
          btn.setAttribute('aria-selected', String(isMatch));
        });
        setLangDropdownOpen(false);
      });
    });

    document.addEventListener('click', (event) => {
      if (!langWrap.contains(event.target)) {
        setLangDropdownOpen(false);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        setLangDropdownOpen(false);
      }
    });
  }

  /* ========================================================================
     헤더 통합 검색 드로어 (구글형 미니멀 필 검색바 + 실시간 상품 검색)
     ======================================================================== */
  const searchTriggerBtn = document.querySelector('.search_trigger');
  const globalSearchPanel = globalSearchOverlay
    ? globalSearchOverlay.querySelector('.global_search_panel')
    : null;
  const globalSearchBackdrop = document.getElementById('global_search_backdrop');
  const globalSearchClose = document.getElementById('global_search_close');
  const globalSearchForm = document.getElementById('global_search_form');
  const globalSearchInput = document.getElementById('global_search_input');
  const globalSearchClear = document.getElementById('global_search_clear');
  const globalSearchResults = document.getElementById('global_search_results');
  const globalSearchChips = globalSearchOverlay
    ? Array.from(globalSearchOverlay.querySelectorAll('.search_chip'))
    : [];

  function syncSearchDrawerPush() {
    if (!globalSearchOverlay || !globalSearchOverlay.classList.contains('is_open')) return;
    const h = globalSearchPanel ? globalSearchPanel.offsetHeight : 186;
    updateMainDrawerPush(h);
  }

  function setGlobalSearchOpen(isOpen, keepPush) {
    if (!globalSearchOverlay) return;
    globalSearchOverlay.classList.toggle('is_open', isOpen);
    globalSearchOverlay.setAttribute('aria-hidden', String(!isOpen));
    if (isOpen) {
      setLangDropdownOpen(false);
      closeGnbDropdown(true);
      if (siteHeader) siteHeader.classList.remove('is_hidden');
      syncSearchDrawerPush();
      if (globalSearchInput) {
        window.setTimeout(() => globalSearchInput.focus(), 60);
      }
    } else if (!keepPush && (!siteHeader || !siteHeader.classList.contains('is_dropdown_open'))) {
      updateMainDrawerPush(0);
    }
  }

  function renderGlobalSearchResults(query) {
    if (!globalSearchResults) return;
    const trimmed = (query || '').trim();
    if (globalSearchClear) {
      globalSearchClear.hidden = trimmed.length === 0;
    }
    if (!trimmed) {
      globalSearchResults.hidden = true;
      globalSearchResults.innerHTML = '';
      syncSearchDrawerPush();
      return;
    }

    const q = trimmed.toLowerCase();
    const allPool = ['savings', 'deposit', 'fund', 'fx', 'loan'].flatMap((key) => TRENDING_PRODUCTS[key] || []);
    const matched = allPool.filter((item) => {
      const hay = `${item.category} ${item.name} ${item.desc} ${item.tags.join(' ')}`.toLowerCase();
      return hay.includes(q);
    });

    globalSearchResults.hidden = false;
    if (matched.length === 0) {
      globalSearchResults.innerHTML = `<p class="global_search_empty">"${trimmed}"에 해당하는 상품이 없습니다.</p>`;
      syncSearchDrawerPush();
      return;
    }

    globalSearchResults.innerHTML = matched
      .slice(0, 6)
      .map((item) => {
        const cleanBadge = item.badge.replace(/<br\s*\/?>/gi, ' ');
        return `
          <button type="button" class="global_search_result_item" data-name="${item.name}">
            <span class="global_search_result_main">
              <span class="global_search_result_title">[${item.category}] ${item.name}</span>
              <span class="global_search_result_desc">${item.desc}</span>
            </span>
            <span class="global_search_result_badge">${cleanBadge}</span>
          </button>
        `;
      })
      .join('');
    syncSearchDrawerPush();
  }

  if (searchTriggerBtn && globalSearchOverlay) {
    searchTriggerBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      const willOpen = !globalSearchOverlay.classList.contains('is_open');
      setGlobalSearchOpen(willOpen);
    });

    if (globalSearchBackdrop) {
      globalSearchBackdrop.addEventListener('click', () => setGlobalSearchOpen(false));
    }
    if (globalSearchClose) {
      globalSearchClose.addEventListener('click', () => setGlobalSearchOpen(false));
    }
    if (globalSearchClear && globalSearchInput) {
      globalSearchClear.addEventListener('click', () => {
        globalSearchInput.value = '';
        renderGlobalSearchResults('');
        globalSearchInput.focus();
      });
    }
    if (globalSearchInput) {
      globalSearchInput.addEventListener('input', () => {
        renderGlobalSearchResults(globalSearchInput.value);
      });
    }
    if (globalSearchForm && globalSearchInput) {
      globalSearchForm.addEventListener('submit', (event) => {
        event.preventDefault();
        renderGlobalSearchResults(globalSearchInput.value);
      });
    }
    globalSearchChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const kw = chip.dataset.keyword || '';
        if (globalSearchInput) {
          globalSearchInput.value = kw;
          renderGlobalSearchResults(kw);
          globalSearchInput.focus();
        }
      });
    });
    if (globalSearchResults) {
      globalSearchResults.addEventListener('click', (event) => {
        const btn = event.target.closest('.global_search_result_item');
        if (!btn) return;
        const name = btn.dataset.name || '';
        setGlobalSearchOpen(false);
        showStatusToast(`${name} 상품 상세 안내`);
      });
    }
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && globalSearchOverlay.classList.contains('is_open')) {
        setGlobalSearchOpen(false);
      }
    });
  }

  /* ========================================================================
     최근 검색량이 많아진 상품: 5개 카테고리(각 5종) + 전체(카테고리별 대표 1종씩 5종)
     1개씩 위로 반복 롤링 + 호버 시 일시정지 & 내부 스크롤 지원
     ======================================================================== */
  const trendingListEl = document.getElementById('trending_product_list');
  const TRENDING_PRODUCTS = {
    savings: [
      { category: '적금', tags: ['자유납입', '비대면'], name: '신한 쏠편한 자유적금', desc: '원하는 금액을 자유롭게 저축하는 모바일 전용 적금', badge: '최고<br>연 3.8%', compact: true },
      { category: '적금', tags: ['청년전용', '우대금리'], name: '신한 청년 미래적금', desc: '청년의 안정적인 목돈 마련을 지원하는 적금', badge: '최고<br>연 5.2%', compact: true, best: true },
      { category: '적금', tags: ['신규고객', '우대금리'], name: '신한 첫걸음 적금', desc: '첫 거래 고객에게 우대금리 혜택을 제공하는 적금', badge: '최고<br>연 4.5%', compact: true },
      { category: '적금', tags: ['급여이체', '직장인'], name: '신한 급여플러스 적금', desc: '급여이체 실적에 따라 우대금리를 제공하는 적금', badge: '최고<br>연 4.2%', compact: true },
      { category: '적금', tags: ['소액저축', '자유납입'], name: '신한 데일리 적금', desc: '부담 없는 소액 납입으로 저축 습관을 만드는 적금', badge: '최고<br>연 3.6%', compact: true }
    ],
    deposit: [
      { category: '예금', tags: ['목돈관리', '비대면'], name: '신한 쏠편한 정기예금', desc: '안정적인 목돈 관리를 위한 비대면 정기예금', badge: '연 4.2%', compact: false, best: true },
      { category: '예금', tags: ['모바일전용'], name: '신한 스마트 정기예금', desc: '모바일을 통해 간편하게 가입하는 정기예금', badge: '연 3.3%', compact: false },
      { category: '예금', tags: ['목돈예치', '우대금리'], name: '신한 프리미엄 정기예금', desc: '일정 금액 이상의 목돈 예치 시 우대혜택을 제공하는 예금', badge: '최고<br>연 3.6%', compact: true },
      { category: '예금', tags: ['단기운용'], name: '신한 단기 정기예금', desc: '여유자금을 짧은 기간 동안 운용할 수 있는 예금', badge: '연 2.8%', compact: false },
      { category: '예금', tags: ['월이자지급'], name: '신한 월이자 정기예금', desc: '매월 이자를 지급받을 수 있는 정기예금', badge: '연 3.1%', compact: false }
    ],
    fund: [
      { category: '펀드', tags: ['고위험', '해외주식'], name: '신한 미국테크 성장 펀드', desc: '미국의 주요 기술기업에 투자하는 성장 추구형 펀드', badge: '+7.56%', compact: false, best: true },
      { category: '펀드', tags: ['고위험', '테마투자'], name: '신한 글로벌 AI 펀드', desc: '인공지능 및 반도체 관련 글로벌 기업에 투자하는 펀드', badge: '+5.82%', compact: false },
      { category: '펀드', tags: ['해외주식', '배당투자'], name: '신한 글로벌 배당 펀드', desc: '글로벌 배당주를 중심으로 투자하는 펀드', badge: '+2.43%', compact: false },
      { category: '펀드', tags: ['채권투자'], name: '신한 국내 우량채권 펀드', desc: '국내 국공채와 우량 회사채에 투자하는 펀드', badge: '+0.85%', compact: false },
      { category: '펀드', tags: ['ESG', '장기투자'], name: '신한 친환경 ESG 펀드', desc: '친환경 산업과 지속가능경영 기업에 투자하는 펀드', badge: '-1.24%', compact: false }
    ],
    fx: [
      { category: '외환', tags: ['환율우대', '모바일'], name: '신한 쏠편한 환전', desc: '모바일에서 간편하게 환전하고 외화를 수령하는 서비스', badge: '최대 90%<br>우대', compact: true },
      { category: '외환', tags: ['외화보유', '자유입출금'], name: '신한 글로벌 외화예금', desc: '다양한 외국 통화를 자유롭게 보관하고 관리하는 예금', badge: '자유<br>입출금', compact: true },
      { category: '외환', tags: ['외화저축', 'USD'], name: '신한 외화 정기예금', desc: '보유한 외화를 일정 기간 예치해 이자를 받는 상품', badge: 'USD<br>연 3.5%', compact: true },
      { category: '외환', tags: ['비대면', '수수료우대'], name: '신한 글로벌 해외송금', desc: '해외 계좌로 간편하게 외화를 송금하는 서비스', badge: '수수료<br>우대', compact: true },
      { category: '외환', tags: ['해외여행', '환전우대'], name: '신한 트래블 외화지갑', desc: '여행에 필요한 외화를 미리 환전하고 관리하는 서비스', badge: '최대 100%<br>우대', compact: true, best: true }
    ],
    loan: [
      { category: '대출', tags: ['서민금융', '정책지원'], name: '신한 햇살론뱅크', desc: '금융 취약계층의 안정적인 금융생활을 지원하는 정책금융 상품', badge: '금리<br>조회', compact: true },
      { category: '대출', tags: ['직장인', '비대면'], name: '신한 직장인 신용대출', desc: '일정한 소득이 있는 직장인을 위한 신용대출', badge: '연 4.5%~', compact: true },
      { category: '대출', tags: ['주거지원', '보증금'], name: '신한 쏠편한 전세대출', desc: '전세보증금 마련을 지원하는 주거금융 상품', badge: '연 3.8%~', compact: true, best: true },
      { category: '대출', tags: ['주택담보', '장기상환'], name: '신한 주택담보대출', desc: '보유 주택을 담보로 필요한 자금을 마련하는 대출', badge: '연 4.1%~', compact: true },
      { category: '대출', tags: ['소액대출', '모바일'], name: '신한 소액 비상금대출', desc: '갑작스럽게 필요한 생활자금을 위한 소액대출', badge: '연 5.8%~', compact: true }
    ]
  };

  // 전체 탭: 적금·예금·펀드·외환·대출 5개 메뉴 중 가장 우수한 대표 상품 1종씩 (총 5종)
  TRENDING_PRODUCTS.all = ['savings', 'deposit', 'fund', 'fx', 'loan'].map((key) => {
    const list = TRENDING_PRODUCTS[key];
    return list.find((item) => item.best) || list[0];
  });

  function buildTrendingItemMarkup(item) {
    const tagsHtml = item.tags
      .map((tag) => `<span class="feature_tag">${tag}</span>`)
      .join('');
    const badgeCls = item.compact ? 'rate_badge is_compact' : 'rate_badge';
    return `
      <li class="trending_product_item">
        <div class="trending_item_top">
          <div class="trending_tags">
            <span class="category_tag">${item.category}</span>
            ${tagsHtml}
          </div>
        </div>
        <div class="trending_item_mid">
          <p class="trending_product_name">상품이름 : ${item.name}</p>
          <span class="${badgeCls}">${item.badge}</span>
        </div>
        <p class="trending_product_desc">상품설명 : ${item.desc}</p>
      </li>
    `;
  }

  function renderTrendingCategory(categoryKey) {
    if (!trendingListEl) return;
    const items = TRENDING_PRODUCTS[categoryKey] || TRENDING_PRODUCTS.all;
    trendingListEl.innerHTML = items.map((item) => buildTrendingItemMarkup(item)).join('');
    trendingListEl.scrollTop = 0;
  }

  if (trendingListEl) {
    renderTrendingCategory('all');
  }

  function handleCategoryChange(event) {
    const clickedTab = event.currentTarget;
    const selectedCategory = clickedTab.dataset.category;

    categoryTabs.forEach((tab) => {
      const isSelected = tab === clickedTab;
      tab.classList.toggle('is_active', isSelected);
      tab.setAttribute('aria-selected', String(isSelected));
    });

    renderTrendingCategory(selectedCategory);
  }

  /* ========================================================================
     체크형 상품 조회: 5개 탭별 동적 폼(정기예금·적금·주택담보·전세자금·개인신용)
     ======================================================================== */
  const filterLabelsEl = document.getElementById('filter_labels');
  const filterOptionsBodyEl = document.getElementById('filter_options_body');

  const FINDER_SCHEMAS = {
    정기예금: [
      { label: '저축금액', type: 'amount', name: 'savings_amount', placeholder: 'ex) 100,000', unit: '원' },
      { label: '저축 예정기간', type: 'period', options: ['1개월', '3개월', '6개월', '12개월', '24개월', '36개월'] },
      { label: '금융권역', type: 'checkbox', name: 'institution', options: ['전체', '은행', '저축은행', '신협조합'], divider: true },
      { label: '이자계산방식', help: true, type: 'checkbox', name: 'interest_type', options: ['전체', '단리', '복리'], divider: true },
      { label: '지역 입력', type: 'region', name: 'region', placeholder: 'ex)서울', divider: true },
      { label: '가입대상', help: true, type: 'checkbox', name: 'eligibility_opt', options: ['제한없음', '정책·우대지원', '특정대상'], divider: true },
      { label: '가입방법', type: 'checkbox', name: 'apply_method', options: ['전체', '영업점', '인터넷', '스마트폰', '모집인', '전화(텔레뱅킹)', '기타'], divider: true },
      { label: '우대조건', type: 'checkbox', name: 'preferential', options: ['비대면 가입', '재예치', '주거래(급여,연금 이체 등)', '첫거래', '연령', '타상품가입·실적'] }
    ],
    적금: [
      { label: '저축금액', type: 'amount', name: 'savings_amount', placeholder: 'ex) 100,000', unit: '원', calcTarget: 'total_savings' },
      { label: '저축 예정기간', type: 'period', options: ['1개월', '3개월', '6개월', '12개월', '24개월', '36개월'], calcTarget: 'total_savings' },
      { label: '총 저축 금액', type: 'amount', name: 'total_savings', placeholder: 'ex) 3,600,000', unit: '원', readonly: true },
      { label: '금융권역', type: 'checkbox', name: 'institution', options: ['전체', '은행', '저축은행', '신협조합'], divider: true },
      { label: '적립방식', help: true, type: 'checkbox', name: 'installment_type', options: ['전체', '정액적립식', '자유적립식'], divider: true },
      { label: '이자계산방식', help: true, type: 'checkbox', name: 'interest_type', options: ['전체', '단리', '복리'], divider: true },
      { label: '지역 입력', type: 'region', name: 'region', placeholder: 'ex)서울', divider: true },
      { label: '가입대상', help: true, type: 'checkbox', name: 'eligibility_opt', options: ['제한없음', '정책·우대지원', '특정대상'], divider: true },
      { label: '가입방법', type: 'checkbox', name: 'apply_method', options: ['전체', '영업점', '인터넷', '스마트폰', '모집인', '전화(텔레뱅킹)', '기타'], divider: true },
      { label: '우대조건', type: 'checkbox', name: 'preferential', options: ['비대면 가입', '재예치', '주거래(급여,연금 이체 등)', '첫거래', '연령', '타상품가입·실적'] }
    ],
    주택담보대출: [
      { label: '주택가격', type: 'amount', name: 'house_price', placeholder: 'ex) 300,000,000', unit: '원', calcRatio: 'ltv_ratio' },
      { label: '대출금액', type: 'amount', name: 'loan_amount', placeholder: 'ex) 100,000,000', unit: '원', calcRatio: 'ltv_ratio' },
      { label: '대출기간', type: 'amount', name: 'loan_term', placeholder: '10', unit: '년' },
      { label: 'LTV', help: true, type: 'amount', name: 'ltv_ratio', placeholder: '33.3', unit: '%', readonly: true },
      { label: '주택종류', type: 'segment', name: 'housing_type', options: ['아파트', '아파트 외'], controlsRegion: true },
      { label: '금리방식', help: true, type: 'checkbox', name: 'rate_type', options: ['전체', '변동금리', '고정금리'], divider: true },
      { label: '상환방식', help: true, type: 'checkbox', name: 'repay_type', options: ['전체', '원리금균등분할상환', '원금균등분할상환', '만기일시상환'], divider: true },
      { label: '금융권역', type: 'checkbox', name: 'institution', options: ['전체', '은행', '저축은행', '신협조합', '보험'], divider: true },
      { label: '지역 입력', type: 'region', name: 'region', placeholder: 'ex)서울', divider: true, regionToggleBy: 'housing_type' },
      { label: '가입방법', type: 'checkbox', name: 'apply_method', options: ['전체', '영업점', '인터넷', '스마트폰', '모집인', '전화(텔레뱅킹)', '기타'] }
    ],
    전세자금대출: [
      { label: '전세금', type: 'amount', name: 'jeonse_price', placeholder: 'ex) 300,000,000', unit: '원', calcRatio: 'jeonse_ratio' },
      { label: '대출금액', type: 'amount', name: 'loan_amount', placeholder: 'ex) 100,000,000', unit: '원', calcRatio: 'jeonse_ratio' },
      { label: '대출기간', type: 'amount', name: 'loan_term', placeholder: '10', unit: '년' },
      { label: '전세금대비<br>대출비율', multiline: true, type: 'amount', name: 'jeonse_ratio', placeholder: '33.3', unit: '%', readonly: true },
      { label: '금리방식', help: true, type: 'checkbox', name: 'rate_type', options: ['전체', '변동금리', '고정금리'], divider: true },
      { label: '상환방식', help: true, type: 'checkbox', name: 'repay_type', options: ['전체', '원리금균등분할상환', '원금균등분할상환', '만기일시상환'], divider: true },
      { label: '금융권역', type: 'checkbox', name: 'institution', options: ['전체', '은행', '저축은행', '신협조합', '보험'], divider: true },
      { label: '지역 입력', type: 'region', name: 'region', placeholder: 'ex)서울', divider: true },
      { label: '가입방법', type: 'checkbox', name: 'apply_method', options: ['전체', '영업점', '인터넷', '스마트폰', '모집인', '전화(텔레뱅킹)', '기타'] }
    ],
    개인신용대출: [
      { label: '금융권역', type: 'segment', name: 'credit_institution', options: ['은행', '비은행(은행계 카드포함)'] },
      { label: '대출종류', type: 'checkbox', name: 'credit_loan_type', options: ['전체', '일반신용대출', '마이너스한도대출'], divider: true },
      { label: '가입방법', type: 'checkbox', name: 'apply_method', options: ['전체', '영업점', '인터넷', '스마트폰', '모집인', '전화(텔레뱅킹)', '기타'] }
    ]
  };

  function bindProductFilterInteractions() {
    if (!productFilterForm) return;

    // 1) 숫자 입력 필드 천 단위 콤마 포맷 + 적금 총 저축 금액 / 대출 LTV 자동 계산
    const numericInputs = productFilterForm.querySelectorAll('.savings_amount_input:not([readonly])');

    function updateCalculatedFields() {
      // 적금 총 저축 금액 자동 계산
      const totalEl = productFilterForm.querySelector('input[name="total_savings"]');
      const monthlyEl = productFilterForm.querySelector('input[name="savings_amount"]');
      const activePeriodBtn = productFilterForm.querySelector('.period_btn.is_active');
      if (totalEl && monthlyEl && activePeriodBtn) {
        const monthly = Number(monthlyEl.value.replace(/[^0-9]/g, '')) || 0;
        const months = parseInt(activePeriodBtn.dataset.period, 10) || 1;
        totalEl.value = monthly > 0 ? (monthly * months).toLocaleString('ko-KR') : '';
      }

      // 주택담보대출 LTV / 전세자금대출 비율 자동 계산
      const ratioEl = productFilterForm.querySelector('input[name="ltv_ratio"], input[name="jeonse_ratio"]');
      const baseEl = productFilterForm.querySelector('input[name="house_price"], input[name="jeonse_price"]');
      const loanEl = productFilterForm.querySelector('input[name="loan_amount"]');
      if (ratioEl && baseEl && loanEl) {
        const baseVal = Number(baseEl.value.replace(/[^0-9]/g, '')) || 0;
        const loanVal = Number(loanEl.value.replace(/[^0-9]/g, '')) || 0;
        if (baseVal > 0 && loanVal > 0) {
          ratioEl.value = Math.min(100, (loanVal / baseVal) * 100).toFixed(1);
        } else {
          ratioEl.value = '';
        }
      }
    }

    numericInputs.forEach((input) => {
      input.addEventListener('input', () => {
        const digitsOnly = input.value.replace(/[^0-9]/g, '');
        input.value = digitsOnly ? Number(digitsOnly).toLocaleString('ko-KR') : '';
        updateCalculatedFields();
      });
    });

    // 2) 기간 선택 버튼
    const currentPeriodBtns = productFilterForm.querySelectorAll('.period_btn');
    currentPeriodBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        currentPeriodBtns.forEach((item) => item.classList.toggle('is_active', item === btn));
        updateCalculatedFields();
      });
    });

    // 3) 2분할 토글 버튼 (아파트/아파트 외, 은행/비은행)
    const segmentGroups = productFilterForm.querySelectorAll('.finder_segment_group');
    segmentGroups.forEach((group) => {
      const segBtns = group.querySelectorAll('.finder_segment_btn');
      const controlsRegion = group.dataset.controlsRegion === 'true';
      segBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          segBtns.forEach((item) => {
            const isSelected = item === btn;
            item.classList.toggle('is_active', isSelected);
            item.setAttribute('aria-pressed', String(isSelected));
          });
          if (controlsRegion) {
            const regionWrap = productFilterForm.querySelector('.region_input_wrap[data-region-toggle]');
            if (regionWrap) {
              regionWrap.classList.toggle('is_field_hidden', btn.dataset.value === '아파트 외');
            }
          }
        });
      });
    });

    // 4) '전체' 체크박스 ↔ 개별 항목 양방향 연동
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

  const FINDER_HELP_TOOLTIPS = {
    적립방식: [
      { key: '정액적립식', desc: '매월 일정한 금액을 납입하는 방식' },
      { key: '자유적립식', desc: '금액을 정하지 않고 자유롭게 납입하는 방식' }
    ],
    이자계산방식: [
      { key: '단리', desc: '원금에 대해서만 약정한 이자율을 적용하여 이자를 지급하는 방식' },
      { key: '복리', desc: '가입기간 중 월 또는 연 단위로 발생한 이자를 원금에 합산하고 합산한 금액을 새로운 원금으로 하여 그 다음 월 또는 연의 이자를 계산하는 방식' }
    ],
    가입대상: [
      { key: '제한없음', desc: '일반인 대상의 상품' },
      { key: '서민전용', desc: '기초생활수급자 등 서민우대상품으로 상세정보의 가입대상 요건 확인' },
      { key: '일부제한', desc: '특정인 대상 상품으로 상세정보의 가입대상 요건 확인' }
    ],
    LTV: [
      { desc: 'LTV는 담보인정비율로 주택 가격대비 대출금액의 비율로써 선순위채권 및 임차보증금 등은 없다고 가정하여 단순계산한 비율' }
    ],
    금리방식: [
      { key: '고정금리', desc: '대출상품에 적용되는 금리가 계약기간동안 변하지 않는 것' },
      { key: '변동금리', desc: '금리가 일정주기별로 변동되는 것' }
    ],
    상환방식: [
      { key: '원리금분할상환', desc: '원금과 이자를 합해 매달 동일한 금액을 상환하는 방식' },
      { key: '원금분할상환', desc: '매달 일정한 원금과 함께 전월 잔액에 비례한 이자를 상환하는 방식' },
      { key: '만기일시상환', desc: '매달 이자만 내다가 만기에 원금을 전부 상환하는 방식' }
    ]
  };

  function buildHelpTooltipHtml(labelKey) {
    const items = FINDER_HELP_TOOLTIPS[labelKey];
    if (!items) return '';
    const rows = items
      .map((item) =>
        item.key
          ? `<div class="filter_help_item"><span class="filter_help_key">${item.key}:</span><span>${item.desc}</span></div>`
          : `<div class="filter_help_item"><span>${item.desc}</span></div>`
      )
      .join('');
    return `<div class="filter_help_tooltip" role="tooltip"><div class="filter_help_list">${rows}</div></div>`;
  }

  function renderProductFilterForm(tabType) {
    if (!filterLabelsEl || !filterOptionsBodyEl) return;
    const schema = FINDER_SCHEMAS[tabType] || FINDER_SCHEMAS.정기예금;

    filterLabelsEl.innerHTML = schema
      .map((row) => {
        const classes = ['filter_label_cell'];
        if (row.help) classes.push('has_help');
        if (row.multiline) classes.push('filter_label_cell_multiline');
        const tooltipHtml = row.help ? buildHelpTooltipHtml(row.label) : '';
        const content = row.help
          ? `<span>${row.label}</span><span class="filter_help_trigger" tabindex="0" aria-label="${row.label} 안내">?${tooltipHtml}</span>`
          : row.label;
        return `<div class="${classes.join(' ')}">${content}</div>`;
      })
      .join('');

    filterOptionsBodyEl.innerHTML = schema
      .map((row) => {
        const rowClasses = ['filter_row'];
        if (row.divider) rowClasses.push('filter_row_divider');
        const mobileHelpHtml = row.help
          ? `<button type="button" class="filter_help_trigger filter_help_trigger_mobile" aria-label="${row.label.replace(/<[^>]+>/g, ' ')} 안내">?${buildHelpTooltipHtml(row.label)}</button>`
          : '';
        const mobileLabel = `<div class="filter_row_mobile_label"><span>${row.label.replace(/<br\s*\/?>/gi, ' ')}</span>${mobileHelpHtml}</div>`;

        if (row.type === 'amount') {
          return `
            <div class="${rowClasses.join(' ')} filter_row_amount">
              ${mobileLabel}
              <div class="savings_amount_input_wrap">
                <input type="text" inputmode="numeric" name="${row.name}" class="savings_amount_input" placeholder="${row.placeholder}" aria-label="${row.label.replace(/<[^>]+>/g, ' ')}" ${row.readonly ? 'readonly' : ''}>
                <span class="amount_unit">${row.unit}</span>
              </div>
            </div>`;
        }

        if (row.type === 'period') {
          const btns = row.options
            .map((opt, idx) => `<button type="button" class="period_btn${idx === 0 ? ' is_active' : ''}" data-period="${opt}">${opt}</button>`)
            .join('');
          return `
            <div class="${rowClasses.join(' ')} filter_row_period">
              ${mobileLabel}
              <div class="savings_period_options" role="group" aria-label="${row.label}">${btns}</div>
            </div>`;
        }

        if (row.type === 'segment') {
          const btns = row.options
            .map((opt, idx) => `<button type="button" class="finder_segment_btn${idx === 0 ? ' is_active' : ''}" data-value="${opt}" aria-pressed="${idx === 0 ? 'true' : 'false'}">${opt}</button>`)
            .join('');
          return `
            <div class="${rowClasses.join(' ')}">
              ${mobileLabel}
              <div class="finder_segment_group" role="group" aria-label="${row.label}" data-name="${row.name}" data-controls-region="${row.controlsRegion ? 'true' : 'false'}">${btns}</div>
            </div>`;
        }

        if (row.type === 'region') {
          return `
            <div class="${rowClasses.join(' ')}">
              ${mobileLabel}
              <div class="region_input_wrap"${row.regionToggleBy ? ` data-region-toggle="${row.regionToggleBy}"` : ''}>
                <input type="text" name="${row.name}" class="region_input" placeholder="${row.placeholder}" aria-label="${row.label}">
              </div>
            </div>`;
        }

        const boxes = row.options
          .map((opt) => {
            const isChecked = row.defaultAll && opt === '전체' ? ' checked' : '';
            return `<label class="custom_checkbox"><input type="checkbox" name="${row.name}" value="${opt}"${isChecked}><span class="checkbox_box"></span><span>${opt}</span></label>`;
          })
          .join('');
        return `
          <div class="${rowClasses.join(' ')}">
            ${mobileLabel}
            <div class="checkbox_group" role="group" aria-label="${row.label}">${boxes}</div>
          </div>`;
      })
      .join('');

    bindProductFilterInteractions();

    // 모바일/태블릿 ? 도움말 툴팁 탭 토글
    const helpTriggers = productFilterForm ? productFilterForm.querySelectorAll('.filter_help_trigger') : [];
    helpTriggers.forEach((trigger) => {
      trigger.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
        const willOpen = !trigger.classList.contains('is_open');
        helpTriggers.forEach((other) => other.classList.remove('is_open'));
        if (willOpen) trigger.classList.add('is_open');
      });
    });
  }

  document.addEventListener('click', () => {
    if (!productFilterForm) return;
    productFilterForm.querySelectorAll('.filter_help_trigger.is_open').forEach((el) => {
      el.classList.remove('is_open');
    });
  });

  function handleProductTabChange(event) {
    const clickedTab = event.currentTarget;
    const selectedType = clickedTab.dataset.type || '정기예금';
    finderTabs.forEach((tab) => {
      const isSelected = tab === clickedTab;
      tab.classList.toggle('is_active', isSelected);
      tab.setAttribute('aria-selected', String(isSelected));
    });
    renderProductFilterForm(selectedType);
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
    const activePeriod = productFilterForm ? productFilterForm.querySelector('.period_btn.is_active') : null;
    const activeSegment = productFilterForm ? productFilterForm.querySelector('.finder_segment_btn.is_active') : null;
    const tabName = activeTab ? activeTab.dataset.type : '정기예금';
    const subLabel = activePeriod
      ? activePeriod.dataset.period
      : activeSegment
        ? activeSegment.dataset.value
        : '선택 조건';
    showStatusToast(`${tabName} (${subLabel}) 조건으로 상품을 조회했습니다.`);
  }

  function handleScrollTop() {
    window.scrollTo({ top: 0, behavior: 'instant' });
    window.dispatchEvent(new Event('scroll'));
  }

  window.addEventListener('scroll', handleHeaderScroll, { passive: true });
  handleHeaderScroll();

  if (menuTrigger) {
    menuTrigger.addEventListener('click', handleMenuToggle);
  }

  categoryTabs.forEach((tab) => tab.addEventListener('click', handleCategoryChange));
  finderTabs.forEach((tab) => tab.addEventListener('click', handleProductTabChange));

  if (quickSearchForm) {
    quickSearchForm.addEventListener('submit', handleQuickSearchSubmit);
  }
  if (productFilterForm) {
    productFilterForm.addEventListener('submit', handleProductFilterSubmit);
    renderProductFilterForm('정기예금');
  }
  if (topBtn) {
    topBtn.addEventListener('click', handleScrollTop);
    const footerTopSlot = document.getElementById('footer_top_slot');
    if (footerTopSlot) {
      let topBtnRafId = 0;
      let topBtnLastTs = 0;
      let curBtnLeft = null;
      let isTopBtnDocked = false;

      function syncFloatingTopBtn(ts) {
        topBtnRafId = 0;
        const dt = topBtnLastTs ? Math.min(0.05, (ts - topBtnLastTs) / 1000) : 1 / 60;
        topBtnLastTs = ts || performance.now();

        const vw = window.innerWidth || 1280;
        const vh = window.innerHeight || 900;
        const isMobile = vw <= 768;
        const btnSize = isMobile ? 46 : 56;
        const floatBottom = isMobile ? 18 : 32;
        const floatRight = isMobile ? 18 : 32;
        const floatTop = vh - floatBottom - btnSize;
        const floatLeft = vw - floatRight - btnSize;
        const slotRect = footerTopSlot.getBoundingClientRect();
        const shouldDock = slotRect.top <= floatTop;
        const targetLeft = shouldDock ? slotRect.left : floatLeft;

        if (curBtnLeft === null) {
          curBtnLeft = targetLeft;
        }

        // 스크롤 속도와 무관하게 부드럽고 천천히(~0.55초) 목표 가로 위치로 이동
        const smooth = 1 - Math.exp(-4.8 * dt);
        const diffLeft = targetLeft - curBtnLeft;
        const settled = Math.abs(diffLeft) < 0.8;
        curBtnLeft = settled ? targetLeft : curBtnLeft + diffLeft * smooth;

        if (shouldDock && settled) {
          isTopBtnDocked = true;
          topBtn.classList.remove('is_floating');
          topBtn.style.left = '';
          topBtn.style.right = '';
          topBtn.style.top = '';
          topBtn.style.bottom = '';
        } else {
          isTopBtnDocked = false;
          topBtn.classList.add('is_floating');
          topBtn.style.left = `${curBtnLeft.toFixed(1)}px`;
          topBtn.style.right = 'auto';
          if (shouldDock) {
            // 푸터 슬롯 높이에는 이미 도달했으므로 슬롯 Y를 따라가며 가로로만 천천히 안착
            topBtn.style.top = `${slotRect.top.toFixed(1)}px`;
            topBtn.style.bottom = 'auto';
          } else {
            topBtn.style.top = '';
            topBtn.style.bottom = '';
          }
        }

        if (!settled) {
          topBtnRafId = window.requestAnimationFrame(syncFloatingTopBtn);
        } else {
          topBtnLastTs = 0;
        }
      }

      function scheduleSyncTopBtn() {
        if (!topBtnRafId) {
          topBtnLastTs = 0;
          topBtnRafId = window.requestAnimationFrame(syncFloatingTopBtn);
        }
      }

      syncFloatingTopBtn(performance.now());
      window.addEventListener('scroll', scheduleSyncTopBtn, { passive: true });
      window.addEventListener('resize', () => {
        curBtnLeft = null;
        scheduleSyncTopBtn();
      }, { passive: true });
    }
  }

  /* ========================================================================
     1→2번 섹션: screen1.mp4 스크롤 연동 블랙홀 돌입 전환
     (하드웨어 디코딩 playbackRate 동기화로 끊김 없이 재생 → 2번 섹션 연결)
     ======================================================================== */
  const mainContentEl = document.getElementById('main_content');
  const heroSectionEl = document.getElementById('hero_section');
  const heroCopyWrapEl = document.getElementById('hero_copy_wrap');
  const heroDissolveLayer = document.getElementById('hero_dissolve_layer');
  const portalVideoWrap = document.getElementById('portal_video_wrap');
  const portalDiveVideo = document.getElementById('portal_dive_video');
  const portalVortexTunnel = document.getElementById('portal_vortex_tunnel');
  const vortexSwirlOuter = document.getElementById('vortex_swirl_outer');
  const vortexCoreHole = document.getElementById('vortex_core_hole');
  const communityInkSection = document.getElementById('community_initiatives_section');
  const initiativeCardListEl = communityInkSection
    ? communityInkSection.querySelector('.initiative_card_list')
    : null;
  const initiativeCards = communityInkSection
    ? [
        communityInkSection.querySelector('.initiative_card_step_1'),
        communityInkSection.querySelector('.initiative_card_step_2'),
        communityInkSection.querySelector('.initiative_card_step_3')
      ]
    : [];
  const prefersReducedMotionGlobal = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (heroSectionEl && communityInkSection && !prefersReducedMotionGlobal) {
    let heroScrollSpan = 1;
    let sec2StickyStartY = 0;
    let sec2StickyRunway = 1;
    let portalBaseScale = 0.955;
    let portalBaseTyVh = 4.2;
    let currentP = -1;
    let targetP = 0;
    let currentS2P = -1;
    let targetS2P = 0;
    let lastRenderedP = -1;
    let lastRenderedS2P = -1;
    let scrubRafId = 0;
    let scrubLastTs = 0;
    let lastReverseSeekTs = 0;

    const communityStickyStage = communityInkSection.querySelector('.community_sticky_stage');
    communityInkSection.classList.add('is_scrub_ready');

    function clamp01(v) {
      return v < 0 ? 0 : v > 1 ? 1 : v;
    }

    function easeInOutSine(t) {
      return -(Math.cos(Math.PI * t) - 1) / 2;
    }

    function easeOutCubicScrub(t) {
      return 1 - Math.pow(1 - t, 3);
    }

    function measureAndCacheLayout() {
      const vh = window.innerHeight || 900;
      const totalH = heroSectionEl.offsetHeight || vh * 3.2;
      heroScrollSpan = Math.max(1, totalH - vh);

      const mainDocTop = mainContentEl ? mainContentEl.getBoundingClientRect().top + window.scrollY : 0;
      sec2StickyStartY = mainDocTop + communityInkSection.offsetTop;
      const stageH = (communityStickyStage && communityStickyStage.offsetHeight) || vh;
      sec2StickyRunway = Math.max(1, communityInkSection.offsetHeight - stageH);

      // 브라우저 창 높이(주소창·작업표시줄 포함)와 관계없이 main_v3.0.mp4(16:9 cover)의 실제 크기에 screen1.mp4 초기 크기·위치 1:1 동기화
      const heroFrame = heroSectionEl.querySelector('.hero_video_frame');
      const frameW = heroFrame ? heroFrame.offsetWidth : window.innerWidth;
      const frameH = heroFrame ? heroFrame.offsetHeight : Math.max(1, vh - 99);
      const mainRenderedH = Math.max(frameH, frameW * (9 / 16));
      const wrapH = portalVideoWrap ? portalVideoWrap.offsetHeight : vh;
      portalBaseScale = 0.942 * (mainRenderedH / Math.max(1, wrapH));
      portalBaseTyVh = (49.5 / Math.max(1, wrapH)) * 100 + 0.85;

      lastRenderedP = -1;
      lastRenderedS2P = -1;
    }

    function computeTransitionProgress() {
      return clamp01(window.scrollY / heroScrollSpan);
    }

    function computeSec2StickyProgress() {
      return clamp01((window.scrollY - sec2StickyStartY) / sec2StickyRunway);
    }

    function syncPortalVideoPlayback(portalP) {
      if (!portalDiveVideo || !portalDiveVideo.duration || Number.isNaN(portalDiveVideo.duration)) return;

      const dur = portalDiveVideo.duration;
      const videoNorm = clamp01((portalP - 0.1) / 0.64);
      const targetTime = videoNorm * (dur * 0.96);

      // 완전히 투명해진 최상단(<= 4%)에서만 조용히 0초로 초기화 (노출 중 강제 시크로 인한 끊김·검정 프레임 원천 차단)
      if (portalP <= 0.04) {
        if (!portalDiveVideo.paused) portalDiveVideo.pause();
        if (portalDiveVideo.currentTime > 0.05 && !portalDiveVideo.seeking) {
          portalDiveVideo.currentTime = 0;
        }
        return;
      }

      if (portalP >= 0.88) {
        if (!portalDiveVideo.paused) portalDiveVideo.pause();
        return;
      }

      const diff = targetTime - portalDiveVideo.currentTime;

      // 하드웨어 디코더 playbackRate만 사용해 키프레임 시크 끊김·검정 깜빡임 없이 부드럽게 재생
      if (diff > 0.04) {
        const rate = Math.max(0.85, Math.min(2.6, 0.95 + diff * 2.4));
        portalDiveVideo.playbackRate = rate;
        if (portalDiveVideo.paused) {
          portalDiveVideo.play().catch(() => {});
        }
      } else {
        if (!portalDiveVideo.paused) portalDiveVideo.pause();
      }
    }

    function renderTransition(p, s2p) {
      const portalP = clamp01(p);
      syncPortalVideoPlayback(portalP);

      const pChanged = Math.abs(p - lastRenderedP) >= 0.0004 || lastRenderedP < 0;
      const s2Changed = Math.abs(s2p - lastRenderedS2P) >= 0.0004 || lastRenderedS2P < 0;
      if (!pChanged && !s2Changed) return;
      lastRenderedP = p;
      lastRenderedS2P = s2p;

      // 1) 메인 카피 위로 이동 & 페이드아웃 (2% ~ 14%)
      if (heroCopyWrapEl) {
        const moveT = easeInOutSine(clamp01((portalP - 0.02) / 0.12));
        const fadeT = easeInOutSine(clamp01((portalP - 0.03) / 0.11));
        const shiftY = -moveT * 74;
        const alpha = 1 - fadeT;
        heroCopyWrapEl.style.transform = portalP <= 0.004 ? '' : `translate3d(0, ${shiftY.toFixed(1)}px, 0)`;
        heroCopyWrapEl.style.opacity = portalP <= 0.004 ? '' : alpha.toFixed(3);
      }

      // 2) screen1.mp4 포털 영상: 메인 영상 블랙홀과 동일한 위치·크기에서 짧고 깔끔하게 교체 (7.5% ~ 10%)
      if (portalVideoWrap) {
        const wrapOp = easeInOutSine(clamp01((portalP - 0.075) / 0.025));
        portalVideoWrap.style.opacity = wrapOp.toFixed(3);
      }

      // 3) 교체 완료 후 우측 블랙홀 위치(실측 1:1 크기·좌표) -> 화면을 꽉 채우는 풀블리드 중앙으로 자연스럽게 확대
      // (mask-image 토글 없이 transform만 변경해 GPU 레이어 재생성으로 인한 검정 번쩍임과 끊김 완전 제거)
      if (portalDiveVideo) {
        const centerT = easeInOutSine(clamp01((portalP - 0.1) / 0.26));
        const endPush = easeInOutSine(clamp01((portalP - 0.44) / 0.34));
        const isMobilePortal = window.innerWidth <= 1180;
        const startTx = isMobilePortal ? 0 : 16.75;
        const startTy = isMobilePortal ? 19 : portalBaseTyVh;
        const baseScale = isMobilePortal ? 0.56 : portalBaseScale;
        const tx = (1 - centerT) * startTx;
        const ty = (1 - centerT) * startTy;
        const targetMidScale = isMobilePortal ? 1.85 : Math.max(1.78, portalBaseScale * 1.85);
        const sc = baseScale + centerT * (targetMidScale - baseScale) + endPush * 0.28;
        portalDiveVideo.style.transform = `translate3d(${tx.toFixed(2)}vw, ${ty.toFixed(2)}vh, 0) scale(${sc.toFixed(4)})`;
      }

      // 4) 블랙홀 심연 보텍스 터널 등장(54% ~ 76%) → 배경 전환 시 부드럽게 회전 유지(76% ~ 100%)
      if (portalVortexTunnel && vortexSwirlOuter && vortexCoreHole) {
        if (portalP >= 0.992) {
          portalVortexTunnel.style.opacity = '0';
          portalVortexTunnel.style.visibility = 'hidden';
        } else {
          const tunnelIn = easeInOutSine(clamp01((portalP - 0.54) / 0.18));
          const tunnelSpin = easeInOutSine(clamp01((portalP - 0.72) / 0.28));
          const outerScale = 0.9 + tunnelIn * 0.18 + tunnelSpin * 0.65;
          const outerRot = tunnelIn * 40 + tunnelSpin * 75;
          const coreScale = 0.84 + tunnelIn * 0.22 + tunnelSpin * 0.8;
          const coreRot = -tunnelIn * 26 - tunnelSpin * 55;

          portalVortexTunnel.style.visibility = tunnelIn > 0.002 ? 'visible' : 'hidden';
          portalVortexTunnel.style.opacity = tunnelIn.toFixed(3);
          vortexSwirlOuter.style.transform = `scale(${outerScale.toFixed(4)}) rotate(${outerRot.toFixed(2)}deg)`;
          vortexCoreHole.style.transform = `scale(${coreScale.toFixed(4)}) rotate(${coreRot.toFixed(2)}deg)`;
        }
      }

      // 5) 보텍스 화면 그대로에서 2번 섹션 하늘빛 배경으로 매끄럽게 크로스페이드 전환 (76% ~ 96%)
      if (heroDissolveLayer) {
        const bgMorphT = easeInOutSine(clamp01((portalP - 0.76) / 0.2));
        heroDissolveLayer.style.opacity = bgMorphT.toFixed(3);
      }

      // 6) 사각 박스 올라옴 없이 2번 섹션 배경이 완성된 뒤 내용(카드 3장)이 좌→중→우 순차 등장
      communityInkSection.style.transform = '';
      communityInkSection.style.opacity = '';
      communityInkSection.style.borderRadius = '';
      communityInkSection.style.boxShadow = '';

      if (initiativeCardListEl) {
        initiativeCardListEl.style.transform = '';
        initiativeCardListEl.style.opacity = '';
      }

      // 6) 2번 섹션 Sticky 고정 화면:
      //    - 태블릿·스마트폰(<= 1180px): 블랙홀 출구 직후 원형 회전 장식 + 1번 → 2번 → 3번 카드 중앙 교차 등장
      //    - PC(> 1180px): 원형 텍스트 먼저 등장 & 회전 → 3개 카드 동시 페이드인 → 고정 머무름
      if (window.innerWidth <= 1180) {
        communityInkSection.classList.toggle('is_mobile_s2_active', s2p > 0.005);
        communityInkSection.classList.toggle('is_ornament_revealed', s2p > 0.005);
        communityInkSection.classList.remove('is_cards_revealed');
        const mobileSlots = [
          { inS: 0.02, inD: 0.09, outS: 0.26, outD: 0.08, holdEnd: false },
          { inS: 0.34, inD: 0.09, outS: 0.58, outD: 0.08, holdEnd: false },
          { inS: 0.66, inD: 0.10, outS: 1.0, outD: 0.01, holdEnd: true }
        ];
        initiativeCards.forEach((card, idx) => {
          if (!card) return;
          const slot = mobileSlots[idx];
          const inT = easeInOutSine(clamp01((s2p - slot.inS) / slot.inD));
          const outT = slot.holdEnd ? 0 : easeInOutSine(clamp01((s2p - slot.outS) / slot.outD));
          const op = inT * (1 - outT);
          const shiftY = (1 - inT) * 18 - outT * 14;
          card.classList.toggle('is_mobile_step_vis', op > 0.01);
          card.style.setProperty('--m-step-op', op.toFixed(3));
          card.style.opacity = '';
          card.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0)`;
        });
      } else {
        communityInkSection.classList.remove('is_mobile_s2_active');
        communityInkSection.classList.toggle('is_ornament_revealed', s2p >= 0.02);

        if (s2p >= 0.44) {
          communityInkSection.classList.add('is_cards_revealed');
          initiativeCards.forEach((card) => {
            if (!card) return;
            card.classList.remove('is_mobile_step_vis');
            card.style.removeProperty('--m-step-op');
            card.style.opacity = '';
            card.style.transform = '';
          });
        } else {
          communityInkSection.classList.remove('is_cards_revealed');
          const allCardsOpacity = easeInOutSine(clamp01((s2p - 0.18) / 0.26)).toFixed(3);
          initiativeCards.forEach((card) => {
            if (!card) return;
            card.classList.remove('is_mobile_step_vis');
            card.style.removeProperty('--m-step-op');
            card.style.opacity = allCardsOpacity;
            card.style.transform = 'none';
          });
        }
      }
    }

    function stepTransitionScrub(ts) {
      scrubRafId = 0;
      const dt = scrubLastTs ? Math.min(0.05, (ts - scrubLastTs) / 1000) : 1 / 60;
      scrubLastTs = ts;

      targetP = computeTransitionProgress();
      targetS2P = computeSec2StickyProgress();
      const diff = targetP - currentP;
      const diffS2 = targetS2P - currentS2P;
      const smooth = 1 - Math.exp(-9.5 * dt);

      // 빠른 상단 복귀(급격한 휠업·TOP 이동) 시 어두운 보텍스 터널/영상 끝단을 스치지 않고 즉시 메인으로 스냅
      if (targetP <= 0.14 && currentP - targetP > 0.12) {
        currentP = targetP;
      } else {
        currentP = Math.abs(diff) < 0.0005 ? targetP : currentP + diff * smooth;
      }
      currentS2P = Math.abs(diffS2) < 0.0005 ? targetS2P : currentS2P + diffS2 * smooth;

      renderTransition(currentP, currentS2P, ts);

      const videoPlaying = portalDiveVideo && !portalDiveVideo.paused;
      if (Math.abs(diff) >= 0.0005 || Math.abs(diffS2) >= 0.0005 || videoPlaying) {
        scrubRafId = window.requestAnimationFrame(stepTransitionScrub);
      } else {
        scrubLastTs = 0;
      }
    }

    function scheduleTransitionScrub() {
      targetP = computeTransitionProgress();
      targetS2P = computeSec2StickyProgress();
      if (!scrubRafId) {
        scrubLastTs = 0;
        scrubRafId = window.requestAnimationFrame(stepTransitionScrub);
      }
    }

    measureAndCacheLayout();
    currentP = computeTransitionProgress();
    targetP = currentP;
    currentS2P = computeSec2StickyProgress();
    targetS2P = currentS2P;
    renderTransition(currentP, currentS2P, performance.now());

    if (portalDiveVideo) {
      portalDiveVideo.addEventListener('loadedmetadata', () => {
        renderTransition(currentP, currentS2P, performance.now());
      });
    }

    let resizeTimer = 0;
    window.addEventListener(
      'resize',
      () => {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(() => {
          measureAndCacheLayout();
          currentP = computeTransitionProgress();
          targetP = currentP;
          currentS2P = computeSec2StickyProgress();
          targetS2P = currentS2P;
          renderTransition(currentP, currentS2P, performance.now());
        }, 80);
      },
      { passive: true }
    );
    window.addEventListener('scroll', scheduleTransitionScrub, { passive: true });
  }

  /* ========================================================================
     스텔라 별빛 스크롤 라인: 스크롤 위/아래 양방향 물 흐르듯 그려지는 별빛 궤적
     ======================================================================== */
  const stellarTrackSvgs = Array.from(document.querySelectorAll('[data-stellar-track]'));
  if (stellarTrackSvgs.length > 0 && !prefersReducedMotionGlobal) {
    const stellarTracks = stellarTrackSvgs
      .map((svg) => {
        const section = svg.closest('section');
        const mainPath = svg.querySelector('.stellar_path_main');
        const glowPath = svg.querySelector('.stellar_path_glow');
        const corePath = svg.querySelector('.stellar_path_core');
        const sparklePath = svg.querySelector('.stellar_path_sparkle');
        const cometHead = svg.querySelector('.stellar_comet_head');
        if (!section || !mainPath) return null;

        const totalLen = mainPath.getTotalLength();
        [mainPath, glowPath, corePath].forEach((p) => {
          if (!p) return;
          p.style.strokeDasharray = `${totalLen}`;
          p.style.strokeDashoffset = `${totalLen}`;
        });
        if (sparklePath) {
          sparklePath.style.opacity = '0';
        }

        return {
          section,
          mainPath,
          glowPath,
          corePath,
          sparklePath,
          cometHead,
          totalLen,
          currentP: 0,
          targetP: 0
        };
      })
      .filter(Boolean);

    let stellarRafId = 0;
    let stellarLastTs = 0;

    const recommendRowsSection = document.getElementById('recommend_section');
    const recommendProductRows = recommendRowsSection
      ? Array.from(recommendRowsSection.querySelectorAll('.product_row'))
      : [];
    if (recommendRowsSection && recommendProductRows.length > 0) {
      recommendRowsSection.classList.add('is_rows_ready');
    }

    function computeTrackProgress(section) {
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 900;

      // 4번 섹션: 3번 섹션 별이 경계(vh * 0.52)에 100% 도착한 순간부터 정확히 이어받아 출발
      if (section.id === 'recommend_section') {
        const handoffY = vh * 0.52;
        if (rect.top > handoffY) return 0;
        const focusYInSvg = ((handoffY - rect.top) / Math.max(1, rect.height)) * 3000;
        const raw = focusYInSvg / 2500;
        return Math.max(0, Math.min(1, raw));
      }

      const startY = vh * 0.78;
      const endY = -rect.height + vh * 0.35;
      const raw = (startY - rect.top) / Math.max(1, startY - endY);
      return Math.max(0, Math.min(1, raw));
    }

    function applyTrackProgress(track, p) {
      const drawLen = track.totalLen * p;
      const offset = track.totalLen - drawLen;

      track.mainPath.style.strokeDashoffset = `${offset.toFixed(1)}`;
      if (track.glowPath) track.glowPath.style.strokeDashoffset = `${offset.toFixed(1)}`;
      if (track.corePath) track.corePath.style.strokeDashoffset = `${offset.toFixed(1)}`;

      if (track.sparklePath) {
        track.sparklePath.style.opacity = p > 0.04 ? Math.min(0.85, p * 1.4).toFixed(3) : '0';
      }

      if (track.cometHead) {
        // 스크롤을 내리기 전(p <= 0.015)에는 경계 아래로 미리 삐죽 보이지 않도록 완전히 숨김
        if (p > 0.015 && p < 0.996) {
          const pt = track.mainPath.getPointAtLength(drawLen);
          track.cometHead.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
          track.cometHead.setAttribute('opacity', '1');
        } else {
          track.cometHead.setAttribute('opacity', '0');
        }
      }

      // 4번 섹션: 별빛이 각 상품 제목 위(y = 85 + i * 400)에 도달하면 해당 상품이 서서히 등장
      if (track.section.id === 'recommend_section' && recommendProductRows.length > 0) {
        const currentY = drawLen;
        for (let idx = 0; idx < recommendProductRows.length; idx += 1) {
          const triggerY = 85 + idx * 400;
          recommendProductRows[idx].classList.toggle('is_row_revealed', currentY >= triggerY);
        }
      }
    }

    function stepStellarLines(ts) {
      stellarRafId = 0;
      const dt = stellarLastTs ? Math.min(0.05, (ts - stellarLastTs) / 1000) : 1 / 60;
      stellarLastTs = ts;

      const smooth = 1 - Math.exp(-8.8 * dt);
      let needsMore = false;

      for (let i = 0; i < stellarTracks.length; i += 1) {
        const track = stellarTracks[i];
        const rect = track.section.getBoundingClientRect();
        const vh = window.innerHeight || 900;
        const isNearViewport = rect.bottom >= -320 && rect.top <= vh + 320;

        track.targetP = computeTrackProgress(track.section);
        const diff = track.targetP - track.currentP;

        if (!isNearViewport && Math.abs(diff) < 0.001) {
          continue;
        }

        if (Math.abs(diff) < 0.0006) {
          track.currentP = track.targetP;
        } else {
          track.currentP += diff * smooth;
          needsMore = true;
        }
        applyTrackProgress(track, track.currentP);
      }

      if (needsMore) {
        stellarRafId = window.requestAnimationFrame(stepStellarLines);
      } else {
        stellarLastTs = 0;
      }
    }

    function scheduleStellarLines() {
      if (window.innerWidth <= 1180) return;
      if (!stellarRafId) {
        stellarLastTs = 0;
        stellarRafId = window.requestAnimationFrame(stepStellarLines);
      }
    }

    // 초기 동기화
    stellarTracks.forEach((track) => {
      track.currentP = computeTrackProgress(track.section);
      track.targetP = track.currentP;
      applyTrackProgress(track, track.currentP);
    });

    window.addEventListener('scroll', scheduleStellarLines, { passive: true });
    window.addEventListener('resize', scheduleStellarLines, { passive: true });
    window.addEventListener('stellar:sync', scheduleStellarLines);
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
  let startCardsLoop = null;
  let startParticlesLoop = null;

  if (recommendedSection && 'IntersectionObserver' in window) {
    const visObserver = new IntersectionObserver(
      (entries) => {
        isSectionVisible = entries[0].isIntersecting;
        if (isSectionVisible) {
          if (startCardsLoop) startCardsLoop();
          if (startParticlesLoop) startParticlesLoop();
        }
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
    let stageCx = 960;
    let stageCy = 540;
    let orbitAspect = 1.92;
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
        startDeltaX: 0,
        startDeltaY: 0,
        orbitDeltaX: 0,
        orbitDeltaY: 0,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0
      };
    });

    function cacheCardBaseCenters() {
      const isCompact = window.innerWidth <= 1180;
      const isPhone = window.innerWidth <= 768;
      let compactRy = 0;
      if (isCompact) {
        stageCx = (recommendedStage.offsetWidth || window.innerWidth) * 0.5;
        stageCy = (recommendedStage.offsetHeight || (isPhone ? 500 : 760)) * 0.5;
        const orbitRx = isPhone
          ? Math.max(80, Math.min(stageCx - 42, 145))
          : Math.max(180, stageCx - 95);
        compactRy = isPhone
          ? Math.max(76, Math.min(orbitRx * 0.68, 102))
          : Math.min(stageCy - 85, orbitRx / 1.65);
        orbitAspect = orbitRx / compactRy;
      } else {
        stageCx = 960;
        stageCy = 540;
        orbitAspect = 1.92;
      }

      cardStates.forEach((state, idx) => {
        state.baseX = state.el.offsetLeft + state.el.offsetWidth * 0.5;
        state.baseY = state.el.offsetTop + state.el.offsetHeight * 0.5;
        state.relX = state.baseX - stageCx;
        state.relY = state.baseY - stageCy;
        if (isCompact) {
          state.orbitR = compactRy;
          state.startAngle = (idx / cardStates.length) * Math.PI * 2 - Math.PI * 0.5;
          state.startDeltaX = Math.cos(state.startAngle) * state.orbitR * orbitAspect - state.relX;
          state.startDeltaY = Math.sin(state.startAngle) * state.orbitR - state.relY;
        } else {
          const nx = state.relX / orbitAspect;
          const ny = state.relY;
          state.orbitR = Math.hypot(nx, ny);
          state.startAngle = Math.atan2(ny, nx);
          state.startDeltaX = 0;
          state.startDeltaY = 0;
        }
      });
    }

    cacheCardBaseCenters();
    window.addEventListener('resize', cacheCardBaseCenters, { passive: true });

    let orbitAngle = 0;
    let orbitRamp = 0;
    let lastPointerX = null;
    let lastPointerY = null;

    // 3번 섹션 카드 궤도를 뒤쪽에서 계속 부드럽게 회전하는 별빛
    const orbitStarTail = document.getElementById('orbit_star_tail');
    const orbitStarTailGlow = document.getElementById('orbit_star_tail_glow');
    const orbitStarHead = document.getElementById('orbit_star_head');

    const SVG_CX = 960;
    const SVG_CY = 540;
    const ORBIT_STAR_RX = 640;
    const ORBIT_STAR_RY = 335;
    let starOrbitAngle = -Math.PI * 0.35;

    function updateRecommendedOrbitStar() {
      if (!orbitStarTail || !orbitStarTailGlow || !orbitStarHead) return;
      if (!hasEntered) {
        orbitStarHead.setAttribute('opacity', '0');
        orbitStarTail.style.opacity = '0';
        orbitStarTailGlow.style.opacity = '0';
        return;
      }

      // 스크롤 여부와 관계없이 카드 뒤쪽 타원 궤도를 시계방향으로 계속 회전
      starOrbitAngle += 0.015;

      const tailSpan = 0.72;
      const segments = 18;
      let d = '';
      for (let i = 0; i <= segments; i += 1) {
        const a = starOrbitAngle - tailSpan * (1 - i / segments);
        const x = SVG_CX + Math.cos(a) * ORBIT_STAR_RX;
        const y = SVG_CY + Math.sin(a) * ORBIT_STAR_RY;
        d += i === 0 ? `M ${x.toFixed(1)} ${y.toFixed(1)}` : ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
      }
      orbitStarTail.setAttribute('d', d);
      orbitStarTailGlow.setAttribute('d', d);
      orbitStarTail.style.opacity = '0.9';
      orbitStarTailGlow.style.opacity = '0.24';

      const hx = SVG_CX + Math.cos(starOrbitAngle) * ORBIT_STAR_RX;
      const hy = SVG_CY + Math.sin(starOrbitAngle) * ORBIT_STAR_RY;
      orbitStarHead.setAttribute('transform', `translate(${hx.toFixed(1)}, ${hy.toFixed(1)})`);
      orbitStarHead.setAttribute('opacity', '1');
    }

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
      if (isSectionVisible) {
        updateRecommendedOrbitStar();
      }

      if (isSectionVisible && hasEntered) {
        const elapsed = now - enterStartTime;

        if (!entranceComplete) {
          for (let i = 0; i < cardStates.length; i += 1) {
            const state = cardStates[i];
            const rawT = (elapsed - state.enterDelay) / ENTER_DURATION;
            const sx = state.startDeltaX.toFixed(1);
            if (rawT <= 0) {
              const sy = (state.startDeltaY + 140).toFixed(1);
              state.el.style.opacity = '0';
              state.el.style.transform = `translate3d(${sx}px, ${sy}px, var(--base-z)) rotateZ(var(--base-rot)) scale(0.8)`;
            } else if (rawT < 1) {
              const eased = easeOutBack(rawT);
              const popY = state.startDeltaY + (1 - eased) * 140;
              const popScale = 0.8 + eased * 0.2;
              const popOpacity = Math.min(1, rawT * 2.2);
              state.el.style.opacity = popOpacity.toFixed(3);
              state.el.style.transform = `translate3d(${sx}px, ${popY.toFixed(1)}px, var(--base-z)) rotateZ(var(--base-rot)) scale(${popScale.toFixed(3)})`;
            } else {
              const sy = state.startDeltaY.toFixed(1);
              state.el.style.opacity = '1';
              state.el.style.transform = `translate3d(${sx}px, ${sy}px, var(--base-z)) rotateZ(var(--base-rot))`;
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
            const orbitX = Math.cos(curAngle) * state.orbitR * orbitAspect;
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

      if (isSectionVisible) {
        cardsRafId = window.requestAnimationFrame(animatePushedCards);
      } else {
        cardsRafId = 0;
      }
    }

    let cardsRafId = 0;
    startCardsLoop = () => {
      if (!cardsRafId && isSectionVisible) {
        cardsRafId = window.requestAnimationFrame(animatePushedCards);
      }
    };
    if (isSectionVisible) startCardsLoop();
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

      if (isSectionVisible) {
        particlesRafId = window.requestAnimationFrame(renderParticles);
      } else {
        particlesRafId = 0;
      }
    }

    let particlesRafId = 0;
    startParticlesLoop = () => {
      if (!particlesRafId && isSectionVisible) {
        particlesRafId = window.requestAnimationFrame(renderParticles);
      }
    };
    if (isSectionVisible) startParticlesLoop();
  }

  /* ========================================================================
     3→4번 섹션 중앙 원형 글로우 스크롤 하강 & 4번 섹션 하단 Sticky 피날레(원 하강 소멸→플리가 구체 들고 등장→버튼 등장)
     ======================================================================== */
  const centerGlowOrb = document.getElementById('recommended_center_glow');
  const recommendSectionEl = document.getElementById('recommend_section');
  const productListContainerEl = recommendSectionEl
    ? recommendSectionEl.querySelector('.product_list_container')
    : null;
  const recommendRowsForOrb = recommendSectionEl
    ? Array.from(recommendSectionEl.querySelectorAll('.product_row'))
    : [];
  const productListEl = recommendSectionEl
    ? recommendSectionEl.querySelector('.product_list')
    : null;
  const recommendMoreBtn = recommendSectionEl
    ? recommendSectionEl.querySelector('.recommend_more_btn')
    : null;
  const recommendMoreStage = recommendMoreBtn
    ? recommendMoreBtn.querySelector('.recommend_more_stage')
    : null;
  const recommendOrbSolo = recommendMoreBtn
    ? recommendMoreBtn.querySelector('.recommend_orb_solo')
    : null;
  const recommendMoreCatImg = recommendMoreBtn
    ? recommendMoreBtn.querySelector('.recommend_more_cat_img')
    : null;
  const recommendMorePill = recommendMoreBtn
    ? recommendMoreBtn.querySelector('.recommend_more_pill')
    : null;
  if (recommendMoreBtn) {
    recommendMoreBtn.addEventListener('click', (event) => {
      const href = recommendMoreBtn.getAttribute('href');
      if (!href || href === '#none' || href === '#') {
        event.preventDefault();
      }
    });
  }
  const searchInsightsSectionEl = document.getElementById('product_search_insights_section');
  const orbShatterCanvas = document.getElementById('orb_shatter_canvas');
  const insightsBgImgEl = searchInsightsSectionEl
    ? searchInsightsSectionEl.querySelector('.insights_bg_img')
    : null;
  const insightsStarlightEl = searchInsightsSectionEl
    ? searchInsightsSectionEl.querySelector('.insights_starlight_layer')
    : null;
  const insightsSearchFormEl = document.getElementById('quick_search_form');
  const insightsPanelEls = searchInsightsSectionEl
    ? Array.from(searchInsightsSectionEl.querySelectorAll('.insights_panel'))
    : [];
  const productFinderSectionEl = document.getElementById('product_finder_section');
  const productFinderStageEl = productFinderSectionEl
    ? productFinderSectionEl.querySelector('.product_finder_sticky_stage')
    : null;
  const productFinderContentEl = productFinderSectionEl
    ? productFinderSectionEl.querySelector('.product_finder_content')
    : null;

  if (centerGlowOrb && recommendedSection && recommendSectionEl) {
    let sec3CenterY = 0;
    let sec4TopInMain = 0;
    let stickyStartScrollY = 0;
    let stickyRunway = 900;
    let stickyEndScrollY = 0;
    let s5StickyStartY = 0;
    let s5StickyRunway = 900;
    let s6StickyStartY = 0;
    let s6RevealSpan = 450;
    let useStickyFinale = true;
    let rowTriggerYs = [];
    let currentRelY = 0;
    let targetRelY = 0;
    let currentOrbOpacity = 1;
    let targetOrbOpacity = 1;
    let currentPliT = 0;
    let targetPliT = 0;
    let currentPillT = 0;
    let targetPillT = 0;
    let currentIsolateT = 0;
    let targetIsolateT = 0;
    let currentFadeAwayT = 0;
    let targetFadeAwayT = 0;
    let currentS5P = 0;
    let targetS5P = 0;
    let orbRafId = 0;
    let orbLastTs = 0;

    // 60FPS 크리스탈 파편 폭발 Canvas (사전 할당으로 GC Zero, 진행률 변경 시에만 렌더)
    const shatterCtx = orbShatterCanvas ? orbShatterCanvas.getContext('2d') : null;
    let shatterW = 0;
    let shatterH = 0;
    let shatterDpr = 1;
    let lastDrawnShatterP = -1;

    // 결정론적 난수 (매번 동일한 미려한 파편 구도)
    let shardSeed = 20261222;
    function nextRand() {
      shardSeed = (shardSeed * 1664525 + 1013904223) % 4294967296;
      return shardSeed / 4294967296;
    }

    const SHARD_COLORS = [
      'rgba(255, 255, 255, ',
      'rgba(232, 224, 255, ',
      'rgba(196, 188, 255, ',
      'rgba(165, 208, 255, ',
      'rgba(190, 152, 255, ',
      'rgba(218, 236, 255, ',
      'rgba(224, 180, 255, '
    ];

    const crystalShards = Array.from({ length: 108 }, (_, idx) => {
      const angle = (idx / 108) * Math.PI * 2 + (nextRand() - 0.5) * 0.24;
      const layer = nextRand(); // 0=원경, 1=근경(카메라 쪽으로 크게 날아옴)
      const speed = 0.28 + Math.pow(layer, 0.7) * 1.15 + nextRand() * 0.25;
      const baseSize = 7 + Math.pow(layer, 1.55) * 38;
      const aspect = 0.42 + nextRand() * 0.95;
      const delay = nextRand() * 0.14;
      const startR = 16 + nextRand() * 115;
      const rot0 = nextRand() * Math.PI * 2;
      const rotSpeed = (nextRand() - 0.5) * 4.8;
      const colorPrefix = SHARD_COLORS[Math.floor(nextRand() * SHARD_COLORS.length)];
      const maxAlpha = 0.32 + nextRand() * 0.54;
      const v1x = (nextRand() - 0.5) * 0.45;
      const v2y = (nextRand() - 0.5) * 0.45;
      return { angle, layer, speed, baseSize, aspect, delay, startR, rot0, rotSpeed, colorPrefix, maxAlpha, v1x, v2y };
    });

    const starDustMotes = Array.from({ length: 44 }, () => {
      const angle = nextRand() * Math.PI * 2;
      const speed = 0.2 + nextRand() * 0.95;
      const radius = 1.4 + nextRand() * 2.8;
      const delay = nextRand() * 0.12;
      const startR = 12 + nextRand() * 120;
      const maxAlpha = 0.45 + nextRand() * 0.5;
      return { angle, speed, radius, delay, startR, maxAlpha };
    });

    function resizeShatterCanvas() {
      if (!orbShatterCanvas || !shatterCtx) return;
      const rect = orbShatterCanvas.getBoundingClientRect();
      shatterW = Math.max(1, Math.round(rect.width || window.innerWidth));
      shatterH = Math.max(1, Math.round(rect.height || window.innerHeight));
      shatterDpr = window.innerWidth <= 768 ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      orbShatterCanvas.width = Math.round(shatterW * shatterDpr);
      orbShatterCanvas.height = Math.round(shatterH * shatterDpr);
      shatterCtx.setTransform(shatterDpr, 0, 0, shatterDpr, 0, 0);
      lastDrawnShatterP = -1;
    }

    function drawOrbShatter(s5p) {
      if (!orbShatterCanvas || !shatterCtx) return;
      // 0% 이하 또는 파편 완전 소멸(48%) 이후에는 Canvas 비활성화해 GPU/CPU 부하 0 유지
      if (s5p <= 0.0005 || s5p >= 0.48) {
        if (lastDrawnShatterP !== 0) {
          shatterCtx.clearRect(0, 0, shatterW, shatterH);
          orbShatterCanvas.style.visibility = 'hidden';
          lastDrawnShatterP = 0;
        }
        return;
      }

      if (Math.abs(s5p - lastDrawnShatterP) < 0.0004) return;
      lastDrawnShatterP = s5p;
      orbShatterCanvas.style.visibility = 'visible';

      const ctx = shatterCtx;
      ctx.clearRect(0, 0, shatterW, shatterH);

      const cx = shatterW * 0.5;
      const cy = shatterH * 0.5;
      const diag = Math.hypot(cx, cy);

      // 1) 0% ~ 14%: 중앙 발광 구체(280px) 짧게 응축 후 즉시 섬광과 함께 파편화 시작
      if (s5p < 0.16) {
        const chargeT = clamp01Orb(s5p / 0.04);
        const burstT = clamp01Orb((s5p - 0.02) / 0.12);
        const orbAlpha = 1 - easeOutCubicOrb(burstT);
        const coreR = 140 * (1 + chargeT * 0.10 + burstT * 0.25);

        if (orbAlpha > 0.004) {
          // 바깥 은은한 발광 후광
          const haloR = coreR * 2.55;
          const haloGrad = ctx.createRadialGradient(cx, cy, coreR * 0.1, cx, cy, haloR);
          haloGrad.addColorStop(0, `rgba(255, 255, 255, ${(0.95 * orbAlpha).toFixed(3)})`);
          haloGrad.addColorStop(0.32, `rgba(196, 188, 255, ${(0.44 * orbAlpha).toFixed(3)})`);
          haloGrad.addColorStop(0.58, `rgba(165, 208, 255, ${(0.24 * orbAlpha).toFixed(3)})`);
          haloGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = haloGrad;
          ctx.beginPath();
          ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
          ctx.fill();

          // 구체 본체 (VS Code 동일 순백 → 연라벤더 → 연하늘)
          const bodyGrad = ctx.createRadialGradient(cx - coreR * 0.14, cy - coreR * 0.14, coreR * 0.05, cx, cy, coreR);
          bodyGrad.addColorStop(0, `rgba(255, 255, 255, ${(0.96 * orbAlpha).toFixed(3)})`);
          bodyGrad.addColorStop(0.55, `rgba(204, 196, 255, ${(0.82 * orbAlpha).toFixed(3)})`);
          bodyGrad.addColorStop(0.88, `rgba(174, 212, 255, ${(0.76 * orbAlpha).toFixed(3)})`);
          bodyGrad.addColorStop(0.97, `rgba(255, 255, 255, ${(0.92 * orbAlpha).toFixed(3)})`);
          bodyGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = bodyGrad;
          ctx.beginPath();
          ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 2) 2% ~ 24%: 깨지는 순간 중앙에서 부드럽게 퍼지는 백색-라벤더 파동 링
      if (s5p >= 0.02 && s5p <= 0.25) {
        const ringT = clamp01Orb((s5p - 0.02) / 0.22);
        const ringR = 110 + easeOutCubicOrb(ringT) * (diag * 0.58);
        const ringAlpha = Math.sin(ringT * Math.PI) * 0.42;
        if (ringAlpha > 0.005) {
          ctx.strokeStyle = `rgba(216, 210, 255, ${ringAlpha.toFixed(3)})`;
          ctx.lineWidth = 2.5 * (1 - ringT * 0.6);
          ctx.beginPath();
          ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // 3) 2% ~ 46%: 108개 반투명 삼각 크리스탈 파편이 3D 원근감으로 폭발 후 46%에서 완전히 소멸
      if (s5p >= 0.02) {
        const rawBurst = clamp01Orb((s5p - 0.02) / 0.44);
        for (let i = 0; i < crystalShards.length; i += 1) {
          const s = crystalShards[i];
          const lt = clamp01Orb((rawBurst - s.delay) / Math.max(0.15, 1 - s.delay));
          if (lt <= 0.002 || lt >= 0.998) continue;

          const easeT = 1 - Math.pow(1 - lt, 2.35);
          const dist = s.startR + easeT * diag * s.speed;
          const x = cx + Math.cos(s.angle) * dist;
          const y = cy + Math.sin(s.angle) * dist;

          // 근경 파편일수록 카메라로 다가오며 커지는 원근 스케일
          const scale = 0.35 + easeT * (0.75 + s.layer * 1.45);
          const r = s.baseSize * scale;
          const fadeIn = clamp01Orb(lt / 0.12);
          const fadeOut = 1 - clamp01Orb((lt - 0.48) / 0.52);
          const alpha = s.maxAlpha * fadeIn * fadeOut;
          if (alpha <= 0.01) continue;

          const rot = s.rot0 + easeT * s.rotSpeed;
          const cosR = Math.cos(rot);
          const sinR = Math.sin(rot);

          // 회전된 삼각형 꼭짓점 직접 계산 (ctx.save/restore 절약)
          const p0x = s.v1x * r;
          const p0y = -r;
          const p1x = r * s.aspect;
          const p1y = (0.55 + s.v2y) * r;
          const p2x = -r * 0.78;
          const p2y = (0.68 - s.v2y * 0.5) * r;

          ctx.fillStyle = `${s.colorPrefix}${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(x + p0x * cosR - p0y * sinR, y + p0x * sinR + p0y * cosR);
          ctx.lineTo(x + p1x * cosR - p1y * sinR, y + p1x * sinR + p1y * cosR);
          ctx.lineTo(x + p2x * cosR - p2y * sinR, y + p2x * sinR + p2y * cosR);
          ctx.closePath();
          ctx.fill();

          // 밝은 크리스탈 단면 하이라이트 테두리
          if (s.layer > 0.42 && alpha > 0.14) {
            ctx.strokeStyle = `rgba(255, 255, 255, ${(alpha * 0.55).toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }

        // 미세 별빛 가루(Starlight Dust)
        for (let i = 0; i < starDustMotes.length; i += 1) {
          const m = starDustMotes[i];
          const lt = clamp01Orb((rawBurst - m.delay) / Math.max(0.15, 1 - m.delay));
          if (lt <= 0.002 || lt >= 0.998) continue;

          const easeT = 1 - Math.pow(1 - lt, 2.0);
          const dist = m.startR + easeT * diag * m.speed;
          const x = cx + Math.cos(m.angle) * dist;
          const y = cy + Math.sin(m.angle) * dist;
          const alpha = m.maxAlpha * clamp01Orb(lt / 0.12) * (1 - clamp01Orb((lt - 0.55) / 0.45));
          if (alpha <= 0.01) continue;

          ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, m.radius * (0.6 + easeT * 0.6), 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    function clamp01Orb(v) {
      return v < 0 ? 0 : v > 1 ? 1 : v;
    }

    function easeOutCubicOrb(t) {
      return 1 - Math.pow(1 - t, 3);
    }

    function easeInOutSineOrb(t) {
      return -(Math.cos(Math.PI * t) - 1) / 2;
    }

    function measureCenterGlowBounds() {
      const vh = window.innerHeight || 900;

      sec3CenterY = recommendedSection.offsetTop + recommendedSection.offsetHeight * 0.5;
      sec4TopInMain = recommendSectionEl.offsetTop;

      useStickyFinale = window.innerWidth > 1180 && !prefersReducedMotion && Boolean(productListContainerEl);

      if (searchInsightsSectionEl) {
        searchInsightsSectionEl.classList.toggle('is_shatter_ready', useStickyFinale);
      }
      if (productFinderSectionEl) {
        productFinderSectionEl.classList.toggle('is_star_emerge_ready', useStickyFinale);
      }

      if (useStickyFinale && productListContainerEl) {
        const containerH = productListContainerEl.offsetHeight || 6667;
        const sec4PadTop = parseFloat(window.getComputedStyle(recommendSectionEl).paddingTop) || 40;
        const stickyTopVal = vh - containerH;
        productListContainerEl.style.setProperty('--recommend-sticky-top', `${stickyTopVal}px`);

        const mainDocTop = mainContentEl ? mainContentEl.getBoundingClientRect().top + window.scrollY : 0;
        const sec4DocTop = mainDocTop + sec4TopInMain;
        stickyStartScrollY = sec4DocTop + sec4PadTop + containerH - vh;
        if (searchInsightsSectionEl) {
          // 4번 섹션 종료(stickyEndScrollY)와 5번 섹션 고정 시작(s5StickyStartY)을 1px 오차 없이 맞물리게 해 100vh 빈 대기 구간 제거
          const sec5DocTop = mainDocTop + searchInsightsSectionEl.offsetTop;
          s5StickyStartY = sec5DocTop;
          s5StickyRunway = Math.max(1, searchInsightsSectionEl.offsetHeight - vh);
          stickyEndScrollY = s5StickyStartY;
          stickyRunway = Math.max(1, stickyEndScrollY - stickyStartScrollY);
        } else {
          stickyRunway = Math.max(1, recommendSectionEl.offsetHeight - sec4PadTop - vh - containerH);
          stickyEndScrollY = stickyStartScrollY + stickyRunway;
        }

        if (productFinderSectionEl) {
          s6StickyStartY = mainDocTop + productFinderSectionEl.offsetTop;
          s6RevealSpan = Math.max(1, (productFinderSectionEl.offsetHeight - vh) * 0.45);
        }

        rowTriggerYs = recommendRowsForOrb.map((row) => {
          return sec4TopInMain + sec4PadTop + row.offsetTop + row.offsetHeight * 0.25;
        });
      } else {
        rowTriggerYs = recommendRowsForOrb.map((row) => {
          return sec4TopInMain + row.offsetTop + row.offsetHeight * 0.25;
        });
      }

      resizeShatterCanvas();
    }

    function computeCenterGlowTargets() {
      const liveSec3CenterY = recommendedSection.offsetTop + recommendedSection.offsetHeight * 0.5;
      if (Math.abs(liveSec3CenterY - sec3CenterY) > 1) {
        measureCenterGlowBounds();
      }

      const mainRect = mainContentEl ? mainContentEl.getBoundingClientRect() : { top: 0 };
      const vh = window.innerHeight || 900;
      const scrollY = window.scrollY;
      const viewCenterInMain = -mainRect.top + vh * 0.5;

      if (!useStickyFinale) {
        const y = Math.max(sec3CenterY, viewCenterInMain);
        const sec4EndY = sec4TopInMain + recommendSectionEl.offsetHeight;
        let orbOpacity = 1;
        let orbRelY = Math.min(sec4EndY, y) - viewCenterInMain;
        let compactPliT = 0;
        let compactPillT = 0;
        if (recommendMoreBtn) {
          const btnRect = recommendMoreBtn.getBoundingClientRect();
          // 1단계: 구체가 아래로 완전히 내려가며 소멸 (btnRect.top: 86vh -> 50vh)
          const orbDropT = clamp01Orb((vh * 0.86 - btnRect.top) / Math.max(120, vh * 0.36));
          orbRelY = (Math.min(sec4EndY, y) - viewCenterInMain) + orbDropT * (vh * 0.48);
          orbOpacity = 1 - clamp01Orb((orbDropT - 0.35) / 0.65);

          // 2단계: 구체가 완전히 사라진 뒤(btnRect.top < 48vh) 고양이가 아래에서 위로 등장해 자연스럽게 유지
          const revealP = clamp01Orb((vh * 0.48 - btnRect.top) / Math.max(110, vh * 0.22));
          compactPliT = easeOutCubicOrb(revealP);
          compactPillT = easeOutCubicOrb(clamp01Orb((revealP - 0.35) / 0.55));
        } else {
          const fadeT = clamp01Orb((y - (sec4EndY - 360)) / 240);
          orbOpacity = 1 - fadeT;
        }
        return {
          viewCenterInMain,
          relY: orbRelY,
          opacity: orbOpacity,
          pliT: compactPliT,
          pillT: compactPillT,
          isolateT: 0,
          fadeAwayT: 0,
          s5p: 1
        };
      }

      // Phase A: Sticky 고정 전 (3번 섹션 정중앙 고정 → 4번 섹션 상품들 따라 화면 정중앙 하강)
      if (scrollY <= stickyStartScrollY) {
        const relY = viewCenterInMain < sec3CenterY ? sec3CenterY - viewCenterInMain : 0;
        return { viewCenterInMain, relY, opacity: 1, pliT: 0, pillT: 0, isolateT: 0, fadeAwayT: 0, s5p: 0 };
      }

      // Phase B: 4번 섹션 하단 Sticky 구간
      // 0% ~ 22%: 구체 화면 아래로 완전 하강 소멸
      // 22% ~ 34%: 여운 대기 구간
      // 34% ~ 50%: 플리가 구체를 들고 아래에서 위로 등장
      // 50% ~ 60%: 구체 정중앙에 '추가 상품 보러가기 →' 등장
      // 60% ~ 74%: 클릭/호버 감상 머무름 구간
      // 74% ~ 100%: 연금 우대 리스트·고양이·버튼 퇴장 → 발광 구체만 남아 화면 정중앙(50vh)으로 이동
      if (scrollY < stickyEndScrollY) {
        const stickyP = clamp01Orb((scrollY - stickyStartScrollY) / stickyRunway);
        const dropT = clamp01Orb(stickyP / 0.22);
        const relY = dropT * (vh * 0.68);
        const opacity = 1 - clamp01Orb((dropT - 0.52) / 0.48);
        const pliT = easeOutCubicOrb(clamp01Orb((stickyP - 0.34) / 0.16));
        const pillT = easeOutCubicOrb(clamp01Orb((stickyP - 0.50) / 0.10));
        const fadeAwayT = easeOutCubicOrb(clamp01Orb((stickyP - 0.74) / 0.14));
        const isolateT = easeInOutSineOrb(clamp01Orb((stickyP - 0.76) / 0.22));
        return { viewCenterInMain, relY, opacity, pliT, pillT, isolateT, fadeAwayT, s5p: 0 };
      }

      // Phase C: 5번 섹션 Sticky 파편 폭발 → 별자리 배경 → 검색창 & 차트/리스트 순차 등장
      const s5p = clamp01Orb((scrollY - s5StickyStartY) / s5StickyRunway);
      return {
        viewCenterInMain,
        relY: sec4TopInMain + recommendSectionEl.offsetHeight - 360 - viewCenterInMain,
        opacity: 0,
        pliT: 1,
        pillT: 1,
        isolateT: 1,
        fadeAwayT: 1,
        s5p
      };
    }

    function applyCenterGlowState(y, opacity, pliT, pillT, isolateT, fadeAwayT, s5p, ts) {
      const pulse = prefersReducedMotion ? 1 : 1 + 0.045 * Math.sin((ts || 0) * 0.0012);
      const descentExpandT = easeInOutSineOrb(clamp01Orb((y - sec3CenterY) / 480));
      const orbScale = (1 + descentExpandT * 0.88) * pulse;
      centerGlowOrb.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${orbScale.toFixed(4)})`;
      centerGlowOrb.style.opacity = opacity.toFixed(3);
      centerGlowOrb.style.visibility = opacity <= 0.002 ? 'hidden' : 'visible';

      if (recommendRowsForOrb.length > 0 && !prefersReducedMotion) {
        const revealRefY = useStickyFinale && window.scrollY > stickyStartScrollY
          ? sec4TopInMain + (productListContainerEl ? productListContainerEl.offsetHeight : 7000)
          : y;
        for (let i = 0; i < recommendRowsForOrb.length; i += 1) {
          recommendRowsForOrb[i].classList.toggle('is_row_revealed', revealRefY >= rowTriggerYs[i]);
        }
      }

      // 4번 섹션 상단 상품 리스트(연금 우대 등): 고양이와 함께 부드럽게 페이드아웃
      if (productListEl && !prefersReducedMotion) {
        const listOp = 1 - fadeAwayT;
        productListEl.style.opacity = listOp.toFixed(3);
        productListEl.style.visibility = listOp <= 0.005 ? 'hidden' : 'visible';
      }

      if (recommendMoreBtn && !prefersReducedMotion) {
        const isInteractive = useStickyFinale
          ? (pliT > 0.35 && fadeAwayT < 0.25 && s5p <= 0.001)
          : (pliT > 0.35 && fadeAwayT < 0.25);
        recommendMoreBtn.classList.toggle('is_pli_revealed', isInteractive);
      }

      if (recommendMoreStage && !prefersReducedMotion) {
        const stageShiftY = (1 - pliT) * (useStickyFinale ? 220 : 120);
        if (useStickyFinale) {
          recommendMoreStage.style.opacity = pliT.toFixed(3);
          recommendMoreStage.style.visibility = '';
          recommendMoreStage.style.transform = `translate3d(0, ${stageShiftY.toFixed(1)}px, 0)`;
        } else {
          const compactScale = window.innerWidth <= 768 ? 0.49 : 0.74;
          const compactStageOp = pliT * (1 - fadeAwayT);
          recommendMoreStage.style.opacity = compactStageOp.toFixed(3);
          recommendMoreStage.style.visibility = compactStageOp <= 0.005 ? 'hidden' : 'visible';
          recommendMoreStage.style.transform = `translate3d(0, ${stageShiftY.toFixed(1)}px, 0) scale(${compactScale})`;
        }
      }

      // 고양이 단독 레이어: 퇴장 시 아래로 살짝 내려가며 사라짐
      if (recommendMoreCatImg && !prefersReducedMotion) {
        const catOp = 1 - fadeAwayT;
        recommendMoreCatImg.style.opacity = catOp.toFixed(3);
        recommendMoreCatImg.style.visibility = catOp <= 0.005 ? 'hidden' : 'visible';
      }

      // 구체 단독 레이어: 고양이가 사라진 뒤 화면 정중앙(50vh)으로 이동 후, 5번 섹션이 상단에 완전히 고정된 순간(scrollY >= s5StickyStartY)에만 Canvas에 핸드오프
      const isSec5Pinned = useStickyFinale && window.scrollY >= s5StickyStartY - 1;
      if (recommendOrbSolo && !prefersReducedMotion) {
        if (isSec5Pinned && s5p > 0.0005) {
          recommendOrbSolo.style.opacity = '0';
          recommendOrbSolo.style.visibility = 'hidden';
        } else {
          const vh = window.innerHeight || 900;
          // Sticky 하단 기준 현재 구체의 화면 Y는 (vh - 647 + 338 = vh - 309), 목표는 화면 정중앙 (vh * 0.5)
          const deltaToCenterY = vh * 0.5 - (vh - 309);
          const soloY = isolateT * deltaToCenterY;
          const soloScale = 1 - isolateT * 0.42; // 484px -> 280px (파편 폭발 시작 구체와 1:1 일치)
          recommendOrbSolo.style.opacity = '1';
          recommendOrbSolo.style.visibility = 'visible';
          recommendOrbSolo.style.transform = `translate3d(-50%, calc(-50% + ${soloY.toFixed(1)}px), 0) scale(${soloScale.toFixed(4)})`;
        }
      }

      if (recommendMorePill && !prefersReducedMotion) {
        const pillOp = pillT * (1 - fadeAwayT);
        const pillShiftY = (1 - pillT) * 14;
        const pillScale = 0.94 + pillT * 0.06;
        recommendMorePill.style.opacity = pillOp.toFixed(3);
        recommendMorePill.style.visibility = pillOp <= 0.005 ? 'hidden' : 'visible';
        recommendMorePill.style.transform = `translate3d(-50%, calc(-50% + ${pillShiftY.toFixed(1)}px), 0) scale(${pillScale.toFixed(4)})`;
      }

      // 5번 섹션 전체 시퀀스:
      //   0~56%: 구체 파편 소멸 → 별자리 배경 → 검색창 & 양쪽 카드 등장
      //   56~78%: 검색창·행성 그래프·상품 목록이 100% 표시된 채 머무름
      //   78~98%: 검색창·양쪽 카드·배경이 서서히 사라짐
      //   6번 섹션 고정 완료(scrollY >= s6StickyStartY) 직후: 아래에서 올라오지 않고 정중앙 제자리에서 확대되며 등장
      if (useStickyFinale && searchInsightsSectionEl) {
        const effectiveS5P = isSec5Pinned ? s5p : 0;
        const s5AnimP = clamp01Orb(effectiveS5P / 0.56);
        const exitT = easeInOutSineOrb(clamp01Orb((effectiveS5P - 0.78) / 0.18));
        const finderRawP = productFinderSectionEl
          ? clamp01Orb((window.scrollY - s6StickyStartY) / s6RevealSpan)
          : 0;
        const finderEmergeT = easeOutCubicOrb(finderRawP);

        searchInsightsSectionEl.classList.toggle('is_shatter_active', isSec5Pinned && effectiveS5P > 0.0005 && exitT < 0.99);
        drawOrbShatter(s5AnimP);

        if (insightsBgImgEl) {
          const bgIn = easeInOutSineOrb(clamp01Orb((s5AnimP - 0.46) / 0.20));
          const bgOp = bgIn * (1 - exitT * 0.92);
          insightsBgImgEl.style.opacity = bgOp.toFixed(3);
          if (insightsStarlightEl) {
            insightsStarlightEl.style.opacity = (bgIn * (1 - exitT)).toFixed(3);
          }
        }

        if (insightsSearchFormEl) {
          const formIn = easeOutCubicOrb(clamp01Orb((s5AnimP - 0.68) / 0.12));
          const formOp = formIn * (1 - exitT);
          const formShiftY = (1 - formIn) * 32 - exitT * 20;
          insightsSearchFormEl.style.opacity = formOp.toFixed(3);
          insightsSearchFormEl.style.visibility = formOp <= 0.01 ? 'hidden' : 'visible';
          insightsSearchFormEl.style.pointerEvents = formOp <= 0.05 ? 'none' : 'auto';
          insightsSearchFormEl.style.transform = `translate3d(0, ${formShiftY.toFixed(1)}px, 0)`;
        }

        if (insightsPanelEls.length > 0) {
          const pIn = easeOutCubicOrb(clamp01Orb((s5AnimP - 0.76) / 0.14));
          const panelOpNum = pIn * (1 - exitT);
          const panelShift = ((1 - pIn) * 36 + exitT * 14).toFixed(1);
          const panelScale = (1 - exitT * 0.04).toFixed(4);
          const panelOp = panelOpNum.toFixed(3);
          const panelVis = panelOpNum <= 0.01 ? 'hidden' : 'visible';
          const panelPe = panelOpNum <= 0.05 ? 'none' : 'auto';
          for (let i = 0; i < insightsPanelEls.length; i += 1) {
            insightsPanelEls[i].style.opacity = panelOp;
            insightsPanelEls[i].style.visibility = panelVis;
            insightsPanelEls[i].style.pointerEvents = panelPe;
            insightsPanelEls[i].style.transform = `translate3d(0, ${panelShift}px, 0) scale(${panelScale})`;
          }
        }

        // 6번 섹션('내 상황에 맞게 체크해서 상품을 찾아보세요'): 상단에 완전히 고정된 뒤 정중앙 제자리에서 확대 등장
        if (productFinderStageEl && productFinderContentEl) {
          const stageOp = finderEmergeT;
          const contentScale = 0.82 + finderEmergeT * 0.18;
          productFinderStageEl.style.opacity = stageOp.toFixed(3);
          productFinderStageEl.style.visibility = stageOp <= 0.01 ? 'hidden' : 'visible';
          productFinderStageEl.style.pointerEvents = stageOp <= 0.05 ? 'none' : 'auto';
          productFinderContentEl.style.transform = `scale(${contentScale.toFixed(4)})`;
        }
      }
    }

    if (!prefersReducedMotion && recommendRowsForOrb.length > 0) {
      recommendSectionEl.classList.add('is_rows_ready');
    }

    measureCenterGlowBounds();
    const initTargets = computeCenterGlowTargets();
    currentRelY = initTargets.relY;
    targetRelY = initTargets.relY;
    currentOrbOpacity = initTargets.opacity;
    targetOrbOpacity = initTargets.opacity;
    currentPliT = initTargets.pliT;
    targetPliT = initTargets.pliT;
    currentPillT = initTargets.pillT;
    targetPillT = initTargets.pillT;
    currentIsolateT = initTargets.isolateT;
    targetIsolateT = initTargets.isolateT;
    currentFadeAwayT = initTargets.fadeAwayT;
    targetFadeAwayT = initTargets.fadeAwayT;
    currentS5P = initTargets.s5p;
    targetS5P = initTargets.s5p;
    applyCenterGlowState(
      initTargets.viewCenterInMain + currentRelY,
      currentOrbOpacity,
      currentPliT,
      currentPillT,
      currentIsolateT,
      currentFadeAwayT,
      currentS5P,
      0
    );

    if (!prefersReducedMotion) {
      function stepCenterGlow(ts) {
        orbRafId = 0;
        const dt = orbLastTs ? Math.min(0.05, (ts - orbLastTs) / 1000) : 1 / 60;
        orbLastTs = ts;

        const targets = computeCenterGlowTargets();
        targetRelY = targets.relY;
        targetOrbOpacity = targets.opacity;
        targetPliT = targets.pliT;
        targetPillT = targets.pillT;
        targetIsolateT = targets.isolateT;
        targetFadeAwayT = targets.fadeAwayT;
        targetS5P = targets.s5p;

        const smooth = 1 - Math.exp(-11.5 * dt);
        const diffRelY = targetRelY - currentRelY;
        const diffOp = targetOrbOpacity - currentOrbOpacity;
        const diffPli = targetPliT - currentPliT;
        const diffPill = targetPillT - currentPillT;
        const diffIso = targetIsolateT - currentIsolateT;
        const diffFade = targetFadeAwayT - currentFadeAwayT;
        const diffS5 = targetS5P - currentS5P;

        if (!useStickyFinale || window.scrollY <= stickyStartScrollY || currentOrbOpacity <= 0.002) {
          currentRelY = targetRelY;
        } else {
          currentRelY = Math.abs(diffRelY) < 0.4 ? targetRelY : currentRelY + diffRelY * smooth;
        }
        currentOrbOpacity = Math.abs(diffOp) < 0.004 ? targetOrbOpacity : currentOrbOpacity + diffOp * smooth;
        currentPliT = Math.abs(diffPli) < 0.004 ? targetPliT : currentPliT + diffPli * smooth;
        currentPillT = Math.abs(diffPill) < 0.004 ? targetPillT : currentPillT + diffPill * smooth;
        currentIsolateT = Math.abs(diffIso) < 0.003 ? targetIsolateT : currentIsolateT + diffIso * smooth;
        currentFadeAwayT = Math.abs(diffFade) < 0.004 ? targetFadeAwayT : currentFadeAwayT + diffFade * smooth;
        currentS5P = Math.abs(diffS5) < 0.0008 ? targetS5P : currentS5P + diffS5 * smooth;

        const liveOrbY = targets.viewCenterInMain + currentRelY;
        applyCenterGlowState(
          liveOrbY,
          currentOrbOpacity,
          currentPliT,
          currentPillT,
          currentIsolateT,
          currentFadeAwayT,
          currentS5P,
          ts
        );

        const sec3Rect = recommendedSection.getBoundingClientRect();
        const tailEl = productFinderSectionEl || searchInsightsSectionEl || recommendSectionEl;
        const secTailRect = tailEl.getBoundingClientRect();
        const vh = window.innerHeight || 900;
        const inRange = secTailRect.bottom >= -260 && sec3Rect.top <= vh + 200;
        const isSettling =
          Math.abs(diffRelY) >= 0.4 ||
          Math.abs(diffOp) >= 0.004 ||
          Math.abs(diffPli) >= 0.004 ||
          Math.abs(diffPill) >= 0.004 ||
          Math.abs(diffIso) >= 0.003 ||
          Math.abs(diffFade) >= 0.004 ||
          Math.abs(diffS5) >= 0.0008;

        if (inRange || isSettling) {
          orbRafId = window.requestAnimationFrame(stepCenterGlow);
        } else {
          orbLastTs = 0;
        }
      }

      function scheduleCenterGlow() {
        if (!orbRafId) {
          orbLastTs = 0;
          orbRafId = window.requestAnimationFrame(stepCenterGlow);
        }
      }

      window.addEventListener('scroll', scheduleCenterGlow, { passive: true });
      function resyncCenterGlowNow() {
        measureCenterGlowBounds();
        const t = computeCenterGlowTargets();
        currentRelY = t.relY;
        currentOrbOpacity = t.opacity;
        currentPliT = t.pliT;
        currentPillT = t.pillT;
        currentIsolateT = t.isolateT;
        currentFadeAwayT = t.fadeAwayT;
        currentS5P = t.s5p;
        applyCenterGlowState(
          t.viewCenterInMain + currentRelY,
          currentOrbOpacity,
          currentPliT,
          currentPillT,
          currentIsolateT,
          currentFadeAwayT,
          currentS5P,
          performance.now()
        );
      }
      window.addEventListener('load', resyncCenterGlowNow);
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(resyncCenterGlowNow);
      }
      window.addEventListener(
        'resize',
        () => {
          measureCenterGlowBounds();
          scheduleCenterGlow();
        },
        { passive: true }
      );
      scheduleCenterGlow();
    }
  }

  /* ========================================================================
     9. 자주 찾는 서비스 / 진위 확인 서비스: 토스 스타일 대각선 스테거 모션
     좌측 3열(2·3·2 = 7개) + 우측 2열(3·2 = 5개)이 스크롤에 맞춰 우상향→우하향 리듬으로 순차 안착
     ======================================================================== */
  const servicesSectionEl = document.getElementById('frequently_used_services_section');
  if (servicesSectionEl && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const servicesHeaders = Array.from(servicesSectionEl.querySelectorAll('.services_header_wrap'));
    const servicesDivider = servicesSectionEl.querySelector('.services_group_divider');
    const servicesCols = Array.from(servicesSectionEl.querySelectorAll('.services_col'));

    const clampS = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
    const easeOutS = (t) => 1 - Math.pow(1 - t, 3);
    const easeInOutS = (t) => -(Math.cos(Math.PI * t) - 1) / 2;

    let srvStartY = 0;
    let srvRunway = 1;
    let srvCurrentP = 0;
    let srvTargetP = 0;
    let srvRafId = 0;
    let srvLastTs = 0;
    let srvActiveDesktop = window.innerWidth > 1180;

    function measureServicesSection() {
      srvActiveDesktop = window.innerWidth > 1180;
      servicesSectionEl.classList.toggle('is_toss_ready', srvActiveDesktop);
      const vh = window.innerHeight || 900;
      const rect = servicesSectionEl.getBoundingClientRect();
      srvStartY = rect.top + window.scrollY;
      srvRunway = Math.max(1, servicesSectionEl.offsetHeight - vh);
    }

    function computeServicesProgress() {
      if (!srvActiveDesktop) return 1;
      const vh = window.innerHeight || 900;
      const lead = vh * 0.35;
      return clampS((window.scrollY - (srvStartY - lead)) / (srvRunway + lead));
    }

    function renderServicesMotion(p) {
      if (!srvActiveDesktop) {
        servicesHeaders.forEach((h) => {
          h.style.opacity = '';
          h.style.filter = '';
          h.style.transform = '';
        });
        if (servicesDivider) servicesDivider.style.opacity = '';
        servicesCols.forEach((col) => {
          const cards = col.querySelectorAll('.service_card, .service_filler_card');
          cards.forEach((c) => {
            c.style.opacity = '';
            c.style.transform = '';
            c.style.pointerEvents = '';
          });
        });
        return;
      }

      // 1) 좌·우 타이틀 디블러 등장 (0~20%)
      const hT = easeOutS(clampS(p / 0.2));
      const blurPx = ((1 - hT) * 10).toFixed(1);
      servicesHeaders.forEach((h) => {
        h.style.opacity = hT.toFixed(3);
        h.style.filter = hT >= 0.99 ? 'none' : `blur(${blurPx}px)`;
        h.style.transform = `translate3d(0, ${((1 - hT) * 20).toFixed(1)}px, 0)`;
      });
      if (servicesDivider) {
        servicesDivider.style.opacity = easeOutS(clampS((p - 0.15) / 0.35)).toFixed(3);
      }

      // 2) 5개 열(좌 2·3·2 / 우 3·2) 순차 등장 + 우상향(↗)에서 우하향(↘) 대각선 리듬 반전
      const invertT = easeInOutS(clampS((p - 0.26) / 0.32));
      const colCounterOffsets = [64, 28, -8, 42, -24];

      servicesCols.forEach((col, colIdx) => {
        const cards = col.querySelectorAll('.service_card, .service_filler_card');
        const colBaseStart = 0.05 + colIdx * 0.06;
        const diagY = (colCounterOffsets[colIdx] || 0) * (1 - invertT);

        cards.forEach((card, rowIdx) => {
          const start = colBaseStart + rowIdx * 0.045;
          const t = easeOutS(clampS((p - start) / 0.2));
          const slideY = (1 - t) * 90;
          const scale = 0.92 + t * 0.08;
          card.style.opacity = t.toFixed(3);
          card.style.transform = `translate3d(0, ${(slideY + diagY).toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
          if (card.classList.contains('service_card')) {
            card.style.pointerEvents = t > 0.25 ? 'auto' : 'none';
          }
        });
      });
    }

    function stepServicesMotion(ts) {
      srvRafId = 0;
      const dt = srvLastTs ? Math.min(0.05, (ts - srvLastTs) / 1000) : 1 / 60;
      srvLastTs = ts;

      srvTargetP = computeServicesProgress();
      const diff = srvTargetP - srvCurrentP;
      const smooth = 1 - Math.exp(-10.5 * dt);
      srvCurrentP = Math.abs(diff) < 0.0006 ? srvTargetP : srvCurrentP + diff * smooth;

      renderServicesMotion(srvCurrentP);

      const rect = servicesSectionEl.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const inRange = rect.bottom >= -200 && rect.top <= vh + 200;
      if (Math.abs(diff) >= 0.0006 && inRange) {
        srvRafId = window.requestAnimationFrame(stepServicesMotion);
      } else {
        srvLastTs = 0;
      }
    }

    function scheduleServicesMotion() {
      if (!srvRafId) {
        srvLastTs = 0;
        srvRafId = window.requestAnimationFrame(stepServicesMotion);
      }
    }

    measureServicesSection();
    srvCurrentP = computeServicesProgress();
    srvTargetP = srvCurrentP;
    renderServicesMotion(srvCurrentP);

    window.addEventListener('scroll', scheduleServicesMotion, { passive: true });
    window.addEventListener('load', () => {
      measureServicesSection();
      srvCurrentP = computeServicesProgress();
      renderServicesMotion(srvCurrentP);
    });
    window.addEventListener(
      'resize',
      () => {
        measureServicesSection();
        scheduleServicesMotion();
      },
      { passive: true }
    );
  }

  /* ========================================================================
     10. 푸터 글로벌 / 패밀리 사이트 위로 열리는 드롭다운 토글
     ======================================================================== */
  const footerDropdownWraps = Array.from(document.querySelectorAll('.footer_dropdown_wrap'));
  if (footerDropdownWraps.length > 0) {
    function closeAllFooterDropdowns(exceptWrap) {
      footerDropdownWraps.forEach((wrap) => {
        if (wrap === exceptWrap) return;
        wrap.classList.remove('is_open');
        const btn = wrap.querySelector('.family_select_btn');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });
    }

    footerDropdownWraps.forEach((wrap) => {
      const btn = wrap.querySelector('.family_select_btn');
      if (!btn) return;
      btn.addEventListener('click', (event) => {
        event.stopPropagation();
        const willOpen = !wrap.classList.contains('is_open');
        closeAllFooterDropdowns(wrap);
        wrap.classList.toggle('is_open', willOpen);
        btn.setAttribute('aria-expanded', String(willOpen));
      });

      const links = wrap.querySelectorAll('.footer_dropdown_header_link, .footer_dropdown_item');
      links.forEach((link) => {
        link.addEventListener('click', (event) => {
          event.preventDefault();
          const label = link.textContent.replace('›', '').trim();
          closeAllFooterDropdowns();
          showStatusToast(`${label} 페이지로 이동 준비 중입니다.`);
        });
      });
    });

    document.addEventListener('click', (event) => {
      if (!event.target.closest('.footer_dropdown_wrap')) {
        closeAllFooterDropdowns();
      }
    });

    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        closeAllFooterDropdowns();
      }
    });
  }

  /* ========================================================================
     11. 신한은행 새소식 진입 모션 (제목 제자리 페이드 / 좌측 L→R / 우측 3개 R→L 순차)
         하단(푸터) 도달 시 유지, 위로 올릴 때 부드럽게 퇴장 → 다시 내릴 때 재등장
     ======================================================================== */
  const newsSectionEl = document.getElementById('news_section');
  if (newsSectionEl && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    newsSectionEl.classList.add('is_news_anim_ready');
    let lastNewsScrollY = window.scrollY;
    let newsScrollRaf = 0;

    function updateNewsReveal() {
      newsScrollRaf = 0;
      const vh = window.innerHeight || 900;
      const rect = newsSectionEl.getBoundingClientRect();
      const curY = window.scrollY;
      const scrollingUp = curY < lastNewsScrollY;
      lastNewsScrollY = curY;

      if (scrollingUp) {
        // 하단 푸터 부근(rect.top <= 0)에서는 유지하고, 위로 올려 섹션 상단이 화면 아래로 내려갈 때 부드럽게 퇴장
        if (rect.top >= vh * 0.28) {
          newsSectionEl.classList.remove('is_news_revealed');
        }
      } else {
        // 아래로 스크롤해 진입하면 다시 스르륵 등장
        if (rect.top <= vh * 0.68 && rect.bottom > 0) {
          newsSectionEl.classList.add('is_news_revealed');
        }
      }
    }

    function scheduleNewsReveal() {
      if (!newsScrollRaf) {
        newsScrollRaf = window.requestAnimationFrame(updateNewsReveal);
      }
    }

    updateNewsReveal();
    window.addEventListener('scroll', scheduleNewsReveal, { passive: true });
    window.addEventListener('resize', scheduleNewsReveal, { passive: true });
  }
});
