"use strict";

const socialHour = 60 * 60 * 1000;
const socialMinute = 60 * 1000;
const identityById = {derya:"woman",atlas:"man",ada:"woman",emir:"man",maia:"woman",samir:"man",rina:"woman",mateo:"man"};
const signalKeys = window.ZippyChoices.signals.map(row=>row[0]);
const generated = new Map();
let reserveReviewId = null;
function localChoice(group,id){
  const option = window.ZippyChoices[group].find(row=>row[0]===id);
  return option ? option[langIndex()+2] : "";
}
function demoPeople(destination,all=Boolean(state.guests?.[destination.id ?? "x-"+normalize(destination.name)])){
  const cityId = destination.id ?? "x-"+normalize(destination.name),kept=cityId+(all ? "+" : "");
  if(generated.has(kept)) return generated.get(kept);
  const curated = profiles.filter(profile=>profile.cityId === cityId).map(profile=>({
    ...profile,identity:identityById[profile.id]
  }));
  const city = citiesById.get(cityLevelId(cityId))?.[1] || destination.name || "İzmir";
  let seed = 0;
  for(const letter of String(cityId)) seed = (seed*31+letter.charCodeAt(0))>>>0;
  const {people,cast,settle}=window.PullzyCastCore,country=citiesById.get(cityLevelId(cityId))?.[2];
  for(const profile of curated){
    const known=people[profile.identity].find(person=>person.key===profile.id);
    if(known) Object.assign(profile,{castKey:known.key,home:known.home,nature:known.nature,photos:known.photos,snaps:known.snaps,...told(known)});
  }
  const exclude=curated.map(profile=>profile.id);
  const crowd=Object.keys(people).map(identity=>settle(cast(seed,identity,{exclude}),home=>window.PullzyVoicesCore.closeness(home,country),all));
  // Deal the three groups in turn so a mixed audience meets a mixed rail.
  for(let round=0,i=0;round<Math.max(...crowd.map(list=>list.length));round++) for(const list of crowd){
    const person=list[round];
    if(!person) continue;
    curated.push(placed(person,cityId+"~"+person.key,cityId,city,i%5===1 || i%5===3));
    i++;
  }
  generated.set(kept,curated);
  return curated;
}
// People from further away, who only join a city when you ask to see its visitors.
function demoGuests(destination){
  const usual=new Set(demoPeople(destination,false).map(person=>person.id));
  return demoPeople(destination,true).filter(person=>!usual.has(person.id));
}
// What someone says about themselves, the same in every city.
function told(person){
  const labels=person.interests.map(key=>window.ZippyChoices.interests.find(row=>row[0]===key));
  return {work:person.work,interests:person.interests,bio:person.bio,tags:[labels.map(row=>row[2]),labels.map(row=>row[3])]};
}
function placed(person,id,cityId,city,mutual){
  return {id,cityId,city,castKey:person.key,identity:person.identity,name:person.name,home:person.home,age:person.age,nature:person.nature,
    portrait:person.portrait,photos:person.photos,snaps:person.snaps,mutual,...told(person)};
}
function findDemoPerson(id){
  if(!id) return undefined;
  const base = profiles.find(person=>person.id===id);
  if(base) return demoPeople({id:base.cityId,name:base.city}).find(person=>person.id===id);
  const [key] = id.split("~");
  const city = key.startsWith("x-") ? {id:null,name:state.matches[id]?.cityName || state.incoming[id]?.cityName || state.heldCities[id] || key.slice(2)} : {id:Number(key)};
  const found=demoPeople(city).find(person=>person.id===id),old=id.split("~")[1],cityId=city.id ?? key;
  if(found) return found;
  // Someone met before this city became more local is still the same person.
  const kept=Object.values(window.PullzyCastCore.people).flat().find(person=>person.key===old);
  if(kept) return placed(kept,id,cityId,citiesById.get(cityLevelId(cityId))?.[1] || city.name || "İzmir",true);
  if(!/^\d+$/.test(old || "")) return found;
  return placed(window.PullzyCastCore.legacy(Number(old),profiles.some(profile=>profile.cityId===cityId)),id,cityId,
    citiesById.get(cityLevelId(cityId))?.[1] || city.name || "İzmir",true);
}
// Someone you already matched with or blocked does not turn up again in another city.
function metElsewhere(id){
  const key=id.split("~").pop();
  return Object.keys({...state.matches,...state.blocked}).some(other=>other!==id && (getProfile(other)?.castKey || other)===key);
}
function botSignal(profile){
  const seeded = [...profile.id].reduce((total,char)=>total+char.charCodeAt(0),0);
  return signalKeys[(seeded+Math.floor(Date.now()/day))%signalKeys.length];
}
function mySignal(){
  return state.signal?.until>Date.now() ? state.signal.key : null;
}
function renderDeckTools(){
  const selection = mySignal();
  el("open-signal").querySelector("small").textContent = selection ? localChoice("signals",selection) : t("moreSignal");
  const count = Object.values(state.held).filter(until=>until<=Date.now()).length;
  el("reserve-count").hidden = !count;
  el("reserve-count").textContent = String(count);
}

