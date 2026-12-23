/**
 * ============================================================================
 *  5 ETKİLEŞİMLİ, MOBİL ÖNCELİKLİ GÖRSEL MİNİ OYUN MODÜLÜ
 *  - Tamamen dokunmatik uyumlu (tap-to-rotate / tap-to-select / tap-to-place)
 *  - Temiz inline SVG (createElementNS) + Sıfır innerHTML (Sıkı XSS koruması)
 *  - Sıfır kafa karışıklığı: Her oyunda 1 satır Türkçe yönerge hapı & yüksek kontrast
 *  - Web Audio API ses efektleri ile entegre
 * ============================================================================
 */

(function () {
  const SVG_NS = "http://www.w3.org/2000/svg";

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function svgEl(tag, attrs = {}, text = null) {
    const node = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs).forEach((k) => node.setAttribute(k, String(attrs[k])));
    if (text !== null && text !== undefined) node.textContent = String(text);
    return node;
  }

  function clearNode(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function createInstructionPill(text) {
    const pill = el("div", "mg-instruction-pill");
    pill.setAttribute("role", "note");
    pill.appendChild(el("span", "mg-instruction-text", text));
    return pill;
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

  // ==========================================================================
  //  MİNİ OYUN META VERİLERİ
  // ==========================================================================
  const MINI_GAMES = [
    {
      id: "mg-pipe",
      type: "minigame",
      title: "Ağ Şifreleme Yapbozu",
      controlCode: "A.13.2.1",
      controlTitle: "Bilgi Transfer Politikaları ve Prosedürleri",
      department: "Ağ Güvenliği Operasyonu",
      icon: "🔌",
      durationSec: 45,
      basePoints: 200,
      maxSpeedBonus: 100,
      brief:
        "Şirket sunucusundan Banka merkezine kesintisiz ve şifreli bir veri tüneli kur! Boru parçalarına dokunarak 90° döndür ve yeşil hattı tamamla.",
      revealSummary:
        "Şirket → Banka şifreli tüneli kesintisiz bağlandı! Hassas veri transferleri her zaman şifreli ve onaylı ağ yollarından yapılmalıdır.",
      explanation:
        "A.13.2.1 gereği kurum içi ve dışına yapılan tüm bilgi transferleri şifreleme ve onaylı iletişim prosedürleriyle korunmalıdır."
    },
    {
      id: "mg-office",
      type: "minigame",
      title: "Ofis Güvenlik Denetimi",
      controlCode: "A.9.3.1 • A.9.4.1–2 • A.13.2.1–4",
      controlTitle: "Ofis Güvenlik Denetimi & Oltalama Savunması",
      department: "Büyük Ofis Denetimi",
      icon: "🔍",
      durationSec: 75,
      basePoints: 600,
      maxSpeedBonus: 80,
      brief:
        "75 saniyede ofisteki 6 kritik ISO 27001 güvenlik açığını bulup kapat (+100 Puan/Açık)! Ekrana düşen sahte ödül ve oltalama tuzaklarına kanma: Sil & Bildir (+75 Puan)!",
      revealSummary:
        "6 Kritik Açık: 1) Parola Post-it (A.9.3.1), 2) Kilitsiz Ekran (A.9.4.2), 3) Şifresiz USB (A.13.2.1), 4) Açık İK Maaş Dosyası (A.9.4.1), 5) Kişisel WhatsApp Web (A.13.2.3), 6) İmzasız Stajyer NDA (A.13.2.4) + Oltalama Tuzakları!",
      explanation:
        "Gerçek ofis ortamında parola güvenliği, ekran kilidi, yetkili erişim, şifreli medya, kurumsal mesajlaşma ve NDA kontrolleri birlikte uygulanmalı; oltalama bildirimleri mutlaka raporlanmalıdır."
    },
    {
      id: "mg-server",
      type: "minigame",
      title: "Sunucu & Yedekleme Mimarisi",
      controlCode: "Fiziksel & Teknik Güvenlik",
      controlTitle: "Sunucu Koruması ve Uzak Yedekleme (Off-site Backup)",
      department: "Altyapı & İş Sürekliliği",
      icon: "🔥",
      durationSec: 50,
      basePoints: 220,
      maxSpeedBonus: 50,
      brief:
        "4 kritik ekipmanı doğru bölgelere yerleştirip 'Sistemi Test Et' ile yangın tatbikatını başlat! Önce bir ekipmana, sonra hedef bölgeye dokun.",
      revealSummary:
        "Doğru Mimari: Ana Sunucu + Yangın Söndürme Sistemi + Biyometrik Kilit → Ana Sunucu Odası'nda; Yedekleme (Backup) → Uzak Yedekleme Merkezi'nde (Off-site) olmalıdır.",
      explanation:
        "Yedeklerin ana sunucuyla aynı fiziksel odada tutulması yangın veya felaket anında tüm kurumsal verinin kaybolmasına yol açar."
    },
    {
      id: "mg-pipeline",
      type: "minigame",
      title: "Güvenli Yayın Hattı",
      controlCode: "A.14.2.7 – A.14.2.9",
      controlTitle: "Dış Geliştirme, Güvenlik Testi ve Kabul Testi Sırası",
      department: "Güvenli Yazılım Yaşam Döngüsü",
      icon: "🚀",
      durationSec: 45,
      basePoints: 200,
      maxSpeedBonus: 50,
      brief:
        "Dış geliştirme ile Canlıya Al arasına 3 güvenlik kapısını doğru ISO 27001 sırasıyla yerleştir! Kartlara dokunarak 1 → 2 → 3 sırasını kur.",
      revealSummary:
        "Doğru Sıra: 1. Kod İnceleme (A.14.2.7) → 2. Güvenlik Testi / Pentest (A.14.2.8) → 3. Kabul Testi / UAT (A.14.2.9) → Canlıya Al.",
      explanation:
        "Dışarıdan geliştirilen yazılımlar önce kod denetiminden (A.14.2.7), ardından güvenlik/sızma testinden (A.14.2.8) ve son olarak kabul testinden (A.14.2.9) geçmelidir."
    },
    {
      id: "mg-phishing",
      type: "minigame",
      title: "Hızlı Oltalama Avcısı",
      controlCode: "A.13.2.3",
      controlTitle: "Elektronik Mesajlaşma Güvenliği",
      department: "Siber Savunma Merkezi (SOC)",
      icon: "🎣",
      durationSec: 45,
      basePoints: 200,
      maxSpeedBonus: 50,
      brief:
        "Gelen 5 mesajı hızla analiz et! Güvenli kurumsal iletileri onayla (Güvenli ✅), oltalama ve yetkisiz veri taleplerini engelle (Engelle 🛡️).",
      revealSummary:
        "Şüpheli alan adları (banka-giris99.xyz), kişisel WhatsApp T.C. kimlik talepleri ve Gmail üzerinden parola/2FA istekleri engellenmeli; yalnızca kurum onaylı şifreli kanallar kullanılmalıdır.",
      explanation:
        "A.13.2.3, elektronik mesajlaşmada sahte göndericilere, oltalama bağlantılarına ve yetkisiz kişisel kanallardan veri sızdırılmasına karşı koruma gerektirir."
    }
  ];

  // ==========================================================================
  //  1. AĞ ŞİFRELEME YAPBOZU (3×3 DÖNDÜRÜLEBİLİR SVG BORU AĞI — A.13.2.1)
  // ==========================================================================
  // Portlar: 0 = Kuzey (N), 1 = Doğu (E), 2 = Güney (S), 3 = Batı (W)
  const PIPE_BASE_PORTS = {
    straight: [1, 3], // E-W
    corner: [1, 2],   // E-S
    tee: [0, 1, 2]    // N-E-S
  };

  function getRotatedPorts(type, rot) {
    const base = PIPE_BASE_PORTS[type] || [1, 3];
    const r = ((rot % 4) + 4) % 4;
    return base.map((p) => (p + r) % 4);
  }

  function createPipeGridInitial() {
    // 3x3 ızgara: Şirket (0,0 Batı) -> Banka (2,2 Doğu) garanti çözülebilir düzen
    // Çözüm yolu: (0,0) E-W -> (0,1) W-S -> (1,1) N-E -> (1,2) W-S -> (2,2) N-E
    return [
      { row: 0, col: 0, type: "straight", rot: 1 },
      { row: 0, col: 1, type: "corner", rot: 3 },
      { row: 0, col: 2, type: "corner", rot: 2 },
      { row: 1, col: 0, type: "tee", rot: 0 },
      { row: 1, col: 1, type: "corner", rot: 1 },
      { row: 1, col: 2, type: "corner", rot: 0 },
      { row: 2, col: 0, type: "corner", rot: 1 },
      { row: 2, col: 1, type: "straight", rot: 1 },
      { row: 2, col: 2, type: "corner", rot: 2 }
    ];
  }

  function evaluatePipeNetwork(cells) {
    const energized = new Set();
    const startPorts = getRotatedPorts(cells[0].type, cells[0].rot);
    if (!startPorts.includes(3)) {
      return { energized, solved: false };
    }

    const queue = [0];
    energized.add(0);
    const dirs = [
      { port: 0, opp: 2, dr: -1, dc: 0 },
      { port: 1, opp: 3, dr: 0, dc: 1 },
      { port: 2, opp: 0, dr: 1, dc: 0 },
      { port: 3, opp: 1, dr: 0, dc: -1 }
    ];

    while (queue.length > 0) {
      const idx = queue.shift();
      const cell = cells[idx];
      const ports = getRotatedPorts(cell.type, cell.rot);

      for (const d of dirs) {
        if (!ports.includes(d.port)) continue;
        const nr = cell.row + d.dr;
        const nc = cell.col + d.dc;
        if (nr < 0 || nr > 2 || nc < 0 || nc > 2) continue;
        const nIdx = nr * 3 + nc;
        if (energized.has(nIdx)) continue;
        const nPorts = getRotatedPorts(cells[nIdx].type, cells[nIdx].rot);
        if (nPorts.includes(d.opp)) {
          energized.add(nIdx);
          queue.push(nIdx);
        }
      }
    }

    const endPorts = getRotatedPorts(cells[8].type, cells[8].rot);
    const solved = energized.has(8) && endPorts.includes(1);
    return { energized, solved };
  }

  function buildPipeTileSvg(type, rot, isEnergized) {
    const svg = svgEl("svg", {
      viewBox: "0 0 100 100",
      class: "pipe-tile-svg",
      "aria-hidden": "true"
    });

    // Köşe sabitleme noktaları (cyber-arcade panel dokusu)
    const rivetColor = isEnergized ? "rgba(52, 211, 153, 0.45)" : "rgba(148, 163, 184, 0.22)";
    [
      [11, 11],
      [89, 11],
      [11, 89],
      [89, 89]
    ].forEach(([cx, cy]) => {
      svg.appendChild(svgEl("circle", { cx: String(cx), cy: String(cy), r: "2.4", fill: rivetColor }));
    });

    const g = svgEl("g", {
      transform: `rotate(${(rot % 4) * 90} 50 50)`
    });

    const casingStroke = isEnergized ? "#047857" : "#1E293B";
    const mainStroke = isEnergized ? "#10B981" : "#475569";
    const coreStroke = isEnergized ? "#A7F3D0" : "#94A3B8";

    function addPath(d) {
      g.appendChild(
        svgEl("path", {
          d,
          fill: "none",
          stroke: casingStroke,
          "stroke-width": "32",
          "stroke-linecap": "butt",
          "stroke-linejoin": "round"
        })
      );
      g.appendChild(
        svgEl("path", {
          d,
          fill: "none",
          stroke: mainStroke,
          "stroke-width": "22",
          "stroke-linecap": "butt",
          "stroke-linejoin": "round"
        })
      );
      g.appendChild(
        svgEl("path", {
          d,
          fill: "none",
          stroke: coreStroke,
          "stroke-width": isEnergized ? "7" : "3.5",
          "stroke-dasharray": isEnergized ? "10 8" : "none",
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
          class: isEnergized ? "pipe-flow-core" : ""
        })
      );
    }

    if (type === "straight") {
      addPath("M 0 50 L 100 50");
    } else if (type === "corner") {
      addPath("M 100 50 Q 50 50 50 100");
    } else if (type === "tee") {
      addPath("M 50 0 L 50 100");
      addPath("M 50 50 L 100 50");
    }

    // Merkez düğüm bağlantısı
    g.appendChild(
      svgEl("circle", {
        cx: "50",
        cy: "50",
        r: "12",
        fill: isEnergized ? "#059669" : "#1E293B",
        stroke: isEnergized ? "#6EE7B7" : "#64748B",
        "stroke-width": "3.5"
      })
    );
    if (isEnergized) {
      g.appendChild(
        svgEl("circle", {
          cx: "50",
          cy: "50",
          r: "4.5",
          fill: "#ECFDF5"
        })
      );
    }

    svg.appendChild(g);
    return svg;
  }

  function mountPipePuzzle(container, meta, ctx) {
    clearNode(container);
    const cells = createPipeGridInitial();
    let moves = 0;
    let locked = ctx.locked;

    const root = el("div", "mg-pipe-wrap");

    // 1 Satırlık Net Türkçe Yönerge Hapı
    root.appendChild(createInstructionPill("👆 Borulara dokunarak döndür ve Şirket ile Banka'yı bağla!"));

    const topBar = el("div", "mg-status-row");
    const statusChip = el("span", "mg-chip mg-chip-cyan", "🔌 Hat Bekleniyor");
    const movesChip = el("span", "mg-chip", "Hamle: 0");
    topBar.appendChild(statusChip);
    topBar.appendChild(movesChip);
    root.appendChild(topBar);

    const boardFrame = el("div", "pipe-board-frame");
    const arena = el("div", "pipe-arena");

    // Sol Giriş: 🏢 ŞİRKET (3 satırlı rayda 1. satıra piksel hassasiyetinde hizalı)
    const leftRail = el("div", "pipe-rail pipe-rail-left");
    const startGroup = el("div", "pipe-rail-group pipe-rail-start");
    const startBadge = el("div", "pipe-endpoint pipe-start");
    startBadge.appendChild(el("span", "pipe-ep-icon", "🏢"));
    startBadge.appendChild(el("span", "pipe-ep-label", "ŞİRKET"));
    const startBridge = el("div", "pipe-bridge pipe-bridge-in");
    startBridge.appendChild(el("span", "pipe-bridge-line"));
    startBridge.appendChild(el("span", "pipe-bridge-arrow", "▸"));
    startGroup.appendChild(startBadge);
    startGroup.appendChild(startBridge);
    leftRail.appendChild(startGroup);

    // 3×3 Chunky Boru Izgarası
    const grid = el("div", "pipe-grid");
    const tileButtons = cells.map((cell, idx) => {
      const btn = el("button", "pipe-tile-btn");
      btn.type = "button";
      btn.setAttribute("aria-label", `Ağ parçası ${idx + 1}, saat yönünde döndürmek için dokun`);
      btn.addEventListener("click", () => {
        if (locked) return;
        cell.rot = (cell.rot + 1) % 4;
        moves += 1;
        movesChip.textContent = `Hamle: ${moves}`;
        window.SoundEngine.playRotate();
        renderBoard();
      });
      grid.appendChild(btn);
      return btn;
    });

    // Sağ Çıkış: 🏦 BANKA (3 satırlı rayda 3. satıra piksel hassasiyetinde hizalı)
    const rightRail = el("div", "pipe-rail pipe-rail-right");
    const endGroup = el("div", "pipe-rail-group pipe-rail-end");
    const endBridge = el("div", "pipe-bridge pipe-bridge-out");
    endBridge.appendChild(el("span", "pipe-bridge-line"));
    endBridge.appendChild(el("span", "pipe-bridge-arrow", "▸"));
    const endBadge = el("div", "pipe-endpoint pipe-end");
    endBadge.appendChild(el("span", "pipe-ep-icon", "🏦"));
    endBadge.appendChild(el("span", "pipe-ep-label", "BANKA"));
    endGroup.appendChild(endBridge);
    endGroup.appendChild(endBadge);
    rightRail.appendChild(endGroup);

    arena.appendChild(leftRail);
    arena.appendChild(grid);
    arena.appendChild(rightRail);
    boardFrame.appendChild(arena);
    root.appendChild(boardFrame);

    function renderBoard() {
      const { energized, solved } = evaluatePipeNetwork(cells);
      const startActive = energized.has(0);
      startBadge.classList.toggle("active", startActive);
      startBridge.classList.toggle("active", startActive);
      endBadge.classList.toggle("active", solved);
      endBridge.classList.toggle("active", solved);

      if (!solved) {
        statusChip.className = startActive ? "mg-chip mg-chip-emerald" : "mg-chip mg-chip-cyan";
        statusChip.textContent = startActive
          ? `⚡ Bağlı Parça: ${energized.size} — Banka'ya ulaştır!`
          : "🔌 Şirket girişini (sol üst) bağla";
      }

      cells.forEach((cell, idx) => {
        const btn = tileButtons[idx];
        const isOn = energized.has(idx);
        btn.classList.toggle("energized", isOn);
        btn.disabled = locked || solved;
        clearNode(btn);
        btn.appendChild(buildPipeTileSvg(cell.type, cell.rot, isOn));
      });

      if (solved && !locked) {
        locked = true;
        statusChip.className = "mg-chip mg-chip-emerald";
        statusChip.textContent = "🔐 Şifreli Tünel Kuruldu!";
        window.SoundEngine.playPuzzleSolve();

        const remSec = ctx.getRemainingSec();
        const speedBonus = Math.max(
          0,
          Math.min(meta.maxSpeedBonus, Math.round((remSec / meta.durationSec) * meta.maxSpeedBonus))
        );
        ctx.onComplete({
          success: true,
          basePoints: meta.basePoints,
          speedBonus,
          penalty: 0,
          summary: `${moves} hamlede şifreli ağ hattı kuruldu!`
        });
      }
    }

    renderBoard();
    container.appendChild(root);

    return {
      lock() {
        locked = true;
        tileButtons.forEach((b) => {
          b.disabled = true;
        });
      }
    };
  }

  // ==========================================================================
  //  2. OFİS GÜVENLİK DENETİMİ (75 sn • 6 ISO AÇIĞI + MODERN PUSH TUZAKLARI)
  // ==========================================================================
  const OFFICE_HAZARDS = [
    { id: "sticky-note", code: "A.9.3.1", label: "Parola Post-it", fx: 51, fy: 23 },
    { id: "unlocked-pc", code: "A.9.4.2", label: "Kilitsiz Ekran", fx: 26, fy: 28 },
    { id: "usb-drive", code: "A.13.2.1", label: "Şifresiz USB", fx: 22, fy: 72 },
    { id: "salary-sheet", code: "A.9.4.1", label: "İK Maaş Dosyası", fx: 82, fy: 76 },
    { id: "whatsapp-web", code: "A.13.2.3", label: "WhatsApp Ekranı", fx: 80, fy: 29 },
    { id: "intern-nda", code: "A.13.2.4", label: "İmzasız NDA", fx: 50, fy: 72 }
  ];

  const SCAM_POPUPS = [
    {
      id: "scam-iphone",
      appIcon: "🎁",
      appName: "Şanslı Çalışan Çekilişi",
      title: "Yeni iPhone 16 Pro Max Kazandınız!",
      sub: "60 saniye içinde kurumsal hesabınızla ödülünüzü onaylayın.",
      trapLabel: "Ödülü Al",
      safeLabel: "Sil & Bildir 🛡️"
    },
    {
      id: "scam-car",
      appIcon: "🚗",
      appName: "Özel Kampanya Bildirimi",
      title: "Ücretsiz Araç Çekilişi — Hemen Al!",
      sub: "Teslimat formunu doldurmak için kurumsal şifrenizle giriş yapın.",
      trapLabel: "Ödülü Al",
      safeLabel: "Sil & Bildir 🛡️"
    },
    {
      id: "scam-email",
      appIcon: "📧",
      appName: "bt-acil@posta-dogrula99.xyz",
      title: "ACİL: E-postanız Kapanıyor!",
      sub: "Hesabınızı korumak için parolanızı 5 dk içinde doğrulayın.",
      trapLabel: "Doğrula & Aç",
      safeLabel: "Sil & Bildir 🛡️"
    },
    {
      id: "scam-refund",
      appIcon: "💰",
      appName: "Finans İade Merkezi",
      title: "50.000 TL İade Hesabınızda Bekliyor",
      sub: "Tutarı aktarmak için hemen kart ve giriş bilgilerinizi onaylayın.",
      trapLabel: "Ödülü Al",
      safeLabel: "Sil & Bildir 🛡️"
    }
  ];

  const SCAM_SCHEDULE_SEC = [10, 25, 42, 58];
  const SCAM_TTL_MS = 8000;

  function mountOfficeSpotGame(container, meta, ctx) {
    clearNode(container);
    const found = new Set();
    let wrongTaps = 0;
    let scamsBlocked = 0;
    let scamsFallen = 0;
    let locked = ctx.locked;
    let destroyed = false;

    const scheduledTimers = [];
    let activePopupDismissTimer = null;
    let glitchTimer = null;

    // Sabit üst ekran iOS/Android push bildirim yuvası & kırmızı glitch katmanı
    const popupHost = el("div", "scam-popup-host");
    const glitchOverlay = el("div", "hack-glitch-overlay hidden");
    const glitchBox = el("div", "hack-glitch-box");
    glitchBox.appendChild(el("div", "hack-glitch-title", "💀 HACKLENDİNİZ!"));
    glitchBox.appendChild(el("div", "hack-glitch-sub", "Oltalama tuzağına düştünüz (-100 Puan)"));
    glitchOverlay.appendChild(glitchBox);

    document.body.appendChild(popupHost);
    document.body.appendChild(glitchOverlay);

    function computeLiveScore() {
      const hazardPts = found.size * 100;
      const phishBonus = scamsBlocked * 75;
      const scamPen = scamsFallen * 100;
      const tapPen = wrongTaps * 15;
      return hazardPts + phishBonus - scamPen - tapPen;
    }

    const root = el("div", "mg-office-wrap");

    // 1 Satırlık Net Türkçe Yönerge Hapı
    root.appendChild(createInstructionPill("👆 Ofisteki 6 güvenlik açığına dokun, sahte bildirimleri engelle!"));

    const topBar = el("div", "mg-status-row");
    const foundChip = el("span", "mg-chip mg-chip-cyan", "Açıklar: 0 / 6");
    const liveScoreChip = el("span", "mg-chip mg-chip-gold", "Tur Puanı: 0");
    const phishStatChip = el("span", "mg-chip", "🛡️ Engellenen: 0");
    topBar.appendChild(foundChip);
    topBar.appendChild(liveScoreChip);
    topBar.appendChild(phishStatChip);
    root.appendChild(topBar);

    const toast = el("div", "mg-toast hidden");
    root.appendChild(toast);

    function showToast(text, isBad) {
      toast.textContent = text;
      toast.className = `mg-toast ${isBad ? "toast-bad" : "toast-good"}`;
    }

    function updateStatusChips() {
      foundChip.textContent = `Açıklar: ${found.size} / ${OFFICE_HAZARDS.length}`;
      const net = computeLiveScore();
      liveScoreChip.textContent = `Tur Puanı: ${net >= 0 ? "+" : ""}${net}`;
      liveScoreChip.className = `mg-chip ${net < 0 ? "mg-chip-coral" : "mg-chip-gold"}`;
      phishStatChip.textContent = `🛡️ Engellenen: ${scamsBlocked}`;
      if (scamsBlocked > 0) phishStatChip.className = "mg-chip mg-chip-emerald";
    }

    // Modern, Ferah, Çakışmasız Flat-Vector Ofis Sahnesi (viewBox 680x410)
    const sceneWrap = el("div", "office-scene-frame");
    const floatLayer = el("div", "office-float-layer");

    function spawnFloatBadge(hazard) {
      const badge = el("div", "office-float-badge", `+100 • ${hazard.code}`);
      badge.style.left = `${hazard.fx}%`;
      badge.style.top = `${hazard.fy}%`;
      floatLayer.appendChild(badge);
      const t = setTimeout(() => {
        if (badge.parentNode) badge.parentNode.removeChild(badge);
      }, 1150);
      scheduledTimers.push(t);
    }

    const svg = svgEl("svg", {
      viewBox: "0 0 680 410",
      class: "office-scene-svg",
      role: "img",
      "aria-label": "6 güvenlik açığı içeren modern ofis masası sahnesi"
    });

    // Temiz Mimari Arka Plan (Duvar + Ferah Masa Yüzeyi)
    svg.appendChild(svgEl("rect", { x: "0", y: "0", width: "680", height: "410", rx: "16", fill: "#0D1526" }));
    // Duvar akustik panel vurgusu (sade, göz yormaz)
    svg.appendChild(svgEl("rect", { x: "18", y: "16", width: "644", height: "194", rx: "12", fill: "#111C33", stroke: "rgba(148,163,184,0.1)", "stroke-width": "1" }));
    // Masa yüzeyi & ön kenar
    svg.appendChild(svgEl("rect", { x: "0", y: "218", width: "680", height: "192", fill: "#15223B" }));
    svg.appendChild(svgEl("rect", { x: "0", y: "216", width: "680", height: "5", fill: "#233559" }));
    // Minimal masa altı matı
    svg.appendChild(svgEl("rect", { x: "70", y: "230", width: "592", height: "168", rx: "14", fill: "#101A2F", stroke: "rgba(148,163,184,0.08)", "stroke-width": "1" }));

    // Sade Arka Plan Dekoru (Kenarlara alınmış, kesinlikle çakışmaz)
    // 1. Minimal bitki (Sol üst kenar)
    const plantG = svgEl("g", { class: "office-decoy", opacity: "0.75" });
    plantG.appendChild(svgEl("path", { d: "M 24 186 L 56 186 L 52 216 L 28 216 Z", fill: "#334155" }));
    plantG.appendChild(svgEl("circle", { cx: "40", cy: "172", r: "14", fill: "#115E59" }));
    plantG.appendChild(svgEl("circle", { cx: "31", cy: "178", r: "10", fill: "#0F766E" }));
    plantG.appendChild(svgEl("circle", { cx: "49", cy: "178", r: "9", fill: "#134E4A" }));
    svg.appendChild(plantG);

    // 2. Minimal kahve kupası (Sol alt kenar)
    const mugG = svgEl("g", { class: "office-decoy", opacity: "0.78" });
    mugG.appendChild(svgEl("rect", { x: "16", y: "344", width: "36", height: "42", rx: "8", fill: "#27354F", stroke: "#475569", "stroke-width": "1.5" }));
    mugG.appendChild(svgEl("path", { d: "M 52 354 Q 62 354 62 365 Q 62 376 52 376", fill: "none", stroke: "#475569", "stroke-width": "3.5" }));
    svg.appendChild(mugG);

    // 3. Minimal ince klavye (Alt orta kenar, NDA'nın tamamen altında)
    const kbG = svgEl("g", { class: "office-decoy", opacity: "0.72" });
    kbG.appendChild(svgEl("rect", { x: "252", y: "366", width: "172", height: "28", rx: "7", fill: "#1E293B", stroke: "#334155", "stroke-width": "1.5" }));
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 10; c++) {
        kbG.appendChild(
          svgEl("rect", {
            x: String(262 + c * 15.5),
            y: String(373 + r * 9),
            width: "11",
            height: "6",
            rx: "1.5",
            fill: "#334155"
          })
        );
      }
    }
    svg.appendChild(kbG);

    // ---- 1. KİLİTSİZ MONİTÖR (SOL ÜST — A.9.4.2) ----
    // Monitör ayağı & gövdesi
    svg.appendChild(svgEl("rect", { x: "158", y: "194", width: "34", height: "22", rx: "2", fill: "#334155" }));
    svg.appendChild(svgEl("rect", { x: "132", y: "212", width: "86", height: "8", rx: "4", fill: "#475569" }));
    svg.appendChild(svgEl("rect", { x: "78", y: "32", width: "194", height: "164", rx: "14", fill: "#1E293B", stroke: "#475569", "stroke-width": "2.5" }));

    const hsPc = svgEl("g", { class: "office-hotspot", "data-hazard": "unlocked-pc" });
    const pcHalo = svgEl("rect", { x: "74", y: "28", width: "202", height: "172", rx: "16", fill: "none", stroke: "#F43F5E", "stroke-width": "2", "stroke-dasharray": "6 4", class: "office-hotspot-ring" });
    const pcRect = svgEl("rect", { x: "86", y: "40", width: "178", height: "148", rx: "9", fill: "#0F172A", stroke: "#F43F5E", "stroke-width": "2" });
    const pcHead = svgEl("rect", { x: "86", y: "40", width: "178", height: "28", rx: "8", fill: "#E11D48" });
    const pcTitle = svgEl("text", { x: "175", y: "58", "text-anchor": "middle", fill: "#FFFFFF", "font-size": "11.5", "font-weight": "800" }, "🔓 OTURUM AÇIK");
    const pcCard1 = svgEl("rect", { x: "98", y: "78", width: "154", height: "16", rx: "5", fill: "#1E293B" });
    const pcBar1 = svgEl("rect", { x: "106", y: "83", width: "92", height: "6", rx: "3", fill: "#38BDF8", opacity: "0.75" });
    const pcCard2 = svgEl("rect", { x: "98", y: "102", width: "154", height: "16", rx: "5", fill: "#1E293B" });
    const pcBar2 = svgEl("rect", { x: "106", y: "107", width: "120", height: "6", rx: "3", fill: "#94A3B8", opacity: "0.55" });
    const pcPill = svgEl("rect", { x: "102", y: "132", width: "146", height: "42", rx: "8", fill: "rgba(244, 63, 94, 0.16)", stroke: "rgba(251, 113, 133, 0.65)", "stroke-width": "1.5" });
    const pcWarn = svgEl("text", { x: "175", y: "151", "text-anchor": "middle", fill: "#FDA4AF", "font-size": "11.5", "font-weight": "800" }, "EKRAN KİLİTSİZ!");
    const pcSub = svgEl("text", { x: "175", y: "166", "text-anchor": "middle", fill: "#CBD5E1", "font-size": "9.5", "font-weight": "600" }, "Masa başı boş");
    hsPc.appendChild(pcHalo);
    hsPc.appendChild(pcRect);
    hsPc.appendChild(pcHead);
    hsPc.appendChild(pcTitle);
    hsPc.appendChild(pcCard1);
    hsPc.appendChild(pcBar1);
    hsPc.appendChild(pcCard2);
    hsPc.appendChild(pcBar2);
    hsPc.appendChild(pcPill);
    hsPc.appendChild(pcWarn);
    hsPc.appendChild(pcSub);
    svg.appendChild(hsPc);

    // ---- 2. PAROLA POST-İTİ (ÜST ORTA — A.9.3.1, SIFIR ÇAKIŞMA) ----
    const hsNote = svgEl("g", { class: "office-hotspot", "data-hazard": "sticky-note" });
    const noteHalo = svgEl("rect", { x: "290", y: "38", width: "118", height: "114", rx: "14", fill: "none", stroke: "#F59E0B", "stroke-width": "2", "stroke-dasharray": "6 4", class: "office-hotspot-ring" });
    const noteBg = svgEl("rect", { x: "296", y: "44", width: "106", height: "102", rx: "10", fill: "#FDE047", stroke: "#D97706", "stroke-width": "2.5" });
    const noteTop = svgEl("rect", { x: "296", y: "44", width: "106", height: "22", rx: "8", fill: "#F59E0B" });
    const notePin = svgEl("text", { x: "349", y: "59", "text-anchor": "middle", fill: "#FFFFFF", "font-size": "10.5", "font-weight": "800" }, "📌 PAROLA NOTU");
    const noteT1 = svgEl("text", { x: "349", y: "88", "text-anchor": "middle", fill: "#422006", "font-size": "10.5", "font-weight": "700" }, "Yönetici Şifresi:");
    const noteT2 = svgEl("text", { x: "349", y: "110", "text-anchor": "middle", fill: "#713F12", "font-size": "13.5", "font-weight": "800" }, "Admin2026!");
    const noteT3 = svgEl("text", { x: "349", y: "132", "text-anchor": "middle", fill: "#92400E", "font-size": "9.5", "font-weight": "700" }, "Panoda açık!");
    hsNote.appendChild(noteHalo);
    hsNote.appendChild(noteBg);
    hsNote.appendChild(noteTop);
    hsNote.appendChild(notePin);
    hsNote.appendChild(noteT1);
    hsNote.appendChild(noteT2);
    hsNote.appendChild(noteT3);
    svg.appendChild(hsNote);

    // ---- 3. KİŞİSEL WHATSAPP EKRANI (SAĞ ÜST DİZÜSTÜ — A.13.2.3) ----
    svg.appendChild(svgEl("rect", { x: "436", y: "36", width: "218", height: "160", rx: "13", fill: "#1E293B", stroke: "#475569", "stroke-width": "2.5" }));
    svg.appendChild(svgEl("rect", { x: "422", y: "196", width: "246", height: "12", rx: "6", fill: "#334155" }));

    const hsWa = svgEl("g", { class: "office-hotspot", "data-hazard": "whatsapp-web" });
    const waHalo = svgEl("rect", { x: "432", y: "32", width: "226", height: "168", rx: "15", fill: "none", stroke: "#22C55E", "stroke-width": "2", "stroke-dasharray": "6 4", class: "office-hotspot-ring" });
    const waBg = svgEl("rect", { x: "444", y: "44", width: "202", height: "144", rx: "8", fill: "#0B141A", stroke: "#22C55E", "stroke-width": "2" });
    const waHead = svgEl("rect", { x: "444", y: "44", width: "202", height: "28", rx: "7", fill: "#15803D" });
    const waTitle = svgEl("text", { x: "545", y: "62", "text-anchor": "middle", fill: "#FFFFFF", "font-size": "11.5", "font-weight": "800" }, "💬 WhatsApp Web");
    const waBubble = svgEl("rect", { x: "456", y: "82", width: "178", height: "54", rx: "9", fill: "#14532D", stroke: "#4ADE80", "stroke-width": "1.2" });
    const waMsg1 = svgEl("text", { x: "466", y: "103", fill: "#ECFDF5", "font-size": "11", "font-weight": "700" }, "Müşteri T.C.: 248195...");
    const waMsg2 = svgEl("text", { x: "466", y: "122", fill: "#BBF7D0", "font-size": "10.5", "font-weight": "600" }, "Kişisel gruptan attım ✓✓");
    const waFootPill = svgEl("rect", { x: "464", y: "146", width: "162", height: "28", rx: "7", fill: "rgba(244, 63, 94, 0.2)", stroke: "rgba(251, 113, 133, 0.6)", "stroke-width": "1.2" });
    const waFoot = svgEl("text", { x: "545", y: "164", "text-anchor": "middle", fill: "#FDA4AF", "font-size": "10.5", "font-weight": "800" }, "⚠️ YETKİSİZ SOHBET!");
    hsWa.appendChild(waHalo);
    hsWa.appendChild(waBg);
    hsWa.appendChild(waHead);
    hsWa.appendChild(waTitle);
    hsWa.appendChild(waBubble);
    hsWa.appendChild(waMsg1);
    hsWa.appendChild(waMsg2);
    hsWa.appendChild(waFootPill);
    hsWa.appendChild(waFoot);
    svg.appendChild(hsWa);

    // ---- 4. ŞİFRESİZ USB BELLEK (SOL ALT MASA — A.13.2.1) ----
    const hsUsb = svgEl("g", { class: "office-hotspot", "data-hazard": "usb-drive" });
    const usbHalo = svgEl("rect", { x: "78", y: "242", width: "138", height: "110", rx: "14", fill: "rgba(244, 63, 94, 0.1)", stroke: "#F43F5E", "stroke-dasharray": "6 4", "stroke-width": "2", class: "office-hotspot-ring" });
    const usbMetal = svgEl("rect", { x: "94", y: "272", width: "26", height: "28", rx: "3", fill: "#CBD5E1", stroke: "#94A3B8", "stroke-width": "1.5" });
    const usbHole1 = svgEl("rect", { x: "100", y: "278", width: "6", height: "5", rx: "1", fill: "#475569" });
    const usbHole2 = svgEl("rect", { x: "100", y: "289", width: "6", height: "5", rx: "1", fill: "#475569" });
    const usbBody = svgEl("rect", { x: "118", y: "264", width: "84", height: "44", rx: "10", fill: "#F43F5E", stroke: "#FDA4AF", "stroke-width": "2" });
    const usbLabel = svgEl("text", { x: "160", y: "291", "text-anchor": "middle", fill: "#FFFFFF", "font-size": "13", "font-weight": "800" }, "USB AÇIK");
    const usbSub = svgEl("text", { x: "147", y: "334", "text-anchor": "middle", fill: "#FDA4AF", "font-size": "11", "font-weight": "800" }, "🔓 Şifresiz Bellek");
    hsUsb.appendChild(usbHalo);
    hsUsb.appendChild(usbMetal);
    hsUsb.appendChild(usbHole1);
    hsUsb.appendChild(usbHole2);
    hsUsb.appendChild(usbBody);
    hsUsb.appendChild(usbLabel);
    hsUsb.appendChild(usbSub);
    svg.appendChild(hsUsb);

    // ---- 5. İMZASIZ STAJYER NDA DOSYASI (ORTA MASA — A.13.2.4) ----
    const hsNda = svgEl("g", { class: "office-hotspot", "data-hazard": "intern-nda" });
    const ndaHalo = svgEl("rect", { x: "238", y: "238", width: "200", height: "118", rx: "14", fill: "none", stroke: "#F59E0B", "stroke-width": "2", "stroke-dasharray": "6 4", class: "office-hotspot-ring" });
    const ndaBg = svgEl("rect", { x: "244", y: "244", width: "188", height: "106", rx: "10", fill: "#FFFBEB", stroke: "#F59E0B", "stroke-width": "2.5" });
    const ndaHead = svgEl("rect", { x: "244", y: "244", width: "188", height: "28", rx: "8", fill: "#D97706" });
    const ndaTitle = svgEl("text", { x: "338", y: "262", "text-anchor": "middle", fill: "#FFFFFF", "font-size": "11.5", "font-weight": "800" }, "📜 STAJYER NDA");
    const ndaL1 = svgEl("text", { x: "338", y: "292", "text-anchor": "middle", fill: "#451A03", "font-size": "11", "font-weight": "700" }, "Yeni Stajyer • Gizlilik Belgesi");
    const ndaStamp = svgEl("rect", { x: "258", y: "306", width: "160", height: "32", rx: "8", fill: "#FEE2E2", stroke: "#DC2626", "stroke-width": "1.8" });
    const ndaSign = svgEl("text", { x: "338", y: "327", "text-anchor": "middle", fill: "#B91C1C", "font-size": "12", "font-weight": "800" }, "❌ İMZA: EKSİK!");
    hsNda.appendChild(ndaHalo);
    hsNda.appendChild(ndaBg);
    hsNda.appendChild(ndaHead);
    hsNda.appendChild(ndaTitle);
    hsNda.appendChild(ndaL1);
    hsNda.appendChild(ndaStamp);
    hsNda.appendChild(ndaSign);
    svg.appendChild(hsNda);

    // ---- 6. AÇIK İK MAAŞ DOSYASI (SAĞ ALT MASA — A.9.4.1) ----
    const hsSheet = svgEl("g", { class: "office-hotspot", "data-hazard": "salary-sheet" });
    const sheetHalo = svgEl("rect", { x: "456", y: "238", width: "202", height: "152", rx: "14", fill: "none", stroke: "#FB923C", "stroke-width": "2", "stroke-dasharray": "6 4", class: "office-hotspot-ring" });
    const sheetBg = svgEl("rect", { x: "462", y: "244", width: "190", height: "140", rx: "10", fill: "#F8FAFC", stroke: "#EA580C", "stroke-width": "2.5" });
    const sheetHead = svgEl("rect", { x: "462", y: "244", width: "190", height: "30", rx: "8", fill: "#EA580C" });
    const sheetTitle = svgEl("text", { x: "557", y: "263", "text-anchor": "middle", fill: "#FFFFFF", "font-size": "11.5", "font-weight": "800" }, "📂 GİZLİ: İK MAAŞ");
    const sLine1 = svgEl("text", { x: "476", y: "296", fill: "#0F172A", "font-size": "11.5", "font-weight": "700" }, "Ahmet Y. — 85.000 TL");
    const sLine2 = svgEl("text", { x: "476", y: "318", fill: "#0F172A", "font-size": "11.5", "font-weight": "700" }, "Selin K.  — 92.000 TL");
    const sLine3 = svgEl("text", { x: "476", y: "340", fill: "#0F172A", "font-size": "11.5", "font-weight": "700" }, "Mert A.  — 78.000 TL");
    const sWarnPill = svgEl("rect", { x: "476", y: "350", width: "162", height: "24", rx: "6", fill: "#FFEDD5", stroke: "#F97316", "stroke-width": "1.2" });
    const sWarn = svgEl("text", { x: "557", y: "366", "text-anchor": "middle", fill: "#C2410C", "font-size": "10.5", "font-weight": "800" }, "⚠️ MASADA AÇIK!");
    hsSheet.appendChild(sheetHalo);
    hsSheet.appendChild(sheetBg);
    hsSheet.appendChild(sheetHead);
    hsSheet.appendChild(sheetTitle);
    hsSheet.appendChild(sLine1);
    hsSheet.appendChild(sLine2);
    hsSheet.appendChild(sLine3);
    hsSheet.appendChild(sWarnPill);
    hsSheet.appendChild(sWarn);
    svg.appendChild(hsSheet);

    // 6 Maddelik Kompakt Kontrol Listesi
    const checklist = el("div", "office-checklist");
    const pillMap = new Map();
    OFFICE_HAZARDS.forEach((h) => {
      const pill = el("span", "office-check-pill", `⬜ ${h.label}`);
      checklist.appendChild(pill);
      pillMap.set(h.id, pill);
    });

    // ---- MODERN iOS/ANDROID PUSH BİLDİRİMİ (SCAM POP-UP MOTORU) ----
    function clearActivePopup() {
      if (activePopupDismissTimer) {
        clearTimeout(activePopupDismissTimer);
        activePopupDismissTimer = null;
      }
      clearNode(popupHost);
    }

    function triggerHackGlitch() {
      glitchOverlay.classList.remove("hidden", "active");
      void glitchOverlay.offsetWidth;
      glitchOverlay.classList.add("active");
      window.SoundEngine.playAlarm();
      if (glitchTimer) clearTimeout(glitchTimer);
      glitchTimer = setTimeout(() => {
        glitchOverlay.classList.remove("active");
        glitchOverlay.classList.add("hidden");
      }, 1500);
    }

    function showScamPopup(scam) {
      if (locked || destroyed) return;
      clearActivePopup();

      const card = el("div", "scam-popup-card");
      card.setAttribute("role", "alertdialog");
      card.setAttribute("aria-label", scam.title);

      // Push bildirim başlık satırı (iOS/Android stili)
      const header = el("div", "scam-notif-header");
      const appIcon = el("div", "scam-app-icon", scam.appIcon || "🔔");
      const metaCol = el("div", "scam-app-meta");
      metaCol.appendChild(el("span", "scam-app-name", scam.appName || "Bildirim"));
      metaCol.appendChild(el("span", "scam-time-tag", "şimdi"));
      header.appendChild(appIcon);
      header.appendChild(metaCol);
      header.appendChild(el("span", "scam-ttl-label", "8 sn"));
      card.appendChild(header);

      const content = el("div", "scam-notif-body");
      content.appendChild(el("div", "scam-popup-title", scam.title));
      content.appendChild(el("div", "scam-popup-sub", scam.sub));
      card.appendChild(content);

      const btnRow = el("div", "scam-popup-actions");
      const trapBtn = el("button", "scam-btn-trap", scam.trapLabel);
      trapBtn.type = "button";
      const safeBtn = el("button", "scam-btn-safe", scam.safeLabel);
      safeBtn.type = "button";
      btnRow.appendChild(trapBtn);
      btnRow.appendChild(safeBtn);
      card.appendChild(btnRow);

      const ttlTrack = el("div", "scam-ttl-track");
      const ttlFill = el("div", "scam-ttl-fill");
      ttlTrack.appendChild(ttlFill);
      card.appendChild(ttlTrack);

      trapBtn.addEventListener("click", () => {
        if (locked || destroyed) return;
        clearActivePopup();
        scamsFallen += 1;
        updateStatusChips();
        triggerHackGlitch();
        showToast("💀 HACKLENDİNİZ! Oltalama tuzağına düştünüz (-100 Puan)", true);
      });

      safeBtn.addEventListener("click", () => {
        if (locked || destroyed) return;
        clearActivePopup();
        scamsBlocked += 1;
        updateStatusChips();
        window.SoundEngine.playShieldGain();
        showToast("🛡️ Oltalama Engellendi! (+75 Puan)", false);
      });

      popupHost.appendChild(card);

      activePopupDismissTimer = setTimeout(() => {
        clearActivePopup();
      }, SCAM_TTL_MS);
    }

    if (!locked) {
      const shuffledScams = seededShuffle(SCAM_POPUPS, `${ctx.seed}:scams`);
      SCAM_SCHEDULE_SEC.forEach((sec, idx) => {
        const scam = shuffledScams[idx % shuffledScams.length];
        const t = setTimeout(() => {
          showScamPopup(scam);
        }, sec * 1000);
        scheduledTimers.push(t);
      });
    }

    function cleanupAllTimers() {
      scheduledTimers.forEach((t) => clearTimeout(t));
      scheduledTimers.length = 0;
      clearActivePopup();
      if (glitchTimer) {
        clearTimeout(glitchTimer);
        glitchTimer = null;
      }
      glitchOverlay.classList.remove("active");
      glitchOverlay.classList.add("hidden");
    }

    function buildOutcomePayload(completedAll) {
      const hazardPts = found.size * 100;
      const bonusPoints = scamsBlocked * 75;
      const penalty = scamsFallen * 100 + wrongTaps * 15;
      const remSec = ctx.getRemainingSec();
      const speedBonus = completedAll
        ? Math.max(0, Math.min(meta.maxSpeedBonus, Math.round((remSec / meta.durationSec) * meta.maxSpeedBonus)))
        : 0;
      const net = hazardPts + bonusPoints + speedBonus - penalty;
      const success = completedAll || (found.size >= 4 && net > 0);
      return {
        success,
        basePoints: hazardPts,
        bonusPoints,
        speedBonus,
        penalty,
        foundCount: found.size,
        scamsBlocked,
        scamsFallen,
        summary: `${found.size}/6 açık kapatıldı • ${scamsBlocked} oltalama engellendi${scamsFallen > 0 ? ` • ${scamsFallen} tuzağa düşüldü` : ""}`
      };
    }

    function markHazardSecured(hazardId, groupEl) {
      if (locked || found.has(hazardId)) return;
      found.add(hazardId);
      groupEl.classList.add("secured");
      window.SoundEngine.playSpotFound();

      if (hazardId === "sticky-note") {
        noteHalo.setAttribute("stroke", "#10B981");
        noteBg.setAttribute("fill", "#064E3B");
        noteBg.setAttribute("stroke", "#10B981");
        noteTop.setAttribute("fill", "#059669");
        notePin.textContent = "✅ İMHA EDİLDİ";
        noteT1.setAttribute("fill", "#A7F3D0");
        noteT1.textContent = "Güvenli Kasa";
        noteT2.setAttribute("fill", "#ECFDF5");
        noteT2.textContent = "A.9.3.1";
        noteT3.setAttribute("fill", "#6EE7B7");
        noteT3.textContent = "Temizlendi";
      } else if (hazardId === "unlocked-pc") {
        pcHalo.setAttribute("stroke", "#10B981");
        pcRect.setAttribute("fill", "#064E3B");
        pcRect.setAttribute("stroke", "#10B981");
        pcHead.setAttribute("fill", "#059669");
        pcTitle.textContent = "🔒 EKRAN KİLİTLENDİ";
        pcPill.setAttribute("fill", "rgba(16, 185, 129, 0.2)");
        pcPill.setAttribute("stroke", "#34D399");
        pcWarn.setAttribute("fill", "#ECFDF5");
        pcWarn.textContent = "✅ A.9.4.2 GÜVENDE";
        pcSub.setAttribute("fill", "#A7F3D0");
        pcSub.textContent = "Otomatik kilit aktif";
      } else if (hazardId === "usb-drive") {
        usbHalo.setAttribute("fill", "rgba(16, 185, 129, 0.14)");
        usbHalo.setAttribute("stroke", "#10B981");
        usbBody.setAttribute("fill", "#059669");
        usbBody.setAttribute("stroke", "#6EE7B7");
        usbLabel.textContent = "✅ ŞİFRELİ";
        usbSub.setAttribute("fill", "#6EE7B7");
        usbSub.textContent = "A.13.2.1 Güvende";
      } else if (hazardId === "salary-sheet") {
        sheetHalo.setAttribute("stroke", "#10B981");
        sheetBg.setAttribute("fill", "#064E3B");
        sheetBg.setAttribute("stroke", "#10B981");
        sheetHead.setAttribute("fill", "#059669");
        sheetTitle.textContent = "✅ BELGE KİLİTLENDİ";
        sLine1.setAttribute("fill", "#A7F3D0");
        sLine1.textContent = "Yetkili Erişim Aktif";
        sLine2.textContent = "";
        sLine3.textContent = "";
        sWarnPill.setAttribute("fill", "rgba(16, 185, 129, 0.24)");
        sWarnPill.setAttribute("stroke", "#34D399");
        sWarn.setAttribute("fill", "#ECFDF5");
        sWarn.textContent = "✅ A.9.4.1 GÜVENDE";
      } else if (hazardId === "whatsapp-web") {
        waHalo.setAttribute("stroke", "#10B981");
        waBg.setAttribute("fill", "#064E3B");
        waBg.setAttribute("stroke", "#10B981");
        waHead.setAttribute("fill", "#059669");
        waTitle.textContent = "✅ OTURUM KAPATILDI";
        waBubble.setAttribute("fill", "#047857");
        waMsg1.textContent = "Kurumsal şifreli kanala";
        waMsg2.textContent = "geçildi (A.13.2.3)";
        waFootPill.setAttribute("fill", "rgba(16, 185, 129, 0.25)");
        waFootPill.setAttribute("stroke", "#34D399");
        waFoot.setAttribute("fill", "#ECFDF5");
        waFoot.textContent = "✅ A.13.2.3 GÜVENDE";
      } else if (hazardId === "intern-nda") {
        ndaHalo.setAttribute("stroke", "#10B981");
        ndaBg.setAttribute("fill", "#064E3B");
        ndaBg.setAttribute("stroke", "#10B981");
        ndaHead.setAttribute("fill", "#059669");
        ndaTitle.textContent = "✅ NDA İMZALANDI";
        ndaL1.setAttribute("fill", "#D1FAE5");
        ndaL1.textContent = "Gizlilik Sözleşmesi Onaylı";
        ndaStamp.setAttribute("fill", "#047857");
        ndaStamp.setAttribute("stroke", "#6EE7B7");
        ndaSign.setAttribute("fill", "#ECFDF5");
        ndaSign.textContent = "✅ İMZALI (A.13.2.4)";
      }

      const hObj = OFFICE_HAZARDS.find((x) => x.id === hazardId);
      const pill = pillMap.get(hazardId);
      if (pill && hObj) {
        pill.classList.add("done");
        pill.textContent = `✅ ${hObj.label}`;
      }

      if (hObj) spawnFloatBadge(hObj);
      updateStatusChips();
      showToast(`✅ ${hObj ? hObj.label : hazardId} kapatıldı! (+100 Puan)`, false);

      if (found.size === OFFICE_HAZARDS.length) {
        locked = true;
        cleanupAllTimers();
        foundChip.className = "mg-chip mg-chip-emerald";
        foundChip.textContent = "✅ Tüm Açıklar Kapatıldı! (6 / 6)";
        window.SoundEngine.playPuzzleSolve();
        ctx.onComplete(buildOutcomePayload(true));
      }
    }

    function registerWrongTap() {
      if (locked) return;
      wrongTaps += 1;
      updateStatusChips();
      window.SoundEngine.playBreach();
      showToast("⚠️ Bu nesne güvenlik açığı değil! (-15 Puan)", true);
    }

    [hsNote, hsPc, hsUsb, hsSheet, hsWa, hsNda].forEach((g) => {
      g.addEventListener("click", (e) => {
        e.stopPropagation();
        markHazardSecured(g.getAttribute("data-hazard"), g);
      });
    });

    svg.addEventListener("click", () => {
      registerWrongTap();
    });

    sceneWrap.appendChild(svg);
    sceneWrap.appendChild(floatLayer);
    root.appendChild(sceneWrap);
    root.appendChild(checklist);
    container.appendChild(root);

    return {
      lock() {
        locked = true;
        cleanupAllTimers();
      },
      destroy() {
        destroyed = true;
        locked = true;
        cleanupAllTimers();
        if (popupHost.parentNode) popupHost.parentNode.removeChild(popupHost);
        if (glitchOverlay.parentNode) glitchOverlay.parentNode.removeChild(glitchOverlay);
      },
      getPartialResult() {
        if (found.size === 0 && scamsBlocked === 0 && scamsFallen === 0) return null;
        return buildOutcomePayload(false);
      }
    };
  }

  // ==========================================================================
  //  3. SUNUCU & YEDEKLEME MİMARİSİ (İKİ AYRI BÖLGE KARTI + 4 BÜYÜK ÇİP)
  // ==========================================================================
  const SERVER_ITEMS = [
    { id: "main-server", label: "Ana Sunucu", icon: "🖥️", target: "main" },
    { id: "backup", label: "Yedekleme", icon: "💾", target: "offsite" },
    { id: "fire-suppression", label: "Yangın Söndürme", icon: "🧯", target: "main" },
    { id: "biometric-lock", label: "Biyometrik Kilit", icon: "🧬", target: "main" }
  ];

  function mountServerArchitectureGame(container, meta, ctx) {
    clearNode(container);
    const placements = {
      "main-server": null,
      backup: null,
      "fire-suppression": null,
      "biometric-lock": null
    };
    let selectedItemId = null;
    let failedTests = 0;
    let locked = ctx.locked;

    const root = el("div", "mg-server-wrap");

    // 1 Satırlık Net Türkçe Yönerge Hapı
    root.appendChild(createInstructionPill("👆 Aşağıdan bir ekipman seç, sonra yerleştirmek istediğin odaya dokun!"));

    const topBar = el("div", "mg-status-row");
    const statusChip = el("span", "mg-chip mg-chip-cyan", "Ekipman seç → Odaya yerleştir");
    const placedChip = el("span", "mg-chip", "Yerleşen: 0 / 4");
    topBar.appendChild(statusChip);
    topBar.appendChild(placedChip);
    root.appendChild(topBar);

    const alertBanner = el("div", "mg-toast hidden");
    root.appendChild(alertBanner);

    // ÜSTTE: 2 Belirgin Görsel Bölge Kartı (Ana Sunucu Odası | Uzak Yedekleme)
    const zonesGrid = el("div", "server-zones-grid");

    function createZoneCard(zoneKey, icon, title, subtitle) {
      const card = el("div", `server-zone-card zone-${zoneKey}`);
      card.setAttribute("role", "button");
      card.tabIndex = 0;

      const head = el("div", "zone-header");
      head.appendChild(el("span", "zone-icon", icon));
      const headText = el("div", "zone-titles");
      headText.appendChild(el("strong", "", title));
      headText.appendChild(el("small", "", subtitle));
      head.appendChild(headText);

      const slotsBox = el("div", "zone-slots");
      const dropHint = el("div", "zone-drop-cue hidden", "👇 Buraya dokun!");

      card.appendChild(head);
      card.appendChild(slotsBox);
      card.appendChild(dropHint);

      const handleZoneTap = () => {
        if (locked || !selectedItemId) return;
        placements[selectedItemId] = zoneKey;
        selectedItemId = null;
        window.SoundEngine.playRotate();
        renderAll();
      };

      card.addEventListener("click", handleZoneTap);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleZoneTap();
        }
      });

      return { card, slotsBox, dropHint };
    }

    const mainZone = createZoneCard("main", "🏢", "Ana Sunucu Odası", "Şirket içi sistemler");
    const offsiteZone = createZoneCard("offsite", "☁️", "Uzak Yedekleme (Off-site)", "Felaket kurtarma");

    zonesGrid.appendChild(mainZone.card);
    zonesGrid.appendChild(offsiteZone.card);
    root.appendChild(zonesGrid);

    // ALTTA: 4 Büyük, Temiz Dokunmatik Ekipman Çipi
    const trayWrap = el("div", "server-tray-section");
    const trayLabel = el("span", "server-tray-label", "Ekipmanlar (Seçmek için dokun)");
    const tray = el("div", "server-items-tray");
    trayWrap.appendChild(trayLabel);
    trayWrap.appendChild(tray);
    root.appendChild(trayWrap);

    // Yerleştirilmiş bir çip seçiliyken tepsiye dokunulursa geri alınabilsin
    tray.addEventListener("click", () => {
      if (locked || !selectedItemId || !placements[selectedItemId]) return;
      placements[selectedItemId] = null;
      selectedItemId = null;
      window.SoundEngine.playClick();
      renderAll();
    });

    // Test Butonu
    const testBtn = el("button", "btn-primary mg-test-btn", "🔥 Sistemi Test Et (Yangın Tatbikatı)");
    testBtn.type = "button";
    testBtn.disabled = true;
    root.appendChild(testBtn);

    function renderAll() {
      clearNode(tray);
      clearNode(mainZone.slotsBox);
      clearNode(offsiteZone.slotsBox);

      let placedCount = 0;
      let selectedItemObj = null;

      SERVER_ITEMS.forEach((item) => {
        const loc = placements[item.id];
        if (loc) placedCount++;
        if (selectedItemId === item.id) selectedItemObj = item;

        const isPlaced = Boolean(loc);
        const chip = el("button", isPlaced ? "server-placed-chip" : "server-item-btn");
        chip.type = "button";
        chip.disabled = locked;
        if (selectedItemId === item.id) chip.classList.add("selected");

        chip.appendChild(el("span", "srv-item-icon", item.icon));
        chip.appendChild(el("span", "srv-item-label", item.label));
        if (isPlaced) {
          chip.appendChild(el("span", "srv-move-badge", "⇄"));
        }

        chip.addEventListener("click", (e) => {
          e.stopPropagation();
          if (locked) return;
          if (selectedItemId === item.id) {
            selectedItemId = null;
          } else {
            selectedItemId = item.id;
            window.SoundEngine.playClick();
          }
          renderAll();
        });

        if (!loc) {
          tray.appendChild(chip);
        } else if (loc === "main") {
          mainZone.slotsBox.appendChild(chip);
        } else {
          offsiteZone.slotsBox.appendChild(chip);
        }
      });

      const hasSelection = Boolean(selectedItemId);

      // Boş kesikli yuva kutuları
      if (mainZone.slotsBox.childNodes.length === 0) {
        const emptySlot = el("div", "zone-empty-slot", hasSelection ? "+ Ana Sunucu Odasına Ekle" : "Boş Yuva");
        mainZone.slotsBox.appendChild(emptySlot);
      }
      if (offsiteZone.slotsBox.childNodes.length === 0) {
        const emptySlot = el("div", "zone-empty-slot", hasSelection ? "+ Uzak Yedeklemeye Ekle" : "Boş Yuva");
        offsiteZone.slotsBox.appendChild(emptySlot);
      }

      if (tray.childNodes.length === 0) {
        tray.classList.add("tray-empty");
        tray.appendChild(
          el(
            "span",
            "tray-done-msg",
            hasSelection
              ? "↩️ Seçili ekipmanı buraya almak için dokun veya diğer odayı seç."
              : "✅ Tüm ekipmanlar yerleşti — taşımak için herhangi birine dokunabilirsin."
          )
        );
      } else {
        tray.classList.remove("tray-empty");
      }

      mainZone.card.classList.toggle("awaiting-drop", hasSelection);
      offsiteZone.card.classList.toggle("awaiting-drop", hasSelection);
      mainZone.dropHint.classList.toggle("hidden", !hasSelection);
      offsiteZone.dropHint.classList.toggle("hidden", !hasSelection);

      if (!locked) {
        if (selectedItemObj) {
          statusChip.className = "mg-chip mg-chip-gold";
          statusChip.textContent = `Seçili: ${selectedItemObj.icon} ${selectedItemObj.label} → Odaya dokun!`;
        } else {
          statusChip.className = "mg-chip mg-chip-cyan";
          statusChip.textContent = placedCount === 4 ? "🔥 Test etmeye hazır!" : "Ekipman seç → Odaya yerleştir";
        }
      }

      placedChip.textContent = `Yerleşen: ${placedCount} / 4`;
      testBtn.disabled = locked || placedCount < SERVER_ITEMS.length;
    }

    testBtn.addEventListener("click", () => {
      if (locked) return;
      const isBackupWithMain = placements.backup === placements["main-server"];
      const isOptimal =
        placements["main-server"] === "main" &&
        placements["fire-suppression"] === "main" &&
        placements["biometric-lock"] === "main" &&
        placements.backup === "offsite";

      mainZone.card.classList.remove("fire-alert", "zone-safe");
      offsiteZone.card.classList.remove("fire-alert", "zone-safe");
      void mainZone.card.offsetWidth;

      if (isOptimal) {
        locked = true;
        selectedItemId = null;
        mainZone.card.classList.add("zone-safe");
        offsiteZone.card.classList.add("zone-safe");
        alertBanner.className = "mg-toast toast-good";
        alertBanner.textContent = "✅ YANGIN TATBİKATI BAŞARILI! Yangın söndürüldü, uzak yedekleme %100 korundu!";
        statusChip.className = "mg-chip mg-chip-emerald";
        statusChip.textContent = "✅ Mimari Doğrulandı!";
        window.SoundEngine.playPuzzleSolve();
        renderAll();

        const remSec = ctx.getRemainingSec();
        const speedBonus = Math.max(
          0,
          Math.min(meta.maxSpeedBonus, Math.round((remSec / meta.durationSec) * meta.maxSpeedBonus))
        );
        const penalty = Math.min(100, failedTests * 25);
        ctx.onComplete({
          success: true,
          basePoints: meta.basePoints,
          speedBonus,
          penalty,
          summary: "Ana Sunucu fiziksel olarak korundu, Yedekleme uzak merkeze alındı!"
        });
      } else {
        failedTests += 1;
        mainZone.card.classList.add("fire-alert");
        window.SoundEngine.playAlarm();
        alertBanner.className = "mg-toast toast-bad";
        if (isBackupWithMain) {
          alertBanner.textContent =
            "🔥 YANGIN ALARMI! Yedekleme Ana Sunucu ile aynı odada — tüm veriler yandı! (-25 Puan) Yedeklemeyi Uzak Merkeze taşı!";
        } else {
          alertBanner.textContent =
            "🚨 KORUMA EKSİK! Ana Sunucu, Yangın Söndürme ve Biyometrik Kilit Ana Sunucu Odasında; Yedekleme Uzak Merkezde olmalı! (-25 Puan)";
        }
      }
    });

    renderAll();
    container.appendChild(root);

    return {
      lock() {
        locked = true;
        selectedItemId = null;
        renderAll();
      }
    };
  }

  // ==========================================================================
  //  4. GÜVENLİ YAYIN HATTI (RELEASE PIPELINE — A.14.2.7 – A.14.2.9)
  // ==========================================================================
  const PIPELINE_GATES = [
    { id: "gate-1", order: 1, title: "Kod İnceleme", code: "A.14.2.7", icon: "🔎" },
    { id: "gate-2", order: 2, title: "Güvenlik Testi / Pentest", code: "A.14.2.8", icon: "🛡️" },
    { id: "gate-3", order: 3, title: "Kabul Testi / UAT", code: "A.14.2.9", icon: "✅" }
  ];

  function mountPipelineOrderGame(container, meta, ctx) {
    clearNode(container);
    const shuffledGates = seededShuffle(PIPELINE_GATES, `${ctx.seed}:pipeline`);
    const slots = [null, null, null];
    let wrongAttempts = 0;
    let locked = ctx.locked;

    const root = el("div", "mg-pipeline-wrap");

    // 1 Satırlık Net Türkçe Yönerge Hapı
    root.appendChild(createInstructionPill("👆 Kapı kartlarına doğru ISO 27001 sırasıyla dokun (1 → 2 → 3)!"));

    const feedbackBox = el("div", "mg-toast hidden");
    root.appendChild(feedbackBox);

    // Numaralı Görsel Akış: [Dış Kod] -> [1] -> [2] -> [3] -> [Canlıya Al 🚀]
    const flowTrack = el("div", "pipeline-flow-track");

    const startNode = el("div", "pipe-stage-fixed stage-start");
    startNode.appendChild(el("span", "stage-pill-label", "📦 Dış Kod"));
    flowTrack.appendChild(startNode);

    const slotEls = [];
    for (let i = 0; i < 3; i++) {
      flowTrack.appendChild(el("div", "pipeline-arrow", "↓"));
      const slotBtn = el("button", "pipeline-slot");
      slotBtn.type = "button";
      slotBtn.addEventListener("click", () => {
        if (locked || !slots[i]) return;
        slots[i] = null;
        window.SoundEngine.playClick();
        renderPipeline();
      });
      slotEls.push(slotBtn);
      flowTrack.appendChild(slotBtn);
    }

    flowTrack.appendChild(el("div", "pipeline-arrow", "↓"));
    const endNode = el("div", "pipe-stage-fixed stage-end");
    endNode.appendChild(el("span", "stage-pill-label", "Canlıya Al 🚀"));
    flowTrack.appendChild(endNode);

    root.appendChild(flowTrack);

    // Seçilebilir Kapı Kartları Tepsisi
    const tray = el("div", "pipeline-tray");
    root.appendChild(tray);

    const verifyBtn = el("button", "btn-primary mg-test-btn", "🚀 Yayın Hattını Doğrula");
    verifyBtn.type = "button";
    verifyBtn.disabled = true;
    root.appendChild(verifyBtn);

    function renderPipeline(justFilledIdx = -1) {
      const placedIds = new Set(slots.filter(Boolean).map((g) => g.id));
      const nextEmptyIdx = slots.indexOf(null);

      slotEls.forEach((slotBtn, idx) => {
        clearNode(slotBtn);
        slotBtn.disabled = locked || !slots[idx];
        slotBtn.classList.remove("filled", "is-next", "slot-wrong", "slot-ok", "slot-pop");

        const numBadge = el("span", "slot-num", String(idx + 1));
        slotBtn.appendChild(numBadge);

        if (slots[idx]) {
          slotBtn.classList.add("filled");
          if (idx === justFilledIdx) slotBtn.classList.add("slot-pop");
          slotBtn.setAttribute("aria-label", `${idx + 1}. yuva: ${slots[idx].title}. Kaldırmak için dokun.`);

          const textWrap = el("div", "slot-text-wrap");
          textWrap.appendChild(el("span", "slot-title", `${slots[idx].icon} ${slots[idx].title}`));
          textWrap.appendChild(el("span", "slot-code", slots[idx].code));
          slotBtn.appendChild(textWrap);

          if (!locked) {
            slotBtn.appendChild(el("span", "slot-remove-pill", "✕"));
          }
        } else {
          if (idx === nextEmptyIdx && !locked) {
            slotBtn.classList.add("is-next");
          }
          slotBtn.setAttribute("aria-label", `${idx + 1}. güvenlik kapısı yuvası boş`);
          slotBtn.appendChild(
            el("span", "slot-empty", idx === nextEmptyIdx ? `${idx + 1}. Kapıyı aşağıdan seç` : `${idx + 1}. Güvenlik Kapısı`)
          );
        }
      });

      clearNode(tray);
      shuffledGates.forEach((gate) => {
        if (placedIds.has(gate.id)) return;
        const card = el("button", "pipeline-gate-card");
        card.type = "button";
        card.disabled = locked;
        card.appendChild(el("span", "gate-icon", gate.icon));
        const info = el("div", "gate-info");
        info.appendChild(el("strong", "", gate.title));
        info.appendChild(el("small", "", gate.code));
        card.appendChild(info);
        card.appendChild(el("span", "gate-add-badge", "+ Ekle"));

        card.addEventListener("click", () => {
          if (locked) return;
          const emptyIdx = slots.indexOf(null);
          if (emptyIdx === -1) return;
          slots[emptyIdx] = gate;
          window.SoundEngine.playRotate();
          renderPipeline(emptyIdx);
        });
        tray.appendChild(card);
      });

      if (tray.childNodes.length === 0) {
        tray.appendChild(el("span", "tray-done-msg", "Çıkarmak istediğin yuvaya dokunabilir veya doğrulayabilirsin."));
      }

      verifyBtn.disabled = locked || slots.includes(null);
    }

    verifyBtn.addEventListener("click", () => {
      if (locked || slots.includes(null)) return;
      const isCorrect = slots[0].order === 1 && slots[1].order === 2 && slots[2].order === 3;

      if (isCorrect) {
        locked = true;
        renderPipeline();
        slotEls.forEach((s) => s.classList.add("slot-ok"));
        endNode.classList.add("live-ok");
        feedbackBox.className = "mg-toast toast-good";
        feedbackBox.textContent = "🚀 Mükemmel! Kod İnceleme → Pentest → Kabul Testi (UAT) sırası eksiksiz kuruldu!";
        window.SoundEngine.playPuzzleSolve();
        verifyBtn.disabled = true;

        const remSec = ctx.getRemainingSec();
        const speedBonus = Math.max(
          0,
          Math.min(meta.maxSpeedBonus, Math.round((remSec / meta.durationSec) * meta.maxSpeedBonus))
        );
        const penalty = Math.min(100, wrongAttempts * 25);
        ctx.onComplete({
          success: true,
          basePoints: meta.basePoints,
          speedBonus,
          penalty,
          summary: "ISO 27001 yayın hattı sırası (A.14.2.7 → A.14.2.8 → A.14.2.9) doğrulandı!"
        });
      } else {
        wrongAttempts += 1;
        slotEls.forEach((s, i) => {
          s.classList.toggle("slot-wrong", slots[i].order !== i + 1);
          s.classList.toggle("slot-ok", slots[i].order === i + 1);
        });
        window.SoundEngine.playBreach();
        feedbackBox.className = "mg-toast toast-bad";
        feedbackBox.textContent =
          "🚨 Sıralama hatalı! Önce Kod İnceleme, sonra Güvenlik Testi (Pentest), en son Kabul Testi (UAT) yapılır. (-25 Puan)";
      }
    });

    renderPipeline();
    container.appendChild(root);

    return {
      lock() {
        locked = true;
        verifyBtn.disabled = true;
      }
    };
  }

  // ==========================================================================
  //  5. HIZLI OLTALAMA AVCISI (PHISHING & MESSAGING DEFENSE — A.13.2.3)
  // ==========================================================================
  const PHISHING_CARDS = [
    {
      id: "ph-1",
      channel: "WhatsApp (Kişisel Grup)",
      channelIcon: "💬",
      sender: "Hızlı Destek Grubu",
      subject: "Acil Müşteri Listesi Talebi",
      body: "Acil! 30 müşterinin T.C. kimlik ve telefon listesini buraya Excel dosyası olarak atar mısın?",
      isSafe: false,
      reason: "Gizli müşteri verileri kişisel WhatsApp grubundan paylaşılamaz (A.13.2.3)."
    },
    {
      id: "ph-2",
      channel: "Harici E-posta",
      channelIcon: "📧",
      sender: "destek@banka-giris99.xyz",
      subject: "Hesap Kapatma Uyarısı",
      body: "Kurumsal hesabınız 1 saat içinde kapatılacaktır! Şifrenizi doğrulamak için hemen tıklayın: http://banka-giris99.xyz/onay",
      isSafe: false,
      reason: "Sahte alan adı (.xyz) ve aciliyet baskısı içeren klasik oltalama (phishing) saldırısı!"
    },
    {
      id: "ph-3",
      channel: "Kurumsal E-posta (TLS Şifreli)",
      channelIcon: "🔐",
      sender: "hukuk@sirketimiz.com.tr",
      subject: "Şifreli Sözleşme Taslağı",
      body: "Sözleşme taslağı kurum onaylı uçtan uca şifreli belge portalına yüklendi. Erişim parolası ayrı kanaldan iletildi.",
      isSafe: true,
      reason: "Kurum onaylı ve şifreli elektronik iletişim kanalı A.13.2.3 ile tam uyumludur."
    },
    {
      id: "ph-4",
      channel: "Ücretsiz E-posta Servisi",
      channelIcon: "⚠️",
      sender: "bt-destek-acil@gmail.com",
      subject: "Acil 2FA & Parola Doğrulaması",
      body: "Sunucu güncellemesi için şirket e-posta parolanızı ve telefonunuza gelen 6 haneli 2FA kodunu hemen yanıtlayın.",
      isSafe: false,
      reason: "BT ekibi asla harici Gmail adresinden parola veya 2FA kodu istemez!"
    },
    {
      id: "ph-5",
      channel: "Kurumsal İK Portalı (İmzalı)",
      channelIcon: "✉️",
      sender: "ik-bildirim@sirketimiz.com.tr",
      subject: "Yıllık İzin Onay Bildirimi",
      body: "Yıllık izin talebiniz onaylanmıştır. Detayları tarayıcınızdan kurumsal İK portalına kendi hesabınızla girip görebilirsiniz.",
      isSafe: true,
      reason: "Resmi kurumsal gönderici, hassas veri veya şüpheli link içermeyen güvenli bildirim."
    }
  ];

  function mountPhishingDefenseGame(container, meta, ctx) {
    clearNode(container);
    const cards = seededShuffle(PHISHING_CARDS, `${ctx.seed}:phishing`);
    const outcomes = [];
    let cardIdx = 0;
    let correctHits = 0;
    let localStreak = 0;
    let earnedPoints = 0;
    let locked = ctx.locked;

    const root = el("div", "mg-phish-wrap");

    // 1 Satırlık Net Türkçe Yönerge Hapı
    root.appendChild(createInstructionPill("👆 Mesajı incele: Oltalama ise Engelle, güvenli ise onayla!"));

    const topBar = el("div", "mg-status-row");
    const progressWrap = el("div", "phish-progress-wrap");
    const progressChip = el("span", "mg-chip mg-chip-cyan", "Mesaj: 1 / 5");
    const dotsWrap = el("div", "phish-dots");
    progressWrap.appendChild(progressChip);
    progressWrap.appendChild(dotsWrap);

    const statsRight = el("div", "phish-stats-right");
    const streakChip = el("span", "mg-chip mg-chip-gold", "🔥 0");
    const miniScoreChip = el("span", "mg-chip", "0 Puan");
    statsRight.appendChild(streakChip);
    statsRight.appendChild(miniScoreChip);

    topBar.appendChild(progressWrap);
    topBar.appendChild(statsRight);
    root.appendChild(topBar);

    const flashNote = el("div", "mg-toast hidden");
    root.appendChild(flashNote);

    // Gerçekçi Merkezi Mesaj / E-posta Kartı
    const msgCard = el("div", "phish-card glass-card");

    const msgHeader = el("div", "phish-card-header");
    const avatar = el("div", "phish-avatar");
    const headerMeta = el("div", "phish-header-meta");
    const metaTopRow = el("div", "phish-meta-top");
    const chBadge = el("span", "phish-channel");
    const timeLabel = el("span", "phish-time", "Az önce");
    metaTopRow.appendChild(chBadge);
    metaTopRow.appendChild(timeLabel);
    const senderText = el("span", "phish-sender");
    headerMeta.appendChild(metaTopRow);
    headerMeta.appendChild(senderText);
    msgHeader.appendChild(avatar);
    msgHeader.appendChild(headerMeta);

    const msgSubject = el("div", "phish-subject");
    const msgBodyBox = el("div", "phish-body-box");
    const msgBody = el("p", "phish-body");
    msgBodyBox.appendChild(msgBody);

    msgCard.appendChild(msgHeader);
    msgCard.appendChild(msgSubject);
    msgCard.appendChild(msgBodyBox);
    root.appendChild(msgCard);

    // 2 Büyük, Başparmak Dostu Alt Aksiyon Butonu: Engelle (Kırmızı) & Güvenli (Yeşil)
    const actions = el("div", "phish-actions");
    const btnBlock = el("button", "phish-btn phish-btn-block");
    btnBlock.type = "button";
    btnBlock.appendChild(el("span", "phish-btn-icon", "🛡️"));
    btnBlock.appendChild(el("span", "phish-btn-label", "Engelle"));

    const btnSafe = el("button", "phish-btn phish-btn-safe");
    btnSafe.type = "button";
    btnSafe.appendChild(el("span", "phish-btn-icon", "✅"));
    btnSafe.appendChild(el("span", "phish-btn-label", "Güvenli"));

    actions.appendChild(btnBlock);
    actions.appendChild(btnSafe);
    root.appendChild(actions);

    function renderDots() {
      clearNode(dotsWrap);
      for (let i = 0; i < cards.length; i++) {
        const dot = el("span", "phish-dot");
        if (i < outcomes.length) {
          dot.classList.add(outcomes[i] ? "dot-ok" : "dot-bad");
        } else if (i === cardIdx) {
          dot.classList.add("dot-cur");
        }
        dotsWrap.appendChild(dot);
      }
    }

    function renderCard() {
      const c = cards[cardIdx];
      renderDots();
      if (!c) return;
      progressChip.textContent = `Mesaj ${cardIdx + 1} / ${cards.length}`;
      avatar.textContent = c.channelIcon;
      chBadge.textContent = c.channel;
      senderText.textContent = c.sender;
      msgSubject.textContent = c.subject || "Yeni İleti";
      msgBody.textContent = c.body;

      msgCard.classList.remove("phish-card-enter");
      void msgCard.offsetWidth;
      msgCard.classList.add("phish-card-enter");
    }

    function decide(choseSafe) {
      if (locked || cardIdx >= cards.length) return;
      const c = cards[cardIdx];
      const isRight = choseSafe === c.isSafe;
      outcomes.push(isRight);

      if (isRight) {
        correctHits += 1;
        localStreak += 1;
        const streakBonus = Math.max(0, (localStreak - 1) * 10);
        earnedPoints += 40 + streakBonus;
        window.SoundEngine.playSpotFound();
        flashNote.className = "mg-toast toast-good";
        flashNote.textContent = `✅ Doğru! +${40 + streakBonus} Puan — ${c.reason}`;
      } else {
        localStreak = 0;
        earnedPoints = Math.max(0, earnedPoints - 20);
        window.SoundEngine.playBreach();
        flashNote.className = "mg-toast toast-bad";
        flashNote.textContent = `🚨 Hatalı! (-20 Puan) — ${c.reason}`;
      }

      streakChip.textContent = `🔥 ${localStreak}`;
      miniScoreChip.textContent = `${earnedPoints} Puan`;
      cardIdx += 1;

      if (cardIdx >= cards.length) {
        locked = true;
        renderDots();
        btnSafe.disabled = true;
        btnBlock.disabled = true;
        const success = correctHits >= 3;
        const remSec = ctx.getRemainingSec();
        const speedBonus = success
          ? Math.max(0, Math.min(meta.maxSpeedBonus, Math.round((remSec / meta.durationSec) * meta.maxSpeedBonus)))
          : 0;

        if (success) window.SoundEngine.playPuzzleSolve();
        progressChip.className = `mg-chip ${success ? "mg-chip-emerald" : "mg-chip-coral"}`;
        progressChip.textContent = `${correctHits} / ${cards.length} Doğru`;

        ctx.onComplete({
          success,
          basePoints: earnedPoints,
          speedBonus,
          penalty: 0,
          summary: `5 mesajdan ${correctHits} tanesi doğru sınıflandırıldı!`
        });
      } else {
        renderCard();
      }
    }

    btnBlock.addEventListener("click", () => decide(false));
    btnSafe.addEventListener("click", () => decide(true));

    renderCard();
    container.appendChild(root);

    return {
      lock() {
        locked = true;
        btnSafe.disabled = true;
        btnBlock.disabled = true;
      }
    };
  }

  // ==========================================================================
  //  GENEL DIŞA AKTARIM
  // ==========================================================================
  function mountMiniGame(gameId, container, ctx) {
    const meta = MINI_GAMES.find((m) => m.id === gameId);
    if (!meta) return { lock() {} };

    if (gameId === "mg-pipe") return mountPipePuzzle(container, meta, ctx);
    if (gameId === "mg-office") return mountOfficeSpotGame(container, meta, ctx);
    if (gameId === "mg-server") return mountServerArchitectureGame(container, meta, ctx);
    if (gameId === "mg-pipeline") return mountPipelineOrderGame(container, meta, ctx);
    if (gameId === "mg-phishing") return mountPhishingDefenseGame(container, meta, ctx);
    return { lock() {} };
  }

  window.MINI_GAMES = MINI_GAMES;
  window.MiniGameEngine = {
    mountMiniGame,
    evaluatePipeNetwork,
    createPipeGridInitial,
    getRotatedPorts,
    OFFICE_HAZARDS,
    SCAM_POPUPS,
    SCAM_SCHEDULE_SEC
  };
})();
