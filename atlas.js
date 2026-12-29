"use strict";

Object.assign(window.ZippySocial.tr,{
  atlasHelp:"Dünya haritası. Ok tuşlarıyla döndür, artı ve eksiyle yakınlaştır, Enter ile ortadaki şehri seç. Büyük şehirler haritanın altında düğme olarak da durur.",
  atlasNear:"Haritada görünen büyük şehirler",placeCountry:"Ülke · şehirlerini gör",placeWorld:"Tüm dünya",placePicked:"Seçtiğin şehir",placeHere:"Şu an buradasın",placeNone:"Bu adla bir yer bulunamadı.",
  atlasReset:"Dünya görünümüne dön",
  peek:"Kim olduğunu gör",peekBalance:count=>count+"/1 ücretsiz gösterim · Pazartesi yenilenir",
  peekPremium:"Premium",peekPremiumLater:"Premium ile sınırsız gösterim planlanıyor.",
  homeZipSound:"Fermuar sesini çal"
});
Object.assign(window.ZippySocial.en,{
  atlasHelp:"World map. Turn it with the arrow keys, zoom with plus and minus, press Enter for the city in the middle. Large cities are also buttons below the map.",
  atlasNear:"Large cities on the map",placeCountry:"Country · see its cities",placeWorld:"Whole world",placePicked:"Your pick",placeHere:"You’re here now",placeNone:"No place found by that name.",
  atlasReset:"Reset globe view",
  peek:"Reveal their profile",peekBalance:count=>count+"/1 free reveal · Renews on Mondays",
  peekPremium:"Premium",peekPremiumLater:"Unlimited reveals are planned for Premium.",
  homeZipSound:"Play the zipper sound"
});

const globe = el("atlas-world");
const atlasContext = globe.getContext("2d");
const countrySearch = el("atlas-country-search");
const countryResults = el("atlas-country-results");
const travelCore = window.PullzyTravelCore;
const countryCentres = new Map();
for(const row of cityDirectory){
  if(row[4]!==null && !countryCentres.has(row[2])) countryCentres.set(row[2],row);
}
const countryShapes = window.ZippyAtlas;
const rad = Math.PI/180;
const camera = {lon:18,lat:22,zoom:1};
const atlasHome = {...camera};
let atlasFrame = 0;
let atlasFlight = null;
let atlasDrag = null;
let atlasCity = null;
let atlasMarkers = [];
let atlasHits = [];
let atlasPins = [];
let atlasMetric = {cx:0,cy:0,radius:0};
// `country` is lit on the globe; `scope` is the country whose cities the list shows.
let country = null;
let scope = null;

