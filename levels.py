"""Offline classroom packs. Bands are teaching targets, not exam ratings."""
from dataclasses import dataclass
import content

@dataclass
class Pack:
    cards: list
    grammar: list
    listening: list
    opposites: list
    pictures: dict
    dialogues: list

def rows(text, width):
    data = [line.split('|') for line in text.strip().splitlines()]
    for row in data:
        if len(row)!=width or not all(row):
            raise ValueError(row)
    return data

def pack(words, pairs, grammar, scenes):
    cards, pictures, dialogues, listening = [], {}, [], []
    for emoji, *card in rows(words,6):
        cards.append(card)
        pictures[card[0]]=emoji
    # One situation supports both a spoken inference and a written response.
    for opening,reply,d1,d2,d3,question,answer,a,b,c,translation in rows(scenes,11):
        dialogues.append([opening,reply,d1,d2,d3,translation])
        listening.append([opening+' '+reply,question,answer,a,b,c,translation])
    return Pack(cards,rows(grammar,6),listening,rows(pairs,4),pictures,dialogues)

basic = Pack(content.cards, [r for i,r in enumerate(content.grammar) if i not in (10,14,17)],
             content.listening,content.opposites,content.pictures,content.dialogues)

middle = pack("""
⏰📅|deadline|son teslim tarihi|time finish project|The latest time by which a task must be completed.|We stayed late to meet the deadline.
🧳🛂|passport|pasaport|travel country border|An official document that proves your identity abroad.|My passport expires before our trip to Spain.
🌧️📺|forecast|tahmin|weather future predict|A report about what is likely to happen soon.|The forecast suggests heavy rain this weekend.
🛍️💸↩️|refund|para iadesi|money return shop|Money you get back after returning a product.|The shop offered a refund for the broken lamp.
🏠📦🚛|removal|taşıma|furniture house move|The process of taking furniture to a new home.|The removal company packed our furniture carefully.
🚗🚙🚕🛑|traffic|trafik|car road busy|The vehicles moving along a road at a particular time.|Heavy traffic caused us to miss the opening scene.
🤝📄|agreement|anlaşma|deal contract sign|A decision accepted by two or more sides.|Both teams reached an agreement after the meeting.
💼🎤|interview|mülakat|job questions answer|A formal meeting to find out whether someone suits a job.|She prepared for the interview by researching the company.
💵📝|budget|bütçe|money plan spend|A plan for how much money you can spend.|Our budget barely covers the cost of transport.
🏭💨🌍|pollution|kirlilik|air dirty environment|Damage caused by harmful substances in the environment.|Cycling to work helps reduce air pollution.
📦🚪|delivery|teslimat|package send arrive|The act of bringing an order to your address.|The delivery was delayed because of the storm.
🏆🥇|achievement|başarı|success goal win|Something important you manage to do through effort.|Finishing the race was a personal achievement.
📢😡|complaint|şikâyet|problem unhappy service|A statement explaining why something is unsatisfactory.|He made a complaint about the noisy hotel room.
🏕️🗺️|adventure|macera|exciting trip risk|An exciting experience that may involve danger.|Exploring the caves turned into an unexpected adventure.
🛡️🔑|security|güvenlik|safe protect danger|Protection against threats or unwanted access.|The museum improved security after the theft.
💡🧠|solution|çözüm|problem answer find|A way of dealing successfully with a difficulty.|We finally found a solution that everyone supported.
""","""
temporary|permanent|geçici|kalıcı
confident|insecure|kendinden emin|güvensiz
independent|dependent|bağımsız|bağımlı
private|public|özel|halka açık
flexible|rigid|esnek|katı
ordinary|unusual|sıradan|sıra dışı
efficient|inefficient|verimli|verimsiz
willing|reluctant|istekli|isteksiz
positive|negative|olumlu|olumsuz
accurate|inaccurate|doğru|hatalı
available|unavailable|mevcut|mevcut olmayan
legal|illegal|yasal|yasa dışı
optimistic|pessimistic|iyimser|kötümser
familiar|unfamiliar|tanıdık|yabancı
successful|unsuccessful|başarılı|başarısız
""","""
If I ___ you, I would ask for help.|were|am|will be|have been|Varsayımsal önerilerde If I were you kullanılır.
The bridge ___ in 1998.|was built|has built|builds|was building|Geçmişte tamamlanan edilgen eylem için was + üçüncü hâl gerekir.
By the time we arrived, the film ___ already started.|had|has|is|will|Geçmişte daha önce olan eylem için past perfect kullanılır.
I look forward to ___ you next week.|seeing|see|saw|have seen|Look forward to ifadesindeki to bir edattır. Ardından fiil-ing gelir.
Despite ___ tired, she finished the race.|being|was|be|is|Despite ardından isim veya fiil-ing alır.
The woman ___ bike was stolen called the police.|whose|who|which|whom|Whose sahiplik bildirir.
You won't pass ___ you practise.|unless|despite|during|without|Unless burada if you do not anlamına gelir.
I wish I ___ more free time now.|had|have|will have|having|Şimdiki bir dilek için wish sonrasında geçmiş zaman kullanılır.
She asked me where I ___ the day before.|had been|am|will be|have been|Geçmişteki daha erken bir durumu aktarırken had been kullanılır.
This room is too small ___ six people.|for|from|of|by|Too + sıfat + for yapısı bir sınır bildirir.
We used to ___ near the coast.|live|living|lived|lives|Geçmiş alışkanlıklarda used to yalın fiil alır.
The coach made us ___ another lap.|run|to run|ran|running|Etken make + kişi ardından yalın fiil gelir.
If you had called, I ___ you up.|would have picked|will pick|pick|am picking|Geçmişte gerçekleşmeyen koşulun sonucu would have + üçüncü hâldir.
She suggested ___ a taxi to the airport.|taking|take|to take|took|Suggest ardından doğrudan fiil gelirse -ing alır.
The package should ___ delivered by noon tomorrow.|be|have|being|been|Edilgen yapıda should be + üçüncü hâl gerekir.
""","""
The last bus has already left.|Let's split the cost of a taxi.|Two return tickets, please.|The meal was lovely.|I passed the exam.|How will they probably get home?|By taxi|By bus|On foot|By train|Son otobüs gitti. Taksinin ücretini paylaşalım.
Can we put the meeting off until Friday?|Sure, I'll update the calendar.|It's on the top shelf.|I paid in cash.|No, I didn't cook it.|What are they changing?|The meeting date|The venue|The price|The speakers|Toplantıyı cumaya erteleyebilir miyiz? Tabii, takvimi güncellerim.
My order arrived with a broken handle.|Would you prefer a refund or a replacement?|It takes an hour by train.|I'm glad you enjoyed it.|Your table is ready.|What is wrong with the order?|It is damaged|It is late|It is too large|It is missing|Siparişimin sapı kırık geldi. Para iadesi mi, değişim mi istersiniz?
I've run out of printer paper.|There's a spare pack in the cupboard.|The train is due at six.|I agree with the proposal.|It fits perfectly.|What does the speaker need?|More paper|New ink|A new computer|A repair service|Yazıcı kâğıdım bitti. Dolapta yedek bir paket var.
Do you mind if I work from home tomorrow?|That's fine as long as you join the video call.|It's a two-bedroom flat.|The rent is due.|I prefer tea.|What must the person do tomorrow?|Attend an online meeting|Go to the office|Pay the rent|Buy a camera|Yarın evden çalışmam sorun olur mu? Görüntülü görüşmeye katılırsan sorun olmaz.
I can't afford both courses.|Why not take the cheaper one first?|They both arrived by post.|I'm allergic to nuts.|The library is closed.|What is limiting the choice?|Money|Distance|Age|Time|İki kursa birden param yetmiyor. Önce ucuz olanı alsana.
Could you keep an eye on my bag?|Of course. I'll stay right here.|I need new glasses.|It's a lovely view.|The flight was delayed.|What favour is requested?|Watching a bag|Buying a ticket|Finding glasses|Packing a suitcase|Çantama göz kulak olur musun? Elbette, burada kalacağım.
The forecast says it might rain all afternoon.|We'd better move the picnic indoors.|Breakfast is included.|It was published last year.|I speak three languages.|Why change the picnic plan?|Possible rain|A missing guest|An early train|A lack of food|Tahmine göre öğleden sonra yağmur yağabilir. Pikniği içeri taşısak iyi olur.
I missed the first half of the lecture.|You can borrow my notes.|I paid half price.|The seats are made of wood.|Please take a number.|What is being offered?|A written record|A discount|A new class|A seat|Dersin ilk yarısını kaçırdım. Notlarımı ödünç alabilirsin.
The restaurant is fully booked tonight.|Let's try the place across the street.|I'd like the bill, please.|I read it twice.|I bought a new oven.|What will they probably do?|Try another restaurant|Cook at home|Order dessert|Wait until tomorrow|Bu akşam restoran tamamen dolu. Karşıdaki yeri deneyelim.
I'm nervous about my job interview.|Shall we practise a few questions together?|It was delivered yesterday.|I'm full, thanks.|The weather is perfect.|How does the listener offer to help?|By rehearsing|By hiring someone|By cancelling the interview|By writing a letter|İş görüşmesi için gerginim. Birkaç soruyu birlikte çalışalım mı?
Can you cover my shift on Saturday?|Only if you take mine on Sunday.|It's under the blanket.|The shop sells shoes.|I prefer the blue one.|Which day must the first speaker work in exchange?|Sunday|Saturday|Friday|Monday|Cumartesi vardiyamı alır mısın? Ancak pazar günü benimkini alırsan.
We need to cut down on plastic waste.|Let's switch to reusable bottles.|I booked the tickets.|It's a short walk.|I enjoyed the film.|What change is suggested?|Using bottles again|Buying more plastic|Throwing bottles away|Drinking less water|Plastik atığı azaltmalıyız. Yeniden kullanılabilir şişelere geçelim.
I didn't catch the last part of your address.|Let me spell the street name for you.|I caught the ball.|I moved here last year.|The envelope is empty.|What will the listener repeat?|The street name|The house number|The postcode|The city|Adresinin son kısmını anlayamadım. Sokak adını harf harf söyleyeyim.
Our flight has been delayed by three hours.|Then we have time to grab lunch.|The hotel was comfortable.|It weighs ten kilos.|A window seat, please.|Why can they eat now?|Their flight leaves later|They arrived early|Lunch is free|The flight was cancelled|Uçuşumuz üç saat ertelendi. O zaman öğle yemeği için vaktimiz var.
""")

