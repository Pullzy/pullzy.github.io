"use strict";

// Rules of the ring the people hang from, free of DOM. Place 0 is in front of you, place 1 is whoever comes next,
// far away on the ring; the rest wait behind. One decision turns the ring by one place, always the same way round.
globalThis.PullzyRackCore=(()=>{
  const places=4,stops=[0,141,181,221,360];
  const wrap=slot=>((slot%places)+places)%places;
  // Where a place lies on the ring, in radians: 0 is the near side, π the far side.
  function angle(place){
    const lap=Math.floor(place/places),within=place-lap*places,from=Math.min(places-1,Math.floor(within));
    return (lap*360+stops[from]+(stops[from+1]-stops[from])*(within-from))*Math.PI/180;
  }
  // 0 near, 1 far; and how large something looks from there.
  const depth=place=>(1-Math.cos(angle(place)))/2;
  const scale=place=>1/(1+depth(place)*3.6);
  // How clearly someone can be seen. The next person is a hint that gains shape as the zipper is pulled (0–1).
  function presence(place,pull=0){
    const next=.56+.38*Math.max(0,Math.min(1,pull)),rest=.2;
    if(place<=-1) return 0;
    if(place<0) return 1+place;
    if(place<=1) return 1+(next-1)*place;
    return place<2 ? next+(rest-next)*(place-1) : rest;
  }
  // A finger has to move clearly sideways to change the photo; anything else belongs to the page scroll.
  function swipe(dx,dy){
    const across=Math.abs(dx),along=Math.abs(dy);
    if(Math.max(across,along)<10) return "";
    if(across<=along*1.2) return "page";
    return across<26 ? "" : dx<0 ? "next" : "back";
  }
  return {places,wrap,angle,depth,scale,presence,swipe};
})();
