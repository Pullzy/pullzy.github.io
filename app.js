"use strict";

const el = id => document.getElementById(id);
const day = 86400000;
const saveKey = "zippy-social-v3";
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const inlineAssets = JSON.parse(el("zippy-assets").textContent);
const image = id => inlineAssets[id] || "assets/" + id + ".webp" + (id.startsWith("people/") ? "?v=86" : ""); // Aynı adla yenilenen kareler tarayıcı belleğinde kalmasın.
const homeCity = 311046;
const profiles = [
  {id:"derya",cityId:homeCity,name:"Derya",age:28,city:"İzmir",mutual:true,active:true,
    bio:["Şehri yürüyerek, insanları sohbet ederek tanırım.","I get to know cities on foot and people through conversation."],
    tags:[["Analog fotoğraf","Deniz kenarı"],["Film photography","By the sea"]]},
  {id:"atlas",cityId:homeCity,name:"Atlas",age:30,city:"İzmir",mutual:false,active:true,
    bio:["Hafta sonları iyi kahve ve uzun plaklar.","Weekends are for good coffee and long records."],
    tags:[["Plak","Kahve"],["Vinyl","Coffee"]]},
  {id:"ada",cityId:homeCity,name:"Ada",age:28,city:"İzmir",mutual:true,active:true,
    bio:["Bir kitabevinde saatlerce kaybolmayı severim.","I love getting lost in a bookshop for hours."],
    tags:[["Kitap","Canlı müzik"],["Books","Live music"]]},
  {id:"emir",cityId:homeCity,name:"Emir",age:31,city:"İzmir",mutual:false,active:true,
    bio:["Yağmurda yürümek, iyi bir yemek ve merak.","Rainy walks, good food, and curiosity."],
    tags:[["Tasarım","Yürüyüş"],["Design","Walking"]]},
  {id:"maia",cityId:2643743,name:"Maia",age:30,city:"London",mutual:true,active:true,
    bio:["Küçük konserler, gece otobüsleri ve beraberce ısmarlanan tatlılar.","Small gigs, night buses, and always ordering dessert to share."],
    tags:[["Caz","Sokak lezzetleri"],["Jazz","Street food"]]},
  {id:"samir",cityId:2988507,name:"Samir",age:31,city:"Paris",mutual:false,active:true,
    bio:["Pazar sabahları bitpazarında, akşamları mutfaktayım.","Sunday mornings at the flea market, evenings in the kitchen."],
    tags:[["Bitpazarı","Yemek yapmak"],["Flea markets","Cooking"]]},
  {id:"rina",cityId:1850147,name:"Rina",age:29,city:"Tokyo",mutual:true,active:true,
    bio:["İyi bir kitapçı bulursam yolumu değiştirmeye değer.","I’ll take a detour for a good bookshop."],
    tags:[["Tasarım","Kitapçılar"],["Design","Bookshops"]]},
  {id:"mateo",cityId:5128581,name:"Mateo",age:32,city:"New York",mutual:true,active:true,
    bio:["Yürüyüşe bir kahveyle başlar, en az üç mahalle sonra dönerim.","A walk starts with coffee and somehow ends three neighborhoods away."],
    tags:[["Fotoğraf","Canlı müzik"],["Photography","Live music"]]}
];

