"use strict";

const discoveryCopy = {
  tr:{
    discoveryFilters:"Filtreler",filterMinAge:"En düşük yaş",filterMaxAge:"En yüksek yaş",filterIntent:"Tanışma niyeti",
    filterInterest:"İlgi alanı",filterLanguage:"Konuşulan dil",filterCommon:"En az bir ortak ilgi alanı",
    filterClear:"Sıfırla",filterApply:"Uygula",filterAny:"Fark etmez",filterAgeError:"En düşük yaş, en yüksek yaştan büyük olamaz.",
    filterEmpty:"Bu şehirde filtrelerine uyan yeni profil kalmadı. Filtrelerini genişletebilirsin.",
    profileMore:"Profiline ayrıntı ekle",profileWork:"İşin veya uğraşın · isteğe bağlı",profileFirstDate:"İdeal ilk buluşma",
    profileLanguage:"Konuştuğun dil",profileSecondLanguage:"İkinci dil · isteğe bağlı",
    profilePrompt:"Tanışma sorusu",profilePromptAnswer:"Cevabın · isteğe bağlı",profileNotSet:"Belirtme",
    promptSunday:"Benim için güzel bir pazar…",promptAsk:"Bana mutlaka şunu sor…",promptSmall:"Beni mutlu eden küçük şey…",
    dateCoffee:"Kahve",dateWalk:"Yürüyüş",dateDinner:"Akşam yemeği",dateMusic:"Canlı müzik",dateArt:"Sergi veya müze",dateGames:"Oyun gecesi",
    commonGround:"Ortak Zemin",commonPrompt:interest=>"İlk mesaj fikri: “"+interest+" konusunda son zamanlarda keşfettiğin bir şey var mı?”"
  },
  en:{
    discoveryFilters:"Filters",filterMinAge:"Minimum age",filterMaxAge:"Maximum age",filterIntent:"Dating intent",
    filterInterest:"Interest",filterLanguage:"Spoken language",filterCommon:"At least one shared interest",
    filterClear:"Reset",filterApply:"Apply",filterAny:"Any",filterAgeError:"Minimum age can’t be above maximum age.",
    filterEmpty:"No new profiles match these filters in this city. Try broadening your filters.",
    profileMore:"Add profile details",profileWork:"Work or what you do · optional",profileFirstDate:"Ideal first date",
    profileLanguage:"Spoken language",profileSecondLanguage:"Second language · optional",
    profilePrompt:"Profile prompt",profilePromptAnswer:"Your answer · optional",profileNotSet:"Prefer not to say",
    promptSunday:"My ideal Sunday…",promptAsk:"Definitely ask me about…",promptSmall:"A small thing that makes me happy…",
    dateCoffee:"Coffee",dateWalk:"A walk",dateDinner:"Dinner",dateMusic:"Live music",dateArt:"An exhibition or museum",dateGames:"Game night",
    commonGround:"Common Ground",commonPrompt:interest=>"First message idea: “What’s something you’ve discovered about "+interest.toLocaleLowerCase()+" lately?”"
  }
};
for(const [locale,copy] of Object.entries(discoveryCopy)) Object.assign(window.ZippySocial[locale],copy);

