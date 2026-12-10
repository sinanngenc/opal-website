# OPAL web sitesi

OPAL (Optical Particle Analysis Lab) araştırma grubunun web sitesi.
Türkçe ana sayfa `/` adresinde, İngilizce sürüm `/en/` adresinde yayınlanır.

Sitenin içeriği tasarımdan ayrı tutulur. Kişi, yayın ya da metin değiştirmek için
HTML'e dokunmanız gerekmez; `src/_data/` klasöründeki dosyaları düzenlemeniz yeterlidir.
GitHub'a gönderdiğiniz her değişiklik birkaç dakika içinde siteye otomatik olarak yansır.

---

## İçeriği güncelleme

Tüm dosyalar GitHub'ın web arayüzünde düzenlenebilir: dosyayı açın, kalem simgesine
tıklayın, değiştirin ve **Commit changes** ile kaydedin.

| Ne değiştirmek istiyorsunuz? | Dosya |
| --- | --- |
| Öğrenci, mezun, iş birlikçi, grup lideri bilgileri | `src/_data/people.yml` |
| Yayınlar | `src/_data/publications.yml` |
| Araştırma kartları | `src/_data/research.yml` |
| Ana sayfadaki kayan görseller | `src/_data/carousel.yml` |
| Başlıklar, menü, iletişim bilgileri, diğer metinler | `src/_data/site.yml` |
| Renkler, boşluklar, yazı boyutları | `src/assets/style.css` |

### Yeni öğrenci eklemek

`src/_data/people.yml` dosyasında `students:` listesine şu blokları ekleyin
(girintiye dikkat: satır başındaki boşluklar önemlidir):

```yaml
  - name: "Ad Soyad"
    type: URP
    topic: { tr: "Türkçe proje konusu", en: "Project topic in English" }
```

- `type` için `URP` (Lisans Araştırma Projesi) ya da `SDP` (Bitirme Projesi) yazın.
- Liste soyadına göre otomatik sıralanır, baş harfler isimden otomatik üretilir.

### Öğrenci mezun olduğunda

Öğrencinin bloğunu `students:` listesinden kesip `alumni:` listesine yapıştırın.

### Yeni yayın eklemek

`src/_data/publications.yml` dosyasına ekleyin. Yayınlar yıla göre otomatik sıralanır.

```yaml
- year: 2027
  title: "Makale başlığı"
  authors: "A. Yazar, B. Yazar, S. Genc"
  venue: "Dergi Adı 12(3), 456"
  doi: "10.xxxx/xxxxx"
```

DOI'yi `https://doi.org/` olmadan yazın; bağlantı otomatik oluşturulur.

### Görsel eklemek

1. Görseli `src/assets/img/` klasörüne yükleyin (GitHub'da klasörü açıp **Add file → Upload files**).
2. `src/_data/carousel.yml` dosyasına yolunu ve iki dilde kısa bir açıklamasını ekleyin.
3. En iyi sonuç için yaklaşık 3:2 oranında, en az 1200 piksel genişliğinde görsel kullanın.

### İki dil kuralı

Metinler `{ tr: "...", en: "..." }` biçimindedir. Birini değiştirdiğinizde diğerini de
güncelleyin; yoksa iki sayfa birbirinden farklılaşır.

---

## İlk kurulum (bir kez yapılır)

1. GitHub'da yeni bir depo oluşturun (ör. `opal-website`).
2. Bu klasörün **içindeki her şeyi** depoya yükleyin. `.github` klasörünün de yüklendiğinden
   emin olun. macOS'te gizli klasörleri Finder'da göstermek için `Cmd + Shift + .` tuşlarına basın.
3. Depoda **Settings → Pages** sayfasını açın, **Source** olarak **GitHub Actions** seçin.
4. **Actions** sekmesinde "Deploy site" iş akışının yeşil tik ile bittiğini görün.
   Site `https://KULLANICI-ADI.github.io/DEPO-ADI/` adresinde yayına girer.

## Kendi alan adını bağlamak (ör. opal-photonics.org)

1. Alan adını bir satıcıdan alın (Namecheap, Cloudflare, GoDaddy vb.).
2. **Önce GitHub'da:** Settings → Pages → **Custom domain** kutusuna alan adını yazıp kaydedin.
   (Bu sırayı koruyun; DNS'i önce ayarlamak başkasının alan adınızı ele geçirmesine yol açabilir.)
3. Depoda `src/CNAME` adında bir dosya oluşturun, içine yalnızca alan adını yazın:
   ```
   opal-photonics.org
   ```
4. Alan adı satıcısının DNS ayarlarına şu kayıtları ekleyin:

   | Tür | Ad | Değer |
   | --- | --- | --- |
   | A | @ | 185.199.108.153 |
   | A | @ | 185.199.109.153 |
   | A | @ | 185.199.110.153 |
   | A | @ | 185.199.111.153 |
   | CNAME | www | KULLANICI-ADI.github.io |

5. DNS değişikliklerinin yayılması 24 saate kadar sürebilir. Sonra Pages ayarlarında
   **Enforce HTTPS** kutusunu işaretleyin.

Kaynak: [GitHub Docs, custom domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)

---

## Bilgisayarda önizleme (isteğe bağlı)

[Node.js](https://nodejs.org) kuruluysa:

```bash
npm install
npm start
```

Ardından tarayıcıda `http://localhost:8080` adresini açın. Dosyaları değiştirdikçe sayfa
kendiliğinden yenilenir. Yalnızca yayına hazır dosyaları üretmek için `npm run build`
komutunu kullanın; çıktı `_site/` klasörüne yazılır.

## Klasör yapısı

```
src/
  _data/        içerik (YAML dosyaları)
  _includes/    sayfa şablonu ve simgeler
  assets/       stil dosyası, logo, fotoğraflar, favicon
  index.njk     Türkçe sayfa
  en/index.njk  İngilizce sayfa
.github/workflows/deploy.yml   otomatik yayın ayarı
eleventy.config.js             site oluşturucu ayarları
```

## Kişisel veriler

Sitede adı ve fotoğrafı yer alan herkesten (öğrenciler ve mezunlar dahil) KVKK kapsamında
onay alınmalıdır. Onay vermeyen kişinin kaydını `people.yml` dosyasından silmeniz yeterlidir.
