"use strict";

// Tables for two, free of DOM, storage and clock: what a venue offers, who may use it when, and the one code a couple shares.
// The venue decides everything about its offer. All venues here are invented samples.
globalThis.PullzyVenueCore=(()=>{
  const hour=36e5,day=24*hour,kinds=["percent","set","treat"];
  // key | plan kind | name | offer kind | percent | products tr | products en | days (0 is Sunday) | from | to | per week
  const samples=[
    ["kadife","coffee","Kadife Kahve","percent",15,"Kahve ve tatlı","Coffee and dessert","1234","14:00","18:00",20],
    ["iki-fincan","coffee","İki Fincan","treat",0,"İki kahveye bir tatlı","One dessert with two coffees","0123456","11:00","17:00",15],
    ["bakir","dinner","Bakır Sofra","set",0,"İlk buluşma menüsü: iki ana yemek, bir ortak tatlı","First date menu: two mains, one shared dessert","1234","18:00","21:30",10],
    ["lamba","dinner","Lamba Mutfağı","percent",10,"Tüm yemekler","All food","01234","18:00","21:30",12],
    ["perde","culture","Perde Arası","percent",20,"İki sergi bileti","Two exhibition tickets","2345","12:00","18:00",25],
    ["tambur","music","Tambur Sahne","treat",0,"İki girişe meyve tabağı","A fruit plate with two entries","345","18:00","21:30",8]
  ].map(([key,kind,name,type,percent,tr,en,days,from,to,weekly])=>({key,kind,name,sample:true,offer:{type,percent,items:[tr,en],days:[...days].map(Number),from,to,weekly}}));
  const areaOf=(key,areas,city)=>areas.length ? areas[([...key].reduce((sum,letter)=>sum+letter.charCodeAt(0),0)+Number(city || 0))%areas.length] : null;
  const venues=(city,areas=[],drafts=[])=>[...drafts.map(venue=>({...venue,draft:true})),...samples.map(venue=>({...venue,area:areaOf(venue.key,areas,city)}))];

  // ── What a venue may offer ────────────────────────────────────────────────
  const plain=text=>String(text || "").toLocaleLowerCase("tr").replaceAll("ı","i").normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  // Alcohol cannot be promoted in Turkey, so an offer never names it.
  const alcohol=/\b(alkol|bira|biralar|sarap|sarab|raki|votka|viski|kokteyl|cin tonik|tekila|likor|sampanya|prosecco|kadeh|sangria|alcohol|beer|wine|vodka|whisk|cocktail|gin\b|tequila|champagne|spritz|aperol|rum\b)/;
  function problem({name="",offer={}}={}){
    const {type,percent,items=[],days=[],from="",to="",weekly}=offer;
    if(!name.trim()) return "name";
    if(!kinds.includes(type)) return "type";
    if(type==="percent" && !(Number.isInteger(percent) && percent>=5 && percent<=50)) return "percent";
    if(!items[0]?.trim()) return "items";
    if(items.concat(name).some(text=>alcohol.test(plain(text)))) return "alcohol";
    if(!days.length) return "days";
    if(!/^\d\d:\d\d$/.test(from) || !/^\d\d:\d\d$/.test(to) || from>=to) return "hours";
    if(!(Number.isInteger(weekly) && weekly>=1 && weekly<=200)) return "weekly";
    return null;
  }
  const clock=when=>{const date=new Date(when);return String(date.getHours()).padStart(2,"0")+":"+String(date.getMinutes()).padStart(2,"0");};
  const covers=(offer,when)=>offer.days.includes(new Date(when).getDay()) && clock(when)>=offer.from && clock(when)<=offer.to;
  const at=(when,time)=>new Date(when).setHours(Number(time.slice(0,2)),Number(time.slice(3)),0,0);
  function weekOf(when){const date=new Date(when);date.setHours(0,0,0,0);date.setDate(date.getDate()-(date.getDay()+6)%7);return date.getTime();}

  // ── The couple's pass ─────────────────────────────────────────────────────
  // `book` is every pass so far. A pass is an intention: the venue sets nothing aside and waits for nobody.
  // Only couples who came and joined their code count against the weekly number and the monthly limits.
  const came=pass=>pass.state==="ready" || pass.state==="used";
  const perMonth=4,again=30*day;
  const full=(book,key,when,weekly)=>book.filter(pass=>came(pass) && pass.venue===key && weekOf(pass.when)===weekOf(when)).length>=weekly;
  function refusal(book,{venue,when,couple,person="me"},now){
    if(!(when>now)) return "past";
    if(!covers(venue.offer,when)) return "closed";
    const held=book.filter(came);
    if(held.some(pass=>pass.couple===couple && pass.venue===venue.key && Math.abs(pass.when-when)<again)) return "again";
    if(held.filter(pass=>pass.person===person && Math.abs(pass.when-when)<again).length>=perMonth) return "month";
    if(full(book,venue.key,when,venue.offer.weekly)) return "full";
    return null;
  }
  const letters="23456789ABCDEFGHJKMNPQRSTUVWXYZ"; // without 0 O 1 I L
  const half=random=>Array.from({length:4},()=>letters[Math.min(letters.length-1,Math.floor(random()*letters.length))]).join("");
  // Each phone gets one half. Neither half is a code by itself.
  function issue(book,wish,now,random=Math.random){
    const why=refusal(book,wish,now);
    if(why) return {why};
    const {venue,when,couple,person="me"}=wish;
    let halves;
    do halves={me:half(random),bot:half(random)}; while(book.some(pass=>pass.halves.me+pass.halves.bot===halves.me+halves.bot));
    const pass={couple,person,venue:venue.key,name:venue.name,offer:structuredClone(venue.offer),when,...span(venue.offer,when),halves,here:{},joined:false,state:"waiting",usedAt:null};
    book.push(pass);
    return {pass};
  }
  function settle(pass,now){if(["waiting","ready"].includes(pass.state) && now>pass.until) pass.state="expired";return pass.state;}
  // Any time within the offer's hours that day is fine. Both say they are at the table; only then can the halves be joined, once, by hand.
  function arrive(pass,side,now){
    if(settle(pass,now)!=="waiting" || now<pass.from || pass.here[side]) return false;
    pass.here[side]=now;
    return true;
  }
  // The weekly number is looked at here, before anything is ordered.
  function join(pass,now,book=[]){
    if(settle(pass,now)!=="waiting" || !pass.here.me || !pass.here.bot) return false;
    if(full(book,pass.venue,pass.when,pass.offer.weekly)){pass.full=true;return false;}
    pass.joined=true;pass.state="ready";
    return true;
  }
  function cancel(pass){if(!["waiting","ready"].includes(pass.state)) return false;pass.state="cancelled";return true;}
  const code=pass=>pass.joined ? pass.halves.me+"-"+pass.halves.bot : null;
  // A sample venue's square opens the till page on any phone; a draft lives on this device only and stays plain text.
  const keys=samples.map(venue=>venue.key);
  const payload=pass=>pass.joined ? globalThis.PullzyEveningCore?.link({venue:pass.venue,when:pass.when,code:code(pass),jumped:Boolean(pass.shift)},keys) || "PULLZY/"+pass.venue.toUpperCase()+"/"+code(pass) : null;
  const tidy=text=>{const clean=String(text || "").toUpperCase(),last=clean.split("/").pop().replace(/[^0-9A-Z]/g,"");return clean.includes("#") ? last.slice(-8) : last;};
  const span=(offer,when)=>({from:at(when,offer.from),until:Math.max(when+hour,at(when,offer.to))});
  // What the till sees: yes or no and why. No names, no photos.
  function check(book,text,venueKey,now,{use=false}={}){
    const typed=tidy(text),pass=typed.length===8 && book.find(entry=>entry.halves.me+entry.halves.bot===typed);
    if(!pass) return {ok:false,why:"unknown"};
    if(pass.venue!==venueKey) return {ok:false,why:"elsewhere"};
    settle(pass,now);
    if(pass.state==="used") return {ok:false,why:"used",at:pass.usedAt};
    if(pass.state==="cancelled") return {ok:false,why:"cancelled"};
    if(pass.state==="expired") return {ok:false,why:"expired"};
    if(!pass.joined) return {ok:false,why:"apart"};
    if(use){pass.state="used";pass.usedAt=now;}
    return {ok:true,offer:pass.offer,when:pass.when,used:use};
  }
  return {samples,venues,kinds,problem,covers,refusal,issue,settle,arrive,join,cancel,code,payload,check,span,keys,perMonth};
})();
