/**
 * ============================================================================
 *  ŞİRKETİ KURTAR! – ISO 27001 GÜVENLİK MÜFETTİŞİ
 *  Kahoot Tarzı Senkronize Sınıf Oyun Motoru + 3 Oyun Modu + 5 Görsel Mini Oyun
 *  - Web Crypto SHA-256 PIN & Cevap Doğrulama
 *  - Sıfır innerHTML (Sıkı XSS Koruması — Tüm dinamik metinler textContent)
 *  - Firebase Realtime Database /rooms/{roomCode} Anlık Senkronizasyon
 * ============================================================================
 */

(function () {
  const CFG = window.APP_CONFIG;
  const GAME_CFG = CFG.game;
  const TIERS = CFG.difficultyTiers;
  const SEC = window.SecurityUtils;
  const OPTION_LETTERS = ["A", "B", "C", "D"];
  const TIMER_CIRCUMFERENCE = 2 * Math.PI * 27;
  const HOST_ROOM_KEY = "iso27001_kahoot_host_room_v2";
  const HOST_AUTH_KEY = "iso27001_kahoot_host_auth_v2";
  const THEME_STORAGE_KEY = "iso27001_theme";

  const MODE_META = {
    quiz: { badge: "Sadece Sorular", short: "Sorular" },
    games: { badge: "Sadece Mini Oyunlar", short: "Mini Oyunlar" },
    hybrid: { badge: "Hibrit Mod", short: "Hibrit Mod" }
  };

  const SCENARIO_BY_ID = new Map((window.GAME_SCENARIOS || []).map((s) => [s.id, s]));
  const MINIGAME_BY_ID = new Map((window.MINI_GAMES || []).map((m) => [m.id, m]));

  // ---------- DOM Referansları ----------
  const views = {
    onboarding: document.getElementById("view-onboarding"),
    waiting: document.getElementById("view-waiting"),
    game: document.getElementById("view-game"),
    result: document.getElementById("view-result"),
    leaderboard: document.getElementById("view-leaderboard")
  };

  const dom = {
    brandHomeLink: document.getElementById("brand-home-link"),
    topbarConnPill: document.getElementById("topbar-conn-pill"),
    topbarConnText: document.getElementById("topbar-conn-text"),
    btnThemeToggle: document.getElementById("btn-theme-toggle"),
    themeIcon: document.getElementById("theme-icon"),
    btnSoundToggle: document.getElementById("btn-sound-toggle"),
    soundIcon: document.getElementById("sound-icon"),
    btnNavLeaderboard: document.getElementById("btn-nav-leaderboard"),
    btnNavGame: document.getElementById("btn-nav-game"),
    breachOverlay: document.getElementById("breach-overlay"),
    confettiCanvas: document.getElementById("confetti-canvas"),

    // Onboarding
    onboardingRoomBanner: document.getElementById("onboarding-room-banner"),
    onboardingForm: document.getElementById("onboarding-form"),
    inputRoomCode: document.getElementById("input-room-code"),
    inputPlayerName: document.getElementById("input-player-name"),
    inputCompanyName: document.getElementById("input-company-name"),
    companyPicker: document.getElementById("company-picker"),
    avatarPicker: document.getElementById("avatar-picker"),
    formError: document.getElementById("form-error"),
    btnStartGame: document.getElementById("btn-start-game"),

    // Waiting Room
    waitingRoomCode: document.getElementById("waiting-room-code"),
    waitingAvatarSlot: document.getElementById("waiting-avatar-slot"),
    waitingPlayerIdentity: document.getElementById("waiting-player-identity"),
    waitingCompanySlot: document.getElementById("waiting-company-slot"),
    waitingJoinedCount: document.getElementById("waiting-joined-count"),
    waitingModeText: document.getElementById("waiting-mode-text"),
    waitingTotalRounds: document.getElementById("waiting-total-rounds"),

    // Player Gameplay HUD
    hudCompanyName: document.getElementById("hud-company-name"),
    hudStatusBadge: document.getElementById("hud-status-badge"),
    hudScore: document.getElementById("hud-score"),
    scoreDelta: document.getElementById("score-delta"),
    securityBarWrap: document.getElementById("security-bar-wrap"),
    securityBarFill: document.getElementById("security-bar-fill"),
    streakPips: document.querySelectorAll(".streak-pips .pip"),
    shieldBadge: document.getElementById("shield-badge"),
    shieldText: document.getElementById("shield-text"),
    timerWidget: document.getElementById("timer-widget"),
    timerRing: document.getElementById("timer-ring"),
    timerBarFill: document.getElementById("timer-bar-fill"),
    timerSeconds: document.getElementById("timer-seconds"),
    questionCounter: document.getElementById("question-counter"),
    questionDots: document.getElementById("question-dots"),
    scenarioCard: document.getElementById("scenario-card"),
    scenarioIcon: document.getElementById("scenario-icon"),
    scenarioDept: document.getElementById("scenario-dept"),
    difficultyBadge: document.getElementById("difficulty-badge"),
    scenarioText: document.getElementById("scenario-text"),
    mgHeaderBar: document.getElementById("mg-header-bar"),
    mgHeaderTitle: document.getElementById("mg-header-title"),
    mgHeaderTimer: document.getElementById("mg-header-timer"),
    mgHeaderGoal: document.getElementById("mg-header-goal"),
    playerLockedBar: document.getElementById("player-locked-bar"),
    playerRevealCard: document.getElementById("player-reveal-card"),
    revealIcon: document.getElementById("reveal-icon"),
    revealTitle: document.getElementById("reveal-title"),
    revealPoints: document.getElementById("reveal-points"),
    revealShieldPill: document.getElementById("reveal-shield-pill"),
    revealStatCorrect: document.getElementById("reveal-stat-correct"),
    revealStatWrong: document.getElementById("reveal-stat-wrong"),
    revealStatSpeed: document.getElementById("reveal-stat-speed"),
    revealControl: document.getElementById("reveal-control"),
    revealExplanation: document.getElementById("reveal-explanation"),
    optionsGrid: document.getElementById("options-grid"),
    minigameStage: document.getElementById("minigame-stage"),

    // Player End Screen
    resultHeroCard: document.getElementById("result-hero-card"),
    resultTierBadge: document.getElementById("result-tier-badge"),
    resultRankIcon: document.getElementById("result-rank-icon"),
    resultRankTitle: document.getElementById("result-rank-title"),
    resultPlayerMeta: document.getElementById("result-player-meta"),
    resultRoomNotice: document.getElementById("result-room-notice"),
    resScore: document.getElementById("res-score"),
    resAccuracy: document.getElementById("res-accuracy"),
    resCorrectRatio: document.getElementById("res-correct-ratio"),
    resAvgTime: document.getElementById("res-avg-time"),
    resShieldsUsed: document.getElementById("res-shields-used"),
    btnResultLeaderboard: document.getElementById("btn-result-leaderboard"),
    btnJoinAnotherRoom: document.getElementById("btn-join-another-room"),

    // Admin Projector Dashboard
    lbConnectionBadge: document.getElementById("lb-connection-badge"),
    lbConnectionText: document.getElementById("lb-connection-text"),
    adminAuthBadge: document.getElementById("admin-auth-badge"),
    btnUnlockAdmin: document.getElementById("btn-unlock-admin"),
    adminUnlockedControls: document.getElementById("admin-unlocked-controls"),
    btnCreateRoom: document.getElementById("btn-create-room"),
    btnEmptyCreateRoom: document.getElementById("btn-empty-create-room"),
    adminConnectForm: document.getElementById("admin-connect-form"),
    inputAdminRoomCode: document.getElementById("input-admin-room-code"),
    btnLockAdmin: document.getElementById("btn-lock-admin"),
    adminNoRoom: document.getElementById("admin-no-room"),
    adminActiveWorkspace: document.getElementById("admin-active-workspace"),
    adminRoomCode: document.getElementById("admin-room-code"),
    adminRoomModePill: document.getElementById("admin-room-mode-pill"),
    adminRoomStatusPill: document.getElementById("admin-room-status-pill"),
    lbJoinedCount: document.getElementById("lb-joined-count"),
    lbAnsweredCount: document.getElementById("lb-answered-count"),
    adminRoomActions: document.getElementById("admin-room-actions"),
    btnStartRoom: document.getElementById("btn-start-room"),
    btnRevealAnswer: document.getElementById("btn-reveal-answer"),
    btnNextQuestion: document.getElementById("btn-next-question"),
    btnFinishRoom: document.getElementById("btn-finish-room"),
    btnSeedDemo: document.getElementById("btn-seed-demo"),
    adminLobbyStage: document.getElementById("admin-lobby-stage"),
    qrRoomCodeInline: document.getElementById("qr-room-code-inline"),
    qrCodeContainer: document.getElementById("qr-code-container"),
    qrUrlDisplay: document.getElementById("qr-url-display"),
    btnCopyLink: document.getElementById("btn-copy-link"),
    copyLinkLabel: document.getElementById("copy-link-label"),
    btnOpenLocalStudent: document.getElementById("btn-open-local-student"),
    qrLocalNote: document.getElementById("qr-local-note"),
    lobbyEmptyState: document.getElementById("lobby-empty-state"),
    lobbyPlayersGrid: document.getElementById("lobby-players-grid"),
    adminPlayingStage: document.getElementById("admin-playing-stage"),
    adminQCounter: document.getElementById("admin-q-counter"),
    adminQDept: document.getElementById("admin-q-dept"),
    adminQDiff: document.getElementById("admin-q-diff"),
    adminQTimer: document.getElementById("admin-q-timer"),
    adminQTimerBar: document.getElementById("admin-q-timer-bar"),
    adminQAnsweredRatio: document.getElementById("admin-q-answered-ratio"),
    adminQScenario: document.getElementById("admin-q-scenario"),
    adminQStatusNote: document.getElementById("admin-q-status-note"),
    adminRevealGrid: document.getElementById("admin-reveal-grid"),
    adminCorrectAnswerText: document.getElementById("admin-correct-answer-text"),
    adminRevealControl: document.getElementById("admin-reveal-control"),
    adminRevealExplanation: document.getElementById("admin-reveal-explanation"),
    adminTop5List: document.getElementById("admin-top5-list"),
    resultsPanel: document.getElementById("results-panel"),
    podiumContainer: document.getElementById("podium-container"),
    resultsCountTag: document.getElementById("results-count-tag"),
    lbEmptyResults: document.getElementById("lb-empty-results"),
    lbTableWrap: document.getElementById("lb-table-wrap"),
    lbTableBody: document.getElementById("lb-table-body"),

    // Modals (PIN & Game Mode Selector)
    pinModal: document.getElementById("pin-modal"),
    pinForm: document.getElementById("pin-form"),
    inputHostPin: document.getElementById("input-host-pin"),
    pinError: document.getElementById("pin-error"),
    btnClosePin: document.getElementById("btn-close-pin"),
    btnCancelPin: document.getElementById("btn-cancel-pin"),
    modeModal: document.getElementById("mode-modal"),
    btnCloseMode: document.getElementById("btn-close-mode"),
    modeChoiceCards: document.querySelectorAll(".mode-choice-card")
  };

  // ---------- Uygulama Durumu ----------
  const state = {
    activeView: "onboarding",

    // Oyuncu Durumu
    roomCode: "",
    playerId: "",
    playerName: "",
    companyName: "Teknoloji",
    selectedCompany: "teknoloji",
    selectedCompanyLabel: "Teknoloji",
    selectedAvatar: "avatar-sentinel",
    playerRoomData: null,
    playerRoomUnsub: null,
    renderedQuestionKey: "",
    renderedOptions: [],
    activeMiniGameHandle: null,
    localSelectedText: null,
    localMiniGameDone: false,
    isSubmittingAnswer: false,
    revealedEffectKey: "",
    finishedEffectPlayed: false,
    lastTickSecond: null,

    // Yönetici / Projeksiyon Durumu
    isAdminUnlocked: sessionStorage.getItem(HOST_AUTH_KEY) === "true",
    pendingAdminAction: null,
    adminRoomCode: "",
    adminRoomData: null,
    adminRoomUnsub: null,
    adminAutoRevealKey: "",
    adminRevealRenderedKey: "",
    adminPrevStatus: null,
    qrRenderedUrl: "",

    syncTimerRafId: null
  };

  // ---------- Yardımcı Fonksiyonlar ----------
  function createEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined && text !== null) el.textContent = String(text);
    return el;
  }

  function clearChildren(node) {
    while (node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  function makeIcon(name, size = 16, cls = "") {
    if (window.IconSystem && typeof window.IconSystem.createIcon === "function") {
      return window.IconSystem.createIcon(name, size, cls);
    }
    return createEl("span", cls);
  }

  function setSlotIcon(slotEl, name, size = 16, cls = "") {
    if (window.IconSystem && typeof window.IconSystem.setIconSlot === "function") {
      window.IconSystem.setIconSlot(slotEl, name, size, cls);
    }
  }

  function setBadgeWithIcon(container, iconName, text, size = 14) {
    if (!container) return;
    clearChildren(container);
    container.appendChild(makeIcon(iconName, size));
    container.appendChild(createEl("span", "", text));
  }

  function getCompanyPreset(player) {
    const presets = (window.IconSystem && window.IconSystem.COMPANY_PRESETS) || {};
    const key = player && player.company ? String(player.company).toLowerCase() : "";
    if (key && presets[key]) return presets[key];
    const rawName = (player && player.companyName ? String(player.companyName) : "").toLowerCase();
    if (rawName.includes("finans") || rawName.includes("bank")) return presets.finans || { id: "finans", label: "Finans", icon: "landmark" };
    if (rawName.includes("ticaret") || rawName.includes("pazar")) return presets.eticaret || { id: "eticaret", label: "E-Ticaret", icon: "shopping-bag" };
    if (rawName.includes("sağlık") || rawName.includes("saglik") || rawName.includes("med")) return presets.saglik || { id: "saglik", label: "Sağlık", icon: "heart-pulse" };
    return presets.teknoloji || { id: "teknoloji", label: "Teknoloji", icon: "cpu" };
  }

  function getAvatarPreset(player) {
    const presets = (window.IconSystem && window.IconSystem.AVATAR_PRESETS) || {};
    const key = player && player.avatar ? String(player.avatar).toLowerCase() : "";
    if (key && presets[key]) return presets[key];
    return presets["avatar-sentinel"] || { id: "avatar-sentinel", label: "Kalkan", icon: "avatar-sentinel" };
  }

  function createAvatarMini(player, size = 15) {
    const av = getAvatarPreset(player);
    const wrap = createEl("span", "player-avatar-mini");
    wrap.title = `Müfettiş: ${av.label}`;
    wrap.appendChild(makeIcon(av.icon, size));
    return wrap;
  }

  function createCompanyMini(player, size = 13) {
    const co = getCompanyPreset(player);
    const wrap = createEl("span", "player-company-mini");
    wrap.title = `Sektör: ${co.label}`;
    wrap.appendChild(makeIcon(co.icon, size));
    return wrap;
  }

  function applyTheme(mode, persist = false) {
    const isLight = mode === "light";
    if (isLight) {
      document.documentElement.setAttribute("data-theme", "light");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", isLight ? "#F8FAFC" : "#0B1120");
    }
    if (dom.themeIcon) {
      setSlotIcon(dom.themeIcon, isLight ? "moon" : "sun", 18);
    }
    if (dom.btnThemeToggle) {
      dom.btnThemeToggle.setAttribute("aria-pressed", String(isLight));
      dom.btnThemeToggle.title = isLight ? "Karanlık temaya geç" : "Aydınlık temaya geç";
    }
    if (persist) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, isLight ? "light" : "dark");
      } catch (_) {}
    }
  }

  function initTheme() {
    let saved = "dark";
    try {
      if (localStorage.getItem(THEME_STORAGE_KEY) === "light") saved = "light";
    } catch (_) {}
    applyTheme(saved, false);
  }

  function toggleTheme() {
    const isCurrentlyLight = document.documentElement.getAttribute("data-theme") === "light";
    applyTheme(isCurrentlyLight ? "dark" : "light", true);
  }

  function selectCompanyTile(companyKey, labelText) {
    const presets = (window.IconSystem && window.IconSystem.COMPANY_PRESETS) || {};
    const preset = presets[companyKey] || presets.teknoloji || { id: "teknoloji", label: "Teknoloji" };
    state.selectedCompany = preset.id;
    state.selectedCompanyLabel = labelText || preset.label;
    if (dom.companyPicker) {
      dom.companyPicker.querySelectorAll(".picker-tile").forEach((btn) => {
        const active = btn.getAttribute("data-company") === state.selectedCompany;
        btn.classList.toggle("is-selected", active);
        btn.setAttribute("aria-checked", String(active));
      });
    }
  }

  function selectAvatarTile(avatarKey) {
    const presets = (window.IconSystem && window.IconSystem.AVATAR_PRESETS) || {};
    const preset = presets[avatarKey] || presets["avatar-sentinel"] || { id: "avatar-sentinel" };
    state.selectedAvatar = preset.id;
    if (dom.avatarPicker) {
      dom.avatarPicker.querySelectorAll(".picker-tile").forEach((btn) => {
        const active = btn.getAttribute("data-avatar") === state.selectedAvatar;
        btn.classList.toggle("is-selected", active);
        btn.setAttribute("aria-checked", String(active));
      });
    }
  }

  function seededShuffle(items, seedStr) {
    let seed = 2166136261 >>> 0;
    for (let i = 0; i < seedStr.length; i++) {
      seed ^= seedStr.charCodeAt(i);
      seed = Math.imul(seed, 16777619) >>> 0;
    }
    function nextRand() {
      seed = (seed + 0x6d2b79f5) >>> 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(nextRand() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function getModeInfo(mode) {
    return MODE_META[mode] || MODE_META.quiz;
  }

  function getRoundAt(room, index) {
    if (!room || index < 0) return null;
    const order = Array.isArray(room.questionOrder) && room.questionOrder.length > 0
      ? room.questionOrder
      : window.GAME_SCENARIOS.map((s) => s.id);
    const id = order[index];
    if (!id) return null;
    if (MINIGAME_BY_ID.has(id)) {
      return { type: "minigame", data: MINIGAME_BY_ID.get(id) };
    }
    if (SCENARIO_BY_ID.has(id)) {
      return { type: "quiz", data: SCENARIO_BY_ID.get(id) };
    }
    return null;
  }

  function getTotalRounds(room) {
    if (room && Array.isArray(room.questionOrder) && room.questionOrder.length > 0) {
      return room.questionOrder.length;
    }
    return window.GAME_SCENARIOS.length;
  }

  function getTierForScenario(scenario) {
    return (scenario && TIERS[scenario.difficulty]) || TIERS.easy;
  }

  function getRoundDurationSec(round) {
    if (!round) return 45;
    if (round.type === "minigame") return Number(round.data.durationSec) || 45;
    return getTierForScenario(round.data).durationSec;
  }

  function getMaxProgressScore(room) {
    const mode = room && room.mode ? room.mode : "quiz";
    if (mode === "games") return 1800;
    if (mode === "hybrid") return 4200;
    return GAME_CFG.maxProgressScore || 3000;
  }

  function formatNumber(n) {
    return new Intl.NumberFormat("tr-TR").format(Math.round(n));
  }

  function getRemainingQuestionMs(room) {
    if (!room || room.status !== "playing" || room.questionState !== "answering") return 0;
    const durMs = (Number(room.questionDurationSec) || 45) * 1000;
    if (!room.questionStartedAt) return durMs;
    const elapsed = Math.max(0, Date.now() - Number(room.questionStartedAt));
    return Math.max(0, durMs - elapsed);
  }

  function getSecurityStatus(score) {
    if (score >= 2000) return { label: "Kale Gibi", cls: "status-fortress", barCls: "" };
    if (score >= 1200) return { label: "Güçlü", cls: "status-strong", barCls: "" };
    if (score >= 500) return { label: "Dengeli", cls: "status-balanced", barCls: "" };
    if (score >= 250) return { label: "Risk Altında", cls: "status-risk", barCls: "bar-warn" };
    return { label: "Kritik İhlal!", cls: "status-critical", barCls: "bar-danger" };
  }

  function getRankTier(score, totalRounds = 12) {
    const cisoCut = totalRounds <= 6 ? 1350 : totalRounds > 13 ? 2800 : 2000;
    const expertCut = totalRounds <= 6 ? 950 : totalRounds > 13 ? 1600 : 1200;

    if (score >= cisoCut) {
      return {
        title: "Siber Güvenlik Patronu (CISO)",
        shortTitle: "CISO Patronu",
        imgSrc: "assets/trophy-podium.png",
        iconName: "trophy",
        badge: "ÜST DÜZEY KORUMA",
        cls: "tier-ciso",
        celebrate: true
      };
    }
    if (score >= expertCut) {
      return {
        title: "Güvenlik Uzmanı",
        shortTitle: "Güvenlik Uzmanı",
        imgSrc: "assets/hero-emblem.png",
        iconName: "shield-check",
        badge: "GÜÇLÜ DENETİM",
        cls: "tier-expert",
        celebrate: true
      };
    }
    if (score >= 500) {
      return {
        title: "Stajyer Denetçi",
        shortTitle: "Stajyer Denetçi",
        imgSrc: null,
        iconName: "search",
        badge: "GELİŞTİRİLMELİ",
        cls: "tier-intern",
        celebrate: false
      };
    }
    return {
      title: "Şirket Hacklendi!",
      shortTitle: "Şirket Hacklendi!",
      imgSrc: null,
      iconName: "alert-octagon",
      badge: "AĞIR VERİ SIZINTISI",
      cls: "tier-hacked",
      celebrate: false
    };
  }

  function isLocalEnvironment() {
    const proto = window.location.protocol;
    const host = window.location.hostname;
    return proto === "file:" || host === "localhost" || host === "127.0.0.1";
  }

  function getQrJoinUrl(roomCode) {
    let base = CFG.publicBaseUrl || "https://suheyp-dot.github.io/iso-game/";
    if (!isLocalEnvironment()) {
      try {
        const u = new URL(window.location.href);
        u.hash = "";
        u.search = "";
        u.pathname = u.pathname
          .replace(/\/leaderboard\/index\.html$/i, "/")
          .replace(/\/leaderboard\/?$/i, "/");
        base = u.toString();
      } catch (_) {}
    }
    if (!base.endsWith("/")) base += "/";
    return `${base}?room=${encodeURIComponent(roomCode)}`;
  }

  function getLocalTestStudentUrl(roomCode) {
    try {
      const u = new URL(window.location.href);
      u.hash = "";
      u.search = `?room=${encodeURIComponent(roomCode)}`;
      u.pathname = u.pathname
        .replace(/\/leaderboard\/index\.html$/i, "/index.html")
        .replace(/\/leaderboard\/?$/i, "/index.html");
      return u.toString();
    } catch (_) {
      return `?room=${encodeURIComponent(roomCode)}`;
    }
  }

  // ---------- Bağlantı Rozeti ----------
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
      if (state.isAdminUnlocked && state.adminRoomCode) {
        dom.btnSeedDemo.classList.remove("hidden");
      }
    }
  }

  // ---------- Görünüm Yönetimi ----------
  function cleanupActiveMiniGame() {
    if (state.activeMiniGameHandle) {
      if (typeof state.activeMiniGameHandle.destroy === "function") {
        state.activeMiniGameHandle.destroy();
      } else if (typeof state.activeMiniGameHandle.lock === "function") {
        state.activeMiniGameHandle.lock();
      }
      state.activeMiniGameHandle = null;
    }
  }

  function showView(viewName) {
    if (viewName !== "game") {
      cleanupActiveMiniGame();
    }
    state.activeView = viewName;
    Object.keys(views).forEach((key) => {
      views[key].classList.toggle("hidden", key !== viewName);
    });

    const isLeaderboard = viewName === "leaderboard";
    dom.btnNavLeaderboard.classList.toggle("hidden", isLeaderboard);
    dom.btnNavGame.classList.toggle("hidden", !isLeaderboard);

    if (isLeaderboard) {
      mountAdminView();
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

  function syncSoundIcon() {
    const muted = window.SoundEngine.isMuted();
    setSlotIcon(dom.soundIcon, muted ? "volume-x" : "volume-2", 18);
    dom.btnSoundToggle.setAttribute("aria-pressed", String(muted));
  }

  // ---------- Ortak Senkronize Soru Sayacı Döngüsü ----------
  function ensureSyncTimerLoop() {
    if (state.syncTimerRafId) return;
    const tick = () => {
      updatePlayerSyncTimer();
      updateAdminSyncTimer();
      state.syncTimerRafId = requestAnimationFrame(tick);
    };
    state.syncTimerRafId = requestAnimationFrame(tick);
  }

  function updatePlayerSyncTimer() {
    const room = state.playerRoomData;
    if (state.activeView !== "game" || !room || room.status !== "playing") return;

    const durSec = Number(room.questionDurationSec) || 45;
    const durMs = durSec * 1000;

    if (room.questionState !== "answering") {
      dom.timerRing.style.strokeDashoffset = String(TIMER_CIRCUMFERENCE);
      dom.timerBarFill.style.transform = "scaleX(0)";
      dom.timerSeconds.textContent = "0";
      dom.timerWidget.classList.remove("warn", "danger");
      dom.timerBarFill.classList.remove("warn", "danger");
      if (dom.mgHeaderTimer) {
        dom.mgHeaderTimer.textContent = "0 sn";
        dom.mgHeaderTimer.classList.remove("warn", "danger");
      }
      return;
    }

    const remMs = getRemainingQuestionMs(room);
    const ratio = durMs > 0 ? remMs / durMs : 0;
    const secLeft = Math.ceil(remMs / 1000);

    dom.timerRing.style.strokeDasharray = String(TIMER_CIRCUMFERENCE);
    dom.timerRing.style.strokeDashoffset = String(TIMER_CIRCUMFERENCE * (1 - ratio));
    dom.timerBarFill.style.transform = `scaleX(${Math.max(0, Math.min(1, ratio))})`;
    dom.timerSeconds.textContent = String(secLeft);
    if (dom.mgHeaderTimer) {
      dom.mgHeaderTimer.textContent = `${secLeft} sn`;
    }

    const hasAnswered = Boolean(state.localSelectedText || state.localMiniGameDone);
    if (secLeft <= 10 && secLeft > 0) {
      dom.timerWidget.classList.add("danger");
      dom.timerWidget.classList.remove("warn");
      dom.timerBarFill.classList.add("danger");
      dom.timerBarFill.classList.remove("warn");
      if (dom.mgHeaderTimer) {
        dom.mgHeaderTimer.classList.add("danger");
        dom.mgHeaderTimer.classList.remove("warn");
      }
      if (secLeft <= 3 && !hasAnswered && state.lastTickSecond !== secLeft) {
        state.lastTickSecond = secLeft;
        window.SoundEngine.playTick(true);
      }
    } else if (secLeft <= 20 && secLeft > 10) {
      dom.timerWidget.classList.add("warn");
      dom.timerWidget.classList.remove("danger");
      dom.timerBarFill.classList.add("warn");
      dom.timerBarFill.classList.remove("danger");
      if (dom.mgHeaderTimer) {
        dom.mgHeaderTimer.classList.add("warn");
        dom.mgHeaderTimer.classList.remove("danger");
      }
    } else {
      dom.timerWidget.classList.remove("warn", "danger");
      dom.timerBarFill.classList.remove("warn", "danger");
      if (dom.mgHeaderTimer) {
        dom.mgHeaderTimer.classList.remove("warn", "danger");
      }
    }
  }

  function updateAdminSyncTimer() {
    const room = state.adminRoomData;
    if (state.activeView !== "leaderboard" || !room || room.status !== "playing") return;

    const durSec = Number(room.questionDurationSec) || 45;
    const durMs = durSec * 1000;

    if (room.questionState !== "answering") {
      dom.adminQTimer.textContent = "0 sn";
      dom.adminQTimerBar.style.width = "0%";
      dom.adminQTimer.classList.remove("warn", "danger");
      dom.adminQTimerBar.classList.remove("warn", "danger");
      return;
    }

    const remMs = getRemainingQuestionMs(room);
    const secLeft = Math.ceil(remMs / 1000);
    const pct = durMs > 0 ? Math.max(0, Math.min(100, (remMs / durMs) * 100)) : 0;

    dom.adminQTimer.textContent = `${secLeft} sn`;
    dom.adminQTimerBar.style.width = `${pct}%`;

    const isWarn = secLeft <= 20 && secLeft > 10;
    const isDanger = secLeft <= 10;
    dom.adminQTimer.classList.toggle("warn", isWarn);
    dom.adminQTimer.classList.toggle("danger", isDanger);
    dom.adminQTimerBar.classList.toggle("warn", isWarn);
    dom.adminQTimerBar.classList.toggle("danger", isDanger);

    const revealKey = `${room.roomCode}:${room.currentQuestion}`;
    if (remMs <= 0 && state.isAdminUnlocked && state.adminAutoRevealKey !== revealKey) {
      state.adminAutoRevealKey = revealKey;
      window.RoomStore.revealQuestion(room.roomCode).catch(() => {});
    }
  }

  // ============================================================================
  //  OYUNCU AKIŞI: LOBİ KATILIMI, SORULAR, MİNİ OYUNLAR & REVEAL
  // ============================================================================
  function showOnboardingBanner(type, text) {
    if (!text) {
      dom.onboardingRoomBanner.classList.add("hidden");
      return;
    }
    dom.onboardingRoomBanner.className = `room-status-banner ${type}`;
    dom.onboardingRoomBanner.textContent = text;
  }

  async function inspectRoomOnLoad(rawCode) {
    const code = SEC.sanitizeRoomCode(rawCode);
    if (!code) return;

    dom.inputRoomCode.value = code;
    showOnboardingBanner("banner-info", `${code} odası kontrol ediliyor...`);

    const savedSession = window.RoomStore.getRoomSession(code);
    const room = await window.RoomStore.getRoom(code);

    if (!room) {
      showOnboardingBanner("banner-locked", `${code} oda kodu bulunamadı.`);
      return;
    }

    const existingPlayer = savedSession && room.players ? room.players[savedSession.playerId] : null;
    if (savedSession && existingPlayer) {
      state.roomCode = code;
      state.playerId = savedSession.playerId;
      state.playerName = existingPlayer.playerName;
      state.companyName = existingPlayer.companyName || "Teknoloji";
      state.selectedCompany = existingPlayer.company || getCompanyPreset(existingPlayer).id;
      state.selectedCompanyLabel = state.companyName;
      state.selectedAvatar = existingPlayer.avatar || getAvatarPreset(existingPlayer).id;
      state.renderedQuestionKey = "";
      state.finishedEffectPlayed = false;
      subscribePlayerToRoom(code);
      return;
    }

    if (room.status === "lobby") {
      const count = window.RoomUtils.extractPlayersArray(room).length;
      const modeLabel = getModeInfo(room.mode).short;
      showOnboardingBanner(
        "banner-open",
        `Oda Açık: ${code} • ${modeLabel} (${count} kişi lobide) — Bilgilerini girip katıl.`
      );
    } else {
      showOnboardingBanner("banner-locked", "Bu oda kilitli veya oyun zaten başladı.");
    }
  }

  async function handleOnboardingSubmit(e) {
    e.preventDefault();

    const code = SEC.sanitizeRoomCode(dom.inputRoomCode.value);
    const cleanPlayer = SEC.sanitizeDisplayName(dom.inputPlayerName.value, 25);
    const cleanCompany = SEC.sanitizeDisplayName(
      dom.inputCompanyName ? dom.inputCompanyName.value : "",
      25
    );

    dom.inputRoomCode.value = code;
    dom.inputPlayerName.value = cleanPlayer;
    if (dom.inputCompanyName) dom.inputCompanyName.value = cleanCompany;

    if (code.length < 4) {
      dom.formError.textContent = "Lütfen geçerli bir Oda Kodu girin (Örn: ISO-482).";
      dom.formError.classList.remove("hidden");
      dom.inputRoomCode.focus();
      return;
    }
    if (cleanPlayer.length < 2) {
      dom.formError.textContent = "Ad Soyad en az 2 karakter olmalıdır (yalnızca harf, rakam ve boşluk).";
      dom.formError.classList.remove("hidden");
      dom.inputPlayerName.focus();
      return;
    }
    if (cleanCompany.length < 2) {
      dom.formError.textContent = "Şirket Adı en az 2 karakter olmalıdır (yalnızca harf, rakam ve boşluk).";
      dom.formError.classList.remove("hidden");
      if (dom.inputCompanyName) dom.inputCompanyName.focus();
      return;
    }

    dom.formError.classList.add("hidden");
    dom.btnStartGame.disabled = true;

    try {
      const savedSession = window.RoomStore.getRoomSession(code);
      const res = await window.RoomStore.joinRoom(code, {
        playerId: savedSession ? savedSession.playerId : null,
        playerName: cleanPlayer,
        companyName: cleanCompany,
        company: state.selectedCompany,
        avatar: state.selectedAvatar
      });

      if (!res.ok) {
        const msg = res.message || "Bu oda kilitli veya oyun zaten başladı.";
        dom.formError.textContent = msg;
        dom.formError.classList.remove("hidden");
        showOnboardingBanner("banner-locked", msg);
        window.SoundEngine.playBreach();
        return;
      }

      state.roomCode = code;
      state.playerId = res.player.playerId;
      state.playerName = res.player.playerName;
      state.companyName = res.player.companyName;
      state.selectedCompany = res.player.company || state.selectedCompany;
      state.selectedAvatar = res.player.avatar || state.selectedAvatar;
      state.renderedQuestionKey = "";
      state.revealedEffectKey = "";
      state.finishedEffectPlayed = false;

      window.RoomStore.saveRoomSession(code, {
        playerId: state.playerId,
        playerName: state.playerName,
        companyName: state.companyName,
        company: state.selectedCompany,
        avatar: state.selectedAvatar
      });

      try {
        sessionStorage.setItem("iso_player_name", state.playerName);
        sessionStorage.setItem("iso_company_name", state.companyName);
        sessionStorage.setItem("iso_company_key", state.selectedCompany);
        sessionStorage.setItem("iso_avatar_key", state.selectedAvatar);
      } catch (_) {}

      window.SoundEngine.playClick();
      subscribePlayerToRoom(code);
    } catch (err) {
      console.error("[ISO-27001] Odaya katılma hatası:", err);
      dom.formError.textContent = "Odaya bağlanırken bir hata oluştu.";
      dom.formError.classList.remove("hidden");
    } finally {
      dom.btnStartGame.disabled = false;
    }
  }

  function detachPlayerRoomSubscription() {
    cleanupActiveMiniGame();
    if (state.playerRoomUnsub) {
      state.playerRoomUnsub();
      state.playerRoomUnsub = null;
    }
  }

  function subscribePlayerToRoom(roomCode) {
    detachPlayerRoomSubscription();
    ensureSyncTimerLoop();

    state.playerRoomUnsub = window.RoomStore.subscribeRoom(roomCode, (room) => {
      if (!room) return;
      state.playerRoomData = room;
      handlePlayerRoomSnapshot(room);
    });
  }

  async function handlePlayerRoomSnapshot(room) {
    const players = window.RoomUtils.extractPlayersArray(room);
    const selfRecord = room.players && room.players[state.playerId] ? room.players[state.playerId] : null;
    if (!selfRecord) return;

    // 1. LOBİ AŞAMASI
    if (room.status === "lobby") {
      dom.waitingRoomCode.textContent = room.roomCode;
      if (dom.waitingAvatarSlot) {
        setSlotIcon(dom.waitingAvatarSlot, getAvatarPreset(selfRecord).icon, 16);
      }
      if (dom.waitingCompanySlot) {
        setSlotIcon(dom.waitingCompanySlot, getCompanyPreset(selfRecord).icon, 14);
      }
      dom.waitingPlayerIdentity.textContent = `${selfRecord.playerName} • ${selfRecord.companyName}`;
      dom.waitingJoinedCount.textContent = formatNumber(players.length);
      dom.waitingModeText.textContent = getModeInfo(room.mode).short;
      dom.waitingTotalRounds.textContent = String(getTotalRounds(room));
      if (state.activeView !== "waiting") {
        showView("waiting");
      }
      return;
    }

    // 2. OYUN BİTTİ AŞAMASI
    if (room.status === "finished") {
      renderPlayerFinalScreen(room, selfRecord);
      return;
    }

    // 3. AKTİF AŞAMA (Quiz veya Mini Oyun)
    if (room.status === "playing" && room.currentQuestion >= 0) {
      const qIdx = Number(room.currentQuestion);
      const round = getRoundAt(room, qIdx);
      if (!round) return;

      if (state.activeView !== "game") {
        showView("game");
      }

      const qKey = `${room.roomCode}:${qIdx}`;
      const existingAns = selfRecord.answers && selfRecord.answers[String(qIdx)] ? selfRecord.answers[String(qIdx)] : null;

      if (state.renderedQuestionKey !== qKey) {
        cleanupActiveMiniGame();
        state.renderedQuestionKey = qKey;
        state.localSelectedText = existingAns ? existingAns.selectedText : null;
        state.localMiniGameDone = Boolean(existingAns);
        state.isSubmittingAnswer = false;
        state.lastTickSecond = null;

        if (round.type === "quiz") {
          state.renderedOptions = GAME_CFG.shuffleOptions
            ? seededShuffle(round.data.options, `${state.playerId}:${round.data.id}`)
            : [...round.data.options];
          renderPlayerQuizUI(room, round.data, qIdx, selfRecord);
        } else {
          state.renderedOptions = [];
          renderPlayerMiniGameUI(room, round.data, qIdx, selfRecord, Boolean(existingAns));
        }
      }

      if (room.questionState === "answering") {
        dom.playerRevealCard.classList.add("hidden");
        const displayScore = existingAns
          ? Math.max(0, (selfRecord.score || 0) - (existingAns.pointsDelta || 0))
          : (selfRecord.score || GAME_CFG.startingScore);
        updatePlayerHud(
          room,
          selfRecord.companyName,
          displayScore,
          selfRecord.streak || 0,
          Boolean(selfRecord.hasShield),
          null
        );

        if (round.type === "quiz" && (existingAns || state.localSelectedText)) {
          lockPlayerOptions(existingAns ? existingAns.selectedText : state.localSelectedText);
        } else if (round.type === "minigame" && (existingAns || state.localMiniGameDone)) {
          if (state.activeMiniGameHandle) state.activeMiniGameHandle.lock();
          dom.playerLockedBar.classList.remove("hidden");
        }
      } else if (room.questionState === "reveal") {
        dom.playerLockedBar.classList.add("hidden");
        if (state.activeMiniGameHandle) state.activeMiniGameHandle.lock();

        let answerRecord = existingAns;
        if (!answerRecord && !state.isSubmittingAnswer) {
          if (round.type === "quiz") {
            answerRecord = await submitPlayerQuizChoice(room, round.data, qIdx, selfRecord, null);
          } else {
            const partial =
              state.activeMiniGameHandle && typeof state.activeMiniGameHandle.getPartialResult === "function"
                ? state.activeMiniGameHandle.getPartialResult()
                : null;
            answerRecord = await submitPlayerMiniGameResult(room, round.data, qIdx, selfRecord, partial);
          }
        }

        if (answerRecord) {
          await renderPlayerRevealUI(room, round, qIdx, selfRecord, answerRecord);
        }
      }
    }
  }

  function renderPlayerQuizUI(room, scenario, qIdx, selfRecord) {
    const tier = getTierForScenario(scenario);
    const total = getTotalRounds(room);

    dom.questionCounter.textContent = `Vaka ${qIdx + 1} / ${total} • ${tier.label}`;
    renderQuestionDots(total, qIdx, selfRecord.answers || {});

    setSlotIcon(dom.scenarioIcon, scenario.icon || "folder", 14);
    dom.scenarioDept.textContent = scenario.department;
    dom.difficultyBadge.className = `difficulty-badge ${tier.cssClass}`;
    dom.difficultyBadge.textContent = `${tier.badgeText} • +${tier.basePoints} Puan`;
    dom.scenarioText.textContent = scenario.scenario;

    dom.scenarioCard.classList.remove("shake-breach", "is-minigame-card");
    dom.scenarioCard.parentElement.classList.remove("is-minigame-stage-wrap");
    if (dom.mgHeaderBar) dom.mgHeaderBar.classList.add("hidden");
    if (views.game) views.game.classList.remove("mode-minigame");
    dom.playerLockedBar.classList.add("hidden");
    dom.playerRevealCard.classList.add("hidden");
    dom.scoreDelta.classList.add("hidden");

    dom.minigameStage.classList.add("hidden");
    clearChildren(dom.minigameStage);
    dom.optionsGrid.classList.remove("hidden");

    clearChildren(dom.optionsGrid);
    state.renderedOptions.forEach((optText, idx) => {
      const btn = createEl("button", "option-btn");
      btn.type = "button";
      btn.dataset.optionIndex = String(idx);

      btn.appendChild(createEl("span", "option-letter", OPTION_LETTERS[idx]));
      btn.appendChild(createEl("span", "option-text", optText));

      btn.addEventListener("click", () => onPlayerTapOption(optText));
      dom.optionsGrid.appendChild(btn);
    });
  }

  function renderPlayerMiniGameUI(room, mg, qIdx, selfRecord, alreadyLocked) {
    const total = getTotalRounds(room);

    dom.questionCounter.textContent = `Mini Oyun ${qIdx + 1} / ${total}`;
    renderQuestionDots(total, qIdx, selfRecord.answers || {});

    setSlotIcon(dom.scenarioIcon, mg.icon || "gamepad", 14);
    dom.scenarioDept.textContent = `${mg.department} • ${mg.controlCode}`;
    dom.difficultyBadge.className = "difficulty-badge diff-minigame";
    dom.difficultyBadge.textContent = `MİNİ OYUN • +${mg.basePoints} Puan`;
    dom.scenarioText.textContent = mg.title;

    if (dom.mgHeaderBar) {
      dom.mgHeaderBar.classList.remove("hidden");
      dom.mgHeaderTitle.textContent = mg.title;
      dom.mgHeaderGoal.textContent = mg.goal || mg.brief;
      const initSec = Math.ceil(getRemainingQuestionMs(room) / 1000) || mg.durationSec || 45;
      dom.mgHeaderTimer.textContent = `${initSec} sn`;
    }

    dom.scenarioCard.classList.remove("shake-breach");
    dom.scenarioCard.classList.add("is-minigame-card");
    dom.scenarioCard.parentElement.classList.add("is-minigame-stage-wrap");
    if (views.game) views.game.classList.add("mode-minigame");
    dom.playerLockedBar.classList.toggle("hidden", !alreadyLocked);
    dom.playerRevealCard.classList.add("hidden");
    dom.scoreDelta.classList.add("hidden");

    dom.optionsGrid.classList.add("hidden");
    clearChildren(dom.optionsGrid);
    dom.minigameStage.classList.remove("hidden");

    state.activeMiniGameHandle = window.MiniGameEngine.mountMiniGame(mg.id, dom.minigameStage, {
      seed: `${state.playerId}:${mg.id}`,
      locked: alreadyLocked,
      getRemainingSec: () => Math.ceil(getRemainingQuestionMs(state.playerRoomData) / 1000),
      onComplete: async (result) => {
        if (state.localMiniGameDone || state.isSubmittingAnswer) return;
        state.localMiniGameDone = true;
        dom.playerLockedBar.classList.remove("hidden");
        const latestRoom = state.playerRoomData || room;
        const latestSelf =
          (latestRoom.players && latestRoom.players[state.playerId]) || selfRecord;
        await submitPlayerMiniGameResult(latestRoom, mg, qIdx, latestSelf, result);
      }
    });
  }

  function renderQuestionDots(total, currentIdx, answersMap) {
    clearChildren(dom.questionDots);
    for (let i = 0; i < total; i++) {
      const dot = createEl("span", "q-dot");
      const ans = answersMap[String(i)];
      if (ans && i < currentIdx) {
        if (ans.outcome === "correct") dot.classList.add("correct");
        else if (ans.outcome === "shielded") dot.classList.add("shielded");
        else dot.classList.add("wrong");
      } else if (i === currentIdx) {
        dot.classList.add("current");
      }
      dom.questionDots.appendChild(dot);
    }
  }

  function updatePlayerHud(room, companyName, score, streak, hasShield, deltaInfo) {
    dom.hudCompanyName.textContent = companyName;
    dom.hudScore.textContent = formatNumber(score);

    const status = getSecurityStatus(score);
    dom.hudStatusBadge.textContent = status.label;
    dom.hudStatusBadge.className = `status-badge ${status.cls}`;

    const maxScore = getMaxProgressScore(room);
    const pct = Math.min(100, Math.max(3, (score / maxScore) * 100));
    dom.securityBarFill.style.width = `${pct}%`;
    dom.securityBarFill.className = `security-bar-fill ${status.barCls}`;
    dom.securityBarWrap.setAttribute("aria-valuemax", String(maxScore));
    dom.securityBarWrap.setAttribute("aria-valuenow", String(score));

    const streakDisplay = hasShield ? GAME_CFG.streakForShield : Math.min(streak, GAME_CFG.streakForShield);
    dom.streakPips.forEach((pip, idx) => {
      pip.classList.toggle("active", idx < streakDisplay);
    });

    dom.shieldBadge.classList.toggle("active", hasShield);
    dom.shieldText.textContent = hasShield ? "Kalkan Aktif" : "Kalkan Yok";

    if (deltaInfo) {
      dom.scoreDelta.textContent = deltaInfo.text;
      dom.scoreDelta.className = `score-delta ${deltaInfo.cls}`;
      void dom.scoreDelta.offsetWidth;
    }
  }

  function lockPlayerOptions(selectedText) {
    const buttons = dom.optionsGrid.querySelectorAll(".option-btn");
    buttons.forEach((btn, idx) => {
      btn.disabled = true;
      const optText = state.renderedOptions[idx];
      btn.classList.remove("opt-correct", "opt-wrong", "opt-selected", "opt-dimmed");
      if (selectedText && optText === selectedText) {
        btn.classList.add("opt-selected");
      } else {
        btn.classList.add("opt-dimmed");
      }
    });
    dom.playerLockedBar.classList.remove("hidden");
  }

  async function onPlayerTapOption(selectedText) {
    const room = state.playerRoomData;
    if (!room || room.status !== "playing" || room.questionState !== "answering") return;
    if (state.localSelectedText || state.isSubmittingAnswer) return;

    const qIdx = Number(room.currentQuestion);
    const round = getRoundAt(room, qIdx);
    const selfRecord = room.players && room.players[state.playerId];
    if (!round || round.type !== "quiz" || !selfRecord) return;

    state.localSelectedText = selectedText;
    lockPlayerOptions(selectedText);
    window.SoundEngine.playClick();

    await submitPlayerQuizChoice(room, round.data, qIdx, selfRecord, selectedText);
  }

  async function submitPlayerQuizChoice(room, scenario, qIdx, selfRecord, selectedText) {
    if (state.isSubmittingAnswer) return null;
    state.isSubmittingAnswer = true;

    try {
      const tier = getTierForScenario(scenario);
      const durSec = Number(room.questionDurationSec) || tier.durationSec;
      const isTimeout = selectedText === null;

      let reactionSec = durSec;
      let remainingSec = 0;
      if (!isTimeout && room.questionStartedAt) {
        const elapsed = (Date.now() - Number(room.questionStartedAt)) / 1000;
        reactionSec = Math.min(durSec, Math.max(0.2, Number(elapsed.toFixed(1))));
        remainingSec = Math.max(0, durSec - reactionSec);
      }

      const isCorrect = !isTimeout && (await SEC.verifyScenarioAnswer(scenario, selectedText));

      return await persistRoundOutcome(room, qIdx, selfRecord, {
        roundType: "quiz",
        selectedText: selectedText || "",
        isCorrect,
        isTimeout,
        basePoints: isCorrect ? tier.basePoints : 0,
        speedBonus: isCorrect
          ? Math.max(0, Math.min(GAME_CFG.maxSpeedBonus, Math.round((remainingSec / durSec) * GAME_CFG.maxSpeedBonus)))
          : 0,
        penalty: 0,
        correctHits: isCorrect ? 1 : 0,
        errorCount: isCorrect ? 0 : 1,
        reactionSec,
        summary: ""
      });
    } finally {
      state.isSubmittingAnswer = false;
    }
  }

  async function submitPlayerMiniGameResult(room, mg, qIdx, selfRecord, result) {
    if (state.isSubmittingAnswer) return null;
    state.isSubmittingAnswer = true;

    try {
      const durSec = Number(room.questionDurationSec) || mg.durationSec || 45;
      const isTimeout = result === null;
      let reactionSec = durSec;
      if (!isTimeout && room.questionStartedAt) {
        const elapsed = (Date.now() - Number(room.questionStartedAt)) / 1000;
        reactionSec = Math.min(durSec, Math.max(0.5, Number(elapsed.toFixed(1))));
      }

      const isSuccess = Boolean(result && result.success);
      const correctHits =
        result && typeof result.correctHits === "number" ? result.correctHits : isSuccess ? 1 : 0;
      const errorCount =
        result && typeof result.errorCount === "number" ? result.errorCount : isSuccess ? 0 : 1;

      return await persistRoundOutcome(room, qIdx, selfRecord, {
        roundType: "minigame",
        selectedText: result && result.summary ? result.summary : "",
        isCorrect: isSuccess,
        isTimeout,
        basePoints: isSuccess ? Math.max(0, Number(result.basePoints) || mg.basePoints) : 0,
        bonusPoints: isSuccess ? Math.max(0, Number(result.bonusPoints) || 0) : 0,
        speedBonus: isSuccess ? Math.max(0, Number(result.speedBonus) || 0) : 0,
        penalty: isSuccess ? Math.max(0, Number(result.penalty) || 0) : 0,
        correctHits,
        errorCount,
        reactionSec,
        summary: result && result.summary ? result.summary : ""
      });
    } finally {
      state.isSubmittingAnswer = false;
    }
  }

  async function persistRoundOutcome(room, qIdx, selfRecord, info) {
    let score = Number(selfRecord.score);
    if (Number.isNaN(score)) score = GAME_CFG.startingScore;
    let streak = Number(selfRecord.streak) || 0;
    let hasShield = Boolean(selfRecord.hasShield);
    let shieldsUsed = Number(selfRecord.shieldsUsed) || 0;
    let correctCount = Number(selfRecord.correctCount) || 0;
    const prevAnswered = Number(selfRecord.answeredCount) || 0;
    const prevTotalTime = Number(selfRecord.totalReactionSec) || 0;

    let pointsDelta = 0;
    let outcome = "wrong";
    let shieldEarned = false;

    if (info.isCorrect) {
      const bonusPts = Number(info.bonusPoints) || 0;
      pointsDelta = Math.max(40, info.basePoints + bonusPts + info.speedBonus - info.penalty);
      score += pointsDelta;
      correctCount += 1;
      streak += 1;
      outcome = "correct";

      if (!hasShield && streak >= GAME_CFG.streakForShield) {
        hasShield = true;
        shieldEarned = true;
      }
    } else if (hasShield) {
      hasShield = false;
      streak = 0;
      shieldsUsed += 1;
      pointsDelta = 0;
      outcome = "shielded";
    } else {
      streak = 0;
      const newScore = Math.max(0, score - GAME_CFG.wrongPenalty);
      pointsDelta = newScore - score;
      score = newScore;
      outcome = info.isTimeout ? "timeout" : "wrong";
    }

    const answeredCount = prevAnswered + 1;
    const totalReactionSec = Number((prevTotalTime + info.reactionSec).toFixed(2));
    const avgTime = Number((totalReactionSec / answeredCount).toFixed(1));
    const rankTitle = getRankTier(score, getTotalRounds(room)).shortTitle;

    const answerPayload = {
      roundType: info.roundType,
      selectedText: info.selectedText,
      isCorrect: info.isCorrect,
      pointsDelta,
      basePoints: info.basePoints,
      bonusPoints: Number(info.bonusPoints) || 0,
      speedBonus: info.speedBonus,
      penalty: info.penalty,
      correctHits: typeof info.correctHits === "number" ? info.correctHits : info.isCorrect ? 1 : 0,
      errorCount: typeof info.errorCount === "number" ? info.errorCount : info.isCorrect ? 0 : 1,
      outcome,
      shieldEarned,
      reactionSec: info.reactionSec,
      summary: info.summary,
      answeredAt: Date.now()
    };

    const statsPatch = {
      score,
      streak,
      hasShield,
      shieldsUsed,
      correctCount,
      answeredCount,
      totalReactionSec,
      avgTime,
      rankTitle
    };

    await window.RoomStore.recordPlayerAnswer(room.roomCode, state.playerId, qIdx, answerPayload, statsPatch);
    return answerPayload;
  }

  async function renderPlayerRevealUI(room, round, qIdx, selfRecord, ans) {
    if (round.type === "quiz") {
      const correctText = await SEC.findCorrectOptionText(round.data);
      const buttons = dom.optionsGrid.querySelectorAll(".option-btn");
      buttons.forEach((btn, idx) => {
        btn.disabled = true;
        const optText = state.renderedOptions[idx];
        btn.classList.remove("opt-selected", "opt-dimmed", "opt-correct", "opt-wrong");
        if (optText === correctText) {
          btn.classList.add("opt-correct");
        } else if (ans.selectedText && optText === ans.selectedText) {
          btn.classList.add("opt-wrong");
        } else {
          btn.classList.add("opt-dimmed");
        }
      });
    }

    const meta = round.data;

    let deltaInfo = { text: "+0", cls: "shielded" };
    let cardCls = "fb-correct";
    let iconName = "check-circle";
    let title = round.type === "minigame" ? "Görev Tamamlandı" : "Doğru Karar";
    let scoreBadgeText = "+0 Puan";

    if (ans.outcome === "correct") {
      cardCls = "fb-correct";
      iconName = ans.shieldEarned ? "shield-check" : "check-circle";
      title = ans.shieldEarned
        ? "3 Seri! Kalkan Kazandın"
        : round.type === "minigame"
          ? "Görev Tamamlandı"
          : "Doğru Karar";
      scoreBadgeText = `+${ans.pointsDelta || 0} Puan`;
      deltaInfo = { text: `+${ans.pointsDelta || 0}`, cls: "positive" };
    } else if (ans.outcome === "shielded") {
      cardCls = "fb-shield";
      iconName = "shield";
      title = !ans.selectedText ? "Süre Doldu • Kalkan Korudu" : "Kalkan Seni Korudu";
      scoreBadgeText = "0 Puan";
      deltaInfo = { text: "0 (Kalkan)", cls: "shielded" };
    } else {
      cardCls = "fb-wrong";
      iconName = ans.outcome === "timeout" ? "clock" : "alert-octagon";
      title = ans.outcome === "timeout" ? "Süre Doldu" : "Güvenlik İhlali";
      const lostPts = typeof ans.pointsDelta === "number" ? ans.pointsDelta : -GAME_CFG.wrongPenalty;
      scoreBadgeText = lostPts < 0 ? `${lostPts} Puan` : "0 Puan";
      deltaInfo = { text: `-${GAME_CFG.wrongPenalty}`, cls: "negative" };
    }

    const hits = typeof ans.correctHits === "number" ? ans.correctHits : ans.outcome === "correct" ? 1 : 0;
    const errs = typeof ans.errorCount === "number" ? ans.errorCount : ans.outcome === "correct" ? 0 : 1;
    const speedVal = Number(ans.speedBonus) || 0;

    updatePlayerHud(
      room,
      selfRecord.companyName,
      selfRecord.score || 0,
      selfRecord.streak || 0,
      Boolean(selfRecord.hasShield),
      deltaInfo
    );

    dom.playerRevealCard.className = `player-reveal-card ${cardCls}`;
    setSlotIcon(dom.revealIcon, iconName, 22);
    dom.revealTitle.textContent = title;
    dom.revealPoints.textContent = scoreBadgeText;
    dom.revealShieldPill.textContent = selfRecord.hasShield
      ? "Kalkan Aktif"
      : `Seri: ${selfRecord.streak || 0}/${GAME_CFG.streakForShield}`;
    if (dom.revealStatCorrect) dom.revealStatCorrect.textContent = `Doğru: ${hits}`;
    if (dom.revealStatWrong) dom.revealStatWrong.textContent = `Hata: ${errs}`;
    if (dom.revealStatSpeed) dom.revealStatSpeed.textContent = `Hız Bonusu: +${speedVal}`;
    dom.revealControl.textContent = meta.controlCode;
    dom.revealExplanation.textContent = meta.takeaway || meta.explanation;

    const effectKey = `${room.roomCode}:${qIdx}:reveal`;
    if (state.revealedEffectKey !== effectKey) {
      state.revealedEffectKey = effectKey;
      if (ans.outcome === "correct") {
        if (ans.shieldEarned) window.SoundEngine.playShieldGain();
        else window.SoundEngine.playCorrect();
      } else if (ans.outcome === "shielded") {
        window.SoundEngine.playShieldBreak();
        dom.shieldBadge.classList.remove("breaking");
        void dom.shieldBadge.offsetWidth;
        dom.shieldBadge.classList.add("breaking");
      } else {
        window.SoundEngine.playBreach();
        dom.scenarioCard.classList.remove("shake-breach");
        void dom.scenarioCard.offsetWidth;
        dom.scenarioCard.classList.add("shake-breach");
        dom.breachOverlay.classList.remove("active");
        void dom.breachOverlay.offsetWidth;
        dom.breachOverlay.classList.add("active");
      }
    }
  }

  function renderPlayerFinalScreen(room, selfRecord) {
    const total = getTotalRounds(room);
    const score = Number(selfRecord.score) || 0;
    const correctCount = Number(selfRecord.correctCount) || 0;
    const accuracy = Math.round((correctCount / total) * 100);
    const avgTime = Number(selfRecord.avgTime) || 0;
    const shieldsUsed = Number(selfRecord.shieldsUsed) || 0;
    const rank = getRankTier(score, total);

    dom.resultHeroCard.className = `result-card glass-card ${rank.cls}`;
    dom.resultTierBadge.textContent = `ODA: ${room.roomCode} • ${rank.badge}`;
    clearChildren(dom.resultRankIcon);
    if (rank.imgSrc) {
      const img = document.createElement("img");
      img.src = rank.imgSrc;
      img.alt = rank.title;
      img.className = "result-emblem-img";
      img.width = 84;
      img.height = 84;
      dom.resultRankIcon.appendChild(img);
    } else {
      const badgeBox = createEl("div", "result-icon-fallback");
      badgeBox.appendChild(makeIcon(rank.iconName || "shield", 36));
      dom.resultRankIcon.appendChild(badgeBox);
    }
    dom.resultRankTitle.textContent = rank.title;
    dom.resultPlayerMeta.textContent = `${selfRecord.playerName} • ${selfRecord.companyName}`;

    dom.resScore.textContent = formatNumber(score);
    dom.resAccuracy.textContent = `%${accuracy}`;
    dom.resCorrectRatio.textContent = `${correctCount} / ${total} Başarılı`;
    dom.resAvgTime.textContent = `${avgTime.toFixed(1)} sn`;
    dom.resShieldsUsed.textContent = `${shieldsUsed} Kalkan Kullanıldı`;

    if (state.activeView !== "result") {
      showView("result");
    }

    if (!state.finishedEffectPlayed) {
      state.finishedEffectPlayed = true;
      window.SoundEngine.playFinish(score >= 500);
      if (rank.celebrate) launchConfetti();
    }
  }

  // ============================================================================
  //  YÖNETİCİ / PROJEKSİYON PANELİ (3 MOD SEÇİCİ + SENKRONİZE AKIŞ)
  // ============================================================================
  function syncAdminAuthUI() {
    const unlocked = state.isAdminUnlocked;
    dom.adminAuthBadge.className = `admin-auth-badge ${unlocked ? "unlocked" : "locked"}`;
    setBadgeWithIcon(
      dom.adminAuthBadge,
      unlocked ? "unlock" : "lock",
      unlocked ? "Yönetici Modu Aktif" : "İzleyici Modu",
      13
    );

    dom.btnUnlockAdmin.classList.toggle("hidden", unlocked);
    dom.adminUnlockedControls.classList.toggle("hidden", !unlocked);
    dom.adminRoomActions.classList.toggle("hidden", !unlocked);

    if (unlocked && window.RoomStore.getMode() === "local" && state.adminRoomCode) {
      dom.btnSeedDemo.classList.remove("hidden");
    } else {
      dom.btnSeedDemo.classList.add("hidden");
    }
  }

  function mountAdminView() {
    applyConnectionStatus(window.RoomStore.getStatus());
    syncAdminAuthUI();
    ensureSyncTimerLoop();

    const urlRoom = SEC.sanitizeRoomCode(new URLSearchParams(window.location.search).get("room"));
    const savedHostRoom = SEC.sanitizeRoomCode(localStorage.getItem(HOST_ROOM_KEY) || "");
    const targetCode = state.adminRoomCode || urlRoom || state.roomCode || savedHostRoom;

    if (targetCode) {
      connectAdminToRoom(targetCode);
    } else {
      dom.adminNoRoom.classList.remove("hidden");
      dom.adminActiveWorkspace.classList.add("hidden");
    }
  }

  function requestCreateRoom() {
    if (!state.isAdminUnlocked) {
      state.pendingAdminAction = "openModeModal";
      openPinModal();
      return;
    }
    openModeModal();
  }

  function openModeModal() {
    dom.modeModal.classList.remove("hidden");
  }

  function closeModeModal() {
    dom.modeModal.classList.add("hidden");
  }

  async function createRoomWithMode(mode) {
    closeModeModal();
    try {
      const room = await window.RoomStore.createRoom(mode);
      window.SoundEngine.playShieldGain();
      connectAdminToRoom(room.roomCode);
    } catch (err) {
      console.error("[ISO-27001] Oda oluşturma hatası:", err);
      alert("Yeni oda oluşturulamadı. Firebase /rooms kurallarını kontrol edin.");
    }
  }

  function connectAdminToRoom(rawCode) {
    const code = SEC.sanitizeRoomCode(rawCode);
    if (!code) return;

    if (state.adminRoomUnsub) {
      state.adminRoomUnsub();
      state.adminRoomUnsub = null;
    }

    state.adminRoomCode = code;
    state.adminPrevStatus = null;
    state.adminAutoRevealKey = "";
    state.adminRevealRenderedKey = "";
    try {
      localStorage.setItem(HOST_ROOM_KEY, code);
    } catch (_) {}

    dom.adminNoRoom.classList.add("hidden");
    dom.adminActiveWorkspace.classList.remove("hidden");
    syncAdminAuthUI();
    renderAdminQr(code);

    state.adminRoomUnsub = window.RoomStore.subscribeRoom(code, (room) => {
      if (!room) {
        dom.adminNoRoom.classList.remove("hidden");
        dom.adminActiveWorkspace.classList.add("hidden");
        return;
      }
      state.adminRoomData = room;
      renderAdminRoomState(room);
    });
  }

  function renderAdminQr(roomCode) {
    const qrUrl = getQrJoinUrl(roomCode);
    dom.adminRoomCode.textContent = roomCode;
    dom.qrRoomCodeInline.textContent = roomCode;
    dom.qrUrlDisplay.textContent = qrUrl;

    const isLocal = isLocalEnvironment();
    dom.qrLocalNote.classList.toggle("hidden", !isLocal);
    if (isLocal) {
      dom.btnOpenLocalStudent.href = getLocalTestStudentUrl(roomCode);
      dom.btnOpenLocalStudent.classList.remove("hidden");
    } else {
      dom.btnOpenLocalStudent.classList.add("hidden");
    }

    if (state.qrRenderedUrl === qrUrl) return;
    state.qrRenderedUrl = qrUrl;
    clearChildren(dom.qrCodeContainer);

    if (typeof window.QRCode === "function") {
      try {
        new window.QRCode(dom.qrCodeContainer, {
          text: qrUrl,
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

    const img = createEl("img");
    img.alt = `${roomCode} odasına katılım QR kodu`;
    img.width = 220;
    img.height = 220;
    img.src = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=6&data=${encodeURIComponent(qrUrl)}`;
    dom.qrCodeContainer.appendChild(img);
  }

  async function renderAdminRoomState(room) {
    const players = window.RoomUtils.extractPlayersArray(room);
    const totalPlayers = players.length;
    const totalRounds = getTotalRounds(room);
    const qIdx = Number(room.currentQuestion);

    dom.adminRoomModePill.textContent = getModeInfo(room.mode).badge;

    const answeredThisRound =
      qIdx >= 0
        ? players.filter((p) => p.answers && Object.prototype.hasOwnProperty.call(p.answers, String(qIdx))).length
        : 0;

    dom.lbJoinedCount.textContent = formatNumber(totalPlayers);
    dom.lbAnsweredCount.textContent = `${formatNumber(answeredThisRound)} / ${formatNumber(totalPlayers)}`;

    // 1. LOBİ AŞAMASI
    if (room.status === "lobby") {
      dom.adminRoomStatusPill.className = "room-state-pill state-waiting";
      dom.adminRoomStatusPill.textContent = "Lobi (Katılıma Açık)";

      dom.btnStartRoom.classList.remove("hidden");
      dom.btnRevealAnswer.classList.add("hidden");
      dom.btnNextQuestion.classList.add("hidden");
      dom.btnFinishRoom.classList.add("hidden");

      dom.adminLobbyStage.classList.remove("hidden");
      dom.adminPlayingStage.classList.add("hidden");
      dom.resultsPanel.classList.add("hidden");

      renderLobbyPlayers(players);
    }

    // 2. AKTİF AŞAMA (Quiz veya Mini Oyun)
    else if (room.status === "playing") {
      const round = getRoundAt(room, qIdx);
      const isReveal = room.questionState === "reveal";
      const isLastRound = qIdx >= totalRounds - 1;
      const isMini = round && round.type === "minigame";

      dom.adminRoomStatusPill.className = "room-state-pill state-active";
      dom.adminRoomStatusPill.textContent = isReveal
        ? `Aşama ${qIdx + 1}/${totalRounds} — Sonuç Açıklandı`
        : isMini
          ? `Mini Oyun ${qIdx + 1}/${totalRounds} — Oynanıyor`
          : `Soru ${qIdx + 1}/${totalRounds} — Cevaplanıyor`;

      dom.btnStartRoom.classList.add("hidden");
      dom.btnRevealAnswer.classList.toggle("hidden", isReveal);
      dom.btnNextQuestion.classList.toggle("hidden", !isReveal || isLastRound);
      dom.btnFinishRoom.classList.remove("hidden");

      dom.adminLobbyStage.classList.add("hidden");
      dom.adminPlayingStage.classList.remove("hidden");
      dom.resultsPanel.classList.add("hidden");

      if (round) {
        const meta = round.data;
        dom.adminQCounter.textContent = isMini
          ? `Mini Oyun ${qIdx + 1} / ${totalRounds}`
          : `Vaka ${qIdx + 1} / ${totalRounds}`;
        setBadgeWithIcon(dom.adminQDept, meta.icon || "folder", meta.department, 14);

        if (isMini) {
          dom.adminQDiff.className = "difficulty-badge diff-minigame";
          dom.adminQDiff.textContent = `ETKİLEŞİMLİ OYUN • +${meta.basePoints} Puan (${meta.durationSec} sn)`;
          dom.adminQScenario.textContent = `${meta.title} — ${meta.brief}`;
        } else {
          const tier = getTierForScenario(meta);
          dom.adminQDiff.className = `difficulty-badge ${tier.cssClass}`;
          dom.adminQDiff.textContent = `${tier.badgeText} • +${tier.basePoints} Puan (${tier.durationSec} sn)`;
          dom.adminQScenario.textContent = meta.scenario;
        }

        dom.adminQAnsweredRatio.textContent = `${formatNumber(answeredThisRound)} / ${formatNumber(totalPlayers)}`;

        if (!isReveal) {
          dom.adminQStatusNote.textContent = isMini
            ? "Öğrenciler şu anda telefonlarında etkileşimli mini oyunu çözüyor. Herkes tamamladığında veya süre bitince sonuç otomatik açılır."
            : "4 seçenek her öğrencinin telefonunda karıştırılmış olarak gösteriliyor. Herkes cevapladığında veya süre bitince cevap otomatik açılır.";
          dom.adminRevealGrid.classList.add("hidden");

          const autoKey = `${room.roomCode}:${qIdx}`;
          if (
            state.isAdminUnlocked &&
            totalPlayers > 0 &&
            answeredThisRound >= totalPlayers &&
            state.adminAutoRevealKey !== autoKey
          ) {
            state.adminAutoRevealKey = autoKey;
            window.RoomStore.revealQuestion(room.roomCode).catch(() => {});
          }
        } else {
          dom.adminQStatusNote.textContent = isLastRound
            ? "Son aşama tamamlandı. Final podyumunu açmak için 'Oyunu Bitir / Sonuçları Göster' butonuna basın."
            : "Sonuç açıklandı. Sınıfı ilerletmek için 'Sonraki Soru' butonuna basın.";
          dom.adminRevealGrid.classList.remove("hidden");

          const revealKey = `${room.roomCode}:${qIdx}`;
          if (state.adminRevealRenderedKey !== revealKey) {
            state.adminRevealRenderedKey = revealKey;
            const correctText = isMini
              ? meta.revealSummary
              : await SEC.findCorrectOptionText(meta);
            dom.adminCorrectAnswerText.textContent = correctText;
            dom.adminRevealControl.textContent = `${meta.controlCode} – ${meta.controlTitle}`;
            dom.adminRevealExplanation.textContent = meta.takeaway || meta.explanation;
          }

          renderTop5Leaderboard(players);
        }
      }
    }

    // 3. FİNAL PODYUM AŞAMASI
    else if (room.status === "finished") {
      dom.adminRoomStatusPill.className = "room-state-pill state-finished";
      dom.adminRoomStatusPill.textContent = "Oyun Tamamlandı";

      dom.btnStartRoom.classList.add("hidden");
      dom.btnRevealAnswer.classList.add("hidden");
      dom.btnNextQuestion.classList.add("hidden");
      dom.btnFinishRoom.classList.add("hidden");

      dom.adminLobbyStage.classList.add("hidden");
      dom.adminPlayingStage.classList.add("hidden");
      dom.resultsPanel.classList.remove("hidden");

      const sorted = window.RoomUtils.sortPlayersByScore(players);
      renderFinalLeaderboard(sorted, totalRounds);

      if (state.adminPrevStatus && state.adminPrevStatus !== "finished" && sorted.length > 0) {
        window.SoundEngine.playFinish(true);
        launchConfetti();
      }
    }

    state.adminPrevStatus = room.status;
  }

  function renderLobbyPlayers(players) {
    if (players.length === 0) {
      dom.lobbyEmptyState.classList.remove("hidden");
      dom.lobbyPlayersGrid.classList.add("hidden");
      clearChildren(dom.lobbyPlayersGrid);
      return;
    }

    dom.lobbyEmptyState.classList.add("hidden");
    dom.lobbyPlayersGrid.classList.remove("hidden");
    clearChildren(dom.lobbyPlayersGrid);

    const ordered = [...players].sort((a, b) => (b.joinedAt || 0) - (a.joinedAt || 0));
    ordered.forEach((p) => {
      const chip = createEl("div", "lobby-player-chip");
      const top = createEl("div", "lobby-chip-top");

      const identityWrap = createEl("div", "player-inline-badge");
      identityWrap.appendChild(createAvatarMini(p, 15));
      const player = createEl("span", "lobby-chip-player-main", p.playerName);
      player.title = p.playerName || "";
      identityWrap.appendChild(player);

      top.appendChild(identityWrap);

      const statusPill = createEl("span", "lobby-chip-status chip-waiting");
      statusPill.appendChild(makeIcon("check", 12));
      statusPill.appendChild(createEl("span", "", "Hazır"));
      top.appendChild(statusPill);

      const subRow = createEl("div", "lobby-chip-sub");
      subRow.appendChild(createCompanyMini(p, 12));
      const company = createEl("span", "lobby-chip-company", p.companyName);
      company.title = p.companyName || "";
      subRow.appendChild(company);

      chip.appendChild(top);
      chip.appendChild(subRow);
      dom.lobbyPlayersGrid.appendChild(chip);
    });
  }

  function renderTop5Leaderboard(players) {
    clearChildren(dom.adminTop5List);
    const top5 = window.RoomUtils.sortPlayersByScore(players).slice(0, 5);

    if (top5.length === 0) {
      dom.adminTop5List.appendChild(createEl("p", "lb-subtitle", "Henüz katılımcı yok."));
      return;
    }

    top5.forEach((p, idx) => {
      const rank = idx + 1;
      const row = createEl("div", `top5-row ${rank === 1 ? "rank-1" : ""}`);

      const left = createEl("div", "top5-left");
      const rankCls = rank <= 3 ? `top-${rank}` : "";
      left.appendChild(createEl("span", `rank-pill ${rankCls}`, `#${rank}`));
      left.appendChild(createAvatarMini(p, 16));

      const names = createEl("div", "top5-names");
      names.appendChild(createEl("span", "top5-company", p.playerName));
      const coLine = createEl("span", "top5-player top5-company-line");
      coLine.appendChild(createCompanyMini(p, 12));
      coLine.appendChild(createEl("span", "", p.companyName));
      names.appendChild(coLine);
      left.appendChild(names);

      row.appendChild(left);
      row.appendChild(createEl("strong", "top5-score", formatNumber(p.score || 0)));
      dom.adminTop5List.appendChild(row);
    });
  }

  function renderFinalLeaderboard(sortedPlayers, totalRounds) {
    dom.resultsCountTag.textContent = `${formatNumber(sortedPlayers.length)} Katılımcı`;
    renderPodium(sortedPlayers, totalRounds);

    if (sortedPlayers.length === 0) {
      dom.lbEmptyResults.classList.remove("hidden");
      dom.lbTableWrap.classList.add("hidden");
      clearChildren(dom.lbTableBody);
      return;
    }

    dom.lbEmptyResults.classList.add("hidden");
    dom.lbTableWrap.classList.remove("hidden");
    clearChildren(dom.lbTableBody);

    sortedPlayers.forEach((entry, idx) => {
      const rank = idx + 1;
      const tr = createEl("tr");

      const tdRank = createEl("td", "rank-cell");
      const rankCls = rank <= 3 ? `top-${rank}` : "";
      tdRank.appendChild(createEl("span", `rank-pill ${rankCls}`, `#${rank}`));

      const tdCompany = createEl("td", "cell-company");
      const coCellWrap = createEl("div", "player-inline-badge");
      coCellWrap.appendChild(createCompanyMini(entry, 14));
      coCellWrap.appendChild(createEl("span", "", entry.companyName));
      tdCompany.appendChild(coCellWrap);

      const tdPlayer = createEl("td", "cell-player");
      const plyCellWrap = createEl("div", "player-inline-badge");
      plyCellWrap.appendChild(createAvatarMini(entry, 15));
      plyCellWrap.appendChild(createEl("span", "", entry.playerName));
      tdPlayer.appendChild(plyCellWrap);

      const tdScore = createEl("td", "col-num cell-score", formatNumber(entry.score || 0));

      const acc = Math.round(((Number(entry.correctCount) || 0) / totalRounds) * 100);
      const tdAcc = createEl("td", "col-num cell-acc", `%${acc}`);

      const tdMeta = createEl("td", "col-hide-sm");
      const avgTimeText = typeof entry.avgTime === "number" && entry.avgTime > 0 ? `${entry.avgTime.toFixed(1)} sn` : "-";
      const titleText = entry.rankTitle || getRankTier(entry.score || 0, totalRounds).shortTitle;
      tdMeta.appendChild(createEl("span", "cell-rank-tag", `${titleText} • ${avgTimeText}`));

      tr.appendChild(tdRank);
      tr.appendChild(tdCompany);
      tr.appendChild(tdPlayer);
      tr.appendChild(tdScore);
      tr.appendChild(tdAcc);
      tr.appendChild(tdMeta);
      dom.lbTableBody.appendChild(tr);
    });
  }

  function renderPodium(entries, totalRounds) {
    clearChildren(dom.podiumContainer);
    const slots = [
      { rank: 1, label: "1. SIRA", entry: entries[0] },
      { rank: 2, label: "2. SIRA", entry: entries[1] },
      { rank: 3, label: "3. SIRA", entry: entries[2] }
    ];

    slots.forEach(({ rank, label, entry }) => {
      const visual = createEl("div", "podium-visual");
      if (rank === 1) {
        const img = document.createElement("img");
        img.src = "assets/trophy-podium.png";
        img.alt = "1. Sıra Kupası";
        img.className = "podium-trophy-img";
        img.width = 64;
        img.height = 64;
        visual.appendChild(img);
      } else {
        const badge = createEl("div", `podium-rank-badge rank-badge-${rank}`);
        badge.appendChild(makeIcon("award", 24));
        visual.appendChild(badge);
      }

      if (!entry) {
        const emptyCard = createEl("div", `podium-card rank-${rank} podium-empty`);
        emptyCard.appendChild(visual);
        emptyCard.appendChild(createEl("span", "podium-rank-label", label));
        emptyCard.appendChild(createEl("span", "podium-player", `${rank}. Sıra Boş`));
        dom.podiumContainer.appendChild(emptyCard);
        return;
      }

      const acc = Math.round(((Number(entry.correctCount) || 0) / totalRounds) * 100);
      const card = createEl("div", `podium-card rank-${rank}`);
      card.appendChild(visual);
      card.appendChild(createEl("span", "podium-rank-label", label));

      const playerRow = createEl("div", "podium-identity-row");
      playerRow.appendChild(createAvatarMini(entry, 16));
      const plyEl = createEl("div", "podium-company", entry.playerName);
      plyEl.title = entry.playerName || "";
      playerRow.appendChild(plyEl);

      const companyRow = createEl("div", "podium-company-row");
      companyRow.appendChild(createCompanyMini(entry, 13));
      const compEl = createEl("div", "podium-player", entry.companyName);
      compEl.title = entry.companyName || "";
      companyRow.appendChild(compEl);

      card.appendChild(playerRow);
      card.appendChild(companyRow);
      card.appendChild(createEl("div", "podium-score", formatNumber(entry.score || 0)));
      card.appendChild(createEl("span", "podium-acc", `%${acc} Başarı`));
      dom.podiumContainer.appendChild(card);
    });
  }

  // ---------- SHA-256 Yönetici PIN Modalı ----------
  function openPinModal() {
    dom.inputHostPin.value = "";
    dom.pinError.classList.add("hidden");
    dom.pinModal.classList.remove("hidden");
    setTimeout(() => dom.inputHostPin.focus(), 40);
  }

  function closePinModal() {
    state.pendingAdminAction = null;
    dom.pinModal.classList.add("hidden");
  }

  async function handlePinSubmit(e) {
    e.preventDefault();
    const entered = dom.inputHostPin.value.trim();
    const isValid = await SEC.verifyAdminPin(entered);

    if (!isValid) {
      dom.pinError.textContent = "Hatalı yönetici PIN kodu!";
      dom.pinError.classList.remove("hidden");
      window.SoundEngine.playBreach();
      return;
    }

    state.isAdminUnlocked = true;
    try {
      sessionStorage.setItem(HOST_AUTH_KEY, "true");
    } catch (_) {}
    window.SoundEngine.playClick();
    syncAdminAuthUI();

    const pending = state.pendingAdminAction;
    closePinModal();

    if (pending === "openModeModal") {
      openModeModal();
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

    dom.inputRoomCode.addEventListener("input", () => {
      dom.inputRoomCode.value = dom.inputRoomCode.value.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 10);
    });
    dom.inputPlayerName.addEventListener("input", () => {
      dom.inputPlayerName.value = SEC.filterLiveInput(dom.inputPlayerName.value, 25);
    });
    if (dom.inputCompanyName) {
      dom.inputCompanyName.addEventListener("input", () => {
        dom.inputCompanyName.value = SEC.filterLiveInput(dom.inputCompanyName.value, 25);
      });
    }

    if (dom.companyPicker) {
      dom.companyPicker.querySelectorAll(".picker-tile").forEach((btn) => {
        btn.addEventListener("click", () => {
          const key = btn.getAttribute("data-company") || "teknoloji";
          const label = btn.getAttribute("data-label") || "Teknoloji";
          window.SoundEngine.playClick();
          selectCompanyTile(key, label);
        });
      });
    }

    if (dom.avatarPicker) {
      dom.avatarPicker.querySelectorAll(".picker-tile").forEach((btn) => {
        btn.addEventListener("click", () => {
          const key = btn.getAttribute("data-avatar") || "avatar-sentinel";
          window.SoundEngine.playClick();
          selectAvatarTile(key);
        });
      });
    }

    if (dom.btnThemeToggle) {
      dom.btnThemeToggle.addEventListener("click", () => {
        window.SoundEngine.playClick();
        toggleTheme();
      });
    }

    window.addEventListener("keydown", (e) => {
      const room = state.playerRoomData;
      const round = room ? getRoundAt(room, Number(room.currentQuestion)) : null;
      if (
        state.activeView === "game" &&
        room &&
        round &&
        round.type === "quiz" &&
        room.status === "playing" &&
        room.questionState === "answering" &&
        !state.localSelectedText
      ) {
        const key = e.key.toUpperCase();
        if ((key === "1" || key === "A") && state.renderedOptions[0]) onPlayerTapOption(state.renderedOptions[0]);
        else if ((key === "2" || key === "B") && state.renderedOptions[1]) onPlayerTapOption(state.renderedOptions[1]);
        else if ((key === "3" || key === "C") && state.renderedOptions[2]) onPlayerTapOption(state.renderedOptions[2]);
        else if ((key === "4" || key === "D") && state.renderedOptions[3]) onPlayerTapOption(state.renderedOptions[3]);
      } else if (e.key === "Escape") {
        if (!dom.pinModal.classList.contains("hidden")) closePinModal();
        if (!dom.modeModal.classList.contains("hidden")) closeModeModal();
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
      if (state.roomCode) state.adminRoomCode = state.roomCode;
      window.location.hash = "#leaderboard";
      showView("leaderboard");
    });

    dom.btnJoinAnotherRoom.addEventListener("click", () => {
      window.SoundEngine.playClick();
      detachPlayerRoomSubscription();
      state.roomCode = "";
      state.playerId = "";
      state.playerRoomData = null;
      state.renderedQuestionKey = "";
      dom.inputRoomCode.value = "";
      showOnboardingBanner("", "");
      showView("onboarding");
    });

    // Yönetici Kontrolleri & Mod Seçici
    dom.btnUnlockAdmin.addEventListener("click", openPinModal);
    dom.btnLockAdmin.addEventListener("click", () => {
      state.isAdminUnlocked = false;
      try {
        sessionStorage.removeItem(HOST_AUTH_KEY);
      } catch (_) {}
      window.SoundEngine.playClick();
      syncAdminAuthUI();
    });

    dom.btnCreateRoom.addEventListener("click", requestCreateRoom);
    dom.btnEmptyCreateRoom.addEventListener("click", requestCreateRoom);

    dom.btnCloseMode.addEventListener("click", closeModeModal);
    dom.modeModal.addEventListener("click", (e) => {
      if (e.target === dom.modeModal) closeModeModal();
    });
    dom.modeChoiceCards.forEach((card) => {
      card.addEventListener("click", () => {
        const chosenMode = card.getAttribute("data-mode") || "quiz";
        window.SoundEngine.playClick();
        createRoomWithMode(chosenMode);
      });
    });

    dom.adminConnectForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const code = SEC.sanitizeRoomCode(dom.inputAdminRoomCode.value);
      if (!code) return;
      const room = await window.RoomStore.getRoom(code);
      if (!room) {
        window.SoundEngine.playBreach();
        alert(`"${code}" kodlu oda bulunamadı.`);
        return;
      }
      window.SoundEngine.playClick();
      dom.inputAdminRoomCode.value = "";
      connectAdminToRoom(code);
    });

    // Oyunu Başlat (Aşama 1)
    dom.btnStartRoom.addEventListener("click", async () => {
      if (!state.isAdminUnlocked || !state.adminRoomData) return;
      const firstRound = getRoundAt(state.adminRoomData, 0);
      const dur = getRoundDurationSec(firstRound);
      state.adminAutoRevealKey = "";
      window.SoundEngine.playShieldGain();
      await window.RoomStore.startGame(state.adminRoomCode, dur);
    });

    // Cevabı Göster
    dom.btnRevealAnswer.addEventListener("click", async () => {
      if (!state.isAdminUnlocked || !state.adminRoomData) return;
      state.adminAutoRevealKey = `${state.adminRoomCode}:${state.adminRoomData.currentQuestion}`;
      window.SoundEngine.playClick();
      await window.RoomStore.revealQuestion(state.adminRoomCode);
    });

    // Sonraki Soru / Aşama
    dom.btnNextQuestion.addEventListener("click", async () => {
      if (!state.isAdminUnlocked || !state.adminRoomData) return;
      const nextIdx = Number(state.adminRoomData.currentQuestion) + 1;
      const total = getTotalRounds(state.adminRoomData);
      if (nextIdx >= total) {
        await window.RoomStore.finishRoom(state.adminRoomCode);
        return;
      }
      const nextRound = getRoundAt(state.adminRoomData, nextIdx);
      const dur = getRoundDurationSec(nextRound);
      state.adminAutoRevealKey = "";
      window.SoundEngine.playShieldGain();
      await window.RoomStore.nextQuestion(state.adminRoomCode, nextIdx, dur);
    });

    // Oyunu Bitir / Sonuçları Göster
    dom.btnFinishRoom.addEventListener("click", async () => {
      if (!state.isAdminUnlocked || !state.adminRoomCode) return;
      window.SoundEngine.playClick();
      await window.RoomStore.finishRoom(state.adminRoomCode);
    });

    dom.btnSeedDemo.addEventListener("click", async () => {
      if (!state.adminRoomCode) return;
      window.SoundEngine.playClick();
      await window.RoomStore.seedDemoPlayers(state.adminRoomCode);
    });

    dom.btnCopyLink.addEventListener("click", async () => {
      if (!state.adminRoomCode) return;
      const url = getQrJoinUrl(state.adminRoomCode);
      try {
        await navigator.clipboard.writeText(url);
        if (dom.copyLinkLabel) dom.copyLinkLabel.textContent = "Link Kopyalandı!";
        setTimeout(() => {
          if (dom.copyLinkLabel) dom.copyLinkLabel.textContent = "Katılım Linkini Kopyala";
        }, 1800);
      } catch (_) {
        window.prompt("Katılım linkini kopyalayın:", url);
      }
    });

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
    if (window.IconSystem && typeof window.IconSystem.hydrateIcons === "function") {
      window.IconSystem.hydrateIcons(document);
    }
    initTheme();
    syncSoundIcon();
    bindEvents();
    window.RoomStore.subscribeStatus(applyConnectionStatus);

    try {
      const savedPlayer = sessionStorage.getItem("iso_player_name");
      const savedCompanyName = sessionStorage.getItem("iso_company_name");
      const savedCompanyKey = sessionStorage.getItem("iso_company_key");
      const savedAvatarKey = sessionStorage.getItem("iso_avatar_key");
      if (savedPlayer) dom.inputPlayerName.value = SEC.sanitizeDisplayName(savedPlayer, 25);
      if (savedCompanyName && dom.inputCompanyName) {
        dom.inputCompanyName.value = SEC.sanitizeDisplayName(savedCompanyName, 25);
      }
      if (savedCompanyKey) selectCompanyTile(savedCompanyKey);
      else selectCompanyTile("teknoloji", "Teknoloji");
      if (savedAvatarKey) selectAvatarTile(savedAvatarKey);
      else selectAvatarTile("avatar-sentinel");
    } catch (_) {
      selectCompanyTile("teknoloji", "Teknoloji");
      selectAvatarTile("avatar-sentinel");
    }

    const urlRoom = SEC.sanitizeRoomCode(new URLSearchParams(window.location.search).get("room"));
    const hash = (window.location.hash || "").toLowerCase();
    const path = (window.location.pathname || "").toLowerCase();

    if (hash === "#leaderboard" || path.endsWith("/leaderboard") || path.endsWith("/leaderboard/")) {
      showView("leaderboard");
    } else if (urlRoom) {
      inspectRoomOnLoad(urlRoom);
    }
  }

  bootstrap();
})();
