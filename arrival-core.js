"use strict";

// The opening film, free of DOM and 3D: two rows of teeth in the dark, the clasp turning in the light, and its way down
// to the place where your finger takes over. The last picture of the film is the first picture of the zipper you pull.
globalThis.PullzyArrivalCore=(()=>{
  const cut={turn:2.3,fall:4.9,hook:5.75,land:7.35,live:8,logo:9,end:9.9},top=5.4,view=30,far=17.6;
  const clamp=(value,low=0,high=1)=>Math.min(high,Math.max(low,value)),part=(time,from,to)=>clamp((time-from)/(to-from)),mix=(from,to,unit)=>from+(to-from)*unit;
  const soft=value=>{const v=clamp(value);return v*v*v*(v*(v*6-15)+10);};
  // Each line waits for the picture to be ready for it.
  const words=[{from:.8,to:2.25,at:.43},{from:3,to:4.75,at:.11},{from:7.3,to:9,at:.1}];
  function word(time){
    const index=words.findIndex(line=>time>=line.from && time<=line.to);
    if(index<0) return null;
    const {from,to,at}=words[index];
    return {index,at,shown:soft(part(time,from,from+.55))*(1-soft(part(time,to-.45,to))),drift:part(time,from,to)};
  }
  // Half the distance between the two rows at a height, for a clasp at `clasp`.
  const half=(height,clasp,spread=1.15)=>{const above=height-clasp;return above<.1 ? .12 : .12+spread*(1-Math.exp(-((above-.1)**1.25)*.17));};
  // Black only between the first two cuts; from there to your finger there is no cut and no fade.
  const dark=time=>Math.max(1-soft(part(time,0,.8)),clamp(1-Math.abs(time-cut.turn)/.17),clamp(1-Math.abs(time-cut.fall)/.13));
  // World height and pixels, for a camera that looks straight at the zipper. `rest` is where the handle waits, `reach` its road.
  const tall=2*far*Math.tan(view*Math.PI/360);
  const toWorld=(pixel,height)=>(.5-pixel/height)*tall,toPixel=(world,height)=>(.5-world/tall)*height;
  // Where the clasp hangs, how it leans and where the camera stands during its way down.
  function fall(time,rest){
    const arriving=soft(part(time,cut.fall,cut.hook)),drop=part(time,cut.hook,cut.land),back=soft(part(time,5.5,cut.live)),falling=time<cut.hook;
    const settle=time>cut.land ? Math.exp(-(time-cut.land)*7)*Math.sin((time-cut.land)*26)*.09*(1-part(time,cut.live-.2,cut.live)) : 0;
    const y=falling ? mix(top+2.6,top,arriving) : mix(top,rest,1-(1-drop)**2.2)+settle;
    return {y,z:falling ? mix(1.6,0,arriving) : 0,lean:falling ? [mix(-.7,0,arriving),mix(1.3,0,arriving)] : [0,0],
      swing:falling ? mix(-1.2,-.5,arriving) : -.5*(1-drop)-.02+(time>cut.land ? .16*Math.exp(-(time-cut.land)*3)*Math.sin((time-cut.land)*13) : 0),
      camera:[mix(2.3,0,back),mix(y-2.2,0,back),mix(6.2,far,back)],look:mix(y-.4,0,back),back};
  }
  return {cut,words,word,half,dark,fall,toWorld,toPixel,soft,part,mix,clamp,top,view,far};
})();
