"use strict";

const connectionCopy = {
  tr:{
    testReminder:"Bildirimi dene",testNotice:"Pullzy test bildirimi.",
    blockedPeople:"Engellenen kişiler",blockedEmpty:"Engellenen kişi yok.",unblockAction:"Engeli kaldır",
    blockAction:"Engelle",reportAction:"Bildir",unmatchAction:"Eşleşmeyi kaldır",cancelAction:"Vazgeç",
    blockConfirm:name=>name+" engellensin mi?",unmatchConfirm:name=>name+" ile eşleşme kaldırılsın mı?",
    blockExplanation:"Sohbet gizlenir ve iletişim durur. Dilersen Ayarlar’dan engeli kaldırabilirsin.",
    unmatchExplanation:"Bu eşleşme ve sohbet silinir. Bu işlem geri alınamaz.",
    reserveMatch:"Beğen ve eşleş",unreadCount:n=>n+" yeni mesaj",flightStatus:(a,b)=>a+" → "+b+" uçuşu"
  },
  en:{
    testReminder:"Test notification",testNotice:"Pullzy test notification.",
    blockedPeople:"Blocked people",blockedEmpty:"No blocked profiles.",unblockAction:"Unblock",
    blockAction:"Block",reportAction:"Report",unmatchAction:"Unmatch",cancelAction:"Cancel",
    blockConfirm:name=>"Block "+name+"?",unmatchConfirm:name=>"Unmatch "+name+"?",
    blockExplanation:"The chat is hidden and contact stops. You can unblock this person in Settings.",
    unmatchExplanation:"This removes the match and deletes the chat. This can’t be undone.",
    reserveMatch:"Like and match",unreadCount:n=>n+" new "+(n===1?"message":"messages"),flightStatus:(a,b)=>"Flying "+a+" → "+b
  },
  de:{testReminder:"Benachrichtigung testen",testNotice:"Pullzy-Testbenachrichtigung.",blockedPeople:"Blockierte Personen",blockedEmpty:"Keine blockierten Profile.",unblockAction:"Entsperren",blockAction:"Blockieren",reportAction:"Melden",
    unmatchAction:"Match aufheben",cancelAction:"Abbrechen",blockConfirm:name=>name+" blockieren?",unmatchConfirm:name=>"Match mit "+name+" aufheben?",
    blockExplanation:"Der Chat wird ausgeblendet und der Kontakt gestoppt. Du kannst die Sperre in den Einstellungen aufheben.",
    unmatchExplanation:"Match und Chat werden endgültig gelöscht.",reserveMatch:"Liken und matchen",unreadCount:n=>n+" neue Nachrichten",flightStatus:(a,b)=>"Flug "+a+" → "+b},
  fr:{testReminder:"Tester la notification",testNotice:"Notification de test Pullzy.",blockedPeople:"Personnes bloquées",blockedEmpty:"Aucun profil bloqué.",unblockAction:"Débloquer",blockAction:"Bloquer",reportAction:"Signaler",
    unmatchAction:"Supprimer le match",cancelAction:"Annuler",blockConfirm:name=>"Bloquer "+name+" ?",unmatchConfirm:name=>"Supprimer le match avec "+name+" ?",
    blockExplanation:"La discussion est masquée et le contact interrompu. Tu peux débloquer cette personne dans les réglages.",
    unmatchExplanation:"Le match et le chat seront définitivement supprimés.",reserveMatch:"Aimer et matcher",unreadCount:n=>n+" nouveaux messages",flightStatus:(a,b)=>"Vol "+a+" → "+b},
  es:{testReminder:"Probar aviso",testNotice:"Aviso de prueba de Pullzy.",blockedPeople:"Personas bloqueadas",blockedEmpty:"No hay perfiles bloqueados.",unblockAction:"Desbloquear",blockAction:"Bloquear",reportAction:"Denunciar",
    unmatchAction:"Eliminar match",cancelAction:"Cancelar",blockConfirm:name=>"¿Bloquear a "+name+"?",unmatchConfirm:name=>"¿Eliminar el match con "+name+"?",
    blockExplanation:"El chat se oculta y el contacto se detiene. Puedes desbloquear a esta persona en Ajustes.",
    unmatchExplanation:"Se elimina el match y el chat de forma permanente.",reserveMatch:"Me gusta y hacer match",unreadCount:n=>n+" mensajes nuevos",flightStatus:(a,b)=>"Vuelo "+a+" → "+b}
};
for(const [locale,copy] of Object.entries(connectionCopy)) Object.assign(window.ZippySocial[locale],copy);

