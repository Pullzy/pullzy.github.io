"use strict";

// Who the demo people are, free of DOM. A face is always one person, so nobody meets the same portrait under two names.
globalThis.PullzyCastCore=(()=>{
  const words=text=>text.split(" ");
  // Fifty-six women and fifty-six men (and ten people outside those two): key, name, age, home country, nature, photos.
  // Each letter is one photo: a portrait, c café, s street, g evening out, l books or gallery, h coast, y dinner,
  // t bar or stage, b sunset, k candlelight, p park, d hills, e home, m market. The first two follow their interests.
  // After + come the photos that only turn up in a chat. Files come from araclar/kadro.
  const roster={
    woman:[
      "w36 Ece 31 TR warm ahmk","w45 Melis 29 TR playful aok+g","w85 Defne 27 TR witty ask+w","w2 Selin 34 TR coy abk+r",
      "w28 Taís 28 BR dreamy adyk","w56 İrem 30 TR bold aprk","w31 Hana 32 JP bold ask+f","w88 Naz 28 TR coy ak+sc",
      "w44 Inès 28 FR coy adljk","w59 Gizem 35 TR dreamy ahrk","w89 Camille 31 FR bold asmpk","w48 Giulia 35 IT bold ask+l",
      "w65 Imani 29 US coy abk+t","w49 Buse 34 TR warm aoejk","w72 Ananya 30 IN playful ahwk","w70 Lucía 37 ES witty ajk+e",
      "w64 Aiko 31 JP bold aptdk","w71 Pelin 40 TR coy abcok","w99 Larissa 36 BR warm aok+y","w86 Aslı 35 TR playful aptk",
      "w10 Amara 27 NG witty asgdk","w11 Vera 44 DE coy ajk+f","w17 Priya 26 IN dreamy arck","w26 Zoe 33 GB bold apk+y",
      "w27 Elena 38 IT playful abmhk","w32 Naomi 37 US witty adk+w","w38 Katrin 39 DE coy ak+ow","w4 Mei 41 CN dreamy aslk",
      "w95 Grace 40 GB bold ab+gk","w37 Yuna 43 KR bold ajfk","w73 Jana 33 DE coy ahk+r","w58 Linh 31 VN warm ark+f",
      "w60 Aïssa 30 FR dreamy ad+gk","w67 Olivia 36 US bold ahck","w74 Luana 32 BR bold apk+y","derya Derya 28 TR coy olk",
      "ada Ada 28 TR warm stk","maia Maia 30 GB playful sk+y","rina Rina 29 JP witty bwk","bot-0 Eylül 29 TR coy jmk",
      "bot-3 Alba 31 ES coy ok+e","atelier-0 Yasemin 30 TR warm dfk","atelier-3 Ceren 33 TR playful slk","studio-0 Simge 32 TR witty rk+t",
      "studio-3 Kiara 29 US coy pfk","blond-0 Greta 34 DE dreamy bmk","blond-3 Lina 30 FR bold sk+c","candid-0 Damla 31 TR bold k+jr",
      "candid-6 Nehir 29 TR witty k+sg","turkish-pair-0 Elif 32 TR coy k+sl",
      "w101 Zeynep 33 TR warm ah+ke","w102 Melike 29 TR witty al+kp","w104 Sude 31 TR dreamy ab+kc","w107 Ebru 35 TR bold ap+ke",
      "w110 Nihal 36 TR coy ah+kc","w111 Handan 45 TR playful ay+kp"
    ],
    man:[
      "m2 Kerem 34 TR bold ahtk","m9 Mert 31 TR coy ask+w","m46 Luca 29 IT warm ak+pr","m42 Can 33 TR playful ahk+r",
      "m26 Rafael 34 BR witty aogbk","m16 Barış 36 TR coy apk+e","m49 Kofi 33 GB dreamy ask+y","m78 Efe 28 TR bold aoek",
      "m32 Finn 30 DE playful apk+e","m48 Arda 28 TR witty adtjk","m76 Kwame 28 GB coy ahk+y","m96 Javier 43 ES dreamy abk+m",
      "m74 Emil 31 DE bold aj+wk","m41 Onur 37 TR bold adk+c","m51 Diego 27 MX coy aoek","m60 Cem 36 TR warm ahek",
      "m62 Elias 38 DE dreamy abk+r","m24 Bora 41 TR bold ad+ck","m90 Lukas 40 DE bold aslk","m80 Levent 45 TR coy ajk+m",
      "m93 Selim 41 TR warm aok+f","m12 Daniyar 33 KZ playful abthk","m13 Julien 43 FR witty apgk","m14 Marco 44 IT coy adk+y",
      "m19 Idris 38 NG coy apwk","m33 Emeka 37 NG warm asck","m35 Matthias 45 DE playful abk+g","m36 André 36 BR witty adyjk",
      "m40 Hugo 39 FR coy ahmk","m43 Adi 32 IN dreamy aoek","m52 Andrés 40 CO bold ajk+m","m54 Stefan 42 DE bold asfrk",
      "m64 Rohan 32 IN witty apk+t","m68 Sergio 40 ES coy aork","m75 Vikram 38 IN dreamy adcbk","m88 Malik 31 FR bold asljk",
      "emir Emir 31 TR bold hlk","atlas Atlas 30 TR coy rgk","samir Samir 31 FR warm sk+f","mateo Mateo 32 MX playful hwk",
      "bot-1 Noah 30 US bold bmk","bot-4 Ravi 29 IN bold pk+w","atelier-1 Ozan 35 TR coy dck","atelier-4 Kenji 31 JP warm ryk",
      "studio-1 Anton 33 DE playful jk+t","studio-4 Amir 32 GB witty dlk","blond-1 Theo 36 GB coy ogk","blond-4 Oliver 34 GB dreamy hk+f",
      "candid-2 Tuna 30 TR warm k+pe","turkish-pair-2 Jun 29 KR playful k+ow",
      "m101 Kaan 33 TR warm ah+kc","m102 Serkan 41 TR witty am+ke","m103 Berk 29 TR dreamy as+kb","m104 Yusuf 36 TR playful ap+ke",
      "m105 Tolga 38 TR coy al+kd","m106 Okan 31 TR bold at+ke"
    ],
    nonbinary:[
      "candid-4 Deniz 29 TR coy k+sy","bot-2 Avery 30 US dreamy sck","atelier-5 Remy 31 FR bold bfk","studio-2 Sasha 33 DE bold sk+t",
      "blond-2 Robin 28 DE coy jgk","turkish-pair-4 Jules 31 FR warm k+bg","bot-5 Ekin 29 TR playful ok+e","studio-5 Toprak 34 TR witty hlk",
      "atelier-2 Rowan 32 GB bold sfk","blond-5 Kit 30 GB coy dk+w"
    ]
  };
  // Second photo of the same person, taken in the earlier rounds.
  const pairs={"candid-0":"candid-1","candid-6":"candid-7","turkish-pair-0":"turkish-pair-1","candid-2":"candid-3","turkish-pair-2":"turkish-pair-3","candid-4":"candid-5","turkish-pair-4":"turkish-pair-5"};
  const natures=["warm","coy","bold","playful","dreamy","witty"];
  const written=globalThis.PullzyCastBios || {};
  function photosOf(key,shots){
    const [profile,chat=""]=shots.split("+"),fresh=/^[wm]\d+$/.test(key),file=key==="candid-0" ? "candid-1" : key;
    const all=[...profile+chat].map((shot,index)=>({src:"people/"+file+"-"+(index+(fresh ? 1 : 2)),shot}));
    const photos=all.slice(0,profile.length),snaps=all.slice(profile.length);
    return {snaps,photos:fresh ? photos : [{src:key,shot:"a"},...(pairs[key] ? [{src:pairs[key],shot:"a"}] : []),...photos]};
  }
  // The same hundred people everywhere: a name, a face and a nature belong together in every city; cast-bios.js holds what they say about themselves.
  const people=Object.fromEntries(Object.entries(roster).map(([identity,rows])=>[identity,rows.map(row=>{
    const [key,name,age,home,nature,shots]=row.split(" "),{photos,snaps}=photosOf(key,shots);
    const {work,interests,bio}=written[key];
    return {key,identity,name,age:Number(age),home,nature,photos,snaps,portrait:photos[0].src,work,interests,bio};
  })]));
  // One city's order. Curated profiles of that city are left out because they are already there.
  function cast(seed,identity,{exclude=[]}={}){
    const list=people[identity].filter(person=>!exclude.includes(person.key)),from=seed%list.length;
    return list.slice(from).concat(list.slice(0,from));
  }
  // People of the country come first. Where it has enough people of its own, someone from elsewhere is a rare guest:
  // one for every twelve, and the others belong to their own cities. Where it hasn't, the rest of the roster follows.
  const enough=10,rare=12;
  function settle(list,distance,all=false){
    const ranked=list.map((person,index)=>({person,index,far:distance(person.home)})).sort((a,b)=>a.far-b.far || a.index-b.index);
    const locals=ranked.filter(row=>!row.far),others=ranked.filter(row=>row.far),order=[];
    const rest=all || locals.length<enough ? others : others.slice(0,Math.floor(locals.length/rare));
    while(locals.length || rest.length){order.push(...locals.splice(0,rare));if(rest.length) order.push(...rest.splice(0,locals.length ? 1 : rest.length));}
    return order.map(row=>row.person);
  }
  // Conversations saved before the roster existed point to a number. They keep the gender they had.
  function legacy(index,curated){
    const pool=curated ? ["nonbinary"] : ["woman","man","nonbinary","woman"];
    pool.push("woman","man","nonbinary","woman","man","nonbinary","nonbinary","man",
      "woman","nonbinary","man","woman","man","nonbinary","woman","man","nonbinary","woman","nonbinary","man");
    const identity=pool[index] || ["woman","man","nonbinary"][index%3],list=people[identity];
    return list[index%list.length];
  }
  // Keeps the ranking, but a face or a name that was just seen waits its turn. The first `fixed` people keep their place.
  function spread(people,recent=[],fixed=0,limit=40){
    const waiting=people.slice(fixed),order=people.slice(0,fixed);
    const seen=()=>recent.concat(order);
    while(waiting.length && order.length<fixed+limit){
      let index=-1;
      for(const [faceGap,nameGap] of [[10,30],[7,30],[4,20],[2,8],[1,1]]){
        const shown=seen(),lately=shown.slice(-faceGap).map(person=>person.portrait),called=shown.slice(-nameGap).map(person=>person.name);
        index=waiting.findIndex(person=>!lately.includes(person.portrait) && !called.includes(person.name));
        if(index>=0) break;
      }
      order.push(...waiting.splice(Math.max(0,index),1));
    }
    return order.concat(waiting);
  }
  return {people,natures,cast,settle,legacy,spread};
})();