let setupStep = 0;
let setupExit = "deck";
let setupMode="onboarding";
let setupFilterDraft=null;
let draft = null;
let pendingProfilePhotos=false;
function renderProfilePhotos(message){
  const photos=draft.photos;
  el("setup-photo-status").textContent=message || t("setupPhotoCount")(photos.length);
  const atLimit=pendingProfilePhotos || photos.length>=profilePhotoMax;
  el("setup-photo-add").disabled=atLimit;
  el("setup-camera-open").disabled=atLimit;
  el("setup-next").disabled=pendingProfilePhotos;
  el("setup-photos").replaceChildren(...Array.from({length:profilePhotoMax},(_,index)=>{
    const tile=document.createElement("div");
    tile.className="setup-photo";
    if(!photos[index]){
      tile.textContent="+";
      tile.setAttribute("aria-hidden","true");
      return tile;
    }
    const photo=new Image();
    photo.src=photos[index];
    photo.alt=t("notePhotoNumber")(index+1);
    const remove=document.createElement("button");
    remove.className="icon";
    remove.type="button";
    remove.textContent="×";
    remove.setAttribute("aria-label",t("setupPhotoRemove")(index+1));
    remove.disabled=pendingProfilePhotos;
    remove.addEventListener("click",()=>{
      draft.photos.splice(index,1);
      renderProfilePhotos();
      (el("setup-photos").querySelectorAll("button")[index] || el("setup-photo-add")).focus();
    });
    tile.append(photo,remove);
    const cover=document.createElement(index===0 ? "span" : "button");
    cover.className="setup-cover";
    cover.textContent=index===0 ? t("profileCover") : "↑";
    if(index!==0){
      cover.type="button";
      cover.setAttribute("aria-label",t("makeProfileCover"));
      cover.disabled=pendingProfilePhotos;
      cover.addEventListener("click",()=>{
        draft.photos.unshift(...draft.photos.splice(index,1));
        renderProfilePhotos();
        el("setup-photo-status").textContent=t("profileCoverUpdated");
      });
    }
    tile.append(cover);
    return tile;
  }));
}
const profileUpload=el("setup-photo-upload");
const cameraFile=el("setup-camera-file");
el("setup-photo-add").addEventListener("click",()=>profileUpload.click());
function encodeProfilePhoto(source,width,height){
  const canvas=document.createElement("canvas");
  const scale=Math.min(1,480/Math.max(width,height));
  canvas.width=Math.max(1,Math.round(width*scale));
  canvas.height=Math.max(1,Math.round(height*scale));
  canvas.getContext("2d",{alpha:false}).drawImage(source,0,0,canvas.width,canvas.height);
  return canvas.toDataURL("image/jpeg",.82);
}
for(const picker of [profileUpload,cameraFile]){
  picker.addEventListener("change",()=>{
    const files=[...picker.files];
    picker.value="";
    addProfilePhotos(files);
  });
}
async function addProfilePhotos(files){
  const editing=draft;
  if(!editing || !files.length || pendingProfilePhotos) return;
  pendingProfilePhotos=true;
  renderProfilePhotos(t("setupPhotosLoading"));
  let rejected=false;
  for(const file of files){
    if(editing!==draft || activeScreen!=="setup") break;
    if(editing.photos.length>=profilePhotoMax) break;
    if(!file.type.startsWith("image/") || file.size>15*1024*1024){rejected=true;continue;}
    const url=URL.createObjectURL(file);
    try{
      const photo=new Image();
      photo.src=url;
      await photo.decode();
      if(editing!==draft || activeScreen!=="setup") break;
      const result=encodeProfilePhoto(photo,photo.naturalWidth,photo.naturalHeight);
      if(editing.photos.includes(result)){rejected=true;continue;}
      editing.photos.push(result);
    }catch{rejected=true;}
    finally{URL.revokeObjectURL(url);}
  }
  if(editing===draft){
    pendingProfilePhotos=false;
    if(activeScreen==="setup"){
      renderProfilePhotos(rejected ? t("setupPhotoCount")(editing.photos.length)+" · "+t("setupPhotoFailed") : "");
    }
  }
}
const profileCamera=el("setup-camera");
const cameraVideo=el("setup-camera-video");
const cameraPreview=el("setup-camera-preview");
const cameraStatus=el("setup-camera-status");
let cameraRequest=0;
let profileCameraStream=null;
let cameraShot="";
function stopProfileCamera(){
  cameraRequest++;
  profileCameraStream?.getTracks().forEach(track=>track.stop());
  profileCameraStream=null;
  cameraVideo.srcObject=null;
}
function paintCamera(mode){
  const live=mode==="live";
  const review=mode==="review";
  const previewing=live || mode==="preview";
  el("setup-camera-frame").hidden=!previewing && !review;
  cameraVideo.hidden=!previewing;
  cameraPreview.hidden=!review;
  el("setup-camera-capture").hidden=!live;
  el("setup-camera-retake").hidden=!review;
  el("setup-camera-use").hidden=!review;
  el("setup-camera-native").hidden=mode!=="unavailable";
}
async function startProfileCamera(){
  stopProfileCamera();
  const request=cameraRequest;
  cameraShot="";
  cameraPreview.removeAttribute("src");
  paintCamera("waiting");
  cameraStatus.textContent=t("setupCameraStarting");
  try{
    const stream=await navigator.mediaDevices.getUserMedia({
      video:{facingMode:{ideal:"user"},width:{ideal:720},height:{ideal:720}},
      audio:false
    });
    if(request!==cameraRequest || !profileCamera.open){
      stream.getTracks().forEach(track=>track.stop());
      return;
    }
    profileCameraStream=stream;
    cameraVideo.srcObject=stream;
    paintCamera("preview");
    await cameraVideo.play();
    if(request!==cameraRequest || !profileCamera.open) return;
    paintCamera("live");
    cameraStatus.textContent="";
    el("setup-camera-capture").focus();
  }catch{
    if(request!==cameraRequest || !profileCamera.open) return;
    stopProfileCamera();
    paintCamera("unavailable");
    cameraStatus.textContent=t("setupCameraUnavailable");
  }
}
el("setup-camera-open").addEventListener("click",()=>{
  if(activeScreen!=="setup" || !draft || draft.photos.length>=profilePhotoMax || pendingProfilePhotos || profileCamera.open) return;
  if(!navigator.mediaDevices?.getUserMedia){cameraFile.click();return;}
  profileCamera.showModal();
  startProfileCamera();
});
el("setup-camera-capture").addEventListener("click",()=>{
  const {videoWidth,videoHeight}=cameraVideo;
  if(!videoWidth || !videoHeight || !profileCameraStream) return;
  try {
    cameraShot=encodeProfilePhoto(cameraVideo,videoWidth,videoHeight);
  } catch {
    cameraStatus.textContent=t("setupPhotoFailed");
    return;
  }
  stopProfileCamera();
  cameraPreview.src=cameraShot;
  paintCamera("review");
  el("setup-camera-use").focus();
});
el("setup-camera-retake").addEventListener("click",startProfileCamera);
el("setup-camera-use").addEventListener("click",()=>{
  if(!cameraShot || activeScreen!=="setup" || !draft || draft.photos.length>=profilePhotoMax) return;
  if(!draft.photos.includes(cameraShot)) draft.photos.push(cameraShot);
  cameraShot="";
  profileCamera.close();
  renderProfilePhotos();
});
el("setup-camera-native").addEventListener("click",()=>{
  profileCamera.close();
  cameraFile.click();
});
profileCamera.addEventListener("close",()=>{
  if(profileCamera.open) return;
  stopProfileCamera();
  cameraShot="";
  cameraPreview.removeAttribute("src");
});
window.addEventListener("pagehide",()=>{
  if(profileCamera.open) profileCamera.close();
  stopProfileCamera();
});
function clearSetupDraft(){
  if(profileCamera.open) profileCamera.close();
  draft=null;
  setupFilterDraft=null;
  pendingProfilePhotos=false;
  el("setup-form").reset();
  el("setup-details").open=false;
  el("setup-photos").replaceChildren();
  el("setup-photo-status").textContent="";
  el("setup-error").textContent="";
}
function openSetup(destination,step=0,mode=""){
  if(!hasCompleteProfile()){
    window.PullzyQuick.open();
    return;
  }
  clearSetupDraft();
  const existing=hasCompleteProfile() ? state.me : null;
  setupExit = existing ? destination : "ready";
  setupStep = existing ? step : 0;
  setupMode=existing && destination==="profile-page" ? mode || "edit" : "onboarding";
  el("setup").dataset.mode=setupMode;
  setupFilterDraft=state.discoverFilters;
  draft = existing ? {...existing,interests:[...(existing.interests || [])]} : {
    name:"",age:"",identity:"private",audience:"all",intent:"open",interests:[],bio:""
  };
  el("setup-remember").checked=Boolean(existing && state.rememberProfile);
  el("setup-name").value = draft.name;
  el("setup-age").value = draft.age;
  el("setup-bio").value = draft.bio;
  fillExpandedProfileEditor(draft);
  window.ZippyCinematic?.prepareLockedPhoto();
  draft.photos=profilePhotos(existing);
  renderProfilePhotos();
  renderSetup();
  show("setup");
}
function optionGrid(target,group,value,onSelect){
  const selected = new Set(Array.isArray(value) ? value : [value]);
  const buttons = window.ZippyChoices[group].map(([key,symbol])=>{
    const button = document.createElement("button");
    button.type = "button";
    button.className = "choice-card";
    button.setAttribute("aria-pressed",String(selected.has(key)));
    const art = document.createElement("i");
    art.setAttribute("aria-hidden","true");
    art.textContent = symbol;
    const label = document.createElement("span");
    label.textContent = localChoice(group,key);
    button.append(art,label);
    button.addEventListener("click",()=>onSelect(key));
    button.dataset.choice = key;
    return button;
  });
  el(target).replaceChildren(...buttons);
}
function setChoice(field,key){
  if(field === "audience"){
    const selected = Array.isArray(draft.audience) ? draft.audience : [draft.audience];
    const specific = selected.filter(item=>item!=="all");
    if(key==="all") draft.audience = ["all"];
    else {
      const result = specific.includes(key) ? specific.filter(item=>item!==key) : [...specific,key];
      draft.audience = result.length ? result : ["all"];
    }
  } else if(field === "interests"){
    const selected = draft.interests;
    if(selected.includes(key)) draft.interests = selected.filter(item=>item!==key);
    else if(selected.length<3) draft.interests = [...selected,key];
  } else {
    draft[field] = key;
  }
  renderSetup();
  el("setup-"+field).querySelector('[data-choice="'+key+'"]')?.focus({preventScroll:true});
}
function renderSetup(){
  if(!draft) return;
  el("setup-title").textContent=setupMode==="photos" ? t("editPhotos") : setupMode==="edit" ? t("editProfile") : t("setupSteps")[setupStep];
  el("setup-step").textContent=t("setupStep")(setupStep+1);
  el("profile-edit-tabs").hidden=setupMode!=="edit";
  for(const button of el("profile-edit-tabs").querySelectorAll("button")){
    button.setAttribute("aria-pressed",String(Number(button.dataset.editStep)===setupStep));
  }
  el("setup-next").textContent=t(setupMode!=="onboarding" ? "setupSaveChanges" :
    setupStep===2 ? (hasCompleteProfile() ? "setupSaveChanges" : "setupFinishProfile") : "setupNext");
  el("setup-error").textContent = "";
  el("setup-progress").replaceChildren(...[0,1,2].map(index=>{
    const segment = document.createElement("span");
    segment.classList.toggle("on",index<=setupStep);
    return segment;
  }));
  for(const page of document.querySelectorAll("[data-page]")) page.hidden = Number(page.dataset.page)!==setupStep;
  for(const group of [["identity",0],["audience",1],["intent",1],["interests",2]]){
    const [field,page] = group;
    if(setupStep===page) optionGrid("setup-"+field,field,draft[field],key=>setChoice(field,key));
  }
}
function animateSetupPage(direction){
  const page=document.querySelector('.setup-page[data-page="'+setupStep+'"]');
  if(motion.matches || !page?.animate) return;
  page.animate([
    {opacity:.25,transform:"perspective(900px) translate3d("+direction*19+"px,10px,-55px)"},
    {opacity:1,transform:"none"}
  ],{duration:380,easing:"cubic-bezier(.17,.73,.23,1)"});
}
el("profile-edit-tabs").addEventListener("click",event=>{
  const tab=event.target.closest("[data-edit-step]");
  if(!tab || pendingProfilePhotos) return;
  const previous=setupStep;
  setupStep=Number(tab.dataset.editStep);
  renderSetup();
  animateSetupPage(setupStep>=previous ? 1 : -1);
});
el("setup-form").addEventListener("submit",event=>{
  event.preventDefault();
  if(!draft || pendingProfilePhotos) return;
  if(setupMode!=="onboarding" || setupStep===0){
    draft.name=el("setup-name").value.trim();
    draft.age=Number(el("setup-age").value);
    const validIdentity=draft.name && isSupportedAdultAge(draft.age);
    if(!validIdentity || draft.photos.length<profilePhotoMin){
      setupStep=0;
      renderSetup();
      el("setup-error").textContent=t(validIdentity ? "setupPhotosRequired" : "formInvalid");
      window.PullzyFit?.reveal(el(validIdentity ? "setup-photo-add" : "setup-name"));
      el(validIdentity ? "setup-photo-add" : draft.name ? "setup-age" : "setup-name").focus();
      return;
    }
    if(setupMode!=="photos" && window.ZippyEdition && !window.ZippyEdition.validateSocial()){
      if(setupStep!==0){
        setupStep=0;
        renderSetup();
        window.ZippyEdition.validateSocial();
      }
      return;
    }
  }
  if(setupMode==="onboarding" && setupStep<2){
    window.ZippyJourney?.scatter(document.querySelector('.setup-page[data-page="'+setupStep+'"]'));
    setupStep++;
    renderSetup();
    animateSetupPage(1);
    el("setup-title").focus({preventScroll:true});
    el("setup-title").scrollIntoView({block:"nearest"});
    return;
  }
  draft.matchPhoto=draft.photos[0];
  draft.bio = el("setup-bio").value.trim();
  draft.details = readExpandedProfileEditor();
  const previousProfile=state.me;
  const previousRemember=state.rememberProfile;
  const previousFilters=state.discoverFilters;
  state.me = draft;
  state.discoverFilters=setupFilterDraft;
  state.rememberProfile = el("setup-remember").checked;
  if(!persist() && (state.rememberProfile || previousRemember)){
    state.me=previousProfile;
    state.rememberProfile=previousRemember;
    state.discoverFilters=previousFilters;
    el("setup-error").textContent=t("setupStorageError");
    return;
  }
  currentId = null;
  const editedPhotos=setupMode==="photos";
  show(setupExit);
  if(editedPhotos) window.ZippyCinematic?.openOwnGallery();
});
el("setup-back").addEventListener("click",()=>{
  if(setupMode!=="onboarding"){
    show(setupExit);
    return;
  }
  if(setupStep===0){
    show(setupExit);
    return;
  }
  setupStep--;
  renderSetup();
  animateSetupPage(-1);
  el("setup-title").focus({preventScroll:true});
  el("setup-title").scrollIntoView({block:"nearest"});
});
el("my-profile").addEventListener("click",()=>{
  el("settings-menu").close();
  openSetup("profile-page");
});

