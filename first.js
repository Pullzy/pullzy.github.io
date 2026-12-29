"use strict";

// The first minute: one promise, three steps, and a hint on the zipper that leaves after the first pull.
for(const [locale,copy] of Object.entries({
  tr:{firstTitle:"Birlikte karar verin, masanız hazır olsun.",firstPull:"Fermuarı çek",firstPullCopy:"Yukarı beğen, aşağı geç.",
    firstPlan:"Gizlice seçin",firstPlanCopy:"İkiniz de aynı masayı isterseniz plan açılır.",firstTable:"Tek kodda birleşin",firstTableCopy:"İki telefon, bir kod. İndirim çift olarak sizin.",
    firstStart:"Başlayalım",firstNote:"Deneme sürümü. Kişiler demo bot, mekânlar örnektir.",coachUp:"Beğen",coachDown:"Geç",moreTitle:"Diğer hareketler",moreFlare:"İlgini daha belirgin gösteren özel beğeni",moreSpotlight:"Profilin 30 dakika öne çıkar",moreSignal:"Bugün neye açık olduğunu kartında göster",moreReserve:"24 saat sakladığın profiller",moreInfo:"Kısa bir tur",homeTables:"Masalara bak",notYet:"İlk mesajı bekleyenler",ownCardLabel:"Başkaları seni böyle görüyor"},
  en:{firstTitle:"Decide together, find your table ready.",firstPull:"Pull the zipper",firstPullCopy:"Up to like, down to pass.",
    firstPlan:"Choose in secret",firstPlanCopy:"When you both want the same table, the plan opens.",firstTable:"Join into one code",firstTableCopy:"Two phones, one code. The discount is yours as a couple.",
    firstStart:"Let’s start",firstNote:"Trial version. People are demo bots, venues are samples.",coachUp:"Like",coachDown:"Pass",moreTitle:"More moves",moreFlare:"A special like that makes your interest clearer",moreSpotlight:"Your profile is featured for 30 minutes",moreSignal:"Show on your card what you’re open to today",moreReserve:"Profiles you kept for 24 hours",moreInfo:"A short tour",homeTables:"See the tables",notYet:"Waiting for a first message",ownCardLabel:"This is how others see you"}
})) Object.assign(window.ZippySocial[locale],copy);

window.PullzyFirst=(()=>{
  const coach=el("pull-coach");
  const paint=()=>{coach.hidden=Boolean(state.pulledOnce) || !currentId;};
  function pulled(){
    if(state.pulledOnce) return;
    state.pulledOnce=true;persist();paint();
  }
  // The rarer moves wait in one menu, which gives way before any of them starts.
  const more=el("deck-more");
  el("deck-more-open").addEventListener("click",()=>more.showModal());
  more.addEventListener("click",event=>{if(event.target.closest(".more-list button")) more.close();},true);
  return {paint,pulled};
})();
updateLanguage();
