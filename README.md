# İngilizce Çalışma

[Luma Arcade’i aç](https://ismailkulah.github.io/ismailingilizce/)

**Yeni oda kur** ile bir yönetici sekmesi açılır. QR kodu, davet bağlantısını ya da altı haneli numara ile sekiz karakterli parolayı arkadaşlarınla paylaş. Oyuncular kendi cihazlarında takma adla girer. Odayı kuran kişi varsayılan olarak “Oda sahibi” adıyla oynar. Lobi ekranındaki “Sadece yönet” ile oyuna girmeden sınıfı yönetebilir.

A1–A2, B1–B2 ve C1–C2 seviyelerinde 15 oyun seçeneği bulunur. Word Chain için en az iki oyuncu gerekir. Sıra süresini ve kişi başına ipucu sayısını yönetici belirler. Kelime geçmişi sonuç ekranından indirilebilir.

Oyun yönetici tarayıcısında çalışır. Bu sekmeyi açık ve ön planda tut. Sayfa yenilenirse veya kapanırsa oda ve geçici puanlar silinir. Katılımcı sayfayı yenilerse aynı sekmede aynı oda bilgileriyle geri dönebilir. Ses menüsünden yerel ses çıkışını dene. Yedek sesi elle seçebilirsin. Rekabet amaçlı gözetimli sınavlar için tasarlanmamıştır.

Bağlantı kurulurken PeerJS Cloud ve WebRTC kullanılır. Oda kodu ve parola davet bağlantısının # bölümündedir. Oyun için ayrı parola üretilir. Paylaşımı katılımcılarla sınırla. Tarayıcılar arası bağlantıda taraflar ağ adreslerini görebilir. Bazı kurumsal ağlar veya mobil operatörler bağlantıyı engelleyebilir. Seslendirmede cihazın ayarına göre çevrimiçi ses hizmeti devreye girebilir.

## Geliştirme

Node.js ile `npm ci --ignore-scripts` ve `npm run build` çalıştır. `python3 -m http.server 8110 --bind 127.0.0.1 --directory docs` ile yerelde dene. GitHub Pages, main dalının docs klasörünü sunar. Yönetici Pyodide ile Python oyun motorunu yükler. Öğrenci ekranı yalnızca JavaScript kullanır.

## Kaynaklar

- [CEFR-J ve Octanove kaynakları ve lisansları](SOURCES.md). levels.json bu listelerden türetilmiş tek sözcük ve seviye eşlemesidir. C1 ve C2 için [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) geçerlidir.
- [an-array-of-english-words](docs/vendor/words-license.txt), [PeerJS](docs/vendor/peerjs-license.txt), [QR Code Generator](https://github.com/kazuhikoarase/qrcode-generator), [Pyodide](https://github.com/pyodide/pyodide/blob/main/LICENSE) ve [Python](https://docs.python.org/3/license.html).

## Kendi başına çalış

Bugün ekranında seviyeni seç. Günlük dersler en fazla beş sorudan oluşur. Hedefini İlerlemem bölümünden 5, 10 veya 15 soru yapabilirsin. Zamanı gelen sorulara öncelik verilir. Doğru cevaplar 1, 3, 7, 14, ardından 30 gün sonra tekrar sırasına girer. Yanlışlarım ile beklemeden tekrar edebilirsin. Defterim bölümünde kelime arayabilir, yıldız koyabilir ve kayıtlı kelimelerle çalışabilirsin.

Kayıtlar bu cihazın tarayıcısında kalır. Tarayıcı verileri silinirse ilerleme de silinir. Sesli pratikte mikrofon isteğe bağlıdır. Kaydın cihazında incelenir ve soru değiştiğinde silinir. Sınıf puanları bireysel istatistiklerden ayrıdır.

İçerik derlemesi Python 3 gerektirir. Chrome ile bağımsız dersleri doğrulamak için `node study-test.cjs` çalıştır.

## Telaffuz çalışması

**Söyle ve puanla** düğmesine basıp örneği oku, sonra **Durdur** düğmesine bas. Kayıt en geç 20 saniyede biter. İlk otomatik analizde yaklaşık 136 MB model ve çalışma dosyası indirilir. Model tarayıcının izin verdiği ölçüde önbellekte tutulur. Ses kaydı puanlama için sunucuya gönderilmez. İstersen otomatik puanlamayı kapatıp yalnızca kendini dinleyebilirsin.

Modelin algıladığı İngilizce sesler, sözlükteki olası Amerikan İngilizcesi söyleyişleriyle karşılaştırılır. Ses eklemeleri, atlamalar ve farklı sesler toplam puanı düşürür. Bazı yakın sesler kısmi puan alır. 80 altındaki kelimeler turuncu görünür. Kelimeye dokunarak örneğini dinle, **Tek çalış** ile yalnızca o kelimeyi tekrar söyle, sonra cümleye dön. Bu puan tahminidir. Kayıt kalitesi, aksan ve bağlı konuşma hatalı işaretlemelere yol açabilir. Vurgu ve tonlama ayrı ölçülmez.

[HuBERT İngilizce fonem modeli](https://huggingface.co/ron-jo/hubert-base-phoneme-en-onnx) (Apache 2.0), [CMUdict](https://github.com/cmusphinx/cmudict) ve [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) kullanılır.

Otomatik kontrol için aynı klasöre 16 kHz mono WAV biçiminde correct.wav (My sister plays the guitar), wrong.wav (My brother plays the guitar) ve single.wav (sister) test seslerini koy. `AUDIO_DIR=/test/klasörü node voice-test.cjs` komutu bu dosyaları geçici tarayıcı oturumunda kullanır. Kayıtları depoya ekleme.

## Günlük konuşma

**Konuşma** sekmesinde günlük durumu seç. **Öğren** modunda kalıbı incele ve **Başka örnek** ile renkli bölümü değiştir. **Rol yap** modunda Türkçe amaca bakarak yanıtını söyle, sonra örneği aç. Mikrofon isteğe bağlıdır. Otomatik puanlama yalnızca seçilen örneğin seslerini karşılaştırır. Serbest cevabın anlamına puan vermez.

Yıldızladığın ifadeler, yardım istediğin örnekler ve son çalışmanın konumu bu tarayıcıda tutulur. Seviye filtresi bu bölüm için bağımsızdır. [Konuşma koçu promptu](KONUSMA-PROMPTU.md) yeni durumlar hazırlamak için kullanılabilir. Senaryolar önceden yazılmıştır ve bir sohbet servisine gönderilmez.

İçerik kaynağı scenes.txt ve tips.txt dosyalarıdır. Her durum için beş satır ve iki alternatif bulunur. İngilizce ve Türkçe satırlarda değişken bölümleri aynı sırayla köşeli parantez içine yaz. Derleme sırasında alternatiflerin telaffuz sözlüğünde karşılığı kontrol edilir.

## Telaffuz koçu ve isteğe bağlı sohbet

48 durum ve 480 örnek yanıt sohbet indirimi gerektirmez. Koç, son 500 denemenin tarihini, hedef kelimelerini, ses ipuçlarını ve puanlarını bu tarayıcıda saklar. Koç ekranından silinebilir. Ton, enerji ve duraklama ölçümleri tahminidir. Sesin en yüksek olduğu nokta doğru sözcük vurgusunu kanıtlamaz.

AI sohbetinde **Modeli indir ve başla** yalnızca talep üzerine [Qwen2.5-0.5B-Instruct ONNX](https://huggingface.co/onnx-community/Qwen2.5-0.5B-Instruct/tree/22942cb7d7ba4cc81bb4673549ca4d4614469b5e) sözlüğünü ve int8 modelini indirir (519 MB). Tarayıcı belleği gereksinimi dosya boyutunu aşar. İndirme sunucusu bağlantı bilgilerini görür. Dosya özetleri yüklemeden önce denetlenir. Önbelleği silmek için sohbetten çıkıp AI sohbeti → Modeli sil yolunu izle.

Son mesajlar bağlam olarak cihazdaki modele verilir. Uygulama sohbet geçmişini kalıcı olarak kaydetmez. Kişisel bilgi kullanma. Dikte yalnız yerel tanımayı destekleyen tarayıcılarda denenir. Dinleme için cihazın İngilizce sesi veya yedek ses kullanılabilir. Dil bilgisi kuralları sınırlıdır, model de hata yapabilir.

Testler için node check-dialogues.cjs, node conversation-test.cjs ve node practice-test.cjs çalıştır. CHAT=1 node practice-test.cjs gerçek modeli indirir ve örnek bir yanıt ile düzeltmeyi sınar.

## Sesli AI sohbeti

AI sohbetini aç, cihazda yerel İngilizce tanıma ve seslendirme desteğini kontrol et. Gerekirse tarayıcının İngilizce dil paketini indir. Qwen'i açıp **Sesli sohbeti başlat** düğmesine dokun. Kısa bir İngilizce cümle söyle. Tanınan metin cihazda işlenir. Varsa dil bilgisi önerisini ve ardından yanıtı dinle. Sesli modda iki model işlemi gerektiğinden yazılı sohbete göre bekleme süresi artabilir. Bu mod telaffuz puanlamaz.

**Yanıttan sonra tekrar dinle** seçilirse seslendirme bitince mikrofon yeniden açılır. Durdur düğmesi, sayfadan çıkış ve sekmenin gizlenmesi dinlemeyi sonlandırır. Yerel tanıma yoksa alternatif dikteyi veya yazılı sohbeti kullanabilirsin. **Dikte** ile otomatik göndermeden metni düzenleyebilirsin.

node call-test.cjs ses arayüzlerini ve modeli taklit eder. REAL=1 node call-test.cjs mikrofon ve seslendirmeyi taklit ederken gerçek Qwen modelini indirip çalıştırır.

## Telefonlarda ses ve dikte

**Ses → Sesi dene** ile İngilizce örneğini dinle. Yerel İngilizce ses bulunamazsa veya başlatılamazsa yaklaşık 21 MB boyutundaki yedek ses devreye girer. Ses gelmiyorsa **Yedek İngilizce ses kullan** seçeneğini işaretle. Efekt ayarı yalnızca oyun seslerini etkiler. Yedek ses, [Flite WASI 0.1.1](docs/flite/COPYING) ve [browser_wasi_shim 0.4.2](docs/flite/LICENSE-MIT) kullanır. Bu dosyalar docs/flite içinde sürümlenir.

**AI sohbeti → Telefon için alternatif dikte** ile [Whisper Tiny English](https://huggingface.co/Xenova/whisper-tiny.en/tree/79fb389fc764e7c395bd330e9531d9d32ada7049) cihazda çalıştırılabilir. İndirme isteğe bağlıdır (42 MB). Mikrofon izni gerekir. Cümleleri en fazla 15 saniyede söyle. Sessizlik algılanınca mikrofon kapanır. Ses tarayıcıda işlenir. Model hataları ve düşük bellek sınırlamaları olabilir. Dikte modelini aynı bölümden silebilirsin.

Oyun motoru testleri için python3 -B room-test.py, telefon görünümünde tüm oyunlar için node mobile-room.cjs, yedek ses için node mobile-sound.cjs çalıştır. WebKit kuruluysa WEBKIT=1 kullanılabilir. Mikrofon simülasyonunda AUDIO_DIR içinde coffee.wav gerekir.
