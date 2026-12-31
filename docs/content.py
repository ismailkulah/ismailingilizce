# Target, Turkish meaning, three forbidden words, definition, natural example
cards = [row.split('|') for row in """apple|elma|fruit red tree|A round fruit used to make cider.|She picked an apple from the tree.
library|kütüphane|book read quiet|A place where you can borrow novels.|We study at the library after school.
umbrella|şemsiye|rain wet open|You hold this above your head in bad weather.|Can I borrow your umbrella?
mirror|ayna|face see glass|A surface that shows your reflection.|He looked in the mirror and smiled.
bridge|köprü|river cross road|A structure that takes you over a gap.|We walked across the old bridge.
pillow|yastık|bed sleep head|A soft support for your neck at night.|My pillow is too soft.
airport|havalimanı|plane fly travel|Passengers go here to board a flight.|We arrived at the airport early.
pencil|kurşun kalem|write paper pen|You can sharpen this and erase its marks.|Draw a circle with a pencil.
winter|kış|cold snow season|The time of year between autumn and spring.|The lake freezes in winter.
kitchen|mutfak|food cook room|The part of a home where you prepare meals.|Dad is making soup in the kitchen.
ticket|bilet|bus buy train|Proof that you can enter a concert.|Show your ticket at the door.
island|ada|sea water land|A piece of land surrounded by water.|We took a boat to the island.
rabbit|tavşan|carrot ears jump|A small animal with long ears that hops.|The rabbit hid under a bush.
dentist|diş hekimi|teeth doctor mouth|A person who fixes problems with your teeth.|I have an appointment with the dentist.
window|pencere|glass wall open|Light comes into a room through this.|Please close the window before you leave.
guitar|gitar|music strings play|A musical instrument that usually has six strings.|My sister plays the guitar.
bicycle|bisiklet|wheel ride pedal|A two-wheeled vehicle you power with your feet.|I ride my bicycle to school.
candle|mum|fire light birthday|A stick of wax that burns slowly.|She blew out the last candle.
desert|çöl|sand hot dry|A large area that gets very little rain.|Some desert nights are very cold.
forest|orman|tree green wood|A large area covered with trees.|We followed a path through the forest.
bottle|şişe|drink water glass|A container with a narrow neck and a cap.|Please fill my bottle with water.
blanket|battaniye|warm bed cover|A thick cover that keeps you warm at night.|We shared a blanket on the sofa.
pocket|cep|trousers money small|A little bag sewn into your clothes.|My keys are in my jacket pocket.
ladder|merdiven|climb steps high|A portable set of steps used to reach high places.|He used a ladder to reach the roof.
shadow|gölge|dark sun light|A dark shape made when something blocks light.|My shadow grew longer in the evening.
volcano|yanardağ|lava mountain hot|A mountain that can erupt.|The volcano sent ash into the sky.
compass|pusula|north direction map|A tool with a needle that points north.|Use a compass to find your way.
receipt|fiş|shop pay money|A record you get after paying for something.|Keep the receipt in case you need a refund.
luggage|bagaj|bag travel suitcase|The bags you take on a trip.|Where can I leave my luggage?
whisper|fısıldamak|quiet speak ear|To speak very softly so few people can hear.|Please whisper while the baby sleeps.
borrow|ödünç almak|give take return|To take something with permission and give it back later.|May I borrow your bike?
improve|gelişmek, geliştirmek|better change good|To get better at something.|Daily practice can improve your English.
curious|meraklı|know question interested|Eager to learn or find out more.|The children were curious about space.
brave|cesur|fear strong hero|Willing to act even when you feel afraid.|It was brave of you to speak up.
crowded|kalabalık|people full busy|Filled with so many people that moving is hard.|The train was crowded this morning.
patient|sabırlı|wait calm time|Able to wait without getting angry.|Please be patient with beginners.
generous|cömert|give money kind|Happy to share more than is expected.|That was a generous gift.
journey|yolculuk|trip travel road|The act of travelling from one place to another.|Our journey took three hours.
bargain|kelepir|cheap price buy|Something you buy for less than its usual price.|This coat was a real bargain.
challenge|zorlu görev|hard difficult try|A task that tests your skills.|Learning to surf was a challenge.""".splitlines()]

