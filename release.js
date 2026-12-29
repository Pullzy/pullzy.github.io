"use strict";

const releaseCopy={
  tr:{
    reviewPreferences:"Tercihlerimi düzenle",loveKeyboard:"Aşk klavyesi",coupleQuestions:"3 soru gönder",
    coupleReady:"İkinizin yanıtları",roundInvite:"Birbirimize üç soru soralım mı?",roundAccept:"Olur, ben de yanıtlayayım. Bitirince cevaplarımızı birlikte açalım.",
    entryLocationTitle:"Yakınından başla",entryLocationCopy:"Yakınındaki şehri seçebilmek için tarayıcın konum izni isteyebilir. İstersen bu adımı geçebilirsin.",entryLocationAllow:"Konuma izin ver",entryLocationSkip:"Şimdi değil",
    locationFinding:"Konum belirleniyor…",locationMissing:"Yakındaki şehir belirlenemedi. Konumu tekrar deneyebilir veya devam edebilirsin.",
    waterBalloon:"Aşk balonu",balloonFrom:name=>name+" sana aşk balonu fırlattı!",nudgeChatReceived:"Sana titreşim gönderdi",
    medialetter:"Aşk mektubu",mediazip:"Aşk fermuarı",mediaballoon:"Aşk balonu",mediaflame:"Kıvılcım",mediashine:"Parıltı",
    mediahugmark:"Sarılma",medialisten:"Seni dinliyorum",medialink:"Bağ",mediapulse:"Kalp atışı",mediadate:"Buluşma",
    mediaorbit:"Aklımdasın",mediaribbon:"Sürpriz",medialove:"Kalp",
    strengthPlayCopy:"Sohbette titreşim ve aşk balonu gönder. Efektleri Ayarlar’dan kapatabilirsin."
  },
  en:{
    reviewPreferences:"Review preferences",loveKeyboard:"Love keyboard",coupleQuestions:"Send 3 questions",
    coupleReady:"Your answers together",roundInvite:"Want to answer three questions together?",roundAccept:"I’m in. Let’s open both sets of answers when we’re done.",
    entryLocationTitle:"Start nearby",entryLocationCopy:"Your browser may ask for your location so we can choose a nearby city. You can skip this step.",entryLocationAllow:"Allow location",entryLocationSkip:"Not now",
    locationFinding:"Finding your location…",locationMissing:"A nearby city couldn’t be determined. You can try location again or continue.",
    waterBalloon:"Love balloon",balloonFrom:name=>name+" threw you a love balloon!",nudgeChatReceived:"Sent you a nudge",
    medialetter:"Love letter",mediazip:"Love zipper",mediaballoon:"Love balloon",mediaflame:"Spark",mediashine:"Shine",
    mediahugmark:"Hug",medialisten:"I’m listening",medialink:"Connection",mediapulse:"Heartbeat",mediadate:"Date",
    mediaorbit:"Thinking of you",mediaribbon:"Surprise",medialove:"Heart",
    strengthPlayCopy:"Send nudges and love balloons in chat. You can switch effects off in Settings."
  }
};
for(const [locale,copy] of Object.entries(releaseCopy)) Object.assign(window.ZippySocial[locale],copy);

let verifiedEntryCity=null;
let continueAfterLocation=null;
const entryLocationDialog=el("entry-location");
const entryLocationAllow=el("entry-location-allow");
const entryLocationStatus=el("entry-location-status");

