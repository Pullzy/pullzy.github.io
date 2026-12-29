"use strict";

{
  const hover=matchMedia("(hover:hover) and (pointer:fine)");
  for(const selector of ["#home .hero",".portrait-display",".home-strengths .strength-grid article"]){
    for(const surface of document.querySelectorAll(selector)){
      let frame=0;
      surface.addEventListener("pointermove",event=>{
        if(motion.matches || !hover.matches || event.buttons || event.target.closest("button,a")) return;
        const {clientX,clientY}=event;
        if(frame) cancelAnimationFrame(frame);
        frame=requestAnimationFrame(()=>{
          const bounds=surface.getBoundingClientRect();
          if(!bounds.width || !bounds.height) return;
          const x=(clientX-bounds.left)/bounds.width-.5;
          const y=(clientY-bounds.top)/bounds.height-.5;
          surface.style.setProperty("--depth-x",(x*13).toFixed(1)+"px");
          surface.style.setProperty("--depth-y",(y*10).toFixed(1)+"px");
          surface.style.setProperty("--depth-ry",(x*8).toFixed(1)+"deg");
          surface.style.setProperty("--depth-rx",(-y*7).toFixed(1)+"deg");
          surface.style.setProperty("--light-x",(50+x*44).toFixed(1)+"%");
          surface.style.setProperty("--light-y",(50+y*44).toFixed(1)+"%");
          frame=0;
        });
      });
      function reset(){
        if(frame) cancelAnimationFrame(frame);
        frame=0;
        for(const name of ["--depth-x","--depth-y","--depth-rx","--depth-ry","--light-x","--light-y"]) surface.style.removeProperty(name);
      }
      surface.addEventListener("pointerleave",reset);
      surface.addEventListener("pointerdown",reset);
    }
  }

  const presses=new WeakMap();
  document.addEventListener("click",event=>{
    const button=event.target.closest("button, a[href], summary");
    if(!button || button.disabled || motion.matches || !button.animate || button===handle || button.id==="entry-pull") return;
    const dock=button.closest(".bottom-nav");
    const shape=dock ? {sink:"-10px",angle:"-10deg"} : {sink:"-8px",angle:"3deg"};
    presses.get(button)?.cancel();
    presses.set(button,button.animate([
      {transform:"perspective(520px) translateZ(0px) rotateX(0deg)"},
      {transform:"perspective(520px) translateZ("+shape.sink+") rotateX("+shape.angle+")",offset:.36},
      {transform:"perspective(520px) translateZ(0px) rotateX(0deg)"}
    ],{duration:270,easing:"cubic-bezier(.22,.75,.25,1)"}));
  },true);

  window.ZippyDepth=true;
}
