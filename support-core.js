"use strict";

// The relationship support without the page: situations, what it notices in a chat, message drafts,
// and the questions two people answer separately. Every text is [Turkish, English].
globalThis.PullzySupportCore=(()=>{
  const hour=3600000;
  // hear: what the person may be going through. ask + choices: one question at a time.
  // Each choice brings another way to see it, a gentle and a clear draft, and one small step.
  const situations={
    late:{title:["Cevap gecikti","A reply is late"],
      hear:["Beklemek yorucu. İnsan sessizliği kendi en kötü tahminiyle dolduruyor. Elimizdeki tek bilgi şu: cevap gelmedi. Nedenini ikimiz de bilmiyoruz.","Waiting is tiring. We fill the silence with our worst guess. All we know is that no reply came. Neither of us knows why."],
      ask:["Bu ilk kez mi oluyor, yoksa sık mı?","Is this the first time, or does it happen a lot?"],
      choices:[
        {label:["İlk kez","First time"],view:["Tek seferlik bir boşluğun genelde seninle ilgisi olmaz: iş, yorgunluk, kötü bir gün. Hesap soran değil, kapı açan bir mesaj geri dönmeyi kolaylaştırır.","A single gap usually isn’t about you: work, tiredness, a bad day. A message that opens a door makes it easier to come back than one that asks for reasons."],
          soft:["Selam, aklıma geldin. Umarım iyisindir. Müsait olunca iki satır yaz, sevinirim.","Hey, you crossed my mind. Hope you’re okay. Drop me a line when you have a minute."],clear:["Bir süredir ses yok, merak ettim. Yoğunsan sorun değil, sadece bilmek isterim.","It’s been quiet for a while and I wondered. It’s fine if you’re busy, I’d just like to know."],
          step:["Bir mesaj at, sonra bugünü kendin için planla. İkinci mesajı yarından önce yazma.","Send one message, then plan today for yourself. No second message before tomorrow."]},
        {label:["Sık oluyor","It happens a lot"],view:["Tekrar ediyorsa konu tek bir mesaj değil, iletişim ritminiz. Bunu kızgınken değil, aranız iyiyken konuşmak daha çok işe yarar.","If it keeps happening it’s not about one message but about your rhythm. It works better to raise it when things are good, not when you’re annoyed."],
          soft:["Seninle yazışmak hoşuma gidiyor. Uzun süre ses çıkmayınca biraz boşlukta kalıyorum. Sana hangi sıklık rahat geliyor?","I like texting with you. When it goes quiet for long I feel a bit lost. What pace feels comfortable to you?"],clear:["Cevaplar uzun arayla gelince ne düşüneceğimi bilemiyorum. Yoğunken kısa bir “sonra yazarım” bana yeter. Olur mu?","When replies take long I don’t know what to think. A short “I’ll write later” is enough for me. Would that work?"],
          step:["Senin için “geç” ne demek, önce onu sayıyla yaz: iki saat mi, iki gün mü? Net olan şeyi istemek kolaydır.","First write down what “late” means to you in numbers: two hours or two days? Clear things are easier to ask for."]},
        {label:["Günlerdir ses yok","Nothing for days"],view:["Uzun sessizlik bazen bir cevaptır, bazen bir çekingenlik. Bir kez açık ve nazik yazmak sana ait. Sonrası ona ait. Israr etmemek kendine de iyi davranmaktır.","A long silence is sometimes an answer and sometimes shyness. Writing once, openly and kindly, is up to you. What follows is up to them. Not chasing is also being good to yourself."],
          soft:["Bir süredir yazışmadık. Seninle konuşmak güzeldi. İstersen kaldığımız yerden devam ederiz, istemezsen de anlarım.","We haven’t talked for a while. I enjoyed it. If you like, we can pick up where we left off, and if not I understand."],clear:["Devam etmek ister misin, bilmek isterim. Hayır da bir cevap, kırılmam.","I’d like to know if you want to keep talking. No is an answer too, I won’t be upset."],
          step:["Bu mesajdan sonra bir gün belirle. O gün geçerse konuyu kendin kapat ve yoluna bak.","Pick a day after this message. If it passes, close the topic for yourself and move on."]}
      ]},
    stuck:{title:["Konuşma tıkandı","The talk is stuck"],
      hear:["Her sohbet arada durur. Bu ilginin bittiğini göstermez, çoğu zaman sorular tek kelimelik cevaba izin veriyordur.","Every chat stalls at times. It doesn’t mean the interest is gone. Often the questions simply allow one-word answers."],
      ask:["Sence hangisi daha yakın?","Which one is closer?"],
      choices:[
        {label:["Konu bitti","We ran out of topics"],view:["Yeni konu aramak yerine eskisine dön. Daha önce söylediği küçük bir şeyi hatırlamak, yeni bir sorudan daha çok yakınlaştırır.","Instead of hunting for a new topic, go back to an old one. Remembering a small thing they said brings you closer than a new question."],
          soft:["Geçen anlattığın şey aklımda kaldı. Sonra ne oldu?","That thing you told me stayed with me. What happened next?"],clear:["İkimiz de tek kelimeye düştük galiba. Sana gerçek bir soru: bu hafta seni en çok ne mutlu etti?","I think we’ve both gone down to one-word answers. A real question then: what made you happiest this week?"],
          step:["“Nasılsın” yerine ayrıntı sor: ne, nerede, kiminle.","Instead of “how are you”, ask for a detail: what, where, with whom."]},
        {label:["Hep ben soruyorum","I ask everything"],view:["Yorulman normal. Soru sormayı bırakıp kendinden küçük bir şey anlat. Merak ediyorsa oradan tutar, etmiyorsa bunu da görmüş olursun.","It makes sense that you’re tired. Stop asking and tell something small about yourself. If they’re curious they’ll pick it up. If not, you’ll have seen that too."],
          soft:["Bugün yolda çok güzel bir şey gördüm, sana anlatasım geldi.","I saw something lovely on my way today and wanted to tell you."],clear:["Seni tanımayı seviyorum, senin de beni merak etmen hoşuma gider. Bana bir şey sorsana.","I like getting to know you, and I’d like you to be curious about me too. Ask me something."],
          step:["Bir gün soru sormadan bekle ve ne geldiğine bak.","Go one day without asking and see what comes."]},
        {label:["Gerildik","It got tense"],view:["Gergin konuşmada kimse tam duymaz. Kısa bir ara ve belli bir dönüş saati, haklı çıkmaktan daha çok işe yarar.","Nobody hears well in a tense talk. A short break with a set time to return helps more than being right."],
          soft:["Buradan güzel çıkmayız gibi geldi. Biraz ara verip akşam baştan konuşalım mı?","I don’t think this is going anywhere good. Shall we take a break and start over tonight?"],clear:["Seni duymak istiyorum ama böyle olmuyor. Bir saat sonra sakin kafayla dönüyorum.","I want to hear you, but not like this. I’ll be back in an hour with a clear head."],
          step:["Ara verdiğinde dönüş saatini söyle. Saatsiz ara, karşıdakine terk edilmek gibi gelir.","When you take a break, say when you’ll be back. A break without a time can feel like being left."]}
      ]},
    argue:{title:["Aynı konuda tartışıyoruz","We argue about the same thing"],
      hear:["Aynı tartışma dönüyorsa çoğu zaman konu görünen şey değildir. Altında duyulmamış bir ihtiyaç vardır.","If the same argument keeps coming back, it’s rarely about the thing itself. There’s usually a need underneath that hasn’t been heard."],
      ask:["Tartışırken en çok hangisini hissediyorsun?","What do you feel most while arguing?"],
      choices:[
        {label:["Duyulmuyorum","I’m not heard"],view:["Duyulmak için önce onu duyduğunu göstermek ters gelir ama gerilimi en hızlı düşüren şey budur: söylediğini kendi cümlenle tekrar et, sonra seninkini söyle.","It feels backwards, but showing you heard them first lowers the tension fastest: repeat their point in your words, then say yours."],
          soft:["Söylediğini doğru anlamak istiyorum. Senin için zor olan şu muydu: … ?","I want to get this right. Was this the hard part for you: … ?"],clear:["Önce seni dinleyeceğim, sonra beni de aynı şekilde dinlemeni istiyorum.","I’ll listen to you first, then I’d like you to listen to me the same way."],
          step:["Bir sonraki konuşmada ilk cümlen bir özet olsun, savunma değil.","Next time let your first sentence be a summary, not a defence."]},
        {label:["Suçlanıyorum","I feel blamed"],view:["Suçlanınca savunuruz, savununca karşı taraf daha yüksek sesle söyler. İçinde haklı bir parça varsa önce onu kabul etmek döngüyü kırar.","When blamed we defend, and then the other person says it louder. Accepting the part that’s fair breaks the loop."],
          soft:["Bir yerde haklısın: … Kalanını da sakin konuşalım istiyorum.","You’re right about one part: … I’d like to talk calmly about the rest."],clear:["“Sen hep” diye başlayınca kapanıyorum. Bana tek bir örnek ver, onu konuşalım.","When it starts with “you always” I shut down. Give me one example and let’s talk about that."],
          step:["Kendi cümlelerinden “hep” ve “hiç” kelimelerini çıkar.","Take “always” and “never” out of your own sentences."]},
        {label:["Yoruldum","I’m tired"],view:["Yorgunken çözüm çıkmaz. Konuyu bir cümleye indir ve bir haftalık küçük bir deneme öner. Denemek, ikna etmekten kolaydır.","Nobody solves things while tired. Bring the topic down to one sentence and suggest a small one-week trial. Trying is easier than convincing."],
          soft:["Bunu çözmek istiyorum ama aynı yerde dönüyoruz. Bir hafta küçük bir şey deneyelim mi?","I want to solve this but we’re going in circles. Shall we try one small thing for a week?"],clear:["Bu konuyu bugün kapatıyorum, pazar günü yarım saat ayıralım.","I’m closing this for today. Let’s give it half an hour on Sunday."],
          step:["Tek konu, yarım saat, sonunda tek bir karar.","One topic, half an hour, one decision at the end."]}
      ]},
    trust:{title:["Kıskançlık ve güven","Jealousy and trust"],
      hear:["Bu his rahatsız edici ama ayıp değil. Sana neyin önemli olduğunu söylüyor. Gerçek mi, tahmin mi, onu birlikte ayıralım.","It’s an uncomfortable feeling, not a shameful one. It tells you what matters to you. Let’s separate what’s real from what’s a guess."],
      ask:["Gördüğün bir şey mi var, yoksa içine doğan bir şey mi?","Did you see something, or is it a feeling?"],
      choices:[
        {label:["Gördüm","I saw something"],view:["Gördüğün şeyi yorum katmadan söylemek konuşmayı açık tutar. “Bunu gördüm, böyle hissettim” ile “Beni kandırıyorsun” çok farklı yerlere gider.","Saying what you saw without a verdict keeps the talk open. “I saw this and felt that” goes somewhere very different from “you’re lying to me”."],
          soft:["Şunu gördüm ve içim rahat etmedi: … Senden dinlemek istiyorum.","I saw this and it didn’t sit right: … I’d like to hear it from you."],clear:["Bu konuda açık bir cevaba ihtiyacım var. Tahmin yürütmek istemiyorum.","I need a clear answer about this. I don’t want to guess."],
          step:["Konuşmadan önce gördüğünü tek cümleyle yaz. Yorum varsa çıkar.","Before talking, write what you saw in one sentence. Take out any verdict."]},
        {label:["İçime doğdu","It’s a feeling"],view:["His bir bilgi, kanıt değil. Eski bir yaradan da gelebilir. Suçlamadan güven istemek mümkün, telefonunu kontrol etmek ise güveni büyütmez.","A feeling is information, not proof. It may come from an old wound. You can ask for reassurance without blame. Checking someone’s phone never builds trust."],
          soft:["Ortada bir şey yok ama bugün biraz güvensiz hissettim. Bana iki güzel cümle yazar mısın?","Nothing happened, I just felt a bit insecure today. Would you write me two kind lines?"],clear:["Kıskandım, bunu saklamak istemiyorum. Seni suçlamıyorum, sadece bil istedim.","I got jealous and don’t want to hide it. I’m not blaming you, I just wanted you to know."],
          step:["Aynı hissi en son ne zaman yaşadın? O kişi bu kişi mi?","When did you last feel this? Was it with this person?"]},
        {label:["O beni kıskanıyor","They’re jealous of me"],view:["Onu rahatlatmak güzel, ama kiminle görüştüğün, ne giydiğin, telefonun sana ait. Güven istemek başka, denetlemek başka.","Reassuring them is kind, but whom you see, what you wear and your phone are yours. Asking for trust is one thing, control is another."],
          soft:["Rahatsız olduğunu duydum, benim için önemlisin. Ama arkadaşlarımla görüşmeye devam edeceğim.","I hear that it bothers you, and you matter to me. I’ll still see my friends."],clear:["Telefonumu göstermeyeceğim. Aklına takılanı sorabilirsin, cevap veririm.","I won’t show you my phone. You can ask what’s on your mind and I’ll answer."],
          step:["Bu istekler artıyor ya da seni korkutuyorsa güvendiğin birine anlat.","If these demands grow or scare you, tell someone you trust."]}
      ]},
    pace:{title:["Hızımız farklı","We move at different speeds"],
      hear:["Birinin hızlı, birinin yavaş olması kötü bir işaret değil. Sorun hız farkı değil, konuşulmamış olması.","One being fast and one being slow isn’t a bad sign. The gap isn’t the problem, not talking about it is."],
      ask:["Sen hangi taraftasın?","Which side are you on?"],
      choices:[
        {label:["Yavaş gitmek istiyorum","I want to go slowly"],view:["Yavaşlamak istemek reddetmek değildir ama açıklanmazsa öyle anlaşılır. Neye evet dediğini de söyle.","Wanting to slow down isn’t rejection, but it reads that way if you don’t explain. Say what you do want as well."],
          soft:["Seninle vakit geçirmeyi seviyorum. Biraz yavaş gidince daha rahat hissediyorum.","I like spending time with you. I feel more at ease when we take it a bit slower."],clear:["Buna henüz hazır değilim. Hazır olunca ben söylerim, o zamana kadar sorma lütfen.","I’m not ready for that yet. I’ll tell you when I am, so please don’t ask until then."],
          step:["Bugün neye evet dediğini bir cümleyle söyle.","Say in one sentence what you’re saying yes to today."]},
        {label:["Ben daha hızlıyım","I’m the faster one"],view:["Heyecanın güzel. Karşındaki yavaşsa ona süre vermek geri adım değil. Baskısız ilgi, çok istemekten daha çekicidir.","Your excitement is lovely. Giving a slower person time isn’t a step back. Interest without pressure is more attractive than wanting a lot."],
          soft:["Acelem yok, seninle ilgileniyorum ve bunu bil istedim. Tempoyu sen söyle.","No rush. I’m interested and wanted you to know. You set the pace."],clear:["Ben daha sık görüşmek isterim. Sana ne kadarı iyi gelir?","I’d like to meet more often. How much feels good to you?"],
          step:["Bu hafta teklifi bir kez yap, sonra onun önerisini bekle.","Make one offer this week, then wait for theirs."]},
        {label:["İlişkinin adını merak ediyorum","I wonder what we are"],view:["Belirsizlik seni yoruyorsa sormak hakkın. Cevabı duymaya hazır olduğun bir gün seç.","If not knowing wears you out, you’re allowed to ask. Pick a day when you’re ready to hear the answer."],
          soft:["Seninle nereye gittiğimizi merak ediyorum. Bugün cevap vermek zorunda değilsin.","I’ve been wondering where this is going. You don’t have to answer today."],clear:["Ben ciddi bir şey istiyorum. Sen ne istiyorsun?","I want something serious. What do you want?"],
          step:["Duymak istemediğin cevap gelirse ne yapacağını önceden düşün.","Think beforehand about what you’ll do if it’s the answer you don’t want."]}
      ]},
    date:{title:["İlk buluşma heyecanı","First date nerves"],
      hear:["Heyecan, önemsediğinin işareti. Karşındaki de büyük ihtimalle aynı durumda.","Nerves mean you care. They’re most likely feeling the same."],
      ask:["En çok ne zorluyor?","What’s the hardest part?"],
      choices:[
        {label:["Nasıl teklif edeceğim","How to ask"],view:["İyi teklif küçük ve nettir: gün, saat, kısa bir plan ve kolay bir “hayır” yolu.","A good offer is small and clear: a day, a time, a short plan and an easy way to say no."],
          soft:["Seninle bir kahve içmek isterim. Bu hafta uygun bir akşamın var mı? Olmazsa başka zaman.","I’d love to have a coffee with you. Any free evening this week? If not, another time."],clear:["Perşembe yedide bir saatlik kahveye ne dersin? Yeri sen seç.","How about an hour of coffee on Thursday at seven? You pick the place."],
          step:["Kalabalık bir yer ve bir saatlik plan iki tarafı da rahatlatır.","A busy place and a one-hour plan put both of you at ease."]},
        {label:["Ne konuşacağım","What to talk about"],view:["Hazır soru listesi yerine iki hikâye götür. İnsanlar sorgulanmayı değil, eşlik edilmeyi sever.","Bring two stories instead of a list of questions. People like company, not an interview."],
          soft:["Buluşmadan önce itiraf: biraz heyecanlıyım. Sen de öyleysen ödeşiriz.","A confession before we meet: I’m a bit nervous. If you are too, we’re even."],clear:["Yarın bana en sevdiğin yeri anlatmanı istiyorum. Merakla bekliyorum.","Tomorrow I want you to tell me about your favourite place. I’m curious."],
          step:["Gitmeden önce bir arkadaşına nerede olacağını söyle.","Tell a friend where you’ll be before you go."]},
        {label:["Buluşma iyi geçmedi","It didn’t go well"],view:["Bir buluşma seni ölçmez. İki insanın o akşamki hali denk gelmemiş olabilir. İstersen bir kez daha dener, istemezsen nazikçe kapatırsın.","One date doesn’t measure you. Two people’s evenings may not have lined up. You can try once more, or close it kindly."],
          soft:["Dün biraz gergindim, normalde daha rahatım. Bir şans daha verir misin?","I was tense yesterday, I’m usually more relaxed. Would you give it another try?"],clear:["Tanıştığımıza sevindim ama aramızda o kıvılcımı hissetmedim. Sana iyi dileklerimle.","I’m glad we met, but I didn’t feel the spark. I wish you well."],
          step:["Bir şey iyi gitti. Onu bul ve bir sonrakine götür.","One thing went well. Find it and take it to the next one."]}
      ]},
    sorry:{title:["Kırdım, özür dileyeceğim","I hurt them and want to apologise"],
      hear:["Özür dilemek istemen iyi bir başlangıç. İyi bir özür kısa olur, içinde “ama” geçmez.","Wanting to apologise is a good start. A good apology is short and has no “but” in it."],
      ask:["Ne oldu?","What happened?"],
      choices:[
        {label:["Kırıcı bir şey söyledim","I said something hurtful"],view:["Ne dediğini söyle, onda ne hissettirdiğini tahmin et, ne yapacağını ekle. Affetmesini isteme, zamanı ona bırak.","Name what you said, guess how it felt, and say what you’ll do differently. Don’t ask to be forgiven, leave the time to them."],
          soft:["O söylediğim kırıcıydı, üzgünüm. Hazır olduğunda konuşmak isterim.","What I said was hurtful and I’m sorry. I’d like to talk when you’re ready."],clear:["Sana öyle konuşmam yanlıştı. Bir daha sinirliyken yazmayacağım.","It was wrong to speak to you like that. I won’t write when I’m angry again."],
          step:["Özrü bir kez gönder. Cevap gelmezse tekrar etme.","Send it once. If there’s no reply, don’t repeat it."]},
        {label:["Sözümü tutmadım","I broke a promise"],view:["Neden değil, telafi önemli. Bahane uzadıkça özür küçülür.","Repair matters more than reasons. The longer the excuse, the smaller the apology."],
          soft:["Söz verip yapmadım, seni beklettim. Bunu telafi etmek istiyorum.","I promised and didn’t do it, and kept you waiting. I want to make it up to you."],clear:["Haklısın, sözümü tutmadım. Cumartesi boşum, bu kez ben ayarlıyorum.","You’re right, I didn’t keep my word. I’m free on Saturday and I’ll arrange it this time."],
          step:["Bu hafta tutabileceğin küçük bir söz ver ve tut.","Make one small promise you can keep this week, and keep it."]},
        {label:["O bana kırıldı ama nedenini bilmiyorum","They’re hurt and I don’t know why"],view:["Tahminle özür dilemek boşa gider. Önce sor, sonra sadece dinle.","Apologising on a guess misses the mark. Ask first, then just listen."],
          soft:["Sende bir kırgınlık seziyorum. Bir şey yaptıysam bilmek isterim.","I sense you’re hurt. If I did something, I’d like to know."],clear:["Seni kırdıysam açıkça söyle, savunmaya geçmeden dinleyeceğim.","If I hurt you, tell me straight. I’ll listen without defending myself."],
          step:["Cevabı okuyunca on dakika bekle, sonra yaz.","When you read the answer, wait ten minutes before writing."]}
      ]},
    bounds:{title:["Sınır koymak istiyorum","I want to set a boundary"],
      hear:["Rahat olmadığın bir şey için gerekçe borcun yok. Sınır, ilişkiyi bitirmek değil, nasıl süreceğini söylemektir.","You don’t owe a reason for what doesn’t feel right. A boundary doesn’t end things, it says how they can go on."],
      ask:["Konu ne?","What is it about?"],
      choices:[
        {label:["Konuşma tarzı","How they talk to me"],view:["Neyin rahatsız ettiğini ve devam ederse ne yapacağını söyle. İkna etmene gerek yok.","Say what bothers you and what you’ll do if it goes on. You don’t have to convince anyone."],
          soft:["Bu şaka bana iyi gelmiyor, yapmazsan sevinirim.","That joke doesn’t feel good to me. I’d be glad if you stopped."],clear:["Benimle böyle konuşma. Devam ederse sohbeti bırakırım.","Don’t talk to me like that. If it goes on, I’ll leave the chat."],
          step:["Söylediğin sonucu uygulamaya hazır ol. Sınırı sınır yapan budur.","Be ready to do what you said. That’s what makes it a boundary."]},
        {label:["Fotoğraf ya da yakınlık","Photos or intimacy"],view:["Hayır tam bir cümledir. Israr eden biri, cevabını değil isteğini önemsiyor demektir.","No is a full sentence. Someone who insists cares about their wish, not your answer."],
          soft:["Fotoğraf paylaşmak bana göre değil, böyle iyiyiz.","Sharing photos isn’t for me, I’m fine like this."],clear:["Hayır. Lütfen tekrar isteme.","No. Please don’t ask again."],
          step:["Israr sürerse engellemek ya da bildirmek abartı değildir.","If they keep pushing, blocking or reporting isn’t an overreaction."]},
        {label:["Zamanım ve alanım","My time and space"],view:["Alan istemek uzaklaşmak değil. Ne zaman döneceğini söylersen yanlış anlaşılmaz.","Needing space isn’t pulling away. If you say when you’ll be back, it won’t be misread."],
          soft:["Bu akşam biraz kendimle kalacağım, yarın konuşalım mı?","I’ll keep this evening to myself. Talk tomorrow?"],clear:["Hafta içi geç saatte yazışamıyorum. Akşam dokuza kadar buradayım.","I can’t text late on weekdays. I’m here until nine."],
          step:["Bu hafta bir akşamı kendine ayır ve önceden haber ver.","Keep one evening for yourself this week and say so in advance."]}
      ]},
    end:{title:["Nazikçe bitirmek istiyorum","I want to end it kindly"],
      hear:["Bitirmek de bir özen ister. Kısa ve açık bir cümle, yavaş yavaş kaybolmaktan daha naziktir.","Ending takes care too. One short, clear sentence is kinder than fading away."],
      ask:["Kararın ne kadar net?","How sure are you?"],
      choices:[
        {label:["Netim","I’m sure"],view:["Umut verecek açık kapı bırakma. “Şu an yoğunum” demek beklemeye iter.","Don’t leave a door open that gives hope. “I’m busy right now” makes people wait."],
          soft:["Seni tanımak güzeldi ama devam etmek istemiyorum. Sana iyi dileklerimle.","It was nice getting to know you, but I don’t want to continue. I wish you well."],clear:["Aramızda aradığımı bulamadım, burada bırakıyorum. Kendine iyi bak.","I didn’t find what I’m looking for between us, so I’ll leave it here. Take care."],
          step:["Mesajı gönderdikten sonra eşleşmeyi kaldırabilirsin. Açıklama borcun yok.","You can remove the match after sending. You don’t owe an explanation."]},
        {label:["Kararsızım","I’m not sure"],view:["Neyi özleyeceğini ve neyin yorduğunu yan yana yaz. Yorgunluk mu, uyumsuzluk mu, orada görünür.","Write down what you’d miss and what wears you out, side by side. You’ll see whether it’s tiredness or a mismatch."],
          soft:["Bu aralar kafam karışık. Birkaç gün düşünmek istiyorum, cuma yazarım.","My head’s a bit full. I’d like a few days to think and will write on Friday."],clear:["Bir şeyler benim için yürümüyor, konuşmadan karar vermek istemiyorum.","Something isn’t working for me and I don’t want to decide without talking."],
          step:["Kendine üç gün ver ve bu sürede karar mesajı yazma.","Give yourself three days and don’t send a deciding message until then."]},
        {label:["O bitirdi","They ended it"],view:["Üzülmen normal, süresi kısa olsa da bir umut bitti. Neden aramak yerine bugün sana iyi gelen tek şeyi yap.","It’s normal to be sad. Even if it was short, a hope ended. Instead of looking for reasons, do one thing that feels good today."],
          soft:["Açık söylediğin için teşekkür ederim. Sana iyi dileklerimle.","Thank you for being open. I wish you well."],clear:["Kararını anladım. Bir süre yazışmamak bana iyi gelecek.","I understand your decision. Not texting for a while will be good for me."],
          step:["Eski mesajları bir hafta okuma.","Don’t reread the old messages for a week."]}
      ]},
    uneasy:{title:["İçime sinmeyen bir şey var","Something feels off"],
      hear:["Bu hissi ciddiye alman doğru. Emin olman gerekmiyor, rahatsız olman yeterli.","You’re right to take that feeling seriously. You don’t need to be certain, being uncomfortable is enough."],
      ask:["Hangisine daha yakın?","Which is closer?"],
      choices:[
        {label:["Yanlış anlaşılma olabilir","It may be a misunderstanding"],view:["Yazıda ton kaybolur. Niyetini bir kez açıkça sor. Verdiği cevap, sana ilk mesajdan daha çok şey söyler.","Tone gets lost in text. Ask once, plainly, what they meant. The answer will tell you more than the first message."],
          soft:["Bunu yanlış anlamak istemem, ne demek istedin?","I don’t want to misread this. What did you mean?"],clear:["O mesaj bana iyi gelmedi. Ne demek istediğini açıklar mısın?","That message didn’t feel good. Can you explain what you meant?"],
          step:["Cevabı savunma mı, anlama çabası mı? Kararını buna göre ver.","Is the answer a defence or an effort to understand? Decide based on that."]},
        {label:["Israr ediyor","They keep pushing"],view:["Hayır dedikten sonra süren ısrar yanlış anlaşılma değildir. Bir kez net söyle. Sürerse engellemen ve bildirmen yerinde olur.","Pushing after a no isn’t a misunderstanding. Say it clearly once. If it goes on, blocking and reporting are the right move."],
          soft:["Bunu istemediğimi söylemiştim, lütfen saygı duy.","I said I don’t want this. Please respect it."],clear:["Son kez söylüyorum: hayır.","I’m saying this one last time: no."],
          step:["Mesajları silme, gerekirse gösterebilmen için dursun.","Don’t delete the messages, so you can show them if needed."]},
        {label:["Para ya da özel bilgi istedi","They asked for money or private details"],view:["Tanışma uygulamasında para, kod, kimlik ya da adres isteyen biri büyük olasılıkla dolandırmaya çalışıyordur. Burada konuşup çözecek bir şey yok, bildir ve engelle.","Someone on a dating app who asks for money, codes, ID or an address is most likely running a scam. There’s nothing to talk through here. Report and block."],
          soft:["Bu tür bilgileri paylaşmıyorum.","I don’t share that kind of information."],clear:["Para göndermem. Sohbeti kapatıyorum.","I don’t send money. I’m ending this chat."],
          step:["Bir şey gönderdiysen bankanla hemen görüş.","If you already sent something, contact your bank right away."]}
      ]}
  };
  const order=["late","stuck","argue","trust","pace","date","sorry","bounds","end","uneasy"];
  const plain=text=>String(text ?? "").toLocaleLowerCase("tr").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/ı/g,"i").replace(/[’']/g,"").trim();
  const patterns=[
    ["uneasy",/para iste|iban|dolandir|israr ed|rahatsiz ed|tuhaf|supheli|asked for money|scam|keeps pushing|creepy|feels off/],
    ["sorry",/ozur|kirdim|uzdum onu|hata yaptim|apolog|sorry|i hurt/],
    ["end",/bitir|ayril|birakmak ist|terk ett|break ?up|end it|dumped|left me\b/],
    ["trust",/kiskan|guven|yalan|aldat|baskasi|jealous|trust|\blied\b|\blying\b|cheat/],
    ["bounds",/sinir koy|sinirlar|istemiyorum|zorluyor|boundar|dont want|pressur/],
    ["argue",/kavga|tartis|bagir|fight|argu|yell/],
    ["pace",/hizli gid|cok hizli|yavas|acele|ciddi mi|adi ne|neyiz|too fast|slow down|what are we|serious/],
    ["date",/bulus|randevu|teklif|heyecan|first date|\bdate\b|nervous|ask (him|her|them) out/],
    ["late",/cevap ver|yazm(iyor|adi)|donmedi|sessiz|gorildu|goruldu|gec yaz|no reply|hasnt replied|left me on read|ghost|silen/],
    ["stuck",/ne yaz|tikan|konu bul|sikici|kisa cevap|what (do|should) i (say|write|text)|stuck|boring|one.word|draft/]
  ];
  const read=text=>patterns.find(([,pattern])=>pattern.test(plain(text)))?.[0] || null;
  const danger=text=>/\b(intihar|kendimi oldur|siddet|vurdu|dovdu|beni tehdit|tehdit ed|takip ed(iyor|ip)|(ondan|benden) kork|beni korkut|suicid\w*|kill myself|threat\w*|unsafe|abus\w*|hit me|stalk\w*|scared of)/.test(plain(text));

  // Neutral facts from the messages on this device. No guess about the other person.
  function facts(messages,now=Date.now()){
    const talk=(messages || []).filter(message=>message.sentAt && (message.side==="me" || message.side==="bot"));
    const last=talk.at(-1),mine=talk.filter(message=>message.side==="me").length;
    if(!last) return {last:null,hours:0,mine:0,theirs:0};
    return {last:last.side==="me" ? "me" : "them",hours:Math.max(0,Math.floor((now-last.sentAt)/hour)),mine,theirs:talk.length-mine};
  }
  const span=hours=>hours<1 ? ["bir saatten az","less than an hour"] : hours<48 ? [hours+" saat",hours+(hours===1 ? " hour" : " hours")] : [Math.floor(hours/24)+" gün",Math.floor(hours/24)+" days"];
  function noticed({last,hours,mine,theirs},name){
    if(!last) return [name+" ile sohbetinizde henüz mesaj yok.","There are no messages with "+name+" yet."];
    const [tr,en]=span(hours);
    const who=last==="me" ? ["Son mesaj senden, üzerinden "+tr+" geçmiş.","You wrote last, "+en+" ago."] : ["Son mesaj "+name+" tarafından yazılmış, üzerinden "+tr+" geçmiş.",name+" wrote last, "+en+" ago."];
    const uneven=mine+theirs>=6 && (mine>=theirs*2 ? ["Mesajların çoğu senden gelmiş.","Most messages are yours."] : theirs>=mine*2 ? ["Mesajların çoğu ondan gelmiş.","Most messages are theirs."] : null);
    return [0,1].map(index=>who[index]+(uneven ? " "+uneven[index] : ""));
  }

  // The same question, answered separately. `deal` is what you could agree on from that answer.
  const pairs=[
    {ask:["Cevap gecikince sana ne iyi gelir?","What helps when a reply is late?"],options:[
      {label:["Kısa bir haber","A short heads-up"],deal:["yoğunken kısa bir “sonra yazarım” atalım","send a short “I’ll write later” when busy"]},
      {label:["Rahat bırakılmak","Being left alone"],deal:["cevap gecikince üst üste yazmayalım","not send several messages in a row while waiting"]},
      {label:["Akşam uzun konuşmak","A long talk in the evening"],deal:["akşamları kendimize yarım saat ayıralım","keep half an hour for us in the evening"]}]},
    {ask:["Kırıldığında önce neye ihtiyacın olur?","When you’re hurt, what do you need first?"],options:[
      {label:["Dinlenmeye","To be heard"],deal:["önce dinleyelim, çözümü sonra arayalım","listen first and look for a fix later"]},
      {label:["Biraz zamana","Some time"],deal:["ara istersek dönüş saatini söyleyelim","say when we’ll be back if we need a break"]},
      {label:["Çözüme","A fix"],deal:["her konuşmayı küçük bir kararla bitirelim","end each talk with one small decision"]}]},
    {ask:["Ne sıklıkta yazışmak sana iyi gelir?","How often do you like to text?"],options:[
      {label:["Gün içinde sık","Often during the day"],deal:["gün içinde küçük mesajlar atalım","send small messages during the day"]},
      {label:["Günde bir iki","Once or twice a day"],deal:["günde en az bir kez hal hatır soralım","check in at least once a day"]},
      {label:["Az ama uzun","Rarely but long"],deal:["haftada bir akşam uzun uzun konuşalım","have one long talk a week"]}]},
    {ask:["Buluşma konusunda hangisi sana yakın?","What feels right about meeting?"],options:[
      {label:["Yakında kısa bir kahve","A short coffee soon"],deal:["bu hafta kısa bir kahve için gün bakalım","look for a day for a short coffee this week"]},
      {label:["Önce biraz daha sohbet","More chatting first"],deal:["buluşmadan önce bir hafta daha tanışalım","get to know each other for another week first"]},
      {label:["Önce görüntülü","A video call first"],deal:["önce on dakikalık görüntülü konuşalım","start with a ten-minute video call"]}]},
    {ask:["Zor bir konuyu nasıl açalım?","How should we raise a hard topic?"],options:[
      {label:["Yazarak","In writing"],deal:["zor konuyu önce yazıyla haber verelim","announce a hard topic in writing first"]},
      {label:["Sesli","By voice"],deal:["zor konuyu yazıyla değil sesle konuşalım","talk hard topics through by voice, not text"]},
      {label:["Yüz yüze","In person"],deal:["zor konuyu yüz yüze konuşmaya bırakalım","keep hard topics for when we meet"]}]}
  ];
  const hash=text=>[...String(text)].reduce((sum,letter)=>(sum*33+letter.charCodeAt(0))>>>0,5381);
  // A demo match answers for itself; the pick is fixed before you answer.
  const partnerAnswer=(id,index)=>hash(id+":"+index)%pairs[index].options.length;
  function compare(index,mine,theirs){
    const {options}=pairs[index],a=options[mine],b=options[theirs],same=mine===theirs;
    return {same,deal:same ? [0,1].map(at=>["Bu hafta ","This week let’s "][at]+a.deal[at]+".") : ["Bu hafta "+a.deal[0]+", "+b.deal[0]+".","This week let’s "+a.deal[1]+" and "+b.deal[1]+"."]};
  }
  return {situations,order,read,danger,facts,span,noticed,pairs,partnerAnswer,compare};
})();
