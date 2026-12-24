/**
 * Native Apple-HIG Aligned 3D Pop-Up Birthday Card Controller
 * - Automatic & Manual Light / Dark Appearance + 3D Studio Sync
 * - Full Accessibility Verification Support (Reduced Transparency + Increased Contrast)
 * - First-Class Live 3D Friend Photo Placement & Framing
 * - Streamlined 2-Card Gift Keepsake Flow
 * - Quietly Tucked Compact Customization Popover (?view=1 hides all seller UI)
 */

import {
  CARD_THEMES,
  HEADLINE_PRESETS,
  LETTER_TEMPLATES,
  PHOTO_FRAME_STYLES,
  encodeCardToHash,
  loadInitialCardConfig,
  saveCardDraft,
} from './card-config.js';
import { PopupBirthdayCard3D } from './popup-card-3d.js';
import { birthdaySound } from './sound-engine.js';
import { MicBlowDetector } from './mic-blow.js';
import { generateBirthdayPoster } from './poster-exporter.js';
import { sfIcon, hydrateStaticIcons } from './sf-symbols.js';

function showToast(msg) {
  const el = document.getElementById('global-toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove('show'), 2600);
}

document.addEventListener('DOMContentLoaded', () => {
  hydrateStaticIcons(document);

  const { data: cardData, isDeliveryView } = loadInitialCardConfig();
  if (isDeliveryView) {
    document.body.classList.add('delivery-view');
  }

  // ========================================================================
  // 1. APPEARANCE (LIGHT / DARK) & ACCESSIBILITY (REDUCED TRANSPARENCY / HIGH CONTRAST)
  // ========================================================================
  const urlParams = new URLSearchParams(window.location.search);
  const darkMQ = window.matchMedia('(prefers-color-scheme: dark)');
  const rtMQ = window.matchMedia('(prefers-reduced-transparency: reduce)');
  const hcMQ = window.matchMedia('(prefers-contrast: more)');

  let appearancePref = urlParams.get('appearance') || localStorage.getItem('atelier_appearance') || 'light';
  let reducedTransparency = urlParams.get('rt') === '1' || rtMQ.matches;
  let highContrast = urlParams.get('hc') === '1' || hcMQ.matches;

  const resolveIsLight = () => {
    if (appearancePref === 'light') return true;
    if (appearancePref === 'dark') return false;
    return !darkMQ.matches;
  };

  let card3D = null;
  const appearanceIconEl = document.getElementById('appearance-icon');
  const toggleRT = document.getElementById('toggle-reduced-transparency');
  const toggleHC = document.getElementById('toggle-high-contrast');

  const syncAppearanceAndA11y = () => {
    const isLight = resolveIsLight();
    document.documentElement.setAttribute('data-appearance', isLight ? 'light' : 'dark');
    document.documentElement.setAttribute('data-reduced-transparency', reducedTransparency ? 'true' : 'false');
    document.documentElement.setAttribute('data-high-contrast', highContrast ? 'true' : 'false');

    appearanceIconEl.innerHTML = sfIcon(isLight ? 'moon' : 'sun', 16);
    toggleRT.checked = reducedTransparency;
    toggleHC.checked = highContrast;

    document.querySelectorAll('[data-appearance-opt]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.appearanceOpt === appearancePref);
    });

    if (card3D) {
      card3D.setAppearance(isLight);
    }
  };

  syncAppearanceAndA11y();

  darkMQ.addEventListener?.('change', () => {
    if (appearancePref === 'system') syncAppearanceAndA11y();
  });
  rtMQ.addEventListener?.('change', (e) => {
    reducedTransparency = e.matches;
    syncAppearanceAndA11y();
  });
  hcMQ.addEventListener?.('change', (e) => {
    highContrast = e.matches;
    syncAppearanceAndA11y();
  });

  document.getElementById('btn-appearance').addEventListener('click', () => {
    appearancePref = resolveIsLight() ? 'dark' : 'light';
    localStorage.setItem('atelier_appearance', appearancePref);
    syncAppearanceAndA11y();
    showToast(resolveIsLight() ? '已切换至浅色自然光模式' : '已切换至深色晚间画廊模式');
  });

  document.querySelectorAll('[data-appearance-opt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      appearancePref = btn.dataset.appearanceOpt;
      localStorage.setItem('atelier_appearance', appearancePref);
      syncAppearanceAndA11y();
    });
  });

  toggleRT.addEventListener('change', () => {
    reducedTransparency = toggleRT.checked;
    syncAppearanceAndA11y();
  });

  toggleHC.addEventListener('change', () => {
    highContrast = toggleHC.checked;
    syncAppearanceAndA11y();
  });

  // Popover toggles (Display & Tucked-Away Customization Inspector)
  const displayBtn = document.getElementById('btn-display-menu');
  const displayPopover = document.getElementById('display-popover');
  const studioBtn = document.getElementById('btn-open-studio');
  const studioPopover = document.getElementById('studio-popover');

  const closeAllPopovers = () => {
    displayPopover.hidden = true;
    displayBtn.setAttribute('aria-expanded', 'false');
    displayBtn.classList.remove('active');
    if (studioPopover) {
      studioPopover.hidden = true;
      studioBtn?.setAttribute('aria-expanded', 'false');
    }
  };

  displayBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const opening = displayPopover.hidden;
    closeAllPopovers();
    if (opening) {
      displayPopover.hidden = false;
      displayBtn.setAttribute('aria-expanded', 'true');
      displayBtn.classList.add('active');
    }
  });
  document.getElementById('btn-close-display').addEventListener('click', closeAllPopovers);

  studioBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const opening = studioPopover.hidden;
    closeAllPopovers();
    if (opening) {
      studioPopover.hidden = false;
      studioBtn.setAttribute('aria-expanded', 'true');
    }
  });
  document.getElementById('btn-close-studio')?.addEventListener('click', closeAllPopovers);

  // Keyboard shortcut: Ctrl+, / Cmd+, opens tucked customization popover; Escape closes overlays
  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === ',' && !isDeliveryView) {
      e.preventDefault();
      const opening = studioPopover.hidden;
      closeAllPopovers();
      if (opening) {
        studioPopover.hidden = false;
        studioBtn?.setAttribute('aria-expanded', 'true');
      }
    } else if (e.key === 'Escape') {
      closeAllPopovers();
      closeAllSheets();
    }
  });

  document.addEventListener('click', (e) => {
    if (!displayPopover.hidden && !displayPopover.contains(e.target) && !displayBtn.contains(e.target)) {
      displayPopover.hidden = true;
      displayBtn.setAttribute('aria-expanded', 'false');
      displayBtn.classList.remove('active');
    }
    if (studioPopover && !studioPopover.hidden && !studioPopover.contains(e.target) && !studioBtn?.contains(e.target)) {
      studioPopover.hidden = true;
      studioBtn?.setAttribute('aria-expanded', 'false');
    }
  });

  // ========================================================================
  // 2. STAGE CAPTIONS & PASSCODE GATE
  // ========================================================================
  const foldSlider = document.getElementById('fold-slider');
  const foldPctEl = document.getElementById('fold-pct');
  const unsealBtn = document.getElementById('btn-unseal-open');
  const blowHoldBtn = document.getElementById('btn-blow-hold');
  const micBlowBtn = document.getElementById('btn-mic-blow');
  const micLabel = document.getElementById('mic-label');
  const macroBtn = document.getElementById('btn-macro-view');
  const relightBtn = document.getElementById('btn-relight');
  const confettiBtn = document.getElementById('btn-confetti');
  const musicBtn = document.getElementById('btn-music');
  const musicLabel = document.getElementById('music-label');
  const cleanViewBtn = document.getElementById('btn-clean-view');
  const cleanViewIcon = document.getElementById('clean-view-icon');

  const captionEyebrow = document.getElementById('caption-eyebrow');
  const captionTitle = document.getElementById('caption-title');
  const captionHint = document.getElementById('caption-hint');

  const syncStageCaptions = () => {
    captionEyebrow.textContent = cardData.age ? `CHAPTER ${cardData.age}` : cardData.date || 'BIRTHDAY EDITION';
    captionTitle.textContent = `致 ${cardData.to}`;
  };
  syncStageCaptions();

  const passOverlay = document.getElementById('passcode-overlay');
  const passInput = document.getElementById('passcode-input');
  const passHintEl = document.getElementById('passcode-hint');
  const passSubmitBtn = document.getElementById('btn-passcode-unlock');
  let passcodeUnlocked = !cardData.passcode;

  const checkPasscodeGate = () => {
    if (!passcodeUnlocked && cardData.passcode) {
      passHintEl.textContent = cardData.passcodeHint || '输入专属解锁暗号';
      passOverlay.hidden = false;
      passInput.focus();
      return false;
    }
    return true;
  };

  if (isDeliveryView && cardData.passcode) {
    checkPasscodeGate();
  }

  const attemptUnlock = () => {
    if (passInput.value.trim() === cardData.passcode.trim()) {
      passcodeUnlocked = true;
      passOverlay.hidden = true;
      birthdaySound.playWaxUnseal();
      showToast('验证通过，正在展开卡片');
      card3D.openCard();
      updateOpenUI(true);
    } else {
      passInput.value = '';
      showToast('暗号不正确，请再试一次');
    }
  };
  passSubmitBtn.addEventListener('click', attemptUnlock);
  passInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') attemptUnlock();
  });

  // ========================================================================
  // 3. INITIALIZE PHOTOREALISTIC 3D POP-UP CARD ENGINE
  // ========================================================================
  card3D = new PopupBirthdayCard3D(document.getElementById('card-3d-canvas'), cardData, {
    initialLightMode: resolveIsLight(),
    onUnseal: () => handleOpenCard(),
    onPhotoClick: () => openPhotoCustomizer(),
    onGiftClick: () => openGiftsSheet(),
    onOpenProgress: (p) => {
      const pct = Math.round(p * 100);
      foldSlider.value = String(pct);
      foldPctEl.textContent = `${pct}%`;
    },
    onCandlesBlown: () => {
      birthdaySound.playCelebrationBurst();
      blowHoldBtn.hidden = true;
      micBlowBtn.hidden = true;
      relightBtn.hidden = false;
      micDetector.stop();
      captionHint.textContent = '蜡烛已吹灭，愿你的心愿在新的一岁从容实现';
      showToast('生日快乐，愿所有心愿如约而至');
    },
  });

  window.addEventListener('resize', () => card3D.resize());

  const updateOpenUI = (isOpen) => {
    if (isOpen) {
      unsealBtn.hidden = true;
      macroBtn.hidden = false;
      confettiBtn.hidden = false;
      if (!card3D.allBlown) {
        blowHoldBtn.hidden = false;
        micBlowBtn.hidden = false;
        relightBtn.hidden = true;
      } else {
        blowHoldBtn.hidden = true;
        micBlowBtn.hidden = true;
        relightBtn.hidden = false;
      }
      captionHint.textContent = isDeliveryView
        ? '自由拖动旋转视角 · 轻触左侧相框可近距离欣赏合照'
        : '自由拖动旋转视角 · 轻触左侧相框或右上角可定制朋友照片';
    } else {
      unsealBtn.hidden = false;
      blowHoldBtn.hidden = true;
      micBlowBtn.hidden = true;
      macroBtn.hidden = true;
      relightBtn.hidden = true;
      confettiBtn.hidden = true;
      captionHint.textContent = '轻触火漆展开卡片，或拖动欣赏纸张质感';
    }
  };

  function handleOpenCard() {
    if (!checkPasscodeGate()) return;
    birthdaySound.playWaxUnseal();
    card3D.openCard();
    updateOpenUI(true);
    if (!birthdaySound.muted && !birthdaySound.songPlaying) {
      setTimeout(() => {
        birthdaySound.playHappyBirthday();
        syncMusicBtn(true);
      }, 650);
    }
  }

  unsealBtn.addEventListener('click', handleOpenCard);

  foldSlider.addEventListener('input', () => {
    const val = parseInt(foldSlider.value, 10) / 100;
    foldPctEl.textContent = `${Math.round(val * 100)}%`;
    if (val > 0.15 && !checkPasscodeGate()) {
      foldSlider.value = '0';
      foldPctEl.textContent = '0%';
      return;
    }
    card3D.setTargetOpen(val);
    if (val > 0.42) {
      card3D.setCameraPreset('open');
      updateOpenUI(true);
    } else if (val < 0.08) {
      card3D.setCameraPreset('sealed');
      updateOpenUI(false);
    }
  });

  // ========================================================================
  // 4. CANDLE BLOW-OUT, MACRO VIEW, MUSIC & CLEAN VIEW
  // ========================================================================
  const startHoldBlow = (e) => {
    e.preventDefault();
    card3D.setCameraPreset('candles');
    card3D.setBlowWind(1.0);
    blowHoldBtn.classList.add('blowing');
    birthdaySound.playBlowExtinguish();
  };
  const stopHoldBlow = () => {
    card3D.setBlowWind(0);
    blowHoldBtn.classList.remove('blowing');
  };
  blowHoldBtn.addEventListener('pointerdown', startHoldBlow);
  window.addEventListener('pointerup', stopHoldBlow);
  window.addEventListener('pointercancel', stopHoldBlow);

  const micDetector = new MicBlowDetector(
    (energy) => {
      card3D.setBlowWind(energy);
      micBlowBtn.classList.toggle('blowing', energy > 0.42);
    },
    (status) => {
      if (status === 'listening') {
        micBlowBtn.classList.add('active');
        micLabel.textContent = '正在聆听吹气';
        card3D.setCameraPreset('candles');
        showToast('麦克风已开启，请轻吹一口气吹灭蜡烛');
      } else if (status === 'denied' || status === 'unsupported') {
        showToast('未获取到麦克风权限，可长按“长按吹灭蜡烛”按钮');
      } else {
        micBlowBtn.classList.remove('active', 'blowing');
        micLabel.textContent = '吹气';
      }
    }
  );

  micBlowBtn.addEventListener('click', () => {
    if (micDetector.active) micDetector.stop();
    else micDetector.start();
  });

  macroBtn.addEventListener('click', () => {
    if (card3D.openProgress < 0.5) handleOpenCard();
    card3D.setCameraPreset('candles');
  });

  relightBtn.addEventListener('click', () => {
    card3D.relightCandles();
    card3D.setCameraPreset('candles');
    birthdaySound.playWaxUnseal();
    relightBtn.hidden = true;
    blowHoldBtn.hidden = false;
    micBlowBtn.hidden = false;
    showToast('蜡烛已重新点亮');
  });

  confettiBtn.addEventListener('click', () => {
    card3D.launchConfetti();
    birthdaySound.playCelebrationBurst();
  });

  const syncMusicBtn = (playing) => {
    musicBtn.classList.toggle('active', playing);
    musicBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    musicBtn.querySelector('[data-sf]').innerHTML = sfIcon(playing ? 'speaker' : 'speakerSlash', 16);
    musicLabel.textContent = playing ? '演奏中' : '八音盒';
  };
  birthdaySound.onSongState = syncMusicBtn;
  musicBtn.addEventListener('click', () => {
    const playing = birthdaySound.toggleHappyBirthday();
    showToast(playing ? '八音盒《生日快乐》演奏中' : '已暂停音乐');
  });

  cleanViewBtn.addEventListener('click', () => {
    const active = document.body.classList.toggle('clean-view');
    cleanViewBtn.classList.toggle('active', active);
    cleanViewBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
    cleanViewIcon.innerHTML = sfIcon(active ? 'eyeSlash' : 'eye', 16);
    closeAllPopovers();
    if (active) showToast('已进入纯净观赏模式，再次点击右上角退出');
  });

  // ========================================================================
  // 5. BOTTOM 5-ITEM NATIVE TAB NAVIGATION & SHEETS
  // ========================================================================
  const tabItems = document.querySelectorAll('.tab-item');
  const setActiveTab = (tabId) => {
    tabItems.forEach((t) => {
      const isAct = t.dataset.act === tabId;
      t.classList.toggle('active', isAct);
      if (isAct) t.setAttribute('aria-current', 'page');
      else t.removeAttribute('aria-current');
    });
  };

  const letterBackdrop = document.getElementById('letter-modal-backdrop');
  const giftsBackdrop = document.getElementById('gifts-modal-backdrop');
  const keepsakeBackdrop = document.getElementById('keepsake-modal-backdrop');

  const closeAllSheets = () => {
    [letterBackdrop, giftsBackdrop, keepsakeBackdrop].forEach((el) => {
      el.hidden = true;
    });
    setActiveTab('stage');
  };

  tabItems.forEach((tab) => {
    tab.addEventListener('click', () => {
      const act = tab.dataset.act;
      closeAllPopovers();
      setActiveTab(act);

      if (act === 'stage') {
        closeAllSheets();
        card3D.setCameraPreset(card3D.openProgress > 0.35 ? 'open' : 'sealed');
      } else if (act === 'letter') {
        openLetterSheet();
      } else if (act === 'gifts') {
        if (card3D.openProgress > 0.35) card3D.setCameraPreset('gifts');
        openGiftsSheet();
      } else if (act === 'keepsake') {
        openKeepsakeSheet();
      }
    });
  });

  // ========================================================================
  // 6. FRIEND PHOTO CUSTOMIZATION (Lives inside top #studio-popover!)
  // ========================================================================
  const inspectorPhotoSection = document.getElementById('inspector-photo-section');
  const photoLiveFrame = document.getElementById('photo-live-frame');
  const photoPreviewImg = document.getElementById('photo-preview-img');
  const photoEmptyState = document.getElementById('photo-empty-placeholder');
  const photoLiveCaption = document.getElementById('photo-live-caption');
  const photoUploadBtnLabel = document.getElementById('photo-upload-btn-label');
  const photoFileInput = document.getElementById('friend-photo-input');
  const photoFrameSeg = document.getElementById('photo-frame-segmented');
  const photoZoomSlider = document.getElementById('photo-zoom-slider');
  const photoOffsetSlider = document.getElementById('photo-offset-slider');
  const photoCaptionInput = document.getElementById('photo-caption-input');
  const photoStripBlock = document.getElementById('photo-strip-block');
  const photoThumbsStrip = document.getElementById('photo-thumbs-strip');

  // Render Liquid Glass Frame Style Segmented Control
  PHOTO_FRAME_STYLES.forEach((fs) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `lg-seg-option ${(cardData.photoFrameStyle || 'polaroid') === fs.id ? 'active' : ''}`;
    btn.dataset.frame = fs.id;
    btn.textContent = fs.name;
    btn.addEventListener('click', () => {
      cardData.photoFrameStyle = fs.id;
      photoFrameSeg.querySelectorAll('.lg-seg-option').forEach((b) => {
        b.classList.toggle('active', b.dataset.frame === fs.id);
      });
      syncPhotoSheetUI();
      card3D.updateFriendPhoto();
      saveCardDraft(cardData);
    });
    photoFrameSeg.appendChild(btn);
  });

  function syncPhotoSheetUI() {
    const style = cardData.photoFrameStyle || 'polaroid';
    photoLiveFrame.className = `photo-live-frame frame-${style}`;

    const zoom = cardData.photoZoom || 1.0;
    const offsetY = cardData.photoOffsetY || 0;
    photoZoomSlider.value = String(Math.round(zoom * 100));
    photoOffsetSlider.value = String(Math.round(offsetY * 100));

    const primary = cardData.photos?.[0] || null;
    if (primary && primary.dataUrl) {
      photoPreviewImg.src = primary.dataUrl;
      photoPreviewImg.hidden = false;
      photoPreviewImg.style.transform = `scale(${zoom}) translateY(${offsetY * 22}%)`;
      photoEmptyState.hidden = true;
      photoUploadBtnLabel.textContent = '添加或更换照片';
      photoCaptionInput.value = primary.caption || '';
      photoLiveCaption.textContent = primary.caption || `WITH YOU · ${cardData.date || '2026'}`;
    } else {
      photoPreviewImg.hidden = true;
      photoEmptyState.hidden = false;
      photoUploadBtnLabel.textContent = '选择朋友照片';
      photoCaptionInput.value = '';
      photoLiveCaption.textContent = 'ARCHIVAL PRINT · 4×5';
    }

    // Multi-photo strip
    if (cardData.photos && cardData.photos.length > 0) {
      photoStripBlock.hidden = false;
      photoThumbsStrip.innerHTML = '';
      cardData.photos.forEach((p, idx) => {
        const item = document.createElement('div');
        item.className = `photo-thumb-item ${idx === 0 ? 'primary' : ''}`;
        item.title = idx === 0 ? '当前 3D 相框主图' : '轻点设为 3D 相框主图';
        item.innerHTML = `<img src="${p.dataUrl}" alt="朋友照片 ${idx + 1}" /><button class="photo-thumb-del" type="button" aria-label="删除照片">${sfIcon('xmark', 11)}</button>`;
        item.addEventListener('click', (e) => {
          if (e.target.closest('.photo-thumb-del')) return;
          if (idx > 0) {
            const [picked] = cardData.photos.splice(idx, 1);
            cardData.photos.unshift(picked);
            syncPhotoSheetUI();
            card3D.updateFriendPhoto();
            saveCardDraft(cardData);
            showToast('已切换 3D 相框展示照片');
          }
        });
        item.querySelector('.photo-thumb-del').addEventListener('click', () => {
          cardData.photos.splice(idx, 1);
          syncPhotoSheetUI();
          card3D.updateFriendPhoto();
          saveCardDraft(cardData);
        });
        photoThumbsStrip.appendChild(item);
      });
    } else {
      photoStripBlock.hidden = true;
    }
  }

  function openPhotoCustomizer() {
    if (isDeliveryView || !studioPopover) return;
    closeAllSheets();
    closeAllPopovers();
    syncPhotoSheetUI();
    studioPopover.hidden = false;
    studioBtn?.setAttribute('aria-expanded', 'true');
    if (inspectorPhotoSection) {
      inspectorPhotoSection.open = true;
      inspectorPhotoSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  syncPhotoSheetUI();

  photoFileInput.addEventListener('change', (e) => {
    const files = Array.from(e.target.files || []).slice(0, 3);
    if (!files.length) return;
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (!Array.isArray(cardData.photos)) cardData.photos = [];
        cardData.photos.unshift({
          dataUrl: ev.target.result,
          caption: photoCaptionInput.value.trim() || `WITH YOU · ${cardData.date || '2026'}`,
        });
        if (cardData.photos.length > 3) cardData.photos.length = 3;
        syncPhotoSheetUI();
        card3D.updateFriendPhoto();
        saveCardDraft(cardData);
        showToast('照片已装裱至 3D 卡片立体相框');
      };
      reader.readAsDataURL(file);
    });
    photoFileInput.value = '';
  });

  photoZoomSlider.addEventListener('input', () => {
    cardData.photoZoom = parseInt(photoZoomSlider.value, 10) / 100;
    syncPhotoSheetUI();
    card3D.updateFriendPhoto();
    saveCardDraft(cardData);
  });

  photoOffsetSlider.addEventListener('input', () => {
    cardData.photoOffsetY = parseInt(photoOffsetSlider.value, 10) / 100;
    syncPhotoSheetUI();
    card3D.updateFriendPhoto();
    saveCardDraft(cardData);
  });

  photoCaptionInput.addEventListener('input', () => {
    if (cardData.photos && cardData.photos[0]) {
      cardData.photos[0].caption = photoCaptionInput.value;
      photoLiveCaption.textContent = photoCaptionInput.value || `WITH YOU · ${cardData.date || '2026'}`;
      card3D.updateFriendPhoto();
      saveCardDraft(cardData);
    }
  });

  // ========================================================================
  // 7. LETTER READING SHEET
  // ========================================================================
  const letterToEl = document.getElementById('letter-to');
  const letterBodyEl = document.getElementById('letter-body');
  const letterFromEl = document.getElementById('letter-from');
  const memoryGridEl = document.getElementById('memory-photos-grid');

  function openLetterSheet() {
    closeAllSheets();
    setActiveTab('letter');
    letterToEl.textContent = `${cardData.to}：`;
    letterBodyEl.textContent = cardData.letter;
    letterFromEl.textContent = `— ${cardData.from} · ${cardData.date}`;

    memoryGridEl.innerHTML = '';
    if (cardData.photos && cardData.photos.length > 0) {
      memoryGridEl.hidden = false;
      cardData.photos.forEach((p, i) => {
        const div = document.createElement('div');
        div.className = 'memory-polaroid';
        div.innerHTML = `<img src="${p.dataUrl}" alt="回忆照片" /><span>${p.caption || `MEMORY 0${i + 1}`}</span>`;
        memoryGridEl.appendChild(div);
      });
    } else {
      memoryGridEl.hidden = true;
    }
    letterBackdrop.hidden = false;
  }

  document.getElementById('close-letter-modal').addEventListener('click', closeAllSheets);
  letterBackdrop.addEventListener('click', (e) => {
    if (e.target === letterBackdrop) closeAllSheets();
  });

  // ========================================================================
  // 8. STREAMLINED 2-CARD GIFT KEEPSAKE SHEET
  // ========================================================================
  const vouchersListEl = document.getElementById('vouchers-list');
  const redeemedSet = new Set();

  function openGiftsSheet() {
    closeAllSheets();
    setActiveTab('gifts');
    vouchersListEl.innerHTML = '';

    const items = (cardData.vouchers || []).slice(0, 2);
    items.forEach((v, idx) => {
      const row = document.createElement('div');
      row.className = `voucher-row ${redeemedSet.has(idx) ? 'redeemed' : ''}`;
      const iconName = idx === 0 ? 'gift' : 'sparkles';
      row.innerHTML = `
        <div class="voucher-icon-badge">${sfIcon(iconName, 20)}</div>
        <div class="voucher-info">
          <div class="voucher-title">${v.title}</div>
          <div class="voucher-desc">${v.desc}</div>
          <div class="voucher-code">${v.code || `GIFT · 0${idx + 1}`}</div>
        </div>
        <button class="voucher-redeem-btn" type="button">签收</button>
        <div class="voucher-signed-badge">${sfIcon('sealCheck', 15)}<span>已签收</span></div>
      `;
      row.querySelector('.voucher-redeem-btn').addEventListener('click', () => {
        redeemedSet.add(idx);
        row.classList.add('redeemed');
        birthdaySound.playStampThud();
        card3D.launchConfetti();
        showToast(`已签收「${v.title}」`);
      });
      vouchersListEl.appendChild(row);
    });

    giftsBackdrop.hidden = false;
  }

  document.getElementById('close-gifts-modal').addEventListener('click', closeAllSheets);
  giftsBackdrop.addEventListener('click', (e) => {
    if (e.target === giftsBackdrop) closeAllSheets();
  });

  // ========================================================================
  // 9. KEEPSAKE EXPORT SHEET
  // ========================================================================
  const posterImg = document.getElementById('poster-preview-img');
  const posterDownload = document.getElementById('poster-download-link');

  async function openKeepsakeSheet() {
    closeAllSheets();
    setActiveTab('keepsake');
    showToast('正在生成高清留念画卡...');
    const dataUrl = await generateBirthdayPoster(card3D, cardData, resolveIsLight());
    posterImg.src = dataUrl;
    posterDownload.href = dataUrl;
    posterDownload.download = `立体生日贺卡_${cardData.to}.png`;
    keepsakeBackdrop.hidden = false;
  }

  document.getElementById('close-keepsake-modal').addEventListener('click', closeAllSheets);
  keepsakeBackdrop.addEventListener('click', (e) => {
    if (e.target === keepsakeBackdrop) closeAllSheets();
  });

  // ========================================================================
  // 10. COMPACT TUCKED-AWAY CUSTOMIZATION INSPECTOR (Hidden on ?view=1)
  // ========================================================================
  const themeGrid = document.getElementById('theme-options-grid');
  const headlinePresetsWrap = document.getElementById('headline-presets-row');
  const letterPresetsWrap = document.getElementById('letter-presets-row');
  const vouchersEditor = document.getElementById('st-vouchers-editor');

  const inTo = document.getElementById('st-to');
  const inFrom = document.getElementById('st-from');
  const inAge = document.getElementById('st-age');
  const inDate = document.getElementById('st-date');
  const inHeadline = document.getElementById('st-headline');
  const inSubline = document.getElementById('st-subline');
  const inLetter = document.getElementById('st-letter');
  const inPasscode = document.getElementById('st-passcode');

  let refreshTimer = null;
  const triggerLive3DUpdate = () => {
    saveCardDraft(cardData);
    syncStageCaptions();
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(() => {
      card3D.updateConfig(cardData);
    }, 180);
  };

  // Render 4 Liquid Glass Paper Material Options
  Object.values(CARD_THEMES).forEach((t) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `lg-option-card ${cardData.theme === t.id ? 'active' : ''}`;
    btn.dataset.themeId = t.id;
    btn.innerHTML = `
      <span class="option-swatch" style="background:${t.swatch}"></span>
      <div>
        <div class="option-title">${t.name}</div>
        <div class="option-sub">${t.tag}</div>
      </div>
    `;
    btn.addEventListener('click', () => {
      cardData.theme = t.id;
      themeGrid.querySelectorAll('.lg-option-card').forEach((c) => {
        c.classList.toggle('active', c.dataset.themeId === t.id);
      });
      card3D.updateConfig(cardData);
      saveCardDraft(cardData);
      showToast(`已切换纸张材质：${t.name}`);
    });
    themeGrid.appendChild(btn);
  });

  // Render Editorial Cover Title Chips
  HEADLINE_PRESETS.forEach((hp) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = `lg-chip ${cardData.headline === hp.value ? 'active' : ''}`;
    chip.textContent = hp.label;
    chip.addEventListener('click', () => {
      cardData.headline = hp.value;
      inHeadline.value = hp.value;
      headlinePresetsWrap.querySelectorAll('.lg-chip').forEach((c) => c.classList.toggle('active', c === chip));
      triggerLive3DUpdate();
    });
    headlinePresetsWrap.appendChild(chip);
  });

  // Render 3 Minimalist Letter Presets
  LETTER_TEMPLATES.forEach((tpl) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'lg-chip';
    chip.textContent = tpl.name;
    chip.addEventListener('click', () => {
      cardData.subline = tpl.subline;
      cardData.letter = tpl.letter;
      inSubline.value = tpl.subline;
      inLetter.value = tpl.letter;
      triggerLive3DUpdate();
      showToast(`已套用「${tpl.name}」文案`);
    });
    letterPresetsWrap.appendChild(chip);
  });

  function renderVoucherEditors() {
    vouchersEditor.innerHTML = '';
    const items = (cardData.vouchers || []).slice(0, 2);
    cardData.vouchers = items;

    items.forEach((v, idx) => {
      const grp = document.createElement('div');
      grp.className = 'grouped-list compact-fields';
      grp.innerHTML = `
        <label class="inline-field">
          <span>礼券 ${idx + 1}</span>
          <input class="v-title" type="text" value="${v.title}" placeholder="礼券名称" />
        </label>
        <label class="inline-field">
          <span>说明</span>
          <input class="v-desc" type="text" value="${v.desc}" placeholder="兑现说明" />
        </label>
      `;
      grp.querySelector('.v-title').addEventListener('input', (e) => {
        cardData.vouchers[idx].title = e.target.value;
        saveCardDraft(cardData);
      });
      grp.querySelector('.v-desc').addEventListener('input', (e) => {
        cardData.vouchers[idx].desc = e.target.value;
        saveCardDraft(cardData);
      });
      vouchersEditor.appendChild(grp);
    });
  }

  const populateStudioFields = () => {
    inTo.value = cardData.to;
    inFrom.value = cardData.from;
    inAge.value = cardData.age;
    inDate.value = cardData.date;
    inHeadline.value = cardData.headline;
    inSubline.value = cardData.subline;
    inLetter.value = cardData.letter;
    inPasscode.value = cardData.passcode || '';
    renderVoucherEditors();
  };

  [
    [inTo, 'to'],
    [inFrom, 'from'],
    [inAge, 'age'],
    [inDate, 'date'],
    [inHeadline, 'headline'],
    [inSubline, 'subline'],
    [inLetter, 'letter'],
    [inPasscode, 'passcode'],
  ].forEach(([el, key]) => {
    el.addEventListener('input', () => {
      cardData[key] = el.value;
      triggerLive3DUpdate();
    });
  });

  populateStudioFields();

  // Copy Clean Delivery URL (?view=1#card=...)
  document.getElementById('btn-copy-delivery-url').addEventListener('click', () => {
    const hash = encodeCardToHash(cardData);
    const url = new URL(window.location.href);
    url.searchParams.set('view', '1');
    url.hash = `card=${hash}`;
    const deliveryUrl = url.toString();

    const ok = () => {
      birthdaySound.playCelebrationBurst();
      showToast('纯净赠送链接已复制，收件人打开不显示定制入口');
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(deliveryUrl).then(ok).catch(() => {
        fallbackCopy(deliveryUrl);
        ok();
      });
    } else {
      fallbackCopy(deliveryUrl);
      ok();
    }
  });

  // Preview as Recipient
  document.getElementById('btn-preview-buyer').addEventListener('click', () => {
    closeAllPopovers();
    card3D.closeCard();
    updateOpenUI(false);
    if (cardData.passcode) {
      passcodeUnlocked = false;
      checkPasscodeGate();
    }
    showToast('已切换至收件人拆封视角');
  });

  // Export & Import JSON Configuration
  document.getElementById('btn-export-order').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(cardData, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `生日卡片配置_${cardData.to}_${cardData.date}.json`;
    a.click();
    showToast('配置文件已导出');
  });

  document.getElementById('st-import-order').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const imported = JSON.parse(ev.target.result);
        if (Array.isArray(imported.vouchers)) imported.vouchers = imported.vouchers.slice(0, 2);
        Object.assign(cardData, imported);
        populateStudioFields();
        syncPhotoSheetUI();
        card3D.updateConfig(cardData);
        saveCardDraft(cardData);
        syncStageCaptions();
        showToast('已载入卡片配置');
      } catch {
        showToast('配置文件格式不正确');
      }
    };
    reader.readAsText(file);
  });

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
});