function canActOnReserve(id){
  return Boolean(state.held[id] && !state.likes[id] && !state.matches[id] && !state.blocked[id] && !state.unmatched[id]);
}
function renderReserve(){
  const list = el("reserve-list");
  const entries = Object.entries(state.held).filter(([id])=>canActOnReserve(id)).sort((a,b)=>a[1]-b[1]);
  const now = Date.now();
  const pending = entries.filter(([,until])=>until>now).length;
  el("reserve-overview").hidden=!entries.length;
  el("reserve-waiting").textContent=t("reserveWaitingCount")(pending);
  el("reserve-ready").textContent=t("reserveReadyCount")(entries.length-pending);
  const rows = [];
  for(const [id,until] of entries){
    const profile = getProfile(id);
    if(!profile) continue;
    const row = document.createElement("article");
    row.className = "reserve-row";
    const picture = new Image();
    picture.src = image(profile.portrait || id);
    picture.alt = "";
    const caption = document.createElement("div");
    const name = document.createElement("strong");
    name.textContent = profile.name+", "+profile.age;
    const status = document.createElement("small");
    const minutes = Math.ceil((until-now)/socialMinute);
    status.textContent = until<=now ? t("reserveIsReady") : t("reserveActiveFor")(minutes);
    caption.append(name,status);
    const actions = document.createElement("div");
    actions.className = "reserve-actions";
    const action = document.createElement("button");
    action.type = "button";
    action.className = "secondary";
    action.textContent = t(until<=now && profile.mutual || isIncomingReady(id,now) ? "reserveMatch" : "likeAction");
    action.addEventListener("click",()=>{
      if(!canActOnReserve(id)) return;
      const matched=likeProfile(profile);
      if(matched){openMatch(id);return;}
      el("reserve-status").textContent=t("reserveLiked")(profile.name);
      renderReserve();
    });
    const message = document.createElement("button");
    message.type="button";
    message.className="secondary";
    message.disabled=Boolean(state.profileNotes[id]);
    if(isOverseasProfile(id)) message.title=t("overseasNoteLocked");
    message.textContent=t(message.disabled ? "reserveMessageDone" : "reserveMessage");
    message.addEventListener("click",()=>openProfileNote("photo",id));
    const remove = document.createElement("button");
    remove.type="button";
    remove.className="quiet";
    remove.textContent=t("reserveRemove");
    remove.addEventListener("click",()=>{
      delete state.held[id];
      delete state.heldCities[id];
      persist();
      el("reserve-status").textContent=t("reserveRemoved");
      renderReserve();
    });
    actions.append(action,message,remove);
    row.append(picture,caption,actions);
    rows.push(row);
  }
  if(!rows.length){
    const empty = document.createElement("p");
    empty.textContent = t("reserveEmpty");
    rows.push(empty);
  }
  list.replaceChildren(...rows);
}
el("hold").addEventListener("click",()=>{
  if(canRepairLastPass() && restoreLastPass()) return;
  const person = getProfile(currentId);
  if(!person || progressing || activeScreen!=="deck" || window.PullzyRack.busy()) return;
  progressing = true;
  state.held[person.id] = Date.now()+day;
  state.heldCities[person.id] = person.city;
  persist();
  finishDecision(person,false,"holdSent");
});
el("open-signal").addEventListener("click",()=>{
  optionGrid("signal-options","signals",mySignal(),key=>{
    state.signal = {key,until:Date.now()+day};
    persist();
    el("signal-menu").close();
    renderDeckTools();
    toast(t("signalSaved"));
  });
  el("signal-menu").showModal();
});
el("clear-signal").addEventListener("click",()=>{
  state.signal = null;
  persist();
  el("signal-menu").close();
  renderDeckTools();
  toast(t("signalCleared"));
});

