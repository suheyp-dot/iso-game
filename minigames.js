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
      durationSec: 30,
      basePoints: 220,
      maxSpeedBonus: 100,
      brief:
        "Şirket girişinden (üst) Banka çıkışına (alt) 5×5 ağda engellerin etrafından şifreli tünel kur.",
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
      goal: "Doğru 4 ekipmanı yerleştir, şifreli fiber kabloyu bağla ve test et.",
      controlCode: "Fiziksel Güvenlik",
      controlTitle: "Sunucu Koruması ve Uzak Yedekleme",
      department: "Altyapı Güvenliği",
      icon: "server",
      durationSec: 50,
      basePoints: 220,
      maxSpeedBonus: 50,
      brief:
        "Tuzak ekipmanları dışarıda bırakarak 4 doğru bileşeni yerleştir, şifreli fiber hattı bağla ve testi başlat.",
      revealSummary:
        "Ana Sunucu + Yangın Söndürme + Biyometrik Kilit → Ana Oda; Yedekleme → Uzak Merkez + Şifreli Fiber Hat (tuzaksız).",
      explanation:
        "Yedekler ana sunucudan uzak konumda, şifreli replikasyon hattıyla korunmalı; yetkisiz cihazlar sunucu odasına alınmamalıdır.",
      takeaway: "Yedekler uzak konumda şifreli hatla korunur; riskli cihazlar sunucu odasına konulmaz."
    },
    {
      id: "mg-pipeline",
      type: "minigame",
      title: "Güvenli Yayın Hattı",
      goal: "Tuzakları dışarıda bırakıp 5 güvenlik adımını doğru sırayla (1 → 5) yerleştir.",
      controlCode: "A.14.2.7–9",
      controlTitle: "Güvenli Yazılım Yaşam Döngüsü ve Kabul Kontrolleri",
      department: "Güvenli Yazılım",
      icon: "git-branch",
      durationSec: 60,
      basePoints: 220,
      maxSpeedBonus: 50,
      brief:
        "Tuzak kartları dışarıda bırakarak Dış Kod ile Canlıya Al arasına 5 güvenlik adımını doğru sırayla yerleştir.",
      revealSummary:
        "1. Güvenlik Gereksinimleri & NDA (A.14.1.1) → 2. Dış Kod İnceleme (A.14.2.7) → 3. Zafiyet & Sızma Testi (A.14.2.8) → 4. UAT (A.14.2.9) → 5. Canlıya Geçiş Onayı (A.12.1.2).",
      explanation:
        "Dış yazılımlar canlıya alınmadan önce NDA, kod denetimi, sızma testi, UAT ve canlı geçiş onayından geçer.",
      takeaway: "Güvenli yayın: NDA, Kod İnceleme, Sızma Testi, UAT ve Canlı Onay sırası izlenir."
    },
    {
      id: "mg-phishing",
      type: "minigame",
      title: "Hızlı Oltalama Avcısı",
      goal: "Gönderen adresi, linki ve veri talebini kontrol et!",
      controlCode: "A.13.2.3",
      controlTitle: "Elektronik Mesajlaşma Güvenliği",
      department: "Siber Savunma (SOC)",
      icon: "mail",
      durationSec: 60,
      basePoints: 200,
      maxSpeedBonus: 50,
      brief:
        "Her mesajı en az 5 saniye incele; gönderen adresi, link ve veri talebine göre Engelle veya Güvenli seç.",
      revealSummary:
        "Sahte alan adları, kişisel WhatsApp veri talepleri ve Gmail şifre istekleri derhal engellenmelidir.",
      explanation:
        "A.13.2.3, elektronik mesajlaşmada sahte gönderici ve yetkisiz kişisel veri paylaşımına karşı koruma gerektirir.",
      takeaway: "Şüpheli alan adı ve yetkisiz veri talepleri engellenir; yalnızca şifreli kurumsal kanal kullanılır."
    }
  ];

  // ==========================================================================
  //  1. AĞ ŞİFRELEME YAPBOZU (5×5 • TOP(0,0) → BOTTOM(4,4) • 3–4 ENGEL • 30 sn)
  // ==========================================================================
  const PIPE_GRID_SIZE = 5;
  const PIPE_LAST_SIG_KEY = "iso27001_last_pipe_sig_v5";
  let lastPipeLayoutSig = "";
  let pipeSessionNonce = 0;

  try {
    lastPipeLayoutSig = sessionStorage.getItem(PIPE_LAST_SIG_KEY) || "";
  } catch (_) {}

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

  function countPathTurns(path) {
    let turns = 0;
    let prevDir = 2; // entered (0,0) moving down from TOP
    for (let i = 1; i < path.length; i++) {
      const r1 = Math.floor(path[i - 1] / PIPE_GRID_SIZE);
      const c1 = path[i - 1] % PIPE_GRID_SIZE;
      const r2 = Math.floor(path[i] / PIPE_GRID_SIZE);
      const c2 = path[i] % PIPE_GRID_SIZE;
      const dir = directionBetween(r1, c1, r2, c2);
      if (dir !== prevDir) turns += 1;
      prevDir = dir;
    }
    if (prevDir !== 2) turns += 1; // exit BOTTOM at (4,4)
    return turns;
  }

  function findWindingPath(blockedSet, rand) {
    const startIdx = 0;
    const endIdx = PIPE_GRID_SIZE * PIPE_GRID_SIZE - 1;
    const targetLen = 11 + Math.floor(rand() * 5); // 11..15 tiles: challenging yet fair in 30s
    const visited = new Set([startIdx]);
    const path = [startIdx];
    let bestPath = null;
    let bestScore = -1;
    let steps = 0;

    function dfs(idx) {
      if (bestScore >= 100) return;
      if (++steps > 1400) return;
      if (path.length > 17) return;

      if (idx === endIdx) {
        const turns = countPathTurns(path);
        const lenDiff = Math.abs(path.length - targetLen);
        const score = (path.length >= 11 && path.length <= 16 && turns >= 5 ? 100 : 0) + turns * 6 - lenDiff * 5 + path.length;
        if (score > bestScore) {
          bestScore = score;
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
        if (bestScore >= 100) return;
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

    // Çözüm YALNIZCA (4,4) bağlı ve açık ALT (BOTTOM = 2) portu olduğunda
    const endCell = cells[endIdx];
    const endPorts =
      endCell && endCell.type !== "blocked" ? getRotatedPorts(endCell.type, endCell.rot) : [];
    const solved = energized.has(endIdx) && endPorts.includes(2);
    return { energized, solved };
  }

  function sampleBlockedCells(rand, count) {
    const total = PIPE_GRID_SIZE * PIPE_GRID_SIZE;
    const endIdx = total - 1;
    const candidates = [];
    for (let i = 1; i < endIdx; i++) candidates.push(i);

    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }

    const chosen = new Set();
    for (const idx of candidates) {
      if (chosen.size >= count) break;
      // (0,0)'ın iki komşusunu (1 ve 5) veya (4,4)'ün iki komşusunu (19 ve 23) aynı anda tıkama
      if ((idx === 1 && chosen.has(PIPE_GRID_SIZE)) || (idx === PIPE_GRID_SIZE && chosen.has(1))) continue;
      if ((idx === endIdx - 1 && chosen.has(endIdx - PIPE_GRID_SIZE)) || (idx === endIdx - PIPE_GRID_SIZE && chosen.has(endIdx - 1))) continue;
      chosen.add(idx);
    }
    return chosen;
  }

  function createPipeGridInitial(seedStr) {
    const total = PIPE_GRID_SIZE * PIPE_GRID_SIZE;
    const endIdx = total - 1;
    const baseSeed = seedStr || `pipe_${Date.now()}_${Math.random()}_${++pipeSessionNonce}`;
    let chosenBlocked = null;
    let chosenPath = null;
    let chosenSig = "";
    let finalRand = makePrng(baseSeed);

    for (let attempt = 0; attempt < 28; attempt++) {
      const rand = makePrng(`${baseSeed}:try:${attempt}`);
      const blockedCount = rand() < 0.5 ? 3 : 4;
      const blockedSet = sampleBlockedCells(rand, blockedCount);
      const path = findWindingPath(blockedSet, rand);

      if (!path || path.length < 11) continue;
      const turns = countPathTurns(path);
      if (turns < 4 && attempt < 18) continue;

      const sig = `${[...blockedSet].sort((a, b) => a - b).join(",")}|${path.join("-")}`;
      if (sig === lastPipeLayoutSig && attempt < 24) continue;

      chosenBlocked = blockedSet;
      chosenPath = path;
      chosenSig = sig;
      finalRand = rand;
      break;
    }

    if (!chosenBlocked || !chosenPath) {
      chosenBlocked = new Set([3, 7, 11, 18]);
      chosenPath = [0, 5, 10, 15, 16, 17, 12, 13, 14, 19, 24];
      chosenSig = `${[...chosenBlocked].sort((a, b) => a - b).join(",")}|${chosenPath.join("-")}`;
    }

    lastPipeLayoutSig = chosenSig;
    try {
      sessionStorage.setItem(PIPE_LAST_SIG_KEY, chosenSig);
    } catch (_) {}

    const pathSpecByIdx = new Map();
    for (let i = 0; i < chosenPath.length; i++) {
      const idx = chosenPath[i];
      const r = Math.floor(idx / PIPE_GRID_SIZE);
      const c = idx % PIPE_GRID_SIZE;
      const inPort =
        i === 0
          ? 0
          : directionBetween(r, c, Math.floor(chosenPath[i - 1] / PIPE_GRID_SIZE), chosenPath[i - 1] % PIPE_GRID_SIZE);
      const outPort =
        i === chosenPath.length - 1
          ? 2
          : directionBetween(r, c, Math.floor(chosenPath[i + 1] / PIPE_GRID_SIZE), chosenPath[i + 1] % PIPE_GRID_SIZE);

      pathSpecByIdx.set(idx, pipeSpecForPorts(inPort, outPort));
    }

    const decoyTypes = ["corner", "straight", "corner", "tee"];
    const cells = [];

    for (let idx = 0; idx < total; idx++) {
      const row = Math.floor(idx / PIPE_GRID_SIZE);
      const col = idx % PIPE_GRID_SIZE;

      if (chosenBlocked.has(idx)) {
        cells.push({ row, col, type: "blocked", rot: 0, solutionRot: 0 });
      } else if (pathSpecByIdx.has(idx)) {
        const spec = pathSpecByIdx.get(idx);
        cells.push({ row, col, type: spec.type, rot: spec.solutionRot, solutionRot: spec.solutionRot });
      } else {
        const dType = decoyTypes[Math.floor(finalRand() * decoyTypes.length)];
        const dRot = Math.floor(finalRand() * 4);
        cells.push({ row, col, type: dType, rot: dRot, solutionRot: dRot });
      }
    }

    const verifySolved = evaluatePipeNetwork(cells);
    if (!verifySolved.solved) {
      throw new Error("Pipe puzzle solution verification failed");
    }

    cells.forEach((cell, idx) => {
      if (cell.type === "blocked") return;

      if (idx === 0) {
        const nonTopRots = [0, 1, 2, 3].filter((r) => !getRotatedPorts(cell.type, r).includes(0));
        cell.rot = nonTopRots[Math.floor(finalRand() * nonTopRots.length)];
      } else if (idx === endIdx) {
        const nonBottomRots = [0, 1, 2, 3].filter((r) => !getRotatedPorts(cell.type, r).includes(2));
        cell.rot = nonBottomRots[Math.floor(finalRand() * nonBottomRots.length)];
      } else if (pathSpecByIdx.has(idx)) {
        if (cell.type === "straight") {
          cell.rot = finalRand() < 0.84 ? (cell.solutionRot + 1) % 4 : cell.solutionRot;
        } else {
          const offsets = [1, 2, 3];
          cell.rot = (cell.solutionRot + offsets[Math.floor(finalRand() * offsets.length)]) % 4;
        }
      } else {
        cell.rot = Math.floor(finalRand() * 4);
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
    const liveSeed = `${ctx.seed || "pipe"}:${Date.now()}:${Math.random().toString(36).slice(2)}:${++pipeSessionNonce}`;
    const cells = createPipeGridInitial(liveSeed);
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
          summary: `${moves} hamlede 5×5 şifreli ağ hattı kuruldu.`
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
  //  2. OFİS GÜVENLİK DENETİMİ (1600×1100 PAN & ZOOM + 6 KAMUFLE AÇIK + 14 TUZAK)
  // ==========================================================================
  const OFFICE_SCENE_W = 1600;
  const OFFICE_SCENE_H = 1100;

  // 6 Daha Küçük & Doğal Kamufle Edilmiş ISO 27001 Güvenlik Açığı
  const OFFICE_HAZARDS = [
    { id: "sticky-note", code: "A.9.3.1", label: "Parola Post-it", x: 344, y: 204, w: 38, h: 30 },
    { id: "intern-nda", code: "A.13.2.4", label: "İmzasız NDA", x: 718, y: 224, w: 88, h: 44 },
    { id: "usb-drive", code: "A.13.2.1", label: "Şifresiz USB", x: 1164, y: 298, w: 52, h: 28 },
    { id: "unlocked-pc", code: "A.9.4.2", label: "Kilitsiz Ekran", x: 174, y: 742, w: 116, h: 74 },
    { id: "salary-sheet", code: "A.9.4.1", label: "İK Maaş Dosyası", x: 1044, y: 782, w: 106, h: 74 },
    { id: "whatsapp-web", code: "A.13.2.3", label: "WhatsApp Web", x: 1362, y: 758, w: 106, h: 74 }
  ];

  // 14 Tıklanabilir GÜVENLİ Nesne (Yakınlaştırıp İnceleme Gerektiren Tuzaklar)
  const OFFICE_DECOYS = [
    { id: "decoy-lamp", label: "Masa Lambası", x: 54, y: 162, w: 68, h: 116 },
    { id: "decoy-locked-mon1", label: "Kilitli Monitör", x: 146, y: 156, w: 124, h: 82 },
    { id: "decoy-mug", label: "Kahve Kupası", x: 422, y: 274, w: 48, h: 46 },
    { id: "decoy-clock", label: "Duvar Saati", x: 538, y: 44, w: 68, h: 68 },
    { id: "decoy-cert", label: "ISO Sertifikası", x: 642, y: 38, w: 118, h: 68 },
    { id: "decoy-coffee-machine", label: "Kahve Makinesi", x: 846, y: 184, w: 86, h: 106 },
    { id: "decoy-binders", label: "Kilitli Klasör Rafı", x: 966, y: 150, w: 94, h: 124 },
    { id: "decoy-shredder", label: "Evrak İmha", x: 1438, y: 214, w: 86, h: 112 },
    { id: "decoy-locked-mon2", label: "Kilitli İş İstasyonu", x: 174, y: 472, w: 124, h: 80 },
    { id: "decoy-bottle", label: "Su Matarası", x: 348, y: 774, w: 46, h: 82 },
    { id: "decoy-stapler", label: "Zımba", x: 422, y: 820, w: 60, h: 38 },
    { id: "decoy-plant", label: "Saksı Bitkisi", x: 56, y: 924, w: 84, h: 118 },
    { id: "decoy-visitor-kiosk", label: "Güvenli Ziyaretçi Tableti", x: 618, y: 794, w: 104, h: 78 },
    { id: "decoy-conf-tablet", label: "Şifreli Toplantı Tableti", x: 1206, y: 796, w: 104, h: 78 }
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

    // ---- 1600×1100 GENİŞ ÇOK MASALI MİMARİ OFİS SVG SAHNESİ (ZERO EMOJI) ----
    const svg = svgEl("svg", {
      viewBox: `0 0 ${OFFICE_SCENE_W} ${OFFICE_SCENE_H}`,
      width: String(OFFICE_SCENE_W),
      height: String(OFFICE_SCENE_H),
      class: "office-scene-svg",
      role: "img",
      "aria-label": "6 kamufle güvenlik açığı ve 14 güvenli nesne içeren 1600x1100 ofis odası"
    });

    // Zemin & Mimari Karo Izgarası
    svg.appendChild(svgEl("rect", { x: "0", y: "0", width: "1600", height: "1100", fill: "#E5E9F0" }));
    for (let gx = 100; gx < 1600; gx += 100) {
      svg.appendChild(svgEl("line", { x1: String(gx), y1: "0", x2: String(gx), y2: "1100", stroke: "#DBE0EA", "stroke-width": "1" }));
    }
    for (let gy = 100; gy < 1100; gy += 100) {
      svg.appendChild(svgEl("line", { x1: "0", y1: String(gy), x2: "1600", y2: String(gy), stroke: "#DBE0EA", "stroke-width": "1" }));
    }

    // Arka Duvar & Geniş Ofis Pencereleri
    svg.appendChild(svgEl("rect", { x: "0", y: "0", width: "1600", height: "138", fill: "#F4F6FA" }));
    svg.appendChild(svgEl("line", { x1: "0", y1: "138", x2: "1600", y2: "138", stroke: "#CBD5E1", "stroke-width": "3" }));
    svg.appendChild(svgEl("rect", { x: "42", y: "18", width: "440", height: "96", rx: "6", fill: "#E0F2FE", stroke: "#94A3B8", "stroke-width": "3" }));
    [152, 262, 372].forEach((wx) => {
      svg.appendChild(svgEl("line", { x1: String(wx), y1: "18", x2: String(wx), y2: "114", stroke: "#94A3B8", "stroke-width": "2.2" }));
    });
    // Sağ arka duvar cam pano / beyaz tahta
    svg.appendChild(svgEl("rect", { x: "1140", y: "22", width: "390", height: "92", rx: "6", fill: "#FFFFFF", stroke: "#94A3B8", "stroke-width": "2.5" }));
    svg.appendChild(svgEl("line", { x1: "1168", y1: "48", x2: "1310", y2: "48", stroke: "#94A3B8", "stroke-width": "3" }));
    svg.appendChild(svgEl("line", { x1: "1168", y1: "66", x2: "1268", y2: "66", stroke: "#CBD5E1", "stroke-width": "2.5" }));
    svg.appendChild(svgEl("line", { x1: "1168", y1: "84", x2: "1348", y2: "84", stroke: "#CBD5E1", "stroke-width": "2.5" }));

    // BÖLGE 1 (SOL ÜST): KIDEMLİ GELİŞTİRİCİ ÇİFT MONİTÖR MASASI
    svg.appendChild(svgEl("rect", { x: "38", y: "148", width: "456", height: "212", rx: "12", fill: "#DDD0BC", stroke: "#C2B196", "stroke-width": "2.5" }));
    svg.appendChild(svgEl("rect", { x: "152", y: "268", width: "226", height: "68", rx: "8", fill: "#334155" }));
    svg.appendChild(svgEl("rect", { x: "182", y: "282", width: "132", height: "34", rx: "5", fill: "#E2E8F0", stroke: "#94A3B8", "stroke-width": "1.5" }));
    svg.appendChild(svgEl("rect", { x: "328", y: "286", width: "18", height: "26", rx: "8", fill: "#E2E8F0", stroke: "#94A3B8", "stroke-width": "1.5" }));
    // Sağ geliştirici monitörü (arka plan donanım — ekran kilitli, sağ alt köşesinde kamufle sarı Post-it var)
    svg.appendChild(svgEl("rect", { x: "282", y: "156", width: "114", height: "82", rx: "7", fill: "#0F172A", stroke: "#334155", "stroke-width": "2.2" }));
    svg.appendChild(svgEl("rect", { x: "288", y: "162", width: "102", height: "70", rx: "4", fill: "#1E293B" }));
    svg.appendChild(svgEl("rect", { x: "328", y: "238", width: "22", height: "12", fill: "#64748B" }));
    svg.appendChild(svgEl("rect", { x: "312", y: "248", width: "54", height: "5", rx: "2.5", fill: "#475569" }));
    svg.appendChild(svgEl("rect", { x: "325", y: "184", width: "12", height: "10", rx: "2", fill: "#38BDF8" }));
    svg.appendChild(svgEl("path", { d: "M 328 184 V 180 A 3 3 0 0 1 334 180 V 184", fill: "none", stroke: "#38BDF8", "stroke-width": "2" }));

    // BÖLGE 2 (ÜST ORTA): ARŞİV RAF SİSTEMİ & KAHVE TEZGAHI
    svg.appendChild(svgEl("rect", { x: "556", y: "144", width: "522", height: "168", rx: "10", fill: "#F1F5F9", stroke: "#CBD5E1", "stroke-width": "2.5" }));
    // Sol evrak rafı (İmzasız NDA bu rafın alt gözünde dosyalar arasında durur)
    svg.appendChild(svgEl("rect", { x: "574", y: "152", width: "248", height: "146", rx: "6", fill: "#F8FAFC", stroke: "#94A3B8", "stroke-width": "2" }));
    svg.appendChild(svgEl("line", { x1: "574", y1: "212", x2: "822", y2: "212", stroke: "#CBD5E1", "stroke-width": "2.5" }));
    svg.appendChild(svgEl("rect", { x: "588", y: "164", width: "68", height: "42", rx: "4", fill: "#E2E8F0", stroke: "#94A3B8", "stroke-width": "1.2" }));
    svg.appendChild(svgEl("rect", { x: "666", y: "168", width: "58", height: "38", rx: "4", fill: "#DBEAFE", stroke: "#93C5FD", "stroke-width": "1.2" }));
    svg.appendChild(svgEl("rect", { x: "736", y: "164", width: "70", height: "42", rx: "4", fill: "#E2E8F0", stroke: "#94A3B8", "stroke-width": "1.2" }));
    svg.appendChild(svgEl("rect", { x: "588", y: "226", width: "114", height: "46", rx: "4", fill: "#F1F5F9", stroke: "#CBD5E1", "stroke-width": "1.4" }));
    svg.appendChild(svgEl("text", { x: "645", y: "252", "text-anchor": "middle", fill: "#64748B", "font-size": "8.5", "font-weight": "700" }, "Onaylı Arşiv"));

    // BÖLGE 3 (SAĞ ÜST): YAZICI & POSTA İSTASYONU
    svg.appendChild(svgEl("rect", { x: "1134", y: "154", width: "422", height: "194", rx: "10", fill: "#DDD0BC", stroke: "#C2B196", "stroke-width": "2.5" }));
    // Kurumsal Ağ Yazıcısı (arka plan donanım)
    svg.appendChild(svgEl("rect", { x: "1188", y: "162", width: "196", height: "116", rx: "10", fill: "#FFFFFF", stroke: "#64748B", "stroke-width": "2.4" }));
    svg.appendChild(svgEl("rect", { x: "1214", y: "148", width: "144", height: "20", rx: "3", fill: "#F1F5F9", stroke: "#94A3B8", "stroke-width": "1.5" }));
    svg.appendChild(svgEl("rect", { x: "1216", y: "234", width: "140", height: "32", rx: "4", fill: "#E2E8F0" }));
    svg.appendChild(svgEl("circle", { cx: "1360", cy: "186", r: "5", fill: "#10B981" }));
    svg.appendChild(svgEl("rect", { x: "1214", y: "180", width: "74", height: "14", rx: "3", fill: "#1E293B" }));
    svg.appendChild(svgEl("text", { x: "1286", y: "218", "text-anchor": "middle", fill: "#64748B", "font-size": "9.5", "font-weight": "700" }, "Ağ Yazıcısı"));
    // Yazıcı kağıt destesi (USB yanında dekor)
    svg.appendChild(svgEl("rect", { x: "1248", y: "292", width: "116", height: "38", rx: "4", fill: "#F8FAFC", stroke: "#CBD5E1", "stroke-width": "1.5" }));

    // BÖLGE 4 (ORTA SOL): ARA ÇALIŞMA MASASI (Kilitli İş İstasyonu + Boş Masa)
    svg.appendChild(svgEl("rect", { x: "38", y: "436", width: "456", height: "192", rx: "12", fill: "#DDD0BC", stroke: "#C2B196", "stroke-width": "2.5" }));
    svg.appendChild(svgEl("rect", { x: "182", y: "568", width: "112", height: "28", rx: "4", fill: "#F8FAFC", stroke: "#94A3B8", "stroke-width": "1.5" }));
    svg.appendChild(svgEl("rect", { x: "338", y: "476", width: "112", height: "78", rx: "6", fill: "#F8FAFC", stroke: "#CBD5E1", "stroke-width": "1.5" }));
    svg.appendChild(svgEl("line", { x1: "354", y1: "496", x2: "430", y2: "496", stroke: "#CBD5E1", "stroke-width": "3" }));
    svg.appendChild(svgEl("line", { x1: "354", y1: "512", x2: "414", y2: "512", stroke: "#E2E8F0", "stroke-width": "3" }));
    svg.appendChild(svgEl("line", { x1: "354", y1: "528", x2: "422", y2: "528", stroke: "#E2E8F0", "stroke-width": "3" }));

    // BÖLGE 5 (ALT SOL): YAN ÇALIŞAN MASASI (Kilitsiz Ekran + Boş Sandalye)
    svg.appendChild(svgEl("rect", { x: "38", y: "702", width: "472", height: "212", rx: "12", fill: "#DDD0BC", stroke: "#C2B196", "stroke-width": "2.5" }));
    svg.appendChild(svgEl("rect", { x: "196", y: "932", width: "92", height: "62", rx: "16", fill: "#475569", stroke: "#334155", "stroke-width": "2.4" }));
    svg.appendChild(svgEl("rect", { x: "204", y: "980", width: "76", height: "16", rx: "7", fill: "#334155" }));
    svg.appendChild(svgEl("rect", { x: "178", y: "836", width: "112", height: "28", rx: "4", fill: "#F8FAFC", stroke: "#94A3B8", "stroke-width": "1.5" }));

    // BÖLGE 6 (ALT ORTA): DANIŞMA / RESEPSİYON MASASI
    svg.appendChild(svgEl("rect", { x: "558", y: "728", width: "268", height: "220", rx: "14", fill: "#E2E8F0", stroke: "#CBD5E1", "stroke-width": "2" }));
    svg.appendChild(svgEl("rect", { x: "584", y: "758", width: "216", height: "152", rx: "12", fill: "#D5C5AE", stroke: "#B8A58A", "stroke-width": "2.5" }));
    svg.appendChild(svgEl("text", { x: "692", y: "782", "text-anchor": "middle", fill: "#64748B", "font-size": "9.5", "font-weight": "700" }, "ZİYARETÇİ KAYIT"));

    // BÖLGE 7 (SAĞ ALT): GENİŞ YÖNETİM TOPLANTI ODASI (CAM BÖLMELİ)
    svg.appendChild(svgEl("rect", { x: "884", y: "438", width: "676", height: "618", rx: "18", fill: "#EEF2F7", stroke: "#CBD5E1", "stroke-width": "2.2", "stroke-dasharray": "12 7" }));
    // Üst & Alt Toplantı Sandalyeleri
    [986, 1146, 1306, 1442].forEach((cx) => {
      svg.appendChild(svgEl("rect", { x: String(cx), y: "588", width: "68", height: "32", rx: "9", fill: "#64748B" }));
      svg.appendChild(svgEl("rect", { x: String(cx), y: "942", width: "68", height: "32", rx: "9", fill: "#64748B" }));
    });
    // Büyük Konferans Masası
    svg.appendChild(svgEl("rect", { x: "934", y: "628", width: "596", height: "306", rx: "24", fill: "#D8C8B0", stroke: "#BAA587", "stroke-width": "3" }));
    svg.appendChild(svgEl("rect", { x: "962", y: "656", width: "540", height: "250", rx: "16", fill: "#E4D7C3" }));
    // Toplantı masası nötr boş defterler (görsel çeşitlilik)
    svg.appendChild(svgEl("rect", { x: "1008", y: "676", width: "74", height: "54", rx: "4", fill: "#F8FAFC", stroke: "#CBD5E1", "stroke-width": "1.4" }));
    svg.appendChild(svgEl("rect", { x: "1186", y: "676", width: "92", height: "52", rx: "4", fill: "#F1F5F9", stroke: "#CBD5E1", "stroke-width": "1.4" }));
    svg.appendChild(svgEl("line", { x1: "1198", y1: "694", x2: "1264", y2: "694", stroke: "#CBD5E1", "stroke-width": "2" }));
    svg.appendChild(svgEl("line", { x1: "1198", y1: "708", x2: "1250", y2: "708", stroke: "#CBD5E1", "stroke-width": "2" }));
    // Toplantı odası duvar ekranı
    svg.appendChild(svgEl("rect", { x: "1096", y: "462", width: "268", height: "94", rx: "8", fill: "#1E293B", stroke: "#475569", "stroke-width": "3" }));
    svg.appendChild(svgEl("text", { x: "1230", y: "514", "text-anchor": "middle", fill: "#94A3B8", "font-size": "11", "font-weight": "700" }, "ISO 27001 DENETİM TOPLANTISI"));

    // =========================================================================
    //  14 TIKLANABİLİR GÜVENLİ NESNE (SAFE DECOYS — Doğal Ofis Eşyaları)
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
      g.appendChild(svgEl("rect", { x: "54", y: "162", width: "68", height: "116", fill: "transparent" }));
      g.appendChild(svgEl("ellipse", { cx: "88", cy: "266", rx: "22", ry: "9", fill: "#475569" }));
      g.appendChild(svgEl("path", { d: "M 88 262 L 72 212 L 104 182", fill: "none", stroke: "#64748B", "stroke-width": "5.5", "stroke-linecap": "round" }));
      g.appendChild(svgEl("polygon", { points: "90,168 120,186 104,202 82,184", fill: "#334155" }));
      registerDecoy(OFFICE_DECOYS[0], g);
    }

    // 2. Kilitli Monitör (Sol Geliştirici Monitörü — Güvenli Decoy)
    {
      const g = svgEl("g");
      g.appendChild(svgEl("rect", { x: "146", y: "156", width: "124", height: "82", rx: "7", fill: "#0F172A", stroke: "#334155", "stroke-width": "2.2" }));
      g.appendChild(svgEl("rect", { x: "152", y: "162", width: "112", height: "70", rx: "4", fill: "#1E293B" }));
      g.appendChild(svgEl("rect", { x: "201", y: "182", width: "14", height: "11", rx: "2", fill: "#10B981" }));
      g.appendChild(svgEl("path", { d: "M 204 182 V 178 A 4 4 0 0 1 212 178 V 182", fill: "none", stroke: "#10B981", "stroke-width": "2" }));
      g.appendChild(svgEl("text", { x: "208", y: "212", "text-anchor": "middle", fill: "#94A3B8", "font-size": "8.5", "font-weight": "700" }, "Kilitli Ekran"));
      registerDecoy(OFFICE_DECOYS[1], g);
    }

    // 3. Kahve Kupası
    {
      const g = svgEl("g");
      g.appendChild(svgEl("rect", { x: "422", y: "274", width: "48", height: "46", fill: "transparent" }));
      g.appendChild(svgEl("circle", { cx: "444", cy: "297", r: "18", fill: "#FFFFFF", stroke: "#94A3B8", "stroke-width": "2.2" }));
      g.appendChild(svgEl("circle", { cx: "444", cy: "297", r: "11", fill: "#78350F" }));
      g.appendChild(svgEl("path", { d: "M 462 291 Q 470 297 462 303", fill: "none", stroke: "#94A3B8", "stroke-width": "3.5", "stroke-linecap": "round" }));
      registerDecoy(OFFICE_DECOYS[2], g);
    }

    // 4. Duvar Saati
    {
      const g = svgEl("g");
      g.appendChild(svgEl("circle", { cx: "572", cy: "78", r: "32", fill: "#FFFFFF", stroke: "#475569", "stroke-width": "3.5" }));
      g.appendChild(svgEl("line", { x1: "572", y1: "78", x2: "572", y2: "58", stroke: "#0F172A", "stroke-width": "2.8", "stroke-linecap": "round" }));
      g.appendChild(svgEl("line", { x1: "572", y1: "78", x2: "588", y2: "78", stroke: "#06B6D4", "stroke-width": "2.4", "stroke-linecap": "round" }));
      g.appendChild(svgEl("circle", { cx: "572", cy: "78", r: "3", fill: "#0F172A" }));
      registerDecoy(OFFICE_DECOYS[3], g);
    }

    // 5. Çerçeveli ISO 27001 Sertifikası
    {
      const g = svgEl("g");
      g.appendChild(svgEl("rect", { x: "642", y: "38", width: "118", height: "68", rx: "5", fill: "#FFFFFF", stroke: "#334155", "stroke-width": "3.5" }));
      g.appendChild(svgEl("rect", { x: "650", y: "46", width: "102", height: "52", fill: "#F8FAFC", stroke: "#CBD5E1", "stroke-width": "1" }));
      g.appendChild(svgEl("text", { x: "701", y: "67", "text-anchor": "middle", fill: "#0F172A", "font-size": "9.5", "font-weight": "800" }, "ISO/IEC 27001"));
      g.appendChild(svgEl("text", { x: "701", y: "83", "text-anchor": "middle", fill: "#64748B", "font-size": "8", "font-weight": "600" }, "SERTİFİKA"));
      g.appendChild(svgEl("circle", { cx: "739", cy: "86", r: "6.5", fill: "#F59E0B" }));
      registerDecoy(OFFICE_DECOYS[4], g);
    }

    // 6. Kahve Makinesi
    {
      const g = svgEl("g");
      g.appendChild(svgEl("rect", { x: "846", y: "184", width: "86", height: "106", rx: "8", fill: "#334155", stroke: "#1E293B", "stroke-width": "2.2" }));
      g.appendChild(svgEl("rect", { x: "856", y: "194", width: "66", height: "24", rx: "4", fill: "#1E293B" }));
      g.appendChild(svgEl("circle", { cx: "872", cy: "206", r: "4", fill: "#10B981" }));
      g.appendChild(svgEl("circle", { cx: "888", cy: "206", r: "4", fill: "#38BDF8" }));
      g.appendChild(svgEl("rect", { x: "862", y: "228", width: "54", height: "46", rx: "4", fill: "#0F172A" }));
      g.appendChild(svgEl("rect", { x: "878", y: "252", width: "22", height: "18", rx: "3", fill: "#F8FAFC" }));
      registerDecoy(OFFICE_DECOYS[5], g);
    }

    // 7. Kilitli Klasör Rafı
    {
      const g = svgEl("g");
      g.appendChild(svgEl("rect", { x: "966", y: "150", width: "94", height: "124", rx: "4", fill: "#F1F5F9", stroke: "#CBD5E1", "stroke-width": "1.5" }));
      const bookColors = ["#334155", "#0284C7", "#475569", "#0F766E"];
      bookColors.forEach((col, i) => {
        g.appendChild(svgEl("rect", { x: String(974 + i * 20), y: "160", width: "16", height: "44", rx: "2", fill: col }));
        g.appendChild(svgEl("rect", { x: String(974 + i * 20), y: "218", width: "16", height: "46", rx: "2", fill: col }));
      });
      registerDecoy(OFFICE_DECOYS[6], g);
    }

    // 8. Evrak İmha Makinesi
    {
      const g = svgEl("g");
      g.appendChild(svgEl("rect", { x: "1438", y: "214", width: "86", height: "112", rx: "8", fill: "#334155", stroke: "#1E293B", "stroke-width": "2.4" }));
      g.appendChild(svgEl("rect", { x: "1448", y: "224", width: "66", height: "11", rx: "3", fill: "#0F172A" }));
      g.appendChild(svgEl("rect", { x: "1452", y: "250", width: "58", height: "54", rx: "4", fill: "#475569" }));
      g.appendChild(svgEl("circle", { cx: "1508", cy: "242", r: "3.5", fill: "#10B981" }));
      g.appendChild(svgEl("text", { x: "1481", y: "281", "text-anchor": "middle", fill: "#CBD5E1", "font-size": "9", "font-weight": "700" }, "İMHA"));
      registerDecoy(OFFICE_DECOYS[7], g);
    }

    // 9. Kilitli İş İstasyonu (Orta Sol Masa — Güvenli Decoy)
    {
      const g = svgEl("g");
      g.appendChild(svgEl("rect", { x: "174", y: "472", width: "124", height: "80", rx: "7", fill: "#0F172A", stroke: "#334155", "stroke-width": "2.2" }));
      g.appendChild(svgEl("rect", { x: "180", y: "478", width: "112", height: "68", rx: "4", fill: "#1E293B" }));
      g.appendChild(svgEl("rect", { x: "229", y: "498", width: "14", height: "11", rx: "2", fill: "#10B981" }));
      g.appendChild(svgEl("path", { d: "M 232 498 V 494 A 4 4 0 0 1 240 494 V 498", fill: "none", stroke: "#10B981", "stroke-width": "2" }));
      g.appendChild(svgEl("text", { x: "236", y: "528", "text-anchor": "middle", fill: "#94A3B8", "font-size": "8.5", "font-weight": "700" }, "Oturum Kilitli"));
      registerDecoy(OFFICE_DECOYS[8], g);
    }

    // 10. Su Matarası
    {
      const g = svgEl("g");
      g.appendChild(svgEl("rect", { x: "348", y: "774", width: "46", height: "82", fill: "transparent" }));
      g.appendChild(svgEl("rect", { x: "362", y: "778", width: "18", height: "11", rx: "3", fill: "#334155" }));
      g.appendChild(svgEl("rect", { x: "354", y: "789", width: "34", height: "64", rx: "10", fill: "#0284C7", stroke: "#0369A1", "stroke-width": "2" }));
      g.appendChild(svgEl("rect", { x: "360", y: "802", width: "6", height: "34", rx: "3", fill: "#7DD3FC", opacity: "0.55" }));
      registerDecoy(OFFICE_DECOYS[9], g);
    }

    // 11. Zımba
    {
      const g = svgEl("g");
      g.appendChild(svgEl("rect", { x: "422", y: "820", width: "60", height: "38", fill: "transparent" }));
      g.appendChild(svgEl("rect", { x: "426", y: "838", width: "52", height: "12", rx: "4", fill: "#475569" }));
      g.appendChild(svgEl("path", { d: "M 428 838 L 434 824 L 474 828 L 476 838 Z", fill: "#1E293B" }));
      registerDecoy(OFFICE_DECOYS[10], g);
    }

    // 12. Saksı Bitkisi
    {
      const g = svgEl("g");
      g.appendChild(svgEl("rect", { x: "56", y: "924", width: "84", height: "118", fill: "transparent" }));
      g.appendChild(svgEl("path", { d: "M 74 992 L 122 992 L 116 1038 L 80 1038 Z", fill: "#64748B", stroke: "#475569", "stroke-width": "2" }));
      g.appendChild(svgEl("path", { d: "M 98 992 C 74 972 64 940 90 932 C 102 946 102 970 98 992 Z", fill: "#15803D" }));
      g.appendChild(svgEl("path", { d: "M 98 992 C 122 972 132 948 110 938 C 98 952 98 972 98 992 Z", fill: "#16A34A" }));
      g.appendChild(svgEl("path", { d: "M 98 992 C 78 982 62 972 66 958 C 80 960 92 974 98 992 Z", fill: "#22C55E" }));
      registerDecoy(OFFICE_DECOYS[11], g);
    }

    // 13. Güvenli Ziyaretçi Kayıt Tableti (Resepsiyon)
    {
      const g = svgEl("g");
      g.appendChild(svgEl("rect", { x: "618", y: "794", width: "104", height: "78", rx: "9", fill: "#0F172A", stroke: "#475569", "stroke-width": "2.2" }));
      g.appendChild(svgEl("rect", { x: "625", y: "801", width: "90", height: "64", rx: "5", fill: "#1E293B" }));
      g.appendChild(svgEl("rect", { x: "663", y: "817", width: "14", height: "10", rx: "2", fill: "#10B981" }));
      g.appendChild(svgEl("path", { d: "M 666 817 V 813 A 4 4 0 0 1 674 813 V 817", fill: "none", stroke: "#10B981", "stroke-width": "2" }));
      g.appendChild(svgEl("text", { x: "670", y: "848", "text-anchor": "middle", fill: "#94A3B8", "font-size": "8", "font-weight": "700" }, "KVKK Onaylı"));
      registerDecoy(OFFICE_DECOYS[12], g);
    }

    // 14. Şifreli Toplantı Tableti (Konferans Masası Ortası)
    {
      const g = svgEl("g");
      g.appendChild(svgEl("rect", { x: "1206", y: "796", width: "104", height: "78", rx: "9", fill: "#0F172A", stroke: "#475569", "stroke-width": "2.2" }));
      g.appendChild(svgEl("rect", { x: "1213", y: "803", width: "90", height: "64", rx: "5", fill: "#1E293B" }));
      g.appendChild(svgEl("rect", { x: "1251", y: "820", width: "14", height: "10", rx: "2", fill: "#10B981" }));
      g.appendChild(svgEl("path", { d: "M 1254 820 V 816 A 4 4 0 0 1 1262 816 V 820", fill: "none", stroke: "#10B981", "stroke-width": "2" }));
      g.appendChild(svgEl("text", { x: "1258", y: "851", "text-anchor": "middle", fill: "#94A3B8", "font-size": "8", "font-weight": "700" }, "Şifreli • Kilitli"));
      registerDecoy(OFFICE_DECOYS[13], g);
    }

    // =========================================================================
    //  6 KÜÇÜK & KAMUFLE GÜVENLİK AÇIĞI (Yakınlaştırmayı Gerektiren Boyutlar)
    // =========================================================================

    // AÇIK 1: Sağ monitör köşesine sıkıştırılmış minik sarı Post-it (A.9.3.1)
    const hsNote = svgEl("g", { class: "office-hotspot", "data-hazard": "sticky-note", tabindex: "0", role: "button", "aria-label": "Monitör kenarındaki yapışkan not" });
    const noteBg = svgEl("path", { d: "M 344 204 H 382 V 226 L 374 234 H 344 Z", fill: "#FDE68A", stroke: "#B45309", "stroke-width": "1" });
    const noteFold = svgEl("path", { d: "M 374 234 V 226 H 382 Z", fill: "#D97706" });
    const noteT1 = svgEl("text", { x: "363", y: "215", "text-anchor": "middle", fill: "#78350F", "font-size": "6.5", "font-weight": "700" }, "Şifre:");
    const noteT2 = svgEl("text", { x: "363", y: "225", "text-anchor": "middle", fill: "#1E293B", "font-size": "7.2", "font-weight": "800" }, "Adm26!");
    hsNote.appendChild(noteBg);
    hsNote.appendChild(noteFold);
    hsNote.appendChild(noteT1);
    hsNote.appendChild(noteT2);
    svg.appendChild(hsNote);

    // AÇIK 2: Evrak rafında diğer dosyalar arasında gizli İmzasız NDA (A.13.2.4)
    const hsNda = svgEl("g", { class: "office-hotspot", "data-hazard": "intern-nda", tabindex: "0", role: "button", "aria-label": "Raftaki stajyer NDA sözleşmesi" });
    const ndaBg = svgEl("rect", { x: "718", y: "224", width: "88", height: "44", rx: "3", fill: "#FFFFFF", stroke: "#CBD5E1", "stroke-width": "1.2" });
    const ndaBar = svgEl("rect", { x: "718", y: "224", width: "88", height: "13", rx: "2", fill: "#E2E8F0" });
    const ndaTitle = svgEl("text", { x: "762", y: "233", "text-anchor": "middle", fill: "#334155", "font-size": "7", "font-weight": "700" }, "Stajyer NDA");
    const ndaLine = svgEl("line", { x1: "726", y1: "245", x2: "798", y2: "245", stroke: "#CBD5E1", "stroke-width": "1.5" });
    const ndaSign = svgEl("text", { x: "762", y: "260", "text-anchor": "middle", fill: "#9F1239", "font-size": "7.5", "font-weight": "700" }, "İmza: (Boş)");
    hsNda.appendChild(ndaBg);
    hsNda.appendChild(ndaBar);
    hsNda.appendChild(ndaTitle);
    hsNda.appendChild(ndaLine);
    hsNda.appendChild(ndaSign);
    svg.appendChild(hsNda);

    // AÇIK 3: Yazıcı kenarında bırakılmış minik şifresiz USB bellek (A.13.2.1)
    const hsUsb = svgEl("g", { class: "office-hotspot", "data-hazard": "usb-drive", tabindex: "0", role: "button", "aria-label": "Yazıcı yanındaki USB bellek" });
    const usbHit = svgEl("rect", { x: "1164", y: "298", width: "52", height: "28", fill: "transparent" });
    const usbMetal = svgEl("rect", { x: "1168", y: "306", width: "11", height: "12", rx: "1.5", fill: "#CBD5E1", stroke: "#64748B", "stroke-width": "1" });
    const usbBody = svgEl("rect", { x: "1179", y: "303", width: "33", height: "18", rx: "4", fill: "#64748B", stroke: "#334155", "stroke-width": "1.2" });
    const usbLabel = svgEl("text", { x: "1195", y: "314", "text-anchor": "middle", fill: "#F8FAFC", "font-size": "6.5", "font-weight": "700" }, "Bütçe");
    hsUsb.appendChild(usbHit);
    hsUsb.appendChild(usbMetal);
    hsUsb.appendChild(usbBody);
    hsUsb.appendChild(usbLabel);
    svg.appendChild(hsUsb);

    // AÇIK 4: Yan masadaki kilitli monitörlerle aynı boyutta ama kilitsiz açık monitör (A.9.4.2)
    const hsPc = svgEl("g", { class: "office-hotspot", "data-hazard": "unlocked-pc", tabindex: "0", role: "button", "aria-label": "Yan masadaki açık monitör" });
    const pcFrame = svgEl("rect", { x: "174", y: "742", width: "116", height: "74", rx: "7", fill: "#0F172A", stroke: "#334155", "stroke-width": "2.2" });
    const pcScreen = svgEl("rect", { x: "180", y: "748", width: "104", height: "62", rx: "3.5", fill: "#F8FAFC" });
    const pcTop = svgEl("rect", { x: "180", y: "748", width: "104", height: "14", rx: "3", fill: "#334155" });
    const pcLockB = svgEl("rect", { x: "186", y: "753", width: "6", height: "5", rx: "1", fill: "#F43F5E" });
    const pcLockA = svgEl("path", { d: "M 187.5 753 V 751 A 2 2 0 0 1 191.5 750.5", fill: "none", stroke: "#F43F5E", "stroke-width": "1.2" });
    const pcTitle = svgEl("text", { x: "236", y: "758", "text-anchor": "middle", fill: "#F8FAFC", "font-size": "6.8", "font-weight": "700" }, "Admin Panel");
    svg.appendChild(svgEl("rect", { x: "222", y: "816", width: "20", height: "10", fill: "#64748B" }));
    const pcRow1 = svgEl("rect", { x: "188", y: "769", width: "60", height: "6", rx: "2", fill: "#CBD5E1" });
    const pcRow2 = svgEl("rect", { x: "188", y: "780", width: "84", height: "6", rx: "2", fill: "#E2E8F0" });
    const pcSub = svgEl("text", { x: "232", y: "802", "text-anchor": "middle", fill: "#64748B", "font-size": "7", "font-weight": "700" }, "Oturum Kilitsiz");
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

    // AÇIK 5: Konferans masasında nötr bej İK Maaş Dosyası (A.9.4.1)
    const hsSheet = svgEl("g", { class: "office-hotspot", "data-hazard": "salary-sheet", tabindex: "0", role: "button", "aria-label": "Toplantı masasında açık İK dosyası" });
    const sheetTab = svgEl("path", { d: "M 1044 790 L 1044 783 Q 1044 780 1049 780 L 1086 780 Q 1091 780 1094 784 L 1097 790 Z", fill: "#B8A58A" });
    const sheetBg = svgEl("rect", { x: "1044", y: "788", width: "106", height: "68", rx: "5", fill: "#EFE6D8", stroke: "#B8A58A", "stroke-width": "1.4" });
    const sheetPaper = svgEl("rect", { x: "1050", y: "794", width: "94", height: "56", rx: "3", fill: "#FFFFFF", stroke: "#E2E8F0", "stroke-width": "1" });
    const sheetTitle = svgEl("text", { x: "1097", y: "806", "text-anchor": "middle", fill: "#78350F", "font-size": "7.2", "font-weight": "800" }, "İK Maaş Bordrosu");
    const sLine1 = svgEl("text", { x: "1056", y: "819", fill: "#475569", "font-size": "6.6", "font-weight": "600" }, "Ahmet Y. — 85.000 TL");
    const sLine2 = svgEl("text", { x: "1056", y: "831", fill: "#475569", "font-size": "6.6", "font-weight": "600" }, "Selin K.  — 92.000 TL");
    const sLine3 = svgEl("text", { x: "1056", y: "843", fill: "#475569", "font-size": "6.6", "font-weight": "600" }, "Mert A.  — 78.000 TL");
    hsSheet.appendChild(sheetTab);
    hsSheet.appendChild(sheetBg);
    hsSheet.appendChild(sheetPaper);
    hsSheet.appendChild(sheetTitle);
    hsSheet.appendChild(sLine1);
    hsSheet.appendChild(sLine2);
    hsSheet.appendChild(sLine3);
    svg.appendChild(hsSheet);

    // AÇIK 6: Konferans masasının sağ ucunda küçük dizüstünde WhatsApp Web (A.13.2.3)
    const hsWa = svgEl("g", { class: "office-hotspot", "data-hazard": "whatsapp-web", tabindex: "0", role: "button", "aria-label": "Toplantı masasındaki dizüstü bilgisayar" });
    const waFrame = svgEl("rect", { x: "1362", y: "758", width: "106", height: "68", rx: "6", fill: "#0F172A", stroke: "#334155", "stroke-width": "1.8" });
    const waBase = svgEl("rect", { x: "1356", y: "826", width: "118", height: "6", rx: "3", fill: "#94A3B8" });
    const waBg = svgEl("rect", { x: "1367", y: "763", width: "96", height: "58", rx: "3", fill: "#F8FAFC" });
    const waHead = svgEl("rect", { x: "1367", y: "763", width: "96", height: "14", rx: "2", fill: "#166534" });
    const waTitle = svgEl("text", { x: "1415", y: "773", "text-anchor": "middle", fill: "#FFFFFF", "font-size": "6.8", "font-weight": "700" }, "WhatsApp Web");
    const waBubble = svgEl("rect", { x: "1373", y: "782", width: "84", height: "28", rx: "4", fill: "#DCFCE7", stroke: "#BBF7D0", "stroke-width": "0.8" });
    const waMsg1 = svgEl("text", { x: "1378", y: "793", fill: "#14532D", "font-size": "6.4", "font-weight": "700" }, "Müşteri T.C. 2481...");
    const waMsg2 = svgEl("text", { x: "1378", y: "804", fill: "#166534", "font-size": "6", "font-weight": "600" }, "Kişisel gruptan attım");
    hsWa.appendChild(waFrame);
    hsWa.appendChild(waBase);
    hsWa.appendChild(waBg);
    hsWa.appendChild(waHead);
    hsWa.appendChild(waTitle);
    hsWa.appendChild(waBubble);
    hsWa.appendChild(waMsg1);
    hsWa.appendChild(waMsg2);
    svg.appendChild(hsWa);

    // ---- PAN & ZOOM KONTROL MOTORU (1600×1100 KEŞİF) ----
    const viewState = { scale: 0.55, x: 0, y: 0, minScale: 0.22, maxScale: 2.8 };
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
      viewState.minScale = Math.max(0.2, fitScale);
      viewState.scale = overview ? fitScale : Math.min(0.95, Math.max(fitScale * 1.8, 0.48));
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
        pcLockA.setAttribute("d", "M 187.5 753 V 751 A 2 2 0 0 1 191.5 751 V 753");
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
  // ==========================================================================
  //  3. SUNUCU & YEDEKLEME MİMARİSİ (4 DOĞRU + 4 TUZAK + ŞİFRELİ FİBER KABLO)
  // ==========================================================================
  const SERVER_ITEMS = [
    { id: "main-server", label: "Ana Sunucu", target: "main", isDistractor: false },
    { id: "backup", label: "Yedekleme (Backup)", target: "offsite", isDistractor: false },
    { id: "fire-suppression", label: "Yangın Söndürme", target: "main", isDistractor: false },
    { id: "biometric-lock", label: "Biyometrik Kilit", target: "main", isDistractor: false },
    { id: "personal-usb", label: "Kişisel USB Bellek", target: null, isDistractor: true },
    { id: "open-wifi", label: "Şifresiz Wi-Fi Modem", target: null, isDistractor: true },
    { id: "desk-printer", label: "Masaüstü Yazıcı", target: null, isDistractor: true },
    { id: "guest-network", label: "Açık Misafir Ağı", target: null, isDistractor: true }
  ];

  function buildZoneIllustrationSvg(zoneKey) {
    const svg = svgEl("svg", {
      viewBox: "0 0 180 86",
      class: "zone-illustration-svg",
      "aria-hidden": "true"
    });

    if (zoneKey === "main") {
      // Şeffaf arka planlı modern karanlık-tema uyumlu Ana Sunucu Odası illüstrasyonu
      svg.appendChild(svgEl("ellipse", { cx: "90", cy: "76", rx: "66", ry: "7", fill: "rgba(6, 182, 212, 0.14)" }));
      // Sol Kabin
      svg.appendChild(svgEl("rect", { x: "30", y: "14", width: "44", height: "60", rx: "6", fill: "#1E293B", stroke: "#38BDF8", "stroke-width": "2" }));
      [22, 36, 50].forEach((ry) => {
        svg.appendChild(svgEl("rect", { x: "36", y: String(ry), width: "32", height: "10", rx: "2.5", fill: "#0F172A", stroke: "#334155", "stroke-width": "1" }));
        svg.appendChild(svgEl("circle", { cx: "42", cy: String(ry + 5), r: "2", fill: "#10B981" }));
        svg.appendChild(svgEl("circle", { cx: "48", cy: String(ry + 5), r: "2", fill: "#38BDF8" }));
        svg.appendChild(svgEl("rect", { x: "54", y: String(ry + 3.5), width: "10", height: "3", rx: "1.5", fill: "#475569" }));
      });
      // Orta Ana Kabin
      svg.appendChild(svgEl("rect", { x: "80", y: "8", width: "48", height: "66", rx: "6", fill: "#1E293B", stroke: "#06B6D4", "stroke-width": "2.2" }));
      [16, 30, 44, 58].forEach((ry) => {
        svg.appendChild(svgEl("rect", { x: "86", y: String(ry), width: "36", height: "10", rx: "2.5", fill: "#0F172A", stroke: "#334155", "stroke-width": "1" }));
        svg.appendChild(svgEl("circle", { cx: "92", cy: String(ry + 5), r: "2", fill: "#10B981" }));
        svg.appendChild(svgEl("circle", { cx: "98", cy: String(ry + 5), r: "2", fill: "#22D3EE" }));
        svg.appendChild(svgEl("rect", { x: "105", y: String(ry + 3.5), width: "13", height: "3", rx: "1.5", fill: "#64748B" }));
      });
      // Güvenlik kalkanı rozeti
      svg.appendChild(svgEl("path", { d: "M142 26L154 31V42C154 50 148.5 55.5 142 58C135.5 55.5 130 50 130 42V31L142 26Z", fill: "#0F172A", stroke: "#38BDF8", "stroke-width": "2" }));
      svg.appendChild(svgEl("path", { d: "M137.5 42L140.5 45L146.5 39", fill: "none", stroke: "#34D399", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" }));
    } else {
      // Şeffaf arka planlı Uzak Yedekleme Bulut Kasası illüstrasyonu
      svg.appendChild(svgEl("ellipse", { cx: "90", cy: "76", rx: "64", ry: "7", fill: "rgba(16, 185, 129, 0.14)" }));
      // Bulut Silueti
      svg.appendChild(
        svgEl("path", {
          d: "M48 64H132C143 64 150 56 150 46C150 37 143 30 134 29C131 17 120 9 106 9C94 9 84 15 79 25C76 23 72 22 68 22C56 22 46 31 45 43C38 45 34 50 34 56C34 61 40 64 48 64Z",
          fill: "#1E293B",
          stroke: "#14B8A6",
          "stroke-width": "2.2",
          "stroke-linejoin": "round"
        })
      );
      // İç Yedekleme Kasa Kilidi
      svg.appendChild(svgEl("path", { d: "M82 38V32C82 27.6 85.6 24 90 24C94.4 24 98 27.6 98 32V38", fill: "none", stroke: "#94A3B8", "stroke-width": "3.2", "stroke-linecap": "round" }));
      svg.appendChild(svgEl("rect", { x: "75", y: "37", width: "30", height: "22", rx: "5", fill: "#0F172A", stroke: "#34D399", "stroke-width": "2" }));
      svg.appendChild(svgEl("circle", { cx: "90", cy: "46", r: "3", fill: "#34D399" }));
      svg.appendChild(svgEl("rect", { x: "88.5", y: "48", width: "3", height: "6", rx: "1", fill: "#34D399" }));
      // Yan veri düğümleri
      svg.appendChild(svgEl("circle", { cx: "56", cy: "48", r: "4", fill: "#22D3EE" }));
      svg.appendChild(svgEl("circle", { cx: "124", cy: "48", r: "4", fill: "#22D3EE" }));
      svg.appendChild(svgEl("line", { x1: "60", y1: "48", x2: "74", y2: "48", stroke: "#14B8A6", "stroke-width": "2", "stroke-dasharray": "3 2" }));
      svg.appendChild(svgEl("line", { x1: "106", y1: "48", x2: "120", y2: "48", stroke: "#14B8A6", "stroke-width": "2", "stroke-dasharray": "3 2" }));
    }
    return svg;
  }

  function buildServerItemSvg(itemId, small = false) {
    const size = small ? 22 : 28;
    const svg = svgEl("svg", {
      viewBox: "0 0 36 36",
      width: String(size),
      height: String(size),
      class: small ? "srv-item-thumb-sm" : "srv-item-thumb",
      "aria-hidden": "true"
    });

    if (itemId === "main-server") {
      svg.appendChild(svgEl("rect", { x: "6", y: "5", width: "24", height: "26", rx: "5", fill: "#1E293B", stroke: "#38BDF8", "stroke-width": "2" }));
      svg.appendChild(svgEl("line", { x1: "10", y1: "13", x2: "26", y2: "13", stroke: "#334155", "stroke-width": "2" }));
      svg.appendChild(svgEl("line", { x1: "10", y1: "21", x2: "26", y2: "21", stroke: "#334155", "stroke-width": "2" }));
      svg.appendChild(svgEl("circle", { cx: "12", cy: "9.5", r: "1.8", fill: "#10B981" }));
      svg.appendChild(svgEl("circle", { cx: "12", cy: "17", r: "1.8", fill: "#38BDF8" }));
      svg.appendChild(svgEl("circle", { cx: "12", cy: "25", r: "1.8", fill: "#10B981" }));
    } else if (itemId === "backup") {
      svg.appendChild(svgEl("ellipse", { cx: "18", cy: "11", rx: "11", ry: "4.5", fill: "#0F766E", stroke: "#2DD4BF", "stroke-width": "2" }));
      svg.appendChild(svgEl("path", { d: "M7 11V25C7 27.5 11.9 29.5 18 29.5C24.1 29.5 29 27.5 29 25V11", fill: "#134E4A", stroke: "#2DD4BF", "stroke-width": "2" }));
      svg.appendChild(svgEl("path", { d: "M7 18C7 20.5 11.9 22.5 18 22.5C24.1 22.5 29 20.5 29 18", fill: "none", stroke: "#2DD4BF", "stroke-width": "1.8" }));
    } else if (itemId === "fire-suppression") {
      svg.appendChild(svgEl("rect", { x: "11", y: "12", width: "14", height: "19", rx: "5", fill: "#E11D48", stroke: "#FDA4AF", "stroke-width": "1.8" }));
      svg.appendChild(svgEl("path", { d: "M15 12V8H21V12", fill: "none", stroke: "#CBD5E1", "stroke-width": "2" }));
      svg.appendChild(svgEl("path", { d: "M18 8H25L27 11", fill: "none", stroke: "#F8FAFC", "stroke-width": "2", "stroke-linecap": "round" }));
      svg.appendChild(svgEl("rect", { x: "14", y: "18", width: "8", height: "6", rx: "1.5", fill: "#FEF2F2" }));
    } else if (itemId === "biometric-lock") {
      svg.appendChild(svgEl("rect", { x: "7", y: "5", width: "22", height: "26", rx: "6", fill: "#1E293B", stroke: "#F59E0B", "stroke-width": "2" }));
      svg.appendChild(svgEl("path", { d: "M13 18C13 14.8 15.2 12.5 18 12.5C20.8 12.5 23 14.8 23 18V22", fill: "none", stroke: "#FCD34D", "stroke-width": "2", "stroke-linecap": "round" }));
      svg.appendChild(svgEl("path", { d: "M16 18C16 16.6 16.9 15.5 18 15.5C19.1 15.5 20 16.6 20 18V23", fill: "none", stroke: "#FCD34D", "stroke-width": "2", "stroke-linecap": "round" }));
    } else if (itemId === "personal-usb") {
      svg.appendChild(svgEl("rect", { x: "13", y: "5", width: "10", height: "8", rx: "1.5", fill: "#CBD5E1", stroke: "#64748B", "stroke-width": "1.6" }));
      svg.appendChild(svgEl("rect", { x: "10", y: "13", width: "16", height: "18", rx: "4", fill: "#6366F1", stroke: "#A5B4FC", "stroke-width": "1.8" }));
      svg.appendChild(svgEl("circle", { cx: "18", cy: "22", r: "3", fill: "#E0E7FF" }));
    } else if (itemId === "open-wifi") {
      svg.appendChild(svgEl("rect", { x: "6", y: "20", width: "24", height: "10", rx: "3", fill: "#334155", stroke: "#94A3B8", "stroke-width": "1.8" }));
      svg.appendChild(svgEl("path", { d: "M12 16C15.3 13 20.7 13 24 16", fill: "none", stroke: "#F59E0B", "stroke-width": "2.2", "stroke-linecap": "round" }));
      svg.appendChild(svgEl("path", { d: "M9 12C14 8 22 8 27 12", fill: "none", stroke: "#F59E0B", "stroke-width": "2", "stroke-linecap": "round" }));
      svg.appendChild(svgEl("circle", { cx: "12", cy: "25", r: "1.8", fill: "#F59E0B" }));
    } else if (itemId === "desk-printer") {
      svg.appendChild(svgEl("rect", { x: "11", y: "6", width: "14", height: "8", rx: "1.5", fill: "#E2E8F0", stroke: "#94A3B8", "stroke-width": "1.6" }));
      svg.appendChild(svgEl("rect", { x: "6", y: "13", width: "24", height: "13", rx: "3", fill: "#475569", stroke: "#CBD5E1", "stroke-width": "1.8" }));
      svg.appendChild(svgEl("rect", { x: "11", y: "22", width: "14", height: "8", rx: "1.5", fill: "#F8FAFC", stroke: "#94A3B8", "stroke-width": "1.5" }));
    } else {
      // Açık Misafir Ağı
      svg.appendChild(svgEl("circle", { cx: "18", cy: "18", r: "12", fill: "#1E293B", stroke: "#FB7185", "stroke-width": "2" }));
      svg.appendChild(svgEl("ellipse", { cx: "18", cy: "18", rx: "5.5", ry: "12", fill: "none", stroke: "#FDA4AF", "stroke-width": "1.6" }));
      svg.appendChild(svgEl("line", { x1: "6", y1: "18", x2: "30", y2: "18", stroke: "#FDA4AF", "stroke-width": "1.6" }));
    }
    return svg;
  }

  function mountServerArchitectureGame(container, meta, ctx) {
    clearNode(container);
    const orderedItems = seededShuffle(SERVER_ITEMS, `${ctx.seed || "srv"}:items`);
    const placements = {};
    SERVER_ITEMS.forEach((it) => {
      placements[it.id] = null;
    });
    const flaggedDistractors = new Set();

    let selectedItemId = null;
    let cableConnected = false;
    let cableStartPort = null; // "main" | "offsite" | null (tap-to-tap mode)
    let isDraggingCable = false;
    let dragFromPort = null;
    let dragCurrX = 0;
    let dragCurrY = 24;
    let failedTests = 0;
    let locked = ctx.locked;

    const root = el("div", "mg-server-wrap");

    const alertBanner = el("div", "mg-toast hidden");
    root.appendChild(alertBanner);

    const zonesGrid = el("div", "server-zones-grid");

    function createZoneCard(zoneKey, title, subtitle) {
      const card = el("div", `server-zone-card zone-${zoneKey}`);
      card.setAttribute("role", "button");
      card.tabIndex = 0;

      const visual = el("div", "zone-visual-wrap");
      visual.appendChild(buildZoneIllustrationSvg(zoneKey));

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
        flaggedDistractors.delete(selectedItemId);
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

    const mainZone = createZoneCard("main", "Ana Sunucu Odası", "Şirket içi");
    const offsiteZone = createZoneCard("offsite", "Uzak Yedekleme", "Off-site");

    zonesGrid.appendChild(mainZone.card);
    zonesGrid.appendChild(offsiteZone.card);
    root.appendChild(zonesGrid);

    // ---- ETKİLEŞİMLİ ŞİFRELİ FİBER KABLO BAĞLANTI KÖPRÜSÜ (SÜRÜKLE VEYA DOKUN) ----
    const cablePanel = el("div", "fiber-bridge-panel");
    const cableHead = el("div", "fiber-bridge-head");
    const cableTitleWrap = el("span", "fiber-bridge-title");
    cableTitleWrap.appendChild(icon("lock", 13));
    const cableTitleText = el("span", "", "Şifreli Fiber Replikasyon Hattı");
    cableTitleWrap.appendChild(cableTitleText);
    const cableStatusPill = el("span", "fiber-status-pill", "Bağlı Değil");
    cableHead.appendChild(cableTitleWrap);
    cableHead.appendChild(cableStatusPill);

    const cableRow = el("div", "fiber-bridge-row");
    const portMainBtn = el("button", "fiber-port-btn port-main");
    portMainBtn.type = "button";
    portMainBtn.setAttribute("aria-label", "Ana Sunucu Odası fiber portu");
    portMainBtn.appendChild(el("span", "fiber-port-jack"));
    portMainBtn.appendChild(el("span", "fiber-port-label", "Ana Port"));

    const cableSvgWrap = el("div", "fiber-svg-wrap");
    const cableSvg = svgEl("svg", {
      viewBox: "0 0 240 48",
      class: "fiber-cable-svg",
      preserveAspectRatio: "none",
      "aria-hidden": "true"
    });
    const guideLine = svgEl("path", {
      d: "M 4 24 C 76 24, 164 24, 236 24",
      fill: "none",
      class: "fiber-guide-path"
    });
    const liveDragPath = svgEl("path", {
      d: "",
      fill: "none",
      class: "fiber-drag-path hidden"
    });
    const activeGlowBase = svgEl("path", {
      d: "M 4 24 C 66 8, 174 40, 236 24",
      fill: "none",
      class: "fiber-connected-base hidden"
    });
    const activePulseFlow = svgEl("path", {
      d: "M 4 24 C 66 8, 174 40, 236 24",
      fill: "none",
      class: "fiber-connected-pulse hidden"
    });
    cableSvg.appendChild(guideLine);
    cableSvg.appendChild(liveDragPath);
    cableSvg.appendChild(activeGlowBase);
    cableSvg.appendChild(activePulseFlow);
    cableSvgWrap.appendChild(cableSvg);
    const cableHintBadge = el("span", "fiber-center-tag", "Sürükle / Dokun");
    cableSvgWrap.appendChild(cableHintBadge);

    const portOffsiteBtn = el("button", "fiber-port-btn port-offsite");
    portOffsiteBtn.type = "button";
    portOffsiteBtn.setAttribute("aria-label", "Uzak Yedekleme fiber portu");
    portOffsiteBtn.appendChild(el("span", "fiber-port-label", "Uzak Port"));
    portOffsiteBtn.appendChild(el("span", "fiber-port-jack"));

    cableRow.appendChild(portMainBtn);
    cableRow.appendChild(cableSvgWrap);
    cableRow.appendChild(portOffsiteBtn);
    cablePanel.appendChild(cableHead);
    cablePanel.appendChild(cableRow);
    root.appendChild(cablePanel);

    function connectFiberCable() {
      if (locked || cableConnected) return;
      cableConnected = true;
      cableStartPort = null;
      isDraggingCable = false;
      dragFromPort = null;
      window.SoundEngine.playShieldGain();
      renderAll();
    }

    function updateCableVisuals() {
      cablePanel.classList.toggle("is-connected", cableConnected);
      cablePanel.classList.toggle("is-arming", Boolean(cableStartPort || isDraggingCable));

      portMainBtn.disabled = locked;
      portOffsiteBtn.disabled = locked;
      portMainBtn.classList.toggle("is-connected", cableConnected);
      portOffsiteBtn.classList.toggle("is-connected", cableConnected);
      portMainBtn.classList.toggle("is-armed", cableStartPort === "main" || dragFromPort === "main");
      portOffsiteBtn.classList.toggle("is-armed", cableStartPort === "offsite" || dragFromPort === "offsite");
      portMainBtn.classList.toggle("is-target", !cableConnected && (cableStartPort === "offsite" || dragFromPort === "offsite"));
      portOffsiteBtn.classList.toggle("is-target", !cableConnected && (cableStartPort === "main" || dragFromPort === "main"));

      if (cableConnected) {
        cableStatusPill.textContent = "AES-256 Bağlı";
        cableStatusPill.className = "fiber-status-pill status-ok";
        cableHintBadge.textContent = "Şifreli Hat Aktif";
        cableHintBadge.className = "fiber-center-tag tag-ok";
        liveDragPath.classList.add("hidden");
        activeGlowBase.classList.remove("hidden");
        activePulseFlow.classList.remove("hidden");
      } else if (isDraggingCable && dragFromPort) {
        cableStatusPill.textContent = "Bağlanıyor...";
        cableStatusPill.className = "fiber-status-pill status-arm";
        cableHintBadge.textContent = "Karşı porta bırak";
        cableHintBadge.className = "fiber-center-tag tag-arm";
        const startX = dragFromPort === "main" ? 4 : 236;
        const endX = Math.max(4, Math.min(236, dragCurrX));
        const endY = Math.max(6, Math.min(42, dragCurrY));
        const midX = (startX + endX) / 2;
        liveDragPath.setAttribute("d", `M ${startX} 24 Q ${midX} ${Math.max(4, endY - 10)}, ${endX} ${endY}`);
        liveDragPath.classList.remove("hidden");
        activeGlowBase.classList.add("hidden");
        activePulseFlow.classList.add("hidden");
      } else if (cableStartPort) {
        cableStatusPill.textContent = "Karşı Portu Seç";
        cableStatusPill.className = "fiber-status-pill status-arm";
        cableHintBadge.textContent = cableStartPort === "main" ? "Uzak Port'a dokun" : "Ana Port'a dokun";
        cableHintBadge.className = "fiber-center-tag tag-arm";
        liveDragPath.classList.add("hidden");
        activeGlowBase.classList.add("hidden");
        activePulseFlow.classList.add("hidden");
      } else {
        cableStatusPill.textContent = "Bağlı Değil";
        cableStatusPill.className = "fiber-status-pill";
        cableHintBadge.textContent = "Porttan porta sürükle veya dokun";
        cableHintBadge.className = "fiber-center-tag";
        liveDragPath.classList.add("hidden");
        activeGlowBase.classList.add("hidden");
        activePulseFlow.classList.add("hidden");
      }
    }

    function bindPortInteraction(btn, portKey) {
      let downX = 0;
      let downY = 0;
      let moved = false;

      btn.addEventListener("pointerdown", (e) => {
        if (locked || cableConnected) return;
        downX = e.clientX;
        downY = e.clientY;
        moved = false;
        isDraggingCable = true;
        dragFromPort = portKey;
        dragCurrX = portKey === "main" ? 16 : 224;
        dragCurrY = 24;
        if (typeof btn.setPointerCapture === "function") {
          try {
            btn.setPointerCapture(e.pointerId);
          } catch (_) {}
        }
        updateCableVisuals();
      });

      btn.addEventListener("pointermove", (e) => {
        if (!isDraggingCable || dragFromPort !== portKey) return;
        if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) moved = true;
        const rect = cableSvgWrap.getBoundingClientRect();
        if (rect.width > 0) {
          dragCurrX = ((e.clientX - rect.left) / rect.width) * 240;
          dragCurrY = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 48;
        }
        updateCableVisuals();
      });

      function finishDrag(e) {
        if (!isDraggingCable || dragFromPort !== portKey) return;
        const targetBtn = portKey === "main" ? portOffsiteBtn : portMainBtn;
        const tRect = targetBtn.getBoundingClientRect();
        const svgRect = cableSvgWrap.getBoundingClientRect();
        const overTarget =
          e.clientX >= tRect.left - 18 &&
          e.clientX <= tRect.right + 18 &&
          e.clientY >= tRect.top - 22 &&
          e.clientY <= tRect.bottom + 22;
        const reachedFarSide =
          svgRect.width > 0 &&
          (portKey === "main"
            ? e.clientX >= svgRect.left + svgRect.width * 0.78
            : e.clientX <= svgRect.left + svgRect.width * 0.22);

        isDraggingCable = false;
        dragFromPort = null;

        if (moved && (overTarget || reachedFarSide)) {
          connectFiberCable();
          return;
        }

        if (!moved) {
          // Dokunarak porttan porta bağlama (mobil dostu)
          if (cableStartPort && cableStartPort !== portKey) {
            connectFiberCable();
            return;
          }
          cableStartPort = cableStartPort === portKey ? null : portKey;
          window.SoundEngine.playClick();
        }
        updateCableVisuals();
      }

      btn.addEventListener("pointerup", finishDrag);
      btn.addEventListener("pointercancel", () => {
        isDraggingCable = false;
        dragFromPort = null;
        updateCableVisuals();
      });
      btn.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (locked || cableConnected) return;
          if (cableStartPort && cableStartPort !== portKey) {
            connectFiberCable();
          } else {
            cableStartPort = cableStartPort === portKey ? null : portKey;
            window.SoundEngine.playClick();
            updateCableVisuals();
          }
        }
      });
    }

    bindPortInteraction(portMainBtn, "main");
    bindPortInteraction(portOffsiteBtn, "offsite");

    const trayHead = el("div", "server-tray-head");
    trayHead.appendChild(el("span", "server-tray-title", "Ekipman Havuzu (Yalnızca güvenli 4 bileşeni seç)"));
    root.appendChild(trayHead);

    const tray = el("div", "server-items-tray");
    root.appendChild(tray);

    tray.addEventListener("click", () => {
      if (locked || !selectedItemId || !placements[selectedItemId]) return;
      placements[selectedItemId] = null;
      flaggedDistractors.delete(selectedItemId);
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

      orderedItems.forEach((item) => {
        const loc = placements[item.id];
        if (loc) placedCount++;

        const isPlaced = Boolean(loc);
        const chip = el("button", isPlaced ? "server-placed-chip" : "server-item-btn");
        chip.type = "button";
        chip.disabled = locked;
        if (selectedItemId === item.id) chip.classList.add("selected");
        if (isPlaced && flaggedDistractors.has(item.id)) chip.classList.add("chip-distractor-error");

        chip.appendChild(buildServerItemSvg(item.id, isPlaced));
        chip.appendChild(el("span", "srv-item-label", item.label));

        if (isPlaced) {
          const rmBtn = el("span", "srv-remove-badge");
          rmBtn.title = "Havuzuna geri al";
          rmBtn.appendChild(icon("x", 12));
          rmBtn.addEventListener("click", (ev) => {
            ev.stopPropagation();
            if (locked) return;
            placements[item.id] = null;
            flaggedDistractors.delete(item.id);
            if (selectedItemId === item.id) selectedItemId = null;
            window.SoundEngine.playClick();
            renderAll();
          });
          chip.appendChild(rmBtn);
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
          el("span", "tray-done-msg", "Gereksiz cihazları odalardan çıkarmak için × simgesine dokun.")
        );
      } else {
        tray.classList.remove("tray-empty");
      }

      mainZone.card.classList.toggle("awaiting-drop", hasSelection);
      offsiteZone.card.classList.toggle("awaiting-drop", hasSelection);
      updateCableVisuals();
      testBtn.disabled = locked || !cableConnected || placedCount < 1;
    }

    testBtn.addEventListener("click", () => {
      if (locked || !cableConnected) return;

      const placedDistractors = SERVER_ITEMS.filter((it) => it.isDistractor && placements[it.id] !== null);
      const isBackupWithMain =
        placements.backup !== null &&
        placements["main-server"] !== null &&
        placements.backup === placements["main-server"];
      const isOptimal =
        placedDistractors.length === 0 &&
        placements["main-server"] === "main" &&
        placements["fire-suppression"] === "main" &&
        placements["biometric-lock"] === "main" &&
        placements.backup === "offsite" &&
        cableConnected;

      mainZone.card.classList.remove("fire-alert", "zone-safe");
      offsiteZone.card.classList.remove("fire-alert", "zone-safe");
      flaggedDistractors.clear();
      void mainZone.card.offsetWidth;

      if (isOptimal) {
        locked = true;
        selectedItemId = null;
        mainZone.card.classList.add("zone-safe");
        offsiteZone.card.classList.add("zone-safe");
        alertBanner.className = "mg-toast toast-good";
        alertBanner.textContent = "Yangın tatbikatı başarılı! Şifreli uzak yedekleme %100 korundu.";
        window.SoundEngine.playPuzzleSolve();
        renderAll();

        const remSec = ctx.getRemainingSec();
        const speedBonus = Math.max(
          0,
          Math.min(meta.maxSpeedBonus, Math.round((remSec / meta.durationSec) * meta.maxSpeedBonus))
        );
        const penalty = Math.min(125, failedTests * 25);
        ctx.onComplete({
          success: true,
          basePoints: meta.basePoints,
          speedBonus,
          penalty,
          correctHits: 5,
          errorCount: failedTests,
          summary: "4 doğru bileşen yerleştirildi, tuzaklar elendi ve şifreli fiber hat bağlandı."
        });
      } else {
        failedTests += 1;
        window.SoundEngine.playAlarm();
        alertBanner.className = "mg-toast toast-bad";

        if (placedDistractors.length > 0) {
          placedDistractors.forEach((d) => flaggedDistractors.add(d.id));
          if (placedDistractors.some((d) => placements[d.id] === "main")) mainZone.card.classList.add("fire-alert");
          if (placedDistractors.some((d) => placements[d.id] === "offsite")) offsiteZone.card.classList.add("fire-alert");
          const names = placedDistractors.map((d) => d.label).join(", ");
          alertBanner.textContent = `Riskli ekipman tespit edildi: ${names}! Odadan çıkar (-25 Puan).`;
          renderAll();
        } else if (isBackupWithMain) {
          mainZone.card.classList.add("fire-alert");
          alertBanner.textContent =
            "Yangın alarmı! Yedekleme Ana Sunucu ile aynı odada (-25 Puan).";
        } else {
          mainZone.card.classList.add("fire-alert");
          alertBanner.textContent =
            "Mimari eksik! Yedekleme Uzak Merkezde, diğer 3 doğru ekipman Ana Odada olmalı (-25 Puan).";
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
  //  4. GÜVENLİ YAYIN HATTI (5 ADIM + 2 TUZAK • SEÇİMDE ISO KODLARI GİZLİ)
  // ==========================================================================
  const PIPELINE_SLOT_COUNT = 5;
  const PIPELINE_GATES = [
    { id: "gate-1", order: 1, isDecoy: false, title: "Güvenlik Gereksinimleri & NDA", code: "A.14.1.1 / A.13.2.4", iconName: "file-text" },
    { id: "gate-2", order: 2, isDecoy: false, title: "Dış Kod İnceleme", code: "A.14.2.7", iconName: "search" },
    { id: "gate-3", order: 3, isDecoy: false, title: "Zafiyet & Sızma Testi", code: "A.14.2.8", iconName: "shield-check" },
    { id: "gate-4", order: 4, isDecoy: false, title: "Kullanıcı Kabul Testi (UAT)", code: "A.14.2.9", iconName: "check-circle" },
    { id: "gate-5", order: 5, isDecoy: false, title: "Canlıya Geçiş Onayı", code: "A.12.1.2", iconName: "lock" },
    { id: "decoy-direct", order: null, isDecoy: true, title: "Test Etmeden Direkt Yayınla", code: "İHLAL", iconName: "zap" },
    { id: "decoy-prod-data", order: null, isDecoy: true, title: "Gerçek Müşteri Verisiyle Test", code: "İHLAL", iconName: "alert-triangle" }
  ];

  function mountPipelineOrderGame(container, meta, ctx) {
    clearNode(container);
    const shuffledGates = seededShuffle(PIPELINE_GATES, `${ctx.seed}:pipeline5`);
    const slots = Array(PIPELINE_SLOT_COUNT).fill(null);
    let wrongAttempts = 0;
    let solved = false;
    let locked = ctx.locked;

    const root = el("div", "mg-pipeline-wrap");

    const feedbackBox = el("div", "mg-toast hidden");
    root.appendChild(feedbackBox);

    const flowTrack = el("div", "pipeline-flow-track");

    const startNode = el("div", "pipe-stage-fixed stage-start");
    const startLabel = el("span", "stage-pill-label");
    startLabel.appendChild(icon("package", 14));
    startLabel.appendChild(el("span", "", "Dış Kod"));
    startNode.appendChild(startLabel);
    flowTrack.appendChild(startNode);

    const slotEls = [];
    for (let i = 0; i < PIPELINE_SLOT_COUNT; i++) {
      const arrowWrap = el("div", "pipeline-arrow");
      arrowWrap.appendChild(icon("arrow-down", 12));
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
    lastArrow.appendChild(icon("arrow-down", 12));
    flowTrack.appendChild(lastArrow);

    const endNode = el("div", "pipe-stage-fixed stage-end");
    const endLabel = el("span", "stage-pill-label");
    endLabel.appendChild(el("span", "", "Canlıya Al"));
    endLabel.appendChild(icon("rocket", 14));
    endNode.appendChild(endLabel);
    flowTrack.appendChild(endNode);

    root.appendChild(flowTrack);

    const trayHead = el("div", "server-tray-head");
    trayHead.appendChild(el("span", "server-tray-title", "Adım Havuzu (Tuzakları dışarıda bırak, doğru 5 adımı sırala)"));
    root.appendChild(trayHead);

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
          titleLine.appendChild(icon(slots[idx].iconName, 14));
          titleLine.appendChild(el("span", "", slots[idx].title));
          textWrap.appendChild(titleLine);

          // ISO kodları seçim sırasında GİZLİ; yalnızca çözüm doğrulandığında gösterilir
          if (solved) {
            textWrap.appendChild(el("span", "slot-code", slots[idx].code));
          }
          slotBtn.appendChild(textWrap);

          if (!locked) {
            const rm = el("span", "slot-remove-pill");
            rm.appendChild(icon("x", 12));
            slotBtn.appendChild(rm);
          }
        } else {
          if (idx === nextEmptyIdx && !locked) {
            slotBtn.classList.add("is-next");
          }
          slotBtn.setAttribute("aria-label", `${idx + 1}. güvenlik kapısı yuvası boş`);
          slotBtn.appendChild(
            el("span", "slot-empty", idx === nextEmptyIdx ? `${idx + 1}. Adımı seç` : `${idx + 1}. Güvenlik Adımı`)
          );
        }
      });

      clearNode(tray);
      shuffledGates.forEach((gate) => {
        if (placedIds.has(gate.id)) return;
        const card = el("button", "pipeline-gate-card");
        card.type = "button";
        card.disabled = locked || nextEmptyIdx === -1;
        const gIcon = el("span", "gate-icon");
        gIcon.appendChild(icon(gate.iconName, 16));
        card.appendChild(gIcon);

        // ISO kodu kartta GÖSTERİLMEZ — yalnızca adım başlığı
        const info = el("div", "gate-info");
        info.appendChild(el("strong", "", gate.title));
        card.appendChild(info);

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
      const placedDecoys = slots.filter((g) => g && g.isDecoy);
      const isCorrect =
        placedDecoys.length === 0 &&
        slots.every((g, idx) => g && !g.isDecoy && g.order === idx + 1);

      if (isCorrect) {
        locked = true;
        solved = true;
        renderPipeline();
        slotEls.forEach((s) => s.classList.add("slot-ok"));
        endNode.classList.add("live-ok");
        feedbackBox.className = "mg-toast toast-good";
        feedbackBox.textContent = "Doğru 5 adım! A.14.1.1 → A.14.2.7 → A.14.2.8 → A.14.2.9 → A.12.1.2.";
        window.SoundEngine.playPuzzleSolve();
        verifyBtn.disabled = true;

        const remSec = ctx.getRemainingSec();
        const speedBonus = Math.max(
          0,
          Math.min(meta.maxSpeedBonus, Math.round((remSec / meta.durationSec) * meta.maxSpeedBonus))
        );
        const penalty = Math.min(125, wrongAttempts * 25);
        ctx.onComplete({
          success: true,
          basePoints: meta.basePoints,
          speedBonus,
          penalty,
          correctHits: 5,
          errorCount: wrongAttempts,
          summary: "5 adımlı ISO 27001 güvenli yayın hattı tuzaklar elenerek doğrulandı."
        });
      } else {
        wrongAttempts += 1;
        slotEls.forEach((s, i) => {
          const ok = slots[i] && !slots[i].isDecoy && slots[i].order === i + 1;
          s.classList.toggle("slot-wrong", !ok);
          s.classList.toggle("slot-ok", Boolean(ok));
        });
        window.SoundEngine.playBreach();
        feedbackBox.className = "mg-toast toast-bad";
        if (placedDecoys.length > 0) {
          feedbackBox.textContent =
            "Güvenlik ihlali! Tuzak adım seçildi — çıkarıp doğru 5 adımı sırala (-25 Puan).";
        } else {
          feedbackBox.textContent =
            "Sıralama hatalı! Kırmızı yuvalara dokunup adımları doğru sıraya al (-25 Puan).";
        }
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
  //  5. HIZLI OLTALAMA AVCISI (ZORUNLU 5 sn OKUMA KİLİDİ — A.13.2.3)
  // ==========================================================================
  const PHISH_READ_LOCK_MS = 5000;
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
    let readLocked = true;
    let readIntervalId = null;
    let readTimeoutId = null;

    const root = el("div", "mg-phish-wrap");

    // 1 satırlık net kontrol başlığı
    const checkHeader = el("div", "phish-check-banner");
    checkHeader.appendChild(icon("eye", 15));
    checkHeader.appendChild(el("span", "", "Gönderen adresi, linki ve veri talebini kontrol et!"));
    root.appendChild(checkHeader);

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

    // Zorunlu 5 saniyelik okuma geri sayım çubuğu
    const readBar = el("div", "phish-read-bar");
    const readHead = el("div", "phish-read-head");
    const readLabelWrap = el("span", "phish-read-label");
    readLabelWrap.appendChild(icon("clock", 13));
    const readText = el("span", "", "Okuma Süresi: 5 sn");
    readLabelWrap.appendChild(readText);
    const readStatusTag = el("span", "phish-read-status", "Kilitli");
    readHead.appendChild(readLabelWrap);
    readHead.appendChild(readStatusTag);
    const readTrack = el("div", "phish-read-track");
    const readFill = el("div", "phish-read-fill");
    readTrack.appendChild(readFill);
    readBar.appendChild(readHead);
    readBar.appendChild(readTrack);

    msgCard.appendChild(cardMetaBar);
    msgCard.appendChild(msgHeader);
    msgCard.appendChild(msgSubject);
    msgCard.appendChild(msgBodyBox);
    msgCard.appendChild(readBar);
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

    function clearReadTimers() {
      if (readIntervalId) {
        clearInterval(readIntervalId);
        readIntervalId = null;
      }
      if (readTimeoutId) {
        clearTimeout(readTimeoutId);
        readTimeoutId = null;
      }
    }

    function syncActionButtons() {
      const disabled = locked || readLocked || cardIdx >= cards.length;
      btnBlock.disabled = disabled;
      btnSafe.disabled = disabled;
      actions.classList.toggle("is-read-locked", !locked && readLocked);
    }

    function startReadLock() {
      clearReadTimers();
      if (locked || cardIdx >= cards.length) {
        readLocked = false;
        syncActionButtons();
        return;
      }

      readLocked = true;
      syncActionButtons();
      readBar.classList.remove("is-ready");
      readText.textContent = "Okuma Süresi: 5 sn";
      readStatusTag.textContent = "Kilitli";

      // Pürüzsüz 5 sn ilerleme çubuğu animasyonunu sıfırla ve başlat
      readFill.classList.remove("is-running");
      readFill.style.transform = "scaleX(1)";
      void readFill.offsetWidth;
      readFill.classList.add("is-running");

      const startedAt = Date.now();
      readIntervalId = setInterval(() => {
        if (locked) {
          clearReadTimers();
          return;
        }
        const remMs = Math.max(0, PHISH_READ_LOCK_MS - (Date.now() - startedAt));
        const secLeft = Math.ceil(remMs / 1000);
        if (secLeft > 0) {
          readText.textContent = `Okuma Süresi: ${secLeft} sn`;
        }
      }, 120);

      readTimeoutId = setTimeout(() => {
        clearReadTimers();
        if (locked) return;
        readLocked = false;
        readBar.classList.add("is-ready");
        readText.textContent = "Okuma tamamlandı — Kararını ver";
        readStatusTag.textContent = "Açık";
        syncActionButtons();
      }, PHISH_READ_LOCK_MS);
    }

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
      startReadLock();
    }

    function decide(choseSafe) {
      if (locked || readLocked || cardIdx >= cards.length) return;
      clearReadTimers();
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
        readLocked = false;
        clearReadTimers();
        renderDots();
        syncActionButtons();
        readBar.classList.add("is-ready");
        readText.textContent = "Tüm mesajlar incelendi";
        readStatusTag.textContent = "Bitti";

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
        clearReadTimers();
        syncActionButtons();
      },
      destroy() {
        locked = true;
        clearReadTimers();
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
    SERVER_ITEMS,
    PIPELINE_GATES,
    PIPELINE_SLOT_COUNT,
    PHISH_READ_LOCK_MS,
    SCAM_POPUPS,
    SCAM_SCHEDULE_SEC
  };
})();
