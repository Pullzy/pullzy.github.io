"use strict";

const studioStrings = {
  tr:{settings:"Ayarlar",editProfile:"Profili düzenle",effectsOn:"Fermuar sesi açık",effectsOff:"Fermuar sesi kapalı",
    deviceLanguage:"Telefon dilini kullan",
    stickers:"Çıkartma",invitePlan:"Buluşma öner",planType:"Plan türü",planPlace:"Mekân",planDay:"Gün",planTime:"Saat",sendPlan:"Planı gönder",
    planFuture:"İleri bir gün ve saat seç.",planPending:"Yanıt bekleniyor",planAccepted:"Plan kabul edildi",planDeclined:"Bu plan uygun değil",
    botNewMessage:name=>name+" sana mesaj attı",zoomIn:"Yakınlaştır",zoomOut:"Uzaklaştır",gifSpark:"Kıvılcım",gifHeart:"Kalp atışı",
    meetup:["Kahve","Yürüyüş","Akşam yemeği","Konser","Online sohbet"]},
  en:{settings:"Settings",editProfile:"Edit profile",effectsOn:"Zipper sound on",effectsOff:"Zipper sound off",
    deviceLanguage:"Use device language",
    stickers:"Stickers",invitePlan:"Suggest a date",planType:"Plan type",planPlace:"Place",planDay:"Day",planTime:"Time",sendPlan:"Send invitation",
    planFuture:"Choose a future date and time.",planPending:"Awaiting a reply",planAccepted:"Plan accepted",planDeclined:"This plan doesn’t work",
    botNewMessage:name=>name+" sent you a message",zoomIn:"Zoom in",zoomOut:"Zoom out",gifSpark:"Spark",gifHeart:"Heartbeat",
    meetup:["Coffee","Walk","Dinner","Concert","Online chat"]},
  de:{settings:"Einstellungen",editProfile:"Profil bearbeiten",effectsOn:"Reißverschlusston an",effectsOff:"Reißverschlusston aus",
    deviceLanguage:"Gerätesprache verwenden",
    stickers:"Sticker",invitePlan:"Treffen vorschlagen",planType:"Aktivität",planPlace:"Ort",planDay:"Tag",planTime:"Uhrzeit",sendPlan:"Einladung senden",
    planFuture:"Wähle ein Datum in der Zukunft.",planPending:"Antwort ausstehend",planAccepted:"Treffen angenommen",planDeclined:"Dieser Plan passt nicht",
    botNewMessage:name=>name+" hat dir geschrieben",zoomIn:"Vergrößern",zoomOut:"Verkleinern",gifSpark:"Funke",gifHeart:"Herzschlag",
    meetup:["Kaffee","Spaziergang","Abendessen","Konzert","Online-Chat"]},
  fr:{settings:"Réglages",editProfile:"Modifier le profil",effectsOn:"Son de la fermeture activé",effectsOff:"Son de la fermeture désactivé",
    deviceLanguage:"Utiliser la langue du téléphone",
    stickers:"Autocollants",invitePlan:"Proposer un rendez-vous",planType:"Activité",planPlace:"Lieu",planDay:"Jour",planTime:"Heure",sendPlan:"Envoyer l’invitation",
    planFuture:"Choisis une date et une heure à venir.",planPending:"En attente de réponse",planAccepted:"Invitation acceptée",planDeclined:"Ce plan ne convient pas",
    botNewMessage:name=>name+" t’a envoyé un message",zoomIn:"Agrandir",zoomOut:"Réduire",gifSpark:"Étincelle",gifHeart:"Battement",
    meetup:["Café","Balade","Dîner","Concert","Discussion en ligne"]},
  es:{settings:"Ajustes",editProfile:"Editar perfil",effectsOn:"Sonido de cremallera activado",effectsOff:"Sonido de cremallera desactivado",
    deviceLanguage:"Usar el idioma del teléfono",
    stickers:"Pegatinas",invitePlan:"Proponer una cita",planType:"Actividad",planPlace:"Lugar",planDay:"Día",planTime:"Hora",sendPlan:"Enviar invitación",
    planFuture:"Elige una fecha y hora futuras.",planPending:"A la espera de respuesta",planAccepted:"Invitación aceptada",planDeclined:"El plan no encaja",
    botNewMessage:name=>name+" te envió un mensaje",zoomIn:"Acercar",zoomOut:"Alejar",gifSpark:"Chispa",gifHeart:"Latido",
    meetup:["Café","Paseo","Cena","Concierto","Chat en línea"]}
};
for(const [locale,copy] of Object.entries(studioStrings)) Object.assign(window.ZippySocial[locale] ||= {},copy);
el("settings-open").addEventListener("click",()=>{
  el("presence-mode").value=state.presenceMode;
  el("settings-menu").showModal();
});
el("locale").addEventListener("click",()=>el("settings-menu").close());
window.addEventListener("languagechange",()=>{
  if(state.localeMode!=="auto") return;
  state.locale = preferredLanguage();
  persist();
  updateLanguage();
});

