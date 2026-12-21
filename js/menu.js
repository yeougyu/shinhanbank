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
          heroVideo.currentTime = 0;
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

  // 히어로 영상이 화면 밖으로 벗어나면 자동 일시정지, 돌아오면 자동 재생 (GPU 부하 절감)
  const heroSectionForVideo = document.getElementById('hero_section');
  const heroBgVideoEl = document.getElementById('hero_bg_video');
  if (heroSectionForVideo && heroBgVideoEl && 'IntersectionObserver' in window) {
    const heroVideoObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          if (!document.body.classList.contains('is_intro_locked')) {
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

  /* ========================================================================
     체크형 상품 조회: 5개 탭별 동적 폼(정기예금·적금·주택담보·전세자금·개인신용)
     ======================================================================== */
  const filterLabelsEl = document.getElementById('filter_labels');
  const filterOptionsBodyEl = document.getElementById('filter_options_body');

  const FINDER_SCHEMAS = {
    정기예금: [
      { label: '저축금액', type: 'amount', name: 'savings_amount', placeholder: 'ex) 100,000', unit: '원' },
      { label: '저축 예정기간', type: 'period', options: ['1개월', '3개월', '6개월', '12개월', '24개월', '36개월'] },
      { label: '금융권역', type: 'checkbox', name: 'institution', options: ['전체', '은행', '저축은행', '신협조합'], defaultAll: true, divider: true },
      { label: '이자계산방식', help: true, type: 'checkbox', name: 'interest_type', options: ['전체', '단리', '복리'], defaultAll: true, divider: true },
      { label: '지역 입력', type: 'region', name: 'region', placeholder: 'ex)서울', divider: true },
      { label: '가입대상', help: true, type: 'checkbox', name: 'eligibility_opt', options: ['제한없음', '정책·우대지원', '특정대상'], divider: true },
      { label: '가입방법', type: 'checkbox', name: 'apply_method', options: ['전체', '영업점', '인터넷', '스마트폰', '모집인', '전화(텔레뱅킹)', '기타'], divider: true },
      { label: '우대조건', type: 'checkbox', name: 'preferential', options: ['비대면 가입', '재예치', '주거래(급여,연금 이체 등)', '첫거래', '연령', '타상품가입·실적'] }
    ],
    적금: [
      { label: '저축금액', type: 'amount', name: 'savings_amount', placeholder: 'ex) 100,000', unit: '원', calcTarget: 'total_savings' },
      { label: '저축 예정기간', type: 'period', options: ['1개월', '3개월', '6개월', '12개월', '24개월', '36개월'], calcTarget: 'total_savings' },
      { label: '총 저축 금액', type: 'amount', name: 'total_savings', placeholder: 'ex) 3,600,000', unit: '원', readonly: true },
      { label: '금융권역', type: 'checkbox', name: 'institution', options: ['전체', '은행', '저축은행', '신협조합'], defaultAll: true, divider: true },
      { label: '적립방식', help: true, type: 'checkbox', name: 'installment_type', options: ['전체', '정액적립식', '자유적립식'], defaultAll: true, divider: true },
      { label: '이자계산방식', help: true, type: 'checkbox', name: 'interest_type', options: ['전체', '단리', '복리'], defaultAll: true, divider: true },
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
      { label: '금리방식', help: true, type: 'checkbox', name: 'rate_type', options: ['전체', '변동금리', '고정금리'], defaultAll: true, divider: true },
      { label: '상환방식', help: true, type: 'checkbox', name: 'repay_type', options: ['전체', '원리금균등분할상환', '원금균등분할상환', '만기일시상환'], defaultAll: true, divider: true },
      { label: '금융권역', type: 'checkbox', name: 'institution', options: ['전체', '은행', '저축은행', '신협조합', '보험'], defaultAll: true, divider: true },
      { label: '지역 입력', type: 'region', name: 'region', placeholder: 'ex)서울', divider: true, regionToggleBy: 'housing_type' },
      { label: '가입방법', type: 'checkbox', name: 'apply_method', options: ['전체', '영업점', '인터넷', '스마트폰', '모집인', '전화(텔레뱅킹)', '기타'] }
    ],
    전세자금대출: [
      { label: '전세금', type: 'amount', name: 'jeonse_price', placeholder: 'ex) 300,000,000', unit: '원', calcRatio: 'jeonse_ratio' },
      { label: '대출금액', type: 'amount', name: 'loan_amount', placeholder: 'ex) 100,000,000', unit: '원', calcRatio: 'jeonse_ratio' },
      { label: '대출기간', type: 'amount', name: 'loan_term', placeholder: '10', unit: '년' },
      { label: '전세금대비<br>대출비율', multiline: true, type: 'amount', name: 'jeonse_ratio', placeholder: '33.3', unit: '%', readonly: true },
      { label: '금리방식', help: true, type: 'checkbox', name: 'rate_type', options: ['전체', '변동금리', '고정금리'], defaultAll: true, divider: true },
      { label: '상환방식', help: true, type: 'checkbox', name: 'repay_type', options: ['전체', '원리금균등분할상환', '원금균등분할상환', '만기일시상환'], defaultAll: true, divider: true },
      { label: '금융권역', type: 'checkbox', name: 'institution', options: ['전체', '은행', '저축은행', '신협조합', '보험'], defaultAll: true, divider: true },
      { label: '지역 입력', type: 'region', name: 'region', placeholder: 'ex)서울', divider: true },
      { label: '가입방법', type: 'checkbox', name: 'apply_method', options: ['전체', '영업점', '인터넷', '스마트폰', '모집인', '전화(텔레뱅킹)', '기타'] }
    ],
    개인신용대출: [
      { label: '금융권역', type: 'segment', name: 'credit_institution', options: ['은행', '비은행(은행계 카드포함)'] },
      { label: '대출종류', type: 'checkbox', name: 'credit_loan_type', options: ['전체', '일반신용대출', '마이너스한도대출'], defaultAll: true, divider: true },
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

        if (row.type === 'amount') {
          return `
            <div class="${rowClasses.join(' ')} filter_row_amount">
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
              <div class="savings_period_options" role="group" aria-label="${row.label}">${btns}</div>
            </div>`;
        }

        if (row.type === 'segment') {
          const btns = row.options
            .map((opt, idx) => `<button type="button" class="finder_segment_btn${idx === 0 ? ' is_active' : ''}" data-value="${opt}" aria-pressed="${idx === 0 ? 'true' : 'false'}">${opt}</button>`)
            .join('');
          return `
            <div class="${rowClasses.join(' ')}">
              <div class="finder_segment_group" role="group" aria-label="${row.label}" data-name="${row.name}" data-controls-region="${row.controlsRegion ? 'true' : 'false'}">${btns}</div>
            </div>`;
        }

        if (row.type === 'region') {
          return `
            <div class="${rowClasses.join(' ')}">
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
            <div class="checkbox_group" role="group" aria-label="${row.label}">${boxes}</div>
          </div>`;
      })
      .join('');

    bindProductFilterInteractions();
  }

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
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
  }

  /* ========================================================================
     2번 섹션: #C4D7F5 → 8번 그라데이션 물감 소용돌이 양방향 확산 + 순차 등장/역재생
     ======================================================================== */
  const communityInkSection = document.getElementById('community_initiatives_section');
  const inkCanvas = document.getElementById('initiative_ink_canvas');
  const prefersReducedMotionGlobal = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (communityInkSection && inkCanvas && !prefersReducedMotionGlobal) {
    const inkCtx = inkCanvas.getContext('2d');
    if (inkCtx) {
      let inkWidth = 0;
      let inkHeight = 0;
      let inkProgress = 0;
      let inkDirection = 0; // 1: 정방향(퍼짐), -1: 역방향(되돌아감), 0: 정지
      let inkRafId = 0;
      let inkLastTs = 0;
      let sidesTimerId = 0;

      const INK_BASE_COLOR = '#E2EDF3';
      const INK_RING_TINT = 'rgba(171, 195, 237, 0.38)';
      const INK_FORWARD_MS = 1550;
      const INK_REVERSE_MS = 1150;

      communityInkSection.classList.add('is_ink_ready');

      function easeInOutCubicInk(t) {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      }

      function traceOrganicBlob(ctx, cx, cy, baseR, rot, wobbleStrength, phase) {
        const steps = 84;
        ctx.beginPath();
        for (let i = 0; i <= steps; i += 1) {
          const theta = (i / steps) * Math.PI * 2;
          const wave1 = Math.sin(theta * 3 + rot * 1.4 + phase) * 0.14;
          const wave2 = Math.cos(theta * 5 - rot * 2.1 + phase * 1.3) * 0.085;
          const wave3 = Math.sin(theta * 2 + rot * 0.9) * 0.11;
          const r = Math.max(0, baseR * (1 + (wave1 + wave2 + wave3) * wobbleStrength));
          const x = cx + Math.cos(theta) * r;
          const y = cy + Math.sin(theta) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
      }

      function drawSwirlArc(ctx, cx, cy, radius, startAng, sweep, lineWidth, strokeStyle) {
        if (radius <= 2 || lineWidth <= 0.5) return;
        const segments = 32;
        ctx.beginPath();
        for (let i = 0; i <= segments; i += 1) {
          const f = i / segments;
          const ang = startAng + sweep * f;
          const spiralR = radius * (0.94 + 0.14 * Math.sin(f * Math.PI) + 0.05 * Math.cos(ang * 3));
          const x = cx + Math.cos(ang) * spiralR;
          const y = cy + Math.sin(ang) * spiralR;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = strokeStyle;
        ctx.lineWidth = lineWidth;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      function drawInkState(t) {
        const cx = inkWidth * 0.5;
        const cy = inkHeight * 0.5;
        const maxR = Math.hypot(cx, cy) * 1.24;

        // 1번 히어로 영상 하단과 자연스럽게 이어지는 연하늘 바탕 그라데이션
        const baseGrad = inkCtx.createLinearGradient(0, 0, inkWidth, 0);
        baseGrad.addColorStop(0, '#E7F0F5');
        baseGrad.addColorStop(0.5, '#E2EDF3');
        baseGrad.addColorStop(1, '#D8E7EA');

        inkCtx.fillStyle = baseGrad;
        inkCtx.fillRect(0, 0, inkWidth, inkHeight);

        if (t <= 0.001) return;

        const targetGrad = inkCtx.createLinearGradient(0, 0, 0, inkHeight);
        targetGrad.addColorStop(0, '#F7FBFD');
        targetGrad.addColorStop(0.27, '#EFF7FB');
        targetGrad.addColorStop(0.63, '#E8F4F8');
        targetGrad.addColorStop(1, '#F7FBFD');

        if (t >= 0.999) {
          inkCtx.fillStyle = targetGrad;
          inkCtx.fillRect(0, 0, inkWidth, inkHeight);
          return;
        }

        const eased = easeInOutCubicInk(t);
        const mainR = maxR * eased;
        const spin = t * 2.75;
        const wobble = Math.max(0.06, 1 - Math.pow(t, 2.2));

        traceOrganicBlob(inkCtx, cx, cy, mainR, spin, wobble, 0.4);
        inkCtx.fillStyle = targetGrad;
        inkCtx.fill();

        if (t > 0.04 && t < 0.94) {
          const ringFade = 1 - Math.max(0, (t - 0.72) / 0.22);
          drawSwirlArc(
            inkCtx,
            cx,
            cy,
            mainR * 1.11,
            spin - 0.6,
            Math.PI * 1.18,
            Math.max(4, mainR * 0.14 * ringFade),
            INK_RING_TINT
          );
          drawSwirlArc(
            inkCtx,
            cx,
            cy,
            mainR * 1.16,
            spin + Math.PI * 0.85,
            Math.PI * 0.92,
            Math.max(3, mainR * 0.1 * ringFade),
            targetGrad
          );
        }

        if (t > 0.08 && t < 0.86) {
          const cutFade = Math.sin(Math.min(1, (t - 0.08) / 0.78) * Math.PI);
          drawSwirlArc(
            inkCtx,
            cx,
            cy,
            mainR * 0.78,
            spin * 1.15 + 0.4,
            Math.PI * 1.32,
            Math.max(0, mainR * 0.075 * cutFade),
            INK_BASE_COLOR
          );
          drawSwirlArc(
            inkCtx,
            cx,
            cy,
            mainR * 0.56,
            -spin * 0.95 + 2.1,
            Math.PI * 1.12,
            Math.max(0, mainR * 0.055 * cutFade),
            INK_BASE_COLOR
          );
        }
      }

      function resizeInkCanvas() {
        const dpr = 1;
        inkWidth = communityInkSection.clientWidth || window.innerWidth;
        inkHeight = communityInkSection.clientHeight || 1080;
        inkCanvas.width = Math.round(inkWidth * dpr);
        inkCanvas.height = Math.round(inkHeight * dpr);
        inkCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        drawInkState(inkProgress);
      }

      function stepInkAnimation(ts) {
        inkRafId = 0;
        if (inkDirection === 0) {
          inkLastTs = 0;
          return;
        }

        const dt = inkLastTs ? Math.min(50, ts - inkLastTs) : 16.67;
        inkLastTs = ts;

        if (inkDirection > 0) {
          inkProgress = Math.min(1, inkProgress + dt / INK_FORWARD_MS);
          drawInkState(inkProgress);

          if (inkProgress >= 0.8) {
            communityInkSection.classList.add('is_cards_revealed');
          }

          if (inkProgress >= 1) {
            inkDirection = 0;
            inkLastTs = 0;
            communityInkSection.classList.add('is_ink_done', 'is_cards_revealed');
            window.dispatchEvent(new Event('stellar:sync'));
            return;
          }
        } else {
          inkProgress = Math.max(0, inkProgress - dt / INK_REVERSE_MS);
          drawInkState(inkProgress);

          if (inkProgress <= 0) {
            inkDirection = 0;
            inkLastTs = 0;
            return;
          }
        }

        inkRafId = window.requestAnimationFrame(stepInkAnimation);
      }

      function playInkForward() {
        if (inkDirection === 1 || inkProgress >= 1) return;
        inkDirection = 1;
        inkLastTs = 0;
        if (!inkRafId) {
          inkRafId = window.requestAnimationFrame(stepInkAnimation);
        }
      }

      function playInkReverse() {
        if (inkDirection === -1 || inkProgress <= 0) return;
        window.clearTimeout(sidesTimerId);
        communityInkSection.classList.remove('is_cards_revealed', 'is_ink_done');
        window.dispatchEvent(new Event('stellar:sync'));
        inkDirection = -1;
        inkLastTs = 0;
        drawInkState(inkProgress);
        if (!inkRafId) {
          inkRafId = window.requestAnimationFrame(stepInkAnimation);
        }
      }

      function syncInkWithScroll() {
        const rect = communityInkSection.getBoundingClientRect();
        const vh = window.innerHeight;

        // 2번 섹션이 화면에 들어오면 정방향 퍼짐 재생
        if (rect.top <= vh * 0.56 && rect.bottom >= vh * 0.15) {
          playInkForward();
        } else if (rect.top > vh * 0.56) {
          // 위로 스크롤해서 2번 섹션 위쪽으로 올라가면 양옆·가운데 접히며 물감 역재생
          playInkReverse();
        }
      }

      resizeInkCanvas();
      syncInkWithScroll();
      window.addEventListener('resize', resizeInkCanvas, { passive: true });
      window.addEventListener('scroll', syncInkWithScroll, { passive: true });
    }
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

    function computeTrackProgress(section) {
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 900;

      // 4번 섹션: 사용자가 보고 있는 화면 세로 중앙(52%) 높이에 별빛 선두(✦)가 정확히 일치하도록 계산
      if (section.id === 'recommend_section') {
        const focusYInSvg = ((vh * 0.52 - rect.top) / Math.max(1, rect.height)) * 3000;
        const raw = (focusYInSvg - 60) / (2640 - 60);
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
        if (p > 0.008 && p < 0.996) {
          const pt = track.mainPath.getPointAtLength(drawLen);
          track.cometHead.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
          track.cometHead.setAttribute('opacity', '1');
        } else {
          track.cometHead.setAttribute('opacity', '0');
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
