# Beyza · köhnə UI-nin funksionallıq siyahısı (yeni UI üçün paritet izləmə)

Tarix: 19.12.2026. Mənbə: ləğv edilmədən əvvəlki `src/` (React 19 + react-router 7) və `public/offline*`, `public/sw.js`.
Köhnə kodun tam nüsxəsi: [`legacy/ui-v1/`](legacy/ui-v1/). Backend (`server/`) və API dəyişməyib.

> **Marka qaydası (daimi):** “Beyza” yazısında yalnız **y** və **z** qırmızıdır (`#e3101e`). **B**, **e** və **a** mətn rəngindədir (açıq fonda qara, tünd fonda ağ). Dizayn şəklində “e” qırmızı görünsə belə, bu qayda keçərlidir. Kodda həmişə `Wordmark` komponentindən istifadə et (`src/landing.tsx`).

İstifadə qaydası: yeni UI-də hər bənd işləyəndə `[ ]` → `[x]` et. Dırnaq içindəki mətnlər köhnə UI-dəki tr-TR yazılardır (yeni dizaynda mətn dəyişə bilər, mənası qalmalıdır). AT/UI kodları `work/Hemid/PRODUCT_CHECKS.md` və `INVENTORY.md` ilə əlaqədir.

---

## 0. Ümumi (bütün səhifələr)

### 0.1 API qatı (`ui.tsx · api()`)
- [ ] Bütün çağırışlar `/api/<path>`, başlıqlar: `X-Beyza: 1`, `X-Account: <aktiv hesab id>`, JSON üçün `Content-Type: application/json` (FormData-da yox). Server `Origin` + `X-Beyza` olmadan POST/PATCH/DELETE-i 403 ilə rədd edir.
- [ ] 36 saniyə timeout, `cache: no-store`.
- [ ] Şəbəkə xətası → “Bağlantı kesildi. İşlem doğrulanmadı. Bağlantını kontrol edip tekrar dene.” (işlem uğurlu kimi göstərilmir, AT51).
- [ ] Hesab dəyişibsə köhnə cavab atılır (“Hesap değişti.”) — başqa hesabın datası ekrana düşməməlidir (AT49).
- [ ] 401 (login xaricində) → `expired` hadisəsi → “Oturumun sona erdi. Yeniden giriş yap.” və `/login`.
- [ ] 429 → server mesajı + `retry-after` saniyəsi (“… N sn.”).
- [ ] Cavab JSON deyilsə → “Yanıt okunamadı. Tekrar dene.”; server `message` sahəsi istifadəçiyə göstərilir.
- [ ] Binary (PDF) yükləmə dəstəyi.

### 0.2 Ümumi vəziyyətlər
- [ ] Yüklənir: “İçerik hazırlanıyor…” (`role=status`).
- [ ] Xəta paneli: mesaj + “Tekrar dene” + “Ana sayfa” linki. `null` cavab da xəta sayılır (GAP-007).
- [ ] Əməliyyat gedir: “İşlem sürüyor…”, düymələr deaktiv, eyni əməliyyat iki dəfə göndərilmir (kilid).
- [ ] Hər səhifə öz Error Boundary-sindədir: “Bu bölüm açılamadı.” + yenidən yüklə.
- [ ] Naməlum route → “Bu sayfa bulunamadı.”
- [ ] Təsdiq pəncərəsi komponenti (Confirm): “Vazgeç” / “Onayla” (ad dəyişə bilər), Escape və fon klikləməsi ilə bağlanır.
- [ ] Modal: `<dialog>`, başlıq, “Kapat (×)”, Escape, fon klikləməsi.
- [ ] “← Geri” düyməsi: `state.back` icazəli route-dursa ora, yoxsa `/dashboard`.

### 0.3 Sessiya və hesab
- [ ] Açılışda `GET /api/session`; gözləyərkən “Oturum kontrol ediliyor…”, alınmasa “Oturum kontrol edilemedi.” + yenidən.
- [ ] Sekmələr arası sinxron (`BroadcastChannel('beyza')`): `login`/`logout` → digər sekmələr də çıxır/yenilənir; `profile` → profil təzələnir.
- [ ] Hesab dəyişəndə başqa hesabın çevrimdışı paketi silinir (`beyza-owner`, `beyza-package` localStorage).
- [ ] bfcache-dən qayıdanda (pageshow persisted) səhifə yenilənir.
- [ ] Qonaq qorunan səhifəyə girəndə → `/login`, girişdən sonra **eyni ünvana** (query və hash daxil, 10 dəq ərzində) qayıdır (GAP-005, AT39/AT43).
- [ ] Çıxışdan sonra qorunan səhifədə qalmırsan → ana səhifə (GAP-004).
- [ ] Girişli istifadəçi `/`, `/login`, `/register`-ə girəndə → gözləyən hədəf və ya `/dashboard`.
- [ ] Profil tərcihləri qlobal tətbiq olunur: `reduced` → `data-reduced`, `size` (100/125/150) → `--scale`.
- [ ] Service worker (`/sw.js`, yalnız production): yalnız `offline.html/js/css` keşlənir; şəbəkə yoxdursa naviqasiya `offline.html`-ə düşür. API və şagird datası keşlənmir.

### 0.4 Başlıq (Header)
- [ ] Brend “Beyza” → `/`.
- [ ] Girişli: üst menyu Panel, Kaynaklar, Yolum, Beyza, Dil.
- [ ] Tema düyməsi (açıq/qaranlıq), seçim `soru-theme` localStorage-da saxlanır.
- [ ] “Beyza’ya sor” düyməsi (qonaqda və `/dashboard`-da) → kapsul açılır.
- [ ] Girişli: profil düyməsi (ad + oxunmamış sayğac `GET inbox/count`, hər naviqasiyada və `inbox` hadisəsində yenilənir).
- [ ] Qonaq: “Giriş yap” linki.
- [ ] Menyu modalı: bütün route-lar — Panel, Kaynaklar, Yolum, Beyza, Dil, Sınav, Mentorlar, Gelen kutusu (sayğacla), Çalışma alanı, Stüdyo, Destek, Çevrimdışı, Ayarlar, Yardım ve gizlilik; “Çıkış yap”.
- [ ] Çıxış: çevrimdışı paket varsa təsdiq (“Çevrimdışı paket ve varsa bekleyen ilerleme silinecek…”), `POST auth/logout`, digər sekmələrə `logout`.

