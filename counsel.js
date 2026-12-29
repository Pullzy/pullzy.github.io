"use strict";

// The pop-up that offers the relationship counsellor before a decision, and the report form behind it.
for(const [locale,copy] of Object.entries({
  tr:{
    counselYes:"Evet, önce danışalım",counselNo:"Hayır, devam et",counselSafe:"Kendini güvende hissetmiyorsan danışman gerekmez, hemen devam edebilirsin.",
    counselTitles:{silence:(name,span)=>span+"dür ses yok",stuck:()=>"Burada takıldınız gibi",report:name=>name+" için bildirimden önce",block:name=>name+" için engelden önce",unmatch:()=>"Vazgeçmeden önce"},
    counselTexts:{
      silence:(name,by)=>by==="me" ? "Son mesaj senden. İkinci bir mesaj atmadan ya da vazgeçmeden önce ilişki danışmanıyla iki dakika bakmak ister misin?" : name+" son mesajı yazdı ve cevap bekliyor olabilir. Dönmek istiyor ama ne yazacağını bilmiyorsan ilişki danışmanı yardımcı olabilir. Bakalım mı?",
      stuck:()=>"Bazen konu değil, konuşma biçimi yorar. İlişki danışmanıyla kısaca bakıp sakin bir cümle bulmak ister misin?",
      report:()=>"Bir yanlış anlaşılma mı, yoksa sınırını aşan bir şey mi, emin değilsen önce ilişki danışmanıyla bakabilirsin. Bakalım mı?",
      block:()=>"Engellemek hakkın. Aklında bir soru kaldıysa önce ilişki danışmanıyla konuşabilirsin. Konuşalım mı?",
      unmatch:name=>name+" ile sohbet kalıcı olarak silinir. Kararsızsan ya da nazik bir kapanış cümlesi arıyorsan önce ilişki danışmanına bakabilirsin. Bakalım mı?"},
    reportTitle:name=>name+" neden bildiriliyor?",reportWhy:"Neden",reportBlock:"Aynı zamanda engelle",
    reportReasons:{rude:"Rahatsız edici mesaj ya da fotoğraf",fake:"Sahte profil",money:"Para ya da özel bilgi istedi",minor:"18 yaşından küçük olabilir",threat:"Tehdit etti ya da korkuttu",other:"Başka bir neden"},
    reportLocal:"Bu bir demo: bildirimin yalnızca bu cihaza kaydedilir, bir inceleme ekibine iletilmez.",reportSave:"Bildirimi kaydet",
    reportSaved:"Bildirim bu cihaza kaydedildi.",reportSavedBlocked:name=>"Bildirim bu cihaza kaydedildi, "+name+" engellendi.",
    reportUrgent:"Acil bir tehlike varsa bulunduğun yerdeki acil yardım hattını ara. Mesajları silme, gerekirse gösterebilirsin."
  },
  en:{
    counselYes:"Yes, let’s talk first",counselNo:"No, continue",counselSafe:"If you don’t feel safe you don’t need a counsellor. You can continue right away.",
    counselTitles:{silence:(name,span)=>"Quiet for "+span,stuck:()=>"You two seem stuck",report:name=>"Before you report "+name,block:name=>"Before you block "+name,unmatch:()=>"Before you let go"},
    counselTexts:{
      silence:(name,by)=>by==="me" ? "You wrote last. Would you like two minutes with the relationship counsellor before you write again or give up?" : name+" wrote last and may be waiting. If you want to answer but don’t know what to say, the relationship counsellor can help. Shall we look?",
      stuck:()=>"Sometimes it’s not the topic but the way of talking that wears you out. Would you like to look at it briefly with the relationship counsellor and find a calm sentence?",
      report:()=>"If you’re not sure whether it’s a misunderstanding or something that crossed your line, you can look at it with the relationship counsellor first. Shall we?",
      block:()=>"Blocking is your right. If something is still on your mind you can talk to the relationship counsellor first. Shall we?",
      unmatch:name=>"The chat with "+name+" will be deleted for good. If you’re undecided or want a kind closing line, you can check with the relationship counsellor first. Shall we?"},
    reportTitle:name=>"Why are you reporting "+name+"?",reportWhy:"Reason",reportBlock:"Block as well",
    reportReasons:{rude:"Upsetting message or photo",fake:"Fake profile",money:"Asked for money or private details",minor:"May be under 18",threat:"Threatened or scared me",other:"Something else"},
    reportLocal:"This is a demo: your report is saved on this device only and isn’t passed on to a review team.",reportSave:"Save report",
    reportSaved:"The report is saved on this device.",reportSavedBlocked:name=>"The report is saved on this device and "+name+" is blocked.",
    reportUrgent:"If there is immediate danger, call your local emergency number. Don’t delete the messages, you may need to show them."
  }
})) Object.assign(window.ZippySocial[locale],copy);

