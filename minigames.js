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
      controlCode: "A.9.3.1 & A.9.4.1",
      controlTitle: "Gizli Kimlik Doğrulama & Erişimin Kısıtlanması",
      department: "Fiziksel & Masaüstü Denetim",
      icon: "🔍",
      durationSec: 45,
      basePoints: 200,
      maxSpeedBonus: 50,
      brief:
        "Çalışan masasını incele ve 4 kritik güvenlik açığına dokunarak hepsini kapat! Hatalı dokunuşlar küçük puan cezası verir.",
      revealSummary:
        "4 Kritik Açık: 1) Monitördeki parola notu (A.9.3.1), 2) Kilitsiz açık ekran (A.9.4.1), 3) Sahipsiz USB bellek, 4) Açık İK maaş bordrosu (A.9.4.1).",
      explanation:
        "A.9.3.1 ve A.9.4.1 kapsamında parolalar açıkta yazılamaz, masa başından kalkarken ekran kilitlenmeli ve gizli belgelere yetkisiz erişim engellenmelidir."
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
  //  2. OFİSTEKİ GÜVENLİK AÇIKLARINI BUL (SVG MASA SAHNESİ — A.9.3.1 & A.9.4.1)
  // ==========================================================================
  const OFFICE_HAZARDS = [
    { id: "sticky-note", label: "Parola Notu (A.9.3.1)" },
    { id: "unlocked-pc", label: "Kilitsiz Ekran (A.9.4.1)" },
    { id: "usb-drive", label: "Sahipsiz USB Bellek" },
    { id: "salary-sheet", label: "Açık Maaş Bordrosu (A.9.4.1)" }
  ];

  function mountOfficeSpotGame(container, meta, ctx) {
    clearNode(container);
    const found = new Set();
    let wrongTaps = 0;
    let locked = ctx.locked;

    const root = el("div", "mg-office-wrap");

    const topBar = el("div", "mg-status-row");
    const foundChip = el("span", "mg-chip mg-chip-cyan", "Bulunan Açık: 0 / 4");
    const wrongChip = el("span", "mg-chip", "Hatalı Dokunuş: 0");
    topBar.appendChild(foundChip);
    topBar.appendChild(wrongChip);
    root.appendChild(topBar);

    const toast = el("div", "mg-toast hidden");
    root.appendChild(toast);

    function showToast(text, isBad) {
      toast.textContent = text;
      toast.className = `mg-toast ${isBad ? "toast-bad" : "toast-good"}`;
    }

    // Etkileşimli Inline SVG Ofis Masası (viewBox 600x340)
    const svg = svgEl("svg", {
      viewBox: "0 0 600 340",
      class: "office-scene-svg",
      role: "img",
      "aria-label": "Ofis masası güvenlik açığı tarama sahnesi"
    });

    // Arka plan duvar & masa yüzeyi (yanlış dokunuş algılayıcısı)
    const bgRect = svgEl("rect", { x: "0", y: "0", width: "600", height: "340", rx: "16", fill: "#0a152e" });
    svg.appendChild(bgRect);

    // Duvar ızgara çizgileri
    svg.appendChild(svgEl("line", { x1: "0", y1: "195", x2: "600", y2: "195", stroke: "#1e3a5f", "stroke-width": "2" }));
    // Masa yüzeyi
    const deskSurf = svgEl("path", {
      d: "M 0 195 L 600 195 L 600 340 L 0 340 Z",
      fill: "#132241"
    });
    svg.appendChild(deskSurf);
    svg.appendChild(svgEl("rect", { x: "0", y: "195", width: "600", height: "8", fill: "#1e3a5f" }));

    // Güvenli Dekor 1: Masa Lambası (Sol Arka)
    const lampGroup = svgEl("g", { class: "office-decoy" });
    lampGroup.appendChild(svgEl("rect", { x: "38", y: "184", width: "54", height: "14", rx: "6", fill: "#334155" }));
    lampGroup.appendChild(svgEl("path", { d: "M 65 184 L 54 110 L 96 76", fill: "none", stroke: "#475569", "stroke-width": "6", "stroke-linecap": "round" }));
    lampGroup.appendChild(svgEl("polygon", { points: "84,64 122,82 104,98 76,82", fill: "#0e7490" }));
    svg.appendChild(lampGroup);

    // Güvenli Dekor 2: Kahve Kupası (Sol Ön)
    const mugGroup = svgEl("g", { class: "office-decoy" });
    mugGroup.appendChild(svgEl("rect", { x: "48", y: "242", width: "44", height: "48", rx: "8", fill: "#334155", stroke: "#64748b", "stroke-width": "2" }));
    mugGroup.appendChild(svgEl("path", { d: "M 92 252 Q 108 252 108 266 Q 108 280 92 280", fill: "none", stroke: "#64748b", "stroke-width": "4" }));
    mugGroup.appendChild(svgEl("text", { x: "70", y: "272", "text-anchor": "middle", fill: "#cbd5e1", "font-size": "18" }, "☕"));
    svg.appendChild(mugGroup);

    // Güvenli Dekor 3: Klavye (Orta Ön)
    const kbGroup = svgEl("g", { class: "office-decoy" });
    kbGroup.appendChild(svgEl("rect", { x: "198", y: "258", width: "178", height: "46", rx: "8", fill: "#1e293b", stroke: "#475569", "stroke-width": "2" }));
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 9; c++) {
        kbGroup.appendChild(
          svgEl("rect", {
            x: String(208 + c * 18),
            y: String(266 + r * 12),
            width: "13",
            height: "8",
            rx: "2",
            fill: "#334155"
          })
        );
      }
    }
    svg.appendChild(kbGroup);

    // Güvenli Dekor 4: Saksı Bitkisi (Sağ Arka)
    const plantGroup = svgEl("g", { class: "office-decoy" });
    plantGroup.appendChild(svgEl("polygon", { points: "518,162 562,162 554,202 526,202", fill: "#475569" }));
    plantGroup.appendChild(svgEl("circle", { cx: "540", cy: "145", r: "20", fill: "#0f766e" }));
    plantGroup.appendChild(svgEl("circle", { cx: "524", cy: "152", r: "14", fill: "#115e59" }));
    plantGroup.appendChild(svgEl("circle", { cx: "556", cy: "152", r: "14", fill: "#115e59" }));
    svg.appendChild(plantGroup);

    // Monitör Gövdesi (Orta)
    svg.appendChild(svgEl("rect", { x: "268", y: "195", width: "44", height: "34", fill: "#334155" }));
    svg.appendChild(svgEl("rect", { x: "238", y: "225", width: "104", height: "10", rx: "5", fill: "#475569" }));
    svg.appendChild(svgEl("rect", { x: "162", y: "34", width: "256", height: "168", rx: "14", fill: "#1e293b", stroke: "#475569", "stroke-width": "3" }));

    // ---- HOTSPOT 2: KİLİTSİZ AÇIK EKRAN (A.9.4.1) ----
    const hsPc = svgEl("g", { class: "office-hotspot", "data-hazard": "unlocked-pc" });
    const pcScreenRect = svgEl("rect", { x: "174", y: "46", width: "232", height: "136", rx: "8", fill: "#172554", stroke: "#f43f5e", "stroke-width": "2" });
    const pcHeader = svgEl("rect", { x: "174", y: "46", width: "232", height: "24", rx: "6", fill: "#be123c" });
    const pcTitle = svgEl("text", { x: "184", y: "62", fill: "#fff", "font-size": "11", "font-weight": "700" }, "🔓 YÖNETİCİ PANELİ (KİLİTSİZ)");
    const pcLine1 = svgEl("rect", { x: "188", y: "84", width: "135", height: "10", rx: "4", fill: "#38bdf8", opacity: "0.6" });
    const pcLine2 = svgEl("rect", { x: "188", y: "104", width: "175", height: "10", rx: "4", fill: "#94a3b8", opacity: "0.45" });
    const pcLine3 = svgEl("rect", { x: "188", y: "124", width: "110", height: "10", rx: "4", fill: "#94a3b8", opacity: "0.45" });
    const pcBadge = svgEl("text", { x: "290", y: "164", "text-anchor": "middle", fill: "#fda4af", "font-size": "12", "font-weight": "700" }, "Oturum Açık Bırakılmış!");
    hsPc.appendChild(pcScreenRect);
    hsPc.appendChild(pcHeader);
    hsPc.appendChild(pcTitle);
    hsPc.appendChild(pcLine1);
    hsPc.appendChild(pcLine2);
    hsPc.appendChild(pcLine3);
    hsPc.appendChild(pcBadge);
    svg.appendChild(hsPc);

    // ---- HOTSPOT 1: MONİTÖRDEKİ SARI PAROLA POST-İTİ (A.9.3.1) ----
    const hsNote = svgEl("g", { class: "office-hotspot", "data-hazard": "sticky-note" });
    const noteBg = svgEl("rect", { x: "342", y: "122", width: "84", height: "66", rx: "6", fill: "#fde047", stroke: "#ca8a04", "stroke-width": "2" });
    const noteLine1 = svgEl("text", { x: "384", y: "144", "text-anchor": "middle", fill: "#422006", "font-size": "11", "font-weight": "800" }, "PAROLA:");
    const noteLine2 = svgEl("text", { x: "384", y: "164", "text-anchor": "middle", fill: "#713f12", "font-size": "12", "font-weight": "800" }, "Admin2026!");
    hsNote.appendChild(noteBg);
    hsNote.appendChild(noteLine1);
    hsNote.appendChild(noteLine2);
    svg.appendChild(hsNote);

    // ---- HOTSPOT 3: MASADA SAHİPSİZ USB BELLEK ----
    const hsUsb = svgEl("g", { class: "office-hotspot", "data-hazard": "usb-drive" });
    // Geniş dokunma alanı (transparent hit pad)
    hsUsb.appendChild(svgEl("rect", { x: "112", y: "212", width: "78", height: "54", rx: "10", fill: "rgba(244,63,94,0.12)", stroke: "rgba(251,113,133,0.45)", "stroke-dasharray": "4 3" }));
    const usbMetal = svgEl("rect", { x: "120", y: "231", width: "16", height: "16", rx: "2", fill: "#cbd5e1" });
    const usbBody = svgEl("rect", { x: "136", y: "227", width: "44", height: "24", rx: "5", fill: "#f43f5e", stroke: "#fda4af", "stroke-width": "2" });
    const usbLabel = svgEl("text", { x: "158", y: "243", "text-anchor": "middle", fill: "#fff", "font-size": "10", "font-weight": "800" }, "USB");
    hsUsb.appendChild(usbMetal);
    hsUsb.appendChild(usbBody);
    hsUsb.appendChild(usbLabel);
    svg.appendChild(hsUsb);

    // ---- HOTSPOT 4: AÇIK İK MAAŞ BORDROSU KAĞIDI (A.9.4.1) ----
    const hsSheet = svgEl("g", { class: "office-hotspot", "data-hazard": "salary-sheet" });
    const sheetBg = svgEl("rect", { x: "422", y: "216", width: "148", height: "102", rx: "8", fill: "#f8fafc", stroke: "#f59e0b", "stroke-width": "3" });
    const sheetHead = svgEl("rect", { x: "422", y: "216", width: "148", height: "24", rx: "6", fill: "#d97706" });
    const sheetTitle = svgEl("text", { x: "496", y: "232", "text-anchor": "middle", fill: "#fff", "font-size": "10", "font-weight": "800" }, "GİZLİ: İK MAAŞ LİSTESİ");
    const sLine1 = svgEl("text", { x: "434", y: "258", fill: "#0f172a", "font-size": "10", "font-weight": "700" }, "Ahmet Y. — 85.000 TL");
    const sLine2 = svgEl("text", { x: "434", y: "276", fill: "#0f172a", "font-size": "10", "font-weight": "700" }, "Selin K. — 92.000 TL");
    const sLine3 = svgEl("text", { x: "434", y: "294", fill: "#0f172a", "font-size": "10", "font-weight": "700" }, "Mert A.  — 78.000 TL");
    hsSheet.appendChild(sheetBg);
    hsSheet.appendChild(sheetHead);
    hsSheet.appendChild(sheetTitle);
    hsSheet.appendChild(sLine1);
    hsSheet.appendChild(sLine2);
    hsSheet.appendChild(sLine3);
    svg.appendChild(hsSheet);

    // Kontrol listesi rozetleri
    const checklist = el("div", "office-checklist");
    const pillMap = new Map();
    OFFICE_HAZARDS.forEach((h) => {
      const pill = el("span", "office-check-pill", `⬜ ${h.label}`);
      checklist.appendChild(pill);
      pillMap.set(h.id, pill);
    });

    function markHazardSecured(hazardId, groupEl) {
      if (locked || found.has(hazardId)) return;
      found.add(hazardId);
      groupEl.classList.add("secured");
      window.SoundEngine.playSpotFound();

      if (hazardId === "sticky-note") {
        noteBg.setAttribute("fill", "#065f46");
        noteBg.setAttribute("stroke", "#34d399");
        noteLine1.setAttribute("fill", "#ecfdf5");
        noteLine1.textContent = "✅ İMHA";
        noteLine2.setAttribute("fill", "#a7f3d0");
        noteLine2.textContent = "EDİLDİ";
      } else if (hazardId === "unlocked-pc") {
        pcScreenRect.setAttribute("fill", "#064e3b");
        pcScreenRect.setAttribute("stroke", "#34d399");
        pcHeader.setAttribute("fill", "#059669");
        pcTitle.textContent = "🔒 EKRAN KİLİTLENDİ";
        pcBadge.setAttribute("fill", "#6ee7b7");
        pcBadge.textContent = "✅ Oturum Güvende";
      } else if (hazardId === "usb-drive") {
        usbBody.setAttribute("fill", "#059669");
        usbBody.setAttribute("stroke", "#6ee7b7");
        usbLabel.textContent = "✅ OK";
      } else if (hazardId === "salary-sheet") {
        sheetBg.setAttribute("fill", "#064e3b");
        sheetBg.setAttribute("stroke", "#34d399");
        sheetHead.setAttribute("fill", "#059669");
        sheetTitle.textContent = "✅ BELGE KİLİTLENDİ";
        sLine1.setAttribute("fill", "#a7f3d0");
        sLine1.textContent = "Erişim Kısıtlandı";
        sLine2.textContent = "";
        sLine3.textContent = "";
      }

      const hObj = OFFICE_HAZARDS.find((x) => x.id === hazardId);
      const pill = pillMap.get(hazardId);
      if (pill && hObj) {
        pill.classList.add("done");
        pill.textContent = `✅ ${hObj.label}`;
      }

      foundChip.textContent = `Bulunan Açık: ${found.size} / 4`;
      showToast(`✅ Güvenlik açığı kapatıldı: ${hObj ? hObj.label : hazardId}`, false);

      if (found.size === OFFICE_HAZARDS.length) {
        locked = true;
        foundChip.className = "mg-chip mg-chip-emerald";
        foundChip.textContent = "✅ Tüm Açıklar Kapatıldı! (4 / 4)";
        window.SoundEngine.playPuzzleSolve();

        const remSec = ctx.getRemainingSec();
        const speedBonus = Math.max(
          0,
          Math.min(meta.maxSpeedBonus, Math.round((remSec / meta.durationSec) * meta.maxSpeedBonus))
        );
        const penalty = Math.min(100, wrongTaps * 15);
        ctx.onComplete({
          success: true,
          basePoints: meta.basePoints,
          speedBonus,
          penalty,
          summary: `4/4 açık kapatıldı (${wrongTaps} hatalı dokunuş).`
        });
      }
    }

    function registerWrongTap() {
      if (locked) return;
      wrongTaps += 1;
      wrongChip.textContent = `Hatalı Dokunuş: ${wrongTaps}`;
      wrongChip.className = "mg-chip mg-chip-coral";
      window.SoundEngine.playBreach();
      showToast("⚠️ Bu nesne güvenlik açığı değil! (-15 Puan cezası)", true);
    }

    [hsNote, hsPc, hsUsb, hsSheet].forEach((g) => {
      g.addEventListener("click", (e) => {
        e.stopPropagation();
        markHazardSecured(g.getAttribute("data-hazard"), g);
      });
    });

    svg.addEventListener("click", () => {
      registerWrongTap();
    });

    const sceneWrap = el("div", "office-scene-frame");
    sceneWrap.appendChild(svg);
    root.appendChild(sceneWrap);
    root.appendChild(checklist);

    container.appendChild(root);

    return {
      lock() {
        locked = true;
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
    getRotatedPorts
  };
})();
