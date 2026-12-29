"use strict";

// How the zipper answers the hand, free of DOM. `raw` is the hand's travel, `progress` the tab's: 1 is fully up, -1 fully down.
globalThis.PullzyPullCore=(()=>{
  // Below `start` nothing is decided: a third of the way, so a brush of the thumb is never a vote.
  const start=.3,end=.98,levels=5,step=(end-start)/levels,teeth=30;
  const clamp=(value,low,high)=>Math.min(high,Math.max(low,value));

  // Quick pulls glide over the notches, slow ones feel each of them. Pace is progress per second.
  const grip=pace=>.62-.47*clamp((Math.abs(pace)-.5)/2.5,0,1);
  // Heavy to get going, a small rest in the middle of every score, and a soft stop at the end.
  // Score borders never move, so the score depends on the hand alone and not on its speed.
  function shape(raw,pace=0){
    const size=Math.abs(raw);
    let value;
    if(size<start) value=start*(size/start)**1.35;
    else{
      const soft=size<.9 ? size : .9+.08*(1-Math.exp(-(size-.9)/.08));
      const at=(soft-start)/step,index=Math.floor(at),part=at-index;
      value=start+step*(index+part+grip(pace)*Math.sin(2*Math.PI*part)/(2*Math.PI));
    }
    return Math.sign(raw)*Math.min(end,value);
  }
  // Where the hand would be for a tab caught on its way back.
  function reach(progress){
    let low=0,high=1.6;
    for(let i=0;i<30;i++){const middle=(low+high)/2;if(shape(middle)<Math.abs(progress)) low=middle;else high=middle;}
    return Math.sign(progress)*(low+high)/2;
  }
  // The tab trails a slow hand like real metal and keeps up with a quick one.
  const lag=pace=>.045-.032*clamp(Math.abs(pace)/3,0,1);
  const follow=(from,to,seconds,pace)=>to+(from-to)*Math.exp(-Math.max(0,seconds)/lag(pace));
  function level(progress){
    const size=Math.abs(progress);
    return size<start ? 0 : Math.sign(progress)*(1+Math.min(levels-1,Math.floor((size-start)/step)));
  }
  // What the hand should feel between two positions of the tab.
  function touch(from,to){
    if(level(from)!==level(to)) return "notch";
    return Math.trunc(from*teeth)!==Math.trunc(to*teeth) ? "tooth" : "";
  }
  // Swings home without crossing to the other side.
  function recoil(from,seconds){
    const time=Math.max(0,seconds)/.062,value=from*(1+time)*Math.exp(-time);
    return Math.abs(value)<.004 ? 0 : value;
  }
  return {start,end,shape,reach,follow,level,touch,recoil,grip};
})();
