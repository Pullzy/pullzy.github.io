"use strict";

// A short animated answer to each basic move, shown in place of the details while the next person arrives, so it never covers a portrait.
for(const [locale,copy] of Object.entries({
  tr:{moveLine:{like:"Beğendin",pass:"Geçtin",hold:"İlmeğe aldın",rewind:"Geri geldi"}},
  en:{moveLine:{like:"You liked",pass:"You passed",hold:"On hold",rewind:"Back again"}}
})) Object.assign(window.ZippySocial[locale],copy);

window.PullzyMoves=(()=>{
  const item=key=>gifLibrary.find(entry=>entry.key==="giphy-"+key);
  // The pictures are fetched ahead, or the answer would come after the next card.
  let warm=false;
  function warmUp(){
    if(warm) return;
    warm=true;
    for(const key of ["like","pass","hold","rewind"]) new Image().src=motion.matches ? item(key).still : item(key).src;
  }
  function play(key,name){
    const picture=mediaNode(item(key)),words=document.createElement("span");
    picture.alt="";
    words.textContent=t("moveLine")[key]+" · "+name;
    window.PullzyRack.answer([picture,words]);
  }
  new MutationObserver(()=>{if(!el("deck").hidden) warmUp();}).observe(el("deck"),{attributes:true,attributeFilter:["hidden"]});
  return {play};
})();
updateLanguage();