const strings = {
  tr:{
    incomingTitle:"Gelen kalpler",mutualTitle:"Karşılıklı kıvılcımlar",
    heartReceived:"Biri seni beğendi",heartReady:"Keşfe bir kalp düştü",heartReadyCopy:"Bu profil keşifte seni bekliyor.",
    heartTiming:seconds=>"Demo · Profil "+seconds+" sn sonra keşfe açılır.",heartEmpty:"Henüz yeni bir kalp yok.",
    returningHeart:"♥ Seni beğendi",delayedMatch:name=>name+" ile eşleştin!",
    home:"Başlangıç",deck:"Keşfet",travel:"Rota",inbox:"Kalpler",heading1:"Bazen bir",heading2:"kıvılcım yeter.",
    intro:"Fermuarı çek, eşleş, aynı masada karar kılın. İndirim çift olarak sizin.",start:"Keşfetmeye başla",how:"Nasıl çalışır?",
    stepOne:"Kıvılcım gönder",stepOneCopy:"Beğenmek için yukarı, geçmek için aşağı çek.",stepTwo:"Ateşi birlikte yak",stepTwoCopy:"İlgi karşılıklıysa meşale yanar.",
    stepThree:"Üç soruyla tanış",stepThreeCopy:"Sohbet ilk cevaplarla başlar.",deckLabel:"KEŞFET",deckTitleOne:"İlk hareket",deckTitleTwo:"sende.",
    deckDescription:"Fermuar karar verir: yukarı beğen, aşağı geç. Fotoğrafı yana kaydır, diğer karelerini gör.",
    gesture:"Yukarı beğen · Aşağı geç",pull:"↑ BEĞEN · ↓ GEÇ",pass:"Şimdilik geç",spark:"Işık yak",pullLabel:"Fermuar. Yukarı beğen, aşağı geç.",
    emptyTitle:"Şimdilik bu kadar.",emptyText:"Yeni profiller için başka bir rota seçebilirsin.",
    matchLabel:"KARŞILIKLI EŞLEŞME",matchTitle:"Ateş yandı.",beginQuestions:"Üç soruya geç",matchedWith:name=>name+" ile kıvılcım karşılıklı.",
    questionHelp:"İkiniz de aynı üç açık uçlu soruyu cevaplıyorsunuz.",answer:"Senin cevabın",answerHint:"Senin cevabın…",
    question:i=>"SORU "+i+" / 3",nextQuestion:"Sonraki soru",finishQuestions:"Cevapları bitir",chatLabel:"SOHBET AÇILDI",chatWith:name=>name+" ile sohbet",
    chatHelp:"Bu prototipte mesajlar bu cihazda kalır.",message:"Mesajın",messageHint:"Bir şey yaz…",send:"Gönder",yourAnswer:"Senin cevabın",
    inboxLabel:"KARŞILIKLI KIVILCIMLAR",noMatches:"Henüz eşleşmen yok.",backDeck:"Keşfe dön",finishInInbox:"Üç soruyu tamamla",openChat:"Sohbeti aç",
    footer:"ETKİLEŞİM PROTOTİPİ · KURGUSAL PROFİLLER",reset:"Demoyu sıfırla",soundOn:"Sesi aç",soundOff:"Sesi kapat",close:"Kapat",
    helpOne:"Beğenmek için sapı yukarı, geçmek için aşağı çek. Düğmeleri de kullanabilirsin.",
    helpTwo:"İlgi karşılıklıysa meşale yanar. Yedekte Tut seçeneği profili 24 saat sonra tekrar incelemene izin verir.",
    helpThree:"Sohbet edin, planı birlikte kesinleştirin. Masada iki telefondaki yarım QR birleşir; mekân okutur ve indirimi onaylar.",
    chooseLanguage:"Uygulama dili",changeCity:"Şehir değiştir",travelMode:"ÜCRETSİZ SEYAHAT MODU",
    travelHeading:"Bir şehir seç.",travelAccent:"Ufku değiştir.",
    travelLead:"Konum izni gerekmeden başka bir şehirdeki profilleri keşfet. Şehir değiştirmek her zaman ücretsiz.",
    travelCurrent:"Şu anda keşfettiğin yer",citySearch:"Şehir veya ülke ara",cityPlaceholder:"Ör. Tokyo, Londra, Brezilya",
    cityFeatured:"ÖNE ÇIKAN ŞEHİRLER",cityResults:"ARAMA SONUÇLARI",cityNoResults:"Bu adla eşleşen şehir bulunamadı.",
    cityAdd:"Bu şehri kullan",cityCustom:name=>name+" şehrini elle seçebilirsin.",citySource:"Şehir verileri",
    cityEmpty:name=>name+" için şu anda örnek profil yok.",cityDemo:"Örnek profil var",pickCity:"Başka şehir seç",
    sent:"Kıvılcım gönderildi.",passed:"Sıradaki profile geçildi.",pullMore:"Seçimini yapmak için fermuarı biraz daha çek."
  },
  en:{
    incomingTitle:"Incoming hearts",mutualTitle:"Mutual sparks",
    heartReceived:"Someone liked you",heartReady:"A heart is in Discover",heartReadyCopy:"Their profile is waiting in Discover.",
    heartTiming:seconds=>"Demo · Profile unlocks in "+seconds+"s.",heartEmpty:"No new hearts yet.",
    returningHeart:"♥ Liked you",delayedMatch:name=>"You matched with "+name+"!",
    home:"Home",deck:"Discover",travel:"Routes",inbox:"Hearts",heading1:"It starts",heading2:"with a spark.",
    intro:"Pull the zipper, match, agree on the same table. The discount is yours as a couple.",start:"Discover people",how:"How it works",
    stepOne:"Send a spark",stepOneCopy:"Pull up to like or down to pass.",stepTwo:"See if it’s mutual",stepTwoCopy:"Two sparks light the torch.",
    stepThree:"Break the ice",stepThreeCopy:"Get to know each other in three questions.",deckLabel:"DISCOVER",deckTitleOne:"Make the",deckTitleTwo:"first move.",
    deckDescription:"The zipper decides: up to like, down to pass. Swipe the photo sideways for more of their photos.",
    gesture:"Up to like · Down to pass",pull:"↑ LIKE · ↓ PASS",pass:"Pass for now",spark:"Light a spark",pullLabel:"Zipper. Up to like, down to pass.",
    emptyTitle:"That’s it for now.",emptyText:"Pick another route to see more profiles.",
    matchLabel:"THE SPARK IS MUTUAL",matchTitle:"It’s a match.",beginQuestions:"Break the ice",matchedWith:name=>"You and "+name+" felt the same spark.",
    questionHelp:"You both answer the same three open-ended questions.",answer:"Your answer",answerHint:"Your answer…",
    question:i=>"QUESTION "+i+" / 3",nextQuestion:"Next question",finishQuestions:"Finish my answers",chatLabel:"CHAT UNLOCKED",chatWith:name=>"Chat with "+name,
    chatHelp:"In this prototype, messages stay on this device.",message:"Your message",messageHint:"Write a message…",send:"Send",yourAnswer:"Your answer",
    inboxLabel:"MUTUAL SPARKS",noMatches:"No matches yet.",backDeck:"Back to Discover",finishInInbox:"Finish the three questions",openChat:"Open chat",
    footer:"INTERACTION PROTOTYPE · FICTIONAL PROFILES",reset:"Reset demo",soundOn:"Turn sound on",soundOff:"Turn sound off",close:"Close",
    helpOne:"Pull the tab up to like or down to pass. The buttons work too.",
    helpTwo:"When interest is mutual, the torch lights. Use Save for later to take another look at a profile in 24 hours.",
    helpThree:"Chat, then settle the plan together. At the table the half QR on each phone joins into one; the venue scans it and approves the offer.",
    chooseLanguage:"App language",changeCity:"Change city",travelMode:"FREE TRAVEL MODE",
    travelHeading:"Pick a city.",travelAccent:"See who’s there.",
    travelLead:"Discover people in another city without sharing your location. You can switch cities for free at any time.",
    travelCurrent:"You’re currently exploring",citySearch:"Search for a city or country",cityPlaceholder:"e.g. Tokyo, London, Brazil",
    cityFeatured:"FEATURED CITIES",cityResults:"SEARCH RESULTS",cityNoResults:"No cities matched your search.",
    cityAdd:"Use this city",cityCustom:name=>"You can add "+name+" as a destination.",citySource:"City data from",
    cityEmpty:name=>"There are no demo profiles in "+name+" yet.",cityDemo:"Demo profiles available",pickCity:"Choose another city",
    sent:"Spark sent.",passed:"Moved to the next profile.",pullMore:"Pull a little farther to make your choice."
  }
};

const questionBank = [
 ["Birlikte kaybolsaydık bizi nasıl bir yere götürürdün?","If we got lost together, where would you take us?"],
 ["Son zamanlarda seni beklenmedik şekilde mutlu eden neydi?","What made you unexpectedly happy recently?"],
 ["İlk buluşmayı bir film sahnesine çevirsek nerede başlardı?","If our first date were a film scene, where would it start?"],
 ["En sevdiğin şehri tek bir sesle anlat deseler hangi sesi seçerdin?","What sound would you use to describe your favourite city?"],
 ["Bir yemekle çocukluğuna dönebilsen neyi seçerdin?","What food takes you straight back to childhood?"],
 ["Birinin seni gerçekten dinlediğini nasıl anlarsın?","How do you know when someone is really listening?"],
 ["Bir akşamlığına yeni bir alışkanlık deneyecek olsak hangisini seçerdin?","What new habit would you try together for one evening?"],
 ["Hiç planı olmayan bir pazar günü senin için nasıl geçer?","What does a Sunday with no plans look like for you?"],
 ["Sana bir saatliğine kendi dünyamı gezdirsem nereden başlamamı isterdin?","If I could show you my world for an hour, where should we start?"],
 ["Seni tanıyan birinin ilk duyduğunda şaşıracağı küçük bir detay ne?","What small detail would surprise someone who just met you?"],
 ["Telefonları bir saatliğine bıraksak o saati nasıl geçirirdin?","How would you spend an hour together with our phones put away?"],
 ["Bir şehirde bu saatte hâlâ açık olması gereken yer sence neresi?","What place should still be open in any city at this hour?"],
 ["Zor bir günün sonunda yanında olan birinden en çok ne duymak istersin?","What would you most like to hear from someone after a hard day?"],
 ["Sevildiğini hissettiren küçük bir davranış nedir?","What small gesture makes you feel loved?"],
 ["Bir konuda anlaşamadığımızda nasıl konuşmak sana iyi gelir?","When we disagree, what helps you feel comfortable talking it through?"],
 ["Yoğun bir haftada birbirimize nasıl zaman ayıralım?","How could we make time for each other in a busy week?"],
 ["Birlikte geçirdiğimiz sıradan bir akşamın nasıl olmasını isterdin?","What would an ordinary evening together look like to you?"],
 ["Kendine zaman ayırmak istediğinde bunu nasıl paylaşmayı tercih edersin?","How do you like to let someone know when you need time to yourself?"]
];

