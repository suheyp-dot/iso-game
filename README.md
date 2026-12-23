# 🛡️ Şirketi Kurtar! – ISO 27001 Güvenlik Müfettişi

Üniversite sınıf sunumu için geliştirilmiş, **Kahoot tarzı senkronize akışlı**, **SHA-256 güvenlik korumalı** ve **Firebase Realtime Database** destekli mobil öncelikli Türkçe ISO/IEC 27001 web oyunu.

## 🔐 Güvenlik Önlemleri

- **SHA-256 Hash'li Yönetici PIN'i:** Yönetici PIN'i düz metin olarak saklanmaz; `config.js` yalnızca SHA-256 özetini (`adminPinHash`) tutar. (Varsayılan PIN: `27001`).
- **SHA-256 Cevap Doğrulama:** `scenarios.js` içinde `correctIndex` veya `isCorrect` alanı yoktur. Doğru cevaplar Web Crypto API (`crypto.subtle.digest`) ile `SHA-256(id + ":" + secenekMetni)` üzerinden doğrulanır.
- **Sıkı XSS Koruması:** Oyuncu adı, şirket adı ve oda kodları hiçbir zaman `innerHTML` ile yazılmaz; yalnızca `textContent` kullanılır ve girdiler harf, rakam, boşluk (en fazla 25 karakter) ile sınırlandırılır.
- **Anti-Duplicate / Anti-Replay:** Oyun başladığında (`status !== "lobby"`) oda kilitlenir. `{ roomCode, playerId }` bilgisi `localStorage`'da tutulur; sayfa yenilendiğinde oyuncu kopya oluşturmadan mevcut soruya güvenle yeniden bağlanır.

## 📁 Dosya Yapısı

- `index.html` — Mobil oyuncu akışı (Lobi, Senkronize Soru, Kilitli Bekleme, Reveal, Final) & Projeksiyon Yönetici Paneli
- `leaderboard/index.html` — `/leaderboard` yolunu `#leaderboard` yönetici paneline yönlendirir
- `config.js` — `firebaseConfig`, `adminPinHash` (SHA-256), GitHub Pages QR taban URL'si ve 45/55/65 sn zorluk ayarları
- `security.js` — Web Crypto API `SHA-256` doğrulama ve sıkı girdi temizleme yardımcıları
- `scenarios.js` — Yalnızca belirlenen 10 ISO 27001 kontrolünü kapsayan 12 vaka (4 Kolay, 4 Orta, 4 Zor, yalnızca `answerHash`)
- `minigames.js` — 5 mobil öncelikli, dokunmatik inline-SVG mini oyun (Ağ Yapbozu, Ofis Risk Avı, Sunucu & Yedekleme, Yayın Hattı, Oltalama Avcısı)
- `storage.js` — `/rooms/{roomCode}` Kahoot durum makinesi (`mode: quiz | games | hybrid`, `lobby` → `playing` → `finished`) + `localStorage` yerel test modu
- `audio.js` — Web Audio API ses efektleri
- `app.js` — Senkronize sınıf oyun motoru ve sıfır `innerHTML` projeksiyon/telefon arayüzü
- `styles.css` — Flexbox/Grid tabanlı koyu siber güvenlik arayüzü

## 🔥 Firebase Realtime Database Kuralları

```json
{
  "rules": {
    "rooms": {
      ".read": true,
      ".write": true
    }
  }
}
```

## 📽️ Sunum Akışı (Kahoot Tarzı)

1. Projeksiyonda `https://suheyp-dot.github.io/iso-game/#leaderboard` adresini açıp yönetici PIN'i ile giriş yapın.
2. **➕ Yeni Oda Oluştur** butonuna tıklayın (`status: "lobby"`). Öğrenciler QR kodu okutup lobiye katılır.
3. **▶️ Oyunu Başlat** butonuna tıklayın: oda kilitlenir ve 1. soru tüm telefonlarda eş zamanlı açılır (`45 / 55 / 65 sn`).
4. Oyuncular cevap verdikçe ekranları kilitlenir ve projeksiyonda `Cevaplayanlar: X / Y` canlı artar.
5. Süre dolduğunda, herkes cevapladığında veya **👁️ Cevabı Göster** tıklandığında doğru cevap, ISO 27001 açıklaması ve **Güncel İlk 5** açıklanır.
6. **⏭️ Sonraki Soru** ile sınıfı birlikte ilerletin veya istediğiniz anda **🏁 Oyunu Bitir / Sonuçları Göster** ile final podyumunu açın.