### 0.5 “Beyza’ya sor” kapsulu
- [ ] Düymənin/klik yerinin yanında açılır, ekrandan çıxmır (visualViewport, mobil klaviatura), ölçü dəyişəndə/scroll-da yerini düzəldir.
- [ ] Input (max 2000), “Gönder” boş mətndə deaktiv; Escape bağlayır və fokusu düyməyə qaytarır; kənara klik bağlayır; IME composition zamanı Enter göndərmir.
- [ ] Girişli: mesaj `/chat`-a aparılır və avtomatik göndərilir. Qonaq: `/login`, girişdən sonra mesaj göndərilir (“Girişten sonra mesajın gönderilecek.”) (AT40).

---

## 1. Ana səhifə `/` (qonaq və girişli)
- [ ] Hero: “Bugün ne öğrenelim?”, qısa mətn, “Kursları keşfet” → kataloqa scroll + fokus + `#one-cikan-kurslar`.
- [ ] Animasiyalı stikerlər (pencil, ready-badge, tea-badge, laptop, apple, error-badge, notebook, pencil-sticker).
- [ ] Maskot: `mascot-transparent.webp`, hərəkət dayananda/`prefers-reduced-motion`-da `mascot-still.png`; şəkil yüklənməsə “Beyza” yazısı.
- [ ] Danışıq balonu “Merhaba ben Beyza, başlayalımmı?” (sözlər ardıcıl animasiya) → kapsul açır.
- [ ] “Hareketi durdur / başlat” (reduced-motion-da gizli), `data-paused`.
- [ ] Altda Katalog (bölmə 2).

## 2. Katalog `/resources` və ana səhifədə
- API: `GET public/featured` (Kurslar), `GET public/resources` (Kaynaklar).
- [ ] Başlıq: qonaq “Öne çıkanlar”, girişli “Keşfet”.
- [ ] Tablar: Kurslar / Kaynaklar (`aria-pressed`), tab dəyişəndə filtrlər təmizlənir.
- [ ] Axtarış (başlıq, konu, açıqlama, müəllif; tr-TR kiçik hərf).
- [ ] “Filtreler” açılır: Düzey, Ders, Sınav, Dil, Tür, Süre (dk), Ücretsiz, Düşük veri; “Temizle”.
- [ ] Nəticə yoxdursa: “Uygun sonuç bulunamadı.” + “Filtreleri temizle”.
- [ ] Kart: konu · düzey, başlıq, açıqlama/tür, dəq · dil, “Tamamlandı”/“Devam et”; qonaqda kilid ikonu və “giriş yaparak aç”.
- [ ] Qonaq kartı klikləyəndə → `/login`, girişdən sonra həmin kurs/kaynak açılır (AT39).

## 3. Giriş / Qeydiyyat / Şifrə bərpası `/login`, `/register`
- API: `POST auth/login`, `POST auth/register`, sonra `GET session` (id uyğun deyilsə “Oturum doğrulanamadı. Çerezlere izin verip yeniden giriş yap.”), `POST auth/recover`.
- [ ] Qeydiyyat: Görünen ad (max 60), E-posta, Şifre (8–128), “Şifreyi göster”.
- [ ] Giriş: E-posta, Şifre, “Şifreyi göster”, “Şifremi unuttum”.
- [ ] Gözləyən hədəf varsa bildiriş (“Girişten sonra seçimine döneceksin.” / “…mesajın gönderilecek.”).
- [ ] Qeydiyyatdan sonra **bərpa kodu** ekranı: kod bir dəfə göstərilir, “Kodu sakladım” → davam.
- [ ] Şifrəmi unutdum: E-posta, Kurtarma kodu, Yeni şifrə → yeni bərpa kodu göstərilir; bütün sessiyalar bağlanır; “Girişe dön”.
- [ ] Hesab oluştur ↔ Giriş yap keçidi, “Vazgeç” → `/` (gözləyən hədəf silinir).
- [ ] Rate limit (429) mesajı saniyə ilə.

## 4. Panel `/dashboard`
- API: `GET me/dashboard` (profil `rev` dəyişəndə yenidən).
- [ ] “Merhaba, <ad>”.
- [ ] “Sana önerilen kurslar” (picks); skor yoxdursa “Başlangıç için seçtiklerimiz”; heç biri yoxdursa “Tüm kursları tamamladın.” və ya “Tercihlerine uygun bir kurs bulunamadı.”
- [ ] “Devam et” bölməsi (state=1 olanlar).
- [ ] Cavab formatı pozuqdursa “Öneriler okunamadı.” + yenidən (GAP-007).
- [ ] Yan panel “Beyza’nın önerileri”: səbəblər (“… ile uyumlu.”), növbəti addım linki, “Beyza’ya sor”, “Hedefimi düzenle” (→ Ayarlar, geri `/dashboard`), “Yolumu aç”, “Çalışma alanı”, “Mentor bul”, “Tüm kurslar ve kaynaklar →”.

## 5. Kurs `/courses/:id`
- API: `GET courses/:id`, `POST courses/:id/start`, `POST courses/:id/complete`, `POST courses/:id/request`, `POST requests/:rid/:hintIndex` (ipucu paylaş), `POST requests/:rid/:hintId` (yararlı oldu), `POST requests/:rid/close`.
- [ ] Düzey · dəq, başlıq, açıqlama.
- [ ] Başlanmayıbsa “Başla”; başlanıbsa addım adı, tapşırıq, “Çözümü kontrol et / Örneği kapat”, “Adımı tamamladım” → “Adım tamamlandı ✓”. İlerləmə serverdə qalır.
- [ ] “Panele dön”.
- [ ] Akran yardımı: “Yardım iste” (təsdiqlə, öz açıq istəyin yoxdursa), “İstekleri yenile”, “Açık istek yok.”; hər istəkdə hazır ipucuları (yalnız hazır mətnlər, ad paylaşılmır), sahibi üçün “Yararlı oldu” və “İsteği kapat”, başqası üçün ipucu seçimi (bir dəfə).

