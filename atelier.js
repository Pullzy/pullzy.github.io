"use strict";

const atelierCopy = {
  tr: {
    entryPull:"Açmak için fermuarı yukarı çek",
    flare:"Aşk Mührü",spotlight:"Sahne Işığı",repair:"Dişliyi Onar",
    flareInfo:"7 ücretsiz Aşk Mührü her pazartesi yenilenir. Dilediğin gün kullan.",
    flareSent:"Aşk Mührün gönderildi.",spotlightInfo:"Haftada bir ücretsiz 30 dakikalık Sahne Işığı.",
    spotlightRunning:views=>"Sahne Işığı açık · "+views+" ek demo görüntülenmesi",
    repaired:"Fermuar onarıldı. Bu profile yeniden karar verebilirsin.",
    nextWeek:"Ücretsiz hakların pazartesi yenilenir.",premiumLater:"Ek hakları Premium ekranında bulabilirsin.",
    weekly:"haftalık",daily:"günlük"
  },
  en: {
    entryPull:"Pull the zipper up to open",
    flare:"Love Seal",spotlight:"Spotlight",repair:"Repair the Zipper",
    flareInfo:"Seven free Love Seals renew on Mondays. Use them on any day.",
    flareSent:"Your Love Seal was sent.",spotlightInfo:"One free 30-minute Spotlight each week.",
    spotlightRunning:views=>"Spotlight active · "+views+" extra demo views",
    repaired:"Zipper repaired. You can decide on this profile again.",
    nextWeek:"Free uses renew on Monday.",premiumLater:"Find extra uses in the Premium screen.",
    weekly:"weekly",daily:"daily"
  }
};
Object.assign(window.ZippySocial.tr,atelierCopy.tr);
Object.assign(window.ZippySocial.en,atelierCopy.en);

function audienceIncludes(audience,identity){
  const selected = Array.isArray(audience) ? audience : [audience];
  return selected.includes("all") || selected.includes(identity);
}

const atelierCalendar = new Intl.DateTimeFormat("en-CA",{
  timeZone:"Europe/Istanbul",year:"numeric",month:"numeric",day:"numeric"
});
function atelierDate(now){
  const parts = atelierCalendar.formatToParts(now);
  const fields = Object.fromEntries(parts.map(part=>[part.type,Number(part.value)]));
  return new Date(Date.UTC(fields.year,fields.month-1,fields.day));
}

const atelierCaps = {flare:7,spotlight:1,peek:1};
function atelierPeriod(kind,now){
  const date = atelierDate(now);
  if(kind!=="repair") date.setUTCDate(date.getUTCDate()-(date.getUTCDay()+6)%7);
  return date.toISOString().slice(0,10);
}
function atelierFreeRemaining(kind,now){
  const entry=state.atelier[kind];
  const used=entry?.period===atelierPeriod(kind,now) ? entry.used : 0;
  return Math.max(0,atelierCaps[kind]-used);
}
function atelierExtraCredits(kind){
  return state.atelierCredits?.[kind] || 0;
}
function atelierRemaining(kind,now=Date.now()){
  return atelierFreeRemaining(kind,now)+atelierExtraCredits(kind);
}
function spendAtelier(kind,now=Date.now()){
  const free=atelierFreeRemaining(kind,now);
  if(!free){
    const extra=atelierExtraCredits(kind);
    if(!extra) return false;
    state.atelierCredits[kind]=extra-1;
  }
  state.atelier[kind]={period:atelierPeriod(kind,now),used:atelierCaps[kind]-free+Number(free>0),at:now};
  return true;
}

