"use strict";

// Living scenes, free of DOM: which photo tells which small story, and how a chat starts from the one you left a heart on.
globalThis.PullzySceneCore=(()=>{
  const titles=[["Cumartesim böyle geçer","This is my Saturday"],["Beni burada bulursun","You’ll find me here"],["Burada saate bakmam","I lose track of time here"],["Bunu seninle de yaparım","I’d do this with you too"]];
  // Photo letter from cast-core: the subject a chat about it belongs to, then what they wrote under it.
  const kinds={
    c:["coffee",["İki kahve, bir pencere, acele yok.","Two coffees, one window, no hurry."]],
    s:["travel",["Nereye gittiğimi bilmeden yürürüm.","I walk without knowing where I’m going."],["Her şehrin en güzel yeri ara sokakları.","The best part of any city is its side streets."]],
    g:["evening",["Erken dönerim deyip dönmediğim akşamlar.","The evenings I say I’ll be home early and I’m not."]],
    l:["book",["Bir kitaba bakıp üçüyle çıktığım yer.","I go in for one book and leave with three."]],
    h:["outdoors",["Deniz görünce omuzlarım iniyor.","My shoulders drop when I see the sea."],["Üşürüm ama yine de giderim.","I get cold and go anyway."]],
    y:["food",["Menüyü okumayı yemekten çok severim.","I like reading the menu more than eating."]],
    t:["music",["Geç kalmayı göze aldığım tek yer.","The only place I’ll stay out late for."]],
    b:["outdoors",["Telefon cepte, güneş batana kadar buradayım.","Phone in my pocket, here until the sun is gone."],["Günün en sevdiğim on dakikası.","My favourite ten minutes of the day."]],
    p:["weekend",["Biraz çimen, biraz boş zaman.","A bit of grass, a bit of free time."],["Kimseye sözümün olmadığı bir öğleden sonra.","An afternoon I haven’t promised to anyone."]],
    d:["outdoors",["Yukarıda bir termos çay, başka şeye gerek yok.","A flask of tea up there and I need nothing else."],["Telefonun çekmediği yerleri severim.","I like places with no signal."]],
    e:["evening",["En iyi plan bazen iptal olan plan.","Sometimes the best plan is a cancelled one."]],
    m:["food",["Listeyle girip çiçekle çıkarım.","I go in with a list and come out with flowers."]],
    r:["travel",["Müzik açık, harita kapalı.","Music on, map off."],["Cam açık, ses açık, acele yok.","Window down, volume up, no hurry."]],
    j:["sport",["On dakika sessizlik, sonra yine aynı ben.","Ten minutes of quiet, then I’m myself again."],["Esnek değilim ama niyetim iyi.","I’m not flexible but I mean well."]],
    o:["sport",["Başlarken söylenirim, bitince gülerim.","I complain at the start and smile at the end."],["Yarış değil, kafa dağıtma.","Not a race, just clearing my head."]],
    f:["self",["Üç kere üstümü değiştirip ilkiyle çıkarım.","I change three times and leave in the first outfit."]],
    w:["art",["Elim meşgulken kafam susuyor.","When my hands are busy my head goes quiet."]]
  };
  const openings=[["Demek kalbini bu kareye bıraktın. İyi seçim.","So you left your heart on this one. Good choice."],["Bunu koyarken tereddüt etmiştim, iyi ki koymuşum.","I hesitated before putting this one up. Glad I did."],
    ["En sevdiğim anı bulmuşsun.","You found my favourite moment."],["Herkes ilk fotoğrafa bakar, sen buraya bakmışsın.","Everyone looks at the first photo. You looked here."]];
  // The candlelight photo stays out: it is something they give in a chat.
  function scenesOf(person={},seed=0){
    return (person.photos || []).slice(1).filter(photo=>kinds[photo.shot]).slice(0,titles.length).map((photo,index)=>{
      const [topic,...lines]=kinds[photo.shot];
      return {src:photo.src,shot:photo.shot,topic,title:titles[(seed+index)%titles.length],line:lines[seed%lines.length]};
    });
  }
  // The scene a heart was left on last. `hearts` are photo names in the order they were liked.
  function liked(scenes,hearts=[]){
    for(const heart of [...hearts].reverse()){const scene=scenes.find(entry=>heart.includes(entry.src));if(scene) return scene;}
    return null;
  }
  // Their first words about it: one line, then a question on the same subject.
  // `questions` gives what can be asked about a subject.
  function opening(scene,questions,seed=0){
    const list=questions(scene.topic),[question,chips=[]]=list[seed%(list.length || 1)] || [];
    const lines=[openings[seed%openings.length],question].filter(Boolean);
    return {lines,chips,memory:{turn:0,used:lines.map(line=>line[0]),asked:scene.topic,thread:scene.topic,depth:1,chips:[]}};
  }
  return {titles,kinds,openings,scenesOf,liked,opening};
})();
