"use strict";

const travelCopy={
  tr:{
    countryTopCities:"NÜFUSA GÖRE İLK 10 ŞEHİR",
    travelRules:"Atlas’ta ücretsiz keşfet, beğen ve karşılıklı ilgi varsa eşleş. Farklı ülkelerdeki eşleşmelerinle mesajlaşmak ve profillerine yorum bırakmak için Premium gerekir.",
    travelPlusShort:"Keşfet ve eşleş · Ücretsiz",
    chatLockedAction:"Sohbet kilitli",
    chatLockedTitle:"Uzakta da bir kıvılcım var.",
    chatLockedCopy:"Eşleşmeniz hazır. Premium ile bu sohbette sınırsız mesaj gönder ve eşleşmenin fotoğrafına veya profiline yorum bırak.",
    overseasNoteLocked:"Farklı ülkelerdeki profillere, eşleştikten sonra Premium ile yorum bırakabilirsin.",
    matchComment:"Profil yorumu",
    chatComment:"Profile yorum bırak",
    featuredZipCopy:"Fermuarı çekerek beğen veya geç. İstersen aynı hareketle 1–10 arası puan ver.",
    featuredStitchCopy:"Kararsız kaldığın profile İlmekler’den dön veya son yanlış geçişi geri al.",
    featuredPhotoCopy:"Sohbette Kalp Zarfı ile tek açımlık fotoğraf paylaş.",
    featuredCoachCopy:"İlişki koçuna tek başına veya eşleşmenle birlikte danış.",
    featuredPlayCopy:"GIF, fotoğraf ve aşk balonuyla yazmadan da kendini ifade et.",
    featuredAliasCopy:"Görünen adını seç. Profilini tarayıcıya kaydetme kararı sana ait.",
    featuredNoticeCopy:"Hangi bildirimleri almak istediğini ayarla.",
    featuredPrivateCopy:"Profiline tek açımlık, kilitli bir fotoğraf ekle.",
    premiumTitle:"Pullzy Premium",
    premiumHeading:"Mesafeyi sohbete dönüştür.",
    premiumChat:"Uluslararası eşleşmelerinle sınırsız mesajlaş ve profillerine yorum bırak.",
    premiumPhoto:"Profiline tek açımlık kilitli fotoğraf ekle.",
    premiumRatings:"Şehir puan ortalamalarını ve puanlama ayrıntılarını gör.",
    premiumOpen:"Premium’u incele",
    premiumMonthly:"Aylık",
    premiumAnnual:"Yıllık",
    premiumPricingNote:"Örnek demo fiyatları. Bu sürümde ödeme alınmaz.",
    premiumAddons:"Ayrı alınabilen ek haklar",
    premiumSealTitle:"Aşk Mührü · Super Like",
    premiumSealDescription:"Bir profile özel bir beğeni gönder ve ilgini belirgin biçimde göster. 1 kullanım hakkı.",
    premiumSpotlightTitle:"Spotlight · Sahne Işığı",
    premiumSpotlightDescription:"Profilini Keşfet’te 30 dakika öne çıkar. 1 kullanım hakkı.",
    premiumSealTry:"Demo mühür ekle",premiumSpotlightTry:"Demo Spotlight ekle",
    premiumAddonAdded:(name,count)=>name+" eklendi. Ek hak bakiyesi "+count+".",
    premiumAddonError:"Ek hak bu tarayıcıya kaydedilemedi. Tekrar dene.",
    premiumEnable:"Premium’u demoda dene",
    premiumDisable:"Demo Premium’u kapat"
  },
  en:{
    countryTopCities:"10 LARGEST CITIES BY POPULATION",
    travelRules:"Explore, like and match for free in Atlas. Premium unlocks messages and profile comments for matches in other countries.",
    travelPlusShort:"Explore and match for free",
    chatLockedAction:"Chat locked",
    chatLockedTitle:"A spark across borders.",
    chatLockedCopy:"You’ve matched. Premium lets you send unlimited messages in this chat and comment on your match’s photo or profile.",
    overseasNoteLocked:"You can comment on profiles in other countries after you match with Premium.",
    matchComment:"Profile comment",
    chatComment:"Comment on profile",
    featuredZipCopy:"Pull the zipper to like or pass. Use the same gesture to rate from 1 to 10.",
    featuredStitchCopy:"Save a profile to revisit with Stitches or undo your last accidental pass.",
    featuredPhotoCopy:"Share a view-once photo in chat with Heart Envelope.",
    featuredCoachCopy:"Talk to the relationship coach on your own or together with a match.",
    featuredPlayCopy:"Say it with a GIF, a photo or a love balloon.",
    featuredAliasCopy:"Choose a display name and decide whether to save your profile in this browser.",
    featuredNoticeCopy:"Choose which notifications you want to receive.",
    featuredPrivateCopy:"Add a locked, view-once photo to your profile.",
    premiumTitle:"Pullzy Premium",
    premiumHeading:"A conversation across borders.",
    premiumChat:"Send unlimited messages and profile comments to matches in other countries.",
    premiumPhoto:"Add a locked, view-once profile photo.",
    premiumRatings:"See city rating averages and rating details.",
    premiumOpen:"Explore Premium",
    premiumMonthly:"Monthly",
    premiumAnnual:"Yearly",
    premiumPricingNote:"Illustrative demo prices. No payments are taken here.",
    premiumAddons:"Available separately",
    premiumSealTitle:"Love Seal · Super Like",
    premiumSealDescription:"Send a special like to show a profile you’re particularly interested. 1 use.",
    premiumSpotlightTitle:"Spotlight",
    premiumSpotlightDescription:"Feature your profile in Discover for 30 minutes. 1 use.",
    premiumSealTry:"Add demo Love Seal",premiumSpotlightTry:"Add demo Spotlight",
    premiumAddonAdded:(name,count)=>name+" added. Extra uses available: "+count+".",
    premiumAddonError:"Couldn’t save the add-on in this browser. Try again.",
    premiumEnable:"Try Premium in the demo",
    premiumDisable:"Turn off demo Premium"
  }
};
for(const [locale,copy] of Object.entries(travelCopy)) Object.assign(window.ZippySocial[locale],copy);