advanced = pack("""
⚖️🤔↔️|ambivalence|kararsızlık, çelişkili duygular|mixed feelings uncertain|The coexistence of conflicting attitudes towards the same thing.|Her ambivalence about promotion stemmed from the extra workload.
🧩❓🔀|ambiguity|anlam belirsizliği|meaning unclear interpretation|The quality of being open to several interpretations.|The ambiguity of the clause sparked a lengthy dispute.
🌱🪨💪|resilience|toparlanma gücü|recover strength adversity|The capacity to regain stability after severe disruption.|The community showed remarkable resilience after the floods.
🔎📄🧐|scrutiny|titiz inceleme|examine detail inspect|Close and critical examination of something.|The figures failed to withstand independent scrutiny.
🧱🚧⛔|impediment|engel|obstacle block prevent|A factor that hinders progress or movement.|Limited funding remains a major impediment to reform.
🗳️🤝✅|consensus|görüş birliği|agreement majority decision|Broad agreement among members of a group.|A fragile consensus emerged after several rounds of negotiations.
🏛️📜➡️|precedent|emsal|earlier case example|An earlier event used to justify a subsequent decision.|The ruling set a precedent for future disputes.
🌡️📈📉|volatility|oynaklık|change market unstable|The tendency to fluctuate rapidly and unpredictably.|Currency volatility undermined confidence in the proposed merger.
🔒🤐📂|confidentiality|gizlilik|secret privacy information|The obligation to keep sensitive information from unauthorised people.|The journalist promised confidentiality to every source.
🕊️🏳️🤝|reconciliation|uzlaşma, barışma|peace conflict restore|The restoration of friendly relations following a dispute.|Genuine reconciliation requires more than a formal apology.
🧠💡⚡|ingenuity|yaratıcı zekâ|clever invention creative|Skill in devising original solutions to difficult problems.|The engineers displayed considerable ingenuity under severe constraints.
🪞🎭🙅|hypocrisy|ikiyüzlülük|pretend moral behaviour|The practice of violating the standards one publicly advocates.|Critics accused the minister of hypocrisy over private flights.
🧑‍⚖️⚖️👁️‍🗨️|impartiality|tarafsızlık|fair neutral bias|The refusal to favour one side over another.|The panel safeguarded its impartiality by disclosing potential conflicts.
💧🏜️📉|scarcity|kıtlık|shortage lack resources|A situation in which supply falls short of demand.|Water scarcity has forced farmers to reconsider traditional practices.
🏚️⏳📉|deterioration|kötüleşme|worse decline condition|A gradual decline in quality or condition.|Neglect accelerated the deterioration of the historic building.
🦋🌊🔗|repercussion|dolaylı olumsuz sonuç|effect consequence impact|An unintended and often unwelcome consequence of an action.|One unforeseen repercussion was a sharp decline in attendance.
""","""
explicit|implicit|açıkça belirtilen|örtük
arbitrary|systematic|keyfî|sistemli
plausible|implausible|akla yatkın|inanılması güç
transparent|opaque|şeffaf|saydam olmayan
transient|enduring|geçici|kalıcı
meticulous|careless|titiz|özensiz
coherent|incoherent|tutarlı|tutarsız
scarce|abundant|kıt|bol
impartial|biased|tarafsız|önyargılı
subtle|blatant|ince, zor fark edilen|bariz
mandatory|optional|zorunlu|isteğe bağlı
tangible|intangible|somut|soyut
hostile|amicable|düşmanca|dostane
superficial|profound|yüzeysel|derin
unanimous|divided|oybirliği içinde|görüş ayrılığı içinde
""","""
Not until the audit ended ___ the scale of the loss.|did we realise|we realised|we did realise|had we realise|Not until başa gelince ana cümlede yardımcı fiil özneden önce gelir.
Had the witnesses spoken sooner, the error ___ avoided.|might have been|might be being|would have|had being|Geçmişte gerçekleşmeyen edilgen olasılık için might have been + üçüncü hâl kullanılır.
No sooner had she resigned ___ the policy was reversed.|than|when|as|that|No sooner ile than eşleşir.
The board insisted that the report ___ published in full.|be|is being to|being|to be|Talep bildiren insist that sonrasında subjunctive yapıda yalın be kullanılır.
Rarely ___ such a persuasive defence of an unpopular idea.|have we heard|we have heard|we heard|did we heard|Cümle başındaki rarely devrik yapı gerektirir.
Were it not ___ the grant, the archive would close.|for|to|with|at|Were it not for, bir etken olmasaydı anlamını taşır.
The proposal, ___ merits remain disputed, was withdrawn.|whose|which|of whom|that|Virgüllü ilgi cümlesinde iyelik ilişkisi whose ile kurulur.
So compelling ___ that the jury reached a verdict in minutes.|was the evidence|the evidence was|were the evidence|the evidence being|So + sıfat öne alındığında be fiili özneden önce gelir. Evidence sayılamaz.
___ every alternative, the committee reluctantly agreed to merge.|Having exhausted|Having been exhausting of|To have exhausting|Exhaust|Önce tamamlanan etken eylem için having + üçüncü hâl kullanılır.
Hardly had we begun ___ the power failed.|when|than|that|as though|Hardly had ... when birbirini hemen izleyen olayları anlatır.
Under no circumstances ___ disclosed to third parties.|should the data be|the data should be|should be the data|the data being|Olumsuz sınırlayıcı ifade başta olduğunda modal fiil öznenin önüne geçer.
The findings are far from conclusive, ___ encouraging they may seem.|however|whatever|whereas|despite|However + sıfat burada ne kadar ... olursa olsun anlamı verir.
It was the lack of funding ___ ultimately doomed the project.|that|what|whose|whom|It was ... that yapısı vurgulanan ögeyi ayırır.
Only by pooling resources ___ to sustain the programme.|were they able|they were able|they could|could they able|Only by başa geldiğinde ana cümlede devrik yapı gerekir.
The minister is believed ___ warned before the crisis began.|to have been|having been|to being|to have|Daha önce gerçekleşmiş edilgen eylem için to have been + üçüncü hâl kullanılır.
""","""
So the pilot was a resounding success?|I wouldn't go that far. The sample was tiny.|Absolutely, the evidence was overwhelming.|The aircraft landed on time.|No, we never ran a pilot.|Why does the respondent hesitate to endorse the result?|Limited evidence|A missed deadline|Excessive costs|An absent pilot study|Deneme büyük bir başarı mıydı? O kadarını söyleyemem. Örneklem çok küçüktü.
Can we take their silence as consent?|I'd be wary of reading that much into it.|Yes, silence always means approval.|They signed the consent form yesterday.|The room has excellent acoustics.|What does the respondent caution against?|Assuming agreement|Requesting feedback|Speaking too softly|Recording the meeting|Sessizliği onay sayabilir miyiz? Buna o kadar anlam yüklemekten çekinirdim.
Is the deadline set in stone?|There's some leeway, provided we give notice.|The stone was locally sourced.|No extensions will ever be considered.|The contract has already expired.|What would allow an extension?|Advance notification|An additional fee|A new supplier|A unanimous vote|Son tarih kesin mi? Önceden haber verirsek biraz esneklik var.
Should we scrap the proposal altogether?|Let's not throw the baby out with the bathwater.|Yes, discard every last detail.|The proposal was never submitted.|The bathroom needs repairs.|What is the respondent suggesting?|Retain the worthwhile parts|Abandon the entire plan|Accept every provision|Delay all discussion indefinitely|Öneriyi tamamen atalım mı? İşe yarayan kısımları da gözden çıkarmayalım.
Does the report settle the matter once and for all?|If anything, it raises more questions than it answers.|Yes, all doubts have been dispelled.|It was settled before the report existed.|The answer sheet is blank.|What has the report done?|Increased uncertainty|Ended the debate|Confirmed every hypothesis|Eliminated the need for research|Rapor konuyu kesin olarak çözüyor mu? Tam tersine, yanıtladığından çok soru doğuruyor.
Is their offer as generous as it looks?|Only if you overlook the strings attached.|They wrapped it in ribbon.|There are no conditions whatsoever.|They withdrew it before making it.|What undermines the apparent generosity?|Hidden conditions|Poor packaging|An expired deadline|A currency change|Teklif göründüğü kadar cömert mi? Yalnızca bağlı olduğu şartları görmezden gelirsen.
Could we publish the figures as they stand?|I'd qualify them with a note about the missing data.|All the data are there, so no caveats are needed.|They're seated near the exit.|The figures have already been destroyed.|What addition does the respondent recommend?|A warning about incomplete evidence|A more optimistic conclusion|A list of investors|An alternative title|Rakamları olduğu gibi yayımlayabilir miyiz? Eksik verilerle ilgili bir açıklama eklerdim.
Was the chair right to intervene?|In hindsight, a lighter touch might have served us better.|The chair is made of oak.|The intervention was flawless.|No intervention took place.|How does the respondent assess the intervention?|It was too forceful|It came too late|It was too subtle|It was indispensable|Başkanın müdahalesi doğru muydu? Geriye dönünce daha ölçülü davranmak daha iyi olabilirdi.
Can we rule out a conflict of interest?|Not while the reviewer holds shares in the firm.|The reviewer has no financial ties at all.|The conflict ended in a ceasefire.|The shares were divided equally among the children.|What casts doubt on the reviewer's independence?|A financial stake|A family dispute|An expired licence|A lack of expertise|Çıkar çatışmasını dışlayabilir miyiz? İncelemeyi yapan kişinin şirkette hissesi varken hayır.
Are you convinced the savings will last?|That hinges on whether demand holds up.|The door needs new hinges.|Demand has no bearing on savings.|The funds were never saved.|What will determine whether savings persist?|Sustained demand|Lower wages|A new building|Stricter rules|Tasarrufların kalıcı olacağına inanıyor musun? Bu, talebin devam etmesine bağlı.
Would an apology suffice at this stage?|It would be a start, but hardly a remedy.|It would resolve everything immediately.|No mistake was ever made.|The stage is too narrow.|How does the listener view an apology?|Helpful but insufficient|Entirely pointless|A complete solution|An unacceptable insult|Bu aşamada özür yeter mi? Başlangıç olur ama çözüm sayılmaz.
Is the policy likely to survive a legal challenge?|I wouldn't bet on it, given the recent ruling.|The court has guaranteed its survival.|Betting is prohibited here.|The policy was abolished last year.|What does the respondent doubt?|The policy's legal durability|The existence of a ruling|The price of legal advice|The judge's qualifications|Politika hukuki itiraza dayanır mı? Son kararı düşününce buna güvenmezdim.
Have the two sides finally buried the hatchet?|For now, though the underlying grievance remains.|They have never been in dispute.|Every disagreement is permanently resolved.|The tools are in the shed.|What best describes the current situation?|A fragile truce|A permanent settlement|An escalating confrontation|An unconditional surrender|İki taraf sonunda barıştı mı? Şimdilik, ama asıl rahatsızlık sürüyor.
Would you endorse the recommendation without reservation?|I'd stop short of that until the costs are clearer.|I've already endorsed it unconditionally.|The restaurant accepts walk-ins.|The costs are irrelevant to my decision.|What is preventing full endorsement?|Uncertain expenses|Lack of public support|A scheduling conflict|An incomplete vote count|Tavsiyeyi koşulsuz destekler misin? Maliyetler netleşene kadar o kadar ileri gitmem.
Has the new rule levelled the playing field?|On paper, perhaps. In practice, smaller firms still struggle.|The pitch is freshly mown.|Every company now competes on equal terms.|There are no small firms in this sector.|What distinction is the respondent making?|Formal equality versus actual outcomes|Costs versus revenues|Old firms versus new ones|Local versus global markets|Yeni kural koşulları eşitledi mi? Kâğıt üzerinde belki. Uygulamada küçük şirketler hâlâ zorlanıyor.
""")

PACKS = {'A1-A2':basic, 'B1-B2':middle, 'C1-C2':advanced}

# Specify intent when several replies would be conversationally plausible.
for row, intent in zip(advanced.dialogues, [
    'Question how representative the evidence is.',
    'Caution against an unwarranted assumption.',
    'Offer conditional flexibility.',
    'Argue for preserving useful elements.',
    'Suggest that uncertainty has actually increased.',
    'Draw attention to a hidden drawback.',
    'Recommend a caveat before publication.',
    'Express a mild retrospective criticism.',
    'Identify a potential source of bias.',
    'Make your prediction conditional on future demand.',
    'Acknowledge a small step without accepting it as sufficient.',
    'Express scepticism based on a recent decision.',
    'Acknowledge a temporary improvement.',
    'Withhold support pending financial clarification.',
    'Contrast appearances with real-world outcomes.',
]):
    row[0] = intent+'\n“'+row[0]+'”'
