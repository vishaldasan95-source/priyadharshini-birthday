/* ==========================================================================
   A Little Universe Called Priyadharshini — Interactive Experience Engine
   Pure Vanilla JS · Smooth 60fps Canvas · Accessible & Responsive
   ========================================================================== */

(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouchDevice = window.matchMedia("(hover: none)").matches;

  /* ------------------------------------------------------------------------
     Utility Helpers
  ------------------------------------------------------------------------ */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const rand = (min, max) => Math.random() * (max - min) + min;

  function popFloatingHearts(originEl, count = 8, palette = ["❤️", "💖", "💗", "✨", "💕"]) {
    if (prefersReducedMotion || !originEl) return;
    const rect = originEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    for (let i = 0; i < count; i++) {
      const node = document.createElement("span");
      node.className = "floating-love-pop";
      node.textContent = palette[Math.floor(Math.random() * palette.length)];
      node.style.left = `${cx + rand(-28, 28)}px`;
      node.style.top = `${cy + rand(-10, 10)}px`;
      node.style.fontSize = `${rand(0.95, 1.55)}rem`;
      node.style.setProperty("--dx", `${rand(-75, 75)}px`);
      node.style.animationDelay = `${i * 0.045}s`;
      document.body.appendChild(node);
      window.setTimeout(() => node.remove(), 1750);
    }
  }

  /* ------------------------------------------------------------------------
     1. Audio System (Strictly User-Initiated + Soft SFX)
  ------------------------------------------------------------------------ */
  const bgMusic = $("#bgMusic");
  const envelopeSfx = $("#envelopeSfx");
  const celebrationSfx = $("#celebrationSfx");
  const musicToggle = $("#musicToggle");
  const musicLabel = $("#musicLabel");

  let isMusicPlaying = false;
  let userExplicitlyPaused = false;
  let fadeTimer = null;
  let audioCtx = null;

  function ensureAudioContext() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playSoftBlowSound() {
    try {
      const ctx = ensureAudioContext();
      if (!ctx) return;
      const sampleCount = Math.floor(ctx.sampleRate * 0.28);
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        const env = Math.sin(Math.PI * (i / sampleCount));
        data[i] = (Math.random() * 2 - 1) * env * 0.35;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(620, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 0.26);
      filter.Q.value = 1.6;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start();
    } catch (_) {
      // Audio playback gracefully skipped if blocked
    }
  }

  function updateMusicUI(playing) {
    isMusicPlaying = playing;
    musicToggle.classList.toggle("is-playing", playing);
    musicToggle.setAttribute("aria-pressed", String(playing));
    musicLabel.textContent = playing ? "Music On" : "Music Off";
  }

  function fadeMusicTo(targetVolume, durationMs = 700, onDone = null) {
    if (!bgMusic) return;
    if (fadeTimer) window.clearInterval(fadeTimer);
    const startVol = bgMusic.volume;
    const steps = Math.max(8, Math.floor(durationMs / 40));
    let step = 0;
    fadeTimer = window.setInterval(() => {
      step += 1;
      const t = step / steps;
      bgMusic.volume = Math.max(0, Math.min(1, startVol + (targetVolume - startVol) * t));
      if (step >= steps) {
        window.clearInterval(fadeTimer);
        fadeTimer = null;
        if (onDone) onDone();
      }
    }, 40);
  }

  function startMusic() {
    if (!bgMusic) return;
    ensureAudioContext();
    bgMusic.volume = 0.02;
    const playPromise = bgMusic.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          updateMusicUI(true);
          fadeMusicTo(0.46, 950);
        })
        .catch(() => {
          updateMusicUI(false);
        });
    } else {
      updateMusicUI(true);
      bgMusic.volume = 0.46;
    }
  }

  function pauseMusic() {
    if (!bgMusic) return;
    fadeMusicTo(0.0, 420, () => {
      bgMusic.pause();
      updateMusicUI(false);
    });
  }

  function playSfx(audioEl, volume = 0.58) {
    if (!audioEl) return;
    try {
      audioEl.currentTime = 0;
      audioEl.volume = volume;
      const p = audioEl.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {});
      }
    } catch (_) {
      // Ignore safely
    }
  }

  musicToggle.addEventListener("click", () => {
    if (isMusicPlaying) {
      userExplicitlyPaused = true;
      pauseMusic();
    } else {
      userExplicitlyPaused = false;
      startMusic();
    }
  });

  /* ------------------------------------------------------------------------
     2. Ambient Stars & Floating Hearts Canvas
  ------------------------------------------------------------------------ */
  const universeCanvas = $("#universeCanvas");
  const uCtx = universeCanvas ? universeCanvas.getContext("2d") : null;
  let uW = 0;
  let uH = 0;
  let stars = [];
  let floatingHearts = [];
  const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };

  function resizeUniverse() {
    if (!universeCanvas || !uCtx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    uW = window.innerWidth;
    uH = window.innerHeight;
    universeCanvas.width = uW * dpr;
    universeCanvas.height = uH * dpr;
    universeCanvas.style.width = `${uW}px`;
    universeCanvas.style.height = `${uH}px`;
    uCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const starCount = Math.min(130, Math.floor((uW * uH) / 11500));
    stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * uW,
      y: Math.random() * uH,
      r: rand(0.6, 2.1),
      baseAlpha: rand(0.22, 0.85),
      phase: rand(0, Math.PI * 2),
      speed: rand(0.6, 2.1),
      depth: rand(0.2, 1.0),
      color: ["#FFF7FA", "#F6DBC9", "#C9A7FF", "#FF99C2"][Math.floor(Math.random() * 4)],
    }));

    const heartCount = uW < 640 ? 12 : 20;
    floatingHearts = Array.from({ length: heartCount }, () => ({
      x: Math.random() * uW,
      y: Math.random() * uH,
      size: rand(7, 16),
      speedY: rand(0.16, 0.42),
      driftAmp: rand(12, 34),
      phase: rand(0, Math.PI * 2),
      alpha: rand(0.08, 0.24),
      color: Math.random() > 0.4 ? "#FF5C9A" : "#C9A7FF",
    }));
  }

  function drawTinyHeart(ctx, x, y, size, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size / 20, size / 20);
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.bezierCurveTo(-12, -2, -14, -14, 0, -6);
    ctx.bezierCurveTo(14, -14, 12, -2, 0, 6);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.globalAlpha = alpha;
    ctx.fill();
    ctx.restore();
  }

  function animateUniverse(now) {
    if (!uCtx) return;
    const t = now * 0.001;
    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;

    uCtx.clearRect(0, 0, uW, uH);

    // Draw twinkling stars with subtle parallax
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const twinkle = 0.55 + 0.45 * Math.sin(t * s.speed + s.phase);
      const px = s.x + (pointer.x - 0.5) * 18 * s.depth;
      const py = s.y + (pointer.y - 0.5) * 18 * s.depth;
      uCtx.globalAlpha = s.baseAlpha * twinkle;
      uCtx.fillStyle = s.color;
      uCtx.beginPath();
      uCtx.arc(px, py, s.r, 0, Math.PI * 2);
      uCtx.fill();
    }

    // Draw gentle rising ambient hearts
    for (let i = 0; i < floatingHearts.length; i++) {
      const h = floatingHearts[i];
      h.y -= h.speedY;
      if (h.y < -30) {
        h.y = uH + 30;
        h.x = Math.random() * uW;
      }
      const hx = h.x + Math.sin(t * 0.55 + h.phase) * h.driftAmp;
      drawTinyHeart(uCtx, hx, h.y, h.size, h.color, h.alpha);
    }

    uCtx.globalAlpha = 1;
    if (!prefersReducedMotion) {
      window.requestAnimationFrame(animateUniverse);
    }
  }

  resizeUniverse();
  if (uCtx) {
    window.requestAnimationFrame(animateUniverse);
    window.addEventListener("resize", resizeUniverse, { passive: true });
  }

  /* ------------------------------------------------------------------------
     3. Falling Rose Petals Layer
  ------------------------------------------------------------------------ */
  const petalLayer = $("#petalLayer");
  if (petalLayer && !prefersReducedMotion) {
    const petalCount = window.innerWidth < 680 ? 10 : 18;
    const petalColors = [
      "linear-gradient(135deg, rgba(255, 134, 182, 0.85), rgba(190, 56, 114, 0.65))",
      "linear-gradient(135deg, rgba(246, 200, 186, 0.8), rgba(221, 132, 138, 0.6))",
      "linear-gradient(135deg, rgba(225, 195, 255, 0.65), rgba(255, 92, 154, 0.5))",
    ];
    for (let i = 0; i < petalCount; i++) {
      const petal = document.createElement("span");
      petal.className = "falling-petal";
      const size = rand(10, 18);
      petal.style.width = `${size}px`;
      petal.style.height = `${size * 0.72}px`;
      petal.style.left = `${rand(0, 100)}%`;
      petal.style.background = petalColors[i % petalColors.length];
      petal.style.setProperty("--dur", `${rand(12, 24).toFixed(1)}s`);
      petal.style.setProperty("--delay", `${rand(-22, 0).toFixed(1)}s`);
      petal.style.setProperty("--drift", `${rand(-110, 130).toFixed(0)}px`);
      petal.style.setProperty("--alpha", `${rand(0.28, 0.58).toFixed(2)}`);
      petalLayer.appendChild(petal);
    }
  }

  /* ------------------------------------------------------------------------
     4. Cursor Glow (Desktop)
  ------------------------------------------------------------------------ */
  const cursorGlow = $("#cursorGlow");
  if (!isTouchDevice && cursorGlow) {
    window.addEventListener("pointermove", (e) => {
      pointer.tx = e.clientX / Math.max(1, window.innerWidth);
      pointer.ty = e.clientY / Math.max(1, window.innerHeight);
      cursorGlow.style.left = `${e.clientX}px`;
      cursorGlow.style.top = `${e.clientY}px`;
      cursorGlow.classList.add("visible");
    }, { passive: true });
    document.addEventListener("mouseleave", () => cursorGlow.classList.remove("visible"));
  }

  /* ------------------------------------------------------------------------
     5. Celebration Confetti & Sparkles Canvas
  ------------------------------------------------------------------------ */
  const celebCanvas = $("#celebrationCanvas");
  const cCtx = celebCanvas ? celebCanvas.getContext("2d") : null;
  let celebParticles = [];
  let celebRaf = null;

  function resizeCeleb() {
    if (!celebCanvas || !cCtx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    celebCanvas.width = window.innerWidth * dpr;
    celebCanvas.height = window.innerHeight * dpr;
    celebCanvas.style.width = `${window.innerWidth}px`;
    celebCanvas.style.height = `${window.innerHeight}px`;
    cCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCeleb();
  window.addEventListener("resize", resizeCeleb, { passive: true });

  function launchConfettiBurst(originX = window.innerWidth / 2, originY = window.innerHeight * 0.48, amount = 110) {
    if (!cCtx || prefersReducedMotion) return;
    const colors = ["#FF5C9A", "#FFB3D1", "#C9A7FF", "#DDAA91", "#FFF7FA", "#FFD166"];
    const shapes = ["ribbon", "circle", "heart", "star"];

    for (let i = 0; i < amount; i++) {
      const angle = rand(-Math.PI * 0.92, -Math.PI * 0.08);
      const speed = rand(4.5, 13.5);
      celebParticles.push({
        x: originX + rand(-36, 36),
        y: originY + rand(-18, 18),
        vx: Math.cos(angle) * speed + rand(-1.8, 1.8),
        vy: Math.sin(angle) * speed - rand(0, 3.2),
        gravity: rand(0.14, 0.24),
        drag: 0.986,
        size: rand(5, 11),
        color: colors[Math.floor(Math.random() * colors.length)],
        shape: shapes[Math.floor(Math.random() * shapes.length)],
        rotation: rand(0, Math.PI * 2),
        vRot: rand(-0.18, 0.18),
        life: 1,
        decay: rand(0.0055, 0.0115),
      });
    }

    if (!celebRaf) {
      celebRaf = window.requestAnimationFrame(stepCelebration);
    }
  }

  function stepCelebration() {
    if (!cCtx) return;
    cCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (let i = celebParticles.length - 1; i >= 0; i--) {
      const p = celebParticles[i];
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.vRot;
      p.life -= p.decay;

      if (p.life <= 0 || p.y > window.innerHeight + 40) {
        celebParticles.splice(i, 1);
        continue;
      }

      cCtx.save();
      cCtx.globalAlpha = Math.max(0, p.life);
      cCtx.translate(p.x, p.y);
      cCtx.rotate(p.rotation);
      cCtx.fillStyle = p.color;

      if (p.shape === "ribbon") {
        cCtx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.48);
      } else if (p.shape === "circle") {
        cCtx.beginPath();
        cCtx.arc(0, 0, p.size * 0.36, 0, Math.PI * 2);
        cCtx.fill();
      } else if (p.shape === "heart") {
        drawTinyHeart(cCtx, 0, 0, p.size * 1.4, p.color, Math.max(0, p.life));
      } else {
        // Sparkle star
        cCtx.beginPath();
        for (let k = 0; k < 4; k++) {
          const a = (k * Math.PI) / 2;
          cCtx.lineTo(Math.cos(a) * p.size * 0.65, Math.sin(a) * p.size * 0.65);
          cCtx.lineTo(Math.cos(a + Math.PI / 4) * p.size * 0.22, Math.sin(a + Math.PI / 4) * p.size * 0.22);
        }
        cCtx.closePath();
        cCtx.fill();
      }
      cCtx.restore();
    }

    if (celebParticles.length > 0) {
      celebRaf = window.requestAnimationFrame(stepCelebration);
    } else {
      celebRaf = null;
      cCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  /* ------------------------------------------------------------------------
     6. Scroll Progress, Active Chapter Dots & Reveal Observer
  ------------------------------------------------------------------------ */
  const scrollProgress = $("#scrollProgress");
  const chapterDots = $$(".chapter-dot");
  const sections = $$("main .section");

  function updateScrollProgress() {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
    if (scrollProgress) scrollProgress.style.width = `${pct}%`;
  }
  window.addEventListener("scroll", updateScrollProgress, { passive: true });
  updateScrollProgress();

  // Reveal elements on scroll
  const revealItems = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
    );
    revealItems.forEach((el) => revealObs.observe(el));

    // Active section dot tracking
    const navObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            chapterDots.forEach((dot) => {
              dot.classList.toggle("active", dot.dataset.section === id);
            });
          }
        });
      },
      { threshold: 0.42 }
    );
    sections.forEach((sec) => navObs.observe(sec));
  } else {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  }

  /* ------------------------------------------------------------------------
     7. SECTION 1: Hero Enter Surprise CTA
  ------------------------------------------------------------------------ */
  const enterBtn = $("#enterBtn");
  const celebrationSection = $("#celebration");
  if (enterBtn) {
    enterBtn.addEventListener("click", () => {
      document.body.classList.remove("locked-intro");
      if (!isMusicPlaying && !userExplicitlyPaused) {
        startMusic();
      }
      popFloatingHearts(enterBtn, 12);
      const rect = enterBtn.getBoundingClientRect();
      launchConfettiBurst(rect.left + rect.width / 2, rect.top, 45);
      if (celebrationSection) {
        celebrationSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. SECTION 2: Interactive Birthday Cake & Candle Blowing
  ------------------------------------------------------------------------ */
  const candles = $$(".candle");
  const candleStatus = $("#candleStatus");
  const celebrateBtn = $("#celebrateBtn");
  const celebrateBtnText = $("#celebrateBtnText");
  const relightBtn = $("#relightBtn");
  const cakeHalo = $("#cakeHalo");
  const wishBanner = $("#wishBanner");
  const cakeWrapper = $("#cakeWrapper");

  let celebratedOnce = false;

  function countLitCandles() {
    return candles.filter((c) => !c.classList.contains("is-out")).length;
  }

  function triggerFullCelebration() {
    celebratedOnce = true;
    cakeHalo.classList.add("celebrated");
    wishBanner.classList.add("is-shown");
    celebrateBtnText.textContent = "Celebrate Again";
    relightBtn.hidden = false;

    playSfx(celebrationSfx, 0.56);

    const rect = cakeWrapper.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = Math.max(120, rect.top + 80);

    // Multi-wave joyous celebration burst
    launchConfettiBurst(cx, cy, 95);
    window.setTimeout(() => launchConfettiBurst(window.innerWidth * 0.25, window.innerHeight * 0.45, 55), 280);
    window.setTimeout(() => launchConfettiBurst(window.innerWidth * 0.75, window.innerHeight * 0.45, 55), 520);
    popFloatingHearts(cakeWrapper, 14, ["❤️", "✨", "💖", "🎂", "💕", "🌸"]);
  }

  function updateCandleStatus() {
    const lit = countLitCandles();
    if (lit === 0) {
      candleStatus.textContent = "Every candle is blown out — your wish is shining bright! ✨";
      if (!celebratedOnce) {
        triggerFullCelebration();
      }
    } else if (lit === 1) {
      candleStatus.textContent = "1 candle left — make your wish and blow it out!";
    } else {
      candleStatus.textContent = `${lit} of ${candles.length} candles glowing softly`;
    }
  }

  candles.forEach((candle) => {
    candle.addEventListener("click", () => {
      if (candle.classList.contains("is-out")) return;
      candle.classList.add("is-out");
      playSoftBlowSound();
      popFloatingHearts(candle, 4, ["✨", "💫", "❤️"]);
      updateCandleStatus();
    });
  });

  if (celebrateBtn) {
    celebrateBtn.addEventListener("click", () => {
      if (!isMusicPlaying && !userExplicitlyPaused) startMusic();

      const litCandles = candles.filter((c) => !c.classList.contains("is-out"));
      if (litCandles.length > 0) {
        playSoftBlowSound();
        litCandles.forEach((candle, idx) => {
          window.setTimeout(() => {
            candle.classList.add("is-out");
            if (idx === litCandles.length - 1) {
              updateCandleStatus();
            }
          }, idx * 140);
        });
      } else {
        triggerFullCelebration();
      }
    });
  }

  if (relightBtn) {
    relightBtn.addEventListener("click", () => {
      candles.forEach((c) => c.classList.remove("is-out"));
      celebratedOnce = false;
      cakeHalo.classList.remove("celebrated");
      wishBanner.classList.remove("is-shown");
      celebrateBtnText.textContent = "Blow Out Candles & Celebrate";
      relightBtn.hidden = true;
      updateCandleStatus();
      popFloatingHearts(relightBtn, 5, ["🕯️", "✨", "💛"]);
    });
  }

  /* ------------------------------------------------------------------------
     9. SECTION 3: Interactive Envelope & Heartfelt Letter
  ------------------------------------------------------------------------ */
  const envelope = $("#envelope");
  const envelopeWrapper = $("#envelopeWrapper");
  const waxSealBtn = $("#waxSealBtn");
  const openLetterBtn = $("#openLetterBtn");
  const openLetterBtnText = $("#openLetterBtnText");
  const letterReveal = $("#letterReveal");
  const closeLetterBtn = $("#closeLetterBtn");
  let letterOpen = false;

  function setLetterState(open) {
    letterOpen = open;
    envelope.classList.toggle("is-open", open);
    envelopeWrapper.classList.toggle("is-opened", open);
    letterReveal.classList.toggle("is-open", open);
    letterReveal.setAttribute("aria-hidden", String(!open));
    openLetterBtn.setAttribute("aria-expanded", String(open));
    openLetterBtnText.textContent = open ? "Letter Opened With Love ❤️" : "Open My Heart ❤️";

    if (open) {
      if (!isMusicPlaying && !userExplicitlyPaused) startMusic();
      playSfx(envelopeSfx, 0.65);
      popFloatingHearts(waxSealBtn, 12, ["❤️", "💌", "💕", "✨", "💖"]);
      window.setTimeout(() => {
        letterReveal.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 480);
    } else {
      envelopeWrapper.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  if (waxSealBtn) {
    waxSealBtn.addEventListener("click", () => {
      if (!letterOpen) setLetterState(true);
    });
  }

  if (openLetterBtn) {
    openLetterBtn.addEventListener("click", () => {
      setLetterState(!letterOpen);
    });
  }

  if (closeLetterBtn) {
    closeLetterBtn.addEventListener("click", () => setLetterState(false));
  }

  /* ------------------------------------------------------------------------
     10. SECTION 4: Send a Little Love Counter & Burst
  ------------------------------------------------------------------------ */
  const sendHeartBtn = $("#sendHeartBtn");
  const heartCounter = $("#heartCounter");
  let heartCount = 0;

  if (sendHeartBtn && heartCounter) {
    sendHeartBtn.addEventListener("click", () => {
      heartCount += 1;
      const word = heartCount === 1 ? "little heart" : "little hearts";
      heartCounter.textContent = `${heartCount} ${word} glowing for you`;
      popFloatingHearts(sendHeartBtn, 9, ["❤️", "💖", "💗", "💓", "✨"]);
      if (heartCount === 10 || heartCount === 25) {
        const rect = sendHeartBtn.getBoundingClientRect();
        launchConfettiBurst(rect.left + rect.width / 2, rect.top, 45);
      }
    });
  }

  /* ------------------------------------------------------------------------
     11. SECTION 5: Interactive 3D Tilt & Glow Love Cards
  ------------------------------------------------------------------------ */
  const loveCards = $$(".love-card");
  loveCards.forEach((card) => {
    if (!isTouchDevice && !prefersReducedMotion) {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        card.style.setProperty("--mx", `${x * 100}%`);
        card.style.setProperty("--my", `${y * 100}%`);
        const rotY = (x - 0.5) * 10;
        const rotX = (0.5 - y) * 8;
        card.style.transform = `perspective(900px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-6px)`;
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    }

    function toggleCard() {
      const active = card.classList.toggle("is-active");
      card.setAttribute("aria-expanded", String(active));
      if (active) {
        popFloatingHearts(card, 6, ["💗", "✨", "❤️"]);
      }
    }

    card.addEventListener("click", toggleCard);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleCard();
      }
    });
  });

  /* ------------------------------------------------------------------------
     12. SECTION 6: Special Apology Response
  ------------------------------------------------------------------------ */
  const forgiveBtn = $("#forgiveBtn");
  const forgiveReply = $("#forgiveReply");
  if (forgiveBtn && forgiveReply) {
    forgiveBtn.addEventListener("click", () => {
      forgiveReply.hidden = false;
      forgiveBtn.innerHTML = "<span>Always With Understanding</span><span aria-hidden=\"true\">❤️</span>";
      popFloatingHearts(forgiveBtn, 10, ["🤍", "❤️", "✨", "🌸"]);
      if (!isMusicPlaying && !userExplicitlyPaused) startMusic();
    });
  }

  /* ------------------------------------------------------------------------
     13. SECTION 7: Live Golden Fireworks Canvas
  ------------------------------------------------------------------------ */
  const fwCanvas = $("#fireworksCanvas");
  const fwCtx = fwCanvas ? fwCanvas.getContext("2d") : null;
  const finaleSection = $("#finale");
  const fireworksBtn = $("#fireworksBtn");

  let fwW = 0;
  let fwH = 0;
  let fwShells = [];
  let fwSparks = [];
  let fwRaf = null;
  let fwActive = false;
  let fwAutoTimer = null;

  function resizeFireworks() {
    if (!fwCanvas || !fwCtx) return;
    const rect = finaleSection.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    fwW = Math.max(320, rect.width);
    fwH = Math.max(480, rect.height);
    fwCanvas.width = fwW * dpr;
    fwCanvas.height = fwH * dpr;
    fwCanvas.style.width = `${fwW}px`;
    fwCanvas.style.height = `${fwH}px`;
    fwCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeFireworks();
  window.addEventListener("resize", resizeFireworks, { passive: true });

  function launchFireworkShell(targetX = null) {
    if (!fwCtx || prefersReducedMotion) return;
    const x = targetX !== null ? targetX : rand(fwW * 0.14, fwW * 0.86);
    const targetY = rand(fwH * 0.14, fwH * 0.44);
    const palettes = [
      ["#FFE9B8", "#FFD166", "#DDAA91"],
      ["#FF99C2", "#FF5C9A", "#FFF7FA"],
      ["#E2CEFF", "#C9A7FF", "#FFE9B8"],
    ];
    fwShells.push({
      x,
      y: fwH * 0.92,
      vx: rand(-0.9, 0.9),
      vy: -rand(7.5, 10.5),
      targetY,
      palette: palettes[Math.floor(Math.random() * palettes.length)],
      trail: [],
    });
    if (!fwRaf) {
      fwRaf = window.requestAnimationFrame(animateFireworks);
    }
  }

  function explodeShell(shell) {
    const count = 48;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + rand(-0.08, 0.08);
      const speed = rand(1.4, 5.4);
      fwSparks.push({
        x: shell.x,
        y: shell.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: shell.palette[i % shell.palette.length],
        size: rand(1.4, 3.0),
        life: 1,
        decay: rand(0.012, 0.022),
      });
    }
  }

  function animateFireworks() {
    if (!fwCtx) return;
    fwCtx.clearRect(0, 0, fwW, fwH);

    // Update rising shells
    for (let i = fwShells.length - 1; i >= 0; i--) {
      const s = fwShells[i];
      s.trail.push({ x: s.x, y: s.y });
      if (s.trail.length > 8) s.trail.shift();
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.11;

      fwCtx.beginPath();
      for (let j = 0; j < s.trail.length; j++) {
        const pt = s.trail[j];
        if (j === 0) fwCtx.moveTo(pt.x, pt.y);
        else fwCtx.lineTo(pt.x, pt.y);
      }
      fwCtx.strokeStyle = "rgba(255, 224, 178, 0.65)";
      fwCtx.lineWidth = 2;
      fwCtx.stroke();

      if (s.y <= s.targetY || s.vy >= 0) {
        explodeShell(s);
        fwShells.splice(i, 1);
      }
    }

    // Update bursting sparks
    for (let i = fwSparks.length - 1; i >= 0; i--) {
      const sp = fwSparks[i];
      sp.vx *= 0.975;
      sp.vy = sp.vy * 0.975 + 0.055;
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.life -= sp.decay;

      if (sp.life <= 0) {
        fwSparks.splice(i, 1);
        continue;
      }

      fwCtx.save();
      fwCtx.globalAlpha = Math.max(0, sp.life);
      fwCtx.fillStyle = sp.color;
      fwCtx.shadowColor = sp.color;
      fwCtx.shadowBlur = 10;
      fwCtx.beginPath();
      fwCtx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
      fwCtx.fill();
      fwCtx.restore();
    }

    if (fwShells.length > 0 || fwSparks.length > 0 || fwActive) {
      fwRaf = window.requestAnimationFrame(animateFireworks);
    } else {
      fwRaf = null;
    }
  }

  function startFinaleFireworks() {
    if (fwActive || prefersReducedMotion) return;
    fwActive = true;
    resizeFireworks();
    launchFireworkShell(fwW * 0.28);
    window.setTimeout(() => launchFireworkShell(fwW * 0.72), 420);
    fwAutoTimer = window.setInterval(() => {
      if (fwActive) launchFireworkShell();
    }, 1850);
  }

  function stopFinaleFireworks() {
    fwActive = false;
    if (fwAutoTimer) {
      window.clearInterval(fwAutoTimer);
      fwAutoTimer = null;
    }
  }

  if (finaleSection && "IntersectionObserver" in window) {
    const finaleObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            startFinaleFireworks();
          } else {
            stopFinaleFireworks();
          }
        });
      },
      { threshold: 0.22 }
    );
    finaleObs.observe(finaleSection);
  }

  if (fireworksBtn) {
    fireworksBtn.addEventListener("click", () => {
      if (!isMusicPlaying && !userExplicitlyPaused) startMusic();
      playSfx(celebrationSfx, 0.5);
      resizeFireworks();
      launchFireworkShell(fwW * 0.22);
      window.setTimeout(() => launchFireworkShell(fwW * 0.5), 180);
      window.setTimeout(() => launchFireworkShell(fwW * 0.78), 360);
      window.setTimeout(() => launchFireworkShell(fwW * 0.36), 600);
      window.setTimeout(() => launchFireworkShell(fwW * 0.64), 780);
      popFloatingHearts(fireworksBtn, 10, ["✨", "❤️", "🎆", "💖"]);
    });
  }
})();
