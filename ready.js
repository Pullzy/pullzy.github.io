"use strict";

// "Ready to zip?" backdrop: tonight's people turn like a chandelier over candlelight. Pure decoration, so it is
// hidden from screen readers; it can be spun with a finger and stands still with reduced motion.
for(const [locale,copy] of Object.entries({
  tr:{readyUp:"Yukarı: beğen",readyDown:"Aşağı: geç",readyTonight:(count,city)=>"Bu akşam "+city+" askısında "+count+" kişi"},
  en:{readyUp:"Up: like",readyDown:"Down: pass",readyTonight:(count,city)=>count+" people on the "+city+" rail tonight"}
})) Object.assign(window.ZippySocial[locale],copy);

(()=>{
  const section=el("ready"),stage=el("ready-stage"),ring=el("ready-ring"),canvas=el("ready-lights"),context=canvas.getContext("2d");
  let cards=[],lights=[],size={width:0,height:0},angle=0,spin=0,drag=null,frame=0,last=0;
  const calm=.16;
  // Each light is drawn once: a candle disc with a bright rim, and a spark with a halo.
  const glows=["255,186,132","255,112,138","255,224,186","255,74,112"].map(hue=>{
    const make=stops=>{
      const sprite=document.createElement("canvas"),pen=sprite.getContext("2d");
      sprite.width=sprite.height=96;
      const glow=pen.createRadialGradient(48,48,0,48,48,48);
      for(const [at,alpha] of stops) glow.addColorStop(at,"rgba("+hue+","+alpha+")");
      pen.fillStyle=glow;pen.fillRect(0,0,96,96);
      return sprite;
    };
    return {disc:make([[0,.5],[.42,.62],[.5,.9],[.56,.22],[1,0]]),spark:make([[0,1],[.14,.95],[.24,.3],[1,0]])};
  });
  function fill(){
    const audience=[state.me?.audience || "all"].flat(),people=railPeople(audience);
    el("ready-tonight").textContent=t("readyTonight")(people.length,state.city?.name || citiesById.get(state.city?.id)?.[1] || "İzmir");
    ring.replaceChildren(...people.slice(0,9).map(person=>{
      const card=document.createElement("div");
      card.className="ready-card";
      const photo=document.createElement("img");
      photo.src=image(person.portrait || person.id);photo.alt="";photo.decoding="async";photo.draggable=false;
      card.append(photo);
      return card;
    }));
    cards=[...ring.children];
  }
  function measure(){
    const width=stage.clientWidth,height=stage.clientHeight,panel=section.querySelector(".ready-scene").offsetHeight;
    // The ring lives in the room above the panel; on a wide, low window it runs on behind it.
    const above=Math.max(150,height-panel-(width<600 ? 46 : 70)),card=Math.min(width<600 ? 150 : 210,above/1.62);
    size={width,height,x:width/2,y:above*.52,rx:Math.min(width*(width<600 ? .47 : .4),620),ry:Math.min(34,above*.1),card};
    stage.style.setProperty("--ready-card",card.toFixed(0)+"px");
    canvas.width=width;canvas.height=height;
    const count=Math.min(64,Math.round(width*height/11000));
    lights=Array.from({length:count},(_,i)=>{
      const near=Math.random();
      return {x:Math.random()*width,y:Math.random()*height,r:near>.72 ? 14+Math.random()*26 : 1+Math.random()*2.6,rise:4+Math.random()*13,
        phase:Math.random()*7,pace:.4+Math.random()*1.1,...glows[i%4],soft:near>.72};
    });
  }
  function paint(time){
    cards.forEach((card,index)=>{
      const at=angle+index/cards.length*Math.PI*2,depth=(Math.cos(at)+1)/2,scale=.5+depth*.5;
      const x=size.x+Math.sin(at)*size.rx,y=size.y+(depth-.5)*2*size.ry+Math.sin(time/1100+index)*3;
      card.style.transform="translate("+x.toFixed(1)+"px,"+y.toFixed(1)+"px) translate(-50%,-50%) scale("+scale.toFixed(3)+") rotate("+(Math.sin(time/900+index*1.7)*1.6-spin*2).toFixed(2)+"deg)";
      card.style.zIndex=String(Math.round(depth*100));
      card.style.setProperty("--dim",((1-depth)*.72).toFixed(3));
      card.style.setProperty("--sheen",(Math.sin(at)*130).toFixed(0)+"%");
    });
    context.clearRect(0,0,size.width,size.height);
    for(const light of lights){
      const glow=.45+.55*Math.sin(time/1000*light.pace+light.phase),alpha=light.soft ? .16+.24*Math.max(0,glow) : .3+.7*Math.max(0,glow);
      const reach=light.soft ? light.r*2 : light.r*5,x=light.x+Math.sin(time/2600+light.phase)*9;
      context.globalAlpha=alpha;
      context.drawImage(light.soft ? light.disc : light.spark,x-reach,light.y-reach,reach*2,reach*2);
    }
  }
  function run(now){
    if(activeScreen!=="ready"){frame=0;return;}
    const step=Math.min(.05,(now-last)/1000);
    last=now;
    if(!drag) spin+=(calm-spin)*Math.min(1,step*1.4);
    angle+=spin*step;
    for(const light of lights){light.y-=light.rise*step;if(light.y<-light.r){light.y=size.height+light.r;light.x=Math.random()*size.width;}}
    paint(now);
    frame=requestAnimationFrame(run);
  }
  function enter(){
    for(const key of ["like","pass"]) el("ready-"+key).src="assets/gifs/"+key+(motion.matches ? "-still" : "")+".webp";
    fill();measure();
    angle=0;spin=motion.matches ? 0 : 1.7;last=performance.now();
    cancelAnimationFrame(frame);frame=0;
    if(motion.matches) paint(0);
    else frame=requestAnimationFrame(run);
  }
  new MutationObserver(()=>{if(!section.hidden) enter();}).observe(section,{attributes:true,attributeFilter:["hidden"]});
  addEventListener("resize",()=>{if(!section.hidden){measure();if(!frame) paint(0);}});
  motion.addEventListener("change",()=>{if(!section.hidden) enter();});
  stage.addEventListener("pointerdown",event=>{if(!motion.matches){drag={id:event.pointerId,x:event.clientX,time:event.timeStamp};stage.setPointerCapture(event.pointerId);}});
  stage.addEventListener("pointermove",event=>{
    if(drag?.id!==event.pointerId) return;
    const dx=event.clientX-drag.x,dt=Math.max(8,event.timeStamp-drag.time);
    spin=Math.max(-5,Math.min(5,dx/size.rx/(dt/1000)));
    drag={id:drag.id,x:event.clientX,time:event.timeStamp};
  });
  for(const name of ["pointerup","pointercancel"]) stage.addEventListener(name,()=>{drag=null;});
})();
updateLanguage();
