"use strict";

const refreshCopy={
  tr:{
    noticeTitle:"Bildirimler",noticeCopy:"Yeni beğeniler, eşleşmeler ve mesajlar burada görünür.",
    noticeEmpty:"Henüz yeni bir bildirim yok."
  },
  en:{
    noticeTitle:"Notifications",noticeCopy:"See new likes, matches and messages here.",
    noticeEmpty:"No new notifications yet."
  }
};
for(const [locale,copy] of Object.entries(refreshCopy)) Object.assign(window.ZippySocial[locale],copy);
let latestNotice="";
function recordNotice(message){
  latestNotice=message;
  el("notice-latest").textContent=message;
  el("notice-open").classList.add("has-notice");
}
el("notice-open").addEventListener("click",()=>{
  el("notice-open").classList.remove("has-notice");
  el("notice-latest").textContent=latestNotice || t("noticeEmpty");
  el("notice-menu").showModal();
});

updateLanguage();