function newMatch(profile){
  const mine = mySignal();
  const theirs = botSignal(profile);
  const interests = (state.me.interests || []).filter(key=>signalKeys.includes(key));
  const preferred = state.me.intent === "conversation" ? "conversation" : theirs;
  return {questions:chooseQuestions(),answers:[],messages:[],invitations:mine===theirs ? mine : mine||interests[0]||preferred,
    createdAt:Date.now(), country:citiesById.get(profile.cityId)?.[2], cityName:profile.city, seal:Boolean(state.likes[profile.id]?.seal), replies:[], secondLook:Boolean(state.secondLook?.[profile.id]), note:state.profileNotes[profile.id] || null};
}
function displayMessage(message){
  if(typeof message==="string") return message;
  if(message.planEvent) return window.PullzyPlan.eventText(message);
  if(message.scene) return t("sceneLiked");
  if(message.nudge) return t(message.side==="bot" ? "nudgeChatReceived" : "nudgeSent");
  if(message.balloon) return t(message.side==="bot" ? "balloonReceived" : "balloonSent");
  if(message.keepsake) return t("keepsake");
  if(message.photo && !message.reply) return t("photoWord");
  if(message.supportInvite) return t("supportInviteSent");
  if(message.profileComment) return message.profileComment.text;
  if(typeof message.plan === "string") return localChoice("signals",message.plan);
  if(message.prompt) return window.ZippyPrompts[message.prompt][langIndex()+(message.side==="bot" ? 2 : 0)];
  if(message.reply) return message.reply[langIndex()];
  return message.text;
}
function sendChatMessage(id,entry){
  const match = state.matches[id];
  if(!window.PullzyFace.mayTalk(id)) return;
  match.lastChatActivity = Date.now();
  if(entry.text?.trim()) (match.spoken ||= {}).me=true;
  match.messages.push({...entry,side:"me",sentAt:Date.now()});
  const special = entry.keepsake ? demoKeepsakeReply(entry.keepsake) : entry.prompt ? {prompt:entry.prompt,side:"bot"} : null;
  if(special) enqueueBotReply(match,{due:Date.now()+1650,entry:special});
  else window.PullzyTalk.answer(id,match,entry);
  if(match.messages.length>90) match.messages.splice(0,match.messages.length-90);
  persist();
  if(activeScreen==="chat") renderChat();
  scheduleBotReplies(match);
}
// Wakes up when each waiting reply is due, so messages arrive on time.
function scheduleBotReplies(match){
  for(const {due,ifQuiet,typingFrom} of match.replies || []){
    if(ifQuiet) continue;
    setTimeout(processSocialTimers,Math.max(0,due-Date.now())+50);
    if(typingFrom>Date.now()) setTimeout(showTyping,typingFrom-Date.now()+20);
  }
}
function renderChatTools(match){
  window.PullzyPlan?.strip();
  const prompt = match.invitations;
  el("icebreaker-title").textContent = window.ZippyPrompts[prompt][langIndex()];
  el("chat-activity").hidden = match.messages.some(message=>message.side==="me" && !message.scene);
  el("nudge-label").textContent = t("nudge");
}
el("send-icebreaker").addEventListener("click",()=>{
  const match = state.matches[sessionMatch];
  if(match) sendChatMessage(sessionMatch,{prompt:match.invitations});
});
el("nudge").addEventListener("click",()=>{
  const match = state.matches[sessionMatch];
  if(activeScreen!=="chat" || !match || !window.PullzyFace.mayTalk(sessionMatch)) return;
  sendChatMessage(sessionMatch,{nudge:true});
  performNudge(false);
});
function performNudge(incoming){
  if(!state.chatEffects) return;
  if(incoming && !motion.matches) window.PullzyPull.buzz([35,35,70]);
  const target = el("chat");
  if(activeScreen!=="chat" || motion.matches) return;
  target.classList.remove("is-nudged");
  requestAnimationFrame(()=>requestAnimationFrame(()=>target.classList.add("is-nudged")));
}
function processSocialTimers(){
  const now = Date.now();
  processIncomingLikes(now);
  window.PullzyPlan?.tick();
  let changed = false;
  let refresh = false;
  for(const [id,match] of Object.entries(state.matches)){
    if(!canChatWith(id)) continue;
    while(match.replies[0]?.due<=now){
      const scheduled = match.replies.shift();
      changed = true;
      // `true` waits for the first message; a time means "unless they wrote after this".
      const since=scheduled.ifQuiet===true ? 0 : scheduled.ifQuiet;
      if(scheduled.ifQuiet && match.messages.some(message=>message.side==="me" && !message.scene && (message.sentAt || 0)>=since)) continue;
      if(scheduled.react){
        const mine=match.messages.findLast(message=>message.side==="me");
        if(mine) mine.react=true;
        refresh ||= sessionMatch===id;
        continue;
      }
      if(scheduled.memory) match.talk=scheduled.memory;
      const entry = window.PullzyTalk.native(id,scheduled.entry);
      if(entry.openedKeepsake) acknowledgeKeepsake(match,entry.openedKeepsake);
      entry.sentAt ||= scheduled.due;
      match.messages.push(entry);
      if(entry.text?.trim() || entry.reply) (match.spoken ||= {}).bot=true;
      if(entry.balloon || entry.nudge){
        const sender=getProfile(id);
        if(sender) announceChatEffect(t(entry.balloon ? "balloonFrom" : "nudgeReceived")(sender.name));
        if(activeScreen==="chat" && sessionMatch===id){
          if(entry.balloon) playChatSplash(true);
          else performNudge(true);
        }
      }
      match.lastChatActivity = now;
      if(entry.inviteReply){
        const sent = match.messages.find(message=>message.invite?.id===entry.inviteReply);
        if(sent) sent.invite.status = entry.accepted ? "accepted" : "declined";
      }
      if(activeScreen!=="chat" || sessionMatch!==id){
        match.unread = (match.unread||0)+1;
        const sender = getProfile(id);
        if(sender && !entry.balloon && !entry.nudge){
          const notice = t("botNewMessage")(sender.name);
          recordNotice(notice);
          toast(notice,{notification:true});
          phoneAlert("Pullzy",notice,"zippy-chat-"+id);
        }
      }
      refresh ||= sessionMatch===id;
    }
    const person = getProfile(id);
    if(!person) continue;
    if(match.nudgeDue && match.nudgeDue<=now){
      delete match.nudgeDue;
      changed = true;
      const note = t("nudgeReceived")(person.name);
      performNudge(true);
      toast(note,{notification:true});
      phoneAlert(t("nudge"),note,"zippy-nudge");
    }
  }
  if(changed){
    persist();
    renderHeartBadge();
    if(activeScreen==="inbox") renderInbox();
    if(activeScreen==="conversations") renderConversationList();
  }
  if(activeScreen==="chat" && refresh) renderChat();
  else if(activeScreen==="chat" && state.matches[sessionMatch]) renderChatTools(state.matches[sessionMatch]);
  if(activeScreen==="reserve" && now>=nextReservePaint){
    renderReserve();
    nextReservePaint = now+socialMinute;
  }
  if(activeScreen==="deck"){
    renderDeckTools();
    renderAtelierTools();
  }
}
let nextReservePaint = 0;

