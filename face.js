"use strict";

// Face check: swiping and matching are open to everyone, reading and writing messages wait for a short selfie video.
// This demo opens the camera and shows the steps, but analyses nothing, records nothing and never calls anyone verified.
for(const [locale,copy] of Object.entries({
  tr:{fcTitle:"Yüz doğrulama",fcOpen:"Yüzümü doğrula",fcProfile:"Yüz doğrulama",fcWaits:"Mesajlar için yüz doğrulama gerekiyor",fcDone:"Yüz doğrulama demosu tamam",
    fcLockTitle:(name,count)=>count ? name+" sana yazdı" : name+" ile eşleştiniz",fcLockCopy:count=>(count>1 ? count+" mesaj bekliyor. " : count ? "Mesajın bekliyor. " : "")+"Okumak ve yazmak için bir kez yüzünü doğrula. Kaydırmak ve eşleşmek her zaman açık.",fcRow:"Yeni mesaj · kilitli",
    fcWhy:[["Neden?","Karşındaki kişinin fotoğraflardaki kişi olduğundan herkes emin olsun diye."],["Nasıl?","Kısa bir selfie videosu, birkaç saniye. Başını çevirip gülümsemen istenir."]],
    fcDemo:"Bu bir demo: görüntü incelenmez, kaydedilmez ve hiçbir yere gönderilmez. Gerçek doğrulama yapılmaz.",fcStart:"Kamerayı aç",fcSkip:"Demo · kamerasız geç",
    fcSteps:["Yüzünü çerçeveye al","Başını yavaşça sağa çevir","Şimdi gülümse"],fcNoCamera:"Kamera açılamadı. Demoyu kamerasız geçebilirsin.",
    fcEnd:"Sohbetlerin açıldı.",fcEndCopy:"Demo adımları bitti. Gerçek bir doğrulama yapılmadı, bu yüzden profiline rozet eklenmedi.",fcGo:"Devam et"},
  en:{fcTitle:"Face check",fcOpen:"Check my face",fcProfile:"Face check",fcWaits:"Messages need a face check",fcDone:"Face check demo completed",
    fcLockTitle:(name,count)=>count ? name+" wrote to you" : "You matched with "+name,fcLockCopy:count=>(count>1 ? count+" messages are waiting. " : count ? "Your message is waiting. " : "")+"Check your face once to read and write. Swiping and matching are always open.",fcRow:"New message · locked",
    fcWhy:[["Why?","So everyone can be sure the person they talk to is the one in the photos."],["How?","A short selfie video, a few seconds. You’ll be asked to turn your head and smile."]],
    fcDemo:"This is a demo: the picture is not analysed, saved or sent anywhere. No real check takes place.",fcStart:"Open the camera",fcSkip:"Demo · pass without a camera",
    fcSteps:["Bring your face into the frame","Slowly turn your head to the right","Now smile"],fcNoCamera:"The camera couldn’t be opened. You can pass the demo without it.",
    fcEnd:"Your chats are open.",fcEndCopy:"The demo steps are done. No real check took place, so no badge was added to your profile.",fcGo:"Continue"}
})) Object.assign(window.ZippySocial[locale],copy);

window.PullzyFace=(()=>{
  const dialog=el("face-check"),body=el("face-check-body");
  let stream=null,run=0,after=null;
  const checked=()=>Boolean(state.faceCheck);
  // Access to a chat (distance, blocks) and the face check are two separate doors.
  const mayTalk=id=>checked() && canChatWith(id);
  const make=(tag,className,text)=>{const node=document.createElement(tag);if(className) node.className=className;if(text) node.textContent=text;return node;};
  const button=(text,className,click)=>{const node=make("button",className,text);node.type="button";node.addEventListener("click",click);return node;};
  function stop(){run++;stream?.getTracks().forEach(track=>track.stop());stream=null;}
  function open(next=null){after=next;paint("start");dialog.showModal();}
  function paint(step,note=""){
    const parts=[];
    if(step==="start"){
      const why=make("dl","face-why");
      for(const [title,text] of t("fcWhy")){const row=make("div");row.append(make("dt","",title),make("dd","",text));why.append(row);}
      parts.push(why,make("p","face-demo",t("fcDemo")));
      if(note) parts.push(make("p","face-note",note));
      parts.push(button(t("fcStart"),"primary",film),button(t("fcSkip"),"quiet",finish));
    }else parts.push(make("p","face-end",t("fcEnd")),make("p","face-demo",t("fcEndCopy")),button(t("fcGo"),"primary",()=>dialog.close()));
    body.replaceChildren(...parts);
  }
  async function film(){
    const mine=++run;
    let live;
    try{live=await navigator.mediaDevices.getUserMedia({video:{facingMode:"user",width:{ideal:720}},audio:false});}
    catch{if(mine===run) paint("start",t("fcNoCamera"));return;}
    if(mine!==run || !dialog.open){live.getTracks().forEach(track=>track.stop());return;}
    stream=live;
    const frame=make("div","face-frame"),video=document.createElement("video"),line=make("p","face-step");
    video.muted=video.playsInline=video.autoplay=true;video.srcObject=stream;line.setAttribute("role","status");
    frame.append(video);
    body.replaceChildren(frame,line,make("p","face-demo",t("fcDemo")));
    for(const [index,text] of t("fcSteps").entries()){
      line.textContent=text;frame.style.setProperty("--done",(index+1)/3);
      await new Promise(done=>setTimeout(done,2300));
      if(mine!==run) return;
    }
    finish();
  }
  function finish(){
    stop();
    state.faceCheck={demo:true,at:Date.now()};
    window.PullzyFace.changed?.();
    if(activeScreen==="chat") state.matches[sessionMatch].unread=0;
    persist();
    paint("end");
    renderHeartBadge();
    if(activeScreen==="chat") renderChat();
    if(activeScreen==="conversations") renderConversationList();
    profile();
  }
  function profile(){el("face-open").textContent=t("fcProfile");el("profile-trust-status").textContent=t(checked() ? "fcDone" : "fcWaits");}
  dialog.addEventListener("close",()=>{stop();const next=after;after=null;if(checked()) next?.();});
  el("face-open").addEventListener("click",()=>open());
  el("chat-face-open").addEventListener("click",()=>open());

  // Behind the door only the number of messages is shown; their words are not put on the page at all.
  function lock(person,match){
    const waiting=match.messages.filter(message=>message.side==="bot").length;
    el("chat-face-title").textContent=t("fcLockTitle")(person.name,waiting);
    el("chat-face-copy").textContent=t("fcLockCopy")(waiting);
    el("chat-face-bubbles").replaceChildren(...Array.from({length:Math.min(3,waiting)},(_,index)=>{const line=make("i");line.style.setProperty("--w",[62,44,54][index]+"%");return line;}));
  }
  return {checked,mayTalk,open,lock,profile};
})();
updateLanguage();
