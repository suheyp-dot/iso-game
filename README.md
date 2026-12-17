# 🛡️ Şirketi Kurtar! – ISO 27001 Güvenlik Müfettişi

Üniversite sınıf sunumu için hazırlanmış, mobil öncelikli, gerçek zamanlı liderlik tablosuna sahip Türkçe ISO/IEC 27001 Ek-A etkileşimli web oyunu.

## 📁 Dosya Yapısı

- `index.html` — Ana uygulama (Giriş, Oyun, Sonuç ve Projeksiyon Liderlik Tablosu)
- `leaderboard/index.html` — `/leaderboard` yolunu `#leaderboard` görünümüne yönlendiren statik dosya
- `config.js` — `firebaseConfig`, sunucu sıfırlama PIN kodu (`1111`) ve oyun sabitleri
- `scenarios.js` — Yalnızca belirlenen 10 ISO 27001 kontrolünü kapsayan 12 adet 4 seçenekli vaka (4 Kolay, 4 Orta, 4 Zor)
- `storage.js` — Firebase Realtime Database (CDN) + otomatik `localStorage` yedek modu ve canlı bağlantı durumu takibi
- `audio.js` — Web Audio API ile sıfır bağımlılıklı ses efektleri
- `app.js` — Aşamalı zorluklu oyun motoru (45/55/65 sn, 100/150/250 taban puan), Fisher-Yates soru & şık karıştırma, seri/kalkan mekaniği, QR kod ve liderlik tablosu
- `styles.css` — Mobil öncelikli koyu siber güvenlik arayüzü ve projeksiyon düzeni

## 🔥 Firebase Realtime Database Kurulumu (Canlı Sınıf Modu)

1. [Firebase Console](https://console.firebase.google.com) üzerinden bir proje oluşturun.
2. **Build → Realtime Database → Create Database** adımından veritabanını açın.
3. **Project Settings → Your apps → Web (`</>`)** bölümünden `firebaseConfig` bilgilerinizi kopyalayın.
4. `config.js` dosyasının en üstündeki `firebaseConfig` alanına yapıştırın (`databaseURL` alanının dolu olduğundan emin olun).
5. Sınıf sunumu sırasında tüm öğrencilerin skor gönderebilmesi için Realtime Database **Rules** sekmesinde şu kuralları kullanabilirsiniz:

```json
{
  "rules": {
    "iso27001_leaderboard": {
      "scores": {
        ".read": true,
        ".write": true
      }
    }
  }
}
```

> **Not:** `config.js` içindeki değerler yer tutucu (`YOUR_...`) olarak bırakıldığında oyun otomatik olarak **Yerel Test Modu (`localStorage`)** ile çalışır. Aynı tarayıcıda bir sekmede oyunu oynayıp diğer sekmede `#leaderboard` açarak anlık test yapabilirsiniz.

## 🚀 Ücretsiz Yayınlama (Build Gerektirmez)

Bu proje saf HTML/CSS/JS dosyalarından oluşur (`npm build` gerekmez):

- **Vercel:** Klasörü sürükle-bırak yapın veya GitHub reposunu bağlayıp Framework Preset olarak `Other` seçin.
- **Netlify:** [app.netlify.com/drop](https://app.netlify.com/drop) sayfasına klasörü sürükleyip bırakın.
- **GitHub Pages:** Dosyaları repoya yükleyin ve **Settings → Pages → main / root** seçeneğini açın.

## 📽️ Sunum Günü Kullanımı

1. Projeksiyon bilgisayarında `https://siteniz.com/#leaderboard` (veya `/leaderboard`) adresini açın.
2. Test koşularından kalan skorları **🗑️ Sıfırla** butonuna basıp PIN (`1111`) girerek temizleyin.
3. Öğrenciler ekrandaki QR kodu telefonlarıyla okutup **Ad Soyad** ve **Şirket Adı** girerek oyuna anında başlar.
