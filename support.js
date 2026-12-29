"use strict";

const supportCopy = {
  tr:{
    connectionHub:"Bağlar",connectionNav:"Bağlar",profileNav:"Profil",supportNav:"Destek",supportTitle:"İlişki desteği",
    keepZipping:"Keşfe devam",oneMoreChance:"Bir şans daha",sealHelp:"Aşk Mührü nasıl çalışır?",
    supportIntro:"Yaşadığını seç, birlikte bakalım. Sana uygun bir mesaj taslağı çıkarırız, göndermek sana kalır. Profesyonel terapinin yerini tutmaz.",
    supportBook:"Destek randevusu",supportMode:"Katılım",soloSupport:"Bireysel",coupleSupport:"Birlikte",
    supportPartner:"Eşleşmen",supportTopic:"Konuşmak istediğin konu",topicTalk:"İletişim",topicTrust:"Güven",topicBounds:"Sınırlar",
    topicFirst:"Tanışma süreci",topicConflict:"Anlaşmazlık",supportDay:"Gün",supportTime:"Saat",supportChannel:"Görüşme biçimi",
    supportText:"Yazışma",supportVideo:"Görüntülü görüşme",supportApply:"Randevuyu kaydet",
    supportInvite:"Katılım daveti gönder",supportInviteSent:"İlişki desteğine katılım daveti gönderildi.",
    supportAccepted:"Demo eşleşmen daveti kabul etti.",supportPending:"Demo eşleşmenin yanıtı bekleniyor.",
    supportNoMatch:"Birlikte katılmak için önce bir eşleşme gerekli.",supportPickMatch:"Eşleşme seç",
    supportFuture:"İleri bir gün ve saat seç.",supportSaved:"Demo randevusu kaydedildi. Uzmanlara gönderilmez.",
    supportDuplicate:"Bu saatte zaten bir demo randevun var.",supportEnter:"Demo oturumunu aç",
    supportCancel:"Randevuyu iptal et",coachOnDevice:"Cihaz içi yapay zekâ koçu",coachFallback:"Demo koçu · Hazır egzersizler ve örnek yanıtlar",
    
    cameraPreview:"Kamera önizlemesi",cameraNote:"Görüntü yalnızca sende görünür. Bu demo canlı bir uzmana veya eşleşmene bağlanmaz.",
    cameraToggle:"Kamerayı aç veya kapat",cameraError:"Kamera açılamadı.",profileEmpty:"Profilini oluşturarak başlayabilirsin."
  },
  en:{
    connectionHub:"Connections",connectionNav:"Connect",profileNav:"Profile",supportNav:"Support",supportTitle:"Relationship support",
    keepZipping:"Keep zipping",oneMoreChance:"One more chance",sealHelp:"How does Love Seal work?",
    supportIntro:"Pick what’s going on and we’ll look at it together. You get a message draft; sending it is up to you. It doesn’t replace professional therapy.",
    supportBook:"Book support",supportMode:"Attend",soloSupport:"On my own",coupleSupport:"Together",
    supportPartner:"Your match",supportTopic:"What would you like to discuss?",topicTalk:"Communication",topicTrust:"Trust",topicBounds:"Boundaries",
    topicFirst:"Early dating",topicConflict:"Disagreements",supportDay:"Day",supportTime:"Time",supportChannel:"Session format",
    supportText:"Messaging",supportVideo:"Video",supportApply:"Save appointment",
    supportInvite:"Send participation invite",supportInviteSent:"Sent an invitation to join relationship support.",
    supportAccepted:"Your demo match accepted the invitation.",supportPending:"Waiting for your demo match to respond.",
    supportNoMatch:"You need a match to attend together.",supportPickMatch:"Select a match",
    supportFuture:"Choose a future date and time.",supportSaved:"Sample appointment saved. It won’t be sent to a professional.",
    supportDuplicate:"You already have a demo appointment at this time.",supportEnter:"Open demo session",
    supportCancel:"Cancel appointment",coachOnDevice:"On-device AI coach",coachFallback:"Demo coach · Guided exercises and sample replies",
    
    cameraPreview:"Camera preview",cameraNote:"Only you can see this preview. The demo doesn’t connect to a professional or your match.",
    cameraToggle:"Toggle camera",cameraError:"Couldn’t start the camera.",profileEmpty:"You can start by creating your profile."
  }
};
Object.assign(supportCopy.tr,{
  aboutLabel:"Kiminle ilgili?",aboutNobody:"Genel",situationLabel:"Ne yaşıyorsun?",coachTopics:"Konulara dön",
  coachFallback:"Hazır rehber · Yazdıkların bu cihazda kalır",coachHeard:"Anlattığın için teşekkürler. Taslakları kendi sözlerine çevirebilir ya da konuya başka taraftan bakabiliriz.",
  coachPlaceholder:"Kendi cümlelerinle anlat…",coachOther:"Başka bir yanıt seç",coachStep:"Küçük adım:",
  needBounds:"Sınır koymak",needHeard:"Anlaşılmak",needClear:"Ne olduğunu netleştirmek",
  draftTitle:"Böyle yazabilirsin",draftSoft:"Yumuşak",draftClear:"Net",draftUse:"Sohbete taşı",draftCopy:"Kopyala",
  draftReady:"Taslak mesaj kutunda. Göndermek sana kalmış.",draftCopied:"Kopyalandı.",draftNotCopied:"Kopyalanamadı.",
  togetherTitle:"Birlikte cevaplayın",togetherStart:"Birlikte cevaplayın",togetherWith:name=>name+" ile birlikte cevaplayın",togetherHint:"Aynı soruyu ayrı ayrı cevaplayın, cevaplar birlikte açılsın.",
  togetherExplain:name=>name+" kabul ederse ikiniz de aynı soruyu ayrı ayrı cevaplarsınız. Cevaplar birlikte açılır, kimse önce görmez.",togetherInvite:name=>name+" adlı kişiyi davet et",
  togetherWaiting:name=>name+" bekleniyor…",togetherJoined:name=>name+" katıldı. (Demo eşleşme, cevapları örnektir.)",togetherAsk:name=>name+" de cevaplıyor. Seçmeden önce onunkini göremezsin.",
  togetherYou:"Sen",togetherSame:"Aynı yerdesiniz. Bunu küçük bir anlaşmaya çevirmek kolay.",togetherDiffer:"Farklı cevaplar verdiniz ama ikisi bir arada olabilir. Haklı olan yok, iki ihtiyaç var.",
  togetherNext:"Sıradaki soru",togetherDone:"Bütün soruları birlikte cevapladınız.",togetherAgain:"Baştan başla",
  pactTitle:"Küçük anlaşma",pactKeep:"Bunu deneyelim",pactKept:"Kaydedildi",pactWith:name=>name+" ile denediğiniz",pactGood:"İşe yaradı",pactChange:"Değiştirelim",pactGoodDone:"Güzel. Bunu ona da söyle, hoşuna gider.",
  pendingText:name=>name+" için kararın değişmediyse devam edebilirsin."
});
Object.assign(supportCopy.en,{
  aboutLabel:"Who is it about?",aboutNobody:"General",situationLabel:"What’s going on?",coachTopics:"Back to topics",
  coachFallback:"Prepared guide · What you write stays on this device",coachHeard:"Thanks for telling me. You can put the drafts in your own words, or we can look at it from another side.",
  coachPlaceholder:"Tell it in your own words…",coachOther:"Pick another answer",coachStep:"Small step:",
  needBounds:"Setting a boundary",needHeard:"Being understood",needClear:"Clearing up what happened",
  draftTitle:"You could write",draftSoft:"Gentle",draftClear:"Clear",draftUse:"Put in the chat",draftCopy:"Copy",
  draftReady:"The draft is in your message box. Sending it is up to you.",draftCopied:"Copied.",draftNotCopied:"Couldn’t copy.",
  togetherTitle:"Answer together",togetherStart:"Answer together",togetherWith:name=>"Answer together with "+name,togetherHint:"Answer the same question separately and open the answers together.",
  togetherExplain:name=>"If "+name+" agrees, you both answer the same question separately. The answers open together; nobody sees them first.",togetherInvite:name=>"Invite "+name,
  togetherWaiting:name=>"Waiting for "+name+"…",togetherJoined:name=>name+" joined. (A demo match, the answers are samples.)",togetherAsk:name=>name+" is answering too. You can’t see it until you choose.",
  togetherYou:"You",togetherSame:"You’re in the same place. Easy to turn into a small agreement.",togetherDiffer:"Different answers, but both can fit. Nobody is right here, there are two needs.",
  togetherNext:"Next question",togetherDone:"You’ve answered every question together.",togetherAgain:"Start again",
  pactTitle:"Small agreement",pactKeep:"Let’s try this",pactKept:"Saved",pactWith:name=>"What you’re trying with "+name,pactGood:"It worked",pactChange:"Change it",pactGoodDone:"Nice. Tell them too, they’ll like it.",
  pendingText:name=>"If you’ve made up your mind about "+name+", you can go on."
});
for(const [locale,copy] of Object.entries(supportCopy)) Object.assign(window.ZippySocial[locale],copy);
for(const [locale,labels] of Object.entries({
  de:["Kontakte","Profil","Hilfe","Weiter entdecken","Kontakte"],fr:["Rencontres","Profil","Soutien","Continuer à découvrir","Liens"],es:["Conexiones","Perfil","Apoyo","Seguir explorando","Vínculos"]
})){
  const [connectionHub,profileNav,supportNav,keepZipping,connectionNav] = labels;
  Object.assign(window.ZippySocial[locale],{connectionHub,profileNav,supportNav,keepZipping,connectionNav});
}

