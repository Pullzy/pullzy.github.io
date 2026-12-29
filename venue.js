"use strict";

// Tables for two on screen: the city's venues, the couple's shared code and the small desk a venue uses. Rules live in venue-core.js.
for(const [locale,copy] of Object.entries({
  tr:{tbNav:"Masalar",tbTitle:"İki kişilik masalar",tbLead:"Masanı seç, eşleşmene sor. Rezervasyon yok.",tbSample:"Örnek mekân",tbDraft:"Taslak · yalnızca bu cihazda",tbOwner:"Mekân sahibi misin?",tbOff:"indirim",
    tbSet:"Menü",tbTreat:"İkram",tbSetWord:"Mekânın belirlediği tek fiyat",tbTreatWord:"Mekânın ikramı",
    tbWho:"Kiminle gitmek istersin?",tbWhoLead:"Gün ve saat seçip sorarsın. Uymazsa sana başkasını önerir.",tbNobody:"Önce biriyle eşleşmen gerekiyor.",tbMeet:"Keşfet’e git",
    tbRules:["Masa ayrılmaz, mekân sizi beklemez. Gelirseniz teklif sizin.","Gelemezseniz bir şey yapmanız gerekmez","Haftada gelen ilk {} çifte","Aynı mekânda çift başına ayda bir","Alkollü içecek dahil değildir"],tbDays:"Günler",tbHours:"Saatler",tbTake:"Teklif",
    tbNext:name=>name+" ile",tbCodeTitle:"Ortak kodunuz",tbApart:"Yarısı sende, yarısı onda. Kod ancak yan yana gelince birleşir.",tbSoon:when=>"Saate bağlı değilsiniz: "+when+" arası ne zaman gelirseniz geçer.",tbDrop:"Vazgeçtik, iptal et",tbDropAsk:name=>"İptal edilsin mi? Masa tutulmadığı için mekâna haber gerekmez. "+name+" planın iptal olduğunu görür.",tbDropYes:"Evet, iptal et",tbDropNo:"Kalsın",tbDropped:"İptal edildi. Aylık hakkınızdan düşmedi.",tbOther:"Başka masaya bak",tbFullNow:"Bu haftanın indirimleri bitti. İsterseniz indirimsiz oturun, isterseniz başka bir gün gelin. Hakkınız duruyor.",tbJump:"Demo · buluşma saatine geç",
    tbHere:"Masadayız",tbWaiting:name=>name+" de kendi telefonunda dokununca kodunuz birleşir",tbBoth:"İkiniz de buradasınız. Fermuarı yukarı çek, kodu birleştir.",tbPull:"Fermuarı yukarı çek ve kodu birleştir",tbTap:"Dokunarak birleştir",
    tbShow:"Kasada gösterin. Görevli telefon kamerasıyla okutur, indirimi onaylar. Bir kez geçer.",tbUntil:time=>"Bugün "+time+"’e kadar geçerli",tbDemoCode:"Demo kodu, gerçek mekânda geçmez. İkinci bir telefonla okutup kasanın gördüğünü deneyebilirsin.",tbTry:"Demo · mekânın ekranında dene",
    tbUsed:"Kullanıldı. Afiyet olsun.",tbUsedLead:"Bu kod kapandı, yeniden kullanılamaz.",tbExpired:"Bu kodun süresi doldu.",tbCancelled:"Plan değişti, bu kod iptal oldu.",tbYou:"Sen",tbTheirs:name=>name,
    tbWhy:{past:"Bu saat geçti.",closed:"Teklif bu gün veya saatte geçmiyor.",again:"Bu mekânı son bir ayda birlikte kullandınız.",month:"Bu ay dört masa teklifini de kullandın.",full:"Bu haftanın kontenjanı doldu. Başka bir gün seçin."},
    tbNoCode:why=>"Planınız duruyor ama teklif kodu açılamadı: "+why,
    dsTitle:"Mekân ekranı",dsDemo:"Deneme. Kaydettiğin teklif yalnızca bu cihazda görünür.",dsCheck:"Kod kontrolü",dsBuild:"Teklifini kur",dsVenue:"Mekân",dsCode:"Çiftin kodu",dsRead:"Son kodu getir",dsGo:"Kontrol et",dsUse:"İndirimi uygula",
    dsYes:"Geçerli",dsDone:"Uygulandı",dsNo:"Geçersiz",dsPrivate:"Ad ve fotoğraf gösterilmez.",dsNone:"Bu cihazda henüz birleşmiş bir kod yok.",
    dsWhy:{unknown:"Böyle bir kod yok.",elsewhere:"Bu kod başka bir mekân için.",used:time=>"Bu kod "+time+" itibarıyla kullanıldı.",cancelled:"Çift bu planı iptal etmiş.",expired:"Kodun süresi dolmuş.",apart:"Kod henüz birleşmemiş. İkisi de masada olmalı."},
    dsName:"Mekânın adı",dsKind:"Buluşma türü",dsType:"Ne sunuyorsun?",dsTypes:{percent:"Yüzde indirim",set:"Buluşma menüsü",treat:"Küçük ikram"},dsPercent:"İndirim",dsItems:"Hangi ürünlerde?",
    dsHints:{percent:"Örn. kahve ve tatlı",set:"Örn. iki ana yemek, bir ortak tatlı",treat:"Örn. iki kahveye bir tatlı"},dsDays:"Hangi günler?",dsFrom:"Başlangıç",dsTo:"Bitiş",dsWeekly:"Haftada en çok kaç çifte?",dsEase:"Masa ayırmazsınız, kimseyi beklemezsiniz. Çift gelirse kod kasada geçer, gelmezse bir şey olmaz.",dsSave:"Kaydet ve listede gör",dsRemove:"Taslağı sil",
    dsBad:{name:"Mekânın adını yaz.",type:"Teklif türünü seç.",percent:"İndirim yüzde 5 ile 50 arasında olmalı.",items:"Teklifin hangi ürünleri kapsadığını yaz.",alcohol:"Alkollü içecek teklife konamaz. Yemek, kahve veya tatlı yaz.",days:"En az bir gün seç.",hours:"Bitiş saati başlangıçtan sonra olmalı.",weekly:"Haftada 1 ile 200 arasında bir sayı yaz."},
    afTitle:"Nasıl geçti?",afLead:name=>"Yanıtını "+name+" görmez. İkiniz de yeniden görüşmek isterseniz söyleriz.",afAgain:"Yeniden görüşelim",afFriends:"Arkadaş kalalım",afNo:"Bana göre değildi",afUneasy:"Kendimi rahat hissetmedim",
    afBoth:"İkiniz de yeniden görüşmek istiyorsunuz.",afKept:"Yanıtın saklı. Karşılıklı olursa burada görürsün.",afQuiet:"Teşekkürler. Yanıtın kimseye gösterilmez.",afSafe:"Bunu yazman önemli. İstersen kişiyi sohbet menüsünden engelleyebilir veya bildirebilirsin. Tehlikedeysen 112’yi ara."},
  en:{tbNav:"Tables",tbTitle:"Tables for two",tbLead:"Pick a table and ask your match. No booking.",tbSample:"Sample venue",tbDraft:"Draft · only on this device",tbOwner:"Do you run a venue?",tbOff:"off",
    tbSet:"Menu",tbTreat:"Treat",tbSetWord:"One price set by the venue",tbTreatWord:"A treat from the venue",
    tbWho:"Who would you like to go with?",tbWhoLead:"Pick a day and time, then ask. If it doesn’t suit them, they’ll suggest another.",tbNobody:"You need a match first.",tbMeet:"Go to Discover",
    tbRules:["No table is held and nobody waits. If you come, the offer is yours.","If you can’t make it, there’s nothing to do","For the first {} couples who come each week","Once a month per couple at the same venue","Alcohol is not included"],tbDays:"Days",tbHours:"Hours",tbTake:"Offer",
    tbNext:name=>"With "+name,tbCodeTitle:"Your shared code",tbApart:"You hold one half, they hold the other. It only joins when you are together.",tbSoon:when=>"You’re not tied to the hour: any time "+when+" works.",tbDrop:"Changed our minds, cancel",tbDropAsk:name=>"Cancel it? No table is held, so the venue needs no notice. "+name+" will see that the plan is off.",tbDropYes:"Yes, cancel",tbDropNo:"Keep it",tbDropped:"Cancelled. It didn’t use up your monthly offers.",tbOther:"See other tables",tbFullNow:"This week’s offers have run out. Stay without it, or come another day. You keep your turn.",tbJump:"Demo · jump to the date",
    tbHere:"We’re here",tbWaiting:name=>"Your code joins when "+name+" taps too",tbBoth:"You’re both here. Pull the zipper up to join the code.",tbPull:"Pull the zipper up to join the code",tbTap:"Tap to join",
    tbShow:"Show it at the till. Staff scan it with a phone camera and approve the offer. It works once.",tbUntil:time=>"Valid until "+time+" today",tbDemoCode:"Demo code, no real venue takes it. Scan it with a second phone to see what the till sees.",tbTry:"Demo · try it on the venue’s screen",
    tbUsed:"Used. Enjoy.",tbUsedLead:"This code is closed and cannot be used again.",tbExpired:"This code has expired.",tbCancelled:"The plan changed, so this code was cancelled.",tbYou:"You",tbTheirs:name=>name,
    tbWhy:{past:"That time has passed.",closed:"The offer doesn’t run on that day or time.",again:"You two used this venue within the last month.",month:"You’ve used all four table offers this month.",full:"This week is full. Choose another day."},
    tbNoCode:why=>"Your plan stands, but the offer code couldn’t open: "+why,
    dsTitle:"Venue screen",dsDemo:"Trial. A saved offer is only visible on this device.",dsCheck:"Check a code",dsBuild:"Set up an offer",dsVenue:"Venue",dsCode:"The couple’s code",dsRead:"Fetch the last code",dsGo:"Check",dsUse:"Apply the offer",
    dsYes:"Valid",dsDone:"Applied",dsNo:"Not valid",dsPrivate:"No names or photos are shown.",dsNone:"There is no joined code on this device yet.",
    dsWhy:{unknown:"There is no such code.",elsewhere:"This code is for another venue.",used:time=>"This code was used at "+time+".",cancelled:"The couple cancelled this plan.",expired:"The code has expired.",apart:"The code isn’t joined yet. Both must be at the table."},
    dsName:"Venue name",dsKind:"Kind of date",dsType:"What do you offer?",dsTypes:{percent:"Percent off",set:"Date menu",treat:"Small treat"},dsPercent:"Discount",dsItems:"On which products?",
    dsHints:{percent:"e.g. coffee and dessert",set:"e.g. two mains, one shared dessert",treat:"e.g. one dessert with two coffees"},dsDays:"Which days?",dsFrom:"From",dsTo:"To",dsWeekly:"Most couples per week",dsEase:"You hold no table and wait for no one. If a couple comes, the code works at the till. If not, nothing happens.",dsSave:"Save and see it listed",dsRemove:"Delete draft",
    dsBad:{name:"Enter the venue’s name.",type:"Choose the kind of offer.",percent:"The discount must be between 5 and 50 percent.",items:"Say which products the offer covers.",alcohol:"Alcohol can’t be part of an offer. Use food, coffee or dessert.",days:"Choose at least one day.",hours:"The end must be after the start.",weekly:"Enter a number from 1 to 200."},
    afTitle:"How did it go?",afLead:name=>name+" can’t see your answer. If you both want to meet again, we’ll tell you.",afAgain:"Let’s meet again",afFriends:"Let’s stay friends",afNo:"Not for me",afUneasy:"I didn’t feel comfortable",
    afBoth:"You both want to meet again.",afKept:"Your answer is kept. If it’s mutual you’ll see it here.",afQuiet:"Thank you. Nobody sees your answer.",afSafe:"Thank you for saying so. You can block or report this person from the chat menu. If you’re in danger, call emergency services."}
})) Object.assign(window.ZippySocial[locale],copy);