const demoMedia = {
  gif:[
    {key:"spark",label:"gifSpark",src:"assets/chat-spark.gif"},{key:"heart",label:"gifHeart",src:"assets/chat-heart.gif"},
    ...["rose","moon","coffee","wave"].map(key=>({key,label:"media"+key,src:"assets/chat-"+key+".gif"}))
  ],
  sticker:[
    {key:"heart",label:"gifHeart",text:"💌"},{key:"spark",label:"gifSpark",text:"❤️‍🔥"},{key:"party",label:"stickers",text:"🎉"},
    ...[["rose","🌹"],["coffee","☕"],["moon","🌙"],["wave","👋"],["kiss","💋"],["star","🌟"],["music","🎶"],["wink","😉"],["hug","🫶"]].map(([key,text])=>({key,label:"media"+key,text}))
  ]
};
function messageMedia(kind,key){
  return demoMedia[kind]?.find(item=>item.key===key);
}
function mediaNode(item){
  const element = document.createElement(item.src ? "img" : "span");
  if(item.src){
    element.alt=t(item.label);
    element.decoding="async";
    element.src=motion.matches && item.still || item.src;
  }
  else{element.textContent=item.text;element.setAttribute("role","img");element.setAttribute("aria-label",t(item.label));}
  element.className = "chat-media"+(item.src ? " is-gif" : " is-sticker");
  return element;
}
let gifGroup="all";
function openGifPicker(){
  const search=el("gif-search");
  search.value="";
  search.placeholder=t("gifSearch");
  search.setAttribute("aria-label",t("gifSearch"));
  el("media-tabs").replaceChildren(...Object.entries(t("gifGroupNames")).map(([key,name])=>{
    const tab=document.createElement("button");
    tab.type="button";tab.className="secondary";tab.textContent=name;tab.dataset.gifGroup=key;
    tab.addEventListener("click",()=>{gifGroup=key;renderGifOptions();});
    return tab;
  }));
  renderGifOptions();
  el("media-menu").showModal();
}
function renderGifOptions(){
  const terms=normalize(el("gif-search").value.trim()).split(/\s+/).filter(Boolean);
  for(const tab of el("media-tabs").children) tab.setAttribute("aria-pressed",String(tab.dataset.gifGroup===gifGroup));
  const options=gifLibrary.filter(item=>{
    const labels=Object.values(window.ZippySocial).map(copy=>copy[item.label]).join(" ");
    const searchable=normalize(labels+" "+item.key+" "+item.keywords);
    // A search looks everywhere, whichever group is open.
    return terms.length ? terms.every(term=>searchable.includes(term)) : gifGroup==="all" || item.group===gifGroup;
  });
  el("gif-empty").hidden=options.length>0;
  el("media-options").replaceChildren(...options.map(item=>{
    const option=document.createElement("button");
    option.type="button";
    option.className="secondary media-tile";
    option.setAttribute("aria-label",t(item.label));
    const preview=mediaNode(item);
    preview.loading="lazy";
    preview.alt="";
    const label=document.createElement("span");
    label.className="media-item-label";
    label.textContent=t(item.label);
    option.append(preview,label);
    option.addEventListener("click",()=>{
      sendChatMessage(sessionMatch,{media:{kind:"gif",key:item.key},...takeChatReply()});
      el("media-menu").close();
    });
    return option;
  }));
  el("media-options").scrollTop=0;
}
el("gif-search").addEventListener("input",renderGifOptions);
el("plan-open").addEventListener("click",()=>{
  const select = el("invite-kind");
  select.replaceChildren(...t("meetup").map((text,index)=>{
    const option = document.createElement("option");
    option.value=String(index);option.textContent=text;
    return option;
  }));
  el("invite-error").textContent="";
  el("plan-menu").showModal();
});
el("invite-form").addEventListener("submit",event=>{
  event.preventDefault();
  const place = el("invite-place").value.trim();
  const date = el("invite-date").value,time = el("invite-time").value;
  const when = Date.parse(date+"T"+time);
  if(!place || !Number.isFinite(when) || when<=Date.now()){
    el("invite-error").textContent=t("planFuture");
    return;
  }
  sendChatMessage(sessionMatch,{invite:{id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),
    kind:Number(el("invite-kind").value),place,when,status:"pending"}});
  el("plan-menu").close();
  el("invite-form").reset();
});
function renderConversationMessage(log,message,person){
  if(message.planEvent){log.append(window.PullzyPlan.eventNode(message));return;}
  const bubble = document.createElement("div");
  bubble.className = "chat-bubble "+(message.side==="bot" ? "from-bot" : "from-me");
  // Who is speaking is read aloud on every message and shown once in the header, with the DEMO BOT mark.
  const label = document.createElement("strong");
  label.className="sr-only";
  label.textContent=message.side==="bot" ? person.name+" · "+t("botLabel") : t("chatYou");
  bubble.append(label);
  if(message.quote) appendChatQuote(bubble,message.quote);
  const media = message.media && messageMedia(message.media.kind,message.media.key);
  if(message.scene){bubble.append(window.PullzyScene.node(message));bubble.classList.add("has-scene");}
  else if(message.keepsake) bubble.append(renderKeepsake(message));
  else if(media){bubble.append(mediaNode(media));bubble.classList.add(media.src ? "has-gif" : "has-sticker");}
  else if(message.photo){bubble.append(window.PullzyPhoto.node(message,person));bubble.classList.add("has-photo");}
  else if(message.profileComment){
    const caption=document.createElement("strong");
    caption.textContent=t("matchComment");
    bubble.append(caption);
    if(message.profileComment.photo){
      const photo=new Image();
      photo.className="chat-media";
      photo.alt=t("commentPhoto");
      photo.src=message.profileComment.photo==="me" ? profilePhotos(state.me)[0] || "" : message.profileComment.photo;
      bubble.append(photo);
    }
    bubble.append(document.createTextNode(message.profileComment.text));
  }
  else if(message.invite){
    const title = document.createElement("strong");
    title.textContent = (t("meetup")[message.invite.kind] || t("invitePlan"))+" · "+message.invite.place;
    const date = document.createElement("time");
    date.textContent = new Intl.DateTimeFormat(state.locale,{dateStyle:"medium",timeStyle:"short"}).format(message.invite.when);
    const badge = document.createElement("small");
    badge.textContent = t(({accepted:"planAccepted",declined:"planDeclined"})[message.invite.status] || "planPending");
    bubble.classList.add("invite-bubble");
    bubble.append(title,date,badge);
  }else if(message.inviteReply){
    bubble.append(document.createTextNode(displayMessage(message) || t(message.accepted ? "planAccepted" : "planDeclined")));
  }else bubble.append(document.createTextNode(displayMessage(message)||""));
  window.PullzyTalk.gloss(bubble,message);
  addReplyAction(bubble,message);
  attachChatTime(bubble,message.sentAt);
  bubble.dataset.side=message.side;
  if(message.sentAt) bubble.dataset.at=message.sentAt;
  log.append(bubble);
}
function enqueueBotReply(match,reply){
  match.replies ||= [];
  match.replies.push(reply);
  match.replies.sort((a,b)=>a.due-b.due);
}
function queueBotHello(id){
  const match = state.matches[id];
  if(!match) return;
  const wasUnread = match.unread;
  if(window.PullzyFace.checked()) match.unread=0;
  if(wasUnread){persist();renderHeartBadge();}
  if(match.helloQueued || match.messages.some(message=>message.side==="bot")) return;
  match.helloQueued = true;
  window.PullzyTalk.hello(id,match);
  scheduleBotReplies(match);
  persist();
}
updateLanguage();

