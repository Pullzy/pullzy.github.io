"use strict";

// The opening: a short studio film of the zipper that ends on the very picture your finger then moves.
// Filmed once and shown as it is, so every phone sees the same metal and the same velvet. Rules live in arrival-core.js.
// Without the pictures the drawn zipper of zipper.js stays.
for(const [locale,copy] of Object.entries({
  tr:{arWords:["İki taraf.","Tek bir hareket.","Gerçek bir *buluşma.*"],arSkip:"Geç"},
  en:{arWords:["Two sides.","One pull.","A real *date.*"],arSkip:"Skip"},
  de:{arWords:["Zwei Seiten.","Eine Bewegung.","Ein echtes *Date.*"],arSkip:"Überspringen"},
  fr:{arWords:["Deux côtés.","Un seul geste.","Un vrai *rendez-vous.*"],arSkip:"Passer"},
  es:{arWords:["Dos lados.","Un solo gesto.","Una cita *de verdad.*"],arSkip:"Saltar"},
  it:{arWords:["Due lati.","Un solo gesto.","Un vero *appuntamento.*"],arSkip:"Salta"},
  pt:{arWords:["Dois lados.","Um só gesto.","Um encontro *de verdade.*"],arSkip:"Saltar"}
})) if(window.ZippySocial[locale]) Object.assign(window.ZippySocial[locale],copy);