const guidedTools = {
  tr:{
    coachExercise:"Onun gözünden bak",perspective:"Aynı olayı onun ağzından iki cümleyle anlat: ne gördü, ne hissetmiş olabilir? Bu bir tahmin, doğru olması gerekmiyor. Şimdi o tahmini açık bir soruya çevir. Kendi hissin de yerinde duruyor, birini anlamak ona hak vermek değildir.",
    openQuestion:"Şu an hangisine ihtiyacın daha yakın: anlaşılmak, bir sınır koymak, yoksa ne olduğunu netleştirmek?"
  },
  en:{
    coachExercise:"See it from their side",perspective:"Tell the same event in two sentences as they would: what did they see, what might they have felt? It’s a guess and doesn’t have to be right. Now turn that guess into an open question. Your own feeling still counts; understanding someone isn’t the same as agreeing.",
    openQuestion:"What would help most right now: feeling heard, setting a boundary, or clarifying what happened?"
  }
};
for(const [locale,copy] of Object.entries(guidedTools)) Object.assign(window.ZippySocial[locale],copy);
const safetyReply = [
  "Kendini tehlikede hissediyorsan önce güvenli bir yere geçmeyi ve güvendiğin birine ulaşmayı düşün. Acil tehlike varsa bulunduğun yerdeki acil yardım hizmetini ara. Bu sohbet kriz desteği sunmaz.",
  "If you feel unsafe, prioritize getting to a safe place and reaching someone you trust. Contact your local emergency services if there is immediate danger. This chat doesn’t provide crisis support."
];
const supportCore=window.PullzySupportCore;
// about: whose chat this is about. key: the open situation. pending: what they meant to do before coming here.
const coach = {about:null,key:null,choice:null,pending:null,history:[],model:null,sending:false,revision:0,stream:null};
const supportIntake = el("support-intake");
const availablePartners = ()=>Object.keys(state.matches).filter(id=>canChatWith(id) && getProfile(id));
const partnerSelect = el("support-partner");
const coupleMode = ()=>el("support-mode").value==="couple";
function partnerReady(id){
  return Boolean(id && availablePartners().includes(id) && state.support.consent[id] && state.support.consent[id]<=Date.now());
}
function renderSupportForm(){
  const couple = coupleMode();
  const previous = partnerSelect.value;
  const first = document.createElement("option");
  first.value="";
  first.textContent=t("supportPickMatch");
  const partners = availablePartners();
  partnerSelect.replaceChildren(first,...partners.map(id=>{
    const option = document.createElement("option");
    option.value=id;option.textContent=getProfile(id).name;
    return option;
  }));
  partnerSelect.value = partners.includes(previous) ? previous : partners.includes(coach.about) ? coach.about : "";
  const id = partnerSelect.value;
  const consent = el("support-consent");
  consent.hidden=!couple;
  consent.textContent = !partners.length ? t("supportNoMatch") : partnerReady(id) ? t("supportAccepted") :
    state.support.consent[id] ? t("supportPending") : "";
  el("support-partner-wrap").hidden=!couple;
  el("support-invite").hidden=!couple || !id || Boolean(state.support.consent[id]);
  el("support-submit").disabled=couple && !partnerReady(id);
  el("support-submit").textContent=t("supportApply");
}
function showIntake(){
  supportIntake.hidden=!supportIntake.hidden;
  el("support-book").setAttribute("aria-expanded",String(!supportIntake.hidden));
  el("support-book").textContent=t(supportIntake.hidden ? "supportBook" : "pageBack");
  if(supportIntake.hidden) return;
  el("support-mode").value="solo";
  el("support-status").textContent="";
  renderSupportForm();
  el("support-mode").focus();
}
function stopCamera(){
  for(const track of coach.stream?.getTracks()||[]) track.stop();
  coach.stream=null;
  el("support-video").srcObject=null;
}
function renderAppointments(){
  const list=el("support-appointments");
  list.replaceChildren(...state.support.appointments.slice().sort((a,b)=>a.when-b.when).map(item=>{
    const row=document.createElement("article");
    row.className="support-appointment";
    const title=document.createElement("strong");
    title.textContent=new Intl.DateTimeFormat(state.locale,{dateStyle:"medium",timeStyle:"short"}).format(item.when);
    const detail=document.createElement("p");
    const partner=item.partner && getProfile(item.partner);
    detail.textContent=[t(item.partner ? "coupleSupport" : "soloSupport"),t(item.channel==="video" ? "supportVideo" : "supportText"),partner?.name].filter(Boolean).join(" · ");
    const enter=document.createElement("button");
    enter.type="button";enter.className="secondary";enter.textContent=t("supportEnter");
    enter.disabled=Boolean(item.partner && !partnerReady(item.partner));
    enter.addEventListener("click",()=>{
      stopCamera();
      if(item.channel==="video") el("support-camera").hidden=false;
      else openRoom(({communication:"stuck",trust:"trust",boundaries:"bounds",first:"date",conflict:"argue"})[item.topic],item.partner);
    });
    const cancel=document.createElement("button");
    cancel.type="button";cancel.className="quiet";cancel.textContent=t("supportCancel");
    cancel.addEventListener("click",()=>{
      state.support.appointments=state.support.appointments.filter(entry=>entry.id!==item.id);
      persist();
      renderAppointments();
    });
    row.append(title,detail,enter,cancel);
    return row;
  }));
}
el("support-book").addEventListener("click",showIntake);
el("support-mode").addEventListener("change",renderSupportForm);
partnerSelect.addEventListener("change",renderSupportForm);
document.querySelectorAll("[data-support-match]").forEach(button=>button.addEventListener("click",()=>{
  if(availablePartners().includes(sessionMatch)) window.ZippySupport.open({about:sessionMatch});
}));
function invitePartner(id){
  if(!availablePartners().includes(id) || state.support.consent[id]) return 0;
  const now=Date.now(),due=now+1800;
  state.support.consent[id]=due;
  state.matches[id].messages.push({side:"me",supportInvite:true,sentAt:now});
  state.matches[id].lastChatActivity=now;
  enqueueBotReply(state.matches[id],{due,entry:{side:"bot",reply:["Olur, birlikte bakalım.","Sure, let’s look at it together."]}});
  persist();
  return due-now;
}
el("support-invite").addEventListener("click",()=>{
  const wait=invitePartner(partnerSelect.value);
  renderSupportForm();
  if(wait) setTimeout(()=>{if(activeScreen==="support") renderSupportForm();},wait+50);
});
supportIntake.addEventListener("submit",event=>{
  event.preventDefault();
  const partner=coupleMode() ? partnerSelect.value : null;
  if(coupleMode() && !partnerReady(partner)) return;
  const topic=el("support-topic").value;
  const when=Date.parse(el("support-date").value+"T"+el("support-time").value);
  const status=el("support-status");
  if(!Number.isFinite(when) || when<=Date.now()){status.textContent=t("supportFuture");return;}
  if(state.support.appointments.some(item=>item.when===when)){status.textContent=t("supportDuplicate");return;}
  state.support.appointments.push({id:Date.now().toString(36),when,topic,partner,channel:el("support-channel").value});
  persist();
  status.textContent=t("supportSaved");
  renderAppointments();
});
const say=line=>Array.isArray(line) ? line[langIndex()] : line;
const later=(run,wait=420)=>{const revision=coach.revision;setTimeout(()=>{if(revision===coach.revision && activeScreen==="support") run();},wait);};
function addCoachLine(text,own){
  const row=document.createElement("p");
  row.className="chat-bubble "+(own ? "from-me" : "from-bot");
  row.textContent=text;
  addToLog(row);
}
function addToLog(row){
  const log=el("coach-log");
  log.append(row);
  // The top of a new card matters more than its end.
  log.scrollTop=row.offsetHeight>log.clientHeight*.7 ? row.offsetTop-log.offsetTop-8 : log.scrollHeight;
}
function offer(choices){
  const row=el("coach-choices"),held=row.contains(document.activeElement);
  row.replaceChildren(...choices.map(([label,run])=>{
    const button=document.createElement("button");
    button.type="button";button.textContent=say(label);
    button.addEventListener("click",()=>{if(!coach.sending) run(say(label));});
    return button;
  }));
  row.hidden=!choices.length;
  if(held) (row.firstChild || el("coach-log")).focus({preventScroll:true});
}
// A draft goes into the message box of the chat. Nothing is sent from here.
function useDraft(text){
  const id=coach.about;
  if(!id || !canChatWith(id)){
    navigator.clipboard?.writeText(text).then(()=>toast(t("draftCopied")),()=>toast(t("draftNotCopied")));
    return;
  }
  openMatch(id,false);
  el("message").value=text;
  el("message").focus();
  // Show how the draft begins, not how it ends.
  el("message").setSelectionRange(0,0);el("message").scrollLeft=0;
  toast(t("draftReady"));
}
function draftButton(text){
  const button=document.createElement("button");
  button.type="button";button.className="secondary";
  button.textContent=t(coach.about && canChatWith(coach.about) ? "draftUse" : "draftCopy");
  button.addEventListener("click",()=>useDraft(text));
  return button;
}
function openRoom(key,about=coach.about){
  coach.about=about && availablePartners().includes(about) ? about : null;
  coach.revision++;
  coach.history=[];coach.sending=false;coach.choice=null;
  el("support-home").hidden=true;
  el("coach-room").hidden=false;
  el("support-camera").hidden=true;
  stopCamera();
  el("coach-log").replaceChildren();
  el("coach-engine").textContent=t("coachFallback");
  el("coach-message").placeholder=t("coachPlaceholder");
  renderPending();
  prepareModel(coach.revision);
  if(key==="together") together();
  else openSituation(key || "stuck");
  el("coach-back").focus({preventScroll:true});
  el("support").scrollIntoView({block:"start"});
}
function closeRoom(){
  coach.revision++;coach.key=null;
  el("coach-room").hidden=true;
  el("support-home").hidden=false;
  renderHome();
}
function openSituation(key){
  const row=supportCore.situations[key],person=coach.about && getProfile(coach.about);
  coach.key=key;coach.choice=null;
  el("coach-title").textContent=say(row.title);
  if(person) addCoachLine(say(supportCore.noticed(supportCore.facts(state.matches[coach.about].messages),person.name)));
  addCoachLine(say(row.hear));
  ask();
}
function ask(){
  const row=supportCore.situations[coach.key];
  addCoachLine(say(row.ask));
  offer(row.choices.map(choice=>[choice.label,label=>{
    addCoachLine(label,true);
    offer([]);
    later(()=>advise(choice));
  }]));
}
function advise(choice){
  coach.choice=choice;
  addCoachLine(say(choice.view));
  const card=document.createElement("div");
  card.className="coach-card";
  const head=document.createElement("strong");
  head.textContent=t("draftTitle");
  card.append(head);
  for(const [kind,line] of [["draftSoft",choice.soft],["draftClear",choice.clear]]){
    const row=document.createElement("div"),name=document.createElement("small"),text=document.createElement("p");
    row.className="coach-draft";
    name.textContent=t(kind);text.textContent=say(line);
    row.append(name,text,draftButton(say(line)));
    card.append(row);
  }
  const step=document.createElement("p"),mark=document.createElement("b");
  step.className="coach-step";
  mark.textContent=t("coachStep");
  step.append(mark," "+say(choice.step));
  card.append(step);
  addToLog(card);
  follow();
}
function follow(){
  offer([
    [t("coachExercise"),label=>{addCoachLine(label,true);addCoachLine(t("perspective"));follow();}],
    [t("coachOther"),label=>{addCoachLine(label,true);ask();}],
    ...(coach.about ? [[t("togetherStart"),label=>{addCoachLine(label,true);together();}]] : []),
    [t("coachTopics"),closeRoom]
  ]);
}

