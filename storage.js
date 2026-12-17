/**
 * ============================================================================
 *  LİDERLİK TABLOSU VERİ KATMANI
 *  Firebase Realtime Database (CDN Compat SDK) + Otomatik localStorage Yedek Modu
 * ============================================================================
 */

(function () {
  const LOCAL_KEY = "iso27001_leaderboard_scores_v2";
  const CHANNEL_NAME = "iso27001_leaderboard_sync_v2";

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

    if (isPlaceholder(raw.apiKey) || isPlaceholder(raw.projectId)) {
      return null;
    }

    // databaseURL eksik veya yer tutucuysa projectId üzerinden standart RTDB URL'sini türet
    const resolved = { ...raw };
    if (isPlaceholder(resolved.databaseURL)) {
      resolved.databaseURL = `https://${resolved.projectId.trim()}-default-rtdb.firebaseio.com`;
    }
    return resolved;
  }

  function sortEntries(entries) {
    return [...entries].sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
      const aTime = typeof a.avgTime === "number" ? a.avgTime : 99;
      const bTime = typeof b.avgTime === "number" ? b.avgTime : 99;
      if (aTime !== bTime) return aTime - bTime;
      return (a.timestamp || 0) - (b.timestamp || 0);
    });
  }

  class LeaderboardStore {
    constructor() {
      this.mode = "local"; // "firebase" | "local"
      this.connectionState = "local"; // "connected" | "connecting" | "local"
      this.dbRef = null;
      this.connectedRef = null;
      this.listeners = new Set();
      this.statusListeners = new Set();
      this.firebaseListenerBound = false;
      this.channel = null;
      this.lastError = null;
      this.init();
    }

    init() {
      const cfg = resolveFirebaseConfig();
      const path =
        (window.APP_CONFIG && window.APP_CONFIG.firebaseScoresPath) ||
        "iso27001_leaderboard/scores";

      if (typeof window.firebase !== "undefined" && cfg) {
        try {
          if (!window.firebase.apps || window.firebase.apps.length === 0) {
            window.firebase.initializeApp(cfg);
          }
          const db = window.firebase.database();
          this.dbRef = db.ref(path);
          this.connectedRef = db.ref(".info/connected");
          this.mode = "firebase";
          this.setConnectionState("connecting");

          // Gerçek zamanlı Firebase bağlantı durumunu izle
          this.connectedRef.on("value", (snap) => {
            if (this.mode !== "firebase") return;
            if (snap.val() === true) {
              this.setConnectionState("connected");
            } else if (this.connectionState !== "connected") {
              this.setConnectionState("connecting");
            }
          });
        } catch (err) {
          console.warn("[ISO-27001] Firebase başlatılamadı, yerel moda geçiliyor:", err);
          this.lastError = err && err.message ? err.message : "Firebase başlatma hatası";
          this.mode = "local";
          this.setConnectionState("local");
        }
      } else {
        this.mode = "local";
        this.setConnectionState("local");
      }

      // Yerel test modunda sekmeler arası canlı senkronizasyon
      window.addEventListener("storage", (e) => {
        if (e.key === LOCAL_KEY && this.mode === "local") {
          this.notifyListeners(this.readLocal());
        }
      });

      if (typeof BroadcastChannel !== "undefined") {
        try {
          this.channel = new BroadcastChannel(CHANNEL_NAME);
          this.channel.onmessage = () => {
            if (this.mode === "local") {
              this.notifyListeners(this.readLocal());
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
          cb({ mode: this.mode, connectionState: this.connectionState, error: this.lastError });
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
      return () => {
        this.statusListeners.delete(callback);
      };
    }

    readLocal() {
      try {
        const raw = localStorage.getItem(LOCAL_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? sortEntries(parsed) : [];
      } catch (_) {
        return [];
      }
    }

    writeLocal(entries) {
      try {
        localStorage.setItem(LOCAL_KEY, JSON.stringify(entries));
      } catch (err) {
        console.warn("[ISO-27001] localStorage yazılamadı:", err);
      }
      if (this.channel) {
        try {
          this.channel.postMessage({ type: "update", ts: Date.now() });
        } catch (_) {}
      }
    }

    notifyListeners(entries) {
      const sorted = sortEntries(entries);
      this.listeners.forEach((cb) => {
        try {
          cb(sorted);
        } catch (err) {
          console.error(err);
        }
      });
    }

    subscribe(callback) {
      this.listeners.add(callback);

      if (this.mode === "firebase" && this.dbRef) {
        if (!this.firebaseListenerBound) {
          this.firebaseListenerBound = true;
          this.dbRef.on(
            "value",
            (snapshot) => {
              this.setConnectionState("connected");
              const val = snapshot.val();
              const list = [];
              if (val && typeof val === "object") {
                Object.keys(val).forEach((key) => {
                  const item = val[key];
                  if (item && typeof item === "object") {
                    list.push({ id: key, ...item });
                  }
                });
              }
              this.notifyListeners(list);
            },
            (err) => {
              console.warn("[ISO-27001] Firebase okuma hatası, yerel moda düşülüyor:", err);
              this.lastError = err && err.message ? err.message : "Firebase erişim hatası";
              this.mode = "local";
              this.setConnectionState("local");
              this.notifyListeners(this.readLocal());
            }
          );
        } else {
          this.dbRef
            .once("value")
            .then((snapshot) => {
              this.setConnectionState("connected");
              const val = snapshot.val();
              const list = [];
              if (val && typeof val === "object") {
                Object.keys(val).forEach((key) => {
                  const item = val[key];
                  if (item && typeof item === "object") {
                    list.push({ id: key, ...item });
                  }
                });
              }
              callback(sortEntries(list));
            })
            .catch(() => {
              callback(this.readLocal());
            });
        }
      } else {
        callback(this.readLocal());
      }

      return () => {
        this.listeners.delete(callback);
      };
    }

    async submitScore(entry) {
      const payload = {
        playerName: String(entry.playerName || "Anonim").trim().slice(0, 40),
        companyName: String(entry.companyName || "Adsız Şirket").trim().slice(0, 40),
        score: Number(entry.score) || 0,
        accuracy: Number(entry.accuracy) || 0,
        correctCount: Number(entry.correctCount) || 0,
        totalQuestions: Number(entry.totalQuestions) || 12,
        avgTime: Number(entry.avgTime) || 0,
        rankTitle: String(entry.rankTitle || ""),
        shieldsUsed: Number(entry.shieldsUsed) || 0,
        timestamp: Date.now()
      };

      if (this.mode === "firebase" && this.dbRef) {
        try {
          const ref = await this.dbRef.push(payload);
          this.setConnectionState("connected");
          return { ok: true, mode: "firebase", id: ref.key };
        } catch (err) {
          console.warn("[ISO-27001] Firebase kayıt hatası, localStorage yedekleniyor:", err);
          const current = this.readLocal();
          const id = "local-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7);
          current.push({ id, ...payload });
          this.writeLocal(current);
          return { ok: true, mode: "local-fallback", id };
        }
      } else {
        const current = this.readLocal();
        const id = "local-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7);
        current.push({ id, ...payload });
        this.writeLocal(current);
        this.notifyListeners(current);
        return { ok: true, mode: "local", id };
      }
    }

    async clearScores() {
      if (this.mode === "firebase" && this.dbRef) {
        await this.dbRef.remove();
        return { ok: true, mode: "firebase" };
      }
      this.writeLocal([]);
      this.notifyListeners([]);
      return { ok: true, mode: "local" };
    }

    async seedDemoData() {
      const demo = [
        {
          id: "demo-1",
          playerName: "Elif Yılmaz",
          companyName: "KalkanTech A.Ş.",
          score: 2645,
          accuracy: 92,
          correctCount: 11,
          totalQuestions: 12,
          avgTime: 6.4,
          rankTitle: "CISO Patronu",
          shieldsUsed: 1,
          timestamp: Date.now() - 180000
        },
        {
          id: "demo-2",
          playerName: "Burak Kaya",
          companyName: "Anadolu FinTech",
          score: 2290,
          accuracy: 83,
          correctCount: 10,
          totalQuestions: 12,
          avgTime: 8.1,
          rankTitle: "CISO Patronu",
          shieldsUsed: 1,
          timestamp: Date.now() - 150000
        },
        {
          id: "demo-3",
          playerName: "Deniz Arslan",
          companyName: "Marmara Bulut",
          score: 1780,
          accuracy: 75,
          correctCount: 9,
          totalQuestions: 12,
          avgTime: 9.5,
          rankTitle: "Güvenlik Uzmanı",
          shieldsUsed: 0,
          timestamp: Date.now() - 120000
        },
        {
          id: "demo-4",
          playerName: "Caner Demir",
          companyName: "Boğaziçi Lojistik",
          score: 1040,
          accuracy: 58,
          correctCount: 7,
          totalQuestions: 12,
          avgTime: 11.8,
          rankTitle: "Stajyer Denetçi",
          shieldsUsed: 0,
          timestamp: Date.now() - 90000
        },
        {
          id: "demo-5",
          playerName: "Merve Öztürk",
          companyName: "Ege E-Ticaret",
          score: 410,
          accuracy: 42,
          correctCount: 5,
          totalQuestions: 12,
          avgTime: 14.3,
          rankTitle: "Şirket Hacklendi!",
          shieldsUsed: 0,
          timestamp: Date.now() - 60000
        }
      ];

      if (this.mode === "local") {
        const existing = this.readLocal();
        const merged = [...existing, ...demo];
        this.writeLocal(merged);
        this.notifyListeners(merged);
      }
    }
  }

  window.LeaderboardStore = new LeaderboardStore();
})();
