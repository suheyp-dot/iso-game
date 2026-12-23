/**
 * ============================================================================
 *  5 ETKİLEŞİMLİ, MOBİL ÖNCELİKLİ GÖRSEL MİNİ OYUN MODÜLÜ
 *  - ZERO EMOJI: Yalnızca özel görseller (assets/) + uniform Lucide SVG ikonları
 *  - Tamamen dokunmatik uyumlu (tap-to-rotate / tap-to-select / tap-to-place)
 *  - Sıfır innerHTML (Sıkı XSS koruması — createElement & createElementNS)
 *  - 4×4 Şirket(ÜST) → Banka(ALT) doğrulanmış Boru Ağı + 2 Güvenlik Duvarı engeli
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

  function imgEl(src, alt, className, width, height) {
    const img = document.createElement("img");
    img.src = src;
    img.alt = alt || "";
    if (className) img.className = className;
    if (width) img.width = width;
    if (height) img.height = height;
    img.decoding = "async";
    return img;
  }

  function svgEl(tag, attrs = {}, text = null) {
    const node = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs).forEach((k) => node.setAttribute(k, String(attrs[k])));
    if (text !== null && text !== undefined) node.textContent = String(text);
    return node;
  }

  function icon(name, size = 16, cls = "") {
    if (window.IconSystem && typeof window.IconSystem.createIcon === "function") {
      return window.IconSystem.createIcon(name, size, cls);
    }
    return svgEl("svg", { viewBox: "0 0 24 24", width: size, height: size, "aria-hidden": "true" });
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
  //  MİNİ OYUN META VERİLERİ (ZERO EMOJI — Lucide ikon adları)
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
      icon: "network",
      durationSec: 55,
      basePoints: 220,
      maxSpeedBonus: 100,
      brief:
        "Şirket girişinden (üst) Banka çıkışına (alt) engellerin etrafından şifreli bir veri tüneli kur.",
      revealSummary:
        "Şirket → Banka şifreli tüneli kesintisiz bağlandı! Hassas veri transferleri her zaman şifreli ve onaylı ağ yollarından yapılmalıdır.",
      explanation:
        "A.13.2.1 gereği kurum içi ve dışına yapılan tüm bilgi transferleri şifreleme ve onaylı iletişim prosedürleriyle korunmalıdır."
    },
    {
      id: "mg-office",
      type: "minigame",
      title: "Ofis Güvenlik Denetimi",
      goal: "Masadaki 6 güvenlik açığına dokun; gelen sahte bildirimleri Sil & Bildir ile engelle.",
      controlCode: "A.9.3.1 • A.9.4.1–2 • A.13.2.1–4",
      controlTitle: "Ofis Güvenlik Denetimi & Oltalama Savunması",
      department: "Büyük Ofis Denetimi",
      icon: "search",
      durationSec: 75,
      basePoints: 600,
      maxSpeedBonus: 80,
      brief:
        "75 saniyede ofisteki 6 kritik ISO 27001 güvenlik açığını bulup kapat (+100 Puan/Açık) ve sahte bildirimleri engelle (+75 Puan).",
      revealSummary:
        "6 Kritik Açık: 1) Parola Post-it (A.9.3.1), 2) Kilitsiz Ekran (A.9.4.2), 3) Şifresiz USB (A.13.2.1), 4) Açık İK Maaş Dosyası (A.9.4.1), 5) Kişisel WhatsApp Web (A.13.2.3), 6) İmzasız Stajyer NDA (A.13.2.4) + Oltalama Tuzakları.",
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
      icon: "server",
      durationSec: 50,
      basePoints: 220,
      maxSpeedBonus: 50,
      brief:
        "4 kritik ekipmanı doğru bölgelere yerleştirip 'Sistemi Test Et' ile yangın tatbikatını başlat.",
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
      icon: "git-branch",
      durationSec: 45,
      basePoints: 200,
      maxSpeedBonus: 50,
      brief:
        "Dış Kod ile Canlıya Al arasına 3 güvenlik kapısını doğru ISO 27001 sırasıyla yerleştir.",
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
      icon: "mail",
      durationSec: 45,
      basePoints: 200,
      maxSpeedBonus: 50,
      brief:
        "Gelen 5 mesajı hızla analiz et; güvenli kurumsal iletileri onayla, oltalama ve yetkisiz talepleri engelle.",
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

  const PIPE_BASE_PORTS = {
    straight: [0, 2],  // TOP - BOTTOM
    corner: [0, 1],    // TOP - RIGHT
    tee: [0, 1, 2],    // TOP - RIGHT - BOTTOM
    blocked: []        // Kilitli Güvenlik Duvarı engeli
  };

  const BLOCKED_PAIRS = [
    [[0, 2], [2, 1]],
    [[1, 1], [2, 2]],
    [[1, 0], [2, 3]],
    [[0, 1], [2, 2]],
    [[1, 2], [3, 1]],
    [[1, 1], [3, 2]]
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
    if (dr === -1 && dc === 0) return 0;
    if (dr === 0 && dc === 1) return 1;
    if (dr === 1 && dc === 0) return 2;
    if (dr === 0 && dc === -1) return 3;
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

    // KRİTİK KURAL: (0,0) YALNIZCA açık ÜST (TOP = 0) portu varsa yeşil yanar!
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

    // KRİTİK KURAL: Çözüm YALNIZCA (3,3) bağlı ve açık ALT (BOTTOM = 2) portu olduğunda!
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
          ? 0
          : directionBetween(r, c, Math.floor(path[i - 1] / PIPE_GRID_SIZE), path[i - 1] % PIPE_GRID_SIZE);
      const outPort =
        i === path.length - 1
          ? 2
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

    const verifySolved = evaluatePipeNetwork(cells);
    if (!verifySolved.solved) {
      throw new Error("Pipe puzzle solution verification failed");
    }

    const endIdx = PIPE_GRID_SIZE * PIPE_GRID_SIZE - 1;
    cells.forEach((cell, idx) => {
      if (cell.type === "blocked") return;

      if (idx === 0) {
        const nonTopRots = [0, 1, 2, 3].filter((r) => !getRotatedPorts(cell.type, r).includes(0));
        cell.rot = nonTopRots[Math.floor(rand() * nonTopRots.length)];
      } else if (idx === endIdx) {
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
      // Metalik Güvenlik Duvarı Engel Karosu
      svg.appendChild(svgEl("rect", { x: "0", y: "0", width: "100", height: "100", fill: "#F1F5F9" }));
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
      // Kilitli kalkan duvar sembolü
      svg.appendChild(
        svgEl("path", {
          d: "M 50 20 L 74 30 L 74 52 C 74 66 64 76 50 82 C 36 76 26 66 26 52 L 26 30 Z",
          fill: "#FEF2F2",
          stroke: "#DC2626",
          "stroke-width": "3.5",
          "stroke-linejoin": "round"
        })
      );
      svg.appendChild(
        svgEl("path", {
          d: "M 42 44 L 58 60 M 58 44 L 42 60",
          stroke: "#DC2626",
          "stroke-width": "5",
          "stroke-linecap": "round"
        })
      );
      return svg;
    }

    // Metalik dokulu boru görünümü
    const g = svgEl("g", {
      transform: `rotate(${(((rot % 4) + 4) % 4) * 90} 50 50)`
    });

    const outerRim = isEnergized ? "#166534" : "#64748B";
    const pipeBody = isEnergized ? "#16A34A" : "#94A3B8";
    const pipeHighlight = isEnergized ? "#86EFAC" : "#E2E8F0";
    const flangeColor = isEnergized ? "#14532D" : "#475569";

    function addPath(d) {
      g.appendChild(
        svgEl("path", {
          d,
          fill: "none",
          stroke: outerRim,
          "stroke-width": "32",
          "stroke-linecap": "butt",
          "stroke-linejoin": "round"
        })
      );
      g.appendChild(
        svgEl("path", {
          d,
          fill: "none",
          stroke: pipeBody,
          "stroke-width": "24",
          "stroke-linecap": "butt",
          "stroke-linejoin": "round"
        })
      );
      g.appendChild(
        svgEl("path", {
          d,
          fill: "none",
          stroke: pipeHighlight,
          "stroke-width": isEnergized ? "7" : "5",
          "stroke-linecap": "round",
          "stroke-linejoin": "round"
        })
      );
    }

    function addFlange(port) {
      if (port === 0) g.appendChild(svgEl("rect", { x: "31", y: "0", width: "38", height: "7", rx: "2", fill: flangeColor }));
      if (port === 1) g.appendChild(svgEl("rect", { x: "93", y: "31", width: "7", height: "38", rx: "2", fill: flangeColor }));
      if (port === 2) g.appendChild(svgEl("rect", { x: "31", y: "93", width: "38", height: "7", rx: "2", fill: flangeColor }));
      if (port === 3) g.appendChild(svgEl("rect", { x: "0", y: "31", width: "7", height: "38", rx: "2", fill: flangeColor }));
    }

    if (type === "straight") {
      addPath("M 50 0 L 50 100");
      addFlange(0);
      addFlange(2);
    } else if (type === "corner") {
      addPath("M 50 0 Q 50 50 100 50");
      addFlange(0);
      addFlange(1);
    } else if (type === "tee") {
      addPath("M 50 0 L 50 100");
      addPath("M 50 50 L 100 50");
      addFlange(0);
      addFlange(1);
      addFlange(2);
    }

    // Metalik merkez bağlantı somunu
    g.appendChild(
      svgEl("circle", {
        cx: "50",
        cy: "50",
        r: "11",
        fill: isEnergized ? "#15803D" : "#475569",
        stroke: isEnergized ? "#BBF7D0" : "#CBD5E1",
        "stroke-width": "3"
      })
    );
    g.appendChild(
      svgEl("circle", {
        cx: "50",
        cy: "50",
        r: "3.5",
        fill: isEnergized ? "#FFFFFF" : "#E2E8F0"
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

    // ÜST SATIR (4 sütunlu ızgara): Sütun 1'de doğrudan (0,0) üstünde Şirket HQ + aşağı ok
    const topIo = el("div", "pipe-io-grid pipe-io-top");
    const startWrap = el("div", "pipe-io-anchor pipe-anchor-start");
    const startBadge = el("div", "pipe-endpoint pipe-start");
    startBadge.appendChild(imgEl("assets/company-hq.png", "Şirket Merkezi", "pipe-ep-img", 34, 34));
    startBadge.appendChild(el("span", "pipe-ep-label", "Şirket"));
    const startStem = el("div", "pipe-v-connector");
    startStem.appendChild(icon("arrow-down", 16));
    startWrap.appendChild(startBadge);
    startWrap.appendChild(startStem);

    const movesLabel = el("div", "pipe-moves-inline", "Hamle: 0");
    topIo.appendChild(startWrap);
    topIo.appendChild(movesLabel);

    // 4×4 BORU IZGARASI
    const grid = el("div", "pipe-grid");
    const tileButtons = cells.map((cell) => {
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

    // ALT SATIR (4 sütunlu ızgara): Sütun 4'te doğrudan (3,3) altında aşağı ok + Banka Kasası
    const bottomIo = el("div", "pipe-io-grid pipe-io-bottom");
    const endWrap = el("div", "pipe-io-anchor pipe-anchor-end");
    const endStem = el("div", "pipe-v-connector");
    endStem.appendChild(icon("arrow-down", 16));
    const endBadge = el("div", "pipe-endpoint pipe-end");
    endBadge.appendChild(imgEl("assets/bank-vault.png", "Banka Kasası", "pipe-ep-img", 34, 34));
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
  //  2. OFİS GÜVENLİK DENETİMİ (DETAYLI VEKTÖR MASA + GERÇEKÇİ PUSH TUZAKLARI)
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
      thumbSrc: "assets/scam-phone.png",
      appName: "Şanslı Çalışan Çekilişi",
      title: "Yeni iPhone 16 Pro Max Kazandınız!",
      sub: "60 saniye içinde kurumsal hesabınızla ödülünüzü onaylayın.",
      trapLabel: "Ödülü Al",
      safeLabel: "Sil & Bildir"
    },
    {
      id: "scam-car",
      thumbSrc: "assets/scam-car.png",
      appName: "Özel Kampanya Bildirimi",
      title: "Ücretsiz Araç Çekilişi — Hemen Al!",
      sub: "Teslimat formunu doldurmak için kurumsal şifrenizle giriş yapın.",
      trapLabel: "Ödülü Al",
      safeLabel: "Sil & Bildir"
    },
    {
      id: "scam-email",
      thumbSrc: "assets/scam-mail.svg",
      appName: "bt-acil@posta-dogrula99.xyz",
      title: "ACİL: E-postanız Kapanıyor!",
      sub: "Hesabınızı korumak için parolanızı 5 dk içinde doğrulayın.",
      trapLabel: "Doğrula & Aç",
      safeLabel: "Sil & Bildir"
    },
    {
      id: "scam-refund",
      thumbSrc: "assets/scam-finance.svg",
      appName: "Finans İade Merkezi",
      title: "50.000 TL İade Hesabınızda Bekliyor",
      sub: "Tutarı aktarmak için hemen kart ve giriş bilgilerinizi onaylayın.",
      trapLabel: "Ödülü Al",
      safeLabel: "Sil & Bildir"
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
    glitchBox.appendChild(icon("alert-octagon", 36, "hack-glitch-icon"));
    glitchBox.appendChild(el("div", "hack-glitch-title", "HACKLENDİNİZ!"));
    glitchBox.appendChild(el("div", "hack-glitch-sub", "Oltalama tuzağına düştünüz (-100 Puan)"));
    glitchOverlay.appendChild(glitchBox);

    document.body.appendChild(popupHost);
    document.body.appendChild(glitchOverlay);

    const root = el("div", "mg-office-wrap");
    const toast = el("div", "mg-toast hidden");
    root.appendChild(toast);

    function showToast(text, isBad) {
      toast.textContent = text;
      toast.className = `mg-toast ${isBad ? "toast-bad" : "toast-good"}`;
    }

    // Detaylı, Gerçekçi Mimari Vektör Ofis Masası (viewBox 680x410 — ZERO EMOJI)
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
      "aria-label": "6 güvenlik açığı içeren detaylı ofis masası illüstrasyonu"
    });

    // Stüdyo Duvarı & Sıcak İskandinav Ahşap Masa Yüzeyi
    svg.appendChild(svgEl("rect", { x: "0", y: "0", width: "680", height: "218", fill: "#F1F5F9" }));
    // Duvar akustik panel ve pencere çizgileri
    svg.appendChild(svgEl("rect", { x: "16", y: "14", width: "648", height: "194", rx: "10", fill: "#FFFFFF", stroke: "#E2E8F0", "stroke-width": "1.5" }));
    svg.appendChild(svgEl("line", { x1: "285", y1: "14", x2: "285", y2: "208", stroke: "#F1F5F9", "stroke-width": "2" }));
    svg.appendChild(svgEl("line", { x1: "420", y1: "14", x2: "420", y2: "208", stroke: "#F1F5F9", "stroke-width": "2" }));

    // Ahşap masa üstü + ön kenar + doğal ahşap damarları
    svg.appendChild(svgEl("rect", { x: "0", y: "218", width: "680", height: "192", fill: "#E9DFCE" }));
    svg.appendChild(svgEl("rect", { x: "0", y: "216", width: "680", height: "6", fill: "#D4C5AE" }));
    [248, 286, 330, 374].forEach((y) => {
      svg.appendChild(svgEl("line", { x1: "0", y1: String(y), x2: "680", y2: String(y), stroke: "#DFD3BF", "stroke-width": "1.2" }));
    });
    // Keçe masa matı (derinlik ve net kontrast için)
    svg.appendChild(svgEl("rect", { x: "68", y: "230", width: "596", height: "168", rx: "14", fill: "#F8FAFC", stroke: "#CBD5E1", "stroke-width": "1.5" }));

    // Gerçekçi Ofis Dekoru (Kenarlara yerleştirilmiş, kesinlikle çakışmaz)
    // 1. Seramik saksıda yapraklı bitki (Sol üst kenar)
    const plantG = svgEl("g", { class: "office-decoy" });
    plantG.appendChild(svgEl("ellipse", { cx: "40", cy: "215", rx: "17", ry: "4", fill: "#CBD5E1" }));
    plantG.appendChild(svgEl("path", { d: "M 25 184 L 55 184 L 51 215 L 29 215 Z", fill: "#64748B" }));
    plantG.appendChild(svgEl("rect", { x: "23", y: "180", width: "34", height: "6", rx: "3", fill: "#475569" }));
    plantG.appendChild(svgEl("path", { d: "M 40 180 C 26 164 22 146 36 142 C 44 152 44 166 40 180 Z", fill: "#15803D" }));
    plantG.appendChild(svgEl("path", { d: "M 40 180 C 54 164 60 150 48 144 C 40 154 40 166 40 180 Z", fill: "#16A34A" }));
    plantG.appendChild(svgEl("path", { d: "M 40 180 C 30 172 18 166 20 156 C 30 158 38 168 40 180 Z", fill: "#22C55E" }));
    svg.appendChild(plantG);

    // 2. Seramik kahve kupası + tabağı (Sol alt kenar)
    const mugG = svgEl("g", { class: "office-decoy" });
    mugG.appendChild(svgEl("ellipse", { cx: "34", cy: "387", rx: "22", ry: "5", fill: "#D4C5AE" }));
    mugG.appendChild(svgEl("rect", { x: "16", y: "344", width: "34", height: "42", rx: "8", fill: "#FFFFFF", stroke: "#94A3B8", "stroke-width": "1.8" }));
    mugG.appendChild(svgEl("rect", { x: "20", y: "349", width: "26", height: "6", rx: "3", fill: "#78350F", opacity: "0.75" }));
    mugG.appendChild(svgEl("path", { d: "M 50 355 Q 60 355 60 366 Q 60 377 50 377", fill: "none", stroke: "#94A3B8", "stroke-width": "3.2" }));
    svg.appendChild(mugG);

    // 3. Alüminyum kablosuz klavye (Alt orta kenar)
    const kbG = svgEl("g", { class: "office-decoy" });
    kbG.appendChild(svgEl("rect", { x: "252", y: "366", width: "172", height: "28", rx: "6", fill: "#E2E8F0", stroke: "#94A3B8", "stroke-width": "1.5" }));
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 10; c++) {
        kbG.appendChild(
          svgEl("rect", {
            x: String(261 + c * 15.6),
            y: String(372 + r * 9.5),
            width: "12",
            height: "6.5",
            rx: "1.5",
            fill: "#FFFFFF"
          })
        );
      }
    }
    svg.appendChild(kbG);

    // ---- AÇIK 1: KİLİTSİZ MASAÜSTÜ MONİTÖRÜ (SOL ÜST — A.9.4.2) ----
    // Alüminyum monitör ayağı ve gölge
    svg.appendChild(svgEl("ellipse", { cx: "175", cy: "220", rx: "50", ry: "4", fill: "#CBD5E1" }));
    svg.appendChild(svgEl("path", { d: "M 162 194 L 188 194 L 194 216 L 156 216 Z", fill: "#94A3B8" }));
    svg.appendChild(svgEl("rect", { x: "130", y: "213", width: "90", height: "7", rx: "3.5", fill: "#64748B" }));
    svg.appendChild(svgEl("rect", { x: "78", y: "32", width: "194", height: "164", rx: "12", fill: "#0F172A", stroke: "#334155", "stroke-width": "2" }));

    const hsPc = svgEl("g", { class: "office-hotspot", "data-hazard": "unlocked-pc" });
    const pcRect = svgEl("rect", { x: "86", y: "40", width: "178", height: "148", rx: "6", fill: "#FFFFFF", stroke: "#DC2626", "stroke-width": "2" });
    const pcHead = svgEl("rect", { x: "86", y: "40", width: "178", height: "28", rx: "5", fill: "#DC2626" });
    // Vektör açık asma kilit ikonu (monitör başlığında)
    const pcLockBody = svgEl("rect", { x: "100", y: "53", width: "10", height: "8", rx: "1.5", fill: "#FFFFFF" });
    const pcLockArc = svgEl("path", { d: "M 102 53 V 49 A 3 3 0 0 1 108 48", fill: "none", stroke: "#FFFFFF", "stroke-width": "1.8", "stroke-linecap": "round" });
    const pcTitle = svgEl("text", { x: "180", y: "58", "text-anchor": "middle", fill: "#FFFFFF", "font-size": "11", "font-weight": "800" }, "OTURUM AÇIK");
    // ERP arayüz taslağı
    svg.appendChild(svgEl("rect", { x: "94", y: "74", width: "36", height: "46", rx: "4", fill: "#F1F5F9" }));
    const pcCard1 = svgEl("rect", { x: "136", y: "76", width: "120", height: "18", rx: "4", fill: "#F1F5F9" });
    const pcBar1 = svgEl("rect", { x: "144", y: "82", width: "78", height: "6", rx: "3", fill: "#2563EB" });
    const pcCard2 = svgEl("rect", { x: "136", y: "100", width: "120", height: "18", rx: "4", fill: "#F1F5F9" });
    const pcBar2 = svgEl("rect", { x: "144", y: "106", width: "96", height: "6", rx: "3", fill: "#94A3B8" });
    const pcPill = svgEl("rect", { x: "96", y: "128", width: "158", height: "48", rx: "8", fill: "#FEF2F2", stroke: "#FCA5A5", "stroke-width": "1.5" });
    const pcWarn = svgEl("text", { x: "175", y: "149", "text-anchor": "middle", fill: "#991B1B", "font-size": "11.5", "font-weight": "800" }, "EKRAN KİLİTSİZ");
    const pcSub = svgEl("text", { x: "175", y: "165", "text-anchor": "middle", fill: "#64748B", "font-size": "9.5", "font-weight": "600" }, "Masa başı boş bırakılmış");
    hsPc.appendChild(pcRect);
    hsPc.appendChild(pcHead);
    hsPc.appendChild(pcLockBody);
    hsPc.appendChild(pcLockArc);
    hsPc.appendChild(pcTitle);
    hsPc.appendChild(pcCard1);
    hsPc.appendChild(pcBar1);
    hsPc.appendChild(pcCard2);
    hsPc.appendChild(pcBar2);
    hsPc.appendChild(pcPill);
    hsPc.appendChild(pcWarn);
    hsPc.appendChild(pcSub);
    svg.appendChild(hsPc);

    // ---- AÇIK 2: SARI PAROLA POST-İTİ (ÜST ORTA — A.9.3.1) ----
    const hsNote = svgEl("g", { class: "office-hotspot", "data-hazard": "sticky-note" });
    // Hafif kağıt gölgesi
    svg.appendChild(svgEl("rect", { x: "300", y: "48", width: "106", height: "102", rx: "6", fill: "#E2E8F0" }));
    const noteBg = svgEl("path", {
      d: "M 296 44 H 402 V 128 L 384 146 H 296 Z",
      fill: "#FEF08A",
      stroke: "#CA8A04",
      "stroke-width": "1.8",
      "stroke-linejoin": "round"
    });
    const noteFold = svgEl("path", { d: "M 384 146 V 128 H 402 Z", fill: "#EAB308" });
    const noteTop = svgEl("rect", { x: "296", y: "44", width: "106", height: "22", fill: "#EAB308" });
    const notePinDot = svgEl("circle", { cx: "349", cy: "44", r: "5", fill: "#DC2626", stroke: "#FFFFFF", "stroke-width": "1.5" });
    const notePin = svgEl("text", { x: "349", y: "60", "text-anchor": "middle", fill: "#422006", "font-size": "10", "font-weight": "800" }, "PAROLA NOTU");
    const noteT1 = svgEl("text", { x: "349", y: "88", "text-anchor": "middle", fill: "#713F12", "font-size": "10", "font-weight": "700" }, "Yönetici Şifresi:");
    const noteT2 = svgEl("text", { x: "349", y: "110", "text-anchor": "middle", fill: "#0F172A", "font-size": "13.5", "font-weight": "800" }, "Admin2026!");
    const noteT3 = svgEl("text", { x: "349", y: "132", "text-anchor": "middle", fill: "#854D0E", "font-size": "9.5", "font-weight": "700" }, "Panoda açık");
    hsNote.appendChild(noteBg);
    hsNote.appendChild(noteFold);
    hsNote.appendChild(noteTop);
    hsNote.appendChild(notePinDot);
    hsNote.appendChild(notePin);
    hsNote.appendChild(noteT1);
    hsNote.appendChild(noteT2);
    hsNote.appendChild(noteT3);
    svg.appendChild(hsNote);

    // ---- AÇIK 3: KİŞİSEL WHATSAPP EKRANI (SAĞ ÜST DİZÜSTÜ — A.13.2.3) ----
    svg.appendChild(svgEl("rect", { x: "436", y: "36", width: "218", height: "160", rx: "12", fill: "#0F172A", stroke: "#334155", "stroke-width": "2" }));
    svg.appendChild(svgEl("path", { d: "M 422 196 H 668 L 660 208 H 430 Z", fill: "#94A3B8" }));
    svg.appendChild(svgEl("rect", { x: "525", y: "198", width: "40", height: "4", rx: "2", fill: "#CBD5E1" }));

    const hsWa = svgEl("g", { class: "office-hotspot", "data-hazard": "whatsapp-web" });
    const waBg = svgEl("rect", { x: "444", y: "44", width: "202", height: "144", rx: "6", fill: "#F0FDF4", stroke: "#15803D", "stroke-width": "2" });
    const waHead = svgEl("rect", { x: "444", y: "44", width: "202", height: "28", rx: "5", fill: "#15803D" });
    // Vektör sohbet balonu ikonu
    const waIcon = svgEl("path", { d: "M 466 54 H 478 V 62 H 470 L 466 65 Z", fill: "none", stroke: "#FFFFFF", "stroke-width": "1.8", "stroke-linejoin": "round" });
    const waTitle = svgEl("text", { x: "550", y: "62", "text-anchor": "middle", fill: "#FFFFFF", "font-size": "11.5", "font-weight": "800" }, "WhatsApp Web");
    const waBubble = svgEl("rect", { x: "456", y: "82", width: "178", height: "52", rx: "8", fill: "#DCFCE7", stroke: "#86EFAC", "stroke-width": "1.5" });
    const waMsg1 = svgEl("text", { x: "466", y: "102", fill: "#14532D", "font-size": "11", "font-weight": "700" }, "Müşteri T.C.: 248195...");
    const waMsg2 = svgEl("text", { x: "466", y: "121", fill: "#166534", "font-size": "10.5", "font-weight": "600" }, "Kişisel gruptan attım");
    // Çift tik vektörü
    const waTick = svgEl("path", { d: "M 612 118 l 3 3 l 6 -6 M 617 118 l 3 3 l 6 -6", fill: "none", stroke: "#2563EB", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" });
    const waFootPill = svgEl("rect", { x: "462", y: "145", width: "166", height: "28", rx: "7", fill: "#FEF2F2", stroke: "#FCA5A5", "stroke-width": "1.5" });
    const waFoot = svgEl("text", { x: "545", y: "163", "text-anchor": "middle", fill: "#991B1B", "font-size": "10.5", "font-weight": "800" }, "YETKİSİZ KİŞİSEL SOHBET");
    hsWa.appendChild(waBg);
    hsWa.appendChild(waHead);
    hsWa.appendChild(waIcon);
    hsWa.appendChild(waTitle);
    hsWa.appendChild(waBubble);
    hsWa.appendChild(waMsg1);
    hsWa.appendChild(waMsg2);
    hsWa.appendChild(waTick);
    hsWa.appendChild(waFootPill);
    hsWa.appendChild(waFoot);
    svg.appendChild(hsWa);

    // ---- AÇIK 4: ŞİFRESİZ USB BELLEK (SOL ALT MASA — A.13.2.1) ----
    const hsUsb = svgEl("g", { class: "office-hotspot", "data-hazard": "usb-drive" });
    const usbHalo = svgEl("rect", { x: "78", y: "242", width: "138", height: "110", rx: "12", fill: "#FEF2F2", stroke: "#FCA5A5", "stroke-width": "1.8" });
    // Fırçalanmış metal USB-A konnektör + kırmızı alüminyum gövde
    const usbMetal = svgEl("rect", { x: "90", y: "272", width: "28", height: "28", rx: "2.5", fill: "#E2E8F0", stroke: "#64748B", "stroke-width": "1.5" });
    const usbHole1 = svgEl("rect", { x: "97", y: "278", width: "6", height: "5", rx: "1", fill: "#475569" });
    const usbHole2 = svgEl("rect", { x: "97", y: "289", width: "6", height: "5", rx: "1", fill: "#475569" });
    const usbBody = svgEl("rect", { x: "118", y: "264", width: "86", height: "44", rx: "9", fill: "#DC2626", stroke: "#991B1B", "stroke-width": "2" });
    const usbRing = svgEl("circle", { cx: "194", cy: "286", r: "4", fill: "#FFFFFF", opacity: "0.7" });
    const usbLabel = svgEl("text", { x: "155", y: "291", "text-anchor": "middle", fill: "#FFFFFF", "font-size": "12.5", "font-weight": "800" }, "USB AÇIK");
    const usbSub = svgEl("text", { x: "147", y: "334", "text-anchor": "middle", fill: "#991B1B", "font-size": "10.5", "font-weight": "800" }, "Şifresiz Bellek");
    hsUsb.appendChild(usbHalo);
    hsUsb.appendChild(usbMetal);
    hsUsb.appendChild(usbHole1);
    hsUsb.appendChild(usbHole2);
    hsUsb.appendChild(usbBody);
    hsUsb.appendChild(usbRing);
    hsUsb.appendChild(usbLabel);
    hsUsb.appendChild(usbSub);
    svg.appendChild(hsUsb);

    // ---- AÇIK 5: İMZASIZ STAJYER NDA SÖZLEŞMESİ (ORTA MASA — A.13.2.4) ----
    const hsNda = svgEl("g", { class: "office-hotspot", "data-hazard": "intern-nda" });
    // Arka kağıt katmanı (gerçekçi dosya hissi)
    svg.appendChild(svgEl("rect", { x: "249", y: "240", width: "184", height: "106", rx: "8", fill: "#E2E8F0" }));
    const ndaBg = svgEl("rect", { x: "244", y: "244", width: "188", height: "106", rx: "8", fill: "#FFFFFF", stroke: "#D97706", "stroke-width": "2" });
    const ndaHead = svgEl("rect", { x: "244", y: "244", width: "188", height: "28", rx: "7", fill: "#B45309" });
    const ndaTitle = svgEl("text", { x: "338", y: "262", "text-anchor": "middle", fill: "#FFFFFF", "font-size": "11", "font-weight": "800" }, "STAJYER NDA SÖZLEŞMESİ");
    const ndaL1 = svgEl("text", { x: "338", y: "290", "text-anchor": "middle", fill: "#0F172A", "font-size": "10.5", "font-weight": "700" }, "Yeni Stajyer • Gizlilik Taahhüdü");
    const ndaStamp = svgEl("rect", { x: "258", y: "304", width: "160", height: "34", rx: "7", fill: "#FEF2F2", stroke: "#DC2626", "stroke-width": "1.6", "stroke-dasharray": "5 3" });
    const ndaSign = svgEl("text", { x: "338", y: "325", "text-anchor": "middle", fill: "#991B1B", "font-size": "11.5", "font-weight": "800" }, "İMZA: EKSİK / BOŞ");
    hsNda.appendChild(ndaBg);
    hsNda.appendChild(ndaHead);
    hsNda.appendChild(ndaTitle);
    hsNda.appendChild(ndaL1);
    hsNda.appendChild(ndaStamp);
    hsNda.appendChild(ndaSign);
    svg.appendChild(hsNda);

    // ---- AÇIK 6: AÇIK İK MAAŞ KLASÖRÜ (SAĞ ALT MASA — A.9.4.1) ----
    const hsSheet = svgEl("g", { class: "office-hotspot", "data-hazard": "salary-sheet" });
    // Manila klasör sekmesi
    const sheetTab = svgEl("path", { d: "M 462 246 L 462 236 Q 462 232 468 232 L 538 232 Q 544 232 548 238 L 552 246 Z", fill: "#EA580C" });
    const sheetBg = svgEl("rect", { x: "462", y: "244", width: "190", height: "140", rx: "8", fill: "#FFFFFF", stroke: "#EA580C", "stroke-width": "2" });
    const sheetHead = svgEl("rect", { x: "462", y: "244", width: "190", height: "28", rx: "6", fill: "#EA580C" });
    const sheetTitle = svgEl("text", { x: "557", y: "262", "text-anchor": "middle", fill: "#FFFFFF", "font-size": "11", "font-weight": "800" }, "GİZLİ: İK MAAŞ LİSTESİ");
    const sLine1 = svgEl("text", { x: "476", y: "294", fill: "#0F172A", "font-size": "11", "font-weight": "700" }, "Ahmet Y. — 85.000 TL");
    const sLine2 = svgEl("text", { x: "476", y: "316", fill: "#0F172A", "font-size": "11", "font-weight": "700" }, "Selin K.  — 92.000 TL");
    const sLine3 = svgEl("text", { x: "476", y: "338", fill: "#0F172A", "font-size": "11", "font-weight": "700" }, "Mert A.  — 78.000 TL");
    const sWarnPill = svgEl("rect", { x: "476", y: "349", width: "162", height: "24", rx: "6", fill: "#FFF7ED", stroke: "#F97316", "stroke-width": "1.2" });
    const sWarn = svgEl("text", { x: "557", y: "365", "text-anchor": "middle", fill: "#C2410C", "font-size": "10.5", "font-weight": "800" }, "MASADA HERKESE AÇIK");
    hsSheet.appendChild(sheetTab);
    hsSheet.appendChild(sheetBg);
    hsSheet.appendChild(sheetHead);
    hsSheet.appendChild(sheetTitle);
    hsSheet.appendChild(sLine1);
    hsSheet.appendChild(sLine2);
    hsSheet.appendChild(sLine3);
    hsSheet.appendChild(sWarnPill);
    hsSheet.appendChild(sWarn);
    svg.appendChild(hsSheet);

    // 6 Maddelik Alt Kontrol Listesi
    const checklistCard = el("div", "office-checklist-card");
    const checklistHead = el("div", "office-checklist-head");
    const foundCounter = el("span", "office-counter", "Bulunan Açıklar: 0 / 6");
    const phishCounterWrap = el("span", "office-phish-counter");
    phishCounterWrap.appendChild(icon("shield-check", 14));
    const phishCounterText = el("span", "", "Engellenen: 0");
    phishCounterWrap.appendChild(phishCounterText);
    checklistHead.appendChild(foundCounter);
    checklistHead.appendChild(phishCounterWrap);

    const checklist = el("div", "office-checklist");
    const pillMap = new Map();
    OFFICE_HAZARDS.forEach((h) => {
      const pill = el("span", "office-check-pill");
      const pillIcon = el("span", "pill-state-icon");
      pillIcon.appendChild(icon("alert-triangle", 12));
      const pillText = el("span", "", h.label);
      pill.appendChild(pillIcon);
      pill.appendChild(pillText);
      checklist.appendChild(pill);
      pillMap.set(h.id, { pill, pillIcon });
    });
    checklistCard.appendChild(checklistHead);
    checklistCard.appendChild(checklist);

    function updateCounters() {
      foundCounter.textContent = `Bulunan Açıklar: ${found.size} / ${OFFICE_HAZARDS.length}`;
      phishCounterText.textContent = `Engellenen: ${scamsBlocked}`;
    }

    // ---- GERÇEKÇİ ÜRÜN GÖRSELLİ iOS/ANDROID PUSH BİLDİRİMLERİ ----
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
      const thumbWrap = el("div", "scam-thumb-box");
      thumbWrap.appendChild(imgEl(scam.thumbSrc, scam.appName, "scam-thumb-img", 44, 44));
      const metaCol = el("div", "scam-app-meta");
      metaCol.appendChild(el("span", "scam-app-name", scam.appName));
      metaCol.appendChild(el("span", "scam-time-tag", "şimdi"));
      header.appendChild(thumbWrap);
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

      const safeBtn = el("button", "scam-btn-safe");
      safeBtn.type = "button";
      safeBtn.appendChild(icon("shield-check", 16));
      safeBtn.appendChild(el("span", "", scam.safeLabel));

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
        showToast("Oltalama engellendi (+75 Puan)", false);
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
        noteBg.setAttribute("stroke", "#15803D");
        noteFold.setAttribute("fill", "#86EFAC");
        noteTop.setAttribute("fill", "#15803D");
        notePinDot.setAttribute("fill", "#15803D");
        notePin.setAttribute("fill", "#FFFFFF");
        notePin.textContent = "İMHA EDİLDİ";
        noteT1.setAttribute("fill", "#166534");
        noteT1.textContent = "Güvenli Kasa";
        noteT2.setAttribute("fill", "#14532D");
        noteT2.textContent = "A.9.3.1";
        noteT3.setAttribute("fill", "#15803D");
        noteT3.textContent = "Temizlendi";
      } else if (hazardId === "unlocked-pc") {
        pcRect.setAttribute("fill", "#F0FDF4");
        pcRect.setAttribute("stroke", "#15803D");
        pcHead.setAttribute("fill", "#15803D");
        pcLockArc.setAttribute("d", "M 102 53 V 49 A 3 3 0 0 1 108 49 V 53");
        pcTitle.textContent = "EKRAN KİLİTLENDİ";
        pcPill.setAttribute("fill", "#DCFCE7");
        pcPill.setAttribute("stroke", "#86EFAC");
        pcWarn.setAttribute("fill", "#166534");
        pcWarn.textContent = "A.9.4.2 GÜVENDE";
        pcSub.setAttribute("fill", "#15803D");
        pcSub.textContent = "Otomatik kilit aktif";
      } else if (hazardId === "usb-drive") {
        usbHalo.setAttribute("fill", "#F0FDF4");
        usbHalo.setAttribute("stroke", "#86EFAC");
        usbBody.setAttribute("fill", "#15803D");
        usbBody.setAttribute("stroke", "#166534");
        usbLabel.textContent = "ŞİFRELİ";
        usbSub.setAttribute("fill", "#166534");
        usbSub.textContent = "A.13.2.1 Güvende";
      } else if (hazardId === "salary-sheet") {
        sheetTab.setAttribute("fill", "#15803D");
        sheetBg.setAttribute("fill", "#F0FDF4");
        sheetBg.setAttribute("stroke", "#15803D");
        sheetHead.setAttribute("fill", "#15803D");
        sheetTitle.textContent = "BELGE KİLİTLENDİ";
        sLine1.setAttribute("fill", "#166534");
        sLine1.textContent = "Yetkili Erişim Aktif";
        sLine2.textContent = "";
        sLine3.textContent = "";
        sWarnPill.setAttribute("fill", "#DCFCE7");
        sWarnPill.setAttribute("stroke", "#86EFAC");
        sWarn.setAttribute("fill", "#166534");
        sWarn.textContent = "A.9.4.1 GÜVENDE";
      } else if (hazardId === "whatsapp-web") {
        waBg.setAttribute("fill", "#F0FDF4");
        waBg.setAttribute("stroke", "#15803D");
        waHead.setAttribute("fill", "#15803D");
        waTitle.textContent = "OTURUM KAPATILDI";
        waBubble.setAttribute("fill", "#DCFCE7");
        waMsg1.textContent = "Kurumsal şifreli kanala";
        waMsg2.textContent = "geçildi (A.13.2.3)";
        waFootPill.setAttribute("fill", "#DCFCE7");
        waFootPill.setAttribute("stroke", "#86EFAC");
        waFoot.setAttribute("fill", "#166534");
        waFoot.textContent = "A.13.2.3 GÜVENDE";
      } else if (hazardId === "intern-nda") {
        ndaBg.setAttribute("fill", "#F0FDF4");
        ndaBg.setAttribute("stroke", "#15803D");
        ndaHead.setAttribute("fill", "#15803D");
        ndaTitle.textContent = "NDA İMZALANDI";
        ndaL1.setAttribute("fill", "#166534");
        ndaL1.textContent = "Gizlilik Sözleşmesi Onaylı";
        ndaStamp.setAttribute("fill", "#DCFCE7");
        ndaStamp.setAttribute("stroke", "#86EFAC");
        ndaStamp.setAttribute("stroke-dasharray", "none");
        ndaSign.setAttribute("fill", "#166534");
        ndaSign.textContent = "İMZALI (A.13.2.4)";
      }

      const hObj = OFFICE_HAZARDS.find((x) => x.id === hazardId);
      const entry = pillMap.get(hazardId);
      if (entry) {
        entry.pill.classList.add("done");
        clearNode(entry.pillIcon);
        entry.pillIcon.appendChild(icon("check", 12));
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
  //  3. SUNUCU & YEDEKLEME MİMARİSİ (ÖZEL İZOMETRİK İLLÜSTRASYONLAR)
  // ==========================================================================
  const SERVER_ITEMS = [
    { id: "main-server", label: "Ana Sunucu", imgSrc: "assets/item-server.svg", target: "main" },
    { id: "backup", label: "Yedekleme", imgSrc: "assets/item-backup.svg", target: "offsite" },
    { id: "fire-suppression", label: "Yangın Söndürme", imgSrc: "assets/item-fire.svg", target: "main" },
    { id: "biometric-lock", label: "Biyometrik Kilit", imgSrc: "assets/item-biometric.svg", target: "main" }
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

    function createZoneCard(zoneKey, imgSrc, title, subtitle) {
      const card = el("div", `server-zone-card zone-${zoneKey}`);
      card.setAttribute("role", "button");
      card.tabIndex = 0;

      const visual = el("div", "zone-visual-wrap");
      visual.appendChild(imgEl(imgSrc, title, "zone-illustration", 160, 100));

      const head = el("div", "zone-titles");
      head.appendChild(el("strong", "", title));
      head.appendChild(el("small", "", subtitle));

      const slotsBox = el("div", "zone-slots");
      card.appendChild(visual);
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

    const mainZone = createZoneCard("main", "assets/server-room.png", "Ana Sunucu Odası", "Şirket içi");
    const offsiteZone = createZoneCard("offsite", "assets/cloud-vault.png", "Uzak Yedekleme", "Off-site");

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

    const testBtn = el("button", "btn-primary mg-test-btn");
    testBtn.type = "button";
    testBtn.disabled = true;
    testBtn.appendChild(icon("flame", 18));
    testBtn.appendChild(el("span", "", "Sistemi Test Et"));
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

        chip.appendChild(imgEl(item.imgSrc, item.label, isPlaced ? "srv-item-thumb-sm" : "srv-item-thumb", 28, 28));
        chip.appendChild(el("span", "srv-item-label", item.label));
        if (isPlaced) {
          const mv = el("span", "srv-move-badge");
          mv.appendChild(icon("arrow-left-right", 13));
          chip.appendChild(mv);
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
    { id: "gate-1", order: 1, title: "Kod İnceleme", code: "A.14.2.7", iconName: "search" },
    { id: "gate-2", order: 2, title: "Güvenlik Testi / Pentest", code: "A.14.2.8", iconName: "shield-check" },
    { id: "gate-3", order: 3, title: "Kabul Testi / UAT", code: "A.14.2.9", iconName: "check-circle" }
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
    const startLabel = el("span", "stage-pill-label");
    startLabel.appendChild(icon("package", 15));
    startLabel.appendChild(el("span", "", "Dış Kod"));
    startNode.appendChild(startLabel);
    flowTrack.appendChild(startNode);

    const slotEls = [];
    for (let i = 0; i < 3; i++) {
      const arrowWrap = el("div", "pipeline-arrow");
      arrowWrap.appendChild(icon("arrow-down", 14));
      flowTrack.appendChild(arrowWrap);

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

    const lastArrow = el("div", "pipeline-arrow");
    lastArrow.appendChild(icon("arrow-down", 14));
    flowTrack.appendChild(lastArrow);

    const endNode = el("div", "pipe-stage-fixed stage-end");
    const endLabel = el("span", "stage-pill-label");
    endLabel.appendChild(el("span", "", "Canlıya Al"));
    endLabel.appendChild(icon("rocket", 15));
    endNode.appendChild(endLabel);
    flowTrack.appendChild(endNode);

    root.appendChild(flowTrack);

    const tray = el("div", "pipeline-tray");
    root.appendChild(tray);

    const verifyBtn = el("button", "btn-primary mg-test-btn");
    verifyBtn.type = "button";
    verifyBtn.disabled = true;
    verifyBtn.appendChild(icon("rocket", 18));
    verifyBtn.appendChild(el("span", "", "Yayın Hattını Doğrula"));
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
          const titleLine = el("span", "slot-title");
          titleLine.appendChild(icon(slots[idx].iconName, 15));
          titleLine.appendChild(el("span", "", slots[idx].title));
          textWrap.appendChild(titleLine);
          textWrap.appendChild(el("span", "slot-code", slots[idx].code));
          slotBtn.appendChild(textWrap);

          if (!locked) {
            const rm = el("span", "slot-remove-pill");
            rm.appendChild(icon("x", 13));
            slotBtn.appendChild(rm);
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
        const gIcon = el("span", "gate-icon");
        gIcon.appendChild(icon(gate.iconName, 18));
        card.appendChild(gIcon);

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
      channelIcon: "message-square",
      sender: "Hızlı Destek Grubu",
      subject: "Acil Müşteri Listesi Talebi",
      body: "Acil! 30 müşterinin T.C. kimlik ve telefon listesini buraya Excel dosyası olarak atar mısın?",
      isSafe: false,
      reason: "Gizli müşteri verileri kişisel WhatsApp grubundan paylaşılamaz (A.13.2.3)."
    },
    {
      id: "ph-2",
      channel: "Harici E-posta",
      channelIcon: "mail",
      sender: "destek@banka-giris99.xyz",
      subject: "Hesap Kapatma Uyarısı",
      body: "Kurumsal hesabınız 1 saat içinde kapatılacaktır! Şifrenizi doğrulamak için hemen tıklayın: http://banka-giris99.xyz/onay",
      isSafe: false,
      reason: "Sahte alan adı (.xyz) ve aciliyet baskısı içeren klasik oltalama (phishing) saldırısı!"
    },
    {
      id: "ph-3",
      channel: "Kurumsal E-posta (TLS Şifreli)",
      channelIcon: "lock",
      sender: "hukuk@sirketimiz.com.tr",
      subject: "Şifreli Sözleşme Taslağı",
      body: "Sözleşme taslağı kurum onaylı uçtan uca şifreli belge portalına yüklendi. Erişim parolası ayrı kanaldan iletildi.",
      isSafe: true,
      reason: "Kurum onaylı ve şifreli elektronik iletişim kanalı A.13.2.3 ile tam uyumludur."
    },
    {
      id: "ph-4",
      channel: "Ücretsiz E-posta Servisi",
      channelIcon: "alert-triangle",
      sender: "bt-destek-acil@gmail.com",
      subject: "Acil 2FA & Parola Doğrulaması",
      body: "Sunucu güncellemesi için şirket e-posta parolanızı ve telefonunuza gelen 6 haneli 2FA kodunu hemen yanıtlayın.",
      isSafe: false,
      reason: "BT ekibi asla harici Gmail adresinden parola veya 2FA kodu istemez!"
    },
    {
      id: "ph-5",
      channel: "Kurumsal İK Portalı (İmzalı)",
      channelIcon: "file-text",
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
    btnBlock.appendChild(icon("shield-alert", 20));
    btnBlock.appendChild(el("span", "phish-btn-label", "Engelle"));

    const btnSafe = el("button", "phish-btn phish-btn-safe");
    btnSafe.type = "button";
    btnSafe.appendChild(icon("check-circle", 20));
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
      clearNode(avatar);
      avatar.appendChild(icon(c.channelIcon, 20));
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
