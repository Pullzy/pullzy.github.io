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
      // The private choices have done their job. Only the shared part is kept.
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
    plan.version++;
    plan.proposal={version:plan.version,by:side,kind,area:isOnline(kind) ? null : area,venue,day,time,when,
      place:isOnline(kind) ? "" : String(choice.place||"").trim().slice(0,60),
      cost:String(choice.cost||"").trim().slice(0,24),changed:previous};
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
    const view={side,stage:plan.stage,round:plan.round,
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
    turnKey,takeBack,open,canPropose,propose,approve,decline,cancel,restart,viewFor,botPick};
})(typeof window==="undefined" ? globalThis : window);
