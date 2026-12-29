"use strict";

// The velvet going up like a stage curtain, free of DOM. The pull you started simply goes on: zipper, cloth and hem rise
// together and the next page lies still behind them. The middle leads a little, because that is where the zipper pulls.
globalThis.PullzyPartingCore=(()=>{
  const total=1080,steps=24,lag=.035;
  const clamp=value=>Math.min(1,Math.max(0,value));
  // Sets off with the speed of the finger and slows down on the way out.
  const lift=time=>{const t=clamp(time/total);return t*t*(3-2*t)*.6+(1-(1-t)**2.2)*.4;};
  // The lower edge of the cloth from left to right, in screen pixels.
  function hem(time,size){
    const gone=lift(time)*size.height*(1+lag*2.2),bend=lag*size.height*Math.sin(Math.PI*clamp(time/total*1.15));
    return Array.from({length:steps+1},(_,index)=>{const u=index/steps*2-1;return [size.width*index/steps,size.height*(1+lag*.6)-gone-bend*(1-u*u)];});
  }
  // How far the cloth itself has gone up, in pixels: its corners hang on the ends of the hem.
  const travel=(time,size)=>Math.max(0,size.height-hem(time,size)[0][1]);
  // The light on the hem, gone before the cloth is.
  const edge=time=>{const t=clamp(time/total);return clamp(t/.1)*(1-clamp((t-.62)/.3));};
  return {total,lift,travel,hem,edge};
})();
