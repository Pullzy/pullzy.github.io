"use strict";
// Preview page only: the same way in as the product, but with a guest already filled in as a man seeing women, sample
// chats and one like waiting. Every answer can be changed or skipped and the demo follows it. "Her şeyi sıfırla" clears it here too.
(()=>{
  const sees=person=>Boolean(person) && audienceIncludes(state.me.audience,person.identity);
  function begin(photo){
    const now=Date.now();
    if(!hasCompleteProfile()){
      // The public demo asks every visitor for their age; the private preview does not.
      state.me={name:"Misafir",age:window.PullzyAskAge ? "" : 29,identity:"man",audience:["woman"],intent:"open",interests:signalKeys.slice(0,2),quick:true,drawn:true,
        bio:"",photos:[photo],matchPhoto:photo,details:{languages:["tr","en"]}};
      state.rememberProfile=true;
      seed(now);
    }else if(visit.fresh && state.me.quick) seed(now);
    // Earlier preview visits saved a guest who saw everyone; bring that saved guest in line.
    if(state.me.name==="Misafir" && state.me.identity==="private" && !state.me.quick){
      state.me.identity="man";
      state.me.audience=["woman"];
      Object.assign(state.me,{quick:true,drawn:true});
      for(const group of ["matches","incoming","revealedLikes","held","heldCities"]){
        for(const id of Object.keys(state[group] || {})) if(getProfile(id)?.identity!=="woman") delete state[group][id];
      }
      state.lastPass=null;
    }
    like(now);
    persist();
    renderHeartBadge();
  }
  // People the guest wants to see: one who wrote first and already turned their key, and two new matches.
  function seed(now){
    const order=["derya","emir","ada","atlas","maia","samir","rina","mateo"].filter(id=>sees(getProfile(id)) && !state.matches[id]).slice(0,3);
    const add=id=>Object.assign(state.matches[id]=newMatch(getProfile(id)),{seeded:true});
    const [first,...rest]=order;
    rest.forEach((id,index)=>{add(id).createdAt=now-3600000*(index+1);});
    if(!first) return;
    const match=add(first);
    line(first,match,now)("bot",["Selam, eşleştiğimize sevindim. Günün nasıl geçiyor?","Hey, nice to meet you. How’s your day going?"],24);
    match.spoken={bot:true};
    match.chatOpened=true;match.helloQueued=true;match.lastChatActivity=now-18*60000;match.unread=1;
    // The other side has already turned their key, so the shared table is one step away.
    const core=window.PullzyPlanCore,plans=window.PullzyPlan;
    match.dualPlan=core.create();
    core.turnKey(match.dualPlan,"bot",core.botPick(first+":1",{kinds:core.localKinds,areas:plans.areasIn(plans.city(first)),
      days:core.upcomingDays(now),parts:Object.keys(core.parts),venues:window.PullzyTables.list(plans.city(first)).map(venue=>venue.key)},{kinds:["coffee"],venues:["kadife"],parts:["afternoon"]}));
    match.messages.push({planEvent:{type:"turned",actor:"bot",name:getProfile(first).name,proposal:null},side:"plan",sentAt:now-18*60000});
    match.seededLines=match.messages.length;
    if(state.faceCheck) quiet(now);
  }
  const line=(id,target,now)=>(side,text,minutes)=>target.messages.push(side==="me" ? {text,side,sentAt:now-minutes*60000} :
    window.PullzyTalk.native(id,{reply:text,side,sentAt:now-minutes*60000}));
  // A chat that went quiet days ago; opening it brings up the offer to talk to the counsellor first. It has the guest's own
  // words in it, so it only appears once messages are open.
  function quiet(now){
    const person=demoPeople(state.city).findLast(person=>sees(person) && person.home==="TR" && !state.matches[person.id] && canShowProfile(person.id));
    if(!person || Object.values(state.matches).some(match=>match.createdAt<now-5*864e5)) return;
    const still=Object.assign(state.matches[person.id]=newMatch(person),{seeded:true}),day=1440,past=line(person.id,still,now);
    past("bot",["Selam, profilindeki yürüyüş kısmı hoşuma gitti.","Hey, I liked the part about walks on your profile."],5*day);
    past("me",state.locale==="tr" ? "Teşekkürler! Sen de yürümeyi sever misin?" : "Thanks! Do you like walking too?",5*day-20);
    past("bot",["Çok severim, özellikle akşamüstü.","I love it, especially in the late afternoon."],5*day-26);
    past("me",state.locale==="tr" ? "O zaman bu hafta bir akşamüstü yürüyelim mi?" : "Then shall we go for a walk one afternoon this week?",5*day-40);
    Object.assign(still,{spoken:{me:true,bot:true},chatOpened:true,helloQueued:true,createdAt:now-6*day*60000,lastChatActivity:now-(5*day-40)*60000,seededLines:still.messages.length});
  }
  window.PullzyFace.changed=()=>quiet(Date.now());
  function like(now){
    // Somebody among the first cards has already liked the guest, never the very first one, so a match soon turns up.
    if(!Object.keys(state.incoming).some(id=>isIncomingReady(id))){
      const near=demoPeople(state.city).filter(person=>sees(person) &&
        meetsDiscoverFilters(person,state.discoverFilters) && canShowProfile(person.id));
      const liker=near[Math.min(near.length-1,1+Math.floor(Math.random()*3))];
      if(liker) state.incoming[liker.id]={readyAt:now};
    }
  }
  // A new preference replaces only the untouched samples; a conversation the user has written in stays.
  window.PullzyQuick.changed=()=>{
    const now=Date.now();
    for(const [id,match] of Object.entries(state.matches)) if(match.seeded && !sees(getProfile(id)) && match.messages.length<=(match.seededLines || 1)) delete state.matches[id];
    for(const group of ["incoming","held","heldCities"]) for(const id of Object.keys(state[group])) if(!sees(getProfile(id))) delete state[group][id];
    if(!Object.keys(state.matches).some(id=>sees(getProfile(id)))) seed(now);
    like(now);
    renderHeartBadge();
  };
  const image=new Image();
  const draw=()=>{
    const canvas=document.createElement("canvas");
    canvas.width=600;canvas.height=800;
    const context=canvas.getContext("2d");
    context.fillStyle="#3b1025";context.fillRect(0,0,600,800);
    if(image.naturalWidth){
      const scale=Math.max(600/image.naturalWidth,800/image.naturalHeight);
      const w=image.naturalWidth*scale,h=image.naturalHeight*scale;
      context.drawImage(image,(600-w)/2,(800-h)/2,w,h);
    }
    begin(canvas.toDataURL("image/jpeg",.82));
  };
  const start=()=>{
    if(hasCompleteProfile()){begin("");return;}
    image.onload=image.onerror=draw;
    image.src="assets/velvet-zip.webp";
  };
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",start,{once:true});
  else start();
})();
