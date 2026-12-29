"use strict";

// After "it's a plan": the ticket with your half of the square, the day step by step, and the page a venue's phone opens
// when it scans the couple's code. Rules live in evening-core.js.
for(const [locale,copy] of Object.entries({
  tr:{toOpening:"Pullzy, açılış ekranı",evNext:"Bundan sonra",evOpenCode:"Ortak kodumuz",evShowCode:"QR’ı göster",evJump:"Demo · buluşma sonrasına geç",evDone:"tamam",evNow:"sırada",
    evFit:"Bu plana uyan masa",evFitWhy:"İndirim ve QR yalnızca Pullzy masalarında var.",evAsk:"Bu masayı öner",evAskNote:name=>name+" onaylarsa QR’ınız hazır olur.",
    evStep:{sit:["Masaya oturun","İkiniz de telefonda “Masadayız”a dokunun."],join:["QR’ı birleştirin","Yarısı sende, yarısı onda. Fermuarı çekince tek kod olur."],pay:["Kasada okutun","Görevli telefon kamerasıyla okutur, indirimi görür ve onaylar."],tell:["Nasıl geçti?","İkinize ayrı ayrı sorulur, cevabın gizli kalır."],
      pick:["Yerinizi seçin","Rezervasyon yok. Yukarıdaki masayı önerebilir ya da kendi yerinize gidebilirsiniz."],meet:["Buluşun","Gecikirsen sohbetten haber ver."]},
    evSquare:"Buluşunca birleşir",evSquareDone:"Kasada okutun",
    tlTitle:"Kasa ekranı",tlYes:"Geçerli",tlNo:"Geçmez",tlDone:"Uygulandı",tlUse:"İndirimi uygula",tlUsed:"Bu kod artık kapalı.",tlClose:"Pullzy’yi aç",tlFor:when=>when+" için",tlDemo:"Demo kasa. Bu telefon yalnızca koddaki bilgiyi okur. Gerçek üründe tek kullanımı sunucu denetler.",tlPrivate:"Çiftin adı ve fotoğrafı kodda yer almaz.",
    tlWhy:{unknown:"Bu kod okunamadı.",used:time=>"Bu telefonda "+time+" itibarıyla kullanıldı.",early:"Bu kodun günü henüz gelmedi.",expired:"Bu kodun süresi doldu."}},
  en:{toOpening:"Pullzy, opening screen",evNext:"What happens next",evOpenCode:"Our shared code",evShowCode:"Show the QR",evJump:"Demo · jump past the date",evDone:"done",evNow:"next",
    evFit:"A table that fits this plan",evFitWhy:"Only Pullzy tables come with an offer and a QR.",evAsk:"Suggest this table",evAskNote:name=>"Once "+name+" approves, your QR is ready.",
    evStep:{sit:["Sit down","Both of you tap “We’re here”."],join:["Join the QR",name=>"You hold one half, "+name+" the other. One pull makes it whole."],pay:["Scan at the till","Staff scan it with a phone camera, see the offer and approve it."],tell:["How did it go?","You’re each asked separately. Your answer stays private."],
      pick:["Choose your place","Nothing is booked. Suggest the table above or go to a place of your own."],meet:["Meet","Running late? Say so in the chat."]},
    evSquare:"Joins when you meet",evSquareDone:"Scan at the till",
    tlTitle:"Till screen",tlYes:"Valid",tlNo:"Not valid",tlDone:"Applied",tlUse:"Apply the offer",tlUsed:"This code is now closed.",tlClose:"Open Pullzy",tlFor:when=>"For "+when,tlDemo:"Demo till. This phone only reads what the code says. In the real product a server makes sure it works once.",tlPrivate:"The code holds no names or photos.",
    tlWhy:{unknown:"This code couldn’t be read.",used:time=>"Used on this phone at "+time+".",early:"It isn’t the day for this code yet.",expired:"This code has expired."}}
})) Object.assign(window.ZippySocial[locale],copy);