## 6. Beyza sohbeti `/chat`, `/chat/:id`, `?mode=STUDY|LEVEL|SUPPORT`
- API: `GET threads/:id`, `GET me/threads?mode=`, `POST chat/turns {id,text,mode,model,consent,source,thread,retry}`, `DELETE threads/:id`, `PATCH me/profile` (hədəf saxla).
- [ ] Rejim düymələri: “Ders ve kaynak desteği” (STUDY), “Seviyemi ölç” (LEVEL), “Destek ve kariyer” (SUPPORT); hər rejimin başlanğıc sualı.
- [ ] “Yeni sohbet”; mobil üçün “Geçmiş” modalı, masaüstündə yan panel.
- [ ] Geçmiş: rejim üzrə sohbetlər, link, “Sil” (təsdiqlə; açıq olan silinərsə yeni sohbetə keçir).
- [ ] Mesaj göndər (max 2000): “Beyza yanıt hazırlıyor…”; xəta/asılı qalma → “Beyza şu anda yanıt veremiyor.” + “Tekrar dene” (eyni id ilə retry, dublikat yaranmır) + “Katalog önerisi”; mətn inputa qaytarılır.
- [ ] İlk cavabdan sonra URL `/chat/<thread>` olur.
- [ ] Cavab: yerli/acil cavab etiketləri (“Yerel destek”, “Acil yardım”), mətn, mənbə istinadları “Kaynak · N. bölüm” → `/resources/<source>#pN`, kurs təklifi “… kursunu aç” və “Bunu hedefim olarak kaydet” (təsdiqlə → profil, `/dashboard`).
- [ ] Model seçimi: “GPT-6.2 Sol” (openai) / “Sonnet 5.5” (anthropic) — SUPPORT-da yalnız razılıq verilibsə.
- [ ] LEVEL: Qısa ölçüm (bölmə 6.1).
- [ ] SUPPORT: “Konun” (Sosyal destek, Ders motivasyonu, Kariyer); yaddaş ayarına görə “geçmişe kaydedilir / geçicidir”; Kariyerdə K03/K02 linkləri; xarici AI-yə göndərmə razılığı checkbox-u (işarəsizsə yalnız yerli dəstək); “Bir uzmana ulaş” → `/support`; “Özel oturumu bitir”.
- [ ] Kapsuldan gələn mesaj avtomatik göndərilir.

### 6.1 Qısa ölçüm (LEVEL)
- [ ] Düzey: İlkokul, LGS, YKS, Üniversite (profil düzeyindən başlayır); hər düzeydə 3 sual (UI-də sabit, `learn.tsx`-dəki `tasks`).
- [ ] “Yanıtla”, “Bilmiyorum”, “Atla”, “Ölçümü bitir”, “Yardım aldım” checkbox.
- [ ] Nəticə: “N örnekte M doğru. Bu bir düzey puanı değildir.” və ya “Henüz yeterli bağımsız örnek yok.”; hər sualın cavabı; “Önerilen yolu incele” → `/plan?goal=K01|K03`; “Yeniden başla”.

## 7. Oxuyucu `/resources/:id` (`#pN` bölməyə keçid)
- API: `GET resources/:id`, `POST resources/:id/mark?page=&saved=`, `POST chat/turns {mode:'STUDY',source,text,page,language,retry}`, `POST words`, `GET resources/:id/package`, `GET resources/:id/export` (PDF), `POST reports`.
- [ ] Müəllif · tür · sürüm, başlıq, mənbə; “Beyza · Kişisel çalışma kopyası · <kod>”.
- [ ] Yazı boyutu (100/125/150).
- [ ] “Kaynağı kaydet / Kaydı kaldır”.
- [ ] Video (YouTube nocookie) — veri tasarrufu açıqdırsa göstərilmir.
- [ ] Səhifələmə “Önceki / N / M / Sonraki”, mövqe serverdə saxlanır, açanda son mövqedən və ya `#pN`-dən başlayır.
- [ ] Mətn seçimi (mouse, çift klik, klaviatura, toxunma) → sual sahəsinə düşür (max 800) (AT66).
- [ ] İcazə `explain`+`index` varsa: “Açıklama dili” (`translate` icazəsi varsa bütün dillər), sual inputu (max 1000), “Beyza’ya sor”, “Seçimi kapat”; cavab + “Kaynak · N. bölüm” (səhifəyə keçid), “Örnek göster”, “Dil çalışmama ekle” → “Sözcük kaydedildi.” İcazə yoxdursa “Bu kaynak açıklama izni vermiyor.”
- [ ] `offline` icazəsi: “Çevrimdışı çalışmaya hazırla” → modal (bayt, 7 gün, “Cihaza kaydet”; bekleyən ilerləmə varsa “Önce bekleyen ilerlemeyi eşitle.”; yer yoxdursa “Cihazda yeterli alan yok.”).
- [ ] `export` icazəsi: “Filigranlı PDF” yükləmə.
- [ ] “Bildir” → “İncelemeye iletildi.”
- [ ] “← Kaynaklar”, “Çevrimdışı çalışma”.

## 8. Çevrimdışı `/offline` (+ `public/offline.html` fallback)
- API: `POST resources/:id/mark?done=true&event=<pending id>`.
- [ ] Paket yalnız sahibinə görünür; yoxdursa “Bu cihazda sana ait paket yok.” + “Kaynak seç”.
- [ ] Müddəti bitibsə “Paketin süresi doldu. Yeniden hazırla.” (AT81).
- [ ] Başlıq, səhifələr, “Çevrimdışı açıklama” (sözlük), alıştırma.
- [ ] “Etkinliği tamamla” → cihazda pending (yer yoxdursa “Depolama alanı yetersiz.”); “Bekleyen ilerlemeyi eşitle”; onlayn olanda avtomatik eşitləmə, bir dəfə; “Eşitlendi”.
- [ ] “Paketi kaldır” (təsdiqlə).
- [ ] `offline.html`: şəbəkəsiz açılır, eyni paketi göstərir, tamamla/kaldır, `storage` hadisəsi ilə yenilənir, onlayn olanda `/offline`-a qayıdır.

## 9. Çalışma alanı `/workspace`
- API: `GET public/resources`, `POST upload` (FormData), `GET upload/:id` (status `ready|error`, `result`), `DELETE upload/:id`, `POST workspace {id,topic,format,resources,uploads,model}`, `POST workspace/:key/:index/:choice`.
- [ ] Mənbələr: fayl əlavə et (PDF, TXT, MD, JPG, PNG; max 10 fayl, 20 MB; OCR gözlənilir, max 180 sn), “Not ekle” modalı (not .txt kimi yüklənir), “Kaldır”, kataloq mənbələrinin checkbox-ları. Mənbə dəyişəndə nəticə sıfırlanır.
- [ ] Format qısayolları: Bilgi kartları, Özet, Önemli noktalar, Test, Zihin haritası, Sunum, Sesli özet.
- [ ] “Konu adı” (max 100), model seçimi, “<format> hazırla”.
- [ ] Nəticə kartı: N / M, ön üz; Bilgi kartlarında “Yanıtı göster / Soruyu göster”; Testdə seçim → “Doğru” / “Doğru yanıt · …” (cavab serverdə yoxlanır), cavabsız növbətiyə keçilmir; “Önceki / Sonraki”.
- [ ] İstinadlar: yüklənən fayl bölməsi modalda, kataloq mənbəyi `/resources/:id#pN`.
- [ ] Sesli özet: “Dinle” (SpeechSynthesis, tr-TR).

