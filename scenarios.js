/**
 * ============================================================================
 *  ISO/IEC 27001 EK-A 4 SEÇENEKLİ VAKA SENARYOLARI (12 Vaka — 3 Zorluk Katmanı)
 *  Sıkı Kapsam: Yalnızca A.9.3.1, A.9.4.1, A.9.4.2, A.13.2.1, A.13.2.2,
 *  A.13.2.3, A.13.2.4, A.14.2.7, A.14.2.8, A.14.2.9 kontrolleri.
 *
 *  GÜVENLİK: Doğru cevap indeksi veya bayrağı düz metin olarak SAKLANMAZ.
 *  Her soru yalnızca `SHA-256(id + ":" + doğruSeçenekMetni)` özetini taşır
 *  ve Web Crypto API (`crypto.subtle.digest`) ile doğrulanır.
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
    icon: "key",
    scenario:
      "Muhasebe uzmanı Selin, karmaşık şirket parolasını unutmamak için sarı bir yapışkan nota yazıp monitörünün kenarına yapıştırdı. Güvenlik müfettişi olarak en doğru karar nedir?",
    options: [
      "Notu monitörün arkasındaki görünmeyen bir noktaya yapıştırmasını istemek.",
      "Odaya yalnızca departman çalışanları girebildiği için mevcut duruma müdahale etmemek.",
      "Notu derhal imha ettirmek, parolayı değiştirtmek ve kurumsal parola yöneticisi kullanımını zorunlu kılmak.",
      "Unutmaması için parolayı daha kısa ve kolay hatırlanır bir kelimeyle değiştirmesine izin vermek."
    ],
    answerHash: "917d8a905c57d1e4f76af98dfd085ac66b25efe88e531d8e99198ab63cefcbd0",
    explanation:
      "A.9.3.1 gereği parolalar gizli kimlik doğrulama bilgisidir; açıkta yazılı bırakılamaz, paylaşılamaz ve güvenli biçimde saklanmalıdır.",
    takeaway: "Parolalar kağıda yazılamaz; daima güvenli parola yöneticisinde saklanmalıdır."
  },
  {
    id: "easy-2",
    difficulty: "easy",
    controlCode: "A.9.4.1",
    controlTitle: "Bilgiye Erişimin Kısıtlanması",
    department: "Satış & İnsan Kaynakları",
    icon: "folder",
    scenario:
      "Satış temsilcisi Mert, kurumsal ortak ağ klasöründe tüm çalışanların maaş bordrolarını içeren İK dosyasına kendi hesabıyla erişebildiğini fark etti. ISO 27001'e göre hangi aksiyon alınmalıdır?",
    options: [
      "Mert'ten dosyayı kimseyle paylaşmayacağına dair sözlü taahhüt alıp erişimi açık bırakmak.",
      "İK klasörüne erişim yetkilerini yalnızca yetkili İK personeliyle sınırlandırmak (en az yetki ilkesi).",
      "Dosya adını anlaşılmaz bir kodla değiştirerek aynı ortak klasörde tutmaya devam etmek.",
      "Herkesin kendi bordrosunu görebilmesi için klasörü tüm şirkete salt-okunur olarak açmak."
    ],
    answerHash: "49fe848cc42342d13a4240dc4600a884b8a6847af0a5d7bca8991df4c49e2acd",
    explanation:
      "A.9.4.1 kapsamında bilgiye ve uygulamalara erişim yalnızca iş gereksinimine uygun yetkili kişilerle kısıtlanmalıdır.",
    takeaway: "Hassas dosyalara yalnızca görev gereği yetkili personel erişebilmelidir."
  },
  {
    id: "easy-3",
    difficulty: "easy",
    controlCode: "A.13.2.3",
    controlTitle: "Elektronik Mesajlaşma",
    department: "Müşteri Hizmetleri",
    icon: "message-square",
    scenario:
      "Çağrı merkezi ekibi, acil işlemleri hızlandırmak için müşterilerin T.C. kimlik ve sözleşme bilgilerini kişisel WhatsApp grubundan paylaşmak istiyor. En uygun karar hangisidir?",
    options: [
      "Mesajların 24 saat sonra otomatik silinmesi ayarını açarak WhatsApp grubuna izin vermek.",
      "Grubu yalnızca ekip liderlerinin yazabileceği şekilde kilitleyip müşteri verilerini oradan paylaşmak.",
      "Müşteri bilgilerini metin yerine ekran görüntüsü olarak atarak aramalarda çıkmasını engellemek.",
      "Kişisel mesajlaşma grubunu yasaklayıp verileri yalnızca kurum onaylı, şifreli iletişim kanallarından iletmek."
    ],
    answerHash: "88ec0583d3977337f4cb4547e39057a12c4b880a4a3eb77a4bba25a8aaa942da",
    explanation:
      "A.13.2.3, elektronik mesajlaşmada aktarılan hassas kurumsal bilgilerin onaylı ve şifreli kanallarla korunmasını şart koşar.",
    takeaway: "Müşteri verileri kişisel sohbet uygulamalarından değil şifreli kurumsal kanallardan iletilir."
  },
  {
    id: "easy-4",
    difficulty: "easy",
    controlCode: "A.13.2.4",
    controlTitle: "Gizlilik ya da İfşa Etmeme Anlaşmaları (NDA)",
    department: "İnsan Kaynakları",
    icon: "file-text",
    scenario:
      "Yazılım ekibine 3 aylık dönem için yeni bir üniversite stajyeri başlıyor ve gizli proje dokümanlarına erişecek. İşe başlamadan önce hangi adım zorunludur?",
    options: [
      "Herhangi bir gizli bilgiye erişim verilmeden önce hukuki geçerliliği olan Gizlilik Sözleşmesi (NDA) imzalatmak.",
      "Stajyer kadrolu personel olmadığı ve kısa süre kalacağı için NDA sürecini atlamak.",
      "Gizlilik sözleşmesini staj bitimindeki çıkış mülakatı sırasında toplu olarak imzalatmak.",
      "Yöneticiye e-posta ile 'bilgileri paylaşmayacağım' yazmasını resmi sözleşme yerine saymak."
    ],
    answerHash: "63e44c6d2a9950549724773a99931f2b57b95764ddb2bd71216a14e869f7c80e",
    explanation:
      "A.13.2.4 gereği çalışanlar, stajyerler ve harici taraflar gizli bilgilere erişim almadan önce NDA imzalamalıdır.",
    takeaway: "Stajyer ve harici taraflar veri erişimi öncesinde mutlaka NDA imzalamalıdır."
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
    icon: "lock",
    scenario:
      "Kurumsal web portalının yeni oturum açma ekranı tasarlanıyor. Aşağıdaki yapılandırmalardan hangisi A.9.4.2 (Güvenli Oturum Açma Prosedürleri) kontrolü ile tam uyumludur?",
    options: [
      "Kullanıcı deneyimi için 'Bu e-posta kayıtlı ancak parolanız yanlış' şeklinde ayrıntılı hata mesajı göstermek.",
      "Giriş ekranının alt kısmında sunucu yazılım sürümünü ve veritabanı türünü açıkça göstermek.",
      "Parolayı maskelemek, 5 hatalı denemede hesabı geçici kilitlemek, 2FA uygulamak ve genel hata mesajı göstermek.",
      "İş akışını yavaşlatmamak adına hatalı giriş kilidini kaldırıp yalnızca uzun parola zorunluluğu koymak."
    ],
    answerHash: "fb34100f16306ab1911e8f1a86e6331979798cd21103dfd20fdf400bdd67712e",
    explanation:
      "A.9.4.2; parola maskeleme, başarısız giriş sınırlandırması, iki faktörlü doğrulama (2FA) ve saldırgana ipucu vermeyen genel hata mesajlarını zorunlu kılar.",
    takeaway: "Güvenli giriş için 2FA, deneme sınırı, maskeleme ve genel hata mesajı şarttır."
  },
  {
    id: "medium-2",
    difficulty: "medium",
    controlCode: "A.13.2.1",
    controlTitle: "Bilgi Transfer Politikaları ve Prosedürleri",
    department: "Finans Departmanı",
    icon: "hard-drive",
    scenario:
      "Finans analisti Kerem, gizli yıllık bütçe raporunu denetim firmasına ulaştırmak için dosyayı kendi şifresiz kişisel USB belleğine kopyalamak istiyor. Doğru prosedür nedir?",
    options: [
      "Kişisel USB bellekteki dosyayı sıkıştırıp adını 'Taslak' olarak gizleyerek teslim etmek.",
      "Raporu kurye ile kapalı zarfta göndereceği için şifreleme yapmadan kişisel USB'yi kullanmak.",
      "Dosyayı kendi kişisel bulut hesabına yükleyip paylaşım bağlantısını denetçiye SMS ile göndermek.",
      "Kurumsal bilgi transfer politikasına uygun şifreli aktarım kanalını veya donanım şifreli onaylı kurumsal medyayı kullanmak."
    ],
    answerHash: "98624221b9bfb3327977311902d9ea9784f27f7d72741afc1bdb33bc3113568b",
    explanation:
      "A.13.2.1 tüm bilgi transfer türleri için resmi transfer politikalarının, şifrelemenin ve onaylı taşıma prosedürlerinin uygulanmasını gerektirir.",
    takeaway: "Kurumsal veri transferi daima şifreli kanal veya onaylı şifreli medya ile yapılır."
  },
  {
    id: "medium-3",
    difficulty: "medium",
    controlCode: "A.13.2.2",
    controlTitle: "Bilgi Transferindeki Anlaşmalar",
    department: "Hukuk & Operasyon",
    icon: "handshake",
    scenario:
      "Şirket, günlük müşteri teslimat verilerini yeni anlaşılan harici bir lojistik firmasıyla API üzerinden paylaşmaya hazırlanıyor. Canlı veri akışı başlamadan önce hangi adım şarttır?",
    options: [
      "HTTPS üzerinden API bağlantısı şifreli olduğu için ek anlaşma yapmadan veri aktarımını hemen başlatmak.",
      "Güvenlik standartlarını, taraf sorumluluklarını ve ihlal bildirimi kurallarını içeren resmi Bilgi Transfer Anlaşması imzalamak.",
      "Lojistik firmasının ticaret sicil kaydını ve vergi levhasını tedarikçi dosyasına eklemeyi yeterli görmek.",
      "Veri akışını başlatıp yalnızca bir veri sızıntısı yaşanırsa sonradan ek protokol hazırlamak."
    ],
    answerHash: "cb5ccd192db4c9ead31a59a76ebc11e0a914c1f536064e79ce64be602558b81e",
    explanation:
      "A.13.2.2, harici taraflarla kurumsal bilgi aktarımından önce güvenli aktarım şartlarını belirleyen resmi anlaşmaların yapılmasını gerektirir.",
    takeaway: "Dış taraflarla veri paylaşımı başlamadan önce resmi Bilgi Transfer Anlaşması imzalanır."
  },
  {
    id: "medium-4",
    difficulty: "medium",
    controlCode: "A.14.2.8",
    controlTitle: "Sistem Güvenlik Testi",
    department: "Siber Güvenlik & Yazılım",
    icon: "shield-check",
    scenario:
      "Yeni geliştirilen e-ticaret ödeme modülünün fonksiyonel testleri tamamlandı ve pazarlama ekibi acil lansman talep ediyor. ISO 27001'e göre en doğru karar nedir?",
    options: [
      "Canlıya alımı bekletip test ortamında zafiyet taraması ve sızma (penetrasyon) testi tamamladıktan sonra yayınlamak.",
      "Fonksiyonel testler geçtiği için sistemi canlıya alıp güvenlik testini bir sonraki güncellemeye ertelemek.",
      "Ödeme sayfasında geçerli SSL sertifikası bulunduğunu doğrulayıp ek güvenlik testi yapmadan yayına almak.",
      "Zaman kazanmak için sızma testini doğrudan canlı üretim ortamında gerçek müşteri verileriyle yürütmek."
    ],
    answerHash: "b1235f86f489b87e899c9968b4a3b21634aa28bbc65dd0de24115bea1d7534b4",
    explanation:
      "A.14.2.8, yeni sistemlerin ve modüllerin canlı ortama alınmadan önce mutlaka güvenlik testlerinden geçirilmesini zorunlu kılar.",
    takeaway: "Yeni modüller canlıya alınmadan önce test ortamında zafiyet ve sızma testinden geçer."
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
    icon: "code",
    scenario:
      "Mobil bankacılık uygulaması dış bir yazılım ajansına yaptırıldı. Ajans, 'ISO 27001 sertifikamız var, kod güvende' diyerek kaynak kodu incelemesi olmadan derlenmiş paketi doğrudan yayına almayı öneriyor. En doğru karar nedir?",
    options: [
      "Ajansın geçerli ISO 27001 sertifikası hukuki güvence sunduğu için ek kod denetimi yapmadan paketi onaylamak.",
      "Ajans geliştiricilerine canlı üretim sunucusuna yönetici erişimi verip olası hataları orada düzeltmelerini sağlamak.",
      "Yalnızca uygulama arayüzünü inceleyip arka uç kod güvenliğini tamamen harici tedarikçinin sorumluluğuna bırakmak.",
      "Ajansın sertifikasına rağmen geliştirme sürecini sözleşmesel güvenlik kriterleri ve bağımsız kod/güvenlik denetimiyle bizzat doğrulamak."
    ],
    answerHash: "4861ccf1471f12aa5c30f3bab5231979ae361f799a7b488a4b4a1b05cf68f1bd",
    explanation:
      "A.14.2.7 gereği dışarıdan sağlanan yazılım geliştirme faaliyetleri kurum tarafından aktif biçimde izlenmeli, denetlenmeli ve doğrulanmalıdır.",
    takeaway: "Dışarıdan geliştirilen yazılımlar sertifika olsa dahi kurum tarafından kod denetiminden geçer."
  },
  {
    id: "hard-2",
    difficulty: "hard",
    controlCode: "A.14.2.9",
    controlTitle: "Sistem Kabul Testi",
    department: "Ürün Yönetimi & BT",
    icon: "clipboard-check",
    scenario:
      "Büyük ERP güncellemesinde sızma testi geçti ancak önceden belirlenen Kullanıcı Kabul Testi (UAT) kriterlerinden 'rol bazlı yetki doğrulaması' ve 'yük altında oturum kararlılığı' henüz yapılmadı. Proje yöneticisi canlıya geçiş onayı istiyor. Ne yapılmalıdır?",
    options: [
      "Güvenlik testi başarıyla geçtiği için kalan UAT adımlarını canlı ortamda ilk hafta kullanıcı geri bildirimleriyle izlemek.",
      "Proje yöneticisinden risk kabul e-postası alarak UAT aşamasını atlayıp güncellemeyi gece yarısı yayınlamak.",
      "Tanımlanan tüm kabul kriterleri test edilip resmi sistem kabul onayı verilene kadar canlıya geçişi reddetmek.",
      "Kabul testi listesini sonradan daraltarak yalnızca tamamlanan testleri resmi zorunlu kapsam olarak güncellemek."
    ],
    answerHash: "25a9487628e7c29e29746237339542610c828305c0a41e7b6850918e844547c9",
    explanation:
      "A.14.2.9, yeni sistemler ve büyük yükseltmeler için önceden belirlenmiş kabul kriterlerinin eksiksiz test edilip onaylanmasını şart koşar.",
    takeaway: "Tüm kabul kriterleri (UAT) doğrulanıp onaylanmadan sistem canlıya geçirilemez."
  },
  {
    id: "hard-3",
    difficulty: "hard",
    controlCode: "A.9.3.1",
    controlTitle: "Gizli Kimlik Doğrulama Bilgisinin Kullanımı",
    department: "BT Operasyon & Denetim",
    icon: "zap",
    scenario:
      "Gece yaşanan kritik bir sunucu arızasında kıdemli sistem yöneticisi izindedir. Nöbetçi uzman, arızayı hızlıca çözmek için yöneticinin kişisel yönetici parolasını ve 2FA kodunu telefonla alıp giriş yapmak istiyor. En doğru ISO 27001 kararı hangisidir?",
    options: [
      "İş sürekliliği öncelikli olduğu için parolayı telefonla alıp arıza çözüldükten bir hafta sonra değiştirmek.",
      "Kişisel kimlik doğrulama bilgilerinin paylaşımını reddedip nöbetçi uzmanın kendi hesabına denetimli ve süreli acil erişim tanımlamak.",
      "SMS yerine sesli arama üzerinden tek seferlik 2FA kodunu paylaştırarak hesap paylaşımını güvenli saymak.",
      "Tüm nöbetçi ekibin ortak kullanabileceği, tek parolalı kalıcı bir 'AcilAdmin' hesabı açıp ekipte paylaşmak."
    ],
    answerHash: "1a8e10711dc341e22678132e9a88068f69f22dfd098389253746bb0ab201d923",
    explanation:
      "A.9.3.1 kapsamında kişisel kimlik doğrulama bilgileri acil durumlarda dahi paylaşılamaz; izlenebilir bireysel yetkilendirme uygulanmalıdır.",
    takeaway: "Acil durumlarda bile kişisel şifre paylaşılmaz; süreli bireysel acil yetki verilir."
  },
  {
    id: "hard-4",
    difficulty: "hard",
    controlCode: "A.9.4.1",
    controlTitle: "Bilgiye Erişimin Kısıtlanması",
    department: "İç Denetim & BT",
    icon: "user-check",
    scenario:
      "Finans departmanından Pazarlama ekibine geçen Deniz'in eski banka ödeme ve mali rapor ekranı yetkileri 6 ay sonra hâlâ aktiftir. Yönetici 'güvenilir çalışanımız, bazen eski ekibe destek oluyor' diyor. En doğru denetim kararı nedir?",
    options: [
      "Çalışan kurum içinde kaldığı ve geçerli NDA sözleşmesi bulunduğu için eski erişim haklarını açık bırakmak.",
      "Eski yetkileri kaldırmayıp yalnızca yılda bir kez yöneticiye e-posta ile hatırlatma bildirimi göndermek.",
      "Eski ekibe destek verebilmesi için yeni pazarlama profiline finans yetkisini kalıcı istisna olarak eklemek.",
      "Görev değişikliğiyle birlikte eski finans yetkilerini derhal kaldırmak ve erişimi yalnızca yeni pazarlama göreviyle sınırlandırmak."
    ],
    answerHash: "436c7a2859f876e6bae442a741b9219f73dd33c215c1c6cc51183e830d5026a0",
    explanation:
      "A.9.4.1, bilgiye erişimin güncel görev tanımına göre kısıtlanmasını ve görev değişikliklerinde gereksiz yetki birikiminin önlenmesini gerektirir.",
    takeaway: "Görev değişikliğinde eski departman yetkileri derhal kaldırılarak yetki birikimi önlenir."
  }
];