let alertRegistration;
async function phoneAlert(title,body,tag){
  if(state.alertDevice===false || !("Notification" in window) || window.Notification.permission!=="granted") return;
  try{
    const registration = await alertRegistration;
    if(registration) await registration.showNotification(title,{body,tag,vibrate:[35,30,50]});
    else new window.Notification(title,{body,tag});
  }catch{}
}
async function turnOnAlerts(){
  let key = "alertsUnsupported";
  if("Notification" in window){
    try{
      const answer = await window.Notification.requestPermission();
      key = answer==="granted" ? "alertsGranted" : "alertsDenied";
    }catch{}
  }
  el("notify-status").textContent = t(key);
  toast(t(key));
}
el("enable-notify").addEventListener("click",turnOnAlerts);
el("chat-notify").addEventListener("click",turnOnAlerts);
el("test-notify").addEventListener("click",()=>{
  toast(t("testNotice"));
  phoneAlert("Pullzy",t("testNotice"),"zippy-test");
});
const activeToast = el("app-toast");
let toastTimer;
function toast(message,{notification=false}={}){
  if(notification && state.alertInApp===false) return;
  clearTimeout(toastTimer);
  activeToast.textContent = message;
  activeToast.classList.remove("spark-toast");
  void activeToast.offsetWidth;
  activeToast.classList.add("show","spark-toast");
  toastTimer = setTimeout(()=>activeToast.classList.remove("show"),3500);
}
if("serviceWorker" in navigator && window.isSecureContext){
  alertRegistration = navigator.serviceWorker.register("notify-worker.js").catch(()=>null);
}
document.addEventListener("DOMContentLoaded",()=>{
  renderHeartBadge();
  setInterval(processSocialTimers,3000);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden) processSocialTimers();});
},{once:true});

