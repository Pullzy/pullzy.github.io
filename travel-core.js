"use strict";

// Finding a place: one search for cities and countries, and pins that are easy to hit. Free of DOM.
globalThis.PullzyTravelCore=(()=>{
  // İstanbul, istanbul, ıstanbul and ISTANBUL are the same word; so are Zürich and zurich.
  const fold=text=>/^[a-zA-Z ]*$/.test(text ?? "") ? (text ?? "").toLowerCase().trim() : String(text).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")
    .replace(/[ıł]/g,letter=>letter==="ı" ? "i" : "l").replace(/ß/g,"ss").replace(/ø/g,"o").replace(/đ/g,"d").replace(/æ/g,"ae").replace(/œ/g,"oe")
    .replace(/[^\p{L}\p{N}]+/gu," ").trim();

  // What a Turkish speaker calls a city: "directory name:country" for each.
  const turkish={
    "İstanbul":"Istanbul:TR","Londra":"London:GB","Viyana":"Vienna:AT","Münih":"Munich:DE","Köln":"Köln:DE","Nürnberg":"Nuremberg:DE","Roma":"Rome:IT","Milano":"Milan:IT","Venedik":"Venice:IT",
    "Floransa":"Florence:IT","Napoli":"Naples:IT","Torino":"Turin:IT","Cenova":"Genoa:IT","Atina":"Athens:GR","Selanik":"Thessaloníki:GR","Moskova":"Moscow:RU","Sankt Petersburg":"Saint Petersburg:RU",
    "Kiev":"Kyiv:UA","Odessa":"Odesa:UA","Varşova":"Warsaw:PL","Krakov":"Kraków:PL","Prag":"Prague:CZ","Budapeşte":"Budapest:HU","Bükreş":"Bucharest:RO","Belgrad":"Belgrade:RS","Sofya":"Sofia:BG",
    "Filibe":"Plovdiv:BG","Üsküp":"Skopje:MK","Saraybosna":"Sarajevo:BA","Tiran":"Tirana:AL","Lizbon":"Lisbon:PT","Barselona":"Barcelona:ES","Marsilya":"Marseille:FR","Brüksel":"Brussels:BE",
    "Anvers":"Antwerp:BE","Lahey":"The Hague:NL","Kopenhag":"Copenhagen:DK","Stokholm":"Stockholm:SE","Cenevre":"Geneva:CH","Zürih":"Zürich:CH","Edinburg":"Edinburgh:GB",
    "Bakü":"Baku:AZ","Tiflis":"Tbilisi:GE","Erivan":"Yerevan:AM","Tahran":"Tehran:IR","Bağdat":"Baghdad:IQ","Şam":"Damascus:SY","Halep":"Aleppo:SY","Beyrut":"Beirut:LB","Kudüs":"Jerusalem:IL",
    "Riyad":"Riyadh:SA","Cidde":"Jeddah:SA","Kahire":"Cairo:EG","İskenderiye":"Alexandria:EG","Cezayir":"Algiers:DZ","Trablus":"Tripoli:LY","Kazablanka":"Casablanca:MA","Marakeş":"Marrakesh:MA",
    "Lefkoşa":"Nicosia:CY","Girne":"Kyrenia:CY","Gazimağusa":"Famagusta:CY","Pekin":"Beijing:CN","Şanghay":"Shanghai:CN","Seul":"Seoul:KR","Singapur":"Singapore:SG","Yeni Delhi":"New Delhi:IN",
    "Meksiko":"Mexico City:MX","Havana":"Havana:CU","Taşkent":"Tashkent:UZ","Semerkant":"Samarkand:UZ","Aşkabat":"Ashgabat:TM","Bişkek":"Bishkek:KG","Sidney":"Sydney:AU"
  };
  // Other names people type; only searched, never shown.
  const alias={"new york":"New York City:US","nyc":"New York City:US","cologne":"Köln:DE","la":"Los Angeles:US","zurich":"Zürich:CH","seville":"Sevilla:ES","saigon":"Ho Chi Minh City:VN","kiev":"Kyiv:UA","bombay":"Mumbai:IN","maras":"Kahramanmaraş:TR","urfa":"Şanlıurfa:TR","antep":"Gaziantep:TR",
    "kadikoy":"Istanbul:TR","besiktas":"Istanbul:TR","uskudar":"Istanbul:TR","beyoglu":"Istanbul:TR","taksim":"Istanbul:TR","sisli":"Istanbul:TR","alsancak":"İzmir:TR","bornova":"İzmir:TR","cankaya":"Ankara:TR","kizilay":"Ankara:TR"};

  // The cities the globe names first, so a wide view shows places people know. After them comes size alone.
  const famous=("Istanbul:TR,London:GB,New York City:US,Paris:FR,Tokyo:JP,Dubai:AE,Berlin:DE,Rome:IT,Madrid:ES,Moscow:RU,Cairo:EG,Los Angeles:US,São Paulo:BR,Mumbai:IN,Singapore:SG,Sydney:AU,Cape Town:ZA,"+
    "Lagos:NG,Nairobi:KE,Buenos Aires:AR,Mexico City:MX,Toronto:CA,Beijing:CN,Seoul:KR,Bangkok:TH,Delhi:IN,Ankara:TR,Stockholm:SE,Reykjavík:IS,Athens:GR,Vienna:AT,Amsterdam:NL,Barcelona:ES,Warsaw:PL,Kyiv:UA,"+
    "Baku:AZ,Tehran:IR,Riyadh:SA,Casablanca:MA,Dakar:SN,Addis Ababa:ET,Johannesburg:ZA,Karachi:PK,Dhaka:BD,Jakarta:ID,Manila:PH,Hong Kong:HK,Shanghai:CN,Melbourne:AU,Auckland:NZ,Vancouver:CA,Chicago:US,"+
    "San Francisco:US,Miami:US,Rio de Janeiro:BR,Lima:PE,Bogotá:CO,Santiago:CL,Havana:CU,İzmir:TR,Antalya:TR,Lisbon:PT,Dublin:IE,Edinburgh:GB,Oslo:NO,Copenhagen:DK,Helsinki:FI,Prague:CZ,Budapest:HU,Bucharest:RO,"+
    "Belgrade:RS,Sofia:BG,Sarajevo:BA,Skopje:MK,Tirana:AL,Zagreb:HR,Munich:DE,Hamburg:DE,Köln:DE,Milan:IT,Naples:IT,Venice:IT,Zürich:CH,Geneva:CH,Brussels:BE,Lyon:FR,Marseille:FR,Nice:FR,Sevilla:ES,Porto:PT,"+
    "Manchester:GB,Thessaloníki:GR,Tbilisi:GE,Yerevan:AM,Beirut:LB,Tashkent:UZ,Almaty:KZ,Saint Petersburg:RU,Adana:TR,Bursa:TR,Trabzon:TR,Gaziantep:TR,Diyarbakır:TR,Nicosia:CY,Algiers:DZ,Tunis:TN,Accra:GH,"+
    "Marrakesh:MA,Osaka:JP,Taipei:TW,Hanoi:VN,Ho Chi Minh City:VN,Kuala Lumpur:MY,Bengaluru:IN,Colombo:LK,Kathmandu:NP,Perth:AU,Montréal:CA,Seattle:US,Boston:US,Houston:US,Denver:US,Atlanta:US,Caracas:VE,Quito:EC,"+
    "Riga:LV,Vilnius:LT,Tallinn:EE,Bergen:NO,Gothenburg:SE,Novosibirsk:RU,Ulan Bator:MN").split(",");

  // One letter wrong, missing, extra or swapped still finds the city.
  function near(a,b){
    if(a===b) return true;
    const long=a.length>=b.length ? a : b,short=long===a ? b : a;
    if(long.length-short.length>1) return false;
    let at=0;
    while(at<short.length && long[at]===short[at]) at++;
    const same=(x,y)=>long.slice(at+x)===short.slice(at+y);
    return long.length>short.length ? same(1,0) : same(1,1) || long[at]===short[at+1] && long[at+1]===short[at] && same(2,2);
  }

  // `rows` are [id,name,country,ascii,lat,lon], the largest first. `parent` leads from a district to its city, `label` gives other shown names.
  function index({parent=id=>id,labels=()=>[]}={}){
    const entries=[],seen=new Set(),byName=new Map();
    const waiting=new Map([turkish,alias].flatMap(table=>Object.entries(table).map(([name,target])=>[fold(name),fold(target.split(":")[0])+":"+target.split(":")[1]])));
    const spoken=new Map();
    function add(rows){
      for(const row of rows){
        if(seen.has(row[0])) continue;
        seen.add(row[0]);
        const names=[...new Set([row[1],row[3],...labels(row)].map(fold).filter(Boolean))];
        const key=fold(row[1])+":"+row[2];
        const entry={id:parent(row[0]),country:row[2],names,part:parent(row[0])!==row[0]};
        if(!byName.has(key)) byName.set(key,entry);
        entries.push(entry);
      }
      for(const [name,key] of waiting){
        const entry=byName.get(key);
        if(!entry) continue;
        entry.names.push(name);
        spoken.set(name,entry.id);
        waiting.delete(name);
      }
    }
    // Ids in the order to offer them: the very name, names that begin so, a word inside that begins so, then slips of the finger.
    // A village called "San" does not stand before Santiago. `home` is the country being looked at: its places come first, but never before the very name.
    function find(query,{limit=30,home=null}={}){
      const term=fold(query);
      if(!term) return [];
      const groups=[[],[],[],[]],known=new Set();
      const put=(group,id,country)=>{groups[group][group && home && country===home ? "unshift" : "push"](id);};
      for(const [place,{id,country,names,part}] of entries.entries()){
        // A district leads to its city only when it is written out.
        if((term.length>3 || place<6000) && names.includes(term)) put(0,id,country);
        else if(part) continue;
        else if(groups[1].length<limit && names.some(name=>name.startsWith(term))) put(1,id,country);
        else if(term.length>2 && groups[2].length<limit && names.some(name=>name.includes(" "+term))) put(2,id,country);
      }
      if(!groups[0].length && !groups[1].length && term.length>3){
        const slip=name=>near(name,term) || name.length>term.length && near(name.slice(0,term.length),term);
        for(const {id,country,names,part} of entries.slice(0,9000)) if(!part && groups[3].length<8 && names.some(slip)) put(3,id,country);
      }
      return groups.flat().filter(id=>!known.has(id) && known.add(id)).slice(0,limit);
    }
    return {add,find,turkishId:name=>spoken.get(fold(name)),get size(){return entries.length;}};
  }

  // Countries whose name in any of the given languages is, or begins with, what was typed. `countries` are [code,...names].
  function countries(list,query,limit=4){
    const term=fold(query);
    if(!term) return [];
    const exact=[],start=[];
    for(const [code,...names] of list){
      const words=names.map(fold);
      if(words.includes(term)) exact.push(code);
      else if(term.length>1 && words.some(name=>name.startsWith(term) || term.length>3 && name.includes(" "+term))) start.push(code);
    }
    return [...exact,...start].slice(0,limit);
  }

  // Pins for the globe. `points` are {x,y,width} with the most important first; one is kept only where it and its label have room,
  // so every pin on the globe carries a name and no two are too close for a finger.
  function spread(points,{width,height,gap=44,most=16,keepOut=()=>false}){
    const kept=[];
    for(const point of points){
      if(kept.length>=most) break;
      const {x,y}=point;
      if(x<14 || x>width-14 || y<14 || y>height-40 || keepOut(x,y)) continue;
      const left=Math.max(6,Math.min(width-point.width-6,x-point.width/2)),right=left+point.width;
      const free=label=>!keepOut(label.right,label.top) && !keepOut(label.left,label.top) && !kept.some(other=>Math.hypot(other.x-x,other.y-y)<gap ||
        label.left<other.label.right+6 && label.right>other.label.left-6 && label.top<other.label.bottom+4 && label.bottom>other.label.top-4 ||
        x>other.label.left-10 && x<other.label.right+10 && y>other.label.top-8 && y<other.label.bottom+8 ||
        other.x>label.left-10 && other.x<label.right+10 && other.y>label.top-8 && other.y<label.bottom+8);
      // The name goes below its pin, or above it where that is the free side.
      const sides=[{left,right,top:y+9,bottom:y+33},{left,right,top:y-33,bottom:y-9}].filter(label=>label.top>4);
      const label=sides.find(free) || point.always && sides[0];
      if(label) kept.push({...point,label});
    }
    return kept;
  }
  // The pin a finger meant: the one right under it, a label under it, else the closest one within reach.
  function hit(pins,x,y,reach=46){
    const on=pins.find(pin=>Math.hypot(pin.x-x,pin.y-y)<16);
    if(on) return on;
    const inside=pins.find(({label})=>x>=label.left-6 && x<=label.right+6 && y>=label.top-2 && y<=label.bottom+8);
    if(inside) return inside;
    let best=null,far=reach;
    for(const pin of pins){const away=Math.hypot(pin.x-x,pin.y-y);if(away<far){far=away;best=pin;}}
    return best;
  }
  return {fold,near,index,countries,spread,hit,turkish,famous};
})();
