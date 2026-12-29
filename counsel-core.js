"use strict";

// When the app offers a talk with the counsellor before something is decided. No page access.
globalThis.PullzyCounselCore=(()=>{
  const hour=3600000,quiet=72,pause=24*hour;
  const plain=text=>String(text ?? "").toLocaleLowerCase("tr").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/ı/g,"i").replace(/[’']/g,"").trim();
  const harsh=/\b(salak|aptal|gerizekali|mal misin|defol|siktir|nefret ed|igrenc|yalanci|kapa cene|umrumda degil|birak beni|yeter artik|biktim|idiot|stupid|shut up|hate you|liar|leave me alone|fed up|dont care|screw you|fuck (you|off))/;
  const flat=/^(tamam|tmm|tm|ok|okey|okay|peki|neyse|hmm+|hm+|iyi|bilmem|aynen|evet|hayir|he|yok|k|fine|whatever|sure|idk|nothing|yes|no|nope)?[.!…]*$/;
  const said=message=>message.text || message.reply?.[0] || "";
  const flatText=message=>!message.media && !message.photo && !message.balloon && !message.nudge && !message.invite && flat.test(plain(said(message)));
  // Offers once per silence, and at most once a day when a talk is stuck.
  function due({messages,seen={},now=Date.now()}){
    const talk=(messages || []).filter(message=>message.sentAt && (message.side==="me" || message.side==="bot")),last=talk.at(-1);
    if(!last) return null;
    const hours=Math.floor((now-last.sentAt)/hour);
    if(hours>=quiet) return seen.silence===last.sentAt ? null : {kind:"silence",hours,by:last.side==="me" ? "me" : "them",mark:last.sentAt};
    if(now-(seen.stuck || 0)<pause) return null;
    const recent=talk.slice(-10),mine=recent.filter(message=>message.side==="me").slice(-3);
    if(recent.filter(message=>harsh.test(plain(said(message)))).length>=2) return {kind:"stuck",why:"harsh",mark:now};
    if(mine.length===3 && talk.length>=8 && mine.every(flatText)) return {kind:"stuck",why:"flat",mark:now};
    return null;
  }
  // Reporting, blocking and unmatching ask first, once a day for each person and action.
  const first=(action,seen={},now=Date.now())=>["report","block","unmatch"].includes(action) && now-(seen[action] || 0)>=pause;
  const situation={silence:"late",stuck:"stuck",report:"uneasy",block:"uneasy",unmatch:"end"};
  // These leave nothing to talk through.
  const reasons=["rude","fake","money","minor","threat","other"],urgent=["minor","threat"];
  return {quiet,due,first,situation,reasons,urgent};
})();
