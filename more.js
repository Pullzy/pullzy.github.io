"use strict";

// The Discover screen once everyone has been seen: a second look at one person, and ways to go on.
for(const [locale,copy] of Object.entries({
  tr:{moreSeen:city=>city+" tamam, herkesi gördün.",moreFiltered:"Filtrelerine uyan kalmadı.",moreSecond:"Acele mi ettin?",moreShared:(name,words)=>"Ortak yanınız: "+words+".",moreFit:"Geçtiklerin arasında sana en yakın kişi.",moreLook:"Bir daha bak",
    moreIdea:{filters:["Filtreleri aç",count=>count+" kişi daha var"],guests:["Misafirler",count=>count+" kişi uzaktan geldi"],chats:["Sohbete dön",count=>count+" kişi seni bekliyor"],again:["Geçtiklerin",count=>count+" kişi, bir şans daha"],tables:["Bir masa seç",()=>"Önce yer, sonra kişi"],travel:["Başka şehir",()=>"Dünyayı çevir, yeni yüzler bul"]},
    moreGuestsIn:count=>count+" misafir askıya eklendi."},
  en:{moreSeen:city=>"That’s everyone in "+city+".",moreFiltered:"Nobody left who fits your filters.",moreSecond:"Too quick?",moreShared:(name,words)=>name+" likes "+words+" too.",moreFit:"The closest match among the people you passed.",moreLook:"Look again",
    moreIdea:{filters:["Open the filters",count=>count+" more people"],guests:["Visitors",count=>count+" from further away"],chats:["Back to your chats",count=>count+(count===1 ? " person is" : " people are")+" waiting"],again:["You passed",count=>count+(count===1 ? " person" : " people")+", one more chance"],tables:["Choose a table",()=>"The place first, then the person"],travel:["Another city",()=>"Turn the globe, meet new faces"]},
    moreGuestsIn:count=>count+(count===1 ? " guest" : " guests")+" joined the ring."}
})) Object.assign(window.ZippySocial[locale],copy);

window.PullzyMore=(()=>{
  const core=window.PullzyMoreCore,box=el("deck-empty");
  const make=(tag,className,text)=>{const node=document.createElement(tag);if(className) node.className=className;if(text) node.textContent=text;return node;};
  const cityKey=()=>String(state.city.id ?? "x-"+normalize(state.city.name));
  // Everyone who lives further away; they join only when asked for.
  function guests(){
    if(state.guests?.[cityKey()]) return [];
    return demoGuests(state.city).filter(person=>audienceIncludes(state.me.audience,person.identity) && meetsDiscoverFilters(person,state.discoverFilters) && canShowProfile(person.id));
  }
  const back=people=>{for(const person of people) delete state.passed[person.id];lastSeen=[];state.lastPass=null;persist();renderDeck();};
  function paint({visible,filtered}){
    const passed=visible.filter(person=>state.passed[person.id] && !state.blocked[person.id] && !state.matches[person.id]),one=core.second(passed,matchCompatibility,state.secondLook);
    const waiting=core.waiting(Object.entries(state.matches).filter(([id])=>!state.blocked[id] && !state.unmatched[id]).map(([,match])=>match)),visitors=guests();
    const parts=[make("h2","",filtered.length ? t("moreFiltered") : t("moreSeen")(selectedCityLabel()))];
    if(one){
      const card=make("button","second-look"),photo=new Image(),words=make("span"),shared=sharedInterests(one).map(key=>localChoice("interests",key).toLocaleLowerCase(state.locale)).join(", ");
      card.type="button";photo.src=image(one.portrait || one.id);photo.alt="";
      words.append(make("small","",t("moreSecond")),make("strong","",one.name+", "+one.age),make("span","",shared ? t("moreShared")(one.name,shared) : t("moreFit")),make("b","",t("moreLook")),make("em","",t("botLabel")));
      card.append(photo,words);
      card.addEventListener("click",()=>{(state.secondLook ||= {})[one.id]=true;currentId=one.id;back([one]);handle.focus({preventScroll:true});});
      parts.push(card);
    }
    const grid=make("div","more-ideas"),acts={
      filters:()=>openDiscoverFilters(),chats:()=>show("inbox"),tables:()=>show("tables"),travel:()=>show("travel"),again:()=>back(passed),
      guests:()=>{(state.guests ||= {})[cityKey()]=true;persist();renderDeck();toast(t("moreGuestsIn")(visitors.length));}};
    for(const [key,count] of core.ideas({filtered:filtered.length,guests:visitors.length,passed:passed.length,waiting})){
      const [title,note]=t("moreIdea")[key],button=make("button","more-"+key);
      button.type="button";if(key==="again") button.id="deck-again";
      button.append(make("i"),make("strong","",title),make("small","",note(count)));
      button.addEventListener("click",acts[key]);
      grid.append(button);
    }
    parts.push(grid);
    box.replaceChildren(...parts);
  }
  return {paint};
})();