const profileLanguages=["ar","bn","de","en","es","fa","fr","hi","id","it","ja","ko","nl","pl","pt","ru","sv","th","tr","uk","ur","vi","zh"];
const profileDates={coffee:"dateCoffee",walk:"dateWalk",dinner:"dateDinner",music:"dateMusic",art:"dateArt",games:"dateGames"};
const profilePrompts={sunday:"promptSunday",ask:"promptAsk",small:"promptSmall"};
const countryLanguages={
  TR:"tr",DE:"de",AT:"de",FR:"fr",CA:"fr",BE:"nl",NL:"nl",ES:"es",MX:"es",AR:"es",CL:"es",CO:"es",PE:"es",
  BR:"pt",PT:"pt",IT:"it",JP:"ja",KR:"ko",CN:"zh",TW:"zh",IN:"hi",BD:"bn",PK:"ur",ID:"id",IR:"fa",
  SA:"ar",AE:"ar",EG:"ar",MA:"ar",PL:"pl",RU:"ru",SE:"sv",TH:"th",UA:"uk",VN:"vi"
};
const languageNames = Object.fromEntries(supportedLanguages.map(locale=>[locale,new Intl.DisplayNames([locale],{type:"language"})]));
const botPromptAnswers=[
  ["Sabah kahvesi, uzun bir yürüyüş ve bolca müzik.","Morning coffee, a long walk and plenty of music."],
  ["Bir şehirde kaybolarak en güzel yerleri nasıl bulduğumu.","How I find my favourite places by getting lost in a city."],
  ["Birinin sevdiğim şarkıyı hatırlaması.","When someone remembers a song I love."]
];
const fallbackBotInterests={
  derya:["art","outdoors"],atlas:["coffee","music"],ada:["art","music"],emir:["art","outdoors"],
  maia:["music","travel"],samir:["coffee","art"],rina:["art","travel"],mateo:["coffee","music"]
};
const noFilters=()=>({min:minimumProfileAge,max:maximumProfileAge,intent:"",interest:"",language:"",date:"",common:false});
function getBotDetails(person){
  const seed=[...person.id].reduce((value,char)=>((value*31)+char.charCodeAt(0))>>>0,0);
  const spoken=country=>countryLanguages[country] || window.PullzyVoicesCore.native[country] || window.PullzyVoicesCore.scripts[country] || "en";
  const mother=spoken(person.home),local=spoken(citiesById.get(person.cityId)?.[2]);
  const prompts=Object.keys(profilePrompts);
  const intents=["date","conversation","open"];
  return {
    height:({woman:156,man:169}[person.identity] || 161)+((seed>>>8)%24),body:bodyTypes[1+((seed>>>6)%4)],
    intent:intents[seed%intents.length],work:person.work[langIndex()],
    date:Object.keys(profileDates)[(seed>>>4)%Object.keys(profileDates).length],
    languages:[...new Set([mother,local,...(seed%4===0 && mother===local ? [] : ["en"])])],
    prompt:prompts[seed%prompts.length],answer:window.PullzyVoices.short(person,botPromptAnswers[seed%prompts.length]).text
  };
}
function profileInterests(person){
  return person.interests || fallbackBotInterests[person.id] || [];
}
function sharedInterests(person){
  return profileInterests(person).filter(key=>state.me?.interests?.includes(key));
}
function adultRange(input){
  const min=isSupportedAdultAge(input?.min) ? input.min : minimumProfileAge;
  const max=isSupportedAdultAge(input?.max) ? input.max : maximumProfileAge;
  return {min,max:Math.max(min,max)};
}
function meetsDiscoverFilters(person,input){
  const filter=input || noFilters();
  const {min,max}=adultRange(filter);
  if(!isSupportedAdultAge(person.age) || person.age<min || person.age>max) return false;
  if(filter.interest && !profileInterests(person).includes(filter.interest)) return false;
  if(filter.common && !sharedInterests(person).length) return false;
  if(!filter.intent && !filter.date && !filter.language && !filter.minHeight && !filter.maxHeight && !filter.body) return true;
  const detail=getBotDetails(person);
  return (!filter.minHeight || detail.height>=filter.minHeight) &&
    (!filter.maxHeight || detail.height<=filter.maxHeight) && (!filter.body || detail.body===filter.body) &&
    (!filter.intent || detail.intent===filter.intent) &&
    (!filter.date || detail.date===filter.date) &&
    (!filter.language || detail.languages.includes(filter.language));
}
function countDiscoveryFilters(){
  const filter=state.discoverFilters;
  if(!filter) return 0;
  const {min,max}=adultRange(filter);
  return Number(min!==minimumProfileAge || max!==maximumProfileAge)+Number(Boolean(filter.minHeight || filter.maxHeight))+
    [filter.body,filter.intent,filter.interest,filter.language,filter.date,filter.common].filter(Boolean).length;
}
function renderDiscoveryFilterCount(){
  const count=countDiscoveryFilters();
  const badge=el("discovery-filter-count");
  badge.hidden=!count;
  badge.textContent=String(count);
}
function displayLanguage(code){return languageNames[state.locale].of(code);}
function fillDiscoverySelect(id,items,selected,placeholder){
  const control=el(id);
  const choices=[["",placeholder],...items];
  control.replaceChildren(...choices.map(([value,label])=>{
    const option=document.createElement("option");
    option.value=value;
    option.textContent=label;
    return option;
  }));
  control.value=choices.some(([key])=>key===selected) ? selected : "";
}
const selectDateItems=()=>Object.entries(profileDates).map(([key,label])=>[key,t(label)]);
const selectLanguageItems=()=>profileLanguages.map(code=>[code,displayLanguage(code)])
  .sort((a,b)=>a[1].localeCompare(b[1],state.locale));