window.PullzyTables=(()=>{
  const core=window.PullzyVenueCore,qr=window.PullzyQrCore;
  const list=el("tables-list"),sheet=el("table-sheet"),passBox=el("table-pass"),desk=el("venue-desk");
  const book=()=>state.tables ||= [];
  const make=(tag,props={},...children)=>{
    const node=document.createElement(tag);
    for(const [key,value] of Object.entries(props)){
      if(key==="on") for(const [name,handler] of Object.entries(value)) node.addEventListener(name,handler);
      else if(key==="attrs") for(const [name,content] of Object.entries(value)) node.setAttribute(name,content);
      else node[key]=value;
    }
    node.append(...children.filter(Boolean));
    return node;
  };
  const button=(text,className,click)=>make("button",{type:"button",className,textContent:text,on:{click}});

  // ── Words ─────────────────────────────────────────────────────────────────
  const venues=city=>core.venues(city,window.PullzyPlan.areasIn(city),state.venueDrafts || []);
  const here=()=>cityLevelId(state.city?.id ?? homeCity);
  const find=(key,city=here())=>venues(city).find(venue=>venue.key===key);
  const badge=({offer})=>offer.type==="percent" ? (state.locale==="tr" ? "%"+offer.percent : offer.percent+"%") : t(offer.type==="set" ? "tbSet" : "tbTreat");
  const items=({offer})=>offer.items[langIndex()] || offer.items[0];
  const dayName=(day,style="short")=>new Intl.DateTimeFormat(state.locale,{weekday:style}).format(new Date(2026,1,1+day));
  function days(list){
    const order=[1,2,3,4,5,6,0].filter(day=>list.includes(day)),places=order.map(day=>(day+6)%7);
    if(order.length>2 && places.at(-1)-places[0]===order.length-1) return dayName(order[0])+"–"+dayName(order.at(-1));
    return order.map(day=>dayName(day)).join(", ");
  }
  const time=text=>text;
  const hours=({offer})=>days(offer.days)+" "+time(offer.from)+"–"+time(offer.to);
  const words=venue=>(venue.offer.type==="percent" ? badge(venue)+" "+t("tbOff") : t(venue.offer.type==="set" ? "tbSetWord" : "tbTreatWord"))+" · "+items(venue);
  const clock=when=>time(new Date(when).toTimeString().slice(0,5));
  const tag=venue=>make("small",{className:"sample-tag"+(venue.draft ? " is-draft" : ""),textContent:t(venue.draft ? "tbDraft" : "tbSample")});

  // ── A couple's pass follows its plan ──────────────────────────────────────
  // The demo can move one pass to the evening of the date; everything about that pass then uses its own clock.
  const clockOf=pass=>Date.now()+(pass?.shift || 0);
  const refusal=(id,venue,when)=>{const why=core.refusal(book(),{venue,when,couple:id},Date.now());return why ? t("tbWhy")[why] : "";};
  const passOf=id=>book().findLast(pass=>pass.couple===id && pass.state!=="cancelled");
  function sync(id,plan){
    const match=state.matches[id],current=plan.stage==="confirmed" && plan.proposal?.venue ? [match.createdAt,plan.round,plan.version].join(".") : null;
    for(const pass of book()) if(pass.couple===id && pass.plan!==current) core.cancel(pass);
    if(current) delete match.after;
    delete match.tableTrouble;
    if(!current || book().some(pass=>pass.couple===id && pass.plan===current)) return;
    const {pass,why}=core.issue(book(),{venue:find(plan.proposal.venue,window.PullzyPlan.city(id)),when:plan.proposal.when,couple:id},Date.now());
    if(pass) pass.plan=current; else match.tableTrouble=why;
    if(book().length>60) state.tables=book().slice(-60);
  }
  const trouble=id=>{const why=state.matches[id]?.tableTrouble;return why ? t("tbNoCode")(t("tbWhy")[why]) : "";};

  // ── The list ──────────────────────────────────────────────────────────────
  function card(venue,open){
    return make("button",{type:"button",className:"table-card is-"+venue.offer.type,on:{click:open}},
      make("b",{textContent:badge(venue)}),
      make("span",{},make("strong",{textContent:venue.name}),make("span",{textContent:items(venue)}),make("small",{textContent:[venue.area && window.PullzyPlan.areaLabel(venue.area),hours(venue)].filter(Boolean).join(" · ")}),tag(venue)));
  }
  function render(){
    el("tables-city").textContent=selectedCityLabel();
    const now=Date.now(),coming=book().filter(pass=>["waiting","ready"].includes(core.settle(pass,clockOf(pass))) && getProfile(pass.couple) && !state.blocked[pass.couple] && !state.unmatched[pass.couple]);
    el("tables-next").hidden=!coming.length;
    el("tables-next").replaceChildren(...coming.slice(0,1).map(pass=>{
      const person=getProfile(pass.couple),face=make("img",{alt:"",src:image(person.portrait || person.id)});
      return make("button",{type:"button",className:"table-next",on:{click:()=>openPass(pass.couple)}},face,
        make("span",{},make("small",{textContent:t("tbNext")(person.name)+" · "+new Intl.DateTimeFormat(state.locale,{weekday:"long"}).format(pass.when)+" "+clock(pass.when)}),make("strong",{textContent:pass.name})),make("b",{textContent:badge(pass)}));
    }));
    list.replaceChildren(...venues(here()).map(venue=>card(venue,()=>openVenue(venue))));
  }
  function openVenue(venue){
    const matches=Object.keys(state.matches).filter(id=>getProfile(id) && canChatWith(id) && !isOverseasProfile(id) && window.PullzyPlan.city(id)===here()).slice(0,8);
    el("table-sheet-title").textContent=venue.name;
    const row=(label,value)=>make("div",{},make("dt",{textContent:label}),make("dd",{textContent:value}));
    el("table-sheet-body").replaceChildren(...[
      make("p",{className:"table-hero is-"+venue.offer.type},make("b",{textContent:badge(venue)}),make("span",{textContent:items(venue)}),tag(venue)),
      make("dl",{className:"table-facts"},row(t("tbDays"),days(venue.offer.days)),row(t("tbHours"),time(venue.offer.from)+"–"+time(venue.offer.to))),
      make("ul",{className:"table-rules"},...t("tbRules").map(text=>make("li",{textContent:text.replace("{}",venue.offer.weekly)}))),
      make("h3",{textContent:t(matches.length ? "tbWho" : "tbNobody")}),
      matches.length>0 && make("p",{className:"table-lead",textContent:t("tbWhoLead")}),
      matches.length>0 && make("div",{className:"table-faces"},...matches.map(id=>{
        const person=getProfile(id);
        return make("button",{type:"button",on:{click:()=>{sheet.close();openMatch(id,false);window.PullzyPlan.open(id,venue);}}},make("img",{alt:"",src:image(person.portrait || person.id)}),make("span",{textContent:person.name}));
      })),
      !matches.length && button(t("tbMeet"),"primary",()=>{sheet.close();show("deck");}),
      venue.draft && button(t("dsRemove"),"quiet",()=>{state.venueDrafts=state.venueDrafts.filter(draft=>draft.key!==venue.key);persist();sheet.close();render();})
    ].filter(Boolean));
    sheet.showModal();
  }

  // ── The shared code ───────────────────────────────────────────────────────
  let openId=null,progress=0,pull=null,arriving=0,zipper=null,canvas=null,frame=0;
  const svg=text=>{const grid=qr.square(text),size=grid.length;return '<svg viewBox="-2 -2 '+(size+4)+' '+(size+4)+'" shape-rendering="crispEdges" aria-hidden="true"><path d="'+qr.path(grid)+'"/></svg>';};
  function halves(pass,person){
    // Until they join, each half shows a pattern of its own, so nothing readable is on the screen early.
    const joined=["ready","used"].includes(pass.state),code=joined ? svg(core.payload(pass)) : svg("PULLZY "+pass.halves.me);
    const side=(which,label,text)=>{const node=make("div",{className:"code-half is-"+which});node.innerHTML=code;node.append(make("span",{textContent:label}));return node;};
    return make("div",{className:"code-pair"+(joined ? " is-joined" : ""),style:"--join:"+(joined ? 1 : 0)},side("mine",t("tbYou")),side("theirs",t("tbTheirs")(person.name)));
  }
  function paintZip(){
    if(frame) return;
    frame=requestAnimationFrame(now=>{frame=0;if(canvas?.isConnected) zipper.draw(progress,pull ? "drag" : "idle",now/1000,{reducedMotion:motion.matches,scale:.8});});
  }
  function setPull(next,pair){softZipMotion(progress,next);progress=next;pair.style.setProperty("--join",next);paintZip();}
  function puller(pass,pair){
    if(!canvas){canvas=make("canvas",{attrs:{"aria-hidden":"true"}});zipper=new window.ZippyZipper(canvas);}
    let done=false;
    progress=0;
    const finish=()=>{
      if(done) return;
      done=true;pull=null;unlockAudio();
      const from=progress,start=performance.now(),end=()=>{core.join(pass,clockOf(pass),book());persist();window.PullzyPull.buzz([14,46,26]);renderPass(true);};
      if(motion.matches){end();return;}
      const step=now=>{if(!pair.isConnected) return;const part=Math.min(1,(now-start)/280);setPull(from+(1-from)*part,pair);if(part<1) requestAnimationFrame(step);else end();};
      requestAnimationFrame(step);
    };
    const handle=make("button",{type:"button",className:"code-pull",attrs:{"aria-label":t("tbPull")},on:{
      pointerdown:event=>{if(done || !event.isPrimary || event.button!==0) return;unlockAudio();pull={id:event.pointerId,start:event.clientY,length:handle.clientHeight*.6};handle.setPointerCapture(event.pointerId);},
      pointermove:event=>{if(pull?.id!==event.pointerId) return;setPull(Math.max(0,Math.min(1,(pull.start-event.clientY)/pull.length)),pair);if(progress>=.97) finish();},
      click:event=>{if(event.detail===0) finish();},keydown:event=>{if(event.key==="ArrowUp"){event.preventDefault();finish();}}}});
    const release=event=>{if(pull?.id!==event.pointerId) return;pull=null;if(event.type==="pointerup" && progress>=.7) finish();else setPull(0,pair);};
    for(const type of ["pointerup","pointercancel","lostpointercapture"]) handle.addEventListener(type,release);
    paintZip();
    return {node:make("div",{className:"code-zip"},canvas,handle),finish};
  }
  function renderPass(focus){
    const pass=passOf(openId),person=getProfile(openId);
    if(!pass || !person){passBox.close();return;}
    const now=clockOf(pass),stage=core.settle(pass,now),pair=halves(pass,person),parts=[];
    const line=(text,className="code-line")=>make("p",{className,textContent:text});
    el("table-pass-title").textContent=pass.name;
    parts.push(line([badge(pass),items(pass),new Intl.DateTimeFormat(state.locale,{weekday:"long",day:"numeric",month:"long"}).format(pass.when)+" "+clock(pass.when)].join(" · "),"code-offer"));
    if(stage==="waiting"){
      const both=pass.here.me && pass.here.bot && !pass.full,zip=both && puller(pass,pair);
      if(zip) pair.append(zip.node);
      parts.push(pair,line(pass.full ? t("tbFullNow") : both ? t("tbBoth") : pass.here.me ? t("tbWaiting")(person.name) : t("tbApart")));
      if(both) parts.push(button(t("tbTap"),"quiet",zip.finish));
      else if(!pass.here.me && now>=pass.from) parts.push(button(t("tbHere"),"primary",()=>{core.arrive(pass,"me",clockOf(pass));persist();renderPass(true);}));
      else if(!pass.here.me) parts.push(line(t("tbSoon")(new Intl.DateTimeFormat(state.locale,{weekday:"long"}).format(pass.from)+" "+clock(pass.from)+"–"+clock(pass.until)),"code-small"),
        button(t("tbJump"),"secondary",()=>{pass.shift=pass.when-Date.now();persist();renderPass(true);}));
      // The demo partner sits down a moment after you.
      clearTimeout(arriving);
      if(pass.here.me && !pass.here.bot) arriving=setTimeout(()=>{if(core.arrive(pass,"bot",clockOf(pass))) persist();if(passBox.open && openId===pass.couple) renderPass(false);},2600);
    }else if(stage==="ready"){
      parts.push(pair,make("p",{className:"code-text",textContent:core.code(pass)}),line(t("tbShow")),line(t("tbUntil")(clock(pass.until))+". "+t("tbDemoCode"),"code-small"),
        button(t("tbTry"),"secondary",()=>{passBox.close();openDesk("check",pass);}));
    }else if(stage==="used") parts.push(make("p",{className:"code-done"},make("b",{textContent:t("tbUsed")}),make("span",{textContent:t("tbUsedLead")})),after(openId,()=>renderPass(true)));
    else parts.push(line(t(stage==="expired" ? "tbExpired" : "tbCancelled")));
    if(["waiting","ready"].includes(stage)) parts.push(dropper(person));
    el("table-pass-body").replaceChildren(...parts.filter(Boolean));
    if(focus) el("table-pass-title").focus({preventScroll:true});
  }
  // Changing your minds is one button and one question. Nobody at the venue has to hear about it.
  function dropper(person){
    const box=make("div",{className:"table-drop"}),id=openId;
    const rest=()=>box.replaceChildren(button(t("tbDrop"),"quiet",()=>{
      box.replaceChildren(make("p",{textContent:t("tbDropAsk")(person.name)}),button(t("tbDropNo"),"secondary",()=>{rest();box.querySelector("button").focus();}),button(t("tbDropYes"),"secondary",()=>{
        clearTimeout(arriving);if(!window.PullzyPlan.cancel(id)){core.cancel(passOf(id));persist();}
        const done=make("p",{className:"code-line",textContent:t("tbDropped"),attrs:{role:"status",tabindex:"-1"}});
        el("table-pass-body").replaceChildren(done,button(t("tbOther"),"primary",()=>{passBox.close();show("tables");}));
        done.focus({preventScroll:true});
      }));
      box.querySelector("button").focus();box.scrollIntoView({block:"nearest"});
    }));
    rest();
    return box;
  }
  function openPass(id){openId=id;if(!passOf(id)) return;passBox.showModal();renderPass(true);}
  passBox.addEventListener("close",()=>{openId=null;pull=null;if(activeScreen==="tables") render();if(activeScreen==="chat") renderChat();});

  // ── How did it go? Both answers stay secret; only a mutual "again" is told ─
  function after(id,refresh){
    const match=state.matches[id],person=getProfile(id),said=match.after;
    if(!said) return make("div",{className:"after"},make("h3",{textContent:t("afTitle")}),make("p",{textContent:t("afLead")(person.name)}),
      make("div",{className:"after-choices"},...[["again","afAgain"],["friends","afFriends"],["no","afNo"],["uneasy","afUneasy"]].map(([key,label])=>button(t(label),"secondary",()=>{
        // The demo partner's answer depends on who they are, never on yours.
        match.after={me:key,bot:[...id].reduce((sum,letter)=>sum+letter.charCodeAt(0),0)%4 ? "again" : "friends"};
        persist();refresh();
      }))));
    const both=said.me==="again" && said.bot==="again";
    return make("div",{className:"after is-told"},make("p",{textContent:t(both ? "afBoth" : said.me==="again" ? "afKept" : said.me==="uneasy" ? "afSafe" : "afQuiet")}));
  }

  // ── The venue's own screen ────────────────────────────────────────────────
  let result=null,draft=null,note="";
  const fresh=()=>({name:"",kind:"coffee",offer:{type:"percent",percent:15,items:[""],days:[1,2,3,4],from:"14:00",to:"18:00",weekly:10}});
  function openDesk(view,pass){
    draft ||= fresh();result=null;note="";
    desk.dataset.view=view;
    paintDesk();
    if(pass){el("desk-venue").value=pass.venue;el("desk-code").value=core.code(pass) || "";}
    if(!desk.open) desk.showModal();
  }
  function paintDesk(){
    for(const tab of desk.querySelectorAll("[data-desk-view]")) tab.setAttribute("aria-pressed",String(tab.dataset.deskView===desk.dataset.view));
    if(desk.dataset.view==="check"){
      const select=el("desk-venue"),before=select.value;
      select.replaceChildren(...venues(here()).map(venue=>make("option",{value:venue.key,textContent:venue.name})));
      if(before && find(before)) select.value=before;
      paintResult();
    }else paintBuild();
  }
  function paintResult(){
    const box=el("desk-result");
    box.className="desk-result"+(result ? result.ok ? " is-ok" : " is-no" : "");
    if(!result){box.replaceChildren(make("span",{textContent:note || t("dsPrivate")}));return;}
    const why=!result.ok && t("dsWhy")[result.why];
    box.replaceChildren(...[make("strong",{textContent:t(result.ok ? result.used ? "dsDone" : "dsYes" : "dsNo")}),
      make("span",{textContent:result.ok ? words(result) : typeof why==="function" ? why(clock(result.at)) : why}),
      result.ok && !result.used && button(t("dsUse"),"primary",()=>check(true))].filter(Boolean));
  }
  function check(use){
    const typed=el("desk-code").value,letters=typed.toUpperCase().replace(/[^0-9A-Z]/g,"").slice(-8);
    const pass=book().find(entry=>entry.halves.me+entry.halves.bot===letters);
    result=core.check(book(),typed,el("desk-venue").value,clockOf(pass),{use});
    if(result.ok && use){state.matches[pass.couple]?.messages.push({planEvent:{type:"used",actor:"me",name:pass.name,proposal:null},side:"plan",sentAt:Date.now()});window.PullzyPull.buzz(18);}
    persist();paintResult();
    if(use) el("desk-result").querySelector("strong")?.scrollIntoView({block:"nearest"});
  }
  el("desk-check").addEventListener("submit",event=>{event.preventDefault();check(false);});
  el("desk-code").addEventListener("input",()=>{result=null;note="";paintResult();});
  el("desk-venue").addEventListener("change",()=>{result=null;paintResult();});
  el("desk-read").addEventListener("click",()=>{
    const pass=book().findLast(entry=>entry.joined);
    result=null;note=pass ? "" : t("dsNone");
    if(pass){el("desk-venue").value=pass.venue;el("desk-code").value=core.code(pass);}
    paintResult();
  });
  const group=(name,keys,chosen,label,pick)=>el(name).replaceChildren(...keys.map(key=>make("button",{type:"button",className:"plan-chip",textContent:label(key),attrs:{"aria-pressed":String(chosen(key)),"data-key":key},
    on:{click:()=>{pick(key);note="";paintBuild();[...el(name).children].find(chip=>chip.dataset.key===String(key))?.focus({preventScroll:true});}}})));
  function paintBuild(){
    const {offer}=draft,half=["09","10","11","12","13","14","15","16","17","18","19","20","21","22"].map(hour=>hour+":00");
    group("offer-kind",["coffee","dinner","culture","music"],key=>draft.kind===key,key=>t("dkKind")[key],key=>{draft.kind=key;});
    group("offer-type",core.kinds,key=>offer.type===key,key=>t("dsTypes")[key],key=>{offer.type=key;});
    group("offer-days",[1,2,3,4,5,6,0],key=>offer.days.includes(key),key=>dayName(key),key=>{offer.days=offer.days.includes(key) ? offer.days.filter(day=>day!==key) : [...offer.days,key].sort();});
    el("offer-percent-field").hidden=offer.type!=="percent";
    el("offer-percent").value=offer.percent;el("offer-percent-value").textContent=state.locale==="tr" ? "%"+offer.percent : offer.percent+"%";
    el("offer-items").placeholder=t("dsHints")[offer.type];
    for(const [id,key] of [["offer-from","from"],["offer-to","to"]]){
      if(!el(id).children.length) el(id).replaceChildren(...half.map(value=>make("option",{value,textContent:time(value)})));
      el(id).value=offer[key];
    }
    for(const [id,value] of [["offer-name",draft.name],["offer-items",offer.items[0]],["offer-weekly",offer.weekly]]) if(document.activeElement!==el(id)) el(id).value=value;
    preview();
  }
  function preview(){
    el("offer-note").textContent=note;
    const shown={...draft,draft:true,name:draft.name.trim() || t("dsName"),offer:{...draft.offer,items:[draft.offer.items[0].trim() || t("dsHints")[draft.offer.type]]}};
    const face=card(shown,()=>{});
    face.tabIndex=-1;face.setAttribute("aria-hidden","true");
    el("offer-preview").replaceChildren(face);
  }
  for(const [id,write] of [["offer-name",value=>{draft.name=value.slice(0,40);}],["offer-items",value=>{draft.offer.items=[value.slice(0,70)];}],["offer-weekly",value=>{draft.offer.weekly=Number(value);}]])
    el(id).addEventListener("input",event=>{write(event.target.value);note="";preview();});
  el("offer-percent").addEventListener("input",event=>{draft.offer.percent=Number(event.target.value);el("offer-percent-value").textContent=state.locale==="tr" ? "%"+draft.offer.percent : draft.offer.percent+"%";preview();});
  for(const [id,key] of [["offer-from","from"],["offer-to","to"]]) el(id).addEventListener("change",event=>{draft.offer[key]=event.target.value;note="";preview();});
  el("desk-build").addEventListener("submit",event=>{
    event.preventDefault();
    const why=core.problem(draft);
    if(why){
      note=t("dsBad")[why];preview();
      const field=el({name:"offer-name",type:"offer-type",percent:"offer-percent",items:"offer-items",alcohol:"offer-items",days:"offer-days",hours:"offer-to",weekly:"offer-weekly"}[why]);
      window.PullzyFit.reveal(field);(field.matches("input,select") ? field : field.querySelector("button")).focus({preventScroll:true});
      return;
    }
    (state.venueDrafts ||= []).unshift({...structuredClone(draft),name:draft.name.trim(),key:"d"+Date.now().toString(36)});
    state.venueDrafts=state.venueDrafts.slice(0,5);
    draft=null;persist();desk.close();
    if(activeScreen==="tables") render(); else show("tables");
    window.PullzyFit.enter("tables");
  });
  const pages=window.PullzyFit.pager(el("offer-pages"));
  el("offer-pages").nextElementSibling.classList.add("is-quiet");
  pager(sheet,el("table-sheet-body"));
  // Dialogs start on their first page.
  function pager(dialog,box){
    const inside=window.PullzyFit.pager(box);
    new MutationObserver(()=>{if(dialog.open) inside.first();}).observe(dialog,{attributes:true,attributeFilter:["open"]});
  }
  new MutationObserver(()=>pages.first()).observe(desk,{attributes:true,attributeFilter:["open","data-view"]});
  for(const tab of desk.querySelectorAll("[data-desk-view]")) tab.addEventListener("click",()=>openDesk(tab.dataset.deskView));
  el("tables-owner").addEventListener("click",()=>openDesk("build"));
  return {list:venues,render,badge,items,hours,words,covers:(venue,when)=>core.covers(venue.offer,when),refusal,sync,passOf,trouble,after,open:openPass,desk:openDesk,peek:id=>{const pass=passOf(id);return pass ? halves(pass,getProfile(id)) : null;}};
})();
updateLanguage();