const emberCanvas = el("interaction-embers");
const emberCtx = emberCanvas.getContext("2d");
let interactionFrame;
let embersLive = [];

function paintInteraction(now){
  const density = Math.min(devicePixelRatio || 1,1.4);
  const width = Math.round(innerWidth*density);
  const height = Math.round(innerHeight*density);
  if(emberCanvas.width!==width || emberCanvas.height!==height){
    emberCanvas.width=width;
    emberCanvas.height=height;
  }
  emberCtx.setTransform(density,0,0,density,0,0);
  emberCtx.clearRect(0,0,innerWidth,innerHeight);
  emberCtx.globalCompositeOperation = "lighter";
  embersLive = embersLive.filter(dot=>now-dot.born<dot.life);
  for(const dot of embersLive){
    const elapsed = (now-dot.born)/1000;
    const fade = 1-(now-dot.born)/dot.life;
    const x = dot.x+dot.dx*elapsed;
    const y = dot.y+dot.dy*elapsed+180*elapsed*elapsed;
    emberCtx.strokeStyle = dot.color;
    emberCtx.globalAlpha = fade;
    emberCtx.lineWidth = .7+fade;
    emberCtx.lineCap = "round";
    emberCtx.beginPath();
    emberCtx.moveTo(x,y);
    emberCtx.lineTo(x-dot.dx*.025*fade,y-dot.dy*.025*fade);
    emberCtx.stroke();
  }
  emberCtx.globalAlpha = 1;
  interactionFrame = embersLive.length ? requestAnimationFrame(paintInteraction) : null;
}
document.addEventListener("click",event=>{
  const button = event.target.closest("button");
  if(!button || button.disabled || motion.matches || !emberCtx) return;
  const rect = button.getBoundingClientRect();
  const x = event.detail ? event.clientX : rect.x+rect.width/2;
  const y = event.detail ? event.clientY : rect.y+rect.height/2;
  const count = button.classList.contains("primary") || button.id==="spark" ? 17 : 9;
  for(let i=0;i<count && embersLive.length<90;i++){
    const theta = Math.random()*2*Math.PI;
    const velocity = 35+Math.random()*155;
    embersLive.push({x,y,dx:Math.cos(theta)*velocity,dy:Math.sin(theta)*velocity-35,
      born:performance.now(),life:260+250*Math.random(),color:["#ff6e43","#ffd295","#ff9b7a","#fff2d8"][i%4]});
  }
  if(!interactionFrame) interactionFrame = requestAnimationFrame(paintInteraction);
},true);

