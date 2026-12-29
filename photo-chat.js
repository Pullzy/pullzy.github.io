"use strict";

// Photos inside a chat: the bubble, the zipped one-look photo, and the menu to send or ask for one.
for(const [locale,copy] of Object.entries({
  tr:{photoWord:"Fotoğraf",photoOpenMenu:"Fotoğraf",photoFrom:name=>name+" · fotoğraf",photoMine:"Gönderdiğin fotoğraf",photoLarge:"Büyüt",photoLove:"Fotoğrafı beğen",photoLoved:"Beğendin",
    photoSnapping:"fotoğraf çekiyor…",photoChoosing:"fotoğraf seçiyor…",photoZipped:"Fermuarlı fotoğraf",photoZipHint:"Fermuarı aşağı çek · bir kez, 10 saniye",photoZipOpen:"Fermuarı aç",photoSeen:"Baktın, fermuar kapandı",
    photoSend:"Sen gönder",photoPick:"Galeriden seç",photoShoot:"Kamerayla çek",photoAsk:"İste",photoPrivate:"Fotoğrafın yalnızca bu cihazda kalır. Demo karakteri fotoğrafın içeriğini göremez.",photoGone:"Eski fotoğraf bu cihazda artık saklanmıyor.",photoFailed:"Bu fotoğraf açılamadı. Başka bir tane dene.",
    photoAsks:[["Selfie","Bana bir selfie atsana"],["Şu an neredesin?","Neredesin, fotoğraf at"],["Manzara","Pencereden manzara fotoğrafı at"],["Kahve, yemek","Masanın fotoğrafını at"],["Siyah beyaz","Siyah beyaz bir fotoğraf at"],["Mum ışığında","Mum ışığında olanı at"]],
    photoLimit:"Fotoğraf göndermek ona kalmış: nazlanabilir, şart koşabilir. Çıplaklık yok.",chatMood:mood=>"Bugün: "+mood},
  en:{photoWord:"Photo",photoOpenMenu:"Photo",photoFrom:name=>name+" · photo",photoMine:"Photo you sent",photoLarge:"Enlarge",photoLove:"Like the photo",photoLoved:"You liked it",
    photoSnapping:"is taking a photo…",photoChoosing:"is choosing a photo…",photoZipped:"Zipped photo",photoZipHint:"Pull the zipper down · once, 10 seconds",photoZipOpen:"Unzip",photoSeen:"You looked, it zipped back up",
    photoSend:"Send one",photoPick:"Choose from gallery",photoShoot:"Take a photo",photoAsk:"Ask for one",photoPrivate:"Your photo stays on this device. The demo character can’t see what is in it.",photoGone:"This older photo is no longer kept on this device.",photoFailed:"That photo couldn’t be opened. Try another one.",
    photoAsks:[["Selfie","Send me a selfie"],["Where are you?","Where are you, send a photo"],["The view","Send a photo of the view from your window"],["Coffee, food","Send a photo of your table"],["Black and white","Send a black and white photo"],["By candlelight","Send the candlelight photo"]],
    photoLimit:"Sending is up to them: they may play coy or set a condition. No nudity.",chatMood:mood=>"Today: "+mood}
})) Object.assign(window.ZippySocial[locale],copy);

