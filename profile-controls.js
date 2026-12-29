"use strict";

const profileControlCopy={
  tr:{
    editPhotos:"Fotoğrafları düzenle",editBasics:"Profil",editPreferences:"Tercihler",editInterests:"İlgi alanları",
    profileCover:"Kapak",makeProfileCover:"Kapak fotoğrafı yap",profileCoverUpdated:"Kapak fotoğrafı değiştirildi.",
    profileHeight:"Boy",profileBody:"Vücut tipi",filterAgeRange:"Yaş aralığı",measureClear:"Belirtme",
    measureMin:"En kısa",measureMax:"En uzun",bodySlim:"İnce",bodyRegular:"Orta",bodyAthletic:"Atletik",bodyBroad:"Geniş yapılı",
    settingsAccount:"Üyelik",premiumMembership:"Premium üyeliği",premiumInactive:"Aktif demo üyeliği yok",premiumActive:"Demo Premium aktif",
    premiumCancelConfirm:"Demo Premium iptal edildiğinde uluslararası sohbetlerin tekrar kilitlenir.",
    premiumPlanMonthly:"Demo Premium · Aylık plan",premiumPlanAnnual:"Demo Premium · Yıllık plan"
  },
  en:{
    editPhotos:"Edit photos",editBasics:"Profile",editPreferences:"Preferences",editInterests:"Interests",
    profileCover:"Cover",makeProfileCover:"Make cover photo",profileCoverUpdated:"Cover photo updated.",
    profileHeight:"Height",profileBody:"Body type",filterAgeRange:"Age range",measureClear:"Clear",
    measureMin:"Shortest",measureMax:"Tallest",bodySlim:"Slim",bodyRegular:"Average",bodyAthletic:"Athletic",bodyBroad:"Broad build",
    settingsAccount:"Membership",premiumMembership:"Premium membership",premiumInactive:"No active demo membership",premiumActive:"Demo Premium active",
    premiumCancelConfirm:"Cancelling demo Premium locks your international chats again.",
    premiumPlanMonthly:"Demo Premium · Monthly plan",premiumPlanAnnual:"Demo Premium · Yearly plan"
  }
};
for(const [locale,copy] of Object.entries(profileControlCopy)) Object.assign(window.ZippySocial[locale],copy);

const bodyTypes=["","slim","regular","athletic","broad"];
const bodyTypeLabels={slim:"bodySlim",regular:"bodyRegular",athletic:"bodyAthletic",broad:"bodyBroad"};
const minProfileHeight=120;
const maxProfileHeight=230;
const heightLabel=cm=>cm+" cm";
function validProfileHeight(value){
  return Number.isInteger(value) && value>=minProfileHeight && value<=maxProfileHeight;
}
let profileHeightSet=false;
function paintMeasure(input,valueText){
  const step=(input.valueAsNumber-Number(input.min))/(Number(input.max)-Number(input.min));
  input.style.setProperty("--measure-fill",100*step+"%");
  input.setAttribute("aria-valuetext",valueText);
}
function bodyLabel(key,filter=false){
  return bodyTypeLabels[key] ? t(bodyTypeLabels[key]) : t(filter ? "filterAny" : "profileNotSet");
}
function drawBodyMeter(id){
  const input=el(id);
  const selected=input.valueAsNumber;
  const filter=id==="filter-body";
  const caption=bodyLabel(bodyTypes[selected],filter);
  el(id+"-value").textContent=caption;
  paintMeasure(input,caption);
  const ticks=document.querySelector('[data-measure-ticks="'+id+'"]');
  ticks.replaceChildren(...bodyTypes.map((key,index)=>{
    const item=document.createElement("button");
    item.type="button";
    item.className="quiet";
    item.textContent=bodyLabel(key,filter);
    item.setAttribute("aria-pressed",String(index===selected));
    item.addEventListener("click",()=>{
      input.value=index;
      drawBodyMeter(id);
      ticks.children[index].focus();
    });
    return item;
  }));
}
for(const id of ["setup-body","filter-body"]) el(id).addEventListener("input",()=>drawBodyMeter(id));

function drawProfileHeight(){
  const input=el("setup-height");
  const text=profileHeightSet ? heightLabel(input.valueAsNumber) : t("profileNotSet");
  el("setup-height-value").textContent=text;
  el("setup-height-clear").disabled=!profileHeightSet;
  paintMeasure(input,text);
}
for(const type of ["input","click"]) el("setup-height").addEventListener(type,()=>{
  profileHeightSet=true;
  drawProfileHeight();
});
el("setup-height-clear").addEventListener("click",()=>{
  profileHeightSet=false;
  drawProfileHeight();
});
function fillProfileMeasures(detail){
  profileHeightSet=validProfileHeight(detail.height);
  el("setup-height").value=profileHeightSet ? detail.height : 170;
  el("setup-body").value=Math.max(0,bodyTypes.indexOf(detail.body));
  drawProfileHeight();
  drawBodyMeter("setup-body");
}
function readProfileMeasures(){
  return {height:profileHeightSet ? el("setup-height").valueAsNumber : undefined,body:bodyTypes[el("setup-body").valueAsNumber] || undefined};
}
function drawFilterRange(kind,changed){
  const lower=el("filter-min-"+kind);
  const upper=el("filter-max-"+kind);
  if(lower.valueAsNumber>upper.valueAsNumber){
    if(changed===lower) upper.value=lower.value;
    else lower.value=upper.value;
  }
  const min=lower.valueAsNumber;
  const max=upper.valueAsNumber;
  const output=el("filter-"+kind+"-value");
  output.textContent=kind==="age" ? min+"–"+max :
    min===minProfileHeight && max===maxProfileHeight ? t("filterAny") : min+"–"+heightLabel(max);
  paintMeasure(lower,kind==="height" ? heightLabel(min) : String(min));
  paintMeasure(upper,kind==="height" ? heightLabel(max) : String(max));
}
for(const kind of ["age","height"]){
  for(const end of ["min","max"]){
    const input=el("filter-"+end+"-"+kind);
    input.addEventListener("input",()=>drawFilterRange(kind,input));
  }
}
function fillFilterMeasures(filter){
  el("filter-min-height").value=validProfileHeight(filter.minHeight) ? filter.minHeight : minProfileHeight;
  el("filter-max-height").value=validProfileHeight(filter.maxHeight) ? filter.maxHeight : maxProfileHeight;
  el("filter-body").value=Math.max(0,bodyTypes.indexOf(filter.body));
  drawFilterRange("age");
  drawFilterRange("height");
  drawBodyMeter("filter-body");
}
function readFilterMeasures(){
  const lower=el("filter-min-height").valueAsNumber;
  const upper=el("filter-max-height").valueAsNumber;
  return {minHeight:lower!==minProfileHeight ? lower : undefined,
    maxHeight:upper!==maxProfileHeight ? upper : undefined,body:bodyTypes[el("filter-body").valueAsNumber] || undefined};
}
updateLanguage();
