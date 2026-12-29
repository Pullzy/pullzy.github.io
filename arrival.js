"use strict";

// Films the arrival of the zipper and then hands the very same zipper to your finger: one 3D scene, no cut between the two.
// The story lives in arrival-core.js. Without WebGL, or on a device too slow for it, the drawn zipper of zipper.js stays.
for(const [locale,copy] of Object.entries({
  tr:{arWords:["İki taraf.","Tek bir hareket.","Gerisi sende."],arSkip:"Geç"},
  en:{arWords:["Two sides.","One pull.","The rest is yours."],arSkip:"Skip"},
  de:{arWords:["Zwei Seiten.","Eine Bewegung.","Der Rest liegt bei dir."],arSkip:"Überspringen"},
  fr:{arWords:["Deux côtés.","Un seul geste.","Le reste est à toi."],arSkip:"Passer"},
  es:{arWords:["Dos lados.","Un solo gesto.","El resto es tuyo."],arSkip:"Saltar"},
  it:{arWords:["Due lati.","Un solo gesto.","Il resto è tuo."],arSkip:"Salta"},
  pt:{arWords:["Dois lados.","Um só gesto.","O resto é contigo."],arSkip:"Saltar"}
})) if(window.ZippySocial[locale]) Object.assign(window.ZippySocial[locale],copy);