// Both answer the same question on their own; the answers open together.
function together(){
  const id=coach.about,person=id && getProfile(id);
  if(!person) return;
  coach.key="together";
  el("coach-title").textContent=t("togetherTitle");
  if(!partnerReady(id)){
    addCoachLine(t("togetherExplain")(person.name));
    const wait=()=>{offer([]);addCoachLine(t("togetherWaiting")(person.name));
      const check=()=>partnerReady(id) ? askTogether(true) : later(check,300);later(check,300);};
    if(state.support.consent[id]) wait();
    else offer([[t("togetherInvite")(person.name),label=>{addCoachLine(label,true);if(invitePartner(id)) wait();}],[t("coachTopics"),closeRoom]]);
    return;
  }
  askTogether();
}
function askTogether(joined){
  const id=coach.about,name=getProfile(id).name,done=(state.support.together ||= {})[id] ||= [];
  const index=supportCore.pairs.findIndex((pair,at)=>!done.includes(at));
  if(joined) addCoachLine(t("togetherJoined")(name));
  if(index<0){
    addCoachLine(t("togetherDone"));
    offer([[t("togetherAgain"),()=>{state.support.together[id]=[];askTogether();}],[t("coachTopics"),closeRoom]]);
    return;
  }
  const pair=supportCore.pairs[index];
  addCoachLine(t("togetherAsk")(name)+"\n"+say(pair.ask));
  offer(pair.options.map((option,mine)=>[option.label,()=>{
    offer([]);
    const theirs=supportCore.partnerAnswer(id,index),{same,deal}=supportCore.compare(index,mine,theirs);
    done.push(index);persist();
    const card=document.createElement("div"),sides=document.createElement("div");
    card.className="coach-card";sides.className="coach-sides";
    for(const [who,answer] of [[t("togetherYou"),option.label],[name,pair.options[theirs].label]]){
      const side=document.createElement("p"),small=document.createElement("small");
      small.textContent=who;side.append(small,say(answer));sides.append(side);
    }
    card.append(sides);
    later(()=>{
      addToLog(card);
      later(()=>{
        const line=document.createElement("p"),keep=document.createElement("button"),row=document.createElement("div");
        addCoachLine(t(same ? "togetherSame" : "togetherDiffer"));
        const agree=document.createElement("div"),head=document.createElement("strong");
        agree.className="coach-card";head.textContent=t("pactTitle");line.className="coach-pact";line.textContent=say(deal);
        row.className="coach-pact-actions";
        keep.type="button";keep.className="primary";keep.textContent=t("pactKeep");
        keep.addEventListener("click",()=>{(state.support.pacts ||= {})[id]={deal,at:Date.now()};persist();keep.disabled=true;keep.textContent=t("pactKept");});
        row.append(keep,draftButton(say(deal)));
        agree.append(head,line,row);
        addToLog(agree);
        offer([[t("togetherNext"),()=>askTogether()],[t("coachTopics"),closeRoom]]);
      },500);
    },500);
  }]));
}

