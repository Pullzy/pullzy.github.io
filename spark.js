"use strict";

const sparkCopy={
  tr:{
    missedSpark:"Eşleşme kaçtı",
    mediaPicker:"Sohbete ekle",mediarose:"Gül",mediamoon:"Ay",mediacoffee:"Kahve",mediawave:"Selam",
    mediakiss:"Öpücük",mediastar:"Yıldız",mediamusic:"Müzik",mediawink:"Göz kırpma",mediahug:"Sarılma",
    replyAction:"Yanıtla",replyTo:"Yanıtladığın mesaj",shortNoteHelp:"Profil başına bir yorum. Emoji dahil en fazla 20 karakter.",
    notePromptTitle:name=>name+" · Tanışma sorusu",notePhotoNumber:n=>"Fotoğraf "+n,
    talkFirst:"Eşleşmeyi kaldırmak için iki tarafın da bir mesaj göndermesi gerekir."
  },
  en:{
    missedSpark:"Missed a match",
    mediaPicker:"Add to chat",mediarose:"Rose",mediamoon:"Moon",mediacoffee:"Coffee",mediawave:"Hello",
    mediakiss:"Kiss",mediastar:"Star",mediamusic:"Music",mediawink:"Wink",mediahug:"Hug",
    replyAction:"Reply",replyTo:"Replying to",shortNoteHelp:"One comment per profile. Up to 20 characters, including emoji.",
    notePromptTitle:name=>name+" · Profile prompt",notePhotoNumber:n=>"Photo "+n,
    talkFirst:"Both people must send a message before unmatching."
  }
};
for(const [locale,copy] of Object.entries(sparkCopy)) Object.assign(window.ZippySocial[locale],copy);

Object.assign(window.ZippySocial.tr,{
  readyTitle:"Zip’lemeye hazır mısın?",readyCopy:"Fermuarı yukarı çekerek beğen, aşağı çekerek geç.",readyStart:"Zip’lemeye başla",readyFeatures:"Pullzy’yi tanı"
});
Object.assign(window.ZippySocial.en,{
  readyTitle:"Ready to zip?",readyCopy:"Pull the zipper up to like or down to pass.",readyStart:"Start zipping",readyFeatures:"Get to know Pullzy"
});
el("intro-next").addEventListener("click",()=>window.PullzyQuick.open(window.ZippyJourney.openQuick));

const setupStorageCopy={
  tr:["Profili tamamla","Değişiklikleri kaydet","Bu cihazda hatırla","İsteğe bağlı. Açarsan profilin, fotoğrafların ve demo etkinliğin bu tarayıcıda saklanır. Kapalıyken sekmeyi kapatır veya yenilersen yeniden başlarsın.","Profil bu tarayıcıya kaydedilemedi. Tekrar dene veya ilk kez profil oluşturuyorsan hatırlamayı kapatıp devam et."],
  en:["Finish profile","Save changes","Remember on this device","Optional. This keeps your profile, photos and demo activity in this browser. With it off, refreshing or closing the tab starts over.","Couldn’t save in this browser. Try again, or if this is your first profile, turn off Remember and continue."],
  de:["Profil fertigstellen","Änderungen speichern","Auf diesem Gerät merken","Optional. Dein Profil, deine Fotos und deine Demo-Aktivität bleiben in diesem Browser. Sonst beginnst du nach dem Neuladen oder Schließen von vorn.","Speichern fehlgeschlagen. Versuche es erneut oder deaktiviere beim ersten Profil die Speicheroption."],
  fr:["Terminer le profil","Enregistrer les modifications","Mémoriser sur cet appareil","Facultatif. Ton profil, tes photos et ton activité de démo restent dans ce navigateur. Sinon, tu recommences si tu actualises ou fermes l’onglet.","Échec de l’enregistrement. Réessaie ou décoche cette option si c’est ton premier profil."],
  es:["Completar perfil","Guardar cambios","Recordar en este dispositivo","Opcional. Tu perfil, fotos y actividad de la demo se guardan en este navegador. Si desactivas esta opción, al recargar o cerrar la pestaña vuelves a empezar.","No se pudo guardar. Vuelve a intentarlo o desactiva esta opción si es tu primer perfil."]
};
const setupStorageKeys=["setupFinishProfile","setupSaveChanges","setupRemember","setupRememberCopy","setupStorageError"];
for(const [locale,labels] of Object.entries(setupStorageCopy)){
  setupStorageKeys.forEach((key,index)=>{window.ZippySocial[locale][key]=labels[index];});
}

