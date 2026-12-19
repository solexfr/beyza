# R9 · Uygulama kılavuzu · Hemid

## Sınır ve bileşenler

Önce repodaki gerçek uygulamayı incele. Varsa yapısını koru. Boş repoda başlangıç önerisi React + TypeScript + Vite, FastAPI/Pydantic, SQLite/SQLAlchemy, tek uygulama ve tek kök alan adıdır. Mevcut tasarım kitaplığı ve ekipçe onaylanan ortam önceliklidir. Sürümleri ve test araçlarını ilk teknik aşamada sabitle. Ayrı vektör sunucusu veya birden fazla model bağımlılığı gerekli değil. Tüm uygulama kodu, modeller, veri göçleri, LLM, gerekirse RAG, örnekler ve otomatik testler Hemid’e aittir.

| Katman | Sorumluluk |
|---|---|
| Kabuk | Oturum çözümü, ana alan adı, herkese açık ve üyeye özel rotalar, yetkili dönüş. |
| Tanıtım | Üst tetikleyici, maskot ve balon, ortak kapsül, kurslara geçiş, örnek sayılar. |
| Üyelik | Kayıt, giriş, çıkış, güvenli oturum ve bir kerelik eylem. |
| Öğrenme | Onaylı katalog, hedef, adımlar, ilerleme ve öneri sıralaması. |
| Beyza | Sohbet geçmişi, mesaj kuyruğu, sağlayıcı adaptörü, doğrulanmış öneri. |
| Yardım | Kursa bağlı hazır istekler, onaylı ipuçları ve kapatma. |
| İşletim | Uygulama sağlık ve sürüm bilgisini üretir. Alper koordinasyon açılınca aynı alan adı üzerinde sunar. |

## Rota ve veri ayrımı

Aşağıdakiler önerilen iç adlardır. Eşdeğer mevcut sözleşmeyi koru, değişiklikleri DECISIONS.md içine kaydet. Ziyaretçinin görünen ana adresi `/` ve sayfa içi `#one-cikan-kurslar` sabittir. UI durumunu URL'den yetki kabul etme.

| Görünüm | API örneği | Beklenen kural |
|---|---|---|
| `/` | GET /api/session, GET /api/public/featured | Oturum sonucu guest veya member. Açık kartta yalnız özet, görsel referansı ve herkese açık kurs anahtarı. |
| `/login`, `/register` | POST /api/auth/register, /login, /logout (auth önekiyle) | Tekrar tıklama ve hata dönüşü yönetilir. Başarılı kayıt ve giriş aynı devam işleyicisine gider. |
| `/dashboard` | GET /api/me/dashboard, PATCH /api/me/profile | Sadece oturum sahibi. Profil sürümü ve öneri sürümü tutarlı. |
| `/courses/:id` | GET /api/courses/:id, PUT /api/me/progress/:course/:step | Yayımlanmış ders. Adımın o kursa ait olduğunu doğrula. Tekil tamamlama. |
| `/chat` ve `/chat/:id` | GET /api/me/threads, GET /api/threads/:id/messages, POST /api/chat/turns | Yeni konuşma ve ilk mesaj tek kullanıcı işleminde. İstek kimliği, konuşma kimliği, durum ve yanıt. |
| Kurs yardım alanı | GET/POST /api/courses/:id/requests, POST /api/requests/:id/hints | Üyelik, izinli sabit kimlikler ve açık istek. |
| Yardım sonucu | PUT /api/hints/:id/helpful, POST /api/requests/:id/close | Yalnız istek sahibi. |
| İşletim | GET /health, GET /ready | Süreç ve zorunlu veri bağımlılığı ayrı. Sırlar, kullanıcı veya sağlayıcı içeriği dönmez. |

## Asgari kalıcı kayıtlar

- Üye, oturum ve profil ayrı. Üye anahtarı, ekipçe seçilen giriş tanımlayıcısı, olgun kütüphanenin ürettiği parola özeti veya doğrulanmış kimlik sağlayıcı bağlantısı. Profilde kullanıcı onaylı hedef etiketleri, güçlük, düzey, süre ve isteğe bağlı yardım alanları. Erişim rolü bu formdan değiştirilemez.
- Kurs, yayımlanma durumu, başlık, açıklama, konu etiketleri, önkoşullar, düzey ve tahmini süre. Adımda sıra, görev ve beklenen çıktı. İlerleme için üye + kurs + adım tekildir. Son erişim ve tamamlama ayrıdır.
- Öneri için kayıt anındaki profil ve katalog sürümü, aday kimlikleri, gerekçe kodları, kaynak, üretilme zamanı. Sonraki girişte güncelliği kontrol et. Başka üyeye ait önbellek kullanma.
- Konuşma üyeye aittir. Başlık tercihen katalog konusu veya “Yeni sohbet”. Mesajlar konuşma, sıra, rol, içerik, zaman, durum ve istek anahtarı taşır. İstek anahtarı aynı üye içinde tekildir. Geçmişin kaynağı yetkili sunucu kaydıdır. Erişim anahtarı, parola ve ham konuşma log veya telemetride yer almaz.
- Yardım kaydı için kurs kimliği, hazır konu anahtarı, istek sahibinin iç kimliği ve durum. İpucu için bağlı istek, katkı yapan üyenin iç kimliği, katalog anahtarı ve yararlı işareti. Dışarıya kişisel alanları gönderme.

