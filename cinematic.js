"use strict";

{
  const copies={
    tr:{ratingDemo:"Premium · İstatistikler ve kilitli fotoğraf",ownGalleryPreview:"Fotoğraflarımı önizle",introHiddenPhoto:"Kilitli profil fotoğrafı",premiumPhotoLabel:"Premium · Tek açımlık",lockedPhotoAdd:"Kilitli fotoğraf ekle · 1 hak",lockedPhotoOpen:"Bir kez görüntüle",lockedPhotoUsed:"Fotoğraf görüntülendi",lockedPhotoHint:"Fotoğraf 6 saniye açık kalır. Demo görüntülemeyi bu cihazda kaydeder.",lockedPhotoReady:"Fotoğraf hazır. Profili kaydettiğinde hakkını kullanırsın.",photoHeart:"Fotoğrafa kalp bırak",lockedPhotoSaved:"Kilitli fotoğrafın eklendi"},
    en:{ratingDemo:"Premium · Insights and locked photo",ownGalleryPreview:"Preview my photos",introHiddenPhoto:"Locked profile photo",premiumPhotoLabel:"Premium · View once",lockedPhotoAdd:"Add a locked photo · 1 slot",lockedPhotoOpen:"View once",lockedPhotoUsed:"Photo viewed",lockedPhotoHint:"The photo stays open for 6 seconds. The demo tracks this view on this device.",lockedPhotoReady:"Photo ready. Save your profile to use the slot.",photoHeart:"Heart this photo",lockedPhotoSaved:"Your locked photo was added"}
  };
  for(const [locale,copy] of Object.entries(copies)) Object.assign(window.ZippySocial[locale],copy);

  let galleryProfileId;
  let revealTimer;
  const photoView=el("profile-view-photo");
  const photoHeart=el("profile-photo-heart");
  const lockedCard=el("locked-photo-card");
  const lockedOpen=el("locked-photo-open");
  const viewed=()=>Boolean(state.openedProfilePhotos?.[galleryProfileId]);
  function galleryFor(person){
    const portraits=portraitGallery(person);
    const canDemonstrateLock=portraits.length>2 && ["coy","bold"].includes(person.nature);
    return portraits.map((src,index)=>({
      src,name:person.photos?.[index]?.src,locked:canDemonstrateLock && index===portraits.length-1,caption:t("portraitCaption")
    }));
  }
  function setGalleryProfile(person){galleryProfileId=person.id;}
  function paintGalleryState(photo){
    clearTimeout(revealTimer);
    photoView.removeAttribute("src");
    photoView.hidden=Boolean(photo.locked);
    lockedCard.hidden=!photo.locked;
    lockedOpen.hidden=!photo.locked || viewed();
    el("locked-photo-status").textContent=t(viewed() ? "lockedPhotoUsed" : "lockedPhotoHint");
    const own=galleryProfileId==="own-preview";
    photoHeart.hidden=own || Boolean(photo.locked);
    el("gallery-edit").hidden=!own;
    const key=galleryProfileId==="own-preview" ? "portrait" : photo.name || photo.src;
    const liked=Boolean(state.profilePhotoHearts?.[galleryProfileId]?.[key]);
    photoHeart.setAttribute("aria-pressed",String(liked));
    photoHeart.textContent=liked ? "♥" : "♡";
  }
  lockedOpen.addEventListener("click",()=>{
    const photo=gallery[imageIndex];
    if(!photo?.locked || viewed()) return;
    (state.openedProfilePhotos ||= {})[galleryProfileId]=true;
    persist();
    lockedCard.hidden=true;
    photoView.src=photo.src;
    photoView.hidden=false;
    revealTimer=setTimeout(()=>paintGalleryState(photo),6000);
  });
  el("profile-view").addEventListener("close",()=>{
    clearTimeout(revealTimer);
    photoView.removeAttribute("src");
  });
  function heartPhoto(toggle=false){
    const photo=gallery[imageIndex];
    if(!photo || photo.locked || !galleryProfileId || galleryProfileId==="own-preview") return;
    const hearts=(state.profilePhotoHearts ||= {})[galleryProfileId] ||= {};
    const key=galleryProfileId==="own-preview" ? "portrait" : photo.name || photo.src;
    if(toggle && hearts[key]) delete hearts[key];
    else hearts[key]=true;
    persist();
    photoHeart.setAttribute("aria-pressed",String(Boolean(hearts[key])));
    photoHeart.textContent=hearts[key] ? "♥" : "♡";
    window.PullzyScene?.paint(galleryOwner,photo);
    const burst=el("profile-photo-heart-burst");
    if(!hearts[key] || motion.matches) return;
    burst.hidden=false;
    burst.getAnimations().forEach(animation=>animation.cancel());
    const play=burst.animate([{opacity:0,scale:".35"},{opacity:1,scale:"1.15",offset:.35},{opacity:0,scale:".85"}],{duration:660});
    play.onfinish=()=>{burst.hidden=true;};
  }
  photoHeart.addEventListener("click",()=>heartPhoto(true));
  let lastTap=null;
  photoView.addEventListener("pointerup",event=>{
    if(!event.isPrimary || event.button!==0) return;
    const now=performance.now();
    if(lastTap && now-lastTap.time<340 && Math.hypot(event.clientX-lastTap.x,event.clientY-lastTap.y)<24){
      heartPhoto();
      lastTap=null;
    }else lastTap={time:now,x:event.clientX,y:event.clientY};
  });
  for(const id of ["gallery-next","gallery-prev","profile-view"]) el(id).addEventListener(id==="profile-view" ? "close" : "click",()=>{lastTap=null;});

  function openOwnGallery(){
    const profile=state.me;
    if(!profile) return;
    gallery=[
      ...profilePhotos(profile).map(src=>({src,caption:t("portraitCaption")})),
      {src:profile.lockedPhoto,caption:t("introHiddenPhoto")}
    ].filter(photo=>photo.src?.startsWith("data:image/jpeg;base64,"));
    if(!gallery.length){openSetup("profile-page",0,"photos");return;}
    window.PullzyHello?.offerOwn();el("view-ruby").hidden=true;
    galleryProfileId="own-preview";
    galleryOwner=null;
    imageIndex=0;
    el("profile-view-name").textContent=profile.name;
    el("profile-view-city").textContent=selectedCityLabel();
    el("profile-view-presence").hidden=true;
    window.PullzyVoices.put(el("profile-view-bio"),{text:profile.bio || "",gloss:["",""],tongue:state.locale});
    for(const id of ["profile-view-tags","view-expanded-profile","view-common-ground"]) el(id).replaceChildren();
    paintProfilePhoto();
    el("profile-view").showModal();
  }
  el("profile-avatar-button").addEventListener("click",openOwnGallery);
  el("gallery-edit").addEventListener("click",()=>{
    el("profile-view").close();
    openSetup("profile-page",0,"photos");
  });

  const upload=el("locked-photo-upload");
  const uploadStatus=el("locked-photo-upload-status");
  function prepareLockedPhoto(){
    el("locked-photo-field").hidden=!hasPremiumAccess();
    upload.value="";
    upload.disabled=Boolean(state.me?.lockedPhoto);
    uploadStatus.textContent=upload.disabled ? t("lockedPhotoSaved") : "";
  }
  upload.addEventListener("change",async()=>{
    const file=upload.files?.[0];
    const editor=draft;
    if(!file || !editor || !hasPremiumAccess() || state.me?.lockedPhoto) return;
    if(!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size>8*1024*1024){
      uploadStatus.textContent=t("photoFailed");
      return;
    }
    const local=URL.createObjectURL(file);
    try{
      const image=new Image();
      image.src=local;
      await image.decode();
      if(draft!==editor || upload.files?.[0]!==file || activeScreen!=="setup") return;
      const canvas=document.createElement("canvas");
      const scale=Math.min(1,480/Math.max(image.naturalWidth,image.naturalHeight));
      canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));
      canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
      canvas.getContext("2d").drawImage(image,0,0,canvas.width,canvas.height);
      editor.lockedPhoto=canvas.toDataURL("image/jpeg",.82);
      uploadStatus.textContent=t("lockedPhotoReady");
    }catch{uploadStatus.textContent=t("photoFailed");}
    finally{URL.revokeObjectURL(local);}
  });

  function coachReply(text,history,withPartner){
    const turkish=state.locale==="tr";
    const previous=normalize(history.at(-1)?.message || "");
    if(/\b(cevap vermedi|mesajima donmedi|gec yaz|seen at|left me on read|hasnt replied|slow repl)\w*/.test(text)) return turkish ?
      "Geç yanıtın seni huzursuz etmesi anlaşılır. Bildiğin şey yanıtın geciktiği, nedenini henüz bilmiyorsun. Tek seferlik bir durum mu, sık tekrar eden bir örüntü mü? İstersen bir sonraki mesajı birlikte sadeleştirelim." :
      "A late reply can feel unsettling. The delay is observable; the reason is still unknown. Is it unusual or a pattern? We can draft a short message that fits either case.";
    if(/\b(ne yaz|nasil soyle|mesaj taslag|what should i say|draft|what do i text)\w*/.test(text)){
      const slow=/cevap|mesaj|reply|text/.test(previous);
      if(turkish) return slow ? "Şöyle deneyebilirsin: “Mesajım bir süre yanıtsız kalınca belirsizlik hissediyorum. Müsait olduğunda konuşmak isterim. Genelde nasıl iletişim kurmak sana rahat geliyor?” Son cümleyi kendi üslubuna göre değiştirebilirsin." : "Şu yapıyı dene: “Şu olduğunda … hissediyorum. Benim için … önemli. Bunu konuşmak için sana uygun bir zaman var mı?” Tek bir örnek ve tek bir istek yeterli.";
      return slow ? "You could try: “I feel unsure when I don’t hear back for a while. I’d like to talk when you’re free. What kind of contact feels comfortable to you?” Adjust the wording to sound like yourself." : "Try: “When this happened, I felt … What matters to me is … Is there a time that works for you to talk?” Keep it to one observation and one request.";
    }
    if(/\b(ara ver|biraz alan|space|pause|break)\w*/.test(text)) return turkish ?
      (withPartner ? "İkinizden biri ara istiyorsa bir dönüş saati önerebilirsiniz: “20 dakika mola verip saat sekizde tekrar konuşmaya var mısın?” Herkes kendi sınırını söyleyebilir." : "Biraz alan istemek makul. Güvende hissediyorsan ihtiyacını kısa söyle ve konuşmaya dönmek istiyorsan bir zaman öner. Şu anda ne kadar süre sana iyi gelir?") :
      (withPartner ? "If one of you needs a pause, suggest a time to check in again: “Could we take 20 minutes and come back at eight?” Each person can say what they need." : "It’s reasonable to need space. If it feels safe, say what you need briefly and offer a time to return if you want to. How much time would help?");
    return null;
  }

  window.ZippyCinematic={galleryFor,setGalleryProfile,paintGalleryState,prepareLockedPhoto,openOwnGallery,coachReply};
  generated.clear();
  updateLanguage();
}