let connectionChoice = null;
// The counsellor is offered before anything is ended or reported; either answer leads on from there.
function askConnectionAction(id,action,asked=false){
  if(!asked && state.matches[id] && getProfile(id) && window.PullzyCounsel.offerFirst(id,action)) return;
  if(action==="report"){window.PullzyCounsel.report(id);return;}
  const person = getProfile(id);
  if(!person || !state.matches[id] || !canManageConnection(state.matches[id],action)) return;
  connectionChoice = {id,action};
  const dialog = el("connection-menu");
  el("connection-title").textContent = t(action+"Confirm")(person.name);
  el("connection-explanation").textContent = t(action+"Explanation");
  el("connection-confirm").textContent = t(action+"Action");
  dialog.returnValue = "";
  dialog.showModal();
}

function renderConnectionActions(container,id){
  container.classList.add("connection-actions");
  container.replaceChildren(...["unmatch","block","report"].map(action=>{
    const button = document.createElement("button");
    button.type = "button";
    button.className = "secondary";
    button.textContent = t(action+"Action");
    button.disabled = action!=="report" && !canManageConnection(state.matches[id],action);
    if(button.disabled) button.title=t("talkFirst");
    button.addEventListener("click",()=>askConnectionAction(id,action));
    return button;
  }));
}

function applyConnectionAction(id,action){
  const match = state.matches[id];
  const person = getProfile(id);
  if(!match || !person || !canManageConnection(match,action)) return;
  if(action==="block"){
    state.blocked[id] = {name:person.name,portrait:person.portrait || id,at:Date.now()};
    match.replies = [];
    delete match.dualPlan;
    delete match.planPartner;
    delete match.nudgeDue;
    match.unread = 0;
  }else{
    state.unmatched[id] = true;
    delete state.matches[id];
  }
  delete state.incoming[id];
  delete state.revealedLikes[id];
  delete state.held[id];
  delete state.heldCities[id];
  if(sessionMatch===id) sessionMatch=null;
  persist();
  renderHeartBadge();
  if(activeScreen==="inbox") renderInbox();
  else show("conversations");
}

el("connection-menu").addEventListener("close",()=>{
  const selected = connectionChoice;
  connectionChoice = null;
  if(el("connection-menu").returnValue==="confirm" && selected) applyConnectionAction(selected.id,selected.action);
});

function renderBlockedPeople(){
  const items = Object.entries(state.blocked).sort((a,b)=>b[1].at-a[1].at);
  const list = el("blocked-list");
  list.replaceChildren(...items.map(([id,person])=>{
    const row = document.createElement("div");
    row.className = "blocked-row";
    const avatar = new Image();
    avatar.src = image(person.portrait);
    avatar.alt = "";
    const name = document.createElement("strong");
    name.textContent = person.name;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "secondary";
    button.textContent = t("unblockAction");
    button.addEventListener("click",()=>{
      delete state.blocked[id];
      persist();
      renderHeartBadge();
      renderBlockedPeople();
      if(activeScreen==="inbox") renderInbox();
      if(activeScreen==="conversations") renderConversationList();
    });
    row.append(avatar,name,button);
    return row;
  }));
  if(!items.length){
    const empty = document.createElement("p");
    empty.textContent = t("blockedEmpty");
    list.append(empty);
  }
}
el("blocked-open").addEventListener("click",()=>{
  el("settings-menu").close();
  renderBlockedPeople();
  el("blocked-menu").showModal();
});

const finishingCopy = {
  tr:["İlk kıvılcım burada.","Yedek listesini aç","Son geçtiğin profili geri getir"],
  en:["The first spark","Open saved profiles","Restore the last profile you passed"],
  de:["Der erste Funke","Merkliste öffnen","Letztes übersprungenes Profil zurückholen"],
  fr:["La première étincelle","Ouvrir les profils gardés","Revoir le dernier profil passé"],
  es:["La primera chispa","Abrir los perfiles guardados","Recuperar el último perfil descartado"]
};
for(const [locale,[signinTitle,reserveList,stitchesRestore]] of Object.entries(finishingCopy)){
  Object.assign(window.ZippySocial[locale],{signinTitle,reserveList,stitchesRestore});
}