function renderAtelierTools(){
  const now = Date.now();
  const flare = el("heart-flare");
  const spotlight = el("spotlight");
  const repair = el("zip-repair");
  const badge = el("spotlight-status");
  const active = state.atelier.spotlight?.at + 30*60000 > now;
  for(const [kind,id,button] of [["flare","flare-count",flare],["spotlight","spotlight-count",spotlight]]){
    const free=atelierFreeRemaining(kind,now);
    const extra=atelierExtraCredits(kind);
    const count=free+extra;
    el(id).textContent=free+"/"+atelierCaps[kind]+(extra ? " +"+extra : "");
    button.disabled = !count || (kind==="flare" && !currentId) || (kind==="spotlight" && active);
  }
  flare.title = t(atelierRemaining("flare",now) ? "flareInfo" : "premiumLater");
  spotlight.title = t(atelierRemaining("spotlight",now) ? "spotlightInfo" : "premiumLater");
  const restorable = canRepairLastPass();
  repair.hidden = !restorable;
  el("hold").disabled=!currentId && !restorable;
  el("hold-label").textContent = t(restorable ? "oneMoreChance" : "hold");
  el("open-reserve").setAttribute("aria-label",t(restorable ? "stitchesRestore" : "reserve"));
  badge.hidden = !active;
  if(active) badge.textContent = t("spotlightRunning")(Math.min(18,1+Math.floor((now-state.atelier.spotlight.at)/10000)));
}

function recordPass(profile){
  state.lastPass = {
    id:profile.id,city:{...state.city},incoming:state.incoming[profile.id] || null,
    held:state.held[profile.id] || null,heldCity:state.heldCities[profile.id] || null
  };
}

el("heart-flare").addEventListener("click",()=>{
  if(!atelierRemaining("flare") || !currentId || progressing || window.PullzyRack.busy()) return;
  decide(true,true);
  toast(t("flareSent"));
});
el("spotlight").addEventListener("click",()=>{
  if(state.atelier.spotlight?.at+30*60000>Date.now() || !spendAtelier("spotlight")) return;
  persist();
  renderAtelierTools();
  playDecisionBurst(true,true);
  toast(t("spotlightRunning")(1));
});
function canRepairLastPass(){
  const id = state.lastPass?.id;
  return Boolean(id && state.passed[id] && !state.blocked[id] && !state.unmatched[id]);
}
function restoreLastPass(animate=true){
  const previous = state.lastPass;
  if(activeScreen!=="deck" || !canRepairLastPass() || !getProfile(previous.id)) return false;
  changeVersion++;
  progressing = false;
  resetZipper();
  state.lastPass = null;
  clearMissedSpark();
  delete state.passed[previous.id];
  (state.secondLook ||= {})[previous.id] = true;
  window.ZippyEdition?.undo(previous.id);
  if(previous.incoming) state.incoming[previous.id] = previous.incoming;
  if(previous.held && previous.held<=Date.now()) state.held[previous.id] = previous.held;
  if(previous.heldCity) state.heldCities[previous.id] = previous.heldCity;
  state.city = previous.city;
  currentId = previous.id;
  reserveReviewId = previous.id;
  persist();
  renderHeartBadge();
  renderDeck();
  if(!animate) return true;
  window.PullzyMoves?.play("rewind",getProfile(previous.id).name);
  progressing = true;
  profileElement.classList.add("is-repairing");
  playDecisionBurst(null);
  setTimeout(()=>{
    if(activeScreen!=="deck") return;
    profileElement.classList.remove("is-repairing");
    progressing = false;
    resetZipper();
    renderAtelierTools();
    handle.focus({preventScroll:true});
  },motion.matches ? 0 : 420);
  toast(t("repaired"));
  return true;
}
el("zip-repair").addEventListener("click",restoreLastPass);

const softZipDownload = typeof fetch==="function" ? fetch("assets/soft-zip.mp3")
  .then(response=>response.ok ? response.arrayBuffer() : null).catch(()=>null) : Promise.resolve(null);