function offerEntryLocation(next){
  if(entryLocationDialog.open) return;
  if(!navigator.geolocation){next();return;}
  continueAfterLocation=next;
  entryLocationDialog.returnValue="";
  entryLocationAllow.disabled=false;
  entryLocationStatus.textContent="";
  entryLocationDialog.showModal();
}
entryLocationDialog.addEventListener("close",()=>{
  const next=continueAfterLocation;
  continueAfterLocation=null;
  if(activeScreen==="quick" && entryLocationDialog.returnValue==="continue") next?.();
});
function resetEntryLocation(){
  verifiedEntryCity=null;
  state.city={id:homeCity};
  delete state.homeCountry;
  continueAfterLocation=null;
  if(entryLocationDialog.open) entryLocationDialog.close();
}
el("entry-location-skip").addEventListener("click",()=>entryLocationDialog.close("continue"));
entryLocationAllow.addEventListener("click",()=>{
  const request=continueAfterLocation;
  if(!request) return;
  entryLocationAllow.disabled=true;
  entryLocationStatus.textContent=t("locationFinding");
  const isCurrent=()=>entryLocationDialog.open && continueAfterLocation===request;
  const fail=()=>{
    if(!isCurrent()) return;
    entryLocationAllow.disabled=false;
    entryLocationStatus.textContent=t("locationMissing");
  };
  navigator.geolocation.getCurrentPosition(({coords})=>{
    if(!isCurrent()) return;
    if(!Number.isFinite(coords.accuracy) || coords.accuracy>4000){fail();return;}
    const latitude=coords.latitude;
    const longitude=coords.longitude;
    const longitudeScale=Math.cos(latitude*Math.PI/180);
    let closest=null;
    let best=Infinity;
    for(const city of cityDirectory){
      const east=((city[5]-longitude+540)%360-180)*longitudeScale;
      const distance=Math.hypot(city[4]-latitude,east);
      if(distance<best){best=distance;closest=city;}
    }
    if(!closest || best>.25){fail();return;}
    verifiedEntryCity=cityLevelId(closest[0]);
    state.homeCountry=closest[2];
    state.city={id:verifiedEntryCity};
    state.lastPass=null;
    reserveReviewId=null;
    currentId=null;
    entryLocationDialog.close("continue");
  },fail,{enableHighAccuracy:true,maximumAge:0,timeout:8500});
});
let chatTopTimer;
function announceChatEffect(text){
  recordNotice(text);
  if(state.alertInApp===false) return;
  const notice=el("chat-top-notice");
  notice.textContent=text;
  notice.hidden=false;
  clearTimeout(chatTopTimer);
  chatTopTimer=setTimeout(()=>{notice.hidden=true;},3200);
}
function playChatSplash(incoming){
  if(!state.chatEffects || motion.matches || activeScreen!=="chat") return;
  if(incoming) window.PullzyPull.buzz([32,20,40]);
  window.PullzyBalloon.fly(incoming);
}

function attachChatTime(bubble,stamp){
  if(!Number.isFinite(stamp)) return;
  const time=document.createElement("time");
  time.dateTime=new Date(stamp).toISOString();
  time.textContent=new Intl.DateTimeFormat(state.locale,{hour:"numeric",minute:"2-digit"}).format(stamp);
  time.className="bubble-time";
  time.hidden=true;
  bubble.tabIndex=0;
  const toggle=()=>{time.hidden=!time.hidden;};
  bubble.addEventListener("click",event=>{if(!event.target.closest("button,a")) toggle();});
  bubble.addEventListener("keydown",event=>{
    if(event.target!==bubble || !["Enter"," "].includes(event.key)) return;
    event.preventDefault();
    toggle();
  });
  bubble.append(time);
}

const coupleBotAnswers=[
  ["Buradayım, konuşmak istersen dinlerim. Bunu duymak bana yeter.","I’m here if you feel like talking. That’s enough for me."],
  ["Ben söylemeden sevdiğim şeyi hatırlayıp küçük bir sürpriz yapması.","When someone remembers a little thing I like and surprises me with it."],
  ["Önce birbirimizi dinleyip gerekirse biraz ara vermek iyi geliyor.","It helps to hear each other out and take a break if we need one."],
  ["Kısa bile olsa önceden bir akşam ayırmak bana iyi geliyor.","I like making time in advance, even if it’s just for a short evening."],
  ["Yemek yapıp mutfakta müzik açmak. Sonrası tamamen bize kalsın.","Cooking dinner together with music on. We can decide the rest as we go."],
  ["Biraz yalnız kalıp ne zaman döneceğimi söylemeyi tercih ederim.","I like asking for some time alone and saying when I’ll be back."]
];
function renderCoupleAnswers(log,match,person){
  const block=document.createElement("section");
  block.className="couple-answers";
  appendLine(block,t("coupleReady"));
  for(const [i,answer] of match.answers.entries()){
    const id=match.questions[i];
    appendLine(block,answer,questionBank[id][langIndex()]);
    const reply=coupleBotAnswers[id-12];
    if(reply) appendLine(block,reply[langIndex()],person.name);
  }
  log.append(block);
}

