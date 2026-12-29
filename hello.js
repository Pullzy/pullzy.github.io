"use strict";

// A voice before the first message: up to 15 seconds of your own, kept on this device.
// Demo bots have no recording, so the device reads their introduction aloud and says so.
for(const [locale,copy] of Object.entries({
  tr:{heTitle:"Sesli tanıtım",heLead:"En çok 15 saniye. Adını ve seni güldüren bir şeyi söylemen yeter.",heStart:"Kaydı başlat",heStop:"Bitir",hePlay:"Dinle",hePause:"Durdur",heAgain:"Yeniden kaydet",heDelete:"Kaydı sil",
    heKept:"Kayıt yalnızca bu cihazda durur.",heNoMic:"Mikrofon açılamadı. Tarayıcı izinlerinden mikrofonu açıp yeniden deneyebilirsin.",heFull:"Kayıt saklanamadı. Cihazda yer açıp yeniden dene.",heSeconds:n=>n+" sn",heListen:"Sesini dinle",heListenOwn:"Kendi sesini dinle",heDemo:"Demo sesi: yazıyı cihazın okuyor",heSilent:"Bu cihazda okuma sesi yok."},
  en:{heTitle:"Voice introduction",heLead:"Up to 15 seconds. Your name and something that makes you laugh is enough.",heStart:"Start recording",heStop:"Finish",hePlay:"Listen",hePause:"Stop",heAgain:"Record again",heDelete:"Delete recording",
    heKept:"The recording stays on this device only.",heNoMic:"The microphone couldn’t be opened. Allow it in the browser and try again.",heFull:"The recording couldn’t be saved. Free some space and try again.",heSeconds:n=>n+" s",heListen:"Hear the voice",heListenOwn:"Hear your voice",heDemo:"Demo voice: your device reads the text",heSilent:"This device has no reading voice."}
})) Object.assign(window.ZippySocial[locale],copy);