let softZipBuffer;
let softZipLoading = false;
let lastZipGrain = 0;
function prepareSoftZip(){
  if(softZipLoading || !audio) return;
  softZipLoading = true;
  softZipDownload.then(bytes=>bytes && audio.decodeAudioData(bytes)).then(buffer=>{
    if(buffer) softZipBuffer=buffer;
  }).catch(()=>{});
}
// A slow pull sounds low and quiet, a quick one brighter. A score notch gets its own short click.
function softZipMotion(from,to,pace=1.2,kind=""){
  const steps = 30;
  const crossed = Math.abs(Math.trunc(to*steps)-Math.trunc(from*steps)) || Number(kind==="notch");
  if(crossed) window.PullzyPull?.feel(kind || "tooth");
  if(!crossed || !state.sound || audio?.state!=="running" || !softZipBuffer) return;
  const count = Math.min(crossed,2);
  const start = Math.max(audio.currentTime,lastZipGrain);
  if(start-audio.currentTime>.065) return;
  for(let i=0;i<count;i++){
    const at = start+i*.031;
    const click = kind==="notch" && i===0;
    const brisk = Math.min(1,pace/3);
    const length = click ? .055 : .10;
    const source = audio.createBufferSource();
    const volume = audio.createGain();
    source.buffer = softZipBuffer;
    source.playbackRate.value = click ? 1.3 : (to>from ? .72 : .67)+brisk*.2;
    const offset = (.07+Math.abs(to)*.81+i*.017)%1*Math.max(0,softZipBuffer.duration-length);
    volume.gain.setValueAtTime(.001,at);
    volume.gain.linearRampToValueAtTime(click ? .15 : .075+brisk*.06,at+(click ? .006 : .027));
    volume.gain.exponentialRampToValueAtTime(.001,at+length);
    source.connect(volume).connect(audio.destination);
    source.start(at,offset,length);
  }
  lastZipGrain = start+count*.031;
}

// Written only on the parts that use it: on the whole card every frame would restyle all of its text.
function setZipEnergy(progress){
  const energy = Math.abs(progress).toFixed(2);
  zipWrap.style.setProperty("--zip-energy",energy);
  zipWrap.style.setProperty("--heart-opening",Math.max(0,-progress).toFixed(2));
  for(const part of profileElement.querySelectorAll(".profile-pull-hearts,.rack-card.is-front")) part.style.setProperty("--zip-energy",energy);
}
function setZipMotion(progress){
  zipProgress = progress;
  window.ZippyEdition?.project(progress);
  window.PullzyRack?.turn(progress);
  setZipEnergy(progress);
  profileElement.classList.toggle("show-pull-hearts",progress>.04);
  zipWrap.classList.toggle("pull-like",progress>.04);
  zipWrap.classList.toggle("pull-pass",progress<-.04);
}

function playDecisionBurst(liked,enhanced=false){
  if(motion.matches) return;
  const stage = document.createElement("div");
  stage.className = "decision-burst "+(liked===null ? "repair-burst" : liked ? "heat-burst" : "frost-burst");
  stage.setAttribute("aria-hidden","true");
  const rect = zipWrap.getBoundingClientRect();
  const x = rect.width ? rect.left+rect.width/2 : innerWidth/2;
  const y = rect.height ? rect.top+rect.height*(liked ? .24 : .68) : innerHeight/2;
  stage.style.left = x+"px";
  stage.style.top = y+"px";
  const flash = document.createElement("div");
  flash.className = "burst-flash";
  stage.append(flash);
  // A like lets go of small heart balloons; the empty symbol is where one hangs.
  const symbols = liked===null ? ["✧","◆","−"] : liked ? ["","✦","","✧","·"] : ["❄","✧","◇","·"];
  const count = enhanced ? 58 : 38;
  for(let i=0;i<count;i++){
    const particle = document.createElement("i");
    const angle = i/count*Math.PI*2;
    const distance = 65+Math.random()*Math.min(260,innerWidth*.62);
    particle.textContent = symbols[i%symbols.length];
    if(!particle.textContent) particle.className = "heart-balloon";
    particle.style.setProperty("--dx",Math.cos(angle)*distance+"px");
    particle.style.setProperty("--dy",Math.sin(angle)*distance+"px");
    particle.style.setProperty("--size",(.65+Math.random()*2.25)+"rem");
    particle.style.setProperty("--twist",(Math.random()*300-150)+"deg");
    stage.append(particle);
  }
  document.body.append(stage);
  setTimeout(()=>stage.remove(),1050);
}