window.PullzyArrival=(()=>{
  const core=window.PullzyArrivalCore,{cut,mix,soft,part}=core,entry=el("entry"),film=el("arrival"),line=el("arrival-line"),cover=el("arrival-cover"),stage=el("entry-zip"),seenKey="pullzy-arrival";
  let world=null,frame=0,mode="waiting",began=0,progress=0,pulledAt=-9,held=null,speed=0,last=0,slow=[];
  const seen=()=>{try{return Boolean(localStorage.getItem(seenKey));}catch{return false;}};
  const remember=()=>{try{localStorage.setItem(seenKey,"1");}catch{}};
  const here=()=>activeScreen==="entry" && !document.hidden;

  function build(T,canvas){
    const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:"high-performance"});
    renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.62;
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(core.view,1,.05,100);scene.background=new T.Color("#050103");
    // A dark studio with a few thin light boxes: this is what the metal reflects.
    const studio=new T.Scene();studio.background=new T.Color("#070203");
    for(const [w,h,x,y,z,color,power] of [[2.6,9,-6,1,3,"#ffe0cc",4.4],[1.6,9,6,0,2.5,"#f2b3a2",3.2],[8,2.2,0,6,2,"#ffdcc0",4.2],[6,3,0,-6,1,"#7a1238",5],[4.8,2.6,1.3,2.5,7,"#ffd9c6",2],[6,2.4,-1,-3.6,7,"#a8506a",.7],[9,5,0,0,-8,"#5a0f2c",1.2]]){
      const box=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(power),side:T.DoubleSide}));
      box.position.set(x,y,z);box.lookAt(0,0,0);studio.add(box);
    }
    const mapper=new T.PMREMGenerator(renderer);scene.environment=mapper.fromScene(studio,.02).texture;mapper.dispose();
    // Fine vertical brushing, so the flat faces read as metal and not as plastic.
    const grain=document.createElement("canvas");grain.width=grain.height=256;
    {const x=grain.getContext("2d");let line=11;for(let i=0;i<256;i++){line=line*48271%2147483647;const v=226+line%29;x.fillStyle="rgb("+v+","+v+","+v+")";x.fillRect(i,0,1,256);}}
    const brushed=new T.CanvasTexture(grain);brushed.wrapS=brushed.wrapT=T.RepeatWrapping;brushed.repeat.set(2.6,1);
    const gold=new T.MeshPhysicalMaterial({color:"#d9a593",metalness:1,roughness:.35,roughnessMap:brushed}),rose=new T.MeshStandardMaterial({color:"#c98a80",metalness:1,roughness:.4});
    const cloth=new T.MeshPhysicalMaterial({color:"#3a0a1c",roughness:.92,sheen:1,sheenColor:new T.Color("#c83a62"),sheenRoughness:.4,side:T.DoubleSide});
    const folds=new T.PlaneGeometry(30,34,150,170),spot=folds.attributes.position;
    for(let i=0;i<spot.count;i++){const x=spot.getX(i),y=spot.getY(i);spot.setZ(i,.42*Math.sin(x*1.15+.5*Math.sin(y*.32)+.06*y)+.16*Math.sin(x*2.7-y*.21+1)+.1*Math.sin(y*.55+x*.4));}
    folds.computeVertexNormals();
    const velvet=new T.Mesh(folds,new T.MeshPhysicalMaterial({color:"#2b0614",roughness:.95,sheen:1,sheenColor:new T.Color("#b12a54"),sheenRoughness:.36}));scene.add(velvet);
    // Cloth keeps its own, much weaker share of the studio light, so it stays dark behind the metal.
    velvet.material.envMap=cloth.envMap=scene.environment;
    const sweep=new T.SpotLight("#ffd2b8",0,40,.42,.9,1.2),key=new T.PointLight("#ff4f86",0,22,1.6),rim=new T.PointLight("#ffcfae",0,20,1.5);scene.add(sweep,sweep.target,key,rim);
    // Flat faces get slightly domed normals, so light runs over them as over polished metal.
    const dome=(shape,kx,ky)=>{
      const normal=shape.attributes.normal,place=shape.attributes.position,v=new T.Vector3();
      for(let i=0;i<normal.count;i++) if(Math.abs(normal.getZ(i))>.98){const s=Math.sign(normal.getZ(i));v.set(place.getX(i)*kx,place.getY(i)*ky,1).normalize();normal.setXYZ(i,v.x,v.y,v.z*s);}
      return shape;
    };
    const drawn=(kind,steps)=>{const shape=new T[kind]();for(const [name,...values] of steps) shape[name](...values);return shape;};
    // Machined, not moulded: straight edges, flat chamfers and a raised rim, so every edge catches its own line of light.
    const polygon=(kind,points)=>drawn(kind,points.map(([x,y],index)=>[index ? "lineTo" : "moveTo",x,y]));
    const plateOf=(shape,depth,cut,z,steps=1)=>{const made=new T.Mesh(dome(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelThickness:cut,bevelSize:cut,bevelOffset:-cut,bevelSegments:steps,curveSegments:28}),.62,.3),gold);made.position.z=z;return made;};
    const outline=by=>{const n=.3-by,w=.56-by,c=by*.42;return [[-n,1.06-by],[n,1.06-by],[n,.5+c],[w,.2+c],[w,-.84+c],[.36-c,-1.06+by],[-.36+c,-1.06+by],[-w,-.84+c],[-w,.2+c],[-n,.5+c]];};
    const heart=(k,o)=>drawn("Path",[["moveTo",0,o-.4*k],["lineTo",-.4*k,o+.02*k],["bezierCurveTo",-.52*k,o+.17*k,-.42*k,o+.42*k,-.21*k,o+.41*k],["bezierCurveTo",-.1*k,o+.4*k,-.03*k,o+.32*k,0,o+.23*k],
      ["bezierCurveTo",.03*k,o+.32*k,.1*k,o+.4*k,.21*k,o+.41*k],["bezierCurveTo",.42*k,o+.42*k,.52*k,o+.17*k,.4*k,o+.02*k],["lineTo",0,o-.4*k]]);
    const asShape=path=>new T.Shape(path.getPoints(28)),slot=grow=>polygon("Path",[[-.14-grow,.66-grow],[-.14-grow,.9+grow],[.14+grow,.9+grow],[.14+grow,.66-grow]]);
    const tab=polygon("Shape",outline(0)),frame=polygon("Shape",outline(0)),ring=asShape(heart(1.02,-.34));
    tab.holes.push(heart(.8,-.34),slot(0));frame.holes.push(polygon("Path",outline(.085)));ring.holes.push(heart(.8,-.34));
    const pull=new T.Group(),tag=new T.Group();tag.add(plateOf(tab,.05,.03,0),plateOf(frame,.05,.022,.085),plateOf(ring,.05,.02,.085));tag.position.y=-.78;pull.add(tag);pull.position.z=.36;
    const body=polygon("Shape",[[-.6,.56],[.6,.56],[.7,.42],[.7,.12],[.46,-.5],[.36,-.6],[-.36,-.6],[-.46,-.5],[-.7,.12],[-.7,.42]]);
    const front=plateOf(body,.06,.075,.1),back=plateOf(body,.06,.075,-.32);
    // The bridge that holds the tag: a square staple, one leg through its slot.
    const staple=polygon("Shape",[[.02,0],[.02,.4],[.1,.5],[.4,.5],[.48,.4],[.48,0],[.37,0],[.37,.37],[.13,.37],[.13,0]]),bridge=new T.Mesh(new T.ExtrudeGeometry(staple,{depth:.15,bevelEnabled:true,bevelThickness:.022,bevelSize:.02,bevelOffset:-.02,bevelSegments:1}),gold);
    // Its profile lies along the zipper (y) and stands towards you (z).
    bridge.geometry.applyMatrix4(new T.Matrix4().set(0,0,1,-.075, -1,0,0,.4, 0,1,0,0, 0,0,0,1));bridge.position.z=.16;
    const clasp=new T.Group();clasp.add(pull,front,back,bridge);scene.add(clasp);
    // One cast tooth: square foot around the cord, a narrow neck and a blunt head with a raised pad that locks between its neighbours.
    const joined=parts=>{
      const made=new T.BufferGeometry();
      for(const name of ["position","normal","uv"]){
        const all=parts.map(part=>part.attributes[name]),size=all[0].itemSize,values=new Float32Array(all.reduce((sum,one)=>sum+one.array.length,0));
        let from=0;for(const one of all){values.set(one.array,from);from+=one.array.length;}
        made.setAttribute(name,new T.BufferAttribute(values,size));
      }
      parts.forEach(part=>part.dispose());return made;
    };
    const cast=(points,depth,cut,z)=>{const made=dome(new T.ExtrudeGeometry(polygon("Shape",points),{depth,bevelEnabled:true,bevelThickness:cut,bevelSize:cut,bevelOffset:-cut,bevelSegments:1}),.9,3.4);made.translate(0,0,z);return made;};
    const rows=74,gap=.2,low=-rows*gap/2,tooth=joined([
      cast([[-.27,-.076],[-.05,-.076],[-.015,-.05],[.05,-.05],[.075,-.062],[.2,-.062],[.235,-.034],[.235,.034],[.2,.062],[.075,.062],[.05,.05],[-.015,.05],[-.05,.076],[-.27,.076]],.17,.016,-.1),
      cast([[.09,-.036],[.19,-.036],[.21,-.018],[.21,.018],[.19,.036],[.09,.036]],.03,.012,.075),
      cast([[.09,-.036],[.19,-.036],[.21,-.018],[.21,.018],[.19,.036],[.09,.036]],.03,.012,-.135)]);
    const teeth=new T.InstancedMesh(tooth,rose,rows*2);teeth.frustumCulled=false;
    // Woven tape with a cord along the teeth and a line of stitches further out.
    const cloths=document.createElement("canvas");cloths.width=256;cloths.height=64;
    {const x=cloths.getContext("2d");x.fillStyle="#8c8c8c";x.fillRect(0,0,256,64);
      for(let r=0;r<16;r++) for(let c=0;c<64;c++){x.fillStyle=(r+c)%4<2 ? "#b4b4b4" : "#5c5c5c";x.fillRect(c*4,r*4,3,3);}
      x.fillStyle="#ffd9b8";x.fillRect(168,8,7,38);x.fillStyle="#303030";x.fillRect(162,0,4,64);x.fillRect(177,0,4,64);}
    const weave=new T.CanvasTexture(cloths);weave.wrapT=T.RepeatWrapping;weave.repeat.set(1,80);weave.anisotropy=8;cloth.map=cloth.bumpMap=weave;cloth.bumpScale=2.5;
    const tapes=[-1,1].map(side=>{const made=new T.Mesh(new T.PlaneGeometry(1,1,6,120),cloth);made.frustumCulled=false;const uv=made.geometry.attributes.uv;if(side<0) for(let i=0;i<uv.count;i++) uv.setX(i,uv.getX(i));return made;}),zip=new T.Group();
    const cords=[-1,1].map(()=>{const made=new T.Mesh(new T.PlaneGeometry(1,1,6,120),cloth);made.frustumCulled=false;return made;});
    zip.add(teeth,...tapes,...cords);scene.add(zip);
    const m4=new T.Matrix4(),turn=new T.Quaternion(),lean=new T.Euler(),at=new T.Vector3(),one=new T.Vector3(1,1,1);
    let set="";
    function open(y,spread){
      if(set===(set=y.toFixed(4)+spread)) return;
      for(let i=0;i<rows;i++) for(const right of [0,1]){
        const h=low+i*gap+(right ? gap/2 : 0),slope=(core.half(h+.05,y,spread)-core.half(h-.05,y,spread))/.1;
        lean.set(0,right ? Math.PI : 0,-Math.atan(slope)*(right ? -1 : 1));at.set((right ? 1 : -1)*(core.half(h,y,spread)+.02),h,0);
        teeth.setMatrixAt(i+right*rows,m4.compose(at,turn.setFromEuler(lean),one));
      }
      teeth.instanceMatrix.needsUpdate=true;
      tapes.forEach((mesh,index)=>{
        const side=index ? 1 : -1,place=mesh.geometry.attributes.position;
        for(let r=0,i=0;r<=120;r++){const h=mix(1-low,low-1,r/120),x=core.half(h,y,spread),wide=[-.9,-.45,0,.45,.9].reduce((sum,by)=>sum+core.half(h+by,y,spread)/5,0);for(let c=0;c<=6;c++,i++) place.setXYZ(i,side*(mix(x-.1,wide+.18,c/6)+c/6*.95),h,-.1-.05*Math.sin(c/2)+.03*Math.sin(h*2+c/2));}
        place.needsUpdate=true;mesh.geometry.computeVertexNormals();
        // The cord: half a tube over the edge of the tape, behind the necks of the teeth; closed, the two cords touch.
        const round=cords[index].geometry.attributes.position;
        for(let r=0,i=0;r<=120;r++){const h=mix(1-low,low-1,r/120),x=core.half(h,y,spread)-.03;for(let c=0;c<=6;c++,i++){const angle=Math.PI*c/6;round.setXYZ(i,side*(x-.055*Math.cos(angle)),h,-.15+.05*Math.sin(angle));}}
        round.needsUpdate=true;cords[index].geometry.computeVertexNormals();
      });
    }
    const dot=document.createElement("canvas");dot.width=dot.height=64;
    {const x=dot.getContext("2d"),light=x.createRadialGradient(32,32,0,32,32,32);light.addColorStop(0,"#fff");light.addColorStop(.25,"#ffd3b4aa");light.addColorStop(1,"#ff7a5a00");x.fillStyle=light;x.fillRect(0,0,64,64);}
    const glow=new T.CanvasTexture(dot),lights=(count,color)=>Array.from({length:count},()=>{const made=new T.Sprite(new T.SpriteMaterial({map:glow,color,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));scene.add(made);return made;});
    let seed=7;const chance=()=>(seed=seed*48271%2147483647)/2147483647;
    const sparks=lights(56,"#ffcf9e"),dust=lights(44,"#ffcf9e"),[halo]=lights(1,"#ff2f6e"),shade=new T.Sprite(new T.SpriteMaterial({map:glow,color:"#000",transparent:true,depthWrite:false,opacity:.75}));scene.add(shade);halo.position.set(0,.2,-.7);
    for(const item of sparks) item.userData={a:chance()*Math.PI*2,v:.6+chance()*2.2,d:chance()*.25,s:.018+chance()*.03,z:chance()};
    for(const item of dust) item.userData={x:(chance()-.5)*7,y:(chance()-.5)*10,z:chance()*3,p:chance()*6,s:.012+chance()*.03};
    const target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:4}),chain=new T.EffectComposer(renderer,target),bloom=new T.UnrealBloomPass(new T.Vector2(1,1),.05,.35,.95);
    chain.addPass(new T.RenderPass(scene,camera));chain.addPass(bloom);chain.addPass(new T.OutputPass());
    let level=0,size=[0,0],high=1;
    function fit(force){
      const width=entry.clientWidth,height=entry.clientHeight;
      if(!width || !height || !force && size[0]===width && size[1]===height) return;
      size=[width,height];high=height;const ratio=Math.min(devicePixelRatio || 1,[2,1.4,1][level]);
      renderer.setPixelRatio(ratio);renderer.setSize(width,height,false);chain.setPixelRatio(ratio);chain.setSize(width,height);bloom.enabled=level<2;camera.aspect=width/height;
    }
    // Where the handle belongs on screen: it moves exactly as far as the finger does in atelier.js.
    const road=value=>{const box=stage.getBoundingClientRect(),top=entry.getBoundingClientRect().top;return box.top-top+box.height*(.77-.64*value);};
    let now={y:0};
    function draw(time,value=0){
      fit();
      const live=time>=cut.live,first=time<cut.turn,solo=!first && time<cut.fall;
      clasp.visible=!first;zip.visible=!solo;key.intensity=rim.intensity=sweep.intensity=0;velvet.position.z=solo ? -3.4 : -1.6;camera.up.set(0,1,0);
      if(first){
        const u=time/cut.turn,s=soft(u);open(-5.2,.62);
        camera.fov=36;camera.position.set(mix(-.55,.1,s),mix(-3.4,-2.1,u),mix(1.5,2.5,s));camera.up.set(mix(.3,0,s),1,.2).normalize();camera.lookAt(mix(-.1,0,s),mix(-.6,.9,u),0);
        scene.environmentIntensity=mix(.04,1,soft(part(time,.3,1.7)));scene.environmentRotation.set(0,mix(-1.7,.7,s),mix(.8,-.2,u));
        sweep.intensity=12*Math.sin(Math.PI*part(time,.2,cut.turn));sweep.position.set(mix(-5,5,s),3,4);sweep.target.position.set(mix(-3,3,s),1,-1);
      }else if(solo){
        const u=part(time,cut.turn,cut.fall),s=soft(u);camera.fov=26;camera.position.set(0,mix(.5,-.35,u),mix(8.2,9.4,s));camera.lookAt(0,-.05,0);
        clasp.position.set(0,.35,0);clasp.rotation.set(mix(.25,-.05,s),mix(-1.75,.38,soft(u/.95)),mix(-.12,.03,u));pull.rotation.x=mix(-.35,-.04,s);clasp.scale.setScalar(1);
        scene.environmentIntensity=mix(.12,1.15,soft(part(u,.05,.55)));scene.environmentRotation.set(0,mix(1.7,-.35,s),0);
        rim.position.set(2.2,1.8,-1.2);rim.intensity=4*soft(part(u,.05,.4));key.position.set(-2,-2,-.8);key.intensity=4*soft(part(u,.2,.7));
      }else{
        const pose=core.fall(Math.min(time,99),core.toWorld(road(0),high)),near=live ? soft(part(value,.45,.85)) : 0,z=mix(pose.camera[2],12.8,near);
        const y=live && value ? core.toWorld(road(value),high)*z/core.far : pose.y;now={y};
        open(time<cut.hook ? core.top+.2 : y,1.15);
        clasp.position.set(0,y,pose.z);clasp.rotation.set(...pose.lean,0);clasp.scale.setScalar(.82);pull.rotation.x=pose.swing+(live ? swing : 0);
        camera.fov=core.view;camera.position.set(pose.camera[0],pose.camera[1],z);camera.lookAt(0,pose.look,0);
        scene.environmentIntensity=mix(.95,1.25,pose.back);scene.environmentRotation.set(0,mix(-.6,.35,soft(part(time,cut.fall,8.6)))-value*.55+(live ? .05*Math.sin((time-cut.live)*.5) : 0),0);
        key.position.set(0,mix(y,.4,pose.back),mix(.9,-.7,core.clamp(value*2.2)));key.intensity=mix(.25,3.6,pose.back)*(.9+.1*Math.sin(time*2.4))*(1+value*.7);
        rim.position.set(0,y+.9,1.3);rim.intensity=.7*Math.max((1-part(time,cut.land,cut.land+.8))*part(time,cut.hook-.05,cut.hook),live ? value*1.6 : 0);
      }
      // The clasp darkens the teeth it lies on.
      shade.visible=!first && !solo;shade.position.set(.07,clasp.position.y-.42,.13);shade.scale.set(2.1,3.3,1);
      halo.visible=!first && !solo;const lit=soft(part(time,6.6,8.4));halo.scale.set(9,17,1);halo.material.opacity=(.3+.22*value)*lit*(.92+.08*Math.sin(time*2.6));
      sparks.forEach((item,index)=>{
        const u=item.userData,early=index<24,since=time-(early ? cut.hook : cut.land),life=core.clamp((since-u.d)/.75);item.visible=time>=cut.fall && since>u.d && life<1;if(!item.visible) return;
        const r=u.v*(1-(1-life)**2.4)*(early ? .8 : 1);item.position.set(Math.cos(u.a)*r,(early ? core.top : now.y)+Math.sin(u.a)*r*.8-1.3*life*life,.5+u.z);item.scale.setScalar(u.s*(early ? 1 : 2.4)*(1-life)*2);item.material.opacity=1-life;
      });
      for(const item of dust){const u=item.userData;item.visible=!solo;item.position.set(u.x+Math.sin(time*.3+u.p)*.2,(u.y+time*.12+5)%10-5,u.z-.6);item.scale.setScalar(u.s*(first ? 1 : 2.2));item.material.opacity=.32*(.5+.5*Math.sin(time*1.3+u.p));}
      velvet.material.envMapIntensity=scene.environmentIntensity*(solo ? .3 : first ? .45 : .8);cloth.envMapIntensity=scene.environmentIntensity*1.7;
      camera.updateProjectionMatrix();chain.render();
    }
    let swing=0;
    return {draw,road,
      set swing(value){swing=value;},
      lower(){if(level>=2) return false;level++;fit(true);return true;},
      drop(){scene.traverse(item=>{item.geometry?.dispose();item.material?.dispose();});scene.environment.dispose();for(const map of [glow,brushed,weave]) map.dispose();target.dispose();chain.dispose();renderer.dispose();renderer.forceContextLoss();}};
  }

  function words(time){
    if(film.hidden) return;
    const now=core.word(time);if(mode==="live" && !now && held===null) film.hidden=true;
    line.style.opacity=now ? now.shown : 0;
    if(!now) return;
    const text=t("arWords")[now.index];if(line.textContent!==text) line.textContent=text;
    line.dataset.line=now.index;line.style.top=now.at*100+"%";line.style.letterSpacing=mix(.045,0,soft(now.drift))+"em";line.style.filter=now.shown<1 ? "blur("+((1-now.shown)*7).toFixed(1)+"px)" : "";
  }
  function show(time){
    cover.style.opacity=core.dark(time);words(time);
    entry.style.setProperty("--arrived",soft(part(time,cut.logo-.1,cut.end)).toFixed(3));
    world.draw(time,progress);
  }
  const clock=()=>(performance.now()-began)/1000;
  function tick(now){
    frame=0;
    if(!world || held!==null || !here()) return;
    const time=clock(),moving=now-pulledAt<900,idle=mode==="live" && time>cut.end+.5 && !moving;
    if(!motion.matches || moving) frame=requestAnimationFrame(tick);
    // Waiting costs little: half the frames are enough for dust and breathing light.
    if(idle && now-last<30) return;
    const gone=now-last;last=now;speed*=.88;world.swing=-Math.min(.55,Math.max(-.35,speed*16));
    if(mode==="film" && time>=cut.live) settle();
    show(time);
    if(gone>0 && gone<900 && slow.push(gone)===14){
      const usual=[...slow].sort((a,b)=>a-b)[7];slow=[];
      if(usual>58 && !world.lower()) giveUp();
    }
  }
  const run=()=>{if(!frame && world && held===null && here()) frame=requestAnimationFrame(tick);};
  // From here on the zipper is yours; the last line fades above it on its own.
  function settle(){mode="live";film.classList.add("is-over");remember();entry.classList.remove("is-arriving","is-filming");entry.classList.add("is-arrived");window.ZippyBrandIntro?.start();}
  function skip(){
    if(mode!=="film") return;
    const dark=film.animate ? cover.animate([{opacity:Number(cover.style.opacity) || 0},{opacity:1}],{duration:200,fill:"forwards"}) : null;
    const land=()=>{began=performance.now()-(cut.end+.02)*1000;settle();show(clock());dark?.cancel();cover.animate?.([{opacity:1},{opacity:0}],{duration:420,easing:"ease-out"});run();};
    mode="skipping";if(dark) dark.onfinish=land;else land();
  }
  // The drawn zipper takes over.
  function giveUp(){
    cancelAnimationFrame(frame);frame=0;mode="off";film.hidden=true;entry.classList.remove("is-arriving","is-arrived","is-filming");entry.style.removeProperty("--arrived");
    if(world){const old=world;world=null;old.drop();}
    if(activeScreen==="entry"){paintEntry(progress);window.ZippyBrandIntro?.start();}
  }
  function load(){
    if(window.PullzyThree) return Promise.resolve();
    return new Promise((good,bad)=>{
      const script=document.createElement("script");script.src="vendor/three-0.170.min.js";script.onload=good;script.onerror=bad;document.head.append(script);setTimeout(bad,8000);
    });
  }
  async function start(){
    if(!["waiting","gone"].includes(mode)) return;
    mode="loading";entry.classList.add("is-arriving");
    if(!window.WebGL2RenderingContext || !document.createElement("canvas").getContext("webgl2")){giveUp();return;}
    try{
      await Promise.all([load(),document.fonts?.load("40px 'Imperial Script'","aİ").catch(()=>{})]);
      if(activeScreen!=="entry"){mode="waiting";return;}
      const canvas=document.createElement("canvas");canvas.id="arrival-canvas";canvas.setAttribute("aria-hidden","true");el("arrival-canvas")?.remove();entry.prepend(canvas);
      canvas.addEventListener("webglcontextlost",()=>{if(world) giveUp();});
      world=build(window.PullzyThree,canvas);
      // Everything is drawn once in the dark, so no cut has to wait for the graphics chip.
      for(const time of [cut.turn+1,cut.live,0]) world.draw(time);
      entry.classList.add("is-filming");
    }catch(problem){console.warn("Arrival",problem);giveUp();return;}
    progress=entryProgress;
    const from=motion.matches ? cut.end+.02 : seen() ? cut.fall : 0;
    began=performance.now()-from*1000;slow=[];last=performance.now();
    if(from>cut.live){settle();show(from);}
    else{mode="film";el("arrival-skip").textContent=t("arSkip");film.classList.remove("is-over");film.hidden=false;show(from);}
    run();
  }
  function stop(){
    if(!world) {if(mode==="film") mode="waiting";return;}
    cancelAnimationFrame(frame);frame=0;const old=world;world=null;mode="gone";old.drop();el("arrival-canvas")?.remove();film.hidden=true;entry.classList.remove("is-arrived","is-filming");
  }
  film.addEventListener("click",skip);
  document.addEventListener("keydown",event=>{if(event.key==="Escape" && mode==="film") skip();});
  // Leaving the page pauses the film.
  let paused=0;
  document.addEventListener("visibilitychange",()=>{if(document.hidden) paused=clock();else{if(mode==="film") began=performance.now()-paused*1000;last=performance.now();run();}});
  if(activeScreen==="entry") queueMicrotask(()=>window.PullzyArrival.start());
  return {
    get on(){return Boolean(world);},get mode(){return mode;},start,stop,skip,
    // Called by atelier.js for every step of the pull; false means that the drawn zipper has to do it.
    paint(value){
      if(!world) return false;
      if(mode==="film" && value>0){began=performance.now()-cut.end*1000;settle();}
      speed+=value-progress;progress=value;pulledAt=performance.now();
      if(motion.matches) show(cut.end+.02);
      if(held!==null) show(held);
      run();return true;
    },
    get handle(){return world?.road(progress);},
    // Freezes one moment, for checks.
    seek(time,value=0){held=time;progress=value;mode=time>=cut.live ? "live" : "film";film.hidden=false;film.classList.toggle("is-over",mode==="live");entry.classList.toggle("is-arrived",mode==="live");entry.classList.toggle("is-arriving",mode!=="live");show(time);}
  };
})();