for(const [locale,copy] of Object.entries({
  tr:{setupPhotos:"Profil fotoğrafları",setupPhotosHint:"Bir fotoğrafla başlayabilirsin. Üç farklı fotoğraf, seni tanımak ve sohbet açmak için daha fazla ipucu verir. En fazla beş fotoğraf ekleyebilirsin. İlk fotoğrafın kapak olur. Fotoğraflar bu demoda sunucuya yüklenmez.",setupPhotoAdd:"Fotoğraf ekle",setupPhotoCount:n=>n+" / 5 fotoğraf",setupPhotoRemove:n=>"Fotoğraf "+n+" kaldır",setupPhotosRequired:"Devam etmek için bir profil fotoğrafı ekle.",setupPhotosLoading:"Fotoğraflar hazırlanıyor…",setupPhotoFailed:"Bazı fotoğraflar okunamadı, 15 MB’ı aştı veya zaten eklenmişti."},
  en:{setupPhotos:"Profile photos",setupPhotosHint:"One photo is enough to start. Three different photos give people more ways to get to know you and start a conversation. You can add up to five. Your first photo is the cover. The demo never uploads your photos.",setupPhotoAdd:"Add photos",setupPhotoCount:n=>n+" / 5 photos",setupPhotoRemove:n=>"Remove photo "+n,setupPhotosRequired:"Add one profile photo to continue.",setupPhotosLoading:"Preparing photos…",setupPhotoFailed:"Some photos couldn't be read, exceeded 15 MB, or were duplicates."}
})) Object.assign(window.ZippySocial[locale],copy);

const setupCameraCopy={
  tr:["Fotoğraf çek","Kamera açılıyor…","Tarayıcı kamerayı açamadı. Cihaz kamerasını deneyebilir veya galeriden bir fotoğraf seçebilirsin.","Cihaz kamerası","Çek","Yeniden çek","Fotoğrafı kullan","Çekilen profil fotoğrafı"],
  en:["Take a photo","Opening camera…","The browser couldn’t open your camera. Try the device camera or choose a photo from your gallery.","Device camera","Capture","Retake","Use photo","Captured profile photo"],
  de:["Foto aufnehmen","Kamera wird geöffnet …","Die Kamera konnte nicht geöffnet werden. Probiere die Gerätekamera oder wähle ein Foto aus der Galerie.","Gerätekamera","Aufnehmen","Erneut aufnehmen","Foto verwenden","Aufgenommenes Profilfoto"],
  fr:["Prendre une photo","Ouverture de l’appareil photo…","Le navigateur n’a pas pu ouvrir la caméra. Essaie l’appareil photo ou choisis une photo dans ta galerie.","Appareil photo","Prendre","Reprendre","Utiliser la photo","Photo de profil prise"],
  es:["Hacer una foto","Abriendo la cámara…","El navegador no pudo abrir la cámara. Usa la cámara del dispositivo o elige una foto de la galería.","Cámara del dispositivo","Capturar","Repetir","Usar foto","Foto de perfil capturada"]
};
const setupCameraKeys=["setupCameraOpen","setupCameraStarting","setupCameraUnavailable","setupCameraNative","setupCameraCapture","setupCameraRetake","setupCameraUse","setupCameraPreview"];
for(const [locale,labels] of Object.entries(setupCameraCopy)){
  setupCameraKeys.forEach((key,index)=>{window.ZippySocial[locale][key]=labels[index];});
}