window.PullzyArrival=(()=>{
  const core=window.PullzyArrivalCore,{cut,mix,soft,part}=core,entry=el("entry"),film=el("arrival"),line=el("arrival-line"),cover=el("arrival-cover"),home="assets/opening/",stamp="?v=2";
  let set=null,frame=0,mode="waiting",began=0,progress=0,held=null,turn=0;
  const here=()=>activeScreen==="entry" && !document.hidden;
  const soon=(promise,limit)=>Promise.race([promise,new Promise((_,late)=>setTimeout(()=>late(new Error("late")),limit))]);
  const picture=async name=>{const made=new Image();made.alt="";made.decoding="async";made.src=home+name+".webp"+stamp;await made.decode();return made;};

  // ── The set: resting picture, a second light on it, the film, and the pictures of the pull ──
  function build(rest){
    const hold=document.createElement("div"),box=document.createElement("div"),canvas=document.createElement("canvas"),pen=canvas.getContext("2d");
    hold.id="arrival-stage";box.id="arrival-picture";hold.setAttribute("aria-hidden","true");hold.append(box);canvas.width=720;canvas.height=1280;canvas.id="arrival-canvas";rest.className="arrival-rest";
    box.append(rest,canvas);el("arrival-stage")?.remove();entry.prepend(hold);
    const shots=[],sized=new ResizeObserver(()=>fit());let place=null,wanted=-1,drawn="",closed=false;
    function fit(){
      if(!entry.clientWidth || !entry.clientHeight) return;
      place=core.place(entry.clientWidth,entry.clientHeight);
      Object.assign(box.style,{left:place.left+"px",top:place.top+"px",width:place.width+"px",height:place.height+"px"});box.classList.toggle("is-wide",place.wide);
    }
    sized.observe(entry);fit();
    const near=index=>{for(let by=0;by<=core.frames;by++) for(const at of [index-by,index+by]) if(shots[at]) return at;return -1;};
    function pull(value){
      wanted=value;canvas.classList.toggle("is-on",value>.002);box.classList.toggle("is-pulled",value>.002);box.style.scale=motion.matches ? "" : (1+.045*soft(value)).toFixed(4);
      if(value<=.002 && drawn) return;
      const {first,next,share}=core.between(value),a=near(first),b=near(next);if(a<0) return;
      const now=[a,b,share.toFixed(2)].join();if(now===drawn) return;drawn=now;
      pen.globalAlpha=1;pen.drawImage(shots[a],0,0,720,1280);
      // Between two pictures both show, which reads as the blur of the movement.
      if(b!==a && share>.02){pen.globalAlpha=share;pen.drawImage(shots[b],0,0,720,1280);}
    }
    async function collect(){
      const line=[...core.order];
      await Promise.all([0,1,2,3].map(async()=>{
        while(line.length && !closed){const index=line.shift();try{shots[index]=await picture("p"+String(index).padStart(2,"0"));if(wanted>.002){drawn="";pull(wanted);}}catch{}}
      }));
      if(closed) return;
      const glint=await picture("isik").catch(()=>null);
      if(glint && !closed){glint.className="arrival-glint";rest.after(glint);}
    }
    // Straight from the address where the server can hand out parts of a file, otherwise as a whole.
    async function footage(){
      const video=document.createElement("video");Object.assign(video,{muted:true,playsInline:true,preload:"auto",disablePictureInPicture:true});for(const name of ["muted","playsinline"]) video.setAttribute(name,"");
      const type=video.canPlayType('video/mp4; codecs="avc1.640028"') ? "mp4" : video.canPlayType('video/webm; codecs="vp9"') ? "webm" : null;
      if(!type) throw new Error("no film format");
      const ready=address=>new Promise((good,bad)=>{video.oncanplaythrough=good;video.onerror=()=>bad(new Error("film"));video.src=address;video.load();});
      box.append(video);set.video=video;
      try{await ready(home+"film."+type+stamp);}
      catch{const file=await fetch(home+"film."+type+stamp);if(!file.ok) throw new Error("film");set.address=URL.createObjectURL(await file.blob());await ready(set.address);}
      return video;
    }
    return {box,pull,collect,footage,video:null,address:null,get place(){return place;},
      drop(){closed=true;sized.disconnect();if(this.video){this.video.pause();this.video.removeAttribute("src");this.video.load();}if(this.address) URL.revokeObjectURL(this.address);hold.remove();}};
  }

  function words(time){
    if(film.hidden) return;
    const now=core.word(time);if(mode==="live" && !now && held===null) film.hidden=true;
    line.style.opacity=now ? now.shown : 0;
    if(!now) return;
    const text=t("arWords")[now.index],plain=text.replaceAll("*","");
    // The part between stars is set in italics.
    if(line.textContent!==plain) line.replaceChildren(...text.split("*").map((part,index)=>{if(index%2===0) return part;const em=document.createElement("em");em.textContent=part;return em;}));
    line.dataset.line=now.index;line.style.top=now.at*100+"%";line.style.letterSpacing=mix(.02,0,soft(now.drift))+"em";line.style.filter=now.shown<1 ? "blur("+((1-now.shown)*7).toFixed(1)+"px)" : "";
  }
  function show(time){
    cover.style.opacity=mode==="film" ? core.dark(time,!set?.video) : 0;words(time);
    entry.style.setProperty("--shade",core.shade(time).toFixed(3));
    entry.style.setProperty("--arrived",soft(part(time,cut.logo-.1,cut.end)).toFixed(3));
  }
  const clock=()=>(performance.now()-began)/1000;
  let seenTime=-1,seenAt=0;
  function tick(now){
    frame=0;
    if(!set || held!==null || !here()) return;
    let time=clock();
    if(mode==="film" && !set.video){if(time>=cut.live) settle(cut.live);}
    else if(mode==="film"){
      time=set.video.currentTime;
      if(time!==seenTime){seenTime=time;seenAt=now;}
      // Footage that gets stuck is not waited for: the lines go on without it.
      if(set.video.ended || time>=cut.live-.04){settle(cut.live);time=clock();}
      else if(now-seenAt>2500){unreel();began=now-time*1000;}
    }
    show(time);
    if(mode==="film" || time<cut.end+.2) frame=requestAnimationFrame(tick);
  }
  const run=()=>{if(!frame && set && held===null && here()) frame=requestAnimationFrame(tick);};
  // From here on the zipper is yours; the last line fades above it on its own.
  function settle(from){
    mode="live";began=performance.now()-from*1000;film.classList.add("is-over");entry.classList.remove("is-arriving","is-filming");entry.classList.add("is-arrived");
    set.box.classList.add("is-still");const {video}=set;if(video) setTimeout(()=>{if(set?.video===video){video.pause();video.remove();}},600);
    window.ZippyBrandIntro?.start();set.collect();
  }
  function skip(){
    if(mode!=="film") return;
    const dark=cover.animate ? cover.animate([{opacity:Number(cover.style.opacity) || 0},{opacity:1}],{duration:200,fill:"forwards"}) : null;
    const land=()=>{if(!set) return;settle(cut.end+.02);show(clock());dark?.cancel();cover.animate?.([{opacity:1},{opacity:0}],{duration:520,easing:"ease-out"});run();};
    mode="skipping";if(dark) dark.onfinish=land;else land();
  }
  function unreel(){const video=set?.video;if(video){set.video=null;video.pause();video.remove();}}
  // The drawn zipper takes over.
  function giveUp(){
    cancelAnimationFrame(frame);frame=0;mode="off";film.hidden=true;entry.classList.remove("is-arriving","is-arrived","is-filming");for(const name of ["--arrived","--shade"]) entry.style.removeProperty(name);
    if(set){const old=set;set=null;old.drop();}
    if(activeScreen==="entry"){paintEntry(progress);window.ZippyBrandIntro?.start();}
  }
  async function start(){
    if(!["waiting","gone"].includes(mode)) return;
    const mine=++turn,gone=()=>mine!==turn;
    mode="loading";entry.classList.add("is-arriving");
    let rest;
    try{rest=await soon(picture("son"),9000);}catch(problem){if(!gone()){console.warn("Arrival",problem);giveUp();}return;}
    if(gone()) return;
    if(activeScreen!=="entry"){mode="waiting";return;}
    set=build(rest);progress=entryProgress;held=null;
    try{
      if(motion.matches) throw null;
      const [video]=await soon(Promise.all([set.footage(),...["","italic "].map(style=>document.fonts?.load(style+"500 40px 'Playfair Display'","aş").catch(()=>{}))]),7000);
      if(gone()) return;
      await soon(video.play(),2500);
      if(gone()) return;
    }catch{
      if(gone()) return;
      unreel();
      // Less motion wanted: the picture itself appears.
      if(motion.matches){settle(cut.end+.02);show(clock());cover.animate?.([{opacity:1},{opacity:0}],{duration:motion.matches ? 1 : 900,easing:"ease-out"});run();return;}
      // No film (saving power, a slow line): the three lines are still told, on the dark and then on the picture.
      began=performance.now();
    }
    mode="film";seenTime=-1;seenAt=performance.now();entry.classList.add("is-filming");
    el("arrival-skip").textContent=t("arSkip");film.classList.remove("is-over");film.hidden=false;
    show(set.video ? set.video.currentTime : clock());run();
  }
  function stop(){
    turn++;cancelAnimationFrame(frame);frame=0;film.hidden=true;held=null;
    if(mode!=="off") mode="gone";
    entry.classList.remove("is-arrived","is-filming");
    if(set){const old=set;set=null;old.drop();}
  }
  film.addEventListener("click",skip);
  document.addEventListener("keydown",event=>{if(event.key==="Escape" && mode==="film") skip();});
  // Leaving the page pauses the film.
  document.addEventListener("visibilitychange",()=>{
    if(mode!=="film" || !set?.video) {run();return;}
    if(document.hidden) set.video.pause();else{seenAt=performance.now();set.video.play().catch(()=>{const time=set?.video?.currentTime || 0;unreel();began=performance.now()-time*1000;run();});run();}
  });
  // The pull ends at entryThreshold, where the clasp has gone all its way.
  const share=value=>core.clamp(value/entryThreshold);
  if(activeScreen==="entry") queueMicrotask(()=>window.PullzyArrival.start());
  return {
    get on(){return Boolean(set);},get mode(){return mode;},start,stop,skip,
    // Called by atelier.js for every step of the pull; false means that the drawn zipper has to do it.
    paint(value){
      if(!set) return false;
      if(mode==="film" && value>0){settle(cut.end+.02);show(clock());}
      progress=value;set.pull(share(value));return true;
    },
    // Pixels a finger travels for the whole of `progress`, so the clasp stays under it.
    get reach(){return set?.place ? core.reach(set.place)/entryThreshold : 0;},
    get handle(){return set?.place ? core.heart(share(progress),set.place) : null;},
    // Freezes one moment, for checks.
    async seek(time,value=0){
      held=time;progress=value;cancelAnimationFrame(frame);frame=0;
      const live=time>=cut.live,{video}=set;mode=live ? "live" : "film";film.hidden=false;film.classList.toggle("is-over",live);entry.classList.toggle("is-arrived",live);entry.classList.toggle("is-arriving",!live);set.box.classList.toggle("is-still",live);
      if(!live && video){video.pause();await new Promise(done=>{video.onseeked=done;video.currentTime=time;});}
      set.pull(share(value));show(time);
    }
  };
})();