const entryZipper = new window.ZippyZipper(el("entry-canvas"));
const entryPull = el("entry-pull");
let entryDrag = null;
let entryProgress = 0;
let entryFrame = 0;
let entryOpening = false;
const entryThreshold = .85;
const entrySparkCanvas = el("entry-sparks");
const entrySparkContext = entrySparkCanvas.getContext("2d");
let entrySparkFrame = 0;
let entrySparkDots = [];

function renderEntrySparks(now){
  const context = entrySparkContext;
  const width = entrySparkCanvas.clientWidth;
  const height = entrySparkCanvas.clientHeight;
  if(!context || !width || !height || activeScreen!=="entry"){entrySparkFrame=0;entrySparkDots=[];return;}
  const dpr = Math.min(devicePixelRatio||1,2);
  if(entrySparkCanvas.width!==Math.round(width*dpr) || entrySparkCanvas.height!==Math.round(height*dpr)){
    entrySparkCanvas.width = Math.round(width*dpr);
    entrySparkCanvas.height = Math.round(height*dpr);
  }
  context.setTransform(dpr,0,0,dpr,0,0);
  context.clearRect(0,0,width,height);
  context.globalCompositeOperation = "lighter";
  entrySparkDots = entrySparkDots.filter(dot=>now-dot.at<dot.life);
  for(const dot of entrySparkDots){
    const elapsed = (now-dot.at)/1000;
    const opacity = 1-(now-dot.at)/dot.life;
    const x = width*(dot.edge || .5)+dot.offset+dot.dx*elapsed;
    const y = height*dot.y+dot.dy*elapsed+115*elapsed**2;
    context.globalAlpha = opacity;
    context.strokeStyle = dot.color;
    context.shadowColor = dot.color;
    context.shadowBlur = 10;
    context.lineWidth = 1+opacity;
    if(dot.heart){
      context.globalAlpha=opacity*.42;
      context.shadowBlur=5;
      context.fillStyle=dot.color;
      context.font=(5+opacity*5)+"px Georgia";
      context.fillText("♡",x,y);
      continue;
    }
    context.beginPath();
    context.moveTo(x,y);
    context.lineTo(x-dot.dx*.055*opacity,y-dot.dy*.055*opacity);
    context.stroke();
  }
  context.globalAlpha = 1;
  entrySparkFrame = entrySparkDots.length ? requestAnimationFrame(renderEntrySparks) : 0;
}
function sparkEntry(progress,amount){
  // The filmed zipper needs no sparks: its own light runs over the metal.
  if(motion.matches || !entrySparkContext || amount===0 || window.PullzyArrival?.on) return;
  const count = Math.min(34,5+Math.floor(amount*190));
  for(let i=0;i<count;i++){
    const contact=i%3===1;
    const heart=!contact && i%6===0;
    const side=i%12===0 ? -1 : 1;
    entrySparkDots.push({
      y:.83-.64*progress-(contact ? .008 : (i%5)*.026),
      offset:(Math.random()-.5)*(contact ? 9 : heart ? 12 : 42),heart,
      edge:heart ? .5+side*(.32+Math.random()*.1) : null,
      dx:contact ? (i%2 ? -1 : 1)*(40+Math.random()*87) : heart ? side*(7+Math.random()*10) : (Math.random()-.5)*260,
      dy:contact ? -19-Math.random()*54 : -24-Math.random()*153,at:performance.now(),
      life:contact ? 160+Math.random()*145 : 280+Math.random()*500,
      color:contact ? (i%2 ? "#ffd194" : "#fff5da") : ["#ffe8d9","#ff769d","#faacb3","#fff0e6"][i%4]
    });
  }
  if(entrySparkDots.length>165) entrySparkDots = entrySparkDots.slice(-165);
  if(!entrySparkFrame) entrySparkFrame = requestAnimationFrame(renderEntrySparks);
}
function entryZoom(progress,reduced=motion.matches){
  if(reduced) return .63;
  const amount = Math.min(1,Math.max(0,(progress-.5)/(entryThreshold-.5)));
  return .63+1.02*amount*amount*(3-2*amount);
}
function paintEntry(progress){
  const travel = Math.abs(progress-entryProgress);
  entryProgress = progress;
  el("entry-zip").style.setProperty("--entry-travel",(83-64*progress)+"%");
  el("entry-zip").style.setProperty("--heart-opening",Math.max(.12,1-progress));
  const zoom = entryZoom(progress);
  if(!window.PullzyArrival?.paint(progress)) entryZipper.draw(progress,"match",performance.now()/1000,{macro:true,scale:zoom,reducedMotion:motion.matches});
  sparkEntry(progress,progress>.12 ? travel*2.15 : travel);
}
function finishEntry(){
  if(entryOpening || activeScreen!=="entry") return;
  entryOpening=true;
  const initial=entryProgress;
  const start=performance.now();
  const open=()=>{
    entryOpening=false;
    if(activeScreen!=="entry") return;
    if(motion.matches || !window.ZippyJourney) show(window.ZippyJourney?.beyond() || "intro");
    else window.ZippyJourney.enter();
  };
  if(initial>=entryThreshold || motion.matches){open();return;}
  const paint=now=>{
    if(activeScreen!=="entry"){entryOpening=false;return;}
    const elapsed=Math.min(1,Math.max(0,(now-start)/420));
    paintEntry(initial+(entryThreshold-initial)*(1-(1-elapsed)**3));
    if(elapsed<1) entryFrame=requestAnimationFrame(paint);
    else open();
  };
  entryFrame=requestAnimationFrame(paint);
}
entryPull.addEventListener("pointerdown",event=>{
  if(!event.isPrimary || event.button!==0 || entryOpening || el("entry").classList.contains("zip-diving")) return;
  cancelAnimationFrame(entryFrame);
  unlockAudio();
  // Match the renderer's top-to-bottom pull travel (.83 − .19).
  entryDrag = {id:event.pointerId,y:event.clientY,progress:entryProgress,
    distance:Math.max(1,window.PullzyArrival?.reach || el("entry-zip").clientHeight*.64)};
  entryPull.setPointerCapture(event.pointerId);
});
function trackEntry(event){
  if(entryDrag?.id!==event.pointerId) return;
  const next = Math.max(0,Math.min(entryThreshold,entryDrag.progress+(entryDrag.y-event.clientY)/entryDrag.distance));
  softZipMotion(entryProgress,next);
  paintEntry(next);
  if(next>=entryThreshold){
    entryDrag=null;
    if(entryPull.hasPointerCapture(event.pointerId)) entryPull.releasePointerCapture(event.pointerId);
    finishEntry();
  }
}
entryPull.addEventListener("pointermove",trackEntry);
for(const type of ["pointerup","pointercancel","lostpointercapture"]){
  entryPull.addEventListener(type,event=>{
    if(entryDrag?.id!==event.pointerId) return;
    if(type==="pointerup") trackEntry(event);
    entryDrag = null;
  });
}
entryPull.addEventListener("click",event=>{
  if(event.detail!==0) return;
  if(!el("entry").classList.contains("zip-diving")) finishEntry();
});
window.addEventListener("pageshow",event=>{
  if(!event.persisted || hasCompleteProfile()) return;
  resetEntryLocation();
  show("entry",false);
});
window.addEventListener("resize",()=>{if(activeScreen==="entry") paintEntry(entryProgress);});
updateLanguage();
show("entry",false);
paintEntry(0);