window.PullzyCounsel=(()=>{
  const core=window.PullzyCounselCore,menu=el("counsel-menu"),sheet=el("report-menu");
  let open=null,reporting=null,timer=0;
  function offer(id,row){
    const name=getProfile(id).name,span=window.PullzySupportCore.span(row.hours || 0)[langIndex()];
    open={id,...row};
    el("counsel-title").textContent=t("counselTitles")[row.kind](name,span);
    el("counsel-text").textContent=t("counselTexts")[row.kind](name,row.by);
    el("counsel-safe").hidden=!["report","block","unmatch"].includes(row.kind);
    menu.showModal();
  }
  const remember=({id,kind,mark})=>{
    const match=state.matches[id];
    if(match){(match.counsel ||= {})[kind]=mark || Date.now();persist();}
  };
  el("counsel-yes").addEventListener("click",()=>{
    const row=open;open=null;
    menu.close();remember(row);
    window.ZippySupport.open({about:row.id,key:row.why==="harsh" ? "argue" : core.situation[row.kind],
      pending:["report","block","unmatch"].includes(row.kind) ? {id:row.id,action:row.kind} : null});
  });
  el("counsel-no").addEventListener("click",()=>{
    const row=open;open=null;
    menu.close();remember(row);
    if(["report","block","unmatch"].includes(row.kind)) proceed(row.id,row.kind);
  });
  // Escape leaves everything as it was. A closed silence or deadlock hint does not come straight back.
  menu.addEventListener("close",()=>{if(open && !["report","block","unmatch"].includes(open.kind)) remember(open);open=null;});
  function offerFirst(id,action){
    if(!core.first(action,state.matches[id]?.counsel)) return false;
    offer(id,{kind:action});
    return true;
  }
  const proceed=(id,action)=>askConnectionAction(id,action,true);
  // Looks at the open chat shortly after it changes, never while something is being written or shown.
  function check(id){
    clearTimeout(timer);
    timer=setTimeout(()=>{
      const match=state.matches[id];
      if(activeScreen!=="chat" || sessionMatch!==id || !match || !canChatWith(id) || document.hidden || document.querySelector("dialog[open]") ||
        el("message").value.trim() || (match.replies || []).some(reply=>reply.talk)) return;
      const row=core.due({messages:match.messages,seen:match.counsel});
      if(row) offer(id,row);
    },1100);
  }
  function report(id){
    const person=getProfile(id);
    if(!person || !state.matches[id]) return;
    reporting=id;
    el("report-title").textContent=t("reportTitle")(person.name);
    el("report-reasons").replaceChildren(...core.reasons.map(key=>{
      const label=document.createElement("label"),input=document.createElement("input"),text=document.createElement("span");
      input.type="radio";input.name="report-reason";input.value=key;input.required=true;
      text.textContent=t("reportReasons")[key];
      input.addEventListener("change",()=>{el("report-urgent").hidden=!core.urgent.includes(key);el("report-urgent").textContent=t("reportUrgent");});
      label.append(input,text);
      return label;
    }));
    el("report-urgent").hidden=true;
    el("report-block").checked=true;
    sheet.showModal();
  }
  el("report-form").addEventListener("submit",event=>{
    event.preventDefault();
    const id=reporting,person=getProfile(id),reason=new FormData(event.target).get("report-reason"),block=el("report-block").checked;
    if(!person || !reason) return;
    (state.reports ||= []).push({id,name:person.name,reason,at:Date.now()});
    persist();
    sheet.close();
    if(block) applyConnectionAction(id,"block");
    toast(block ? t("reportSavedBlocked")(person.name) : t("reportSaved"));
  });
  return {offerFirst,proceed,check,report};
})();
updateLanguage();
