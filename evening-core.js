"use strict";

// What follows a settled plan, free of DOM, storage and clock: which table still fits it, what happens on the day,
// and what a venue's phone can read from the couple's square without asking anyone.
globalThis.PullzyEveningCore=(()=>{
  const half=18e5,day=24*36e5,base=Date.UTC(2026,0,1),home="https://pullzy.github.io/#";
  // The table closest to a plan made without one. Same activity always; then the same area, then the same hour.
  // `tables`: {key,kind,area,open(when)}, `times`: the hours of that day as {time,when}.
  function fitting(proposal,tables,times,now){
    const wanted=proposal.when,found=[];
    for(const table of tables){
      if(table.kind!==proposal.kind) continue;
      const slot=times.filter(slot=>slot.when>now && table.open(slot.when)).sort((a,b)=>Math.abs(a.when-wanted)-Math.abs(b.when-wanted) || a.when-b.when)[0];
      if(slot) found.push({key:table.key,time:slot.time,sameTime:slot.when===wanted,sameArea:table.area===proposal.area,away:Math.abs(slot.when-wanted)/36e5+(table.area===proposal.area ? 0 : 1.5)});
    }
    return found.sort((a,b)=>a.away-b.away)[0] || null;
  }
  // The four moments of a date at a table, or the three of one without. Exactly one of them is `now`, unless all are done.
  function steps(pass,{over=false}={}){
    const list=pass ? [["sit",Boolean(pass.here.me && pass.here.bot)],["join",pass.joined],["pay",pass.state==="used"],["tell",false]] : [["pick",over],["meet",over],["tell",false]];
    const at=list.findIndex(([,done])=>!done);
    return list.map(([key,done],index)=>({key,state:done && index<at ? "done" : index===at ? "now" : "later"}));
  }

  // ── The square itself ─────────────────────────────────────────────────────
  // Any phone camera opens it: which venue, which half hour, and the code. No name, no person, nothing about the couple.
  // `jumped` marks a demo that skipped ahead to the evening, so the reader does not call it too early.
  function link({venue,when,code,jumped=false},keys){
    const at=keys.indexOf(venue);
    if(at<0 || at>35 || !(when>=base)) return null;
    return home+(jumped ? "d" : "m")+at.toString(36)+Math.floor((when-base)/half).toString(36).padStart(4,"0")+code.replace(/[^0-9A-Z]/g,"");
  }
  function read(text,keys){
    const parts=/#([dm])([0-9a-z])([0-9a-z]{4})([2-9A-HJKMNP-Z]{8})$/.exec(String(text || "").trim());
    if(!parts || !keys[parseInt(parts[2],36)]) return null;
    return {jumped:parts[1]==="d",venue:keys[parseInt(parts[2],36)],when:base+parseInt(parts[3],36)*half,code:parts[4].slice(0,4)+"-"+parts[4].slice(4)};
  }
  // What this one phone can say about it. `window` is {from,until} of that day, `used` the codes it has closed itself.
  function judge(found,{from,until},used,now){
    if(!found) return {ok:false,why:"unknown"};
    const closed=used[found.code];
    if(closed) return {ok:false,why:"used",at:closed};
    if(!found.jumped){
      if(now<from) return {ok:false,why:"early"};
      if(now>until) return {ok:false,why:"expired"};
    }
    return {ok:true};
  }
  const forget=(used,now)=>Object.fromEntries(Object.entries(used).filter(([,at])=>now-at<40*day));
  return {fitting,steps,link,read,judge,forget};
})();
