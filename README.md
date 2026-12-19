# Beyza

Türkiye Türkçesiyle öğrenme platformu. Bu sürüm Hemid’in devam eden geliştirme çalışmasıdır.

> Arayüz yeniden yazılıyor. Şu an `src/` yalnız geçici bir yer tutucu; eski arayüz [legacy/ui-v1](legacy/ui-v1/) içinde, korunması gereken tüm işlevler [UI_FUNKSIONALLIQ.md](UI_FUNKSIONALLIQ.md) listesinde. API değişmedi. Eski tarayıcı testleri `legacy/ui-v1/tests/` içinde bekliyor.

## Docker ile çalıştırma

En kolay yol: `docker compose up -d --build`, ardından http://127.0.0.1:8000. Ayrıntılar, AI anahtarları, port ve örnek hesaplar için [DOCKER.md](DOCKER.md).

## Yerel çalıştırma

Python 3.12, Node 24 ve pnpm kullanılır. Python sanal ortamını etkinleştirdikten sonra aşağıdaki komutları repo kökünde çalıştırın.

```sh
python -m pip install -r requirements.txt
pnpm install --frozen-lockfile
pnpm build
python -m uvicorn server.main:app --host 127.0.0.1 --port 8000 --no-access-log
```

Tarayıcıda http://127.0.0.1:8000 açılır. SQLite verisi ilk çalıştırmada data dizininde oluşur. AI için .env.example dosyasını .env olarak kopyalayıp kendi yetkili sağlayıcı anahtarınızı ekleyin. Özel destek için kurum izni ve görüşme içi onay gerekir.

## Kontroller

```sh
python -m pytest -q
pnpm test
```

Tarayıcı testleri Edge kullanır. Canlı sağlayıcı testi BEYZA_LIVE_TEST=yes ile ayrıca çalışır ve ücretli istek yapar. Üretim ortamının yönetimi Alper’dedir. Güncel ilerleme ve sıradaki iş [Hemid’in teslim günlüğünde](work/Hemid/DELIVERY.md) tutulur.

## Örnek kabul ortamı

Repo kökünde etkin Python ortamıyla `python -m server.demo` komutunu çalıştırın ve yerel demo şifresini girin. Yeni baz .local/acceptance dizininde oluşturulur. Sunucuyu başlatırken DATA_DIR değişkenini bu dizine ayarlayın. Örnek giriş adresleri ogretmen1@example.invalid, ogretmen2@example.invalid, rehber@example.invalid ve inceleme@example.invalid olarak tanımlıdır. İki özgün makalenin ilki çevrimdışı kullanım ve baskıya açıktır. İkinci makale yalnız görüntüleme, dizin ve açıklama izni taşır.
