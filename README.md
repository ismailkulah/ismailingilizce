# İngilizce Çalışma

[Luma Arcade’i aç](https://ismailkulah.github.io/ismailingilizce/)

**Yeni oda kur** ile bir yönetici sekmesi açılır. QR kodu, davet bağlantısını ya da altı haneli numara ile sekiz karakterli parolayı arkadaşlarınla paylaş. Oyuncular kendi cihazlarında takma adla girer. Yönetici oynamak isterse davet bağlantısını ayrı bir sekmede açabilir.

A1–A2, B1–B2 ve C1–C2 seviyelerinde 15 oyun seçeneği bulunur. Word Chain için en az iki oyuncu gerekir. Sıra süresini ve kişi başına ipucu sayısını yönetici belirler. Kelime geçmişi sonuç ekranından indirilebilir.

Oyun yönetici tarayıcısında çalışır. Bu sekmeyi açık ve ön planda tut. Sayfa yenilenirse veya kapanırsa oda ve geçici puanlar silinir. Katılımcı sayfayı yenilerse aynı sekmede aynı oda bilgileriyle geri dönebilir. Ses için cihazın İngilizce konuşma desteği gerekir. Rekabet amaçlı gözetimli sınavlar için tasarlanmamıştır.

Bağlantı kurulurken PeerJS Cloud ve WebRTC kullanılır. Oda kodu ve parola davet bağlantısının # bölümündedir. Oyun için ayrı parola üretilir. Paylaşımı katılımcılarla sınırla. Tarayıcılar arası bağlantıda taraflar ağ adreslerini görebilir. Bazı kurumsal ağlar veya mobil operatörler bağlantıyı engelleyebilir. Seslendirmede cihazın ayarına göre çevrimiçi ses hizmeti devreye girebilir.

## Geliştirme

Node.js ile `npm ci --ignore-scripts` ve `npm run build` çalıştır. `python3 -m http.server 8110 --bind 127.0.0.1 --directory docs` ile yerelde dene. GitHub Pages, main dalının docs klasörünü sunar. Yönetici Pyodide ile Python oyun motorunu yükler. Öğrenci ekranı yalnızca JavaScript kullanır.

## Kaynaklar

- [CEFR-J ve Octanove kaynakları ve lisansları](SOURCES.md). levels.json bu listelerden türetilmiş tek sözcük ve seviye eşlemesidir. C1 ve C2 için [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) geçerlidir.
- [an-array-of-english-words](docs/vendor/words-license.txt), [PeerJS](docs/vendor/peerjs-license.txt), [QR Code Generator](https://github.com/kazuhikoarase/qrcode-generator), [Pyodide](https://github.com/pyodide/pyodide/blob/main/LICENSE) ve [Python](https://docs.python.org/3/license.html).

## Kendi başına çalış

Bugün ekranında seviyeni seç. Günlük dersler en fazla beş sorudan oluşur. Hedefini İlerlemem bölümünden 5, 10 veya 15 soru yapabilirsin. Zamanı gelen sorulara öncelik verilir. Doğru cevaplar 1, 3, 7, 14, ardından 30 gün sonra tekrar sırasına girer. Yanlışlarım ile beklemeden tekrar edebilirsin. Defterim bölümünde kelime arayabilir, yıldız koyabilir ve kayıtlı kelimelerle çalışabilirsin.

Kayıtlar bu cihazın tarayıcısında kalır. Tarayıcı verileri silinirse ilerleme de silinir. Sesli pratikte mikrofon isteğe bağlıdır. Kaydı yalnızca kendin dinlersin, soru değiştiğinde silinir ve otomatik puan verilmez. Sınıf puanları bireysel istatistiklerden ayrıdır.

İçerik derlemesi Python 3 gerektirir. Chrome ile bağımsız dersleri doğrulamak için `node study-test.cjs` çalıştır.