// What they were about to do stays one tap away.
function renderPending(){
  const bar=el("coach-pending"),pending=coach.pending,person=pending && getProfile(pending.id);
  bar.hidden=!person || !state.matches[pending.id];
  if(bar.hidden) return;
  bar.querySelector("span").textContent=t("pendingText")(person.name);
  const go=bar.querySelector("button");
  go.textContent=t(pending.action+"Action");
  go.onclick=()=>{coach.pending=null;bar.hidden=true;window.PullzyCounsel.proceed(pending.id,pending.action);};
}
function renderHome(){
  const people=Object.entries(state.matches).filter(([id,match])=>availablePartners().includes(id) && (match.messages.length || id===coach.about))
    .sort((a,b)=>(b[1].lastChatActivity || 0)-(a[1].lastChatActivity || 0)).slice(0,8).map(([id])=>id);
  if(!people.includes(coach.about)) coach.about=null;
  el("support-about").hidden=!people.length;
  el("support-faces").replaceChildren(...[null,...people].map(id=>{
    const button=document.createElement("button"),name=document.createElement("span");
    button.type="button";button.setAttribute("aria-pressed",String(coach.about===id));
    if(id){const face=new Image();face.src=image(getProfile(id).portrait || id);face.alt="";button.append(face);}
    else{const mark=document.createElement("i");mark.setAttribute("aria-hidden","true");mark.textContent="•••";button.append(mark);}
    name.textContent=id ? getProfile(id).name : t("aboutNobody");
    button.append(name);
    button.addEventListener("click",()=>{coach.about=id;renderHome();[...el("support-faces").children][[null,...people].indexOf(id)]?.focus({preventScroll:true});});
    return button;
  }));
  el("support-situations").replaceChildren(...supportCore.order.map(key=>{
    const button=document.createElement("button");
    button.type="button";button.textContent=say(supportCore.situations[key].title);
    button.addEventListener("click",()=>openRoom(key));
    return button;
  }));
  const person=coach.about && getProfile(coach.about);
  el("support-together").hidden=!person;
  if(person) el("support-together").querySelector("strong").textContent=t("togetherWith")(person.name);
  const pact=coach.about && state.support.pacts?.[coach.about],box=el("support-pact");
  box.hidden=!pact;
  if(!pact) return;
  box.querySelector("small").textContent=t("pactWith")(person.name);
  box.querySelector("p").textContent=say(pact.deal);
}
el("pact-good").addEventListener("click",()=>{delete state.support.pacts[coach.about];persist();renderHome();toast(t("pactGoodDone"));el("support-title").focus({preventScroll:true});});
el("pact-change").addEventListener("click",()=>{delete state.support.pacts[coach.about];persist();openRoom("together");});
el("support-together").addEventListener("click",()=>openRoom("together"));
el("coach-back").addEventListener("click",()=>{closeRoom();el("support-title").focus({preventScroll:true});});