## Kritik durum geçişleri

### Tek seferlik devam

Başlatılan son açık seçim tek bekleyen eylem olur. Türü `COURSE`, `CHAT` veya izinli `INTERNAL_ROUTE` olabilir. Her biri rastgele işlem kimliği, sekme bağlamı, son kullanma zamanı ve hedef içerir. Önerilen ömür 10 dakika. Düz metin taslağını aynı sekmenin belleğinde, giriş ve kayıt bileşenlerinin üstünde geçici tut. Giriş iç yönlendirmesi tam belge yenilemesi gerektirmesin. Taslak URL, çerez, kalıcı tarayıcı deposu, analiz aracı ve sunucu loglarına yazılmaz. Bekleyen eylem görünür olsun (“Girişten sonra mesajın gönderilecek”, iptal edilebilir). Tam yeniden yüklemede bellekteki taslak kaybolursa yeniden metin iste. Kaybolan taslağı tahmin etme. Kurs kimliği doğrulanmış dahili anahtar olabilir. Serbest dönüş URL’si kabul etme.

Giriş başarısızken aynı sekmede kullanıcı yeniden deneyebilir. Başarılı yanıttan sonra oturumu doğrula, bekleyen eylemi tek çalıştırıcıya devret. Süresi geçmiş, iptal edilmiş, kullanıcı değişmiş veya geçersizse temizle. Önceden oturumlu kullanıcının süresi dolduysa başka hesaba otomatik gönderme. Sohbet isteği ağda belirsiz kaldığında aynı istek anahtarıyla durumunu doğrula. İkinci kullanıcı mesajı oluşturma.

### Sohbet

Gönderimde tam sayfa görünüm hemen açılır. İstemci aynı mesajı geçici olarak gösterir. Sunucu doğrulanmış üyeyi ve varsa konuşma sahipliğini denetler. Yeni ise konuşma ve kullanıcı mesajını tek veritabanı işleminde kaydeder. Yinelenen istek aynı sonucu veya “işleniyor” durumunu döndürür. Farklı metinle aynı anahtarı kabul etme. Sağlayıcı çağrısı boyunca veritabanı kilidi tutma. Konuşma başına tek aktif yanıt yönet. Akış varsa yanıt parçalarını işlem ve konuşma kimliğine göre eşleştir. Öneri bağlantısını doğrulama bitince göster. Kesilen yanıtı tamamlanmış sayma. Zaman aşımından sonra belirgin “Tekrar dene” ile aynı turda eksik yanıtı tamamla. Başarılı yanıt kaydedildiyse yeniden üretme. Geçmiş listesini güncelle. Çıkış veya hesap değişiminde eski akıştan gelen sonucu yeni görünüme çizme.

### Yardım akışı

Açık talep için ilgili kursta yalnız bir hazır başlık seçilebilir. Üye kendi isteğine ipucu gönderemez. Başka bir üye aynı kursun izinli listesinden bir ipucu seçer. Bağlantılı kimlikleri sunucuda doğrula, serbest metni kabul etme. Aynı üye ve istek için tekrar gönderim ikinci kopya üretmez. Yararlı işaretini ve kapatma işlemini yalnız istek sahibi yönetir. Kapalı istek listeden çıkar ve yeni yanıt almaz. Bu hızlı yardım ekranı onaylı katalogladır. Eğitimci kanalının ve katkıların inceleme alanı ayrıdır. Üç örnek kursta birer hazır istek ve en az ikişer onaylı ipucu sağla. Gerçek kişiler arası mesajlaşma yok.

## Hata, erişim ve çalışma ortamı

- Yetki uygulamada her özel nesne için oturumdan türetilir. Şifreleri düz saklama. Güvenli oturum kitaplığı, HTTPS ortamında HttpOnly ve Secure oturum çerezi, uygun SameSite, durum değiştiren isteklerde CSRF koruması, oturum yenileme ve çıkışta geçersizleştirme uygula. Özel API yanıtları ortak önbelleğe girmez. Kişisel alanlar istemci paketine eklenmez.
- Kararlı hata kodları ve Türkçe mesajlar kullan. Örnekler `SESSION_REQUIRED`, `NOT_AVAILABLE`, `INVALID_INPUT`, `STALE_PROFILE`, `RATE_LIMITED`, `AI_UNAVAILABLE`. Özel kaydın varlığını başka üyeye açıklama. Ağ hatasını “hiç kayıt yok” gibi gösterme.
- Tek alan adı, `/api/` önceliği, statik varlık ve SPA derin bağlantı desteği. Taşıma biçimini 13_ORTAK_SOZLESME.md üzerinden belirle. Kendi teslim dosyana gerçek protokol, timeout ve tamponlama gereksinimini ekle. Akış yoksa normal yanıtı aynı durum modeliyle ele al. Veri göçü ve sürüm uyumu Hemid, servis ve geri dönüş Alper sorumluluğunda.
- Asgari gözlemlenebilirlik için redakte istek kimliği, süre, sonuç kodu, sürüm ve sağlayıcı modu yeterli. Gizli değerleri, gerçek çocuk verisini, taslağı veya iletişim bilgilerini rapora ekleme. Demo sentetik veriyle sınırlıdır. Üretim öncesinde veri saklama, silme, gerçek üyelik ve çocuk güvenliği süreçleri ayrıca değerlendirilir.