const localeKeys = [
  "home","deck","travel","inbox","heading1","heading2","intro","start","how","stepOne","stepOneCopy","stepTwo","stepTwoCopy","stepThree","stepThreeCopy",
  "deckLabel","deckTitleOne","deckTitleTwo","deckDescription","gesture","pull","pullLabel","emptyTitle","emptyAll","emptyFiltered",
  "matchLabel","matchTitle","beginQuestions","questionHelp","answer","answerHint","nextQuestion","finishQuestions",
  "chatLabel","chatHelp","message","messageHint","send","yourAnswer","noMatches","backDeck","finishInInbox","openChat",
  "close","chooseLanguage","changeCity","travelMode","travelHeading","travelAccent","travelLead","travelCurrent","citySearch","cityPlaceholder",
  "cityFeatured","cityResults","cityNoResults","pickCity","incomingTitle","mutualTitle","heartReceived","heartReady","heartReadyCopy","heartEmpty","peek","peekPremiumLater",
  "atlasCountrySearch","atlasGuide","atlasReset","atlasVisit","likeAction","dislikeAction","myProfile","setupIntro","displayName","age","identity",
  "showMe","setupIntentHelp","setupStyleHelp","shortBio","back","setupNext","setupFinish","hold","reserve","enableAlerts","testReminder",
  "entryPull","flare","spotlight","repair"
];
const translatedScreens = {
  de:[
    "Start","Entdecken","Atlas","Herzen","Alles beginnt","mit einem Funken.","Zieh hoch für ein Like und runter zum Weitergehen. Ist es gegenseitig, leuchtet die Fackel.","Menschen entdecken","So funktioniert’s","Einen Funken senden","Zieh hoch für ein Like.","Gegenseitiger Funke","Zwei Funken entzünden die Fackel.","Das Eis brechen","Drei Fragen zum Kennenlernen.",
    "ENTDECKEN","Mach den","ersten Schritt.","Zieh den Reißverschluss hoch für ein Like und runter zum Weitergehen.","Hoch: Like · Runter: Weiter","↑ LIKE · ↓ WEITER","Reißverschluss hoch für ein Like, runter zum Weitergehen","Das war’s fürs Erste.","Im Moment gibt es keine weiteren Profile.","Keine weiteren Profile für deine Auswahl.",
    "GEGENSEITIGER FUNKE","Es ist ein Match.","Drei Fragen öffnen","Beantwortet drei offene Fragen.","Deine Antwort","Deine Antwort …","Nächste Frage","Antworten abschließen",
    "CHAT GEÖFFNET","Nachrichten bleiben auf diesem Gerät.","Nachricht","Schreib etwas …","Senden","Deine Antwort","Noch keine Matches.","Zurück zu Entdecken","Drei Fragen beantworten","Chat öffnen",
    "Schließen","Sprache","Stadt wechseln","KOSTENLOSER REISEMODUS","Wähle eine Stadt.","Schau, wer dort ist.","Entdecke weltweit Profile ohne Standortfreigabe.","Aktuelle Stadt","Stadt oder Land suchen","Z. B. Berlin oder Tokio",
    "BELIEBTE STÄDTE","SUCHERGEBNISSE","Keine Stadt gefunden.","Andere Stadt wählen","Eingehende Herzen","Gegenseitige Funken","Jemand hat dich gelikt","Ein Herz wartet auf dich","Das Profil wartet in Entdecken.","Noch keine neuen Herzen.","Profil enthüllen","Unbegrenzte Enthüllungen sind für Premium geplant.",
    "Land oder Gebiet suchen","Drehe die Welt per Drag oder Pfeiltasten. Wähle danach ein Land und eine Stadt.","Weltansicht zurücksetzen","In dieser Stadt entdecken","Like","Weiter","Mein Profil","Wähle einen Namen und ein paar Angaben.","Anzeigename","Alter","Wie beschreibst du dich?",
    "Wen möchtest du sehen? Du kannst mehrere auswählen.","Deine Auswahl beeinflusst Profile und Gesprächsideen.","Wähle bis zu drei Interessen.","Kurzprofil · Optional","Zurück","Weiter","Entdecken","Für später merken","Merkliste","Benachrichtigungen aktivieren","Erinnerung testen",
    "Zieh den Reißverschluss hoch","Liebessiegel","Rampenlicht","Reißverschluss reparieren"
  ],
  fr:[
    "Accueil","Découvrir","Atlas","Cœurs","Tout commence","par une étincelle.","Vers le haut pour aimer, vers le bas pour passer. Si c’est réciproque, la flamme s’allume.","Découvrir les profils","Comment ça marche","Envoie une étincelle","Tire vers le haut pour aimer.","Étincelle réciproque","Deux étincelles allument la flamme.","Brise la glace","Trois questions pour faire connaissance.",
    "DÉCOUVRIR","Fais le","premier pas.","Tire vers le haut pour aimer ou vers le bas pour passer.","Haut : aimer · Bas : passer","↑ AIMER · ↓ PASSER","Fermeture : haut pour aimer, bas pour passer","C’est tout pour le moment.","Il n’y a plus de profils pour le moment.","Aucun autre profil pour cette sélection.",
    "ÉTINCELLE RÉCIPROQUE","C’est un match.","Ouvrir les trois questions","Vous répondez à trois questions ouvertes.","Ta réponse","Ta réponse…","Question suivante","Terminer mes réponses",
    "CONVERSATION OUVERTE","Les messages restent sur cet appareil.","Message","Écris quelque chose…","Envoyer","Ta réponse","Aucun match pour le moment.","Retour à Découvrir","Répondre aux trois questions","Ouvrir la conversation",
    "Fermer","Langue","Changer de ville","MODE VOYAGE GRATUIT","Choisis une ville.","Découvre qui s’y trouve.","Explore sans partager ta localisation.","Ville actuelle","Rechercher une ville ou un pays","Par ex. Paris ou Tokyo",
    "VILLES EN VEDETTE","RÉSULTATS","Aucune ville trouvée.","Choisir une autre ville","Cœurs reçus","Étincelles réciproques","Quelqu’un a aimé ton profil","Un cœur t’attend","Ce profil t’attend dans Découvrir.","Pas encore de nouveaux cœurs.","Révéler le profil","Les révélations illimitées sont prévues avec Premium.",
    "Rechercher un pays ou territoire","Fais tourner le globe ou utilise les flèches. Choisis un pays puis une ville.","Réinitialiser le globe","Découvrir cette ville","Aimer","Passer","Mon profil","Choisis un nom et quelques détails.","Nom affiché","Âge","Comment te décris-tu ?",
    "Qui souhaites-tu voir ? Plusieurs choix possibles.","Tes préférences guident les profils et les idées de conversation.","Choisis jusqu’à trois centres d’intérêt.","Bio courte · Facultatif","Retour","Continuer","Découvrir","Garder pour plus tard","Profils gardés","Activer les notifications","Tester le rappel",
    "Tire la fermeture vers le haut","Sceau d’amour","Coup de projecteur","Réparer la fermeture"
  ],
  es:[
    "Inicio","Descubrir","Atlas","Corazones","Todo empieza","con una chispa.","Tira hacia arriba para dar me gusta y hacia abajo para pasar. Si es mutuo, se enciende la antorcha.","Descubrir perfiles","Cómo funciona","Envía una chispa","Tira hacia arriba para dar me gusta.","Chispa mutua","Dos chispas encienden la antorcha.","Rompe el hielo","Tres preguntas para conocerse.",
    "DESCUBRIR","Da el","primer paso.","Tira hacia arriba para dar me gusta o hacia abajo para pasar.","Arriba: me gusta · Abajo: pasar","↑ ME GUSTA · ↓ PASAR","Cremallera: arriba me gusta, abajo pasar","Eso es todo por ahora.","Por ahora no hay más perfiles.","No hay más perfiles para esta selección.",
    "CHISPA MUTUA","Es un match.","Abrir las tres preguntas","Responded a tres preguntas abiertas.","Tu respuesta","Tu respuesta…","Siguiente pregunta","Terminar mis respuestas",
    "CHAT ABIERTO","Los mensajes se quedan en este dispositivo.","Mensaje","Escribe algo…","Enviar","Tu respuesta","Aún no tienes matches.","Volver a Descubrir","Responder las tres preguntas","Abrir el chat",
    "Cerrar","Idioma","Cambiar de ciudad","MODO VIAJE GRATUITO","Elige una ciudad.","Descubre quién está allí.","Explora sin compartir tu ubicación.","Ciudad actual","Buscar ciudad o país","P. ej., Madrid o Tokio",
    "CIUDADES DESTACADAS","RESULTADOS","No se encontró ninguna ciudad.","Elegir otra ciudad","Corazones recibidos","Chispas mutuas","Le gustas a alguien","Te espera un corazón","Este perfil te espera en Descubrir.","Aún no hay corazones nuevos.","Revelar el perfil","Las revelaciones ilimitadas están previstas con Premium.",
    "Buscar país o territorio","Gira el globo o usa las flechas. Elige un país y luego una ciudad.","Restablecer el globo","Descubrir esta ciudad","Me gusta","Pasar","Mi perfil","Elige un nombre y algunos detalles.","Nombre visible","Edad","¿Cómo te describes?",
    "¿A quién quieres ver? Puedes elegir varias opciones.","Tus preferencias guían los perfiles y las ideas de conversación.","Elige hasta tres intereses.","Biografía breve · Opcional","Atrás","Continuar","Empezar","Guardar para luego","Guardados","Activar avisos","Probar recordatorio",
    "Tira de la cremallera hacia arriba","Sello de amor","En portada","Reparar la cremallera"
  ]
};
for(const [locale,values] of Object.entries(translatedScreens)){
  Object.assign(window.ZippySocial[locale],Object.fromEntries(localeKeys.map((key,i)=>[key,values[i]])));
}
Object.assign(window.ZippySocial.de,{
  setupSteps:["Stell dich vor.","Was passt zu dir?","Zeig deinen Stil."],
  chatWith:name=>"Chat mit "+name,question:n=>"FRAGE "+n+" / 3",matchedWith:name=>"Zwischen dir und "+name+" funkt es.",
  botLabel:"DEMO-BOT",inboxLabel:"HERZEN & MATCHES",reset:"Demo zurücksetzen",soundOn:"Ton einschalten",soundOff:"Ton ausschalten"
});
Object.assign(window.ZippySocial.fr,{
  setupSteps:["Présente-toi.","Qu’est-ce qui te correspond ?","Montre ton style."],
  chatWith:name=>"Discussion avec "+name,question:n=>"QUESTION "+n+" / 3",matchedWith:name=>"L’étincelle est réciproque avec "+name+".",
  botLabel:"BOT DÉMO",inboxLabel:"CŒURS ET MATCHS",reset:"Réinitialiser la démo",soundOn:"Activer le son",soundOff:"Couper le son"
});
Object.assign(window.ZippySocial.es,{
  setupSteps:["Preséntate.","¿Qué estás buscando?","Muestra tu estilo."],
  chatWith:name=>"Chat con "+name,question:n=>"PREGUNTA "+n+" / 3",matchedWith:name=>"La chispa con "+name+" es mutua.",
  botLabel:"BOT DE DEMO",inboxLabel:"CORAZONES Y MATCHES",reset:"Reiniciar demo",soundOn:"Activar sonido",soundOff:"Silenciar sonido"
});
updateLanguage();