function drawAtlas(){
  if(!atlasContext || activeScreen!=="travel" || !globe.clientWidth) return;
  const ctx = atlasContext;
  const width = globe.clientWidth;
  const height = globe.clientHeight;
  const dpr = Math.min(devicePixelRatio||1,2);
  if(globe.width!==Math.round(width*dpr) || globe.height!==Math.round(height*dpr)){
    globe.width = Math.round(width*dpr);
    globe.height = Math.round(height*dpr);
  }
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,width,height);
  const cx = width/2;
  const cy = height/2;
  const radius = Math.min(width,height)*.455*camera.zoom;
  atlasMetric = {cx,cy,radius};
  const tiltSin = Math.sin(camera.lat*rad), tiltCos = Math.cos(camera.lat*rad);
  const project = (lon,lat)=>{
    const angle = (lon-camera.lon)*rad;
    const y = Math.sin(lat*rad), horizontal = Math.cos(lat*rad);
    const z = Math.cos(angle)*horizontal;
    return [Math.sin(angle)*horizontal,y*tiltCos-z*tiltSin,y*tiltSin+z*tiltCos];
  };
  const screen = ([x,y])=>[cx+x*radius,cy-y*radius];
  const horizon = (a,b)=>{
    const mix = a[2]/(a[2]-b[2]);
    const x = a[0]+(b[0]-a[0])*mix;
    const y = a[1]+(b[1]-a[1])*mix;
    const length = Math.hypot(x,y)||1;
    return [x/length,y/length];
  };
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx,cy,radius,0,Math.PI*2);
  const ocean = ctx.createRadialGradient(cx-radius*.34,cy-radius*.43,0,cx,cy,radius);
  ocean.addColorStop(0,"#633548");
  ocean.addColorStop(.7,"#311327");
  ocean.addColorStop(1,"#190918");
  ctx.fillStyle = ocean;
  ctx.fill();
  ctx.clip();
  function trace(path,coords,closed=false){
    let started = false;
    let previous = closed ? project(...coords[coords.length-1]) : null;
    for(const coordinate of coords){
      const point = project(...coordinate);
      if(previous && (point[2]>=0)!==(previous[2]>=0)){
        const edge = screen(horizon(previous,point));
        if(started) path.lineTo(...edge);
        else {path.moveTo(...edge);started=true;}
        if(point[2]<0 && !closed) started=false;
      }
      if(point[2]>=0){
        const pixel = screen(point);
        if(started) path.lineTo(...pixel);
        else {path.moveTo(...pixel);started=true;}
      }
      previous = point;
    }
    if(closed && started) path.closePath();
    return started;
  }
  const grid = new Path2D();
  for(let lon=-180;lon<180;lon+=20) trace(grid,Array.from({length:46},(_,i)=>[lon,-90+i*4]));
  for(let lat=-60;lat<=60;lat+=20) trace(grid,Array.from({length:91},(_,i)=>[-180+i*4,lat]));
  ctx.strokeStyle = "#efb2bb32";
  ctx.stroke(grid);
  atlasHits = [];
  for(const [code,polygons] of countryShapes){
    const path = new Path2D();
    let visible = false;
    for(const shape of polygons) visible = trace(path,shape,true) || visible;
    if(!visible) continue;
    ctx.fillStyle = code===country ? "#e899ac" : "#985267";
    ctx.strokeStyle = code===country ? "#fff0e8" : "#e5a6b2";
    ctx.lineWidth = code===country ? 1.35 : .55;
    ctx.fill(path);
    ctx.stroke(path);
    atlasHits.push({code,path});
  }
  if(atlasFlight) drawAtlasFlight(ctx,project,screen);
  ctx.restore();
  ctx.beginPath();
  ctx.arc(cx,cy,radius,0,Math.PI*2);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "#e9acb99d";
  ctx.stroke();
  // Names may reach over the rim of the globe, so they come last.
  atlasPins = atlasFlight ? [] : drawCityPins(ctx,project,screen,width,height);
  if(!atlasFlight) offerPins();
}

