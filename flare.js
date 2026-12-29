"use strict";

const flareCopy={
  tr:{leaveNote:"Yorum bırak",noteDetail:"Profil ayrıntısına yorum",spotlightInfoTitle:"Sahne Işığı nedir?",
    spotlightExplain:"Sahne Işığı profilini Keşfet’te 30 dakika öne çıkarır. Her hafta bir ücretsiz hak yenilenir. Ek hakları Premium ekranında bulabilirsin."},
  en:{leaveNote:"Leave a comment",noteDetail:"Comment on a profile detail",spotlightInfoTitle:"What is Spotlight?",
    spotlightExplain:"Spotlight features your profile in Discover for 30 minutes. One free use renews each week. Find extra uses in the Premium screen."}
};
for(const [locale,copy] of Object.entries(flareCopy)) Object.assign(window.ZippySocial[locale],copy);
const atelierHelpCopy={
  tr:{
    holdHelp:"İlmek nasıl çalışır?",introNotices:"Bildirim kontrolleri",connectionNotice:"Yeni bağlantı bildirimi",profileDetailsShortcut:"Profil ayrıntıları ve sosyal hesaplar",
    sealExplain:"Aşk Mührü, bir profile ilgini vurgulayan özel bir beğeni (Super Like) gönderir. Eşleşmek için ilginin karşılıklı olması gerekir. Her pazartesi 7 ücretsiz hak yenilenir. Ek hakları Premium ekranında bulabilirsin.",
    holdExplain:"Kararsız kaldığın profili 24 saatliğine İlmekler’e al. Bu süre içinde profili beğenebilir veya bir kez kısa yorum gönderebilirsin. Ertesi gün profile Keşfet’te yeniden bakabilirsin. Düğmede Bir şans daha yazıyorsa son geçişini geri alır."
  },
  en:{
    holdHelp:"How does On a Stitch work?",introNotices:"Notification controls",connectionNotice:"New connection notification",profileDetailsShortcut:"Profile details and social accounts",
    sealExplain:"A Love Seal sends a Super Like to show a profile you’re particularly interested. A match still needs mutual interest. Seven free uses renew every Monday. Find extra uses in the Premium screen.",
    holdExplain:"Save a profile in Stitches for 24 hours. While it’s there, you can like it or leave one short comment. The profile can return to Discover the next day. If the button says One more chance, it undoes your last pass."
  }
};
for(const [locale,copy] of Object.entries(atelierHelpCopy)) Object.assign(window.ZippySocial[locale],copy);
function showNoteOptions(id){
  const dialog=el("profile-note");
  const matched=activeScreen==="chat" && id===sessionMatch && canChatWith(id);
  if(!matched && isOverseasProfile(id)){toast(t("overseasNoteLocked"));return;}
  const saved=matched ? null : state.profileNotes[id];
  noteTarget={id,matched};
  const summary=el("note-sent-summary");
  el("profile-note-title").textContent=t(saved ? "noteReceiptTitle" : "loveNoteTitle");
  el("note-options").hidden=Boolean(saved);
  el("note-editor").hidden=true;
  summary.hidden=!saved;
  summary.textContent=saved ? saved.text : "";
  if(!dialog.open) dialog.showModal();
  el("profile-note-title").focus();
}
Object.assign(window.ZippySocial.tr,{loveNoteTitle:"Aşk Mektubu",loveNoteExplain:"Eşleşmeden önce bir fotoğrafa veya profil ayrıntısına kısa bir yorum gönder. Her profile bir kez yazabilirsin. Emoji dahil en fazla 20 karakter kullanabilirsin. Eşleşirseniz yorum sohbetinizde görünür.",noteReceiptTitle:"Gönderilen yorum",noteSavedView:"Yorumu gör",noteEmptyError:"Göndermek için kısa bir yorum yaz.",noteUnavailable:"Bu profile şu anda yorum gönderilemiyor."});
Object.assign(window.ZippySocial.en,{loveNoteTitle:"Love Letter",loveNoteExplain:"Send a short comment on a photo or profile detail before you match. You can write once per profile, using up to 20 characters including emoji. If you match, the comment appears in your chat.",noteReceiptTitle:"Sent comment",noteSavedView:"View comment",noteEmptyError:"Write a short comment before sending.",noteUnavailable:"You can’t comment on this profile right now."});
function startLoveNote(){
  if(activeScreen!=="deck" || !currentId){toast(t("noteUnavailable"));return;}
  showNoteOptions(currentId);
}
el("comment-open").addEventListener("click",startLoveNote);
el("chat-profile-comment").addEventListener("click",()=>{
  if(activeScreen==="chat" && canChatWith(sessionMatch)) showNoteOptions(sessionMatch);
});
el("note-back").addEventListener("click",()=>{
  if(noteTarget?.id) showNoteOptions(noteTarget.id);
});
for(const [id,target] of [["note-pick-photo","photo"],["note-pick-bio","bio"]]){
  el(id).addEventListener("click",()=>openProfileNote(target));
}
function launchMatchFlares(){
  const container=el("match-flares");
  container.replaceChildren();
  if(motion.matches) return;
  const pieces=Array.from({length:30},(_,index)=>{
    const dot=document.createElement("i");
    dot.textContent=index%5===0 ? "♡" : index%3===0 ? "✦" : "•";
    const angle=index/30*2*Math.PI;
    const reach=85+(index%7)*18;
    dot.style.setProperty("--flare-x",Math.cos(angle)*reach+"px");
    dot.style.setProperty("--flare-y",Math.sin(angle)*reach+"px");
    dot.style.setProperty("--flare-delay",(index%6)*22+"ms");
    return dot;
  });
  container.append(...pieces);
}
function portraitGallery(person){
  return person.photos ? person.photos.map(photo=>image(photo.src)) : [image(person.portrait || person.id)];
}
updateLanguage();