const loveIcons=["love","letter","zip","balloon","flame","shine","hugmark","listen","link","pulse","date","orbit","ribbon"];
demoMedia.icon=loveIcons.map(key=>({key,label:"media"+key,src:"assets/love-"+key+".svg"}));
demoMedia.sticker.push(...demoMedia.icon);
demoMedia.gif.push(...["love","letter","balloon","pulse","shine"].map(key=>({key,label:"media"+key,src:"assets/love-"+key+".gif"})));
const expressionKeys=["smile","laugh","blush","wow","tear","think","thumbs","clap","wavehi","huggy","cheers","redheart","sparkles","sleepy","nope","thanks"];
const expressionNames={
  tr:["Gülümse","Kahkaha","Utandım","Vay be","Üzüldüm","Düşünüyorum","Olur","Alkış","Selam","Sarılma","Şerefe","Kalp","Parıltı","Uykum var","Hayır","Teşekkürler"],
  en:["Smile","Laugh","Blush","Wow","Sad","Thinking","Yes","Applause","Hello","Hug","Cheers","Heart","Sparkles","Sleepy","No","Thanks"],
  de:["Lächeln","Lachen","Erröten","Wow","Traurig","Nachdenken","Ja","Applaus","Hallo","Umarmung","Prost","Herz","Glitzern","Müde","Nein","Danke"],
  fr:["Sourire","Rire","Rougir","Waouh","Triste","Réfléchir","Oui","Applaudir","Salut","Câlin","Santé","Cœur","Étincelles","Fatigué","Non","Merci"],
  es:["Sonrisa","Risa","Sonrojo","Guau","Triste","Pensando","Sí","Aplauso","Hola","Abrazo","Salud","Corazón","Destellos","Sueño","No","Gracias"]
};
for(const [language,labels] of Object.entries(expressionNames)){
  expressionKeys.forEach((key,index)=>{window.ZippySocial[language]["expression-"+key]=labels[index];});
}
demoMedia.sticker.unshift(...expressionKeys.map(key=>({
  key:"expression-"+key,label:"expression-"+key,src:"assets/reactions/"+key+".svg"
})));
// Keep previously sent GIF message keys readable after changing the picker.
demoMedia.gif.push(...expressionKeys.map(key=>({
  key:"expression-"+key,label:"expression-"+key,src:"assets/reactions/"+key+"-motion.svg"
})));
const gifPhrases={
  tr:["GIF ara","Eşleşen GIF bulunamadı.","yazıyor…","Göz kırpma","Öpücük","Tebrikler","Beşlik çak","Olmaz","Parti"],
  en:["Search GIFs","No matching GIFs.","is typing…","Wink","Kiss","Congratulations","High five","No way","Party"],
  de:["GIFs suchen","Keine passenden GIFs.","schreibt …","Zwinkern","Kuss","Glückwunsch","High Five","Auf keinen Fall","Party"],
  fr:["Rechercher des GIFs","Aucun GIF correspondant.","écrit…","Clin d’œil","Bisou","Félicitations","Tape m’en cinq","Pas question","Fête"],
  es:["Buscar GIFs","No hay GIFs que coincidan.","está escribiendo…","Guiño","Beso","Felicidades","Choca esos cinco","Ni hablar","Fiesta"]
};
const gifPhraseKeys=["gifSearch","gifEmpty","chatTyping","gifWink","gifKiss","gifCongrats","gifHighFive","gifNoWay","gifParty"];
for(const [language,labels] of Object.entries(gifPhrases)){
  gifPhraseKeys.forEach((key,index)=>{window.ZippySocial[language][key]=labels[index];});
}
// Drawn for Pullzy by araclar/gif. The keys keep their old prefix so earlier chats still open.
const gifGroupOf=Object.fromEntries(Object.entries({
  flirt:"love kiss wink flirt coy shy rose hot peek hug miss-you balloon",
  mood:"laugh smile wow sad thinking sleepy no-way nope yes thanks applause high-five waiting",
  together:"hello cheers date dance coffee morning music selfie typing coming party congrats",
  moves:"like pass match hold rewind"
}).flatMap(([group,keys])=>keys.split(" ").map(key=>[key,group])));
const gifNewNames={
  tr:{gifRose:"Sana gül",gifFlirt:"Flört",gifCoy:"Naz",gifMiss:"Özledim",gifHot:"Isındı burası",gifPeek:"Perde arkası",gifDate:"Mum ışığı",gifDance:"Dans",gifBalloon:"Kalp balon",gifSelfie:"Selfie",gifTyping:"Yazıyorum",gifWaiting:"Bekliyorum",gifComing:"Geliyorum",gifCoffee:"Kahve",gifMorning:"Günaydın",gifMusic:"Müzik",
    gifLike:"Beğendim",gifPass:"Bu sefer değil",gifMatch:"Eşleştik",gifHold:"İlmekte dur",gifRewind:"Geri sar",gifGroups:"GIF türleri",gifGroupNames:{all:"Hepsi",flirt:"Flört",mood:"Tepki",together:"Birlikte",moves:"Hareketler"}},
  en:{gifRose:"A rose for you",gifFlirt:"Flirt",gifCoy:"Playing coy",gifMiss:"Miss you",gifHot:"Is it hot in here",gifPeek:"Behind the curtain",gifDate:"Candlelight",gifDance:"Dance",gifBalloon:"Heart balloon",gifSelfie:"Selfie",gifTyping:"Typing",gifWaiting:"Waiting",gifComing:"On my way",gifCoffee:"Coffee",gifMorning:"Good morning",gifMusic:"Music",
    gifLike:"Liked",gifPass:"Not this time",gifMatch:"It’s a match",gifHold:"On hold",gifRewind:"Rewind",gifGroups:"GIF groups",gifGroupNames:{all:"All",flirt:"Flirt",mood:"Reactions",together:"Together",moves:"Moves"}}
};
for(const [language,copy] of Object.entries(gifNewNames)) Object.assign(window.ZippySocial[language],copy);
const gifLibrary=[
  ["hello","expression-wavehi","merhaba hey salut hola"],
  ["laugh","expression-laugh","lol funny komik gülmek"],
  ["hug","expression-huggy","comfort cuddle kucak destek"],
  ["love","expression-redheart","love crush aşk sevgi"],
  ["wink","gifWink","flirt flört"],
  ["yes","expression-thumbs","ok thumbs up evet tamam"],
  ["nope","expression-nope","no thanks istemiyorum"],
  ["thanks","expression-thanks","merci gracias sağ ol"],
  ["wow","expression-wow","surprise şaşkın sürpriz"],
  ["sad","expression-tear","cry ağlamak üzgün"],
  ["shy","expression-blush","blush shy utanmak"],
  ["thinking","expression-think","hmm şüphe merak"],
  ["cheers","expression-cheers","toast kadeh kutlama santé"],
  ["high-five","gifHighFive","teamwork kutlama çak"],
  ["applause","expression-clap","bravo well done"],
  ["sleepy","expression-sleepy","tired good night iyi geceler"],
  ["kiss","gifKiss","öpücük öpüyorum amour"],
  ["congrats","gifCongrats","bravo celebration kutlama"],
  ["no-way","gifNoWay","really cidden şüphe"],
  ["party","gifParty","dance dans kutlama"],
  ["smile","expression-smile","happy sevinç gülümseme"],
  ["rose","gifRose","gül çiçek flower date"],
  ["flirt","gifFlirt","flört cilve kaş flirty"],
  ["coy","gifCoy","naz trip küstüm playing hard to get"],
  ["miss-you","gifMiss","özledim miss you yağmur"],
  ["hot","gifHot","ateşli yandım heat fan"],
  ["peek","gifPeek","kapı perde gizli hidden curtain"],
  ["date","gifDate","buluşma yemek mum dinner candle"],
  ["dance","gifDance","dans müzik couple"],
  ["balloon","gifBalloon","kalp balon heart"],
  ["selfie","gifSelfie","foto kamera photo"],
  ["typing","gifTyping","yazıyor mesaj message"],
  ["waiting","gifWaiting","bekliyorum saat clock hadi"],
  ["coming","gifComing","geliyorum koş run on my way"],
  ["coffee","gifCoffee","kahve cup sabah"],
  ["morning","gifMorning","günaydın sun good morning"],
  ["music","gifMusic","müzik şarkı song headphones"],
  ["like","gifLike","beğeni yukarı çek pull up"],
  ["pass","gifPass","geç aşağı bye"],
  ["match","gifMatch","eşleşme together"],
  ["hold","gifHold","ilmek bekle keep bow"],
  ["rewind","gifRewind","geri al undo back"]
].map(([key,label,keywords])=>({
  group:gifGroupOf[key],key:"giphy-"+key,label,keywords,src:"assets/gifs/"+key+".webp",still:"assets/gifs/"+key+"-still.webp"
}));
demoMedia.gif.push(...gifLibrary);
updateLanguage();