// The largest cities in view, each with its name: at any zoom a pin is one city, and coming closer brings the smaller ones.
const labelWidths = new Map();
function drawCityPins(ctx,project,screen,width,height){
  indexAtlasCities();
  ctx.font="700 13px Manrope, sans-serif";
  ctx.textAlign="center";
  ctx.textBaseline="middle";
  const points=[],taken=new Set();
  const offer=(city,always=false)=>{
    if(!city || city[4]===null || taken.has(city[0])) return;
    const projected=project(city[5],city[4]);
    if(projected[2]<(always ? 0 : .24)) return;
    const [x,y]=screen(projected);
    if(x<0 || y<0 || x>width || y>height) return;
    taken.add(city[0]);
    const name=localizedCity(city);
    if(!labelWidths.has(name)) labelWidths.set(name,Math.min(ctx.measureText(name).width+20,136));
    points.push({city,name,x,y,width:labelWidths.get(name),always});
  };
  offer(atlasCity,true);
  if(scope || el("city-search").value.trim()) for(const city of atlasMarkers) offer(city);
  if(camera.zoom<14) for(const city of famousCities) offer(city);
  // Seen whole, the globe names only places people know.
  if(camera.zoom>=1.7 && camera.zoom<3) for(const city of cityDirectory.slice(0,2500)) offer(city);
  if(camera.zoom>=3){
    const span=Math.min(89,100/camera.zoom+3);
    const lonSpan=Math.min(180,span/Math.max(.20,Math.cos(Math.min(88,Math.abs(camera.lat)+span)*rad)));
    const each=camera.zoom<8 ? 10 : camera.zoom<20 ? 30 : 90,near=[];
    for(const bin of atlasCityBins.values()){
      const lonDelta=Math.abs(((bin.lon-camera.lon+540)%360)-180);
      if(Math.abs(bin.lat-camera.lat)<=span && lonDelta<=lonSpan+3) near.push(...bin.cities.slice(0,each));
    }
    for(const {city} of near.sort((a,b)=>a.rank-b.rank).slice(0,900)) offer(city);
  }
  const pins=travelCore.spread(points,{width,height,gap:40,most:camera.zoom<1.7 ? 14 : 16,
    keepOut:(x,y)=>x>width-58 && (y<62 || y>height-116) || scope && x<150 && y<54});
  for(const pin of pins){
    const {x,y,label,name}=pin,chosen=pin.city[0]===atlasCity?.[0];
    ctx.beginPath();
    ctx.arc(x,y,chosen ? 9 : 6,0,Math.PI*2);
    ctx.fillStyle = chosen ? "#fff1e8" : "#a52f58";
    ctx.fill();
    ctx.strokeStyle = "#fff4ee";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(label.left,label.top,pin.width,24,12);
    ctx.fillStyle = chosen ? "#ffe2e8" : "#331126f0";
    ctx.fill();
    ctx.strokeStyle = "#f2a5bd";
    ctx.lineWidth = .8;
    ctx.stroke();
    ctx.fillStyle = chosen ? "#421328" : "#fff3ef";
    ctx.fillText(name,(label.left+label.right)/2,label.top+12.5,pin.width-14);
  }
  return pins;
}
// The same cities as plain buttons below the globe, once it comes to rest.
let offerTimer = 0;
function offerPins(){
  clearTimeout(offerTimer);
  offerTimer = setTimeout(()=>{
    const list = el("atlas-near");
    const cities = atlasPins.map(pin=>pin.city).filter(city=>city[0]!==atlasCity?.[0]).slice(0,8);
    const key = state.locale+cities.map(city=>city[0]).join();
    if(list.dataset.key===key || list.contains(document.activeElement) && !cities.length) return;
    list.dataset.key = key;
    const held = list.contains(document.activeElement);
    list.replaceChildren(...cities.map(city=>{
      const item = document.createElement("li"),button = document.createElement("button");
      button.type = "button";
      button.textContent = localizedCity(city);
      button.addEventListener("click",()=>selectAtlasCity(city));
      item.append(button);
      return item;
    }));
    for(const item of [...list.children]) if(item.offsetTop>list.firstChild.offsetTop+4) item.remove();
    if(held) el("atlas-confirm").focus({preventScroll:true});
  },180);
}
function countryZoom(centre,rows){
  const distances = rows.filter(row=>row[4]!==null).map(row=>{
    const delta = ((row[5]-centre[5]+540)%360)-180;
    return Math.hypot(delta*Math.cos(centre[4]*rad),row[4]-centre[4]);
  });
  return Math.max(2.1,Math.min(21,31/Math.max(1.2,...distances)));
}

function flyAtlas(target){
  cancelAnimationFrame(atlasFrame);
  const start = {...camera};
  const delta = ((target.lon-start.lon+540)%360)-180;
  const begin = performance.now();
  const frame = now=>{
    const elapsed = motion.matches ? 1 : Math.min(1,Math.max(0,(now-begin)/680));
    const eased = 1-(1-elapsed)**3;
    camera.lon = start.lon+delta*eased;
    camera.lat = start.lat+(target.lat-start.lat)*eased;
    camera.zoom = start.zoom+(target.zoom-start.zoom)*eased;
    drawAtlas();
    if(elapsed<1 && activeScreen==="travel") atlasFrame = requestAnimationFrame(frame);
  };
  atlasFrame = requestAnimationFrame(frame);
}

