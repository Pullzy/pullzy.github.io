"use strict";

// Chat on screen: hands messages to talk-core, spaces the answers, and dresses the log.
for(const [locale,copy] of Object.entries({
  tr:{gifOpen:"GIF seç",chatQuick:"Hızlı yanıtlar",chatYou:"Sen",chatReacted:name=>name+" bu mesajı beğendi",chatToday:"Bugün",chatYesterday:"Dün"},
  en:{gifOpen:"Choose a GIF",chatQuick:"Quick replies",chatYou:"You",chatReacted:name=>name+" liked this message",chatToday:"Today",chatYesterday:"Yesterday"}
})) Object.assign(window.ZippySocial[locale],copy);

window.PullzyTalk=(()=>{
  const core=window.PullzyTalkCore,flirt=window.PullzyFlirtCore,voices=window.PullzyVoicesCore,places=window.PullzyVoices;
  let drawn={id:null,count:0};
  const persona=person=>({name:person.name,age:person.age,city:person.city,nature:person.nature,photos:person.photos,snaps:person.snaps,interests:profileInterests(person),
    work:person.work,turkish:voices.speaks(places.place(person),"tr"),fluent:/^(GB|US|NG|IN)$/.test(person.home)});
  // Write in a language they know and they follow you there, and stay in it.
  function follow(id,text){
    const match=state.matches[id],person=getProfile(id),used=core.english(text) ? "en" : voices.detect(text);
    if(!match || !used) return;
    match.mine=used;
    if(/^(tr|en)$/.test(used) && used!==state.locale && state.me && !state.me.writes?.includes(used)) state.me.writes=[...(state.me.writes || []),used];
    if(voices.speaks(places.place(person),used)) match.speaks=used;
  }
  // Quick answers are written in the language you are using in this chat.
  function offerIndex(match,person){
    const mine=match.mine || (places.tongue(person)==="tr" && places.knows().includes("tr") ? "tr" : null);
    return mine==="tr" ? 0 : mine==="en" ? 1 : langIndex();
  }
  function voice(person,line,{turn=0,laugh}={}){
    const tongue=places.tongue(person),nature=person.nature;
    const said=voices.human(voices.say(line,tongue,{me:person.identity,you:state.me?.identity}),tongue,
      {seed:seedOf(person.id),turn,age:person.age,country:places.accent(person,tongue),laugh:laugh ?? (/playful|witty/.test(nature) ? .15 : .07)});
    return {reply:[said.text,said.text],gloss:line,tongue,after:said.after};
  }
  // Lines written by the app for "the other person" pass through here, so nobody switches language halfway.
  function native(id,entry){
    if(!entry?.reply || entry.tongue) return entry;
    const person=getProfile(id);
    if(!person) return entry;
    const {after,...said}=voice(person,entry.reply,{laugh:0});
    return {...entry,...said};
  }
  function queue(match,person,answer,wait,text){
    const low=/uzgun|kotuyum|agl(iyor|adim)|yalniz|sad\b|lonely|cry/.test(core.plain(text)),loud=voices.laughed(text) || /^giphy-(laugh|no-way)/.test(answer.heardMedia || "");
    const items=[];
    answer.messages.forEach((line,index)=>{
      const {after,...said}=voice(person,line,{turn:(answer.memory?.turn || 0)+index,laugh:low ? 0 : loud && !index ? .85 : undefined});
      items.push({side:"bot",...said});
      if(after) items.push({side:"bot",reply:[after,after],gloss:line,tongue:said.tongue,slip:true});
    });
    if(answer.gif) items.splice(1,0,{side:"bot",media:{kind:"gif",key:"giphy-"+answer.gif}});
    if(answer.photo) items.push(photoEntry(person,answer.photo));
    // First they have to see it, then they type. While they are away nothing moves.
    let due=Date.now()+wait;
    if(answer.react) enqueueBotReply(match,{due:Math.round(due),talk:true,react:true});
    const hand=seedOf(person.id)%100/100;
    items.forEach((entry,index)=>{
      const typingFrom=Math.round(due+(index && !entry.slip ? 700+(seedOf(person.id)+index*613)%1800 : 0));
      // Taking a photo takes a moment; the header says so.
      due=typingFrom+(entry.photo ? 4200+entry.photo.src.length*220 : entry.media ? 1600 : entry.slip ? 1300 : core.typing(entry.reply[0],hand));
      enqueueBotReply(match,{due:Math.round(due),typingFrom,talk:true,entry});
    });
    match.talkBefore=match.talk || {};
    match.talkSize=match.replies.filter(reply=>reply.talk && reply.entry?.nudge).length+items.length+(answer.react ? 1 : 0)+(answer.plan ? 1 : 0);
    match.talk=answer.memory;
    match.quick=answer.chips;
    return due;
  }
  function photoEntry(person,{src,shot,veil,caption}){
    const {after,...said}=voice(person,caption);
    return {side:"bot",photo:{src,shot,veil},...said};
  }
  // If you go quiet they write once more, sometimes with a photo.
  function waitFor(id,match,person,after){
    match.replies=match.replies.filter(reply=>!reply.ifQuiet);
    const seed=seedOf(id),{message,photo,memory}=flirt.idle({person,memory:match.talk || {},seed});
    const {after:slip,...said}=voice(person,message),entry=photo ? {...photoEntry(person,photo),...said} : {side:"bot",...said};
    enqueueBotReply(match,{due:Math.round(after)+150000+seed%110000,ifQuiet:Date.now()+1,memory,entry});
  }
  function answer(id,match,entry){
    const person=getProfile(id);
    if(!person) return;
    // You wrote before their opening was finished: the rest of it would only talk past you.
    const opening=(match.replies || []).some(reply=>reply.opening);
    if(opening){
      match.replies=match.replies.filter(reply=>!reply.opening);
      match.talk={...match.talk,asked:null,chips:[]};
    }
    // Writing again before they answer: they reply to the newest message, once.
    const waiting=(match.replies || []).filter(reply=>reply.talk);
    if(waiting.length){
      match.replies=match.replies.filter(reply=>!reply.talk);
      match.talk=waiting.length===match.talkSize ? match.talkBefore : {...match.talk,asked:null,chips:[]};
    }
    match.quick=[];
    // A buzz or a balloon is said with a word or two; now and then a buzz comes straight back.
    const effect=entry.nudge ? "nudge" : entry.balloon ? "balloon" : "",media=effect ? {kind:effect} : entry.media;
    if(entry.invite){
      const hour=new Date(entry.invite.when).getHours(),accepted=entry.invite.when>Date.now() && hour>=9 && hour<22;
      const line=accepted ? [entry.invite.place+" güzel bir seçim. O saatte görüşmek bana uyar.",entry.invite.place+" sounds good. That time works for me."] :
        ["O saat bana uymuyor. 09.00–22.00 arasında başka bir saat önerir misin?","That time doesn’t work for me. Could you suggest another time between 9 am and 10 pm?"];
      const {after,...said}=voice(person,line,{laugh:0});
      enqueueBotReply(match,{due:Date.now()+1650,entry:{side:"bot",inviteReply:entry.invite.id,accepted,...said}});
      return;
    }
    // Everyday words in German, French, Spanish, Italian and Portuguese are understood as well.
    const text=entry.text || entry.profileComment?.text || "";
    follow(id,text);
    // Whatever you wrote while they were away is read together.
    const unread=waiting.length && !media && !entry.photo ? match.unheard || [] : [],all=[...unread,text].filter(Boolean).slice(-3);
    match.unheard=all;
    const heard=all.flatMap(said=>[said,voices.understand(said)]).filter(Boolean).join(" ");
    const who=persona(person),memory={...match.talk,met:match.messages.some(message=>message.side==="bot" && message.reply)};
    // An invitation is answered as one: which day, what time, and then the shared plan.
    const invited=!media && !entry.photo && window.PullzyInviteCore.reply({text:heard,memory,nature:person.nature,areas:window.PullzyPlan.areas(id),seed:seedOf(id)});
    const reply=invited || flirt.reply({text:heard,media,photo:entry.photo,person:who,memory,seed:seedOf(id)});
    if(reply.spoke) match.speaks=reply.spoke;
    const intent=core.intents.find(([,pattern])=>pattern.test(core.plain(heard)))?.[0] || "",turn=reply.memory?.turn || 1,now=Date.now();
    // Nobody disappears for minutes after bad news, a question about being a bot, or a boundary.
    const calm=/^(bot|down|stop|rude|meet|night|bye|photo|speak)$/.test(intent) || /^(mood|ill|breakup)$/.test(reply.memory?.thread || "") || Boolean(reply.photo || effect);
    let wait=(match.awayUntil || 0)-now;
    if(calm || wait<=0){
      const pace=window.PullzyTalkCore.pace({seed:seedOf(id),turn,last:match.lastAway || 0,calm});
      wait=pace.read;
      if(pace.kind==="away") match.lastAway=turn;
      match.awayUntil=pace.kind==="here" ? 0 : now+wait;
    }
    if(effect==="balloon" && state.chatEffects && !motion.matches) wait=Math.max(wait,3000);
    if(effect==="nudge" && (turn+seedOf(id))%4===0) enqueueBotReply(match,{due:Math.round(now+wait),talk:true,entry:{side:"bot",nudge:true}});
    const due=queue(match,person,{...reply,heardMedia:entry.media?.key},wait,text);
    if(reply.plan) enqueueBotReply(match,{due:Math.round(due)+900,talk:true,entry:window.PullzyPlan.offered(id,reply.plan)});
    const goodbye=/^(night|bye|stop|rude)$/.test(intent);
    if(!goodbye) waitFor(id,match,{...person,...who},due);
    else match.replies=match.replies.filter(reply=>!reply.ifQuiet);
  }
  const seedOf=id=>[...id].reduce((sum,letter)=>(sum*31+letter.charCodeAt(0))%9973,7);
  // Every chat starts its own way: a greeting, a word about your profile or photo, only a buzz or a balloon, a mix, or silence.
  function hello(id,match,kind){
    const person=getProfile(id);
    if(!person) return;
    const who=persona(person),seed=seedOf(id),mine=profilePhotos(state.me);
    const begin=voices.start({person:who,seed,kind,shared:sharedInterests(person),looked:match.secondLook,country:places.accent(person),
      me:{name:/^(misafir|guest)$/i.test(state.me?.name || "") ? "" : state.me?.name,interests:state.me?.interests,bio:state.me?.bio,photo:state.me?.drawn ? "" : mine[0]}});
    match.firstMove=begin.kind;
    // They keep to the language they start in; only you can change it.
    match.speaks ||= places.tongue(person);
    // A heart left on one of their scenes comes first, whatever way they usually start.
    const scene=!kind && window.PullzyScene.liked(person);
    if(scene){
      match.messages.unshift({side:"me",scene:{src:scene.src,title:scene.title},sentAt:Date.now()});
      const words=window.PullzyScene.open(scene,seed);
      match.firstMove="scene";match.talk=words.memory;match.quick=words.chips;
      let due=Date.now()+1200+seed%2600;
      words.lines.forEach((line,index)=>{
        const typingFrom=Math.round(due),{after,...said}=voice(person,line,{turn:index,laugh:0});
        due+=core.typing(said.reply[0],seed%100/100);
        enqueueBotReply(match,{due:Math.round(due),typingFrom,opening:true,entry:{side:"bot",...said}});
        due+=900;
      });
      waitFor(id,match,{...person,...who},due);
      return;
    }
    match.talk={turn:0,used:begin.items.flatMap(item=>item.line ? [item.line[0]] : []),asked:begin.asked,thread:begin.asked,depth:0,chips:[]};
    // Ideas for a first message, unless they already asked or said something about you.
    match.quick=["profile","photo","snap"].includes(begin.kind) ? [] : voices.firstWords(who);
    match.openers=voices.firstWords(who);
    let due=Date.now()+900+seed%2600;
    begin.items.forEach((item,index)=>{
      const {after,...said}=voice(person,item.line || item.photoNote || ["",""],{turn:index});
      let entry;
      if(item.nudge) entry={side:"bot",nudge:true};
      else if(item.balloon) entry={side:"bot",balloon:true};
      else if(item.gif) entry={side:"bot",media:{kind:"gif",key:"giphy-"+item.gif}};
      else if(item.photoNote) entry={side:"bot",...said,profileComment:{photo:"me",text:said.reply[0]}};
      else if(item.snap){
        const shot=flirt.choose(who,match.talk,"selfie",Date.now(),(seed%89)/89);
        entry=shot ? {...photoEntry(person,shot),...voice(person,item.snap)} : {side:"bot",...voice(person,item.snap)};
        if(shot) match.talk.sent=[shot.src];
      }else entry={side:"bot",...said};
      const typingFrom=Math.round(due);
      due+=entry.nudge || entry.media ? 700 : entry.balloon ? 1100 : entry.photo ? 5200 : core.typing(entry.reply[0],seed%100/100);
      enqueueBotReply(match,{due:Math.round(due),typingFrom,opening:true,entry});
      if(entry.balloon) due+=3200;
    });
    const {after,...later}=voice(person,begin.later.line || core.nudges[seed%core.nudges.length]);
    enqueueBotReply(match,{due:Math.round(due)+begin.later.after,ifQuiet:true,entry:{side:"bot",...later}});
  }
  // After a match some people write before you open the chat; those who wait for you stay quiet.
  function greetLater(id){
    const seed=seedOf(id);
    setTimeout(()=>{
      const match=state.matches[id];
      if(!match || match.helloQueued || match.messages.length || !canChatWith(id)) return;
      match.helloQueued=true;hello(id,match);scheduleBotReplies(match);persist();
    },25000+seed%45000);
  }
  // The meaning under each message, once you have asked for it in this chat.
  function gloss(bubble,message){
    if(!message.gloss || message.slip || message.tongue===state.locale || !state.matches[sessionMatch]?.glossed) return;
    const small=document.createElement("small");
    small.className="chat-gloss";small.lang=state.locale;small.textContent=message.gloss[langIndex()];
    (bubble.querySelector("figcaption") || bubble).append(small);
  }
  function tongueBar(match,person){
    const foreign=match.messages.findLast(message=>message.side==="bot" && message.tongue && message.tongue!==state.locale);
    let bar=el("chat-tongue");
    if(!bar){
      bar=document.createElement("button");
      bar.type="button";bar.id="chat-tongue";
      bar.append(document.createElement("span"),document.createElement("b"));
      bar.addEventListener("click",()=>{const open=state.matches[sessionMatch];open.glossed=!open.glossed;persist();renderChat();el("chat-tongue").focus({preventScroll:true});});
      el("chat-log").before(bar);extra.observe(bar);
    }
    // You are writing in it yourself, so there is nothing to translate.
    bar.hidden=!foreign || match.mine===foreign.tongue;
    if(bar.hidden) return;
    bar.firstChild.textContent=t("sayWrites")(person.name,displayLanguage(foreign.tongue));
    bar.lastChild.textContent=t(match.glossed ? "sayHide" : "sayShow");
    bar.setAttribute("aria-pressed",String(Boolean(match.glossed)));
  }
  // The first heart on one of their photos gets a word back.
  function loved(id,message){
    const match=state.matches[id],person=getProfile(id);
    if(!person || match.lovedPhoto) return;
    match.lovedPhoto=true;
    const line=message.photo.veil ? ["Fermuarı kapandı ama kalbin kaldı.","It zipped shut but your heart stayed."] : ["Kalbini gördüm. Bir tanesini sana saklıyorum.","I saw your heart. I’m saving one for you."];
    enqueueBotReply(match,{due:Date.now()+1900,entry:{side:"bot",reply:line}});
    scheduleBotReplies(match);
  }
  function dayName(stamp){
    const day=new Date(stamp).setHours(0,0,0,0),today=new Date().setHours(0,0,0,0),gap=Math.round((today-day)/864e5);
    return gap===0 ? t("chatToday") : gap===1 ? t("chatYesterday") : new Intl.DateTimeFormat(state.locale,{day:"numeric",month:"long"}).format(stamp);
  }
  // Groups messages from one person, marks days, shows one time per group and offers quick replies.
  function dress(log,match,person,pending){
    const bubbles=[...log.querySelectorAll(".chat-bubble")],same=(one,two)=>two?.classList.contains("chat-bubble") && one.dataset.side===two.dataset.side && Math.abs((two.dataset.at || 0)-(one.dataset.at || 0))<3e5;
    let day=null;
    for(const bubble of bubbles){
      const today=bubble.dataset.at && new Date(+bubble.dataset.at).toDateString();
      if(today && today!==day){
        day=today;
        const mark=document.createElement("p");
        mark.className="chat-day";mark.textContent=dayName(+bubble.dataset.at);
        bubble.before(mark);
      }
    }
    for(const bubble of bubbles){
      const last=!same(bubble,bubble.nextElementSibling);
      bubble.classList.toggle("is-joined",same(bubble,bubble.previousElementSibling));
      bubble.classList.toggle("is-last",last);
      const time=bubble.querySelector(".bubble-time");
      if(time && last) time.hidden=false;
      if(last && bubble.dataset.side==="bot"){
        const face=new Image();
        face.className="chat-face";face.alt="";face.src=image(person.portrait || person.id);
        bubble.append(face);
      }
    }
    const mood=el("chat-mood");
    mood.hidden=!person.nature;
    mood.textContent=person.nature ? t("chatMood")(flirt.moods[flirt.moodOf(person,seedOf(sessionMatch),Date.now())].name[langIndex() ? 1 : 0]) : "";
    match.messages.forEach((message,index)=>{
      if(!message.react) return;
      const badge=document.createElement("i");
      badge.className="chat-react";badge.setAttribute("role","img");badge.setAttribute("aria-label",t("chatReacted")(person.name));
      badge.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19.6C7.4 16.2 4 13.3 4 9.6 4 7 5.9 5.2 8.2 5.2c1.6 0 3 .9 3.8 2.3.8-1.4 2.2-2.3 3.8-2.3C18.1 5.2 20 7 20 9.6c0 3.7-3.4 6.6-8 10Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
      bubbles[index-match.messages.slice(0,index).filter(entry=>entry.planEvent).length]?.append(badge);
    });
    // Only what just arrived moves; the rest stays still.
    const count=match.messages.length,fresh=drawn.id===sessionMatch ? count-drawn.count : 0;
    if(fresh>0) bubbles.slice(-fresh).forEach(bubble=>bubble.classList.add("is-new"));
    drawn={id:sessionMatch,count};
    // GIFs load after the log is measured; keep the newest message in view.
    log.querySelectorAll("img.is-gif").forEach(node=>node.addEventListener("load",()=>{log.scrollTop=log.scrollHeight;},{once:true}));
    tongueBar(match,person);
    window.PullzyCounsel.check(sessionMatch);
    const silent=!match.messages.length;
    if(silent && match.firstMove==="wait"){
      const empty=log.querySelector(".chat-empty"),hint=document.createElement("small");
      empty.textContent=t("chatWaits")(person.name);hint.textContent=t("chatWaitsHint");empty.append(hint);
    }
    const offers=silent ? match.openers || match.quick || [] : !pending && match.messages.at(-1)?.side==="bot" ? match.quick || [] : [];
    el("chat-quick").hidden=!offers.length;
    el("chat-quick").replaceChildren(...offers.map(offer=>{
      const button=document.createElement("button");
      button.type="button";button.textContent=offer[offerIndex(match,person)];
      button.addEventListener("click",()=>{sendChatMessage(sessionMatch,{text:button.textContent,...takeChatReply()});el("message").focus({preventScroll:true});});
      return button;
    }));
  }
  el("chat-gif").addEventListener("click",openGifPicker);
  // Quick replies and the language line take their room from the talk, so the message box stays in view.
  const extra=new ResizeObserver(()=>{
    const log=el("chat-log"),low=log.scrollHeight-log.scrollTop-log.clientHeight<90;
    const high=["chat-quick","chat-tongue"].reduce((sum,id)=>sum+(el(id)?.offsetHeight || 0),0);
    el("chat").style.setProperty("--chat-extra",high+"px");
    if(low) log.scrollTop=log.scrollHeight;
  });
  extra.observe(el("chat-quick"));
  return {answer,hello,greetLater,native,gloss,dress,loved};
})();
updateLanguage();