async function prepareModel(revision){
  coach.model?.destroy?.();
  coach.model=null;
  const ai=window.LanguageModel;
  if(!ai) return;
  try{
    // Use only a model already available on the device. Do not trigger model downloads or send messages to a server.
    if(await ai.availability()!=="available" || revision!==coach.revision || activeScreen!=="support") return;
    const model=await ai.create({initialPrompts:[{role:"system",content:"You are a non-clinical relationship coach for adults. Stay culturally open and inclusive. Start by acknowledging the user’s perspective. Separate observations from assumptions and offer a plausible alternative without claiming to know anyone’s intentions. Suggest one small exercise or question that supports autonomy, consent and boundaries. Do not assume both people are equally responsible. Do not advise mutual confrontation when there is fear, coercion or abuse. Never diagnose, claim to be a therapist or pressure contact. In danger recommend immediate local help and personal safety. Keep answers under 130 words and reply in the user’s language when supported."}]});
    if(revision!==coach.revision || activeScreen!=="support"){model.destroy?.();return;}
    coach.model=model;
    el("coach-engine").textContent=t("coachOnDevice");
  }catch{}
}
el("coach-form").addEventListener("submit",async event=>{
  event.preventDefault();
  const input=el("coach-message"),message=input.value.trim();
  if(!message || coach.sending) return;
  input.value="";
  addCoachLine(message,true);
  // Someone in danger gets that answer first, never an exercise.
  if(supportCore.danger(message)){addCoachLine(say(safetyReply));coach.history.push({message});return;}
  const revision=coach.revision;
  if(coach.model){
    coach.sending=true;
    let answer="";
    try{answer=(await coach.model.prompt(message)).trim();}catch{}
    if(revision!==coach.revision) return;
    coach.sending=false;
    if(answer){coach.history.push({message,answer});addCoachLine(answer);return;}
  }
  const known=window.ZippyCinematic?.coachReply(normalize(message),coach.history,false),key=supportCore.read(message);
  coach.history.push({message});
  if(key && key!==coach.key){offer([]);later(()=>openSituation(key));}
  else if(known) addCoachLine(known);
  else if(coach.choice) {addCoachLine(t("coachHeard"));follow();}
  else {addCoachLine(t("openQuestion"));offer([["bounds",t("needBounds")],["argue",t("needHeard")],["uneasy",t("needClear")]].map(([next,label])=>[label,text=>{addCoachLine(text,true);offer([]);later(()=>openSituation(next));}]));}
});
el("camera-toggle").addEventListener("click",async()=>{
  if(coach.stream){stopCamera();return;}
  const video=el("support-video");
  try{
    const stream=await navigator.mediaDevices.getUserMedia({video:true,audio:false});
    if(activeScreen!=="support" || el("support-camera").hidden){for(const track of stream.getTracks()) track.stop();return;}
    coach.stream=stream;
    video.srcObject=stream;
  }catch{toast(t("cameraError"));}
});
window.ZippySupport={
  show(){
    renderAppointments();
    if(!supportIntake.hidden) renderSupportForm();
    if(el("coach-room").hidden) renderHome();
  },
  // about: a match. key: a situation to start with. pending: {id, action} they can still finish from here.
  open({about=null,key,pending=null}={}){
    coach.about=about;coach.pending=pending;
    show("support");
    if(key) openRoom(key,about);
    else closeRoom();
  },
  leave(){
    stopCamera();
    el("support-camera").hidden=true;
    coach.revision++;
    coach.model?.destroy?.();
    coach.model=null;
    coach.sending=false;
    coach.history=[];coach.pending=null;
    el("coach-room").hidden=true;
    el("support-home").hidden=false;
    el("coach-log").replaceChildren();
  },
  profile(){
    const profile=state.me;
    const avatar=el("profile-avatar");
    const cover=profilePhotos(profile)[0];
    avatar.hidden=!cover;
    el("profile-monogram").hidden=Boolean(cover);
    if(cover) avatar.src=cover;
    else avatar.removeAttribute("src");
    el("profile-monogram").textContent=profile?.name?.trim().slice(0,1).toLocaleUpperCase(state.locale)||"Z";
    el("profile-summary").textContent=profile ? profile.name+", "+profile.age : t("profileEmpty");
    el("profile-page-bio").textContent=profile?.bio||"";
    window.PullzyFace.profile();
    el("own-tags").replaceChildren(...(profile?.interests || []).map(key=>Object.assign(document.createElement("span"),{textContent:localChoice("interests",key)})));
  }
};
updateLanguage();