window.PullzyEvening=(()=>{
  const core=window.PullzyEveningCore;
  const make=(tag,props={},...children)=>{
    const node=document.createElement(tag);
    for(const [key,value] of Object.entries(props)) if(key==="attrs") for(const [name,content] of Object.entries(value)) node.setAttribute(name,content);else node[key]=value;
    node.append(...children.filter(Boolean));
    return node;
  };
  const button=(text,className,click)=>{const node=make("button",{type:"button",className,textContent:text});node.addEventListener("click",click);return node;};
  const say=(text,...rest)=>typeof text==="function" ? text(...rest) : text;

  function ticket({title,sample,when,where,offer,cost,square}){
    const joined=square?.classList.contains("is-joined");
    return make("article",{className:"plan-ticket is-confirmed evening-ticket"+(square ? " has-square" : "")},
      make("div",{className:"evening-facts"},make("h3",{textContent:title}),sample && make("small",{className:"sample-tag",textContent:t("dkSample")}),
        make("p",{textContent:when}),make("p",{textContent:where}),offer && make("p",{className:"evening-offer",textContent:offer}),cost && make("p",{textContent:cost})),
      square && make("figure",{className:"evening-square"},square,make("figcaption",{textContent:t(joined ? "evSquareDone" : "evSquare")})));
  }
  function suggestion(venue,found,name,ask){
    const tables=window.PullzyTables;
    return make("section",{className:"evening-fit"},make("h4",{textContent:t("evFit")}),
      make("div",{className:"evening-table"},make("b",{textContent:tables.badge(venue)}),make("span",{},make("strong",{textContent:venue.name}),make("span",{textContent:tables.items(venue)}),
        make("small",{textContent:[window.PullzyPlan.areaLabel(venue.area),found.time].join(" · ")}),venue.sample && make("small",{className:"sample-tag",textContent:t("dkSample")}))),
      button(t("evAsk"),"primary plan-main",ask),make("p",{className:"evening-note",textContent:t("evFitWhy")+" "+t("evAskNote")(name)}));
  }
  const steps=(list,name)=>make("section",{className:"evening-steps"},make("h4",{textContent:t("evNext")}),make("ol",{},...list.map(({key,state:stage},index)=>{
    const [title,text]=t("evStep")[key];
    return make("li",{className:"is-"+stage,attrs:stage==="now" ? {"aria-current":"step"} : {}},make("i",{textContent:stage==="done" ? "✓" : index+1,attrs:{"aria-hidden":"true"}}),
      make("div",{},make("strong",{textContent:title}),stage==="done" && make("small",{className:"sr-only",textContent:t("evDone")}),make("span",{textContent:say(text,name)})));
  })));

  // ── The till: any phone that scans the square lands here, without a profile and without the film ──────────────
  const usedKey="pullzy-till";
  const usedHere=()=>{try{return core.forget(JSON.parse(localStorage.getItem(usedKey)) || {},Date.now());}catch{return {};}};
  function till(text){
    const venueCore=window.PullzyVenueCore,found=core.read(text,venueCore.keys),venue=found && venueCore.samples.find(entry=>entry.key===found.venue);
    const box=make("dialog",{id:"till",attrs:{"aria-labelledby":"till-title"}}),clock=at=>new Date(at).toTimeString().slice(0,5);
    let done=false;
    function paint(){
      const verdict=done ? {ok:true} : core.judge(found,venue ? venueCore.span(venue.offer,found.when) : {},usedHere(),Date.now()),why=!verdict.ok && t("tlWhy")[verdict.why];
      box.className=verdict.ok ? "is-ok" : "is-no";
      box.replaceChildren(...[
        make("p",{className:"till-brand",textContent:"Pullzy · "+t("tlTitle")}),
        make("h2",{id:"till-title",tabIndex:-1,textContent:t(done ? "tlDone" : verdict.ok ? "tlYes" : "tlNo")}),
        why && make("p",{className:"till-why",textContent:say(why,clock(verdict.at))}),
        venue && make("article",{},make("b",{textContent:window.PullzyTables.badge(venue)}),make("strong",{textContent:venue.name}),make("small",{className:"sample-tag",textContent:t("tbSample")}),
          make("span",{textContent:window.PullzyTables.items(venue)}),make("span",{textContent:t("tlFor")(new Intl.DateTimeFormat(state.locale,{weekday:"long",day:"numeric",month:"long"}).format(found.when)+", "+window.PullzyTables.hours(venue).split(" ").pop())}),make("code",{textContent:found.code})),
        verdict.ok && !done && button(t("tlUse"),"primary",()=>{
          try{localStorage.setItem(usedKey,JSON.stringify({...usedHere(),[found.code]:Date.now()}));}catch{}
          done=true;paint();box.querySelector("h2").focus({preventScroll:true});
        }),
        done && make("p",{className:"till-why",textContent:t("tlUsed")}),
        make("p",{className:"till-small",textContent:t("tlDemo")+" "+t("tlPrivate")}),
        button(t("tlClose"),"quiet",()=>{history.replaceState(null,"",location.pathname+location.search);location.reload();})
      ].filter(Boolean));
    }
    paint();box.addEventListener("cancel",event=>event.preventDefault());document.body.append(box);box.showModal();box.querySelector("h2").focus({preventScroll:true});
  }
  const scanned=()=>/^#[dm][0-9a-z]{5}[0-9A-Z]{8}$/.test(location.hash) && !document.getElementById("till") && till(location.hash);
  scanned();
  addEventListener("hashchange",scanned);
  return {ticket,suggestion,steps};
})();
updateLanguage();
