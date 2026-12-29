"use strict";

// The love balloon in chat: a foil heart on a silk ribbon that bursts in the middle of the screen.
// The heart is a lit picture (araclar/balon/uret.py); ribbon, trail, burst and light are drawn here.
window.PullzyBalloon=(()=>{
  const core=window.PullzyBalloonCore,TAU=Math.PI*2;
  const heart=new Image();
  let warm=false;
  function warmUp(){
    if(warm) return;
    warm=true;heart.src="assets/heart-balloon.webp";
  }
  const sheet=(width,height=width)=>Object.assign(document.createElement("canvas"),{width:Math.ceil(width),height:Math.ceil(height)});
  // A soft light; many of these laid over each other make the trail and the bloom.
  function glow(colour,size=64){
    const node=sheet(size),pen=node.getContext("2d"),fill=pen.createRadialGradient(size/2,size/2,0,size/2,size/2,size/2);
    fill.addColorStop(0,"#fff6ea");fill.addColorStop(.16,colour);fill.addColorStop(.45,colour+"55");fill.addColorStop(1,colour+"00");
    pen.fillStyle=fill;pen.fillRect(0,0,size,size);
    return node;
  }
  // Each piece is cut from the picture of the heart and gets a lit edge.
  function cut(size){
    return core.pieces().map(piece=>{
      const xs=piece.points.map(point=>point[0]*size),ys=piece.points.map(point=>point[1]*size),left=Math.min(...xs)-2,top=Math.min(...ys)-2;
      const node=sheet(Math.max(...xs)-left+2,Math.max(...ys)-top+2),pen=node.getContext("2d"),middle=[piece.middle[0]*size,piece.middle[1]*size];
      pen.translate(-left,-top);
      pen.beginPath();
      // Edges bow outwards a little, like torn foil.
      piece.points.forEach((_,i)=>{
        const j=(i+1)%piece.points.length;
        if(!i) pen.moveTo(xs[0],ys[0]);
        const mid=[(xs[i]+xs[j])/2,(ys[i]+ys[j])/2];
        pen.quadraticCurveTo(mid[0]+(mid[0]-middle[0])*(i%2 ? .16 : -.1),mid[1]+(mid[1]-middle[1])*(i%2 ? .16 : -.1),xs[j],ys[j]);
      });
      pen.closePath();pen.save();pen.clip();
      pen.drawImage(heart,0,0,size,size);
      pen.globalCompositeOperation="source-atop";
      const shine=pen.createLinearGradient(left,top,left+node.width,top+node.height);
      shine.addColorStop(0,"#ffe9dc66");shine.addColorStop(.4,"#ffffff00");shine.addColorStop(1,"#2a041266");
      pen.fillStyle=shine;pen.fillRect(left,top,node.width,node.height);
      pen.restore();
      pen.globalCompositeOperation="source-atop";pen.lineWidth=1.6;pen.strokeStyle="#ffd9c4c0";pen.stroke();
      return {node,x:middle[0]-size/2,y:middle[1]-size/2,ox:middle[0]-left,oy:middle[1]-top,ring:piece.ring};
    });
  }

  async function fly(incoming){
    warmUp();
    await heart.decode().catch(()=>{});
    if(!heart.naturalWidth || activeScreen!=="chat") return;
    document.querySelector(".love-splash")?.remove();
    const effect=document.createElement("div"),canvas=document.createElement("canvas"),pen=canvas.getContext("2d");
    if(!pen) return;
    effect.className="love-splash"+(incoming ? " from-their-side" : "");
    effect.setAttribute("aria-hidden","true");
    effect.append(canvas);document.body.append(effect);
    const {width,height}=canvas.getBoundingClientRect(),density=Math.min(devicePixelRatio || 1,2),full=Math.min(330,Math.max(170,Math.min(width,height)*.52)),turn=incoming ? -1 : 1;
    canvas.width=Math.round(width*density);canvas.height=Math.round(height*density);
    pen.scale(density,density);
    const lights={rose:glow("#ff5f8c"),gold:glow("#ffb877"),pearl:glow("#ffe6d2")};
    const ribbon=Array.from({length:15},()=>({x:0,y:0,px:0,py:0})),trail=[],dust=[];
    let last=0,start=0,leg=-1,tilt=0,burst=null;

    function light(kind,x,y,size,alpha){
      if(alpha<=0 || size<=0) return;
      pen.globalAlpha=Math.min(1,alpha);pen.drawImage(lights[kind],x-size/2,y-size/2,size,size);
    }
    // Hangs from the knot and follows with its own weight.
    function pullRibbon(x,y,dt,size){
      const link=size*.075;
      for(const [i,node] of ribbon.entries()){
        if(!i){node.x=node.px=x;node.y=node.py=y;continue;}
        const vx=(node.x-node.px)*.93,vy=(node.y-node.py)*.93;
        node.px=node.x;node.py=node.y;node.x+=vx;node.y+=vy+1400*dt*dt;
      }
      for(let pass=0;pass<9;pass++) for(let i=1;i<ribbon.length;i++){
        const a=ribbon[i-1],b=ribbon[i],dx=b.x-a.x,dy=b.y-a.y,far=Math.hypot(dx,dy) || 1,off=(far-link)/far;
        if(i>1){a.x+=dx*off*.5;a.y+=dy*off*.5;b.x-=dx*off*.5;b.y-=dy*off*.5;}
        else{b.x-=dx*off;b.y-=dy*off;}
      }
    }
    function drawRibbon(size,time,alpha=1){
      // A flat silk band: it widens and narrows where it twists, with a lit and a shaded side.
      pen.globalAlpha=alpha;
      for(let i=1;i<ribbon.length;i++){
        const a=ribbon[i-1],b=ribbon[i],twist=Math.sin(i*.9+time*.006),wide=size*(.007+.014*Math.abs(twist));
        pen.lineCap="round";pen.lineWidth=wide+1.2;pen.strokeStyle="#4d0a22";pen.beginPath();pen.moveTo(a.x,a.y);pen.lineTo(b.x,b.y);pen.stroke();
        pen.lineWidth=wide;pen.strokeStyle=twist>0 ? "#ffc9ae" : "#c65a63";pen.beginPath();pen.moveTo(a.x,a.y);pen.lineTo(b.x,b.y);pen.stroke();
      }
      pen.globalAlpha=1;
    }
    function drawTrail(now,size){
      pen.globalCompositeOperation="lighter";
      for(let i=1;i<trail.length;i++){
        const a=trail[i-1],b=trail[i],age=(now-b.at)/420;
        if(b.leg!==a.leg || age>=1) continue;
        const wide=size*.34*(1-age),steps=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/9));
        for(let k=0;k<steps;k++){const u=k/steps;light("rose",a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u,wide,.17*(1-age));light("pearl",a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u,wide*.36,.2*(1-age));}
      }
      pen.globalCompositeOperation="source-over";
    }
    function drawDust(now,dt){
      pen.globalCompositeOperation="lighter";
      for(let i=dust.length-1;i>=0;i--){
        const bit=dust[i],age=(now-bit.at)/bit.life;
        if(age>=1){dust.splice(i,1);continue;}
        if(age<0) continue;
        bit.vx*=1-dt*bit.drag;bit.vy=bit.vy*(1-dt*bit.drag)+bit.fall*dt;
        bit.x+=bit.vx*dt;bit.y+=bit.vy*dt;
        light(bit.kind,bit.x,bit.y,bit.size*(1-age*.5),(1-age)*(.55+.45*Math.sin(now*.02+bit.seed)));
      }
      pen.globalCompositeOperation="source-over";pen.globalAlpha=1;
    }
    const spray=(x,y,vx,vy,life,size,at,fall=60,drag=1.6)=>dust.push({x,y,vx,vy,life,size,at,fall,drag,seed:Math.random()*9,kind:["gold","rose","pearl"][Math.floor(Math.random()*3)]});

    function drawBalloon(x,y,size,lean,squash){
      pen.save();pen.translate(x,y);pen.rotate(lean);pen.scale(squash,2-squash);
      pen.shadowColor="#3d0618b0";pen.shadowBlur=size*.12;pen.shadowOffsetY=size*.06*density;
      pen.drawImage(heart,-size/2,-size*.46,size,size);
      pen.restore();
    }
    function explode(now){
      const size=full*1.06;
      burst={at:now,size,
        pieces:cut(size).map(piece=>{
          const angle=Math.atan2(piece.y,piece.x)+(Math.random()-.5)*.5,pace=(420+Math.random()*560)*(1.25-piece.ring*.16);
          return {...piece,vx:Math.cos(angle)*pace,vy:Math.sin(angle)*pace-180,turn:0,spin:(Math.random()-.5)*13,flip:Math.random()*TAU,flips:4+Math.random()*9,life:1150+Math.random()*750};
        }),
        // Small balloons get out and rise, each on its own string.
        young:Array.from({length:15},(_,i)=>({x:(Math.random()-.5)*size*.5,y:(Math.random()-.5)*size*.3,vx:Math.cos(i*2.4)*(120+Math.random()*230),vy:Math.sin(i*2.4)*190-40,size:size*(.09+Math.random()*.15),sway:Math.random()*TAU,wait:Math.random()*120})),
        curls:Array.from({length:12},(_,i)=>({angle:i*TAU/12+Math.random()*.4,pace:260+Math.random()*340,size:size*(.12+Math.random()*.1),spin:(Math.random()-.5)*9,phase:Math.random()*TAU,gold:i%2}))};
      for(let i=0;i<120;i++){const angle=Math.random()*TAU,pace=120+Math.random()*760;spray(width/2,height/2,Math.cos(angle)*pace,Math.sin(angle)*pace,800+Math.random()*1100,5+Math.random()*13,now,210,1.9);}
      trail.length=0;
    }
    function drawBurst(now,dt){
      const age=now-burst.at,{size}=burst,cx=width/2,cy=height/2,wide=Math.hypot(width,height);
      // Light first: a warm bloom, then one thin wave that bends the light as it leaves.
      const bloom=Math.max(0,1-age/620);
      if(bloom){
        const fill=pen.createRadialGradient(cx,cy,0,cx,cy,wide*.62);
        fill.addColorStop(0,"rgba(255,240,226,"+(.92*bloom**2).toFixed(3)+")");fill.addColorStop(.2,"rgba(255,120,150,"+(.6*bloom).toFixed(3)+")");fill.addColorStop(.6,"rgba(150,18,60,"+(.42*bloom).toFixed(3)+")");fill.addColorStop(1,"rgba(70,8,30,"+(.2*bloom).toFixed(3)+")");
        pen.fillStyle=fill;pen.fillRect(0,0,width,height);
      }
      const wave=age/760;
      if(wave<1){
        const radius=wide*.56*(1-(1-wave)**3),thick=radius*.13+8,ring=pen.createRadialGradient(cx,cy,Math.max(0,radius-thick),cx,cy,radius+thick*.4),fade=(1-wave)**1.4;
        ring.addColorStop(0,"rgba(255,140,165,0)");ring.addColorStop(.62,"rgba(255,170,180,"+(.24*fade).toFixed(3)+")");ring.addColorStop(.72,"rgba(255,244,232,"+(.85*fade).toFixed(3)+")");ring.addColorStop(.8,"rgba(255,184,120,"+(.4*fade).toFixed(3)+")");ring.addColorStop(1,"rgba(255,120,150,0)");
        pen.globalCompositeOperation="lighter";pen.fillStyle=ring;pen.fillRect(0,0,width,height);pen.globalCompositeOperation="source-over";
      }
      for(const curl of burst.curls){
        const life=age/1500;
        if(life>=1) continue;
        const far=curl.pace*(1-(1-life)**2.4)*1.15,x=cx+Math.cos(curl.angle)*far,y=cy+Math.sin(curl.angle)*far+210*life*life;
        pen.save();pen.translate(x,y);pen.rotate(curl.angle+curl.spin*life);pen.globalAlpha=Math.min(1,(1-life)*2.2);pen.lineCap="round";
        // A curled ribbon: short strokes that change width and colour as it turns over.
        for(let i=0;i<16;i++){
          const at=k=>[(k/16-.5)*curl.size*2,Math.sin(k*.85+curl.phase+life*7)*curl.size*.26],over=Math.cos((i+.5)*.85+curl.phase+life*7),[ax,ay]=at(i),[bx,by]=at(i+1.15);
          pen.lineWidth=1.2+Math.abs(over)*curl.size*.075;pen.strokeStyle=curl.gold ? (over>0 ? "#ffdcb4" : "#a8623f") : (over>0 ? "#ff8aa2" : "#7d1231");
          pen.beginPath();pen.moveTo(ax,ay);pen.lineTo(bx,by);pen.stroke();
        }
        pen.restore();
      }
      for(const small of burst.young){
        const time=age-small.wait;
        if(time<0) continue;
        small.vx*=1-dt*2.1;small.vy+=(-150-small.vy)*dt*1.5;small.x+=small.vx*dt+Math.sin(small.sway+time*.004)*.5;small.y+=small.vy*dt;
        const grow=Math.min(1,time/220),fade=Math.min(1,Math.max(0,(core.end-core.impact-age)/560)),s=small.size*grow*(1+.06*Math.sin(time*.012));
        pen.save();pen.globalAlpha=fade;pen.translate(cx+small.x,cy+small.y);pen.rotate(Math.sin(small.sway+time*.004)*.22);
        pen.strokeStyle="#f7d3b2";pen.lineWidth=1.1;pen.beginPath();pen.moveTo(0,s*.42);pen.bezierCurveTo(s*.2,s*.8,-s*.22,s*1.05,Math.sin(time*.006)*s*.2,s*1.5);pen.stroke();
        pen.drawImage(heart,-s/2,-s/2,s,s);pen.restore();
      }
      for(const piece of burst.pieces){
        const life=age/piece.life;
        if(life>=1) continue;
        const slow=1-dt*1.7;
        piece.vx*=slow;piece.vy=piece.vy*slow+640*dt;piece.x+=piece.vx*dt;piece.y+=piece.vy*dt;piece.turn+=piece.spin*dt;piece.flip+=piece.flips*dt*Math.min(1,age/160);
        const face=age<60 ? 1 : Math.cos(piece.flip);
        pen.save();pen.globalAlpha=Math.min(1,(1-life)*2.4);pen.translate(cx+piece.x,cy+piece.y+size*.04);pen.rotate(piece.turn);pen.scale(face,1);
        pen.drawImage(piece.node,-piece.ox,-piece.oy);
        pen.restore();
      }
      pen.globalAlpha=1;
      drawDust(now,dt);
      if(age<260) light("pearl",cx,cy,size*(1.4+age*.01),(1-age/260));
      pen.globalAlpha=1;
    }

    function frame(now){
      if(!canvas.isConnected) return;
      if(activeScreen!=="chat"){effect.remove();return;}
      start ||= now;
      const time=now-start,dt=Math.min(.034,(now-(last || now-16))/1000);
      last=now;
      if(time>=core.end){effect.remove();return;}
      pen.setTransform(density,0,0,density,0,0);pen.globalAlpha=1;pen.clearRect(0,0,width,height);
      if(time<core.impact){
        const spot=core.at(time/core.impact),soon=core.at(Math.min(1,(time+16)/core.impact)),x=width*(.5+spot.x*turn),y=height*(.5+spot.y),size=full*spot.size;
        const vx=(soon.x-spot.x)*turn*width,vy=(soon.y-spot.y)*height;
        if(spot.leg!==leg){leg=spot.leg;for(const node of ribbon){node.x=node.px=x-vx*3;node.y=node.py=y+size*.5;}}
        // It leans into the turn and rights itself again.
        tilt+=(Math.max(-.42,Math.min(.42,vx/width*14))-tilt)*Math.min(1,dt*8);
        trail.push({x,y,at:now,leg});
        while(trail.length>40) trail.shift();
        if(spot.seen){
          for(let i=0;i<2;i++) spray(x+(Math.random()-.5)*size*.6,y+(Math.random()-.5)*size*.6,-vx*8+(Math.random()-.5)*60,-vy*8+(Math.random()-.5)*60,420+Math.random()*520,(3+Math.random()*9)*(.4+spot.size*.8),now);
          drawTrail(now,size);drawDust(now,dt);
          const knot=[x-Math.sin(tilt)*size*.44,y+Math.cos(tilt)*size*.42];
          pullRibbon(knot[0],knot[1],dt,size);drawRibbon(size,time);
          // Just before the middle it takes a breath, wide and tense.
          const tense=Math.max(0,(time/core.impact-.955)/.045);
          drawBalloon(x,y,size*(1+tense*.07),tilt,1+Math.sin(time*.009)*.018+tense*.06);
        }
      }else{
        if(!burst) explode(now);
        drawBurst(now,dt);
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  new MutationObserver(()=>{if(!el("chat").hidden) warmUp();}).observe(el("chat"),{attributes:true,attributeFilter:["hidden"]});
  return {fly};
})();