// What the button at the bottom leads to: the city picked, or the one already being explored.
function renderDestination(){
  const here = citiesById.get(state.city.id),row = atlasCity || here;
  const picked = Boolean(atlasCity) && atlasCity[0]!==state.city.id;
  el("atlas-destination").classList.toggle("is-picked",picked);
  el("atlas-destination-note").textContent = t(picked ? "placePicked" : "placeHere");
  const land = document.createElement("span");
  if(row) land.textContent = " · "+countryDisplay[state.locale].of(row[2]);
  el("atlas-destination-name").replaceChildren(row ? localizedCity(row) : selectedCityLabel(),land);
  for(const button of el("city-results").querySelectorAll("[data-city]")) button.setAttribute("aria-pressed",String(Number(button.dataset.city)===atlasCity?.[0]));
  el("atlas-scope").hidden = !scope;
  if(scope) el("atlas-scope").textContent = countryDisplay[state.locale].of(scope)+"  ×";
  el("atlas-scope").setAttribute("aria-label",scope ? countryDisplay[state.locale].of(scope)+", "+t("placeWorld") : "");
}
function closePlaces(){
  countrySearch.value = "";
  countryResults.hidden = true;
  if(document.activeElement===countrySearch || document.activeElement===el("city-search")) document.activeElement.blur();
}
function selectAtlasCountry(code){
  cancelAtlasFlight();
  country = scope = code;
  atlasCity = null;
  closePlaces();
  el("city-search").value = "";
  renderTravel();
  renderDestination();
  if(!code){flyAtlas(atlasHome);return;}
  const centre = countryCentres.get(code);
  if(centre) flyAtlas({lon:centre[5],lat:centre[4],zoom:countryZoom(centre,atlasMarkers)});
}
function selectAtlasCity(row){
  cancelAtlasFlight();
  const again = atlasCity?.[0]===row[0];
  atlasCity = row;
  country = row[2];
  if(scope && scope!==country){
    scope = null;
    renderTravel();
  }
  closePlaces();
  renderDestination();
  if(row[4]!==null) flyAtlas({lon:row[5],lat:row[4],zoom:again ? camera.zoom : Math.min(160,Math.max(3.4,camera.zoom))});
}