window.PullzyHello=(()=>{
  const longest=15,dialog=el("voice-hello"),dial=el("hello-dial"),main=el("hello-main"),note=el("hello-note"),listen=el("hello-listen"),said=el("hello-said"),card=el("deck-voice"),core=window.PullzyRubyCore;
  let recorder=null,stream=null,run=0,frame=0,player=null,problem="";
  const paintTime=seconds=>{dial.style.setProperty("--done",seconds/longest);el("hello-time").textContent=t("heSeconds")(Math.floor(seconds));};
  function quiet(){run++;cancelAnimationFrame(frame);player?.pause();player=null;stream?.getTracks().forEach(track=>track.stop());stream=null;recorder=null;}
  function paint(){
    const live=Boolean(recorder),kept=state.voiceHello;
    dial.classList.toggle("is-live",live);
    main.textContent=t(live ? "heStop" : kept ? player ? "hePause" : "hePlay" : "heStart");
    for(const id of ["hello-again","hello-delete"]) el(id).hidden=live || !kept;
    note.textContent=problem ? t(problem) : t("heKept");
    note.classList.toggle("is-problem",Boolean(problem));
    if(!live && !player) paintTime(kept?.seconds || 0);
  }
  async function record(){
    quiet();problem="";
    const mine=++run;
    let opened;
    try{opened=await navigator.mediaDevices.getUserMedia({audio:true});}
    catch{if(mine===run){problem="heNoMic";paint();}return;}
    if(mine!==run || !dialog.open){opened.getTracks().forEach(track=>track.stop());return;}
    const parts=[],begun=performance.now(),mic=new MediaRecorder(opened,{audioBitsPerSecond:24000});
    stream=opened;recorder=mic;
    mic.ondataavailable=event=>parts.push(event.data);
    mic.onstop=()=>{
      const seconds=Math.min(longest,Math.max(1,Math.round((performance.now()-begun)/1000)));
      if(mine!==run) return;
      const reader=new FileReader();
      reader.onload=()=>{
        if(mine!==run) return;
        quiet();
        const before=state.voiceHello;
        state.voiceHello={data:reader.result,seconds};
        if(!persist() && state.rememberProfile){state.voiceHello=before;problem="heFull";}
        paint();
      };
      reader.readAsDataURL(new Blob(parts,{type:mic.mimeType}));
    };
    mic.start();paint();
    const tick=()=>{
      if(mine!==run || mic.state!=="recording") return;
      const seconds=(performance.now()-begun)/1000;
      paintTime(Math.min(longest,seconds));
      if(seconds>=longest) mic.stop(); else frame=requestAnimationFrame(tick);
    };
    tick();
  }
  function play(){
    if(player){quiet();paint();return;}
    player=new Audio(state.voiceHello.data);
    const mine=player,over=()=>{if(player===mine){player=null;paint();}};
    mine.ontimeupdate=()=>{if(player===mine) paintTime(Math.min(longest,mine.currentTime));};
    mine.onended=mine.onerror=over;
    mine.play().catch(over);
    paint();
  }
  main.addEventListener("click",()=>{if(recorder) recorder.stop();else if(state.voiceHello) play();else record();});
  el("hello-again").addEventListener("click",record);
  el("hello-delete").addEventListener("click",()=>{quiet();delete state.voiceHello;persist();paint();main.focus();});
  el("hello-open").addEventListener("click",()=>{problem="";paint();dialog.showModal();});
  dialog.addEventListener("close",()=>{quiet();window.PullzyRuby?.paint();});

  // Listening from a profile: the words are on the screen too, so nothing is only in the sound.
  const speech=window.speechSynthesis;
  let live=null;
  const label=(pill,playing)=>{
    pill.classList.toggle("is-live",playing);
    pill.querySelector("b").textContent=pill===card ? t("heSeconds")(pill.length) : t(playing ? "hePause" : pill.own ? "heListenOwn" : "heListen")+(playing ? "" : " · "+t("heSeconds")(pill.length));
    pill.setAttribute("aria-label",t(playing ? "hePause" : pill.own ? "heListenOwn" : "heListen")+" · "+(pill.own ? "" : t("heDemo")));
  };
  const fill=(pill,part)=>[...pill.querySelectorAll(".voice-wave i")].forEach((bar,index,all)=>bar.classList.toggle("is-past",index<part*all.length));
  function hush(){
    const old=live;live=null;
    if(!old) return;
    cancelAnimationFrame(old.frame);old.sound?.pause();if(old.line) speech.cancel();
    fill(old.pill,0);label(old.pill,false);
  }
  function dress(pill,key,length,own,start){
    if(live?.pill===pill) hush();
    pill.hidden=false;pill.length=length;pill.own=own;
    pill.querySelector(".voice-wave").replaceChildren(...core.wave(key,pill===card ? 11 : 24).map((height,index)=>{const bar=document.createElement("i");bar.style.setProperty("--h",height);bar.style.setProperty("--n",index%7);return bar;}));
    fill(pill,0);label(pill,false);
    pill.onclick=()=>{
      if(live?.pill===pill){hush();return;}
      hush();
      const mine=live={pill,began:performance.now()};
      start(mine);
      label(pill,true);
      const tick=()=>{if(live!==mine) return;fill(pill,mine.sound ? mine.sound.currentTime/length : (performance.now()-mine.began)/1000/length);mine.frame=requestAnimationFrame(tick);};
      tick();
    };
  }
  // A demo bot has no recording. The device reads the introduction and the label says so.
  function read(mine,person,problem){
    const words=window.PullzyVoices.bio(person),line=mine.line=new SpeechSynthesisUtterance(person.name+". "+words.text.replace(/\p{Extended_Pictographic}|\p{Regional_Indicator}|\uFE0F|\u200D/gu,""));
    line.lang=words.tongue;line.pitch={woman:1.12,man:.82}[person.identity] || 1;
    line.voice=speech.getVoices().find(voice=>voice.lang.toLowerCase().startsWith(words.tongue)) || null;
    line.onend=()=>{if(live===mine) hush();};
    line.onerror=()=>{if(live===mine){hush();problem();}};
    speech.cancel();speech.speak(line);
    setTimeout(()=>{if(live===mine && !speech.speaking && !speech.pending){hush();problem();}},1500);
  }
  const speaks=person=>Boolean(person && speech && core.speaks(person.castKey || person.id));
  const span=person=>core.seconds(person.name+". "+window.PullzyVoices.bio(person).text);
  function offer(person){
    if(live?.pill===listen) hush();
    listen.hidden=said.hidden=!speaks(person);
    if(listen.hidden) return;
    said.textContent=t("heDemo");
    dress(listen,person.id,span(person),false,mine=>{said.textContent=t("heDemo");read(mine,person,()=>{said.textContent=t("heSilent");});});
  }
  // On the card the voice is one touch away.
  let dealt="";
  function deal(person){
    const key=speaks(person) ? person.id+state.locale : "";
    if(key && key===dealt) return;
    dealt=key;
    if(live?.pill===card) hush();
    card.hidden=!key;
    if(key) dress(card,person.id,span(person),false,mine=>read(mine,person,()=>renderStatus("heSilent")));
  }
  // How your own profile sounds to others: your recording, played from this device.
  function offerOwn(){
    const kept=state.voiceHello;
    if(live?.pill===listen) hush();
    listen.hidden=said.hidden=!kept;
    if(!kept) return;
    said.textContent=t("heKept");
    dress(listen,"me",kept.seconds,true,mine=>{mine.sound=new Audio(kept.data);mine.sound.onended=mine.sound.onerror=()=>{if(live===mine) hush();};mine.sound.play().catch(()=>{if(live===mine) hush();});});
  }
  el("profile-view").addEventListener("close",hush);
  document.addEventListener("visibilitychange",()=>{if(document.hidden) hush();});
  return {offer,offerOwn,deal,hush,paint};
})();
updateLanguage();
