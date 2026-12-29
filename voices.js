"use strict";

// Where a demo person lives and comes from, turned into the language of their profile and messages.
window.PullzyVoices=(()=>{
  const core=window.PullzyVoicesCore;
  const place=person=>({home:person.home,country:citiesById.get(cityLevelId(person.cityId))?.[2]});
  // Languages you read besides the one the app is shown in: from the phone's list, its time zone and what you have written so far.
  const phone=[...(navigator.languages || []).map(name=>name.slice(0,2)),Intl.DateTimeFormat().resolvedOptions().timeZone==="Europe/Istanbul" ? "tr" : ""];
  const knows=()=>[...phone,...(state.me?.writes || [])];
  // Once you two have settled on a language in the chat, that is the one.
  const tongue=person=>state.matches[person.id]?.speaks || core.tongueOf(place(person),state.locale,seedOf(person.id),knows());
  // Greetings and laughs follow where the language comes from.
  function accent(person,used=tongue(person)){
    const {home,country}=place(person);
    return core.native[home]===used ? home : core.native[country]===used ? country : home;
  }
  const seedOf=id=>core.hash(id)%9973;
  // Profile text as they wrote it, with the meaning in Turkish and English beside it.
  const bio=person=>core.bio(person.bio,place(person),state.locale);
  // Where someone who lives abroad comes from.
  function from(person){
    const {home,country}=place(person);
    return home && country && home!==country ? " · "+new Intl.DisplayNames([state.locale],{type:"region"}).of(home) : "";
  }
  // Answers and other short texts stay in English where there is no full set of lines.
  function short(person,line){
    const written=bio(person).tongue,used=core.native[person.home]===written ? written : "en";
    return {text:core.say(line,used,{me:person.identity}),gloss:line,tongue:used};
  }
  // Shows a text in their language; the button under it swaps in the meaning.
  function put(node,entry){
    let button=node.nextElementSibling?.classList.contains("say-swap") ? node.nextElementSibling : null;
    node.textContent=entry.text;node.lang=entry.tongue;
    if(entry.tongue===state.locale){button?.remove();return;}
    if(!button){
      button=document.createElement("button");
      button.type="button";button.className="say-swap";
      node.after(button);
    }
    let open=false;
    const paint=()=>{
      node.textContent=open ? entry.gloss[langIndex()] : entry.text;node.lang=open ? state.locale : entry.tongue;
      button.textContent=open ? t("sayOriginal") : t("sayTranslate");
      button.setAttribute("aria-pressed",String(open));
    };
    button.onclick=()=>{open=!open;paint();};
    paint();
  }
  return {place,knows,tongue,accent,seedOf,bio,from,short,put};
})();
for(const [locale,copy] of Object.entries({
  tr:{sayTranslate:"Çevir",sayOriginal:"Aslını göster",sayWrites:(name,tongue)=>name+" "+tongue+" yazıyor",sayShow:"Çeviriyi göster",sayHide:"Çeviriyi gizle",chatWaits:name=>name+" ilk adımı sana bıraktı.",chatWaitsHint:"Aşağıdan bir başlangıç seçebilir ya da kendin yazabilirsin."},
  en:{sayTranslate:"Translate",sayOriginal:"Show original",sayWrites:(name,tongue)=>name+" writes in "+tongue,sayShow:"Show translation",sayHide:"Hide translation",chatWaits:name=>name+" left the first move to you.",chatWaitsHint:"Pick a start below or write your own."}
})) Object.assign(window.ZippySocial[locale],copy);