window.ZippyTravel = {
  get scope(){return scope;},
  // A second tap on the same row goes there at once.
  pick(row){
    if(atlasCity?.[0]===row[0]) chooseCity({id:row[0]}); else selectAtlasCity(row);
  },
  pickCountry:selectAtlasCountry,
  markers(rows){atlasMarkers = rows;renderDestination();drawAtlas();},
  arrive(){atlasCity = null;renderDestination();},
  redraw:drawAtlas,
  cancelFlight:cancelAtlasFlight
};
function renderPlaces(){
  const raw = countrySearch.value;
  if(!travelCore.fold(raw)){countryResults.hidden = true;return;}
  // As many as fit between the field and the keyboard.
  const view = window.visualViewport,below = (view ? view.height : innerHeight)-countrySearch.getBoundingClientRect().bottom-24;
  const room = Math.max(2,Math.min(7,Math.floor(below/54)));
  const items = placeOrder(placeMatches(raw,8),code=>{
      const item = placeButton(countryDisplay[state.locale].of(code),t("placeCountry"),()=>selectAtlasCountry(code));
      item.firstChild.classList.add("is-country");
      return item;
    },city=>placeButton(localizedCity(city),countryDisplay[state.locale].of(city[2]),()=>{
      el("city-search").value = "";
      selectAtlasCity(city);
      el("atlas-confirm").focus({preventScroll:true});
    })).slice(0,room);
  if(!items.length){
    const none = document.createElement("li");
    none.className = "place-none";
    none.textContent = t("placeNone");
    items.push(none);
  }
  countryResults.replaceChildren(...items);
  countryResults.hidden = false;
}
let placesTimer = 0;
countrySearch.addEventListener("input",()=>{
  clearTimeout(placesTimer);
  placesTimer = setTimeout(renderPlaces,85);
});
countrySearch.addEventListener("keydown",event=>{
  if(event.key==="Escape" && !countryResults.hidden){event.stopPropagation();closePlaces();}
  if(event.key!=="Enter") return;
  event.preventDefault();
  clearTimeout(placesTimer);
  renderPlaces();
  countryResults.querySelector("button")?.click();
});
window.visualViewport?.addEventListener("resize",()=>{if(!countryResults.hidden) renderPlaces();});
document.addEventListener("pointerdown",event=>{if(!event.target.closest(".atlas-toolbar")) countryResults.hidden = true;});
el("atlas-scope").addEventListener("click",()=>selectAtlasCountry(null));
el("atlas-confirm").addEventListener("click",()=>{
  if(atlasFlight) return;
  if(!atlasCity || atlasCity[0]===state.city.id) show("deck");
  else if(el("travel").dataset.view==="cities") chooseCity({id:atlasCity[0]});
  else startAtlasFlight(atlasCity);
});
el("atlas-reset").addEventListener("click",()=>selectAtlasCountry(null));
const globePointers = new Map();
let pinch = null;
let tap = null;
let tapTimer = 0;
let lastZoomTap = 0;
let lastPick = 0;
const limitZoom = zoom=>Math.max(.82,Math.min(160,zoom));
function zoomAtlas(factor){
  if(atlasFlight) return;
  flyAtlas({...camera,zoom:limitZoom(camera.zoom*factor)});
}
function pointerDistance(){
  const [first,second] = globePointers.values();
  return Math.hypot(first.x-second.x,first.y-second.y);
}
const globePoint = (clientX,clientY)=>{
  const rect = globe.getBoundingClientRect();
  return [clientX-rect.left,clientY-rect.top];
};
// Land without a pin under the finger opens its country; inside the open country it means the closest city.
function selectAtlasLand(clientX,clientY){
  if(!atlasContext) return;
  const [x,y] = globePoint(clientX,clientY);
  if(Math.hypot(x-atlasMetric.cx,y-atlasMetric.cy)>atlasMetric.radius) return;
  const dpr = Math.min(devicePixelRatio||1,2);
  const land = [...atlasHits].reverse().find(item=>atlasContext.isPointInPath(item.path,x*dpr,y*dpr));
  if(land && land.code!==scope){selectAtlasCountry(land.code);return;}
  const pin = travelCore.hit(atlasPins,x,y,land ? 150 : 70);
  if(pin) selectAtlasCity(pin.city);
}
globe.addEventListener("pointerdown",event=>{
  if(atlasFlight || event.button!==0 || globePointers.size>=2) return;
  cancelAnimationFrame(atlasFrame);
  globePointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
  globe.setPointerCapture(event.pointerId);
  if(globePointers.size===2){
    clearTimeout(tapTimer);
    tap = null;
    pinch = {distance:Math.max(1,pointerDistance()),zoom:camera.zoom};
    atlasDrag = null;
  }else{
    atlasDrag = {id:event.pointerId,x:event.clientX,y:event.clientY,lon:camera.lon,lat:camera.lat,moved:false};
  }
});
globe.addEventListener("pointermove",event=>{
  if(!globePointers.has(event.pointerId)) return;
  globePointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
  if(pinch && globePointers.size===2){
    camera.zoom = limitZoom(pinch.zoom*pointerDistance()/pinch.distance);
    drawAtlas();
    return;
  }
  if(atlasDrag?.id!==event.pointerId) return;
  const x = event.clientX-atlasDrag.x,y = event.clientY-atlasDrag.y;
  if(Math.hypot(x,y)<5 && !atlasDrag.moved) return;
  atlasDrag.moved = true;
  camera.lon = atlasDrag.lon-x*.44/camera.zoom;
  camera.lat = Math.max(-84,Math.min(84,atlasDrag.lat+y*.44/camera.zoom));
  drawAtlas();
});
function endAtlasPointer(event,commit){
  if(!globePointers.delete(event.pointerId)) return;
  if(pinch){if(!globePointers.size) pinch=null;return;}
  const moved = atlasDrag?.moved;
  atlasDrag = null;
  if(!commit || moved || performance.now()-lastPick<350) return;
  const x = event.clientX,y = event.clientY;
  const pin = !tap && !event.shiftKey && travelCore.hit(atlasPins,...globePoint(x,y));
  if(pin){
    lastPick = performance.now();
    selectAtlasCity(pin.city);
    return;
  }
  if(tap && Math.hypot(x-tap.x,y-tap.y)<30){
    clearTimeout(tapTimer);
    tap = null;
    lastZoomTap = performance.now();
    zoomAtlas(event.shiftKey || camera.zoom>=155 ? .62 : 1.62);
    return;
  }
  clearTimeout(tapTimer);
  tap = {x,y};
  tapTimer = setTimeout(()=>{tap=null;selectAtlasLand(x,y);},230);
}
globe.addEventListener("pointerup",event=>endAtlasPointer(event,true));
globe.addEventListener("pointercancel",event=>endAtlasPointer(event,false));
globe.addEventListener("lostpointercapture",event=>endAtlasPointer(event,false));
globe.addEventListener("dblclick",event=>{
  event.preventDefault();
  if(performance.now()-lastZoomTap>350 && performance.now()-lastPick>600){clearTimeout(tapTimer);tap=null;zoomAtlas(event.shiftKey ? .62 : 1.62);}
});
el("atlas-in").addEventListener("click",()=>zoomAtlas(1.45));
el("atlas-out").addEventListener("click",()=>zoomAtlas(1/1.45));
globe.addEventListener("keydown",event=>{
  if(event.key==="Enter" && !atlasFlight){
    const pin = travelCore.hit(atlasPins,globe.clientWidth/2,globe.clientHeight/2,Infinity);
    if(pin){event.preventDefault();selectAtlasCity(pin.city);}
    return;
  }
  if("+=-".includes(event.key)){event.preventDefault();zoomAtlas(event.key==="-" ? 1/1.45 : 1.45);return;}
  const delta = {ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,9],ArrowDown:[0,-9]}[event.key];
  if(!delta || atlasFlight) return;
  event.preventDefault();
  flyAtlas({...camera,lon:camera.lon+delta[0]/camera.zoom,lat:Math.max(-84,Math.min(84,camera.lat+delta[1]/camera.zoom))});
});
window.addEventListener("resize",drawAtlas);
updateLanguage();

