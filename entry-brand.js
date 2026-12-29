"use strict";

// Plays the logo film from brand-core.js while the opening screen is visible.
{
  const core=window.PullzyBrandCore;
  const brand=document.querySelector(".entry-brand svg");
  const part=name=>brand.querySelector(".entry-brand-"+name);
  const clasp=part("clasp"),heart=part("heart-flight"),rail=part("rail"),thread=part("thread"),halo=part("halo"),gleam=part("gleam");
  const place=(node,x,y,angle,scale)=>node.setAttribute("transform",`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(2)}) scale(${scale.toFixed(3)})`);
  // The same road the traveller takes, drawn once.
  thread.setAttribute("d",Array.from({length:41},(_,i)=>(i ? "L" : "M")+core.along(i/40).map(value=>value.toFixed(1)).join(" ")).join(""));
  let frame=0;

  function paint(time){
    const pose=core.pose(time);
    const home=pose.returning>0;
    place(heart,home ? core.home[0] : pose.x,home ? core.home[1] : pose.y,home ? 0 : pose.angle,home ? .7+.3*pose.returning : pose.heart.scale);
    heart.style.opacity=home ? pose.returning : pose.heart.opacity;
    place(clasp,pose.x,pose.y,pose.angle*.7,pose.clasp.scale);
    clasp.style.opacity=pose.clasp.opacity;
    rail.setAttribute("x",String(1301.5-pose.rail.width/2));
    rail.setAttribute("width",String(pose.rail.width));
    rail.setAttribute("y",String(core.dock[1]-pose.rail.height));
    rail.setAttribute("height",String(pose.rail.height));
    rail.style.opacity=pose.rail.opacity;
    const length=Math.max(0,pose.thread.to-pose.thread.from);
    thread.style.strokeDasharray=length.toFixed(3)+" 2";
    thread.style.strokeDashoffset=(-pose.thread.from).toFixed(3);
    thread.style.opacity=length>.002 ? pose.thread.opacity : 0;
    place(halo,pose.x,pose.y,0,.6+.5*pose.glow);
    halo.style.opacity=pose.glow*.85;
    gleam.setAttribute("y",String(760-900*pose.gleam));
    gleam.style.opacity=Math.sin(Math.PI*pose.gleam)*.8;
  }
  function stop(){cancelAnimationFrame(frame);frame=0;}
  const visible=()=>activeScreen==="entry" && !["zip-diving","is-arriving"].some(name=>el("entry").classList.contains(name));
  function start(){
    stop();
    if(!visible()) return;
    paint(0);
    if(motion.matches) return;
    let began,first;
    const tick=now=>{
      if(!visible() || motion.matches){frame=0;return;}
      first ??= now;
      // The shapes live in a separate file; wait for them a moment.
      if(began===undefined && !heart.getBBox().width && now-first<650){frame=requestAnimationFrame(tick);return;}
      began ??= now;
      paint((now-began)%core.end);
      frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);
  }
  motion.addEventListener("change",start);
  window.ZippyBrandIntro={start,stop,paint};
  if(activeScreen==="entry") start();
}
