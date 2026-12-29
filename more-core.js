"use strict";

// When nobody is left in a city, free of DOM: who deserves a second look, and what there is to do instead. Only things that lead somewhere are offered.
globalThis.PullzyMoreCore=(()=>{
  // The one you passed who fits you best. Whoever already had a second look waits behind the others.
  function second(passed,fit,seen={}){
    return [...passed].sort((a,b)=>Number(Boolean(seen[a.id]))-Number(Boolean(seen[b.id])) || fit(b)-fit(a))[0] || null;
  }
  // `guests`, `passed` and `waiting` are counts. Another city is always possible and closes the list.
  function ideas({filtered=0,guests=0,passed=0,waiting=0}={}){
    const list=[];
    if(filtered) list.push(["filters",filtered]);
    if(guests) list.push(["guests",guests]);
    if(waiting) list.push(["chats",waiting]);
    if(passed>1) list.push(["again",passed]);
    list.push(["tables",0],["travel",0]);
    return list;
  }
  // Chats where it is your turn: they wrote last, or nobody has written yet.
  const waiting=matches=>matches.filter(match=>!(match.messages || []).length || match.messages.findLast(message=>message.side==="me" || message.side==="bot")?.side!=="me").length;
  return {second,ideas,waiting};
})();