## 10. Yolum (plan) `/plan` (`?goal=K01`)
- API: `GET plans`, `POST plans {rev,steps}`, `GET public/resources`, `PATCH me/profile` (konu gizlə).
- [ ] Mənbə siyahısı profilə görə süzülür (gizli konular, video icazəsi, veri tasarrufu → yalnız `low`).
- [ ] “Kaynak seç”, “Üç adım öner” (Öğren, Uygula, Yeniden dene), “Başka kaynak göster”, “Bu konuyu çıkar” (təsdiqlə, profildə gizlənir).
- [ ] Uyğun mənbə yoxdursa “Uygun kaynak yok. Tercihleri değiştir” → Ayarlar.
- [ ] Boş plan: “Planın boş. Bir kaynak seçip ilk adımını oluştur.”
- [ ] Addım: tapşırıq, “Tamamlandı/Ertelendi”, mənbə linki (`#pN`), silinmiş mənbə xəbərdarlığı; “Tamamla/Geri al”, “Ertele/Öne al” (ertələnənlər sona), “Seçili kaynakla değiştir”, “Kaldır”.
- [ ] Yapışqan panel: “Planı kaydet” (rev ilə, 409 konflikti), “Vazgeç”, “Şimdilik geç” → panel.

## 11. Dil `/languages`
- API: `GET unit?pair=`, `POST unit?pair=&index=&correct=`, `GET words?pair=`, `DELETE words?pair=`.
- [ ] Öğrenilen dil / Açıklama dili (Türkçe, İngilizce, Arapça); hər cüt ayrı irəliləyiş (AT67).
- [ ] Etkinlik: Ders (çevrilən kart), Eşleştirme, Boşluk doldurma, Cümle sıralama, Ünite sınavı (üç növ növbə ilə).
- [ ] “Kontrol et” → “Doğru!” / “Tekrar çalış · <cavab>”, cümlə + tərcümə; “Sonraki / Sonucu gör”; nəticə “N / M doğru”, “Tekrar çalış”.
- [ ] RTL (Arapça) üçün `dir="auto"`.
- [ ] “Sözcüklerim”: söz · məna, “Tekrar çalış” işarəsi, mənbə linki; boşdursa “Henüz sözcük yok. Okuyucudan ekle”.
- [ ] “Bu dil çiftini sıfırla” (təsdiqlə).

## 12. Sınavlar `/exams` (`?id=<attempt>`)
- API: `GET exams` (`choices`, `attempts`, `appeals`), `POST exams {id,kind,count,mode,minutes}`, `GET attempts/:id`, `POST attempts/:id {rev,item,choice}` / `{rev,submit:true}`, `POST appeals/:id {item,reason}` (şagird), `POST appeals/:id {item,answer,reason}` (qərar), `POST questions {topic,level,kind}`.
- [ ] “Ücretsiz sınavlar”: Düzey ve konu (havuzdakı sual sayı), Mod (Deneme/Çalışma), Soru sayısı (1,2,3,5,10), Süre (1,5,10,20,40), “Başla” (idempotent id).
- [ ] “AI ile soru hazırla”: Konu, Düzey (İlkokul, LGS, TYT, AYT, Okul, Üniversite, Dil), Tür (Özgün/Benzer beceri), “Soru üret” → “Soru incelemeye gönderildi.”
- [ ] “Denemelerim”: “Devam et” / “Sonuç · N doğru”; boşdursa “Henüz bir deneme yok.”
- [ ] İtiraz qərarı (səlahiyyətli): sual, seçimlər, gerekçe prompt.
- [ ] Deneme ekranı: geri sayım (server `remaining`, 0-da yenilənir), “N saniye · M boş”, sual mənşəyi, seçimlər (`aria-pressed`), cavab serverə dərhal yazılır; şəbəkə xətasında “Kayıtlı yanıtları kontrol et” (AT71).
- [ ] “Teslim et” (təsdiqdə boş sayı); teslimdən sonra: “N doğru · M yanlış · K boş”, əvvəlki skorlar (itiraz tarixçəsi), doğru/yanlış rəngləri, “Doğru yanıt · … — gerekçe”; teslimdən əvvəl cavab gizli (AT72).
- [ ] Hər sual üçün “İtiraz et” (gerekçe prompt) / itiraz vəziyyəti.
- [ ] “Yeni deneme”, “Alternatif kaynaklara bak”, “Denemelere dön”.

## 13. Mentorlar `/mentors` və kanal `/channels/:id`
- API: `GET mentors`, `GET channels/:id`, `POST channels/:id/{join|leave|mute|unmute|request|block|unblock|invite?target=}`, `POST posts/:id {body,parent}`, `POST review/posts/:id/withdraw`, `POST reports {kind,target,reason}`.
- [ ] Siyahı: axtarış (kurum, konu, dil), “Yalnızca uygun eğitimciler”, kart (ad, kurum · dil, ixtisas, “Doğrulanmış eğitimci”, “Kanalı aç / Kanala dön”), boşdursa “Uygun eğitimci bulunamadı.” + kaynaqlar; “Kurumsal başvuru” → `/studio`.
- [ ] Kanal: ad, kurum · dil, bağlı mənbələr.
- [ ] Üzv deyilsə “Katıl”; üzvdürsə “Kanaldan ayrıl”, “Sessize al / Sesi aç”, “İletişim talep et”; “Engelle” / “Engeli kaldır”; “Bildir” (gerekçe prompt). Davet/talepdən sonra “Güncel durumu gelen kutundan kontrol et.”
- [ ] Kanal sahibi (eğitimci): üzvlərə “Üye N için mentorluk daveti”, suallara “Yanıtla”.
- [ ] Postlar: “Eğitimci yanıtı / Soru” · status, valideyn sualı, “Geri çek” (öz), “İtiraz et / Bildir”.
- [ ] Yazma (üzv və ya cavab): textarea (max 800, min 3), “İncelemeye gönder”, “Vazgeç”; “Kişisel bilgi paylaşma…”.

