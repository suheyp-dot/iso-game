/**
 * ============================================================================
 *  ŞİRKETİ KURTAR! – ISO 27001 GÜVENLİK MÜFETTİŞİ
 *  Yapılandırma Dosyası (Firebase + Aşamalı Zorluk ve Oyun Ayarları)
 * ============================================================================
 *
 *  FIREBASE KURULUMU (Canlı Sınıf Liderlik Tablosu İçin):
 *  - Firebase Console > Project Settings > Web App üzerinden aldığınız
 *    `firebaseConfig` değerlerini aşağıya yapıştırın.
 *  - Değerler geçerli olduğunda üstteki bağlantı rozeti otomatik olarak
 *    "Canlı Bağlantı Aktif (Firebase)" durumuna geçer.
 *  - Yer tutucu ("YOUR_...") bırakılırsa yerel test için otomatik olarak
 *    "Yerel Test Modu (localStorage)" aktif olur.
 */

window.APP_CONFIG = {
  // ==========================================================================
  //  FIREBASE CONFIG — Kendi Firebase proje bilgilerinizi buraya yapıştırın
  // ==========================================================================
  firebaseConfig: {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    databaseURL: "https://YOUR_PROJECT_ID-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
  },

  // Realtime Database içinde skorların kaydedileceği ana düğüm
  firebaseScoresPath: "iso27001_leaderboard/scores",

  // Sunucu / Öğretim Görevlisi Sıfırlama (Reset) PIN Kodu
  hostPin: "1111",

  // Aşamalı Zorluk Seviyeleri (Sorular 1–4 Kolay, 5–8 Orta, 9–12 Zor)
  difficultyTiers: {
    easy: {
      key: "easy",
      label: "Kolay",
      badgeText: "KOLAY",
      basePoints: 100,
      durationSec: 45,
      cssClass: "diff-easy"
    },
    medium: {
      key: "medium",
      label: "Orta",
      badgeText: "ORTA",
      basePoints: 150,
      durationSec: 55,
      cssClass: "diff-medium"
    },
    hard: {
      key: "hard",
      label: "Zor",
      badgeText: "ZOR",
      basePoints: 250,
      durationSec: 65,
      cssClass: "diff-hard"
    }
  },

  // Oyun Mekaniği Sabitleri
  game: {
    startingScore: 500,
    maxProgressScore: 3000,
    maxSpeedBonus: 50,
    wrongPenalty: 100,
    streakForShield: 3,
    feedbackDurationMs: 2600,
    shuffleWithinTiers: true,
    shuffleOptions: true
  }
};
