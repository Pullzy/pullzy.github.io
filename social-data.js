"use strict";

window.ZippySocial = {
  tr:{
    commentPhoto:"Fotoğrafa yorum", commentBio:"Profil yazısına yorum", profileNoteLabel:"EŞLEŞMEDEN YORUM",
    notePhotoTitle:name=>name+" · Fotoğraf", noteBioTitle:name=>name+" · Profil yazısı",
    noteHelp:"Profilin bu kısmına özel bir yorum bırak. Her profil için bir yorum gönderebilir ve eşleşmeden önce düzenleyebilirsin.",
    noteMessage:"Yorumun", noteHint:"Dikkatini çeken şey neydi?", sendNote:"Yorumu gönder", removeNote:"Yorumu kaldır",
    noteSaved:"Yorum demo profiline gönderildi.", noteRemoved:"Yorum kaldırıldı.", noteBeforeMatch:"EŞLEŞMEDEN ÖNCEKİ YORUMUN",
    myProfile:"Profilim", setupIntro:"Başlangıç için bir ad ve birkaç seçim yeterli.", displayName:"Görünen ad", age:"Yaş", identity:"Kendini nasıl tanımlarsın?",
    setupIntentHelp:"Tercihlerin keşifteki profilleri ve sohbet önerilerini şekillendirir.", showMe:"Kimleri görmek istersin? Birden fazla seçebilirsin.",
    setupStyleHelp:"Sana uyan en fazla üç ilgi alanı seç. Bunları daha sonra değiştirebilirsin.",
    shortBio:"Kısa profil yazısı · İsteğe bağlı", back:"Geri", setupNext:"Devam et", setupFinish:"Keşfe başla",
    formInvalid:"Lütfen bir ad ve 18–99 arasında bir yaş gir.", setupSteps:["Kendini tanıt.","Ne arıyorsun?","Tarzını göster."],
    setupStep:i=>"PROFİL · "+i+" / 3", hold:"İlmeğe Al", reserve:"İlmekler", reserveLabel:"İKİNCİ BAKIŞ",
    reserveHelp:"Karar vermek istemediğin profiller burada 24 saat bekler. Süre dolduğunda yeniden bakabilirsin.",
    reserveEmpty:"Şimdilik yedekte profil yok.", holdSent:"Yedekte. 24 saat sonra tekrar bakabilirsin.", ready:"Tekrar bak", holdFor:min=>min+" dk sonra", reserveHours:h=>h+" sa sonra",
    reserveReady:name=>name+" yedekten döndü.", likeAction:"Beğen", dislikeAction:"Geç", dislikeHelp:"Bu profili geç",
    mySignal:"Bugünün Daveti", signalDay:"24 SAATLİK DAVET", signalHelp:"Bugün neye açıksın? Davetin keşifte profilinin üzerinde 24 saat görünür.",
    clearSignal:"Daveti kaldır", signalSaved:"Bugünün daveti yayında.", signalCleared:"Davet kaldırıldı.",
    botLabel:"DEMO BOT", cityFallback:"Demo botları var", icebreaker:"ORTAK KIVILCIM",
    sendIcebreaker:"Davet gönder", nudge:"Dürt", nudgeWait:min=>min+" dk sonra dürtebilirsin", nudgeSent:"Dürtme gönderildi.",
    nudgeReceived:name=>name+" seni dürttü!", enableAlerts:"Bildirimleri aç", alertsGranted:"Bildirimler açık.",
    alertsDenied:"Bildirim izni verilmedi. Hatırlatmaları uygulama içinde görebilirsin.",
    alertsUnsupported:"Bu tarayıcıda uygulama içi hatırlatmalar açık.", testReminder:"Hatırlatmayı dene",
    reminder:name=>name+" ile sohbeti başlatmak için bir kıvılcım gönder.", reminderTitle:"İlk mesaj seni bekliyor",
    remaining:(h,m)=>h+" sa "+m+" dk kaldı", reminderDone:"24 saatlik hatırlatma tamamlandı.", conversationStarted:"Sohbet başladı.",
    demoFooter:"PULLZY · PROTOTİP · ETİKETLİ DEMO BOTLARI", emptyFiltered:"Tercihlerine uyan başka profil kalmadı.",
    emptyAll:"Bu şehirdeki herkesi gördün. Geçtiklerine yeniden bakabilir veya başka bir şehir seçebilirsin.",deckAgain:"Geçtiklerime yeniden bak",
    resetAll:"Her şeyi sıfırla", accountDelete:"Hesabı sil", accountTitle:"Hesabın silinsin mi?", accountCopy:"Profilin, fotoğrafların, eşleşmelerin ve sohbetlerin bu cihazdan silinir. Geri alınamaz.", accountKeep:"Vazgeç", accountDeleted:"Hesabın bu cihazdan silindi.", startOverTitle:"Profilin ve bu cihazdaki deneme sohbetlerin silinsin mi?",
    cityTemplateBio:"Yeni bir tanışma ve güzel bir sohbet için buradayım."
  },
  en:{
    commentPhoto:"Comment on photo", commentBio:"Comment on bio", profileNoteLabel:"PRE-MATCH COMMENT",
    notePhotoTitle:name=>name+" · Photo", noteBioTitle:name=>name+" · Bio",
    noteHelp:"Leave a private comment about this part of the profile. You can send one per profile and edit it before you match.",
    noteMessage:"Your comment", noteHint:"What caught your eye?", sendNote:"Send comment", removeNote:"Remove comment",
    noteSaved:"Comment sent to the demo profile.", noteRemoved:"Comment removed.", noteBeforeMatch:"YOUR PRE-MATCH COMMENT",
    myProfile:"My profile", setupIntro:"Pick a name and a few details to get started.", displayName:"Display name", age:"Age", identity:"How do you describe yourself?",
    setupIntentHelp:"Your preferences shape who you see and the conversation starters we suggest.", showMe:"Who would you like to meet? Select multiple options.",
    setupStyleHelp:"Choose up to three interests. You can change them anytime.",
    shortBio:"Short bio · Optional", back:"Back", setupNext:"Continue", setupFinish:"Start discovering",
    formInvalid:"Enter a name and an age from 18 to 99.", setupSteps:["Introduce yourself.","What feels right?","Show your style."],
    setupStep:i=>"PROFILE · "+i+" / 3", hold:"On a Stitch", reserve:"Stitches", reserveLabel:"A SECOND LOOK",
    reserveHelp:"Profiles you’re undecided about rest here for 24 hours. Take a second look when they’re ready.",
    reserveEmpty:"No profiles saved yet.", holdSent:"Saved. You can take another look in 24 hours.", ready:"Take a look", holdFor:min=>"Ready in "+min+" min", reserveHours:h=>"Ready in "+h+" hr",
    reserveReady:name=>name+" is ready for a second look.", likeAction:"Like", dislikeAction:"Pass", dislikeHelp:"Pass on this profile",
    mySignal:"Today’s Invite", signalDay:"24-HOUR INVITE", signalHelp:"What are you up for today? Your invite appears on your profile for 24 hours.",
    clearSignal:"Remove invite", signalSaved:"Today’s invite is live.", signalCleared:"Invite removed.",
    botLabel:"DEMO BOT", cityFallback:"Demo bots available", icebreaker:"SHARED SPARK",
    sendIcebreaker:"Send invite", nudge:"Nudge", nudgeWait:min=>"Nudge in "+min+" min", nudgeSent:"Nudge sent.",
    nudgeReceived:name=>name+" nudged you!", enableAlerts:"Turn on notifications", alertsGranted:"Notifications are on.",
    alertsDenied:"Notifications are off. You can still see reminders in the app.",
    alertsUnsupported:"You can see reminders in the app on this browser.", testReminder:"Try a reminder",
    reminder:name=>"Send a spark to "+name+" to get the conversation going.", reminderTitle:"Your first message is waiting",
    remaining:(h,m)=>h+" hr "+m+" min left", reminderDone:"The 24-hour reminder window has ended.", conversationStarted:"Conversation started.",
    demoFooter:"PULLZY · PROTOTYPE · LABELLED DEMO BOTS", emptyFiltered:"No other profiles match your preferences.",
    emptyAll:"You’ve seen everyone in this city. Look again at the ones you passed, or pick another city.",deckAgain:"See the ones I passed",
    resetAll:"Reset everything", accountDelete:"Delete account", accountTitle:"Delete your account?", accountCopy:"Your profile, photos, matches and chats are deleted from this device. This can’t be undone.", accountKeep:"Keep it", accountDeleted:"Your account was deleted from this device.", startOverTitle:"Clear your profile and demo conversations on this device?",
    cityTemplateBio:"Here for a new connection and a good conversation."
  }
};

