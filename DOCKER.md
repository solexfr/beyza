# Beyza-nı Docker ilə öz kompüterində işə sal

Yalnız Docker Desktop (Windows/macOS) və ya Docker Engine + Compose v2 (Linux) lazımdır. Python, Node və ya pnpm quraşdırmaq lazım deyil.

## 1. İlk dəfə

```sh
git clone <repo-ünvanı> beyza
cd beyza
docker compose up -d --build
```

İlk build internet sürətindən asılı olaraq bir neçə dəqiqə çəkir. Sonra brauzerdə **http://127.0.0.1:8000** (və ya http://localhost:8000) aç və yeni hesab yarat.

Vəziyyəti yoxlamaq üçün:

```sh
docker compose ps        # STATUS "healthy" olmalıdır
docker compose logs -f   # serverin logları (Ctrl+C ilə çıx)
```

## 2. AI açarları (könüllü)

Açarsız da tətbiq açılır, amma Beyza asistentinin cavabları üçün açar lazımdır.

```sh
cp .env.example .env     # Windows PowerShell: Copy-Item .env.example .env
```

`.env` faylında `OPENAI_API_KEY` və/və ya `ANTHROPIC_API_KEY` sahəsinə öz icazəli açarını yaz, sonra `docker compose up -d` ilə yenidən başlat. `.env` Git-ə düşmür, onu heç kimlə paylaşma və commit etmə.

## 3. Gündəlik istifadə

| Nə etmək | Əmr |
|---|---|
| Dayandırmaq (data qalır) | `docker compose down` |
| Yenidən başlatmaq | `docker compose up -d` |
| `git pull`-dan sonra yeni kodla | `docker compose up -d --build` |
| Datanı tamamilə silib sıfırdan başlamaq | `docker compose down -v` |

Hesablar, irəliləyiş və yüklənən fayllar `beyza-data` adlı Docker volume-da saxlanır. `down` və yenidən build onları silmir, yalnız `down -v` silir.

## 4. 8000 portu məşğuldursa

`.env` faylına məsələn `BEYZA_PORT=8080` yaz və `docker compose up -d` et. Sonra http://127.0.0.1:8080 aç.

## 5. Nümunə hesablarla işləmək (könüllü)

Sentetik eğitimci, rəhbər və inceləyici hesabları olan ayrıca baza yaradır:

```sh
docker compose run --rm -it beyza python -m server.demo --directory /data/demo
```

Ən azı 12 simvolluq yerli demo şifrəsi soruşulacaq. Sonra `.env` faylına `BEYZA_DATA_DIR=/data/demo` yaz və `docker compose up -d` et. Giriş: `ogretmen1@example.invalid`, `ogretmen2@example.invalid`, `rehber@example.invalid`, `inceleme@example.invalid` və seçdiyin şifrə. Adi bazaya qayıtmaq üçün bu sətri sil və yenidən `docker compose up -d` et.

## Problemlər

- **"cannot connect to the Docker daemon"**: Docker Desktop açıq deyil. Aç, "Engine running" yazısını gözlə.
- **Form göndərəndə 403**: səhifəni `127.0.0.1` və ya `localhost` ilə və `.env`-dəki portla aç. Başqa ünvan (məsələn kompüterin şəbəkə IP-si) qəbul edilmir.
- **Konteyner "unhealthy"**: `docker compose logs` ilə xətaya bax.

Tətbiq yalnız bu kompüterdən açılır (127.0.0.1). İnternetə açmaq üçün server qurulumu Alper-in sahəsidir.
