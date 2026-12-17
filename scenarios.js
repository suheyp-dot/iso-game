/**
 * ============================================================================
 *  ISO/IEC 27001 EK-A 4 SEÇENEKLİ VAKA SENARYOLARI (12 Vaka — 3 Zorluk Katmanı)
 *  Sıkı Kapsam: Yalnızca A.9.3.1, A.9.4.1, A.9.4.2, A.13.2.1, A.13.2.2,
 *  A.13.2.3, A.13.2.4, A.14.2.7, A.14.2.8, A.14.2.9 kontrolleri.
 *
 *  Katmanlar:
 *  - 1–4.  Sorular: Kolay (easy)   -> +100 Taban Puan | 45 sn
 *  - 5–8.  Sorular: Orta  (medium) -> +150 Taban Puan | 55 sn
 *  - 9–12. Sorular: Zor   (hard)   -> +250 Taban Puan | 65 sn
 *
 *  NOT: Her sorunun 4 seçeneği yüklenirken Fisher-Yates ile karıştırılır.
 * ============================================================================
 */

window.GAME_SCENARIOS = [
  // ==========================================================================
  //  KOLAY (EASY) — 4 Vaka (+100 Taban Puan, 45 Saniye)
  // ==========================================================================
  {
    id: "easy-1",
    difficulty: "easy",
    controlCode: "A.9.3.1",
    controlTitle: "Gizli Kimlik Doğrulama Bilgisinin Kullanımı",
    department: "Muhasebe Departmanı",
    icon: "🔑",
    scenario:
      "Muhasebe uzmanı Selin, karmaşık şirket parolasını unutmamak için sarı bir yapışkan nota yazıp monitörünün kenarına yapıştırdı. Güvenlik müfettişi olarak en doğru karar nedir?",
    options: [
      {
        text: "Notu derhal imha ettirmek, parolayı değiştirtmek ve kurumsal parola yöneticisi kullanımını zorunlu kılmak.",
        isCorrect: true
      },
      {
        text: "Notu monitörün arkasındaki görünmeyen bir noktaya yapıştırmasını istemek.",
        isCorrect: false
      },
      {
        text: "Odaya yalnızca departman çalışanları girebildiği için mevcut duruma müdahale etmemek.",
        isCorrect: false
      },
      {
        text: "Unutmaması için parolayı daha kısa ve kolay hatırlanır bir kelimeyle değiştirmesine izin vermek.",
        isCorrect: false
      }
    ],
    explanation:
      "A.9.3.1 gereği parolalar gizli kimlik doğrulama bilgisidir; açıkta yazılı bırakılamaz, paylaşılamaz ve güvenli biçimde saklanmalıdır."
  },
  {
    id: "easy-2",
    difficulty: "easy",
    controlCode: "A.9.4.1",
    controlTitle: "Bilgiye Erişimin Kısıtlanması",
    department: "Satış & İnsan Kaynakları",
    icon: "📂",
    scenario:
      "Satış temsilcisi Mert, kurumsal ortak ağ klasöründe tüm çalışanların maaş bordrolarını içeren İK dosyasına kendi hesabıyla erişebildiğini fark etti. ISO 27001'e göre hangi aksiyon alınmalıdır?",
    options: [
      {
        text: "İK klasörüne erişim yetkilerini yalnızca yetkili İK personeliyle sınırlandırmak (en az yetki ilkesi).",
        isCorrect: true
      },
      {
        text: "Mert'ten dosyayı kimseyle paylaşmayacağına dair sözlü taahhüt alıp erişimi açık bırakmak.",
        isCorrect: false
      },
      {
        text: "Dosya adını anlaşılmaz bir kodla değiştirerek aynı ortak klasörde tutmaya devam etmek.",
        isCorrect: false
      },
      {
        text: "Herkesin kendi bordrosunu görebilmesi için klasörü tüm şirkete salt-okunur olarak açmak.",
        isCorrect: false
      }
    ],
    explanation:
      "A.9.4.1 kapsamında bilgiye ve uygulamalara erişim yalnızca iş gereksinimine uygun yetkili kişilerle kısıtlanmalıdır."
  },
  {
    id: "easy-3",
    difficulty: "easy",
    controlCode: "A.13.2.3",
    controlTitle: "Elektronik Mesajlaşma",
    department: "Müşteri Hizmetleri",
    icon: "💬",
    scenario:
      "Çağrı merkezi ekibi, acil işlemleri hızlandırmak için müşterilerin T.C. kimlik ve sözleşme bilgilerini kişisel WhatsApp grubundan paylaşmak istiyor. En uygun karar hangisidir?",
    options: [
      {
        text: "Kişisel mesajlaşma grubunu yasaklayıp verileri yalnızca kurum onaylı, şifreli iletişim kanallarından iletmek.",
        isCorrect: true
      },
      {
        text: "Mesajların 24 saat sonra otomatik silinmesi ayarını açarak WhatsApp grubuna izin vermek.",
        isCorrect: false
      },
      {
        text: "Grubu yalnızca ekip liderlerinin yazabileceği şekilde kilitleyip müşteri verilerini oradan paylaşmak.",
        isCorrect: false
      },
      {
        text: "Müşteri bilgilerini metin yerine ekran görüntüsü olarak atarak aramalarda çıkmasını engellemek.",
        isCorrect: false
      }
    ],
    explanation:
      "A.13.2.3, elektronik mesajlaşmada aktarılan hassas kurumsal bilgilerin onaylı ve şifreli kanallarla korunmasını şart koşar."
  },
  {
    id: "easy-4",
    difficulty: "easy",
    controlCode: "A.13.2.4",
    controlTitle: "Gizlilik ya da İfşa Etmeme Anlaşmaları (NDA)",
    department: "İnsan Kaynakları",
    icon: "📜",
    scenario:
      "Yazılım ekibine 3 aylık dönem için yeni bir üniversite stajyeri başlıyor ve gizli proje dokümanlarına erişecek. İşe başlamadan önce hangi adım zorunludur?",
    options: [
      {
        text: "Herhangi bir gizli bilgiye erişim verilmeden önce hukuki geçerliliği olan Gizlilik Sözleşmesi (NDA) imzalatmak.",
        isCorrect: true
      },
      {
        text: "Stajyer kadrolu personel olmadığı ve kısa süre kalacağı için NDA sürecini atlamak.",
        isCorrect: false
      },
      {
        text: "Gizlilik sözleşmesini staj bitimindeki çıkış mülakatı sırasında toplu olarak imzalatmak.",
        isCorrect: false
      },
      {
        text: "Yöneticiye e-posta ile 'bilgileri paylaşmayacağım' yazmasını resmi sözleşme yerine saymak.",
        isCorrect: false
      }
    ],
    explanation:
      "A.13.2.4 gereği çalışanlar, stajyerler ve harici taraflar gizli bilgilere erişim almadan önce NDA imzalamalıdır."
  },

  // ==========================================================================
  //  ORTA (MEDIUM) — 4 Vaka (+150 Taban Puan, 55 Saniye)
  // ==========================================================================
  {
    id: "medium-1",
    difficulty: "medium",
    controlCode: "A.9.4.2",
    controlTitle: "Güvenli Oturum Açma Prosedürleri",
    department: "BT Güvenlik Ekibi",
    icon: "🔐",
    scenario:
      "Kurumsal web portalının yeni oturum açma ekranı tasarlanıyor. Aşağıdaki yapılandırmalardan hangisi A.9.4.2 (Güvenli Oturum Açma Prosedürleri) kontrolü ile tam uyumludur?",
    options: [
      {
        text: "Parolayı maskelemek, 5 hatalı denemede hesabı geçici kilitlemek, 2FA uygulamak ve genel hata mesajı göstermek.",
        isCorrect: true
      },
      {
        text: "Kullanıcı deneyimi için 'Bu e-posta kayıtlı ancak parolanız yanlış' şeklinde ayrıntılı hata mesajı göstermek.",
        isCorrect: false
      },
      {
        text: "Giriş ekranının alt kısmında sunucu yazılım sürümünü ve veritabanı türünü açıkça göstermek.",
        isCorrect: false
      },
      {
        text: "İş akışını yavaşlatmamak adına hatalı giriş kilidini kaldırıp yalnızca uzun parola zorunluluğu koymak.",
        isCorrect: false
      }
    ],
    explanation:
      "A.9.4.2; parola maskeleme, başarısız giriş sınırlandırması, iki faktörlü doğrulama (2FA) ve saldırgana ipucu vermeyen genel hata mesajlarını zorunlu kılar."
  },
  {
    id: "medium-2",
    difficulty: "medium",
    controlCode: "A.13.2.1",
    controlTitle: "Bilgi Transfer Politikaları ve Prosedürleri",
    department: "Finans Departmanı",
    icon: "💾",
    scenario:
      "Finans analisti Kerem, gizli yıllık bütçe raporunu denetim firmasına ulaştırmak için dosyayı kendi şifresiz kişisel USB belleğine kopyalamak istiyor. Doğru prosedür nedir?",
    options: [
      {
        text: "Kurumsal bilgi transfer politikasına uygun şifreli aktarım kanalını veya donanım şifreli onaylı kurumsal medyayı kullanmak.",
        isCorrect: true
      },
      {
        text: "Kişisel USB bellekteki dosyayı sıkıştırıp adını 'Taslak' olarak gizleyerek teslim etmek.",
        isCorrect: false
      },
      {
        text: "Raporu kurye ile kapalı zarfta göndereceği için şifreleme yapmadan kişisel USB'yi kullanmak.",
        isCorrect: false
      },
      {
        text: "Dosyayı kendi kişisel bulut hesabına yükleyip paylaşım bağlantısını denetçiye SMS ile göndermek.",
        isCorrect: false
      }
    ],
    explanation:
      "A.13.2.1 tüm bilgi transfer türleri için resmi transfer politikalarının, şifrelemenin ve onaylı taşıma prosedürlerinin uygulanmasını gerektirir."
  },
  {
    id: "medium-3",
    difficulty: "medium",
    controlCode: "A.13.2.2",
    controlTitle: "Bilgi Transferindeki Anlaşmalar",
    department: "Hukuk & Operasyon",
    icon: "🤝",
    scenario:
      "Şirket, günlük müşteri teslimat verilerini yeni anlaşılan harici bir lojistik firmasıyla API üzerinden paylaşmaya hazırlanıyor. Canlı veri akışı başlamadan önce hangi adım şarttır?",
    options: [
      {
        text: "Güvenlik standartlarını, taraf sorumluluklarını ve ihlal bildirimi kurallarını içeren resmi Bilgi Transfer Anlaşması imzalamak.",
        isCorrect: true
      },
      {
        text: "HTTPS üzerinden API bağlantısı şifreli olduğu için ek anlaşma yapmadan veri aktarımını hemen başlatmak.",
        isCorrect: false
      },
      {
        text: "Lojistik firmasının ticaret sicil kaydını ve vergi levhasını tedarikçi dosyasına eklemeyi yeterli görmek.",
        isCorrect: false
      },
      {
        text: "Veri akışını başlatıp yalnızca bir veri sızıntısı yaşanırsa sonradan ek protokol hazırlamak.",
        isCorrect: false
      }
    ],
    explanation:
      "A.13.2.2, harici taraflarla kurumsal bilgi aktarımından önce güvenli aktarım şartlarını belirleyen resmi anlaşmaların yapılmasını gerektirir."
  },
  {
    id: "medium-4",
    difficulty: "medium",
    controlCode: "A.14.2.8",
    controlTitle: "Sistem Güvenlik Testi",
    department: "Siber Güvenlik & Yazılım",
    icon: "🛡️",
    scenario:
      "Yeni geliştirilen e-ticaret ödeme modülünün fonksiyonel testleri tamamlandı ve pazarlama ekibi acil lansman talep ediyor. ISO 27001'e göre en doğru karar nedir?",
    options: [
      {
        text: "Canlıya alımı bekletip test ortamında zafiyet taraması ve sızma (penetrasyon) testi tamamladıktan sonra yayınlamak.",
        isCorrect: true
      },
      {
        text: "Fonksiyonel testler geçtiği için sistemi canlıya alıp güvenlik testini bir sonraki güncellemeye ertelemek.",
        isCorrect: false
      },
      {
        text: "Ödeme sayfasında geçerli SSL sertifikası bulunduğunu doğrulayıp ek güvenlik testi yapmadan yayına almak.",
        isCorrect: false
      },
      {
        text: "Zaman kazanmak için sızma testini doğrudan canlı üretim ortamında gerçek müşteri verileriyle yürütmek.",
        isCorrect: false
      }
    ],
    explanation:
      "A.14.2.8, yeni sistemlerin ve modüllerin canlı ortama alınmadan önce mutlaka güvenlik testlerinden geçirilmesini zorunlu kılar."
  },

  // ==========================================================================
  //  ZOR (HARD — Karmaşık Uç Vakalar) — 4 Vaka (+250 Taban Puan, 65 Saniye)
  // ==========================================================================
  {
    id: "hard-1",
    difficulty: "hard",
    controlCode: "A.14.2.7",
    controlTitle: "Dışarıdan Sağlanan Geliştirme",
    department: "Yazılım Yönetimi & Tedarik",
    icon: "🏗️",
    scenario:
      "Mobil bankacılık uygulaması dış bir yazılım ajansına yaptırıldı. Ajans, 'ISO 27001 sertifikamız var, kod güvende' diyerek kaynak kodu incelemesi olmadan derlenmiş paketi doğrudan yayına almayı öneriyor. En doğru karar nedir?",
    options: [
      {
        text: "Ajansın sertifikasına rağmen geliştirme sürecini sözleşmesel güvenlik kriterleri ve bağımsız kod/güvenlik denetimiyle bizzat doğrulamak.",
        isCorrect: true
      },
      {
        text: "Ajansın geçerli ISO 27001 sertifikası hukuki güvence sunduğu için ek kod denetimi yapmadan paketi onaylamak.",
        isCorrect: false
      },
      {
        text: "Ajans geliştiricilerine canlı üretim sunucusuna yönetici erişimi verip olası hataları orada düzeltmelerini sağlamak.",
        isCorrect: false
      },
      {
        text: "Yalnızca uygulama arayüzünü inceleyip arka uç kod güvenliğini tamamen harici tedarikçinin sorumluluğuna bırakmak.",
        isCorrect: false
      }
    ],
    explanation:
      "A.14.2.7 gereği dışarıdan sağlanan yazılım geliştirme faaliyetleri kurum tarafından aktif biçimde izlenmeli, denetlenmeli ve doğrulanmalıdır."
  },
  {
    id: "hard-2",
    difficulty: "hard",
    controlCode: "A.14.2.9",
    controlTitle: "Sistem Kabul Testi",
    department: "Ürün Yönetimi & BT",
    icon: "🧪",
    scenario:
      "Büyük ERP güncellemesinde sızma testi geçti ancak önceden belirlenen Kullanıcı Kabul Testi (UAT) kriterlerinden 'rol bazlı yetki doğrulaması' ve 'yük altında oturum kararlılığı' henüz yapılmadı. Proje yöneticisi canlıya geçiş onayı istiyor. Ne yapılmalıdır?",
    options: [
      {
        text: "Tanımlanan tüm kabul kriterleri test edilip resmi sistem kabul onayı verilene kadar canlıya geçişi reddetmek.",
        isCorrect: true
      },
      {
        text: "Güvenlik testi başarıyla geçtiği için kalan UAT adımlarını canlı ortamda ilk hafta kullanıcı geri bildirimleriyle izlemek.",
        isCorrect: false
      },
      {
        text: "Proje yöneticisinden risk kabul e-postası alarak UAT aşamasını atlayıp güncellemeyi gece yarısı yayınlamak.",
        isCorrect: false
      },
      {
        text: "Kabul testi listesini sonradan daraltarak yalnızca tamamlanan testleri resmi zorunlu kapsam olarak güncellemek.",
        isCorrect: false
      }
    ],
    explanation:
      "A.14.2.9, yeni sistemler ve büyük yükseltmeler için önceden belirlenmiş kabul kriterlerinin eksiksiz test edilip onaylanmasını şart koşar."
  },
  {
    id: "hard-3",
    difficulty: "hard",
    controlCode: "A.9.3.1",
    controlTitle: "Gizli Kimlik Doğrulama Bilgisinin Kullanımı",
    department: "BT Operasyon & Denetim",
    icon: "⚡",
    scenario:
      "Gece yaşanan kritik bir sunucu arızasında kıdemli sistem yöneticisi izindedir. Nöbetçi uzman, arızayı hızlıca çözmek için yöneticinin kişisel yönetici parolasını ve 2FA kodunu telefonla alıp giriş yapmak istiyor. En doğru ISO 27001 kararı hangisidir?",
    options: [
      {
        text: "Kişisel kimlik doğrulama bilgilerinin paylaşımını reddedip nöbetçi uzmanın kendi hesabına denetimli ve süreli acil erişim tanımlamak.",
        isCorrect: true
      },
      {
        text: "İş sürekliliği öncelikli olduğu için parolayı telefonla alıp arıza çözüldükten bir hafta sonra değiştirmek.",
        isCorrect: false
      },
      {
        text: "SMS yerine sesli arama üzerinden tek seferlik 2FA kodunu paylaştırarak hesap paylaşımını güvenli saymak.",
        isCorrect: false
      },
      {
        text: "Tüm nöbetçi ekibin ortak kullanabileceği, tek parolalı kalıcı bir 'AcilAdmin' hesabı açıp ekipte paylaşmak.",
        isCorrect: false
      }
    ],
    explanation:
      "A.9.3.1 kapsamında kişisel kimlik doğrulama bilgileri acil durumlarda dahi paylaşılamaz; izlenebilir bireysel yetkilendirme uygulanmalıdır."
  },
  {
    id: "hard-4",
    difficulty: "hard",
    controlCode: "A.9.4.1",
    controlTitle: "Bilgiye Erişimin Kısıtlanması",
    department: "İç Denetim & BT",
    icon: "🕵️",
    scenario:
      "Finans departmanından Pazarlama ekibine geçen Deniz'in eski banka ödeme ve mali rapor ekranı yetkileri 6 ay sonra hâlâ aktiftir. Yönetici 'güvenilir çalışanımız, bazen eski ekibe destek oluyor' diyor. En doğru denetim kararı nedir?",
    options: [
      {
        text: "Görev değişikliğiyle birlikte eski finans yetkilerini derhal kaldırmak ve erişimi yalnızca yeni pazarlama göreviyle sınırlandırmak.",
        isCorrect: true
      },
      {
        text: "Çalışan kurum içinde kaldığı ve geçerli NDA sözleşmesi bulunduğu için eski erişim haklarını açık bırakmak.",
        isCorrect: false
      },
      {
        text: "Eski yetkileri kaldırmayıp yalnızca yılda bir kez yöneticiye e-posta ile hatırlatma bildirimi göndermek.",
        isCorrect: false
      },
      {
        text: "Eski ekibe destek verebilmesi için yeni pazarlama profiline finans yetkisini kalıcı istisna olarak eklemek.",
        isCorrect: false
      }
    ],
    explanation:
      "A.9.4.1, bilgiye erişimin güncel görev tanımına göre kısıtlanmasını ve görev değişikliklerinde gereksiz yetki birikiminin önlenmesini gerektirir."
  }
];