## R9 · Eksik kullanıcı işlemleri

COMPLETENESS_R9.md içindeki sözleşmeye göre hesap menüsü ve /settings rotasını, mevcut profilin okunmasını, sürümlü tercih yazımı ve kapsamlı olmayan tercih sıfırlamayı aynı profil servisine bağla. Üyelik yönteminin gerçek hizmetleriyle hesap seçeneklerini tamamla. DELETE /api/threads/:id eşdeğeri yalnız sahibine açık olsun. Silme ile eşzamanlı AI cevabında silinen kayıt yeniden oluşturulamaz. Ortak hata biçiminde sabit kod, güvenli Türkçe açıklama, gerekirse alan hataları, tekrar süresi ve kişisel bilgi taşımayan istek kimliği olsun. Ortak yazma işleyicisi belirsiz sonucu sunucudan doğrular.

## R9 · Ortak servis sözleşmesi

Mevcut uygulamayı koruyarak aşağıdaki işlemleri gerçek veri ve kullanıcı izinleriyle bağla. İsimler örnek iç yollardır. Verilerde farklı kurumların kaynakları aynı katalogdan bulunabilir. Kuruma özel yönetim yetkileri birbirine geçmez.

| Kayıt | Örnek işlem | Değişmez davranış |
|---|---|---|
| Öğrenme profili ve plan sürümü | POST /api/assessments, /api/plans, PATCH /api/plans/:id | Soruları atlama, hedefi reddetme ve sürüm çakışması kayıtlıdır. Destek sohbeti akademik girdiye girmez. |
| ResourceVersion, ResourceSpan, Rights | GET /api/resources, POST /api/studio/submissions, /api/resources/:id/explain | Görüntüleme, indeks, çeviri ve dışa aktarma yetkisi ayrı. Metin konumu yayındaki sürüme bağlıdır. |
| LanguageProgress, StudyItem | POST /api/languages/:id/items, /attempts | Üye, dil çifti, kaynak ve sözcük birlikte tekil. Bir dilin sıfırlanması diğerini etkilemez. |
| ExamVersion, Attempt, Response | POST /api/exams/generate, PUT /api/attempts/:id/answers/:item, POST /api/attempts/:id/submit | Sınav sürümü ve bitiş saati sunucuda. Gönderim tekil. İtiraz sonucu geçmiş kayıt korunur. |
| Channel, Membership, Session, Seat | POST /api/channels/:id/join, /api/sessions/:id/book, /api/sessions/:id/enter | Son yer atomik ayrılır. Odaya girişte rol, katılım, iptal ve süre tekrar doğrulanır. |
| ContactOffer, InboxItem, Grant | POST /api/contact-offers, /api/contact-offers/:id/decision, GET /api/inbox/:id | Talep, doğrudan teklif ve otomatik karşılama aynı yetki kontrolünü kullanır. Bildirim metni kişisel veri taşımaz. |
| SupportRequest, Assignment | POST /api/support/requests, GET /api/support/requests/:id | Kişinin onayladığı soru ve görevli yetkisiyle sınırlı. Genel kanal veya geçmişe otomatik kopya yok. |
| OfflineBundle, SyncEvent, Export | POST /api/offline/bundles, /api/offline/sync, /api/resources/:id/export | Hakları yeniden doğrula. Her işlem tekil. İşlenmemiş özgün dosyaya istemci erişimi açma. |

Ön kontrol listesi. Kimlik hizmeti, canlı sınıf bileşeni, izinli model, optik karakter tanıma, dosya alanı, kaynak hakları, tasarım varlıkları ve rol doğrulama girdilerini ilk bölümde kontrol et. Uygulamada aynı görev için iki ayrı sistem kurma. OCR ve dizinleme gibi uzun işlemlerde beklemede, çalışıyor, hazır, başarısız, iptal ve tekrar durumlarını kullanıcıya göster. İçerik kaldırıldığında gecikmiş işlem onu yeniden yayımlamasın. Yeni veri alanlarında mevcut kayıtları koru. Önceden doğrulanmış kullanıcı rolü yoksa atama uydurma.

H-FIX sonrası uygulama revizyonu değişirse yeniden üretilen yerel kontrolleri ve etkilenen QA sonuçlarını yeni revizyona bağla. Adayın değişmesi koşulunu tek başına eski 4/4 kaydı karşılamaz.