const minimumProfileAge=18;
const maximumProfileAge=99;
function isSupportedAdultAge(age){
  return Number.isInteger(age) && age>=minimumProfileAge && age<=maximumProfileAge;
}
const supportedLanguages = ["tr","en","de","fr","es"];
function preferredLanguage(){
  return (navigator.languages?.length ? navigator.languages : [navigator.language])
    .map(locale=>locale?.toLowerCase().split("-")[0])
    .find(locale=>supportedLanguages.includes(locale)) || "en";
}
const blank = () => ({atelier:{}, guests:{}, rememberProfile:false, entryDemoChecked:false, chatEffects:true, revealedLikes:{}, support:{appointments:[],consent:{}}, blocked:{}, unmatched:{}, presenceMode:"hidden", lastPass:null,secondLook:{},passed:{}, held:{}, heldCities:{}, profileNotes:{}, discoverFilters:null, likes:{}, incoming:{}, matches:{}, locale:preferredLanguage(), localeMode:"auto", sound:true, haptics:true, city:{id:homeCity}, me:null, signal:null, lastNudge:null});
const featuredCities = [homeCity,2643743,2988507,1850147,5128581,292223,1880252,2147714,3448439];
const cityDirectory = window.ZippyCities;
const citiesById = new Map(cityDirectory.map(entry=>[entry[0],entry]));
const bundledCityIds=new Set(citiesById.keys());
const normalize = value => value.toLocaleLowerCase("tr").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/ı/g,"i").trim();
const atlasCityLists = Object.fromEntries(Object.entries(window.ZippyTravelCities).map(([country,ids])=>
  [country,ids.map(id=>citiesById.get(id)).filter(Boolean)]));
const atlasCityRows = Object.values(atlasCityLists).flat();
const atlasCityIds = new Set(atlasCityRows.map(row=>row[0]));
let atlasInventoryRequest;
let atlasIndexedCount=0;
// Cities by place on the globe, each cell with its largest first.
const atlasCityBins=new Map();
function indexAtlasCities(){
  for(;atlasIndexedCount<cityDirectory.length;atlasIndexedCount++){
    const city=cityDirectory[atlasIndexedCount];
    if(city[4]===null || cityLevelId(city[0])!==city[0]) continue;
    const lat=Math.floor(city[4]/3)*3;
    const lon=Math.floor(city[5]/3)*3;
    const key=lat+":"+lon;
    let bin=atlasCityBins.get(key);
    if(!bin){
      bin={lat:lat+1.5,lon:lon+1.5,cities:[]};
      atlasCityBins.set(key,bin);
    }
    bin.cities.push({city,rank:atlasIndexedCount});
  }
}
function loadAtlasInventory(){
  atlasInventoryRequest ??= fetch("atlas-cities.json?v=63")
    .then(response=>{
      if(!response.ok) throw new Error("Atlas city inventory unavailable");
      return response.json();
    })
    .then(rows=>{
      for(const city of rows){
        if(citiesById.has(city[0])) continue;
        citiesById.set(city[0],city);
        cityDirectory.push(city);
      }
      indexAtlasCities();
      if(activeScreen==="travel") renderTravel();
    })
    .catch(()=>{atlasInventoryRequest=undefined;});
}

function cityLevelId(id){return window.ZippyDistrictCities[id] ?? id;}
const famousCities = [];
const localizedNames = {
  745044:{tr:"İstanbul"},
  2643743:{tr:"Londra",en:"London"},
  5128581:{tr:"New York",en:"New York City"},
  703448:{tr:"Kiev",en:"Kyiv"}
};
{
  // One walk over the directory finds both the Turkish names and the cities the globe shows first.
  const known=new Map(window.PullzyTravelCore.famous.map((city,index)=>[city,index]));
  const spoken=new Map(Object.entries(window.PullzyTravelCore.turkish).map(([name,city])=>[city,name]));
  for(const [id,name,country] of cityDirectory){
    const key=name+":"+country,own=spoken.get(key);
    if(known.has(key)){
      famousCities[known.get(key)]=citiesById.get(id);
      known.delete(key);
    }
    if(!own) continue;
    spoken.delete(key);
    (localizedNames[id] ||= {}).tr ??= own;
  }
}
const countryDisplay = Object.fromEntries(supportedLanguages.map(locale=>[locale,new Intl.DisplayNames([locale],{type:"region"})]));
const countryCandidates = [...new Set(cityDirectory.map(entry=>entry[2]))].map(code=>[code,
  normalize(countryDisplay.tr.of(code)),normalize(countryDisplay.en.of(code))]);