let noteTarget = null;
let commentReceiptTimer;
function renderProfileNoteButtons(id){
  const saved = state.profileNotes[id];
  const button=el("comment-open");
  button.hidden=!id;
  el("comment-action-label").textContent=t(saved ? "noteSavedView" : "leaveNote");
  button.setAttribute("aria-label",t(saved ? "noteSavedView" : "leaveNote"));
  button.classList.toggle("noted",Boolean(saved));
}
function openProfileNote(target,reserveId=null){
  const reserved = Boolean(reserveId);
  const id=reserveId || (el("profile-note").open ? noteTarget?.id : currentId);
  const matched=Boolean(noteTarget?.matched && id===sessionMatch && activeScreen==="chat");
  const person=getProfile(id);
  if(!person || !canWriteProfileNote(id,reserved,matched)){
    if(el("profile-note").open){
      el("note-sent-summary").textContent=t("noteUnavailable");
      el("note-sent-summary").hidden=false;
    }else toast(t("noteUnavailable"));
    return;
  }
  noteTarget={id,target,reserved,matched};
  fillNoteTargets(person,target);
  el("note-help").textContent=t("shortNoteHelp");
  const input=el("note-message");
  input.placeholder=t("noteHint");
  input.value="";
  el("note-back").hidden=reserved;
  updateNoteCount();
  renderNoteContext();
  el("note-options").hidden=true;
  el("note-sent-summary").hidden=true;
  el("note-editor").hidden=false;
  const dialog=el("profile-note");
  if(!dialog.open) dialog.showModal();
  el("profile-note-title").focus();
}
function canWriteProfileNote(id,reserved,matched=false){
  if(matched) return activeScreen==="chat" && id===sessionMatch && canChatWith(id);
  if(isOverseasProfile(id) || state.profileNotes[id] || state.matches[id] || state.blocked[id] || state.unmatched[id]) return false;
  return reserved ? activeScreen==="reserve" && canActOnReserve(id) : activeScreen==="deck";
}
function renderNoteContext(){
  if(!noteTarget) return;
  const person=getProfile(noteTarget.id);
  if(!person) return;
  const target=noteTarget.target;
  const photo=target==="photo";
  el("profile-note-title").textContent=t(({photo:"notePhotoTitle",bio:"noteBioTitle",signal:"noteSignalTitle",prompt:"notePromptTitle"})[target])(person.name);
  const preview=el("note-photo");
  preview.hidden=!photo;
  if(photo){
    preview.src=noteTarget.photo || image(person.portrait || person.id);
    preview.alt=person.name;
  }
  const description=el("note-bio");
  description.hidden=photo;
  if(!photo) description.textContent=target==="signal" ? localChoice("signals",botSignal(person)) : target==="prompt" ? getBotDetails(person).answer : window.PullzyVoices.bio(person).text;
}
el("reserve-note-target").addEventListener("change",event=>{
  if(noteTarget){setNoteTarget(event.target.value);renderNoteContext();}
});
function renderSharedProfileNote(match){
  const note = match.note;
  el("chat-profile-note").hidden = !note;
  if(!note) return;
  el("chat-note-target").textContent = t(({photo:"commentPhoto",bio:"commentBio",signal:"noteSignalLabel",prompt:"profilePrompt"})[note.target] || "commentBio");
  const thumb=el("chat-note-photo");
  thumb.hidden=!note.photo;
  if(note.photo) thumb.src=note.photo;
  else thumb.removeAttribute("src");
  el("chat-note-message").textContent = note.text;
}

el("profile-note-form").addEventListener("submit",event=>{
  event.preventDefault();
  const note = noteTarget;
  const text = el("note-message").value.trim();
  if(!text){el("note-help").textContent=t("noteEmptyError");return;}
  if(!note || countNote(text)>20 || !canWriteProfileNote(note.id,note.reserved,note.matched)){
    el("note-help").textContent=t("noteUnavailable");
    return;
  }
  const comment={target:note.target,text,photo:note.photo || null};
  if(note.matched){
    sendChatMessage(note.id,{profileComment:comment});
    el("profile-note").close();
    return;
  }
  state.profileNotes[note.id] = {...comment,oneTime:true};
  persist();
  if(note.reserved) renderReserve();
  else renderProfileNoteButtons(currentId);
  el("profile-note").close();
  if(activeScreen==="deck"){
    const receipt=el("comment-feedback");
    receipt.textContent="✓ "+t("noteSaved");
    receipt.hidden=false;
    clearTimeout(commentReceiptTimer);
    commentReceiptTimer=setTimeout(()=>{receipt.hidden=true;},5200);
  }
  toast(t("noteSaved"));
});
el("profile-note").addEventListener("close",()=>{
  if(!el("profile-note").open) noteTarget=null;
});

function scheduleIncomingLike(profile,now,enhanced=false){
  const previous=state.incoming[profile.id];
  const liked=Boolean(state.likes[profile.id]);
  if(previous && !liked) return;
  const fit=matchCompatibility(profile);
  const wait=liked ? Math.max(6000,24000-fit*900-(enhanced ? 6000 : 0)) : 45000;
  const readyAt=Math.min(previous?.readyAt ?? Infinity,now+wait);
  state.incoming[profile.id]={...previous,notifyAt:Math.min(previous?.notifyAt ?? Infinity,now+Math.min(wait,1400)),
    readyAt,cityName:profile.city};
  persist();
  if(liked) setTimeout(processSocialTimers,Math.max(0,readyAt-Date.now())+40);
}