grammar = [row.split('|') for row in """She ___ to school every day.|goes|go|going|gone|Geniş zamanda she ile go fiili goes olur.
We ___ a film last night.|watched|watch|watches|watching|Last night bitmiş bir zamanı gösterir.
There ___ two cats outside.|are|is|be|am|Two cats çoğul olduğu için are kullanılır.
I have lived here ___ 2020.|since|for|during|until|Since başlangıç noktasını belirtir.
He is taller ___ me.|than|then|as|from|Karşılaştırmalarda than kullanılır.
Look! The dog ___ after a ball.|is running|run|ran|has run|Şu an olan bir eylem için is + fiil-ing kullanılır.
How ___ milk is left?|much|many|few|several|Milk sayılamaz bir isimdir.
If it rains tomorrow, we ___ at home.|will stay|stayed|staying|would have stayed|Gerçekçi gelecek koşullarında if + geniş zaman, will + fiil kullanılır.
They enjoy ___ together.|cooking|cook|to cook|cooked|Enjoy fiilinden sonra fiil-ing gelir.
You ___ wear a helmet. It is required.|must|might|could|would|Must zorunluluk bildirir.
My phone ___ in Japan last year.|was made|makes|made|is making|Geçmişte yapılan bir şey için was + fiilin üçüncü hâli kullanılır.
Have you ___ eaten sushi?|ever|yet|ago|last|Ever burada hayatında hiç anlamına gelir.
We arrived ___ the station at noon.|at|on|to|by way|Arrive ile belirli bir nokta için at kullanılır.
She bought ___ orange umbrella.|an|a|some|two|Sesli harf sesiyle başlayan tekil isim grubundan önce an gelir.
I wish I ___ more free time now.|had|have|will have|having|Şimdiki bir dilek için wish sonrası geçmiş zaman kullanılır.
This is the ___ book in the series.|best|better|well|more good|Good sıfatının en üstünlük biçimi best olur.
He can ___ three languages.|speak|speaks|speaking|spoke|Can sonrası fiil yalın hâlde gelir.
By the time I arrived, the train ___ already left.|had|has|is|will|Geçmişte başka bir olaydan önce biten eylem için had + üçüncü hâl kullanılır.""".splitlines()]

# Spoken text, question, answer, distractors, translation
listening = [row.split('|') for row in """My train leaves at eight, but I will be at the station at seven.|When does the train leave?|At eight|At seven|At nine|At six|Trenim sekizde kalkıyor ama yedide istasyonda olacağım.
I wanted pizza, but I ordered soup instead.|What did the speaker order?|Soup|Pizza|Salad|Rice|Pizza istedim ama onun yerine çorba sipariş ettim.
We usually walk to school. Today we took the bus because it was raining.|How did they get to school today?|By bus|On foot|By car|By bike|Genellikle okula yürürüz. Bugün yağmur yağdığı için otobüse bindik.
The keys are under the blue chair, next to my bag.|Where are the keys?|Under the chair|Inside the bag|On the table|Behind the door|Anahtarlar mavi sandalyenin altında, çantamın yanında.
Our test was on Monday, but the teacher moved it to Friday.|When is the test now?|Friday|Monday|Sunday|Tuesday|Sınavımız pazartesiydi ama öğretmen cumaya aldı.
I bought five apples and gave two to my friend.|How many apples did the speaker keep?|Three|Two|Five|Seven|Beş elma aldım ve ikisini arkadaşıma verdim.
My brother loves football. I prefer swimming.|Which sport does the speaker prefer?|Swimming|Football|Tennis|Running|Kardeşim futbolu seviyor. Ben yüzmeyi tercih ediyorum.
Please bring your notebook. You can leave your dictionary at home.|What should you bring?|A notebook|A dictionary|A laptop|A camera|Lütfen defterini getir. Sözlüğünü evde bırakabilirsin.
We missed the film because our car broke down.|Why did they miss the film?|Car trouble|Bad weather|No tickets|A late train|Arabamız bozulduğu için filmi kaçırdık.
I paid twelve dollars for the book and four for the pen.|How much was the pen?|Four dollars|Twelve dollars|Six dollars|Eight dollars|Kitaba on iki, kaleme dört dolar ödedim.
Turn left at the bank. The cafe is opposite the library.|What is opposite the cafe?|The library|The bank|The park|The school|Bankadan sola dön. Kafe kütüphanenin karşısında.
Tom has a black cat and a white dog.|What colour is the dog?|White|Black|Brown|Grey|Tom'un siyah bir kedisi ve beyaz bir köpeği var.
I play the piano every morning before breakfast.|When does the speaker play the piano?|Before breakfast|After lunch|At night|After breakfast|Her sabah kahvaltıdan önce piyano çalarım.
It was sunny yesterday, but today it is snowing.|What is the weather like today?|Snowy|Sunny|Rainy|Foggy|Dün hava güneşliydi ama bugün kar yağıyor.
My sister works at a hospital. She looks after patients at night.|Where does the speaker's sister work?|At a hospital|At a hotel|At a school|At a shop|Kız kardeşim hastanede çalışıyor. Geceleri hastalara bakıyor.""".splitlines()]

