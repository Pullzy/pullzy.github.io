"use strict";

{
  const words={
    tr:{chatTools:"Diğer sohbet araçları",ownMatchPhoto:"Eşleşme fotoğrafın",photoLocal:"Fotoğraf bu cihazda kalır.",photoAdded:"Fotoğraf hazır. Kaydetmek için son adımı tamamla.",photoFailed:"JPEG, PNG veya WebP biçiminde bir fotoğraf seç.",
      premiumControls:"Premium özellikleri dene",settingsProfile:"Profil ve gizlilik",settingsProfileEdit:"Profil, ilgi alanları ve sosyal hesaplar",settingsDiscovery:"Keşfet",settingsExperience:"Bildirimler ve deneyim",
      notifyDevice:"Cihaz bildirimleri",notifyInApp:"Uygulama içi bildirimler",notifyEmail:"E-posta",notifyEmailDemo:"Demo sürümünde e-posta gönderimi kullanılamaz."},
    en:{chatTools:"More chat tools",ownMatchPhoto:"Your match photo",photoLocal:"The photo stays on this device.",photoAdded:"Photo ready. Complete the final step to save it.",photoFailed:"Choose a JPEG, PNG or WebP photo.",
      premiumControls:"Try Premium features",settingsProfile:"Profile and privacy",settingsProfileEdit:"Profile, interests and social accounts",settingsDiscovery:"Discovery",settingsExperience:"Notifications and experience",
      notifyDevice:"Device notifications",notifyInApp:"In-app notifications",notifyEmail:"Email",notifyEmailDemo:"Email delivery is unavailable in this demo."}
  };
  for(const [locale,copy] of Object.entries(words)) Object.assign(window.ZippySocial[locale],copy);

  const settings=el("settings-menu");
  const device=el("setting-push");
  const inApp=el("setting-in-app");

  function syncSettings(){
    device.checked=state.alertDevice!==false && window.Notification?.permission==="granted";
    inApp.checked=state.alertInApp!==false;
  }
  el("settings-open").addEventListener("click",syncSettings);
  const destinations={
    profile:()=>openSetup("profile-page"),
    travel:()=>show("travel"),
    filters:openDiscoverFilters,
    notifications:()=>{
      syncSettings();
      el("notification-settings").showModal();
    }
  };
  for(const button of settings.querySelectorAll("[data-settings-route]")){
    button.addEventListener("click",()=>{
      settings.addEventListener("close",destinations[button.dataset.settingsRoute],{once:true});
      settings.close();
    });
  }
  device.addEventListener("change",async()=>{
    state.alertDevice=device.checked;
    persist();
    if(device.checked && window.Notification?.permission!=="granted") await turnOnAlerts();
    syncSettings();
  });
  inApp.addEventListener("change",()=>{
    state.alertInApp=inApp.checked;
    persist();
  });

  updateLanguage();
}