function matchCompatibility(profile){
  const mine=state.me;
  if(!mine) return 0;
  const theirs=getBotDetails(profile);
  const sharedLanguage=(mine.details?.languages || []).some(language=>theirs.languages.includes(language));
  const intentFit=mine.intent==="open" ? 0 : theirs.intent===mine.intent ? 5 : theirs.intent==="open" ? 2 : 0;
  return sharedInterests(profile).length*7+intentFit+(sharedLanguage ? 3 : 0)+(profile.active ? 2 : 0);
}
function isOverseasProfile(id){
  const match=state.matches[id];
  const numericId=Number(id?.split("~")[0]);
  const cityId=profiles.find(profile=>profile.id===id)?.cityId ?? numericId;
  const country=match?.country ?? citiesById.get(cityId)?.[2];
  const homeCountry=state.homeCountry ?? citiesById.get(homeCity)[2];
  return Boolean(country && country!==homeCountry);
}
function hasPremiumAccess(){
  return Boolean(state.ratedSwipeDemo || state.travelPlusDemo);
}
function canChatWith(id){
  return Boolean(state.matches[id] && !state.blocked[id] && !state.unmatched[id] &&
    (!isOverseasProfile(id) || hasPremiumAccess()));
}
const premiumDialog=el("premium-menu");
const premiumAccount=el("premium-account");
const premiumAddons={
  flare:{price:29.90,priceId:"premium-seal-price",name:"flare"},
  spotlight:{price:59.90,priceId:"premium-spotlight-price",name:"spotlight"}
};
function premiumStatusKey(){
  if(!hasPremiumAccess()) return "premiumInactive";
  if(state.premiumPlan==="annual") return "premiumPlanAnnual";
  if(state.premiumPlan==="monthly") return "premiumPlanMonthly";
  return "premiumActive";
}
function updatePremiumAccount(){
  const status=t(premiumStatusKey());
  el("premium-settings-status").textContent=status;
  el("premium-account-status").textContent=status;
  el("premium-cancel").hidden=!hasPremiumAccess();
  el("premium-cancel-check").hidden=true;
}
document.querySelectorAll("[data-premium-open]").forEach(button=>button.addEventListener("click",()=>{
  const price=new Intl.NumberFormat(state.locale,{style:"currency",currency:"TRY"});
  el("premium-monthly-price").textContent=price.format(399.80);
  el("premium-annual-price").textContent=price.format(2999.80);
  for(const addon of Object.values(premiumAddons)) el(addon.priceId).textContent=price.format(addon.price);
  el("premium-addon-status").hidden=true;
  const active=hasPremiumAccess();
  for(const option of premiumDialog.querySelectorAll('input[name="premium-plan"]')){
    option.checked=option.value===(state.premiumPlan || "monthly");
    option.disabled=active;
  }
  el("premium-toggle").disabled=active;
  el("premium-toggle").textContent=t(active ? premiumStatusKey() : "premiumEnable");
  premiumDialog.showModal();
}));
for(const button of premiumDialog.querySelectorAll("[data-premium-addon]")){
  button.addEventListener("click",()=>{
    const kind=button.dataset.premiumAddon;
    const addon=premiumAddons[kind];
    if(!addon) return;
    const credits=state.atelierCredits ||= {};
    const previous=atelierExtraCredits(kind);
    credits[kind]=previous+1;
    const status=el("premium-addon-status");
    if(!persist() && state.rememberProfile){
      credits[kind]=previous;
      status.textContent=t("premiumAddonError");
    }else{
      status.textContent=t("premiumAddonAdded")(t(addon.name),credits[kind]);
      if(activeScreen==="deck") renderAtelierTools();
    }
    status.hidden=false;
  });
}
el("settings-open").addEventListener("click",updatePremiumAccount);
el("premium-manage").addEventListener("click",()=>{
  updatePremiumAccount();
  const settings=el("settings-menu");
  settings.addEventListener("close",()=>premiumAccount.showModal(),{once:true});
  settings.close();
});
el("premium-cancel").addEventListener("click",()=>{
  el("premium-cancel").hidden=true;
  el("premium-cancel-check").hidden=false;
  el("premium-cancel-back").focus();
});
el("premium-cancel-back").addEventListener("click",updatePremiumAccount);
el("premium-cancel-confirm").addEventListener("click",()=>{
  setDemoPremium(null);
  updatePremiumAccount();
});
el("premium-toggle").addEventListener("click",()=>{
  if(hasPremiumAccess()) return;
  const plan=premiumDialog.querySelector('input[name="premium-plan"]:checked').value;
  premiumDialog.close();
  setDemoPremium(plan);
});
function setDemoPremium(plan){
  state.ratedSwipeDemo=Boolean(plan);
  delete state.travelPlusDemo;
  if(plan) state.premiumPlan=plan;
  else delete state.premiumPlan;
  persist();
  window.ZippyEdition?.screen(activeScreen);
  if(activeScreen==="chat"){
    if(canChatWith(sessionMatch)) queueBotHello(sessionMatch);
    renderChat();
    if(canChatWith(sessionMatch)) el("message").focus();
  }else if(activeScreen==="cinema"){
    renderMatch();
  }else if(activeScreen==="conversations"){
    renderConversationList();
  }else if(activeScreen==="inbox"){
    renderInbox();
  }
  processSocialTimers();
}
