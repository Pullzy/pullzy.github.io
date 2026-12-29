"use strict";

// Temperament on top of talk-core, free of DOM: chemistry, today's mood, playing hard to get, photos and a small game.
// Every line is [Turkish, English]. Suggestive, never explicit; bolder talk starts only after a clear yes and ends with one word.
globalThis.PullzyFlirtCore=(()=>{
  const talk=globalThis.PullzyTalkCore,{plain}=talk;
  const word=list=>new RegExp("(^|[^a-z0-9])("+list+")");
  // `open` is how easily they send a photo, `tells` are lines only this nature says.
  const natures={
    warm:{open:.6,moods:["cheerful","cheerful","dreamy","bold"],tells:[["Seninle konuşmak içimi ısıtıyor, haberin olsun.","Talking to you warms me up, just so you know."],["Bunu bana anlatman hoşuma gitti.","I like that you told me this."],["Dur, buna bir gülümseme bırakıyorum.","Wait, I’m leaving a smile here."]]},
    coy:{open:.22,moods:["coy","coy","dreamy","cheerful"],tells:[["Hmm. Buna hemen cevap verirsem fazla kolay olurum.","Hmm. If I answer right away I’d be too easy."],["Merak ettin mi? Güzel, biraz daha et.","Curious? Good, stay curious."],["Söylerim ama önce biraz ısrar et.","I’ll tell you, but insist a little first."]]},
    bold:{open:.8,moods:["bold","bold","mischievous","coy"],tells:[["Lafı dolandırmam: seninle konuşmak hoşuma gidiyor.","I’ll be direct: I like talking to you."],["Bu akşam planın yoksa bende bir fikir var.","If you’re free tonight, I have an idea."],["Sen yazınca telefonu elimden bırakamıyorum.","I can’t put the phone down when you write."]]},
    playful:{open:.55,moods:["mischievous","cheerful","mischievous","coy"],tells:[["Bunun cezası var: bana bir sır vereceksin.","There’s a penalty for that: you owe me a secret."],["Puan veriyorum: on üzerinden sekiz buçuk. Yarım puanı kıskançlıktan kırdım.","I’m scoring that: eight and a half. Half a point off out of jealousy."],["Seninle iddiaya girilir, belli oldu.","You’re someone to make bets with, clearly."]]},
    dreamy:{open:.4,moods:["dreamy","dreamy","cheerful","tired"],tells:[["Bunu okurken camdan dışarı daldım.","I drifted off looking out of the window reading that."],["Cümlelerinin bir ritmi var, fark ettin mi?","Your sentences have a rhythm, did you notice?"],["Bunu bir şarkıya koysalar dinlerdim.","If someone put that in a song I’d listen."]]},
    witty:{open:.48,moods:["mischievous","tired","cheerful","coy"],tells:[["Bunu yazarken ciddi miydin, yoksa beni mi deniyorsun?","Were you serious writing that, or testing me?"],["Avukatımla görüşüp döneceğim. Şaka, hoşuma gitti.","I’ll consult my lawyer. Kidding, I liked it."],["Not aldım. İleride aleyhinde kullanabilirim.","Noted. It may be used against you."]]}
  };
  const moods={
    cheerful:{name:["Keyifli","Cheerful"],open:.12},coy:{name:["Nazlı","Playing coy"],open:-.22},bold:{name:["Cesur","Feeling bold"],open:.22},
    dreamy:{name:["Dalgın","Dreamy"],open:0},tired:{name:["Yorgun","Tired"],open:-.1},mischievous:{name:["Muzip","Mischievous"],open:.08}
  };
  // The mood holds for a few hours, so one evening feels like one evening.
  const moodOf=(person,seed,now)=>{const list=(natures[person.nature] || natures.warm).moods;return list[(seed+Math.floor(now/216e5))%list.length];};

  // What a photo shows. People photos come from their own profile; places have nobody in them.
  const evening="gytbk";
  const captions={
    a:[["Şu an böyleyim, filtre yok.","This is me right now, no filter."],["Işığı bulmuşken bir tane sana.","Found good light, so here’s one for you."]],
    c:[["Kahve molasındayım. Karşı sandalye boş.","Coffee break. The chair opposite is free."]],
    s:[["Arkadaşım çekti, ben de sana yolladım.","A friend took it, I’m sending it to you."],["Eve uzun yoldan dönüyorum.","Taking the long way home."]],
    g:[["Gece böyle başladı.","This is how the night started."]],
    l:[["Beş dakikaya çıkarım demiştim, bir saat oldu.","I said five minutes. It’s been an hour."]],
    h:[["Deniz havası aldım, sana da yolluyorum.","Got some sea air. Sending you some."],["Rüzgâr var ama değdi.","Windy, but worth it."]],
    y:[["Hazırlandım, geldim. Sen neredesin?","I dressed up and showed up. Where are you?"]],
    t:[["Buradayım, sana da yer var.","I’m here, and there’s room for you."]],
    b:[["Gün batımını kaçırma dedim.","Didn’t want you to miss the sunset."]],
    p:[["Biraz yeşil iyi geldi.","A bit of green did me good."]],
    d:[["Buraya çıkana kadar nefesim kesildi, manzara için değdi.","I was out of breath getting up here. Worth it for the view."],["Telefon zor çekiyor, yine de sana attım.","Barely any signal here and I still sent you this."]],
    e:[["Evdeyim, planım yok.","At home, no plans."]],
    m:[["Pazara iki şey için geldim, elim kolum doldu.","Came to the market for two things, leaving with ten."]],
    r:[["Yoldayım, müziği sen seç.","On the road, you pick the music."],["Arabada fotoğraf klişe, biliyorum.","Car photos are a cliché, I know."]],
    j:[["Zen anım on saniye sürdü.","My zen moment lasted ten seconds."],["Dengem sadece fotoğrafta böyle.","I’m only this balanced in photos."]],
    o:[["Nefes nefeseyim, cevaplar gecikebilir.","Out of breath, answers may be slow."]],
    f:[["Çıkmadan son bir fotoğraf.","One last photo before I go out."]],
    w:[["Elim dolu ama sana bir kare.","My hands are full, but here’s one for you."]],
    k:[["Bunu herkes görmüyor. Fermuarı yavaş aç.","Not everyone gets to see this. Unzip slowly."],["Mum ışığı, bir tek sana. Çabuk kapanır.","Candlelight, only for you. It closes quickly."]]
  };
  const places=[
    ["interest-5","view",[["Buradayım. Ses yok, sadece su.","I’m here. No sound, just water."]]],
    ["interest-3","view",[["Sokağın şu anki hali. Biri burada elimi tutmalı.","The street right now. Someone should be holding my hand."]]],
    ["after-hours","view",[["Pencereden görünen bu. İki sandalye var, dikkatini çekerim.","The view from the window. Two chairs, please note."]]],
    ["interest-0","food",[["İki fincan söyledim. Şaşırdım, alışkanlık olmuş.","I ordered two cups. Force of a new habit."]]],
    ["candlelit-date","food",[["Masa hazır. Biri gecikiyor.","Table’s ready. Someone’s late."]]],
    ["rose-table","food",[["Tatlıyı paylaşacak biri lazım.","I need someone to share dessert with."]]],
    ["interest-1","music",[["Bu akşam burada çalan her şey sana gitsin.","Everything they play here tonight goes to you."]]],
    ["interest-4","art",[["Beş dakika diye girdim, çıkamıyorum.","Came in for five minutes. Can’t leave."]]],
    ["interest-2","games",[["Kaybeden tatlı ısmarlar. Zar sende.","Loser buys dessert. Your roll."]]]
  ];
  const wantsPhoto=/(foto|resim|selfie|selfi|ozcekim|kare\b|picture|\bpics?\b|photo|snap\b)/;
  const asksPhoto=/(at\b|atsana|atar misin|atabilir|atman|yolla|gonder|goster|gorebilir|gormek|gorsem|cek\b|ceksene|ceker misin|istiyorum|isterim|var mi|alabilir|bekliyorum|iste\b|send|show|see|take|share|want|can i|may i|got any)/;
  const nude=word("ciplak|nude|nudes|naked|soyun|ic camasir|lingerie|topless|undress|strip");
  const steamy=word("seks|sevis|sexy|seksi|atesli|azdim|tahrik|yatak|yatagim|opsem|opmek|oper misin|opeyim|opucuk|dudak|boynun|kucag|tenin|soyun|dokunmak|dokunsam|sarilsam|koynun|bu gece benimle|yanimda ol|sex\\b|horny|turn(ed)? (me )?on|in bed|my bed|kiss you|kiss me|your lips|your neck|touch you|hot for|make out|spend the night");
  const sweet=word("guzelsin|cok guzel(sin| gorun| cik| bir (yuz|kadin|adam))|cok guzel[.! ]*$|cok hos|hos cikmis|tatlisin|yakisikli|harikasin|gozlerin|gulusun|cekici|etkileyici|hosuma gidiyorsun|senden hoslan|ozledim|aklimdasin|beautiful|lovely|gorgeous|cute|handsome|your (eyes|smile)|attractive|miss you|like you|thinking of you");
  const slow=word("yavas(la)?|dur\\b|dursana|fazla oldu|rahatsiz oldum|cok hizli|slow down|too (much|fast)|stop\\b|easy\\b");
  const agree=word("evet|olur|tabii|tabi\\b|isterim|kesinlikle|aynen|tamam|hadi|yes|yeah|sure|ok\\b|okay|please|let's"),refuse=word("hayir|yok\\b|istemem|istemiyorum|gerek yok|yavas|no\\b|nope|not now|rather not");
  const cold=word("aptal|salak|gerizekali|serefsiz|orospu|siktir|amk\\b|idiot|stupid|bitch|fuck you|shut up");
  const plays=word("dogruluk mu|oyun oyna|oynayalim|bir oyun|truth or dare|play a game|let's play|cesaret mi");
  function photoKind(said){
    if(nude.test(said)) return "nude";
    if(!wantsPhoto.test(said) && !/(kendini|yuzunu|seni) (goster|gor)|show (me )?(yourself|your face)|mum isigi\w* (at|gonder|goster|olan)|candle\w*light (one|please)/.test(said)) return "";
    if(/mum|cesur|ozel|atesli|seksi|gizli|fermuarli|candle|private|secret|bold|hot\b|sexy/.test(said)) return "veiled";
    if(/siyah beyaz|black and white|b&w/.test(said)) return "mono";
    if(/manzara|disari|deniz|sokak|pencere|sehir|view|outside|window|street|sea\b|city/.test(said)) return "view";
    if(/kahve|yemek|sofra|masa\b|tatli\b|coffee|food|dinner|table|dessert/.test(said)) return "food";
    if(/muzik|konser|music|gig\b|concert/.test(said)) return "music";
    if(asksPhoto.test(said) || said.split(/\s+/).length<4 || /selfie|selfi/.test(said)) return "selfie";
    return "";
  }

  const lines={
    soft:[["Dur bakalım, daha adını yeni ezberledim.","Easy, I only just learned your name."],["Yanaklarım ısındı, bunu saymıyorum.","My cheeks are warm. That doesn’t count."],["Güzel başlangıç. Biraz daha uğraş.","Nice opening. Try a little harder."],
      ["Bunu yüzüme söylesen gözümü kaçırırdım.","Say that to my face and I’d look away."],["Cesaretin hoşuma gitti. Acelemiz yok ama.","I like your nerve. We’re not in a hurry though."],["Hmm. Devam et, dinliyorum.","Hmm. Go on, I’m listening."]],
    warm:[["Sen yazınca cümlenin sonunu bekleyemiyorum.","I can’t wait for the end of your sentences."],["Aramızdaki masa biraz fazla geniş, farkında mısın?","The table between us is a bit too wide, have you noticed?"],["Şu an yanımda otursan dizin dizime değerdi, ben de çekmezdim.","If you sat next to me our knees would touch, and I wouldn’t move."],
      ["Boynuna yakın bir yerden konuşmak isterdim şimdi.","I’d like to be speaking somewhere near your neck right now."],["Bu gece aklıma takılacaksın, belli oldu.","You’ll be on my mind tonight, that’s clear."],["Telefonu bıraktım, tekrar aldım. Suç sende.","I put the phone down, then picked it up again. Your fault."],
      ["Öpüşmeyi iyi bilenler acele etmez. Sen acele eder misin?","People who kiss well don’t rush. Do you rush?"]],
    bold:[["Böyle yazmaya devam edersen bu gece uyuyamam.","Keep writing like this and I won’t sleep tonight."],["Yanımda olsan önce susardım. Sonra yaklaşırdım.","If you were here I’d go quiet first. Then I’d come closer."],["Elin belimdeyken ne konuştuğumuzu unuturdum.","With your hand on my waist I’d forget what we were saying."],
      ["Dudaklarını düşünürken aynı cümleyi üç kez sildim.","I deleted the same sentence three times thinking about your lips."],["Mumu söndürelim mi, yoksa seni görmeye devam mı edeyim?","Shall we blow out the candle, or do I keep looking at you?"],["Beni kapının önünde öpsen içeri girmeyi unuturdum.","Kiss me at the door and I’d forget to go in."],
      ["Fermuarı sen çek derim. Ama yavaş.","I’d let you pull the zipper. Slowly, though."],["Bunun devamını yazmam, kulağına söylerim.","I won’t type the rest. I’d say it in your ear."],["Ceketini vermem, bende kalsın. Kokusuyla uyurum.","You’re not getting your jacket back. I’d fall asleep in it."],
      ["Sabah kahvesini de birlikte içeriz. Arasını sen hayal et.","We’d have the morning coffee together too. Imagine the part in between."]],
    natures:{
      coy:[["Öyle hemen kanmam. Ama yüzümü görmemen iyi oldu.","I’m not that easy. Good thing you can’t see my face."],["Hayır demedim. Evet de demedim.","I didn’t say no. I didn’t say yes either."]],
      bold:[["Lafla olmaz, bir akşamını ver bana.","Words won’t do. Give me one of your evenings."],["Gözünü kaçırmazsan ben de kaçırmam.","I won’t look away if you don’t."]],
      witty:[["Kalbim hızlandı ya da asansör bozuk, emin değilim.","Either my heart’s racing or the lift is broken."],["Bu cümleye ruhsat aldın mı?","Do you have a licence for that sentence?"]],
      playful:[["Yakalarsan öpersin, kural bu.","Catch me and you get a kiss. That’s the rule."],["Bir adım attın, iki adım geri. Hadi bir daha.","One step forward, two back. Go again."]],
      dreamy:[["Gözümü kapatınca sesini uyduruyorum, güzel oluyor.","When I close my eyes I invent your voice. It’s nice."],["Yağmurlu bir akşam, tek battaniye. Aklımdan geçen bu.","A rainy evening, one blanket. That’s what’s on my mind."]],
      warm:[["Gel, önce uzun uzun sarılayım. Sonrasına bakarız.","Come here, a long hug first. Then we’ll see."],["Sana yazarken sesim yumuşuyor.","My voice goes soft when I write to you."]]
    },
    sweet:[["Teşekkür ederim. Bunu ekran görüntüsü almış gibi aklımda tutuyorum.","Thank you. I’m keeping that like a screenshot in my head."],["Böyle söyleyince ne yapacağımı bilemiyorum. Bir daha söyle.","I don’t know what to do when you say that. Say it again."],["Sen de az değilsin, kibarlığımdan söylemiyordum.","You’re not bad yourself. I was just being polite."],["Yüzüm kızardı, gurur duy.","I’m blushing. Be proud."]],
    consent:[["Aramız ısındı. Biraz daha cesur konuşalım mı? İstediğin an “yavaş” dersin, yavaşlarım.","It’s getting warm in here. Shall we talk a little bolder? Say “slow” any time and I will."],["Sana bir şey soracağım: cesur tarafımı görmek ister misin? “Yavaş” demen yeter, dururum.","Can I ask you something: want to see my bolder side? Just say “slow” and I’ll stop."]],
    accepted:[["Güzel. O zaman ışığı biraz kısıyorum.","Good. Then I’m dimming the lights a little."],["Bunu duymak hoşuma gitti. Yaklaş.","I liked hearing that. Come closer."]],
    declined:[["Tamam, böyle de çok güzel. Acelemiz yok.","That’s fine, this is lovely too. No rush."]],
    slowed:[["Tamam, yavaşlıyorum. Söylemen iyi oldu.","Okay, slowing down. I’m glad you said so."],["Anladım, geri çekildim. Kahveden devam edelim.","Got it, stepping back. Let’s go back to coffee."]],
    nude:[["O fotoğrafı kimseye atmam. Merak güzel şey, biraz kalsın.","I don’t send that kind of photo to anyone. Curiosity is nice, keep some."],["Çıplak fotoğraf yok. Ama mum ışığında bir tane var, onu iste.","No nudes. There’s one by candlelight though. Ask for that."],["Her şeyi görürsen hayal edecek ne kalır?","If you see everything, what’s left to imagine?"]],
    send:[["Tamam, bekle. Bir saniye.","Okay, wait. One second."],["Sana hayır demek zor.","It’s hard to say no to you."],["İstedin, al bakalım.","You asked, so here."],["Işığı ayarlıyorum, gülme.","Fixing the light, don’t laugh."]],
    condition:[["Atarım ama bir şartla: önce bana bugün seni ne gülümsetti, onu söyle.","I will, on one condition: first tell me what made you smile today."],["Bedava değil. Bana bir itiraf ver, fotoğraf senin.","Not for free. Give me a confession and the photo’s yours."],["Önce sen söyle: beni ilk gördüğünde ne düşündün?","You first: what did you think when you first saw me?"],["Üç kelimeyle ikna et beni.","Convince me in three words."]],
    refusal:[["Yok, bugün nazım tuttu. Birazdan yine iste.","No, I’m playing hard to get today. Ask again in a bit."],["Hemen mi? Biraz merak et beni.","Right now? Wonder about me a little."],["Pijamalıyım, itibarımı riske atamam.","I’m in pyjamas. I can’t risk my reputation."],["Belki. Belki de hayır. Sen bilirsin.","Maybe. Maybe not. Up to you."]],
    hurt:[["Az önceki sözden sonra içimden gelmiyor.","After what you said earlier, I don’t feel like it."]],
    enough:[["Bugünlük bu kadar, albümü bitirdin. Kalanı yüz yüze.","That’s all for today, you’ve finished the album. The rest in person."],["Hepsini gördün. Artık sıra sende.","You’ve seen them all. Your turn now."]],
    kept:[["Sözümü tuttum.","I keep my promises."],["İkna oldum. Al.","I’m convinced. Here."],["Güzel cevaptı, hak ettin.","Good answer. You earned it."]],
    sudden:[["Durup dururken: bunu sana atmak istedim.","Out of nowhere: I wanted to send you this."],["İstemedin ama atıyorum.","You didn’t ask, but here it is."],["Aklıma geldin, bu da kanıtı.","You crossed my mind. Here’s proof."]],
    received:[["Fotoğrafın için teşekkür ederim, gülümseyerek baktım.","Thank you for the photo. I looked at it smiling."],["Bir sürpriz bekliyordum ama bu kadar erken değil.","I was expecting a surprise, just not this soon."],["Bunu bir süre açık bırakacağım.","I’m leaving this open for a while."]],
    back:[["Karşılıksız bırakmam.","I won’t leave you hanging."],["Sıra bende o zaman.","My turn then."]],
    idle:[["Sessizleştin. Kahve mi koyuyorsun, beni mi düşünüyorsun?","You went quiet. Making coffee, or thinking of me?"],["Buradayım. Acele etme ama çok da bekletme.","I’m here. No rush, but don’t keep me waiting long."],["Yarım kalan cümleler beni meraklandırır.","Unfinished conversations make me curious."],["Ekrana bakıp duruyorum, haberin olsun.","I keep looking at the screen, just so you know."]],
    truths:[["İlk buluşmada seni ne etkiler, saklamadan söyle.","What gets to you on a first date? No hiding."],["En son kime yazıp sildin?","Who did you last write to and then delete it?"],["Benim profilimde gözün en çok neye takıldı?","What caught your eye most on my profile?"],["Seni utandıran en tatlı iltifat neydi?","What’s the sweetest compliment that made you blush?"]],
    boldTruths:[["Öpüşmeyi kim başlatır, sen mi karşındaki mi?","Who starts the kiss, you or the other person?"],["Boyun mu, bel mi? Düşünmeden cevapla.","Neck or waist? Answer without thinking."],["Aklından geçip de bana yazmadığın şey ne?","What crossed your mind that you didn’t write to me?"]],
    dares:[["Gözünü kapat, aklına gelen ilk iltifatı bana yaz.","Close your eyes and send me the first compliment you think of."],["Bana tek kelimelik bir itiraf yaz.","Send me a one-word confession."],["Şu an gördüğün şeyin fotoğrafını at.","Send a photo of what you see right now."],["Bana bir GIF seç, seni anlatsın.","Pick a GIF that describes you."]],
    judged:[["Bunu beklemiyordum, kabul.","Didn’t expect that. Accepted."],["Dürüsttü. Bir puan sana.","Honest. One point to you."],["Tamam, bu iyiydi. Sıra bende: bana doğruluk mu, cesaret mi?","Okay, that was good. My turn: truth or dare for me?"]],
    mine:[["İtiraf: mesajını görünce cevap yazmadan önce ona kadar sayıyorum.","Confession: when I see your message I count to ten before answering."],["İtiraf: profilini iki kez açtım. Tamam, üç.","Confession: I opened your profile twice. Fine, three times."],["İtiraf: ilk buluşmada elini tutmak için bahane ararım.","Confession: on a first date I look for an excuse to hold your hand."]],
    gameOver:[["Berabere bitti. Rövanşı masada oynarız.","It’s a draw. We’ll play the rematch at a table."]]
  };
  const chips={
    consent:[["Evet, isterim","Yes, I’d like that"],["Yavaş gidelim","Let’s go slowly"]],
    nude:[["Mum ışığında olanı at","Send the candlelight one"],["Haklısın","Fair enough"]],
    choose:[["Doğruluk","Truth"],["Cesaret","Dare"]],
    bot:[["Doğruluk","Truth"],["Cesaret, fotoğraf at","Dare, send a photo"]],
    refused:[["Lütfen, bir tane","Just one, please"],["Peki, beklerim","Fine, I’ll wait"]],
    seen:[["Çok hoş çıkmışsın","You look lovely"],["Bir tane daha at","Send one more"],["Yanında olsam","Wish I were there"]],
    warm:[["Devam et","Go on"],["Yanaklarım kızardı","I’m blushing"],["Sen başlattın","You started it"]]
  };

  // The next photo of the wanted kind that this chat has not seen. People photos skip the first one, which is on the card.
  function choose(person,memory,kind,now,roll){
    const sent=memory.sent || [],hour=new Date(now).getHours(),dark=hour>=18 || hour<6;
    const own=[...(person.photos || []).slice(1),...(person.snaps || [])].filter(photo=>!sent.includes(photo.src)),plainOnes=own.filter(photo=>photo.shot!=="k");
    let photo;
    if(kind==="veiled") photo=own.find(entry=>entry.shot==="k");
    else if(kind==="mono") photo=plainOnes[0];
    else if(kind==="selfie" || kind==="any"){
      const fitting=plainOnes.filter(entry=>evening.includes(entry.shot)===dark);
      photo=fitting[0] || plainOnes[0];
    }
    if(!photo && kind!=="veiled" && kind!=="selfie" && kind!=="mono"){
      const list=places.filter(([src,type])=>!sent.includes(src) && (type===kind || kind==="any"));
      const place=list[Math.floor(roll*list.length)];
      return place ? {src:place[0],shot:"",veil:false,caption:place[2][0]} : null;
    }
    if(!photo) return null;
    const options=captions[photo.shot] || captions.a,line=options[Math.floor(roll*options.length)];
    // A photo from the wrong time of day says so.
    const old=photo.shot!=="k" && "csgyhtbpdm".includes(photo.shot) && evening.includes(photo.shot)!==dark;
    return {src:photo.src,shot:photo.shot,veil:photo.shot==="k",caption:old ? [(dark ? "Bugünden. " : "Dün akşamdan. ")+line[0],(dark ? "From today. " : "From last night. ")+line[1]] : line};
  }

  function reply({text="",media=null,photo=null,person={},memory={},seed=0,now=Date.now()}={}){
    const said=plain(text),nature=natures[person.nature] || natures.warm,mood=moodOf(person,seed,now);
    const keep={heat:0,sent:[],...memory},turn=(memory.turn || 0)+1,used=[...(memory.used || [])];
    const roll=shift=>((seed*7+turn*13+shift*17+(keep.asks || 0)*29)%97)/97;
    const pick=list=>{
      const fresh=list.filter(line=>!used.includes(line[0])),pool=fresh.length ? fresh : list;
      const line=pool[(seed+turn)%pool.length];used.push(line[0]);return line;
    };
    const warm=by=>{keep.heat=Math.max(0,Math.min(10,keep.heat+by));};
    const out=(messages,extra={})=>{
      const {asked=null,offer=[],shot=null,gif=null,react=false}=extra;
      if(shot){keep.sent=[...keep.sent,shot.src].slice(-40);keep.photoTurn=turn;keep.asks=0;delete keep.owe;}
      const next={...keep,turn,used:used.slice(-140),asked,chips:offer.map(chip=>chip.map(plain)).flat()};
      return {messages:messages.filter(Boolean).slice(0,2),gif,asked,chips:offer,photo:shot,react,mood,memory:next};
    };
    const send=(kind,words)=>{const shot=choose(person,keep,kind,now,roll(5));return shot && out(words ? [words] : [],{shot,offer:chips.seen});};
    if(keep.cool) keep.cool--;

    if(cold.test(said)){keep.heat=0;keep.cool=4;keep.bold=undefined;delete keep.owe;}
    else if(keep.bold==="yes" && slow.test(said)){
      keep.bold="no";keep.heat=3;delete keep.owe;
      return out([pick(lines.slowed)]);
    }else if(memory.asked==="bold" && (agree.test(said) || refuse.test(said))){
      const no=refuse.test(said);
      keep.bold=no ? "no" : "yes";
      if(no) return out([pick(lines.declined)]);
      warm(1.5);
      return out([pick(lines.accepted),pick(lines.bold)],{offer:chips.warm,react:true});
    }

    if(photo){
      warm(1.4);
      const shot=!keep.cool && roll(2)<nature.open+moods[mood].open+.25 ? choose(person,keep,"selfie",now,roll(5)) : null;
      return out([pick(lines.received),shot && pick(lines.back)],{shot,react:true,offer:shot ? chips.seen : []});
    }
    // Truth or dare, three rounds, then a draw.
    const truthy=/dogruluk|truth/.test(said),daring=/cesaret|dare\b/.test(said);
    if(plays.test(said)){keep.game=0;return out([["Hadi. Kural basit: yalan yok. Doğruluk mu, cesaret mi?","Go on then. One rule: no lying. Truth or dare?"]],{asked:"game",offer:chips.choose});}
    if(memory.asked==="game" && (truthy || daring)){
      return out([pick(truthy ? (keep.bold==="yes" ? lines.boldTruths : lines.truths) : lines.dares)],{asked:"turn"});
    }
    if(memory.asked==="turn"){
      keep.game=(keep.game || 0)+1;warm(.7);
      if(keep.game>=3){delete keep.game;return out([pick(lines.gameOver)],{react:true});}
      return out([lines.judged[2]],{asked:"mine",offer:chips.bot,react:true});
    }
    if(memory.asked==="mine" && (truthy || daring)){
      const shot=daring ? choose(person,keep,"selfie",now,roll(5)) || choose(person,keep,"any",now,roll(5)) : null;
      const again=["Sıra sende: doğruluk mu, cesaret mi?","Your turn: truth or dare?"];
      const answer=out(shot ? [["Cesaretse cesaret.","A dare’s a dare."]] : [pick(lines.mine),again],{shot,asked:"game",offer:chips.choose});
      return answer;
    }

    const kind=photoKind(said) || (keep.photoTurn && /tane daha|bir daha at|one more|another/.test(said) ? "selfie" : ""),promised=keep.owe && !kind && said.length>1;
    if(promised && !cold.test(said) && !slow.test(said)){
      const owed=keep.owe;delete keep.owe;
      if(!refuse.test(said)){
        warm(.8);
        const done=send(owed,pick(lines.kept));
        if(done) return done;
      }
    }
    if(kind==="nude"){
      warm(keep.bold==="yes" ? .3 : -.4);
      const left=choose(person,keep,"veiled",now,0);
      return out([pick(left ? lines.nude : [lines.nude[0],lines.nude[2]])],{offer:left ? chips.nude : []});
    }
    if(kind || memory.asked==="refused" && /lutfen|please|hadi/.test(said)){
      const wanted=kind || keep.wanted || "selfie",easy=["view","food","music"].includes(wanted);
      if(keep.cool) return out([pick(lines.hurt)]);
      keep.asks=(keep.asks || 0)+1;keep.wanted=wanted;
      if(!choose(person,keep,wanted,now,0)) return out([pick(lines.enough)],{asked:"photo"});
      // Asking again after a no softens them; the candlelight photo needs some chemistry first.
      const will=nature.open+moods[mood].open+keep.heat*.05+(easy ? .35 : 0)+(keep.asks-1)*.35-(wanted==="veiled" ? (keep.bold==="yes" ? .05 : .4-keep.heat*.04) : 0);
      const chance=roll(1);
      if(chance<will){warm(.4);return send(wanted,roll(3)<.7 ? pick(lines.send) : null);}
      if(chance<will+.4){keep.owe=wanted;return out([pick(lines.condition)],{asked:"dare"});}
      return out([pick(lines.refusal)],{asked:"refused",offer:chips.refused});
    }

    if(steamy.test(said) && !cold.test(said)){
      warm(1.3);
      const tier=keep.bold==="yes" ? "bold" : keep.heat>=3.5 && keep.bold!=="no" ? "warm" : "soft";
      if(!keep.bold && keep.heat>=5 && turn-(keep.boldTurn ?? -9)>4){keep.boldTurn=turn;return out([pick(lines.consent)],{asked:"bold",offer:chips.consent});}
      const first=pick(roll(4)<.35 ? lines.natures[person.nature] || lines[tier] : lines[tier]);
      const shot=tier==="bold" && keep.heat>=6 && turn-(keep.photoTurn || 0)>3 && roll(6)<nature.open ? choose(person,keep,"veiled",now,roll(5)) : null;
      return out([first],{shot,react:roll(7)<.5,offer:shot ? chips.seen : tier==="soft" ? [] : chips.warm});
    }
    if(sweet.test(said)){
      warm(1);
      const shot=!keep.cool && turn-(keep.photoTurn || 0)>2 && roll(6)<(nature.open+moods[mood].open)*.45 ? choose(person,keep,"selfie",now,roll(5)) : null;
      const base=talk.reply({text:"",person,memory:{...keep,used},seed});
      return out([pick(lines.sweet),shot ? null : roll(3)<.5 ? base.messages.find(line=>line[0].endsWith("?")) : null],{shot,react:roll(7)<.6,gif:!shot && roll(8)<.35 ? "shy" : null,offer:shot ? chips.seen : []});
    }

    // Everyday talk stays with talk-core; temperament adds its own lines and now and then a photo nobody asked for.
    const base=talk.reply({text,media,person:{...person,tells:nature.tells},memory:{...keep,used},seed});
    if(media && ["love","kiss","hug","wink","shy","rose","flirt","hot","date","dance","miss-you","peek","coy","balloon"].includes(media.kind==="balloon" ? "balloon" : talk.moodOf(media.key))) warm(.8);
    else warm(.2);
    const extras={...keep,...base.memory};
    const result={...base,mood,photo:null,react:Boolean(media) && roll(7)<.35 || /(haha|hehe|😂)/.test(said),memory:extras};
    const doing=/ne yapiyorsun|napiyorsun|neredesin|nerdesin|what are you (doing|up to)|where are you/.test(said);
    const quiet=cold.test(said) || keep.cool || word("rahatsiz etme|yazma artik|ilgilenmiyorum|kotuyum|uzgun|agladim|bot musun|gercek misin|leave me alone|sad\\b|are you (a )?(real|bot|human)").test(said) && !doing;
    // A photo out of nowhere never cuts into something you are telling or asking.
    const talking=/^(nudge|balloon)$/.test(media?.kind) || !doing && (/\?/.test(said) || said.split(/\s+/).length>3 || /^(mood|ill|breakup|good|family|busy)$/.test(extras.thread || ""));
    if(!quiet && !talking && turn-(keep.photoTurn || 0)>=(doing ? 2 : 4) && roll(9)<(nature.open+moods[mood].open)*(doing ? .9 : .28)+keep.heat*.02){
      const shot=choose(person,keep,doing ? "any" : roll(4)<.6 ? "selfie" : "any",now,roll(5));
      if(shot){
        result.messages=[doing ? result.messages[0] : pick(lines.sudden)];result.gif=null;result.photo=shot;result.chips=chips.seen;result.asked=null;
        extras.sent=[...keep.sent,shot.src].slice(-40);extras.photoTurn=turn;extras.asked=null;extras.chips=chips.seen.flat().map(plain);
        extras.used=[...extras.used,result.messages[0][0]].slice(-140);
      }
    }else if(!quiet && !keep.bold && keep.heat>=6 && turn-(keep.boldTurn ?? -9)>6 && !result.messages.some(line=>line[0].endsWith("?"))){
      result.messages=[result.messages[0],pick(lines.consent)];result.asked=extras.asked="bold";extras.boldTurn=turn;result.chips=chips.consent;extras.chips=chips.consent.flat().map(plain);
    }
    return result;
  }
  // After a quiet spell they write once, or send something if they feel like it.
  function idle({person={},memory={},seed=0,now=Date.now()}={}){
    const nature=natures[person.nature] || natures.warm,turn=memory.turn || 0,roll=((seed*3+turn*19)%53)/53;
    const shot=!memory.cool && turn-(memory.photoTurn || 0)>2 && roll<nature.open*.5 ? choose(person,memory,roll<.2 ? "selfie" : "any",now,roll) : null;
    // Mid-conversation they come back to what you were talking about.
    const pool=memory.asked && !shot ? globalThis.PullzyTalkThreads.threads.idle.react.concat(lines.idle.slice(0,1)) : lines.idle;
    const fresh=pool.filter(line=>!(memory.used || []).includes(line[0])),line=shot ? lines.sudden[turn%lines.sudden.length] : (fresh.length ? fresh : pool)[(seed+turn)%(fresh.length || pool.length)];
    return {message:line,photo:shot,memory:{...memory,used:[...(memory.used || []),line[0]].slice(-140),...(shot ? {sent:[...(memory.sent || []),shot.src].slice(-40),photoTurn:turn} : {})}};
  }
  return {natures,moods,moodOf,photoKind,captions,places,lines,chips,choose,reply,idle};
})();
