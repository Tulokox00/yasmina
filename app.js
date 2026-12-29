(() => {
  "use strict";

  const config = window.CALENDAR_CONFIG;
  const days = window.CALENDAR_DAYS;
  const specialDay = window.SPECIAL_DAY;
  const loveNotes = Array.isArray(window.LOVE_NOTES) ? window.LOVE_NOTES : [];

  const STORAGE_KEYS = {
    unlocked: "love_calendar_unlocked_v1",
    openedDays: "love_calendar_opened_days_v1",
    favoriteDays: "love_calendar_favorites_v1",
    wishes: "love_calendar_wishes_v1"
  };

  // DOM References
  const starsLayer = document.getElementById("stars-layer");
  const burstLayer = document.getElementById("burst-layer");
  const lockScreen = document.getElementById("lock-screen");
  const lockCard = lockScreen.querySelector(".lock-card");
  const archEmblem = document.getElementById("arch-emblem");
  const calendarScreen = document.getElementById("calendar-screen");
  const passwordHintEl = document.getElementById("password-hint");
  const pinDots = document.getElementById("pin-dots");
  const pinSlots = Array.from(pinDots.querySelectorAll(".pin-slot"));
  const pinFeedback = document.getElementById("pin-feedback");
  const keypad = document.getElementById("keypad");
  const relockBtn = document.getElementById("relock-btn");

  const videoBtn = document.getElementById("open-video-btn");
  const todayGreetingEl = document.getElementById("today-greeting");
  const openNoteBtn = document.getElementById("open-note-btn");
  const noteModal = document.getElementById("note-modal");
  const noteModalContent = document.getElementById("note-modal-content");
  const noteArabicEl = document.getElementById("note-arabic");
  const noteTextEl = document.getElementById("note-text");
  const nextNoteBtn = document.getElementById("next-note-btn");
  const videoBadgeEl = document.getElementById("video-badge");
  const videoTitleEl = document.getElementById("video-title");
  const videoSubtitleEl = document.getElementById("video-subtitle");
  const videoModal = document.getElementById("video-modal");
  const videoModalTitle = document.getElementById("video-modal-title");
  const videoModalCaption = document.getElementById("video-modal-caption");
  const specialVideo = document.getElementById("special-video");
  const replayVideoBtn = document.getElementById("replay-video-btn");

  const nextCountdownLabel = document.getElementById("next-countdown-label");
  const nextCountdownTarget = document.getElementById("next-countdown-target");
  const cdDays = document.getElementById("cd-days");
  const cdHours = document.getElementById("cd-hours");
  const cdMins = document.getElementById("cd-mins");
  const cdSecs = document.getElementById("cd-secs");

  const progressPill = document.getElementById("progress-pill");
  const progressFill = document.getElementById("progress-fill");
  const favoritesSummary = document.getElementById("favorites-summary");
  const daysGrid = document.getElementById("days-grid");

  const specialDayBtn = document.getElementById("special-day-btn");
  const specialBadge = document.getElementById("special-badge");
  const specialDateEl = document.getElementById("special-date");
  const specialSubtitleEl = document.getElementById("special-subtitle");
  const spDays = document.getElementById("sp-days");
  const spHours = document.getElementById("sp-hours");
  const spMins = document.getElementById("sp-mins");
  const spSecs = document.getElementById("sp-secs");
  const specialCta = document.getElementById("special-cta");

  const dayModal = document.getElementById("day-modal");
  const dayModalKicker = document.getElementById("day-modal-kicker");
  const dayModalTitle = document.getElementById("day-modal-title");
  const dayModalBody = document.getElementById("day-modal-body");
  const dayModalNav = document.getElementById("day-modal-nav");
  const prevDayBtn = document.getElementById("prev-day-btn");
  const nextDayBtn = document.getElementById("next-day-btn");
  const favDayBtn = document.getElementById("fav-day-btn");
  const favDayLabel = document.getElementById("fav-day-label");

  // Wish list & bottom dock DOM
  const openWishlistBtn = document.getElementById("open-wishlist-btn");
  const wishBannerCount = document.getElementById("wish-banner-count");
  const wishBannerSub = document.getElementById("wish-banner-sub");
  const dockWishBadge = document.getElementById("dock-wish-badge");
  const wishlistModal = document.getElementById("wishlist-modal");
  const wishForm = document.getElementById("wish-form");
  const wishInput = document.getElementById("wish-input");
  const wishlistItems = document.getElementById("wishlist-items");
  const wishStorageStatus = document.getElementById("wish-storage-status");
  const wishSaveFeedback = document.getElementById("wish-save-feedback");
  const toastEl = document.getElementById("toast");

  let toastTimer = null;
  let wishes = [];
  let useWishJson = false;
  let wishJsonReady = Promise.resolve();
  let wishFileLoaded = false;
  let wishLoadError = "";
  let pendingWish = null;
  let wishSaving = false;

  let enteredPin = "";
  let isCheckingPin = false;
  let activeLockedModalItem = null;
  let activeUnlockedItem = null;
  let lastUnlockedSignature = "";
  let lastNoteIndex = -1;
  let touchStartX = null;
  let touchStartY = null;
  let openedDaysSet = loadIdSet(STORAGE_KEYS.openedDays);
  let favoriteDaysSet = loadIdSet(STORAGE_KEYS.favoriteDays);

  // ==================== SVG ICONS (Islamic-inspired) ====================
  const ICONS = {
    lock: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`,
    crescent: `<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M15.8 3.2A8.5 8.5 0 1 0 20.8 16a7 7 0 0 1-5-12.8Z"/></svg>`,
    star: `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M12 2l2.6 6.4L21 11l-6.4 2.6L12 20l-2.6-6.4L3 11l6.4-2.6L12 2Z"/></svg>`,
    lantern: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3h4M12 3v3M8 9c0-2 1.8-3 4-3s4 1 4 3v7c0 2-1.8 3-4 3s-4-1-4-3V9ZM9 21h6"/><circle cx="12" cy="12.5" r="1.4" fill="currentColor" stroke="none"/></svg>`,
    heart: `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M12 20.5s-7-4.5-9-9C1.6 8.3 3.7 5 7 5c1.9 0 3.5 1 5 2.7C13.5 6 15.1 5 17 5c3.3 0 5.4 3.3 4 6.5-2 4.5-9 9-9 9Z"/></svg>`,
    heartTiny: `<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true"><path d="M12 20.5s-7-4.5-9-9C1.6 8.3 3.7 5 7 5c1.9 0 3.5 1 5 2.7C13.5 6 15.1 5 17 5c3.3 0 5.4 3.3 4 6.5-2 4.5-9 9-9 9Z"/></svg>`,
    clock: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`
  };

  // ==================== HELPERS ====================
  function pad2(n) {
    return String(Math.max(0, Math.floor(n))).padStart(2, "0");
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getItemUnlockHour(item) {
    return typeof item.unlockHour === "number" ? item.unlockHour : config.unlockHour;
  }

  function getItemUnlockMinute(item) {
    return typeof item.unlockMinute === "number" ? item.unlockMinute : config.unlockMinute;
  }

  function parseUnlockDate(item) {
    if (item.unlockAt) {
      const absolute = new Date(item.unlockAt);
      if (!Number.isNaN(absolute.getTime())) return absolute;
    }
    const [year, month, day] = item.date.split("-").map(Number);
    return new Date(year, month - 1, day, getItemUnlockHour(item), getItemUnlockMinute(item), 0, 0);
  }

  function formatItemUnlockTime(item) {
    const date = parseUnlockDate(item);
    return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
  }

  function isItemUnlocked(item, now = new Date()) {
    if (config.previewAll) return true;
    return now.getTime() >= parseUnlockDate(item).getTime();
  }

  function getTimeParts(ms) {
    const clamped = Math.max(0, ms);
    const totalSeconds = Math.floor(clamped / 1000);
    return {
      days: Math.floor(totalSeconds / 86400),
      hours: Math.floor((totalSeconds % 86400) / 3600),
      mins: Math.floor((totalSeconds % 3600) / 60),
      secs: totalSeconds % 60
    };
  }

  function loadIdSet(key) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return new Set();
      return new Set(JSON.parse(raw));
    } catch {
      return new Set();
    }
  }

  function saveIdSet(key, setObj) {
    try {
      localStorage.setItem(key, JSON.stringify([...setObj]));
    } catch {
      // Ignore storage errors (private browsing)
    }
  }

  function tapHaptic(duration = 8) {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      try { navigator.vibrate(duration); } catch {}
    }
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  // Golden sparkle burst celebration
  function triggerSparkleBurst(originX, originY, count = 18) {
    if (prefersReducedMotion() || !burstLayer) return;
    const cx = originX ?? window.innerWidth / 2;
    const cy = originY ?? window.innerHeight * 0.42;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const p = document.createElement("span");
      p.className = "sparkle-particle";
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const dist = 55 + Math.random() * 95;
      const size = 4 + Math.random() * 5;
      p.style.left = `${cx}px`;
      p.style.top = `${cy}px`;
      p.style.width = `${size}px`;
      p.style.height = `${size}px`;
      p.style.setProperty("--tx", `${Math.cos(angle) * dist}px`);
      p.style.setProperty("--ty", `${Math.sin(angle) * dist - 14}px`);
      frag.appendChild(p);
      setTimeout(() => p.remove(), 1000);
    }
    burstLayer.appendChild(frag);
  }

  // ==================== AMBIENT STARS ====================
  function createStars() {
    const count = 40;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const star = document.createElement("span");
      star.className = "twinkle-star";
      const size = (Math.random() * 2 + 1.1).toFixed(1);
      star.style.width = `${size}px`;
      star.style.height = `${size}px`;
      star.style.left = `${(Math.random() * 100).toFixed(2)}%`;
      star.style.top = `${(Math.random() * 100).toFixed(2)}%`;
      star.style.setProperty("--dur", `${(Math.random() * 4 + 2.6).toFixed(2)}s`);
      star.style.setProperty("--delay", `${(Math.random() * 4).toFixed(2)}s`);
      frag.appendChild(star);
    }
    starsLayer.appendChild(frag);
  }

  // ==================== PASSWORD GATE ====================
  function renderPin() {
    pinSlots.forEach((slot, idx) => {
      const digit = enteredPin[idx] || "";
      slot.textContent = digit;
      slot.classList.toggle("is-filled", Boolean(digit));
      slot.classList.remove("is-error");
    });
    if (archEmblem) {
      archEmblem.setAttribute("data-progress", String(enteredPin.length));
    }
  }

  function handleDigit(digit) {
    if (isCheckingPin || enteredPin.length >= config.password.length) return;
    tapHaptic(8);
    pinFeedback.textContent = "";
    pinFeedback.classList.remove("is-success");
    enteredPin += digit;
    renderPin();

    if (enteredPin.length === config.password.length) {
      checkPin();
    }
  }

  function handleBackspace() {
    if (isCheckingPin || enteredPin.length === 0) return;
    tapHaptic(6);
    enteredPin = enteredPin.slice(0, -1);
    pinFeedback.textContent = "";
    renderPin();
  }

  function handleClear() {
    if (isCheckingPin) return;
    tapHaptic(10);
    enteredPin = "";
    pinFeedback.textContent = "";
    renderPin();
  }

  function checkPin() {
    isCheckingPin = true;
    if (enteredPin === config.password) {
      tapHaptic(18);
      pinFeedback.textContent = "Adelante, mi amor…";
      pinFeedback.classList.add("is-success");
      const rect = archEmblem.getBoundingClientRect();
      triggerSparkleBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 22);
      lockCard.classList.add("is-unlocking");
      setTimeout(() => {
        showCalendarScreen();
        lockCard.classList.remove("is-unlocking");
        enteredPin = "";
        renderPin();
        pinFeedback.textContent = "";
        isCheckingPin = false;
      }, 520);
    } else {
      tapHaptic(30);
      pinFeedback.textContent = "Ese no es nuestro año, inténtalo otra vez";
      pinSlots.forEach((slot) => slot.classList.add("is-error"));
      pinDots.classList.remove("is-shaking");
      void pinDots.offsetWidth;
      pinDots.classList.add("is-shaking");
      setTimeout(() => {
        enteredPin = "";
        renderPin();
        isCheckingPin = false;
      }, 560);
    }
  }

  function showLockScreen() {
    closeAllModals();
    calendarScreen.classList.remove("is-active");
    lockScreen.classList.add("is-active");
    window.scrollTo(0, 0);
  }

  function showCalendarScreen() {
    lockScreen.classList.remove("is-active");
    calendarScreen.classList.add("is-active");
    renderCalendar();
    updateCountdowns();
    window.scrollTo(0, 0);
  }

  // ==================== CALENDAR RENDERING ====================
  function renderCalendar() {
    const now = new Date();
    let unlockedCount = 0;
    const nextLockedIndex = days.findIndex((d) => !isItemUnlocked(d, now));

    daysGrid.innerHTML = "";
    const frag = document.createDocumentFragment();

    days.forEach((day, index) => {
      const unlocked = isItemUnlocked(day, now);
      const isOpened = openedDaysSet.has(day.id);
      const isFav = favoriteDaysSet.has(day.id);
      const isNext = index === nextLockedIndex;
      const isLast = index === days.length - 1;
      const timeStr = formatItemUnlockTime(day);
      if (unlocked) unlockedCount++;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = [
        "day-card",
        unlocked ? "day-card--unlocked" : "day-card--locked",
        isNext ? "day-card--next" : "",
        isLast ? "day-card--last" : ""
      ].filter(Boolean).join(" ");
      btn.dataset.dayId = day.id;
      btn.setAttribute(
        "aria-label",
        unlocked
          ? `${day.fullDateLabel}, desbloqueado`
          : `${day.fullDateLabel}, bloqueado hasta las ${timeStr}`
      );

      const iconSvg = unlocked ? (ICONS[day.symbol] || ICONS.crescent) : ICONS.lock;
      const statusText = unlocked
        ? (isOpened ? "Abierta · Ver" : "Toca para abrir")
        : (isNext ? "Próxima apertura" : "Bloqueado");
      const subText = unlocked
        ? (day.tag || day.title || "Sorpresa")
        : `${timeStr} h`;

      const topBadgeHtml = isNext && !isLast
        ? `<span class="next-pill">Próxima</span>`
        : "";

      const rightBadges = [];
      if (isFav) rightBadges.push(`<span class="fav-dot" aria-label="Favorito">${ICONS.heartTiny}</span>`);
      if (unlocked && isOpened) rightBadges.push(`<span class="opened-dot" aria-label="Ya abierto"></span>`);
      const badgesHtml = rightBadges.length > 0
        ? `<div class="card-badges">${rightBadges.join("")}</div>`
        : "";

      btn.innerHTML = `
        ${topBadgeHtml}
        ${badgesHtml}
        <div class="day-card__top">
          <div class="day-card__icon">${iconSvg}</div>
          <div class="day-card__date-wrap">
            <span class="day-card__num">${escapeHtml(day.dayNumber)}</span>
            <span class="day-card__month">${escapeHtml(day.monthLabel)}</span>
          </div>
        </div>
        <div class="day-card__meta">
          <span class="day-card__status">${escapeHtml(statusText)}</span>
          <span class="day-card__time">${escapeHtml(subText)}</span>
        </div>
      `;

      btn.addEventListener("click", (e) => {
        tapHaptic(8);
        openDayModal(day, e.currentTarget);
      });
      frag.appendChild(btn);
    });

    daysGrid.appendChild(frag);
    progressPill.textContent = `${unlockedCount} / ${days.length} abiertas`;
    const pct = Math.round((unlockedCount / days.length) * 100);
    progressFill.style.width = `${pct}%`;
    document.getElementById("calendar-progress")?.setAttribute("aria-valuenow", String(pct));

    const favCount = days.filter((d) => favoriteDaysSet.has(d.id)).length;
    favoritesSummary.textContent = favCount > 0
      ? `${favCount} ${favCount === 1 ? "noche guardada" : "noches guardadas"} en tu corazón`
      : "";

    lastUnlockedSignature = days.map((d) => (isItemUnlocked(d, now) ? "1" : "0")).join("") +
      (isItemUnlocked(specialDay, now) ? "1" : "0");
  }

  function updateCountdowns() {
    const now = new Date();

    const currentSignature = days.map((d) => (isItemUnlocked(d, now) ? "1" : "0")).join("") +
      (isItemUnlocked(specialDay, now) ? "1" : "0");
    if (lastUnlockedSignature && currentSignature !== lastUnlockedSignature) {
      renderCalendar();
    }

    // 1. Live today pill greeting
    if (todayGreetingEl) {
      const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
      const dateLabel = `${now.getDate()} de ${MONTHS[now.getMonth()]}`;
      const unlockedNights = days.filter((d) => isItemUnlocked(d, now)).length;
      if (unlockedNights === 0) {
        const parts = getTimeParts(parseUnlockDate(days[0]).getTime() - now.getTime());
        if (parts.days >= 1) {
          todayGreetingEl.textContent = `${dateLabel} · Falta${parts.days === 1 ? "" : "n"} ${parts.days} ${parts.days === 1 ? "día" : "días"}`;
        } else {
          todayGreetingEl.textContent = `${dateLabel} · ¡Empieza hoy a las ${formatItemUnlockTime(days[0])} h!`;
        }
      } else if (unlockedNights < days.length) {
        todayGreetingEl.textContent = `${dateLabel} · ${unlockedNights} de ${days.length} sorpresas abiertas`;
      } else {
        todayGreetingEl.textContent = `${dateLabel} · Todas las sorpresas están abiertas`;
      }
    }

    // 2. Next unlock countdown banner
    const nextLockedDay = days.find((d) => !isItemUnlocked(d, now));
    if (nextLockedDay) {
      const target = parseUnlockDate(nextLockedDay);
      const parts = getTimeParts(target.getTime() - now.getTime());
      nextCountdownLabel.textContent = "Próxima apertura";
      nextCountdownTarget.textContent = `${nextLockedDay.fullDateLabel} · ${formatItemUnlockTime(nextLockedDay)} h`;
      cdDays.textContent = pad2(parts.days);
      cdHours.textContent = pad2(parts.hours);
      cdMins.textContent = pad2(parts.mins);
      cdSecs.textContent = pad2(parts.secs);
    } else if (!isItemUnlocked(specialDay, now)) {
      const target = parseUnlockDate(specialDay);
      const parts = getTimeParts(target.getTime() - now.getTime());
      nextCountdownLabel.textContent = "¡Todas las sorpresas están abiertas!";
      nextCountdownTarget.textContent = `Siguiente promesa: ${specialDay.displayDate}`;
      cdDays.textContent = String(parts.days);
      cdHours.textContent = pad2(parts.hours);
      cdMins.textContent = pad2(parts.mins);
      cdSecs.textContent = pad2(parts.secs);
    } else {
      nextCountdownLabel.textContent = "Calendario completo";
      nextCountdownTarget.textContent = "Todas las sorpresas y nuestra promesa están abiertas";
      cdDays.textContent = "00";
      cdHours.textContent = "00";
      cdMins.textContent = "00";
      cdSecs.textContent = "00";
    }

    // 2. Featured day (25 de marzo de 2028) countdown
    const specialUnlocked = isItemUnlocked(specialDay, now);
    if (!specialUnlocked) {
      const spTarget = parseUnlockDate(specialDay);
      const spParts = getTimeParts(spTarget.getTime() - now.getTime());
      spDays.textContent = String(spParts.days);
      spHours.textContent = pad2(spParts.hours);
      spMins.textContent = pad2(spParts.mins);
      spSecs.textContent = pad2(spParts.secs);
      specialCta.innerHTML = `${ICONS.lock} Se desbloquea el ${escapeHtml(specialDay.displayDate)} · ${formatItemUnlockTime(specialDay)} h`;
    } else {
      spDays.textContent = "00";
      spHours.textContent = "00";
      spMins.textContent = "00";
      spSecs.textContent = "00";
      specialCta.innerHTML = `${ICONS.star} ¡Ya puedes abrir este día especial!`;
    }

    // 3. Live update if locked-day modal is open
    if (activeLockedModalItem && dayModal.classList.contains("is-open")) {
      const target = parseUnlockDate(activeLockedModalItem);
      if (now.getTime() >= target.getTime()) {
        const itemToOpen = activeLockedModalItem;
        activeLockedModalItem = null;
        openDayModal(itemToOpen);
      } else {
        const parts = getTimeParts(target.getTime() - now.getTime());
        const mDays = document.getElementById("modal-cd-days");
        const mHours = document.getElementById("modal-cd-hours");
        const mMins = document.getElementById("modal-cd-mins");
        const mSecs = document.getElementById("modal-cd-secs");
        if (mDays) {
          mDays.textContent = String(parts.days);
          mHours.textContent = pad2(parts.hours);
          mMins.textContent = pad2(parts.mins);
          mSecs.textContent = pad2(parts.secs);
        }
      }
    }
  }

  // ==================== MODALS ====================
  const modalReturnFocus = new WeakMap();

  function openModal(modalEl) {
    const wasOpen = modalEl.classList.contains("is-open");
    if (!wasOpen) modalReturnFocus.set(modalEl, document.activeElement);
    modalEl.classList.add("is-open");
    modalEl.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    if (!wasOpen) modalEl.querySelector(".close-btn")?.focus({ preventScroll: true });
  }

  function closeModal(modalEl) {
    modalEl.classList.remove("is-open");
    modalEl.setAttribute("aria-hidden", "true");
    if (modalEl === videoModal && specialVideo) {
      specialVideo.pause();
    }
    if (modalEl === dayModal) {
      activeLockedModalItem = null;
      activeUnlockedItem = null;
      const innerVideo = dayModalBody.querySelector("video");
      if (innerVideo) innerVideo.pause();
      const innerAudio = dayModalBody.querySelector("audio");
      if (innerAudio) innerAudio.pause();
    }
    if (!document.querySelector(".modal-backdrop.is-open")) {
      document.body.classList.remove("modal-open");
      setDockActive("calendar");
    }
    const previousFocus = modalReturnFocus.get(modalEl);
    if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
    modalReturnFocus.delete(modalEl);
  }

  function closeAllModals() {
    document.querySelectorAll(".modal-backdrop.is-open").forEach(closeModal);
  }

  function pickRandomLoveNote() {
    if (loveNotes.length === 0) return { arabic: "", text: "Te quiero hoy, mañana e Inshallah siempre." };
    if (loveNotes.length === 1) return loveNotes[0];
    let idx = Math.floor(Math.random() * loveNotes.length);
    if (idx === lastNoteIndex) {
      idx = (idx + 1) % loveNotes.length;
    }
    lastNoteIndex = idx;
    return loveNotes[idx];
  }

  function showLoveNote(animate = false) {
    const note = pickRandomLoveNote();
    const apply = () => {
      noteArabicEl.textContent = note.arabic || "";
      noteArabicEl.style.display = note.arabic ? "block" : "none";
      noteTextEl.textContent = note.text;
    };
    if (!animate) {
      apply();
      return;
    }
    noteModalContent.classList.add("is-swapping");
    setTimeout(() => {
      apply();
      noteModalContent.classList.remove("is-swapping");
    }, 180);
  }

  function openNoteModal() {
    tapHaptic(10);
    showLoveNote(false);
    openModal(noteModal);
    triggerSparkleBurst(window.innerWidth / 2, window.innerHeight * 0.48, 12);
  }

  function openVideoModal() {
    tapHaptic(8);
    openModal(videoModal);
    if (specialVideo && specialVideo.readyState === 0) {
      specialVideo.load();
    }
  }

  function updateModalNav(item) {
    const isSpecial = item.id === specialDay.id;
    dayModalNav.hidden = false;
    const isFav = favoriteDaysSet.has(item.id);
    favDayBtn.classList.toggle("is-fav", isFav);
    favDayLabel.textContent = isFav ? "Guardada" : "Guardar";

    if (isSpecial) {
      prevDayBtn.disabled = true;
      nextDayBtn.disabled = true;
      prevDayBtn.style.visibility = "hidden";
      nextDayBtn.style.visibility = "hidden";
      return;
    }

    prevDayBtn.style.visibility = "visible";
    nextDayBtn.style.visibility = "visible";

    const now = new Date();
    const idx = days.findIndex((d) => d.id === item.id);
    const hasPrevUnlocked = idx > 0 && isItemUnlocked(days[idx - 1], now);
    const hasNextUnlocked = idx >= 0 && idx < days.length - 1 && isItemUnlocked(days[idx + 1], now);
    prevDayBtn.disabled = !hasPrevUnlocked;
    nextDayBtn.disabled = !hasNextUnlocked;
  }

  function openDayModal(item, sourceEl = null) {
    const now = new Date();
    const unlocked = isItemUnlocked(item, now);
    const timeStr = formatItemUnlockTime(item);
    dayModalKicker.textContent = `${item.fullDateLabel} · ${timeStr} h`;

    if (!unlocked) {
      activeLockedModalItem = item;
      activeUnlockedItem = null;
      dayModalNav.hidden = true;
      const target = parseUnlockDate(item);
      const parts = getTimeParts(target.getTime() - now.getTime());
      dayModalTitle.textContent = item.title || "Sorpresa bloqueada";
      const extraDua = item.id === specialDay.id
        ? `<p class="locked-state__dua">Inshallah · Guardamos este día bajo la protección de Allah.</p>`
        : "";
      dayModalBody.innerHTML = `
        <div class="locked-state">
          <div class="locked-state__icon">
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="4" y="11" width="16" height="10" rx="2"/>
              <path d="M8 11V7a4 4 0 0 1 8 0v4"/>
            </svg>
          </div>
          <p class="locked-state__text">
            Paciencia, mi amor.<br>
            Esta sorpresa se desbloqueará el <strong>${escapeHtml(item.fullDateLabel)}</strong> a las <strong>${timeStr} h</strong>.
          </p>
          <div class="countdown-grid">
            <div class="cd-box">
              <span class="cd-num" id="modal-cd-days">${parts.days}</span>
              <span class="cd-unit">Días</span>
            </div>
            <span class="cd-sep">:</span>
            <div class="cd-box">
              <span class="cd-num" id="modal-cd-hours">${pad2(parts.hours)}</span>
              <span class="cd-unit">Horas</span>
            </div>
            <span class="cd-sep">:</span>
            <div class="cd-box">
              <span class="cd-num" id="modal-cd-mins">${pad2(parts.mins)}</span>
              <span class="cd-unit">Min</span>
            </div>
            <span class="cd-sep">:</span>
            <div class="cd-box">
              <span class="cd-num" id="modal-cd-secs">${pad2(parts.secs)}</span>
              <span class="cd-unit">Seg</span>
            </div>
          </div>
          ${extraDua}
        </div>
      `;
    } else {
      activeLockedModalItem = null;
      activeUnlockedItem = item;
      const isFirstOpen = !openedDaysSet.has(item.id);
      if (item.id !== specialDay.id && isFirstOpen) {
        openedDaysSet.add(item.id);
        saveIdSet(STORAGE_KEYS.openedDays, openedDaysSet);
        renderCalendar();
        if (sourceEl) {
          const r = sourceEl.getBoundingClientRect();
          triggerSparkleBurst(r.left + r.width / 2, r.top + r.height / 2, 16);
        }
      }

      dayModalTitle.textContent = item.title || item.fullDateLabel;

      const sections = [];
      sections.push(`<div class="seal-medallion" aria-hidden="true">${ICONS.crescent}</div>`);
      if (item.arabicPhrase) {
        sections.push(`<div class="day-arabic-phrase" lang="ar" dir="rtl">${escapeHtml(item.arabicPhrase)}</div>`);
      }
      if (item.detailBadge) {
        sections.push(`<div class="detail-badge-wrap"><span class="detail-badge">${ICONS.clock}<span>${escapeHtml(item.detailBadge)}</span></span></div>`);
      }
      if (item.image) {
        sections.push(`<div class="day-media-frame"><img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" loading="lazy"></div>`);
      }
      if (item.video) {
        sections.push(`<div class="day-media-frame"><video src="${escapeHtml(item.video)}" controls playsinline webkit-playsinline preload="metadata"></video></div>`);
      }
      if (item.audio) {
        sections.push(`<div class="day-audio-wrap"><audio src="${escapeHtml(item.audio)}" controls preload="metadata"></audio></div>`);
      }
      if (item.message) {
        sections.push(`<div class="day-message-card">${escapeHtml(item.message)}</div>`);
      }
      if (item.quote) {
        sections.push(`<blockquote class="day-quote">“${escapeHtml(item.quote)}”</blockquote>`);
      }
      if (!item.filled) {
        sections.push(`<div class="placeholder-note">Espacio reservado — pronto completaremos esta sorpresa.</div>`);
      }

      dayModalBody.innerHTML = `<div class="unlocked-state">${sections.join("")}</div>`;
      updateModalNav(item);
    }

    openModal(dayModal);
  }

  // ==================== TOAST & WISH LIST ====================
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2400);
  }

  async function postJsonWish(wish) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const res = await fetch("api/wishes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: wish.id, text: wish.text, createdAt: wish.createdAt }),
        signal: controller.signal
      });
      const detail = await res.json().catch(() => ({}));
      if (!res.ok || !detail.id || typeof detail.text !== "string") {
        throw new Error(detail.error || "El servidor no pudo guardar el deseo. Inténtalo de nuevo.");
      }
      return detail;
    } finally {
      clearTimeout(timeout);
    }
  }

  function showWishFeedback(message, isError = false) {
    if (!wishSaveFeedback) return;
    wishSaveFeedback.textContent = message;
    wishSaveFeedback.classList.toggle("is-error", isError);
  }

  async function readWishFile() {
    const api = await fetch("api/wishes", { cache: "no-store" });
    useWishJson = api.ok && (api.headers.get("content-type") || "").includes("application/json");
    if (!useWishJson && api.status !== 404 && api.status !== 405) {
      const detail = await api.json().catch(() => ({}));
      if (detail.error) throw new Error(detail.error);
      throw new Error("No se pudo conectar con el servidor de deseos");
    }
    const res = useWishJson ? api : await fetch("deseos.json", { cache: "no-store" });
    if (!res.ok) throw new Error("No se pudo leer deseos.json");
    const data = await res.json();
    if (!Array.isArray(data)) throw new Error("Formato de deseos incorrecto");
    return data.filter((wish) => wish && typeof wish.text === "string");
  }

  // Importa una sola vez los deseos de versiones anteriores en esta dirección.
  async function migrateLegacyWishes(fileWishes) {
    if (!useWishJson) return false;
    let legacy;
    try {
      legacy = JSON.parse(localStorage.getItem(STORAGE_KEYS.wishes) || "[]");
    } catch {
      return false;
    }
    if (!Array.isArray(legacy) || !legacy.length) return false;
    const ids = new Set(fileWishes.map((wish) => wish.id));
    for (const wish of legacy) {
      if (!wish || typeof wish.text !== "string" || !wish.text.trim()) continue;
      const id = wish.id || `legacy-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
      if (!ids.has(id)) {
        const saved = await postJsonWish({ ...wish, id });
        ids.add(saved.id);
      }
    }
    const verified = await readWishFile();
    if (verified.length) {
      try { localStorage.removeItem(STORAGE_KEYS.wishes); } catch {}
    }
    return true;
  }

  function reloadWishes() {
    wishJsonReady = wishJsonReady.catch(() => {}).then(async () => {
      try {
        let data = await readWishFile();
        try {
          if (await migrateLegacyWishes(data)) data = await readWishFile();
        } catch {
          showToast("No se pudieron importar los deseos anteriores");
        }
        wishes = data;
        wishFileLoaded = true;
        wishLoadError = "";
      } catch (error) {
        wishFileLoaded = false;
        wishLoadError = error.message || "No se pudo cargar deseos.json";
      }
      renderWishlist();
    });
    return wishJsonReady;
  }

  function renderWishlist() {
    if (wishStorageStatus) {
      wishStorageStatus.textContent = !wishFileLoaded
        ? (wishLoadError || "Cargando deseos…")
        : (useWishJson ? "Guardado en deseos.json" : "Solo lectura · inicia el servidor para guardar");
    }
    const submit = document.getElementById("wish-submit-btn");
    // Un fallo al cargar la lista no debe impedir intentar guardar un deseo.
    if (submit) submit.disabled = wishSaving;
    if (wishBannerCount) {
      wishBannerCount.textContent = `${wishes.length} ${wishes.length === 1 ? "deseo" : "deseos"}`;
    }
    if (wishBannerSub) wishBannerSub.textContent = "Escribe y guarda tus deseos";
    if (dockWishBadge) {
      dockWishBadge.hidden = wishes.length === 0;
      dockWishBadge.textContent = String(wishes.length);
    }
    if (!wishlistItems) return;
    if (!wishes.length) {
      wishlistItems.innerHTML = wishFileLoaded
        ? '<p class="wish-empty">Todavía no hay deseos guardados.</p>'
        : '<p class="wish-empty">No se pudieron cargar los deseos.</p>';
      return;
    }
    wishlistItems.innerHTML = wishes.map((wish) =>
      `<div class="simple-wish">${escapeHtml(wish.text)}</div>`
    ).join("");
  }

  async function addWish(text) {
    if (wishSaving) return;
    const cleanText = String(text || "").trim();
    if (!cleanText) {
      showWishFeedback("Escribe un deseo antes de guardar.", true);
      wishInput.focus();
      return;
    }
    const submit = document.getElementById("wish-submit-btn");
    if (!pendingWish || pendingWish.text !== cleanText) {
      pendingWish = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        text: cleanText,
        createdAt: new Date().toISOString()
      };
    }
    wishSaving = true;
    submit.disabled = true;
    submit.textContent = "Guardando…";
    wishInput.readOnly = true;
    showWishFeedback("Guardando tu deseo…");
    try {
      const saved = await postJsonWish(pendingWish);
      useWishJson = true;
      wishFileLoaded = true;
      wishes = [saved, ...wishes.filter((wish) => wish.id !== saved.id)];
      pendingWish = null;
      wishForm.reset();
      renderWishlist();
      showWishFeedback("Deseo guardado correctamente.");
      await reloadWishes();
    } catch (error) {
      const message = error.name === "AbortError" || error instanceof TypeError
        ? "No se pudo confirmar el guardado. Reintenta; el mismo deseo no se duplicará."
        : (error.message || "No se pudo guardar el deseo.");
      showWishFeedback(message, true);
    } finally {
      wishSaving = false;
      submit.textContent = "Guardar deseo";
      submit.disabled = false;
    }
  }

  // ==================== CUSTOM ALHAMBRA KEYBOARD FOR WISHES ====================
  const wishKeyboard = document.getElementById("wish-keyboard");
  const wishInputShell = document.getElementById("wish-input-shell");
  let wishKbShift = true; // Auto-capitalize first letter
  let wishKbMode = "alpha"; // "alpha" | "symbols"

  const WISH_KB_LAYOUTS = {
    alpha: [
      ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
      ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ñ"],
      ["SHIFT", "z", "x", "c", "v", "b", "n", "m", "BACK"],
      ["MODE", "SPACE", "ENTER"]
    ],
    symbols: [
      ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"],
      ["á", "é", "í", "ó", "ú", "¿", "?", "¡", "!", "♥"],
      ["SHIFT", ",", ".", ":", ";", "-", "(", ")", "BACK"],
      ["MODE", "SPACE", "ENTER"]
    ]
  };

  function shouldAutoCapitalize(text) {
    if (!text) return true;
    return /[.!?¡¿\n]\s*$/.test(text);
  }

  function renderWishKeyboard() {
    if (!wishKeyboard) return;
    const rows = WISH_KB_LAYOUTS[wishKbMode];
    wishKeyboard.innerHTML = rows.map((row, rowIdx) => {
      const keysHtml = row.map((key) => {
        if (key === "SHIFT") {
          const isActive = wishKbMode === "alpha" && wishKbShift;
          const label = wishKbMode === "alpha"
            ? `<svg viewBox="0 0 24 24" width="16" height="16" fill="${isActive ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true"><path d="M12 4 4 13h4.5v6h7v-6H20L12 4Z"/></svg>`
            : "…";
          return `<button type="button" class="wkey wkey--fn ${isActive ? "is-active" : ""}" data-waction="shift" aria-label="Mayúsculas">${label}</button>`;
        }
        if (key === "BACK") {
          return `<button type="button" class="wkey wkey--fn" data-waction="backspace" aria-label="Borrar"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 6H9l-6 6 6 6h12a1 1 0 0 0 1-1V7a1 1 0 0 0-1-1Z"/><path d="m17 10-4 4m-4 0 4-4"/></svg></button>`;
        }
        if (key === "MODE") {
          const txt = wishKbMode === "alpha" ? "123" : "ABC";
          return `<button type="button" class="wkey wkey--fn wkey--wide" data-waction="mode" aria-label="Cambiar teclado">${txt}</button>`;
        }
        if (key === "SPACE") {
          return `<button type="button" class="wkey wkey--space" data-wchar=" " aria-label="Espacio">espacio</button>`;
        }
        if (key === "ENTER") {
          return `<button type="button" class="wkey wkey--fn wkey--wide wkey--enter" data-wchar="\n" aria-label="Salto de línea">↵</button>`;
        }
        const display = (wishKbMode === "alpha" && wishKbShift) ? key.toUpperCase() : key;
        return `<button type="button" class="wkey" data-wchar="${escapeHtml(display)}">${escapeHtml(display)}</button>`;
      }).join("");
      return `<div class="wkb-row wkb-row--${rowIdx}">${keysHtml}</div>`;
    }).join("");
  }

  function appendWishChar(ch) {
    if (!wishInput || wishSaving) return;
    if (wishInput.value.length >= 500) return;
    wishInput.value += ch;
    wishInput.scrollTop = wishInput.scrollHeight;
    if (wishKbMode === "alpha") {
      wishKbShift = shouldAutoCapitalize(wishInput.value);
      renderWishKeyboard();
    }
    showWishFeedback("");
  }

  function backspaceWishChar() {
    if (!wishInput || wishSaving || !wishInput.value.length) return;
    wishInput.value = wishInput.value.slice(0, -1);
    if (wishKbMode === "alpha") {
      wishKbShift = shouldAutoCapitalize(wishInput.value);
      renderWishKeyboard();
    }
  }

  function openWishlistModal() {
    tapHaptic(8);
    wishKbMode = "alpha";
    wishKbShift = shouldAutoCapitalize(wishInput ? wishInput.value : "");
    renderWishKeyboard();
    if (wishInputShell) wishInputShell.classList.add("is-focused");
    reloadWishes();
    openModal(wishlistModal);
  }

  function setDockActive(name) {
    document.querySelectorAll(".dock-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.dock === name);
    });
  }

  // ==================== EVENT LISTENERS ====================
  function bindEvents() {
    keypad.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      const key = btn.dataset.key;
      const action = btn.dataset.action;
      if (key !== undefined) handleDigit(key);
      else if (action === "backspace") handleBackspace();
      else if (action === "clear") handleClear();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeAllModals();
        return;
      }
      if (e.key === "Tab") {
        const modal = document.querySelector(".modal-backdrop.is-open");
        if (modal) {
          const focusable = Array.from(modal.querySelectorAll("button:not(:disabled), a[href], input:not(:disabled), textarea:not(:disabled), video[controls], audio[controls]"))
            .filter((element) => element.getClientRects().length > 0);
          if (focusable.length) {
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (e.shiftKey && (document.activeElement === first || !modal.contains(document.activeElement))) {
              e.preventDefault();
              last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
              e.preventDefault();
              first.focus();
            }
          }
          return;
        }
      }
    // Allow physical keyboard typing when wishlist modal is open (while keeping iOS native keyboard hidden)
      if (wishlistModal && wishlistModal.classList.contains("is-open") && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (e.key === "Backspace") {
          e.preventDefault();
          backspaceWishChar();
          return;
        }
        if (e.key === "Enter") {
          e.preventDefault();
          appendWishChar("\n");
          return;
        }
        if (e.key.length === 1) {
          e.preventDefault();
          appendWishChar(e.key);
          return;
        }
      }
      if (!lockScreen.classList.contains("is-active")) return;
      if (/^[0-9]$/.test(e.key)) handleDigit(e.key);
      else if (e.key === "Backspace") handleBackspace();
      else if (e.key === "Delete") handleClear();
    });

    relockBtn.addEventListener("click", () => {
      tapHaptic(10);
      try {
        localStorage.removeItem(STORAGE_KEYS.unlocked);
      } catch {}
      showLockScreen();
    });

    videoBtn.addEventListener("click", openVideoModal);

    if (openNoteBtn) openNoteBtn.addEventListener("click", openNoteModal);
    if (openWishlistBtn) openWishlistBtn.addEventListener("click", openWishlistModal);

    // Bottom dock navigation
    document.querySelectorAll(".dock-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.dock;
        tapHaptic(8);
        setDockActive(target);
        if (target === "calendar") {
          window.scrollTo({ top: 0, behavior: "smooth" });
        } else if (target === "video") {
          openVideoModal();
        } else if (target === "wishes") {
          openWishlistModal();
        } else if (target === "promise") {
          const el = document.getElementById("special-section") || specialDayBtn;
          if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });

      if (wishForm) {
        wishForm.addEventListener("submit", (e) => {
          e.preventDefault();
          addWish(wishInput.value);
          wishKbShift = true;
          renderWishKeyboard();
        });
      }
      if (wishKeyboard) {
        wishKeyboard.addEventListener("click", (e) => {
          const btn = e.target.closest("button");
          if (!btn) return;
          tapHaptic(6);
          const ch = btn.dataset.wchar;
          const action = btn.dataset.waction;
          if (ch !== undefined) {
            appendWishChar(ch);
          } else if (action === "backspace") {
            backspaceWishChar();
          } else if (action === "shift") {
            if (wishKbMode === "alpha") {
              wishKbShift = !wishKbShift;
              renderWishKeyboard();
            }
          } else if (action === "mode") {
            wishKbMode = wishKbMode === "alpha" ? "symbols" : "alpha";
            renderWishKeyboard();
          }
        });
      }
      if (wishInput) {
        wishInput.addEventListener("click", () => {
          if (wishInputShell) wishInputShell.classList.add("is-focused");
        });
      }
    if (nextNoteBtn) {
      nextNoteBtn.addEventListener("click", () => {
        tapHaptic(8);
        showLoveNote(true);
        const r = nextNoteBtn.getBoundingClientRect();
        triggerSparkleBurst(r.left + r.width / 2, r.top + r.height / 2, 10);
      });
    }

    // Touch swipe left/right inside unlocked day modal
    const dayModalSheet = dayModal.querySelector(".modal-sheet");
    if (dayModalSheet) {
      dayModalSheet.addEventListener("touchstart", (e) => {
        if (!activeUnlockedItem || activeUnlockedItem.id === specialDay.id) return;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      }, { passive: true });
      dayModalSheet.addEventListener("touchend", (e) => {
        if (touchStartX === null || touchStartY === null || !activeUnlockedItem) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        touchStartX = null;
        touchStartY = null;
        if (Math.abs(dx) < 55 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
        const idx = days.findIndex((d) => d.id === activeUnlockedItem.id);
        if (dx < 0 && idx >= 0 && idx < days.length - 1 && isItemUnlocked(days[idx + 1])) {
          tapHaptic(8);
          openDayModal(days[idx + 1]);
        } else if (dx > 0 && idx > 0 && isItemUnlocked(days[idx - 1])) {
          tapHaptic(8);
          openDayModal(days[idx - 1]);
        }
      }, { passive: true });
    }

    replayVideoBtn.addEventListener("click", () => {
      if (!specialVideo) return;
      specialVideo.currentTime = 0;
      specialVideo.play().catch(() => {});
    });

    specialDayBtn.addEventListener("click", (e) => {
      tapHaptic(8);
      openDayModal(specialDay, e.currentTarget);
    });

    prevDayBtn.addEventListener("click", () => {
      if (!activeUnlockedItem) return;
      const idx = days.findIndex((d) => d.id === activeUnlockedItem.id);
      if (idx > 0 && isItemUnlocked(days[idx - 1])) {
        openDayModal(days[idx - 1]);
      }
    });

    nextDayBtn.addEventListener("click", () => {
      if (!activeUnlockedItem) return;
      const idx = days.findIndex((d) => d.id === activeUnlockedItem.id);
      if (idx >= 0 && idx < days.length - 1 && isItemUnlocked(days[idx + 1])) {
        openDayModal(days[idx + 1]);
      }
    });

    favDayBtn.addEventListener("click", () => {
      if (!activeUnlockedItem) return;
      const id = activeUnlockedItem.id;
      tapHaptic(12);
      if (favoriteDaysSet.has(id)) {
        favoriteDaysSet.delete(id);
      } else {
        favoriteDaysSet.add(id);
        const r = favDayBtn.getBoundingClientRect();
        triggerSparkleBurst(r.left + r.width / 2, r.top + r.height / 2, 12);
      }
      saveIdSet(STORAGE_KEYS.favoriteDays, favoriteDaysSet);
      updateModalNav(activeUnlockedItem);
      renderCalendar();
    });

    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const modal = document.getElementById(btn.dataset.closeModal);
        if (modal) closeModal(modal);
      });
    });

    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeModal(backdrop);
      });
    });
  }

  // ==================== INIT ====================
  function init() {
    // Keep sheets inside the visible area when the iPhone keyboard opens.
    if (window.visualViewport) {
      const updateVisibleViewport = () => {
        const viewport = window.visualViewport;
        document.documentElement.style.setProperty("--visual-height", `${viewport.height}px`);
        document.documentElement.style.setProperty("--visual-top", `${viewport.offsetTop}px`);
      };
      window.visualViewport.addEventListener("resize", updateVisibleViewport);
      window.visualViewport.addEventListener("scroll", updateVisibleViewport);
      updateVisibleViewport();
    }

    passwordHintEl.textContent = config.passwordHint;
    const schedule = document.getElementById("hero-unlock-schedule");
    const dateRange = document.getElementById("hero-date-range");
    if (dateRange && days.length) {
      const formatDate = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "long" });
      dateRange.textContent = `Del ${formatDate.format(parseUnlockDate(days[0]))} al ${formatDate.format(parseUnlockDate(days[days.length - 1]))}.`;
    }
    if (schedule && days.length) {
      const defaultTime = `${pad2(config.unlockHour)}:${pad2(config.unlockMinute)}`;
      const exceptions = days.filter((day) => formatItemUnlockTime(day) !== defaultTime);
      schedule.textContent = `Cada sorpresa se abre a las ${defaultTime} h.`;
      if (exceptions.length) {
        schedule.textContent += " " + exceptions
          .map((day) => `El ${day.fullDateLabel}, a las ${formatItemUnlockTime(day)} h.`)
          .join(" ");
      }
    }
    videoBadgeEl.textContent = config.alwaysVideo.badge;
    videoTitleEl.textContent = config.alwaysVideo.title;
    videoSubtitleEl.textContent = config.alwaysVideo.subtitle;
    videoModalTitle.textContent = config.alwaysVideo.title;
    videoModalCaption.textContent = config.alwaysVideo.caption;
    specialVideo.src = `${config.alwaysVideo.src}#t=0.1`;

    specialBadge.textContent = specialDay.badge;
    specialDateEl.textContent = specialDay.displayDate;
    specialSubtitleEl.textContent = specialDay.subtitle;

    createStars();
    renderWishlist();
    renderWishKeyboard();
    reloadWishes();
    bindEvents();

    // Always require the password on every visit / reload
    try {
      localStorage.removeItem(STORAGE_KEYS.unlocked);
    } catch {}

    renderCalendar();
    updateCountdowns();
    setInterval(updateCountdowns, 1000);

    showLockScreen();

    // Also lock again if restored from browser bfcache
    window.addEventListener("pageshow", (event) => {
      if (event.persisted) {
        try { localStorage.removeItem(STORAGE_KEYS.unlocked); } catch {}
        showLockScreen();
      }
    });
  }

  init();
})();
