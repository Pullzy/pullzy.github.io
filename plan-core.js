"use strict";

// Double-key plan rules. No DOM, storage or clock access: callers pass `now`.
// Both sides use the same functions, and `viewFor` is the only thing a screen may render.
(function(root){
  const sides=["me","bot"];
  const parts={noon:[11,14],afternoon:[14,18],evening:[18,22]};
  const onlineKinds=["call","watch","game"];
  const localKinds=["coffee","walk","dinner","culture","music","call"];
  const fields=["kinds","areas","days","parts","venues"];
  const other=side=>side==="me" ? "bot" : "me";
  const isOnline=kind=>onlineKinds.includes(kind);

  function dayKey(date){
    return date.getFullYear()+"-"+String(date.getMonth()+1).padStart(2,"0")+"-"+String(date.getDate()).padStart(2,"0");
  }
  function upcomingDays(now,count=7){
    return Array.from({length:count},(_,index)=>{
      const date=new Date(now);
      date.setHours(12,0,0,0);
      date.setDate(date.getDate()+index+1);
      return dayKey(date);
    });
  }
  function whenOf(day,time){
    return new Date(day+"T"+time+":00").getTime();
  }
  function slotsFor(partKeys){
    return partKeys.flatMap(part=>{
      const [from,to]=parts[part];
      return Array.from({length:(to-from)*2},(_,index)=>
        String(from+Math.floor(index/2)).padStart(2,"0")+(index%2 ? ":30" : ":00"));
    });
  }
  function create(){
    return {stage:"picking",round:1,picks:{},common:null,opened:{},proposal:null,version:0,approvals:{},cancelledBy:null,declinedBy:null};
  }
  // Returns the first missing group so the form can point at it.
  function missingPick(pick){
    if(!pick.kinds?.length) return "kinds";
    if(pick.kinds.some(kind=>!isOnline(kind)) && !pick.areas?.length) return "areas";
    if(!pick.days?.length) return "days";
    if(!pick.parts?.length) return "parts";
    return null;
  }
  function intersect(a,b){
    const shared=Object.fromEntries(fields.map(field=>[field,(a[field]||[]).filter(value=>(b[field]||[]).includes(value))]));
    // A place-bound activity only counts when an area is shared too.
    shared.kinds=shared.kinds.filter(kind=>isOnline(kind) || shared.areas.length);
    return shared.kinds.length && shared.days.length && shared.parts.length ? shared : null;
  }
  function turnKey(plan,side,pick){
    if(plan.stage!=="picking" || plan.picks[side] || missingPick(pick)) return false;
    plan.picks[side]=Object.fromEntries(fields.map(field=>[field,[...(pick[field]||[])]]));
    if(sides.every(key=>plan.picks[key])){
      plan.common=intersect(plan.picks.me,plan.picks.bot);
      plan.stage=plan.common ? "overlap" : "nomatch";
      // Nothing shared: both have chosen, so both may now see the two lists side by side and give way to each other.
      if(!plan.common) plan.wishes=plan.picks;
      plan.picks={};
    }
    return true;
  }
  function takeBack(plan,side){
    if(plan.stage!=="picking" || !plan.picks[side]) return false;
    delete plan.picks[side];
    return true;
  }
  function open(plan,side){
    if(!plan.common) return false;
    plan.opened[side]=true;
    return true;
  }
  // Asking openly instead of guessing: from here on either side may suggest anything on `options`.
  function meet(plan,side,options){
    if(!["picking","nomatch","overlap","proposed","confirmed"].includes(plan.stage)) return false;
    plan.common=Object.fromEntries(fields.map(field=>[field,[...(options[field] || [])]]));
    plan.free=true;plan.opened={me:true,bot:true};plan.picks={};
    if(!plan.proposal) plan.stage="overlap";
    return true;
  }
  // The plan closest to both lists: what they share, and the other side's wish wherever they differ.
  // `tables` are the city's venues: {key,kind,area,covers(when)}.
  function near(mine,theirs,now,tables=[]){
    const both=field=>(theirs[field] || []).filter(value=>(mine[field] || []).includes(value));
    const order=field=>[...both(field),...(theirs[field] || []).filter(value=>!both(field).includes(value))];
    const kind=order("kinds").find(kind=>isOnline(kind) || order("areas").length) || order("kinds")[0];
    const days=order("days"),times=order("parts").flatMap(part=>{const all=slotsFor([part]);return [...all.slice(2),...all.slice(0,2)];});
    const spot=fits=>{for(const day of days) for(const time of times) if(whenOf(day,time)>now && fits(whenOf(day,time))) return {day,time};return null;};
    const wanted=order("venues").map(key=>tables.find(venue=>venue.key===key && venue.kind===kind)).filter(Boolean);
    const venue=wanted.find(venue=>spot(when=>venue.covers(when))) || null,when=spot(when=>!venue || venue.covers(when));
    if(!kind || !when) return null;
    const part=Object.keys(parts).find(key=>slotsFor([key]).includes(when.time)),area=isOnline(kind) ? null : venue?.area ?? order("areas")[0] ?? null;
    return {choice:{kind,area,venue:venue?.key ?? null,...when},
      differs:[["kinds",kind],["areas",area],["days",when.day],["parts",part]].filter(([field,value])=>value && !(mine[field] || []).includes(value)).map(([field])=>field)};
  }
  // How the demo partner answers a suggestion: yes, or once per plan another day or hour for the same thing.
  function answer(plan,wishes,now,covers=()=>true){
    const {proposal}=plan,inPart=time=>wishes.parts.some(part=>slotsFor([part]).includes(time));
    if(!proposal || proposal.by!=="me") return null;
    if(plan.countered || wishes.days.includes(proposal.day) && inPart(proposal.time)) return {say:"approve"};
    const days=[...wishes.days].sort((a,b)=>Math.abs(whenOf(a,"12:00")-whenOf(proposal.day,"12:00"))-Math.abs(whenOf(b,"12:00")-whenOf(proposal.day,"12:00")));
    const hours=slotsFor(wishes.parts).sort((a,b)=>Math.abs(whenOf(proposal.day,a)-whenOf(proposal.day,proposal.time))-Math.abs(whenOf(proposal.day,b)-whenOf(proposal.day,proposal.time)));
    for(const day of days) for(const time of hours){
      const when=whenOf(day,time);
      if(when>now && (day!==proposal.day || time!==proposal.time) && plan.common.days.includes(day) && slotsFor(plan.common.parts).includes(time) && covers(when))
        return {say:"counter",choice:{kind:proposal.kind,area:proposal.area,venue:proposal.venue,place:proposal.place,cost:proposal.cost,day,time}};
    }
    return {say:"approve"};
  }
  function canPropose(plan){
    return Boolean(plan.common) && ["overlap","proposed","confirmed"].includes(plan.stage);
  }
  function propose(plan,side,choice,now){
    if(!canPropose(plan) || !plan.opened[side]) return false;
    const {kind,area,day,time}=choice,venue=!isOnline(kind) && choice.venue || null;
    const allowed=plan.common.kinds.includes(kind) && plan.common.days.includes(day) &&
      slotsFor(plan.common.parts).includes(time) && (isOnline(kind) || plan.common.areas.includes(area) || Boolean(venue)) && (!venue || (plan.common.venues || []).includes(venue));
    const when=whenOf(day,time);
    if(!allowed || !(when>now)) return false;
    const previous=plan.stage==="confirmed" || (plan.stage==="proposed" && plan.proposal.changed);
    const last=plan.proposal && plan.proposal.by!==side ? plan.proposal : null;
    plan.version++;
    plan.proposal={version:plan.version,by:side,kind,area:isOnline(kind) ? null : area,venue,day,time,when,
      place:isOnline(kind) ? "" : String(choice.place||"").trim().slice(0,60),
      cost:String(choice.cost||"").trim().slice(0,24),changed:previous,
      // What the other side had asked for, so an answer can name it.
      was:last && {kind:last.kind,area:last.area,venue:last.venue,place:last.place,day:last.day,time:last.time}};
    plan.approvals={[side]:plan.version};
    plan.declinedBy=null;
    plan.stage="proposed";
    return true;
  }
  // `version` is what the person was looking at, so a stale screen cannot approve a newer plan.
  function approve(plan,side,version,now){
    if(plan.stage!=="proposed" || plan.version!==version || plan.approvals[side]===version || !(plan.proposal.when>now)) return false;
    plan.approvals[side]=version;
    if(sides.every(key=>plan.approvals[key]===version)) plan.stage="confirmed";
    return true;
  }
  function decline(plan,side,version){
    if(plan.stage!=="proposed" || plan.version!==version || plan.proposal.by===side) return false;
    plan.stage="overlap";
    plan.proposal=null;
    plan.approvals={};
    plan.declinedBy=side;
    return true;
  }
  function cancel(plan,side){
    if(!["overlap","proposed","confirmed"].includes(plan.stage)) return false;
    plan.stage="cancelled";
    plan.cancelledBy=side;
    plan.approvals={};
    return true;
  }
  function restart(plan,now){
    const ended=["nomatch","cancelled"].includes(plan.stage) || isPast(plan,now) || isExpired(plan,now);
    if(!ended) return false;
    const {round,version}=plan;
    Object.assign(plan,create(),{round:round+1,version});
    return true;
  }
  function isPast(plan,now){
    return Boolean(plan.proposal) && ["proposed","confirmed"].includes(plan.stage) && plan.proposal.when<=now;
  }
  function openDays(plan,now){
    const slots=slotsFor(plan.common.parts);
    return plan.common.days.filter(day=>slots.some(time=>whenOf(day,time)>now));
  }
  function isExpired(plan,now){
    return plan.stage==="overlap" && !openDays(plan,now).length;
  }
  function viewFor(plan,side,now){
    const view={side,stage:plan.stage,round:plan.round,free:Boolean(plan.free),
      wishes:plan.stage==="nomatch" && plan.wishes ? {mine:plan.wishes[side],theirs:plan.wishes[other(side)]} : null,
      myPick:plan.picks[side] || null,
      myKey:plan.stage!=="picking" || Boolean(plan.picks[side]),
      theirKey:plan.stage!=="picking" || Boolean(plan.picks[other(side)]),
      opened:Boolean(plan.opened[side]),common:null,proposal:null,
      cancelledByMe:plan.cancelledBy===side,declinedByMe:plan.declinedBy===side,declined:Boolean(plan.declinedBy)};
    if(isPast(plan,now)) view.stage="past";
    else if(isExpired(plan,now)) view.stage="expired";
    if(plan.common && view.opened) view.common={...plan.common,days:openDays(plan,now)};
    if(plan.proposal){
      view.proposal={...plan.proposal,mine:plan.proposal.by===side};
      view.approvedByMe=plan.approvals[side]===plan.version;
      view.approvedByThem=plan.approvals[other(side)]===plan.version;
    }
    return view;
  }
  // Demo partner. The seed is the person and the round; the user's secret choices are never an input.
  // `said` is what both already agreed on in the open chat, so the partner keeps to their word.
  function botPick(seedText,catalog,said={}){
    let seed=[...seedText].reduce((hash,letter)=>Math.imul(hash^letter.charCodeAt(0),16777619)>>>0,2166136261);
    const without=(list,drop)=>{
      const kept=[...list];
      for(let i=0;i<drop && kept.length>1;i++){
        seed=Math.imul(seed^(seed>>>13),1274126177)>>>0;
        kept.splice(seed%kept.length,1);
      }
      return kept;
    };
    const pick={kinds:without(catalog.kinds,1),areas:without(catalog.areas,1),days:without(catalog.days,1),parts:without(catalog.parts,1),venues:without(catalog.venues || [],2)};
    for(const field of fields) for(const value of said[field] || []) if(catalog[field]?.includes(value) && !pick[field].includes(value)) pick[field].push(value);
    return pick;
  }
  root.PullzyPlanCore={sides,parts,localKinds,onlineKinds,isOnline,other,upcomingDays,whenOf,slotsFor,create,missingPick,
    turnKey,takeBack,open,meet,near,answer,canPropose,propose,approve,decline,cancel,restart,viewFor,botPick};
})(typeof window==="undefined" ? globalThis : window);