const noteSegmenter=typeof Intl.Segmenter==="function" ? new Intl.Segmenter(undefined,{granularity:"grapheme"}) : null;
function noteCharacters(value){
  return noteSegmenter ? [...noteSegmenter.segment(value)].map(unit=>unit.segment) : Array.from(value);
}
function countNote(value){return noteCharacters(value).length;}
function updateNoteCount(){
  const input=el("note-message");
  const parts=noteCharacters(input.value);
  if(parts.length>20) input.value=parts.slice(0,20).join("");
  el("note-count").textContent=Math.min(parts.length,20)+"/20";
}
el("note-message").addEventListener("input",updateNoteCount);
function fillNoteTargets(person,selected){
  const photos=window.ZippyCinematic?.galleryFor(person).filter(photo=>!photo.locked).map(photo=>photo.src) || portraitGallery(person);
  const choices=[];
  if(noteTarget.reserved || selected==="photo") choices.push(...photos.map((src,index)=>["photo:"+src,t("notePhotoNumber")(index+1)]));
  if(noteTarget.reserved || selected!=="photo") choices.push(["bio",t("commentBio")],["prompt",t("profilePrompt")],["signal",t("noteSignalLabel")]);
  const control=el("reserve-note-target");
  control.replaceChildren(...choices.map(([value,label])=>{
    const option=document.createElement("option"); option.value=value;option.textContent=label;return option;
  }));
  control.value=selected==="photo" ? choices[0]?.[0] || "bio" : selected;
  setNoteTarget(control.value);
}
function setNoteTarget(value){
  noteTarget.target=value.startsWith("photo:") ? "photo" : value;
  noteTarget.photo=value.startsWith("photo:") ? value.slice(6) : null;
}

let replyDraft=null;
function clearChatReply(){
  replyDraft=null;
  el("chat-reply").hidden=true;
}
window.ZippySpark={clearReply:clearChatReply};
el("chat-reply-cancel").addEventListener("click",clearChatReply);
function addReplyAction(bubble,message){
  const text=(displayMessage(message) || (message.media ? t("attachmentPreview") : "")).trim();
  if(!text) return;
  const button=document.createElement("button");
  button.type="button";
  button.className="chat-reply-action";
  button.setAttribute("aria-label",t("replyAction")+": "+text.slice(0,60));
  button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 7 4.5 12l5.5 5M5 12h8.5c3.5 0 5.5 1.8 6 5.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  button.addEventListener("click",()=>{
    replyDraft=text.slice(0,120);
    el("chat-reply-label").textContent=t("replyTo")+" · "+replyDraft;
    el("chat-reply").hidden=false;
    el("message").focus();
  });
  bubble.append(button);
}
function takeChatReply(){
  const quoted=replyDraft;
  clearChatReply();
  return quoted ? {quote:quoted} : {};
}
function appendChatQuote(bubble,quote){
  const element=document.createElement("blockquote");
  element.textContent=quote;
  bubble.append(element);
}

let missedId=null;
let missedTimer=0;
function clearMissedSpark(){
  clearTimeout(missedTimer);
  missedId=null;
  el("missed-spark").hidden=true;
}
function showMissedSpark(id){
  clearMissedSpark();
  missedId=id;
  el("missed-spark").hidden=false;
  missedTimer=setTimeout(clearMissedSpark,8500);
}
el("missed-undo").addEventListener("click",()=>{
  if(missedId && state.lastPass?.id===missedId) restoreLastPass();
});
el("missed-hold").addEventListener("click",()=>{
  if(!missedId || state.lastPass?.id!==missedId || !restoreLastPass(false)) return;
  const profile=getProfile(currentId);
  if(!profile) return;
  state.held[profile.id]=Date.now()+day;
  state.heldCities[profile.id]=profile.city;
  persist();
  progressing=true;
  finishDecision(profile,false,"holdSent");
});

function canManageConnection(match,action){
  if(!match) return false;
  if(action==="block" || match.peopleVerified!==true) return true;
  return Boolean((match.spoken?.me || match.messages.some(message=>message.side==="me" && message.text?.trim())) &&
    (match.spoken?.bot || match.messages.some(message=>message.side==="bot" && message.text?.trim())));
}

updateLanguage();
