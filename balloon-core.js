"use strict";

// The flight of the love balloon, free of DOM. Positions are shares of the screen from its middle, `size` a share of full size.
globalThis.PullzyBalloonCore=(()=>{
  const impact=2350,end=4400;
  // Far away and small, out on the left; larger, across to the right; then up from below into the middle.
  const legs=[
    [[0,.16,.09,.1],[.1,.02,-.13,.24],[.21,-.32,-.17,.4],[.31,-1.05,-.06,.52]],
    [[.36,-1.05,.2,.55],[.47,-.32,.09,.6],[.6,.28,-.17,.74],[.71,1.1,-.04,.8]],
    [[.76,.1,.82,.84],[.85,-.07,.4,.88],[.94,.03,.1,.96],[1,0,0,1.06]]
  ];
  const bend=(a,b,c,d,u)=>.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u*u*u);
  function at(share){
    const leg=legs.findIndex(points=>share<=points.at(-1)[0]),points=legs[leg<0 ? 2 : leg],now=Math.max(points[0][0],Math.min(points.at(-1)[0],share));
    const index=Math.min(points.length-2,Math.max(0,points.findIndex((point,i)=>i<points.length-1 && now<=points[i+1][0])));
    const pick=i=>points[Math.max(0,Math.min(points.length-1,i))],u=(now-points[index][0])/(points[index+1][0]-points[index][0]);
    const [x,y,size]=[1,2,3].map(key=>bend(pick(index-1)[key],pick(index)[key],pick(index+1)[key],pick(index+2)[key],u));
    return {x,y,size,leg:leg<0 ? 2 : leg,seen:share>=points[0][0]};
  }
  // Cuts the skin of the heart into curved pieces around its middle: rings of wedges with uneven edges.
  // Points are shares of the picture, 0–1. Neighbours share their corners, so nothing is missing until they part.
  function pieces(random=Math.random,rings=[0,.16,.33,.72],wedges=11){
    const corners=rings.map((radius,ring)=>Array.from({length:wedges},(_,i)=>{
      const angle=(i+(ring && (random()-.5)*.55)+ring*.23)/wedges*Math.PI*2,far=radius*(ring && ring<rings.length-1 ? .8+random()*.4 : 1);
      return [.5+Math.cos(angle)*far,.46+Math.sin(angle)*far];
    }));
    const all=[];
    for(let ring=0;ring<rings.length-1;ring++) for(let i=0;i<wedges;i++){
      const j=(i+1)%wedges,points=ring ? [corners[ring][i],corners[ring+1][i],corners[ring+1][j],corners[ring][j]] : [corners[0][i],corners[1][i],corners[1][j]];
      const middle=points.reduce((sum,point)=>[sum[0]+point[0]/points.length,sum[1]+point[1]/points.length],[0,0]);
      all.push({points,middle,ring});
    }
    return all;
  }
  return {impact,end,at,pieces};
})();
