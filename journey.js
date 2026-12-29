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

  // Once someone has been inside, the opening leads back home instead of through the introduction again.
  let inside=false;
  const beyond=()=>inside && hasCompleteProfile() ? "home" : "intro";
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
    if(!["entry","intro","quick","setup"].includes(activeScreen)) inside=true;
    if(before!==activeScreen && before==="entry"){window.ZippyBrandIntro?.stop();window.PullzyArrival?.stop();}
    if(before!==activeScreen && activeScreen==="entry"){window.PullzyArrival?.start();window.ZippyBrandIntro?.start();}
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

  function openQuick(){
    if(activeScreen==="intro") reveal("intro","quick");
  }
  // The velvet rises like a curtain and the next page is already lying behind it, in its final place.
  function reveal(from,to){
    const core=window.PullzyPartingCore,source=el(from),destination=el(to);
    if(activeScreen!==from || source.classList.contains("zip-diving")) return;
    if(motion.matches || !source.animate){show(to);return;}
    depthFlight?.cancel();
    // Measured where it will stay, so nothing jumps when the curtain is gone.
    // The page on top steps out of the flow instead of being hidden: hiding would replay its entrance.
    // Home stands under the page's own header, which the opening otherwise hides.
    if(to==="home"){document.body.classList.remove("entry-open");document.body.classList.add("home-open");source.classList.add("is-over-home");}
    source.style.setProperty("position","absolute","important");destination.style.setProperty("animation","none");destination.hidden=false;
    const place=destination.getBoundingClientRect();
    for(const [key,value] of [["left",place.left],["top",place.top],["width",place.width],["height",place.height]]) destination.style[key]=value+"px";
    destination.inert=true;destination.classList.add("is-under");
    source.classList.add("zip-diving","is-parting");source.style.removeProperty("position");destination.style.removeProperty("animation");
    const box=source.getBoundingClientRect(),size={width:innerWidth,height:innerHeight},far=Math.max(innerWidth,innerHeight)*2;
    const edge=document.createElementNS("http://www.w3.org/2000/svg","svg"),lines=[0,1,2,3].map(()=>document.createElementNS(edge.namespaceURI,"path"));
    edge.id="parting-edge";edge.setAttribute("aria-hidden","true");edge.append(...lines);document.body.append(edge);
    // The zipper earns the full moment; a button is answered sooner.
    const pace=from==="entry" ? 1 : 1.4,easing="cubic-bezier(.2,.7,.2,1)",rising=[...destination.querySelectorAll(to==="intro" ? "#intro-title,.first-steps>li,#intro-next,.first-note" : to==="home" ? "#hero-title,.hero-copy>p,.hero-actions" : ".quick-card")];
    const scene=destination.querySelector(".first-scene img");
    scene?.animate([{transform:"scale(1.09)"},{transform:"none"}],{duration:core.total+500,easing,fill:"both"});
    rising.forEach((node,index)=>node.animate([{opacity:0,transform:"translateY(18px)"},{opacity:1,transform:"none"}],{duration:560/pace,delay:(260+index*70)/pace,easing,fill:"both"}));
    const began=performance.now();
    function paint(now){
      const time=Math.max(0,now-began)*pace;
      if(activeScreen!==from || time>=core.total){finish();return;}
      const gone=core.travel(time,size),hem=core.hem(time,size);
      source.style.translate="0 "+(-gone).toFixed(1)+"px";
      const cloth=[[-far,-far],[far,-far],[far,hem.at(-1)[1]-box.top+gone],...hem.map(([x,y])=>[x-box.left,y-box.top+gone]).reverse(),[-far,hem[0][1]-box.top+gone]];
      source.style.clipPath="polygon("+cloth.map(([x,y])=>x.toFixed(1)+"px "+y.toFixed(1)+"px").join(",")+")";
      const line="M"+hem.map(point=>point.map(value=>value.toFixed(1)).join(" ")).join("L");
      for(const node of lines) node.setAttribute("d",line);
      edge.style.opacity=core.edge(time);
      requestAnimationFrame(paint);
    }
    function finish(){
      const arrived=activeScreen===from;
      edge.remove();
      if(arrived && from==="entry") window.PullzyArrival?.stop();
      source.classList.remove("zip-diving","is-parting","is-over-home");source.style.removeProperty("clip-path");source.style.removeProperty("translate");
      destination.classList.remove("is-under");destination.inert=false;
      for(const key of ["left","top","width","height"]) destination.style.removeProperty(key);
      if(!arrived){destination.hidden=activeScreen!==to;return;}
      if(from==="entry") window.ZippyBrandIntro?.stop();
      nativeShow(to);
    }
    paint(began);
  }
  window.ZippyJourney={enter:()=>reveal("entry",beyond()),beyond,openQuick,scatter};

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
