"use strict";

// How people from different countries write, free of DOM: which language they use, how neat or loose their typing is,
// how they laugh and how a new chat begins. A line is [Turkish, English] and may carry the local wording as a third text.
// Whole translations live in voices-lines.js.
globalThis.PullzyVoicesCore=(()=>{
  const full=["tr","en","de","fr","es","it","pt"];
  const countries={
    tr:"TR",de:"DE AT CH LI",fr:"FR BE LU MC SN CI CM CD",es:"ES MX AR CL CO PE UY PY BO EC VE CU DO CR PA GT HN SV NI PR",it:"IT SM VA",pt:"PT BR AO MZ",
    en:"GB US IE AU NZ CA ZA NG KE GH UG SG IN JM"
  };
  const native=Object.fromEntries(Object.entries(countries).flatMap(([tongue,list])=>list.split(" ").map(code=>[code,tongue])));
  const scripts={JP:"ja",KR:"ko",CN:"zh",TW:"zh",HK:"zh",RU:"ru",BY:"ru",KZ:"ru",NL:"nl",GR:"el",CY:"el",PL:"pl",VN:"vi",EG:"ar",SA:"ar",AE:"ar",MA:"ar",TN:"ar",DZ:"ar",JO:"ar",LB:"ar",IQ:"ar",QA:"ar",KW:"ar"};
  const hash=text=>[...String(text)].reduce((sum,letter)=>(sum*33+letter.charCodeAt(0))>>>0,5381);
  function dice(seed){let value=(seed>>>0) || 1;return ()=>{value=(value+0x6D2B79F5)>>>0;let mix=value;mix=Math.imul(mix^mix>>>15,mix|1);mix^=mix+Math.imul(mix^mix>>>7,mix|61);return ((mix^mix>>>14)>>>0)/4294967296;};}

  // Someone who shares your language uses it. Everyone else writes the language of the city they live in;
  // where there is no full set of lines for it, they write English with a word of their own.
  // `seed` gives everyone a habit: with someone from another country many start in English, whoever lives abroad even more so.
  // `knows` lists the other languages you are known to read; someone who shares one of them simply uses it.
  function tongueOf({home,country}={},locale="tr",seed=null,knows=[]){
    const mother=native[home],local=native[country] || "en",habit=seed===null ? 1 : hash("habit"+seed)%100/100;
    if(mother===locale) return locale;
    if(knows.includes(mother)) return mother;
    if(home===country || mother===local) return local!==locale && habit<.45 ? "en" : local;
    return local===locale || habit>=.6 ? local : "en";
  }
  // Everyone here manages in English, their mother tongue and the language around them.
  const speaks=({home,country}={},tongue)=>tongue==="en" || native[home]===tongue || native[country]===tongue;
  const small=Object.fromEntries(Object.entries({
    tr:"bir ve cok ne bu su icin var yok selam merhaba evet hayir naber nasil nasilsin iyi iyiyim tamam ama gibi daha sen ben mi misin musun miyim bugun degil bence neden niye",
    de:"und ich du nicht ist das wie was bin hast habe mir dir auch aber heute ja nein gut geht gerne warum wo",
    fr:"je tu est pas les une et mais moi toi aussi oui non bien quoi avec pour suis es bonjour salut pourquoi",
    es:"el los una pero yo tu eres estoy que muy si no hola tambien con para hoy bien donde como por",
    it:"il sono sei che non ma anche io tu ciao oggi bene molto con per come cosa perche",
    pt:"voce nao sim eu uma mas tambem oi hoje bem muito com para obrigado obrigada tudo estou"
  }).map(([tongue,words])=>[tongue,new Set(words.split(" "))]));
  // One of these is enough on its own: nobody writes them in another language.
  const sure=Object.fromEntries(Object.entries({
    tr:"selam merhaba slm mrb naber nbr nasilsin iyiyim kotu kotuyum fena evet hayir gunaydin tesekkurler sagol canim guzelim tatlim yorgunum sikildim napiyorsun napiyosun napiyon naapiyosun nasisin nasilsiniz nerdesin nerelisin yapiyorsun yapiyosun olur tamam peki tabii yok",
    de:"hallo danke schlecht",fr:"bonjour salut coucou merci",es:"hola gracias buenas",it:"grazie",pt:"obrigado obrigada tudo"
  }).map(([tongue,words])=>[tongue,new Set(words.split(" "))]));
  // The language of a message, when two of its everyday words, or one that belongs to that language alone, leave no doubt.
  function detect(text){
    const said=String(text).toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ı/g,"i").split(/[^a-z]+/).filter(Boolean);
    const [first,second]=Object.entries(small).map(([tongue,words])=>[said.filter(word=>words.has(word)).length+2*said.filter(word=>sure[tongue]?.has(word)).length,tongue]).sort((a,b)=>b[0]-a[0]);
    return first[0]>=2 && first[0]>second[0] || /[ğış]/i.test(text) && first[1]==="tr" && first[0] ? first[1] : null;
  }
  const lookup=new Map(),patterns=[];
  // Rows are [English, German, French, Spanish, Italian, Portuguese]; {} stands for a name or a place.
  function learn(rows){
    for(const [english,...rest] of rows){
      const entry={de:rest[0],fr:rest[1],es:rest[2],it:rest[3],pt:rest[4]};
      if(!english.includes("{}")){lookup.set(english,entry);continue;}
      const parts=english.split("{}").map(part=>part.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"));
      patterns.push([new RegExp("^"+parts.join("(.*?)")+"$","s"),entry]);
    }
  }
  function translate(english,tongue){
    const exact=lookup.get(english);
    if(exact) return exact[tongue] || null;
    for(const [pattern,entry] of patterns){
      const found=pattern.exec(english);
      if(!found || !entry[tongue]) continue;
      let index=1;
      return entry[tongue].replaceAll("{}",()=>{const part=found[index++] || "";return translate(part,tongue) || part;});
    }
    return null;
  }
  // {he|she} follows the person writing, [he|she] the person reading.
  const agree=(text,me,you)=>text.replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(all,he,she)=>me==="woman" ? she : he).replace(/\[([^[\]|]*)\|([^[\]|]*)\]/g,(all,he,she)=>you==="woman" ? she : he);
  // The line in one language. Falls back to English, never to Turkish.
  function say(line,tongue,{me="",you=""}={}){
    if(tongue==="tr") return line[0];
    if(tongue==="en") return line[1];
    return agree(line[2] || translate(line[1],tongue) || line[1],me,you);
  }

  // The first word people use where they live.
  const heys={
    TR:["Selam","Naber","Heyy","Merhaba"],DE:["Hey","Na","Moin","Huhu"],AT:["Servus","Griaß di","Hey"],CH:["Hoi","Salü","Hey"],FR:["Coucou","Salut","Hello"],BE:["Salut","Coucou"],
    ES:["Holaa","Buenas","Ey"],MX:["Holaa","Qué onda","Holi"],AR:["Hola","Buenas","Holaa"],CO:["Holaa","Quiubo"],CL:["Holaa","Wena"],PE:["Holaa","Habla"],
    IT:["Ciao","Ehi","Ciaoo"],PT:["Olá","Oii","Então"],BR:["Oii","Oi","E aí"],GB:["Hiya","Heyy","Alright"],IE:["Hiya","How’s it going"],US:["Hey","Heyy","Hi there"],CA:["Hey","Hi hi"],AU:["Heya","Hey hey"],
    NG:["Heyy","How far"],IN:["Hii","Hey, namaste"],JP:["Konnichiwa","Yoroshiku"],KR:["Annyeong","Annyeong~"],CN:["Nǐ hǎo","Hi hi"],VN:["Chào bạn","Hii"],KZ:["Salem","Privet"],RU:["Privet","Hi hi"],
    NL:["Hoi","Heyy"],GR:["Geia sou","Hii"],PL:["Hejka","Cześć"],SE:["Hej","Hejsan"],DK:["Hejsa"],NO:["Hei"],FI:["Moi"],EG:["Salam","Ahlan"],AE:["Marhaba"],MA:["Salam"],TH:["Sawasdee"],ID:["Halo","Haii"],PH:["Hello po"],UA:["Pryvit"],IL:["Shalom"],IR:["Salam"]
  };
  const heyOf=(country,random)=>{const list=heys[country] || ["Hey","Hi"];return list[Math.floor(random()*list.length)];};

  // Laughs. Turkish ones may turn into a mash of keys, Spanish into jaja, Brazilian into kkkk.
  const many=(part,least,most,random)=>part.repeat(least+Math.floor(random()*(most-least+1)));
  function mash(random){
    const pairs=["sj","kd","js","dk","jd","hj"],pair=pairs[Math.floor(random()*pairs.length)],noise="sjkdhagf";
    let text=many(pair,2,4,random);
    for(let index=Math.floor(random()*3);index>=0;index--) text+=noise[Math.floor(random()*noise.length)];
    return random()<.3 ? "ha"+text : text;
  }
  const laughs={
    tr:[random=>many("ha",3,4,random),random=>"a"+many("ha",2,4,random),random=>many("ha",2,3,random)+"h",mash,mash,mash,()=>"hehe",()=>"puhahah",()=>"😂"],
    en:[random=>many("ha",2,3,random),()=>"lol",()=>"lmao",random=>"a"+many("ha",2,3,random),()=>"hahah",()=>"😂"],
    de:[random=>many("ha",2,3,random),()=>"hihi",()=>"hahah",()=>"lol",()=>"😂"],
    fr:[()=>"mdr",()=>"mdrr",()=>"ptdr",random=>many("ha",2,3,random),()=>"😂"],
    es:[random=>many("ja",2,4,random),random=>many("ja",2,3,random)+"j",()=>"jajsjs",random=>"a"+many("ja",2,3,random),()=>"😂"],
    it:[random=>"a"+many("ha",1,3,random)+"h",random=>many("ha",3,4,random),()=>"😂"],
    pt:[random=>many("k",4,9,random),random=>many("k",4,7,random),()=>"rsrs",random=>many("ha",3,3,random),()=>"😂"]
  };
  const homeLaughs={PT:["ahah","hahaha","eheh"],JP:["笑","www","haha"],KR:["ㅋㅋㅋ","ㅎㅎ","ㅋㅋㅋㅋ"],CN:["哈哈哈","haha"],VN:["hihi","haha"],KZ:["ахаха",")))","haha"],RU:["ахаха",")))"],TH:["5555"],ID:["wkwkwk"],GR:["χαχα","haha"],EG:["هههه","haha"],AE:["هههه","haha"],NG:["😂😂","lol"],IN:["haha","hahaha","😂😂"]};
  function laugh(tongue,country,random){
    const own=homeLaughs[country];
    if(own && (tongue==="en" || country==="PT" && tongue==="pt")) return own[Math.floor(random()*own.length)];
    const list=laughs[tongue] || laughs.en;
    return list[Math.floor(random()*list.length)](random);
  }
  const laughed=text=>/(ha){2,}|(ah){2,}|(he){2,}|(ja){2,}|\bk{4,}|rsrs|\blo+l\b|lmao|\bmdr+|ptdr|[sjkdhfg]{5,}|\b[sjkdhfg]{4,}a?\b|😂|🤣/i.test(String(text || ""));

  // 0 writes with care, 1 types with one thumb. It stays with the person; age makes it a little neater.
  const looseness=(seed,age=30)=>Math.max(0,Math.min(1,((hash("write"+seed)%100)/100)*1.05-Math.max(0,age-36)*.022));
  const word=(source,flags="g")=>new RegExp("(?<![\\p{L}])(?:"+source+")(?![\\p{L}])",flags+"u");
  // [pattern, replacement, from which looseness, how often]
  const habits={
    tr:[
      [word("ne yapıyorsun","gi"),"napıyosun",.25,.9],[/([ıiuüa])yorsun(?![a-zçğıöşü])/g,"$1yosun",.3,.7],[/([ıiuü])yor(?=[\s,.!?]|$)/g,"$1yo",.45,.6],[/([ıiuü])yorum(?![a-zçğıöşü])/g,"$1yom",.72,.35],
      [word("bir şey"),"bi şey",.25,.8],[word("bir"),"bi",.4,.55],[word("değil mi"),"di mi",.3,.9],[word("burada"),"burda",.2,.8],[word("orada"),"orda",.2,.8],[word("nerede"),"nerde",.2,.9],[word("neredesin"),"nerdesin",.2,.9],
      [word("tamam","gi"),"tmm",.78,.4],[word("evet","gi"),"evett",.5,.35],[word("güzel"),"güzell",.6,.25],[word("çok"),"çook",.55,.25],[word("herhalde"),"heralde",.4,.8],[word("teşekkür ederim","gi"),"teşekkürler",.3,.5],[word("yarın"),"yarin",.9,.3]
    ],
    en:[[/(\w)’(s|m|re|ll|d|ve|t)\b/g,"$1$2",.45,.7],[word("you"),"u",.86,.6],[word("your"),"ur",.88,.5],[word("because"),"cause",.4,.7],[word("going to"),"gonna",.3,.8],[word("want to"),"wanna",.35,.8],[word("really"),"rly",.85,.4],[word("so"),"sooo",.7,.2],[word("I"),"i",.5,1]],
    de:[[word("ich habe","gi"),"ich hab",.2,.8],[word("nicht"),"nich",.75,.4],[word("eine"),"ne",.5,.5],[word("einen"),"nen",.45,.6],[word("ist"),"is",.65,.5],[word("etwas"),"was",.35,.7],[word("einfach"),"einfach",1,0],[word("vielleicht"),"vllt",.6,.6],[word("wieder"),"wieder",1,0]],
    fr:[[word("tu es"),"t’es",.2,.9],[word("tu as"),"t’as",.2,.9],[word("je suis","gi"),"chui",.75,.5],[word("parce que"),"pcq",.6,.6],[word("quelque chose"),"qqch",.7,.5],[word("beaucoup"),"bcp",.6,.6],[/\bne ([\p{L}’]+) pas\b/gu,"$1 pas",.3,.8],[/\bje n’([\p{L}]+) pas\b/giu,"j’$1 pas",.35,.7],[/\bn’([\p{L}]+) pas\b/gu,"$1 pas",.35,.7],[word("c’est","gi"),"c",.86,.4]],
    es:[[/[¿¡]/g,"",.15,1],[word("que"),"q",.72,.5],[word("porque"),"xq",.75,.6],[word("también"),"tmb",.6,.6],[word("para"),"pa",.8,.4],[word("muy"),"muyy",.6,.25],[word("nada"),"nada",1,0]],
    it:[[word("comunque"),"cmq",.4,.8],[word("non"),"nn",.8,.5],[word("perché"),"xké",.85,.5],[word("troppo"),"troppoo",.6,.3],[word("molto"),"molto",1,0],[word("qualcosa"),"qualcosa",1,0]],
    pt:[[word("você"),"vc",.35,.9],[word("vocês"),"vcs",.35,.9],[word("também"),"tb",.4,.8],[word("porque"),"pq",.5,.8],[word("que"),"q",.85,.4],[word("está"),"tá",.25,.9],[word("estou"),"tô",.25,.9],[word("beleza"),"blz",.6,.5],[word("muito"),"mt",.7,.5]]
  };
  const lower=(text,tongue)=>tongue==="tr" ? text.toLocaleLowerCase("tr") : text.toLowerCase();
  // Rewrites a neat line the way this person types. Lines about consent, safety or being a demo stay exactly as written.
  function human(text,tongue,{seed=0,turn=0,age=30,country="",laugh:chance=.08}={}){
    if(/demo|[“”"„«»]/i.test(text)) return {text,after:null};
    const loose=looseness(seed,age),random=dice(hash(text)+seed*31+turn*7);
    let out=text,after=null;
    for(const [pattern,next,from,often] of habits[tongue] || []) if(loose>=from && random()<often) out=out.replace(pattern,next);
    if(loose>.18){
      // Sentences lose the capital and the last full stop; German keeps its nouns unless the person never bothers.
      if(loose>.82) out=lower(out,tongue);
      else out=out.replace(loose>.42 ? /(^|[.!?…]\s+)(\p{L})/gu : /(^)(\p{L})/gu,(all,before,letter)=>random()<.35+loose*.7 ? before+lower(letter,tongue) : all);
      out=out.replace(/(?<!\.)\.$/,"");
      if(loose>.6) out=out.replace(/, /g,()=>random()<.4 ? " " : ", ");
      if(loose>.68 && random()<.5) out=out.replace(/\?$/,random()<.3 ? "??" : "");
    }
    if(random()<chance){
      const sound=laugh(tongue,country,random);
      out=random()<.4 ? sound+" "+(loose>.18 ? out.replace(/^\p{Lu}/u,letter=>lower(letter,tongue)) : out) : out.replace(/\.$/,"")+" "+sound;
    }else if(loose>.5 && random()<.06){
      // A slip of the thumb, put right in the next message.
      const target=out.match(/(?<!\p{L})\p{Ll}{6,}(?!\p{L})/u)?.[0];
      if(target){
        const at=1+Math.floor(random()*(target.length-3)),slip=target.slice(0,at)+target[at+1]+target[at]+target.slice(at+2);
        if(slip!==target){out=out.replace(target,slip);after=target+"*";}
      }
    }
    return {text:out,after};
  }

  // A few words in other languages, turned into the English words the chat already understands.
  const hints=[
    [/\b(hallo|moin|servus|na du|coucou|salut|bonjour|hola|buenas|ciao|ehi|oi+|ola|olá)\b/i,"hello"],
    [/(wie geht|wie läuft|ça va|comment (vas|tu vas)|qué tal|que tal|cómo estás|como estas|come stai|come va|tudo bem|como vai|como (você )?est[aá])/i,"how are you"],
    [/(was machst du (so|gerade)|tu fais quoi|que fais[- ]tu|qué haces|que haces|cosa fai|che fai|o que (você |vc )?(está|tá|ta) fazendo|fazendo o qu[eê])/i,"what are you doing"],
    [/(schick|zeig).*(foto|bild)|(envoie|montre).*photo|(mand|envi|pas|pás|enseñ)\w*.*foto|(manda|envia).*foto/i,"send me a photo"],
    [/(gute nacht|bonne nuit|buenas noches|buonanotte|boa noite)/i,"good night"],[/(guten morgen|bonjour|buenos días|buenos dias|buongiorno|bom dia)/i,"good morning"],
    [/\b(danke|merci|gracias|grazie|obrigad[oa]|valeu)\b/i,"thanks"],[/(tut mir leid|sorry|désolée?|lo siento|perdón|perdona|scusa|desculpa)/i,"sorry"],
    [/\b(tschüss|bis später|bis dann|à plus|au revoir|adiós|hasta luego|a dopo|tchau|até mais)\b/i,"bye"],
    [/(du bist (so |sehr )?(schön|süß|hübsch)|tu es (très |trop )?(belle|beau|mignon)|(qué|que) (guap|lind|bonit)|eres (muy )?(guap|lind)|sei (molto |davvero )?(bell|carin)|(você|vc) é (muito )?(lind|bonit)|que (lind|gat))/i,"beautiful"],
    [/(treffen wir|wollen wir uns|on se voit|se voir|quedamos|nos vemos|vernos|ci vediamo|vederci|vamos (sair|nos ver)|bora sair)/i,"shall we meet"],
    [/(bist du (ein bot|echt)|tu es (un bot|réel)|eres (un bot|real)|sei (un bot|vero|vera)|(você|vc) é (um bot|real))/i,"are you a bot"],
    [/(langsam|doucement|más despacio|mas despacio|piano piano|vai com calma|hör auf|arrête|para ya|basta|smettila|pare com)/i,"slow down stop"],
    [/(was arbeitest|beruflich|tu fais quoi dans la vie|a qué te dedicas|trabajas|che lavoro|com o que (você )?trabalha)/i,"what do you do"],
    [/(traurig|triste|geht.*(schlecht|nicht gut)|ça va pas|estoy mal|sto male|tô mal|estou mal)/i,"sad"]
  ];
  const understand=text=>hints.filter(([pattern])=>pattern.test(text)).map(([,english])=>english).join(" ");

  // ── How a chat begins ──────────────────────────────────────────────────────
  const starts={
    hello:[["{}! Nasıl gidiyor?","{}! How’s it going?"],["{}! Bugün günün nasıl geçti?","{}! How was your day?"],["{}, sonunda eşleştik.","{}, we finally matched."],["{}! Aklımda üç açılış cümlesi vardı, hepsini unuttum.","{}! I had three opening lines ready and forgot them all."]],
    looked:[["{}! Bana dönüp bir daha bakmışsın. Fark ettim.","{}! You came back to look at me again. I noticed."],["{}! Geçip gitmişsin, sonra dönmüşsün. Ne değişti?","{}! You went past me, then came back. What changed?"]],
    profile:{
      coffee:[["Profilinde kahve yazıyor. Kaçıncı fincandasın bugün?","Your profile says coffee. Which cup are you on today?"],["Kahveci biriyle eşleştim, günüm kurtuldu. Nerede içiyorsun en çok?","I matched with a coffee person, day saved. Where do you usually go?"]],
      music:[["Profilinde müzik görünce durdum. Şu an kulağında ne çalıyor?","I stopped when I saw music on your profile. What are you listening to right now?"],["Müzik yazmışsın. En son hangi konsere gittin?","You put music down. What was your last gig?"]],
      art:[["Sanat seviyorsun demek. En son neyin önünde uzun uzun durdun?","So you like art. What did you last stand in front of for ages?"],["Sanat yazmanı sevdim. Üreten taraf mısın, bakan taraf mı?","I like that you wrote art. Do you make it or look at it?"]],
      outdoors:[["Doğa seven biri, güzel. En son nereye kaçtın?","An outdoors person, nice. Where did you last escape to?"],["Profiline bakınca canım yürüyüş çekti. Deniz mi orman mı?","Your profile made me want to go for a walk. Sea or forest?"]],
      games:[["Oyun yazmışsın. İyi misin yoksa sadece iddialı mı?","You wrote games. Are you good or just confident?"],["Oyun sevdiğini gördüm. Kaybedince küsüyor musun?","I saw you like games. Do you sulk when you lose?"]],
      travel:[["Seyahat yazanlara hep aynı soruyu sorarım: bir daha gitmek istediğin yer neresi?","I always ask travellers the same thing: where would you go back to?"],["Gezen biri daha. Son biletin nereyeydi?","Another traveller. Where was your last ticket to?"]]
    },
    bio:[["Profil yazını iki kere okudum, hoşuma gitti.","I read your bio twice. I liked it."],["Kendini anlatışın diğerlerine benzemiyor.","The way you describe yourself isn’t like the others."]],
    plain:[["Profilinde az şey yazmışsın, merak ettirdin. Bir şey anlat.","You wrote so little on your profile that I got curious. Tell me something."],["Sana üç soru soracaktım, birini sen seç: kahve, müzik, yolculuk.","I had three questions for you. Pick one: coffee, music, travel."]],
    photo:[["Bu fotoğrafta takıldım kaldım. Nerede çekildi?","I got stuck on this photo. Where was it taken?"],["Bu karenin hikâyesi var gibi, anlatsana.","This one looks like it has a story. Tell me."],["Fotoğrafının ışığı çok güzel. Kim çekti?","The light in your photo is lovely. Who took it?"],["Bunu görünce geçemedim.","I saw this one and couldn’t move on."],["İtiraf: seni bu fotoğraf yüzünden beğendim.","Confession: this photo is why I liked you."]],
    nudge:[["Titreşimi hissettin mi? Bendim.","Did you feel that buzz? It was me."],["Yazacak bir şey bulamadım, seni titrettim.","Couldn’t think of what to write, so I buzzed you."],["Tık tık. Orada mısın?","Knock knock. Are you there?"]],
    balloon:[["O balon kendi kendine gelmedi, haberin olsun.","That balloon didn’t send itself, just so you know."],["Önce balon attım, cümle sonra gelir dedim.","Balloon first, words later, I thought."],["Balonu tuttun mu yoksa patlattın mı?","Did you catch the balloon or pop it?"]],
    gif:[["Cümle kurmak yerine bunu attım.","I sent this instead of a sentence."],["Şu an tam olarak bu haldeyim.","This is exactly me right now."]],
    wait:[["Kim önce yazacak diye bakıyordum, dayanamadım.","I was waiting to see who’d write first. I gave in."],["Sen yazarsın sandım. Neyse, ben başlıyorum.","I thought you’d write. Fine, I’ll start."],["Eşleşip susan iki kişi olduk, bu bir rekor.","We matched and both went quiet. That’s a record."]],
    snap:[["Selam yerine bunu bırakıyorum.","I’m leaving this instead of a hello."]]
  };
  const kinds={hello:14,profile:19,photo:14,wait:17,nudge:8,balloon:7,gif:6,nudgeLine:5,balloonLine:5,gifLine:3,snap:2};
  const lean={coy:{wait:2,snap:0,nudge:1.4},bold:{photo:1.7,snap:3,wait:.5,nudgeLine:1.6},playful:{nudge:2,balloon:1.8,gif:2,gifLine:2},dreamy:{wait:1.4,balloon:1.8,profile:1.2},witty:{profile:1.6,gifLine:2,nudgeLine:1.6},warm:{hello:1.5,balloonLine:1.8,profile:1.2}};
  function startKind({nature="warm",seed=0,photo=true,bio=false,interests=[],looked=false}={}){
    if(looked) return "hello";
    const odds=Object.entries(kinds).map(([kind,share])=>[kind,share*(lean[nature]?.[kind] ?? 1)]).filter(([kind])=>kind!=="photo" || photo);
    let at=dice(hash("start"+seed))()*odds.reduce((sum,[,share])=>sum+share,0);
    return odds.find(([,share])=>(at-=share)<0)?.[0] || "hello";
  }
  // items are sent in order; `later` is said only if you stay quiet; `chips` help you go first.
  function start({person={},me={},seed=0,shared=[],looked=false,country="TR",kind}={}){
    const random=dice(hash("open"+seed)),pick=list=>list[Math.floor(random()*list.length)];
    const interests=me.interests || [],topic=shared[0] || interests.find(key=>starts.profile[key]);
    kind ||= startKind({nature:person.nature,seed,photo:Boolean(me.photo),bio:Boolean(me.bio),interests,looked});
    const fill=line=>{const hey=heyOf(country,random)+(me.name && random()<.45 ? " "+me.name : "");return line.map(text=>text.replace("{}",hey));};
    const comment=()=>topic ? pick(starts.profile[topic]) : pick(me.bio ? starts.bio : starts.plain);
    const items=[];let later=null,asked=null;
    if(kind==="hello"){
      const line=pick(looked ? starts.looked : starts.hello);
      items.push({line:fill(line)});
      if(!looked && line[0].endsWith("?")) asked="mood";
    }
    if(kind==="profile"){if(random()<.4) items.push({line:fill(["{}","{}"])});items.push({line:comment()});asked=topic || null;}
    if(kind==="photo") items.push({photoNote:pick(starts.photo)});
    if(kind==="nudge" || kind==="nudgeLine") items.push({nudge:true});
    if(kind==="balloon" || kind==="balloonLine") items.push({balloon:true});
    if(kind==="gif" || kind==="gifLine") items.push({gif:pick(["hello","wink","peek","smile"])});
    if(kind==="nudgeLine") items.push({line:pick(starts.nudge)});
    if(kind==="balloonLine") items.push({line:pick(starts.balloon)});
    if(kind==="gifLine") items.push({line:pick(starts.gif)});
    if(kind==="snap") items.push({snap:pick(starts.snap)});
    if(kind==="wait") later={after:150000+Math.floor(random()*120000),line:pick(starts.wait)};
    else if(kind==="nudge") later={after:55000,line:pick(starts.nudge)};
    else if(kind==="balloon") later={after:60000,line:pick(starts.balloon)};
    else later={after:80000+Math.floor(random()*20000),line:null};
    return {kind,items,later,asked};
  }
  // Three ideas for writing first, taken from their profile.
  function firstWords(person={}){
    const by={coffee:["Kahveni nasıl içersin?","How do you take your coffee?"],music:["Bugün ne dinledin?","What did you listen to today?"],art:["En son hangi sergiye gittin?","What was the last show you saw?"],outdoors:["Deniz mi, orman mı?","Sea or forest?"],games:["Tavlada iyi misin?","Are you any good at backgammon?"],travel:["Son yolculuğun nereyeydi?","Where was your last trip?"]};
    const ideas=(person.interests || []).map(key=>by[key]).filter(Boolean).slice(0,2);
    if(person.work) ideas.push(["“"+person.work[0]+"” yazmışsın, sevdiğin yanı ne?","You wrote “"+person.work[1]+"”. What do you love about it?"]);
    return [...ideas,["Selam, günün nasıl geçti?","Hey, how was your day?"],["Hafta sonu ne yapıyorsun?","What are you doing this weekend?"]].slice(0,3);
  }

  // Profiles are written once, in someone's own language: [Turkish, English, own]. Abroad people switch to English.
  function bio(words,{home,country}={},locale="tr"){
    const mother=native[home] || scripts[home] || "en",own=mother===locale || home===country,gloss=[words[0],words[1]];
    if(!own || mother==="en") return {text:words[1],gloss,tongue:"en"};
    return mother==="tr" ? {text:words[0],gloss,tongue:"tr"} : words[2] ? {text:words[2],gloss,tongue:mother} : {text:words[1],gloss,tongue:"en"};
  }
  // City order: people from that country, then people who share its language, then neighbours.
  const near=["TR","DE FR ES IT GB","US MX BR","JP KR CN VN IN KZ","NG"].map(row=>row.split(" "));
  function closeness(home,country){
    if(home===country) return 0;
    if(native[home] && native[home]===native[country]) return 1;
    return near.some(group=>group.includes(home) && group.includes(country)) ? 2 : 3;
  }
  return {full,native,scripts,hash,dice,tongueOf,speaks,detect,learn,translate,agree,say,heys,heyOf,laughs,laugh,laughed,looseness,human,understand,starts,kinds,startKind,start,firstWords,bio,closeness};
})();
