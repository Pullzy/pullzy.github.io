"use strict";

// Match scene. The timeline lives in match-core.js; this file hangs the two cards and plays it once.
for(const [locale,copy] of Object.entries({
  tr:{matchSkip:"Geçmek için dokun"},
  en:{matchSkip:"Tap to skip"}
})) Object.assign(window.ZippySocial[locale],copy);

window.PullzyMatch=(()=>{
  const core=window.PullzyMatchCore;
  const screen=el("cinema"),stage=el("match-stage"),copy=el("match-copy"),skip=el("match-skip");
  stage.innerHTML='<svg class="match-rail" aria-hidden="true"><defs>'+
    '<linearGradient id="match-metal" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#a8705a"/><stop offset=".3" stop-color="#ffe9d0"/><stop offset=".52" stop-color="#d99a78"/><stop offset=".74" stop-color="#fff3e2"/><stop offset="1" stop-color="#b57861"/></linearGradient>'+
    '<linearGradient id="match-gem" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ff9fae"/><stop offset=".45" stop-color="#c22a4c"/><stop offset="1" stop-color="#5c0c22"/></linearGradient>'+
    '<linearGradient id="match-light"><stop stop-color="#e79a86" stop-opacity=".25"/><stop offset=".32" stop-color="#ffd9bb"/><stop offset=".5" stop-color="#fffaf1"/><stop offset=".68" stop-color="#ffd9bb"/><stop offset="1" stop-color="#e79a86" stop-opacity=".25"/></linearGradient>'+
    '</defs><path class="match-ring-halo"/><path class="match-ring"/></svg>'+
    '<svg class="match-rail is-front" aria-hidden="true"><path class="match-ring-halo"/><path class="match-ring"/></svg>'+
    '<canvas class="match-zip" aria-hidden="true"></canvas>'+
    '<svg class="match-ruby" viewBox="0 0 32 40" aria-hidden="true"><path fill="url(#match-gem)" stroke="#ffe0c6" stroke-width="1.2" stroke-linejoin="round" d="M8 3h16l6 10-14 24L2 13Z"/>'+
    '<path fill="none" stroke="#ffd3c4" stroke-width=".7" opacity=".7" d="M2 13h28M8 3l3 10 5 24 5-24 3-10M11 13l5-10 5 10"/><path fill="#fff" opacity=".5" d="m9 4.5 5 0-3.5 7.500H4.500Z"/></svg>';
  const card=side=>{
    const node=document.createElement("figure");
    node.className="match-card is-"+side;
    node.innerHTML='<div class="match-swing"><div class="rack-photo"><img alt="" draggable="false"><b aria-hidden="true"></b><figcaption><span></span><small></small></figcaption></div></div>';
    stage.append(node);
    return {node,swing:node.firstElementChild,img:node.querySelector("img"),initial:node.querySelector("b"),
      name:node.querySelector("span"),label:node.querySelector("small")};
  };
  const mine=card("mine"),theirs=card("theirs");
  const canvas=stage.querySelector("canvas"),ruby=stage.querySelector(".match-ruby");
  let zipper=null,size=null,frame=0,started=0,moment=core.total,lastZip=1,ignite=null,settleTimer=0;

  function fill(target,name,src,label=""){
    if(src && target.img.getAttribute("src")!==src) target.img.src=src;
    if(!src) target.img.removeAttribute("src");
    target.img.hidden=!src;
    target.initial.textContent=src ? "" : Array.from(name)[0]?.toLocaleUpperCase(state.locale) || "";
    target.name.textContent=name;
    target.label.textContent=label;
  }
  function render(person){
    const own=state.me?.matchPhoto;
    fill(mine,state.me?.name || "Pullzy",own?.startsWith("data:image/jpeg;base64,") ? own : "");
    fill(theirs,person.name,image(person.portrait || person.id),t("botLabel"));
  }

  function measure(){
    const width=stage.clientWidth;
    if(!width) return;
    const narrow=width<520,ry=narrow ? 17 : 24,y=narrow ? 24 : 32;
    const band=narrow ? 120 : 175,scale=Math.max(.62,band/250),edge=14*scale;
    const photo=Math.round(Math.max(130,Math.min(innerHeight*(innerHeight<680 ? .25 : .33),(Math.min(width,620)/2-edge-19)*1.34)));
    const cardWidth=Math.round(Math.min(width/2-edge-19,photo/1.24));
    const reach=cardWidth/2+edge,rx=Math.max(reach*1.32,Math.min(width*.34,300)),cx=width/2;
    const drop=8,top=y+ry+drop;
    size={cx,y,ry,rx,photo,rest:Math.asin(reach/rx),lean:Math.atan(28*scale/photo)*180/Math.PI};
    size.drop=ry*(1-Math.cos(size.rest));
    for(const [name,value] of Object.entries({"--match-card":cardWidth,"--rack-photo":photo,"--rack-drop":drop,
      "--match-height":top+photo+18,"--match-ruby":y+ry,"--match-band":band,"--match-zip-top":top+6,"--match-zip-height":photo-size.drop-2}))
      screen.style.setProperty(name,Math.round(value)+"px");
    const [back,front]=stage.querySelectorAll(".match-rail");
    const ring="M"+(cx-rx)+" "+y+"a"+rx+" "+ry+" 0 1 0 "+rx*2+" 0a"+rx+" "+ry+" 0 1 0 "+-rx*2+" 0";
    const near="M"+(cx-rx)+" "+y+"A"+rx+" "+ry+" 0 0 0 "+(cx+rx)+" "+y;
    for(const path of back.querySelectorAll("path")) path.setAttribute("d",ring);
    for(const path of front.querySelectorAll("path")) path.setAttribute("d",near);
    paint(moment);
  }
  function hang(target,angle,side,pose){
    // Depth is measured from the resting place, so both cards end at full size.
    const depth=Math.max(0,(1-Math.cos(angle))/2-(1-Math.cos(size.rest))/2*(1-pose.open));
    const {style}=target.node,x=size.cx+size.rx*Math.sin(angle),y=size.y+size.ry*Math.cos(angle);
    style.transform="translate("+x.toFixed(1)+"px,"+y.toFixed(1)+"px) translateX(-50%) scale("+((1-depth*.52)*pose.zoom).toFixed(3)+
      ") perspective(900px) rotateY("+(Math.sin(angle)*34*pose.open).toFixed(2)+"deg) rotateZ("+pose.sway.toFixed(2)+"deg)";
    style.zIndex=String(Math.round((1-depth)*100));
    style.setProperty("--shade",Math.min(.82,depth*1.5).toFixed(3));
    style.setProperty("--sheen",(Math.sin(angle)*150*pose.open).toFixed(1)+"%");
    target.swing.style.transform="rotate("+(side*size.lean*pose.lean).toFixed(2)+"deg)";
  }
  function paint(ms){
    if(!size) return;
    moment=ms;
    const pose=core.frame(ms,size.rest);
    hang(mine,pose.mine,-1,pose);
    hang(theirs,pose.theirs,1,pose);
    const near=Math.max(0,1-pose.open*2.5);
    (zipper?.canvas || canvas).style.opacity=near.toFixed(3);
    ruby.style.setProperty("--glow",Math.max(.25*near,pose.zip).toFixed(3));
    if(near){
      zipper ||= new window.ZippyZipper(canvas);
      zipper.draw(pose.zip,"match",ms/1000,{cinematic:true,reducedMotion:motion.matches || pose.sealed});
    }
    return pose;
  }

  function seal(){
    const fire=ignite;
    ignite=null;
    screen.classList.add("is-sealed");
    screen.classList.remove("is-meeting");
    fire?.();
  }
  // The buttons take no taps for a moment, so a double tap that skips cannot also open the chat.
  function finish(){
    cancelAnimationFrame(frame);
    frame=0;
    paint(core.total);
    if(ignite) seal();
    clearTimeout(settleTimer);
    settleTimer=setTimeout(()=>{
      const holding=document.activeElement===skip || document.activeElement===document.body;
      copy.inert=false;
      skip.hidden=true;
      if(holding && activeScreen==="cinema") el("match-chat").focus({preventScroll:true});
    },320);
  }
  function stop(){
    cancelAnimationFrame(frame);
    clearTimeout(settleTimer);
    frame=0;
    ignite=null;
    copy.inert=false;
    skip.hidden=true;
    screen.classList.remove("is-meeting","is-sealed");
  }
  function run(now){
    if(activeScreen!=="cinema"){stop();return;}
    const pose=paint(now-started);
    if(pose.zip!==lastZip) softZipMotion(lastZip,pose.zip);
    lastZip=pose.zip;
    if(pose.sealed && ignite) seal();
    if(pose.done){finish();return;}
    frame=requestAnimationFrame(run);
  }
  function play(onSeal){
    stop();
    ignite=onSeal;
    measure();
    copy.inert=true;
    if(motion.matches){finish();return;}
    screen.classList.add("is-meeting");
    skip.hidden=false;
    skip.focus({preventScroll:true});
    lastZip=0;
    paint(0);
    started=performance.now();
    frame=requestAnimationFrame(run);
  }

  // A key still held from the pull must not skip the scene it has just started.
  skip.addEventListener("keydown",event=>{if(event.repeat) event.preventDefault();});
  skip.addEventListener("click",()=>{if(frame && performance.now()-started>250) finish();});
  screen.addEventListener("keydown",event=>{if(event.key==="Escape" && frame) finish();});
  motion.addEventListener("change",()=>{if(motion.matches && frame) finish();});
  new ResizeObserver(measure).observe(stage);
  addEventListener("resize",()=>{if(activeScreen==="cinema") measure();});
  return {render,play};
})();
updateLanguage();
