"use strict";

for(const [locale,copy] of Object.entries({
  tr:{photoStep:(now,all)=>now+"/"+all,photoStepLabel:(now,all)=>"Fotoğraf "+now+" / "+all+". Sonrakini göster"},
  en:{photoStep:(now,all)=>now+"/"+all,photoStepLabel:(now,all)=>"Photo "+now+" of "+all+". Show the next one"}
})) Object.assign(window.ZippySocial[locale],copy);

// Discover: people hang from a ring of gilded cord. One is in front of you; the next hangs far across the ring, a faint
// shape that clears up while you pull. Only a decision turns the ring: the person in front goes round to the back on
// the left and the next one travels round the right side to the front. A sideways swipe shows more photos of whoever is in front.
window.PullzyRack=(()=>{
  const core=window.PullzyRackCore;
  const stage=el("rack"),answerLine=el("rack-hint");
  const cards=[],captions=profileElement.querySelectorAll(".profile-top,.profile-details");
  // `turned` is how far the ring has gone from its resting place, `pull` how far the zipper is, -1 to 1.
  let size={cx:0,rx:0,ry:0,y:0},turned=0,speed=0,target=0,sway=0,swaySpeed=0,pull=0,pullGoal=0,frame=0,last=0,leaving=null,travelling=false,entering=false,arriving=null,grab=null,dragged=false,answering=0;

  for(let slot=0;slot<core.places;slot++){
    const node=document.createElement("div");
    node.className="rack-card";
    node.innerHTML='<div class="rack-photo"><img alt="" draggable="false" decoding="sync"><img class="rack-before" alt="" aria-hidden="true" draggable="false" hidden></div>';
    stage.append(node);
    cards.push({node,img:node.querySelector("img"),before:node.querySelector(".rack-before"),slot,profile:null,shown:0});
  }
  const at=slot=>cards.find(card=>card.slot===slot);

  function measure(){
    const {clientWidth:width,clientHeight:height}=profileElement;
    if(!width || !height) return;
    // The photo runs on behind the details and dissolves there; --rack-bottom is where the details begin.
    const narrow=width<520,low=height<520,info=height<400 ? 112 : narrow ? 168 : 176,ry=low ? 27 : narrow ? 35 : 45,y=low ? 30 : narrow ? 40 : 56;
    // The photo hangs straight from the ring: its frame begins just under the cord.
    const wide=width*(narrow ? .775 : .66),drop=narrow ? 5 : 6,top=Math.round(y+ry+drop),cardWidth=Math.round(Math.min(wide,(height-top)/1.18));
    const photo=Math.round(Math.min(height-top-14,cardWidth*1.56));
    const cx=narrow ? cardWidth/2+width*.022 : Math.max(cardWidth/2+width*.04,width*.4),rx=narrow ? width*.45 : Math.min(width*.4,cardWidth*.8);
    size={cx,ry,y,rx};
    for(const [name,value] of Object.entries({"--rack-card":cardWidth,"--rack-photo":photo,"--rack-drop":drop,
      "--rack-left":cx-cardWidth/2,"--rack-top":top,"--rack-bottom":height-info})) profileElement.style.setProperty(name,Math.round(value)+"px");
    // The far half of the ring runs behind everyone, the near half in front of the frames.
    const half=side=>"M"+(cx-rx).toFixed(1)+" "+y+"A"+rx.toFixed(1)+" "+ry+" 0 0 "+side+" "+(cx+rx).toFixed(1)+" "+y;
    for(const path of stage.querySelectorAll(".rack-ring.is-far path")) path.setAttribute("d",half(1));
    for(const path of stage.querySelectorAll(".rack-ring.is-near path")) path.setAttribute("d",half(0));
    paint();
  }
  function paint(){
    const near=Math.abs(pull);
    for(const card of cards){
      const place=card.slot-turned,angle=core.angle(place),scale=core.scale(place),seen=core.presence(place,near);
      const inFront=Math.max(0,1-Math.abs(place)*4),x=size.cx+size.rx*Math.sin(angle),y=size.y+size.ry*Math.cos(angle)-pull*7*inFront;
      const {style}=card.node;
      card.node.hidden=!card.profile;
      style.transform="translate("+x.toFixed(1)+"px,"+y.toFixed(1)+"px) translateX(-50%) scale("+scale.toFixed(3)+") rotateZ("+(sway*(.5+scale*.5)).toFixed(2)+"deg)";
      style.zIndex=String(Math.round(scale*100));
      style.opacity=seen.toFixed(3);
      style.setProperty("--sheen",(Math.sin(angle)*150).toFixed(1)+"%");
      style.setProperty("--shade",Math.min(.5,(1-seen)*.75).toFixed(3));
      // Out of focus while far. In steps, so a phone does not blur anew every frame.
      const blur=card.slot===0 || leaving===card ? 0 : Math.round((1-seen)*Math.min(1,Math.max(0,place))*8)/2;
      if(card.blur!==blur){card.blur=blur;card.img.style.filter=blur ? "blur("+blur+"px)" : "";}
    }
    const words=answering ? "0.00" : (1-Math.min(1,Math.max(0,Math.abs(turned)-.06)*2.6)).toFixed(2);
    for(const part of captions) if(part.style.opacity!==words) part.style.opacity=words;
  }
  function run(now){
    const dt=Math.min(.032,(now-last)/1000 || .016);
    last=now;
    pull+=(pullGoal-pull)*Math.min(1,dt*14);
    // Two half steps keep the spring steady on slow phones.
    for(let i=0;i<2;i++){
      const half=dt/2,force=(target-turned)*(travelling ? 44 : 95)-speed*(travelling ? 12.5 : 15);
      speed+=force*half;turned+=speed*half;
      swaySpeed+=(-sway*70-swaySpeed*8+force*.3)*half;sway+=swaySpeed*half;
    }
    sway=Math.max(-6,Math.min(6,sway));
    const resting=Math.abs(target-turned)<.0015 && Math.abs(speed)<.01 && Math.abs(pullGoal-pull)<.004 && Math.abs(sway)<.04 && Math.abs(swaySpeed)<.2;
    if(resting) stand();
    paint();
    frame=resting || activeScreen!=="deck" ? 0 : requestAnimationFrame(run);
  }
  function stand(){
    turned=target;pull=pullGoal;speed=sway=swaySpeed=0;
    if(!leaving) travelling=false;
  }
  function wake(){
    if(frame) return;
    if(motion.matches){stand();paint();return;}
    last=performance.now();
    frame=requestAnimationFrame(run);
  }
  function hang(card,profile){
    card.profile=profile;
    card.shown=0;
    clear(card);
    if(!profile) return;
    const source=image(profile.portrait || profile.id);
    if(card.img.getAttribute("src")!==source) card.img.src=source;
    if(!motion.matches) card.node.lastElementChild.animate?.([{opacity:0},{opacity:1}],{duration:420,easing:"ease-out"});
  }

  // Follows the zipper while it is held: the next person clears up and the ring gives a little. Zero lets both go back.
  function turn(progress){
    if(leaving) return;
    pullGoal=progress;
    target=motion.matches ? 0 : Math.abs(progress)*.05;
    wake();
  }
  // Decided. Like or pass, the ring turns the same way and brings the person you saw waiting.
  function commit(){
    grab=null;
    arriving=at(1).profile?.id || null;
    leaving=at(0);
    travelling=true;
    target=1;
    wake();
    return motion.matches ? 0 : 430;
  }
  function next(){return arriving;}
  function settle(){
    leaving.profile=null;
    for(const card of cards) card.slot=core.wrap(card.slot-1);
    turned-=1;
    target=0;leaving=null;
  }
  function deal(current,available){
    const swung=Boolean(leaving);
    if(leaving) settle();
    arriving=null;
    const known=new Set(available.map(profile=>profile.id));
    for(const card of cards) if(card.profile && !known.has(card.profile.id)) card.profile=null;
    let from=entering ? -1 : 0;
    if(at(0).profile?.id!==current.id){
      const elsewhere=cards.find(card=>card.profile?.id===current.id);
      if(elsewhere) elsewhere.profile=null;
      if(at(0).profile && !swung && !entering){
        // Someone came back: the ring turns the other way and whoever was in front waits next.
        for(const card of cards) card.slot=core.wrap(card.slot+1);
        from=1;
      }else if(!swung) from=-1;
      hang(at(0),current);
    }
    if(from){turned=motion.matches ? 0 : from;target=0;speed=0;travelling=!motion.matches;}
    entering=false;
    const used=new Set(cards.map(card=>card.profile?.id)),faces=new Set(cards.map(card=>card.profile?.portrait));
    const spare=available.filter(profile=>!used.has(profile.id));
    for(const card of cards.filter(card=>!card.profile).sort((a,b)=>a.slot-b.slot)){
      if(!spare.length) break;
      // Prefer a face that is not already on the ring; someone who liked you comes first.
      const index=isIncomingReady(spare[0].id) ? 0 : spare.findIndex(profile=>!faces.has(profile.portrait));
      const [profile]=spare.splice(Math.max(0,index),1);
      faces.add(profile.portrait);
      hang(card,profile);
    }
    front();
    if(!size.rx) measure();
    paint();
    wake();
  }
  function front(){
    for(const card of cards){
      const active=card.slot===0;
      card.node.classList.toggle("is-front",active);
      card.img.id=active ? "profile-photo" : "";
      card.img.alt=active ? card.profile?.name || "" : "";
      if(active) card.node.removeAttribute("aria-hidden");
      else card.node.setAttribute("aria-hidden","true");
    }
    counter();ahead();
  }

  // The person's own photos. The new one is put in place at once and the old one dissolves above it, so whatever
  // happens to the finger there is always one whole photo on show.
  const album=card=>card.profile?.photos || [];
  function counter(){
    const card=at(0),all=album(card).length,button=el("photo-step");
    button.hidden=all<2;
    if(all<2) return;
    button.textContent=t("photoStep")(card.shown+1,all);
    button.setAttribute("aria-label",t("photoStepLabel")(card.shown+1,all));
  }
  function ahead(){
    const card=at(0);
    for(const side of [1,-1]){const near=album(card)[card.shown+side];if(near) new Image().src=image(near.src);}
  }
  function clear(card){
    clearTimeout(card.timer);
    card.fade?.cancel();
    card.fade=null;
    card.before.hidden=true;
  }
  // `by` is 1 for the next photo; the counter goes round, a swipe stops at either end.
  function flip(by,round=false){
    const card=at(0),count=album(card).length;
    if(count<2 || leaving) return;
    let index=card.shown+by;
    if(round) index=(index+count)%count;
    if(!album(card)[index]) return;
    clear(card);
    card.before.src=card.img.src;
    card.shown=index;
    if(!motion.matches && card.before.animate){
      const fade=()=>{
        clearTimeout(card.timer);
        card.img.removeEventListener("load",fade);
        if(card.shown!==index || card.before.hidden || card.fade) return;
        card.fade=card.before.animate([{opacity:1},{opacity:0}],{duration:300,easing:"ease-out",fill:"forwards"});
        card.timer=setTimeout(()=>clear(card),320);
      };
      card.before.hidden=false;
      card.img.addEventListener("load",fade);
      card.timer=setTimeout(fade,600);
    }
    card.img.src=image(album(card)[index].src);
    counter();ahead();
  }
  stage.addEventListener("pointerdown",event=>{
    dragged=false;grab=null;
    if(event.isPrimary && event.button===0 && activeScreen==="deck" && !input && event.target.closest(".is-front .rack-photo")) grab={id:event.pointerId,x:event.clientX,y:event.clientY};
  });
  stage.addEventListener("pointermove",event=>{
    if(grab?.id!==event.pointerId) return;
    const dx=event.clientX-grab.x,dy=event.clientY-grab.y,move=core.swipe(dx,dy);
    // Any real movement means this was not a tap on the photo.
    if(Math.max(Math.abs(dx),Math.abs(dy))>=10) dragged=true;
    if(!move) return;
    grab=null;
    if(move!=="page") flip(move==="next" ? 1 : -1);
  });
  for(const end of ["pointerup","pointercancel"]) stage.addEventListener(end,()=>{grab=null;});
  stage.addEventListener("click",event=>{
    if(dragged){dragged=false;return;}
    if(!leaving && at(0).profile && at(0).node.contains(event.target)) openProfileDetails();
  });
  el("photo-step").addEventListener("click",()=>flip(1,true));
  el("deck").addEventListener("keydown",event=>{
    if(!["ArrowLeft","ArrowRight"].includes(event.key) || event.altKey || event.ctrlKey || event.metaKey ||
      event.target.closest("input,textarea,select,dialog")) return;
    event.preventDefault();
    flip(event.key==="ArrowRight" ? 1 : -1);
  });

  // The answer to a move stands where the details were, until the next person has arrived.
  function answer(nodes){
    clearTimeout(answering);
    answerLine.replaceChildren(...nodes);
    answerLine.hidden=false;
    answering=setTimeout(()=>{answering=0;answerLine.hidden=true;paint();},950);
    paint();
  }
  function enter(){
    grab=null;leaving=null;arriving=null;target=0;speed=0;pull=pullGoal=0;entering=true;
    clearTimeout(answering);answering=0;answerLine.hidden=true;
  }
  // Only a person who is still far away blocks a vote.
  const busy=()=>travelling && Math.abs(target-turned)>.3;
  new ResizeObserver(measure).observe(profileElement);
  return {turn,commit,next,deal,enter,busy,flip,answer};
})();
updateLanguage();
