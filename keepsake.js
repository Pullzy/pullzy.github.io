"use strict";

const keepsakeCopy={
  tr:{
    keepsake:"Kalp Zarfı",keepsakeLimit:"Fotoğraf tek kez açılır. Ekran görüntüsü veya başka bir cihazla kayıt engellenemez.",
    keepsakeDemo:"Demo eşleşmenle denerken dosya cihazından çıkmaz.",keepsakeFile:"Fotoğraf seç",keepsakeSend:"Tek açımlık gönder",
    keepsakePhoto:"Tek açımlık fotoğraf",keepsakeOpen:"Zarfı aç",keepsakeOpened:"Zarf açıldı",keepsakeWaiting:"Zarf gönderildi",
    keepsakeInvalid:"En fazla 8 MB büyüklüğünde bir JPEG, PNG veya WebP seç.",
    undoPass:"Geçişi geri al",viewProfile:"Profili gör",galleryPrevious:"Önceki fotoğraf",galleryNext:"Sonraki fotoğraf",
    portraitCaption:"Profil fotoğrafı",interestCaption:name=>"İlgi alanı görseli · "+name
  },
  en:{
    keepsake:"Heart Envelope",keepsakeLimit:"The photo opens once. A screenshot or a recording with another device is still possible.",
    keepsakeDemo:"When you try this with a demo match, the file stays on your device.",keepsakeFile:"Choose a photo",keepsakeSend:"Send to view once",
    keepsakePhoto:"View-once photo",keepsakeOpen:"Open envelope",keepsakeOpened:"Envelope opened",keepsakeWaiting:"Envelope sent",
    keepsakeInvalid:"Choose a JPEG, PNG or WebP no larger than 8 MB.",
    undoPass:"Undo pass",viewProfile:"View profile",galleryPrevious:"Previous photo",galleryNext:"Next photo",
    portraitCaption:"Profile photo",interestCaption:name=>"Interest photo · "+name
  }
};
for(const [locale,copy] of Object.entries(keepsakeCopy)) Object.assign(window.ZippySocial[locale],copy);
const sampleKeepsake = "assets/elite-date.webp";
const keepsakeInput=el("keepsake-file");
const sendEnvelope=el("keepsake-send");
const viewEnvelope=el("keepsake-view");
let draftPhoto=null;
let previewUrl=null;
let previewRevision=0;
let closeEnvelopeTimer=0;
function clearDraftPhoto(){
  previewRevision++;
  if(previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl=null;
  draftPhoto=null;
  keepsakeInput.value="";
  const preview=el("keepsake-preview");
  preview.hidden=true;
  preview.removeAttribute("src");
  el("keepsake-submit").disabled=true;
}
function clearOpenedPhoto(){
  clearTimeout(closeEnvelopeTimer);
  el("keepsake-photo").removeAttribute("src");
}
el("keepsake-pick").addEventListener("click",()=>{
  if(activeScreen!=="chat" || !canChatWith(sessionMatch)) return;
  clearDraftPhoto();
  el("keepsake-status").textContent="";
  sendEnvelope.showModal();
});
keepsakeInput.addEventListener("change",event=>{
  const photo=event.target.files?.[0];
  clearDraftPhoto();
  el("keepsake-status").textContent="";
  if(!photo) return;
  if(!["image/jpeg","image/png","image/webp"].includes(photo.type) || !photo.size || photo.size>8*1024*1024){
    el("keepsake-status").textContent=t("keepsakeInvalid");
    return;
  }
  const revision=previewRevision;
  previewUrl=URL.createObjectURL(photo);
  const image=el("keepsake-preview");
  image.src=previewUrl;
  image.decode().then(()=>{
    if(revision!==previewRevision || !sendEnvelope.open) return;
    draftPhoto=photo;
    image.hidden=false;
    el("keepsake-submit").disabled=false;
  }).catch(()=>{
    if(revision===previewRevision) el("keepsake-status").textContent=t("keepsakeInvalid");
  });
});
el("keepsake-submit").addEventListener("click",()=>{
  if(!draftPhoto || !canChatWith(sessionMatch)) return;
  const id=globalThis.crypto.randomUUID();
  // The bot simulates receipt. Neither the photo nor its file name enters saved chat state.
  sendChatMessage(sessionMatch,{keepsake:{id,opened:false}});
  clearDraftPhoto();
  sendEnvelope.close();
});
sendEnvelope.addEventListener("close",clearDraftPhoto);
viewEnvelope.addEventListener("close",clearOpenedPhoto);
viewEnvelope.addEventListener("contextmenu",event=>event.preventDefault());
document.addEventListener("visibilitychange",()=>{
  if(document.hidden && viewEnvelope.open) viewEnvelope.close();
});
function demoKeepsakeReply(keepsake){
  return {side:"bot",openedKeepsake:keepsake.id,keepsake:{id:keepsake.id+"-reply",demo:true,opened:false}};
}
function acknowledgeKeepsake(match,id){
  const sent=match.messages.find(item=>item.side==="me" && item.keepsake?.id===id);
  if(sent) sent.keepsake.opened=true;
}
function openKeepsake(message){
  if(activeScreen!=="chat" || !message.keepsake?.demo || message.keepsake.opened || !canChatWith(sessionMatch)) return;
  message.keepsake.opened=true;
  persist();
  renderChat();
  el("keepsake-photo").src=sampleKeepsake;
  viewEnvelope.showModal();
  closeEnvelopeTimer=setTimeout(()=>{if(viewEnvelope.open) viewEnvelope.close();},12000);
}
function renderKeepsake(message){
  const element=document.createElement(message.side==="bot" && !message.keepsake.opened ? "button" : "p");
  const label=message.keepsake.opened ? "keepsakeOpened" : message.side==="bot" ? "keepsakeOpen" : "keepsakeWaiting";
  element.className="keepsake-bubble";
  element.textContent="♡ "+t(label);
  if(element.tagName==="BUTTON"){
    element.type="button";
    element.addEventListener("click",()=>openKeepsake(message));
  }
  return element;
}
window.ZippyKeepsake={leave(){
  if(sendEnvelope.open) sendEnvelope.close();
  if(viewEnvelope.open) viewEnvelope.close();
}};

let gallery=[];
let imageIndex=0;
let galleryOwner=null;
function paintProfilePhoto(){
  const photo=gallery[imageIndex];
  if(!photo) return;
  window.ZippyCinematic?.paintGalleryState(photo);
  const image=el("profile-view-photo");
  if(!photo.locked) image.src=photo.src;
  el("profile-view-photo").alt=photo.caption;
  el("profile-view-caption").textContent=photo.caption+" · "+(imageIndex+1)+"/"+gallery.length;
  window.PullzyScene?.paint(galleryOwner,photo);
  el("gallery-prev").hidden=gallery.length<2;
  el("gallery-next").hidden=gallery.length<2;
}
function openProfileDetails(id=currentId){
  const person=getProfile(typeof id==="string" ? id : currentId);
  // The vote lock belongs to the deck; it stays on after a match until the next card is dealt.
  if(!["deck","chat","conversations"].includes(activeScreen) || activeScreen==="deck" && progressing || !person) return;
  window.ZippyCinematic?.setGalleryProfile(person);
  galleryOwner=person;
  gallery=window.ZippyCinematic?.galleryFor(person) ||
    portraitGallery(person).map((src,index)=>({src,name:person.photos?.[index]?.src,caption:t("portraitCaption")}));
  imageIndex=0;
  el("profile-view-name").textContent=person.name+", "+person.age;
  el("profile-view-city").textContent=person.city+window.PullzyVoices.from(person);
  renderPresence(el("profile-view-presence"),person);
  window.PullzyVoices.put(el("profile-view-bio"),window.PullzyVoices.bio(person));
  el("profile-view-tags").replaceChildren(...person.tags[langIndex()].map(tag=>{
    const label=document.createElement("span");
    label.textContent=tag;
    return label;
  }));
  window.PullzyHello?.offer(person);
  window.PullzyRuby?.mark("view-ruby",person);
  renderExpandedProfile(el("view-expanded-profile"),person);
  renderCommonGround(el("view-common-ground"),person);
  paintProfilePhoto();
  el("profile-view").showModal();
}
function shiftGallery(amount){
  if(gallery.length<2) return;
  imageIndex=(imageIndex+amount+gallery.length)%gallery.length;
  paintProfilePhoto();
}
el("view-profile").addEventListener("click",openProfileDetails);
// Closing the profile leaves you in the chat you came from.
for(const id of ["chat-profile","chat-name"]) el(id).addEventListener("click",()=>openProfileDetails(sessionMatch));
el("gallery-prev").addEventListener("click",()=>shiftGallery(-1));
el("gallery-next").addEventListener("click",()=>shiftGallery(1));
el("profile-view").addEventListener("keydown",event=>{
  if(event.key!=="ArrowLeft" && event.key!=="ArrowRight") return;
  event.preventDefault();
  shiftGallery(event.key==="ArrowRight" ? 1 : -1);
});
updateLanguage();

const polishCopy = {
  tr:{
    presenceSetting:"Çevrimiçi ve son görülme görünürlüğü",presenceHidden:"Gizle",presenceOnlineOnly:"Yalnızca çevrimiçi",presenceWithRecent:"Çevrimiçi ve son görülme",
    presenceOnline:"Çevrimiçi",presenceRecent:minutes=>minutes+" dk önce aktif",
    reserveWaitingCount:n=>n+" bekliyor",reserveReadyCount:n=>n+" hazır",reserveIsReady:"Tekrar bakmaya hazır",
    reserveTryNow:"Demoda beklemeyi atla",reserveDemoReady:"24 saatlik bekleme demoda ileri alındı. Şimdi bu profile tekrar bakabilirsin.",
    reserveRemove:"İlmekten çıkar",reserveRemoved:"Profil İlmekler’den çıkarıldı."
  },
  en:{
    presenceSetting:"Online and last seen visibility",presenceHidden:"Hide",presenceOnlineOnly:"Online only",presenceWithRecent:"Online and last seen",
    presenceOnline:"Online",presenceRecent:minutes=>"Active "+minutes+" min ago",
    reserveWaitingCount:n=>n+" waiting",reserveReadyCount:n=>n+" ready",reserveIsReady:"Ready for another look",
    reserveTryNow:"Skip wait in demo",reserveDemoReady:"The demo advanced the 24-hour wait. You can revisit this profile now.",
    reserveRemove:"Remove from Stitches",reserveRemoved:"Profile removed from Stitches."
  }
};
for(const [locale,copy] of Object.entries(polishCopy)) Object.assign(window.ZippySocial[locale],copy);
function renderPresence(element,profile){
  const seed=[...profile.id].reduce((total,char)=>total+char.charCodeAt(0),0);
  const setting=state.presenceMode;
  const online=seed%5<2;
  const hidden=setting==="hidden" || seed%7===0 || !online && setting!=="recent";
  element.hidden=hidden;
  element.classList.toggle("is-online",!hidden && online);
  if(!hidden) element.textContent=online ? t("presenceOnline") : t("presenceRecent")(7+seed%52);
}
el("presence-mode").addEventListener("change",event=>{
  state.presenceMode=event.target.value;
  persist();
  if(activeScreen==="deck" && currentId) renderPresence(el("profile-presence"),getProfile(currentId));
});
updateLanguage();

const activeReserveCopy={
  tr:{
    reserveHelp:"İlmeğe aldığın profilleri burada yeniden değerlendir. 24 saat içinde de beğenebilir veya bir kez mesaj bırakabilirsin.",
    reserveActiveFor:minutes=>minutes>=60 ? "İlmekte · "+Math.ceil(minutes/60)+" sa. kaldı" : "İlmekte · "+minutes+" dk. kaldı",
    reserveLiked:name=>name+" profiline beğeni gönderildi.",reserveMessage:"Bir mesaj yaz",reserveMessageDone:"Mesaj gönderildi",
    reserveNoteHelp:"Eşleşme öncesinde bu profile yalnızca bir mesaj bırakabilirsin. Eşleşirsen mesaj sohbette görünür.",
    reserveNoteTarget:"Mesajı nereye bırakacaksın?",noteSignalLabel:"Bugünün Daveti’ne mesaj",noteSignalTitle:name=>name+" · Bugünün Daveti"
  },
  en:{
    reserveHelp:"Revisit the profiles you’ve saved. You can like someone or leave one message before the 24-hour wait is up.",
    reserveActiveFor:minutes=>minutes>=60 ? "Saved · "+Math.ceil(minutes/60)+" hr left" : "Saved · "+minutes+" min left",
    reserveLiked:name=>"Like sent to "+name+".",reserveMessage:"Write one message",reserveMessageDone:"Message sent",
    reserveNoteHelp:"You can leave one message on this profile before you match. It’ll appear in chat if you both match.",
    reserveNoteTarget:"What are you replying to?",noteSignalLabel:"Message on Today’s Invite",noteSignalTitle:name=>name+" · Today’s Invite"
  }
};
for(const [locale,copy] of Object.entries(activeReserveCopy)) Object.assign(window.ZippySocial[locale],copy);
updateLanguage();