opposites = [row.split('|') for row in """empty|full|boş|dolu
early|late|erken|geç
noisy|quiet|gürültülü|sessiz
cheap|expensive|ucuz|pahalı
narrow|wide|dar|geniş
heavy|light|ağır|hafif
safe|dangerous|güvenli|tehlikeli
smooth|rough|pürüzsüz|pürüzlü
deep|shallow|derin|sığ
ancient|modern|antik|modern
polite|rude|kibar|kaba
simple|complex|basit|karmaşık
wet|dry|ıslak|kuru
weak|strong|zayıf|güçlü
soft|hard|yumuşak|sert
slow|fast|yavaş|hızlı
tiny|huge|minik|kocaman
clean|dirty|temiz|kirli""".splitlines()]

pictures = dict(zip('apple umbrella mirror bridge pillow airport pencil winter kitchen ticket island rabbit dentist window guitar bicycle candle desert forest bottle ladder volcano compass receipt luggage'.split(),
                    '🍎 ☂️ 🪞 🌉 🛏️💤 ✈️🛫 ✏️ ⛄❄️ 🍳🔪 🎟️ 🏝️ 🐇 🦷👩‍⚕️ 🪟 🎸 🚲 🕯️ 🏜️ 🌲🌳🌲 🍾 🪜 🌋 🧭 🧾 🧳'.split()))

# Opening line, natural response, distractors, usage note
dialogues = [row.split('|') for row in """Could I borrow your pen for a minute?|Sure, here you go.|It's half past two.|I went by bus.|Yes, I can swim.|Here you go, bir şeyi uzatırken “Buyur” demektir.
How would you like your coffee?|With milk, please.|At the station.|Twice a week.|For three days.|How would you like…? bir tercih sorar.
Excuse me, how do I get to the library?|Go straight and turn left.|I'm fine, thanks.|On Friday morning.|By reading a book.|Go straight düz git, turn left sola dön demektir.
I'm sorry I'm late.|No worries. We just started.|Yes, two tickets.|It's made of wood.|I like it too.|No worries, özrü kabul ederken “Sorun değil” anlamına gelir.
Would you like to join us for lunch?|I'd love to. What time?|It's in my bag.|He looks like his dad.|You're welcome.|I'd love to, daveti sevinçle kabul ederken kullanılır.
How often do you go running?|Twice a week.|Two kilometres away.|At the sports shop.|For my birthday.|How often sıklık sorar. Twice a week haftada iki kez demektir.
I passed my driving test!|Congratulations!|Get well soon!|My condolences.|Never mind the rain.|Bir başarıyı kutlamak için Congratulations! kullanılır.
I have a sore throat.|I hope you feel better soon.|Happy birthday!|Nice to meet you.|Enjoy your flight.|Feel better soon, geçmiş olsun dileğidir.
Could you say that again, please?|Of course. I said gate nine.|Yes, I ate it.|No, it's too heavy.|I'm from Madrid.|Say that again, söyleneni tekrar etme isteğidir.
Can I try this jacket on?|Yes, the fitting room is over there.|It takes ten minutes by train.|The soup is hot.|I wake up early.|Try on giysi denemek, fitting room deneme kabini demektir.
Who's calling, please?|This is Maya speaking.|Next to the door.|It's raining here.|At a quarter past six.|Telefonda kendini tanıtırken This is… speaking kullanılır.
What does your sister do for a living?|She's a nurse.|She's very tall.|She's asleep right now.|Her name is Eva.|For a living, kişinin geçimini hangi işle sağladığını sorar.
Shall we meet outside the cinema at six?|Sounds good. See you there.|I bought it online.|She has blue eyes.|It's a small size.|Sounds good, bir öneriyi kabul etmenin doğal bir yoludur.
How long have you lived here?|For about two years.|About two miles.|Every Thursday.|At the post office.|How long süre sorar. For ile süre belirtilir.
Would you mind closing the window?|Not at all. I'll close it now.|It's a window seat.|I'm twelve years old.|The bill, please.|Not at all burada “Hiç sakıncası yok” demektir.
Can I have the bill, please?|Certainly. Would you like to pay by card?|I take the bus.|It starts at nine.|It's my favourite colour.|Restoranda hesap isterken Can I have the bill? denir.""".splitlines()]
