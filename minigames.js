/**
 * ============================================================================
 *  5 ETKİLEŞİMLİ, MOBİL ÖNCELİKLİ GÖRSEL MİNİ OYUN MODÜLÜ
 *  - ZERO EMOJI: Yalnızca özel görseller (assets/) + uniform Lucide SVG ikonları
 *  - Sıfır innerHTML (Sıkı XSS koruması — createElement & createElementNS)
 *  - 4×4 Şirket(ÜST) → Banka(ALT) doğrulanmış Boru Ağı + 2 Güvenlik Duvarı engeli
 *  - 1200×800 Yakınlaştırılabilir & Kaydırılabilir Ofis Dedektif Sahnesi + 10 Güvenli Tuzak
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
  //  MİNİ OYUN META VERİLERİ (ZERO EMOJI + Kısa 1-Cümle Takeaway)
  // ==========================================================================
  const MINI_GAMES = [
    {
      id: "mg-pipe",
      type: "minigame",
      title: "Ağ Şifreleme Yapbozu",
      goal: "Boruları döndürerek üstteki Şirket'ten alttaki Banka'ya hat kur.",
      controlCode: "A.13.2.1",
      controlTitle: "Bilgi Transfer Politikaları ve Prosedürleri",
      department: "Ağ Güvenliği",
      icon: "network",
      durationSec: 55,
      basePoints: 220,
      maxSpeedBonus: 100,
      brief:
        "Şirket girişinden (üst) Banka çıkışına (alt) engellerin etrafından şifreli bir veri tüneli kur.",
      revealSummary:
        "Şirket → Banka şifreli tüneli kesintisiz bağlandı.",
      explanation:
        "A.13.2.1 gereği tüm kurumsal bilgi transferleri şifreli ve onaylı ağ yollarından yapılmalıdır.",
      takeaway: "Kurumsal veri transferi daima şifreli ve onaylı ağ kanallarından yapılmalıdır."
    },
    {
      id: "mg-office",
      type: "minigame",
      title: "Ofis Güvenlik Denetimi",
      goal: "Odayı gezerek 6 gizli açığı bul; güvenli nesnelere ve sahte bildirimlere kanma.",
      controlCode: "A.9.3–A.13.2",
      controlTitle: "Ofis Güvenlik Denetimi & Oltalama Savunması",
      department: "Ofis Denetimi",
      icon: "search",
      durationSec: 75,
      basePoints: 600,
      maxSpeedBonus: 80,
      brief:
        "Geniş ofis odasını kaydırıp yakınlaştırarak 6 güvenlik açığını bul; güvenli eşyalara dokunma ve sahte bildirimleri engelle.",
      revealSummary:
        "6 Gizli Açık: Parola Post-it, Kilitsiz Ekran, Şifresiz USB, İK Maaş Dosyası, WhatsApp Web ve İmzasız NDA.",
      explanation:
        "Ofis güvenliği için parola, ekran kilidi, yetki, şifreli medya, kurumsal mesajlaşma ve NDA birlikte korunmalıdır.",
      takeaway: "Parola, ekran kilidi, şifreli medya, NDA ve yetki kontrolleri ofiste birlikte uygulanır."
    },
    {
      id: "mg-server",
      type: "minigame",
      title: "Sunucu & Yedekleme Mimarisi",
      goal: "Ekipman seçip doğru odaya yerleştir ve yangın tatbikatını başlat.",
      controlCode: "Fiziksel Güvenlik",
      controlTitle: "Sunucu Koruması ve Uzak Yedekleme",
      department: "Altyapı Güvenliği",
      icon: "server",
      durationSec: 50,
      basePoints: 220,
      maxSpeedBonus: 50,
      brief:
        "4 ekipmanı doğru bölgelere yerleştirip yangın tatbikatını başlat.",
      revealSummary:
        "Ana Sunucu + Yangın Söndürme + Biyometrik Kilit → Ana Oda; Yedekleme → Uzak Yedekleme (Off-site).",
      explanation:
        "Yedekler ana sunucuyla aynı odada tutulursa felaket anında tüm kurumsal veri kaybolur.",
      takeaway: "Yedekler felaket kurtarma için ana sunucudan farklı uzak konumda saklanmalıdır."
    },
    {
      id: "mg-pipeline",
      type: "minigame",
      title: "Güvenli Yayın Hattı",
      goal: "3 güvenlik kapısını doğru ISO 27001 sırasıyla (1 → 2 → 3) yerleştir.",
      controlCode: "A.14.2.7–9",
      controlTitle: "Kod İnceleme, Güvenlik Testi ve Kabul Testi",
      department: "Güvenli Yazılım",
      icon: "git-branch",
      durationSec: 45,
      basePoints: 200,
      maxSpeedBonus: 50,
      brief:
        "Dış Kod ile Canlıya Al arasına 3 güvenlik kapısını doğru sırayla yerleştir.",
      revealSummary:
        "1. Kod İnceleme (A.14.2.7) → 2. Güvenlik Testi (A.14.2.8) → 3. Kabul Testi / UAT (A.14.2.9).",
      explanation:
        "Dış yazılımlar canlıya alınmadan önce sırasıyla kod denetimi, güvenlik testi ve kabul testinden geçer.",
      takeaway: "Güvenli yayın sırası: Kod İnceleme, Güvenlik Testi ve Kabul Testi (UAT)."
    },
    {
      id: "mg-phishing",
      type: "minigame",
      title: "Hızlı Oltalama Avcısı",
      goal: "Mesajı incele: oltalama ise Engelle, güvenli ise onayla.",
      controlCode: "A.13.2.3",
      controlTitle: "Elektronik Mesajlaşma Güvenliği",
      department: "Siber Savunma (SOC)",
      icon: "mail",
      durationSec: 45,
      basePoints: 200,
      maxSpeedBonus: 50,
      brief:
        "Gelen 5 mesajı analiz et; güvenli iletileri onayla, oltalama ve yetkisiz talepleri engelle.",
      revealSummary:
        "Sahte alan adları, kişisel WhatsApp veri talepleri ve Gmail şifre istekleri derhal engellenmelidir.",
      explanation:
        "A.13.2.3, elektronik mesajlaşmada sahte gönderici ve yetkisiz kişisel veri paylaşımına karşı koruma gerektirir.",
      takeaway: "Şüpheli alan adı ve yetkisiz veri talepleri engellenir; yalnızca şifreli kurumsal kanal kullanılır."
    }
  ];

  // ==========================================================================
  //  1. AĞ ŞİFRELEME YAPBOZU (4×4 • TOP(0,0) → BOTTOM(3,3) • 2 ENGEL)
  // ==========================================================================
  const PIPE_GRID_SIZE = 4;
  const PIPE_DIRS = [
    { port: 0, opp: 2, dr: -1, dc: 0 }, // TOP
    { port: 1, opp: 3, dr: 0, dc: 1 },  // RIGHT
    { port: 2, opp: 0, dr: 1, dc: 0 },  // BOTTOM
    { port: 3, opp: 1, dr: 0, dc: -1 }  // LEFT
  ];

  const PIPE_BASE_PORTS = {
    straight: [0, 2],
    corner: [0, 1],
    tee: [0, 1, 2],
    blocked: []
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

    // (0,0) YALNIZCA açık ÜST (TOP = 0) portu varsa yeşil yanar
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

    // Çözüm YALNIZCA (3,3) bağlı ve açık ALT (BOTTOM = 2) portu olduğunda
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
      svg.appendChild(svgEl("rect", { x: "0", y: "0", width: "100", height: "100", fill: "transparent" }));
      for (let i = -60; i <= 140; i += 20) {
        svg.appendChild(
          svgEl("line", {
            x1: String(i),
            y1: "0",
            x2: String(i + 100),
            y2: "100",
            stroke: "rgba(148,163,184,0.16)",
            "stroke-width": "5"
          })
        );
      }
      svg.appendChild(
        svgEl("path", {
          d: "M 50 20 L 74 30 L 74 52 C 74 66 64 76 50 82 C 36 76 26 66 26 52 L 26 30 Z",
          fill: "rgba(244, 63, 94, 0.14)",
          stroke: "#F43F5E",
          "stroke-width": "3.5",
          "stroke-linejoin": "round"
        })
      );
      svg.appendChild(
        svgEl("path", {
          d: "M 42 44 L 58 60 M 58 44 L 42 60",
          stroke: "#F43F5E",
          "stroke-width": "5",
          "stroke-linecap": "round"
        })
      );
      return svg;
    }

    const g = svgEl("g", {
      transform: `rotate(${(((rot % 4) + 4) % 4) * 90} 50 50)`
    });

    const outerRim = isEnergized ? "#047857" : "#475569";
    const pipeBody = isEnergized ? "#10B981" : "#64748B";
    const pipeHighlight = isEnergized ? "#A7F3D0" : "#CBD5E1";
    const flangeColor = isEnergized ? "#065F46" : "#334155";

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
          "stroke-width": isEnergized ? "6.5" : "4.5",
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

    g.appendChild(
      svgEl("circle", {
        cx: "50",
        cy: "50",
        r: "11",
        fill: isEnergized ? "#059669" : "#334155",
        stroke: isEnergized ? "#A7F3D0" : "#94A3B8",
        "stroke-width": "3"
      })
    );
    g.appendChild(
      svgEl("circle", {
        cx: "50",
        cy: "50",
        r: "3.5",
        fill: isEnergized ? "#FFFFFF" : "#CBD5E1"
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
          correctHits: 1,
          errorCount: 0,
          summary: `${moves} hamlede 4×4 şifreli ağ hattı kuruldu.`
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
  //  2. OFİS GÜVENLİK DENETİMİ (1200×800 PAN & ZOOM + 6 GİZLİ AÇIK + 10 GÜVENLİ TUZAK)
  // ==========================================================================
  const OFFICE_SCENE_W = 1200;
  const OFFICE_SCENE_H = 800;

  // 6 Doğal Gizlenmiş ISO 27001 Güvenlik Açığı
  const OFFICE_HAZARDS = [
    { id: "sticky-note", code: "A.9.3.1", label: "Parola Post-it", x: 248, y: 174, w: 56, h: 46 },
    { id: "intern-nda", code: "A.13.2.4", label: "İmzasız NDA", x: 562, y: 186, w: 120, h: 58 },
    { id: "usb-drive", code: "A.13.2.1", label: "Şifresiz USB", x: 848, y: 246, w: 66, h: 28 },
    { id: "unlocked-pc", code: "A.9.4.2", label: "Kilitsiz Ekran", x: 112, y: 486, w: 164, h: 106 },
    { id: "salary-sheet", code: "A.9.4.1", label: "İK Maaş Dosyası", x: 618, y: 526, w: 150, h: 110 },
    { id: "whatsapp-web", code: "A.13.2.3", label: "WhatsApp Web", x: 922, y: 510, w: 146, h: 106 }
  ];

  // 10 Tıklanabilir GÜVENLİ Nesne (Rastgele Tıklamaya Karşı -25 Puan)
  const OFFICE_DECOYS = [
    { id: "decoy-lamp", label: "Masa Lambası", x: 52, y: 130, w: 74, h: 126 },
    { id: "decoy-mug", label: "Kahve Kupası", x: 342, y: 238, w: 54, h: 50 },
    { id: "decoy-clock", label: "Duvar Saati", x: 420, y: 54, w: 74, h: 74 },
    { id: "decoy-cert", label: "ISO Sertifikası", x: 530, y: 36, w: 120, h: 70 },
    { id: "decoy-shelf", label: "Klasör Rafı", x: 696, y: 118, w: 94, h: 126 },
    { id: "decoy-shredder", label: "Evrak İmha", x: 1054, y: 184, w: 88, h: 110 },
    { id: "decoy-plant", label: "Saksı Bitkisi", x: 44, y: 634, w: 80, h: 112 },
    { id: "decoy-bottle", label: "Su Matarası", x: 318, y: 548, w: 46, h: 88 },
    { id: "decoy-stapler", label: "Zımba", x: 374, y: 612, w: 64, h: 40 },
    { id: "decoy-tablet", label: "Şifreli Tablet", x: 794, y: 548, w: 100, h: 82 }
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
    let toastTimer = null;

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
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toast.classList.add("hidden");
      }, 2800);
    }

    // ---- YAKINLAŞTIRILABİLİR & KAYDIRILABİLİR 1200×800 OFİS GÖRÜNÜM ALANI ----
    const viewport = el("div", "office-viewport");
    const canvasLayer = el("div", "office-canvas-layer");
    const floatLayer = el("div", "office-float-layer");

    const panHint = el("div", "office-pan-hint");
    panHint.appendChild(icon("move", 12));
    panHint.appendChild(el("span", "", "Kaydır & Yakınlaştır"));

    const zoomBar = el("div", "office-zoom-controls");
    const btnZoomIn = el("button", "zoom-btn");
    btnZoomIn.type = "button";
    btnZoomIn.setAttribute("aria-label", "Yakınlaştır");
    btnZoomIn.appendChild(icon("plus", 15));

    const btnZoomOut = el("button", "zoom-btn");
    btnZoomOut.type = "button";
    btnZoomOut.setAttribute("aria-label", "Uzaklaştır");
    btnZoomOut.appendChild(icon("minus", 15));

    const btnZoomReset = el("button", "zoom-btn zoom-btn-reset");
    btnZoomReset.type = "button";
    btnZoomReset.setAttribute("aria-label", "Görünümü sıfırla");
    btnZoomReset.appendChild(icon("rotate-ccw", 13));
    btnZoomReset.appendChild(el("span", "", "Sıfırla"));

    zoomBar.appendChild(btnZoomIn);
    zoomBar.appendChild(btnZoomOut);
    zoomBar.appendChild(btnZoomReset);

    function spawnFloatBadge(x, y, text, isBad = false) {
      const badge = el("div", isBad ? "office-float-badge badge-bad" : "office-float-badge", text);
      badge.style.left = `${x}px`;
      badge.style.top = `${y}px`;
      floatLayer.appendChild(badge);
      const t = setTimeout(() => {
        if (badge.parentNode) badge.parentNode.removeChild(badge);
      }, 1150);
      scheduledTimers.push(t);
    }

    // ---- 1200×800 GENİŞ MİMARİ OFİS SVG SAHNESİ (ZERO EMOJI) ----
    const svg = svgEl("svg", {
      viewBox: `0 0 ${OFFICE_SCENE_W} ${OFFICE_SCENE_H}`,
      width: String(OFFICE_SCENE_W),
      height: String(OFFICE_SCENE_H),
      class: "office-scene-svg",
      role: "img",
      "aria-label": "6 gizli güvenlik açığı ve 10 güvenli nesne içeren geniş ofis odası"
    });

    // Oda Zemini & Duvar Bölmeleri (Modern Mimari Açık Ofis)
    svg.appendChild(svgEl("rect", { x: "0", y: "0", width: "1200", height: "800", fill: "#E6E9EF" }));
    // İnce zemin karosu çizgileri
    for (let gx = 100; gx < 1200; gx += 100) {
      svg.appendChild(svgEl("line", { x1: String(gx), y1: "0", x2: String(gx), y2: "800", stroke: "#DCE1EA", "stroke-width": "1" }));
    }
    for (let gy = 100; gy < 800; gy += 100) {
      svg.appendChild(svgEl("line", { x1: "0", y1: String(gy), x2: "1200", y2: String(gy), stroke: "#DCE1EA", "stroke-width": "1" }));
    }
    // Üst arka duvar bandı
    svg.appendChild(svgEl("rect", { x: "0", y: "0", width: "1200", height: "136", fill: "#F4F6FA" }));
    svg.appendChild(svgEl("line", { x1: "0", y1: "136", x2: "1200", y2: "136", stroke: "#CBD5E1", "stroke-width": "3" }));
    // Sol ofis penceresi
    svg.appendChild(svgEl("rect", { x: "42", y: "20", width: "330", height: "94", rx: "6", fill: "#E0F2FE", stroke: "#94A3B8", "stroke-width": "3" }));
    svg.appendChild(svgEl("line", { x1: "152", y1: "20", x2: "152", y2: "114", stroke: "#94A3B8", "stroke-width": "2.5" }));
    svg.appendChild(svgEl("line", { x1: "262", y1: "20", x2: "262", y2: "114", stroke: "#94A3B8", "stroke-width": "2.5" }));

    // BÖLGE 1 (SOL ÜST): GELİŞTİRİCİ MASASI
    svg.appendChild(svgEl("rect", { x: "38", y: "148", width: "386", height: "194", rx: "12", fill: "#DFD2BE", stroke: "#C4B399", "stroke-width": "2.5" }));
    svg.appendChild(svgEl("rect", { x: "134", y: "248", width: "184", height: "72", rx: "8", fill: "#334155" }));
    // Klavye & Mouse (arka plan dekor)
    svg.appendChild(svgEl("rect", { x: "162", y: "262", width: "116", height: "34", rx: "5", fill: "#E2E8F0", stroke: "#94A3B8", "stroke-width": "1.5" }));
    svg.appendChild(svgEl("rect", { x: "290", y: "266", width: "18", height: "26", rx: "8", fill: "#E2E8F0", stroke: "#94A3B8", "stroke-width": "1.5" }));
    // Geliştirici Ana Monitörü (ekran kilitli, güvenli — sadece sağ alt köşesinde küçük sarı Post-it var!)
    svg.appendChild(svgEl("rect", { x: "138", y: "122", width: "176", height: "108", rx: "9", fill: "#0F172A", stroke: "#334155", "stroke-width": "2.5" }));
    svg.appendChild(svgEl("rect", { x: "145", y: "129", width: "162", height: "94", rx: "4", fill: "#1E293B" }));
    svg.appendChild(svgEl("rect", { x: "212", y: "230", width: "28", height: "14", fill: "#64748B" }));
    svg.appendChild(svgEl("rect", { x: "192", y: "242", width: "68", height: "6", rx: "3", fill: "#475569" }));
    // Kilitli ekran ikonu (monitör ortasında — monitör kendisi temiz, Post-it riskli)
    svg.appendChild(svgEl("rect", { x: "217", y: "164", width: "18", height: "14", rx: "3", fill: "#38BDF8" }));
    svg.appendChild(svgEl("path", { d: "M 221 164 V 158 A 5 5 0 0 1 231 158 V 164", fill: "none", stroke: "#38BDF8", "stroke-width": "2.5" }));
    svg.appendChild(svgEl("text", { x: "226", y: "194", "text-anchor": "middle", fill: "#94A3B8", "font-size": "10", "font-weight": "700" }, "Kilitli Ekran"));

    // BÖLGE 2 (ÜST ORTA): KİTAPLIK & EVRAK RAFI
    svg.appendChild(svgEl("rect", { x: "524", y: "116", width: "278", height: "146", rx: "8", fill: "#F8FAFC", stroke: "#94A3B8", "stroke-width": "2.5" }));
    svg.appendChild(svgEl("line", { x1: "524", y1: "178", x2: "802", y2: "178", stroke: "#CBD5E1", "stroke-width": "3" }));
    // Üst raf dekor kutuları
    svg.appendChild(svgEl("rect", { x: "540", y: "130", width: "62", height: "42", rx: "4", fill: "#E2E8F0", stroke: "#94A3B8", "stroke-width": "1.5" }));
    svg.appendChild(svgEl("rect", { x: "612", y: "136", width: "54", height: "36", rx: "4", fill: "#DBEAFE", stroke: "#93C5FD", "stroke-width": "1.5" }));

    // BÖLGE 3 (SAĞ ÜST): YAZICI TEZGAHI
    svg.appendChild(svgEl("rect", { x: "832", y: "148", width: "326", height: "162", rx: "10", fill: "#DFD2BE", stroke: "#C4B399", "stroke-width": "2.5" }));
    // Ağ Yazıcısı (arka plan donanım)
    svg.appendChild(svgEl("rect", { x: "862", y: "118", width: "164", height: "110", rx: "10", fill: "#FFFFFF", stroke: "#64748B", "stroke-width": "2.5" }));
    svg.appendChild(svgEl("rect", { x: "884", y: "104", width: "120", height: "20", rx: "3", fill: "#F1F5F9", stroke: "#94A3B8", "stroke-width": "1.5" }));
    svg.appendChild(svgEl("rect", { x: "886", y: "184", width: "116", height: "32", rx: "4", fill: "#E2E8F0" }));
    svg.appendChild(svgEl("circle", { cx: "1004", cy: "142", r: "5", fill: "#10B981" }));
    svg.appendChild(svgEl("rect", { x: "884", y: "136", width: "64", height: "14", rx: "3", fill: "#1E293B" }));
    svg.appendChild(svgEl("text", { x: "944", y: "172", "text-anchor": "middle", fill: "#64748B", "font-size": "10", "font-weight": "700" }, "Ağ Yazıcısı"));

    // BÖLGE 4 (SOL ALT): YAN ÇALIŞAN MASASI (Boş sandalye ile)
    svg.appendChild(svgEl("rect", { x: "38", y: "456", width: "422", height: "234", rx: "12", fill: "#DFD2BE", stroke: "#C4B399", "stroke-width": "2.5" }));
    // Geri itilmiş boş ofis sandalyesi
    svg.appendChild(svgEl("rect", { x: "166", y: "702", width: "96", height: "64", rx: "18", fill: "#475569", stroke: "#334155", "stroke-width": "2.5" }));
    svg.appendChild(svgEl("rect", { x: "176", y: "750", width: "76", height: "18", rx: "8", fill: "#334155" }));
    // Yan masa klavye
    svg.appendChild(svgEl("rect", { x: "148", y: "614", width: "126", height: "34", rx: "5", fill: "#F8FAFC", stroke: "#94A3B8", "stroke-width": "1.5" }));

    // BÖLGE 5 (SAĞ ALT): TOPLANTI MASASI & BÖLMESİ
    svg.appendChild(svgEl("rect", { x: "520", y: "396", width: "642", height: "372", rx: "18", fill: "#EEF2F7", stroke: "#CBD5E1", "stroke-width": "2", "stroke-dasharray": "10 6" }));
    // Toplantı sandalyeleri
    [610, 770, 930].forEach((cx) => {
      svg.appendChild(svgEl("rect", { x: String(cx), y: "424", width: "74", height: "34", rx: "10", fill: "#64748B" }));
      svg.appendChild(svgEl("rect", { x: String(cx), y: "708", width: "74", height: "34", rx: "10", fill: "#64748B" }));
    });
    // Geniş Konferans Masası
    svg.appendChild(svgEl("rect", { x: "564", y: "462", width: "554", height: "242", rx: "22", fill: "#D9C9B2", stroke: "#BCA88B", "stroke-width": "3" }));
    svg.appendChild(svgEl("rect", { x: "588", y: "486", width: "506", height: "194", rx: "14", fill: "#E5D8C5" }));

    // =========================================================================
    //  10 TIKLANABİLİR GÜVENLİ NESNE (SAFE DECOYS — Doğal Ofis Eşyaları)
    // =========================================================================
    const decoyGroups = [];
    function registerDecoy(decoyObj, g) {
      g.setAttribute("class", "office-decoy-item");
      g.setAttribute("data-decoy", decoyObj.id);
      g.setAttribute("tabindex", "0");
      g.setAttribute("role", "button");
      g.setAttribute("aria-label", decoyObj.label);
      decoyGroups.push({ decoy: decoyObj, group: g });
      svg.appendChild(g);
    }

    // 1. Masa Lambası
    {
      const g = svgEl("g");
      g.appendChild(svgEl("rect", { x: "52", y: "130", width: "74", height: "126", fill: "transparent" }));
      g.appendChild(svgEl("ellipse", { cx: "88", cy: "242", rx: "24", ry: "10", fill: "#475569" }));
      g.appendChild(svgEl("path", { d: "M 88 238 L 72 184 L 106 154", fill: "none", stroke: "#64748B", "stroke-width": "6", "stroke-linecap": "round" }));
      g.appendChild(svgEl("polygon", { points: "92,138 124,158 106,174 82,156", fill: "#334155" }));
      registerDecoy(OFFICE_DECOYS[0], g);
    }

    // 2. Kahve Kupası
    {
      const g = svgEl("g");
      g.appendChild(svgEl("rect", { x: "342", y: "238", width: "54", height: "50", fill: "transparent" }));
      g.appendChild(svgEl("circle", { cx: "366", cy: "264", r: "20", fill: "#FFFFFF", stroke: "#94A3B8", "stroke-width": "2.5" }));
      g.appendChild(svgEl("circle", { cx: "366", cy: "264", r: "13", fill: "#78350F" }));
      g.appendChild(svgEl("path", { d: "M 386 258 Q 396 264 386 270", fill: "none", stroke: "#94A3B8", "stroke-width": "4", "stroke-linecap": "round" }));
      registerDecoy(OFFICE_DECOYS[1], g);
    }

    // 3. Duvar Saati
    {
      const g = svgEl("g");
      g.appendChild(svgEl("circle", { cx: "457", cy: "91", r: "34", fill: "#FFFFFF", stroke: "#475569", "stroke-width": "4" }));
      g.appendChild(svgEl("line", { x1: "457", y1: "91", x2: "457", y2: "69", stroke: "#0F172A", "stroke-width": "3", "stroke-linecap": "round" }));
      g.appendChild(svgEl("line", { x1: "457", y1: "91", x2: "474", y2: "91", stroke: "#06B6D4", "stroke-width": "2.5", "stroke-linecap": "round" }));
      g.appendChild(svgEl("circle", { cx: "457", cy: "91", r: "3.5", fill: "#0F172A" }));
      registerDecoy(OFFICE_DECOYS[2], g);
    }

    // 4. Çerçeveli ISO 27001 Sertifikası
    {
      const g = svgEl("g");
      g.appendChild(svgEl("rect", { x: "530", y: "36", width: "120", height: "70", rx: "5", fill: "#FFFFFF", stroke: "#334155", "stroke-width": "4" }));
      g.appendChild(svgEl("rect", { x: "538", y: "44", width: "104", height: "54", fill: "#F8FAFC", stroke: "#CBD5E1", "stroke-width": "1" }));
      g.appendChild(svgEl("text", { x: "590", y: "66", "text-anchor": "middle", fill: "#0F172A", "font-size": "10", "font-weight": "800" }, "ISO/IEC 27001"));
      g.appendChild(svgEl("text", { x: "590", y: "82", "text-anchor": "middle", fill: "#64748B", "font-size": "8.5", "font-weight": "600" }, "SERTİFİKA"));
      g.appendChild(svgEl("circle", { cx: "628", cy: "86", r: "7", fill: "#F59E0B" }));
      registerDecoy(OFFICE_DECOYS[3], g);
    }

    // 5. Kilitli Dosya & Klasör Rafı
    {
      const g = svgEl("g");
      g.appendChild(svgEl("rect", { x: "696", y: "118", width: "94", height: "126", rx: "4", fill: "#F1F5F9", stroke: "#CBD5E1", "stroke-width": "1.5" }));
      const bookColors = ["#334155", "#0284C7", "#475569", "#0F766E"];
      bookColors.forEach((col, i) => {
        g.appendChild(svgEl("rect", { x: String(704 + i * 20), y: "128", width: "16", height: "46", rx: "2", fill: col }));
      });
      bookColors.forEach((col, i) => {
        g.appendChild(svgEl("rect", { x: String(704 + i * 20), y: "188", width: "16", height: "48", rx: "2", fill: col }));
      });
      registerDecoy(OFFICE_DECOYS[4], g);
    }

    // 6. Evrak İmha Makinesi
    {
      const g = svgEl("g");
      g.appendChild(svgEl("rect", { x: "1054", y: "184", width: "88", height: "110", rx: "8", fill: "#334155", stroke: "#1E293B", "stroke-width": "2.5" }));
      g.appendChild(svgEl("rect", { x: "1064", y: "194", width: "68", height: "12", rx: "3", fill: "#0F172A" }));
      g.appendChild(svgEl("rect", { x: "1068", y: "220", width: "60", height: "54", rx: "4", fill: "#475569" }));
      g.appendChild(svgEl("circle", { cx: "1126", cy: "212", r: "3.5", fill: "#10B981" }));
      g.appendChild(svgEl("text", { x: "1098", y: "252", "text-anchor": "middle", fill: "#CBD5E1", "font-size": "9.5", "font-weight": "700" }, "İMHA"));
      registerDecoy(OFFICE_DECOYS[5], g);
    }

    // 7. Saksı Bitkisi
    {
      const g = svgEl("g");
      g.appendChild(svgEl("rect", { x: "44", y: "634", width: "80", height: "112", fill: "transparent" }));
      g.appendChild(svgEl("path", { d: "M 62 696 L 106 696 L 100 742 L 68 742 Z", fill: "#64748B", stroke: "#475569", "stroke-width": "2" }));
      g.appendChild(svgEl("path", { d: "M 84 696 C 60 676 52 648 76 640 C 88 654 88 676 84 696 Z", fill: "#15803D" }));
      g.appendChild(svgEl("path", { d: "M 84 696 C 108 676 118 654 96 644 C 84 658 84 676 84 696 Z", fill: "#16A34A" }));
      g.appendChild(svgEl("path", { d: "M 84 696 C 64 686 48 678 52 664 C 66 666 78 680 84 696 Z", fill: "#22C55E" }));
      registerDecoy(OFFICE_DECOYS[6], g);
    }

    // 8. Su Matarası
    {
      const g = svgEl("g");
      g.appendChild(svgEl("rect", { x: "318", y: "548", width: "46", height: "88", fill: "transparent" }));
      g.appendChild(svgEl("rect", { x: "332", y: "552", width: "18", height: "12", rx: "3", fill: "#334155" }));
      g.appendChild(svgEl("rect", { x: "324", y: "564", width: "34", height: "68", rx: "10", fill: "#0284C7", stroke: "#0369A1", "stroke-width": "2" }));
      g.appendChild(svgEl("rect", { x: "330", y: "578", width: "6", height: "38", rx: "3", fill: "#7DD3FC", opacity: "0.55" }));
      registerDecoy(OFFICE_DECOYS[7], g);
    }

    // 9. Zımba
    {
      const g = svgEl("g");
      g.appendChild(svgEl("rect", { x: "374", y: "612", width: "64", height: "40", fill: "transparent" }));
      g.appendChild(svgEl("rect", { x: "378", y: "632", width: "56", height: "12", rx: "4", fill: "#475569" }));
      g.appendChild(svgEl("path", { d: "M 380 632 L 386 618 L 430 622 L 432 632 Z", fill: "#1E293B" }));
      registerDecoy(OFFICE_DECOYS[8], g);
    }

    // 10. Kilitli & Şifreli Kurumsal Tablet
    {
      const g = svgEl("g");
      g.appendChild(svgEl("rect", { x: "794", y: "548", width: "100", height: "82", rx: "10", fill: "#0F172A", stroke: "#475569", "stroke-width": "2.5" }));
      g.appendChild(svgEl("rect", { x: "802", y: "556", width: "84", height: "66", rx: "5", fill: "#1E293B" }));
      g.appendChild(svgEl("rect", { x: "837", y: "576", width: "14", height: "11", rx: "2", fill: "#10B981" }));
      g.appendChild(svgEl("path", { d: "M 840 576 V 571 A 4 4 0 0 1 848 571 V 576", fill: "none", stroke: "#10B981", "stroke-width": "2.2" }));
      g.appendChild(svgEl("text", { x: "844", y: "606", "text-anchor": "middle", fill: "#94A3B8", "font-size": "8.5", "font-weight": "700" }, "Şifreli • Kilitli"));
      registerDecoy(OFFICE_DECOYS[9], g);
    }

    // =========================================================================
    //  6 DOĞAL GİZLENMİŞ GÜVENLİK AÇIĞI (Abartısız, Gerçekçi Boyut & Konum)
    // =========================================================================

    // AÇIK 1: Monitör köşesine sıkıştırılmış küçük sarı Parola Post-it'i (A.9.3.1)
    const hsNote = svgEl("g", { class: "office-hotspot", "data-hazard": "sticky-note", tabindex: "0", role: "button", "aria-label": "Monitör kenarındaki yapışkan not" });
    const noteBg = svgEl("path", { d: "M 248 174 H 304 V 210 L 294 220 H 248 Z", fill: "#FEF08A", stroke: "#CA8A04", "stroke-width": "1.2" });
    const noteFold = svgEl("path", { d: "M 294 220 V 210 H 304 Z", fill: "#EAB308" });
    const noteT1 = svgEl("text", { x: "276", y: "191", "text-anchor": "middle", fill: "#713F12", "font-size": "8.5", "font-weight": "800" }, "Şifre:");
    const noteT2 = svgEl("text", { x: "276", y: "205", "text-anchor": "middle", fill: "#0F172A", "font-size": "9.5", "font-weight": "800" }, "Adm26!");
    hsNote.appendChild(noteBg);
    hsNote.appendChild(noteFold);
    hsNote.appendChild(noteT1);
    hsNote.appendChild(noteT2);
    svg.appendChild(hsNote);

    // AÇIK 2: Rafta duran İmzasız Stajyer NDA sözleşmesi (A.13.2.4)
    const hsNda = svgEl("g", { class: "office-hotspot", "data-hazard": "intern-nda", tabindex: "0", role: "button", "aria-label": "Raftaki stajyer NDA sözleşmesi" });
    const ndaBg = svgEl("rect", { x: "562", y: "186", width: "120", height: "58", rx: "4", fill: "#FFFFFF", stroke: "#94A3B8", "stroke-width": "1.5" });
    const ndaBar = svgEl("rect", { x: "562", y: "186", width: "120", height: "16", rx: "3", fill: "#E2E8F0" });
    const ndaTitle = svgEl("text", { x: "622", y: "198", "text-anchor": "middle", fill: "#0F172A", "font-size": "8.8", "font-weight": "800" }, "Stajyer NDA");
    const ndaLine = svgEl("line", { x1: "574", y1: "214", x2: "670", y2: "214", stroke: "#CBD5E1", "stroke-width": "2" });
    const ndaSign = svgEl("text", { x: "622", y: "234", "text-anchor": "middle", fill: "#B91C1C", "font-size": "9.5", "font-weight": "800" }, "İmza: (Boş)");
    hsNda.appendChild(ndaBg);
    hsNda.appendChild(ndaBar);
    hsNda.appendChild(ndaTitle);
    hsNda.appendChild(ndaLine);
    hsNda.appendChild(ndaSign);
    svg.appendChild(hsNda);

    // AÇIK 3: Yazıcı yanında unutulmuş minik şifresiz USB bellek (A.13.2.1)
    const hsUsb = svgEl("g", { class: "office-hotspot", "data-hazard": "usb-drive", tabindex: "0", role: "button", "aria-label": "Yazıcı yanındaki USB bellek" });
    const usbHit = svgEl("rect", { x: "842", y: "240", width: "78", height: "40", fill: "transparent" });
    const usbMetal = svgEl("rect", { x: "848", y: "250", width: "16", height: "18", rx: "2", fill: "#E2E8F0", stroke: "#64748B", "stroke-width": "1.2" });
    const usbBody = svgEl("rect", { x: "864", y: "246", width: "50", height: "26", rx: "5", fill: "#B91C1C", stroke: "#7F1D1D", "stroke-width": "1.5" });
    const usbLabel = svgEl("text", { x: "889", y: "262", "text-anchor": "middle", fill: "#FFFFFF", "font-size": "8.5", "font-weight": "800" }, "Bütçe");
    hsUsb.appendChild(usbHit);
    hsUsb.appendChild(usbMetal);
    hsUsb.appendChild(usbBody);
    hsUsb.appendChild(usbLabel);
    svg.appendChild(hsUsb);

    // AÇIK 4: Yan masada kilitlenmeden açık bırakılmış monitör (A.9.4.2)
    const hsPc = svgEl("g", { class: "office-hotspot", "data-hazard": "unlocked-pc", tabindex: "0", role: "button", "aria-label": "Yan masadaki açık monitör" });
    const pcFrame = svgEl("rect", { x: "112", y: "486", width: "164", height: "106", rx: "8", fill: "#0F172A", stroke: "#334155", "stroke-width": "2.5" });
    const pcScreen = svgEl("rect", { x: "119", y: "493", width: "150", height: "92", rx: "4", fill: "#FFFFFF" });
    const pcTop = svgEl("rect", { x: "119", y: "493", width: "150", height: "20", rx: "3", fill: "#334155" });
    const pcLockB = svgEl("rect", { x: "127", y: "500", width: "8", height: "7", rx: "1", fill: "#F43F5E" });
    const pcLockA = svgEl("path", { d: "M 129 500 V 497 A 2.5 2.5 0 0 1 134 496", fill: "none", stroke: "#F43F5E", "stroke-width": "1.5" });
    const pcTitle = svgEl("text", { x: "198", y: "507", "text-anchor": "middle", fill: "#F8FAFC", "font-size": "8.8", "font-weight": "700" }, "Admin Paneli • Açık");
    svg.appendChild(svgEl("rect", { x: "180", y: "592", width: "28", height: "12", fill: "#64748B" }));
    const pcRow1 = svgEl("rect", { x: "128", y: "522", width: "88", height: "8", rx: "3", fill: "#CBD5E1" });
    const pcRow2 = svgEl("rect", { x: "128", y: "538", width: "124", height: "8", rx: "3", fill: "#E2E8F0" });
    const pcSub = svgEl("text", { x: "194", y: "570", "text-anchor": "middle", fill: "#64748B", "font-size": "9", "font-weight": "700" }, "Oturum Kilitsiz");
    hsPc.appendChild(pcFrame);
    hsPc.appendChild(pcScreen);
    hsPc.appendChild(pcTop);
    hsPc.appendChild(pcLockB);
    hsPc.appendChild(pcLockA);
    hsPc.appendChild(pcTitle);
    hsPc.appendChild(pcRow1);
    hsPc.appendChild(pcRow2);
    hsPc.appendChild(pcSub);
    svg.appendChild(hsPc);

    // AÇIK 5: Toplantı masasında açık bırakılmış İK Maaş Dosyası (A.9.4.1)
    const hsSheet = svgEl("g", { class: "office-hotspot", "data-hazard": "salary-sheet", tabindex: "0", role: "button", "aria-label": "Toplantı masasında açık İK dosyası" });
    const sheetTab = svgEl("path", { d: "M 618 534 L 618 524 Q 618 520 624 520 L 678 520 Q 684 520 688 526 L 692 534 Z", fill: "#D97706" });
    const sheetBg = svgEl("rect", { x: "618", y: "530", width: "150", height: "106", rx: "6", fill: "#FFFBEB", stroke: "#D97706", "stroke-width": "1.8" });
    const sheetPaper = svgEl("rect", { x: "626", y: "538", width: "134", height: "90", rx: "3", fill: "#FFFFFF", stroke: "#E2E8F0", "stroke-width": "1" });
    const sheetTitle = svgEl("text", { x: "693", y: "556", "text-anchor": "middle", fill: "#B45309", "font-size": "9.5", "font-weight": "800" }, "İK Maaş Bordrosu");
    const sLine1 = svgEl("text", { x: "636", y: "576", fill: "#334155", "font-size": "9", "font-weight": "600" }, "Ahmet Y. — 85.000 TL");
    const sLine2 = svgEl("text", { x: "636", y: "594", fill: "#334155", "font-size": "9", "font-weight": "600" }, "Selin K.  — 92.000 TL");
    const sLine3 = svgEl("text", { x: "636", y: "612", fill: "#334155", "font-size": "9", "font-weight": "600" }, "Mert A.  — 78.000 TL");
    hsSheet.appendChild(sheetTab);
    hsSheet.appendChild(sheetBg);
    hsSheet.appendChild(sheetPaper);
    hsSheet.appendChild(sheetTitle);
    hsSheet.appendChild(sLine1);
    hsSheet.appendChild(sLine2);
    hsSheet.appendChild(sLine3);
    svg.appendChild(hsSheet);

    // AÇIK 6: Toplantı masasında kişisel WhatsApp Web açık dizüstü (A.13.2.3)
    const hsWa = svgEl("g", { class: "office-hotspot", "data-hazard": "whatsapp-web", tabindex: "0", role: "button", "aria-label": "Toplantı masasındaki dizüstü bilgisayar" });
    const waFrame = svgEl("rect", { x: "922", y: "510", width: "146", height: "98", rx: "8", fill: "#0F172A", stroke: "#334155", "stroke-width": "2" });
    const waBase = svgEl("rect", { x: "914", y: "608", width: "162", height: "8", rx: "4", fill: "#94A3B8" });
    const waBg = svgEl("rect", { x: "928", y: "516", width: "134", height: "86", rx: "4", fill: "#F0FDF4" });
    const waHead = svgEl("rect", { x: "928", y: "516", width: "134", height: "19", rx: "3", fill: "#15803D" });
    const waTitle = svgEl("text", { x: "995", y: "529", "text-anchor": "middle", fill: "#FFFFFF", "font-size": "9", "font-weight": "800" }, "WhatsApp Web");
    const waBubble = svgEl("rect", { x: "936", y: "542", width: "118", height: "38", rx: "6", fill: "#DCFCE7", stroke: "#86EFAC", "stroke-width": "1" });
    const waMsg1 = svgEl("text", { x: "942", y: "557", fill: "#14532D", "font-size": "8.5", "font-weight": "700" }, "Müşteri T.C. 2481...");
    const waMsg2 = svgEl("text", { x: "942", y: "571", fill: "#166534", "font-size": "8", "font-weight": "600" }, "Kişisel gruptan attım");
    hsWa.appendChild(waFrame);
    hsWa.appendChild(waBase);
    hsWa.appendChild(waBg);
    hsWa.appendChild(waHead);
    hsWa.appendChild(waTitle);
    hsWa.appendChild(waBubble);
    hsWa.appendChild(waMsg1);
    hsWa.appendChild(waMsg2);
    svg.appendChild(hsWa);

    // ---- PAN & ZOOM KONTROL MOTORU ----
    const viewState = { scale: 0.6, x: 0, y: 0, minScale: 0.3, maxScale: 2.4 };
    const activePointers = new Map();
    let dragStartX = 0;
    let dragStartY = 0;
    let movedDist = 0;
    let isPinching = false;
    let pinchStartDist = 0;
    let pinchStartScale = 1;
    let pinchWorldX = 0;
    let pinchWorldY = 0;
    let suppressTapUntil = 0;

    function getViewportDims() {
      return {
        w: viewport.clientWidth || 350,
        h: viewport.clientHeight || 340
      };
    }

    function applyTransform() {
      const { w, h } = getViewportDims();
      const scaledW = OFFICE_SCENE_W * viewState.scale;
      const scaledH = OFFICE_SCENE_H * viewState.scale;

      if (scaledW <= w) {
        viewState.x = (w - scaledW) / 2;
      } else {
        viewState.x = Math.min(0, Math.max(w - scaledW, viewState.x));
      }

      if (scaledH <= h) {
        viewState.y = (h - scaledH) / 2;
      } else {
        viewState.y = Math.min(0, Math.max(h - scaledH, viewState.y));
      }

      canvasLayer.style.transform = `translate3d(${viewState.x.toFixed(1)}px, ${viewState.y.toFixed(1)}px, 0) scale(${viewState.scale.toFixed(4)})`;
    }

    function resetView(overview = true) {
      const { w, h } = getViewportDims();
      const fitScale = Math.min(w / OFFICE_SCENE_W, h / OFFICE_SCENE_H);
      viewState.minScale = Math.max(0.24, fitScale);
      viewState.scale = overview ? fitScale : Math.min(1.05, Math.max(fitScale * 1.45, 0.58));
      viewState.x = (w - OFFICE_SCENE_W * viewState.scale) / 2;
      viewState.y = (h - OFFICE_SCENE_H * viewState.scale) / 2;
      applyTransform();
    }

    function zoomAroundPoint(factor, cx, cy) {
      const prevScale = viewState.scale;
      const nextScale = Math.min(viewState.maxScale, Math.max(viewState.minScale, prevScale * factor));
      if (Math.abs(nextScale - prevScale) < 0.0001) return;
      const worldX = (cx - viewState.x) / prevScale;
      const worldY = (cy - viewState.y) / prevScale;
      viewState.scale = nextScale;
      viewState.x = cx - worldX * nextScale;
      viewState.y = cy - worldY * nextScale;
      panHint.classList.add("is-faded");
      applyTransform();
    }

    btnZoomIn.addEventListener("click", (e) => {
      e.stopPropagation();
      const { w, h } = getViewportDims();
      zoomAroundPoint(1.28, w / 2, h / 2);
    });

    btnZoomOut.addEventListener("click", (e) => {
      e.stopPropagation();
      const { w, h } = getViewportDims();
      zoomAroundPoint(1 / 1.28, w / 2, h / 2);
    });

    btnZoomReset.addEventListener("click", (e) => {
      e.stopPropagation();
      resetView(true);
    });

    viewport.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".office-zoom-controls")) return;
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (activePointers.size === 1) {
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        movedDist = 0;
        isPinching = false;
        viewport.classList.add("is-panning");
      } else if (activePointers.size === 2) {
        const pts = [...activePointers.values()];
        const rect = viewport.getBoundingClientRect();
        const midX = (pts[0].x + pts[1].x) / 2 - rect.left;
        const midY = (pts[0].y + pts[1].y) / 2 - rect.top;
        pinchStartDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
        pinchStartScale = viewState.scale;
        pinchWorldX = (midX - viewState.x) / viewState.scale;
        pinchWorldY = (midY - viewState.y) / viewState.scale;
        isPinching = true;
        panHint.classList.add("is-faded");
      }
    });

    viewport.addEventListener("pointermove", (e) => {
      if (!activePointers.has(e.pointerId)) return;
      const prev = activePointers.get(e.pointerId);
      const curr = { x: e.clientX, y: e.clientY };
      activePointers.set(e.pointerId, curr);

      if (activePointers.size === 1 && !isPinching) {
        const dx = curr.x - prev.x;
        const dy = curr.y - prev.y;
        movedDist += Math.hypot(dx, dy);
        if (movedDist > 7) {
          viewState.x += dx;
          viewState.y += dy;
          panHint.classList.add("is-faded");
          applyTransform();
        }
      } else if (activePointers.size === 2) {
        const pts = [...activePointers.values()];
        const rect = viewport.getBoundingClientRect();
        const midX = (pts[0].x + pts[1].x) / 2 - rect.left;
        const midY = (pts[0].y + pts[1].y) / 2 - rect.top;
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
        const nextScale = Math.min(viewState.maxScale, Math.max(viewState.minScale, pinchStartScale * (dist / pinchStartDist)));
        viewState.scale = nextScale;
        viewState.x = midX - pinchWorldX * nextScale;
        viewState.y = midY - pinchWorldY * nextScale;
        movedDist = 99;
        applyTransform();
      }
    });

    function handlePointerEnd(e) {
      if (activePointers.has(e.pointerId)) {
        activePointers.delete(e.pointerId);
      }
      if (movedDist > 7 || isPinching) {
        suppressTapUntil = performance.now() + 260;
      }
      if (activePointers.size === 0) {
        isPinching = false;
        viewport.classList.remove("is-panning");
      }
    }

    viewport.addEventListener("pointerup", handlePointerEnd);
    viewport.addEventListener("pointercancel", handlePointerEnd);

    viewport.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        const rect = viewport.getBoundingClientRect();
        const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
        zoomAroundPoint(factor, e.clientX - rect.left, e.clientY - rect.top);
      },
      { passive: false }
    );

    // ---- KOMPAKT ALT DURUM & 6 AÇIK LİSTESİ ----
    const checklistCard = el("div", "office-checklist-card");
    const checklistHead = el("div", "office-checklist-head");
    const foundCounter = el("span", "office-counter", "Açık: 0 / 6");
    const mistakeCounter = el("span", "office-mistake-counter", "Hata: 0");
    const phishCounterWrap = el("span", "office-phish-counter");
    phishCounterWrap.appendChild(icon("shield-check", 13));
    const phishCounterText = el("span", "", "Engellenen: 0");
    phishCounterWrap.appendChild(phishCounterText);
    checklistHead.appendChild(foundCounter);
    checklistHead.appendChild(mistakeCounter);
    checklistHead.appendChild(phishCounterWrap);

    const checklist = el("div", "office-checklist");
    const pillMap = new Map();
    OFFICE_HAZARDS.forEach((h) => {
      const pill = el("span", "office-check-pill");
      const pillIcon = el("span", "pill-state-icon");
      pillIcon.appendChild(icon("search", 12));
      const pillText = el("span", "", h.label);
      pill.appendChild(pillIcon);
      pill.appendChild(pillText);
      checklist.appendChild(pill);
      pillMap.set(h.id, { pill, pillIcon });
    });
    checklistCard.appendChild(checklistHead);
    checklistCard.appendChild(checklist);

    function updateCounters() {
      foundCounter.textContent = `Açık: ${found.size} / ${OFFICE_HAZARDS.length}`;
      mistakeCounter.textContent = `Hata: ${wrongTaps + scamsFallen}`;
      phishCounterText.textContent = `Engellenen: ${scamsBlocked}`;
    }

    // ---- CANLI PUSH BİLDİRİMİ (SCAM POP-UPS) ----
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
        showToast("Oltalama tuzağına düştünüz! (-100 Puan)", true);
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
      if (toastTimer) {
        clearTimeout(toastTimer);
        toastTimer = null;
      }
      glitchOverlay.classList.remove("active");
      glitchOverlay.classList.add("hidden");
    }

    function buildOutcomePayload(completedAll) {
      const hazardPts = found.size * 100;
      const bonusPoints = scamsBlocked * 75;
      const penalty = scamsFallen * 100 + wrongTaps * 25;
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
        correctHits: found.size + scamsBlocked,
        errorCount: wrongTaps + scamsFallen,
        foundCount: found.size,
        scamsBlocked,
        scamsFallen,
        summary: `${found.size}/6 açık kapatıldı • ${scamsBlocked} oltalama engellendi`
      };
    }

    function markHazardSecured(hazardId, groupEl) {
      if (locked || found.has(hazardId) || performance.now() < suppressTapUntil) return;
      found.add(hazardId);
      groupEl.classList.add("secured");
      window.SoundEngine.playSpotFound();

      if (hazardId === "sticky-note") {
        noteBg.setAttribute("fill", "#DCFCE7");
        noteBg.setAttribute("stroke", "#10B981");
        noteFold.setAttribute("fill", "#6EE7B7");
        noteT1.setAttribute("fill", "#065F46");
        noteT1.textContent = "İMHA";
        noteT2.setAttribute("fill", "#064E3B");
        noteT2.textContent = "A.9.3.1";
      } else if (hazardId === "unlocked-pc") {
        pcScreen.setAttribute("fill", "#ECFDF5");
        pcTop.setAttribute("fill", "#059669");
        pcLockB.setAttribute("fill", "#FFFFFF");
        pcLockA.setAttribute("stroke", "#FFFFFF");
        pcLockA.setAttribute("d", "M 129 500 V 497 A 2.5 2.5 0 0 1 134 497 V 500");
        pcTitle.textContent = "Ekran Kilitlendi";
        pcSub.setAttribute("fill", "#059669");
        pcSub.textContent = "A.9.4.2 Güvende";
      } else if (hazardId === "usb-drive") {
        usbBody.setAttribute("fill", "#059669");
        usbBody.setAttribute("stroke", "#047857");
        usbLabel.textContent = "Şifreli";
      } else if (hazardId === "salary-sheet") {
        sheetTab.setAttribute("fill", "#059669");
        sheetBg.setAttribute("fill", "#ECFDF5");
        sheetBg.setAttribute("stroke", "#059669");
        sheetTitle.setAttribute("fill", "#059669");
        sheetTitle.textContent = "Erişim Kilitlendi";
        sLine1.textContent = "Yetkili Erişim Aktif";
        sLine2.textContent = "A.9.4.1 Güvende";
        sLine3.textContent = "";
      } else if (hazardId === "whatsapp-web") {
        waBg.setAttribute("fill", "#ECFDF5");
        waHead.setAttribute("fill", "#059669");
        waTitle.textContent = "Oturum Kapatıldı";
        waBubble.setAttribute("fill", "#D1FAE5");
        waMsg1.textContent = "Kurumsal şifreli kanal";
        waMsg2.textContent = "A.13.2.3 Güvende";
      } else if (hazardId === "intern-nda") {
        ndaBg.setAttribute("fill", "#ECFDF5");
        ndaBg.setAttribute("stroke", "#059669");
        ndaBar.setAttribute("fill", "#059669");
        ndaTitle.setAttribute("fill", "#FFFFFF");
        ndaTitle.textContent = "NDA İmzalandı";
        ndaSign.setAttribute("fill", "#059669");
        ndaSign.textContent = "A.13.2.4 Onaylı";
      }

      const hObj = OFFICE_HAZARDS.find((x) => x.id === hazardId);
      const entry = pillMap.get(hazardId);
      if (entry) {
        entry.pill.classList.add("done");
        clearNode(entry.pillIcon);
        entry.pillIcon.appendChild(icon("check", 12));
      }

      if (hObj) {
        spawnFloatBadge(hObj.x + hObj.w / 2, hObj.y + hObj.h / 2, `+100 • ${hObj.code}`, false);
      }
      updateCounters();
      showToast(`${hObj ? hObj.label : hazardId} kapatıldı (+100 Puan)`, false);

      if (found.size === OFFICE_HAZARDS.length) {
        locked = true;
        cleanupAllTimers();
        foundCounter.textContent = "Açık: 6 / 6";
        window.SoundEngine.playPuzzleSolve();
        ctx.onComplete(buildOutcomePayload(true));
      }
    }

    function registerSafeDecoyTap(decoyObj) {
      if (locked || performance.now() < suppressTapUntil) return;
      wrongTaps += 1;
      updateCounters();
      window.SoundEngine.playBreach();
      viewport.classList.remove("decoy-shake");
      void viewport.offsetWidth;
      viewport.classList.add("decoy-shake");
      spawnFloatBadge(decoyObj.x + decoyObj.w / 2, decoyObj.y + decoyObj.h / 2, "-25 Puan", true);
      showToast("Bu güvenli bir nesne! (-25 Puan)", true);
    }

    [hsNote, hsPc, hsUsb, hsSheet, hsWa, hsNda].forEach((g) => {
      const hId = g.getAttribute("data-hazard");
      g.addEventListener("click", (e) => {
        e.stopPropagation();
        markHazardSecured(hId, g);
      });
      g.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          markHazardSecured(hId, g);
        }
      });
    });

    decoyGroups.forEach(({ decoy, group }) => {
      group.addEventListener("click", (e) => {
        e.stopPropagation();
        registerSafeDecoyTap(decoy);
      });
      group.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          registerSafeDecoyTap(decoy);
        }
      });
    });

    canvasLayer.appendChild(svg);
    canvasLayer.appendChild(floatLayer);
    viewport.appendChild(canvasLayer);
    viewport.appendChild(panHint);
    viewport.appendChild(zoomBar);

    root.appendChild(viewport);
    root.appendChild(checklistCard);
    container.appendChild(root);

    // İlk yüklemede odayı keşfe davet eden rahat bir yakınlaştırmaya ayarla
    requestAnimationFrame(() => resetView(false));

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
        if (found.size === 0 && scamsBlocked === 0 && scamsFallen === 0 && wrongTaps === 0) return null;
        return buildOutcomePayload(false);
      }
    };
  }

  // ==========================================================================
  //  3. SUNUCU & YEDEKLEME MİMARİSİ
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
          correctHits: 4,
          errorCount: failedTests,
          summary: "Ana Sunucu fiziksel olarak korundu, Yedekleme uzak merkeze alındı."
        });
      } else {
        failedTests += 1;
        mainZone.card.classList.add("fire-alert");
        window.SoundEngine.playAlarm();
        alertBanner.className = "mg-toast toast-bad";
        if (isBackupWithMain) {
          alertBanner.textContent =
            "Yangın alarmı! Yedekleme Ana Sunucu ile aynı odada (-25 Puan).";
        } else {
          alertBanner.textContent =
            "Koruma eksik! Yedekleme Uzak Merkezde, diğer 3 ekipman Ana Odada olmalı (-25 Puan).";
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
          correctHits: 3,
          errorCount: wrongAttempts,
          summary: "ISO 27001 yayın hattı sırası doğrulandı."
        });
      } else {
        wrongAttempts += 1;
        slotEls.forEach((s, i) => {
          s.classList.toggle("slot-wrong", slots[i].order !== i + 1);
          s.classList.toggle("slot-ok", slots[i].order === i + 1);
        });
        window.SoundEngine.playBreach();
        feedbackBox.className = "mg-toast toast-bad";
        feedbackBox.textContent = "Sıralama hatalı! Kod İnceleme → Güvenlik Testi → Kabul Testi (-25 Puan).";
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
      reason: "Gizli müşteri verileri kişisel WhatsApp grubundan paylaşılamaz."
    },
    {
      id: "ph-2",
      channel: "Harici E-posta",
      channelIcon: "mail",
      sender: "destek@banka-giris99.xyz",
      subject: "Hesap Kapatma Uyarısı",
      body: "Kurumsal hesabınız 1 saat içinde kapatılacaktır! Şifrenizi doğrulamak için hemen tıklayın: http://banka-giris99.xyz/onay",
      isSafe: false,
      reason: "Sahte alan adı (.xyz) ve aciliyet baskısı içeren oltalama saldırısı."
    },
    {
      id: "ph-3",
      channel: "Kurumsal E-posta (TLS Şifreli)",
      channelIcon: "lock",
      sender: "hukuk@sirketimiz.com.tr",
      subject: "Şifreli Sözleşme Taslağı",
      body: "Sözleşme taslağı kurum onaylı uçtan uca şifreli belge portalına yüklendi. Erişim parolası ayrı kanaldan iletildi.",
      isSafe: true,
      reason: "Kurum onaylı şifreli iletişim kanalı A.13.2.3 ile uyumludur."
    },
    {
      id: "ph-4",
      channel: "Ücretsiz E-posta Servisi",
      channelIcon: "alert-triangle",
      sender: "bt-destek-acil@gmail.com",
      subject: "Acil 2FA & Parola Doğrulaması",
      body: "Sunucu güncellemesi için şirket e-posta parolanızı ve telefonunuza gelen 6 haneli 2FA kodunu hemen yanıtlayın.",
      isSafe: false,
      reason: "BT ekibi harici Gmail adresinden parola veya 2FA kodu istemez."
    },
    {
      id: "ph-5",
      channel: "Kurumsal İK Portalı (İmzalı)",
      channelIcon: "file-text",
      sender: "ik-bildirim@sirketimiz.com.tr",
      subject: "Yıllık İzin Onay Bildirimi",
      body: "Yıllık izin talebiniz onaylanmıştır. Detayları tarayıcınızdan kurumsal İK portalına kendi hesabınızla girip görebilirsiniz.",
      isSafe: true,
      reason: "Resmi kurumsal gönderici ve güvenli portal bildirimi."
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
        flashNote.textContent = `Doğru (+${40 + streakBonus} Puan) — ${c.reason}`;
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
          correctHits,
          errorCount: cards.length - correctHits,
          summary: `${cards.length} mesajdan ${correctHits} doğru karar.`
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
    OFFICE_SCENE_W,
    OFFICE_SCENE_H,
    OFFICE_HAZARDS,
    OFFICE_DECOYS,
    SCAM_POPUPS,
    SCAM_SCHEDULE_SEC
  };
})();