## 14. Gelen kutusu `/inbox`
- API: `GET inbox` (`offers`, `notices`), `POST offers/:id/{accept|decline|open|cancel|read}`, `POST inbox/read`, `POST channels/:id/block`, `POST reports`.
- [ ] “Okunmamış” filtri, “Tümünü okundu işaretle”, “Yenile”; başlıq sayğacı yenilənir (`inbox` hadisəsi).
- [ ] Element: “Yeni”, başlıq/növ (Karşılama daveti, İletişim talebi, Mentorluk daveti), vəziyyət.
- [ ] Kabul et (təsdiqlə: “Kişisel bilgilerin eğitimciye gönderilmez.”), Reddet, Kartı aç (modal: əlaqə və ya “Denetimli kurumsal kanala dön”), Geri çek, Okundu, Engelle, Bildir.
- [ ] Boşdursa “Burada henüz ileti yok.” + Mentorlar.

## 15. Destek `/support`
- API: `GET support` (`people`, `requests`), `POST support {id,expert,question,consent:true}`, `POST support/:id {body}`.
- [ ] Xəbərdarlıq (acil yardım hattı deyil), “Destek ve kariyer” → `/chat?mode=SUPPORT`.
- [ ] Uzman yoxdursa “Şu anda uygun uzman yok…” + “Tekrar dene”.
- [ ] Uzman seç, Kısa soru (max 600, min 3), “Önizle” → modal “Paylaşılacak soru”, “Vazgeç”, “Onayla ve gönder” (idempotent id).
- [ ] Talepler: vəziyyət, sual, cavab; gözləyəndə şagird “Talebi iptal et”, uzman “Yanıtla” (prompt).

## 16. Stüdyo `/studio` (+ inceleme)
- API: `GET studio`, `POST studio {…, submit}`, `POST studio/:id {action,note}`, `POST upload`, `GET upload/:id`, `DELETE upload/:id`, `GET review`, `POST review/:kind/:id/:action {body}`, `POST apply {role,institution,proof}`.
- [ ] Başlıq: eğitimci “Eğitimci stüdyosu”, digər “Soru katkısı ve inceleme”.
- [ ] Form: Başlık, Ders, Tür (eğitimci: Makale, Kitap, Ders notu, Video, Soru; digər: yalnız Soru), Düzey (İlkokul, LGS, YKS, Üniversite, Başlangıç, TYT, AYT, Dil), Dil.
- [ ] Eğitimci: “Dosyadan metin ekle” (PDF, PNG, JPEG, TXT, MD), OCR izlənir (1.5 sn), “Metin işleniyor… İptal et”, nəticə mətnə əlavə olunur (“Metni kontrol et.” / “Metin net okunamadı…”).
- [ ] Video üçün “YouTube video kimliği”.
- [ ] Mətn (bölmələr `---`), Soru üçün 3 seçənək + “Doğru seçenek”.
- [ ] Alıştırma/Gerekçe, Sözlük ve açıklama, Yazar/kaynak/hak dayanağı.
- [ ] Haqlar: Görüntüleme, Dizin, AI açıklama, Çeviri, Çevrimdışı, Föy, Uyarlama, Birebir kullanım.
- [ ] “Taslağı kaydet”, “İncelemeye gönder”, “Vazgeç” (təsdiqlə).
- [ ] Siyahı: başlıq · status (İncelemede, Taslak, Geri çekildi, Eski sürüm, Düzeltme, Reddedildi, Yayında, Askıda) · v; inceleme qeydi; “İçerik ve haklar” detalları; “Düzenle” / “Yeni sürüm”.
- [ ] Əməliyyatlar (gerekçe prompt): öz — “Geri çek”; pending — “Onayla”, “Düzeltme iste”, “Reddet”; digər — “Askıya al”.
- [ ] **Yetki ve inceleme** (ReviewQueue): şagird üçün “Kurumsal yetki başvurusu” (Görev: Eğitimci/Rehberlik uzmanı, Kurum, Kurumsal doğrulama referansı, “Başvur”); başvurular (reviewer: “Kurum ve yetkiyi doğruladım”, “Ek belge iste”, “Reddet”, “Askıya al”); postlar (“Yayımla”, “Reddet”, “Gizle”); bildirimlər (“İncelemeyi kapat”).

## 17. Ayarlar `/settings`, `/settings/help`
- API: `PATCH me/profile {…, rev}` (409 → `GET me/profile` ilə müqayisə), `POST auth/password {old,password}`.
- [ ] Tablar: Hesabım / Yardım ve gizlilik.
- [ ] Hesabım: e-posta (yalnız oxu), Görünen ad (boş/60+ → sahə işarələnir, fokus, `aria-invalid`, GAP-006).
- [ ] Öğrenme tercihleri: Hedef, Zorlandığım alan, Düzey, Süre (Sınır yok, 5–60), Yardım edebileceğim alan, Öğrenilen dil, Açıklama dili, Yazı boyutu; gizli konular (K01 Problem okuma, K02 Mülakat, K03 Tablolar); “Video önerilerine izin ver”.
- [ ] “Tercihleri sıfırla” (təsdiqlə, yalnız taslağı dəyişir).
- [ ] Erişilebilirlik/gizlilik: Hareketi azalt, Veri tasarrufu, Destek sohbetlerini geçmişe kaydet, Mentorluk davetlerini kabul et, Kanal duyurularını göster; eğitimci: Karşılama daveti, Onaylı iletişim alanı; eğitimci/uzman: “Yeni başvurulara açığım”.
- [ ] Linklər: Cihazdaki paketler (`/offline`), Sohbetleri yönet (`/chat`).
- [ ] Yapışqan panel: “Kaydet” (yalnız dəyişiklik varsa), “Vazgeç”, “Ayarların kaydedildi.”
- [ ] Kaydedilməmiş dəyişiklik: route dəyişəndə modal (“Düzenlemeye devam et” / “Değişikliklerden vazgeç”), səhifə bağlananda brauzer xəbərdarlığı.
- [ ] Konflikt (409): başqa yerdə dəyişibsə sahə-sahə müqayisə; eyni dəyərlərdirsə səssiz uğur; “Taslağı koru ve yeniden incele” / “Güncel ayarlara dön”.
- [ ] Şifrə dəyiş: Mevcut, Yeni (min 8), “Şifren değiştirildi. Diğer oturumlar kapatıldı.”
- [ ] Yardım: tövsiyələrin necə yarandığı, girişin səbəbi, Beyza cavab verməyəndə, irəliləyişin saxlanması, gizlilik mətni (linklərlə).

