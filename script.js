(() => {
  /* ==================== SCREEN NAVIGATION ==================== */
  const screens = {
    intro: document.getElementById("screen-intro"),
    greeting: document.getElementById("screen-greeting"),
    ending: document.getElementById("screen-ending"),
  };

  function showScreen(targetKey) {
    Object.entries(screens).forEach(([key, el]) => {
      if (!el) return;
      if (key === targetKey) {
        el.classList.add("screen--active");
        el.scrollTop = 0;
      } else {
        el.classList.remove("screen--active");
      }
    });
  }

  /* ==================== GOLDEN SPARKLE BURST ==================== */
  const sparkleLayer = document.getElementById("sparkle-layer");

  function burstSparkles(originX, originY, count = 24) {
    if (!sparkleLayer) return;
    for (let i = 0; i < count; i++) {
      const dot = document.createElement("span");
      dot.className = "sparkle";
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const dist = 45 + Math.random() * 95;
      dot.style.left = `${originX}px`;
      dot.style.top = `${originY}px`;
      dot.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      dot.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
      sparkleLayer.appendChild(dot);
      setTimeout(() => dot.remove(), 950);
    }
  }

  /* ==================== SCREEN 1: INTRO BUTTONS ==================== */
  const btnYes = document.getElementById("btn-yes");
  const btnNo = document.getElementById("btn-no");
  const introActions = document.getElementById("intro-actions");
  const introHint = document.getElementById("intro-hint");

  const noPhrases = [
    "Точно нет? 🤨",
    "Не верю! Ещё раз 👀",
    "А если подумать? 😏",
    "Эта кнопка не работает ❄️",
    "Ладно, жми «Да» ❤️",
  ];
  const noHints = [
    "Дед Мороз всё видит 👀",
    "Попробуй нажать зелёную кнопку ✨",
    "Ты точно хорошо себя вела, я проверял!",
    "Кнопка «Нет» ушла праздновать Новый год 🎄",
    "Сдавайся и открывай письмо ❤️",
  ];
  let noAttempts = 0;

  function dodgeNoButton(e) {
    e.preventDefault();
    btnNo.textContent = noPhrases[noAttempts % noPhrases.length];
    introHint.textContent = noHints[noAttempts % noHints.length];
    noAttempts += 1;

    btnNo.classList.add("btn-playful--dodging");

    const containerRect = introActions.getBoundingClientRect();
    const yesRect = btnYes.getBoundingClientRect();
    const btnRect = btnNo.getBoundingClientRect();

    // Candidate safe spots (below or flanking "Да") so it never hides behind "Да"
    const maxX = Math.max(8, containerRect.width - btnRect.width - 8);
    const maxY = Math.max(8, containerRect.height - btnRect.height - 4);
    const yesLocal = {
      left: yesRect.left - containerRect.left - 8,
      right: yesRect.right - containerRect.left + 8,
      top: yesRect.top - containerRect.top - 6,
      bottom: yesRect.bottom - containerRect.top + 6,
    };

    let chosenX = maxX;
    let chosenY = maxY;
    for (let tries = 0; tries < 20; tries++) {
      const rx = Math.round(Math.random() * maxX);
      const ry = Math.round(Math.random() * maxY);
      const overlapsYes =
        rx < yesLocal.right &&
        rx + btnRect.width > yesLocal.left &&
        ry < yesLocal.bottom &&
        ry + btnRect.height > yesLocal.top;
      if (!overlapsYes) {
        chosenX = rx;
        chosenY = ry;
        break;
      }
    }

    btnNo.style.left = `${chosenX}px`;
    btnNo.style.top = `${chosenY}px`;
    btnNo.style.transform = `rotate(${(Math.random() - 0.5) * 12}deg)`;
  }

  btnNo.addEventListener("click", dodgeNoButton);
  btnNo.addEventListener("touchstart", dodgeNoButton, { passive: false });

  btnYes.addEventListener("click", (e) => {
    const rect = btnYes.getBoundingClientRect();
    burstSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 26);
    setTimeout(() => showScreen("greeting"), 180);
  });

  /* ==================== SCREEN 2 & 3 NAVIGATION ==================== */
  const btnToEnding = document.getElementById("btn-to-ending");
  const btnBackToLetter = document.getElementById("btn-back-to-letter");

  btnToEnding.addEventListener("click", (e) => {
    const rect = btnToEnding.getBoundingClientRect();
    burstSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 18);
    setTimeout(() => showScreen("ending"), 160);
  });

  btnBackToLetter.addEventListener("click", () => {
    showScreen("greeting");
  });

  /* ==================== LETTER CAROUSEL SYNC ==================== */
  const carousel = document.getElementById("letter-carousel");
  const dots = Array.from(document.querySelectorAll(".dot"));
  const cards = Array.from(document.querySelectorAll(".letter-card"));

  function setActiveDot(index) {
    dots.forEach((dot, i) => {
      const active = i === index;
      dot.classList.toggle("dot--active", active);
      dot.setAttribute("aria-selected", active ? "true" : "false");
    });
  }

  carousel.addEventListener(
    "scroll",
    () => {
      const maxScroll = carousel.scrollWidth - carousel.clientWidth;
      if (maxScroll <= 0) return;
      const ratio = carousel.scrollLeft / maxScroll;
      setActiveDot(ratio > 0.45 ? 1 : 0);
    },
    { passive: true }
  );

  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const idx = Number(dot.dataset.slide || 0);
      const targetCard = cards[idx];
      if (!targetCard) return;
      carousel.scrollTo({
        left: idx === 0 ? 0 : targetCard.offsetLeft - 16,
        behavior: "smooth",
      });
      setActiveDot(idx);
    });
  });

  /* ==================== CORNER STICKER EASTER EGG ==================== */
  const cornerSticker = document.getElementById("corner-sticker");
  const stickerBubble = document.getElementById("sticker-bubble");
  const stickerPhrases = [
    "Мяу! С Новым годом! 🐾",
    "Листай письмо 👀",
    "Ты самая лучшая ❤️",
    "Мур-мур ✨",
  ];
  let stickerIdx = 0;
  let stickerTimer = null;

  cornerSticker.addEventListener("click", () => {
    stickerBubble.textContent = stickerPhrases[stickerIdx % stickerPhrases.length];
    stickerIdx += 1;
    cornerSticker.classList.add("corner-sticker--talking");
    clearTimeout(stickerTimer);
    stickerTimer = setTimeout(() => {
      cornerSticker.classList.remove("corner-sticker--talking");
    }, 2200);
  });

  /* ==================== ZOOM LIGHTBOX ==================== */
  const letterSources = ["assets/letter-1.jpg", "assets/letter-2.jpg"];
  const lightbox = document.getElementById("lightbox");
  const lightboxStage = document.getElementById("lightbox-stage");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCounter = document.getElementById("lightbox-counter");
  const lightboxZoomBtn = document.getElementById("lightbox-zoom-btn");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");

  let currentLightboxIdx = 0;
  let isZoomed = false;

  function renderLightbox() {
    lightboxImg.src = letterSources[currentLightboxIdx];
    lightboxImg.alt = `Письмо — страница ${currentLightboxIdx + 1}`;
    lightboxCounter.textContent = `Страница ${currentLightboxIdx + 1} из ${letterSources.length}`;
    lightboxPrev.disabled = currentLightboxIdx === 0;
    lightboxNext.disabled = currentLightboxIdx === letterSources.length - 1;
    setZoom(false);
  }

  function setZoom(zoomed) {
    isZoomed = zoomed;
    lightboxStage.classList.toggle("lightbox__stage--zoomed", isZoomed);
    lightboxZoomBtn.textContent = isZoomed ? "🔍 1×" : "🔍 1.8×";
    if (!isZoomed) {
      lightboxStage.scrollTop = 0;
      lightboxStage.scrollLeft = 0;
    }
  }

  function openLightbox(index) {
    currentLightboxIdx = index;
    renderLightbox();
    lightbox.hidden = false;
  }

  function closeLightbox() {
    lightbox.hidden = true;
    setZoom(false);
  }

  document.querySelectorAll("[data-zoom-index]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openLightbox(Number(btn.dataset.zoomIndex || 0));
    });
  });

  lightboxZoomBtn.addEventListener("click", () => setZoom(!isZoomed));
  lightboxImg.addEventListener("click", () => setZoom(!isZoomed));
  lightboxClose.addEventListener("click", closeLightbox);

  lightboxPrev.addEventListener("click", () => {
    if (currentLightboxIdx > 0) {
      currentLightboxIdx -= 1;
      renderLightbox();
    }
  });

  lightboxNext.addEventListener("click", () => {
    if (currentLightboxIdx < letterSources.length - 1) {
      currentLightboxIdx += 1;
      renderLightbox();
    }
  });

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox || e.target === lightboxStage) {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft" && currentLightboxIdx > 0) {
      currentLightboxIdx -= 1;
      renderLightbox();
    }
    if (e.key === "ArrowRight" && currentLightboxIdx < letterSources.length - 1) {
      currentLightboxIdx += 1;
      renderLightbox();
    }
  });

  /* ==================== FALLING SNOW CANVAS ==================== */
  const canvas = document.getElementById("snow-canvas");
  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  let flakes = [];

  function resizeSnow() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.min(70, Math.max(36, Math.floor(width / 8)));
    flakes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.1 + Math.random() * 2.4,
      vy: 0.45 + Math.random() * 1.05,
      vx: (Math.random() - 0.5) * 0.45,
      alpha: 0.35 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
    }));
  }

  function animateSnow() {
    ctx.clearRect(0, 0, width, height);
    for (const f of flakes) {
      f.phase += 0.015;
      f.y += f.vy;
      f.x += f.vx + Math.sin(f.phase) * 0.28;

      if (f.y > height + 6) {
        f.y = -6;
        f.x = Math.random() * width;
      }
      if (f.x > width + 6) f.x = -6;
      if (f.x < -6) f.x = width + 6;

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 250, 240, ${f.alpha})`;
      ctx.fill();
    }
    requestAnimationFrame(animateSnow);
  }

  resizeSnow();
  window.addEventListener("resize", resizeSnow);
  requestAnimationFrame(animateSnow);
})();
