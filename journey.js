"use strict";

{
  const nativeShow=show;
  const order=["entry","intro","quick","setup","ready","home","deck","travel","reserve","cinema","questions","inbox","conversations","chat","support","profile-page"];
  const dock=document.querySelector(".bottom-nav");
  const marker=document.createElement("i");
  marker.className="journey-nav-marker";
  marker.setAttribute("aria-hidden","true");
  dock.prepend(marker);

  function moveMarker(button){
    if(!button || !dock.clientWidth) return;
    const x=button.offsetLeft;
    marker.style.setProperty("--marker-x",x+"px");
    marker.style.setProperty("--marker-w",button.offsetWidth+"px");
    marker.classList.add("is-ready");
  }
  dock.addEventListener("click",event=>{
    const button=event.target.closest("button");
    if(button) moveMarker(button);
  },true);
  const updateMarker=()=>moveMarker(dock.querySelector('[aria-current="page"]'));
  const routeMarker=new MutationObserver(updateMarker);
  routeMarker.observe(dock,{subtree:true,attributes:true,attributeFilter:["aria-current"]});
  addEventListener("resize",updateMarker);

  let tapOrigin;
  document.addEventListener("click",event=>{
    const control=event.target.closest("button, a[href], summary");
    if(!control || control.disabled) return;
    const bounds=control.getBoundingClientRect();
    tapOrigin={
      x:Math.max(.15,Math.min(.85,(bounds.left+bounds.width/2)/innerWidth)),
      y:Math.max(.16,Math.min(.84,(bounds.top+bounds.height/2)/innerHeight)),
      time:performance.now()
    };
  },true);
  function scatter(source,celebrate=false){
    if(!source || motion.matches || !source.animate) return;
    const goodbye=document.createElement("div");
    goodbye.className="journey-dust";
    goodbye.setAttribute("aria-hidden","true");
    const fragment=document.createDocumentFragment();
    const controls=[...source.querySelectorAll("button, .first-steps>li, .setup-photo, .ready-clasp")]
      .map(node=>({node,rect:node.getBoundingClientRect()}))
      .filter(({rect})=>rect.width && rect.bottom>0 && rect.top<innerHeight)
      .slice(0,12);

    for(const {node,rect} of controls){
      if(node.matches("button")){
        const ghost=document.createElement("span");
        ghost.className="journey-ghost";
        ghost.textContent=node.textContent.trim();
        ghost.style.cssText=`left:${rect.left}px;top:${rect.top}px;width:${rect.width}px;height:${rect.height}px`;
        fragment.append(ghost);
      }
      for(let i=0;i<4;i++){
        const dust=document.createElement("i");
        dust.style.cssText=`left:${rect.left+rect.width*Math.random()}px;top:${rect.top+rect.height*Math.random()}px;--dx:${18+Math.random()*65}px;--dy:${-16-Math.random()*65}px;--size:${1+Math.random()*3}px;--delay:${i*24}ms`;
        fragment.append(dust);
      }
    }
    if(celebrate){
      goodbye.classList.add("journey-ignition");
      for(const [position,delay] of [[16,0],[50,45],[84,95]]){
        const flame=document.createElement("em");
        flame.className="journey-flame";
        flame.style.cssText=`--position:${position}%;--delay:${delay}ms`;
        fragment.append(flame);
      }
      for(let i=0;i<30;i++){
        const ember=document.createElement("b");
        const theta=(i/30)*Math.PI*2;
        const r=.22+Math.random()*.32;
        ember.textContent=i%5===0 ? "♡" : i%3===0 ? "✦" : "·";
        ember.style.cssText=`--dx:${Math.cos(theta)*r*innerWidth}px;--dy:${Math.sin(theta)*r*innerHeight}px;--size:${9+Math.random()*22}px;--delay:${i*5}ms`;
        fragment.append(ember);
      }
    }
    goodbye.append(fragment);
    document.body.append(goodbye);
    setTimeout(()=>goodbye.remove(),840);
  }

  let depthFlight;
  let routing=false;
  show=function(name,focus=true){
    if(routing){nativeShow(name,focus);return;}
    const before=activeScreen;
    if(name!==before && ["quick","setup","ready"].includes(before)) scatter(el(before),before==="ready" && name==="deck");
    routing=true;
    try{nativeShow(name,focus);}
    finally{routing=false;}
    if(before!==activeScreen && before==="entry") window.ZippyBrandIntro?.stop();
    if(before!==activeScreen && activeScreen==="entry") window.ZippyBrandIntro?.start();
    if(before===activeScreen || motion.matches) return;
    depthFlight?.cancel();
    if(activeScreen==="entry" || activeScreen==="intro") return;
    const surface=el(activeScreen);
    if(!surface?.animate) return;
    const direction=order.indexOf(activeScreen)>=order.indexOf(before) ? 1 : -1;
    const origin=tapOrigin && performance.now()-tapOrigin.time<650 ? tapOrigin : {x:.5,y:.45};
    const x=(.5-origin.x)*42+direction*9;
    const y=(.5-origin.y)*26;
    surface.style.transformOrigin=origin.x*100+"% "+origin.y*100+"%";
    depthFlight=surface.animate([
      {opacity:.42,transform:"perspective(1100px) translate3d("+x+"px,"+y+"px,-90px) rotateY("+direction*-4+"deg)"},
      {opacity:1,transform:"perspective(1100px) translate3d(0,0,0) rotateY(0)"}
    ],{duration:490,easing:"cubic-bezier(.16,.73,.2,1)"});
    depthFlight.onfinish=()=>surface.style.removeProperty("transform-origin");
  };

  function enter(progress){
    const stage=el("entry-zip");
    const {left,top,width,height}=stage.getBoundingClientRect();
    const opening=window.ZippyZipper.openingGeometry(width,height,progress,entryZoom(progress));
    reveal("entry","intro",stage,{...opening,viewportX:left+opening.x,viewportY:top+opening.y});
  }
  function openQuick(){
    if(activeScreen!=="intro" || el("intro").classList.contains("zip-diving")) return;
    const stage=el("intro").querySelector(".intro-inner");
    const button=el("intro-next").getBoundingClientRect();
    const rect=stage.getBoundingClientRect();
    const viewportX=button.left+button.width/2;
    const viewportY=button.top+button.height/2;
    scatter(el("intro"));
    reveal("intro","quick",stage,{x:viewportX-rect.left,y:viewportY-rect.top,viewportX,viewportY,rx:24,ry:18});
  }
  function reveal(from,to,stage,opening){
    const source=el(from);
    if(activeScreen!==from || source.classList.contains("zip-diving")) return;
    const destination=el(to);
    if(motion.matches || typeof destination.animate!=="function"){nativeShow(to);return;}
    const originX=opening.viewportX;
    const originY=opening.viewportY;
    const {width,height}=stage.getBoundingClientRect();
    const centerX=document.documentElement.clientWidth/2;
    const centerY=innerHeight/2;
    const dx=centerX-originX;
    const dy=centerY-originY;
    // The mask is fully opaque through 55% of its radius.
    const fullRadius=Math.hypot(centerX,centerY)*2.1;
    const glow=el("zip-portal-glow");
    const card=destination.querySelector(".quick-card,.intro-inner");

    depthFlight?.cancel();
    stage.style.transformOrigin=opening.x+"px "+opening.y+"px";
    source.classList.add("zip-diving");
    glow.style.left=originX+"px";
    glow.style.top=originY+"px";
    destination.inert=true;
    destination.classList.add("zip-destination");
    destination.hidden=false;

    const timing={duration:720,easing:"cubic-bezier(.32,.05,.18,1)",fill:"both"};
    const maskFrames=[
      [0,0,opening.rx*1.4,opening.ry*1.3,.82],
      [.24,.28,fullRadius*.19,fullRadius*.16,1],
      [.58,.74,fullRadius*.61,fullRadius*.62,1],
      [1,1,fullRadius,fullRadius,1]
    ].map(([offset,aim,rx,ry,opacity])=>{
      const position=(originX+dx*aim-rx)+"px "+(originY+dy*aim-ry)+"px";
      const size=2*rx+"px "+2*ry+"px";
      return {offset,maskPosition:position,maskSize:size,webkitMaskPosition:position,webkitMaskSize:size,opacity};
    });

    const flights=[
      destination.animate(maskFrames,timing),
      stage.animate([
        {transform:"translate(0,0) scale(1)",opacity:1},
        {offset:.45,transform:`translate(${dx*.61}px,${dy*.61}px) scale(${from==="entry" ? 2.65 : 1.12}) rotate(-2deg)`,opacity:.44},
        {transform:`translate(${dx}px,${dy}px) scale(${from==="entry" ? 4.4 : 1.20}) rotate(-3deg)`,opacity:0}
      ],timing),
      card.animate([
        {transform:`translate(${-dx*.80}px,${-dy*.80}px) scale(.28)`,opacity:.40},
        {offset:.50,transform:`translate(${-dx*.12}px,${-dy*.12}px) scale(.78)`,opacity:.88},
        {transform:"translate(0,0) scale(1)",opacity:1}
      ],timing),
      glow.animate([
        {transform:"translate(-50%,-50%) scale(.35)",opacity:.12},
        {offset:.32,transform:`translate(-50%,-50%) translate(${dx*.38}px,${dy*.38}px) scale(1.65)`,opacity:.85},
        {transform:`translate(-50%,-50%) translate(${dx}px,${dy}px) scale(3.45)`,opacity:0}
      ],timing)
    ];
    const heartPaths=[
      [-.39,-.23,13], [.42,-.13,18], [-.29,.13,18], [.33,.21,11],
      [-.47,.04,9], [.49,.02,11], [-.18,-.27,9], [.18,-.30,14]
    ];
    heartPaths.forEach(([side,rise,size],index)=>{
      const heart=document.createElement("span");
      heart.textContent=index%3===0 ? "♥" : "♡";
      heart.style.fontSize=size+"px";
      glow.append(heart);
      const flight=heart.animate([
        {transform:"translate(-50%,-50%) scale(.55)",opacity:0},
        {offset:.43,transform:`translate(${side*width*.18}px,${rise*height*.12}px) scale(1)`,opacity:.78},
        {transform:`translate(${side*width*.65}px,${rise*height*.43}px) scale(.72)`,opacity:0}
      ],{duration:420,delay:65+index*20,fill:"both",easing:"cubic-bezier(.2,.56,.32,1)"});
      flights.push(flight);
    });

    function finish(){
      const arrived=activeScreen===from;
      source.classList.remove("zip-diving");
      stage.style.removeProperty("transform-origin");
      destination.classList.remove("zip-destination");
      destination.inert=false;
      glow.replaceChildren();
      glow.removeAttribute("style");
      if(arrived){
        if(from==="entry") window.ZippyBrandIntro?.stop();
        nativeShow(to);
      }
      flights.forEach(flight=>flight.cancel());
    }
    flights[0].onfinish=finish;
  }
  window.ZippyJourney={enter,openQuick,scatter};

  const galleryPhoto=el("profile-view-photo");
  for(const id of ["gallery-prev","gallery-next"]){
    el(id).addEventListener("click",()=>{
      if(motion.matches || galleryPhoto.hidden || !galleryPhoto.animate) return;
      galleryPhoto.getAnimations().forEach(animation=>animation.cancel());
      const shift=id==="gallery-next" ? 13 : -13;
      galleryPhoto.animate([
        {opacity:.5,transform:"translateX("+shift+"px) scale(.972)"},
        {opacity:1,transform:"none"}
      ],{duration:320,easing:"cubic-bezier(.18,.74,.24,1)"});
    });
  }
}
