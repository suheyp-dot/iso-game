/**
 * ============================================================================
 *  ŞİRKETİ KURTAR! – ISO 27001 GÜVENLİK MÜFETTİŞİ
 *  4 Seçenekli, Aşamalı Zorluklu Oyun Motoru & Canlı Projeksiyon Liderlik Tablosu
 * ============================================================================
 */

(function () {
  const CFG = window.APP_CONFIG;
  const GAME_CFG = CFG.game;
  const TIERS = CFG.difficultyTiers;
  const OPTION_LETTERS = ["A", "B", "C", "D"];
  const TIMER_CIRCUMFERENCE = 2 * Math.PI * 27; // r = 27 -> ~169.65

  // ---------- DOM Referansları ----------
  const views = {
    onboarding: document.getElementById("view-onboarding"),
    game: document.getElementById("view-game"),
    result: document.getElementById("view-result"),
    leaderboard: document.getElementById("view-leaderboard")
  };

  const dom = {
    brandHomeLink: document.getElementById("brand-home-link"),
    topbarConnPill: document.getElementById("topbar-conn-pill"),
    topbarConnText: document.getElementById("topbar-conn-text"),
    btnSoundToggle: document.getElementById("btn-sound-toggle"),
    soundIcon: document.getElementById("sound-icon"),
    btnNavLeaderboard: document.getElementById("btn-nav-leaderboard"),
    btnNavGame: document.getElementById("btn-nav-game"),
    breachOverlay: document.getElementById("breach-overlay"),
    confettiCanvas: document.getElementById("confetti-canvas"),

    // Onboarding
    onboardingForm: document.getElementById("onboarding-form"),
    inputPlayerName: document.getElementById("input-player-name"),
    inputCompanyName: document.getElementById("input-company-name"),
    formError: document.getElementById("form-error"),

    // Gameplay HUD
    hudCompanyName: document.getElementById("hud-company-name"),
    hudStatusBadge: document.getElementById("hud-status-badge"),
    hudScore: document.getElementById("hud-score"),
    scoreDelta: document.getElementById("score-delta"),
    securityBarWrap: document.getElementById("security-bar-wrap"),
    securityBarFill: document.getElementById("security-bar-fill"),
    streakPips: document.querySelectorAll(".streak-pips .pip"),
    shieldBadge: document.getElementById("shield-badge"),
    shieldText: document.getElementById("shield-text"),

    // Timer & Progress
    timerWidget: document.getElementById("timer-widget"),
    timerRing: document.getElementById("timer-ring"),
    timerBarFill: document.getElementById("timer-bar-fill"),
    timerSeconds: document.getElementById("timer-seconds"),
    questionCounter: document.getElementById("question-counter"),
    questionDots: document.getElementById("question-dots"),

    // Scenario, Difficulty, Feedback & 4 Options
    scenarioCard: document.getElementById("scenario-card"),
    scenarioIcon: document.getElementById("scenario-icon"),
    scenarioDept: document.getElementById("scenario-dept"),
    difficultyBadge: document.getElementById("difficulty-badge"),
    scenarioText: document.getElementById("scenario-text"),
    feedbackBanner: document.getElementById("feedback-banner"),
    feedbackIcon: document.getElementById("feedback-icon"),
    feedbackTitle: document.getElementById("feedback-title"),
    feedbackPoints: document.getElementById("feedback-points"),
    feedbackControl: document.getElementById("feedback-control"),
    feedbackExplanation: document.getElementById("feedback-explanation"),
    feedbackTimerFill: document.getElementById("feedback-timer-fill"),
    optionsGrid: document.getElementById("options-grid"),

    // End Screen
    resultHeroCard: document.getElementById("result-hero-card"),
    resultTierBadge: document.getElementById("result-tier-badge"),
    resultRankIcon: document.getElementById("result-rank-icon"),
    resultRankTitle: document.getElementById("result-rank-title"),
    resultPlayerMeta: document.getElementById("result-player-meta"),
    submitStatus: document.getElementById("submit-status"),
    resScore: document.getElementById("res-score"),
    resAccuracy: document.getElementById("res-accuracy"),
    resCorrectRatio: document.getElementById("res-correct-ratio"),
    resAvgTime: document.getElementById("res-avg-time"),
    resShieldsUsed: document.getElementById("res-shields-used"),
    btnResultLeaderboard: document.getElementById("btn-result-leaderboard"),
    btnPlayAgain: document.getElementById("btn-play-again"),
    resultReviewList: document.getElementById("result-review-list"),

    // Leaderboard
    lbConnectionBadge: document.getElementById("lb-connection-badge"),
    lbConnectionText: document.getElementById("lb-connection-text"),
    lbTotalPlayers: document.getElementById("lb-total-players"),
    lbAvgScore: document.getElementById("lb-avg-score"),
    btnSeedDemo: document.getElementById("btn-seed-demo"),
    btnOpenReset: document.getElementById("btn-open-reset"),
    qrCodeContainer: document.getElementById("qr-code-container"),
    qrUrlDisplay: document.getElementById("qr-url-display"),
    btnCopyLink: document.getElementById("btn-copy-link"),
    qrLocalNote: document.getElementById("qr-local-note"),
    podiumContainer: document.getElementById("podium-container"),
    lbEmptyState: document.getElementById("lb-empty-state"),
    lbTableWrap: document.getElementById("lb-table-wrap"),
    lbTableBody: document.getElementById("lb-table-body"),

    // PIN Modal
    pinModal: document.getElementById("pin-modal"),
    pinForm: document.getElementById("pin-form"),
    inputHostPin: document.getElementById("input-host-pin"),
    pinError: document.getElementById("pin-error"),
    btnClosePin: document.getElementById("btn-close-pin"),
    btnCancelPin: document.getElementById("btn-cancel-pin")
  };

  // ---------- Oyun Durumu ----------
  const state = {
    activeView: "onboarding",
    playerName: "",
    companyName: "",
    scenarios: [],
    currentIndex: 0,
    currentOptions: [], // Aktif soru için Fisher-Yates ile karıştırılmış 4 seçenek
    currentDurationSec: 45,
    score: GAME_CFG.startingScore,
    streak: 0,
    hasShield: false,
    shieldsUsed: 0,
    correctCount: 0,
    reactionTimes: [],
    history: [], // { scenario, tier, outcome, correctOptionText }
    isAnswering: false,
    questionStartTime: 0,
    timerRafId: null,
    lastTickSecond: null,
    feedbackTimeoutId: null,
    leaderboardUnsub: null,
    knownLeaderboardIds: new Set(),
    hasRenderedLeaderboardOnce: false,
    qrRenderedUrl: ""
  };

  // ---------- Yardımcı Fonksiyonlar ----------
  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /** Fisher-Yates Karıştırma (Anti-Pattern Randomization) */
  function fisherYatesShuffle(list) {
    const arr = [...list];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  /** Soruları kendi zorluk katmanı içinde (Kolay -> Orta -> Zor) karıştır */
  function buildTieredScenarioOrder(allScenarios) {
    const easy = allScenarios.filter((s) => s.difficulty === "easy");
    const medium = allScenarios.filter((s) => s.difficulty === "medium");
    const hard = allScenarios.filter((s) => s.difficulty === "hard");

    if (GAME_CFG.shuffleWithinTiers) {
      return [
        ...fisherYatesShuffle(easy),
        ...fisherYatesShuffle(medium),
        ...fisherYatesShuffle(hard)
      ];
    }
    return [...easy, ...medium, ...hard];
  }

  function getTierForScenario(scenario) {
    return TIERS[scenario.difficulty] || TIERS.easy;
  }

  function formatNumber(n) {
    return new Intl.NumberFormat("tr-TR").format(Math.round(n));
  }

  function getSecurityStatus(score) {
    if (score >= 2000) return { label: "Kale Gibi", cls: "status-fortress", barCls: "" };
    if (score >= 1300) return { label: "Güçlü", cls: "status-strong", barCls: "" };
    if (score >= 500) return { label: "Dengeli", cls: "status-balanced", barCls: "" };
    if (score >= 250) return { label: "Risk Altında", cls: "status-risk", barCls: "bar-warn" };
    return { label: "Kritik İhlal!", cls: "status-critical", barCls: "bar-danger" };
  }

  function getRankTier(score) {
    if (score >= 2000) {
      return {
        title: "Siber Güvenlik Patronu (CISO)",
        shortTitle: "CISO Patronu",
        icon: "🏆",
        badge: "ÜST DÜZEY KORUMA",
        cls: "tier-ciso",
        celebrate: true
      };
    }
    if (score >= 1200) {
      return {
        title: "Güvenlik Uzmanı",
        shortTitle: "Güvenlik Uzmanı",
        icon: "🛡️",
        badge: "GÜÇLÜ DENETİM",
        cls: "tier-expert",
        celebrate: true
      };
    }
    if (score >= 500) {
      return {
        title: "Stajyer Denetçi",
        shortTitle: "Stajyer Denetçi",
        icon: "🔍",
        badge: "GELİŞTİRİLMELİ",
        cls: "tier-intern",
        celebrate: false
      };
    }
    return {
      title: "Şirket Hacklendi!",
      shortTitle: "Şirket Hacklendi!",
      icon: "💀",
      badge: "AĞIR VERİ SIZINTISI",
      cls: "tier-hacked",
      celebrate: false
    };
  }

  function getPlayerJoinUrl() {
    try {
      const url = new URL(window.location.href);
      url.hash = "";
      url.search = "";
      url.pathname = url.pathname
        .replace(/\/leaderboard\/index\.html$/i, "/")
        .replace(/\/leaderboard\/?$/i, "/");
      return url.toString();
    } catch (_) {
      return window.location.href.split("#")[0];
    }
  }

  // ---------- Bağlantı Rozeti Senkronizasyonu ----------
  function applyConnectionStatus(status) {
    const isConnected = status.mode === "firebase" && status.connectionState === "connected";
    const isConnecting = status.mode === "firebase" && status.connectionState === "connecting";

    if (isConnected) {
      dom.lbConnectionBadge.className = "conn-badge conn-live";
      dom.lbConnectionText.textContent = "Canlı Bağlantı Aktif (Firebase)";
      dom.topbarConnPill.className = "topbar-conn-pill conn-live";
      dom.topbarConnText.textContent = "Canlı Bağlantı Aktif (Firebase)";
      dom.btnSeedDemo.classList.add("hidden");
    } else if (isConnecting) {
      dom.lbConnectionBadge.className = "conn-badge conn-connecting";
      dom.lbConnectionText.textContent = "Firebase Bağlanıyor...";
      dom.topbarConnPill.className = "topbar-conn-pill conn-connecting";
      dom.topbarConnText.textContent = "Firebase Bağlanıyor...";
      dom.btnSeedDemo.classList.add("hidden");
    } else {
      dom.lbConnectionBadge.className = "conn-badge conn-local";
      dom.lbConnectionText.textContent = "Yerel Test Modu (localStorage)";
      dom.topbarConnPill.className = "topbar-conn-pill conn-local";
      dom.topbarConnText.textContent = "Yerel Test Modu (localStorage)";
      dom.btnSeedDemo.classList.remove("hidden");
    }
  }

  // ---------- Görünüm Yönetimi & Yönlendirme ----------
  function stopActiveTimers() {
    if (state.timerRafId) {
      cancelAnimationFrame(state.timerRafId);
      state.timerRafId = null;
    }
    if (state.feedbackTimeoutId) {
      clearTimeout(state.feedbackTimeoutId);
      state.feedbackTimeoutId = null;
    }
  }

  function showView(viewName) {
    if (viewName !== "game") {
      stopActiveTimers();
    }

    state.activeView = viewName;
    Object.keys(views).forEach((key) => {
      views[key].classList.toggle("hidden", key !== viewName);
    });

    const isLeaderboard = viewName === "leaderboard";
    dom.btnNavLeaderboard.classList.toggle("hidden", isLeaderboard);
    dom.btnNavGame.classList.toggle("hidden", !isLeaderboard);

    if (isLeaderboard) {
      mountLeaderboardView();
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function syncRouteFromLocation() {
    const hash = (window.location.hash || "").toLowerCase();
    const path = (window.location.pathname || "").toLowerCase();
    if (hash === "#leaderboard" || path.endsWith("/leaderboard") || path.endsWith("/leaderboard/")) {
      showView("leaderboard");
    } else if (state.activeView === "leaderboard") {
      showView("onboarding");
    }
  }

  // ---------- Ses Kontrolü ----------
  function syncSoundIcon() {
    const muted = window.SoundEngine.isMuted();
    dom.soundIcon.textContent = muted ? "🔇" : "🔊";
    dom.btnSoundToggle.setAttribute("aria-pressed", String(muted));
  }

  // ---------- Onboarding ----------
  function handleOnboardingSubmit(e) {
    e.preventDefault();
    const player = dom.inputPlayerName.value.trim();
    const company = dom.inputCompanyName.value.trim();

    if (player.length < 2) {
      dom.formError.textContent = "Lütfen adınızı ve soyadınızı girin.";
      dom.formError.classList.remove("hidden");
      dom.inputPlayerName.focus();
      return;
    }
    if (company.length < 2) {
      dom.formError.textContent = "Lütfen şirket adınızı girin.";
      dom.formError.classList.remove("hidden");
      dom.inputCompanyName.focus();
      return;
    }

    dom.formError.classList.add("hidden");
    state.playerName = player;
    state.companyName = company;

    try {
      sessionStorage.setItem("iso_player_name", player);
      sessionStorage.setItem("iso_company_name", company);
    } catch (_) {}

    window.SoundEngine.playClick();
    startGame();
  }

  // ---------- Oyun Başlatma ----------
  function startGame() {
    stopActiveTimers();

    state.scenarios = buildTieredScenarioOrder(window.GAME_SCENARIOS);
    state.currentIndex = 0;
    state.currentOptions = [];
    state.score = GAME_CFG.startingScore;
    state.streak = 0;
    state.hasShield = false;
    state.shieldsUsed = 0;
    state.correctCount = 0;
    state.reactionTimes = [];
    state.history = [];
    state.isAnswering = false;

    dom.hudCompanyName.textContent = state.companyName;
    dom.scoreDelta.classList.add("hidden");
    dom.feedbackBanner.classList.add("hidden");

    renderQuestionDots();
    updateHud(null);
    showView("game");
    loadScenario(0);
  }

  function renderQuestionDots() {
    const total = state.scenarios.length;
    dom.questionDots.innerHTML = "";
    for (let i = 0; i < total; i++) {
      const dot = document.createElement("span");
      dot.className = "q-dot";
      dot.dataset.index = String(i);
      dom.questionDots.appendChild(dot);
    }
  }

  function updateQuestionDots() {
    const dots = dom.questionDots.querySelectorAll(".q-dot");
    dots.forEach((dot, idx) => {
      dot.className = "q-dot";
      const rec = state.history[idx];
      if (rec) {
        if (rec.outcome === "correct") dot.classList.add("correct");
        else if (rec.outcome === "shielded") dot.classList.add("shielded");
        else dot.classList.add("wrong");
      } else if (idx === state.currentIndex) {
        dot.classList.add("current");
      }
    });
  }

  function updateHud(deltaInfo) {
    dom.hudScore.textContent = formatNumber(state.score);

    const status = getSecurityStatus(state.score);
    dom.hudStatusBadge.textContent = status.label;
    dom.hudStatusBadge.className = `status-badge ${status.cls}`;

    const pct = Math.min(100, Math.max(3, (state.score / GAME_CFG.maxProgressScore) * 100));
    dom.securityBarFill.style.width = `${pct}%`;
    dom.securityBarFill.className = `security-bar-fill ${status.barCls}`;
    dom.securityBarWrap.setAttribute("aria-valuenow", String(state.score));

    // Seri noktaları
    const streakDisplay = state.hasShield
      ? GAME_CFG.streakForShield
      : Math.min(state.streak, GAME_CFG.streakForShield);
    dom.streakPips.forEach((pip, idx) => {
      pip.classList.toggle("active", idx < streakDisplay);
    });

    // Kalkan rozeti
    dom.shieldBadge.classList.toggle("active", state.hasShield);
    dom.shieldText.textContent = state.hasShield ? "Kalkan Aktif" : "Kalkan Yok";

    // Puan değişim balonu
    if (deltaInfo) {
      dom.scoreDelta.textContent = deltaInfo.text;
      dom.scoreDelta.className = `score-delta ${deltaInfo.cls}`;
      void dom.scoreDelta.offsetWidth;
    }
  }

  function renderOptionButtons(options) {
    dom.optionsGrid.innerHTML = "";
    options.forEach((opt, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option-btn";
      btn.dataset.optionIndex = String(idx);
      btn.innerHTML = `
        <span class="option-letter">${OPTION_LETTERS[idx]}</span>
        <span class="option-text">${escapeHtml(opt.text)}</span>
      `;
      btn.addEventListener("click", () => handleAnswer(idx));
      dom.optionsGrid.appendChild(btn);
    });
  }

  function loadScenario(index) {
    const scenario = state.scenarios[index];
    if (!scenario) {
      finishGame();
      return;
    }

    const tier = getTierForScenario(scenario);

    state.currentIndex = index;
    state.currentDurationSec = tier.durationSec;
    state.isAnswering = true;
    state.lastTickSecond = null;

    // 4 seçeneği her soruda Fisher-Yates ile yeniden karıştır
    state.currentOptions = GAME_CFG.shuffleOptions
      ? fisherYatesShuffle(scenario.options)
      : [...scenario.options];

    dom.questionCounter.textContent = `Vaka ${index + 1} / ${state.scenarios.length} • ${tier.label}`;
    updateQuestionDots();

    dom.scenarioIcon.textContent = scenario.icon;
    dom.scenarioDept.textContent = scenario.department;
    dom.difficultyBadge.className = `difficulty-badge ${tier.cssClass}`;
    dom.difficultyBadge.textContent = `${tier.badgeText} • +${tier.basePoints} Puan`;
    dom.scenarioText.textContent = scenario.scenario;

    dom.scenarioCard.classList.remove("shake-breach");
    dom.feedbackBanner.classList.add("hidden");

    renderOptionButtons(state.currentOptions);
    startQuestionTimer(tier.durationSec);
  }

  function startQuestionTimer(durationSec) {
    stopActiveTimers();
    const durationMs = durationSec * 1000;
    state.questionStartTime = performance.now();

    dom.timerRing.style.strokeDasharray = String(TIMER_CIRCUMFERENCE);
    dom.timerRing.style.strokeDashoffset = "0";
    dom.timerBarFill.style.transform = "scaleX(1)";
    dom.timerBarFill.classList.remove("warn", "danger");
    dom.timerSeconds.textContent = String(durationSec);
    dom.timerWidget.classList.remove("warn", "danger");

    const step = (now) => {
      if (!state.isAnswering) return;
      const elapsed = now - state.questionStartTime;
      const remainingMs = Math.max(0, durationMs - elapsed);
      const ratio = remainingMs / durationMs;
      const secLeft = Math.ceil(remainingMs / 1000);

      dom.timerRing.style.strokeDashoffset = String(TIMER_CIRCUMFERENCE * (1 - ratio));
      dom.timerBarFill.style.transform = `scaleX(${Math.max(0, Math.min(1, ratio))})`;
      dom.timerSeconds.textContent = String(secLeft);

      if (secLeft <= 10 && secLeft > 0) {
        dom.timerWidget.classList.add("danger");
        dom.timerWidget.classList.remove("warn");
        dom.timerBarFill.classList.add("danger");
        dom.timerBarFill.classList.remove("warn");
        if (secLeft <= 3 && state.lastTickSecond !== secLeft) {
          state.lastTickSecond = secLeft;
          window.SoundEngine.playTick(true);
        }
      } else if (secLeft <= 20 && secLeft > 10) {
        dom.timerWidget.classList.add("warn");
        dom.timerWidget.classList.remove("danger");
        dom.timerBarFill.classList.add("warn");
        dom.timerBarFill.classList.remove("danger");
      }

      if (remainingMs <= 0) {
        handleAnswer(null);
        return;
      }

      state.timerRafId = requestAnimationFrame(step);
    };

    state.timerRafId = requestAnimationFrame(step);
  }

  function triggerBreachEffects() {
    dom.scenarioCard.classList.remove("shake-breach");
    void dom.scenarioCard.offsetWidth;
    dom.scenarioCard.classList.add("shake-breach");

    dom.breachOverlay.classList.remove("active");
    void dom.breachOverlay.offsetWidth;
    dom.breachOverlay.classList.add("active");
  }

  function triggerShieldBreakEffect() {
    dom.shieldBadge.classList.remove("breaking");
    void dom.shieldBadge.offsetWidth;
    dom.shieldBadge.classList.add("breaking");
  }

  function highlightOptionStates(selectedIdx) {
    const buttons = dom.optionsGrid.querySelectorAll(".option-btn");
    buttons.forEach((btn, idx) => {
      btn.disabled = true;
      const opt = state.currentOptions[idx];
      if (opt && opt.isCorrect) {
        btn.classList.add("opt-correct");
      } else if (idx === selectedIdx) {
        btn.classList.add("opt-wrong");
      } else {
        btn.classList.add("opt-dimmed");
      }
    });
  }

  function handleAnswer(selectedIndex) {
    if (!state.isAnswering) return;
    state.isAnswering = false;
    stopActiveTimers();

    const scenario = state.scenarios[state.currentIndex];
    const tier = getTierForScenario(scenario);
    const durationSec = state.currentDurationSec;
    const isTimeout = selectedIndex === null;

    const elapsedSec = isTimeout
      ? durationSec
      : Math.min(durationSec, Math.max(0.1, (performance.now() - state.questionStartTime) / 1000));
    const remainingSec = Math.max(0, durationSec - elapsedSec);

    state.reactionTimes.push(elapsedSec);
    highlightOptionStates(selectedIndex);

    const chosenOption = !isTimeout ? state.currentOptions[selectedIndex] : null;
    const correctOption = state.currentOptions.find((o) => o.isCorrect);
    const isCorrect = Boolean(chosenOption && chosenOption.isCorrect);

    let feedbackType = "fb-correct";
    let feedbackIcon = "✅";
    let feedbackTitle = "Doğru Karar!";
    let feedbackPointsText = "";
    let deltaInfo = null;
    let outcome = "correct";

    if (isCorrect) {
      const speedBonus = Math.max(
        0,
        Math.min(GAME_CFG.maxSpeedBonus, Math.round((remainingSec / durationSec) * GAME_CFG.maxSpeedBonus))
      );
      const earned = tier.basePoints + speedBonus;
      state.score += earned;
      state.correctCount += 1;
      state.streak += 1;

      let shieldEarnedNow = false;
      if (!state.hasShield && state.streak >= GAME_CFG.streakForShield) {
        state.hasShield = true;
        shieldEarnedNow = true;
        window.SoundEngine.playShieldGain();
      } else {
        window.SoundEngine.playCorrect();
      }

      feedbackType = "fb-correct";
      feedbackIcon = shieldEarnedNow ? "🛡️" : "✅";
      feedbackTitle = shieldEarnedNow ? "3 Seri! Güvenlik Kalkanı Kazandın!" : "Doğru Karar!";
      feedbackPointsText = `+${tier.basePoints} (${tier.label}) + ${speedBonus} Hız = +${earned} Puan`;
      deltaInfo = { text: `+${earned}`, cls: "positive" };
      outcome = "correct";
    } else if (state.hasShield) {
      state.hasShield = false;
      state.streak = 0;
      state.shieldsUsed += 1;
      window.SoundEngine.playShieldBreak();
      triggerShieldBreakEffect();

      feedbackType = "fb-shield";
      feedbackIcon = "🛡️";
      feedbackTitle = isTimeout
        ? "Süre Doldu! Kalkan Seni Korudu"
        : "Güvenlik Kalkanı Kırıldı — Puan Korundu!";
      feedbackPointsText = `0 Puan Kaybı (-${GAME_CFG.wrongPenalty} ceza engellendi)`;
      deltaInfo = { text: "🛡️ 0", cls: "shielded" };
      outcome = "shielded";
    } else {
      state.streak = 0;
      state.score = Math.max(0, state.score - GAME_CFG.wrongPenalty);
      window.SoundEngine.playBreach();
      triggerBreachEffects();

      feedbackType = "fb-wrong";
      feedbackIcon = isTimeout ? "⏱️" : "🚨";
      feedbackTitle = isTimeout
        ? "Süre Doldu! Veri Sızıntısı!"
        : "Veri Sızıntısı / Güvenlik İhlali!";
      feedbackPointsText = `-${GAME_CFG.wrongPenalty} Güvenlik Puanı`;
      deltaInfo = { text: `-${GAME_CFG.wrongPenalty}`, cls: "negative" };
      outcome = isTimeout ? "timeout" : "wrong";
    }

    state.history.push({
      scenario,
      tier,
      outcome,
      correctOptionText: correctOption ? correctOption.text : ""
    });

    updateHud(deltaInfo);
    updateQuestionDots();

    showFeedbackBanner({
      type: feedbackType,
      icon: feedbackIcon,
      title: feedbackTitle,
      pointsText: feedbackPointsText,
      controlText: `${scenario.controlCode} – ${scenario.controlTitle}`,
      explanation: scenario.explanation
    });

    state.feedbackTimeoutId = setTimeout(() => {
      if (state.currentIndex + 1 < state.scenarios.length) {
        loadScenario(state.currentIndex + 1);
      } else {
        finishGame();
      }
    }, GAME_CFG.feedbackDurationMs);
  }

  function showFeedbackBanner({ type, icon, title, pointsText, controlText, explanation }) {
    dom.feedbackBanner.className = `feedback-banner ${type}`;
    dom.feedbackIcon.textContent = icon;
    dom.feedbackTitle.textContent = title;
    dom.feedbackPoints.textContent = pointsText;
    dom.feedbackControl.textContent = controlText;
    dom.feedbackExplanation.textContent = explanation;

    dom.feedbackTimerFill.style.transition = "none";
    dom.feedbackTimerFill.style.transform = "scaleX(1)";
    void dom.feedbackTimerFill.offsetWidth;
    dom.feedbackTimerFill.style.transition = `transform ${GAME_CFG.feedbackDurationMs}ms linear`;
    dom.feedbackTimerFill.style.transform = "scaleX(0)";
  }

  // ---------- Oyun Sonu & Skor Gönderimi ----------
  async function finishGame() {
    stopActiveTimers();

    const total = state.scenarios.length;
    const accuracy = Math.round((state.correctCount / total) * 100);
    const avgTime =
      state.reactionTimes.length > 0
        ? Number((state.reactionTimes.reduce((a, b) => a + b, 0) / state.reactionTimes.length).toFixed(1))
        : 0;

    const rank = getRankTier(state.score);

    dom.resultHeroCard.className = `result-card glass-card ${rank.cls}`;
    dom.resultTierBadge.textContent = rank.badge;
    dom.resultRankIcon.textContent = rank.icon;
    dom.resultRankTitle.textContent = rank.title;
    dom.resultPlayerMeta.textContent = `${state.playerName} • ${state.companyName}`;

    dom.resScore.textContent = formatNumber(state.score);
    dom.resAccuracy.textContent = `%${accuracy}`;
    dom.resCorrectRatio.textContent = `${state.correctCount} / ${total} Doğru`;
    dom.resAvgTime.textContent = `${avgTime.toFixed(1)} sn`;
    dom.resShieldsUsed.textContent = `${state.shieldsUsed} Kalkan Kullanıldı`;

    renderReviewList();
    showView("result");

    window.SoundEngine.playFinish(state.score >= 500);
    if (rank.celebrate) {
      launchConfetti();
    }

    dom.submitStatus.innerHTML = `<span class="spinner-dot"></span><span>Skor liderlik tablosuna gönderiliyor...</span>`;
    try {
      const res = await window.LeaderboardStore.submitScore({
        playerName: state.playerName,
        companyName: state.companyName,
        score: state.score,
        accuracy,
        correctCount: state.correctCount,
        totalQuestions: total,
        avgTime,
        rankTitle: rank.shortTitle,
        shieldsUsed: state.shieldsUsed
      });

      if (res.mode === "firebase") {
        dom.submitStatus.textContent = "✅ Skor canlı liderlik tablosuna kaydedildi (Firebase)!";
      } else {
        dom.submitStatus.textContent = "✅ Skor kaydedildi (Yerel Test Modu)";
      }
    } catch (_) {
      dom.submitStatus.textContent = "⚠️ Skor yerelde tutuldu.";
    }
  }

  function renderReviewList() {
    dom.resultReviewList.innerHTML = state.history
      .map((item) => {
        const s = item.scenario;
        const tier = item.tier;
        let rowCls = "rev-ok";
        let icon = "✅";
        if (item.outcome === "shielded") {
          rowCls = "rev-shield";
          icon = "🛡️";
        } else if (item.outcome !== "correct") {
          rowCls = "rev-bad";
          icon = item.outcome === "timeout" ? "⏱️" : "❌";
        }

        return `
          <div class="review-item ${rowCls}">
            <span class="review-status-icon">${icon}</span>
            <div class="review-body">
              <div class="review-code-row">
                <span class="review-code">${escapeHtml(s.controlCode)} – ${escapeHtml(s.controlTitle)}</span>
                <span class="difficulty-badge ${tier.cssClass}">${escapeHtml(tier.badgeText)}</span>
              </div>
              <p class="review-scenario-short"><strong>Doğru Aksiyon:</strong> ${escapeHtml(item.correctOptionText)}</p>
            </div>
          </div>
        `;
      })
      .join("");
  }

  // ---------- Canlı Sınıf Liderlik Tablosu (Projeksiyon Görünümü) ----------
  function mountLeaderboardView() {
    applyConnectionStatus(window.LeaderboardStore.getStatus());
    renderQrCode();

    if (!state.leaderboardUnsub) {
      state.leaderboardUnsub = window.LeaderboardStore.subscribe((entries) => {
        applyConnectionStatus(window.LeaderboardStore.getStatus());
        renderLeaderboard(entries);
      });
    }
  }

  function renderQrCode() {
    const joinUrl = getPlayerJoinUrl();
    dom.qrUrlDisplay.textContent = joinUrl;

    const isLocalHost =
      joinUrl.startsWith("file://") ||
      joinUrl.includes("localhost") ||
      joinUrl.includes("127.0.0.1");
    dom.qrLocalNote.classList.toggle("hidden", !isLocalHost);

    if (state.qrRenderedUrl === joinUrl) return;
    state.qrRenderedUrl = joinUrl;
    dom.qrCodeContainer.innerHTML = "";

    if (typeof window.QRCode === "function") {
      try {
        new window.QRCode(dom.qrCodeContainer, {
          text: joinUrl,
          width: 220,
          height: 220,
          colorDark: "#060d1f",
          colorLight: "#ffffff",
          correctLevel: window.QRCode.CorrectLevel.M
        });
        return;
      } catch (err) {
        console.warn("[ISO-27001] QRCode kütüphanesi hatası:", err);
      }
    }

    const img = document.createElement("img");
    img.alt = "Oyuna katılım QR kodu";
    img.width = 220;
    img.height = 220;
    img.src = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=6&data=${encodeURIComponent(joinUrl)}`;
    dom.qrCodeContainer.appendChild(img);
  }

  function renderLeaderboard(entries) {
    const count = entries.length;
    dom.lbTotalPlayers.textContent = formatNumber(count);

    const avgScore =
      count > 0 ? Math.round(entries.reduce((sum, e) => sum + (Number(e.score) || 0), 0) / count) : 0;
    dom.lbAvgScore.textContent = formatNumber(avgScore);

    renderPodium(entries);

    if (count === 0) {
      dom.lbEmptyState.classList.remove("hidden");
      dom.lbTableWrap.classList.add("hidden");
      dom.lbTableBody.innerHTML = "";
      state.knownLeaderboardIds.clear();
      state.hasRenderedLeaderboardOnce = true;
      return;
    }

    dom.lbEmptyState.classList.add("hidden");
    dom.lbTableWrap.classList.remove("hidden");

    const rowsHtml = entries
      .map((entry, idx) => {
        const rank = idx + 1;
        const isNew = state.hasRenderedLeaderboardOnce && entry.id && !state.knownLeaderboardIds.has(entry.id);
        let rankCls = "";
        let rankLabel = String(rank);
        if (rank === 1) {
          rankCls = "top-1";
          rankLabel = "🥇 1";
        } else if (rank === 2) {
          rankCls = "top-2";
          rankLabel = "🥈 2";
        } else if (rank === 3) {
          rankCls = "top-3";
          rankLabel = "🥉 3";
        }

        const avgTimeText = typeof entry.avgTime === "number" ? `${entry.avgTime.toFixed(1)} sn` : "-";
        const titleText = entry.rankTitle || getRankTier(entry.score).shortTitle;

        return `
          <tr class="${isNew ? "is-new-row" : ""}">
            <td class="rank-cell"><span class="rank-pill ${rankCls}">${rankLabel}</span></td>
            <td class="cell-company">${escapeHtml(entry.companyName)}</td>
            <td class="cell-player">${escapeHtml(entry.playerName)}</td>
            <td class="col-num cell-score">${formatNumber(entry.score)}</td>
            <td class="col-num cell-acc">%${Number(entry.accuracy) || 0}</td>
            <td class="col-hide-sm">
              <span class="cell-rank-tag">${escapeHtml(titleText)} • ${escapeHtml(avgTimeText)}</span>
            </td>
          </tr>
        `;
      })
      .join("");

    dom.lbTableBody.innerHTML = rowsHtml;

    entries.forEach((e) => {
      if (e.id) state.knownLeaderboardIds.add(e.id);
    });
    state.hasRenderedLeaderboardOnce = true;
  }

  function renderPodium(entries) {
    const slots = [
      { rank: 1, medal: "👑", entry: entries[0] },
      { rank: 2, medal: "🥈", entry: entries[1] },
      { rank: 3, medal: "🥉", entry: entries[2] }
    ];

    dom.podiumContainer.innerHTML = slots
      .map(({ rank, medal, entry }) => {
        if (!entry) {
          return `
            <div class="podium-card rank-${rank} podium-empty">
              <span class="podium-medal">${medal}</span>
              <span class="podium-player">${rank}. Sıra Bekleniyor</span>
            </div>
          `;
        }
        return `
          <div class="podium-card rank-${rank}">
            <span class="podium-medal">${medal}</span>
            <div class="podium-company" title="${escapeHtml(entry.companyName)}">${escapeHtml(entry.companyName)}</div>
            <div class="podium-player" title="${escapeHtml(entry.playerName)}">${escapeHtml(entry.playerName)}</div>
            <div class="podium-score">${formatNumber(entry.score)}</div>
            <span class="podium-acc">%${Number(entry.accuracy) || 0} Doğruluk</span>
          </div>
        `;
      })
      .join("");
  }

  // ---------- Host PIN Sıfırlama Modalı ----------
  function openPinModal() {
    dom.inputHostPin.value = "";
    dom.pinError.classList.add("hidden");
    dom.pinModal.classList.remove("hidden");
    setTimeout(() => dom.inputHostPin.focus(), 40);
  }

  function closePinModal() {
    dom.pinModal.classList.add("hidden");
  }

  async function handlePinSubmit(e) {
    e.preventDefault();
    const entered = dom.inputHostPin.value.trim();
    if (entered !== String(CFG.hostPin)) {
      dom.pinError.textContent = "Hatalı PIN kodu! Lütfen tekrar deneyin.";
      dom.pinError.classList.remove("hidden");
      window.SoundEngine.playBreach();
      return;
    }

    try {
      await window.LeaderboardStore.clearScores();
      window.SoundEngine.playClick();
      closePinModal();
    } catch (_) {
      dom.pinError.textContent = "Sıfırlama sırasında bir hata oluştu.";
      dom.pinError.classList.remove("hidden");
    }
  }

  // ---------- Konfeti Animasyonu ----------
  function launchConfetti() {
    const canvas = dom.confettiCanvas;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ["#22d3ee", "#34d399", "#fbbf24", "#fb7185", "#a78bfa", "#ffffff"];
    const particles = Array.from({ length: 90 }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 140,
      w: 6 + Math.random() * 6,
      h: 4 + Math.random() * 5,
      vx: (Math.random() - 0.5) * 4,
      vy: 2.5 + Math.random() * 4.5,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.2,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));

    const start = performance.now();
    function frame(now) {
      const elapsed = now - start;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.05;
        p.rot += p.vrot;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, 1 - elapsed / 2600);
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });

      if (elapsed < 2600) {
        requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }

    requestAnimationFrame(frame);
  }

  // ---------- Olay Dinleyicileri ----------
  function bindEvents() {
    dom.onboardingForm.addEventListener("submit", handleOnboardingSubmit);

    // Masaüstü klavye kısayolları (1-4 veya A-D ile seçenek seçimi)
    window.addEventListener("keydown", (e) => {
      if (state.activeView === "game" && state.isAnswering) {
        const key = e.key.toUpperCase();
        if (key === "1" || key === "A") handleAnswer(0);
        else if (key === "2" || key === "B") handleAnswer(1);
        else if (key === "3" || key === "C") handleAnswer(2);
        else if (key === "4" || key === "D") handleAnswer(3);
      } else if (e.key === "Escape" && !dom.pinModal.classList.contains("hidden")) {
        closePinModal();
      }
    });

    dom.btnSoundToggle.addEventListener("click", () => {
      window.SoundEngine.toggleMute();
      syncSoundIcon();
    });

    dom.btnNavLeaderboard.addEventListener("click", () => {
      window.SoundEngine.playClick();
      window.location.hash = "#leaderboard";
      showView("leaderboard");
    });

    dom.btnNavGame.addEventListener("click", () => {
      window.SoundEngine.playClick();
      window.location.hash = "#play";
      showView("onboarding");
    });

    dom.brandHomeLink.addEventListener("click", (e) => {
      e.preventDefault();
      window.SoundEngine.playClick();
      window.location.hash = "#play";
      showView("onboarding");
    });

    dom.btnResultLeaderboard.addEventListener("click", () => {
      window.SoundEngine.playClick();
      window.location.hash = "#leaderboard";
      showView("leaderboard");
    });

    dom.btnPlayAgain.addEventListener("click", () => {
      window.SoundEngine.playClick();
      startGame();
    });

    dom.btnCopyLink.addEventListener("click", async () => {
      const url = getPlayerJoinUrl();
      try {
        await navigator.clipboard.writeText(url);
        dom.btnCopyLink.textContent = "✅ Link Kopyalandı!";
        setTimeout(() => {
          dom.btnCopyLink.textContent = "📋 Katılım Linkini Kopyala";
        }, 1800);
      } catch (_) {
        window.prompt("Katılım linkini kopyalayın:", url);
      }
    });

    dom.btnSeedDemo.addEventListener("click", () => {
      window.SoundEngine.playClick();
      window.LeaderboardStore.seedDemoData();
    });

    dom.btnOpenReset.addEventListener("click", openPinModal);
    dom.btnClosePin.addEventListener("click", closePinModal);
    dom.btnCancelPin.addEventListener("click", closePinModal);
    dom.pinModal.addEventListener("click", (e) => {
      if (e.target === dom.pinModal) closePinModal();
    });
    dom.pinForm.addEventListener("submit", handlePinSubmit);

    window.addEventListener("hashchange", syncRouteFromLocation);
  }

  // ---------- Başlatma ----------
  function bootstrap() {
    syncSoundIcon();
    bindEvents();

    // Firebase / localStorage bağlantı rozetini canlı dinle
    window.LeaderboardStore.subscribeStatus(applyConnectionStatus);

    try {
      const savedPlayer = sessionStorage.getItem("iso_player_name");
      const savedCompany = sessionStorage.getItem("iso_company_name");
      if (savedPlayer) dom.inputPlayerName.value = savedPlayer;
      if (savedCompany) dom.inputCompanyName.value = savedCompany;
    } catch (_) {}

    syncRouteFromLocation();
  }

  bootstrap();
})();
