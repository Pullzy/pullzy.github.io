"use strict";

// Double-key plan inside a chat. Rules live in plan-core.js; this file renders `viewFor` and plays the demo partner.
const planCopy={
  tr:{
    dkStart:"Ortak masanızı bulun",dkStartSub:"Gizlice seçin, ortak olan açılsın.",
    dkWait:"Anahtarın kilitte",dkWaitSub:name=>name+" bekleniyor",
    dkTheirTurn:name=>name+" anahtarını çevirdi",dkTheirTurnSub:"Sıra sende.",
    dkFound:"Ortak planınız var",dkFoundSub:"Fermuarı çek ve gör.",
    dkChoose:"Ortak seçenekleriniz",dkChooseSub:"Birini seçip onaya gönder.",
    dkNone:"Az farkla kaçtı",dkNoneSub:"Seçimleriniz yan yana. Bak ve öner.",dkFree:"Birlikte karar verin",dkFreeSub:"Bir yer ve saat öner.",
    dkPending:"Onay bekleniyor",dkOffer:name=>name+" bir plan önerdi",
    dkConfirmed:"Plan onaylandı",dkCancelled:"Plan iptal edildi",dkCancelledSub:"Yeni bir plan yapabilirsiniz.",
    dkPast:"Bu planın zamanı geçti",dkExpired:"Ortak günlerin süresi doldu",
    dkPickTitle:["Ne yapalım, nerede?","Hangi masalar?","Ne zaman?"],dkPickLead:name=>["İkiniz de seçene kadar gizli. Ortak çıkmazsa seçimleriniz yan yana açılır, "+name+" ile birbirinize uyabilirsiniz.","Aynı masayı ikiniz de seçerseniz teklifi açılır. İstersen boş bırak.","Ne kadar çok seçersen kesişme şansı o kadar artar."],
    dkNext:"Devam et",dkStep:(now,all)=>"Adım "+now+" / "+all,dkTables:"Masalar",dkSample:"Örnek mekân",dkOwnPlace:"Kendi yerimiz",dkTable:"Masa",dkTableOff:"Ortak günlerinizde teklif yok",dkOffer2:"Teklif",
    dkOfferOut:"Bu saatte teklif geçmiyor. Teklif: ",dkCode:"Ortak kodumuz",dkSafe:"Yakınınla paylaş",dkSafeText:(name,when,where)=>"Buluşma planım: "+name+" ile, "+when+(where ? ", "+where : "")+". Pullzy’de tanıştık. Geç kalırsam beni ara.",
    dkSafeCopied:"Plan metni kopyalandı. İstediğin kişiye yapıştırabilirsin.",dkSafeNo:"Bu cihazda paylaşım açılamadı.",dkSafeTip:"İlk buluşmada kalabalık bir yer seç, dönüşünü kendin ayarla.",
    dkKinds:"Ne yapalım?",dkAreas:"Hangi civarda?",dkAreasIn:city=>"Hangi civarda? · "+city,dkDays:"Hangi günler?",dkParts:"Günün hangi saatleri?",
    dkMissing:{kinds:"En az bir buluşma türü seç.",areas:"En az bir semt seç.",days:"En az bir gün seç.",parts:"En az bir zaman aralığı seç."},
    dkSummary:"Kilitlenecek seçimlerin",dkLocked:"Gizli tutulan seçimlerin",dkSummaryEmpty:"Henüz bir şey seçmedin.",dkTurn:"Anahtarımı çevir",dkOnlineNote:"Farklı ülkelerdesiniz, bu yüzden öneriler çevrim içi. Saatler senin saat dilimine göre.",
    dkWaitTitle:"Anahtarın kilitte.",dkWaitLead:name=>name+" seçimini yapınca, ortak bir şey varsa plan açılır. O zamana kadar sohbete devam edebilirsin.",dkTakeBack:"Seçimimi geri al",
    dkRevealTitle:"İki anahtar da döndü.",dkRevealLead:"Fermuarı yukarı çek, ortak planınızı aç.",dkPull:"Fermuarı yukarı çek ve ortak planı aç",dkOpenTap:"Dokunarak aç",
    dkOverlapTitle:"Ortak noktanız burada.",dkOverlapLead:"Yalnızca ikinizin de seçtiği seçenekler. Birini belirle, karşı taraf da onaylasın.",
    dkDeclinedNote:"Son öneri uymadı. Başka bir seçenek deneyin.",
    dkTime:"Saat",dkPlace:"Mekân · İsteğe bağlı",dkPlaceHint:"Örn. iskeledeki kahveci",dkCost:"Kişi başı tahmini tutar · İsteğe bağlı",dkCostHint:"Örn. 250 TL",
    dkSend:"Onayla ve gönder",dkSendChange:"Değişikliği onaya gönder",dkTimePast:"Bu saat geçti. İleri bir saat seç.",
    dkNoneTitle:"Bu kez ortak bir seçenek çıkmadı.",dkNoneLead:"Yeniden denerken birkaç seçenek daha eklemek işe yarar.",dkRetry:"Baştan seçelim",
    dkNearTitle:"Az farkla kaçtı.",dkNearLead:"Seçimleriniz yan yana. İkinizde de olanlar parlak.",dkNearBest:"En yakın ortak plan",dkNearSame:"Hepsi senin de seçtiklerin arasında.",dkNearDiff:(name,what)=>"Senden farkı: "+what+". "+name+" bunu seçmiş.",
    dkField:{kinds:"Ne",areas:"Nerede",days:"Gün",parts:"Saat",venues:"Masa"},dkFieldLow:{kinds:"ne yapacağınız",areas:"semt",days:"gün",parts:"saat"},dkYes:name=>"Bana uyar, "+name+" onaylasın",dkElse:"Başka bir şey öner",
    dkAskTitle:"Ne zaman gidelim?",dkAskWhat:"Ne önerirsin?",dkAskLead:name=>"Uymazsa "+name+" sana başka bir gün veya saat önerebilir.",dkAsk:()=>"Bu saati öner",dkWas:(name,what)=>"Sen "+what+" demiştin. "+name+" bunu soruyor, sana uyar mı?",dkOfferLead:"Sana uyar mı?",dkSee:"Bak ve yanıtla",dkSeeBoth:"Yan yana bak",
    dkOfferTitle:name=>name+" bunu öneriyor.",dkMineTitle:"Yanıt bekleniyor.",dkMineLead:name=>name+" uyarsa plan kesinleşir. Uymazsa sana başka bir gün veya saat önerir.",dkChangedLead:"Plan değişti. Kesinleşmesi için yeniden onay gerekiyor.",
    dkApprove:"Bana uyar, onayla",dkDecline:"Bu bana uymuyor",dkChange:"Değiştir",dkCancel:"Planı iptal et",dkCancelAsk:name=>"Plan iptal edilsin mi? "+name+" bilgilendirilir.",dkCancelYes:"Evet, iptal et",dkKeep:"Vazgeç",
    dkDoneTitle:"Plan kesinleşti.",dkDoneLead:"İkiniz de onayladınız.",dkApprovedYou:"Sen",dkApproved:"onayladı",dkNotYet:"bekliyor",
    dkReservation:"Mekân rezervasyonu",dkReservationNone:"Yapılmadı",dkEstimate:"Kişi başı tahmini",dkOnline:"Çevrim içi",dkWhen:"Zaman",dkWhere:"Yer",
    dkCancelledTitle:"Plan iptal edildi.",dkCancelledMine:"Planı sen iptal ettin.",dkCancelledTheirs:name=>name+" planı iptal etti.",
    dkPastTitle:"Bu planın zamanı geçti.",dkPastLead:"Yeni bir plan için ikiniz de yeniden seçebilirsiniz.",dkNew:"Yeni plan yap",
    dkDemoPlay:name=>"Demo · "+name+" ekranını dene",dkDemoBack:"Kendi ekranıma dön",dkDemoBanner:name=>"DEMO · "+name+" ekranı",
    dkEvent:{talked:(who,what)=>what+" · Masanızı birlikte seçin",turned:who=>who+" anahtarını çevirdi",overlap:()=>"İki anahtar da döndü. Ortak bir planınız var",nomatch:()=>"İki anahtar da döndü. Tam örtüşmedi, seçimleriniz yan yana",
      proposed:(who,what)=>who+" plan önerdi · "+what,changed:(who,what)=>who+" başka bir öneri yaptı · "+what,confirmed:(who,what)=>"Plan onaylandı · "+what,
      declined:who=>who+" için bu plan uygun değil",used:()=>"Ortak kodunuz mekân ekranında kullanıldı",cancelled:who=>who+" planı iptal etti"},
    dkKind:{coffee:"Kahve",walk:"Yürüyüş",dinner:"Akşam yemeği",culture:"Sergi veya film",music:"Canlı müzik",call:"Görüntülü sohbet",watch:"Aynı anda film",game:"Çevrim içi oyun"},
    dkPart:{noon:"Öğle",afternoon:"Öğleden sonra",evening:"Akşam"}
  },
  en:{
    dkStart:"Find your shared table",dkStartSub:"Choose in secret. Meet at the same table and the offer is yours.",
    dkWait:"Your key is in",dkWaitSub:name=>"Waiting for "+name,
    dkTheirTurn:name=>name+" turned their key",dkTheirTurnSub:"Your turn.",
    dkFound:"You have a plan in common",dkFoundSub:"Pull the zipper to see it.",
    dkChoose:"What you share",dkChooseSub:"Pick one and send it for approval.",
    dkNone:"So close",dkNoneSub:"See both choices and suggest one.",dkFree:"Decide together",dkFreeSub:"Suggest a place and a time.",
    dkPending:"Waiting for approval",dkOffer:name=>name+" suggested a plan",
    dkConfirmed:"Plan confirmed",dkCancelled:"Plan cancelled",dkCancelledSub:"You can make a new one.",
    dkPast:"This plan has passed",dkExpired:"The days you shared have passed",
    dkPickTitle:["What, and where?","Which tables?","When?"],dkPickLead:name=>["Secret until you’ve both chosen. If nothing matches, you and "+name+" see both lists and can meet halfway.","If you both pick the same table, its offer opens. You can leave this empty.","The more you choose, the better the chance of a match."],
    dkNext:"Next",dkStep:(now,all)=>"Step "+now+" of "+all,dkTables:"Tables",dkSample:"Sample venue",dkOwnPlace:"Our own place",dkTable:"Table",dkTableOff:"No offer on the days you share",dkOffer2:"Offer",
    dkOfferOut:"The offer doesn’t run at this time. It runs ",dkCode:"Our shared code",dkSafe:"Share with a friend",dkSafeText:(name,when,where)=>"My date plan: with "+name+", "+when+(where ? ", "+where : "")+". We met on Pullzy. Call me if I’m late.",
    dkSafeCopied:"Plan copied. Paste it to anyone you like.",dkSafeNo:"Sharing couldn’t be opened on this device.",dkSafeTip:"Meet somewhere busy the first time and arrange your own way home.",
    dkKinds:"What shall we do?",dkAreas:"Which area?",dkAreasIn:city=>"Which area? · "+city,dkDays:"Which days?",dkParts:"What time of day?",
    dkMissing:{kinds:"Choose at least one activity.",areas:"Choose at least one area.",days:"Choose at least one day.",parts:"Choose at least one time of day."},
    dkSummary:"What you’re locking in",dkLocked:"Your private choices",dkSummaryEmpty:"Nothing chosen yet.",dkTurn:"Turn my key",dkOnlineNote:"You’re in different countries, so these are online ideas. Times are in your time zone.",
    dkWaitTitle:"Your key is in.",dkWaitLead:name=>"Once "+name+" chooses too, anything you share will open. Keep chatting in the meantime.",dkTakeBack:"Take back my choices",
    dkRevealTitle:"Both keys turned.",dkRevealLead:"Pull the zipper up to open your shared plan.",dkPull:"Pull the zipper up to open the shared plan",dkOpenTap:"Tap to open",
    dkOverlapTitle:"Here’s where you meet.",dkOverlapLead:"Only options you both picked. Settle on one, then the other person approves it.",
    dkDeclinedNote:"The last suggestion didn’t work. Try another option.",
    dkTime:"Time",dkPlace:"Place · Optional",dkPlaceHint:"e.g. the café by the pier",dkCost:"Estimated cost each · Optional",dkCostHint:"e.g. €10",
    dkSend:"Approve and send",dkSendChange:"Send change for approval",dkTimePast:"That time has passed. Choose a later one.",
    dkNoneTitle:"Nothing in common this time.",dkNoneLead:"Adding a few more options helps next time.",dkRetry:"Start over",
    dkNearTitle:"So close.",dkNearLead:"Your choices side by side. What you share is lit.",dkNearBest:"The closest plan",dkNearSame:"Everything here is on your list too.",dkNearDiff:(name,what)=>"Different from yours: "+what+". "+name+" picked this.",
    dkField:{kinds:"What",areas:"Where",days:"Day",parts:"Time",venues:"Table"},dkFieldLow:{kinds:"what you’ll do",areas:"the area",days:"the day",parts:"the time"},dkYes:name=>"Works for me, ask "+name,dkElse:"Suggest something else",
    dkAskTitle:"When shall we go?",dkAskWhat:"What do you suggest?",dkAskLead:name=>"If it doesn’t suit "+name+", they can suggest another day or time.",dkAsk:name=>"Ask "+name,dkWas:(name,what)=>"You said "+what+". "+name+" asks if this works for you.",dkOfferLead:"Does this work for you?",dkSee:"See and answer",dkSeeBoth:"See side by side",
    dkOfferTitle:name=>name+" suggests this.",dkMineTitle:"Waiting for an answer.",dkMineLead:name=>"It’s set if it suits "+name+". If not, they’ll suggest another day or time.",dkChangedLead:"The plan changed. It needs approval again before it’s set.",
    dkApprove:"Works for me, approve",dkDecline:"This doesn’t work for me",dkChange:"Change",dkCancel:"Cancel plan",dkCancelAsk:name=>"Cancel this plan? "+name+" will be told.",dkCancelYes:"Yes, cancel it",dkKeep:"Keep it",
    dkDoneTitle:"It’s a plan.",dkDoneLead:"You both approved it.",dkApprovedYou:"You",dkApproved:"approved",dkNotYet:"waiting",
    dkReservation:"Venue reservation",dkReservationNone:"Not made",dkEstimate:"Estimated cost each",dkOnline:"Online",dkWhen:"When",dkWhere:"Where",
    dkCancelledTitle:"Plan cancelled.",dkCancelledMine:"You cancelled the plan.",dkCancelledTheirs:name=>name+" cancelled the plan.",
    dkPastTitle:"This plan has passed.",dkPastLead:"You can both choose again to make a new one.",dkNew:"Make a new plan",
    dkDemoPlay:name=>"Demo · Try "+name+"’s screen",dkDemoBack:"Back to my screen",dkDemoBanner:name=>"DEMO · "+name+"’s screen",
    dkEvent:{talked:(who,what)=>what+" · Choose your table together",turned:who=>who+" turned a key",overlap:()=>"Both keys turned. You have a plan in common",nomatch:()=>"Both keys turned. Not quite a match, so here are both choices",
      proposed:(who,what)=>who+" suggested a plan · "+what,changed:(who,what)=>who+" suggested something else · "+what,confirmed:(who,what)=>"Plan confirmed · "+what,
      used:()=>"Your shared code was used on the venue screen",declined:who=>"That plan doesn’t work for "+who,cancelled:who=>who+" cancelled the plan"},
    dkKind:{coffee:"Coffee",walk:"Walk",dinner:"Dinner",culture:"Exhibition or film",music:"Live music",call:"Video chat",watch:"Watch a film in sync",game:"Online game"},
    dkPart:{noon:"Midday",afternoon:"Afternoon",evening:"Evening"}
  }
};
for(const [locale,copy] of Object.entries(planCopy)) Object.assign(window.ZippySocial[locale],copy);

