"use strict";

// The ruby beside a name, what it means when you touch it, and the two tiles on your own profile. Rules live in ruby-core.js.
for(const [locale,copy] of Object.entries({
  tr:{ruName:"Yakut",ruMark:"Yakut işareti, örnek",ruSample:"Yakut · örnek",ruOwn:"Yakut · demo",ruGet:"Yakut al",ruGetSub:"Yüzünü doğrula",ruHave:"Demo işaretin profilinde",ruVoice:"Sesin",ruVoiceAdd:"15 saniyede kendini tanıt",ruVoiceHave:n=>n+" sn · dinle",
    ruTitle:"Yakut ne demek?",ruLead:"Fotoğraflardaki kişiyle yazışan kişi aynı demek. Yakut’u, yüzünü kısa bir selfie videosuyla doğrulayan alır.",
    ruBot:name=>name+" bir demo bot. İşaret burada örnek olarak duruyor, kimse gerçekten doğrulanmadı.",ruMine:"Bu bir demo. Adımları tamamladın ama gerçek bir doğrulama yapılmadı, o yüzden işaretinde “demo” yazar.",ruNone:"Mesajlaşmak için bir kez gerekiyor. Kaydırmak ve eşleşmek herkese açık.",ruOk:"Tamam",ruDrop:"İşaretimi kaldır"},
  en:{ruName:"Ruby",ruMark:"Ruby mark, example",ruSample:"Ruby · example",ruOwn:"Ruby · demo",ruGet:"Get a ruby",ruGetSub:"Check your face",ruHave:"Your demo mark is on your profile",ruVoice:"Your voice",ruVoiceAdd:"Introduce yourself in 15 seconds",ruVoiceHave:n=>n+" s · listen",
    ruTitle:"What is a ruby?",ruLead:"The person writing is the person in the photos. You get a ruby by checking your face with a short selfie video.",
    ruBot:name=>name+" is a demo bot. The mark is here as an example, nobody was really checked.",ruMine:"This is a demo. You finished the steps but no real check took place, so your mark says “demo”.",ruNone:"You need it once to send messages. Swiping and matching are open to everyone.",ruOk:"Okay",ruDrop:"Remove my mark"}
})) Object.assign(window.ZippySocial[locale],copy);

window.PullzyRuby=(()=>{
  const core=window.PullzyRubyCore,dialog=el("ruby-info"),body=el("ruby-info-body");
  const shines=person=>core.shines(person.castKey || person.id,{writes:Boolean(state.matches[person.id])});
  const node=(tag,className,text)=>Object.assign(document.createElement(tag),{className,textContent:text || ""});
  const action=(text,className,click)=>{const made=node("button",className,text);made.type="button";made.addEventListener("click",click);return made;};
  let about=null;
  function open(person=null){
    about=person;
    const mine=window.PullzyFace.checked(),parts=[node("p","",t("ruLead")),node("p","ruby-honest",person ? t("ruBot")(person.name) : t(mine ? "ruMine" : "ruNone"))];
    if(!mine) parts.push(action(t("ruGet"),"primary",()=>{dialog.close();window.PullzyFace.open(paint);}));
    else parts.push(action(t("ruOk"),"primary",()=>dialog.close()));
    body.replaceChildren(...parts);
    if(!dialog.open) dialog.showModal();
  }
  // One mark per place: beside the name on the card, in the profile and in the chat.
  function mark(id,person){
    const button=el(id);
    button.hidden=!person || !shines(person);
    if(button.hidden) return;
    button.setAttribute("aria-label",t("ruMark"));
    button.onclick=()=>open(person);
  }
  function paint(){
    const mine=window.PullzyFace.checked(),voice=state.voiceHello;
    el("own-ruby").hidden=!mine;
    el("own-ruby-label").textContent=t("ruOwn");
    const ruby=el("face-open"),sound=el("hello-open");
    ruby.classList.toggle("is-on",mine);sound.classList.toggle("is-on",Boolean(voice));
    ruby.querySelector("strong").textContent=t(mine ? "ruOwn" : "ruGet");ruby.querySelector("small").textContent=t(mine ? "ruHave" : "ruGetSub");
    sound.querySelector("strong").textContent=t("ruVoice");sound.querySelector("small").textContent=voice ? t("ruVoiceHave")(voice.seconds) : t("ruVoiceAdd");
  }
  el("face-open").addEventListener("click",()=>open());
  return {mark,paint,open,shines};
})();
updateLanguage();