const conversationCopy = {
  tr:["Sohbetler","Henüz sohbet yok. Başlamak için eşleşmelerinden birini aç.","İlk mesajı sen yazabilirsin.","Sohbetlere dön","Mesaj geçmişi","Sohbet seçenekleri","Bir ek gönderildi"],
  en:["Chats","No chats yet. Open a match to start one.","Send the first message whenever you’re ready.","Back to chats","Message history","Chat options","Sent an attachment"],
  de:["Chats","Noch keine Chats. Öffne ein Match, um anzufangen.","Schreib die erste Nachricht, wenn du möchtest.","Zurück zu den Chats","Nachrichtenverlauf","Chat-Optionen","Anhang gesendet"],
  fr:["Messages","Aucune discussion. Ouvre un match pour commencer.","Tu peux envoyer le premier message quand tu veux.","Retour aux discussions","Historique des messages","Options de discussion","Pièce jointe envoyée"],
  es:["Chats","Aún no hay chats. Abre un match para empezar.","Envía el primer mensaje cuando quieras.","Volver a los chats","Historial de mensajes","Opciones del chat","Archivo enviado"]
};
for(const [locale,[conversations,noChats,chatEmpty,backChats,chatHistory,chatOptions,attachmentPreview]] of Object.entries(conversationCopy)){
  Object.assign(window.ZippySocial[locale],{conversations,noChats,chatEmpty,backChats,chatHistory,chatOptions,attachmentPreview});
}
function renderConversationList(){
  const list = el("conversation-list");
  const entries = Object.entries(state.matches)
    .filter(([id,match])=>!state.blocked[id] && !state.unmatched[id] && (match.chatOpened || match.messages.length))
    .sort((a,b)=>(b[1].lastChatActivity || b[1].createdAt)-(a[1].lastChatActivity || a[1].createdAt));
  // A message can arrive while a row is focused or its profile is open, so each person's buttons stay the same nodes.
  const kept=new Map([...list.querySelectorAll(".conversation-row")].map(row=>[row.dataset.id,row])),focused=document.activeElement;
  list.replaceChildren();
  for(const [id,match] of entries){
    const person = getProfile(id);
    if(!person) continue;
    const row = document.createElement("div");
    row.className = "conversation-row";
    const face = document.createElement("button");
    face.type = "button";
    face.className = "open-person";
    face.setAttribute("aria-label",person.name+", "+t("viewProfile"));
    face.setAttribute("aria-haspopup","dialog");
    face.addEventListener("click",()=>openProfileDetails(id));
    const button = document.createElement("button");
    button.type = "button";
    button.className = "conversation-open";
    const portrait = new Image();
    portrait.src = image(person.portrait || id);
    portrait.alt = "";
    const text = document.createElement("span");
    const name = document.createElement("strong");
    name.textContent = person.name;
    const preview = document.createElement("small");
    const last = match.messages.at(-1);
    preview.textContent = !canChatWith(id) ? t("chatLockedAction") : !window.PullzyFace.checked() && last ? t("fcRow") : !last ? t("chatEmpty") : last.media || last.invite || last.photo ?
      t("attachmentPreview") : displayMessage(last) || t("chatEmpty");
    text.append(name,preview);
    face.append(portrait);
    button.append(text);
    if(canChatWith(id) && match.unread){
      const count = document.createElement("b");
      count.className = "conversation-unread";
      count.textContent = String(match.unread);
      count.setAttribute("aria-label",t("unreadCount")(match.unread));
      button.append(count);
    }
    button.addEventListener("click",()=>openMatch(id,false));
    row.dataset.id = id;
    const before = kept.get(id);
    if(before && before.children[0].getAttribute("aria-label")===face.getAttribute("aria-label")){
      before.children[1].replaceChildren(...button.childNodes);
      row.append(...before.children);
    }else row.append(face,button);
    list.append(row);
  }
  if(focused!==document.activeElement && list.contains(focused)) focused.focus({preventScroll:true});
  if(!list.children.length){
    const empty = document.createElement("p");
    empty.textContent = t("noChats");
    list.append(empty);
  }
  // Matches nobody has written to yet wait below, one tap from a first line.
  const silent = Object.entries(state.matches).filter(([id,match])=>!state.blocked[id] && !state.unmatched[id] && canChatWith(id) && !match.messages.length && getProfile(id)).slice(0,4);
  const waiting = el("conversation-new");
  waiting.hidden = !silent.length || entries.some(([id])=>silent.some(([other])=>other===id));
  waiting.lastElementChild.replaceChildren(...silent.map(([id])=>{
    const person = getProfile(id),button = document.createElement("button"),face = new Image(),name = document.createElement("span");
    button.type = "button";face.alt = "";face.src = image(person.portrait || id);name.textContent = person.name;
    button.append(face,name);
    button.addEventListener("click",()=>openMatch(id,false));
    return button;
  }));
  el("conversation-matches").hidden = Boolean(entries.length || silent.length);
}

Object.assign(window.ZippySocial.tr,{inbox:"Eşleşmeler"});
Object.assign(window.ZippySocial.en,{inbox:"Matches"});
Object.assign(window.ZippySocial.de,{inbox:"Matches"});
Object.assign(window.ZippySocial.fr,{inbox:"Matchs"});
Object.assign(window.ZippySocial.es,{inbox:"Matches"});
updateLanguage();
