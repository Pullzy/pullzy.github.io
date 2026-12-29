"use strict";

// Quick profile: one screen, every answer skippable. Who you want to see decides whose portraits wait on the rail.
for(const [locale,copy] of Object.entries({
  tr:{quickTitle:"Hızlı profil",quickCopy:"Bir dakika sürmez. Yaşın dışında hepsini boş bırakabilirsin.",quickNear:"Konumumu kullan",quickAgeMissing:"Yaşını yazman gerekiyor.",quickName:"Adın",quickNameHint:"Misafir",quickAge:"Yaşın",
    quickYounger:"Bir yaş azalt",quickOlder:"Bir yaş artır",quickMe:"Ben",quickSee:"Kimi görmek istersin?",quickIntent:"Ne arıyorsun?",quickInterests:"İlgi alanların",quickUpTo:"en çok üç",
    quickPhoto:"Fotoğraf ekle",quickPhotoChange:"Fotoğrafı değiştir",quickPhotoBad:"Bu dosya açılamadı. JPG, PNG veya WebP dene.",
    quickGo:"Askıyı aç",quickSkip:"Seçmeden geç",quickAdult:"Bilgilerin yalnızca bu cihazda saklanır. Devam ederek 18 yaşını doldurduğunu ve koşulları kabul ettiğini söylüyorsun.",quickAgeBad:"Pullzy 18 yaş ve üstü için.",quickGuest:"Misafir",
    quickWaiting:(count,city)=>city+" askısında "+count+" demo kişi"},
  en:{quickTitle:"Quick profile",quickCopy:"Under a minute. Only your age is required.",quickNear:"Use my location",quickAgeMissing:"Please enter your age.",quickName:"Your name",quickNameHint:"Guest",quickAge:"Your age",
    quickYounger:"One year less",quickOlder:"One year more",quickMe:"I am",quickSee:"Who would you like to see?",quickIntent:"What are you after?",quickInterests:"Your interests",quickUpTo:"up to three",
    quickPhoto:"Add a photo",quickPhotoChange:"Change the photo",quickPhotoBad:"Couldn’t open that file. Try a JPG, PNG or WebP.",
    quickGo:"Open the rail",quickSkip:"Skip the choices",quickAdult:"Your details stay on this device. By continuing you confirm that you are 18 or older and accept the terms.",quickAgeBad:"Pullzy is for people aged 18 and over.",quickGuest:"Guest",
    quickWaiting:(count,city)=>count+" demo people on the "+city+" rail"}
})) Object.assign(window.ZippySocial[locale],copy);

// Demo people that fit an audience, in rail order. The ready screen uses it too.
const railPeople=audience=>demoPeople(state.city).filter(person=>audienceIncludes(audience,person.identity) && canShowProfile(person.id));

