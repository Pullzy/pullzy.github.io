"use strict";

const trustCopy={
  tr:{
    aliasLabel:"Görünen ad veya takma ad",
    strengthsTitle:"Pullzy’de nasıl tanışmak istediğine sen karar verirsin.",
    strengthSupport:"İlişki desteği",strengthSupportCopy:"İlişki koçuyla bireysel olarak ya da eşleşmenle birlikte konuşmayı dene.",
    strengthAtlas:"Ücretsiz Dünya Atlası",strengthAtlasCopy:"Konum izni vermeden başka şehirleri seç, farklı kültürlerden demo profilleri keşfet.",
    strengthPhoto:"Mahremiyet içinde özgürlük",strengthPhotoCopy:"Kalp Zarfı fotoğrafı bir kez açılır ve sohbette tekrar görünmez. Ekran görüntüsü engellenemez.",
    strengthPlay:"Sohbete biraz oyun kat",strengthPlayCopy:"Bir dürtme veya sohbet başına tek bir aşk balonu gönder. Efektleri kapatmak senin elinde.",
    strengthUndo:"Karar vermek için alan",strengthUndoCopy:"Her yanlış geçişi bir kez geri al. İlmekler’e kaydettiğin kişiye 24 saat içinde beğeni ya da tek mesaj gönderebilir, ertesi gün tekrar bakabilirsin.",
    strengthPrivate:"Takma adla tanış",strengthPrivateCopy:"Giriş kontrolü ile isteğe bağlı selfie rozeti ayrı adımlar. Demo profilleri etiketli.",
    waterBalloon:"Aşk balonu",balloonReceived:"Sana bir aşk balonu gönderdi",balloonSent:"Aşk balonu gönderdin",
    balloonSpent:"Aşk balonu gönderildi",effectsChatOn:"Sohbet efektleri açık",effectsChatOff:"Sohbet efektleri kapalı"
  },
  en:{
    aliasLabel:"Display name or nickname",
    strengthsTitle:"Meet people on your terms.",
    strengthSupport:"Relationship support",strengthSupportCopy:"Try talking to the relationship coach on your own or with your match.",
    strengthAtlas:"Free World Atlas",strengthAtlasCopy:"Pick a city without sharing your location and discover demo profiles from different cultures.",
    strengthPhoto:"Share on your terms",strengthPhotoCopy:"A Heart Envelope photo opens once and won’t reopen in chat. Screenshots can’t be prevented.",
    strengthPlay:"Playful chats",strengthPlayCopy:"Send a nudge or one love balloon per conversation. You can turn effects off.",
    strengthUndo:"Room to change your mind",strengthUndoCopy:"Undo any accidental pass once. Like or send one message on a saved profile within 24 hours, or revisit them the next day.",
    strengthPrivate:"Meet with a nickname",strengthPrivateCopy:"Entry checks and optional selfie badges serve separate purposes. Demo profiles are labelled.",
    waterBalloon:"Love balloon",balloonReceived:"Sent you a love balloon",balloonSent:"You sent a love balloon",
    balloonSpent:"Love balloon sent",effectsChatOn:"Chat effects on",effectsChatOff:"Chat effects off"
  }
};
for(const [locale,copy] of Object.entries(trustCopy)) Object.assign(window.ZippySocial[locale],copy);
function renderChatEffects(){
  const button=el("chat-effects-toggle");
  button.textContent=t(state.chatEffects ? "effectsChatOn" : "effectsChatOff");
  button.setAttribute("aria-pressed",String(state.chatEffects));
}
el("settings-open").addEventListener("click",renderChatEffects);
el("chat-effects-toggle").addEventListener("click",()=>{
  state.chatEffects=!state.chatEffects;
  persist();
  renderChatEffects();
});
function renderSplashControl(){
  el("chat-splash").querySelector("span").textContent=t("waterBalloon");
}
el("chat-splash").addEventListener("click",()=>{
  const id=sessionMatch;
  if(activeScreen!=="chat" || !canChatWith(id)) return;
  sendChatMessage(id,{balloon:true});
  playChatSplash(false);
});
updateLanguage();
