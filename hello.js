"use strict";

// A voice before the first message: up to 15 seconds of your own, kept on this device.
// Demo bots have no recording, so the device reads their introduction aloud and says so.
for(const [locale,copy] of Object.entries({
  tr:{heTitle:"Sesli tanıtım",heLead:"En çok 15 saniye. Adını ve seni güldüren bir şeyi söylemen yeter.",heStart:"Kaydı başlat",heStop:"Bitir",hePlay:"Dinle",hePause:"Durdur",heAgain:"Yeniden kaydet",heDelete:"Kaydı sil",
    heKept:"Kayıt yalnızca bu cihazda durur.",heNoMic:"Mikrofon açılamadı. Tarayıcı izinlerinden mikrofonu açıp yeniden deneyebilirsin.",heFull:"Kayıt saklanamadı. Cihazda yer açıp yeniden dene.",heSeconds:n=>n+" sn",heListen:"Sesli tanıtımı dinle",heDemo:"Demo sesi: yazıyı cihazın okuyor",heSilent:"Bu cihazda okuma sesi yok."},
  en:{heTitle:"Voice introduction",heLead:"Up to 15 seconds. Your name and something that makes you laugh is enough.",heStart:"Start recording",heStop:"Finish",hePlay:"Listen",hePause:"Stop",heAgain:"Record again",heDelete:"Delete recording",
    heKept:"The recording stays on this device only.",heNoMic:"The microphone couldn’t be opened. Allow it in the browser and try again.",heFull:"The recording couldn’t be saved. Free some space and try again.",heSeconds:n=>n+" s",heListen:"Hear the introduction",heDemo:"Demo voice: your device reads the text",heSilent:"This device has no reading voice."}
})) Object.assign(window.ZippySocial[locale],copy);

window.PullzyHello=(()=>{
  const longest=15,dialog=el("voice-hello"),dial=el("hello-dial"),main=el("hello-main"),note=el("hello-note"),listen=el("hello-listen"),said=el("hello-said");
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
  dialog.addEventListener("close",quiet);

  // Listening to someone else: the words are on the screen too, so nothing is only in the sound.
  const speech=window.speechSynthesis;
  let speaking=null;
  function hush(){speaking=null;speech?.cancel();if(!listen.hidden) listen.textContent=t("heListen");}
  function offer(person){
    hush();
    listen.hidden=said.hidden=!person || !speech;
    said.textContent=t("heDemo");
    if(listen.hidden) return;
    listen.onclick=()=>{
      if(speaking){hush();return;}
      const words=window.PullzyVoices.bio(person),line=new SpeechSynthesisUtterance(person.name+". "+words.text.replace(/\p{Extended_Pictographic}|\p{Regional_Indicator}|\uFE0F|\u200D/gu,""));
      line.lang=words.tongue;
      line.voice=speech.getVoices().find(voice=>voice.lang.toLowerCase().startsWith(words.tongue)) || null;
      const mine=speaking=line;
      line.onend=()=>{if(speaking===mine) hush();};
      line.onerror=()=>{if(speaking===mine){hush();said.textContent=t("heSilent");}};
      said.textContent=t("heDemo");
      listen.textContent=t("hePause");
      speech.speak(line);
      setTimeout(()=>{if(speaking===mine && !speech.speaking && !speech.pending){hush();said.textContent=t("heSilent");}},1200);
    };
  }
  el("profile-view").addEventListener("close",hush);
  return {offer,paint};
})();
updateLanguage();
