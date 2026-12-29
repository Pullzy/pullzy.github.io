"use strict";

// Feel of the zipper: follows the hand with weight, ticks on the teeth and swings back when let go. Rules live in pull-core.js.
for(const [locale,copy] of Object.entries({
  tr:{hapticsOn:"Fermuar titreşimi açık",hapticsOff:"Fermuar titreşimi kapalı",hapticsNone:"Titreşim bu cihazda desteklenmiyor"},
  en:{hapticsOn:"Zipper vibration on",hapticsOff:"Zipper vibration off",hapticsNone:"This device does not support vibration"}
})) Object.assign(window.ZippySocial[locale],copy);

window.PullzyPull=(()=>{
  const core=window.PullzyPullCore;
  const able=typeof navigator.vibrate==="function";
  let mode="",raw=0,pace=0,movedAt=0,last=0,frame=0,from=0,since=0,lastTick=0,lastNotch=0;

  function buzz(pattern){
    if(!able || !state.haptics) return;
    try{navigator.vibrate(pattern);}catch{}
  }
  // Every zipper in the app calls this through softZipMotion. Ticks closer than the motor can follow are dropped,
  // but a score click always gets through: a tooth just before it must not swallow it.
  function feel(kind,now=performance.now()){
    if(!kind || (kind==="notch" ? now<lastTick || now-lastNotch<26 : now-lastTick<42)) return;
    lastTick=now;
    if(kind==="notch") lastNotch=now;
    buzz(kind==="notch" ? 18 : 7);
  }
  function place(next){
    if(next===zipProgress) return;
    const kind=mode==="hold" ? core.touch(zipProgress,next) : "";
    if(kind) softZipMotion(zipProgress,next,Math.abs(pace),kind);
    setZipMotion(next);
  }
  function run(now){
    frame=0;
    if(!mode || activeScreen!=="deck") return;
    const seconds=Math.min(.05,(now-last)/1000);
    last=now;
    if(mode==="recoil"){
      const next=core.recoil(from,(now-since)/1000);
      if(!next){mode="";resetZipper();return;}
      place(next);
    }else{
      // A resting hand has no pace, so the tab settles into its notch.
      if(now-movedAt>50) pace*=Math.exp(-seconds/.05);
      const goal=core.shape(raw,pace),next=core.follow(zipProgress,goal,seconds,pace);
      place(Math.abs(goal-next)<.0008 ? goal : next);
      if(zipProgress===goal && Math.abs(pace)<.02){drawZipper(now);return;}
    }
    drawZipper(now);
    frame=requestAnimationFrame(run);
  }
  function wake(){
    if(frame) return;
    last=performance.now();
    frame=requestAnimationFrame(run);
  }
  function stop(){
    cancelAnimationFrame(frame);
    frame=0;mode="";pace=0;
  }
  // Returns how far the hand already is, so a tab caught on its way back does not jump.
  function begin(){
    stop();
    mode="hold";
    raw=core.reach(zipProgress);
    movedAt=performance.now();
    return raw;
  }
  function move(next){
    if(mode!=="hold") return;
    const now=performance.now(),seconds=Math.max(.004,(now-movedAt)/1000);
    pace+=((next-raw)/seconds-pace)*Math.min(1,seconds/.04);
    raw=next;movedAt=now;
    if(motion.matches){place(core.shape(raw,pace));redrawZipper();}
    else wake();
  }
  // The hand's own position decides, even if the tab was a few frames behind.
  function end(){
    if(mode==="hold") place(core.shape(raw,pace));
    stop();
    return zipProgress;
  }
  function recoil(){
    stop();
    if(motion.matches || Math.abs(zipProgress)<.004){resetZipper();return;}
    mode="recoil";from=zipProgress;since=performance.now();
    wake();
  }
  const decided=liked=>{lastTick=performance.now()+120;buzz(liked ? [14,46,26] : 22);};

  const toggle=el("haptics");
  function paintToggle(){
    toggle.disabled=!able;
    toggle.setAttribute("aria-pressed",String(able && state.haptics));
    el("haptics-setting").textContent=t(!able ? "hapticsNone" : state.haptics ? "hapticsOn" : "hapticsOff");
  }
  toggle.addEventListener("click",()=>{
    state.haptics=!state.haptics;
    if(!state.haptics && able) navigator.vibrate(0);
    persist();
    paintToggle();
    buzz(18);
  });
  return {begin,move,end,recoil,stop,feel,buzz,decided,paintToggle};
})();
updateLanguage();