window.ZippyChoices = {
  identity:[
    ["woman","♀","Kadın","Woman"], ["man","♂","Erkek","Man"], ["nonbinary","◇","Non-binary","Nonbinary"], ["private","○","Belirtme","Prefer not to say"]
  ],
  audience:[
    ["all","✦","Herkes","Everyone"], ["woman","♀","Kadınlar","Women"], ["man","♂","Erkekler","Men"], ["nonbinary","◇","Non-binary","Nonbinary people"]
  ],
  intent:[
    ["date","♡","Bir buluşma","A date"], ["conversation","✧","İyi bir sohbet","A good conversation"], ["open","◒","Akışına bırak","See where it goes"]
  ],
  interests:[
    ["coffee","♨","Kahve","Coffee"], ["music","♪","Müzik","Music"], ["travel","◎","Seyahat","Travel"], ["games","✣","Oyunlar","Games"],
    ["art","◇","Sanat","Art"], ["outdoors","△","Doğa","Outdoors"]
  ],
  signals:[
    ["coffee","♨","Sanal kahve benden","Virtual coffee’s on me"],
    ["music","♪","Bana bir şarkı bırak","Send me a song"],
    ["games","✣","Mini oyuna varım","I’m up for a mini game"],
    ["conversation","✧","Biraz sohbet iyi gelir","I could use a good chat"]
  ]
};