---

## 18. Rollar (UI-də görünən fərqlər)
- [ ] **student**: əsas axınlar; Stüdyoda yalnız Soru; kurumsal başvuru formu.
- [ ] **teacher**: Stüdyoda bütün türlər + fayl/OCR; kanal sahibi (davet, yanıt); Ayarlarda welcome/share/available.
- [ ] **expert**: Destek taleplərinə yanıt; Ayarlarda available.
- [ ] **reviewer**: başvuru, post, bildirim, studio pending qərarları; sınav itiraz qərarı.

## 19. Brauzerdə saxlanan açarlar (localStorage)
- [ ] `soru-theme` (light/dark), `beyza-owner` (aktiv hesab), `beyza-package` (çevrimdışı paket: `id, owner, title, pages, glossary, exercise, expires, bytes, pending, done`).

## 20. Responsive və əlçatanlıq
- [ ] 360 / 768 / 1440 px enlərdə bütün üzv route-ları işləyir (köhnə testlər bu üç eni yoxlayırdı).
- [ ] Bütün düymələrin adı var (ikonlu düymələrdə `aria-label`), status/xəta `role=status/alert`, `aria-live` sohbetdə, `aria-pressed` toggle-larda, `<dialog>` modal.
- [ ] Mobil klaviatura açıq olanda kapsul görünür qalır.

## 21. Köhnə avtomatik testlər
Köhnə UI-yə bağlı Playwright testləri `legacy/ui-v1/tests/` qovluğuna köçürülüb (acceptance, modules, partials, flows və s.). Yeni UI hazır olanda seçiciləri yeniləyib `tests/`-ə qaytarmaq paritetin ən sürətli yoxlamasıdır. Server testləri (`tests/*.py`) yerində qalır və keçir.

---

## 22. Yeni UI · irəliləyiş jurnalı

### 22.1 Landing page `/` (19.12.2026, istifadəçinin 4 skrinşotu əsasında)
Fayllar: `src/landing.tsx`, `src/icons.tsx`, `src/style.css`, `public/brand/` (robot, foto, favicon). Ekran görüntüsü: `work/Hemid/landing-desktop.jpg`.
- [x] Başlıq: Beyza loqosu (yalnız yz qırmızı), “Kurs, konu ara...” axtarışı (Enter → `/resources?q=`), TR dil işarəsi, Yardım (?) → `/settings/help`, yan panel düyməsi (22.3), “Giriş yap” → `/login`, “Kaydol” → `/register`. Girişli istifadəçidə ad və “Çıkış yap”. Yapışqan başlıq.
- [x] Hero: “Öğrenmeye başlayalım mı?”, alt mətn, “Öğrenmeye başla” → `/register`, “Daha fazla öğren...” → “Neden Beyza” bölməsinə scroll; el sallayan robot maskot (şəffaf fon).
- [x] Rəqəmlər kartı (5 göstərici + “2026 mail yılı itibanyla”) — mətn skrinşotdakı kimi saxlanıb.
- [x] Pastel keşfet bandı (“Beyza ile öğrenmenin senin için en uygun yollarını keşfet”), “Konu Alanları”: Dil, Matematik, Fizik, Kimya → `/resources?topic=`, “Daha fazla” → `/resources`.
- [x] “Neden Beyza'yı seçmelisiniz?” + foto (aşağı-sol əyri künc).
- [x] Tünd footer: loqo, 5 sosial ikon (hesablar hələ yoxdur, “yakında”), 3 sütun link, © və hüquqi linklər.
- [x] Mobil (390 px) və planşet üçün düzülüş; `prefers-reduced-motion`-da hamar scroll söndürülür.
- [x] Hazır olmayan bütün ünvanlar “Bu sayfa yeni arayüzde hazırlanıyor” səhifəsinə gedir (sınmış link yoxdur).
- [ ] Katalog və axtarış nəticələri (bölmə 2) — növbəti addım.
- [ ] Girişli istifadəçi menyusu tam (bildiriş sayğacı, bütün route-lar, bölmə 0.4) — yan panel dizaynı ilə birlikdə.
- [ ] Hüquqi səhifələrin mətni (Şartlar, Gizlilik, Çerez, Veri Koruma, Ticari Markalar, Erişilebilirlik) və İletişim — məzmun lazımdır.

### 22.2 Giriş və qeydiyyat `/login`, `/register` (19.12.2026, istifadəçinin giriş ekranı şəkli əsasında)
Fayllar: `src/auth.tsx`, `src/session.tsx`, `src/api.ts`. Ekran: `work/Hemid/login.png`, `work/Hemid/login-dark.png`.
- [x] Ortada loqo (yalnız yz qırmızı), “Yapay zeka çalışma alanınız. / Beyza hesabınıza giriş yapın”, E-posta sahəsi (fokus halqası), ipucu mətni, qırmızı “Devam et”, “Yeni kullanıcı mısınız? Kaydolun”.
- [x] Sağ yuxarıda ay/günəş düyməsi: açıq/tünd tema, `beyza-theme` localStorage-da qalır.
- [x] İki addım: e-poçt yoxlanır → şifrə sahəsi (Göster/Gizle), e-poçtu “Değiştir”, “Giriş yap” → `POST auth/login` + `GET session` yoxlaması.
- [x] Xətalar: boş/yanlış e-poçt, boş şifrə, “E-posta veya şifre hatalı.”, 429 gözləmə saniyəsi, bağlantı xətası; sahə `aria-invalid`, mesaj `role=alert`.
- [x] “Şifremi unuttum”: e-poçt + kurtarma kodu + yeni şifrə → `POST auth/recover`, yeni kod bir dəfə göstərilir.
- [x] Qeydiyyat (eyni stildə): Görünen ad, E-posta, Şifre → `POST auth/register`, kurtarma kodu ekranı, sonra girişli halda ana səhifə.
- [x] Girişli istifadəçi `/login` və `/register`-ə girəndə ana səhifəyə yönlənir; giriş/çıxış digər sekmələrə ötürülür (BroadcastChannel); `state.from` varsa girişdən sonra ora qayıdır.
- [ ] Qeydiyyat ekranının ayrıca dizaynı gələrsə ona uyğunlaşdırılacaq (indi giriş ekranının stilindədir).

