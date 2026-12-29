"use strict";

// The opening film of the logo, free of DOM. One traveller: the heart leaves the tip of the Y, becomes the clasp
// halfway and, without stopping, pulls the zipper inside the two l's. Units are those of the wordmark.
globalThis.PullzyBrandCore=(()=>{
  const home=[2077.5,962],dock=[1302,742],railTop=8,stop=.85;
  // The road ends heading straight up, so arriving and pulling are the same movement.
  const road=[home,[1905,1045],[1302,945],dock];
  const beat=700,leave=1650,hook=3650,closed=5000,rest=9200,end=9900;
  const clamp=value=>Math.min(1,Math.max(0,value));
  const part=(time,from,to)=>clamp((time-from)/(to-from));
  const smooth=value=>value*value*(3-2*value);
  const mix=(from,to,unit)=>from+(to-from)*unit;
  function along(t){
    const v=1-t;
    return road[0].map((_,axis)=>v**3*road[0][axis]+3*v*v*t*road[1][axis]+3*v*t*t*road[2][axis]+t**3*road[3][axis]);
  }
  // Leaves gently and still has some speed left when it hooks the zipper.
  const pace=t=>{const s=smooth(t);return s*.82+t*t*.18;};
  const pulse=(time,at)=>{const t=part(time,at,at+330);return Math.sin(Math.PI*t)*(1-t*.35);};

  function pose(time){
    const flight=pace(part(time,leave,hook)),back=smooth(part(time,rest,end));
    const morph=smooth(part(flight,.3,.62)),pulled=part(time,hook,closed);
    // Heavy for a moment, then it runs and settles.
    const zipper=stop*(1-(1-pulled**1.35)**2.4);
    const [x,y]=time<hook ? along(flight) : [dock[0],mix(dock[1],railTop,zipper)];
    const sway=Math.sin(flight*Math.PI*2.2)*(1-flight)*15;
    const size=mix(1.9,1,smooth(part(flight,.66,1)));
    return {
      x,y,angle:sway,flight,morph,
      heart:{opacity:1-smooth(part(morph,.72,1)),
        // Shrinks into the heart-shaped window of the clasp.
        scale:mix(1+.16*pulse(time,beat)+.24*pulse(time,beat+430)+.12*Math.sin(Math.PI*part(flight,0,.3)),.62,morph)},
      clasp:{opacity:smooth(part(morph,.05,.6))*(1-back),scale:size*mix(.35,1,morph)*mix(1,.84,part(time,hook,closed))},
      rail:{height:(dock[1]-railTop)*zipper,width:mix(16,39,smooth(part(zipper,0,.5))),opacity:1-back},
      // A thread of light follows and is drawn in when the clasp hooks on.
      thread:{from:Math.max(0,flight-.42*Math.sin(Math.PI*Math.min(1,flight*1.05+.02)))+part(time,hook,hook+380)*.5,to:flight,opacity:Math.sin(Math.PI*clamp(flight*.92+.04))*(1-part(time,hook,hook+380))},
      glow:Math.max(pulse(time,beat)*.6,pulse(time,beat+430)*.8,Math.sin(Math.PI*part(flight,.12,.86))),
      gleam:part(time,closed-120,closed+900),
      returning:back
    };
  }
  return {pose,along,home,dock,railTop,stop,leave,hook,closed,rest,end};
})();