// Nobody can like a visitor they have not seen: the first unasked heart waits for a finished profile and a few choices in Discover.
function mayBeLiked(){
  return hasCompleteProfile() && Object.keys(state.likes).length+Object.keys(state.passed).length>=4;
}
function seedIncomingLike(visible,now){
  if(!mayBeLiked()) return;
  if(visible.filter(profile=>state.incoming[profile.id]).length>=2) return;
  const candidate=visible.find(profile=>profile.mutual && profile.id!==currentId && !state.incoming[profile.id] && !state.held[profile.id]);
  if(candidate) scheduleIncomingLike(candidate,now);
}
function isIncomingReady(id,now=Date.now()){
  return state.incoming[id]?.readyAt<=now;
}
function canShowProfile(id,now=Date.now()){
  return !metElsewhere(id) && !state.blocked[id] && !state.unmatched[id] && !state.likes[id] && !state.passed[id] && !state.matches[id] &&
    (!state.held[id] || state.held[id]<=now);
}

function renderHeartBadge(now=Date.now()){
  const hearts = Object.entries(state.incoming).filter(([,like])=>like.announced).length;
  const matches=Object.entries(state.matches)
    .filter(([id])=>!state.blocked[id] && !state.unmatched[id])
    .map(([,match])=>match);
  const chats=matches.filter(match=>match.chatOpened || match.messages?.length);
  el("connection-alert").hidden=!(hearts || matches.some(match=>match.unread || !match.chatOpened));
  for(const badge of document.querySelectorAll("[data-hub-count]")){
    badge.textContent=String(badge.dataset.hubCount==="inbox" ? matches.length : badge.dataset.hubCount==="hearts" ? hearts : chats.length);
  }
}

function renderIncomingLikes(now=Date.now()){
  const container = el("incoming-likes");
  const remaining = atelierRemaining("peek",now);
  el("peek-balance").textContent = t("peekBalance")(remaining);
  const cards = Object.entries(state.incoming)
    .filter(([id,like])=>like.notifyAt<=now)
    .sort((a,b)=>a[1].readyAt-b[1].readyAt)
    .map(([id,like])=>{
      const ready = isIncomingReady(id,now);
      const card = document.createElement("div");
      card.className = "incoming-like";
      const icon = document.createElement("span");
      icon.className = "incoming-heart";
      icon.textContent = "♥";
      icon.setAttribute("aria-hidden","true");
      const text = document.createElement("div");
      const title = document.createElement("strong");
      const revealed = state.revealedLikes[id];
      const person = revealed ? getProfile(id) : null;
      title.textContent = person?.name || t(ready ? "heartReady" : "heartReceived");
      if(person){
        const portrait = new Image();
        portrait.src = image(person.portrait || person.id);
        portrait.alt = "";
        icon.replaceChildren(portrait);
      }
      const detail = document.createElement("small");
      detail.textContent = ready ? t("heartReadyCopy") :
        t("heartTiming")(Math.ceil((like.readyAt-now)/1000));
      text.append(title,detail);
      card.append(icon,text);
      if(!revealed){
        const peek = document.createElement("button");
        peek.type = "button";
        peek.className = "secondary";
        peek.textContent = t(remaining ? "peek" : "peekPremium");
        peek.addEventListener("click",()=>{
          if(!spendAtelier("peek")){
            toast(t("peekPremiumLater"));
            return;
          }
          state.revealedLikes[id] = true;
          persist();
          renderIncomingLikes();
        });
        card.append(peek);
      }
      if(revealed && ready && canShowProfile(id,now)){
        const open = document.createElement("button");
        open.type = "button";
        open.className = "secondary";
        open.textContent = t("backDeck");
        open.addEventListener("click",()=>{
          const profile = getProfile(id);
          if(!profile || !canShowProfile(id)) return;
          state.city = typeof profile.cityId==="number" ? {id:profile.cityId} : {id:null,name:like.cityName};
          reserveReviewId = id;
          currentId = id;
          persist();
          show("deck");
        });
        card.append(open);
      }
      return card;
    });
  if(!cards.length){
    const empty = document.createElement("p");
    empty.textContent = t("heartEmpty");
    cards.push(empty);
  }
  container.replaceChildren(...cards);
}

function processIncomingLikes(now){
  let changed = false;
  let ready = false;
  let matched = false;
  for(const [id,like] of Object.entries(state.incoming)){
    if(state.blocked[id] || state.unmatched[id]) continue;
    if(!like.announced && like.notifyAt<=now && (state.likes[id] || mayBeLiked()) && !["entry","intro","quick"].includes(activeScreen)){
      like.announced = true;
      changed = true;
      recordNotice(t("heartReceived"));
      toast("♥ "+t("heartReceived"),{notification:true});
      phoneAlert("♥ "+t("incomingTitle"),t("heartReceived"),"zippy-heart-"+id);
    }
    if(like.readyAt>now || like.released) continue;
    like.released = true;
    changed = true;
    ready = true;
    const profile = getProfile(id);
    if(state.likes[id] && profile){
      state.matches[id] ||= newMatch(profile);
      delete state.incoming[id];
      matched = true;
      recordNotice(t("delayedMatch")(profile.name));
      toast("♥ "+t("delayedMatch")(profile.name),{notification:true});
      phoneAlert(t("mutualTitle"),t("delayedMatch")(profile.name),"zippy-match-"+id);
    }
  }
  if(changed) persist();
  renderHeartBadge(now);
  if(activeScreen==="inbox"){
    if(matched) renderInbox();
    else if(changed || Object.values(state.incoming).some(like=>like.announced && !like.released)) renderIncomingLikes(now);
  }
  if(ready && activeScreen==="deck" && !progressing && !currentId) renderDeck();
}
