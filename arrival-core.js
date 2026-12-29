"use strict";

// The opening film, free of DOM: when it cuts, what it says, and where the clasp lies in the picture. The film and the pictures
// your finger moves through come from the same studio scene (araclar/acilis/sahne.py), so the last frame is the first one you pull.
globalThis.PullzyArrivalCore=(()=>{
  // Seconds. `live` is the end of the footage; the logo and the hint follow over the resting picture.
  const cut={turn:2.4,fall:4.9,land:7,live:7.9,logo:9.05,end:9.95},frames=40;
  // The scene in its own units: how much of it a picture shows, where the clasp rests and how far it goes.
  const scene={tall:8.8,ratio:9/16,rest:-.55,top:2.4,heart:-1.78};
  const clamp=(value,low=0,high=1)=>Math.min(high,Math.max(low,value)),part=(time,from,to)=>clamp((time-from)/(to-from)),mix=(from,to,unit)=>from+(to-from)*unit;
  const soft=value=>{const v=clamp(value);return v*v*v*(v*(v*6-15)+10);};
  const words=[{from:.5,to:2.3,at:.43},{from:2.9,to:4.8,at:.075},{from:6.55,to:9.05,at:.085}];
  function word(time){
    const index=words.findIndex(line=>time>=line.from && time<=line.to);
    if(index<0) return null;
    const {from,to,at}=words[index];
    return {index,at,shown:soft(part(time,from,from+.55))*(1-soft(part(time,to-.45,to))),drift:part(time,from,to)};
  }
  // Out of the dark, and a blink of it at the two cuts. Without the footage the first two lines stand on the dark, then the picture appears.
  const dark=(time,still=false)=>still ? 1-soft(part(time,cut.fall,cut.fall+1.1)) : Math.max(1-soft(part(time,.1,.9)),clamp(1-Math.abs(time-cut.turn)/.12),clamp(1-Math.abs(time-cut.fall)/.1));
  // The top darkens before the last line and stays so for the logo.
  const shade=time=>soft(part(time,5.95,6.75));
  // A tall screen is filled; on a wide one the picture keeps its height and fades out at its sides.
  function place(width,height){
    const wide=width/height>.8,tall=wide ? height : Math.max(height,width/scene.ratio),w=tall*scene.ratio;
    return {wide,width:w,height:tall,left:(width-w)/2,top:(height-tall)/2};
  }
  // Where the heart of the clasp is on screen for a pull between 0 and 1, and how many pixels a whole pull takes.
  const heart=(pull,box)=>box.top+box.height*(.5-(mix(scene.rest,scene.top,clamp(pull))+scene.heart)/scene.tall);
  const reach=box=>box.height*(scene.top-scene.rest)/scene.tall;
  // The two pictures a pull lies between.
  function between(pull){const at=clamp(pull)*frames,first=Math.min(frames-1,Math.floor(at));return {first,next:first+1,share:at-first};}
  // Pictures arrive coarse to fine, so a very early pull already finds one close by.
  const order=[...new Set([8,4,2,1].flatMap(step=>Array.from({length:frames/step+1},(_,index)=>index*step)))];
  return {cut,words,word,dark,shade,place,heart,reach,between,order,frames,scene,soft,part,mix,clamp};
})();
