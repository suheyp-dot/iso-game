/**
 * ============================================================================
 *  5 ETKİLEŞİMLİ, MOBİL ÖNCELİKLİ GÖRSEL MİNİ OYUN MODÜLÜ
 *  - Tamamen dokunmatik uyumlu (tap-to-rotate / tap-to-select / tap-to-place)
 *  - Temiz inline SVG (createElementNS) + Sıfır innerHTML (Sıkı XSS koruması)
 *  - 4×4 Şirket(ÜST) → Banka(ALT) doğrulanmış Boru Ağı + 2 Güvenlik Duvarı engeli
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

  function makePrng(seedStr) {
    let seed = 2166136261 >>> 0;
    const str = String(seedStr || "iso27001");
    for (let i = 0; i < str.length; i++) {
      seed ^= str.charCodeAt(i);
      seed = Math.imul(seed, 16777619) >>> 0;
    }
    return function nextRand() {
      seed = (seed + 0x6d2b79f5) >>> 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function seededShuffle(items, seedStr) {
    const nextRand = makePrng(seedStr);
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(nextRand() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  // ==========================================================================
  //  MİNİ OYUN META VERİLERİ (Tek Kısa Hedef Satırı dahil)
  // ==========================================================================
  const MINI_GAMES = [
    {
      id: "mg-pipe",
      type: "minigame",
      title: "Ağ Şifreleme Yapbozu",
      goal: "Boruları döndürerek üstteki Şirket'ten alttaki Banka'ya kesintisiz hat kur.",
      controlCode: "A.13.2.1",
      controlTitle: "Bilgi Transfer Politikaları ve Prosedürleri",
      department: "Ağ Güvenliği Operasyonu",
      icon: "🔌",
      durationSec: 55,
      basePoints: 220,
      maxSpeedBonus: 100,
      brief:
        "Şirket girişinden (üst) Banka çıkışına (alt) engellerin etrafından şifreli bir veri tüneli kur!",
      revealSummary:
        "Şirket → Banka şifreli tüneli kesintisiz bağlandı! Hassas veri transferleri her zaman şifreli ve onaylı ağ yollarından yapılmalıdır.",
      explanation:
        "A.13.2.1 gereği kurum içi ve dışına yapılan tüm bilgi transferleri şifreleme ve onaylı iletişim prosedürleriyle korunmalıdır."
    },
    {
      id: "mg-office",
      type: "minigame",
      title: "Ofis Güvenlik Denetimi",
      goal: "Ofisteki 6 güvenlik açığına dokun; gelen sahte bildirimleri Sil & Bildir ile engelle.",
      controlCode: "A.9.3.1 • A.9.4.1–2 • A.13.2.1–4",
      controlTitle: "Ofis Güvenlik Denetimi & Oltalama Savunması",
      department: "Büyük Ofis Denetimi",
      icon: "🔍",
      durationSec: 75,
      basePoints: 600,
      maxSpeedBonus: 80,
      brief:
        "75 saniyede ofisteki 6 kritik ISO 27001 güvenlik açığını bulup kapat (+100 Puan/Açık) ve sahte bildirimleri engelle (+75 Puan)!",
      revealSummary:
        "6 Kritik Açık: 1) Parola Post-it (A.9.3.1), 2) Kilitsiz Ekran (A.9.4.2), 3) Şifresiz USB (A.13.2.1), 4) Açık İK Maaş Dosyası (A.9.4.1), 5) Kişisel WhatsApp Web (A.13.2.3), 6) İmzasız Stajyer NDA (A.13.2.4) + Oltalama Tuzakları!",
      explanation:
        "Gerçek ofis ortamında parola güvenliği, ekran kilidi, yetkili erişim, şifreli medya, kurumsal mesajlaşma ve NDA kontrolleri birlikte uygulanmalı; oltalama bildirimleri mutlaka raporlanmalıdır."
    },
    {
      id: "mg-server",
      type: "minigame",
      title: "Sunucu & Yedekleme Mimarisi",
      goal: "Aşağıdan ekipman seç, doğru odaya yerleştir ve yangın tatbikatını başlat.",
      controlCode: "Fiziksel & Teknik Güvenlik",
      controlTitle: "Sunucu Koruması ve Uzak Yedekleme (Off-site Backup)",
      department: "Altyapı & İş Sürekliliği",
      icon: "🔥",
      durationSec: 50,
      basePoints: 220,
      maxSpeedBonus: 50,
      brief:
        "4 kritik ekipmanı doğru bölgelere yerleştirip 'Sistemi Test Et' ile yangın tatbikatını başlat!",
      revealSummary:
        "Doğru Mimari: Ana Sunucu + Yangın Söndürme Sistemi + Biyometrik Kilit → Ana Sunucu Odası'nda; Yedekleme (Backup) → Uzak Yedekleme Merkezi'nde (Off-site) olmalıdır.",
      explanation:
        "Yedeklerin ana sunucuyla aynı fiziksel odada tutulması yangın veya felaket anında tüm kurumsal verinin kaybolmasına yol açar."
    },
    {
      id: "mg-pipeline",
      type: "minigame",
      title: "Güvenli Yayın Hattı",
      goal: "3 güvenlik kapısını doğru ISO 27001 sırasıyla (1 → 2 → 3) yerleştir.",
      controlCode: "A.14.2.7 – A.14.2.9",
      controlTitle: "Dış Geliştirme, Güvenlik Testi ve Kabul Testi Sırası",
      department: "Güvenli Yazılım Yaşam Döngüsü",
      icon: "🚀",
      durationSec: 45,
      basePoints: 200,
      maxSpeedBonus: 50,
      brief:
        "Dış Kod ile Canlıya Al arasına 3 güvenlik kapısını doğru ISO 27001 sırasıyla yerleştir!",
      revealSummary:
        "Doğru Sıra: 1. Kod İnceleme (A.14.2.7) → 2. Güvenlik Testi / Pentest (A.14.2.8) → 3. Kabul Testi / UAT (A.14.2.9) → Canlıya Al.",
      explanation:
        "Dışarıdan geliştirilen yazılımlar önce kod denetiminden (A.14.2.7), ardından güvenlik/sızma testinden (A.14.2.8) ve son olarak kabul testinden (A.14.2.9) geçmelidir."
    },
    {
      id: "mg-phishing",
      type: "minigame",
      title: "Hızlı Oltalama Avcısı",
      goal: "Mesajı incele: oltalama ise Engelle, güvenli kurumsal ileti ise Güvenli seç.",
      controlCode: "A.13.2.3",
      controlTitle: "Elektronik Mesajlaşma Güvenliği",
      department: "Siber Savunma Merkezi (SOC)",
      icon: "🎣",
      durationSec: 45,
      basePoints: 200,
      maxSpeedBonus: 50,
      brief:
        "Gelen 5 mesajı hızla analiz et! Güvenli iletileri onayla, oltalama ve yetkisiz talepleri engelle.",
      revealSummary:
        "Şüpheli alan adları (banka-giris99.xyz), kişisel WhatsApp T.C. kimlik talepleri ve Gmail üzerinden parola/2FA istekleri engellenmeli; yalnızca kurum onaylı şifreli kanallar kullanılmalıdır.",
      explanation:
        "A.13.2.3, elektronik mesajlaşmada sahte göndericilere, oltalama bağlantılarına ve yetkisiz kişisel kanallardan veri sızdırılmasına karşı koruma gerektirir."
    }
  ];

  // ==========================================================================
  //  1. AĞ ŞİFRELEME YAPBOZU (4×4 • TOP(0,0) → BOTTOM(3,3) • 2 ENGEL)
  // ==========================================================================
  // Portlar (Saat Yönünde): 0 = ÜST (TOP), 1 = SAĞ (RIGHT), 2 = ALT (BOTTOM), 3 = SOL (LEFT)
  const PIPE_GRID_SIZE = 4;
  const PIPE_DIRS = [
    { port: 0, opp: 2, dr: -1, dc: 0 }, // TOP
    { port: 1, opp: 3, dr: 0, dc: 1 },  // RIGHT
    { port: 2, opp: 0, dr: 1, dc: 0 },  // BOTTOM
    { port: 3, opp: 1, dr: 0, dc: -1 }  // LEFT
  ];

  // Taban Portlar (rot = 0) — SVG geometrisi ile birebir eşleşir
  const PIPE_BASE_PORTS = {
    straight: [0, 2],  // TOP - BOTTOM (dikey)
    corner: [0, 1],    // TOP - RIGHT
    tee: [0, 1, 2],    // TOP - RIGHT - BOTTOM
    blocked: []        // Kilitli Güvenlik Duvarı engeli
  };

  const BLOCKED_PAIRS = [
    [
      [0, 2],
      [2, 1]
    ],
    [
      [1, 1],
      [2, 2]
    ],
    [
      [1, 0],
      [2, 3]
    ],
    [
      [0, 1],
      [2, 2]
    ],
    [
      [1, 2],
      [3, 1]
    ],
    [
      [1, 1],
      [3, 2]
    ]
  ];

  function getRotatedPorts(type, rot) {
    if (type === "blocked") return [];
    const base = PIPE_BASE_PORTS[type];
    if (!base) return [];
    const r = ((rot % 4) + 4) % 4;
    return base.map((p) => (p + r) % 4);
  }

  function directionBetween(fromR, fromC, toR, toC) {
    const dr = toR - fromR;
    const dc = toC - fromC;
    if (dr === -1 && dc === 0) return 0; // TOP
    if (dr === 0 && dc === 1) return 1;  // RIGHT
    if (dr === 1 && dc === 0) return 2;  // BOTTOM
    if (dr === 0 && dc === -1) return 3; // LEFT
    return -1;
  }

  function pipeSpecForPorts(pA, pB) {
    const min = Math.min(pA, pB);
    const max = Math.max(pA, pB);
    const key = `${min},${max}`;
    if (key === "0,2") return { type: "straight", solutionRot: 0 };
    if (key === "1,3") return { type: "straight", solutionRot: 1 };
    if (key === "0,1") return { type: "corner", solutionRot: 0 };
    if (key === "1,2") return { type: "corner", solutionRot: 1 };
    if (key === "2,3") return { type: "corner", solutionRot: 2 };
    if (key === "0,3") return { type: "corner", solutionRot: 3 };
    return { type: "straight", solutionRot: 0 };
  }

  function findWindingPath(blockedSet, rand) {
    const startIdx = 0;
    const endIdx = PIPE_GRID_SIZE * PIPE_GRID_SIZE - 1;
    const visited = new Set([startIdx]);
    const path = [startIdx];
    let bestPath = null;
    let steps = 0;

    function dfs(idx) {
      if (bestPath && bestPath.length >= 10) return;
      if (++steps > 800) return;
      if (idx === endIdx) {
        if (!bestPath || path.length > bestPath.length) {
          bestPath = [...path];
        }
        return;
      }

      const r = Math.floor(idx / PIPE_GRID_SIZE);
      const c = idx % PIPE_GRID_SIZE;
      const dirs = [...PIPE_DIRS];
      for (let i = dirs.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [dirs[i], dirs[j]] = [dirs[j], dirs[i]];
      }

      for (const d of dirs) {
        const nr = r + d.dr;
        const nc = c + d.dc;
        if (nr < 0 || nr >= PIPE_GRID_SIZE || nc < 0 || nc >= PIPE_GRID_SIZE) continue;
        const nIdx = nr * PIPE_GRID_SIZE + nc;
        if (blockedSet.has(nIdx) || visited.has(nIdx)) continue;

        visited.add(nIdx);
        path.push(nIdx);
        dfs(nIdx);
        path.pop();
        visited.delete(nIdx);
        if (bestPath && bestPath.length >= 10) return;
      }
    }

    dfs(startIdx);
    return bestPath;
  }

  function evaluatePipeNetwork(cells) {
    const size = Math.round(Math.sqrt(cells.length)) || PIPE_GRID_SIZE;
    const endIdx = size * size - 1;
    const energized = new Set();

    // KRİTİK KURAL: (0,0) hücresi YALNIZCA açık bir ÜST (TOP = 0) portu varsa yeşil yanar!
    const startCell = cells[0];
    if (!startCell || startCell.type === "blocked") {
      return { energized, solved: false };
    }
    const startPorts = getRotatedPorts(startCell.type, startCell.rot);
    if (!startPorts.includes(0)) {
      return { energized, solved: false };
    }

    const queue = [0];
    energized.add(0);

    while (queue.length > 0) {
      const idx = queue.shift();
      const cell = cells[idx];
      const ports = getRotatedPorts(cell.type, cell.rot);

      for (const d of PIPE_DIRS) {
        if (!ports.includes(d.port)) continue;
        const nr = cell.row + d.dr;
        const nc = cell.col + d.dc;
        if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
        const nIdx = nr * size + nc;
        if (energized.has(nIdx)) continue;
        const neighbor = cells[nIdx];
        if (!neighbor || neighbor.type === "blocked") continue;
        const nPorts = getRotatedPorts(neighbor.type, neighbor.rot);
        if (nPorts.includes(d.opp)) {
          energized.add(nIdx);
          queue.push(nIdx);
        }
      }
    }

    // KRİTİK KURAL: Çözüm YALNIZCA (3,3) hücresine ulaşılıp ALT (BOTTOM = 2) portu açık olduğunda geçerlidir!
    const endCell = cells[endIdx];
    const endPorts =
      endCell && endCell.type !== "blocked" ? getRotatedPorts(endCell.type, endCell.rot) : [];
    const solved = energized.has(endIdx) && endPorts.includes(2);
    return { energized, solved };
  }

  function createPipeGridInitial(seedStr) {
    const rand = makePrng(seedStr || `pipe_${Date.now()}_${Math.random()}`);
    const pair = BLOCKED_PAIRS[Math.floor(rand() * BLOCKED_PAIRS.length)];
    const blockedSet = new Set(pair.map(([r, c]) => r * PIPE_GRID_SIZE + c));

    let path = findWindingPath(blockedSet, rand);
    // Garanti yedek yol (herhangi bir uç durumda)
    if (!path || path.length < 7) {
      blockedSet.clear();
      blockedSet.add(1 * PIPE_GRID_SIZE + 1);
      blockedSet.add(2 * PIPE_GRID_SIZE + 2);
      path = [0, 4, 8, 12, 13, 14, 10, 11, 15];
    }

    const pathSpecByIdx = new Map();
    for (let i = 0; i < path.length; i++) {
      const idx = path[i];
      const r = Math.floor(idx / PIPE_GRID_SIZE);
      const c = idx % PIPE_GRID_SIZE;
      const inPort =
        i === 0
          ? 0 // TOP girişi (🏢 Şirket doğrudan (0,0) üstünde)
          : directionBetween(r, c, Math.floor(path[i - 1] / PIPE_GRID_SIZE), path[i - 1] % PIPE_GRID_SIZE);
      const outPort =
        i === path.length - 1
          ? 2 // BOTTOM çıkışı (🏦 Banka doğrudan (3,3) altında)
          : directionBetween(r, c, Math.floor(path[i + 1] / PIPE_GRID_SIZE), path[i + 1] % PIPE_GRID_SIZE);

      pathSpecByIdx.set(idx, pipeSpecForPorts(inPort, outPort));
    }

    const decoyTypes = ["corner", "straight", "corner", "tee"];
    const cells = [];

    for (let idx = 0; idx < PIPE_GRID_SIZE * PIPE_GRID_SIZE; idx++) {
      const row = Math.floor(idx / PIPE_GRID_SIZE);
      const col = idx % PIPE_GRID_SIZE;

      if (blockedSet.has(idx)) {
        cells.push({ row, col, type: "blocked", rot: 0, solutionRot: 0 });
      } else if (pathSpecByIdx.has(idx)) {
        const spec = pathSpecByIdx.get(idx);
        cells.push({ row, col, type: spec.type, rot: spec.solutionRot, solutionRot: spec.solutionRot });
      } else {
        const dType = decoyTypes[Math.floor(rand() * decoyTypes.length)];
        const dRot = Math.floor(rand() * 4);
        cells.push({ row, col, type: dType, rot: dRot, solutionRot: dRot });
      }
    }

    // 1. Önce çözüm yolunun 100% çalıştığını doğrula
    const verifySolved = evaluatePipeNetwork(cells);
    if (!verifySolved.solved) {
      throw new Error("Pipe puzzle solution verification failed");
    }

    // 2. Şimdi tüm döndürülebilir parçaları karıştır (başlangıçta ASLA çözülmüş başlamasın)
    const endIdx = PIPE_GRID_SIZE * PIPE_GRID_SIZE - 1;
    cells.forEach((cell, idx) => {
      if (cell.type === "blocked") return;

      if (idx === 0) {
        // (0,0) başlangıçta TOP (0) portu kapalı olarak başlasın (örn. yatay boru -> yeşil yanmaz)
        const nonTopRots = [0, 1, 2, 3].filter((r) => !getRotatedPorts(cell.type, r).includes(0));
        cell.rot = nonTopRots[Math.floor(rand() * nonTopRots.length)];
      } else if (idx === endIdx) {
        // (3,3) başlangıçta BOTTOM (2) portu kapalı olarak başlasın
        const nonBottomRots = [0, 1, 2, 3].filter((r) => !getRotatedPorts(cell.type, r).includes(2));
        cell.rot = nonBottomRots[Math.floor(rand() * nonBottomRots.length)];
      } else if (pathSpecByIdx.has(idx)) {
        if (cell.type === "straight") {
          cell.rot = rand() < 0.78 ? (cell.solutionRot + 1) % 4 : cell.solutionRot;
        } else {
          const offsets = [1, 2, 3];
          cell.rot = (cell.solutionRot + offsets[Math.floor(rand() * offsets.length)]) % 4;
        }
      } else {
        cell.rot = Math.floor(rand() * 4);
      }
    });

    // Son güvenlik kontrolü: başlangıç kesinlikle çözülmüş olmasın
    if (evaluatePipeNetwork(cells).solved) {
      cells[0].rot = (cells[0].rot + 1) % 4;
    }

    return cells;
  }

  function buildPipeTileSvg(type, rot, isEnergized) {
    const svg = svgEl("svg", {
      viewBox: "0 0 100 100",
      class: "pipe-tile-svg",
      "aria-hidden": "true"
    });

    if (type === "blocked") {
      // Kilitli Güvenlik Duvarı / Engel Karosu (temiz mat vektör)
      svg.appendChild(svgEl("rect", { x: "0", y: "0", width: "100", height: "100", fill: "#F1F5F9" }));
      // İnce diyagonal tarama çizgileri
      for (let i = -60; i <= 140; i += 20) {
        svg.appendChild(
          svgEl("line", {
            x1: String(i),
            y1: "0",
            x2: String(i + 100),
            y2: "100",
            stroke: "#E2E8F0",
            "stroke-width": "5"
          })
        );
      }
      // Merkezi Güvenlik Duvarı / Engel Kalkanı
      svg.appendChild(
        svgEl("rect", {
          x: "26",
          y: "26",
          width: "48",
          height: "48",
          rx: "12",
          fill: "#FEF2F2",
          stroke: "#FCA5A5",
          "stroke-width": "3"
        })
      );
      svg.appendChild(
        svgEl("path", {
          d: "M 41 41 L 59 59 M 59 41 L 41 59",
          stroke: "#DC2626",
          "stroke-width": "6",
          "stroke-linecap": "round"
        })
      );
      return svg;
    }

    const g = svgEl("g", {
      transform: `rotate(${(((rot % 4) + 4) % 4) * 90} 50 50)`
    });

    const outerStroke = isEnergized ? "#15803D" : "#94A3B8";
    const innerStroke = isEnergized ? "#22C55E" : "#CBD5E1";
    const coreStroke = isEnergized ? "#DCFCE7" : "#F8FAFC";

    function addPath(d) {
      g.appendChild(
        svgEl("path", {
          d,
          fill: "none",
          stroke: outerStroke,
          "stroke-width": "30",
          "stroke-linecap": "butt",
          "stroke-linejoin": "round"
        })
      );
      g.appendChild(
        svgEl("path", {
          d,
          fill: "none",
          stroke: innerStroke,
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
          "stroke-width": isEnergized ? "6" : "3.5",
          "stroke-linecap": "round",
          "stroke-linejoin": "round"
        })
      );
    }

    if (type === "straight") {
      // rot = 0 -> TOP (50,0) - BOTTOM (50,100)
      addPath("M 50 0 L 50 100");
    } else if (type === "corner") {
      // rot = 0 -> TOP (50,0) - RIGHT (100,50)
      addPath("M 50 0 Q 50 50 100 50");
    } else if (type === "tee") {
      // rot = 0 -> TOP (50,0) - RIGHT (100,50) - BOTTOM (50,100)
      addPath("M 50 0 L 50 100");
      addPath("M 50 50 L 100 50");
    }

    g.appendChild(
      svgEl("circle", {
        cx: "50",
        cy: "50",
        r: "10",
        fill: isEnergized ? "#16A34A" : "#64748B",
        stroke: isEnergized ? "#BBF7D0" : "#E2E8F0",
        "stroke-width": "3"
      })
    );

    svg.appendChild(g);
    return svg;
  }

  function mountPipePuzzle(container, meta, ctx) {
    clearNode(container);
    const cells = createPipeGridInitial(ctx.seed);
    let moves = 0;
    let locked = ctx.locked;

    const root = el("div", "mg-pipe-wrap");
    const boardFrame = el("div", "pipe-board-frame");

    // ÜST SATIR (4 sütunlu ızgara): Sütun 1'de doğrudan (0,0) üstünde 🏢 Şirket ↓
    const topIo = el("div", "pipe-io-grid pipe-io-top");
    const startWrap = el("div", "pipe-io-anchor pipe-anchor-start");
    const startBadge = el("div", "pipe-endpoint pipe-start");
    startBadge.appendChild(el("span", "pipe-ep-icon", "🏢"));
    startBadge.appendChild(el("span", "pipe-ep-label", "Şirket"));
    const startStem = el("div", "pipe-v-connector", "↓");
    startWrap.appendChild(startBadge);
    startWrap.appendChild(startStem);

    // Sağ üst boş alanda sade hamle sayacı (sıfır ekstra satır yüksekliği)
    const movesLabel = el("div", "pipe-moves-inline", "Hamle: 0");
    topIo.appendChild(startWrap);
    topIo.appendChild(movesLabel);

    // 4×4 BORU IZGARASI
    const grid = el("div", "pipe-grid");
    const tileButtons = cells.map((cell, idx) => {
      const btn = el("button", cell.type === "blocked" ? "pipe-tile-btn pipe-tile-blocked" : "pipe-tile-btn");
      btn.type = "button";
      btn.setAttribute(
        "aria-label",
        cell.type === "blocked"
          ? `Satır ${cell.row + 1} Sütun ${cell.col + 1}: Kilitli Güvenlik Duvarı engeli`
          : `Satır ${cell.row + 1} Sütun ${cell.col + 1} boru parçası, döndürmek için dokun`
      );
      if (cell.type === "blocked") {
        btn.disabled = true;
      } else {
        btn.addEventListener("click", () => {
          if (locked) return;
          cell.rot = (cell.rot + 1) % 4;
          moves += 1;
          movesLabel.textContent = `Hamle: ${moves}`;
          window.SoundEngine.playRotate();
          renderBoard();
        });
      }
      grid.appendChild(btn);
      return btn;
    });

    // ALT SATIR (4 sütunlu ızgara): Sütun 4'te doğrudan (3,3) altında ↓ 🏦 Banka
    const bottomIo = el("div", "pipe-io-grid pipe-io-bottom");
    const endWrap = el("div", "pipe-io-anchor pipe-anchor-end");
    const endStem = el("div", "pipe-v-connector", "↓");
    const endBadge = el("div", "pipe-endpoint pipe-end");
    endBadge.appendChild(el("span", "pipe-ep-icon", "🏦"));
    endBadge.appendChild(el("span", "pipe-ep-label", "Banka"));
    endWrap.appendChild(endStem);
    endWrap.appendChild(endBadge);

    const statusInline = el("div", "pipe-status-inline", "Engellerin etrafından bağla");
    bottomIo.appendChild(statusInline);
    bottomIo.appendChild(endWrap);

    boardFrame.appendChild(topIo);
    boardFrame.appendChild(grid);
    boardFrame.appendChild(bottomIo);
    root.appendChild(boardFrame);

    function renderBoard() {
      const { energized, solved } = evaluatePipeNetwork(cells);
      const startActive = energized.has(0);

      startBadge.classList.toggle("active", startActive);
      startStem.classList.toggle("active", startActive);
      endBadge.classList.toggle("active", solved);
      endStem.classList.toggle("active", solved);

      if (!solved) {
        statusInline.className = startActive ? "pipe-status-inline is-flowing" : "pipe-status-inline";
        statusInline.textContent = startActive
          ? `Bağlı: ${energized.size} parça → Banka'ya ulaştır`
          : "Önce sol üst boruyu yukarı (Şirket) hizala";
      }

      cells.forEach((cell, idx) => {
        const btn = tileButtons[idx];
        const isOn = energized.has(idx);
        btn.classList.toggle("energized", isOn);
        btn.disabled = locked || solved || cell.type === "blocked";
        clearNode(btn);
        btn.appendChild(buildPipeTileSvg(cell.type, cell.rot, isOn));
      });

      if (solved && !locked) {
        locked = true;
        statusInline.className = "pipe-status-inline is-solved";
        statusInline.textContent = "Şifreli tünel tamamlandı!";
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
          summary: `${moves} hamlede 4×4 şifreli ağ hattı kuruldu!`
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
  //  2. OFİS GÜVENLİK DENETİMİ (75 sn • 6 ISO AÇIĞI + APPLE/IOS PUSH TUZAKLARI)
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

    const popupHost = el("div", "scam-popup-host");
    const glitchOverlay = el("div", "hack-glitch-overlay hidden");
    const glitchBox = el("div", "hack-glitch-box");
    glitchBox.appendChild(el("div", "hack-glitch-title", "HACKLENDİNİZ!"));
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

    const toast = el("div", "mg-toast hidden");
    root.appendChild(toast);

    function showToast(text, isBad) {
      toast.textContent = text;
      toast.className = `mg-toast ${isBad ? "toast-bad" : "toast-good"}`;
    }

    // Ferah, Aydınlık Modern Flat-Vector Ofis Sahnesi (viewBox 680x410)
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

    // Temiz Gündüz Ofis Arka Planı (Duvar + Açık Ahşap/Slate Masa)
    svg.appendChild(svgEl("rect", { x: "0", y: "0", width: "680", height: "410", rx: "14", fill: "#F1F5F9" }));
    svg.appendChild(svgEl("rect", { x: "18", y: "14", width: "644", height: "194", rx: "12", fill: "#FFFFFF", stroke: "#E2E8F0", "stroke-width": "1.5" }));
    // Masa yüzeyi
    svg.appendChild(svgEl("rect", { x: "0", y: "218", width: "680", height: "192", fill: "#E2E8F0" }));
    svg.appendChild(svgEl("rect", { x: "0", y: "216", width: "680", height: "4", fill: "#CBD5E1" }));
    // Masa matı
    svg.appendChild(svgEl("rect", { x: "70", y: "230", width: "592", height: "168", rx: "14", fill: "#F8FAFC", stroke: "#CBD5E1", "stroke-width": "1.5" }));

    // Sade Kenar Dekoru (çakışmasız)
    const plantG = svgEl("g", { class: "office-decoy" });
    plantG.appendChild(svgEl("path", { d: "M 24 186 L 56 186 L 52 216 L 28 216 Z", fill: "#94A3B8" }));
    plantG.appendChild(svgEl("circle", { cx: "40", cy: "172", r: "14", fill: "#16A34A", opacity: "0.7" }));
    plantG.appendChild(svgEl("circle", { cx: "31", cy: "178", r: "10", fill: "#15803D", opacity: "0.7" }));
    plantG.appendChild(svgEl("circle", { cx: "49", cy: "178", r: "9", fill: "#22C55E", opacity: "0.7" }));
    svg.appendChild(plantG);

    const mugG = svgEl("g", { class: "office-decoy" });
    mugG.appendChild(svgEl("rect", { x: "16", y: "344", width: "36", height: "42", rx: "8", fill: "#FFFFFF", stroke: "#94A3B8", "stroke-width": "2" }));
    mugG.appendChild(svgEl("path", { d: "M 52 354 Q 62 354 62 365 Q 62 376 52 376", fill: "none", stroke: "#94A3B8", "stroke-width": "3.5" }));
    svg.appendChild(mugG);

    const kbG = svgEl("g", { class: "office-decoy" });
    kbG.appendChild(svgEl("rect", { x: "252", y: "366", width: "172", height: "28", rx: "7", fill: "#FFFFFF", stroke: "#CBD5E1", "stroke-width": "1.5" }));
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 10; c++) {
        kbG.appendChild(
          svgEl("rect", {
            x: String(262 + c * 15.5),
            y: String(373 + r * 9),
            width: "11",
            height: "6",
            rx: "1.5",
            fill: "#CBD5E1"
          })
        );
      }
    }
    svg.appendChild(kbG);

    // ---- 1. KİLİTSİZ MONİTÖR (SOL ÜST — A.9.4.2) ----
    svg.appendChild(svgEl("rect", { x: "158", y: "194", width: "34", height: "22", rx: "2", fill: "#94A3B8" }));
    svg.appendChild(svgEl("rect", { x: "132", y: "212", width: "86", height: "8", rx: "4", fill: "#64748B" }));
    svg.appendChild(svgEl("rect", { x: "78", y: "32", width: "194", height: "164", rx: "14", fill: "#1E293B", stroke: "#334155", "stroke-width": "2.5" }));

    const hsPc = svgEl("g", { class: "office-hotspot", "data-hazard": "unlocked-pc" });
    const pcRect = svgEl("rect", { x: "86", y: "40", width: "178", height: "148", rx: "8", fill: "#FFFFFF", stroke: "#DC2626", "stroke-width": "2" });
    const pcHead = svgEl("rect", { x: "86", y: "40", width: "178", height: "28", rx: "7", fill: "#DC2626" });
    const pcTitle = svgEl("text", { x: "175", y: "58", "text-anchor": "middle", fill: "#FFFFFF", "font-size": "11.5", "font-weight": "800" }, "🔓 OTURUM AÇIK");
    const pcCard1 = svgEl("rect", { x: "98", y: "78", width: "154", height: "15", rx: "5", fill: "#F1F5F9" });
    const pcBar1 = svgEl("rect", { x: "106", y: "83", width: "92", height: "5", rx: "2.5", fill: "#2563EB" });
    const pcCard2 = svgEl("rect", { x: "98", y: "100", width: "154", height: "15", rx: "5", fill: "#F1F5F9" });
    const pcBar2 = svgEl("rect", { x: "106", y: "105", width: "120", height: "5", rx: "2.5", fill: "#94A3B8" });
    const pcPill = svgEl("rect", { x: "100", y: "128", width: "150", height: "46", rx: "8", fill: "#FEF2F2", stroke: "#FCA5A5", "stroke-width": "1.5" });
    const pcWarn = svgEl("text", { x: "175", y: "148", "text-anchor": "middle", fill: "#991B1B", "font-size": "11.5", "font-weight": "800" }, "EKRAN KİLİTSİZ!");
    const pcSub = svgEl("text", { x: "175", y: "164", "text-anchor": "middle", fill: "#64748B", "font-size": "9.5", "font-weight": "600" }, "Masa başı boş");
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

    // ---- 2. PAROLA POST-İTİ (ÜST ORTA — A.9.3.1) ----
    const hsNote = svgEl("g", { class: "office-hotspot", "data-hazard": "sticky-note" });
    const noteBg = svgEl("rect", { x: "296", y: "44", width: "106", height: "102", rx: "10", fill: "#FEF08A", stroke: "#EAB308", "stroke-width": "2" });
    const noteTop = svgEl("rect", { x: "296", y: "44", width: "106", height: "22", rx: "8", fill: "#EAB308" });
    const notePin = svgEl("text", { x: "349", y: "59", "text-anchor": "middle", fill: "#FFFFFF", "font-size": "10.5", "font-weight": "800" }, "📌 PAROLA NOTU");
    const noteT1 = svgEl("text", { x: "349", y: "88", "text-anchor": "middle", fill: "#713F12", "font-size": "10.5", "font-weight": "700" }, "Yönetici Şifresi:");
    const noteT2 = svgEl("text", { x: "349", y: "110", "text-anchor": "middle", fill: "#422006", "font-size": "13.5", "font-weight": "800" }, "Admin2026!");
    const noteT3 = svgEl("text", { x: "349", y: "132", "text-anchor": "middle", fill: "#854D0E", "font-size": "9.5", "font-weight": "700" }, "Panoda açık");
    hsNote.appendChild(noteBg);
    hsNote.appendChild(noteTop);
    hsNote.appendChild(notePin);
    hsNote.appendChild(noteT1);
    hsNote.appendChild(noteT2);
    hsNote.appendChild(noteT3);
    svg.appendChild(hsNote);

    // ---- 3. KİŞİSEL WHATSAPP EKRANI (SAĞ ÜST DİZÜSTÜ — A.13.2.3) ----
    svg.appendChild(svgEl("rect", { x: "436", y: "36", width: "218", height: "160", rx: "13", fill: "#1E293B", stroke: "#334155", "stroke-width": "2.5" }));
    svg.appendChild(svgEl("rect", { x: "422", y: "196", width: "246", height: "12", rx: "6", fill: "#94A3B8" }));

    const hsWa = svgEl("g", { class: "office-hotspot", "data-hazard": "whatsapp-web" });
    const waBg = svgEl("rect", { x: "444", y: "44", width: "202", height: "144", rx: "8", fill: "#F0FDF4", stroke: "#16A34A", "stroke-width": "2" });
    const waHead = svgEl("rect", { x: "444", y: "44", width: "202", height: "28", rx: "7", fill: "#15803D" });
    const waTitle = svgEl("text", { x: "545", y: "62", "text-anchor": "middle", fill: "#FFFFFF", "font-size": "11.5", "font-weight": "800" }, "💬 WhatsApp Web");
    const waBubble = svgEl("rect", { x: "456", y: "82", width: "178", height: "52", rx: "9", fill: "#DCFCE7", stroke: "#86EFAC", "stroke-width": "1.5" });
    const waMsg1 = svgEl("text", { x: "466", y: "102", fill: "#14532D", "font-size": "11", "font-weight": "700" }, "Müşteri T.C.: 248195...");
    const waMsg2 = svgEl("text", { x: "466", y: "121", fill: "#166534", "font-size": "10.5", "font-weight": "600" }, "Kişisel gruptan attım ✓✓");
    const waFootPill = svgEl("rect", { x: "464", y: "145", width: "162", height: "28", rx: "7", fill: "#FEF2F2", stroke: "#FCA5A5", "stroke-width": "1.5" });
    const waFoot = svgEl("text", { x: "545", y: "163", "text-anchor": "middle", fill: "#991B1B", "font-size": "10.5", "font-weight": "800" }, "⚠️ YETKİSİZ SOHBET");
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
    const usbHalo = svgEl("rect", { x: "78", y: "242", width: "138", height: "110", rx: "12", fill: "#FEF2F2", stroke: "#FCA5A5", "stroke-width": "2" });
    const usbMetal = svgEl("rect", { x: "94", y: "272", width: "26", height: "28", rx: "3", fill: "#E2E8F0", stroke: "#94A3B8", "stroke-width": "1.5" });
    const usbHole1 = svgEl("rect", { x: "100", y: "278", width: "6", height: "5", rx: "1", fill: "#64748B" });
    const usbHole2 = svgEl("rect", { x: "100", y: "289", width: "6", height: "5", rx: "1", fill: "#64748B" });
    const usbBody = svgEl("rect", { x: "118", y: "264", width: "84", height: "44", rx: "10", fill: "#DC2626", stroke: "#991B1B", "stroke-width": "2" });
    const usbLabel = svgEl("text", { x: "160", y: "291", "text-anchor": "middle", fill: "#FFFFFF", "font-size": "13", "font-weight": "800" }, "USB AÇIK");
    const usbSub = svgEl("text", { x: "147", y: "334", "text-anchor": "middle", fill: "#991B1B", "font-size": "11", "font-weight": "800" }, "🔓 Şifresiz Bellek");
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
    const ndaBg = svgEl("rect", { x: "244", y: "244", width: "188", height: "106", rx: "10", fill: "#FFFFFF", stroke: "#D97706", "stroke-width": "2" });
    const ndaHead = svgEl("rect", { x: "244", y: "244", width: "188", height: "28", rx: "8", fill: "#D97706" });
    const ndaTitle = svgEl("text", { x: "338", y: "262", "text-anchor": "middle", fill: "#FFFFFF", "font-size": "11.5", "font-weight": "800" }, "📜 STAJYER NDA");
    const ndaL1 = svgEl("text", { x: "338", y: "292", "text-anchor": "middle", fill: "#0F172A", "font-size": "11", "font-weight": "700" }, "Yeni Stajyer • Gizlilik Belgesi");
    const ndaStamp = svgEl("rect", { x: "258", y: "306", width: "160", height: "32", rx: "8", fill: "#FEF2F2", stroke: "#DC2626", "stroke-width": "1.5" });
    const ndaSign = svgEl("text", { x: "338", y: "327", "text-anchor": "middle", fill: "#B91C1C", "font-size": "12", "font-weight": "800" }, "❌ İMZA: EKSİK!");
    hsNda.appendChild(ndaBg);
    hsNda.appendChild(ndaHead);
    hsNda.appendChild(ndaTitle);
    hsNda.appendChild(ndaL1);
    hsNda.appendChild(ndaStamp);
    hsNda.appendChild(ndaSign);
    svg.appendChild(hsNda);

    // ---- 6. AÇIK İK MAAŞ DOSYASI (SAĞ ALT MASA — A.9.4.1) ----
    const hsSheet = svgEl("g", { class: "office-hotspot", "data-hazard": "salary-sheet" });
    const sheetBg = svgEl("rect", { x: "462", y: "244", width: "190", height: "140", rx: "10", fill: "#FFFFFF", stroke: "#EA580C", "stroke-width": "2" });
    const sheetHead = svgEl("rect", { x: "462", y: "244", width: "190", height: "30", rx: "8", fill: "#EA580C" });
    const sheetTitle = svgEl("text", { x: "557", y: "263", "text-anchor": "middle", fill: "#FFFFFF", "font-size": "11.5", "font-weight": "800" }, "📂 GİZLİ: İK MAAŞ");
    const sLine1 = svgEl("text", { x: "476", y: "296", fill: "#0F172A", "font-size": "11.5", "font-weight": "700" }, "Ahmet Y. — 85.000 TL");
    const sLine2 = svgEl("text", { x: "476", y: "318", fill: "#0F172A", "font-size": "11.5", "font-weight": "700" }, "Selin K.  — 92.000 TL");
    const sLine3 = svgEl("text", { x: "476", y: "340", fill: "#0F172A", "font-size": "11.5", "font-weight": "700" }, "Mert A.  — 78.000 TL");
    const sWarnPill = svgEl("rect", { x: "476", y: "350", width: "162", height: "24", rx: "6", fill: "#FFF7ED", stroke: "#F97316", "stroke-width": "1.2" });
    const sWarn = svgEl("text", { x: "557", y: "366", "text-anchor": "middle", fill: "#C2410C", "font-size": "10.5", "font-weight": "800" }, "⚠️ MASADA AÇIK!");
    hsSheet.appendChild(sheetBg);
    hsSheet.appendChild(sheetHead);
    hsSheet.appendChild(sheetTitle);
    hsSheet.appendChild(sLine1);
    hsSheet.appendChild(sLine2);
    hsSheet.appendChild(sLine3);
    hsSheet.appendChild(sWarnPill);
    hsSheet.appendChild(sWarn);
    svg.appendChild(hsSheet);

    // 6 Maddelik Sade Alt Kontrol Listesi + Kompakt Sayaç
    const checklistCard = el("div", "office-checklist-card");
    const checklistHead = el("div", "office-checklist-head");
    const foundCounter = el("span", "office-counter", "Bulunan Açıklar: 0 / 6");
    const phishCounter = el("span", "office-phish-counter", "🛡️ Engellenen: 0");
    checklistHead.appendChild(foundCounter);
    checklistHead.appendChild(phishCounter);

    const checklist = el("div", "office-checklist");
    const pillMap = new Map();
    OFFICE_HAZARDS.forEach((h) => {
      const pill = el("span", "office-check-pill", `○ ${h.label}`);
      checklist.appendChild(pill);
      pillMap.set(h.id, pill);
    });
    checklistCard.appendChild(checklistHead);
    checklistCard.appendChild(checklist);

    function updateCounters() {
      foundCounter.textContent = `Bulunan Açıklar: ${found.size} / ${OFFICE_HAZARDS.length}`;
      phishCounter.textContent = `🛡️ Engellenen: ${scamsBlocked}`;
    }

    // ---- TEMİZ iOS/ANDROID PUSH BİLDİRİMİ (SCAM POP-UP MOTORU) ----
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
        updateCounters();
        triggerHackGlitch();
        showToast("HACKLENDİNİZ! Oltalama tuzağına düştünüz (-100 Puan)", true);
      });

      safeBtn.addEventListener("click", () => {
        if (locked || destroyed) return;
        clearActivePopup();
        scamsBlocked += 1;
        updateCounters();
        window.SoundEngine.playShieldGain();
        showToast("Oltalama engellendi! (+75 Puan)", false);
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
        noteBg.setAttribute("fill", "#F0FDF4");
        noteBg.setAttribute("stroke", "#16A34A");
        noteTop.setAttribute("fill", "#16A34A");
        notePin.textContent = "✓ İMHA EDİLDİ";
        noteT1.setAttribute("fill", "#166534");
        noteT1.textContent = "Güvenli Kasa";
        noteT2.setAttribute("fill", "#14532D");
        noteT2.textContent = "A.9.3.1";
        noteT3.setAttribute("fill", "#15803D");
        noteT3.textContent = "Temizlendi";
      } else if (hazardId === "unlocked-pc") {
        pcRect.setAttribute("fill", "#F0FDF4");
        pcRect.setAttribute("stroke", "#16A34A");
        pcHead.setAttribute("fill", "#16A34A");
        pcTitle.textContent = "🔒 EKRAN KİLİTLENDİ";
        pcPill.setAttribute("fill", "#DCFCE7");
        pcPill.setAttribute("stroke", "#86EFAC");
        pcWarn.setAttribute("fill", "#166534");
        pcWarn.textContent = "✓ A.9.4.2 GÜVENDE";
        pcSub.setAttribute("fill", "#15803D");
        pcSub.textContent = "Otomatik kilit aktif";
      } else if (hazardId === "usb-drive") {
        usbHalo.setAttribute("fill", "#F0FDF4");
        usbHalo.setAttribute("stroke", "#86EFAC");
        usbBody.setAttribute("fill", "#16A34A");
        usbBody.setAttribute("stroke", "#15803D");
        usbLabel.textContent = "✓ ŞİFRELİ";
        usbSub.setAttribute("fill", "#166534");
        usbSub.textContent = "A.13.2.1 Güvende";
      } else if (hazardId === "salary-sheet") {
        sheetBg.setAttribute("fill", "#F0FDF4");
        sheetBg.setAttribute("stroke", "#16A34A");
        sheetHead.setAttribute("fill", "#16A34A");
        sheetTitle.textContent = "✓ BELGE KİLİTLENDİ";
        sLine1.setAttribute("fill", "#166534");
        sLine1.textContent = "Yetkili Erişim Aktif";
        sLine2.textContent = "";
        sLine3.textContent = "";
        sWarnPill.setAttribute("fill", "#DCFCE7");
        sWarnPill.setAttribute("stroke", "#86EFAC");
        sWarn.setAttribute("fill", "#166534");
        sWarn.textContent = "✓ A.9.4.1 GÜVENDE";
      } else if (hazardId === "whatsapp-web") {
        waBg.setAttribute("fill", "#F0FDF4");
        waBg.setAttribute("stroke", "#16A34A");
        waHead.setAttribute("fill", "#16A34A");
        waTitle.textContent = "✓ OTURUM KAPATILDI";
        waBubble.setAttribute("fill", "#DCFCE7");
        waMsg1.textContent = "Kurumsal şifreli kanala";
        waMsg2.textContent = "geçildi (A.13.2.3)";
        waFootPill.setAttribute("fill", "#DCFCE7");
        waFootPill.setAttribute("stroke", "#86EFAC");
        waFoot.setAttribute("fill", "#166534");
        waFoot.textContent = "✓ A.13.2.3 GÜVENDE";
      } else if (hazardId === "intern-nda") {
        ndaBg.setAttribute("fill", "#F0FDF4");
        ndaBg.setAttribute("stroke", "#16A34A");
        ndaHead.setAttribute("fill", "#16A34A");
        ndaTitle.textContent = "✓ NDA İMZALANDI";
        ndaL1.setAttribute("fill", "#166534");
        ndaL1.textContent = "Gizlilik Sözleşmesi Onaylı";
        ndaStamp.setAttribute("fill", "#DCFCE7");
        ndaStamp.setAttribute("stroke", "#86EFAC");
        ndaSign.setAttribute("fill", "#166534");
        ndaSign.textContent = "✓ İMZALI (A.13.2.4)";
      }

      const hObj = OFFICE_HAZARDS.find((x) => x.id === hazardId);
      const pill = pillMap.get(hazardId);
      if (pill && hObj) {
        pill.classList.add("done");
        pill.textContent = `✓ ${hObj.label}`;
      }

      if (hObj) spawnFloatBadge(hObj);
      updateCounters();
      showToast(`${hObj ? hObj.label : hazardId} kapatıldı (+100 Puan)`, false);

      if (found.size === OFFICE_HAZARDS.length) {
        locked = true;
        cleanupAllTimers();
        foundCounter.textContent = "Tüm Açıklar Kapatıldı (6 / 6)";
        window.SoundEngine.playPuzzleSolve();
        ctx.onComplete(buildOutcomePayload(true));
      }
    }

    function registerWrongTap() {
      if (locked) return;
      wrongTaps += 1;
      window.SoundEngine.playBreach();
      showToast("Bu nesne güvenlik açığı değil (-15 Puan)", true);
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
    root.appendChild(checklistCard);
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
  //  3. SUNUCU & YEDEKLEME MİMARİSİ (2 TEMİZ BÖLGE KARTI + 4 TACTILE ÇİP)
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

    const alertBanner = el("div", "mg-toast hidden");
    root.appendChild(alertBanner);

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

    const mainZone = createZoneCard("main", "🏢", "Ana Sunucu Odası", "Şirket içi");
    const offsiteZone = createZoneCard("offsite", "☁️", "Uzak Yedekleme", "Off-site");

    zonesGrid.appendChild(mainZone.card);
    zonesGrid.appendChild(offsiteZone.card);
    root.appendChild(zonesGrid);

    const tray = el("div", "server-items-tray");
    root.appendChild(tray);

    tray.addEventListener("click", () => {
      if (locked || !selectedItemId || !placements[selectedItemId]) return;
      placements[selectedItemId] = null;
      selectedItemId = null;
      window.SoundEngine.playClick();
      renderAll();
    });

    const testBtn = el("button", "btn-primary mg-test-btn", "🔥 Sistemi Test Et");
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

      if (mainZone.slotsBox.childNodes.length === 0) {
        mainZone.slotsBox.appendChild(
          el("div", "zone-empty-slot", hasSelection ? "+ Buraya yerleştir" : "Boş yuva")
        );
      }
      if (offsiteZone.slotsBox.childNodes.length === 0) {
        offsiteZone.slotsBox.appendChild(
          el("div", "zone-empty-slot", hasSelection ? "+ Buraya yerleştir" : "Boş yuva")
        );
      }

      if (tray.childNodes.length === 0) {
        tray.classList.add("tray-empty");
        tray.appendChild(
          el(
            "span",
            "tray-done-msg",
            hasSelection
              ? "Geri almak için buraya veya taşımak için diğer odaya dokun."
              : "Tüm ekipmanlar yerleşti — değiştirmek için birine dokunabilirsin."
          )
        );
      } else {
        tray.classList.remove("tray-empty");
      }

      mainZone.card.classList.toggle("awaiting-drop", hasSelection);
      offsiteZone.card.classList.toggle("awaiting-drop", hasSelection);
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
        alertBanner.textContent = "Yangın tatbikatı başarılı! Uzak yedekleme %100 korundu.";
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
            "Yangın alarmı! Yedekleme Ana Sunucu ile aynı odada (-25 Puan). Uzak Yedekleme'ye taşı.";
        } else {
          alertBanner.textContent =
            "Koruma eksik! Sunucu, Yangın Söndürme ve Biyometrik Kilit Ana Odada; Yedekleme Uzak Merkezde olmalı (-25 Puan).";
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

    const feedbackBox = el("div", "mg-toast hidden");
    root.appendChild(feedbackBox);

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

        slotBtn.appendChild(el("span", "slot-num", String(idx + 1)));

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
            el("span", "slot-empty", idx === nextEmptyIdx ? `${idx + 1}. Kapıyı seç` : `${idx + 1}. Güvenlik Kapısı`)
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
        feedbackBox.textContent = "Doğru sıra! Kod İnceleme → Pentest → Kabul Testi (UAT).";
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
          "Sıralama hatalı! Önce Kod İnceleme, sonra Güvenlik Testi, en son Kabul Testi (UAT) yapılır (-25 Puan).";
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

    const flashNote = el("div", "mg-toast hidden");
    root.appendChild(flashNote);

    const msgCard = el("div", "phish-card glass-card");

    const cardMetaBar = el("div", "phish-card-meta-bar");
    const progressText = el("span", "phish-progress-text", "Mesaj 1 / 5");
    const dotsWrap = el("div", "phish-dots");
    cardMetaBar.appendChild(progressText);
    cardMetaBar.appendChild(dotsWrap);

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

    msgCard.appendChild(cardMetaBar);
    msgCard.appendChild(msgHeader);
    msgCard.appendChild(msgSubject);
    msgCard.appendChild(msgBodyBox);
    root.appendChild(msgCard);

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
      progressText.textContent = `Mesaj ${cardIdx + 1} / ${cards.length}`;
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
        flashNote.textContent = `Doğru! +${40 + streakBonus} Puan — ${c.reason}`;
      } else {
        localStreak = 0;
        earnedPoints = Math.max(0, earnedPoints - 20);
        window.SoundEngine.playBreach();
        flashNote.className = "mg-toast toast-bad";
        flashNote.textContent = `Hatalı (-20 Puan) — ${c.reason}`;
      }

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
        progressText.textContent = `Tamamlandı: ${correctHits} / ${cards.length} Doğru`;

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
    PIPE_GRID_SIZE,
    OFFICE_HAZARDS,
    SCAM_POPUPS,
    SCAM_SCHEDULE_SEC
  };
})();
