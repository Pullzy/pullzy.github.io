"use strict";

// Timeline of the match scene, free of DOM. Two profiles circle the rail facing each other,
// swing together under the ruby, then the zipper joins them. Angle 0 is the front of the rail.
globalThis.PullzyMatchCore=(()=>{
  const phases={spin:[0,1400],meet:[1250,1850],zip:[1850,2800]};
  const sealAt=phases.zip[1],total=3300;
  const clamp=value=>Math.min(1,Math.max(0,value));
  const part=(ms,[from,to])=>clamp((ms-from)/(to-from));
  const ease=value=>value*value*(3-2*value);

  // `rest` is the angle at which each card hangs beside the ruby when they have met.
  function frame(ms,rest=.7){
    const now=Number.isFinite(ms) ? clamp(ms/total)*total : total;
    const spin=part(now,phases.spin),open=1-ease(part(now,phases.meet)),zip=ease(part(now,phases.zip));
    // The partner starts in front, where the pull left them, and ends on the right.
    const turn=ease(spin)*Math.PI*1.5,narrow=(Math.PI/2-rest)*(1-open);
    return {
      theirs:-turn-narrow,mine:Math.PI-turn+narrow,
      open,zip,lean:(1-open)*(1-ease(clamp((zip-.67)/.33))),
      sway:Math.sin(spin*Math.PI)*6,zoom:1+.35*(1-ease(clamp(now/750))),
      sealed:now>=sealAt,done:now>=total
    };
  }
  return {phases,sealAt,total,frame};
})();
