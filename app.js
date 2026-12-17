/**
 * ============================================================================
 *  ŞİRKETİ KURTAR! – ISO 27001 GÜVENLİK MÜFETTİŞİ
 *  Güvenli, Kahoot Tarzı Senkronize Sınıf Oyun Motoru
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

  const SCENARIO_BY_ID = new Map(window.GAME_SCENARIOS.map((s) => [s.id, s]));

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
    formError: document.getElementById("form-error"),
    btnStartGame: document.getElementById("btn-start-game"),

    // Waiting Room
    waitingRoomCode: document.getElementById("waiting-room-code"),
    waitingPlayerIdentity: document.getElementById("waiting-player-identity"),
    waitingJoinedCount: document.getElementById("waiting-joined-count"),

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
    playerLockedBar: document.getElementById("player-locked-bar"),
    playerRevealCard: document.getElementById("player-reveal-card"),
    revealIcon: document.getElementById("reveal-icon"),
    revealTitle: document.getElementById("reveal-title"),
    revealPoints: document.getElementById("reveal-points"),
    revealShieldPill: document.getElementById("reveal-shield-pill"),
    revealControl: document.getElementById("reveal-control"),
    revealExplanation: document.getElementById("reveal-explanation"),
    optionsGrid: document.getElementById("options-grid"),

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

    // Admin PIN Modal
    pinModal: document.getElementById("pin-modal"),
    pinForm: document.getElementById("pin-form"),
    inputHostPin: document.getElementById("input-host-pin"),
    pinError: document.getElementById("pin-error"),
    btnClosePin: document.getElementById("btn-close-pin"),
    btnCancelPin: document.getElementById("btn-cancel-pin")
  };

  // ---------- Uygulama Durumu ----------
  const state = {
    activeView: "onboarding",

    // Oyuncu Durumu
    roomCode: "",
    playerId: "",
    playerName: "",
    companyName: "",
    playerRoomData: null,
    playerRoomUnsub: null,
    renderedQuestionKey: "", // "qIndex"
    renderedOptions: [], // Aktif soru için telefona özel karıştırılmış 4 seçenek metni
    localSelectedText: null, // Bu soruda seçilen şık
    isSubmittingAnswer: false,
    revealedEffectKey: "", // Ses/efektin her reveal'da yalnızca 1 kez çalması için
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

    // Ortak Timer Döngüsü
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

  /**
   * Oyuncu ID + Senaryo ID tohumlu deterministik Fisher-Yates karıştırma:
   * - Her öğrencinin telefonunda A/B/C/D sırası FARKLI olur
   * - Öğrenci sayfayı yenilerse aynı sorudaki şık sırası kaymaz
   */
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

  function getScenarioAt(room, index) {
    if (!room || index < 0) return null;
    const order = Array.isArray(room.questionOrder) && room.questionOrder.length > 0
      ? room.questionOrder
      : window.GAME_SCENARIOS.map((s) => s.id);
    const id = order[index];
    return id ? SCENARIO_BY_ID.get(id) || null : null;
  }

  function getTotalQuestions(room) {
    if (room && Array.isArray(room.questionOrder) && room.questionOrder.length > 0) {
      return room.questionOrder.length;
    }
    return window.GAME_SCENARIOS.length;
  }

  function getTierForScenario(scenario) {
    return (scenario && TIERS[scenario.difficulty]) || TIERS.easy;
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
  function showView(viewName) {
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
    dom.soundIcon.textContent = muted ? "🔇" : "🔊";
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
      return;
    }

    const remMs = getRemainingQuestionMs(room);
    const ratio = durMs > 0 ? remMs / durMs : 0;
    const secLeft = Math.ceil(remMs / 1000);

    dom.timerRing.style.strokeDasharray = String(TIMER_CIRCUMFERENCE);
    dom.timerRing.style.strokeDashoffset = String(TIMER_CIRCUMFERENCE * (1 - ratio));
    dom.timerBarFill.style.transform = `scaleX(${Math.max(0, Math.min(1, ratio))})`;
    dom.timerSeconds.textContent = String(secLeft);

    if (secLeft <= 10 && secLeft > 0) {
      dom.timerWidget.classList.add("danger");
      dom.timerWidget.classList.remove("warn");
      dom.timerBarFill.classList.add("danger");
      dom.timerBarFill.classList.remove("warn");
      if (secLeft <= 3 && !state.localSelectedText && state.lastTickSecond !== secLeft) {
        state.lastTickSecond = secLeft;
        window.SoundEngine.playTick(true);
      }
    } else if (secLeft <= 20 && secLeft > 10) {
      dom.timerWidget.classList.add("warn");
      dom.timerWidget.classList.remove("danger");
      dom.timerBarFill.classList.add("warn");
      dom.timerBarFill.classList.remove("danger");
    } else {
      dom.timerWidget.classList.remove("warn", "danger");
      dom.timerBarFill.classList.remove("warn", "danger");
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

    // Süre 0'a ulaşınca Yönetici tarafı otomatik olarak "reveal" aşamasına geçer
    const revealKey = `${room.roomCode}:${room.currentQuestion}`;
    if (remMs <= 0 && state.isAdminUnlocked && state.adminAutoRevealKey !== revealKey) {
      state.adminAutoRevealKey = revealKey;
      window.RoomStore.revealQuestion(room.roomCode).catch(() => {});
    }
  }

  // ============================================================================
  //  OYUNCU AKIŞI: LOBİ KATILIMI, KİLİTLİ CEVAP, REVEAL & YENİDEN BAĞLANMA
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
    showOnboardingBanner("banner-info", `🔍 ${code} odası kontrol ediliyor...`);

    const savedSession = window.RoomStore.getRoomSession(code);
    const room = await window.RoomStore.getRoom(code);

    if (!room) {
      showOnboardingBanner("banner-locked", `❌ ${code} oda kodu bulunamadı.`);
      return;
    }

    // Sayfa yenilendiyse kayıtlı { roomCode, playerId } ile aynı oyuncuyu yeniden bağla (kopya oluşmaz)
    const existingPlayer = savedSession && room.players ? room.players[savedSession.playerId] : null;
    if (savedSession && existingPlayer) {
      state.roomCode = code;
      state.playerId = savedSession.playerId;
      state.playerName = existingPlayer.playerName;
      state.companyName = existingPlayer.companyName;
      state.renderedQuestionKey = "";
      state.finishedEffectPlayed = false;
      subscribePlayerToRoom(code);
      return;
    }

    // Yeni oyuncu yalnızca "lobby" aşamasında katılabilir
    if (room.status === "lobby") {
      const count = window.RoomUtils.extractPlayersArray(room).length;
      showOnboardingBanner("banner-open", `📡 Oda Açık: ${code} (${count} kişi lobide) — Bilgilerini girip katıl!`);
    } else {
      showOnboardingBanner("banner-locked", "🔒 Bu oda kilitli veya oyun zaten başladı.");
    }
  }

  async function handleOnboardingSubmit(e) {
    e.preventDefault();

    const code = SEC.sanitizeRoomCode(dom.inputRoomCode.value);
    const cleanPlayer = SEC.sanitizeDisplayName(dom.inputPlayerName.value, 25);
    const cleanCompany = SEC.sanitizeDisplayName(dom.inputCompanyName.value, 25);

    dom.inputRoomCode.value = code;
    dom.inputPlayerName.value = cleanPlayer;
    dom.inputCompanyName.value = cleanCompany;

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
      dom.inputCompanyName.focus();
      return;
    }

    dom.formError.classList.add("hidden");
    dom.btnStartGame.disabled = true;

    try {
      const savedSession = window.RoomStore.getRoomSession(code);
      const res = await window.RoomStore.joinRoom(code, {
        playerId: savedSession ? savedSession.playerId : null,
        playerName: cleanPlayer,
        companyName: cleanCompany
      });

      if (!res.ok) {
        const msg = res.message || "Bu oda kilitli veya oyun zaten başladı.";
        dom.formError.textContent = msg;
        dom.formError.classList.remove("hidden");
        showOnboardingBanner("banner-locked", `🔒 ${msg}`);
        window.SoundEngine.playBreach();
        return;
      }

      state.roomCode = code;
      state.playerId = res.player.playerId;
      state.playerName = res.player.playerName;
      state.companyName = res.player.companyName;
      state.renderedQuestionKey = "";
      state.revealedEffectKey = "";
      state.finishedEffectPlayed = false;

      window.RoomStore.saveRoomSession(code, {
        playerId: state.playerId,
        playerName: state.playerName,
        companyName: state.companyName
      });

      try {
        sessionStorage.setItem("iso_player_name", state.playerName);
        sessionStorage.setItem("iso_company_name", state.companyName);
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
      dom.waitingPlayerIdentity.textContent = `${selfRecord.playerName} • ${selfRecord.companyName}`;
      dom.waitingJoinedCount.textContent = formatNumber(players.length);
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

    // 3. AKTİF SORU AŞAMASI (status === "playing")
    if (room.status === "playing" && room.currentQuestion >= 0) {
      const qIdx = Number(room.currentQuestion);
      const scenario = getScenarioAt(room, qIdx);
      if (!scenario) return;

      if (state.activeView !== "game") {
        showView("game");
      }

      const qKey = `${room.roomCode}:${qIdx}`;
      const existingAns = selfRecord.answers && selfRecord.answers[String(qIdx)] ? selfRecord.answers[String(qIdx)] : null;

      // Yeni soruya geçildiyse kartı & şıkları tazele
      if (state.renderedQuestionKey !== qKey) {
        state.renderedQuestionKey = qKey;
        state.localSelectedText = existingAns ? existingAns.selectedText : null;
        state.isSubmittingAnswer = false;
        state.lastTickSecond = null;

        // Bu oyuncu + bu soru için deterministik Fisher-Yates şık sırası
        state.renderedOptions = GAME_CFG.shuffleOptions
          ? seededShuffle(scenario.options, `${state.playerId}:${scenario.id}`)
          : [...scenario.options];

        renderPlayerQuestionUI(room, scenario, qIdx, selfRecord);
      }

      // Soru durumuna göre ("answering" vs "reveal") arayüzü senkronize et
      if (room.questionState === "answering") {
        dom.playerRevealCard.classList.add("hidden");
        // Cevap verirken puanı önceki soru sonu halinde tut (reveal'da sıçrasın)
        const displayScore = existingAns
          ? Math.max(0, (selfRecord.score || 0) - (existingAns.pointsDelta || 0))
          : (selfRecord.score || GAME_CFG.startingScore);
        updatePlayerHud(selfRecord.companyName, displayScore, selfRecord.streak || 0, Boolean(selfRecord.hasShield), null);

        if (existingAns || state.localSelectedText) {
          lockPlayerOptions(existingAns ? existingAns.selectedText : state.localSelectedText);
        }
      } else if (room.questionState === "reveal") {
        dom.playerLockedBar.classList.add("hidden");

        // Süre doldu / Yönetici erken açtı ve oyuncu hiç cevap vermediyse timeout kaydet
        let answerRecord = existingAns;
        if (!answerRecord && !state.isSubmittingAnswer) {
          answerRecord = await submitPlayerChoice(room, scenario, qIdx, selfRecord, null);
        }

        if (answerRecord) {
          await renderPlayerRevealUI(room, scenario, qIdx, selfRecord, answerRecord);
        }
      }
    }
  }

  function renderPlayerQuestionUI(room, scenario, qIdx, selfRecord) {
    const tier = getTierForScenario(scenario);
    const total = getTotalQuestions(room);

    dom.questionCounter.textContent = `Vaka ${qIdx + 1} / ${total} • ${tier.label}`;
    renderQuestionDots(total, qIdx, selfRecord.answers || {});

    dom.scenarioIcon.textContent = scenario.icon;
    dom.scenarioDept.textContent = scenario.department;
    dom.difficultyBadge.className = `difficulty-badge ${tier.cssClass}`;
    dom.difficultyBadge.textContent = `${tier.badgeText} • +${tier.basePoints} Puan`;
    dom.scenarioText.textContent = scenario.scenario;

    dom.scenarioCard.classList.remove("shake-breach");
    dom.playerLockedBar.classList.add("hidden");
    dom.playerRevealCard.classList.add("hidden");
    dom.scoreDelta.classList.add("hidden");

    // 4 Seçeneği yalnızca DOM API + textContent ile oluştur (sıfır innerHTML)
    clearChildren(dom.optionsGrid);
    state.renderedOptions.forEach((optText, idx) => {
      const btn = createEl("button", "option-btn");
      btn.type = "button";
      btn.dataset.optionIndex = String(idx);

      const letterSpan = createEl("span", "option-letter", OPTION_LETTERS[idx]);
      const textSpan = createEl("span", "option-text", optText);
      btn.appendChild(letterSpan);
      btn.appendChild(textSpan);

      btn.addEventListener("click", () => onPlayerTapOption(optText));
      dom.optionsGrid.appendChild(btn);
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

  function updatePlayerHud(companyName, score, streak, hasShield, deltaInfo) {
    dom.hudCompanyName.textContent = companyName;
    dom.hudScore.textContent = formatNumber(score);

    const status = getSecurityStatus(score);
    dom.hudStatusBadge.textContent = status.label;
    dom.hudStatusBadge.className = `status-badge ${status.cls}`;

    const pct = Math.min(100, Math.max(3, (score / GAME_CFG.maxProgressScore) * 100));
    dom.securityBarFill.style.width = `${pct}%`;
    dom.securityBarFill.className = `security-bar-fill ${status.barCls}`;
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
    const scenario = getScenarioAt(room, qIdx);
    const selfRecord = room.players && room.players[state.playerId];
    if (!scenario || !selfRecord) return;

    // Anında kilitle — cevabı değiştiremez
    state.localSelectedText = selectedText;
    lockPlayerOptions(selectedText);
    window.SoundEngine.playClick();

    await submitPlayerChoice(room, scenario, qIdx, selfRecord, selectedText);
  }

  async function submitPlayerChoice(room, scenario, qIdx, selfRecord, selectedText) {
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

      // Web Crypto SHA-256 doğrulaması (düz metin doğru cevap kullanılmaz)
      const isCorrect = !isTimeout && (await SEC.verifyScenarioAnswer(scenario, selectedText));

      let score = Number(selfRecord.score);
      if (Number.isNaN(score)) score = GAME_CFG.startingScore;
      let streak = Number(selfRecord.streak) || 0;
      let hasShield = Boolean(selfRecord.hasShield);
      let shieldsUsed = Number(selfRecord.shieldsUsed) || 0;
      let correctCount = Number(selfRecord.correctCount) || 0;
      const prevAnswered = Number(selfRecord.answeredCount) || 0;
      const prevTotalTime = Number(selfRecord.totalReactionSec) || 0;

      let pointsDelta = 0;
      let speedBonus = 0;
      let outcome = "wrong";
      let shieldEarned = false;

      if (isCorrect) {
        speedBonus = Math.max(
          0,
          Math.min(GAME_CFG.maxSpeedBonus, Math.round((remainingSec / durSec) * GAME_CFG.maxSpeedBonus))
        );
        pointsDelta = tier.basePoints + speedBonus;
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
        pointsDelta = newScore - score; // genellikle -100
        score = newScore;
        outcome = isTimeout ? "timeout" : "wrong";
      }

      const answeredCount = prevAnswered + 1;
      const totalReactionSec = Number((prevTotalTime + reactionSec).toFixed(2));
      const avgTime = Number((totalReactionSec / answeredCount).toFixed(1));
      const rankTitle = getRankTier(score).shortTitle;

      const answerPayload = {
        selectedText: selectedText || "",
        isCorrect,
        pointsDelta,
        basePoints: isCorrect ? tier.basePoints : 0,
        speedBonus,
        outcome,
        shieldEarned,
        reactionSec,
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
    } finally {
      state.isSubmittingAnswer = false;
    }
  }

  async function renderPlayerRevealUI(room, scenario, qIdx, selfRecord, ans) {
    const tier = getTierForScenario(scenario);
    const correctText = await SEC.findCorrectOptionText(scenario);

    // Şıkları renklendir (doğru yeşil, yanlış seçilen kırmızı)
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

    // HUD'u yeni puan & kalkanla güncelle
    let deltaInfo = { text: "+0", cls: "shielded" };
    let cardCls = "fb-correct";
    let icon = "✅";
    let title = "Doğru Karar!";
    let pointsLine = "";

    if (ans.outcome === "correct") {
      cardCls = "fb-correct";
      icon = ans.shieldEarned ? "🛡️" : "✅";
      title = ans.shieldEarned ? "3 Seri! Güvenlik Kalkanı Kazandın!" : "Doğru Karar!";
      pointsLine = `+${ans.basePoints || tier.basePoints} (${tier.label}) + ${ans.speedBonus || 0} Hız = +${ans.pointsDelta} Puan`;
      deltaInfo = { text: `+${ans.pointsDelta}`, cls: "positive" };
    } else if (ans.outcome === "shielded") {
      cardCls = "fb-shield";
      icon = "🛡️";
      title = ans.selectedText ? "Güvenlik Kalkanı Kırıldı — Puan Korundu!" : "Süre Doldu — Kalkan Seni Korudu!";
      pointsLine = `0 Puan Kaybı (-${GAME_CFG.wrongPenalty} ceza engellendi)`;
      deltaInfo = { text: "🛡️ 0", cls: "shielded" };
    } else {
      cardCls = "fb-wrong";
      icon = ans.outcome === "timeout" ? "⏱️" : "🚨";
      title = ans.outcome === "timeout" ? "Süre Doldu! Veri Sızıntısı!" : "Veri Sızıntısı / Güvenlik İhlali!";
      pointsLine = `-${GAME_CFG.wrongPenalty} Güvenlik Puanı`;
      deltaInfo = { text: `-${GAME_CFG.wrongPenalty}`, cls: "negative" };
    }

    updatePlayerHud(
      selfRecord.companyName,
      selfRecord.score || 0,
      selfRecord.streak || 0,
      Boolean(selfRecord.hasShield),
      deltaInfo
    );

    // Reveal kartını doldur
    dom.playerRevealCard.className = `player-reveal-card ${cardCls}`;
    dom.revealIcon.textContent = icon;
    dom.revealTitle.textContent = title;
    dom.revealPoints.textContent = pointsLine;
    dom.revealShieldPill.textContent = selfRecord.hasShield
      ? "🛡️ Kalkan Aktif"
      : `🔥 Seri: ${selfRecord.streak || 0}/${GAME_CFG.streakForShield}`;
    dom.revealControl.textContent = `${scenario.controlCode} – ${scenario.controlTitle}`;
    dom.revealExplanation.textContent = scenario.explanation;

    // Ses & sarsıntı efektini her soru reveal'ında yalnızca 1 kez tetikle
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
    const total = getTotalQuestions(room);
    const score = Number(selfRecord.score) || 0;
    const correctCount = Number(selfRecord.correctCount) || 0;
    const accuracy = Math.round((correctCount / total) * 100);
    const avgTime = Number(selfRecord.avgTime) || 0;
    const shieldsUsed = Number(selfRecord.shieldsUsed) || 0;
    const rank = getRankTier(score);

    dom.resultHeroCard.className = `result-card glass-card ${rank.cls}`;
    dom.resultTierBadge.textContent = `ODA: ${room.roomCode} • ${rank.badge}`;
    dom.resultRankIcon.textContent = rank.icon;
    dom.resultRankTitle.textContent = rank.title;
    dom.resultPlayerMeta.textContent = `${selfRecord.playerName} • ${selfRecord.companyName}`;

    dom.resScore.textContent = formatNumber(score);
    dom.resAccuracy.textContent = `%${accuracy}`;
    dom.resCorrectRatio.textContent = `${correctCount} / ${total} Doğru`;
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
  //  YÖNETİCİ / PROJEKSİYON PANELİ (SHA-256 PIN + SENKRONİZE AKIŞ)
  // ============================================================================
  function syncAdminAuthUI() {
    const unlocked = state.isAdminUnlocked;
    dom.adminAuthBadge.className = `admin-auth-badge ${unlocked ? "unlocked" : "locked"}`;
    dom.adminAuthBadge.textContent = unlocked ? "🔓 Yönetici Modu Aktif" : "🔒 İzleyici Modu";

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

  async function handleCreateRoom() {
    if (!state.isAdminUnlocked) {
      state.pendingAdminAction = "createRoom";
      openPinModal();
      return;
    }

    try {
      const room = await window.RoomStore.createRoom();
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
    const totalQuestions = getTotalQuestions(room);
    const qIdx = Number(room.currentQuestion);

    // Mevcut soruyu cevaplayanların sayısı
    const answeredThisQuestion =
      qIdx >= 0
        ? players.filter((p) => p.answers && Object.prototype.hasOwnProperty.call(p.answers, String(qIdx))).length
        : 0;

    dom.lbJoinedCount.textContent = formatNumber(totalPlayers);
    dom.lbAnsweredCount.textContent = `${formatNumber(answeredThisQuestion)} / ${formatNumber(totalPlayers)}`;

    // 1. LOBİ AŞAMASI
    if (room.status === "lobby") {
      dom.adminRoomStatusPill.className = "room-state-pill state-waiting";
      dom.adminRoomStatusPill.textContent = "🟡 Lobi (Katılıma Açık)";

      dom.btnStartRoom.classList.remove("hidden");
      dom.btnRevealAnswer.classList.add("hidden");
      dom.btnNextQuestion.classList.add("hidden");
      dom.btnFinishRoom.classList.add("hidden");

      dom.adminLobbyStage.classList.remove("hidden");
      dom.adminPlayingStage.classList.add("hidden");
      dom.resultsPanel.classList.add("hidden");

      renderLobbyPlayers(players);
    }

    // 2. AKTİF OYUN AŞAMASI (answering / reveal)
    else if (room.status === "playing") {
      const scenario = getScenarioAt(room, qIdx);
      const tier = getTierForScenario(scenario);
      const isReveal = room.questionState === "reveal";
      const isLastQuestion = qIdx >= totalQuestions - 1;

      dom.adminRoomStatusPill.className = "room-state-pill state-active";
      dom.adminRoomStatusPill.textContent = isReveal
        ? `👁️ Soru ${qIdx + 1}/${totalQuestions} — Cevap Açıklandı`
        : `🟢 Soru ${qIdx + 1}/${totalQuestions} — Cevaplanıyor`;

      dom.btnStartRoom.classList.add("hidden");
      dom.btnRevealAnswer.classList.toggle("hidden", isReveal);
      dom.btnNextQuestion.classList.toggle("hidden", !isReveal || isLastQuestion);
      dom.btnFinishRoom.classList.remove("hidden");

      dom.adminLobbyStage.classList.add("hidden");
      dom.adminPlayingStage.classList.remove("hidden");
      dom.resultsPanel.classList.add("hidden");

      if (scenario) {
        dom.adminQCounter.textContent = `Vaka ${qIdx + 1} / ${totalQuestions}`;
        dom.adminQDept.textContent = `${scenario.icon} ${scenario.department}`;
        dom.adminQDiff.className = `difficulty-badge ${tier.cssClass}`;
        dom.adminQDiff.textContent = `${tier.badgeText} • +${tier.basePoints} Puan (${tier.durationSec} sn)`;
        dom.adminQScenario.textContent = scenario.scenario;
        dom.adminQAnsweredRatio.textContent = `${formatNumber(answeredThisQuestion)} / ${formatNumber(totalPlayers)}`;

        if (!isReveal) {
          dom.adminQStatusNote.textContent =
            "📱 4 seçenek her öğrencinin telefonunda karıştırılmış olarak gösteriliyor. Tüm oyuncular cevapladığında veya süre dolduğunda cevap otomatik açılır.";
          dom.adminRevealGrid.classList.add("hidden");

          // Herkes cevapladıysa otomatik olarak "reveal" aşamasına geç!
          const autoKey = `${room.roomCode}:${qIdx}`;
          if (
            state.isAdminUnlocked &&
            totalPlayers > 0 &&
            answeredThisQuestion >= totalPlayers &&
            state.adminAutoRevealKey !== autoKey
          ) {
            state.adminAutoRevealKey = autoKey;
            window.RoomStore.revealQuestion(room.roomCode).catch(() => {});
          }
        } else {
          dom.adminQStatusNote.textContent = isLastQuestion
            ? "🏁 Son soru açıklandı! Final podyumunu göstermek için 'Oyunu Bitir / Sonuçları Göster' butonuna basın."
            : "✅ Cevap açıklandı! Bir sonraki soruya geçmek için 'Sonraki Soru' butonuna basın.";
          dom.adminRevealGrid.classList.remove("hidden");

          // Doğru cevabı SHA-256 ile bulup göster
          const revealKey = `${room.roomCode}:${qIdx}`;
          if (state.adminRevealRenderedKey !== revealKey) {
            state.adminRevealRenderedKey = revealKey;
            const correctText = await SEC.findCorrectOptionText(scenario);
            dom.adminCorrectAnswerText.textContent = correctText;
            dom.adminRevealControl.textContent = `${scenario.controlCode} – ${scenario.controlTitle}`;
            dom.adminRevealExplanation.textContent = scenario.explanation;
          }

          renderTop5Leaderboard(players);
        }
      }
    }

    // 3. FİNAL PODYUM AŞAMASI
    else if (room.status === "finished") {
      dom.adminRoomStatusPill.className = "room-state-pill state-finished";
      dom.adminRoomStatusPill.textContent = "🏁 Oyun Tamamlandı";

      dom.btnStartRoom.classList.add("hidden");
      dom.btnRevealAnswer.classList.add("hidden");
      dom.btnNextQuestion.classList.add("hidden");
      dom.btnFinishRoom.classList.add("hidden");

      dom.adminLobbyStage.classList.add("hidden");
      dom.adminPlayingStage.classList.add("hidden");
      dom.resultsPanel.classList.remove("hidden");

      const sorted = window.RoomUtils.sortPlayersByScore(players);
      renderFinalLeaderboard(sorted, totalQuestions);

      if (state.adminPrevStatus && state.adminPrevStatus !== "finished" && sorted.length > 0) {
        window.SoundEngine.playFinish(true);
        launchConfetti();
      }
    }

    state.adminPrevStatus = room.status;
  }

  // Sıfır innerHTML: Tüm dinamik oyuncu kartları DOM API + textContent ile kurulur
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
      const company = createEl("span", "lobby-chip-company", p.companyName);
      company.title = p.companyName || "";
      const badge = createEl("span", "lobby-chip-status chip-waiting", "Hazır ✓");
      top.appendChild(company);
      top.appendChild(badge);

      const player = createEl("span", "lobby-chip-player", p.playerName);
      player.title = p.playerName || "";

      chip.appendChild(top);
      chip.appendChild(player);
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
      const rankText = rank === 1 ? "🥇 1" : rank === 2 ? "🥈 2" : rank === 3 ? "🥉 3" : String(rank);
      const pill = createEl("span", `rank-pill ${rankCls}`, rankText);

      const names = createEl("div", "top5-names");
      names.appendChild(createEl("span", "top5-company", p.companyName));
      names.appendChild(createEl("span", "top5-player", p.playerName));

      left.appendChild(pill);
      left.appendChild(names);

      const scoreEl = createEl("strong", "top5-score", formatNumber(p.score || 0));

      row.appendChild(left);
      row.appendChild(scoreEl);
      dom.adminTop5List.appendChild(row);
    });
  }

  function renderFinalLeaderboard(sortedPlayers, totalQuestions) {
    dom.resultsCountTag.textContent = `${formatNumber(sortedPlayers.length)} Katılımcı`;
    renderPodium(sortedPlayers, totalQuestions);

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
      const rankLabel = rank === 1 ? "🥇 1" : rank === 2 ? "🥈 2" : rank === 3 ? "🥉 3" : String(rank);
      tdRank.appendChild(createEl("span", `rank-pill ${rankCls}`, rankLabel));

      const tdCompany = createEl("td", "cell-company", entry.companyName);
      const tdPlayer = createEl("td", "cell-player", entry.playerName);
      const tdScore = createEl("td", "col-num cell-score", formatNumber(entry.score || 0));

      const acc = Math.round(((Number(entry.correctCount) || 0) / totalQuestions) * 100);
      const tdAcc = createEl("td", "col-num cell-acc", `%${acc}`);

      const tdMeta = createEl("td", "col-hide-sm");
      const avgTimeText = typeof entry.avgTime === "number" && entry.avgTime > 0 ? `${entry.avgTime.toFixed(1)} sn` : "-";
      const titleText = entry.rankTitle || getRankTier(entry.score || 0).shortTitle;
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

  function renderPodium(entries, totalQuestions) {
    clearChildren(dom.podiumContainer);
    const slots = [
      { rank: 1, medal: "👑", entry: entries[0] },
      { rank: 2, medal: "🥈", entry: entries[1] },
      { rank: 3, medal: "🥉", entry: entries[2] }
    ];

    slots.forEach(({ rank, medal, entry }) => {
      if (!entry) {
        const emptyCard = createEl("div", `podium-card rank-${rank} podium-empty`);
        emptyCard.appendChild(createEl("span", "podium-medal", medal));
        emptyCard.appendChild(createEl("span", "podium-player", `${rank}. Sıra Boş`));
        dom.podiumContainer.appendChild(emptyCard);
        return;
      }

      const acc = Math.round(((Number(entry.correctCount) || 0) / totalQuestions) * 100);
      const card = createEl("div", `podium-card rank-${rank}`);
      card.appendChild(createEl("span", "podium-medal", medal));
      const compEl = createEl("div", "podium-company", entry.companyName);
      compEl.title = entry.companyName || "";
      const plyEl = createEl("div", "podium-player", entry.playerName);
      plyEl.title = entry.playerName || "";
      card.appendChild(compEl);
      card.appendChild(plyEl);
      card.appendChild(createEl("div", "podium-score", formatNumber(entry.score || 0)));
      card.appendChild(createEl("span", "podium-acc", `%${acc} Doğruluk`));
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

    if (pending === "createRoom") {
      handleCreateRoom();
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

    // Canlı sıkı girdi temizleme (yalnızca harf, rakam, boşluk; en fazla 25 karakter)
    dom.inputRoomCode.addEventListener("input", () => {
      dom.inputRoomCode.value = dom.inputRoomCode.value.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 10);
    });
    dom.inputPlayerName.addEventListener("input", () => {
      dom.inputPlayerName.value = SEC.filterLiveInput(dom.inputPlayerName.value, 25);
    });
    dom.inputCompanyName.addEventListener("input", () => {
      dom.inputCompanyName.value = SEC.filterLiveInput(dom.inputCompanyName.value, 25);
    });

    // Klavye kısayolları (1-4 veya A-D)
    window.addEventListener("keydown", (e) => {
      const room = state.playerRoomData;
      if (
        state.activeView === "game" &&
        room &&
        room.status === "playing" &&
        room.questionState === "answering" &&
        !state.localSelectedText
      ) {
        const key = e.key.toUpperCase();
        if ((key === "1" || key === "A") && state.renderedOptions[0]) onPlayerTapOption(state.renderedOptions[0]);
        else if ((key === "2" || key === "B") && state.renderedOptions[1]) onPlayerTapOption(state.renderedOptions[1]);
        else if ((key === "3" || key === "C") && state.renderedOptions[2]) onPlayerTapOption(state.renderedOptions[2]);
        else if ((key === "4" || key === "D") && state.renderedOptions[3]) onPlayerTapOption(state.renderedOptions[3]);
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

    // Yönetici Kontrolleri
    dom.btnUnlockAdmin.addEventListener("click", openPinModal);
    dom.btnLockAdmin.addEventListener("click", () => {
      state.isAdminUnlocked = false;
      try {
        sessionStorage.removeItem(HOST_AUTH_KEY);
      } catch (_) {}
      window.SoundEngine.playClick();
      syncAdminAuthUI();
    });

    dom.btnCreateRoom.addEventListener("click", handleCreateRoom);
    dom.btnEmptyCreateRoom.addEventListener("click", handleCreateRoom);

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

    // Oyunu Başlat (Soru 1: currentQuestion = 0, questionState = "answering")
    dom.btnStartRoom.addEventListener("click", async () => {
      if (!state.isAdminUnlocked || !state.adminRoomData) return;
      const firstScenario = getScenarioAt(state.adminRoomData, 0);
      const tier = getTierForScenario(firstScenario);
      state.adminAutoRevealKey = "";
      window.SoundEngine.playShieldGain();
      await window.RoomStore.startGame(state.adminRoomCode, tier.durationSec);
    });

    // Cevabı Göster (questionState = "reveal")
    dom.btnRevealAnswer.addEventListener("click", async () => {
      if (!state.isAdminUnlocked || !state.adminRoomData) return;
      state.adminAutoRevealKey = `${state.adminRoomCode}:${state.adminRoomData.currentQuestion}`;
      window.SoundEngine.playClick();
      await window.RoomStore.revealQuestion(state.adminRoomCode);
    });

    // Sonraki Soru (currentQuestion + 1, questionState = "answering")
    dom.btnNextQuestion.addEventListener("click", async () => {
      if (!state.isAdminUnlocked || !state.adminRoomData) return;
      const nextIdx = Number(state.adminRoomData.currentQuestion) + 1;
      const total = getTotalQuestions(state.adminRoomData);
      if (nextIdx >= total) {
        await window.RoomStore.finishRoom(state.adminRoomCode);
        return;
      }
      const nextScenario = getScenarioAt(state.adminRoomData, nextIdx);
      const tier = getTierForScenario(nextScenario);
      state.adminAutoRevealKey = "";
      window.SoundEngine.playShieldGain();
      await window.RoomStore.nextQuestion(state.adminRoomCode, nextIdx, tier.durationSec);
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
        dom.btnCopyLink.textContent = "✅ Link Kopyalandı!";
        setTimeout(() => {
          dom.btnCopyLink.textContent = "📋 Katılım Linkini Kopyala";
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
    syncSoundIcon();
    bindEvents();
    window.RoomStore.subscribeStatus(applyConnectionStatus);

    try {
      const savedPlayer = sessionStorage.getItem("iso_player_name");
      const savedCompany = sessionStorage.getItem("iso_company_name");
      if (savedPlayer) dom.inputPlayerName.value = SEC.sanitizeDisplayName(savedPlayer, 25);
      if (savedCompany) dom.inputCompanyName.value = SEC.sanitizeDisplayName(savedCompany, 25);
    } catch (_) {}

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
