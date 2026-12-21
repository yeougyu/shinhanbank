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
        if (heroCopyIntroEl) {
          heroCopyIntroEl.classList.add('is_hero_revealed');
        }
      }, 1250);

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
     1→2번 섹션 통합 Scroll Scrubbing 전환
     (Gradient Dissolve + 단일 별빛 궤도 + 기존 Canvas 물감 확산 + 좌→우 카드 등장)
     ======================================================================== */
  const mainContentEl = document.getElementById('main_content');
  const heroSectionEl = document.getElementById('hero_section');
  const heroCopyWrapEl = document.getElementById('hero_copy_wrap');
  const heroDissolveLayer = document.getElementById('hero_dissolve_layer');
  const heroStellarSvg = document.getElementById('hero_transition_stellar');
  const heroTrailGlow = document.getElementById('hero_trail_glow');
  const heroTrailLine = document.getElementById('hero_trail_line');
  const heroStarRipple = document.getElementById('hero_star_ripple');
  const heroStarOrb = document.getElementById('hero_star_orb');
  const communityInkSection = document.getElementById('community_initiatives_section');
  const inkCanvas = document.getElementById('initiative_ink_canvas');
  const initiativeCards = communityInkSection
    ? [
        communityInkSection.querySelector('.initiative_card_step_1'),
        communityInkSection.querySelector('.initiative_card_step_2'),
        communityInkSection.querySelector('.initiative_card_step_3')
      ]
    : [];
  const prefersReducedMotionGlobal = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (heroSectionEl && communityInkSection && inkCanvas && !prefersReducedMotionGlobal) {
    const inkCtx = inkCanvas.getContext('2d');
    if (inkCtx) {
      let heroHeight = 0;
      let inkWidth = 0;
      let inkHeight = 0;
      let inkOriginX = 0;
      let inkOriginY = 0;
      let baseGradCache = null;
      let targetGradCache = null;
      let trailTotalLen = 0;
      let trailPointsLut = [];
      let videoPausedByScrub = false;

      let currentP = -1;
      let targetP = 0;
      let lastRenderedP = -1;
      let lastInkT = -1;
      let scrubRafId = 0;
      let scrubLastTs = 0;

      const INK_BASE_COLOR = '#E2EDF3';
      const INK_RING_TINT = 'rgba(171, 195, 237, 0.36)';
      // main_v3.0.mp4 실제 1920x1080 렌더링 프레임에서 실측한 블랙홀 검은 정중앙 UV 좌표
      const BLACKHOLE_UV_X = 0.6918;
      const BLACKHOLE_UV_Y = 0.5177;

      communityInkSection.classList.add('is_ink_ready', 'is_scrub_ready');

      function clamp01(v) {
        return v < 0 ? 0 : v > 1 ? 1 : v;
      }

      function easeInOutSine(t) {
        return -(Math.cos(Math.PI * t) - 1) / 2;
      }

      function easeInOutCubicInk(t) {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      }

      function easeOutCubicScrub(t) {
        return 1 - Math.pow(1 - t, 3);
      }

      function traceOrganicBlob(ctx, cx, cy, baseR, rot, wobbleStrength, phase) {
        const steps = 48;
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
        const segments = 18;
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
        if (Math.abs(t - lastInkT) < 0.006 && lastInkT >= 0 && t > 0.002 && t < 0.996) return;
        lastInkT = t;

        const maxR = Math.hypot(
          Math.max(inkOriginX, inkWidth - inkOriginX),
          Math.max(inkOriginY, inkHeight - inkOriginY)
        ) * 1.18;

        inkCtx.fillStyle = baseGradCache || INK_BASE_COLOR;
        inkCtx.fillRect(0, 0, inkWidth, inkHeight);

        if (t <= 0.001) return;

        if (t >= 0.999) {
          inkCtx.fillStyle = targetGradCache || '#EFF7FB';
          inkCtx.fillRect(0, 0, inkWidth, inkHeight);
          return;
        }

        const eased = easeInOutCubicInk(t);
        const mainR = maxR * eased;
        const spin = t * 2.6;
        const wobble = Math.max(0.06, 1 - Math.pow(t, 2.2));

        traceOrganicBlob(inkCtx, inkOriginX, inkOriginY, mainR, spin, wobble, 0.4);
        inkCtx.fillStyle = targetGradCache;
        inkCtx.fill();

        if (t > 0.04 && t < 0.94) {
          const ringFade = 1 - Math.max(0, (t - 0.72) / 0.22);
          drawSwirlArc(
            inkCtx,
            inkOriginX,
            inkOriginY,
            mainR * 1.1,
            spin - 0.6,
            Math.PI * 1.16,
            Math.max(4, mainR * 0.13 * ringFade),
            INK_RING_TINT
          );
          drawSwirlArc(
            inkCtx,
            inkOriginX,
            inkOriginY,
            mainR * 1.15,
            spin + Math.PI * 0.85,
            Math.PI * 0.9,
            Math.max(3, mainR * 0.095 * ringFade),
            targetGradCache
          );
        }

        if (t > 0.08 && t < 0.86) {
          const cutFade = Math.sin(Math.min(1, (t - 0.08) / 0.78) * Math.PI);
          drawSwirlArc(
            inkCtx,
            inkOriginX,
            inkOriginY,
            mainR * 0.76,
            spin * 1.12 + 0.4,
            Math.PI * 1.28,
            Math.max(0, mainR * 0.07 * cutFade),
            INK_BASE_COLOR
          );
          drawSwirlArc(
            inkCtx,
            inkOriginX,
            inkOriginY,
            mainR * 0.54,
            -spin * 0.92 + 2.1,
            Math.PI * 1.08,
            Math.max(0, mainR * 0.05 * cutFade),
            INK_BASE_COLOR
          );
        }
      }

      function measureAndCacheLayout() {
        const vw = (mainContentEl && mainContentEl.clientWidth) || window.innerWidth;
        const isMobile = vw <= 768;
        // 부드러운 파스텔 물감 캔버스는 0.5x 내부 버퍼로 그려 픽셀 연산량을 84% 절감 (화질 저하 없음)
        const canvasScale = 0.5;

        heroHeight = heroSectionEl.offsetHeight || window.innerHeight || 900;
        inkWidth = communityInkSection.clientWidth || vw;
        inkHeight = communityInkSection.clientHeight || 1080;

        // 별빛 도착 좌표 = 물감 확산 시작 좌표 (화면 밖이 아닌 2번 섹션 상단~중앙 가시 영역)
        inkOriginX = inkWidth * 0.5;
        inkOriginY = inkHeight * (isMobile ? 0.24 : 0.36);

        inkCanvas.width = Math.max(1, Math.round(inkWidth * canvasScale));
        inkCanvas.height = Math.max(1, Math.round(inkHeight * canvasScale));
        inkCtx.setTransform(canvasScale, 0, 0, canvasScale, 0, 0);

        baseGradCache = inkCtx.createLinearGradient(0, 0, inkWidth, 0);
        baseGradCache.addColorStop(0, '#E7F0F5');
        baseGradCache.addColorStop(0.5, '#E2EDF3');
        baseGradCache.addColorStop(1, '#D8E7EA');

        targetGradCache = inkCtx.createLinearGradient(0, 0, 0, inkHeight);
        targetGradCache.addColorStop(0, '#F7FBFD');
        targetGradCache.addColorStop(0.27, '#EFF7FB');
        targetGradCache.addColorStop(0.63, '#E8F4F8');
        targetGradCache.addColorStop(1, '#F7FBFD');

        if (heroStellarSvg && heroTrailLine && heroTrailGlow) {
          const totalH = heroHeight + inkHeight;
          heroStellarSvg.setAttribute('viewBox', `0 0 ${vw} ${totalH}`);
          heroStellarSvg.style.height = `${totalH}px`;

          // object-fit: cover 렌더링 영역을 역산해 모든 해상도/비율에서 블랙홀 검은 정중앙에 정확히 일치
          const headerPadTop = parseFloat(window.getComputedStyle(heroSectionEl).paddingTop) || 99;
          const panelW = vw;
          const panelH = Math.max(1, heroHeight - headerPadTop);
          const vidAspect =
            heroBgVideoEl && heroBgVideoEl.videoWidth > 0 && heroBgVideoEl.videoHeight > 0
              ? heroBgVideoEl.videoWidth / heroBgVideoEl.videoHeight
              : 16 / 9;

          let drawW = panelW;
          let drawH = panelH;
          if (panelW / panelH > vidAspect) {
            drawW = panelW;
            drawH = panelW / vidAspect;
          } else {
            drawH = panelH;
            drawW = panelH * vidAspect;
          }
          const offsetX = (panelW - drawW) * 0.5;
          const offsetY = (panelH - drawH) * 0.5;

          const sx = offsetX + drawW * BLACKHOLE_UV_X;
          const sy = headerPadTop + offsetY + drawH * BLACKHOLE_UV_Y;
          const mx = vw * (isMobile ? 0.6 : 0.64);
          const my = heroHeight * 1.01;
          const ex = inkOriginX;
          const ey = heroHeight + inkOriginY;

          const pathD = isMobile
            ? `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${(vw * 0.84).toFixed(1)} ${(heroHeight * 0.72).toFixed(1)}, ${(vw * 0.72).toFixed(1)} ${(heroHeight * 0.9).toFixed(1)}, ${mx.toFixed(1)} ${my.toFixed(1)} C ${(vw * 0.46).toFixed(1)} ${(heroHeight + inkOriginY * 0.42).toFixed(1)}, ${(vw * 0.44).toFixed(1)} ${(heroHeight + inkOriginY * 0.76).toFixed(1)}, ${ex.toFixed(1)} ${ey.toFixed(1)}`
            : `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${(vw * 0.86).toFixed(1)} ${(heroHeight * 0.72).toFixed(1)}, ${(vw * 0.78).toFixed(1)} ${(heroHeight * 0.92).toFixed(1)}, ${mx.toFixed(1)} ${my.toFixed(1)} C ${(vw * 0.44).toFixed(1)} ${(heroHeight + inkOriginY * 0.36).toFixed(1)}, ${(vw * 0.38).toFixed(1)} ${(heroHeight + inkOriginY * 0.78).toFixed(1)}, ${ex.toFixed(1)} ${ey.toFixed(1)}`;

          heroTrailLine.setAttribute('d', pathD);
          heroTrailGlow.setAttribute('d', pathD);
          trailTotalLen = heroTrailLine.getTotalLength();
          heroTrailLine.style.strokeDasharray = `${trailTotalLen}`;
          heroTrailGlow.style.strokeDasharray = `${trailTotalLen}`;

          // 매 프레임 getPointAtLength() 호출을 제거하기 위해 120포인트 LUT 사전 캐싱
          const lutSteps = 120;
          trailPointsLut = new Array(lutSteps + 1);
          for (let i = 0; i <= lutSteps; i += 1) {
            const pt = heroTrailLine.getPointAtLength((trailTotalLen * i) / lutSteps);
            trailPointsLut[i] = { x: pt.x, y: pt.y };
          }

          if (heroStarRipple) {
            heroStarRipple.setAttribute('cx', ex.toFixed(1));
            heroStarRipple.setAttribute('cy', ey.toFixed(1));
          }
        }

        lastInkT = -1;
        lastRenderedP = -1;
      }

      function computeTransitionProgress() {
        return clamp01(window.scrollY / Math.max(1, heroHeight));
      }

      function sampleTrailPoint(t) {
        const lastIdx = trailPointsLut.length - 1;
        if (lastIdx <= 0) return { x: inkOriginX, y: heroHeight + inkOriginY };
        const pos = clamp01(t) * lastIdx;
        const i0 = Math.floor(pos);
        const i1 = Math.min(lastIdx, i0 + 1);
        const frac = pos - i0;
        const p0 = trailPointsLut[i0];
        const p1 = trailPointsLut[i1];
        return {
          x: p0.x + (p1.x - p0.x) * frac,
          y: p0.y + (p1.y - p0.y) * frac
        };
      }

      function renderTransition(p) {
        if (Math.abs(p - lastRenderedP) < 0.0004 && lastRenderedP >= 0) return;
        lastRenderedP = p;

        // 물감 확산 구간(p >= 0.44)에서는 48.6MB 히어로 영상을 일시정지해 GPU 디코딩 부하 제거
        if (heroBgVideoEl) {
          if (p >= 0.44 && !videoPausedByScrub) {
            videoPausedByScrub = true;
            heroBgVideoEl.pause();
          } else if (p < 0.4 && videoPausedByScrub) {
            videoPausedByScrub = false;
            if (!document.body.classList.contains('is_intro_locked')) {
              heroBgVideoEl.play().catch(() => {});
            }
          }
        }

        // 1) 메인 카피 이동 (10~55%, 위로 76px) & 페이드아웃 (28~55%)
        if (heroCopyWrapEl) {
          const moveT = easeInOutSine(clamp01((p - 0.1) / 0.45));
          const fadeT = easeInOutSine(clamp01((p - 0.28) / 0.27));
          const shiftY = -moveT * 76;
          const alpha = 1 - fadeT;
          heroCopyWrapEl.style.transform = p <= 0.005 ? '' : `translate3d(0, ${shiftY.toFixed(1)}px, 0)`;
          heroCopyWrapEl.style.opacity = p <= 0.005 ? '' : alpha.toFixed(3);
        }

        // 2) 영상 하단 연하늘 그라데이션 디졸브 (20~60%)
        if (heroDissolveLayer) {
          const dissolveT = easeInOutSine(clamp01((p - 0.2) / 0.4));
          const shiftY = (1 - dissolveT) * 28;
          heroDissolveLayer.style.opacity = dissolveT.toFixed(3);
          heroDissolveLayer.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0)`;
        }

        // 3) 전환 전용 단일 별빛 궤도 (15~55% 이동, 48~64% 도착 파동, 55~78% 소멸)
        if (heroStellarSvg && heroTrailLine && heroTrailGlow && heroStarOrb && trailTotalLen > 0) {
          if (p <= 0.13 || p >= 0.8) {
            heroTrailLine.style.opacity = '0';
            heroTrailGlow.style.opacity = '0';
            heroStarOrb.setAttribute('opacity', '0');
            if (heroStarRipple) heroStarRipple.setAttribute('opacity', '0');
          } else {
            const moveT = easeInOutSine(clamp01((p - 0.15) / 0.4));
            const fadeIn = clamp01((p - 0.14) / 0.08);
            const fadeOut = 1 - clamp01((p - 0.55) / 0.23);
            const vis = fadeIn * fadeOut;

            const drawLen = trailTotalLen * moveT;
            const offset = trailTotalLen - drawLen;
            heroTrailLine.style.strokeDashoffset = `${offset.toFixed(1)}`;
            heroTrailGlow.style.strokeDashoffset = `${offset.toFixed(1)}`;
            heroTrailLine.style.opacity = (vis * 0.88).toFixed(3);
            heroTrailGlow.style.opacity = (vis * 0.26).toFixed(3);

            const pt = sampleTrailPoint(moveT);
            const orbScale = 0.75 + 0.25 * Math.sin(moveT * Math.PI);
            heroStarOrb.setAttribute(
              'transform',
              `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)}) scale(${orbScale.toFixed(2)})`
            );
            heroStarOrb.setAttribute('opacity', vis.toFixed(3));

            if (heroStarRipple) {
              if (p >= 0.48 && p <= 0.68) {
                const ripT = clamp01((p - 0.48) / 0.2);
                const ripR = 10 + easeOutCubicScrub(ripT) * 58;
                const ripAlpha = Math.sin(ripT * Math.PI) * 0.82;
                heroStarRipple.setAttribute('r', ripR.toFixed(1));
                heroStarRipple.setAttribute('opacity', ripAlpha.toFixed(3));
              } else {
                heroStarRipple.setAttribute('opacity', '0');
              }
            }
          }
        }

        // 4) Canvas 물감 확산 (46~76%, 별빛 도착과 정확히 연결되어 완전히 다 퍼짐)
        const inkT = clamp01((p - 0.46) / 0.3);
        if (inkT >= 0.996) {
          communityInkSection.classList.add('is_ink_done');
          lastInkT = 1;
        } else {
          communityInkSection.classList.remove('is_ink_done');
          drawInkState(inkT);
        }

        // 5) 물감이 완전히 다 퍼진(76%) 직후 2번 섹션 카드 3장 좌→중→우 순차 등장
        const cardRanges = [
          [0.77, 0.09], // 1열: 77~86%
          [0.83, 0.09], // 2열: 83~92%
          [0.89, 0.09]  // 3열: 89~98%
        ];

        if (p >= 0.985) {
          communityInkSection.classList.add('is_cards_revealed');
          initiativeCards.forEach((card) => {
            if (!card) return;
            card.style.opacity = '';
            card.style.transform = '';
          });
        } else {
          communityInkSection.classList.remove('is_cards_revealed');
          initiativeCards.forEach((card, idx) => {
            if (!card) return;
            const [startP, spanP] = cardRanges[idx];
            const ct = easeOutCubicScrub(clamp01((p - startP) / spanP));
            card.style.opacity = ct.toFixed(3);
            card.style.transform = `translate3d(0, ${((1 - ct) * 26).toFixed(1)}px, 0)`;
          });
        }
      }

      function stepTransitionScrub(ts) {
        scrubRafId = 0;
        const dt = scrubLastTs ? Math.min(0.05, (ts - scrubLastTs) / 1000) : 1 / 60;
        scrubLastTs = ts;

        targetP = computeTransitionProgress();
        const diff = targetP - currentP;
        const smooth = 1 - Math.exp(-11.5 * dt);

        if (Math.abs(diff) < 0.0005) {
          currentP = targetP;
          renderTransition(currentP);
          scrubLastTs = 0;
          return;
        }

        currentP += diff * smooth;
        renderTransition(currentP);
        scrubRafId = window.requestAnimationFrame(stepTransitionScrub);
      }

      function scheduleTransitionScrub() {
        const nextP = computeTransitionProgress();
        if (Math.abs(nextP - currentP) < 0.0005 && lastRenderedP >= 0) return;
        targetP = nextP;
        if (!scrubRafId) {
          scrubLastTs = 0;
          scrubRafId = window.requestAnimationFrame(stepTransitionScrub);
        }
      }

      measureAndCacheLayout();
      currentP = computeTransitionProgress();
      targetP = currentP;
      renderTransition(currentP);

      if (heroBgVideoEl) {
        heroBgVideoEl.addEventListener('loadedmetadata', () => {
          measureAndCacheLayout();
          renderTransition(currentP);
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
            renderTransition(currentP);
          }, 80);
        },
        { passive: true }
      );
      window.addEventListener('scroll', scheduleTransitionScrub, { passive: true });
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

    // 3번 섹션 카드 궤도를 뒤쪽에서 계속 부드럽게 회전하는 별빛
    const orbitStarTail = document.getElementById('orbit_star_tail');
    const orbitStarTailGlow = document.getElementById('orbit_star_tail_glow');
    const orbitStarHead = document.getElementById('orbit_star_head');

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
        const x = STAGE_CX + Math.cos(a) * ORBIT_STAR_RX;
        const y = STAGE_CY + Math.sin(a) * ORBIT_STAR_RY;
        d += i === 0 ? `M ${x.toFixed(1)} ${y.toFixed(1)}` : ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
      }
      orbitStarTail.setAttribute('d', d);
      orbitStarTailGlow.setAttribute('d', d);
      orbitStarTail.style.opacity = '0.9';
      orbitStarTailGlow.style.opacity = '0.24';

      const hx = STAGE_CX + Math.cos(starOrbitAngle) * ORBIT_STAR_RX;
      const hy = STAGE_CY + Math.sin(starOrbitAngle) * ORBIT_STAR_RY;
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

  /* ========================================================================
     3→4번 섹션 중앙 원형 글로우 스크롤 하강 & 4번 섹션 하단 Sticky 피날레(원 소멸→플리 등장)
     ======================================================================== */
  const centerGlowOrb = document.getElementById('recommended_center_glow');
  const recommendSectionEl = document.getElementById('recommend_section');
  const productListContainerEl = recommendSectionEl
    ? recommendSectionEl.querySelector('.product_list_container')
    : null;
  const recommendRowsForOrb = recommendSectionEl
    ? Array.from(recommendSectionEl.querySelectorAll('.product_row'))
    : [];
  const recommendMoreBtn = recommendSectionEl
    ? recommendSectionEl.querySelector('.recommend_more_btn')
    : null;

  if (centerGlowOrb && recommendedSection && recommendSectionEl) {
    let sec3CenterY = 0;
    let sec4TopInMain = 0;
    let stickyStartScrollY = 0;
    let stickyRunway = 900;
    let stickyEndScrollY = 0;
    let useStickyFinale = true;
    let rowTriggerYs = [];
    let currentOrbY = 0;
    let targetOrbY = 0;
    let currentOrbOpacity = 1;
    let targetOrbOpacity = 1;
    let currentPliT = 0;
    let targetPliT = 0;
    let orbRafId = 0;
    let orbLastTs = 0;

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

      if (useStickyFinale && productListContainerEl) {
        const containerH = productListContainerEl.offsetHeight || 2960;
        const sec4PadTop = parseFloat(window.getComputedStyle(recommendSectionEl).paddingTop) || 40;
        const stickyTopVal = vh - containerH;
        productListContainerEl.style.setProperty('--recommend-sticky-top', `${stickyTopVal}px`);

        const mainDocTop = mainContentEl ? mainContentEl.getBoundingClientRect().top + window.scrollY : 0;
        const sec4DocTop = mainDocTop + sec4TopInMain;
        stickyStartScrollY = sec4DocTop + sec4PadTop + containerH - vh;
        stickyRunway = Math.max(1, recommendSectionEl.offsetHeight - sec4PadTop - containerH);
        stickyEndScrollY = stickyStartScrollY + stickyRunway;

        rowTriggerYs = recommendRowsForOrb.map((row) => {
          return sec4TopInMain + sec4PadTop + row.offsetTop + row.offsetHeight * 0.25;
        });
      } else {
        rowTriggerYs = recommendRowsForOrb.map((row) => {
          return sec4TopInMain + row.offsetTop + row.offsetHeight * 0.25;
        });
      }
    }

    function computeCenterGlowTargets() {
      // 폰트/이미지 로딩으로 위 섹션 높이가 변해도 항상 3번 섹션 타이틀 정중앙과 100% 일치하도록 동기화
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
        const fadeT = clamp01Orb((y - (sec4EndY - 360)) / 240);
        return {
          y: Math.min(sec4EndY, y),
          opacity: 1 - fadeT,
          pliT: fadeT >= 0.7 ? 1 : 0
        };
      }

      // Phase A: Sticky 고정 전 (3번 섹션 정중앙 고정 → 4번 섹션 상품들 따라 하강)
      if (scrollY <= stickyStartScrollY) {
        const orbY = viewCenterInMain <= sec3CenterY + 90 ? sec3CenterY : viewCenterInMain;
        return { y: orbY, opacity: 1, pliT: 0 };
      }

      // Phase B: 4번 섹션 하단 Sticky 고정 구간 (기존 스크롤 속도에 맞춘 여유로운 원 하강·소멸 → 플리 등장)
      if (scrollY < stickyEndScrollY) {
        const stickyP = clamp01Orb((scrollY - stickyStartScrollY) / stickyRunway);
        // 0% ~ 52% (~880px): 기존 스크롤과 비슷한 속도로 원이 화면 맨 아래까지 부드럽게 내려가며 소멸
        const dropT = clamp01Orb(stickyP / 0.52);
        const orbY = viewCenterInMain + easeInOutSineOrb(dropT) * (vh * 0.56);
        const opacity = 1 - clamp01Orb((dropT - 0.55) / 0.45);
        // 52% ~ 88% (~610px): 원이 사라진 직후 플리가 자연스러운 속도로 아래에서 위로 등장
        const pliT = easeOutCubicOrb(clamp01Orb((stickyP - 0.52) / 0.36));
        return { y: orbY, opacity, pliT };
      }

      // Phase C: Sticky 해제 후 5번 검색창 섹션으로 자연스럽게 전환 (원 소멸, 플리 유지 — 문서 높이 확장 방지 위해 4번 섹션 내부에 고정)
      return {
        y: sec4TopInMain + recommendSectionEl.offsetHeight - 360,
        opacity: 0,
        pliT: 1
      };
    }

    function applyCenterGlowState(y, opacity, pliT, ts) {
      const pulse = prefersReducedMotion ? 1 : 1 + 0.045 * Math.sin((ts || 0) * 0.0012);
      centerGlowOrb.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${pulse.toFixed(4)})`;
      centerGlowOrb.style.opacity = opacity.toFixed(3);
      centerGlowOrb.style.visibility = opacity <= 0.002 ? 'hidden' : 'visible';

      if (recommendRowsForOrb.length > 0 && !prefersReducedMotion) {
        const revealRefY = useStickyFinale && window.scrollY > stickyStartScrollY
          ? sec4TopInMain + 3000
          : y;
        for (let i = 0; i < recommendRowsForOrb.length; i += 1) {
          recommendRowsForOrb[i].classList.toggle('is_row_revealed', revealRefY >= rowTriggerYs[i]);
        }
      }

      if (recommendMoreBtn && !prefersReducedMotion) {
        const shiftY = (1 - pliT) * 110;
        recommendMoreBtn.style.opacity = pliT.toFixed(3);
        recommendMoreBtn.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0)`;
        recommendMoreBtn.classList.toggle('is_pli_revealed', pliT > 0.2);
      }
    }

    if (!prefersReducedMotion && recommendRowsForOrb.length > 0) {
      recommendSectionEl.classList.add('is_rows_ready');
    }

    measureCenterGlowBounds();
    const initTargets = computeCenterGlowTargets();
    currentOrbY = initTargets.y;
    targetOrbY = initTargets.y;
    currentOrbOpacity = initTargets.opacity;
    targetOrbOpacity = initTargets.opacity;
    currentPliT = initTargets.pliT;
    targetPliT = initTargets.pliT;
    applyCenterGlowState(currentOrbY, currentOrbOpacity, currentPliT, 0);

    if (!prefersReducedMotion) {
      function stepCenterGlow(ts) {
        orbRafId = 0;
        const dt = orbLastTs ? Math.min(0.05, (ts - orbLastTs) / 1000) : 1 / 60;
        orbLastTs = ts;

        const targets = computeCenterGlowTargets();
        targetOrbY = targets.y;
        targetOrbOpacity = targets.opacity;
        targetPliT = targets.pliT;

        const smooth = 1 - Math.exp(-8.8 * dt);
        const diffY = targetOrbY - currentOrbY;
        const diffOp = targetOrbOpacity - currentOrbOpacity;
        const diffPli = targetPliT - currentPliT;

        currentOrbY = Math.abs(diffY) < 0.4 ? targetOrbY : currentOrbY + diffY * smooth;
        currentOrbOpacity = Math.abs(diffOp) < 0.004 ? targetOrbOpacity : currentOrbOpacity + diffOp * smooth;
        currentPliT = Math.abs(diffPli) < 0.004 ? targetPliT : currentPliT + diffPli * smooth;

        applyCenterGlowState(currentOrbY, currentOrbOpacity, currentPliT, ts);

        const sec3Rect = recommendedSection.getBoundingClientRect();
        const sec4Rect = recommendSectionEl.getBoundingClientRect();
        const vh = window.innerHeight || 900;
        const inRange = sec4Rect.bottom >= -260 && sec3Rect.top <= vh + 200;
        const isSettling = Math.abs(diffY) >= 0.4 || Math.abs(diffOp) >= 0.004 || Math.abs(diffPli) >= 0.004;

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
        currentOrbY = t.y;
        currentOrbOpacity = t.opacity;
        currentPliT = t.pliT;
        applyCenterGlowState(currentOrbY, currentOrbOpacity, currentPliT, performance.now());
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
});
