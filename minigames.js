/**
 * ============================================================================
 *  5 ETKİLEŞİMLİ, MOBİL ÖNCELİKLİ GÖRSEL MİNİ OYUN MODÜLÜ
 *  - Tamamen dokunmatik uyumlu (tap-to-rotate / tap-to-select / tap-to-place)
 *  - Temiz inline SVG (createElementNS) + Sıfır innerHTML (Sıkı XSS koruması)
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
      title: "Ofisteki Güvenlik Açıklarını Bul",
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
      title: "Sunucu Odası & Yedekleme Mimarisi",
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
    // Başlangıçta hiçbiri çözülmüş durumda değildir; ~7 dokunuşla tamamlanır.
    return [
      { row: 0, col: 0, type: "straight", rot: 1 }, // hedef: 0 veya 2 (E-W)
      { row: 0, col: 1, type: "corner", rot: 3 },   // hedef: 1 (S-W)
      { row: 0, col: 2, type: "corner", rot: 2 },   // decoy
      { row: 1, col: 0, type: "tee", rot: 0 },      // alternatif / decoy
      { row: 1, col: 1, type: "corner", rot: 1 },   // hedef: 3 (N-E)
      { row: 1, col: 2, type: "corner", rot: 0 },   // hedef: 1 (S-W)
      { row: 2, col: 0, type: "corner", rot: 1 },   // decoy
      { row: 2, col: 1, type: "straight", rot: 1 }, // decoy
      { row: 2, col: 2, type: "corner", rot: 2 }    // hedef: 3 (N-E)
    ];
  }

  function evaluatePipeNetwork(cells) {
    // BFS ile (0,0) Batı portundan (3) başlayarak enerji alan tüm hücreleri bul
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

    const g = svgEl("g", {
      transform: `rotate(${(rot % 4) * 90} 50 50)`
    });

    const outerStroke = isEnergized ? "#10b981" : "#334155";
    const innerStroke = isEnergized ? "#6ee7b7" : "#64748b";

    function addPath(d) {
      g.appendChild(
        svgEl("path", {
          d,
          fill: "none",
          stroke: outerStroke,
          "stroke-width": "22",
          "stroke-linecap": "butt",
          "stroke-linejoin": "round"
        })
      );
      g.appendChild(
        svgEl("path", {
          d,
          fill: "none",
          stroke: innerStroke,
          "stroke-width": isEnergized ? "7" : "4",
          "stroke-dasharray": isEnergized ? "8 6" : "none",
          "stroke-linecap": "round",
          "stroke-linejoin": "round"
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

    // Merkez bağlantı halkası
    g.appendChild(
      svgEl("circle", {
        cx: "50",
        cy: "50",
        r: "10",
        fill: isEnergized ? "#059669" : "#1e293b",
        stroke: isEnergized ? "#a7f3d0" : "#475569",
        "stroke-width": "3"
      })
    );

    svg.appendChild(g);
    return svg;
  }

  function mountPipePuzzle(container, meta, ctx) {
    clearNode(container);
    const cells = createPipeGridInitial();
    let moves = 0;
    let locked = ctx.locked;

    const root = el("div", "mg-pipe-wrap");

    const topBar = el("div", "mg-status-row");
    const statusChip = el("span", "mg-chip mg-chip-cyan", "🔌 Şirket → Banka hattını birleştir");
    const movesChip = el("span", "mg-chip", "Hamle: 0");
    topBar.appendChild(statusChip);
    topBar.appendChild(movesChip);
    root.appendChild(topBar);

    const boardFrame = el("div", "pipe-board-frame");

    const startBadge = el("div", "pipe-endpoint pipe-start");
    startBadge.appendChild(el("span", "pipe-ep-icon", "🏢"));
    startBadge.appendChild(el("span", "pipe-ep-label", "Şirket"));
    startBadge.appendChild(el("span", "pipe-ep-arrow", "➜"));

    const endBadge = el("div", "pipe-endpoint pipe-end");
    endBadge.appendChild(el("span", "pipe-ep-arrow", "➜"));
    endBadge.appendChild(el("span", "pipe-ep-icon", "🏦"));
    endBadge.appendChild(el("span", "pipe-ep-label", "Banka"));

    const grid = el("div", "pipe-grid");

    const tileButtons = cells.map((cell, idx) => {
      const btn = el("button", "pipe-tile-btn");
      btn.type = "button";
      btn.setAttribute("aria-label", `Ağ parçası ${idx + 1}, döndürmek için dokun`);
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

    const topRow = el("div", "pipe-io-row pipe-io-top");
    topRow.appendChild(startBadge);

    const bottomRow = el("div", "pipe-io-row pipe-io-bottom");
    bottomRow.appendChild(endBadge);

    boardFrame.appendChild(topRow);
    boardFrame.appendChild(grid);
    boardFrame.appendChild(bottomRow);
    root.appendChild(boardFrame);

    const hint = el("p", "mg-helper-text", "İpucu: Her dokunuş boruyu saat yönünde 90° döndürür. Yeşil akışı Banka çıkışına ulaştır!");
    root.appendChild(hint);

    function renderBoard() {
      const { energized, solved } = evaluatePipeNetwork(cells);
      startBadge.classList.toggle("active", energized.has(0));
      endBadge.classList.toggle("active", solved);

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
  //  2. OFİSTEKİ GÜVENLİK AÇIKLARINI BUL (75 sn • 6 ISO AÇIĞI + CANLI TUZAKLAR)
  // ==========================================================================
  const OFFICE_HAZARDS = [
    { id: "sticky-note", code: "A.9.3.1", label: "Parola Post-it (A.9.3.1)", fx: 53, fy: 16 },
    { id: "unlocked-pc", code: "A.9.4.2", label: "Kilitsiz Ekran (A.9.4.2)", fx: 31, fy: 30 },
    { id: "usb-drive", code: "A.13.2.1", label: "Şifresiz USB (A.13.2.1)", fx: 21, fy: 70 },
    { id: "salary-sheet", code: "A.9.4.1", label: "İK Maaş Dosyası (A.9.4.1)", fx: 81, fy: 74 },
    { id: "whatsapp-web", code: "A.13.2.3", label: "WhatsApp Web (A.13.2.3)", fx: 78, fy: 32 },
    { id: "intern-nda", code: "A.13.2.4", label: "İmzasız NDA (A.13.2.4)", fx: 49, fy: 68 }
  ];

  const SCAM_POPUPS = [
    {
      id: "scam-iphone",
      title: "🎉 TEBRİKLER! Yeni iPhone 16 Pro Max Kazandınız!",
      sub: "Şirket içi şanslı çalışan çekilişi! Ödülünüzü 60 saniye içinde onaylayın.",
      trapLabel: "🎁 Ödülü Al",
      safeLabel: "Sil & Bildir 🛡️"
    },
    {
      id: "scam-car",
      title: "🚗 ŞANSLI ÇALIŞAN! Ücretsiz Araba Çekilişi — Hemen Al!",
      sub: "Tıklayın ve kurumsal hesabınızla teslimat formunu hemen doldurun!",
      trapLabel: "🚗 Hemen Al",
      safeLabel: "Sil & Bildir 🛡️"
    },
    {
      id: "scam-email",
      title: "⚠️ ACİL: Şirket E-postanız Kapanıyor! Şifrenizi Doğrulayın.",
      sub: "Kimden: bt-acil-destek@posta-dogrula99.xyz • 5 dk içinde doğrulayın.",
      trapLabel: "🔓 Aç & Doğrula",
      safeLabel: "Sil & Bildir 🛡️"
    },
    {
      id: "scam-refund",
      title: "💰 Hesabınıza 50.000 TL İade Bekliyor — Tıklayın!",
      sub: "Vergi iadesi tutarının aktarılması için hemen giriş yapın.",
      trapLabel: "💰 Ödülü Al / Aç",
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

    // Sabit üst ekran oltalama pop-up yuvası & kırmızı glitch katmanı (body üstünde)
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

    const topBar = el("div", "mg-status-row");
    const foundChip = el("span", "mg-chip mg-chip-cyan", "Bulunan Açıklar: 0 / 6");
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
      foundChip.textContent = `Bulunan Açıklar: ${found.size} / ${OFFICE_HAZARDS.length}`;
      const net = computeLiveScore();
      liveScoreChip.textContent = `Tur Puanı: ${net >= 0 ? "+" : ""}${net}`;
      liveScoreChip.className = `mg-chip ${net < 0 ? "mg-chip-coral" : "mg-chip-gold"}`;
      phishStatChip.textContent = `🛡️ Engellenen: ${scamsBlocked}`;
      if (scamsBlocked > 0) phishStatChip.className = "mg-chip mg-chip-emerald";
    }

    // Etkileşimli Inline SVG Ofis Sahnesi (viewBox 680x420 — 6 belirgin ISO 27001 açığı)
    const sceneWrap = el("div", "office-scene-frame");
    const floatLayer = el("div", "office-float-layer");

    function spawnFloatBadge(hazard) {
      const badge = el("div", "office-float-badge", `+100 Puan • ${hazard.code}`);
      badge.style.left = `${hazard.fx}%`;
      badge.style.top = `${hazard.fy}%`;
      floatLayer.appendChild(badge);
      const t = setTimeout(() => {
        if (badge.parentNode) badge.parentNode.removeChild(badge);
      }, 1150);
      scheduledTimers.push(t);
    }

    const svg = svgEl("svg", {
      viewBox: "0 0 680 420",
      class: "office-scene-svg",
      role: "img",
      "aria-label": "6 güvenlik açığı içeren etkileşimli ofis masası sahnesi"
    });

    // Arka plan duvar + masa yüzeyi
    svg.appendChild(svgEl("rect", { x: "0", y: "0", width: "680", height: "420", rx: "16", fill: "#09132b" }));
    svg.appendChild(svgEl("rect", { x: "0", y: "226", width: "680", height: "194", fill: "#132345" }));
    svg.appendChild(svgEl("rect", { x: "0", y: "224", width: "680", height: "8", fill: "#1f3c68" }));

    // Güvenli Dekor 1: Duvar Saati (Sol Üst)
    const clockG = svgEl("g", { class: "office-decoy" });
    clockG.appendChild(svgEl("circle", { cx: "48", cy: "56", r: "24", fill: "#1e293b", stroke: "#475569", "stroke-width": "3" }));
    clockG.appendChild(svgEl("line", { x1: "48", y1: "56", x2: "48", y2: "40", stroke: "#38bdf8", "stroke-width": "3", "stroke-linecap": "round" }));
    clockG.appendChild(svgEl("line", { x1: "48", y1: "56", x2: "60", y2: "56", stroke: "#cbd5e1", "stroke-width": "2.5", "stroke-linecap": "round" }));
    svg.appendChild(clockG);

    // Güvenli Dekor 2: Masa Lambası (Sol)
    const lampG = svgEl("g", { class: "office-decoy" });
    lampG.appendChild(svgEl("rect", { x: "22", y: "212", width: "52", height: "14", rx: "6", fill: "#334155" }));
    lampG.appendChild(svgEl("path", { d: "M 48 212 L 38 148 L 76 118", fill: "none", stroke: "#475569", "stroke-width": "6", "stroke-linecap": "round" }));
    lampG.appendChild(svgEl("polygon", { points: "64,106 98,124 82,138 56,122", fill: "#0e7490" }));
    svg.appendChild(lampG);

    // Güvenli Dekor 3: Kahve Kupası (Sol Alt)
    const mugG = svgEl("g", { class: "office-decoy" });
    mugG.appendChild(svgEl("rect", { x: "20", y: "326", width: "44", height: "50", rx: "8", fill: "#334155", stroke: "#64748b", "stroke-width": "2" }));
    mugG.appendChild(svgEl("path", { d: "M 64 338 Q 78 338 78 352 Q 78 366 64 366", fill: "none", stroke: "#64748b", "stroke-width": "4" }));
    mugG.appendChild(svgEl("text", { x: "42", y: "358", "text-anchor": "middle", fill: "#cbd5e1", "font-size": "18" }, "☕"));
    svg.appendChild(mugG);

    // Güvenli Dekor 4: Klavye (Alt Orta)
    const kbG = svgEl("g", { class: "office-decoy" });
    kbG.appendChild(svgEl("rect", { x: "242", y: "350", width: "184", height: "46", rx: "8", fill: "#1e293b", stroke: "#475569", "stroke-width": "2" }));
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 9; c++) {
        kbG.appendChild(
          svgEl("rect", {
            x: String(252 + c * 18.5),
            y: String(358 + r * 12),
            width: "13",
            height: "8",
            rx: "2",
            fill: "#334155"
          })
        );
      }
    }
    svg.appendChild(kbG);

    // Güvenli Dekor 5: Saksı Bitkisi (Sağ Arka)
    const plantG = svgEl("g", { class: "office-decoy" });
    plantG.appendChild(svgEl("polygon", { points: "636,184 672,184 666,226 642,226", fill: "#475569" }));
    plantG.appendChild(svgEl("circle", { cx: "654", cy: "168", r: "16", fill: "#0f766e" }));
    plantG.appendChild(svgEl("circle", { cx: "644", cy: "176", r: "11", fill: "#115e59" }));
    svg.appendChild(plantG);

    // Ana Monitör Gövdesi (Sol-Orta)
    svg.appendChild(svgEl("rect", { x: "218", y: "202", width: "42", height: "26", fill: "#334155" }));
    svg.appendChild(svgEl("rect", { x: "188", y: "222", width: "102", height: "9", rx: "4", fill: "#475569" }));
    svg.appendChild(svgEl("rect", { x: "102", y: "38", width: "276", height: "168", rx: "14", fill: "#1e293b", stroke: "#475569", "stroke-width": "3" }));

    // ---- AÇIK 2: KİLİTSİZ AÇIK BİLGİSAYAR EKRANI (A.9.4.2) ----
    const hsPc = svgEl("g", { class: "office-hotspot", "data-hazard": "unlocked-pc" });
    const pcRect = svgEl("rect", { x: "112", y: "48", width: "204", height: "146", rx: "8", fill: "#172554", stroke: "#f43f5e", "stroke-width": "2.5" });
    const pcHead = svgEl("rect", { x: "112", y: "48", width: "204", height: "26", rx: "6", fill: "#be123c" });
    const pcTitle = svgEl("text", { x: "120", y: "65", fill: "#fff", "font-size": "11", "font-weight": "800" }, "🔓 OTURUM AÇIK (KİLİTSİZ)");
    const pcBar1 = svgEl("rect", { x: "124", y: "88", width: "124", height: "10", rx: "4", fill: "#38bdf8", opacity: "0.65" });
    const pcBar2 = svgEl("rect", { x: "124", y: "108", width: "164", height: "10", rx: "4", fill: "#94a3b8", opacity: "0.45" });
    const pcBar3 = svgEl("rect", { x: "124", y: "128", width: "142", height: "10", rx: "4", fill: "#94a3b8", opacity: "0.45" });
    const pcWarn = svgEl("text", { x: "214", y: "168", "text-anchor": "middle", fill: "#fda4af", "font-size": "12", "font-weight": "800" }, "Zaman Aşımı / Kilit Yok!");
    hsPc.appendChild(pcRect);
    hsPc.appendChild(pcHead);
    hsPc.appendChild(pcTitle);
    hsPc.appendChild(pcBar1);
    hsPc.appendChild(pcBar2);
    hsPc.appendChild(pcBar3);
    hsPc.appendChild(pcWarn);
    svg.appendChild(hsPc);

    // ---- AÇIK 1: MONİTÖRDEKİ SARI PAROLA POST-İTİ (A.9.3.1) ----
    const hsNote = svgEl("g", { class: "office-hotspot", "data-hazard": "sticky-note" });
    const noteBg = svgEl("rect", { x: "320", y: "24", width: "92", height: "74", rx: "7", fill: "#fde047", stroke: "#ca8a04", "stroke-width": "2.5" });
    const noteT1 = svgEl("text", { x: "366", y: "48", "text-anchor": "middle", fill: "#422006", "font-size": "11", "font-weight": "800" }, "PAROLA:");
    const noteT2 = svgEl("text", { x: "366", y: "68", "text-anchor": "middle", fill: "#713f12", "font-size": "12", "font-weight": "800" }, "Admin2026!");
    const noteT3 = svgEl("text", { x: "366", y: "86", "text-anchor": "middle", fill: "#854d0e", "font-size": "9", "font-weight": "700" }, "(Unutma!)");
    hsNote.appendChild(noteBg);
    hsNote.appendChild(noteT1);
    hsNote.appendChild(noteT2);
    hsNote.appendChild(noteT3);
    svg.appendChild(hsNote);

    // İkinci Ekran / Dizüstü Bilgisayar Gövdesi (Sağ Üst)
    svg.appendChild(svgEl("rect", { x: "426", y: "52", width: "202", height: "152", rx: "12", fill: "#1e293b", stroke: "#475569", "stroke-width": "3" }));
    svg.appendChild(svgEl("rect", { x: "412", y: "202", width: "230", height: "12", rx: "6", fill: "#334155" }));

    // ---- AÇIK 5: AÇIK KİŞİSEL WHATSAPP WEB (A.13.2.3) ----
    const hsWa = svgEl("g", { class: "office-hotspot", "data-hazard": "whatsapp-web" });
    const waBg = svgEl("rect", { x: "436", y: "62", width: "182", height: "132", rx: "7", fill: "#0b141a", stroke: "#22c55e", "stroke-width": "2.5" });
    const waHead = svgEl("rect", { x: "436", y: "62", width: "182", height: "25", rx: "6", fill: "#15803d" });
    const waTitle = svgEl("text", { x: "445", y: "79", fill: "#fff", "font-size": "11", "font-weight": "800" }, "💬 WhatsApp Web (Kişisel)");
    const waBubble = svgEl("rect", { x: "450", y: "98", width: "156", height: "54", rx: "8", fill: "#14532d", stroke: "#4ade80", "stroke-width": "1" });
    const waMsg1 = svgEl("text", { x: "458", y: "116", fill: "#ecfdf5", "font-size": "10", "font-weight": "700" }, "Müşteri T.C.: 2481956...");
    const waMsg2 = svgEl("text", { x: "458", y: "134", fill: "#bbf7d0", "font-size": "10", "font-weight": "700" }, "Kişisel gruptan attım ✓✓");
    const waFoot = svgEl("text", { x: "527", y: "178", "text-anchor": "middle", fill: "#fca5a5", "font-size": "10", "font-weight": "800" }, "⚠️ Yetkisiz Sohbet!");
    hsWa.appendChild(waBg);
    hsWa.appendChild(waHead);
    hsWa.appendChild(waTitle);
    hsWa.appendChild(waBubble);
    hsWa.appendChild(waMsg1);
    hsWa.appendChild(waMsg2);
    hsWa.appendChild(waFoot);
    svg.appendChild(hsWa);

    // ---- AÇIK 3: ŞİFRESİZ KİŞİSEL USB BELLEK (A.13.2.1) ----
    const hsUsb = svgEl("g", { class: "office-hotspot", "data-hazard": "usb-drive" });
    const usbHalo = svgEl("rect", { x: "86", y: "252", width: "118", height: "74", rx: "12", fill: "rgba(244,63,94,0.14)", stroke: "rgba(251,113,133,0.6)", "stroke-dasharray": "5 3", "stroke-width": "2" });
    const usbMetal = svgEl("rect", { x: "98", y: "276", width: "20", height: "20", rx: "2", fill: "#cbd5e1" });
    const usbBody = svgEl("rect", { x: "118", y: "270", width: "74", height: "32", rx: "6", fill: "#f43f5e", stroke: "#fda4af", "stroke-width": "2" });
    const usbLabel = svgEl("text", { x: "155", y: "290", "text-anchor": "middle", fill: "#fff", "font-size": "11", "font-weight": "800" }, "USB (AÇIK)");
    const usbSub = svgEl("text", { x: "145", y: "318", "text-anchor": "middle", fill: "#fda4af", "font-size": "9.5", "font-weight": "800" }, "Şifresiz Bellek");
    hsUsb.appendChild(usbHalo);
    hsUsb.appendChild(usbMetal);
    hsUsb.appendChild(usbBody);
    hsUsb.appendChild(usbLabel);
    hsUsb.appendChild(usbSub);
    svg.appendChild(hsUsb);

    // ---- AÇIK 6: İMZASIZ STAJYER NDA DOSYASI (A.13.2.4) ----
    const hsNda = svgEl("g", { class: "office-hotspot", "data-hazard": "intern-nda" });
    const ndaBg = svgEl("rect", { x: "238", y: "242", width: "188", height: "94", rx: "9", fill: "#fef3c7", stroke: "#f59e0b", "stroke-width": "3" });
    const ndaHead = svgEl("rect", { x: "238", y: "242", width: "188", height: "25", rx: "7", fill: "#b45309" });
    const ndaTitle = svgEl("text", { x: "332", y: "259", "text-anchor": "middle", fill: "#fff", "font-size": "10.5", "font-weight": "800" }, "📜 STAJYER NDA DOSYASI");
    const ndaL1 = svgEl("text", { x: "250", y: "286", fill: "#451a03", "font-size": "10.5", "font-weight": "700" }, "Yeni Stajyer: Proje Erişimi");
    const ndaStamp = svgEl("rect", { x: "250", y: "298", width: "164", height: "26", rx: "6", fill: "#fee2e2", stroke: "#dc2626", "stroke-width": "1.5" });
    const ndaSign = svgEl("text", { x: "332", y: "315", "text-anchor": "middle", fill: "#b91c1c", "font-size": "11", "font-weight": "800" }, "❌ İMZA: EKSİK / BOŞ!");
    hsNda.appendChild(ndaBg);
    hsNda.appendChild(ndaHead);
    hsNda.appendChild(ndaTitle);
    hsNda.appendChild(ndaL1);
    hsNda.appendChild(ndaStamp);
    hsNda.appendChild(ndaSign);
    svg.appendChild(hsNda);

    // ---- AÇIK 4: AÇIK İK MAAŞ BORDROSU DOSYASI (A.9.4.1) ----
    const hsSheet = svgEl("g", { class: "office-hotspot", "data-hazard": "salary-sheet" });
    const sheetBg = svgEl("rect", { x: "452", y: "244", width: "204", height: "144", rx: "9", fill: "#f8fafc", stroke: "#f97316", "stroke-width": "3" });
    const sheetHead = svgEl("rect", { x: "452", y: "244", width: "204", height: "28", rx: "7", fill: "#ea580c" });
    const sheetTitle = svgEl("text", { x: "554", y: "262", "text-anchor": "middle", fill: "#fff", "font-size": "11", "font-weight": "800" }, "📂 GİZLİ: İK MAAŞ LİSTESİ");
    const sLine1 = svgEl("text", { x: "466", y: "294", fill: "#0f172a", "font-size": "11", "font-weight": "700" }, "Ahmet Y. — 85.000 TL");
    const sLine2 = svgEl("text", { x: "466", y: "316", fill: "#0f172a", "font-size": "11", "font-weight": "700" }, "Selin K. — 92.000 TL");
    const sLine3 = svgEl("text", { x: "466", y: "338", fill: "#0f172a", "font-size": "11", "font-weight": "700" }, "Mert A.  — 78.000 TL");
    const sWarn = svgEl("text", { x: "554", y: "370", "text-anchor": "middle", fill: "#c2410c", "font-size": "10.5", "font-weight": "800" }, "Masada Herkese Açık!");
    hsSheet.appendChild(sheetBg);
    hsSheet.appendChild(sheetHead);
    hsSheet.appendChild(sheetTitle);
    hsSheet.appendChild(sLine1);
    hsSheet.appendChild(sLine2);
    hsSheet.appendChild(sLine3);
    hsSheet.appendChild(sWarn);
    svg.appendChild(hsSheet);

    // 6 Maddelik Kontrol Listesi
    const checklist = el("div", "office-checklist");
    const pillMap = new Map();
    OFFICE_HAZARDS.forEach((h) => {
      const pill = el("span", "office-check-pill", `⬜ ${h.label}`);
      checklist.appendChild(pill);
      pillMap.set(h.id, pill);
    });

    // ---- CANLI OLTALAMA / SAHTE ÖDÜL POP-UP MOTORU ----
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

      const topRow = el("div", "scam-popup-top");
      topRow.appendChild(el("span", "scam-live-tag", "🔔 YENİ BİLDİRİM"));
      topRow.appendChild(el("span", "scam-ttl-label", "8 sn"));
      card.appendChild(topRow);

      card.appendChild(el("div", "scam-popup-title", scam.title));
      card.appendChild(el("div", "scam-popup-sub", scam.sub));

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

      // 8 saniye boyunca dokunulmazsa zararsızca kaybolur (0 puan)
      activePopupDismissTimer = setTimeout(() => {
        clearActivePopup();
      }, SCAM_TTL_MS);
    }

    // 4 sahte bildirimi 10s, 25s, 42s, 58s aralıklarında planla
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
        noteBg.setAttribute("fill", "#065f46");
        noteBg.setAttribute("stroke", "#34d399");
        noteT1.setAttribute("fill", "#ecfdf5");
        noteT1.textContent = "✅ İMHA";
        noteT2.setAttribute("fill", "#a7f3d0");
        noteT2.textContent = "EDİLDİ";
        noteT3.setAttribute("fill", "#6ee7b7");
        noteT3.textContent = "A.9.3.1";
      } else if (hazardId === "unlocked-pc") {
        pcRect.setAttribute("fill", "#064e3b");
        pcRect.setAttribute("stroke", "#34d399");
        pcHead.setAttribute("fill", "#059669");
        pcTitle.textContent = "🔒 EKRAN KİLİTLENDİ";
        pcWarn.setAttribute("fill", "#6ee7b7");
        pcWarn.textContent = "✅ A.9.4.2 Güvende";
      } else if (hazardId === "usb-drive") {
        usbHalo.setAttribute("fill", "rgba(16,185,129,0.16)");
        usbHalo.setAttribute("stroke", "#34d399");
        usbBody.setAttribute("fill", "#059669");
        usbBody.setAttribute("stroke", "#6ee7b7");
        usbLabel.textContent = "✅ GÜVENLİ";
        usbSub.setAttribute("fill", "#6ee7b7");
        usbSub.textContent = "A.13.2.1";
      } else if (hazardId === "salary-sheet") {
        sheetBg.setAttribute("fill", "#064e3b");
        sheetBg.setAttribute("stroke", "#34d399");
        sheetHead.setAttribute("fill", "#059669");
        sheetTitle.textContent = "✅ BELGE KİLİTLENDİ";
        sLine1.setAttribute("fill", "#a7f3d0");
        sLine1.textContent = "Erişim Kısıtlandı";
        sLine2.textContent = "";
        sLine3.textContent = "";
        sWarn.setAttribute("fill", "#6ee7b7");
        sWarn.textContent = "A.9.4.1 Güvende";
      } else if (hazardId === "whatsapp-web") {
        waBg.setAttribute("fill", "#064e3b");
        waBg.setAttribute("stroke", "#34d399");
        waHead.setAttribute("fill", "#059669");
        waTitle.textContent = "✅ OTURUM KAPATILDI";
        waBubble.setAttribute("fill", "#047857");
        waMsg1.textContent = "Kurumsal şifreli kanala";
        waMsg2.textContent = "yönlendirildi (A.13.2.3)";
        waFoot.setAttribute("fill", "#6ee7b7");
        waFoot.textContent = "✅ Güvende";
      } else if (hazardId === "intern-nda") {
        ndaBg.setAttribute("fill", "#064e3b");
        ndaBg.setAttribute("stroke", "#34d399");
        ndaHead.setAttribute("fill", "#059669");
        ndaTitle.textContent = "✅ NDA İMZALANDI";
        ndaL1.setAttribute("fill", "#d1fae5");
        ndaL1.textContent = "Gizlilik Sözleşmesi Tamam";
        ndaStamp.setAttribute("fill", "#047857");
        ndaStamp.setAttribute("stroke", "#6ee7b7");
        ndaSign.setAttribute("fill", "#ecfdf5");
        ndaSign.textContent = "✅ İMZALANDI (A.13.2.4)";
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
  //  3. SUNUCU ODASI & YEDEKLEME MİMARİSİ (YANGIN SİMÜLASYONU)
  // ==========================================================================
  const SERVER_ITEMS = [
    { id: "main-server", label: "Ana Sunucu", icon: "🖥️", target: "main" },
    { id: "backup", label: "Yedekleme (Backup)", icon: "💾", target: "offsite" },
    { id: "fire-suppression", label: "Yangın Söndürme Sistemi", icon: "🧯", target: "main" },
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

    const topBar = el("div", "mg-status-row");
    const statusChip = el("span", "mg-chip mg-chip-cyan", "1. Ekipmana dokun → 2. Bölgeye yerleştir");
    const placedChip = el("span", "mg-chip", "Yerleşen: 0 / 4");
    topBar.appendChild(statusChip);
    topBar.appendChild(placedChip);
    root.appendChild(topBar);

    const alertBanner = el("div", "mg-toast hidden");
    root.appendChild(alertBanner);

    // Ekipman Tepsisi
    const tray = el("div", "server-items-tray");
    root.appendChild(tray);

    // 2 Görsel Bölge (Ana Sunucu Odası + Uzak Yedekleme Merkezi)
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
      card.appendChild(head);
      card.appendChild(slotsBox);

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

      return { card, slotsBox };
    }

    const mainZone = createZoneCard("main", "🏢", "Ana Sunucu Odası (Şirket)", "Üretim sistemleri ve fiziksel güvenlik");
    const offsiteZone = createZoneCard("offsite", "☁️", "Uzak Yedekleme Merkezi (Off-site)", "Felaket kurtarma & coğrafi ayrım");

    zonesGrid.appendChild(mainZone.card);
    zonesGrid.appendChild(offsiteZone.card);
    root.appendChild(zonesGrid);

    // Test Butonu
    const testBtn = el("button", "btn-primary mg-test-btn", "🔥 Sistemi Test Et (Yangın Simülasyonu)");
    testBtn.type = "button";
    testBtn.disabled = true;
    root.appendChild(testBtn);

    function renderAll() {
      clearNode(tray);
      clearNode(mainZone.slotsBox);
      clearNode(offsiteZone.slotsBox);

      let placedCount = 0;

      SERVER_ITEMS.forEach((item) => {
        const loc = placements[item.id];
        if (loc) placedCount++;

        const chip = el("button", "server-item-btn");
        chip.type = "button";
        chip.disabled = locked;
        if (selectedItemId === item.id) chip.classList.add("selected");
        chip.appendChild(el("span", "srv-item-icon", item.icon));
        chip.appendChild(el("span", "srv-item-label", item.label));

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

      if (tray.childNodes.length === 0) {
        tray.appendChild(el("span", "tray-done-msg", "✅ Tüm ekipmanlar yerleştirildi — değiştirmek için öğeye dokunabilirsin."));
      }
      if (mainZone.slotsBox.childNodes.length === 0) {
        mainZone.slotsBox.appendChild(el("span", "zone-placeholder", "Buraya eklemek için ekipman seçip dokun"));
      }
      if (offsiteZone.slotsBox.childNodes.length === 0) {
        offsiteZone.slotsBox.appendChild(el("span", "zone-placeholder", "Buraya eklemek için ekipman seçip dokun"));
      }

      mainZone.card.classList.toggle("awaiting-drop", Boolean(selectedItemId));
      offsiteZone.card.classList.toggle("awaiting-drop", Boolean(selectedItemId));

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
            "🔥 YANGIN ALARMI! Yedekleme (Backup) Ana Sunucu ile aynı odada — tüm veriler yandı! (-25 Puan) Backup'ı Uzak Merkeze taşı!";
        } else {
          alertBanner.textContent =
            "🚨 KORUMA EKSİK! Ana Sunucu, Yangın Söndürme ve Biyometrik Kilit Ana Sunucu Odası'nda; Yedekleme Uzak Merkezde olmalı! (-25 Puan)";
        }
      }
    });

    renderAll();
    container.appendChild(root);

    return {
      lock() {
        locked = true;
        renderAll();
      }
    };
  }

  // ==========================================================================
  //  4. GÜVENLİ YAYIN HATTI (RELEASE PIPELINE ORDER — A.14.2.7 – A.14.2.9)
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

    const topBar = el("div", "mg-status-row");
    const statusChip = el("span", "mg-chip mg-chip-cyan", "3 güvenlik kapısını 1 → 2 → 3 sırasıyla yerleştir");
    topBar.appendChild(statusChip);
    root.appendChild(topBar);

    const feedbackBox = el("div", "mg-toast hidden");
    root.appendChild(feedbackBox);

    // Görsel Yayın Hattı Akışı
    const flowTrack = el("div", "pipeline-flow-track");

    const startNode = el("div", "pipe-stage-fixed stage-start");
    startNode.appendChild(el("span", "", "🏗️ Dış Geliştirme"));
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
    endNode.appendChild(el("span", "", "🚀 Canlıya Al (Production)"));
    flowTrack.appendChild(endNode);

    root.appendChild(flowTrack);

    // Seçilebilir Kapı Kartları Tepsisi
    const tray = el("div", "pipeline-tray");
    root.appendChild(tray);

    const verifyBtn = el("button", "btn-primary mg-test-btn", "🚀 Yayın Hattını Doğrula");
    verifyBtn.type = "button";
    verifyBtn.disabled = true;
    root.appendChild(verifyBtn);

    function renderPipeline() {
      const placedIds = new Set(slots.filter(Boolean).map((g) => g.id));

      slotEls.forEach((slotBtn, idx) => {
        clearNode(slotBtn);
        slotBtn.disabled = locked || !slots[idx];
        slotBtn.classList.remove("filled", "slot-wrong", "slot-ok");

        const numBadge = el("span", "slot-num", String(idx + 1));
        slotBtn.appendChild(numBadge);

        if (slots[idx]) {
          slotBtn.classList.add("filled");
          slotBtn.appendChild(el("span", "slot-title", `${slots[idx].icon} ${slots[idx].title}`));
          slotBtn.appendChild(el("span", "slot-code", slots[idx].code));
        } else {
          slotBtn.appendChild(el("span", "slot-empty", `${idx + 1}. Güvenlik Kapısı (Aşağıdan seç)`));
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

        card.addEventListener("click", () => {
          if (locked) return;
          const emptyIdx = slots.indexOf(null);
          if (emptyIdx === -1) return;
          slots[emptyIdx] = gate;
          window.SoundEngine.playRotate();
          renderPipeline();
        });
        tray.appendChild(card);
      });

      if (tray.childNodes.length === 0) {
        tray.appendChild(el("span", "tray-done-msg", "Çıkarmak istediğin kapıya dokunabilir veya doğrulayabilirsin."));
      }

      verifyBtn.disabled = locked || slots.includes(null);
    }

    verifyBtn.addEventListener("click", () => {
      if (locked || slots.includes(null)) return;
      const isCorrect = slots[0].order === 1 && slots[1].order === 2 && slots[2].order === 3;

      if (isCorrect) {
        locked = true;
        slotEls.forEach((s) => s.classList.add("slot-ok"));
        endNode.classList.add("live-ok");
        statusChip.className = "mg-chip mg-chip-emerald";
        statusChip.textContent = "✅ Güvenli Yayın Hattı Onaylandı!";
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
          "🚨 Sıralama hatalı! Önce dış kaynak kodu incelenir, sonra güvenlik testi, en son kullanıcı kabul testi (UAT) yapılır. (-25 Puan)";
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
  //  5. HIZLI OLTALAMA AVCISI (RAPID PHISHING & MESSAGING DEFENSE — A.13.2.3)
  // ==========================================================================
  const PHISHING_CARDS = [
    {
      id: "ph-1",
      channel: "WhatsApp (Kişisel Grup)",
      channelIcon: "💬",
      sender: "Hızlı Destek Grubu",
      body: "Acil! 30 müşterinin T.C. kimlik ve telefon listesini buraya Excel dosyası olarak atar mısın?",
      isSafe: false,
      reason: "Gizli müşteri verileri kişisel WhatsApp grubundan paylaşılamaz (A.13.2.3)."
    },
    {
      id: "ph-2",
      channel: "Harici E-posta",
      channelIcon: "📧",
      sender: "destek@banka-giris99.xyz",
      body: "Kurumsal hesabınız 1 saat içinde kapatılacaktır! Şifrenizi doğrulamak için hemen tıklayın: http://banka-giris99.xyz/onay",
      isSafe: false,
      reason: "Sahte alan adı (.xyz) ve aciliyet baskısı içeren klasik oltalama (phishing) saldırısı!"
    },
    {
      id: "ph-3",
      channel: "Kurumsal E-posta (TLS Şifreli)",
      channelIcon: "🔐",
      sender: "hukuk@sirketimiz.com.tr",
      body: "Sözleşme taslağı kurum onaylı uçtan uca şifreli belge portalına yüklendi. Erişim parolası ayrı kanaldan iletildi.",
      isSafe: true,
      reason: "Kurum onaylı ve şifreli elektronik iletişim kanalı A.13.2.3 ile tam uyumludur."
    },
    {
      id: "ph-4",
      channel: "Ücretsiz E-posta Servisi",
      channelIcon: "⚠️",
      sender: "bt-destek-acil@gmail.com",
      body: "Sunucu güncellemesi için şirket e-posta parolanızı ve telefonunuza gelen 6 haneli 2FA kodunu hemen yanıtlayın.",
      isSafe: false,
      reason: "BT ekibi asla harici Gmail adresinden parola veya 2FA kodu istemez!"
    },
    {
      id: "ph-5",
      channel: "Kurumsal İK Portalı (İmzalı)",
      channelIcon: "✉️",
      sender: "ik-bildirim@sirketimiz.com.tr",
      body: "Yıllık izin talebiniz onaylanmıştır. Detayları tarayıcınızdan kurumsal İK portalına kendi hesabınızla girip görebilirsiniz.",
      isSafe: true,
      reason: "Resmi kurumsal gönderici, hassas veri veya şüpheli link içermeyen güvenli bildirim."
    }
  ];

  function mountPhishingDefenseGame(container, meta, ctx) {
    clearNode(container);
    const cards = seededShuffle(PHISHING_CARDS, `${ctx.seed}:phishing`);
    let cardIdx = 0;
    let correctHits = 0;
    let localStreak = 0;
    let earnedPoints = 0;
    let locked = ctx.locked;

    const root = el("div", "mg-phish-wrap");

    const topBar = el("div", "mg-status-row");
    const progressChip = el("span", "mg-chip mg-chip-cyan", "Mesaj: 1 / 5");
    const streakChip = el("span", "mg-chip mg-chip-gold", "🔥 Seri: 0");
    const miniScoreChip = el("span", "mg-chip", "Puan: 0");
    topBar.appendChild(progressChip);
    topBar.appendChild(streakChip);
    topBar.appendChild(miniScoreChip);
    root.appendChild(topBar);

    const flashNote = el("div", "mg-toast hidden");
    root.appendChild(flashNote);

    const msgCard = el("div", "phish-card glass-card");
    const msgTop = el("div", "phish-card-top");
    const chBadge = el("span", "phish-channel");
    const senderText = el("span", "phish-sender");
    msgTop.appendChild(chBadge);
    msgTop.appendChild(senderText);

    const msgBody = el("p", "phish-body");
    msgCard.appendChild(msgTop);
    msgCard.appendChild(msgBody);
    root.appendChild(msgCard);

    const actions = el("div", "phish-actions");
    const btnSafe = el("button", "phish-btn phish-btn-safe", "✅ Güvenli");
    btnSafe.type = "button";
    const btnBlock = el("button", "phish-btn phish-btn-block", "🛡️ Engelle");
    btnBlock.type = "button";
    actions.appendChild(btnSafe);
    actions.appendChild(btnBlock);
    root.appendChild(actions);

    function renderCard() {
      const c = cards[cardIdx];
      if (!c) return;
      progressChip.textContent = `Mesaj: ${cardIdx + 1} / ${cards.length}`;
      chBadge.textContent = `${c.channelIcon} ${c.channel}`;
      senderText.textContent = `Kimden: ${c.sender}`;
      msgBody.textContent = c.body;
    }

    function decide(choseSafe) {
      if (locked || cardIdx >= cards.length) return;
      const c = cards[cardIdx];
      const isRight = choseSafe === c.isSafe;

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

      streakChip.textContent = `🔥 Seri: ${localStreak}`;
      miniScoreChip.textContent = `Puan: ${earnedPoints}`;
      cardIdx += 1;

      if (cardIdx >= cards.length) {
        locked = true;
        btnSafe.disabled = true;
        btnBlock.disabled = true;
        const success = correctHits >= 3;
        const remSec = ctx.getRemainingSec();
        const speedBonus = success
          ? Math.max(0, Math.min(meta.maxSpeedBonus, Math.round((remSec / meta.durationSec) * meta.maxSpeedBonus)))
          : 0;

        if (success) window.SoundEngine.playPuzzleSolve();
        progressChip.className = `mg-chip ${success ? "mg-chip-emerald" : "mg-chip-coral"}`;
        progressChip.textContent = `Tamamlandı: ${correctHits} / ${cards.length} Doğru`;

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

    btnSafe.addEventListener("click", () => decide(true));
    btnBlock.addEventListener("click", () => decide(false));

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
