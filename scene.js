"use strict";

// Living scenes on screen: the line under a photo in the profile, and the scene a chat starts from.
for(const [locale,copy] of Object.entries({
  tr:{sceneHint:"Kalp bırakırsan ve eşleşirseniz sohbet bu sahneden açılır.",sceneKept:"♥ Kalbin bu sahnede. Eşleşirseniz sohbet buradan açılır.",sceneLiked:"Bu sahneye kalp bıraktın"},
  en:{sceneHint:"Leave a heart: if you match, the chat starts from this scene.",sceneKept:"♥ Your heart is on this scene. If you match, the chat starts here.",sceneLiked:"You left a heart on this scene"}
})) Object.assign(window.ZippySocial[locale],copy);

window.PullzyScene=(()=>{
  const core=window.PullzySceneCore,seedOf=person=>window.PullzyVoices.seedOf(person.castKey || person.id);
  const box=document.createElement("section"),title=document.createElement("h3"),line=document.createElement("p"),hint=document.createElement("small");
  box.id="profile-scene";box.hidden=true;box.append(title,line,hint);
  el("profile-view-caption").after(box);
  const scenesOf=person=>core.scenesOf(person,seedOf(person));
  // Under each photo in the profile. `person` is empty for your own photos.
  function paint(person,photo){
    const scene=person && !photo.locked && scenesOf(person).find(entry=>photo.name===entry.src);
    box.hidden=!scene;
    if(!scene) return;
    title.textContent=scene.title[langIndex()];
    window.PullzyVoices.put(line,window.PullzyVoices.short(person,scene.line));
    const matched=state.matches[person.id],kept=state.profilePhotoHearts?.[person.id]?.[photo.name];
    hint.hidden=Boolean(matched);hint.textContent=t(kept ? "sceneKept" : "sceneHint");
  }
  function liked(person){
    return core.liked(scenesOf(person),Object.keys(state.profilePhotoHearts?.[person.id] || {}));
  }
  // In the chat: the photo, its title and what you did.
  function node(message){
    const card=document.createElement("figure"),photo=new Image(),words=document.createElement("figcaption"),name=document.createElement("strong"),note=document.createElement("small");
    card.className="scene-card";photo.src=image(message.scene.src);photo.alt="";
    name.textContent=message.scene.title[langIndex()];note.textContent="♥ "+t("sceneLiked");
    words.append(name,note);card.append(photo,words);
    return card;
  }
  return {paint,liked,node,open:(scene,seed)=>core.opening(scene,window.PullzyTalkCore.questions,seed)};
})();
updateLanguage();