window.PullzyPlan=(()=>{
  const core=window.PullzyPlanCore;
  // Broad areas only. Exact locations are never asked for.
  const cityAreas={
    311046:["Alsancak","Karşıyaka","Konak · Kemeraltı","Bornova","Göztepe · Güzelyalı"],
    745044:["Kadıköy · Moda","Beşiktaş","Karaköy · Galata","Üsküdar","Şişli · Nişantaşı"],
    323786:["Kızılay","Tunalı","Bahçelievler","Çayyolu","Ulus"]
  };
  const anyCityAreas={center:["Şehir merkezi","City centre"],green:["Park veya sahil çevresi","By a park or the water"],
    transit:["Toplu taşımaya yakın","Close to public transport"],quiet:["Sakin bir semt","A quiet neighbourhood"]};
  const dialog=el("dual-plan-menu"),body=el("dual-plan-body"),strip=el("plan-strip");
  const groups=["kinds","areas","days","parts"];
  let openId=null,side="me",drafts={},step=0,choice=null,asking=null,changing=false,askCancel=false,problem="",tickTimer=0;

  const make=(tag,props={},...children)=>{
    const node=document.createElement(tag);
    for(const [key,value] of Object.entries(props)){
      if(key==="text") node.textContent=value;
      else if(key==="on") for(const [name,handler] of Object.entries(value)) node.addEventListener(name,handler);
      else if(key==="attrs") for(const [name,content] of Object.entries(value)) node.setAttribute(name,content);
      else node[key]=value;
    }
    node.append(...children.filter(Boolean));
    return node;
  };
  const action=(label,className,handler)=>make("button",{type:"button",className,text:label,on:{click:handler}});

  function planCity(id){
    const cityId=profiles.find(profile=>profile.id===id)?.cityId ?? getProfile(id)?.cityId ?? Number(id.split("~")[0]);
    return cityLevelId(cityId);
  }
  function catalog(id,now=Date.now()){
    const online=isOverseasProfile(id);
    return {online,kinds:online ? core.onlineKinds : core.localKinds,
      areas:online ? [] : areasIn(planCity(id)),venues:online ? [] : tables(id).map(venue=>venue.key),days:core.upcomingDays(now),parts:Object.keys(core.parts)};
  }
  const areasIn=city=>cityAreas[city] || Object.keys(anyCityAreas);
  const tables=id=>isOverseasProfile(id) ? [] : window.PullzyTables.list(planCity(id));
  const tableOf=(id,key)=>tables(id).find(venue=>venue.key===key);
  const areaLabel=key=>anyCityAreas[key]?.[langIndex()] ?? key;
  const dayLabel=(day,style="short")=>new Intl.DateTimeFormat(state.locale,{weekday:style,day:"numeric",month:style}).format(new Date(day+"T12:00:00"));
  // Venues as the rules want them, and everything the two could agree on.
  const rulesOf=id=>tables(id).map(venue=>({key:venue.key,kind:venue.kind,area:venue.area,covers:when=>window.PullzyTables.covers(venue,when)}));
  const everything=id=>{const {kinds,areas,days,parts,venues}=catalog(id);return {kinds:[...kinds],areas,days,parts,venues};};
  const optionLabel=(group,key)=>group==="kinds" ? t("dkKind")[key] : group==="areas" ? areaLabel(key) : group==="days" ? dayLabel(key) : group==="venues" ? tableOf(openId,key)?.name || key :
    t("dkPart")[key]+" "+core.parts[key].map(hour=>String(hour).padStart(2,"0")).join("–");
  const whenLabel=proposal=>dayLabel(proposal.day)+" "+proposal.time;
  const summary=proposal=>[proposal.kind && t("dkKind")[proposal.kind],whenLabel(proposal),proposal.venue ? proposal.place : proposal.area && areaLabel(proposal.area)].filter(Boolean).join(" · ");
  const myName=()=>state.me?.name || t("dkApprovedYou");
  // The demo can jump to the hour of a plan without a table; that plan then reads its own clock.
  const clockOf=id=>{const match=state.matches[id],jump=match?.planShift;return Date.now()+(jump && jump.version===match.dualPlan?.version ? jump.by : 0);};
  const theirName=()=>side==="me" ? getProfile(openId).name : myName();

  function active(id){
    const match=state.matches[id];
    return match && getProfile(id) && window.PullzyFace.mayTalk(id) ? match : null;
  }
  function record(match,id,type,actor,proposal){
    match.messages.push({planEvent:{type,actor,name:getProfile(id).name,proposal:proposal ? {...proposal} : null},side:"plan",sentAt:Date.now()});
    if(match.messages.length>90) match.messages.splice(0,match.messages.length-90);
    match.lastChatActivity=Date.now();
    if(actor==="me" || side==="bot" || (activeScreen==="chat" && sessionMatch===id)) return;
    match.unread=(match.unread||0)+1;
    const notice=getProfile(id).name+" · "+eventText(match.messages.at(-1));
    recordNotice(notice);
    toast(notice,{notification:true});
    phoneAlert("Pullzy",notice,"pullzy-plan-"+id);
    renderHeartBadge();
  }
  function eventText({planEvent:{type,actor,name,proposal}}){
    return t("dkEvent")[type](actor==="me" ? myName() : name,proposal ? summary(proposal) : "");
  }
  // What the two settled in the chat becomes a card that opens the plan with those answers filled in.
  function offered(id,{kind,area,day,time,part}){
    const said={kinds:kind ? [kind] : [],areas:area ? [area] : [],days:[day],parts:[part]},match=state.matches[id];
    match.said=said;
    delete drafts[id];
    return {side:"plan",planEvent:{type:"talked",actor:"bot",name:getProfile(id).name,proposal:{kind,area,day,time}}};
  }
  function eventNode(message){
    if(message.planEvent.type==="talked") return make("button",{type:"button",className:"plan-event is-talked",text:eventText(message),on:{click:()=>open(sessionMatch)}});
    // An open question is a button: the answer is one tap away from the chat.
    const plan=state.matches[sessionMatch]?.dualPlan,{type,proposal,actor}=message.planEvent;
    const asked=plan?.stage==="proposed" && proposal?.version===plan.version && actor==="bot",both=type==="nomatch" && plan?.stage==="nomatch" && plan.wishes;
    if(asked || both) return make("button",{type:"button",className:"plan-event is-ask",on:{click:()=>open(sessionMatch)}},make("span",{text:eventText(message)}),make("b",{text:t(asked ? "dkSee" : "dkSeeBoth")}));
    return make("p",{className:"plan-event is-"+message.planEvent.type,text:eventText(message)});
  }

  // Applies one rule for one side, writes the chat line and refreshes both surfaces.
  function act(id,actor,rule,...args){
    const match=active(id);
    if(!match) return false;
    const plan=match.dualPlan ||= core.create();
    const wasChanged=rule==="propose" && plan.stage!=="overlap";
    const done=core[rule](plan,...(rule==="restart" ? [clockOf(id)] : [actor,...args]));
    if(!done) return false;
    if(rule==="turnKey"){
      record(match,id,"turned",actor);
      if(plan.stage!=="picking") record(match,id,plan.stage,actor);
    }else if(rule==="propose") record(match,id,wasChanged ? "changed" : "proposed",actor,plan.proposal);
    else if(rule==="approve") {if(plan.stage==="confirmed") record(match,id,"confirmed",actor,plan.proposal);}
    else if(rule==="decline") record(match,id,"declined",actor);
    else if(rule==="cancel") record(match,id,"cancelled",actor);
    if(rule==="restart"){delete drafts[id];delete match.said;step=0;}
    window.PullzyTables.sync(id,plan);
    schedulePartner(id);
    persist();
    if(activeScreen==="chat" && sessionMatch===id) renderChat();
    if(activeScreen==="conversations") renderConversationList();
    if(dialog.open && openId===id){
      if(actor===side || rule!=="open"){choice=null;changing=false;askCancel=false;problem="";}
      render(true);
    }
    return true;
  }

  // Demo partner: answers on its own unless the tester is holding the partner's screen.
  function partnerTask(plan){
    if(plan.stage==="picking" && plan.picks.me && !plan.picks.bot) return "turnKey";
    if(plan.stage==="proposed" && plan.proposal.by==="me" && plan.approvals.bot!==plan.version) return "answer";
    if(plan.stage==="nomatch" && plan.wishes) return "meet";
    return null;
  }
  function schedulePartner(id){
    const match=state.matches[id],plan=match?.dualPlan;
    if(!plan) return;
    const held=dialog.open && openId===id && side==="bot";
    let task=held ? null : partnerTask(plan);
    // While you are looking at both lists the first word is yours.
    if(task==="meet" && dialog.open && openId===id) task=null;
    if(!task){delete match.planPartner;return;}
    const key=task+plan.round+"."+plan.version;
    if(match.planPartner?.key===key) return;
    match.planPartner={key,due:Date.now()+({turnKey:5200,meet:12000}[task] || 4200)};
    clearTimeout(tickTimer);
    tickTimer=setTimeout(tick,match.planPartner.due-Date.now()+30);
  }
  function tick(){
    const now=Date.now();
    for(const [id,match] of Object.entries(state.matches)){
      if(!match.planPartner || match.planPartner.due>now || !active(id)) continue;
      const plan=match.dualPlan,task=partnerTask(plan);
      delete match.planPartner;
      if(task==="turnKey") act(id,"bot","turnKey",core.botPick(id+":"+plan.round,catalog(id,now),match.said));
      else if(task==="answer"){
        const wishes=plan.wishes?.bot || core.botPick(id+":"+plan.round,catalog(id,now),match.said),venue=plan.proposal.venue && tableOf(id,plan.proposal.venue);
        const reply=core.answer(plan,wishes,now,when=>!venue || !window.PullzyTables.refusal(id,venue,when));
        if(reply?.say==="counter"){plan.countered=true;act(id,"bot","propose",reply.choice,now);}
        else act(id,"bot","approve",plan.version,now);
      }else if(task==="meet"){
        const found=core.near(plan.wishes.bot,plan.wishes.me,now,rulesOf(id));
        if(found && core.meet(plan,"bot",everything(id))) act(id,"bot","propose",named(id,found.choice),now);
      }
    }
  }

  // A table brings its own name and area along.
  const named=(id,choice)=>{const venue=choice.venue && tableOf(id,choice.venue);return {...choice,place:venue?.name || choice.place || "",area:venue?.area || choice.area};};

  function headline(view,name){
    switch(view.stage){
      case "picking": return view.myKey ? [t("dkWait"),t("dkWaitSub")(name)] : view.theirKey ? [t("dkTheirTurn")(name),t("dkTheirTurnSub")] : [t("dkStart"),t("dkStartSub")];
      case "overlap": return view.free ? [t("dkFree"),t("dkFreeSub")] : view.opened ? [t("dkChoose"),t("dkChooseSub")] : [t("dkFound"),t("dkFoundSub")];
      case "nomatch": return [t("dkNone"),t("dkNoneSub")];
      case "proposed": return [view.approvedByMe ? t("dkPending") : t("dkOffer")(name),summary(view.proposal)];
      case "confirmed": return [t("dkConfirmed"),summary(view.proposal)];
      case "cancelled": return [t("dkCancelled"),t("dkCancelledSub")];
      default: return [t(view.stage==="past" ? "dkPast" : "dkExpired"),t("dkCancelledSub")];
    }
  }
  function needsMe(view){
    return (view.stage==="picking" && view.theirKey && !view.myKey) || (view.stage==="overlap" && !view.opened) || (view.stage==="proposed" && !view.approvedByMe);
  }
  function paintKeys(node,view){
    const live=["picking","overlap","proposed","confirmed"].includes(view.stage);
    const mine=view.stage==="proposed" ? view.approvedByMe : view.myKey,theirs=view.stage==="proposed" ? view.approvedByThem : view.theirKey;
    node.querySelector(".key-me").classList.toggle("is-turned",live && mine);
    node.querySelector(".key-them").classList.toggle("is-turned",live && theirs);
  }
  function renderStrip(){
    const match=active(sessionMatch);
    strip.hidden=!match;
    if(!match) return;
    const view=core.viewFor(match.dualPlan || core.create(),"me",clockOf(sessionMatch));
    const [title,sub]=headline(view,getProfile(sessionMatch).name);
    if(el("plan-strip-title").textContent!==title) el("plan-strip-title").textContent=title;
    if(el("plan-strip-sub").textContent!==sub) el("plan-strip-sub").textContent=sub;
    strip.classList.toggle("needs-me",needsMe(view));
    strip.classList.toggle("is-confirmed",view.stage==="confirmed");
    paintKeys(strip,view);
  }

  function chips(name,label,options,isOn,onPick){
    return make("fieldset",{className:"plan-group"},make("legend",{text:label}),
      make("div",{className:"plan-chips"},...options.map(({key,text})=>make("button",{type:"button",className:"plan-chip",text,
        attrs:{"aria-pressed":String(isOn(key)),"data-plan-key":name+":"+key},on:{click:()=>onPick(key)}}))));
  }
  // Re-renders in place without losing keyboard focus on the pressed chip.
  function repaint(key){
    render(false);
    [...body.querySelectorAll("[data-plan-key]")].find(node=>node.dataset.planKey===key)?.focus({preventScroll:true});
  }

  const dots=(now,all)=>make("p",{className:"plan-dots",attrs:{role:"img","aria-label":t("dkStep")(now+1,all)}},...Array.from({length:all},(_,index)=>make("i",{className:index===now ? "is-here" : ""})));
  const tableChip=(venue,name,on,pick,note="")=>make("button",{type:"button",className:"plan-table",disabled:Boolean(note),attrs:{"aria-pressed":String(on),"data-plan-key":name+":"+venue.key},on:{click:pick}},
    make("b",{text:window.PullzyTables.badge(venue)}),make("span",{},make("strong",{text:venue.name}),make("small",{text:note || [venue.area && areaLabel(venue.area),window.PullzyTables.items(venue),window.PullzyTables.hours(venue)].filter(Boolean).join(" · ")})));
  function pickStage(view){
    const list=catalog(openId),said=side==="me" && state.matches[openId].said || {};
    const draft=(drafts[openId] ||= {})[side] ||= {kinds:[...(said.kinds || [])],areas:[...(said.areas || [])],days:[...(said.days || [])],parts:[...(said.parts || [])],venues:[]};
    draft.days=draft.days.filter(day=>list.days.includes(day));
    draft.venues ||= [];
    const needsArea=!list.online && (!draft.kinds.length || draft.kinds.some(kind=>!core.isOnline(kind)));
    const fitting=tables(openId).filter(venue=>draft.kinds.includes(venue.kind));
    const steps=[["kinds",...(needsArea ? ["areas"] : [])],...(fitting.length ? [["venues"]] : []),["days","parts"]];
    step=Math.min(step,steps.length-1);
    const here=steps[step],page=here[0]==="kinds" ? 0 : here[0]==="venues" ? 1 : 2,last=step===steps.length-1;
    const labels={kinds:t("dkKinds"),areas:list.online ? "" : t("dkAreasIn")(localizedCity(citiesById.get(planCity(openId)) || citiesById.get(homeCity))),days:t("dkDays"),parts:t("dkParts")};
    const toggle=(group,key)=>{
      draft[group]=draft[group].includes(key) ? draft[group].filter(item=>item!==key) : list[group].filter(item=>item===key || draft[group].includes(item));
      problem="";
      repaint(group+":"+key);
    };
    const go=()=>{
      const pick={...draft,areas:needsArea ? draft.areas : [],venues:draft.venues.filter(key=>fitting.some(venue=>venue.key===key))};
      const missing=core.missingPick(pick);
      if(missing && (last || here.includes(missing))){
        problem=t("dkMissing")[missing];
        step=Math.max(0,steps.findIndex(group=>group.includes(missing)));
        render(false);
        body.querySelector('[data-plan-key^="'+missing+':"]')?.focus();
      }else if(last) act(openId,side,"turnKey",pick);
      else{step++;problem="";render(true);}
    };
    el("dual-plan-title").textContent=t("dkPickTitle")[page];
    return [
      make("p",{className:"plan-lead",text:t("dkPickLead")(theirName())[page]}),
      list.online && page===0 && make("p",{className:"plan-note",text:t("dkOnlineNote")}),
      ...here.map(group=>group==="venues" ? make("div",{className:"plan-tables",attrs:{role:"group","aria-label":t("dkTables")}},...fitting.map(venue=>tableChip(venue,"venues",draft.venues.includes(venue.key),()=>toggle("venues",venue.key)))) :
        chips(group,labels[group],list[group].map(key=>({key,text:optionLabel(group,key)})),key=>draft[group].includes(key),key=>toggle(group,key))),
      make("p",{className:"plan-problem",text:problem,attrs:{role:"alert"}}),
      stepBar(step,steps.length,go,t(last ? "dkTurn" : "dkNext"))
    ];
  }
  function stepBar(now,all,go,label){
    return make("div",{className:"plan-steps"},make("button",{type:"button",className:"icon plan-back",disabled:now===0,attrs:{"aria-label":t("back")},on:{click:()=>{step--;problem="";render(true);}}}),dots(now,all),action(label,"primary plan-main",go));
  }

  let revealZipper=null,revealCanvas=null,pull=null,pullProgress=0,revealFrame=0;
  function paintReveal(){
    if(revealFrame) return;
    revealFrame=requestAnimationFrame(now=>{
      revealFrame=0;
      if(!revealZipper?.canvas.isConnected) return;
      revealZipper.draw(pullProgress,pull ? "drag" : "idle",now/1000,{reducedMotion:motion.matches,scale:.8});
    });
  }
  function finishReveal(){
    if(pullProgress<1 && !motion.matches){
      const from=pullProgress,start=performance.now();
      const step=now=>{
        if(!revealZipper?.canvas.isConnected) return;
        const part=Math.min(1,(now-start)/260);
        softZipMotion(pullProgress,from+(1-from)*part);
        pullProgress=from+(1-from)*part;
        paintReveal();
        if(part<1) requestAnimationFrame(step);
        else act(openId,side,"open");
      };
      requestAnimationFrame(step);
    }else act(openId,side,"open");
  }
  function revealStage(){
    pull=null;pullProgress=0;
    let finishing=false;
    const finish=()=>{if(finishing) return;finishing=true;pull=null;unlockAudio();finishReveal();};
    if(!revealCanvas){
      revealCanvas=make("canvas",{attrs:{"aria-hidden":"true"}});
      revealZipper=new window.ZippyZipper(revealCanvas);
    }
    const handleButton=make("button",{type:"button",className:"plan-pull",attrs:{"aria-label":t("dkPull")}});
    handleButton.addEventListener("pointerdown",event=>{
      if(finishing || !event.isPrimary || event.button!==0) return;
      unlockAudio();
      pull={id:event.pointerId,start:event.clientY,length:handleButton.clientHeight*.55};
      handleButton.setPointerCapture(event.pointerId);
    });
    handleButton.addEventListener("pointermove",event=>{
      if(pull?.id!==event.pointerId) return;
      const next=Math.max(0,Math.min(1,(pull.start-event.clientY)/pull.length));
      softZipMotion(pullProgress,next);
      pullProgress=next;
      paintReveal();
      if(next>=.97) finish();
    });
    const release=event=>{
      if(pull?.id!==event.pointerId) return;
      pull=null;
      if(event.type==="pointerup" && pullProgress>=.7) finish();
      else{pullProgress=0;paintReveal();}
    };
    for(const type of ["pointerup","pointercancel","lostpointercapture"]) handleButton.addEventListener(type,release);
    handleButton.addEventListener("click",event=>{if(event.detail===0) finish();});
    handleButton.addEventListener("keydown",event=>{if(event.key==="ArrowUp"){event.preventDefault();finish();}});
    const person=getProfile(openId);
    const mine=make("img",{alt:"",src:profilePhotos(state.me)[0]}),theirs=make("img",{alt:"",src:image(person.portrait || person.id)});
    paintReveal();
    return [
      make("p",{className:"plan-lead",text:t("dkRevealLead")}),
      make("div",{className:"plan-reveal"},side==="me" ? mine : theirs,make("div",{className:"plan-reveal-zip"},revealZipper.canvas,handleButton),side==="me" ? theirs : mine),
      action(t("dkOpenTap"),"quiet plan-tap",finish)
    ];
  }

  // Both lists side by side, and the plan that lies closest to them.
  function nearStage(view){
    const {mine,theirs}=view.wishes,found=core.near(mine,theirs,Date.now(),rulesOf(openId)),name=theirName();
    const cell=(group,list,otherList)=>make("dd",{},...(list.length ? list : [""]).map(key=>key ? make("span",{className:otherList.includes(key) ? "is-shared" : "",text:optionLabel(group,key)}) : make("span",{text:"–"})));
    const shown=["kinds","areas","venues","days","parts"].filter(group=>(mine[group] || []).length || (theirs[group] || []).length);
    const ask=()=>{const choice=named(openId,found.choice);send(choice);};
    // The way out comes first; the two lists explain it.
    return [
      found && make("article",{className:"plan-ticket is-near"},make("small",{text:t("dkNearBest")}),make("h3",{text:summary(named(openId,found.choice))}),
        make("p",{text:found.differs.length ? t("dkNearDiff")(name,found.differs.map(field=>t("dkFieldLow")[field]).join(", ")) : t("dkNearSame")})),
      make("p",{className:"plan-problem",text:problem,attrs:{role:"alert"}}),
      found && action(t("dkYes")(name),"primary plan-main",ask),
      make("p",{className:"plan-lead is-both",text:t("dkNearLead")}),
      make("dl",{className:"plan-both"},make("div",{className:"is-head"},make("dt",{text:""}),make("dd",{text:t("dkApprovedYou")}),make("dd",{text:name})),
        ...shown.map(group=>make("div",{},make("dt",{text:t("dkField")[group]}),cell(group,mine[group] || [],theirs[group] || []),cell(group,theirs[group] || [],mine[group] || [])))),
      make("div",{className:"plan-actions"},action(t("dkElse"),"secondary",()=>{asking={...(found?.choice || {}),place:"",cost:""};choice=null;step=0;render(true);}),action(t("dkRetry"),"secondary",()=>act(openId,side,"restart")))
    ];
  }
  // Puts a concrete plan to the other side, also when there was no shared list to pick it from.
  function send(wanted){
    const match=active(openId),plan=match.dualPlan ||= core.create(),venue=wanted.venue && tableOf(openId,wanted.venue),now=Date.now();
    const why=venue && window.PullzyTables.refusal(openId,venue,core.whenOf(wanted.day,wanted.time));
    if(why || !(core.whenOf(wanted.day,wanted.time)>now)){problem=why || t("dkTimePast");render(false);return false;}
    if((asking || plan.stage==="nomatch") && !core.meet(plan,side,everything(openId))) return false;
    asking=null;
    if(act(openId,side,"propose",wanted,now)) return true;
    problem=t("dkTimePast");render(false);return false;
  }

  // Times at a table only run while its offer does.
  function slotsOn(day,common,venue){
    return core.slotsFor(common.parts).filter(time=>core.whenOf(day,time)>Date.now() && (!venue || window.PullzyTables.covers(venue,core.whenOf(day,time))));
  }
  function chooseStage(view){
    const common=asking ? everything(openId) : view.common,free=Boolean(asking) || view.free,shared=(common.venues || []).map(key=>tableOf(openId,key)).filter(venue=>venue && common.kinds.includes(venue.kind));
    const open=venue=>common.days.some(day=>slotsOn(day,common,venue).length),table=key=>shared.find(venue=>venue.key===key) || null;
    if(!choice){
      const from=asking || (view.proposal && common.days.includes(view.proposal.day) ? view.proposal : null),first=from ? table(from.venue) : shared.find(open);
      choice={kind:from?.kind ?? first?.kind ?? common.kinds[0],area:from?.area ?? first?.area ?? common.areas[0] ?? null,venue:first?.key ?? null,day:from?.day ?? null,time:from?.time ?? null,
        place:from && !from.venue ? from.place : "",cost:from?.cost ?? ""};
      // A table picked from the list only needs a day and an hour.
      step=asking?.start || 0;
    }
    const venue=table(choice.venue),days=common.days.filter(day=>slotsOn(day,common,venue).length);
    if(!days.includes(choice.day)) choice.day=days[0] ?? common.days[0];
    const slots=slotsOn(choice.day,common,venue),online=core.isOnline(choice.kind);
    if(!slots.includes(choice.time)) choice.time=slots[Math.min(2,slots.length-1)];
    const group=(field,plural,label,keys=common[plural])=>chips(field,label,keys.map(key=>({key,text:optionLabel(plural,key)})),key=>choice[field]===key,key=>{
      choice[field]=key;problem="";
      if(field==="kind" && venue?.kind!==key) choice.venue=null;
      repaint(field+":"+key);
    });
    const time=make("select",{id:"dual-plan-time",on:{change:event=>{choice.time=event.target.value;}}},
      ...slots.map(slot=>make("option",{value:slot,text:slot,selected:slot===choice.time})));
    const text=(field,label,hint,limit)=>make("label",{className:"plan-field"},make("span",{text:label}),
      make("input",{type:"text",maxLength:limit,placeholder:hint,value:choice[field],autocomplete:"off",on:{input:event=>{choice[field]=event.target.value;}}}));
    step=Math.min(step,1);
    const pick=venue=>()=>{Object.assign(choice,venue ? {venue:venue.key,kind:venue.kind,area:venue.area} : {venue:null,area:common.areas[0] ?? null});problem="";repaint("venue:"+(venue?.key || "own"));};
    const go=()=>{if(step===0){step=1;render(true);}else send(named(openId,choice));};
    // With everything on offer the list keeps to the activity that is chosen.
    const listed=free ? shared.filter(venue=>venue.kind===choice.kind) : shared;
    return [
      step===0 && make("p",{className:"plan-lead",text:free ? t("dkAskLead")(theirName()) : t(view.declined ? "dkDeclinedNote" : "dkOverlapLead")}),
      ...(step===0 ? [
        free && group("kind","kinds",t("dkKinds")),
        listed.length>0 && make("div",{className:"plan-tables",attrs:{role:"group","aria-label":t("dkTable")}},...listed.map(venue=>tableChip(venue,"venue",choice.venue===venue.key,pick(venue),open(venue) ? "" : t("dkTableOff"))),
          make("button",{type:"button",className:"plan-table is-own",attrs:{"aria-pressed":String(!choice.venue),"data-plan-key":"venue:own"},on:{click:pick(null)}},make("b",{text:"♡"}),make("span",{},make("strong",{text:t("dkOwnPlace")})))),
        !free && !choice.venue && group("kind","kinds",t("dkKinds")),
        !choice.venue && !online && group("area","areas",t("dkAreas"))
      ] : [
        venue && make("p",{className:"plan-lead",text:venue.name+" · "+window.PullzyTables.words(venue)+(free ? ". "+t("dkAskLead")(theirName()) : "")}),
        group("day","days",t("dkDays"),days),
        make("label",{className:"plan-field"},make("span",{text:t("dkTime")}),time),
        !online && !venue && text("place",t("dkPlace"),t("dkPlaceHint"),60),
        !online && !venue && text("cost",t("dkCost"),t("dkCostHint"),24)
      ]),
      make("p",{className:"plan-problem",text:problem,attrs:{role:"alert"}}),
      stepBar(step,2,go,step===0 ? t("dkNext") : free ? t("dkAsk")(theirName()) : t(changing ? "dkSendChange" : "dkSend")),
      step===0 && (asking && view.stage==="nomatch" ? action(t("back"),"quiet",()=>{asking=null;choice=null;render(true);}) : asking && !changing ? null : changing ? action(t("back"),"quiet",()=>{changing=false;choice=null;render(true);}) : cancelControls())
    ];
  }
  function cancelControls(){
    if(!askCancel) return action(t("dkCancel"),"quiet plan-cancel",()=>{askCancel=true;render(false);body.querySelector(".plan-cancel-ask button").focus();});
    return make("div",{className:"plan-cancel-ask"},make("p",{text:t("dkCancelAsk")(theirName())}),
      action(t("dkKeep"),"secondary",()=>{askCancel=false;render(false);body.querySelector(".plan-cancel").focus();}),
      action(t("dkCancelYes"),"secondary",()=>act(openId,side,"cancel")));
  }
  function ticket(view){
    const {proposal}=view,online=core.isOnline(proposal.kind),venue=proposal.venue && tableOf(openId,proposal.venue);
    const row=(label,value)=>value && make("div",{},make("dt",{text:label}),make("dd",{text:value}));
    const seal=(label,on)=>make("span",{className:"plan-seal"+(on ? " is-on" : ""),text:label+" · "+t(on ? "dkApproved" : "dkNotYet")});
    return make("article",{className:"plan-ticket"+(view.stage==="confirmed" ? " is-confirmed" : "")},
      make("h3",{text:venue ? venue.name : t("dkKind")[proposal.kind]},venue?.sample && make("small",{className:"sample-tag",text:t("dkSample")})),
      make("dl",{},row(t("dkWhen"),dayLabel(proposal.day,"long")+", "+proposal.time),
        row(t("dkWhere"),online ? t("dkOnline") : [proposal.place,areaLabel(proposal.area)].filter(Boolean).join(" · ")),
        venue && row(t("dkOffer2"),window.PullzyTables.words(venue)),
        row(t("dkEstimate"),proposal.cost),!online && row(t("dkReservation"),t("dkReservationNone"))),
      make("div",{className:"plan-seals"},seal(t("dkApprovedYou"),view.approvedByMe),seal(theirName(),view.approvedByThem)));
  }
  function proposalStage(view){
    const buttons=make("div",{className:"plan-actions"});
    const version=view.proposal.version;
    if(view.stage==="proposed" && !view.approvedByMe) buttons.append(
      action(t("dkApprove"),"primary plan-main",()=>act(openId,side,"approve",version,Date.now())),
      action(t("dkDecline"),"secondary",()=>act(openId,side,"decline",version)));
    buttons.append(action(t("dkChange"),"secondary",()=>{
      if(!view.opened) act(openId,side,"open");
      changing=true;choice=null;render(true);
    }));
    if(view.stage==="confirmed") return doneStage(view,buttons);
    const lead=view.approvedByMe ? t("dkMineLead")(theirName()) :
      view.proposal.was ? t("dkWas")(theirName(),summary(view.proposal.was)) : view.proposal.changed ? t("dkChangedLead") : t("dkOfferLead");
    return [lead && make("p",{className:"plan-lead",text:lead}),ticket(view),buttons,cancelControls()];
  }
  // Settled: the plan, the half square each of you holds, and what happens from here on.
  function doneStage(view,buttons){
    const {proposal}=view,id=openId,mine=side==="me",online=core.isOnline(proposal.kind),pass=!online && proposal.venue && window.PullzyTables.passOf(id),venue=proposal.venue && tableOf(id,proposal.venue);
    const evening=window.PullzyEvening,trouble=window.PullzyTables.trouble(id);
    if(mine) buttons.append(action(t("dkSafe"),"secondary",()=>share(proposal)));
    const found=mine && !online && !pass && window.PullzyEveningCore.fitting(proposal,rulesOf(id).map(rule=>({...rule,open:when=>!window.PullzyTables.refusal(id,tableOf(id,rule.key),when)})),
      core.slotsFor(Object.keys(core.parts)).map(time=>({time,when:core.whenOf(proposal.day,time)})),Date.now());
    const suggest=()=>{
      const plan=state.matches[id].dualPlan;
      // Both already said yes to this day, so nobody looks for another one.
      plan.countered=true;
      if(core.meet(plan,side,everything(id))) send(named(id,{...proposal,venue:found.key,time:found.time,cost:""}));
    };
    return [
      make("p",{className:"plan-lead",text:trouble || t("dkDoneLead")+" "+t("dkSafeTip")}),
      evening.ticket({title:venue ? venue.name : t("dkKind")[proposal.kind],sample:Boolean(venue?.sample),when:dayLabel(proposal.day,"long")+", "+proposal.time,
        where:online ? t("dkOnline") : [venue ? "" : proposal.place,areaLabel(proposal.area)].filter(Boolean).join(" · "),offer:venue ? window.PullzyTables.words(venue) : "",cost:proposal.cost,square:pass ? window.PullzyTables.peek(id) : null}),
      make("p",{className:"plan-problem",text:problem,attrs:{role:"alert"}}),
      mine && pass && action(t(pass.joined ? "evShowCode" : "evOpenCode"),"primary plan-main",()=>{dialog.close();window.PullzyTables.open(id);}),
      found && evening.suggestion(tableOf(id,found.key),found,theirName(),suggest),
      !online && evening.steps(window.PullzyEveningCore.steps(pass || null),theirName()),
      buttons,cancelControls(),
      mine && !pass && action(t("evJump"),"quiet plan-jump",()=>{state.matches[id].planShift={version:proposal.version,by:proposal.when-Date.now()+36e5};persist();render(true);renderStrip();})
    ];
  }
  // Nothing is sent by the app itself: the phone's own share sheet opens, or the text is copied.
  async function share(proposal){
    const text=t("dkSafeText")(theirName(),dayLabel(proposal.day,"long")+" "+proposal.time,[proposal.place,proposal.area && areaLabel(proposal.area)].filter(Boolean).join(", "));
    try{
      if(navigator.share){await navigator.share({text});return;}
      await navigator.clipboard.writeText(text);
      toast(t("dkSafeCopied"));
    }catch(error){if(error?.name!=="AbortError") toast(t("dkSafeNo"));}
  }
  function endStage(text,label,extra){
    return [make("p",{className:"plan-lead",text}),extra,action(label,"primary plan-main",()=>act(openId,side,"restart"))];
  }

  function render(moveFocus){
    const match=active(openId);
    if(!match){dialog.close();return;}
    const view=core.viewFor(match.dualPlan || core.create(),side,clockOf(openId));
    const name=theirName();
    let title,content;
    if(asking){title=t(step===0 && !asking.start ? "dkAskWhat" : "dkAskTitle");content=chooseStage(view);}
    else if(view.stage==="picking" && !view.myKey){title="";content=pickStage(view);title=el("dual-plan-title").textContent;}
    else if(view.stage==="picking"){
      title=t("dkWaitTitle");
      content=[make("p",{className:"plan-lead",text:t("dkWaitLead")(name)}),
        make("div",{className:"plan-summary"},make("strong",{text:t("dkLocked")}),
          make("span",{text:groups.map(group=>view.myPick[group].map(key=>optionLabel(group,key)).join(", ")).filter(Boolean).join(" · ")})),
        action(t("dkTakeBack"),"secondary plan-main",()=>act(openId,side,"takeBack"))];
    }
    else if(view.stage==="overlap" && !view.opened){title=t("dkRevealTitle");content=revealStage();}
    else if(view.stage==="overlap" || (changing && view.common?.days.length && ["proposed","confirmed"].includes(view.stage))){title=t(view.free ? "dkAskWhat" : "dkOverlapTitle");content=chooseStage(view);}
    else if(view.wishes){title=t("dkNearTitle");content=nearStage(view);}
    else if(view.stage==="nomatch"){title=t("dkNoneTitle");content=endStage(t("dkNoneLead"),t("dkRetry"));}
    else if(view.stage==="proposed"){title=view.approvedByMe ? t("dkMineTitle") : t("dkOfferTitle")(name);content=proposalStage(view);}
    else if(view.stage==="confirmed"){title=t("dkDoneTitle");content=proposalStage(view);}
    else if(view.stage==="cancelled"){title=t("dkCancelledTitle");content=endStage(view.cancelledByMe ? t("dkCancelledMine") : t("dkCancelledTheirs")(name),t("dkNew"));}
    else{title=t(view.stage==="past" ? "dkPastTitle" : "dkExpired");content=endStage(t("dkPastLead"),t("dkNew"),view.stage==="past" && side==="me" && window.PullzyTables.after(openId,()=>render(true)));}
    const scroll=dialog.scrollTop;
    el("dual-plan-title").textContent=title;
    paintKeys(dialog,view);
    body.replaceChildren(...content.filter(Boolean));
    const person=getProfile(openId);
    dialog.classList.toggle("is-partner",side==="bot");
    el("dual-plan-banner").hidden=side!=="bot";
    el("dual-plan-banner").textContent=t("dkDemoBanner")(person.name);
    el("dual-plan-switch").textContent=side==="me" ? t("dkDemoPlay")(person.name) : t("dkDemoBack");
    dialog.scrollTop=moveFocus ? 0 : scroll;
    if(moveFocus) el("dual-plan-title").focus({preventScroll:true});
  }
  function resetForm(){choice=null;asking=null;step=0;changing=false;askCancel=false;problem="";}

  // `wish` is a table picked from the list of venues: no guessing then, the other side is simply asked.
  function open(id,wish){
    if(!active(id)) return;
    openId=id;side="me";
    resetForm();
    if(wish){
      const plan=state.matches[id].dualPlan;
      if(plan && core.restart(plan,clockOf(id))) persist();
      asking={kind:wish.kind,area:wish.area,venue:wish.key,start:1};
    }
    dialog.showModal();
    render(true);
  }
  strip.addEventListener("click",()=>open(sessionMatch));
  el("dual-plan-switch").addEventListener("click",()=>{
    side=side==="me" ? "bot" : "me";
    resetForm();
    schedulePartner(openId);
    render(true);
  });
  dialog.addEventListener("close",()=>{
    if(dialog.open) return;
    const id=openId;
    openId=null;side="me";
    resetForm();
    if(id) schedulePartner(id);
  });
  return {strip:renderStrip,tick,eventNode,eventText,open,offered,cancel:id=>act(id,"me","cancel"),areasIn,areaLabel,dayLabel,city:planCity,
    areas:id=>isOverseasProfile(id) ? [] : areasIn(planCity(id)).filter(area=>!anyCityAreas[area])};
})();