window.ZippyPrompts = {
  coffee:[
    "Birbirinize sanal bir kahve ısmarlayın. Menüyü birlikte uydurun.","Order each other a virtual coffee. Make up the menu together.",
    "Benim siparişim bol tarçınlı bir şey olurdu. Seninki ne?","I’d order something with plenty of cinnamon. What are you having?"
  ],
  music:[
    "Bugünün ruh hâlini tek bir şarkıyla anlat.","Describe today’s mood with one song.",
    "Güzel fikir. Ben gece yürüyüşüne yakışan bir parça seçerdim. Sen ne açardın?","Good idea. I’d pick something for a late-night walk. What would you put on?"
  ],
  games:[
    "İki doğru, bir yalan. İlk raund kimin?","Two truths and a lie. Who goes first?",
    "Ben başlıyorum. Bir kez treni kaçırdım, hiç kahve içmedim, harman çayı yapabiliyorum. Hangisi yalan?","I’ll go first. I once missed a train, I’ve never had coffee, and I can blend my own tea. Which one’s the lie?"
  ],
  conversation:[
    "Ortak bir hayal kurun. Bu akşam istediğiniz yerde olabilseydiniz nerede olurdunuz?","Imagine an evening together anywhere. Where would you go?",
    "Ben deniz kenarında uzun bir yürüyüş derdim. Sen nereye giderdin?","I’d take a long walk by the water. Where would you go?"
  ]
};