window.PullzyPhoto=(()=>{
  const look=10000,open=new Map();
  const make=(tag,props={},...children)=>{const node=Object.assign(document.createElement(tag),props);node.append(...children);return node;};
  const source=photo=>photo.data || image(photo.src);
  const heart='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19.6C7.4 16.2 4 13.3 4 9.6 4 7 5.9 5.2 8.2 5.2c1.6 0 3 .9 3.8 2.3.8-1.4 2.2-2.3 3.8-2.3C18.1 5.2 20 7 20 9.6c0 3.7-3.4 6.6-8 10Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';

  function node(message,person){
    const mine=message.side==="me",{photo}=message;
    const figure=make("figure",{className:"chat-photo"});
    if(mine && !photo.data){figure.append(make("figcaption",{textContent:t("photoGone")}));return figure;}
    const picture=make("img",{alt:mine ? t("photoMine") : t("photoFrom")(person.name),src:source(photo),decoding:"async",draggable:false});
    picture.addEventListener("load",()=>{const log=el("chat-log");if(log.scrollHeight-log.scrollTop-log.clientHeight<picture.clientHeight+60) log.scrollTop=log.scrollHeight;},{once:true});
    if(photo.veil) figure.append(veil(message,picture));
    else{
      const enlarge=make("button",{type:"button",className:"chat-photo-open"},picture);
      enlarge.setAttribute("aria-label",picture.alt+" · "+t("photoLarge"));
      enlarge.addEventListener("click",()=>enlargePhoto(picture.src,picture.alt));
      figure.append(enlarge);
    }
    if(!mine) figure.append(loveButton(message));
    if(message.reply) figure.append(make("figcaption",{textContent:displayMessage(message)}));
    return figure;
  }
  function loveButton(message){
    const button=make("button",{type:"button",className:"chat-photo-love",innerHTML:heart});
    const paint=()=>{button.setAttribute("aria-pressed",String(Boolean(message.loved)));button.setAttribute("aria-label",t(message.loved ? "photoLoved" : "photoLove"));};
    button.addEventListener("click",()=>{
      message.loved=!message.loved;
      paint();
      if(message.loved) window.PullzyTalk.loved(sessionMatch,message);
      persist();
    });
    paint();
    return button;
  }
  function enlargePhoto(src,alt){
    el("photo-large-image").src=src;
    el("photo-large-image").alt=alt;
    el("photo-large").showModal();
  }

  // Velvet over the photo. The person pulls the clasp down; it opens in a V, stays for ten seconds and closes for good.
  function veil(message,picture){
    const frame=make("div",{className:"veil"});
    const key=message.sentAt;
    frame.append(picture);
    frame.insertAdjacentHTML("beforeend",'<i class="veil-half is-left"></i><i class="veil-half is-right"></i><svg class="veil-teeth" viewBox="0 0 100 125" preserveAspectRatio="none" aria-hidden="true"><path class="is-tape"/><path/></svg><span class="veil-time" aria-hidden="true"></span>');
    const puller=make("button",{type:"button",className:"veil-pull",innerHTML:'<img src="assets/ruby-clasp.svg" alt="" draggable="false">'});
    const note=make("span",{className:"veil-note"});
    frame.append(puller,note);
    const paths=frame.querySelectorAll("path");
    let grab=null,flight=0;
    const draw=amount=>{
      const wide=Math.min(56,amount*62),deep=8+amount*117;
      frame.style.setProperty("--wide",wide+"%");
      frame.style.setProperty("--deep",deep/1.25+"%");
      for(const path of paths) path.setAttribute("d","M"+(50-wide)+" 0L50 "+deep+"L"+(50+wide)+" 0M50 "+deep+"V125");
      frame.dataset.amount=amount;
    };
    const label=()=>{
      const until=open.get(key),live=until>Date.now();
      frame.classList.toggle("is-open",live);
      frame.classList.toggle("is-seen",Boolean(message.seen) && !live);
      puller.hidden=live || Boolean(message.seen);
      note.textContent=live ? "" : t(message.seen ? "photoSeen" : "photoZipHint");
      puller.setAttribute("aria-label",t("photoZipped")+" · "+t("photoZipOpen"));
      // The covered photo says nothing to a screen reader until it is open.
      picture.setAttribute("aria-hidden",String(!live));
    };
    const glide=(to,done)=>{
      cancelAnimationFrame(flight);
      const from=Number(frame.dataset.amount),start=performance.now(),time=motion.matches ? 0 : 520*Math.abs(to-from)+120;
      const step=now=>{
        const part=time ? Math.min(1,(now-start)/time) : 1;
        draw(from+(to-from)*(1-(1-part)**3));
        if(part<1) flight=requestAnimationFrame(step);else done?.();
      };
      step(start);
    };
    const closeLater=()=>{
      const left=open.get(key)-Date.now();
      frame.style.setProperty("--left",left+"ms");
      setTimeout(()=>{if(frame.isConnected){glide(0);label();}},left);
    };
    const reveal=()=>{
      if(message.seen) return;
      message.seen=true;
      open.set(key,Date.now()+look);
      persist();
      window.PullzyPull?.buzz?.([12,40,18]);
      glide(1);label();closeLater();
    };
    puller.addEventListener("pointerdown",event=>{
      if(!event.isPrimary || event.button!==0) return;
      grab={id:event.pointerId,y:event.clientY,moved:false};
      puller.setPointerCapture(event.pointerId);
    });
    puller.addEventListener("pointermove",event=>{
      if(grab?.id!==event.pointerId) return;
      const amount=Math.max(0,Math.min(1,(event.clientY-grab.y)/(frame.clientHeight*.72)));
      if(Math.abs(event.clientY-grab.y)>6) grab.moved=true;
      draw(amount);
    });
    const drop=event=>{
      if(grab?.id!==event.pointerId) return;
      const {moved}=grab;grab=null;
      if(!moved) return;
      puller.dataset.dragged="1";
      if(event.type==="pointerup" && Number(frame.dataset.amount)>.55) reveal();
      else glide(0);
    };
    puller.addEventListener("pointerup",drop);
    puller.addEventListener("pointercancel",drop);
    puller.addEventListener("click",()=>{
      if(puller.dataset.dragged){delete puller.dataset.dragged;return;}
      reveal();
    });
    const live=open.get(key)>Date.now();
    draw(live ? 1 : 0);
    label();
    if(live) closeLater();
    return frame;
  }

  // Menu: send your own, or ask for a kind.
  function renderMenu(){
    el("photo-asks").replaceChildren(...t("photoAsks").map(([name,text])=>{
      const button=make("button",{type:"button",className:"secondary",textContent:name});
      button.addEventListener("click",()=>{el("photo-menu").close();sendChatMessage(sessionMatch,{text});});
      return button;
    }));
    el("photo-status").textContent="";
  }
  async function send(file){
    const target=sessionMatch;
    if(!file || !state.matches[target]) return;
    const address=URL.createObjectURL(file);
    try{
      const picture=new Image();
      picture.src=address;
      await picture.decode();
      const scale=Math.min(1,720/Math.max(picture.naturalWidth,picture.naturalHeight)),canvas=document.createElement("canvas");
      canvas.width=Math.max(1,Math.round(picture.naturalWidth*scale));canvas.height=Math.max(1,Math.round(picture.naturalHeight*scale));
      canvas.getContext("2d").drawImage(picture,0,0,canvas.width,canvas.height);
      // Browser storage is small: the last six of your photos stay.
      state.matches[target].messages.filter(message=>message.side==="me" && message.photo?.data).slice(0,-5).forEach(message=>{delete message.photo.data;});
      el("photo-menu").close();
      sendChatMessage(target,{photo:{data:canvas.toDataURL("image/jpeg",.74)}});
    }catch{el("photo-status").textContent=t("photoFailed");}
    finally{URL.revokeObjectURL(address);}
  }
  el("chat-photo").addEventListener("click",()=>{renderMenu();el("photo-menu").showModal();});
  for(const [button,input] of [["photo-pick","photo-file"],["photo-shoot","photo-camera"]]){
    el(button).addEventListener("click",()=>el(input).click());
    el(input).addEventListener("change",event=>{const [file]=event.target.files;event.target.value="";send(file);});
  }
  el("photo-large").addEventListener("click",event=>{if(event.target.id==="photo-large") event.target.close();});
  return {node};
})();
updateLanguage();
