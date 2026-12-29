"use strict";

// Privacy and terms, written for what this demo really does. A live service needs its own reviewed texts.
for(const [locale,copy] of Object.entries({
  tr:{legalPrivacy:"Gizlilik",legalTerms:"Kullanım koşulları",legalText:{
    privacy:[
      ["Bu bir deneme sürümü","Pullzy şu an yalnızca bu tarayıcıda çalışır. Hesap ve sunucu yoktur, yazdıkların bize ulaşmaz."],
      ["Bu cihazda kalanlar","Adın, yaşın, fotoğrafların, tercihlerin, sohbetlerin, planların ve kodların bu tarayıcıda saklanır. Ayarlar’daki “Demoyu sıfırla” hepsini siler."],
      ["Konum, kamera, mikrofon","Yalnızca sen dokununca istenir. Konum en yakın şehri bulmak için bir kez okunur ve kaydedilmez. Fotoğrafların ve ses kaydın cihazından çıkmaz."],
      ["Mekânın gördüğü","Masa kodu yalnızca teklifi, saati ve kodun geçerli olup olmadığını gösterir. Adın, fotoğrafın ve sohbetin kodun içinde yoktur."],
      ["Reklam ve izleme","Reklam, izleme çerezi veya kullanım ölçümü yoktur. Sayfanın barındırıldığı hizmet kendi erişim kayıtlarını tutabilir."],
      ["Gerçek sürüm açılınca","Hesap ve sunucu geldiğinde neyin, neden ve ne kadar süre saklandığını anlatan yeni bir metin yayımlanır ve onayın ayrıca istenir."]],
    terms:[
      ["18 yaş ve üstü","Pullzy yalnızca yetişkinler içindir. Yaşını doğru yazman gerekir."],
      ["Demo kişiler ve mekânlar","Gördüğün kişiler DEMO BOT’tur, gerçek insan değildir. ÖRNEK etiketli mekânlar, teklifler ve kodlar da deneme içindir, hiçbir yerde indirim sağlamaz."],
      ["Saygı","Hakaret, tehdit, ısrar, sahte kimlik ve başkasının fotoğrafını kullanmak yasaktır. Rahatsız olduğun kişiyi sohbet menüsünden engelleyebilir veya bildirebilirsin."],
      ["Buluşmalar","İlk buluşmayı kalabalık bir yerde yap ve planını bir yakınınla paylaş. Acil bir durumda 112’yi ara."],
      ["Masa teklifleri","İndirimi ve koşulları mekân belirler. Teklifler alkollü içecek içermez ve masa ayırtmaz."]]}},
  en:{legalPrivacy:"Privacy",legalTerms:"Terms of use",legalText:{
    privacy:[
      ["This is a trial version","Pullzy only runs in this browser for now. There are no accounts and no server, so nothing you write reaches us."],
      ["What stays on this device","Your name, age, photos, preferences, chats, plans and codes are kept in this browser. “Reset demo” in Settings deletes all of it."],
      ["Location, camera, microphone","Asked for only when you tap. Location is read once to find the nearest city and is not saved. Your photos and voice recording never leave your device."],
      ["What a venue sees","A table code shows the offer, the time and whether the code is valid. Your name, photo and chat are not in it."],
      ["Ads and tracking","There are no ads, tracking cookies or usage analytics. The service hosting this page may keep its own access logs."],
      ["When the real service opens","Once there are accounts and a server, a new text will explain what is stored, why and for how long, and you will be asked again."]],
    terms:[
      ["18 and over","Pullzy is for adults only. Please enter your real age."],
      ["Demo people and venues","The people you see are DEMO BOTS, not real people. Venues, offers and codes marked SAMPLE are for trying things out and give no discount anywhere."],
      ["Respect","Insults, threats, pressure, false identities and using someone else’s photos are not allowed. You can block or report anyone from the chat menu."],
      ["Meeting up","Meet in a public place the first time and share your plan with someone you trust. In an emergency call your local emergency number."],
      ["Table offers","The venue sets the discount and its conditions. Offers do not include alcohol and do not reserve a table."]]}}
})) Object.assign(window.ZippySocial[locale],copy);
{
  const dialog=el("legal");
  document.addEventListener("click",event=>{
    const kind=event.target.closest("[data-legal]")?.dataset.legal;
    if(!kind) return;
    el("legal-title").textContent=t(kind==="terms" ? "legalTerms" : "legalPrivacy");
    const page=document.createElement("div");
    page.className="tour-page";
    page.append(...t("legalText")[kind].map(([title,text])=>{
      const part=document.createElement("article"),head=document.createElement("h3"),body=document.createElement("p");
      head.textContent=title;body.textContent=text;part.append(head,body);
      return part;
    }));
    el("legal-text").replaceChildren(page);
    page.dataset.fitWrap="";
    dialog.showModal();
  });
}
updateLanguage();
