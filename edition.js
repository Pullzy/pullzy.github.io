"use strict";

{
  const copy={
    tr:{ratingMode:"Puanlı kaydır",ratingTop:"Puan istatistikleri",ratingDemo:"Premium · Puan istatistikleri",ratingFreeIntro:"Ücretsiz puanlı kaydırma",ratingGuide:"Fermuar puanlaması",ratingCityAverages:"Şehir ortalamaları",ratingHistory:"Bu şehirde kim kime puan verdi?",ratingCount:n=>n+" puan",ratingHelp:"1–5 için aşağı, 6–10 için yukarı çek. Bıraktığında puanın bu demo cihazında kaydedilir. Klavyede 0, 10’u seçer.",
      ratingDemoExplain:"Bu önizlemede sıralama bu cihazda kaydedilen puanlardan oluşur.",ratingEmpty:"Bu şehirde henüz puanlanan profil yok.",ratingSaved:n=>n+"/10 kaydedildi",
      socialTitle:"Sosyal hesaplar",socialHelp:"İsteğe bağlı. Kullanıcı adını veya profil bağlantısını ekle. Profilini görenler bu hesabı açabilir.",
      socialInvalid:"Bu ağa ait geçerli bir kullanıcı adı veya profil bağlantısı gir."},
    en:{ratingMode:"Rated swipe",ratingTop:"Rating insights",ratingDemo:"Premium · Rating insights",ratingFreeIntro:"Free rated swipes",ratingGuide:"How zipper scoring works",ratingCityAverages:"City averages",ratingHistory:"Who rated whom in this city?",ratingCount:n=>n+" ratings",ratingHelp:"Pull down for 1–5 or up for 6–10. Release to save a score on this demo device. On the keyboard, 0 selects 10.",
      ratingDemoExplain:"In this preview, the ranking uses scores saved on this device.",ratingEmpty:"No profiles in this city have been rated yet.",ratingSaved:n=>n+"/10 saved",
      socialTitle:"Social accounts",socialHelp:"Optional. Add a username or profile link. People viewing your profile can open that account.",
      socialInvalid:"Enter a valid username or profile link for this network."}
  };
  for(const [locale,words] of Object.entries(copy)) Object.assign(window.ZippySocial[locale],words);

  const networks={
    instagram:{name:"Instagram",host:"instagram.com",hosts:["instagram.com"],handle:/^[a-z\d_.]{1,30}$/i,icon:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.4 6.8h.1"/>'},
    x:{name:"X",host:"x.com",hosts:["x.com","twitter.com"],handle:/^[a-z\d_]{1,15}$/i,icon:'<path d="m4 3 13 18h3L7 3Zm16 0-7 8m-2 2-7 8"/>'},
    facebook:{name:"Facebook",host:"facebook.com",hosts:["facebook.com","m.facebook.com"],handle:/^[a-z\d.]{1,70}$/i,icon:'<path d="M14 21v-8h3l.5-3H14V8c0-1.3.7-2 2-2h2V3h-2.6C12 3 11 5 11 8v2H8v3h3v8"/>'}
  };
  function socialURL(value,network){
    if(typeof value!=="string" || !value.trim()) return "";
    let handle=value.trim().replace(/^@/,"");
    if(!network.handle.test(handle)){
      try {
        const url=new URL(/^https?:\/\//i.test(handle) ? handle : "https://"+handle);
        if(!network.hosts.includes(url.hostname.replace(/^www\./,"")) || url.username || url.password || url.port) return "";
        if(network.host==="facebook.com" && url.pathname==="/profile.php" && /^\d+$/.test(url.searchParams.get("id")||"")){
          return "https://www.facebook.com/profile.php?id="+url.searchParams.get("id");
        }
        handle=url.pathname.replace(/^\/|\/$/g,"");
      } catch {return "";}
    }
    if(!network.handle.test(handle) || /^(home|explore|settings|search|login|logout|share|reels|accounts|intent|messages|notifications|profile\.php)$/i.test(handle)) return "";
    return "https://"+network.host+"/"+handle;
  }
  function fillSocial(links){
    for(const key of Object.keys(networks)){
      const field=el("social-"+key);
      field.value=links?.[key] || "";
      field.setCustomValidity("");
    }
  }
  function readSocial(){
    return Object.fromEntries(Object.entries(networks)
      .map(([key,network])=>[key,socialURL(el("social-"+key).value,network)])
      .filter(([,url])=>url));
  }
  function validateSocial(){
    for(const [key,network] of Object.entries(networks)){
      const field=el("social-"+key);
      const valid=!field.value.trim() || socialURL(field.value,network);
      field.setCustomValidity(valid ? "" : t("socialInvalid"));
      if(!valid){
        el("setup-details").open=true;
        window.PullzyFit?.reveal(field);
        field.reportValidity();
        return false;
      }
    }
    return true;
  }
  for(const key of Object.keys(networks)){
    const field=el("social-"+key);
    field.placeholder="@";
    field.addEventListener("input",()=>field.setCustomValidity(""));
  }
  function renderSocial(container,links){
    const group=document.createElement("div");
    group.className="profile-social-links";
    group.setAttribute("role","group");
    group.setAttribute("aria-label",t("socialTitle"));
    for(const [key,network] of Object.entries(networks)){
      const href=socialURL(links?.[key],network);
      if(!href) continue;
      const link=document.createElement("a");
      link.href=href;
      link.target="_blank";
      link.rel="noopener noreferrer";
      link.title=network.name;
      link.setAttribute("aria-label",network.name);
      link.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+network.icon+'</svg>';
      group.append(link);
    }
    if(group.childElementCount) container.append(group);
  }

  let lastScore=null;
  const wheel=el("rating-wheel");
  wheel.replaceChildren(...Array.from({length:10},(_,index)=>{
    const digit=document.createElement("span");
    digit.textContent=10-index;
    return digit;
  }));
  function score(progress){
    const level=window.PullzyPullCore.level(progress);
    return level ? level>0 ? 5+level : 6+level : null;
  }
  function project(progress){
    const value=score(progress);
    const projection=el("rating-projection");
    projection.hidden=value===null;
    if(value===null){lastScore=null;return;}
    if(value===lastScore) return;
    lastScore=value;
    wheel.style.setProperty("--rating-offset",((value-8)*28)+"px");
    el("rating-value").textContent=value;
    if(!motion.matches) el("rating-value").animate?.([{scale:".86"},{scale:"1"}],{duration:190,easing:"cubic-bezier(.2,.72,.25,1)"});
  }
  function record(person,value){
    if(!Number.isInteger(value) || value<1 || value>10) return;
    state.ratedProfiles ||= {};
    state.ratedProfiles[person.id]={value,cityId:person.cityId,sentAt:Date.now(),sender:state.me?.name};
    persist();
    toast(t("ratingSaved")(value));
  }
  function undo(id){
    const rating=state.ratedProfiles?.[id];
    if(rating?.value<=5) delete state.ratedProfiles[id];
  }
  function controls(){
    el("rating-tools").hidden=!hasPremiumAccess();
    el("rating-board-open").hidden=!hasPremiumAccess();
    project(0);
  }
  function screen(name){
    document.body.dataset.surface=name;
    if(name!=="deck") project(0);
    else controls();
  }
  el("rating-guide").addEventListener("click",()=>el("rating-guide-menu").showModal());
  const formatScore=value=>new Intl.NumberFormat(state.locale,{minimumFractionDigits:1,maximumFractionDigits:1}).format(value);
  el("rating-board-open").addEventListener("click",()=>{
    if(!hasPremiumAccess()) return;
    el("rating-city").textContent=selectedCityLabel();
    const cityId=state.city.id ?? "x-"+normalize(state.city.name);
    const ratings=Object.entries(state.ratedProfiles || {})
      .filter(([id,entry])=>!state.blocked[id] && Number.isFinite(entry.value));
    const cities=new Map();
    for(const [,entry] of ratings){
      const totals=cities.get(entry.cityId) || {sum:0,count:0};
      totals.sum+=entry.value;
      totals.count++;
      cities.set(entry.cityId,totals);
    }
    el("rating-averages").replaceChildren(...[...cities].map(([id,totals])=>{
      const item=document.createElement("li");
      const city=citiesById.get(id);
      const label=city ? localizedCity(city) : String(id).replace(/^x-/,"");
      item.textContent=label+" · "+formatScore(totals.sum/totals.count)+" / 10 · "+t("ratingCount")(totals.count);
      return item;
    }));
    const rows=ratings
      .filter(([,entry])=>entry.cityId===cityId)
      .sort(([,a],[,b])=>b.value-a.value || b.sentAt-a.sentAt)
      .flatMap(([id,entry])=>{
        const person=getProfile(id);
        return person ? [{person,entry}] : [];
      }).slice(0,10);
    el("rating-empty").hidden=rows.length>0;
    el("rating-ranking").replaceChildren(...rows.map(({person,entry})=>{
      const item=document.createElement("li");
      const button=document.createElement("button");
      button.type="button";
      button.className="secondary";
      const avatar=new Image();
      avatar.src=image(person.portrait || person.id);
      avatar.alt="";
      const name=document.createElement("span");
      name.textContent=(entry.sender || state.me?.name || "Pullzy")+" → "+person.name;
      const average=document.createElement("strong");
      average.textContent=formatScore(entry.value)+" / 10";
      button.append(avatar,name,average);
      button.addEventListener("click",()=>{
        el("rating-board").close();
        openProfileDetails(person.id);
      });
      item.append(button);
      return item;
    }));
    el("rating-board").showModal();
  });
  handle.addEventListener("keydown",event=>{
    if(!/^[0-9]$/.test(event.key)) return;
    event.preventDefault();
    const value=Number(event.key)||10;
    decide(value>=6,false,value);
  });

  document.addEventListener("click",event=>{
    const control=event.target.closest("button,a");
    if(window.ZippyDepth || !control || control.disabled || motion.matches || control===handle || control.id==="entry-pull") return;
    const scale=control.matches(".icon,.tab-mark,.bottom-nav button") ? .88 : .97;
    control.animate?.([{scale:1},{scale},{scale:1}],{duration:225,easing:"ease-out"});
  });
  window.ZippyEdition={project,score,record,undo,screen,fillSocial,readSocial,validateSocial,renderSocial};
  controls();
  screen(activeScreen);
  updateLanguage();
}