window.PullzyQuick=(()=>{
  const core=window.PullzyQuickCore,fan=el("quick-fan");
  let draft=null,shown="";
  const wanted=()=>draft.audience.length ? draft.audience : ["all"];

  // `arrive` brings the screen in its own way; without it the screen simply opens.
  function open(arrive){
    draft=core.start(state.me);
    draft.guest=t("quickGuest");
    if(draft.name===draft.guest) draft.name="";
    shown="";
    el("quick-name").value=draft.name;
    el("quick-name").placeholder=t("quickNameHint");
    el("quick-age").value=draft.age;
    el("quick-age").max=maximumProfileAge;
    el("quick-error").textContent="";
    paint();
    if(arrive) arrive(); else show("quick");
  }
  function chips(target,group,keys,chosen,pick){
    if(!el(target).children.length || el(target).dataset.locale!==state.locale){
      el(target).dataset.locale=state.locale;
      el(target).replaceChildren(...keys.map(key=>{
        const chip=document.createElement("button");
        chip.type="button";chip.className="quick-chip";chip.dataset.choice=key;chip.textContent=localChoice(group,key);
        chip.addEventListener("click",()=>{pick(key);paint();});
        return chip;
      }));
    }
    for(const chip of el(target).children) chip.setAttribute("aria-pressed",String(chosen.includes(chip.dataset.choice)));
  }
  function paint(){
    chips("quick-identity","identity",["woman","man","nonbinary"],[draft.identity],key=>{draft.identity=core.pickOne(draft.identity,key);});
    chips("quick-audience","audience",["woman","man","nonbinary","all"],draft.audience,key=>{draft.audience=core.pickAudience(draft.audience,key);});
    chips("quick-intent","intent",["date","conversation","open"],[draft.intent],key=>{draft.intent=core.pickOne(draft.intent,key);});
    chips("quick-interests","interests",window.ZippyChoices.interests.map(row=>row[0]),draft.interests,key=>{draft.interests=core.pickInterest(draft.interests,key);});
    for(const chip of el("quick-interests").children) chip.disabled=draft.interests.length>=core.maxInterests && !draft.interests.includes(chip.dataset.choice);
    el("quick").style.setProperty("--answered",core.answered(draft).toFixed(2));
    el("quick-photo-label").textContent=t(draft.photo ? "quickPhotoChange" : "quickPhoto");
    const own=draft.photo;
    el("quick-self").style.backgroundImage=own ? "url("+own+")" : "";
    el("quick-self").textContent=own ? "" : (draft.name.trim()[0] || t("quickGuest")[0]).toLocaleUpperCase(state.locale);
    paintFan();
  }
  function paintFan(){
    const key=wanted().join();
    if(shown===key+state.locale) return;
    shown=key+state.locale;
    const people=railPeople(wanted());
    el("quick-count").textContent=t("quickWaiting")(people.length,state.city?.name || citiesById.get(state.city?.id)?.[1] || "İzmir");
    fan.replaceChildren(...people.slice(0,5).map((person,index)=>{
      const photo=document.createElement("img");
      photo.src=image(person.portrait || person.id);photo.alt="";photo.decoding="async";
      photo.style.setProperty("--i",index-2);
      return photo;
    }));
  }
  // Without a photo the profile still needs a picture for the match scene: the initial on velvet.
  function monogram(letter){
    const canvas=document.createElement("canvas");
    canvas.width=600;canvas.height=750;
    const context=canvas.getContext("2d");
    for(let x=0;x<600;x++){
      const fold=Math.sin(x/17)*.5+Math.sin(x/41)*.3;
      context.fillStyle="rgb("+Math.round(92+fold*40)+","+Math.round(20+fold*11)+","+Math.round(47+fold*20)+")";
      context.fillRect(x,0,1,750);
    }
    const light=context.createRadialGradient(300,250,20,300,330,520);
    light.addColorStop(0,"#ffb99a3d");light.addColorStop(1,"#12040ad9");
    context.fillStyle=light;context.fillRect(0,0,600,750);
    context.strokeStyle="#e9b895";context.lineWidth=3;
    context.beginPath();context.arc(300,350,168,0,Math.PI*2);context.stroke();
    context.fillStyle="#f7e2cb";context.textAlign="center";context.textBaseline="middle";
    context.font="200px "+(getComputedStyle(el("quick-title")).fontFamily || "serif");
    context.fillText(letter,300,358);
    return canvas.toDataURL("image/jpeg",.86);
  }
  function save(skip){
    if(skip){const {age}=draft;draft={...core.start(state.me),age};draft.guest=t("quickGuest");}
    const letter=(draft.name.trim()[0] || draft.guest[0]).toLocaleUpperCase(state.locale);
    const redraw=!draft.photo && (!state.me || state.me.drawn);
    const me=core.build(draft,{me:redraw && state.me ? {...state.me,photos:[]} : state.me,adult:isSupportedAdultAge,photo:monogram(letter)});
    if(!me){
      el("quick-error").textContent=t(draft.age==="" ? "quickAgeMissing" : "quickAgeBad");
      window.PullzyFit?.reveal(el("quick-age"));
      el("quick-age").focus();
      return;
    }
    me.drawn=redraw;
    // A first profile is remembered here, as the line under the button says; Settings can clear it.
    if(!state.me) state.rememberProfile=true;
    state.me=me;
    currentId=null;
    window.PullzyQuick.changed?.();
    persist();
    show("deck");
  }
  el("quick-name").addEventListener("input",event=>{draft.name=event.target.value;paint();});
  el("quick-age").addEventListener("input",event=>{draft.age=event.target.value;el("quick-error").textContent="";});
  for(const [id,by] of [["quick-younger",-1],["quick-older",1]]) el(id).addEventListener("click",()=>{
    const age=Math.max(minimumProfileAge,Math.min(maximumProfileAge,(Number(draft.age) || 25)+by));
    el("quick-age").value=draft.age=age;
    el("quick-error").textContent="";
  });
  el("quick-photo").addEventListener("change",async event=>{
    const file=event.target.files[0];
    event.target.value="";
    if(!file) return;
    try{
      const bitmap=await createImageBitmap(file),scale=Math.max(600/bitmap.width,750/bitmap.height);
      const canvas=document.createElement("canvas");
      canvas.width=600;canvas.height=750;
      canvas.getContext("2d").drawImage(bitmap,(600-bitmap.width*scale)/2,(750-bitmap.height*scale)*.35,bitmap.width*scale,bitmap.height*scale);
      draft.photo=canvas.toDataURL("image/jpeg",.82);
      el("quick-error").textContent="";
    }catch{el("quick-error").textContent=t("quickPhotoBad");}
    paint();
  });
  el("quick-form").addEventListener("submit",event=>{event.preventDefault();save(false);});
  el("quick-skip").addEventListener("click",()=>save(true));
  el("quick-back").addEventListener("click",()=>show(hasCompleteProfile() ? "home" : "intro"));
  el("quick-near").addEventListener("click",()=>offerEntryLocation(()=>{shown="";paintFan();}));
  el("ready-return").addEventListener("click",()=>state.me?.quick ? open() : openSetup("ready",2));
  return {open};
})();
updateLanguage();
