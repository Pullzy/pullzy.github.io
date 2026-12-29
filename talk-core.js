"use strict";

// How demo people answer, free of DOM. A reply has up to two short messages, may bring a GIF, and offers quick answers.
// Every line is [Turkish, English]. `memory` lives in the match, so nobody asks the same thing twice.
globalThis.PullzyTalkCore=(()=>{
  // Follow-ups, reactions and everyday events live in talk-threads.js.
  const {threads}=globalThis.PullzyTalkThreads,events=Object.entries(threads).filter(([,thread])=>thread.match);
  // Everyday spelling is put back into full words, so "napıyosun" is understood like "ne yapıyorsun".
  const spelling=[[/([a-z])\1{2,}/g,"$1"],[/\bn+a+[bp]+i?y+(o+|a+)(r?s[iu]?n|n|r?sunuz)?\b/g,"ne yapiyorsun"],[/\bn[eab]*pi?o?sun\b|\bnpyrsn\b|\bnapion\b/g,"ne yapiyorsun"],[/\bnapt[iu]n\b/g,"ne yaptin"],[/\bnap(i?ca|aca)[kn]?(s[iu]n|n)?\b/g,"ne yapacaksin"],[/\bnapa(yim|cam)\b/g,"ne yapayim"],
    [/\bna+ber+\b|\bnbr\b|\bnaburun\b/g,"naber"],[/\bnoldu\b/g,"ne oldu"],[/\bnoluyo?r?\b/g,"ne oluyor"],[/\bn[ei]rdesin\b/g,"neredesin"],[/\bnassin\b|\bnasi(l)?sn?\b|\bnslsn\b/g,"nasilsin"],[/\bnasisin\b/g,"nasilsin"],[/\bnasi\b/g,"nasil"],[/\borda\b/g,"orada"],[/\bburda\b/g,"burada"],[/\bnerde\b/g,"nerede"],[/\bii+(y[iu]m)?\b/g,"iyi$1"],[/\biim\b/g,"iyiyim"],[/\bt[ae]?mm\b/g,"tamam"],[/\bt(e?s)k(ler)?\b/g,"tesekkurler"],
    [/\bevt\b/g,"evet"],[/\bhyr\b/g,"hayir"],[/\bsaol+\b/g,"sagol"],[/\bdi+l\b|\bdeil\b/g,"degil"],[/\bbi\b/g,"bir"],[/\bbi(s|r s)e?i?y?\b/g,"bir sey"],[/\bbir sey(ler)?\b/g,"bir sey$1"],[/\bgorusrz\b/g,"gorusuruz"],[/\bcnm\b/g,"canim"],
    [/([a-z][iu]yo)n\b/g,"$1rsun"],[/([a-z][iu]yo)(sun(uz)?|m|lar|z)?\b/g,(_,stem,end="")=>stem+"r"+(end==="m" ? "um" : end==="z" ? "uz" : end)],[/([a-z][iu]yorum|[a-z]iyorsun|(?:di|du|ti|tu)n|\bvar|\byok)(mi|mu)\b/g,"$1 $2"]];
  const tidy=said=>spelling.reduce((text,[pattern,full])=>text.replace(pattern,full),said);
  const plain=text=>tidy(String(text || "").toLocaleLowerCase("tr").replaceAll("ı","i").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[’']/g,"'").trim());
  const word=list=>new RegExp("(^|[^a-z0-9])("+list+")");
  // say: something about themselves · ask: a question, quick answers, and what they say once it is answered
  const topics={
    coffee:{match:word("kahve|espresso|latte|filtre|cay\\b|caya|cayi|coffee|cafe|kafe|tea\\b"),
      say:[["Ben filtre kahveciyim, sütü ayrı isterim.","I’m a filter coffee person, milk on the side."],["Kahvenin iyisi değil, yanındaki sohbet akılda kalıyor bence.","I think you remember the company more than the coffee."],["Sabah ilk fincan bitmeden bana önemli bir şey sorma derim.","Don’t ask me anything important before my first cup."]],
      ask:[[["Sen nasıl içiyorsun?","How do you take yours?"],[["Sade","Black"],["Bol sütlü","Lots of milk"],["Ben çaycıyım","I’m a tea person"]],["Bunu bir kenara yazdım, sipariş verirken lazım olur.","Noted. That’ll come in handy when we order."]],[["Kafede cam kenarı mı, köşe koltuk mu?","Window seat or corner sofa?"],[["Cam kenarı","Window"],["Köşe koltuk","Corner sofa"]],["O masayı erkenden kapmak lazım.","We’d better grab that table early."]],[["Kahvenin yanına tatlı şart mı sence?","Is dessert with coffee a must?"],[["Kesinlikle","Absolutely"],["Sadece kahve","Just coffee"]],["Not ettim, garsona ben söylerim.","Noted, I’ll tell the waiter."]]]},
    music:{match:word("muzik|sarki|konser|album|plak|caz\\b|rock|music|song|gig|concert|playlist|jazz"),
      say:[["Küçük sahneleri büyük konserlere tercih ediyorum, sanki herkes tanışıyor gibi.","I prefer tiny stages to big arenas. Feels like everyone knows each other."],["Bu hafta aynı şarkıyı galiba kırk kez dinledim.","I’ve played one song about forty times this week."],["Arabada şarkı söylerim ama ses konusunda uyarmış olayım.","I sing in the car. Consider this your warning."]],
      ask:[[["Bana tek bir şarkı göndersen hangisi olurdu?","If you sent me one song, which would it be?"],[["Eski bir Sezen","Something old and slow"],["Hareketli bir şey","Something upbeat"],["Sen başla","You go first"]],["Güzel, bu akşam bunun peşine düşerim.","Nice, that’s my evening sorted."]],[["Konserde önde misin, arkada mı?","Front row or back of the room?"],[["En önde","Front row"],["Arkada, rahat","At the back, relaxed"]],["O zaman seni kalabalıkta nerede bulacağımı biliyorum.","Now I know where to find you in a crowd."]],[["Dans ettiren mi, düşündüren mi?","Songs to dance to or think to?"],[["Dans","Dance"],["Düşündüren","Think"]],["Tam tahmin ettiğim gibi çıktı.","Exactly what I guessed."]]]},
    film:{match:word("film|dizi|sinema|netflix|movie|series|cinema"),
      say:[["Sinemada fragmanları bile kaçırmam.","I won’t even miss the trailers."],["Sevdiğim filmi üçüncü kez izlemek yeni filme şans vermekten kolay geliyor.","Watching a favourite for the third time beats risking a new one."]],
      ask:[[["Mısırı tuzlu mu alırsın, karamelli mi?","Salted or caramel popcorn?"],[["Tuzlu","Salted"],["Karamelli","Caramel"],["Karışık","Both"]],["Büyük boy alırız, tartışma çıkmaz.","We’ll get the large one and nobody argues."]],[["Son izlediğin iyi film neydi?","What’s the last good film you saw?"],[["Bir komedi","A comedy"],["Romantik bir şey","Something romantic"],["Uzun zamandır yok","It’s been a while"]],["O zaman film seçimi sende.","Then you’re in charge of picking the film."]]]},
    book:{match:word("kitap|roman\\b|siir|okuyor|book|novel|poem|reading"),
      say:[["Çantamda hep bir kitap var, yarısı bitmemiş durumda.","There’s always a book in my bag, usually half finished."],["Kitapçıya bir şey almadan girip çıkamıyorum.","I can’t leave a bookshop empty-handed."]],
      ask:[[["Şu an elinde ne var?","What are you reading now?"],[["Bir roman","A novel"],["Uzun zamandır okumadım","Nothing lately"],["Önerin var mı?","Any suggestions?"]],["Okuyan insanla sohbet başka oluyor, bana da anlat.","Talking to a reader is different. Tell me about it."]]]},
    art:{match:word("sanat|sergi|muze|resim|tiyatro|fotograf|art\\b|museum|gallery|theatre|photo"),
      say:[["Sergiye yarım saat diye girip kapanışta çıkıyorum.","I go to an exhibition for half an hour and leave at closing time."],["Bir resmin önünde hiç konuşmadan durabilen insanları seviyorum.","I like people who can stand in front of a painting and say nothing."]],
      ask:[[["Müzede her şeyi okur musun, gözüne takılana mı gidersin?","Do you read every label or follow your eyes?"],[["Hepsini okurum","Every label"],["Gözüme takılana","I follow my eyes"]],["O zaman seninle sergi gezmek kolay olur.","Then you’d be easy to visit a gallery with."]],[["Fotoğraf çekmeyi mi seversin, çekilmeyi mi?","Taking photos or being in them?"],[["Çekmeyi","Taking them"],["Çekilmeyi","Being in them"],["İkisi de zor","Neither"]],["Tamam, kimin elinde kamera olacağı belli oldu.","Okay, that settles who holds the camera."]]]},
    outdoors:{match:word("yuruyus|doga\\b|dogada|park\\b|parkta|dag\\b|daga|orman|piknik|manzara|hik(e|ing)|mountain|forest|deniz\\b|denize|sahil|kamp|bisiklet|walk|hike|beach|sea\\b|outdoor|bike"),
      say:[["Kafam karışınca yürürüm, eve gelene kadar çözülür.","When my head’s full I walk. It’s sorted by the time I’m home."],["Gün batımını kaçırdığım günler eksik geçmiş gibi geliyor.","A day without the sunset feels unfinished."]],
      ask:[[["Gün doğumu mu, gün batımı mı?","Sunrise or sunset?"],[["Gün batımı","Sunset"],["Gün doğumu","Sunrise"],["Uyku","Sleep"]],["Bu saatleri takvime yazdım bile.","I’ve already put that hour in my calendar."]],[["Deniz mi, orman mı?","Sea or forest?"],[["Deniz","Sea"],["Orman","Forest"]],["İyi, aynı yöne yürürüz.","Good, we’d walk the same way."]]]},
    games:{match:word("oyun|tavla|satranc|okey\\b|game|chess|backgammon|playstation"),
      say:[["Tavlada kaybedince rövanş isterim, uyarayım.","I always ask for a rematch at backgammon. Fair warning."],["Oyun gecesinde kuralları okuyan kişi hep benim.","I’m always the one reading the rules on game night."]],
      ask:[[["Takım mı oluruz, rakip mi?","Teammates or rivals?"],[["Takım","Teammates"],["Rakip","Rivals"]],["Kabul. Kaybeden tatlıyı ısmarlar.","Deal. Loser buys dessert."]],[["Kaybedince nasılsın, dürüst ol.","How are you when you lose? Be honest."],[["Gayet sakin","Perfectly calm"],["Rövanş isterim","I want a rematch"]],["Bunu sana hatırlatacağım.","I’ll remind you of that."]]]},
    travel:{match:word("seyahat|tatil|gezi|gezmek|ucak|yurt disi|travel|trip\\b|holiday|vacation|flight"),
      say:[["Yeni bir şehirde ilk gün plan yapmam, sadece yürürüm.","First day in a new city: no plan, just walking."],["Bavulum hep küçük, dönüşte hep büyük.","My suitcase leaves small and comes back big."]],
      ask:[[["Yarın bir bilet verseler nereye giderdin?","If someone gave you a ticket for tomorrow, where to?"],[["İtalya","Italy"],["Sıcak bir yere","Somewhere warm"],["Sürpriz olsun","Surprise me"]],["Oranın sokaklarını seninle gezmek eğlenceli olurdu.","Its streets would be fun with you."]],[["Planlı gezgin misin, akışına mı bırakırsın?","Planner or go with the flow?"],[["Planlı","Planner"],["Akışına","Go with the flow"]],["Birimiz planlasın, diğeri kaybolsun, denge kurarız.","One of us plans, the other gets lost. Balance."]]]},
    food:{match:word("yemek|tatli\\b|restoran|kahvalti|pizza|makarna|sushi|mutfak|acik\\w* var|aciktim|food|dinner|dessert|restaurant|breakfast|cook|hungry"),
      say:[["Restoranda iki farklı şey söyleyip paylaşma taraftarıyım.","I vote for ordering two different things and sharing."],["Yaptığım tek iddialı yemek makarna, ama cidden iddialı.","Pasta is the only thing I cook with confidence, but a lot of it."],["Tatlıya her zaman yer var, bu konuda netim.","There’s always room for dessert. I’m firm on that."]],
      ask:[[["Tatlı mı, tuzlu mu?","Sweet or savoury?"],[["Tatlı","Sweet"],["Tuzlu","Savoury"],["Önce tuzlu, sonra tatlı","Savoury, then sweet"]],["Anlaşırız, menüyü paylaşırız.","We’ll get along. Let’s share the menu."]],[["Mum ışığında uzun bir akşam yemeği mi, sokak lezzeti mi?","A long candlelit dinner or street food?"],[["Mum ışığı","Candlelight"],["Sokak lezzeti","Street food"]],["Bunu duyunca acıktım.","Now I’m hungry."]],[["Evde yemek yapar mısın?","Do you cook at home?"],[["Evet, severim","Yes, I love it"],["Sipariş uzmanıyım","I’m an expert at ordering"]],["Olsun, sofrayı kurmak benden.","Either way, I’ll set the table."]]]},
    weekend:{match:word("hafta sonu|haftasonu|cumartesi|pazar gunu|weekend|saturday|sunday"),
      say:[["Hafta sonu alarm kurmuyorum, tek kuralım bu.","No alarm on weekends. That’s my only rule."],["Pazarlarım uzun kahvaltı ve hiçbir şey yapmamakla geçiyor.","My Sundays are a long breakfast and nothing else."]],
      ask:[[["Senin ideal pazarın nasıl?","What’s your ideal Sunday?"],[["Uzun kahvaltı","A long breakfast"],["Dışarı çıkmak","Getting out"],["Hiçbir şey yapmamak","Doing nothing"]],["Kulağa tam ihtiyacım olan şey gibi geliyor.","Sounds like exactly what I need."]]]},
    pets:{match:word("kedi|kopek|hayvan|patili|cat\\b|cats\\b|dog\\b|dogs\\b|pet\\b|pets\\b"),
      say:[["Sokaktaki her kediye selam veririm, bazısı cevap da veriyor.","I say hi to every street cat. Some of them answer."]],
      ask:[[["Kedi mi, köpek mi?","Cats or dogs?"],[["Kedi","Cats"],["Köpek","Dogs"],["İkisi de","Both"]],["Doğru cevap. Zaten yanlış cevap yoktu.","Correct. There was no wrong answer."]]]},
    sport:{match:word("spor|kosu|yoga|futbol|mac\\b|salon|gym|run\\b|running|football|workout"),
      say:[["Spora başlama konusunda çok deneyimliyim, defalarca başladım.","I’m very experienced at starting sport. I’ve started many times."]],
      ask:[[["Sen düzenli yapabiliyor musun?","Do you manage to keep it up?"],[["Evet, düzenli","Yes, regularly"],["Pazartesi başlıyorum","Starting Monday"]],["Beni de motive et, ihtiyacım var.","Motivate me too, I need it."]]]}
  };
  const openers=[
    [["Bugün seni gülümseten bir şey oldu mu?","Did anything make you smile today?"],[["Evet, oldu","Yes, actually"],["Senin mesajın","Your message"],["Henüz değil","Not yet"]],["Küçük şeyler günü kurtarıyor bazen.","Small things save the day sometimes."],"day"],
    [["Boş bir akşamın olsa ne yapardın?","What would you do with a free evening?"],[["Dışarı çıkardım","Go out"],["Evde film","Film at home"],["Uyurdum","Sleep"]],["Güzel plan, yanına iyi bir sohbet de gider.","Good plan. Goes well with good company."],"evening"],
    [["Seni tanıyan biri seni üç kelimeyle nasıl anlatır?","How would a friend describe you in three words?"],[["Sakin, komik, meraklı","Calm, funny, curious"],["Zor soru","Tough question"],["Önce sen","You first"]],["Bunu aklımda tutacağım, bakalım doğru mu çıkacak.","I’ll remember that and see if it’s true."],"self"],
    [["En son ne zaman planı bırakıp akışına uydun?","When did you last drop the plan and just go?"],[["Geçen hafta","Last week"],["Hatırlamıyorum","Can’t remember"]],["Bir gün birlikte planı unutalım o zaman.","Then let’s forget the plan together one day."],"self"],
    [["Bir ilk buluşmada seni ne rahatlatır?","What puts you at ease on a first date?"],[["Gülmek","Laughing"],["Güzel bir mekân","A nice place"],["Acele etmemek","No rush"]],["Benim için de aynı, ilk beş dakikayı atlatınca kolay.","Same here. After the first five minutes it’s easy."],"date"]
  ];
  // What a question asks for. Only questions about liking or wanting get a cheerful yes; "is it?" and "did you?" get an honest maybe.
  function questionKind(said){
    if(/neden|niye|nicin|why/.test(said)) return "why";
    if(/ne zaman|kacta\b|when/.test(said)) return "when";
    if(/\b(kim(i|in|e|inle|ler)?)\b|\bwho/.test(said)) return "who";
    if(/\bkac\b|ne kadar|how (many|much|long|often)/.test(said)) return "much";
    if(/\b(ne(yi|ye|yin|ler|den)?|nasil|hangi(si)?|nere\w*|what|how|which|where)\b/.test(said)) return null;
    if(/(sever|sevi(yor|r)|ister|istiyor|hoslan|olur|inanir|ozler) ?(mu|mi)|do you (like|love|want|enjoy)|would you/.test(said)) return "yesno";
    return /\b(mi|mu)(sin|sun|yim|yum|yiz|yuz|ydi|ydu|ydin|ydun)?\b|\b(do|are|have|did|is|can|will|has|was) (you|it|he|she|they|we|there)\b/.test(said) ? "maybe" : null;
  }
  // What the person does when the message is about the conversation itself.
  const intents=[
    ["real",word("bot musun|robot|gercek misin|gercek biri|yapay zeka|are you (a )?(bot|real|human)|ai\\b"),{say:[["Dürüst olayım: ben Pullzy’nin demo karakteriyim, gerçek bir kişi değilim. Ama sohbeti ciddiye alırım.","I’ll be honest: I’m a Pullzy demo character, not a real person. I still take our chat seriously."]]}],
    ["speak",word("ingilizce|turkce (konus|yaz|bil|devam)|turkce olur|(in|speak) (english|turkish)|english (please|ok|okay|is)"),{speak:true}],
    ["rude",word("aptal|salak|gerizekali|serefsiz|orospu|siktir|amk\\b|idiot|stupid|bitch|fuck you|shut up"),{say:[["Bu şekilde konuşunca sohbet etmek istemiyorum. Daha nazik devam edersek buradayım.","I don’t want to talk like this. If we can keep it kind, I’m here."],["Burada duralım. Saygılı bir dille yazarsan devam ederiz.","Let’s stop here. We can go on if it’s respectful."]]}],
    ["intimate",word("ciplak|seks|sevis|nude|naked|sex\\b|sexy pic"),{say:[["Orası bana hızlı geldi. Önce birbirimizi tanıyalım.","That’s too fast for me. Let’s get to know each other first."],["O konuya girmeyeyim. Sana başka bir şey sorabilir miyim?","I’d rather not go there. Can I ask you something else?"]]}],
    ["contact",word("instagram|insta\\b|whatsapp|telefon numara|numaran|numarani|phone number|your number|snapchat|telegram"),{say:[["Şimdilik buradan yazışalım, biraz tanıyınca bakarız.","Let’s stay here for now and see once we know each other better."],["Numara için erken, ama sohbet için hiç geç değil.","Too early for numbers, never too late to talk."]],question:.8}],
    ["stop",word("rahatsiz etme|yazma artik|istemiyorum|ilgilenmiyorum|leave me alone|not interested|stop texting"),{say:[["Anladım, zorlamam. Konuşmak istersen buradayım.","Understood, no pressure. I’m here if you feel like talking."],["Tamam, burada bırakalım. Kendine iyi bak.","Okay, let’s leave it here. Take care."]]}],
    ["money",word("para (gonder|yolla|at\\b|ver|lazim)|borc ver|iban|kripto|send (me )?money|crypto"),{say:threads.money.react}],
    ["confused",word("anlamadim|ne demek|ne diyorsun|ne alaka|alakasiz|ne sacma|sacmal|sacma\\b|soruma cevap|(cevap|yanit) (vermedin|vermiyor)|onu sormadim|oyle demedim|(i )?(don't|didn't) (get|understand)|what do you mean|makes? no sense|didn't answer|not what i asked"),{say:threads.confused.react}],
    ["presence",word("orada misin|burada misin|nereye kayboldun|neden yazmiyorsun|niye yazmiyorsun|cevap ver\\b|cevap yaz|online misin|musait misin|are you there|you there|still there"),{say:threads.presence.react}],
    ["listen",word("(bir sey|soru) (sor|soyle|soyli|diyec|danis)|sorabilir mi|can i (ask|tell)|tell you something|a question"),{say:threads.listen.react}],
    ["fine",word("neyin var|ne oldu( sana)?[ ?!.]*$|mutlu musun|iyi misin|keyfin nasil|what's wrong|are you (ok|okay|happy|alright)"),{say:threads.fine.react}],
    ["sky",word("hava(lar)? nasil|how's the weather|what's the weather"),{say:threads.skyhere.react}],
    ["colour",word("(hangi|sevdigin|favori) renk|rengin ne|favou?rite colou?r"),{say:threads.colour.react}],
    ["name",word("(adin|ismin|isim|adiniz) (ne|nedir|neydi)|adini soyle|what's your name|your name\\?"),{name:true}],
    ["about",word("(kendinden|kendini|kendin hakkinda|biraz sen)( biraz)?( de)?( bana)? ?(bahset|anlat|tanit)|(anlat|bahset)\\w* (bana )?kendin|seni tanimak|nasil birisin|about yourself|who are you|(hobi|ilgi alan)|bos zaman|neler(den hoslan| yaparsin| seversin)|ne yapmayi sev|ne yapmaktan|hobby|hobbies|free time|for fun"),{self:true}],
    ["know",word("tanisalim|tanisabilir|tanismak ister|get to know"),{say:threads.know.react,question:1}],
    ["today",word("(gunun|bugun(un)?|haftan|aksamin) (nasil|ne)|bugun ne(ler)? yap|ne(ler)? yaptin|aksam ne yap|how was your (day|week|evening)|what did you do"),{say:threads.today.react,back:[["Senin günün nasıl geçti?","How was your day?"]]}],
    ["eaten",word("(yemek|bir sey|kahvalti|aksam yemegi)( ne)? (yedin|yaptin|ettin)|ne yedin|yedin mi|ac misin|karnin|(did|have) you (eat|eaten)|are you hungry|had (dinner|lunch|breakfast)"),{say:threads.eaten.react}],
    ["awake",word("uyudun|uyuyor|uyanik|uyumadin|uyku tut|are you (awake|asleep|sleeping)|still up"),{say:threads.awake.react}],
    ["athome",word("evde misin|disarida misin|disarda misin|yalniz misin|tek misin|kiminle(sin)?\\b|kimle(sin)?\\b|yaninda kim|are you (home|at home|alone|out)|who are you with"),{say:threads.athome.react}],
    ["liked",word("(beni|bende|neyimi|neden|niye|profilim\\w*) (neden |niye |ne )?(begen|sectin|hoslan)|why did you (like|pick|match)|what do you like about me"),{say:threads.liked.react}],
    ["thinking",word("ne dusunuyorsun|aklindan ne|aklinda ne|ne geciyor aklin|what are you thinking|on your mind"),{say:threads.thinking.react}],
    ["wear",word("ne giy|ustunde ne|uzerinde ne|what are you wearing"),{say:threads.wear.react}],
    ["siblings",word("kardesin (var|yok|kac)|kac kardes|(any|have) (brothers|sisters|siblings)"),{say:threads.siblings.react}],
    ["drinks",word("sigara|alkol|icki|do you (smoke|drink)|smoke"),{say:threads.drinks.react}],
    ["sign",word("burcun|hangi burc|your sign|star sign|zodiac"),{say:threads.sign.react}],
    ["tall",word("boyun (kac|ne|uzun|kisa)|kac boy|kilon|kac kilo|how tall|your height"),{say:threads.tall.react}],
    ["call",word("ara beni|beni ara\\b|arasana|arayayim|arayabilir|goruntulu|telefonda konus|sesini duy|call me|video call|can i call"),{say:threads.call.react}],
    ["visit",word("bana gel|gelsene|gel yanima|yanima gel|sana gel(eyim|sem)|eve gel|come over|my place|your place"),{say:threads.visit.react}],
    ["past",word("(son|eski|kac) (iliski|sevgili)|iliskin (ne|neden) |neden (ayrildin|bitti)|last relationship|your ex\\b|why did you break"),{say:threads.past.react}],
    ["others",word("baska(siyla| biri| kimse| kac)|kac kisi(yle|le) |other people|talking to (anyone|others)"),{say:threads.others.react}],
    ["team",word("hangi takim|takimin|kimi tutuyorsun|galatasaray|fenerbahce|besiktas|trabzonspor|which team|your team"),{say:threads.team.react}],
    ["clock",word("saat kac(?! )|saat kac (oldu|simdi)|what time is it"),{say:threads.clock.react}],
    ["really",/^(ciddi misin|cidden( mi)?|gercekten( mi)?|harbi( mi)?|valla( mi)?|yok artik|hadi canim|inanmiyorum|emin misin|yalan( soyluyorsun)?|really|seriously|for real|no way|are you serious|are you sure)[ ?!.]*$/,{say:threads.really.react}],
    ["filler",/^(h+m+|e+h?|ee+ anlat|anlat( bakalim| hadi)?|devam( et)?|baska\??|go on|so\??|well\??)[ .!?…]*$/,{filler:true}],
    ["nothing",/^(hic(bir sey)?( yapmiyorum)?|oturuyorum( oyle| evde| iste)*|(oyle )?takiliyorum|yatiyorum oyle|nothing( much)?|not much|just chilling)[ .!]*$/,{say:threads.nothing.react,question:.6}],
    ["down",word("yorgun|yoruldum|kotuyum|uzgun|moralim|zor bir gun|zor gun|bitkin|stres|agladim|tired|sad\\b|rough day|long day|stressed|exhausted"),{say:[["Zor bir gün geçmiş gibi. Anlatmak ister misin, yoksa kafanı mı dağıtayım?","Sounds like a hard day. Want to talk about it, or shall I distract you?"],["Üzüldüm. Bugün kendine yumuşak davran. İstersen anlat, dinlerim.","I’m sorry. Go easy on yourself today. Tell me if you like, I’ll listen."]],gif:"hug",asks:"mood",chips:[["Biraz anlatayım","I’ll tell you"],["Kafamı dağıt","Distract me"]]}],
    ["meet",word("bulusalim|bulusmak|bulusur|gorusmek ister|gorusebilir|musait mi|ne zaman gorus|disari cikalim|let's meet|meet up|go out|wanna meet|grab a|free (tonight|tomorrow|this)"),{say:[["Olur, isterim. “Buluşma öner”den gün ve yer seç, birlikte netleştirelim.","I’d like that. Pick a day and place with “Suggest a date” and we’ll settle it."],["Kalabalık, rahat konuşabileceğimiz bir yer olsun. “Buluşma öner”den gün seçer misin?","Somewhere public where we can talk. Will you pick a day with “Suggest a date”?"],["Bana hafta içi akşamları uyar. Sen ne dersin?","Weekday evenings work for me. You?"]],chips:[["Hafta içi olsun","A weekday"],["Hafta sonu daha iyi","Weekend is better"],["Önce biraz yazışalım","Let’s chat a bit first"]],asks:"meet"}],
    ["howareyou",word("nasilsin|nasil gidiyor|naber|ne haber|n'aber|nbr\\b|how are you|how's it going|how are things|what's up|wyd\\b"),{say:[["İyiyim, bugün biraz koşturmacalıydı ama akşamı güzel geliyor.","I’m good. Busy day, but the evening looks nice."],["Fena değilim, sen yazınca daha iyi oldum.","Not bad, better now that you wrote."],["İyiyim, çayımı koydum, sana bakıyorum.","Good. Tea’s ready and I’m all yours."]],back:[["Sen nasılsın?","How are you?"],["Senin günün nasıl geçti?","How was your day?"]],chips:[["İyiyim","I’m good"],["Yorucuydu","It was tiring"],["Şimdi daha iyi","Better now"]],asks:"mood"}],
    ["doing",word("ne(ler)? yapiyorsun|napiyorsun|napiyon|napiosun|ne yapiyosun|what are you doing|what are you up to"),{say:[["Müzik açtım, mutfağı topluyormuş gibi yapıyorum.","Music’s on and I’m pretending to tidy the kitchen."],["Balkonda oturuyorum, şehir sesi dinliyorum.","Sitting on the balcony, listening to the city."],["Günü kapatıyordum, sen yazdın.","I was wrapping up the day, then you wrote."]],back:[["Sen ne yapıyorsun?","What about you?"]],chips:[["Uzanıyorum","Lying down"],["Yoldayım","On my way"],["Seninle yazışıyorum","Texting you"]],asks:"doing"}],
    ["work",word("ne is yap|isin ne|meslegin|ne is\\b|calisiyor musun|what do you do|your job|work as"),{work:true,back:[["Sen ne iş yapıyorsun?","What do you do?"],["Peki sen, gün boyu neyle uğraşıyorsun?","And you, what fills your days?"]],chips:[["Öğrenciyim","I’m a student"],["Ofiste çalışıyorum","I work in an office"],["Kendi işim var","I run my own thing"]],asks:"work"}],
    ["where",word("nerede yasiyor|nerelisin|nerdesin|neredesin|nerdensin|neredensin|nereden yaz|nerde oturuyor|nerede otur|hangi sehir|where do you live|where are you"),{city:true,back:[["Sen şehirde en çok nerede vakit geçiriyorsun?","Where do you spend most of your time?"]],chips:[["Sahilde","By the water"],["Merkezde","Downtown"],["Evde","At home"]],asks:"place"}],
    ["roots",word("buyudum|dogdum|memleketim|tasindim|grew up|born in|moved (here|to)"),{say:[["Orada büyümek nasıldı? Bir gün bana sevdiğin sokağı gösterirsin.","What was growing up there like? Show me your favourite street one day."],["İnsan geldiği yeri biraz yanında taşıyor. Sende bunu görmek isterim.","We all carry where we’re from. I’d like to see that in you."]]}],
    ["age",word("kac yas|yasin kac|how old"),{age:true,asks:"age"}],
    ["seeking",word("ne ariyorsun|ciddi (bir )?iliski|iliski mi|what are you looking for|looking for something"),{say:[["Acele etmeden tanımak istiyorum. İyi giderse adını sonra koyarız.","I want to take my time. If it goes well, we’ll name it later."],["Güldüğüm ve rahat konuştuğum birini arıyorum. Gerisi kendiliğinden gelir.","Someone I laugh and talk easily with. The rest follows."]],back:[["Sen ne arıyorsun?","And you?"]],chips:[["Ciddi bir şey","Something serious"],["Bakalım, akışına","Let’s see"],["Önce arkadaşlık","Friends first"]],asks:"seeking"}],
    ["joke",word("saka yap|fikra|guldur|espri|tell me a joke|make me laugh"),{say:[["Fermuar fermuara ne demiş? “Seninle bir araya gelince kapanıyor konu.”","What did one zip say to the other? “We just clicked.”"],["İlk buluşmaya erken gittim, garsonla arkadaş oldum. Şimdi iki kişilik indirim var.","I got to a date so early I befriended the waiter. We get a discount now."]],gif:"laugh"}],
    ["single",word("evli misin|sevgilin (var|yok)|bekar misin|iliskin var|are you (single|married|seeing)|(have|got) a (boyfriend|girlfriend|partner)"),{say:[["Bekârım. Yoksa burada olmazdım.","I’m single. I wouldn’t be here otherwise."],["Hayatımda biri yok, gönül rahatlığıyla yazabilirsin.","There’s no one in my life, so write away."]]}],
    ["kids",word("cocugun var|cocuk var mi|cocuk ister|do you have (kids|children)|want (kids|children)"),{say:[["Çocuğum yok. O konuyu tanıdıkça konuşmayı severim.","I don’t have kids. That’s a talk for when we know each other better."]]}],
    ["job",word("(yazilimci|ogretmen|muhendis|doktor|hemsire|avukat|mimar|ogrenci|memur|garson|kuafor|asci|polis|psikolog|tasarimci|muhasebeci|satisci|esnaf|sofor|gazeteci|fizyoterapist|eczaci|disci|veteriner|akademisyen)y?[iu]m\\b|(kendi isim|kendi yerim) var|i'm an? (teacher|engineer|doctor|nurse|lawyer|architect|student|designer|developer|writer|chef|driver)|i work (as|in)\\b"),{say:[["İlginçmiş. En sevdiğin yanı ne peki?","Interesting. What’s your favourite part?"],["Zor yanları vardır ama anlatışın güzel.","It must have its hard days, but I like how you tell it."]],thread:"work"}],
    ["shotwhere",word("nerede cek|nerede bu|burasi nere|bu nerede|where (was|is) (this|that|it)"),{say:[["Buraya çok uzak değil. Bir gün gösteririm.","Not far from here. I’ll show you one day."]]}],
    ["unsure",/^((ya |valla |hic )?(bilmem|bilmiyorum|bilemedim|emin degilim|karar veremedim|fikrim yok)|no idea|not sure|(i )?(don't|dont) know|idk)( ki| ya)?[ .!,]*$/,{say:[["Olsun, hemen cevap şart değil.","That’s fine, no need to know right away."],["Düşün, ben beklerim.","Think about it, I can wait."]],question:.7}],
    ["bored",word("sikildim|canim sikil|bored"),{say:[["O zaman hızlı bir soru, düşünmeden cevapla.","Quick question then, answer without thinking."],["Sıkılmana izin veremem, hemen soruyorum.","I can’t allow that. Here’s a question."]],question:1}],
    ["compliment",word("guzelsin|cok guzel(sin| gorun| cik)|cok guzel[.! ]*$|cok hos(sun)?\\b|tatlisin|yakisikli|harikasin|gozlerin|gulusun|beautiful|gorgeous|komiksin|cute\\b|handsome|pretty\\b|your (eyes|smile)"),{say:[["Teşekkür ederim, yüzüm kızardı.","Thank you, I’m blushing."],["Güzel söyledin. Şimdi sıra bende: yazış tarzın hoşuma gidiyor.","That’s sweet. My turn: I like the way you write."],["Bunu kopyalayıp kötü günler için saklıyorum.","I’m saving that for a bad day."]],gif:"shy"}],
    ["love",word("seni sev|senden hoslan|asik ol|ozledim|ozledin|love you|i like you|miss you|crush"),{say:[["Biraz erken belki ama gülümsettin.","Maybe a little early, but you made me smile."],["Böyle yazınca ne diyeceğimi şaşırıyorum.","You leave me lost for words."]],gif:"shy",question:.5}],
    ["night",word("iyi geceler|uyuyacagim|uykum|yatiyorum|good night|goodnight|going to bed"),{say:[["İyi geceler, güzel uyu. Yarın kaldığımız yerden devam ederiz.","Good night, sleep well. We’ll pick this up tomorrow."],["Tatlı rüyalar. Sabah ilk mesaj kimden gelecek bakalım.","Sweet dreams. Let’s see who texts first in the morning."]],gif:"sleepy"}],
    ["bye",word("gorusuruz|hadi ben|kacmam lazim|cikmam lazim|bye\\b|talk later|gotta go|see you"),{say:[["Görüşürüz! Aklımda yarım kalan bir soru var, sonra sorarım.","See you! I have one question left, I’ll save it."],["Tamam, kendine iyi bak. Yine yaz.","Okay, take care. Write again."]]}],
    ["morning",word("gunaydin|good morning"),{say:[["Günaydın! Kahven yanında mı?","Good morning! Got your coffee?"],["Günaydın, güne seninle başlamak iyi oldu.","Morning! Nice way to start the day."]],chips:[["Evet, hazır","Yes, ready"],["Daha uyanmadım","Not awake yet"]],asks:"morning"}],
    ["thanks",word("tesekkur|sag ol|sagol|eyvallah|thank|thx\\b"),{say:[["Rica ederim.","You’re welcome."],["Ne demek, keyifle.","Any time."]],question:.5}],
    ["laugh",/(haha|hehe|ahah|sjsj|asdf|:d\b|😂|🤣|\blol\b|cok komik|that's funny)/,{say:[["Güldürebildiysem bugünlük görevim tamam.","If I made you laugh, my work here is done."],["Gülüşünü duyar gibi oldum.","I could almost hear that laugh."]],question:.7}],
    ["sorry",word("pardon|ozur|kusura bakma|gec yaz|sorry"),{say:[["Sorun değil, hiç dert etme.","No worries at all."],["Önemli değil, buradayım.","It’s fine, I’m here."]],question:.6}],
    ["hello",word("selam|iyi (aksamlar|gunler)|merhaba|slm\\b|mrb\\b|hey\\b|heyy|hi\\b|hello|hola|bonjour|hallo"),{say:[["Selam! Yazmana sevindim.","Hey! Glad you wrote."],["Merhaba! Ben de tam ne yazsam diye düşünüyordum.","Hi! I was just wondering what to write."]],question:1}]
  ];
  // Subjects nobody jumps away from.
  const heavy=["mood","ill","breakup","trouble"];
  const yes=word("evet|olur\\b|tabii|tabi\\b|kesinlikle|aynen|tamam|anlastik|yes\\b|yeah|yep|sure|ok\\b|okay|of course|absolutely|deal"),no=word("hayir|yok\\b|degil|sevmem|sevmiyorum|no\\b|nope|not really|don't");
  const youToo=/(^|[ ,.!?])(peki |ya |hadi )*(sen|sen anlat(sana)?|sen soyle(sene)?|senden( naber)?|sen ne dersin|sen nasil(sin)?|sence|once sen|sen basla|(and |what about |how about )?you|you first|you go first)\s*[?!. ]*$/;
  const mirrored={mood:"howareyou",doing:"doing",work:"work",place:"where",seeking:"seeking"};
  // How someone says they are. "Not good" has to be heard before "good".
  function feeling(said){
    if(/fena degil|kotu degil|not (too )?bad|soyle boyle|idare|so-? ?so\b|^eh+\b[.! ]*$|^meh\b/.test(said)) return "soso";
    if(word("(cok |pek |hic )?iyi (degil|hisset?miyor)|kotu|berbat|fena|rezalet|bombok|bok gibi|keyifsiz|mutsuz|sikkin|canim sikk|moral\\w* (cok )?(bozuk|yok|sifir|kotu)|uzgun|uzuld|stres|bunald|tukend|not (so |very |really |feeling )?(good|great|well|okay|ok)\\b|bad\\b|awful|terrible|horrible|rough|stressed|sad\\b|down\\b").test(said)) return "bad";
    if(word("yorgun|yorucu|yoruld|yogun(du| gec)|kosturmaca|bitkin|tired|tiring|exhausted|long day|busy day").test(said)) return "tired";
    if(word("iyi|super|harika|guzel|bomba|sahane|mukemmel|good|great|better|fine|amazing|perfect").test(said)) return "good";
    return null;
  }
  const answers={
    mood:{tired:[["Uzun bir gün olmuş. Şimdi biraz dinlenebiliyor musun?","That was a long day. Are you getting some rest now?"],["Yorulmuşsun. Bari akşamı sakin geçir.","You sound worn out. At least take the evening slow."]],soso:[["Şöyle böyle günler de oluyor. Bugünü biraz toparlayalım mı?","Some days are just so-so. Shall we fix this one a little?"],["Hmm, tam iyi değilsin sanki. Bir şey mi oldu?","Hmm, sounds like you’re not quite okay. Did something happen?"]],good:[["Buna sevindim, enerjin geçti bana da.","Glad to hear it. It’s contagious."]],bad:[["Üzüldüm. Ne oldu, anlatmak ister misin?","I’m sorry. What happened, do you want to talk about it?"],["Canın sıkkın belli. Buradayım, istersen anlat.","I can tell it’s been rough. I’m here if you want to talk."],["Anlıyorum. Bu akşam sadece sana iyi gelen bir şey yap.","I get it. Do one thing tonight that’s just for you."]],any:[["Anlattığın iyi oldu, dinliyorum.","I’m glad you told me. I’m listening."]]},
    morning:{any:[["Yavaş yavaş uyan, acelemiz yok.","Wake up slowly, we’re in no rush."]]},
    doing:{any:[["Güzelmiş, seni orada hayal ettim.","Nice, I can picture it."],["Rahatını bozma, buradan devam ederiz.","Don’t move, we can talk right here."]]},
    work:{any:[["İlginçmiş. En sevdiğin yanı ne peki?","Interesting. What’s your favourite part?"],["Zor yanları vardır ama anlatışın güzel.","It must have its hard days, but I like how you tell it."]]},
    place:{any:[["Orayı ben de severim, belki yan masadaydık.","I like it there too. Maybe we sat a table apart."]]},
    seeking:{any:[["Açık söylemen hoşuma gitti.","I like that you’re direct."],["Aynı sayfadayız gibi.","Sounds like we’re on the same page."]]},
    meet:{any:[["Anlaştık. Günü ve yeri planda netleştirelim, acelemiz yok.","Deal. Let’s settle the day and place in a plan, no rush."]]}
  };
  const generic={
    yes:[["Harika, bunu duymak istiyordum.","Great, that’s what I hoped to hear."],["Anlaştık o zaman.","Then it’s a deal."],["İyi, aynı fikirdeyiz.","Good, we agree."]],
    no:[["Tamam, dürüst olman güzel.","Fair enough, I like the honesty."],["Olsun, her konuda anlaşmak zorunda değiliz.","That’s okay, we don’t have to agree on everything."]],
    question:[["Güzel soru. Üzerine biraz düşüneyim, ama önce seni duymak isterim.","Good question. Let me think, but I’d like to hear yours first."],["Buna kısa cevap veremem, karşılıklı anlatmak lazım.","That one needs a table and two chairs."],["Bilmem, sen sorunca aklıma takıldı şimdi.","Hm, now you’ve got me wondering."]],
    tell:[["Bunu biraz daha anlat, merak ettim.","Tell me more, I’m curious."],["Anlatış biçimin hoşuma gitti.","I like how you put that."],["Hmm, bunu senden beklemiyordum. İyi anlamda.","Didn’t expect that from you. In a good way."],["Seni yavaş yavaş gözümde canlandırıyorum.","I’m slowly getting a picture of you."],["Not aldım, sonra soracağım.","Noted. I’ll come back to that."]]
  };
  // A word or two gets a short answer; praise for how it was told would sound like nobody read it.
  const brief=[["Biraz açsana, merak ettim.","Tell me a bit more, I’m curious."],["Nasıl yani, biraz aç.","How do you mean? Tell me more."],["Hmm, devamı var mı bunun?","Hmm, is there more to that?"],["Kısa kestin, kalanını da isterim.","That was short. I want the rest too."]];
  // For someone who takes up the offer to talk, and for someone who would rather not.
  const listening=[["Dinliyorum, acele etme.","I’m listening, take your time."]],lighter=[["Tamam, hafif bir şeyle başlıyorum.","Okay, something light."]];
  const ages=[["Güzel yaş. Rakamlara pek takılmam zaten.","Good age. I don’t care much about numbers anyway."]];
  // They have already said hello and you say it back.
  const greeted=[["Nasılsın, günün nasıl geçiyor?","How are you, how’s your day going?"],["Yazmana sevindim. Keyifler nasıl?","Glad you wrote back. How are you feeling today?"]];
  // What a GIF or sticker means, what they say to it and what they may send back.
  const moods={
    hello:["hello",[["Sana da selam! Bu el sallama samimiydi.","Hello to you too! That was a sincere wave."]]],
    laugh:["laugh",[["Bu tam ben, sabahtan beri böyleyim.","That’s me since this morning."],["Dur, gözümden yaş geldi.","Stop, I have tears in my eyes."]]],
    hug:["love",[["Bu iyi geldi, ben de sarılıyorum.","I needed that. Hugging back."]]],
    love:["shy",[["Yüzüm yakut rengi oldu.","I’ve gone ruby red."]]],
    wink:["laugh",[["O göz kırpmayı gördüm.","I saw that wink."]]],
    yes:["high-five",[["Anlaştık!","Deal!"]]],
    nope:["thinking",[["Tamam tamam, konuyu değiştiriyorum.","Okay okay, changing the subject."]]],
    thanks:["shy",[["Ne demek, eğilmene gerek yoktu.","Any time. No need to bow."]]],
    wow:["wink",[["Şaşırttıysam doğru yoldayım.","If you’re surprised, I’m doing it right."]]],
    sad:["hug",[["Gel buraya. Ne oldu?","Come here. What happened?"]]],
    shy:["wink",[["Utanınca daha da tatlı oluyorsun.","You’re even sweeter when you’re shy."]]],
    thinking:["thinking",[["Ne düşündüğünü merak ettim.","I wonder what’s on your mind."]]],
    cheers:["cheers",[["Şerefe! Gerçeğini de kaldırırız bir gün.","Cheers! We’ll raise real ones someday."]]],
    "high-five":["high-five",[["Çaktım! Takım olduk.","High five! We’re a team."]]],
    applause:["thanks",[["Teşekkürler, teşekkürler. Selam vereyim.","Thank you, thank you. Taking a bow."]]],
    sleepy:["sleepy",[["Uykun gelmiş, seni tutmayayım.","You’re sleepy, I won’t keep you."]]],
    kiss:["shy",[["Yakaladım, cebime koydum.","Caught it. It’s in my pocket."]]],
    congrats:["party",[["Kutlanacak bir şey mi var? Anlat!","Something to celebrate? Tell me!"]]],
    "no-way":["laugh",[["Vallahi doğru söylüyorum.","I swear it’s true."]]],
    party:["party",[["Müzik kimden? Ben geldim.","Who’s on music? I’m here."]]],
    smile:["smile",[["Bu gülümseme bulaşıcı.","That smile is contagious."]]],
    rose:["shy",[["Bana mı? Vazo aramaya kalktım.","For me? I’m up looking for a vase."],["Gülü aldım, dikenini de affettim.","I took the rose and forgave the thorns."]]],
    flirt:["hot",[["O kaş hareketini gördüm, etkilendim.","I saw that eyebrow. It worked."],["Bunu bilerek yapıyorsun.","You’re doing that on purpose."]]],
    coy:["peek",[["Nazlanma, göz ucuyla baktığını gördüm.","Don’t play coy, I saw you peek."]]],
    "miss-you":["coming",[["Söyle, on dakikada oradayım. Şaka. Belki.","Say the word and I’m there in ten. Kidding. Maybe."]]],
    hot:["hot",[["Pencereyi açayım mı, yoksa böyle iyi mi?","Shall I open a window, or is this fine?"],["Sadece hava değil sanırım.","I don’t think it’s just the weather."]]],
    peek:["wink",[["Perdenin arkasındakini gördüm, gel buraya.","I can see you behind that curtain. Come here."]]],
    date:["date",[["Mumu ben yakarım, tatlıyı sen seç.","I’ll light the candle, you pick dessert."]]],
    dance:["dance",[["Ayağına basarsam şimdiden özür.","Sorry in advance if I step on your foot."]]],
    balloon:["shy",[["İpini sıkı tutuyorum, uçup gitmesin.","I’m holding the string tight so it won’t fly off."]]],
    selfie:["selfie",[["Poz güzel de gerçeği nerede?","Nice pose, but where’s the real one?"]]],
    typing:["waiting",[["Yaz yaz, meraktan çatlıyorum.","Go on, I’m dying of curiosity."]]],
    waiting:["coming",[["Geldim geldim, saate bakma öyle.","I’m here, stop looking at the clock."]]],
    coming:["waiting",[["Kapıyı araladım, koşma.","The door’s ajar. No need to run."]]],
    coffee:["coffee",[["Bana da bir tane koy, şekersiz.","Pour me one too, no sugar."]]],
    morning:["coffee",[["Günaydın! Saçım senin GIF’teki güneş gibi.","Morning! My hair looks like that sun."]]],
    music:["dance",[["Kulaklığın teki benim olsun.","Let me have one of the earbuds."]]],
    like:["match",[["Fermuarı yukarı çektin demek. Ben de.","So you pulled the zipper up. Me too."]]],
    pass:["sad",[["Aşağı mı çektin? Geri al, hemen.","You pulled down? Undo it, right now."]]],
    match:["match",[["Tam oturduk, dişler tuttu.","We fit. The teeth caught."]]],
    hold:["waiting",[["İlmekteyim, düğümü sen çözersin.","I’m on the loop. You undo the knot."]]],
    rewind:["wink",[["Geri sardın, ben hâlâ buradayım.","You rewound and I’m still here."]]]
  };
  const sameMood={"giphy-":"",heart:"love",spark:"wow",rose:"love",moon:"sleepy",coffee:"cheers",wave:"hello",star:"applause",music:"party"};
  const moodOf=key=>{const short=String(key || "").replace(/^giphy-/,"");return moods[short] ? short : sameMood[short] || "smile";};
  // Everyday words that belong to English alone among the languages people write here.
  const englishWords=new Set("the you your you're are is i'm i am what what's how how's do does did don't my mine we we're our can can't could should will hello hi hey thanks thank yes yeah like love want need know think speak talk write tell english where when why who would let's good great nice morning night evening today tomorrow and not but with from about just really maybe sure sounds have haven't had been was were it's its that that's this there here some something anything any work working home weekend coffee dinner drink movie music please sorry of to for".split(" "));
  const otherWords=new Set("bir ve mi misin musun miyim sen ben cok ne bu su icin var yok selam merhaba evet hayir naber nasil iyi tamam ama gibi daha und ich du nicht ist das wie was bin et je tu est pas les une y el los que una como estoy eres non sono sei che come cosa voce nao uma estou".split(" "));
  function english(text){
    const said=plain(text).split(/[^a-z'0-9]+/).filter(Boolean),count=list=>said.filter(part=>list.has(part)).length,mine=count(englishWords);
    return mine>0 && mine>count(otherWords) && !/[ğışçöü]/i.test(String(text).replace(/i/gi,""));
  }

  function reply({text="",media=null,person={},memory={},seed=0}={}){
    const used=[...(memory.used || [])],said=plain(text),lines=[];
    const turn=(memory.turn || 0)+1;
    let asked=null,chips=[],gif=null,thread=memory.thread || null,depth=(memory.depth || 0)+(memory.thread ? 1 : 0),spoke=null,room=2;
    // Prefers lines never said; when all have been, takes the one said longest ago.
    const pick=list=>{
      const fresh=list.filter(line=>!used.includes(line[0]));
      const choice=fresh.length ? fresh[(seed+turn)%fresh.length] : [...list].sort((a,b)=>used.lastIndexOf(a[0])-used.lastIndexOf(b[0]))[0];
      used.push(choice[0]);return choice;
    };
    const often=(share,shift=0)=>((seed*7+turn*5+shift)%10)/10<share;
    const unasked=rows=>rows.filter(row=>!used.includes(row[0][0]));
    const ask=(rows,about)=>{
      const fresh=unasked(rows);
      if(!fresh.length) return null;
      const row=fresh[(seed+turn)%fresh.length];
      used.push(row[0][0]);asked=about || row[3];chips=row[1];
      if(asked!==thread){thread=asked;depth=1;}
      return row[0];
    };
    // Stays on a subject: its own questions first, then the follow-ups in their order.
    const on=name=>name && ask(topics[name]?.ask || [],name) || name && ask(unasked(threads[name]?.ask || []).slice(0,1),name) || null;
    const react=name=>{
      const pool=[threads[name]?.react,threads.keep.react,generic.tell].map(list=>(list || []).filter(line=>!used.includes(line[0]))).find(list=>list.length);
      return pool ? pick(pool) : threads[name]?.react.length ? pick(threads[name].react) : null;
    };
    // A new question comes from their own interests or from getting to know each other, then from anything left.
    const next=()=>{
      const own=(person.interests || []).filter(key=>topics[key] && unasked(topics[key].ask).length),rest=Object.keys(topics).find(key=>unasked(topics[key].ask).length);
      const mine=own.length ? own[turn%own.length] : null;
      return (mine && often(.5,3) ? ask(topics[mine].ask,mine) : ask(openers)) || (mine || rest ? ask(topics[mine || rest].ask,mine || rest) : null);
    };
    // Carries on with the current subject. Only when it has run its course do they change it, and they say so.
    const forward=()=>{
      if(!thread) return next();
      if(depth<5 || heavy.includes(thread) && depth<8) return on(thread);
      const fresh=next();
      if(!fresh) return null;
      room=3;lines.push(pick(threads.bridge.react));
      return fresh;
    };
    const about=name=>{
      const plan=intents.find(([key])=>key===name)[2];
      if(plan.work) return person.work ? ["Kartvizitimde “"+person.work[0]+"” yazıyor, severek yapıyorum.","My business card says “"+person.work[1]+"”, and I enjoy it."] : ["Şu ara kendi projelerimle uğraşıyorum.","I’m busy with my own projects these days."];
      if(plan.name) return ["Adım "+(person.name || "yok")+". Bir kere söyleyince akılda kalıyor.","I’m "+(person.name || "nobody")+". Easy to remember once you’ve said it."];
      // What they do with their time comes from their own profile.
      if(plan.self){const own=(person.interests || []).find(key=>topics[key]?.say.some(line=>!used.includes(line[0]))) || (person.interests || []).find(key=>topics[key]) || "coffee";thread=own;depth=1;return pick(topics[own].say);}
      if(plan.city) return ["Şu an "+(person.city || "şehir")+" çevresindeyim, yürüyerek gezmeyi seviyorum.","I’m around "+(person.city || "the city")+" and I like exploring on foot."];
      if(plan.thread){thread=plan.thread;depth=1;}
      if(plan.speak){
        spoke=/turk/.test(said) ? "tr" : "en";
        if(spoke==="tr" && person.turkish===false){spoke="en";return pick(threads.noturkish.react);}
        return spoke==="tr" ? pick(threads.turkish.react) : person.fluent ? threads.english.react[0] : pick(threads.english.react);
      }
      if(plan.age) return [(person.age || 28)+" yaşındayım, ruhum bazen beş yaş büyük.","I’m "+(person.age || 28)+", sometimes five years older at heart."];
      return pick(plan.say);
    };
    // "Go on" and a new question do not belong in one breath.
    const waitingLines=threads.keep.react.filter((_,index)=>index!==1).map(line=>line[0]);
    const done=()=>({messages:lines.filter((line,index)=>line && !(waitingLines.includes(line[0]) && lines.slice(index+1).some(Boolean))).slice(0,room),gif,asked,chips,...(spoke ? {spoke} : {}),
      memory:{turn,used:used.slice(-120),asked,thread,depth,chips:chips.map(chip=>chip.map(plain)).flat()}});
    // What they say once their own question is answered.
    const heard=()=>{
      const last=memory.asked==="mood" && thread!=="mood" && !feeling(said) ? thread || "keep" : memory.asked,question=used.at(-1),row=[...openers,...Object.values(topics).flatMap(entry=>entry.ask)].find(entry=>entry[0][0]===question);
      // A few words of their own are worth repeating; a tapped answer already has its line.
      if(!quick && !memory.chips?.length && said.length>3 && said.length<22 && said.split(/\s+/).length<3 && !["mood","day","keep","evening","date","morning"].includes(last) && !yes.test(said) && !no.test(said) && often(.6,6)){
        const own=String(text).trim().replace(/[.!…]+$/,""),line=threads.echo.react.find(row=>!used.includes(row[0]));
        if(line){used.push(line[0]);return line.map(part=>part.replace("{}",own));}
      }
      if(row && (quick || !threads[last])) return row[2];
      const kind=answers[last];
      if(!kind) return react(last);
      const tone=last!=="mood" ? null : feeling(said);
      if(tone==="good"){thread="day";depth=1;}
      return pick(kind[tone] || kind.any);
    };
    const quick=Boolean(memory.asked && memory.chips?.some(chip=>chip===said || said.length>3 && (chip.includes(said) || said.includes(chip) && said.length<chip.length+14)));

    // A buzz or a balloon is answered in words, like anything else.
    if(media && threads[media.kind+(media.kind==="nudge" ? "d" : "ed")]){
      lines.push(pick(threads[media.kind+(media.kind==="nudge" ? "d" : "ed")].react));
      if(often(.35,2)) lines.push(forward());
      return done();
    }
    if(media){
      const mood=moodOf(media.key);
      lines.push(pick(moods[mood][1]));
      if(media.kind==="gif" ? often(.7) : often(.3)) gif=moods[mood][0];
      if(mood==="sad"){asked="mood";chips=[["Biraz anlatayım","I’ll tell you"],["Sarılman yetti","The hug was enough"]];}
      else if(mood!=="sleepy" && mood!=="nope" && often(.4,2)) lines.push(forward());
      return done();
    }
    const asks=/\?|(^|\s)(mi|mu|misin|musun|miyim|miyiz|muyum|muyuz|midir|ne|neler|kac|nerede|niye|neden|nasil|hangi|kim|(what|why|how|which|who|where|when)('s)?|(do|are|have|did|can|would|will) (you|i|we))(\s|$)/.test(said);
    // Their question comes back to them.
    if(/(iyi|fena degil|idare|good|fine|okay|not bad)\w*[ ,.]+(ya )?(sen|you|and you|u)\b/.test(said) && memory.asked!=="mood"){lines.push(about("howareyou"));return done();}
    if(youToo.test(said) && /nasil|how are you/.test(said) && (memory.asked!=="mood" || !feeling(said))){lines.push(about("howareyou"));return done();}
    if(youToo.test(said) && !intents.some(([name,pattern])=>name!=="howareyou" && pattern.test(said))){
      if(mirrored[memory.asked]){
        if(said.split(/\s+/).length>1 && answers[memory.asked].good) lines.push(heard());
        lines.push(about(mirrored[memory.asked]));
        if(memory.asked!=="mood" || !thread){thread=memory.asked==="mood" ? "day" : memory.asked;depth=1;}
      }else{
        const topic=topics[memory.asked] ? memory.asked : topics[thread] ? thread : (person.interests || []).find(key=>topics[key]) || "coffee";
        lines.push(pick(topics[topic].say),often(.6) ? on(topic) : null);
      }
      return done();
    }
    if(quick && /^(kafami dagit|distract me)$/.test(said)){thread=null;lines.push(pick(lighter),next());return done();}
    // "Do you want to talk about it?" is answered by listening, or by dropping it.
    if(memory.asked==="mood" && thread==="mood" && !asks && said.length<22){
      if(/anlatayim|tell you/.test(said) || yes.test(said) && !feeling(said)){lines.push(pick(listening));asked="mood";return done();}
      if(no.test(said) && !feeling(said) || /istemiyorum|bosver|rather not|never mind/.test(said)){thread=null;lines.push(pick(lighter),next());return done();}
    }
    if(memory.asked==="age" && /^\D{0,8}\d{2}\D{0,12}$/.test(said)){thread=null;lines.push(pick(ages),next());return done();}
    // "Meh, bad" is news about them, whether or not they were asked.
    const mood=(!quick || memory.asked==="mood") && !asks && said.split(/\s+/).length<6 && !events.some(([,entry])=>entry.match.test(said)) && !Object.values(topics).some(entry=>entry.match.test(said)) ? feeling(said) : null;
    if((mood==="bad" || mood==="tired" || mood==="soso" && memory.asked==="mood") && !(thread==="mood" ? depth>2 : heavy.includes(thread))){
      lines.push(pick(answers.mood[mood]));
      chips=thread==="mood" || mood==="tired" ? [] : intents.find(([name])=>name==="down")[2].chips;
      asked="mood";thread="mood";depth=1;
      return done();
    }
    const intent=!quick && intents.find(([,pattern])=>pattern.test(said)),spotted=!quick && events.find(([,entry])=>entry.match.test(said))?.[0],event=heavy.includes(spotted) || !thread || ["day","evening","self","keep","date"].includes(thread) || depth>3 && !heavy.includes(thread) || thread===spotted ? spotted : spotted==="good" && !heavy.includes(thread) ? spotted : null,topic=Object.keys(topics).find(key=>topics[key].match.test(said));
    const light=["hello","thanks","laugh","sorry","love","compliment"];
    // News about their life matters more than small talk; "down" already listens.
    if(event && !(intent && !light.includes(intent[0]) && intent[0]!=="hello") && !(asks && topic)){
      const fresh=thread!==event;
      if(fresh){thread=event;depth=0;}
      lines.push(fresh ? pick(threads[event].say) : react(event) || pick(threads.keep.react));
      if(!lines[0][0].endsWith("?")) lines.push(on(event));
      if(event==="good" && fresh) gif="party";
      return done();
    }
    if(intent && !(topic && light.includes(intent[0]) && said.length>18)){
      const [name,,plan]=intent;
      if(name==="hello" && memory.met){
        lines.push(pick(greeted));asked="mood";thread="day";depth=0;chips=intents.find(([key])=>key==="howareyou")[2].chips;
        return done();
      }
      if(plan.filler){lines.push(forward() || pick(generic.tell));return done();}
      lines.push(about(name));
      if(plan.gif && often(.6,1)) gif=plan.gif;
      if(plan.back) lines.push(pick(plan.back));
      if(plan.asks){asked=plan.asks;chips=plan.chips || [];thread=plan.asks==="mood" && name!=="down" ? "day" : /^(age|morning)$/.test(plan.asks) ? thread : plan.asks;depth=1;}
      else if(name==="bored" || name==="unsure" && !heavy.includes(thread)) lines.push(next());
      else if(plan.question && often(plan.question,4)) lines.push(forward());
      return done();
    }
    // An answer to their question, short or long, as long as it does not open another subject.
    if(memory.asked && !asks && (quick || topic===memory.asked || !topic)){
      const line=heard();
      if(line){
        lines.push(line);
        if(!line[0].endsWith("?") && often(.8)) lines.push(forward());
        return done();
      }
    }
    if(topic){
      if(thread!==topic){thread=topic;depth=0;}
      // Asked about it, they answer for themselves; told about it, they react and ask on.
      const told=react(topic);
      if(asks) lines.push(pick(topics[topic].say),often(.5) ? on(topic) : null);
      else lines.push(told && (depth || often(.6,2)) ? told : pick(topics[topic].say),depth<4 && often(.7,1) ? on(topic) : null);
      return done();
    }
    if(asks){
      // No subject of its own: the question belongs to what you were already talking about.
      const kind=questionKind(said);
      // Only a short "and which one?" still belongs to the subject; anything else gets an honest answer of its own.
      lines.push(kind ? pick(threads[kind].react) : topics[thread] && /hangi|sence|sende|which|favou?rite|yours?\b/.test(said) && said.split(/\s+/).length<4 ? pick(topics[thread].say) : pick(generic.question));
      if(kind && !lines[0][0].includes("?") && often(.5)) lines.push(thread ? on(thread) : null);
      return done();
    }
    if(thread && (depth<5 || heavy.includes(thread))){
      lines.push(heavy.includes(thread) ? react(thread) : yes.test(said) ? pick(generic.yes) : react(thread));
      if(often(.8)) lines.push(on(thread) || (said.split(/\s+/).length>3 ? on("keep") : heavy.includes(thread) ? null : next()));
      if(asked==="keep") thread=memory.thread;
      return done();
    }
    const short=yes.test(said) ? generic.yes : no.test(said) ? generic.no : null;
    // A word or two with no subject: ask what they mean, and leave it at that.
    if(!short && !thread && said.length<16){lines.push(pick(brief));thread="keep";depth=1;return done();}
    lines.push(pick(short || (thread ? generic.tell : generic.tell.concat(person.tells || []))));
    if(!lines[0][0].startsWith("Bunu biraz daha anlat")){
      // Something told in their own words is followed up; after bare yes and no it is time for something new.
      if(short || thread){depth=9;lines.length=short ? 1 : 0;lines.push(forward());}
      else{thread="keep";depth=1;lines.push(ask(unasked(threads.keep.ask).slice(0,1),"keep"));}
    }
    return done();
  }
  // The first message of a new match: something they noticed in the profile, then a light question.
  function hello({person={},me={},shared=[],looked=false,seed=0}={}){
    const topic=[...shared,...(person.interests || [])].find(key=>topics[key]) || "coffee",common=shared.includes(topic);
    const name=me.name ? " "+me.name : "";
    const starts=looked ? [["Selam"+name+"! Bana dönüp bir daha bakmışsın. Fark ettim.","Hey"+name+"! You came back to look at me again. I noticed."],["Merhaba"+name+"! Geçip gitmişsin, sonra dönmüşsün. Ne değişti?","Hi"+name+"! You went past me, then came back. What changed?"]] : common ? [["Selam"+name+"! Ortak bir konumuz varmış, oradan başlayayım.","Hey"+name+"! We have something in common, so I’ll start there."],["Merhaba"+name+"! Profilinde aynı şeyi görünce yazmadan duramadım.","Hi"+name+"! I saw we like the same thing and had to write."]] :
      [["Selam"+name+"! İki kıvılcım bir araya gelmiş.","Hey"+name+"! Two sparks found each other."],["Merhaba"+name+"! Tanıştığımıza sevindim.","Hi"+name+"! Nice to meet you."],["Selam"+name+"! İlk mesajı ben yazayım dedim.","Hey"+name+"! I thought I’d write first."]];
    const [line,options]=topics[topic].ask[seed%topics[topic].ask.length],first=starts[seed%starts.length];
    return {messages:[first,line],chips:options,asked:topic,memory:{turn:0,used:[first[0],line[0]],asked:topic,chips:options.flat().map(plain)}};
  }
  // Said once, after a quiet spell, when the other person has not written yet.
  const nudges=[["Acelen yok, müsait olunca yaz.","No rush, write when you have a minute."],["Bu arada, buranın en iyi kahvesi nerede sence?","By the way, where’s the best coffee around here?"],["Aklıma takıldı: sen olsan bu sohbete nereden başlardın?","I wonder: where would you have started this chat?"]];
  // Everything that can be asked about one subject.
  const questions=name=>[...topics[name]?.ask || [],...openers.filter(row=>row[3]===name),...threads[name]?.ask || []];
  // Typing takes as long as typing does: a couple of seconds for a word, about ten for a long line.
  const typing=(line,hand=.5)=>Math.round(Math.min(11500,1500+line.length*(62+hand*50)));
  // Before that they have to see the message. Mostly within seconds; now and then they are busy and nothing happens for a minute or two.
  function pace({seed=0,turn=1,last=0,calm=false}={}){
    const roll=shift=>((seed*13+turn*37+shift*53)%101)/101,after=turn-last;
    if(!calm && turn>3 && after>3 && roll(0)<.42) return {kind:"away",read:Math.round(60000+roll(1)*60000)};
    if(!calm && turn>1 && after>1 && roll(2)<.22) return {kind:"slow",read:Math.round(12000+roll(3)*20000)};
    return {kind:"here",read:Math.round(900+roll(4)*3800)};
  }
  return {plain,topics,openers,generic,brief,greeted,listening,lighter,ages,feeling,intents,moods,answers,moodOf,english,nudges,reply,hello,typing,pace,questions};
})();
