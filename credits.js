"use strict";

// Where the faces of the demo people come from. Settings → About.
window.PullzyCredits=[
  ["Faker","assets-person-portrait","https://github.com/faker-js/assets-person-portrait","CC0 1.0"],
  ["Black Forest Labs","FLUX.2 [klein] 4B","https://huggingface.co/black-forest-labs/FLUX.2-klein-4B","Apache 2.0"]
];
for(const [locale,copy] of Object.entries({
  tr:{settingsAbout:"Hakkında",credits:"Fotoğraf kaynakları",creditsText:"Demo kişilerin bütün fotoğrafları yapay zekâyla üretilmiştir. Gerçek kişiler ve gerçek anlar değildir."},
  en:{settingsAbout:"About",credits:"Photo credits",creditsText:"All photos of the demo people are AI-generated. They are not real people or real moments."}
})) Object.assign(window.ZippySocial[locale],copy);
el("credits-open").addEventListener("click",()=>{
  if(!el("credits-list").childElementCount) el("credits-list").append(...window.PullzyCredits.map(([author,title,page,licence])=>{
    const row=document.createElement("li"),link=document.createElement("a");
    link.href=page;link.target="_blank";link.rel="noopener noreferrer";link.textContent=title;
    row.append(author+", ",link," · "+licence);
    return row;
  }));
  el("settings-menu").close();
  el("credits-menu").showModal();
});
updateLanguage();