let placeIndex,placesIndexed=0;
function placeFinder(){
  placeIndex ||= window.PullzyTravelCore.index({parent:cityLevelId,labels:row=>Object.values(localizedNames[row[0]] || {})});
  if(placesIndexed<cityDirectory.length){
    placeIndex.add(cityDirectory.slice(placesIndexed));
    placesIndexed=cityDirectory.length;
  }
  return placeIndex;
}
const profilePhotoMin=1;
const profilePhotoMax=5;
function profilePhotos(profile){
  const existing=Array.isArray(profile?.photos) ? profile.photos : [profile?.matchPhoto];
  return [...new Set(existing.filter(src=>typeof src==="string" && /^data:image\/jpeg;base64,[A-Za-z0-9+/]/.test(src)))].slice(0,profilePhotoMax);
}
function isCompleteProfile(profile){
  return typeof profile?.name==="string" && Boolean(profile.name.trim()) &&
    isSupportedAdultAge(profile.age) && profilePhotos(profile).length>=profilePhotoMin;
}
function hasCompleteProfile(){return isCompleteProfile(state.me);}
function devicePreferences(source){
  const {locale,localeMode,sound,haptics,chatEffects,alertInApp,alertDevice}=source;
  return {locale,localeMode,sound,haptics,chatEffects,alertInApp,alertDevice};
}
function readState() {
  try {
    const saved = JSON.parse(localStorage.getItem(saveKey) || "{}") || {};
    const remembered = saved.rememberProfile===true && isCompleteProfile(saved.me);
    const settings = {...blank(),...(remembered ? saved : devicePreferences(saved))};
    settings.sound ??= true;
    settings.haptics ??= true;
    settings.chatEffects ??= true;
    if(saved.localeMode==="auto" || !supportedLanguages.includes(saved.locale)){
      settings.locale=preferredLanguage();
      settings.localeMode="auto";
    }else if(!saved.localeMode) settings.localeMode="manual";
    if(!remembered && (saved.me || saved.rememberProfile || saved.entryDemoChecked)){
      // Older builds saved a demo profile without an explicit device-storage choice.
      try { localStorage.setItem(saveKey,JSON.stringify(devicePreferences(settings))); } catch {}
    }
    return settings;
  }
  catch { return blank(); }
}
// The demo starts over with everyone on each new visit. A page opened from a table code carries on where it was.
const visit=(()=>{
  const mark="pullzy-visit",leave=()=>{try{localStorage.setItem(mark,String(Date.now()));}catch{}};
  let open=false,left=0;
  try{open=sessionStorage.getItem(mark)==="1";left=Number(localStorage.getItem(mark)) || 0;sessionStorage.setItem(mark,"1");}catch{}
  addEventListener("pagehide",leave);
  document.addEventListener("visibilitychange",()=>{if(document.hidden) leave();});
  return {fresh:!/^#[a-z]/.test(location.hash) && window.PullzyVisitCore.fresh({open,left,now:Date.now()}),forget(){try{localStorage.removeItem(mark);}catch{}}};
})();
let state = readState();
if(visit.fresh && state.me){state=window.PullzyVisitCore.restart(state);persist();}
for(const city of Object.values(state.savedAtlasCities || {})){
  if(!citiesById.has(city[0])){
    citiesById.set(city[0],city);
    cityDirectory.push(city);
  }
}
function persist() {
  const saved = state.rememberProfile && hasCompleteProfile() ? state : devicePreferences(state);
  try {
    localStorage.setItem(saveKey,JSON.stringify(saved));
    return true;
  } catch { return false; }
}
const t = key => window.ZippySocial[state.locale]?.[key] ?? strings[state.locale]?.[key] ?? window.ZippySocial.en[key] ?? strings.en[key];
const langIndex = () => Number(state.locale !== "tr");
const screens = [...document.querySelectorAll("main>section")];
const profileElement = el("profile");
const zipWrap = el("zipper-wrap");
const handle = el("zipper-hit");
const zipper = new window.ZippyZipper(el("zipper-canvas"));
const fire = new window.ZippyFire(el("match-fire"),{x:.5,y:.69,size:.61});
let activeScreen = "home";
let currentId = null;
let sessionMatch = null;
let progressing = false;
let changeVersion = 0;
let zipProgress = 0;
let zipMode = "idle";
let zipperFrame = 0;
let input = null;
let statusTimer = 0;
let audio;
let cityTimer;

function updateLanguage() {
  document.documentElement.lang = state.locale;
  const nav = document.querySelector("nav");
  nav.setAttribute("aria-label",t("home"));
  for(const node of document.querySelectorAll("[data-text]")) node.textContent = t(node.dataset.text);
  const locale = el("locale");
  locale.textContent = t("chooseLanguage")+" · "+state.locale.toUpperCase();
  for(const node of document.querySelectorAll("[data-aria]")) node.setAttribute("aria-label",t(node.dataset.aria));
  el("city-search").placeholder = t("cityPlaceholder");
  for(const option of document.querySelectorAll("[data-language]")) option.setAttribute("aria-pressed",String(option.dataset.language === (state.localeMode==="auto" ? "auto" : state.locale)));
  document.querySelector(".wordmark").setAttribute("aria-label",t("toOpening"));
  handle.setAttribute("aria-label",t("pullLabel"));
  el("answer").placeholder = t("answerHint");
  el("message").placeholder = t("messageHint");
  const sound = el("sound");
  sound.setAttribute("aria-pressed",String(state.sound));
  sound.setAttribute("aria-label",t(state.sound ? "effectsOn" : "effectsOff"));
  sound.title = sound.getAttribute("aria-label");
  el("sound-setting").textContent = t(state.sound ? "effectsOn" : "effectsOff");
  window.PullzyPull?.paintToggle();
}
function show(name,focus=true) {
  // Nothing opens without a profile, and a profile always has an adult's age.
  if(name==="setup" ? !draft : !["entry","intro","quick"].includes(name) && !hasCompleteProfile()){
    window.PullzyQuick.open();
    return;
  }
  if(name==="questions" && !canChatWith(sessionMatch)){
    show("chat",focus);
    return;
  }
  if(name === "deck" && activeScreen === "deck"){
    if(!progressing) renderDeck();
    return;
  }
  changeVersion++;
  if(activeScreen==="chat" && name!=="chat"){window.ZippyKeepsake?.leave(); window.ZippySpark?.clearReply();}
  if(activeScreen==="support" && name!=="support") window.ZippySupport?.leave();
  if(activeScreen==="travel" && name!=="travel") window.ZippyTravel?.cancelFlight();
  if(activeScreen === "cinema" && name !== "cinema") {
    fire.stop();
    el("cinema").classList.remove("is-burning");
  }
  if(activeScreen==="setup" && name!=="setup") clearSetupDraft();
  const freshChat = name === "chat" && activeScreen !== "chat";
  const freshDeck = name === "deck" && activeScreen !== "deck";
  activeScreen = name;
  el("premium-seal").hidden=name!=="home" && name!=="deck";
  window.ZippyEdition?.screen(name);
  document.body.classList.toggle("home-open",name==="home");
  document.body.classList.toggle("chat-open",name==="chat");
  document.body.classList.toggle("onboarding-setup",name==="setup" && !state.me);
  document.body.classList.toggle("entry-open",["entry","intro","quick","ready"].includes(name));
  for(const section of screens) section.hidden = section.id !== name;
  for(const button of document.querySelectorAll("nav button")){
    if((["chat","conversations","cinema","questions"].includes(name) ? "inbox" : name) === button.dataset.nav) button.setAttribute("aria-current","page");
    else button.removeAttribute("aria-current");
  }
  if(freshDeck){
    progressing = false;
    window.PullzyRack?.enter();
    resetZipper();
    renderDeck();
  }
  if(name === "travel"){renderTravel();loadAtlasInventory();}
  if(name === "inbox") renderInbox();
  if(name === "conversations") renderConversationList();
  if(name === "profile-page") window.ZippySupport?.profile();
  if(name === "support") window.ZippySupport?.show();
  if(name === "reserve") renderReserve();
  if(name === "tables") window.PullzyTables.render();
  if(name === "questions") renderQuestion();
  if(name === "chat"){
    if(freshChat) el("chat-details").close();
    if(canChatWith(sessionMatch)) queueBotHello(sessionMatch);
    renderChat();
  }
  if(name === "cinema") renderMatch();
  if(name === "entry") paintEntry(0);
  if(name === "travel") window.ZippyTravel?.redraw();
  window.PullzyFit?.enter(name);
  if(focus) el(name).querySelector("h1")?.focus({preventScroll:true});
}

function getProfile(id) { return findDemoPerson(id); }
// The people dealt most recently, so the next ones look and sound different.
let lastSeen = [];
function renderDeck() {
  const now = Date.now();
  const localProfiles = demoPeople(state.city);
  const audience = localProfiles.filter(profile=>audienceIncludes(state.me.audience,profile.identity) || profile.id === reserveReviewId);
  const visible = audience.filter(profile=>profile.id===reserveReviewId || meetsDiscoverFilters(profile,state.discoverFilters));
  // Someone who already likes you comes up after a few decisions, never as the very first card.
  const patient = (state.votes || 0)>=2;
  const ranked = visible.filter(profile=>canShowProfile(profile.id,now))
    .map(profile=>({profile,fit:matchCompatibility(profile),incoming:isIncomingReady(profile.id,now) && (patient || Boolean(state.revealedLikes[profile.id])) ? 1 : isIncomingReady(profile.id,now) ? -1 : 0}))
    .sort((a,b)=>b.incoming-a.incoming ||
      Number(Boolean(state.held[b.profile.id]))-Number(Boolean(state.held[a.profile.id])) || b.fit-a.fit)
    .map(({profile})=>profile);
  const waiting = ranked.filter(profile=>patient && isIncomingReady(profile.id,now) || state.held[profile.id]).length;
  const available = window.PullzyCastCore.spread(ranked,lastSeen,waiting);
  seedIncomingLike(available,now);
  renderDeckTools();
  el("selected-city").textContent = selectedCityLabel();
  renderDiscoveryFilterCount();
  const profile = available.find(entry=>entry.id === currentId) || available[0];
  currentId = profile?.id || null;
  profileElement.hidden = !profile;
  el("profile-actions").hidden = !profile;
  el("profile-notes").hidden = !profile;
  el("deck-empty").hidden = Boolean(profile);
  renderAtelierTools();
  if(!profile){
    window.PullzyMore.paint({visible,filtered:countDiscoveryFilters() ? audience.filter(person=>!meetsDiscoverFilters(person,state.discoverFilters) && canShowProfile(person.id,now)) : []});
    return;
  }
  window.PullzyRack?.deal(profile,available);
  if(lastSeen.at(-1)?.id!==profile.id) lastSeen = [...lastSeen,profile].slice(-30);
  paintDeckProfile(profile);
  window.PullzyFirst?.paint();
  redrawZipper();
}
function paintDeckProfile(profile){
  el("profile-return").hidden = !isIncomingReady(profile.id) || !state.revealedLikes[profile.id];
  const origin=document.createElement("span");
  origin.className="card-origin";origin.textContent=window.PullzyVoices.from(profile);
  el("profile-location").replaceChildren(profile.city,origin);
  renderPresence(el("profile-presence"),profile);
  el("bot-invite").textContent = localChoice("signals",botSignal(profile));
  renderProfileNoteButtons(profile.id);
  el("profile-name").textContent = profile.name+", "+profile.age;
  window.PullzyRuby?.mark("deck-ruby",profile);
  window.PullzyHello?.deal(profile);
  const words = window.PullzyVoices.bio(profile);
  el("profile-bio").textContent = words.text;
  el("profile-bio").lang = words.tongue;
  el("profile-tags").replaceChildren(...profile.tags[langIndex()].map(tag=>{
    const span = document.createElement("span");
    span.textContent = tag;
    return span;
  }));
  renderCommonGroundChip(profile);
}
function localizedCity(entry){
  const city=citiesById.get(cityLevelId(entry[0])) || entry;
  return localizedNames[city[0]]?.[state.locale] || city[1];
}
function selectedCityLabel(){
  const entry = citiesById.get(state.city.id);
  return entry ? localizedCity(entry) : state.city.name || localizedCity(citiesById.get(homeCity));
}
// Both tabs of the travel screen look for places here. A country already chosen never hides the rest of the world.
function placeMatches(raw,limit=40){
  const home=window.ZippyTravel?.scope || null;
  const query=window.PullzyTravelCore.fold(raw);
  if(!query) return {countries:[],lead:false,cities:home ? atlasCityLists[home] || [] : featuredCities.filter(id=>atlasCityIds.has(id)).map(id=>citiesById.get(id)).slice(0,10)};
  const countries=window.PullzyTravelCore.countries(countryCandidates.map(row=>row.concat(countryDisplay[state.locale].of(row[0]))),query,2);
  const named=countries.find(code=>countryCandidates.find(row=>row[0]===code).slice(1).concat(countryDisplay[state.locale].of(code)).some(name=>window.PullzyTravelCore.fold(name)===query));
  const cities=[...(named && atlasCityLists[named] || []),...placeFinder().find(query,{limit,home}).map(id=>citiesById.get(id)).filter(Boolean)];
  // A few letters mean a city more often than a country; a longer word or the full name brings the country to the top.
  return {countries,lead:Boolean(named) || query.length>3,cities:[...new Set(cities)].slice(0,limit)};
}
function chooseCity(destination){
  state.lastPass = null;
  state.city = destination;
  if(!bundledCityIds.has(destination.id) && citiesById.has(destination.id)){
    (state.savedAtlasCities ||= {})[destination.id]=citiesById.get(destination.id);
  }
  reserveReviewId = null;
  persist();
  currentId = null;
  el("city-search").value = "";
  window.ZippyTravel?.arrive();
  show("deck");
}
function placeOrder({countries,cities,lead},country,city){
  const places = cities.map(city);
  places.splice(lead ? 0 : 3,0,...countries.map(country));
  return places;
}
function placeButton(name,note,choose){
  const item = document.createElement("li");
  const button = document.createElement("button");
  button.type = "button";
  button.className = "city-result";
  const text = document.createElement("span");
  const city = document.createElement("strong");
  city.textContent = name;
  const small = document.createElement("small");
  small.textContent = note;
  text.append(city,small);
  button.append(text);
  button.addEventListener("click",choose);
  item.append(button);
  return item;
}
function renderTravel(){
  const raw = el("city-search").value.trim();
  const scope = window.ZippyTravel?.scope;
  const found = placeMatches(raw);
  const {countries,cities:rows} = found;
  el("city-heading").textContent = raw ? t("cityResults") : scope ? countryDisplay[state.locale].of(scope)+" · "+t("countryTopCities") : t("cityFeatured");
  el("city-scope-clear").hidden = !scope || Boolean(raw);
  const list = el("city-results");
  list.replaceChildren(...placeOrder(found,code=>{
    const item = placeButton(countryDisplay[state.locale].of(code),t("placeCountry"),()=>window.ZippyTravel.pickCountry(code));
    item.firstChild.classList.add("is-country");
    return item;
  },entry=>{
    const item = placeButton(localizedCity(entry),countryDisplay[state.locale].of(entry[2]),()=>window.ZippyTravel.pick(entry));
    const button = item.firstChild;
    button.dataset.city = entry[0];
    if(profiles.some(profile=>profile.cityId === entry[0])){
      const demo = document.createElement("span");
      demo.className = "city-demo";
      demo.textContent = t("cityDemo");
      button.append(demo);
    }
    return item;
  }));
  window.ZippyTravel?.markers(rows);
  el("city-results-empty").hidden=Boolean(rows.length || countries.length);
}
el("city-search").addEventListener("input",()=>{
  clearTimeout(cityTimer);
  cityTimer=setTimeout(renderTravel,85);
});
el("city-search").addEventListener("keydown",event=>{
  if(event.key!=="Enter") return;
  event.preventDefault();
  clearTimeout(cityTimer);
  renderTravel();
  el("city-results").querySelector("button")?.click();
});
el("city-scope-clear").addEventListener("click",()=>window.ZippyTravel.pickCountry(null));

function renderStatus(key) {
  clearTimeout(statusTimer);
  el("deck-status").textContent = t(key);
  statusTimer = setTimeout(()=>{el("deck-status").textContent = "";},2500);
}
function drawZipper(now) {
  if(activeScreen !== "deck" || profileElement.hidden) return;
  zipper.draw(zipProgress,zipMode,now/1000,{reducedMotion:motion.matches,centered:true,scale:.86});
}
function redrawZipper() {
  if(zipperFrame) return;
  zipperFrame = requestAnimationFrame(now=>{
    zipperFrame = 0;
    drawZipper(now);
  });
}
function resetZipper() {
  window.PullzyPull?.stop();
  zipMode = "idle";
  zipProgress = 0;
  setZipEnergy(0);
  input = null;
  profileElement.classList.remove("is-leaving","is-passing","is-repairing","show-pull-hearts");
  zipWrap.classList.remove("is-moving","is-sealed","pull-like","pull-pass");
  window.ZippyEdition?.project(0);
  window.PullzyRack?.turn(0);
  redrawZipper();
}
function unlockAudio() {
  if(!state.sound) return;
  try {
    const Context = window.AudioContext || window.webkitAudioContext;
    if(!Context) return;
    audio ||= new Context();
    prepareSoftZip();
    if(audio.state === "suspended") audio.resume().catch(()=>{});
  } catch {}
}
function chooseQuestions(){
  const pool = [12,13,14,15,16,17];
  const choice = [];
  while(choice.length < 3){
    const index = Math.floor(Math.random()*pool.length);
    choice.push(pool.splice(index,1)[0]);
  }
  return choice;
}
function finishDecision(profile,liked,status,matched=false){
  const version = changeVersion;
  if(matched){
    sessionMatch = profile.id;
    showMatch();
    return;
  }
  profileElement.classList.add(liked ? "is-leaving" : "is-passing");
  window.PullzyMoves?.play(status==="holdSent" ? "hold" : liked ? "like" : "pass",profile.name);
  const swing = window.PullzyRack?.commit(liked) ?? 0;
  renderStatus(status || (liked ? "sent" : "passed"));
  setTimeout(()=>{
    if(version !== changeVersion) return;
    currentId = window.PullzyRack?.next() || null;
    progressing = false;
    resetZipper();
    renderDeck();
    if(profileElement.hidden) el("deck-empty").querySelector("button").focus({preventScroll:true});
  },swing);
}
function decide(liked,enhanced=false,score=null){
  const profile = getProfile(currentId);
  // A card that is still swinging forward cannot be voted on.
  if(activeScreen !== "deck" || progressing || !profile || window.PullzyRack?.busy()) return;
  progressing = true;
  window.PullzyPull.stop();
  window.PullzyPull.decided(liked);
  window.PullzyFirst?.pulled();
  if(score!=null) window.ZippyEdition?.record(profile,score);
  reserveReviewId = null;
  clearMissedSpark();
  state.votes = (state.votes || 0)+1;
  if(!liked){
    const missed = isIncomingReady(profile.id);
    recordPass(profile);
    delete state.held[profile.id];
    delete state.heldCities[profile.id];
    state.passed[profile.id] = true;
    renderAtelierTools();
    delete state.incoming[profile.id];
    persist();
    renderHeartBadge();
    playDecisionBurst(false);
    zipWrap.classList.add("pull-pass");
    finishDecision(profile,false);
    if(missed) showMissedSpark(profile.id);
    return;
  }
  state.lastPass = null;
  if(enhanced) spendAtelier("flare");
  const matched = likeProfile(profile,enhanced);
  zipWrap.classList.add("is-moving","pull-like");
  playDecisionBurst(true,enhanced);
  finishDecision(profile,true,undefined,matched);
}

function likeProfile(profile,enhanced=false){
  const id = profile.id;
  const reserveReady = state.held[id] && state.held[id]<=Date.now();
  const matched = isIncomingReady(id) || Boolean(reserveReady && profile.mutual);
  // Set aside first, liked later: it colours their first message if you match.
  if(state.held[id]) (state.secondLook ||= {})[id] = true;
  delete state.held[id];
  delete state.heldCities[id];
  state.likes[id] = enhanced ? {seal:true,sentAt:Date.now()} : true;
  if(!matched && profile.mutual) scheduleIncomingLike(profile,Date.now(),enhanced);
  if(matched){
    state.votes = 0;
    state.matches[id] ||= newMatch(profile);
    window.PullzyTalk.greetLater(id);
    delete state.incoming[id];
  }
  persist();
  renderHeartBadge();
  return matched;
}

// The fire catches when the zipper has joined both sides, or at once if the scene is skipped.
function showMatch(){
  show("cinema");
  window.PullzyMatch.play(()=>{
    el("cinema").classList.add("is-burning");
    fire.start({reduced:motion.matches});
    launchMatchFlares();
  });
}
function renderMatch(){
  const profile = getProfile(sessionMatch);
  if(profile){
    el("match-message").textContent = t("matchedWith")(profile.name);
    window.PullzyMatch.render(profile);
  }
  const unlocked=canChatWith(sessionMatch);
  el("match-table").hidden=!unlocked || isOverseasProfile(sessionMatch);
  el("begin-questions").hidden=!unlocked || state.matches[sessionMatch]?.answers.length>=3;
  el("match-chat").textContent=t(unlocked ? "openChat" : "chatLockedAction");
}
function renderQuestion(){
  const match = state.matches[sessionMatch];
  if(!match || match.answers.length >= 3) return;
  const count = match.answers.length;
  el("question-title").textContent = questionBank[match.questions[count]][langIndex()];
  el("question-counter").textContent = t("question")(count+1);
  el("question-next").textContent = t(count === 2 ? "finishQuestions" : "nextQuestion");
  el("question-progress").replaceChildren(...[0,1,2].map(index=>{
    const step = document.createElement("span");
    step.classList.toggle("on",index <= count);
    return step;
  }));
}
function openMatch(id,showIntro=true){
  const match = state.matches[id];
  if(!match || state.blocked[id] || state.unmatched[id]) return;
  sessionMatch = id;
  el("answer").value = "";
  if(showIntro && !match.chatOpened && match.answers.length<3){
    showMatch();
    return;
  }
  match.chatOpened = true;
  renderHeartBadge();
  match.lastChatActivity ||= Date.now();
  persist();
  show("chat");
}
function openOptionalQuestions(){
  const match=state.matches[sessionMatch];
  if(!canChatWith(sessionMatch) || match.answers.length>=3) return;
  if(!match.roundInvited){
    match.roundInvited=true;
    const now=Date.now();
    match.messages.push({side:"me",reply:[releaseCopy.tr.roundInvite,releaseCopy.en.roundInvite],sentAt:now});
    enqueueBotReply(match,{due:now+1250,entry:{side:"bot",reply:[releaseCopy.tr.roundAccept,releaseCopy.en.roundAccept]}});
    persist();
    setTimeout(processSocialTimers,1300);
  }
  show("questions");
}
function renderInbox(){
  renderIncomingLikes();
  const list = el("inbox-list");
  list.replaceChildren();
  const entries = Object.entries(state.matches)
    .filter(([id])=>!state.blocked[id] && !state.unmatched[id])
    .sort((a,b)=>b[1].createdAt-a[1].createdAt);
  if(!entries.length){
    const paragraph = document.createElement("p");
    paragraph.textContent = t("noMatches");
    list.append(paragraph);
    return;
  }
  for(const [id,match] of entries){
    const person = getProfile(id);
    if(!person) continue;
    const row = document.createElement("article");
    row.className = "match-entry";
    const button = document.createElement("button");
    button.className = "secondary match-row";
    button.type = "button";
    const portrait = new Image();
    portrait.src = image(person.portrait || id);
    portrait.alt = "";
    const info = document.createElement("span");
    const name = document.createElement("strong");
    name.textContent = person.name;
    const detail = document.createElement("time");
    const date = new Date(match.createdAt);
    detail.dateTime = date.toISOString();
    detail.textContent = new Intl.DateTimeFormat(state.locale,{dateStyle:"medium",timeStyle:"short"}).format(date);
    info.append(name,detail);
    if(!canChatWith(id)){
      const hint=document.createElement("small");
      hint.textContent=t("chatLockedAction");
      info.append(hint);
    }
    if(canChatWith(id) && match.unread){
      const count = document.createElement("small");
      count.textContent = t("unreadCount")(match.unread);
      info.append(count);
    }
    button.append(portrait,info);
    button.addEventListener("click",()=>openMatch(id));
    const actions = document.createElement("div");
    renderConnectionActions(actions,id);
    row.append(button,actions);
    list.append(row);
  }
}
const awaited=match=>(match.replies ?? []).filter(({due,ifQuiet,react,entry})=>
  !ifQuiet && !react && due>Date.now() && (entry.reply || entry.text || entry.prompt || entry.media || entry.photo));
// "Typing" shows only while they type. Before that they have not picked up the phone yet.
function showTyping(){
  const match=state.matches[sessionMatch],typing=el("chat-typing");
  if(!match) return;
  const next=canChatWith(sessionMatch) && awaited(match).find(({typingFrom})=>!(typingFrom>Date.now()))?.entry;
  if(next) typing.querySelector("em").textContent=t(next.photo ? next.photo.veil ? "photoChoosing" : "photoSnapping" : "chatTyping");
  typing.hidden=!next;
}
function renderChat(){
  const person = getProfile(sessionMatch);
  const match = state.matches[sessionMatch];
  if(!person || !match || state.blocked[sessionMatch]) return;
  renderConnectionActions(el("chat-connection-actions"),sessionMatch);
  renderSplashControl(match);
  el("chat-questions").hidden = match.answers.length>=3;
  el("chat-name").textContent = person.name;
  window.PullzyRuby?.mark("chat-ruby",person);
  const near=canChatWith(sessionMatch),unlocked=window.PullzyFace.mayTalk(sessionMatch);
  el("chat-locked").hidden=near;
  el("chat-face").hidden=!near || unlocked;
  if(near && !unlocked) window.PullzyFace.lock(person,match);
  el("chat-compose").hidden=!unlocked;
  el("chat-interaction-options").hidden=!unlocked;
  const log=el("chat-log");
  log.hidden=!unlocked;
  log.replaceChildren();
  el("chat-typing").hidden=true;
  if(!unlocked){
    window.PullzyPlan?.strip();
    el("chat-avatar").src=image(person.portrait || person.id);
    window.ZippySpark?.clearReply();
    el("message").value="";
    return;
  }
  const pending=awaited(match).length>0;
  showTyping();
  el("chat-avatar").src = image(person.portrait || person.id);
  if(match.answers.length===3) renderCoupleAnswers(log,match,person);
  for(const message of match.messages) renderConversationMessage(log,message,person);
  if(!log.children.length){
    const empty = document.createElement("p");
    empty.className = "chat-empty";
    empty.textContent = t("chatEmpty");
    log.append(empty);
  }
  renderChatTools(match);
  renderSharedProfileNote(match);
  window.PullzyTalk.dress(log,match,person,pending);
  log.scrollTop = log.scrollHeight;
}
function appendLine(log,body,title){
  const paragraph = document.createElement("p");
  paragraph.className = "chat-line";
  if(title){
    const heading = document.createElement("strong");
    heading.textContent = title;
    paragraph.append(heading);
  }
  paragraph.append(document.createTextNode(body));
  log.append(paragraph);
}

handle.addEventListener("pointerdown",event=>{
  if(progressing || window.PullzyRack?.busy() || !event.isPrimary || event.button !== 0) return;
  unlockAudio();
  const distance = Math.max(90,zipWrap.clientHeight*.46);
  input = {id:event.pointerId,start:event.clientY+window.PullzyPull.begin()*distance,distance};
  handle.setPointerCapture(event.pointerId);
  zipMode = "drag";
  zipWrap.classList.add("is-moving");
});
handle.addEventListener("pointermove",event=>{
  if(input?.id !== event.pointerId) return;
  window.PullzyPull.move((input.start-event.clientY)/input.distance);
});
function endPull(event,committed){
  if(input?.id !== event.pointerId) return;
  window.PullzyPull.end();
  const hadMotion = Math.abs(zipProgress) > .04;
  const score = window.ZippyEdition?.score(zipProgress);
  const reached = score != null || Math.abs(zipProgress) >= .5;
  input = null;
  if(committed && reached){
    decide(zipProgress > 0,false,score);
    return;
  }
  if(hadMotion && committed) renderStatus("pullMore");
  window.PullzyPull.recoil();
}
handle.addEventListener("pointerup",event=>endPull(event,true));
handle.addEventListener("pointercancel",event=>endPull(event,false));
handle.addEventListener("lostpointercapture",event=>endPull(event,false));
handle.addEventListener("click",event=>{if(event.detail === 0) decide(true);});
handle.addEventListener("keydown",event=>{
  if(!["ArrowUp","ArrowDown"].includes(event.key)) return;
  event.preventDefault();
  decide(event.key==="ArrowUp");
});
el("spark").addEventListener("click",()=>decide(true));
el("pass").addEventListener("click",()=>decide(false));
document.querySelectorAll("[data-nav]").forEach(button=>button.addEventListener("click",()=>{
  if(button.dataset.nav==="discovery-filter-menu"){openDiscoverFilters();return;}
  if(button.id==="open-reserve" && canRepairLastPass() && restoreLastPass()) return;
  show(button.dataset.nav);
}));
el("match-table").addEventListener("click",()=>{const id=sessionMatch;openMatch(id,false);window.PullzyFace.checked() ? window.PullzyPlan.open(id) : window.PullzyFace.open(()=>window.PullzyPlan.open(id));});
el("begin-questions").addEventListener("click",openOptionalQuestions);
el("chat-questions").addEventListener("click",openOptionalQuestions);
el("match-chat").addEventListener("click",()=>openMatch(sessionMatch,false));
el("question-chat").addEventListener("click",()=>openMatch(sessionMatch,false));
el("question-form").addEventListener("submit",event=>{
  event.preventDefault();
  const answer = el("answer");
  const match = state.matches[sessionMatch];
  if(!canChatWith(sessionMatch) || !answer.value.trim() || match.answers.length>=3) return;
  match.answers.push(answer.value.trim());
  answer.value = "";
  persist();
  if(match.answers.length===3) openMatch(sessionMatch,false);
  else show("questions");
});
el("chat-form").addEventListener("submit",event=>{
  event.preventDefault();
  const message = el("message");
  if(!canChatWith(sessionMatch) || !message.value.trim()) return;
  sendChatMessage(sessionMatch,{text:message.value.trim(),...takeChatReply()});
  message.value = "";
});
el("how").addEventListener("click",()=>el("help").showModal());
el("help-start").addEventListener("click",()=>{
  el("help").close();
  show("deck");
});
el("sound").addEventListener("click",()=>{
  state.sound = !state.sound;
  persist();
  updateLanguage();
});
el("locale").addEventListener("click",()=>el("language-menu").showModal());
for(const option of document.querySelectorAll("[data-language]")){
  option.addEventListener("click",()=>{
    state.localeMode = option.dataset.language === "auto" ? "auto" : "manual";
    state.locale = state.localeMode === "auto" ? preferredLanguage() : option.dataset.language;
    persist();
    updateLanguage();
    el("language-menu").close();
    if(activeScreen === "deck" && !progressing) renderDeck();
    if(activeScreen === "travel") renderTravel();
    if(activeScreen === "cinema") renderMatch();
    if(activeScreen === "inbox") renderInbox();
    if(activeScreen === "conversations") renderConversationList();
    if(activeScreen === "questions") renderQuestion();
    if(activeScreen === "chat") renderChat();
    if(activeScreen === "setup") renderSetup();
    if(activeScreen === "reserve") renderReserve();
    if(activeScreen === "profile-page") window.ZippySupport?.profile();
    if(activeScreen === "support") window.ZippySupport?.show();
  });
}
el("reset").addEventListener("click",()=>{
  el("reset-title").textContent=t("startOverTitle");
  el("reset-cancel").textContent=t("cancelAction");
  el("reset-confirm").textContent=t("reset");
  el("reset-menu").returnValue="";
  el("reset-menu").showModal();
});
el("reset-menu").addEventListener("close",()=>{if(el("reset-menu").returnValue==="confirm") startOver();});
el("account-delete").addEventListener("click",()=>{
  el("account-menu").returnValue="";
  el("account-menu").showModal();
});
el("account-menu").addEventListener("close",()=>{
  if(el("account-menu").returnValue!=="confirm") return;
  // Nothing about you stays: not the profile, not the people, not the first visit either.
  for(const key of [saveKey,"pullzy-arrival"]) try{localStorage.removeItem(key);}catch{}
  visit.forget();
  startOver();
  toast(t("accountDeleted"));
});
function startOver(){
  const {locale,localeMode,sound,haptics} = state;
  state = {...blank(),locale,localeMode,sound,haptics};
  resetEntryLocation();
  sessionMatch = null;
  currentId = null;
  reserveReviewId = null;
  progressing = false;
  clearTimeout(statusTimer);
  el("deck-status").textContent = "";
  el("answer").value = "";
  el("message").value = "";
  persist();
  renderHeartBadge();
  show("entry");
  paintEntry(0);
}
window.addEventListener("resize",redrawZipper);
motion.addEventListener("change",()=>{
  if(activeScreen === "cinema" && el("cinema").classList.contains("is-burning")) fire.start({reduced:motion.matches});
  redrawZipper();
});
document.addEventListener("visibilitychange",()=>{
  if(activeScreen !== "cinema" || !el("cinema").classList.contains("is-burning")) return;
  if(document.hidden) fire.stop();
  else fire.start({reduced:motion.matches});
});