const optionalChatCopy = {
  tr:["İsteğe bağlı sorular","İstersen bir, iki veya üç soruyu cevapla. Sohbete istediğin an geçebilirsin.","Fermuar sesi açık","Fermuar sesi kapalı","İstersen birkaç tanışma sorusuna göz at."],
  en:["Optional questions","Answer one, two or all three if you like. You can chat at any time.","Zipper sound on","Zipper sound off","Try a few optional icebreakers."],
  de:["Optionale Fragen","Beantworte so viele Fragen, wie du willst. Der Chat ist jederzeit offen.","Reißverschlusston an","Reißverschlusston aus","Fragen zum Kennenlernen sind freiwillig."],
  fr:["Questions facultatives","Réponds aux questions de ton choix. Tu peux discuter quand tu veux.","Son de la fermeture activé","Son de la fermeture désactivé","Essaie quelques questions si tu en as envie."],
  es:["Preguntas opcionales","Responde las preguntas que quieras. Puedes abrir el chat en cualquier momento.","Sonido de cremallera activado","Sonido de cremallera desactivado","Prueba algunas preguntas si te apetece."]
};
for(const [locale,[optionalQuestions,optionalQuestionHelp,effectsOn,effectsOff,stepThreeCopy]] of Object.entries(optionalChatCopy)){
  Object.assign(window.ZippySocial[locale],{optionalQuestions,optionalQuestionHelp,effectsOn,effectsOff,stepThreeCopy});
}
updateLanguage();