### 22.3 Yan panel: Beyza söhbəti (19.12.2026, istifadəçinin “yan panel” şəkli əsasında)
Fayl: `src/panel.tsx`. Ekran: `work/Hemid/panel-member.png`, `panel-guest.png`, `panel-chat.png`.
- [x] Başlıqdakı ikonlu “Giriş yap” düyməsi götürüldü (yazılı “Giriş yap” qalır), yerinə yan panel düyməsi gəldi (bütün ekran ölçülərində görünür).
- [x] Panel ekranın sağ 35%-ində açılır (ən az 380 px). Əsas səhifənin üstünə çıxmır: səhifə sola doğru 65%-ə kiçilir (yumşaq keçid), bağlananda tam enə qayıdır. Səhifənin düzülüşü öz eninə görə dəyişir (container query). 720 px-dən dar ekranda panel tam ekrandır.
- [x] Sol yuxarıda panel ikonu paneli bağlayır; Escape də bağlayır (açıq menyu varsa əvvəl menyunu); fokus başlıqdakı düyməyə qayıdır.
- [x] Girişli istifadəçi: serif “Beyza” (yalnız yz qırmızı) və “Hoş geldiniz!”.
- [x] Hesab açıq deyilsə: “Beyza'yı kullanmak için giriş yapmanız gerekli”, “Giriş yap” və “Kaydol” düymələri. Mesaj göndərən anda avtomatik `/login`-ə yönləndirir; yazılan mesaj saxlanır və giriş/qeydiyyatdan sonra panel özü yenidən açılır.
- [x] Mesaj qutusu: “Bugün size nasıl yardımcı olabilirim?”, Enter göndərir, Shift+Enter yeni sətir, 2000 simvol limiti.
- [x] Real söhbət `POST /api/chat/stream` (eyni qaydalar `chat/turns` ilə): “Beyza düşünüyor…”, cavab, kaynak səhifələri, tövsiyə olunan ders linki, təcili yardım cavabı (qırmızı), xəta və “Tekrar dene” (`retry`).
- [x] Canlı axın: model cavab yazdıqca mətn real vaxtda söz-söz gəlir (server provayderin SSE axınını NDJSON ilə ötürür, `server/provider.py` `chunks` + `AnswerTap`). Hər yeni söz blur-in + fade-in ilə görünür (`.w`, 0.42 s); axın bitəndə sözlər təkrar animasiya olmur; keçmişdən açılan cavablar animasiyasız; `prefers-reduced-motion`-da animasiya yoxdur. Son yoxlamadan keçməyən cavab (məs. link) xəta kimi bitir və “Tekrar dene” ilə yenidən soruşulur.
- [x] Söhbət yadda qalır (`beyza-panel`, hesaba bağlı); səhifə yenilənəndə `GET /api/threads/{id}` ilə bərpa olunur; “Yeni sohbet”.
- [x] Qırmızı “+” menyusu (istifadəçinin şəkli, tünd və yuvarlaq): “Dosya veya fotoğraf ekle” (Ctrl+U) və “Eğik çizgi komutları” (22.7). Yan paneldə keçmiş söhbətlər sol yuxarıdakı söhbət ikonundadır. Destek modunda dış AI razılığı checkbox-u qalır.
- [x] “Sonnet 5.5 Orta” seçicisi: model (Sonnet 5.5 / GPT-6.2 Sol) və yanıt düzeyi (Kısa / Orta / Ayrıntılı). Server `depth` sahəsini qəbul edir (`server/chat.py`).
- [x] Mikrofon: brauzerin səs tanıması ilə tr-TR səsli yazma; dəstək və ya icazə yoxdursa izahlı mesaj. Mətn yazılanda mikrofon yerinə “Gönder” düyməsi.
- [x] Söhbətə resurs/fayl əlavə etmək: ana paneldəki Kaynaklar sütunu ilə (22.5). Seçilmiş mənbələr həm ana paneldə, həm yan paneldə söhbətə gedir.