function flightPath(from,to){
  const unit = ([lon,lat])=>[
    Math.cos(lat*rad)*Math.cos(lon*rad),
    Math.cos(lat*rad)*Math.sin(lon*rad),
    Math.sin(lat*rad)
  ];
  const start = unit(from), end = unit(to);
  const cosine = Math.max(-1,Math.min(1,start.reduce((dot,value,i)=>dot+value*end[i],0)));
  const angle = Math.acos(cosine);
  return Array.from({length:73},(_,i)=>{
    const fraction = i/72;
    if(Math.abs(Math.sin(angle))<.00001){
      const delta = ((to[0]-from[0]+540)%360)-180;
      return [from[0]+delta*fraction,from[1]+(to[1]-from[1])*fraction];
    }
    const a = Math.sin((1-fraction)*angle)/Math.sin(angle);
    const b = Math.sin(fraction*angle)/Math.sin(angle);
    const [x,y,z] = start.map((value,j)=>value*a+end[j]*b);
    return [Math.atan2(y,x)/rad,Math.atan2(z,Math.hypot(x,y))/rad];
  });
}

function drawAtlasFlight(ctx,project,screen){
  const {path,step} = atlasFlight;
  const pixels = path.map(point=>{
    const projected = project(...point);
    return projected[2]>=0 ? screen(projected) : null;
  });
  ctx.save();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = "#ef8fb3";
  ctx.shadowColor = "#ff629d";
  ctx.shadowBlur = 10;
  ctx.setLineDash([5,7]);
  ctx.beginPath();
  let drawing = false;
  for(const pixel of pixels){
    if(!pixel){drawing=false;continue;}
    if(drawing) ctx.lineTo(...pixel);
    else {ctx.moveTo(...pixel);drawing=true;}
  }
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for(const index of [0,72,step-4,step-9,step-15]){
    const pixel = pixels[index];
    if(!pixel) continue;
    ctx.font = index===0 || index===72 ? "16px sans-serif" : "12px sans-serif";
    ctx.fillStyle = index===72 ? "#fff1e7" : "#ff9fc7";
    ctx.fillText("♥",...pixel);
  }
  const plane = pixels[step];
  if(plane){
    const next = pixels[Math.min(72,step+1)] || plane;
    const previous = pixels[Math.max(0,step-1)] || plane;
    ctx.translate(...plane);
    ctx.rotate(Math.atan2(next[1]-previous[1],next[0]-previous[0]));
    const roseMetal = ctx.createLinearGradient(0,-19,0,19);
    roseMetal.addColorStop(0,"#d97b9e");
    roseMetal.addColorStop(.46,"#fff5e4");
    roseMetal.addColorStop(.59,"#f6b1bd");
    roseMetal.addColorStop(1,"#9b496e");
    ctx.beginPath();
    ctx.moveTo(23,0);
    ctx.quadraticCurveTo(21,-3,14,-4);
    ctx.lineTo(5,-4);
    ctx.lineTo(-6,-18);
    ctx.lineTo(-11,-18);
    ctx.lineTo(-5,-4);
    ctx.lineTo(-14,-3);
    ctx.lineTo(-19,-9);
    ctx.lineTo(-22,-9);
    ctx.lineTo(-19,0);
    ctx.lineTo(-22,9);
    ctx.lineTo(-19,9);
    ctx.lineTo(-14,3);
    ctx.lineTo(-5,4);
    ctx.lineTo(-11,18);
    ctx.lineTo(-6,18);
    ctx.lineTo(5,4);
    ctx.lineTo(14,4);
    ctx.quadraticCurveTo(21,3,23,0);
    ctx.closePath();
    ctx.shadowBlur = 17;
    ctx.fillStyle = roseMetal;
    ctx.fill();
    ctx.strokeStyle = "#fff1e4";
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();
}

function cancelAtlasFlight(){
  if(!atlasFlight) return;
  cancelAnimationFrame(atlasFrame);
  atlasFlight = null;
  el("atlas-flight-status").hidden = true;
  el("atlas-confirm").disabled = false;
  drawAtlas();
}

function startAtlasFlight(destination){
  const finish = ()=>chooseCity({id:destination[0]});
  if(motion.matches || destination[4]===null){
    finish();
    return;
  }
  const from = citiesById.get(state.city.id) ||
    cityDirectory.find(row=>normalize(row[1])===normalize(state.city.name || ""));
  const start = from && from[4]!==null ? [from[5],from[4]] : [camera.lon,camera.lat];
  const arrival = [destination[5],destination[4]];
  const path = flightPath(start,arrival);
  cancelAnimationFrame(atlasFrame);
  atlasFlight = {path,step:0};
  el("atlas-confirm").disabled = true;
  const status = el("atlas-flight-status");
  status.textContent = t("flightStatus")(selectedCityLabel(),localizedCity(destination));
  status.hidden = false;
  const begin = performance.now();
  const frame = now=>{
    if(!atlasFlight || activeScreen!=="travel") return;
    const ratio = Math.max(0,Math.min(1,(now-begin)/1500));
    const progress = ratio*72;
    const index = Math.floor(progress);
    const next = path[Math.min(72,index+1)];
    const [lon,lat] = path[index];
    const delta = ((next[0]-lon+540)%360)-180;
    camera.lon = lon+delta*(progress-index);
    camera.lat = lat+(next[1]-lat)*(progress-index);
    camera.zoom = 1.03;
    atlasFlight.step = index;
    drawAtlas();
    if(ratio<1) atlasFrame=requestAnimationFrame(frame);
    else {cancelAtlasFlight();finish();}
  };
  atlasFrame=requestAnimationFrame(frame);
}
