"use strict";

// Quick profile rules. Everything is optional except an adult's age; what is left out gets a neutral value.
globalThis.PullzyQuickCore=(()=>{
  const identities=["woman","man","nonbinary"],maxInterests=3;
  // Nobody's preference is guessed from who they are: no choice means everyone.
  function pickAudience(current,key){
    const chosen=(current || []).filter(item=>item!=="all");
    if(key==="all") return current?.includes("all") ? [] : ["all"];
    return chosen.includes(key) ? chosen.filter(item=>item!==key) : [...chosen,key];
  }
  function pickInterest(current,key){
    if(current.includes(key)) return current.filter(item=>item!==key);
    return current.length<maxInterests ? [...current,key] : current;
  }
  const pickOne=(current,key)=>current===key ? "" : key;
  const start=me=>({name:me?.name || "",age:me?.age ?? "",identity:identities.includes(me?.identity) ? me.identity : "",
    audience:me ? [me.audience || []].flat() : [],intent:me?.intent || "",interests:[...(me?.interests || [])],photo:""});
  // Returns null when the age is missing or below the limit.
  function build(draft,{me=null,adult,photo}){
    const age=Number(draft.age);
    if(draft.age==="" || !adult(age)) return null;
    const photos=draft.photo ? [draft.photo,...(me?.photos || []).slice(1)] : me?.photos?.length ? me.photos : [photo];
    return {bio:"",details:{languages:["tr","en"]},...(me || {}),name:draft.name.trim().slice(0,30) || draft.guest,age,identity:draft.identity || "private",
      audience:draft.audience.length ? draft.audience : ["all"],intent:draft.intent || "open",interests:draft.interests.slice(0,maxInterests),
      photos,matchPhoto:photos[0],quick:true};
  }
  const answered=draft=>[draft.name.trim(),draft.identity,draft.audience.length,draft.intent,draft.interests.length].filter(Boolean).length/5;
  return {maxInterests,pickAudience,pickInterest,pickOne,start,build,answered};
})();
