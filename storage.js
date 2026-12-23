/**
 * ============================================================================
 *  KAHOOT TARZI SENKRONİZE ODA VERİ KATMANI (/rooms/{roomCode})
 *  Firebase Realtime Database (CDN Compat SDK) + Tam Uyumlu localStorage Yedeği
 * ============================================================================
 */

(function () {
  const LOCAL_ROOMS_KEY = "iso27001_kahoot_rooms_v2";
  const LOCAL_SESSIONS_KEY = "iso27001_kahoot_sessions_v2";
  const CHANNEL_NAME = "iso27001_kahoot_sync_v2";

  function isPlaceholder(val) {
    if (!val || typeof val !== "string") return true;
    const trimmed = val.trim();
    return (
      trimmed === "" ||
      trimmed.includes("YOUR_") ||
      trimmed.includes("BURAYA") ||
      trimmed.includes("REPLACE_") ||
      trimmed.includes("EXAMPLE")
    );
  }

  function resolveFirebaseConfig() {
    const raw =
      (window.APP_CONFIG && window.APP_CONFIG.firebaseConfig) ||
      window.firebaseConfig ||
      null;
    if (!raw || typeof raw !== "object") return null;
    if (isPlaceholder(raw.apiKey) || isPlaceholder(raw.projectId)) return null;

    const resolved = { ...raw };
    if (isPlaceholder(resolved.databaseURL)) {
      resolved.databaseURL = `https://${resolved.projectId.trim()}-default-rtdb.firebaseio.com`;
    }
    return resolved;
  }

  function fisherYates(list) {
    const arr = [...list];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function buildSharedQuestionOrder(mode = "quiz") {
    const allQuiz = window.GAME_SCENARIOS || [];
    const easy = fisherYates(allQuiz.filter((s) => s.difficulty === "easy").map((s) => s.id));
    const medium = fisherYates(allQuiz.filter((s) => s.difficulty === "medium").map((s) => s.id));
    const hard = fisherYates(allQuiz.filter((s) => s.difficulty === "hard").map((s) => s.id));
    const quizSeq = [...easy, ...medium, ...hard];

    const miniIds = (window.MINI_GAMES || []).map((m) => m.id);

    if (mode === "games") {
      return [...miniIds];
    }

    if (mode === "hybrid") {
      // Her 2 çoktan seçmeli vakadan sonra 1 etkileşimli mini oyun (12 soru + 5 oyun = 17 aşama)
      const hybridSeq = [];
      let mgIdx = 0;
      for (let i = 0; i < quizSeq.length; i++) {
        hybridSeq.push(quizSeq[i]);
        if ((i + 1) % 2 === 0 && mgIdx < miniIds.length) {
          hybridSeq.push(miniIds[mgIdx]);
          mgIdx += 1;
        }
      }
      while (mgIdx < miniIds.length) {
        hybridSeq.push(miniIds[mgIdx]);
        mgIdx += 1;
      }
      return hybridSeq;
    }

    return quizSeq;
  }

  function normalizeRoomCode(rawCode) {
    if (window.SecurityUtils && typeof window.SecurityUtils.sanitizeRoomCode === "function") {
      return window.SecurityUtils.sanitizeRoomCode(rawCode);
    }
    return String(rawCode || "").toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 10);
  }

  function sanitizeName(raw) {
    if (window.SecurityUtils && typeof window.SecurityUtils.sanitizeDisplayName === "function") {
      return window.SecurityUtils.sanitizeDisplayName(raw, 25);
    }
    return String(raw || "").replace(/[^a-zA-ZçğıöşüÇĞİÖŞÜ0-9 ]+/g, "").trim().slice(0, 25);
  }

  const VALID_COMPANIES = new Set(["finans", "teknoloji", "eticaret", "saglik"]);
  const VALID_AVATARS = new Set(["avatar-sentinel", "avatar-analyst", "avatar-guardian", "avatar-auditor"]);

  function sanitizeCompanyKey(raw) {
    const key = String(raw || "").toLowerCase().trim();
    return VALID_COMPANIES.has(key) ? key : "teknoloji";
  }

  function sanitizeAvatarKey(raw) {
    const key = String(raw || "").toLowerCase().trim();
    return VALID_AVATARS.has(key) ? key : "avatar-sentinel";
  }

  function generateRoomCode() {
    const num = Math.floor(100 + Math.random() * 900);
    return `ISO-${num}`;
  }

  function generatePlayerId() {
    return "p_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
  }

  function extractPlayersArray(roomObj) {
    if (!roomObj || !roomObj.players || typeof roomObj.players !== "object") return [];
    return Object.keys(roomObj.players)
      .map((pid) => ({ playerId: pid, ...roomObj.players[pid] }))
      .filter((p) => p && typeof p === "object");
  }

  function sortPlayersByScore(playersList) {
    return [...playersList].sort((a, b) => {
      if ((b.score || 0) !== (a.score || 0)) return (b.score || 0) - (a.score || 0);
      if ((b.correctCount || 0) !== (a.correctCount || 0)) return (b.correctCount || 0) - (a.correctCount || 0);
      const aTime = typeof a.avgTime === "number" && a.avgTime > 0 ? a.avgTime : 999;
      const bTime = typeof b.avgTime === "number" && b.avgTime > 0 ? b.avgTime : 999;
      if (aTime !== bTime) return aTime - bTime;
      return (a.joinedAt || 0) - (b.joinedAt || 0);
    });
  }

  class RoomStore {
    constructor() {
      this.mode = "local"; // "firebase" | "local"
      this.connectionState = "local"; // "connected" | "connecting" | "local"
      this.db = null;
      this.roomsPath = (window.APP_CONFIG && window.APP_CONFIG.firebaseRoomsPath) || "rooms";
      this.statusListeners = new Set();
      this.localRoomSubscribers = new Map();
      this.channel = null;
      this.lastError = null;
      this.init();
    }

    init() {
      const cfg = resolveFirebaseConfig();

      if (typeof window.firebase !== "undefined" && cfg) {
        try {
          if (!window.firebase.apps || window.firebase.apps.length === 0) {
            window.firebase.initializeApp(cfg);
          }
          this.db = window.firebase.database();
          this.mode = "firebase";
          this.setConnectionState("connecting");

          this.db.ref(".info/connected").on("value", (snap) => {
            if (this.mode !== "firebase") return;
            if (snap.val() === true) {
              this.setConnectionState("connected");
            } else if (this.connectionState !== "connected") {
              this.setConnectionState("connecting");
            }
          });
        } catch (err) {
          console.warn("[ISO-27001] Firebase başlatılamadı, yerel moda geçiliyor:", err);
          this.lastError = err && err.message ? err.message : "Firebase hatası";
          this.mode = "local";
          this.setConnectionState("local");
        }
      } else {
        this.mode = "local";
        this.setConnectionState("local");
      }

      window.addEventListener("storage", (e) => {
        if (e.key === LOCAL_ROOMS_KEY && this.mode === "local") {
          this.notifyAllLocalSubscribers();
        }
      });

      if (typeof BroadcastChannel !== "undefined") {
        try {
          this.channel = new BroadcastChannel(CHANNEL_NAME);
          this.channel.onmessage = () => {
            if (this.mode === "local") {
              this.notifyAllLocalSubscribers();
            }
          };
        } catch (_) {
          this.channel = null;
        }
      }
    }

    setConnectionState(nextState) {
      if (this.connectionState === nextState) return;
      this.connectionState = nextState;
      this.statusListeners.forEach((cb) => {
        try {
          cb(this.getStatus());
        } catch (_) {}
      });
    }

    getStatus() {
      return {
        mode: this.mode,
        connectionState: this.connectionState,
        error: this.lastError
      };
    }

    getMode() {
      return this.mode;
    }

    subscribeStatus(callback) {
      this.statusListeners.add(callback);
      callback(this.getStatus());
      return () => this.statusListeners.delete(callback);
    }

    readLocalRooms() {
      try {
        const raw = localStorage.getItem(LOCAL_ROOMS_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === "object" ? parsed : {};
      } catch (_) {
        return {};
      }
    }

    writeLocalRooms(roomsObj) {
      try {
        localStorage.setItem(LOCAL_ROOMS_KEY, JSON.stringify(roomsObj));
      } catch (err) {
        console.warn("[ISO-27001] localStorage yazılamadı:", err);
      }
      if (this.channel) {
        try {
          this.channel.postMessage({ type: "rooms-updated", ts: Date.now() });
        } catch (_) {}
      }
      this.notifyAllLocalSubscribers();
    }

    notifyAllLocalSubscribers() {
      const rooms = this.readLocalRooms();
      this.localRoomSubscribers.forEach((cbSet, code) => {
        const room = rooms[code] || null;
        cbSet.forEach((cb) => {
          try {
            cb(room);
          } catch (_) {}
        });
      });
    }

    roomRef(roomCode) {
      return this.db.ref(`${this.roomsPath}/${roomCode}`);
    }

    // ---------- Oda Yaşam Döngüsü (/rooms/{roomCode}) ----------
    async createRoom(rawMode = "quiz") {
      const mode = rawMode === "games" || rawMode === "hybrid" ? rawMode : "quiz";
      let code = generateRoomCode();
      for (let attempt = 0; attempt < 8; attempt++) {
        const existing = await this.getRoom(code);
        if (!existing) break;
        code = generateRoomCode();
      }

      const order = buildSharedQuestionOrder(mode);
      const roomPayload = {
        roomCode: code,
        mode,
        status: "lobby",
        currentQuestion: -1,
        questionState: "idle",
        questionStartedAt: null,
        questionDurationSec: 45,
        questionOrder: order,
        createdAt: Date.now(),
        finishedAt: null,
        players: {}
      };

      if (this.mode === "firebase" && this.db) {
        await this.roomRef(code).set(roomPayload);
        this.setConnectionState("connected");
      } else {
        const rooms = this.readLocalRooms();
        rooms[code] = roomPayload;
        this.writeLocalRooms(rooms);
      }
      return roomPayload;
    }

    async getRoom(rawCode) {
      const code = normalizeRoomCode(rawCode);
      if (!code) return null;

      if (this.mode === "firebase" && this.db) {
        try {
          const snap = await this.roomRef(code).once("value");
          this.setConnectionState("connected");
          return snap.val() || null;
        } catch (err) {
          console.warn("[ISO-27001] Oda okuma hatası:", err);
          return null;
        }
      }
      const rooms = this.readLocalRooms();
      return rooms[code] || null;
    }

    subscribeRoom(rawCode, callback) {
      const code = normalizeRoomCode(rawCode);
      if (!code) return () => {};

      if (this.mode === "firebase" && this.db) {
        const ref = this.roomRef(code);
        const onVal = (snap) => {
          this.setConnectionState("connected");
          callback(snap.val() || null);
        };
        const onErr = (err) => {
          console.warn("[ISO-27001] Firebase oda dinleme hatası:", err);
          this.lastError = err && err.message ? err.message : "Firebase erişim hatası";
          this.mode = "local";
          this.setConnectionState("local");
          const rooms = this.readLocalRooms();
          callback(rooms[code] || null);
        };
        ref.on("value", onVal, onErr);
        return () => ref.off("value", onVal);
      }

      if (!this.localRoomSubscribers.has(code)) {
        this.localRoomSubscribers.set(code, new Set());
      }
      this.localRoomSubscribers.get(code).add(callback);
      callback(this.readLocalRooms()[code] || null);

      return () => {
        const set = this.localRoomSubscribers.get(code);
        if (set) {
          set.delete(callback);
          if (set.size === 0) this.localRoomSubscribers.delete(code);
        }
      };
    }

    async startGame(rawCode, durationSec = 45) {
      const code = normalizeRoomCode(rawCode);
      const patch = {
        status: "playing",
        currentQuestion: 0,
        questionState: "answering",
        questionStartedAt: Date.now(),
        questionDurationSec: Number(durationSec) || 45,
        finishedAt: null
      };
      return this.updateRoom(code, patch);
    }

    async revealQuestion(rawCode) {
      const code = normalizeRoomCode(rawCode);
      return this.updateRoom(code, {
        questionState: "reveal"
      });
    }

    async nextQuestion(rawCode, nextIndex, durationSec) {
      const code = normalizeRoomCode(rawCode);
      return this.updateRoom(code, {
        status: "playing",
        currentQuestion: Number(nextIndex),
        questionState: "answering",
        questionStartedAt: Date.now(),
        questionDurationSec: Number(durationSec) || 45
      });
    }

    async finishRoom(rawCode) {
      const code = normalizeRoomCode(rawCode);
      return this.updateRoom(code, {
        status: "finished",
        questionState: "reveal",
        finishedAt: Date.now()
      });
    }

    async updateRoom(code, patch) {
      if (this.mode === "firebase" && this.db) {
        await this.roomRef(code).update(patch);
        this.setConnectionState("connected");
      } else {
        const rooms = this.readLocalRooms();
        if (rooms[code]) {
          rooms[code] = { ...rooms[code], ...patch };
          this.writeLocalRooms(rooms);
        }
      }
      return patch;
    }

    async joinRoom(rawCode, { playerId, playerName, companyName, company, avatar }) {
      const code = normalizeRoomCode(rawCode);
      const room = await this.getRoom(code);

      if (!room) {
        return {
          ok: false,
          reason: "not_found",
          message: "Bu oda kodu bulunamadı. Lütfen ekrandaki kodu kontrol edin."
        };
      }

      const players = room.players || {};
      const existingSelf = playerId && players[playerId] ? players[playerId] : null;

      // Aynı oyuncu sayfayı yenilerse mevcut kaydına bağlanır (kopya oluşmaz)
      if (existingSelf) {
        return {
          ok: true,
          room,
          player: { playerId, ...existingSelf },
          rejoined: true
        };
      }

      // Oda "lobby" dışında kilitlidir — yeni katılımcı giremez
      if (room.status !== "lobby") {
        return {
          ok: false,
          reason: "locked",
          message: "Bu oda kilitli veya oyun zaten başladı."
        };
      }

      const safePlayer = sanitizeName(playerName);
      const safeCompanyKey = sanitizeCompanyKey(company);
      const safeAvatarKey = sanitizeAvatarKey(avatar);
      const safeCompany = sanitizeName(companyName) || "Teknoloji";
      if (safePlayer.length < 2) {
        return {
          ok: false,
          reason: "invalid_input",
          message: "Ad Soyad yalnızca harf, rakam ve boşluk içerebilir (2–25 karakter)."
        };
      }

      const pid = playerId || generatePlayerId();
      const startScore = (window.APP_CONFIG && window.APP_CONFIG.game && window.APP_CONFIG.game.startingScore) || 500;
      const playerRecord = {
        playerId: pid,
        playerName: safePlayer,
        companyName: safeCompany,
        company: safeCompanyKey,
        avatar: safeAvatarKey,
        joinedAt: Date.now(),
        score: startScore,
        streak: 0,
        hasShield: false,
        shieldsUsed: 0,
        correctCount: 0,
        answeredCount: 0,
        totalReactionSec: 0,
        avgTime: 0,
        rankTitle: "",
        answers: {}
      };

      if (this.mode === "firebase" && this.db) {
        await this.roomRef(code).child("players").child(pid).set(playerRecord);
        this.setConnectionState("connected");
      } else {
        const rooms = this.readLocalRooms();
        if (!rooms[code]) return { ok: false, reason: "not_found", message: "Oda bulunamadı." };
        rooms[code].players = rooms[code].players || {};
        rooms[code].players[pid] = playerRecord;
        this.writeLocalRooms(rooms);
      }

      return { ok: true, room, player: playerRecord, rejoined: false };
    }

    async recordPlayerAnswer(rawCode, playerId, qIndex, answerPayload, statsPatch) {
      const code = normalizeRoomCode(rawCode);
      const qKey = String(qIndex);
      if (!code || !playerId) return { ok: false };

      if (this.mode === "firebase" && this.db) {
        const playerRef = this.roomRef(code).child("players").child(playerId);
        // Aynı soru için mükerrer yazımı önle
        const existingSnap = await playerRef.child("answers").child(qKey).once("value");
        if (existingSnap.val()) {
          return { ok: true, alreadyRecorded: true };
        }
        await playerRef.child("answers").child(qKey).set(answerPayload);
        await playerRef.update(statsPatch);
        this.setConnectionState("connected");
        return { ok: true, alreadyRecorded: false };
      }

      const rooms = this.readLocalRooms();
      const player = rooms[code] && rooms[code].players && rooms[code].players[playerId];
      if (!player) return { ok: false };
      player.answers = player.answers || {};
      if (player.answers[qKey]) {
        return { ok: true, alreadyRecorded: true };
      }
      player.answers[qKey] = answerPayload;
      Object.assign(player, statsPatch);
      this.writeLocalRooms(rooms);
      return { ok: true, alreadyRecorded: false };
    }

    async seedDemoPlayers(rawCode) {
      const code = normalizeRoomCode(rawCode);
      if (this.mode !== "local" || !code) return;
      const rooms = this.readLocalRooms();
      if (!rooms[code]) return;

      const demo = {
        demo_p1: {
          playerId: "demo_p1",
          playerName: "Elif Yilmaz",
          companyName: "Teknoloji",
          company: "teknoloji",
          avatar: "avatar-sentinel",
          joinedAt: Date.now() - 30000,
          score: 500,
          streak: 0,
          hasShield: false,
          shieldsUsed: 0,
          correctCount: 0,
          answeredCount: 0,
          totalReactionSec: 0,
          avgTime: 0,
          rankTitle: "",
          answers: {}
        },
        demo_p2: {
          playerId: "demo_p2",
          playerName: "Burak Kaya",
          companyName: "Finans",
          company: "finans",
          avatar: "avatar-analyst",
          joinedAt: Date.now() - 22000,
          score: 500,
          streak: 0,
          hasShield: false,
          shieldsUsed: 0,
          correctCount: 0,
          answeredCount: 0,
          totalReactionSec: 0,
          avgTime: 0,
          rankTitle: "",
          answers: {}
        },
        demo_p3: {
          playerId: "demo_p3",
          playerName: "Deniz Arslan",
          companyName: "Sağlık",
          company: "saglik",
          avatar: "avatar-guardian",
          joinedAt: Date.now() - 15000,
          score: 500,
          streak: 0,
          hasShield: false,
          shieldsUsed: 0,
          correctCount: 0,
          answeredCount: 0,
          totalReactionSec: 0,
          avgTime: 0,
          rankTitle: "",
          answers: {}
        }
      };

      rooms[code].players = { ...(rooms[code].players || {}), ...demo };
      this.writeLocalRooms(rooms);
    }

    // ---------- Anti-Duplicate Oturum Kaydı ({ roomCode, playerId }) ----------
    getRoomSession(rawCode) {
      const code = normalizeRoomCode(rawCode);
      if (!code) return null;
      try {
        const all = JSON.parse(localStorage.getItem(LOCAL_SESSIONS_KEY) || "{}");
        return all[code] || null;
      } catch (_) {
        return null;
      }
    }

    saveRoomSession(rawCode, { playerId, playerName, companyName, company, avatar }) {
      const code = normalizeRoomCode(rawCode);
      if (!code || !playerId) return;
      try {
        const all = JSON.parse(localStorage.getItem(LOCAL_SESSIONS_KEY) || "{}");
        all[code] = {
          roomCode: code,
          playerId,
          playerName: sanitizeName(playerName),
          companyName: sanitizeName(companyName) || "Teknoloji",
          company: sanitizeCompanyKey(company),
          avatar: sanitizeAvatarKey(avatar),
          savedAt: Date.now()
        };
        localStorage.setItem(LOCAL_SESSIONS_KEY, JSON.stringify(all));
      } catch (_) {}
    }
  }

  window.RoomUtils = {
    normalizeRoomCode,
    extractPlayersArray,
    sortPlayersByScore
  };

  window.RoomStore = new RoomStore();
})();