function openDiscoverFilters(){
  if(!["deck","profile-page","setup"].includes(activeScreen) || activeScreen==="deck" && progressing) return;
  const filter=(activeScreen==="setup" ? setupFilterDraft : state.discoverFilters) || noFilters();
  const {min,max}=adultRange(filter);
  el("filter-min-age").value=min;
  el("filter-max-age").value=max;
  el("filter-common").checked=filter.common;
  fillFilterMeasures(filter);
  const any=t("filterAny");
  fillDiscoverySelect("filter-intent",window.ZippyChoices.intent.map(([key])=>[key,localChoice("intent",key)]),filter.intent,any);
  fillDiscoverySelect("filter-interest",window.ZippyChoices.interests.map(([key])=>[key,localChoice("interests",key)]),filter.interest,any);
  fillDiscoverySelect("filter-language",selectLanguageItems(),filter.language,any);
  fillDiscoverySelect("filter-first-date",selectDateItems(),filter.date,any);
  el("discovery-filter-error").textContent="";
  el("discovery-filter-menu").showModal();
}
function applyDiscoverFilters(filter){
  if(activeScreen==="setup"){
    setupFilterDraft=filter;
    el("discovery-filter-menu").close();
    return;
  }
  state.discoverFilters=filter;
  reserveReviewId=null;
  currentId=null;
  persist();
  el("discovery-filter-menu").close();
  if(activeScreen==="deck" && !progressing) renderDeck();
}
el("discovery-filter").addEventListener("click",openDiscoverFilters);
el("setup-filter-preferences").addEventListener("click",openDiscoverFilters);
el("filter-clear").addEventListener("click",()=>applyDiscoverFilters(null));
el("discovery-filter-form").addEventListener("submit",event=>{
  event.preventDefault();
  const min=Number(el("filter-min-age").value),max=Number(el("filter-max-age").value);
  if(!isSupportedAdultAge(min) || !isSupportedAdultAge(max) || min>max){
    el("discovery-filter-error").textContent=t("filterAgeError");return;
  }
  applyDiscoverFilters({min,max,...readFilterMeasures(),intent:el("filter-intent").value,interest:el("filter-interest").value,
    language:el("filter-language").value,date:el("filter-first-date").value,common:el("filter-common").checked});
});

function fillExpandedProfileEditor(profile){
  const detail=profile.details || {};
  fillProfileMeasures(detail);
  window.ZippyEdition?.fillSocial(detail.social);
  const languages=detail.languages || [];
  const unset=t("profileNotSet");
  el("setup-work").value=detail.work || "";
  el("setup-prompt-answer").value=detail.answer || "";
  fillDiscoverySelect("setup-first-date",selectDateItems(),detail.date,unset);
  const languageItems=selectLanguageItems();
  fillDiscoverySelect("setup-language-one",languageItems,languages[0],unset);
  fillDiscoverySelect("setup-language-two",languageItems,languages[1],unset);
  fillDiscoverySelect("setup-prompt",Object.entries(profilePrompts).map(([key,label])=>[key,t(label)]),detail.prompt,unset);
}
function readExpandedProfileEditor(){
  return {
    ...readProfileMeasures(),
    work:el("setup-work").value.trim(),date:el("setup-first-date").value,
    languages:[...new Set([el("setup-language-one").value,el("setup-language-two").value].filter(Boolean))],
    social:window.ZippyEdition?.readSocial(),
    prompt:el("setup-prompt").value,answer:el("setup-prompt-answer").value.trim()
  };
}
function renderExpandedProfile(container,person,own=false){
  container.replaceChildren();
  if(!person) return;
  const detail=own ? {...person.details,intent:person.intent} : getBotDetails(person);
  const pairs=[
    [t("filterIntent"),detail.intent && localChoice("intent",detail.intent)],
    [t("profileWork"),detail.work],
    [t("profileHeight"),validProfileHeight(detail.height) && heightLabel(detail.height)],
    [t("profileBody"),bodyTypeLabels[detail.body] && bodyLabel(detail.body)],
    [t("profileFirstDate"),profileDates[detail.date] && t(profileDates[detail.date])],
    [t("filterLanguage"),detail.languages?.map(displayLanguage).join(", ")],
    [profilePrompts[detail.prompt] && t(profilePrompts[detail.prompt]),detail.answer]
  ].filter(([title,value])=>title && value);
  window.ZippyEdition?.renderSocial(container,person.details?.social);
  if(!pairs.length) return;
  const box=document.createElement("dl");
  box.className="expanded-profile";
  for(const [title,value] of pairs){
    const term=document.createElement("dt"),definition=document.createElement("dd");
    term.textContent=title;
    definition.textContent=value;
    box.append(term,definition);
  }
  container.append(box);
}
function renderCommonGroundChip(person){
  const chip=el("common-ground-chip");
  const words=sharedInterests(person).map(key=>localChoice("interests",key));
  // What you share is marked on the tag that already says it; only the rest gets a line of its own.
  const tags=[...el("profile-tags").children],shared=words.filter(word=>!tags.find(tag=>tag.textContent===word)?.classList.add("is-shared") && !tags.some(tag=>tag.textContent===word));
  chip.hidden=!shared.length;
  const label=document.createElement("small"),list=document.createElement("span");
  label.textContent="✦ "+t("commonGround");
  list.textContent=shared.join(", ");
  chip.replaceChildren(...shared.length ? [label," ",list] : []);
}
function renderCommonGround(container,person){
  const shared=sharedInterests(person);
  container.replaceChildren();
  if(!shared.length) return;
  const box=document.createElement("article");
  box.className="common-ground";
  const heading=document.createElement("h3"),tags=document.createElement("p"),idea=document.createElement("p");
  heading.textContent=t("commonGround");
  tags.textContent=shared.map(key=>localChoice("interests",key)).join(" · ");
  idea.textContent=t("commonPrompt")(localChoice("interests",shared[0]));
  box.append(heading,tags,idea);
  container.append(box);
}
updateLanguage();
