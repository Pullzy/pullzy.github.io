"use strict";

// Understands an invitation in a chat, free of DOM: what, which day, what time, which area. Asks for what is missing, then hands over to the shared plan.
// Every line is [Turkish, English]; {} is a time or an area.
globalThis.PullzyInviteCore=(()=>{
  const plain=text=>globalThis.PullzyTalkCore.plain(text);
  const lines={
    yes:[["Olur, isterim.","I’d like that."],["Evet, sormanı bekliyordum.","Yes, I was hoping you’d ask."],["Güzel fikir, varım.","Lovely idea, I’m in."]],
    shy:[["Olur, ama önce biraz daha yazışalım.","I’d like to, but let’s write a bit more first."]],
    askDay:[["Hangi gün sana uyar?","Which day works for you?"],["Bu hafta hangi gün rahatsın?","Which day are you free this week?"]],
    askTime:[["O gün bana uyar. Saat kaç gibi?","That day works for me. Around what time?"],["O gün boşum. Kaçta buluşalım?","I’m free that day. What time shall we meet?"]],
    time:[["Saat {} bana da uyar.","{} works for me."]],
    area:[["{} bana da uyar.","{} is fine with me."]],
    early:[["O saat bana erken. 10.00’dan sonra olur mu?","That’s early for me. Could it be after 10?"]],
    late:[["O saat bana geç kalıyor. 21.30’dan önce buluşalım mı?","That’s late for me. Shall we meet before 9:30 pm?"]],
    today:[["Bugün yetişemem. Yarın ya da hafta sonu olur mu?","I can’t make it today. How about tomorrow or the weekend?"]],
    later:[["Haftaya da olur. Gün yaklaşınca saati birlikte seçeriz.","Next week is fine too. We’ll pick the time together when it’s closer."]],
    settle:[["O zaman yeri birlikte seçelim. İkimizin de istediği açılsın.","Then let’s choose the place together. Only what we both want will open."]],
    free:[["Henüz bir planım yok. Aklında bir şey mi var?","No plans yet. Do you have something in mind?"],["Bir kısmı boş. Bir şey mi teklif edeceksin?","Part of it is free. Are you about to suggest something?"]]
  };
  const chips={
    day:[["Cumartesi","Saturday"],["Pazar","Sunday"],["Hafta içi akşam","A weekday evening"]],
    time:[["15.00","15:00"],["17.00","17:00"],["19.30","19:30"]],
    free:[["Kahve içelim mi?","Shall we get coffee?"],["Sahilde yürüyelim mi?","Shall we walk by the water?"],["Sadece merak ettim","Just curious"]]
  };
  const kinds=[["coffee",/kahve|cafe|kafe|coffee|tatli\b|cay ic/],["dinner",/yemek|yemeg|kahvalti|brunch|dinner|lunch|breakfast|eat\b/],["walk",/yuruy|sahil|gezelim|walk|stroll/],["culture",/sergi|sinema|film|muze|tiyatro|exhibition|movie|museum|cinema/],["music",/konser|canli muzik|concert|gig|live music/]];
  const names=[/\bpazar\b(?!tesi)|\bsunday\b/,/\bpazartesi|\bmonday/,/\bsali\b|\bsaliya|\bsali gunu|\btuesday/,/\bcarsamba|\bwednesday/,/\bpersembe|\bthursday/,/\bcuma\b|\bcumaya|\bcuma gunu|\bfriday/,/\bcumartesi|\bsaturday/];
  const parts={noon:/oglen|ogle\b|\bnoon|lunch/,afternoon:/ogleden sonra|aksamustu|ikindi|afternoon/,evening:/aksam\b|aksama|aksami|\bgece|evening|tonight/,morning:/\bsabah|morning/};
  const asksOut=/bulusalim|bulusuruz|bulusmak ister|gorusmek ister|gorusebilir miyiz|(kahve|cay|bir seyler?) (icelim|icer misin|icmek ister|icmeye)|yemek (yiyelim|yer misin|yemek ister)|yemege (cikalim|gidelim)|(yuruyelim|gidelim|cikalim|gezelim|icelim|yiyelim|izleyelim) ?(mi|bir|olur|ne dersin|$|[.!?])|disari cikalim|birlikte bir seyler yap|shall we|let'?s (meet|get|grab|have|go|walk|eat)|(want|wanna|like|love) (to )?(meet|get|grab|have|go) .*(coffee|dinner|drink|walk|out|up|lunch|brunch|together)|(can|could) (we|i) (meet|take you)|would you go out|go out with me|wanna meet/;
  const checks=/uygun mu|uyar mi|musait mi|bos mu(sun)?|olur mu|does .*(work|suit)|works? for you|are you (free|available)|how about|is .* (ok|okay|good)\b/;
  const plansOf=/(hafta ?sonu|cumartesi|pazar|yarin|aksam|weekend|saturday|sunday|tomorrow|tonight).*(ne yap(iyorsun|acaksin)|planin|programin|doing|plans|up to)|(planin|programin) (var|ne)|(any )?plans (for|this)|what are you doing (this|on|tomorrow)/;
  const refuses=/^(hayir|yok|olmaz|istemem|bosver|vazgec|simdi degil|sadece merak|no\b|nope|not now|never mind|just curious)/;

  const dayKey=date=>date.getFullYear()+"-"+String(date.getMonth()+1).padStart(2,"0")+"-"+String(date.getDate()).padStart(2,"0");
  function dayIn(said,now){
    const at=shift=>{const date=new Date(now);date.setHours(12,0,0,0);date.setDate(date.getDate()+shift);return date;};
    if(/\bbugun|\btoday|\btonight|bu aksam|bu gece/.test(said)) return {today:true};
    const week=Array.from({length:7},(_,index)=>at(index+1)),named=names.findIndex(pattern=>pattern.test(said));
    // "Next Saturday" is beyond the seven days a plan can hold.
    if(/haftaya|gelecek hafta|onumuzdeki hafta|next week/.test(said)) return {later:true};
    if(/\byarin\b|\byarina|tomorrow/.test(said)) return {day:dayKey(week[0])};
    if(named>=0) return {day:dayKey(week.find(date=>date.getDay()===named))};
    if(/hafta ?sonu|weekend/.test(said)) return {day:dayKey(week.find(date=>date.getDay()===6))};
    if(/hafta ?ici|weekday/.test(said)) return {day:dayKey(week.find(date=>![0,6].includes(date.getDay())))};
    return {};
  }
  function timeIn(said,expected){
    const part=Object.keys(parts).filter(key=>parts[key].test(said)).pop();
    const clock=/(?:^|[^\d])([01]?\d|2[0-4])\s*[:.]\s*([0-5]\d)(?!\d)/.exec(said),
      loose=/(?:saat|\bat|around)\s+([01]?\d|2[0-4])(?!\d)/.exec(said) || /(?:^|[^\d])([01]?\d|2[0-4])\s*(?:'?(?:de|da|te|ta)\b|gibi|bucuk|pm\b|am\b|civari|uygun|uyar|o'clock)/.exec(said) || expected && /^\D{0,12}([01]?\d|2[0-4])\D{0,12}$/.exec(said);
    const found=clock || loose;
    if(!found) return part ? {part:part==="morning" ? "noon" : part} : {};
    let hour=Number(found[1])%24,minute=clock ? Number(found[2]) : /bucuk/.test(said) ? 30 : 0;
    if(part!=="morning" && !/\d\s*am\b/.test(said) && hour>0 && (hour<9 || hour<12 && (part==="evening" || /\d\s*pm\b/.test(said)))) hour+=12;
    minute=minute<15 ? 0 : minute<45 ? 30 : 0;
    return {time:String(hour).padStart(2,"0")+":"+String(minute).padStart(2,"0")};
  }
  function areaIn(said,areas){
    return areas.find(area=>area.split("·").some(name=>said.includes(plain(name)))) || null;
  }
  // What one message says about meeting. `pending` means a day or a time was already asked for.
  function read(text,{now=Date.now(),areas=[],pending=false}={}){
    const said=plain(text),kind=kinds.find(([,pattern])=>pattern.test(said))?.[0] || null;
    const when=dayIn(said,now),clock=timeIn(said,pending),area=areaIn(said,areas);
    const details=Boolean(when.day || when.today || when.later || clock.time || clock.part || area);
    return {kind,area,...when,...clock,details,asksPlans:plansOf.test(said) && !asksOut.test(said),refuses:refuses.test(said),
      invites:asksOut.test(said) || checks.test(said) && Boolean(when.day || when.today || when.later || clock.time)};
  }
  const partOf=time=>{const hour=Number(time.slice(0,2));return hour<14 ? "noon" : hour<18 ? "afternoon" : "evening";};
  const typical={noon:"12:30",afternoon:"16:00",evening:"19:30"};

  // `memory.date` keeps what is already settled. Returns null when the message is about something else.
  function reply({text="",memory={},nature="warm",areas=[],now=Date.now(),seed=0}={}){
    const before=memory.date,pending=Boolean(before && !before.done && memory.asked==="date"),heard=read(text,{now,areas,pending});
    if(memory.cool) return null;
    const turn=(memory.turn || 0)+1,used=[...(memory.used || [])];
    const pick=(name,fill)=>{const list=lines[name],fresh=list.filter(line=>!used.includes(line[0])),line=(fresh.length ? fresh : list)[(seed+turn)%(fresh.length || list.length)];used.push(line[0]);return fill ? line.map(part=>part.replace("{}",fill)) : line;};
    const out=(messages,{asked=null,offer=[],date=before,plan=null}={})=>({messages:messages.slice(0,2),chips:offer,asked,gif:null,photo:null,react:Boolean(plan),plan,
      memory:{...memory,turn,used:used.slice(-140),asked,date,chips:offer.map(chip=>chip.map(plain)).flat()}});
    if(pending && heard.refuses && !heard.details) return null;
    if(!heard.invites && !(pending && heard.details)) return heard.asksPlans ? out([pick("free")],{offer:chips.free}) : null;
    // A shy person says yes a little later; asking again is enough.
    if(nature==="coy" && turn<4 && !before) return out([pick("shy")],{date:{asked:1}});
    const date={kind:heard.kind || before?.kind || null,area:heard.area || before?.area || null,day:heard.day || (pending ? before?.day : null) || null,
      time:heard.time || (pending ? before?.time : null) || (heard.part && heard.part!=="morning" ? typical[heard.part] : null)};
    if(heard.today) return out([pick("today")],{asked:"date",offer:chips.day,date:{...date,day:null}});
    if(heard.later) return out([pick("later")],{date:{...date,day:null}});
    const hour=date.time ? Number(date.time.slice(0,2)) : null;
    if(hour!==null && (hour<11 || hour>=22)) return out([pick(hour<11 && hour>=5 ? "early" : "late")],{asked:"date",offer:chips.time,date:{...date,time:null}});
    const first=heard.time ? pick("time",heard.time.replace(":",".")) : heard.area ? pick("area",heard.area) : pending ? null : pick("yes");
    if(!date.day) return out([first,pick("askDay")].filter(Boolean),{asked:"date",offer:chips.day,date});
    if(!date.time) return out([heard.day ? pick("askTime") : first,heard.day ? null : pick("askTime")].filter(Boolean),{asked:"date",offer:chips.time,date});
    date.done=true;
    return out([first || pick("yes"),pick("settle")],{date,plan:{kind:date.kind,area:date.area,day:date.day,time:date.time,part:partOf(date.time)}});
  }
  return {lines,chips,read,reply,partOf};
})();