### 22.4 Ana panel (dashboard), girişdən sonra (20.12.2026, istifadəçinin dashboard şəkli əsasında)
Fayllar: `src/dashboard.tsx`, `src/intro.tsx`, `src/main.tsx`. Ekran: `work/Hemid/dash-*.png`.
- [x] Oturum açıqdırsa `/` landing deyil ana paneli açır; girişsiz istifadəçi landing görür. Səhifə yeniləndikdə də panel qalır; çıxışdan sonra landing.
- [x] Üst çubuq: Beyza loqosu (yalnız yz qırmızı).
- [x] Sol ikon zolağı (yenidən çəkilmiş, eyni ailədən 24'lük ikonlar): Beyza Asistan (`/`), Dersler (`/courses`), Topluluk ve mentorlar (`/community`). Hover/fokusda tooltip, aktiv səhifə qırmızı fon + solda qırmızı xətt, klaviatura fokus halqası.
- [x] Aşağıda Account (baş hərfli avatar + yaşıl nöqtə): menyu ad, e-poçt, Ayarlar, Çıxış yap; Escape və kənara klik bağlayır. Settings → `/settings`. (“Account” / “Settings” yazıları dizayndakı kimi ingiliscədir.)
- [ ] Dersler, Topluluk, Ayarlar səhifələri: hələlik kabuq içində “hazırlanıyor” səhifəsi (dizayn gözlənilir).
- [x] Sohbet Geçmişi: real saxlanmış söhbətlər (`GET /api/me/threads`, bütün növlər), Bugün / Dün / Son 7 Gün / Daha Eski qrupları, aktiv söhbət işarəli, axtarış ikonu ilə filtr (boş nəticə mesajı), “+ Yeni Sohbet”, söhbəti silmək (təsdiqlə, `DELETE /api/threads/{id}`), yüklənmə/xəta/boş vəziyyətlər.
- [x] Ortada söhbət: yan paneldəki eyni komponent (`ChatView`): canlı axın, model və yanıt düzeyi, mikrofon, xəta və “Tekrar dene”. Yeni mesajdan sonra keçmiş yenilənir.
- [x] “Hoş geldiniz!” üstündəki Beyza yazısı istifadəçinin soru.ai layihəsindəki animasiyadan köçürüldü (`src/intro.tsx`): hərflər yazılır, “y” və “z” ulduza dönüb qalxır, ekranın altına düşür və işıq saçır, sonra durğun Beyza yazısı və başlıq görünür. Səhifə açılışında bir dəfə oynayır; `prefers-reduced-motion`-da oynamır. Yan paneldə də eynidir.
- [x] Dar ekran: 1100 px-dən aşağı Kaynaklar sağdan çekməcə (bağlı başlayır, qaranlıq fon ilə bağlanır), 760 px-dən aşağı Sohbet Geçmişi düymə ilə açılan çekməcə; yan daşma yoxdur.

### 22.5 Kaynaklar sütunu (20.12.2026)
Server: `server/sources.py` (yeni), `server/schema.sql` (`sources` cədvəli), `server/chat.py` (`notes`). Testlər: `tests/test_sources.py`.
- [x] “+ Kaynak ekle”: fayl yükləmə (PDF, PNG, JPG, TXT, MD, 20 MB; mövcud `POST /api/upload` + OCR, “Okunuyor…”, xəta halında səbəb) və ya veb sayt linki (`POST /api/me/sources/url`).
- [x] Veb sayt linki təhlükəsizliyi: yalnız http/https, bütün IP-lər ictimai olmalıdır (localhost, daxili şəbəkə rədd), yönləndirmələr tək-tək yoxlanır, yalnız HTML/mətn, 2 MB. Saytın botlara icazə vermədiyi halda aydın mesaj. Qeyd (Nuran üçün): DNS rebinding üçün tam qoruma yoxdur.
- [x] “+ Not oluştur”: başlıq + mətn, saxla/vazgeç; not açılıb “Düzenle” ilə dəyişdirilir.
- [x] Veb axtarış qutusu “Web'de yeni kaynaklar arayın”: Web/Akademik, Hızlı/Derin Araştırma, qırmızı göndər düyməsi → `POST /api/me/research` (OpenAI web_search). Nəticələr başlıq, sayt, xülasə və “Ekle” ilə; səhifə oxuna bilməsə xülasə saxlanır.
- [x] Mənbə siyahısı: növ ikonu, ölçü, checkbox ilə “sohbette kullanılsın” (ən çox 8, hesaba bağlı yadda qalır), açıb ön baxış, silmək. Söhbətdə “N kaynak bu sohbette kullanılıyor”; seçilmiş mənbələr modelə göndərilir və cavab onlara əsaslanır.
- [x] “Drop sources here” sahəsi (mətn dizayndakı kimi): faylları sütuna sürükləyib buraxmaq olar, “Add a source” fayl seçir. Mənbə yoxdursa böyük, varsa siyahının altında kiçik.
- [x] Sütun ikonla bağlanır/açılır, seçim yadda qalır.


### 22.6 Landing başlığı, yanıt dili, tünd tema və üç yanıt modu (20.12.2026)
Fayllar: `src/landing.tsx`, `src/prefs.ts`, `src/panel.tsx`, `server/chat.py` (`MODES`), `tests/test_modes.py`. Ekran: `work/Hemid/header.png`, `modes-level.png`, `dash-dark.png`.
- [x] Landing başlığında axtarış qutusu, dil seçici, Yardım və açıq/tünd tema düyməsi sağ yuxarıdadır (loqo solda).
- [x] Dil seçici “Beyza'nın yanıt dili”: Türkçe / English / العربية. Arayüz tr-TR qalır, yalnız AI-nın cavab dili dəyişir (`language` söhbət sorğusu ilə gedir), seçim yadda qalır.
- [x] Tünd tema landing, ana panel və yan paneldə işləyir (`beyza-theme`).
- [x] Söhbətin sağ yuxarısında yan-yana üç yuvarlaq künclü kvadrat düymə (radiogroup, tooltip): Seviye ölçme, Psikolojik/sosyal destek ve kariyer, Eğitim desteği. Arayüz eyni söhbət qalır, yalnız AI-nın cavab rejimi (server sistem təlimatı) dəyişir. Aktiv rejim qırmızıdır və “… modu” yazısı ilə göstərilir.
- [x] Hər rejimin öz system prompt-u var (`server/chat.py` `MODES`): Seviye ölçme fərqli üsullarla (çoxseçimli, açıq uclu, gündəlik problem, xəta tapma, özünü qiymətləndirmə) bir-bir sual verir və çətinliyi uyğunlaşdırır; Destek modu terapevt olmadığını bilir, böhranda 112 və güvəndiyi böyüyə yönləndirir, karyera üçün iki sahə və kiçik layihə təklif edir; Eğitim desteği bütün dərs və sahələrdə addım-addım izah edir. Yeni rejim üçün `MODES` və `modeList`-ə əlavə etmək kifayətdir.
- [x] Rejim söhbətlə birlikdə saxlanır; keçmişdən açılan söhbət öz rejimini qaytarır. Dolu söhbətdə rejim dəyişəndə yeni söhbət başlayır.
- [x] Rəng (istifadəçi istəyi): sol zolaq düymələri, “Yeni Sohbet”, seçilmiş söhbət qutusu, “Kaynak ekle” və “Not oluştur” tam qırmızı, yazı/ikon ağ. Aktiv zolaq düyməsi tünd qırmızı + halqa ilə seçilir.

### 22.7 Sohbet kutusundakı “+” menyusu (20.12.2026, istifadəçinin şəkli)
Fayllar: `src/panel.tsx`, `src/uploads.ts`. Ekran: `work/Hemid/plus-menu.png`, `slash.png`.
- [x] “Dosya veya fotoğraf ekle” (Ctrl+U / Cmd+U): PDF, PNG, JPG, TXT, MD; fayl şəxsi kaynak olur (Kaynaklar sütununda da görünür), mesaj qutusunda “Okunuyor… / Eklendi / xəta” çipi və çıxarmaq düyməsi; oxunarkən göndərmə gözlədilir; bu söhbətdəki mesajlarla modelə gedir. Qutuya şəkil yapışdırmaq da faylı əlavə edir.
- [x] “Eğik çizgi komutları”: qutuya “/” yazır və komut siyahısını açır. Komutlar: /seviye, /destek, /egitim (rejim), /kisa, /orta, /ayrintili (yanıt düzeyi), /sonnet, /gpt (model), /dosya, /yeni. Ok düymələri, Enter, Escape; yazdıqca süzülür.
- [x] Menyu klaviatura ilə (ok düymələri, ilk bəndə fokus), Escape və kənara klik ilə bağlanır.
- [x] Girişdən sonra yan panel açılmır, ana panel açılır; misafirin yazdığı mesaj ana paneldəki qutuda gözləyir.
