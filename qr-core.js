"use strict";

// Turns a short text into a QR square, free of DOM: byte mode, versions 1 to 3, medium error correction, up to 42 letters.
globalThis.PullzyQrCore=(()=>{
  const sizes=[[16,10],[28,16],[44,26]]; // data and correction bytes for each version
  const exp=[],log=[];
  for(let i=0,value=1;i<255;i++){exp[i]=value;log[value]=i;value<<=1;if(value>255) value^=0x11d;}
  const times=(a,b)=>a && b ? exp[(log[a]+log[b])%255] : 0;
  function correction(data,count){
    let maker=[1];
    for(let i=0;i<count;i++) maker=[...maker,0].map((value,at)=>value^times(at ? maker[at-1] : 0,exp[i]));
    const rest=[...data,...Array(count).fill(0)];
    for(let i=0;i<data.length;i++){const lead=rest[i];if(lead) maker.forEach((value,at)=>{rest[i+at]^=times(value,lead);});}
    return rest.slice(data.length);
  }
  function words(text){
    const bytes=[...new TextEncoder().encode(text)],version=sizes.findIndex(([room])=>bytes.length+2<=room);
    if(version<0) throw new RangeError("Too long for this code");
    const [room,extra]=sizes[version];
    let bits="0100"+bytes.length.toString(2).padStart(8,"0")+bytes.map(value=>value.toString(2).padStart(8,"0")).join("");
    bits+="0".repeat(Math.min(4,room*8-bits.length));
    bits=bits.padEnd(Math.ceil(bits.length/8)*8,"0");
    const data=bits.match(/.{8}/g).map(part=>parseInt(part,2));
    for(let i=0;data.length<room;i++) data.push(i%2 ? 17 : 236);
    return {version:version+1,all:[...data,...correction(data,extra)]};
  }
  const masks=[(r,c)=>(r+c)%2,r=>r%2,(r,c)=>c%3,(r,c)=>(r+c)%3,(r,c)=>(Math.floor(r/2)+Math.floor(c/3))%2,(r,c)=>r*c%2+r*c%3,(r,c)=>(r*c%2+r*c%3)%2,(r,c)=>((r+c)%2+r*c%3)%2];
  function format(mask){
    let rest=mask<<10; // "M" is 00
    for(let i=14;i>=10;i--) if(rest>>i&1) rest^=0x537<<(i-10);
    return ((mask<<10)|rest)^0x5412;
  }
  function penalty(grid){
    const size=grid.length;let sum=0,dark=0;
    for(const across of [true,false]) for(let a=0;a<size;a++){
      let run=0,last=null,line="";
      for(let b=0;b<size;b++){
        const value=across ? grid[a][b] : grid[b][a];
        line+=value;run=value===last ? run+1 : 1;last=value;
        if(run===5) sum+=3;else if(run>5) sum++;
      }
      for(let b=0;b+11<=size;b++) if(["10111010000","00001011101"].includes(line.slice(b,b+11))) sum+=40;
    }
    for(let r=0;r<size;r++) for(let c=0;c<size;c++){
      dark+=grid[r][c];
      if(r && c && grid[r][c]===grid[r-1][c] && grid[r][c]===grid[r][c-1] && grid[r][c]===grid[r-1][c-1]) sum+=3;
    }
    return sum+Math.floor(Math.abs(dark*20/(size*size)-10))*10;
  }
  // Rows of 0 and 1, without the quiet border.
  function square(text){
    const {version,all}=words(text),size=17+4*version,base=Array.from({length:size},()=>Array(size).fill(null));
    const put=(r,c,value)=>{if(r>=0 && c>=0 && r<size && c<size) base[r][c]=value;};
    for(const [top,left] of [[0,0],[0,size-7],[size-7,0]]) for(let r=-1;r<8;r++) for(let c=-1;c<8;c++){
      const ring=Math.max(Math.abs(r-3),Math.abs(c-3));put(top+r,left+c,Number(ring<4 && ring!==2));
    }
    for(let i=8;i<size-8;i++){base[6][i]=base[i][6]=1-i%2;}
    if(version>1) for(let r=-2;r<3;r++) for(let c=-2;c<3;c++) base[size-7+r][size-7+c]=Number(Math.max(Math.abs(r),Math.abs(c))!==1);
    // Kept free for the format marks.
    const marks=[];
    for(let i=0;i<15;i++) marks.push([i<6 ? [8,i] : i<8 ? [8,i+1] : i===8 ? [7,8] : [14-i,8],i<7 ? [size-1-i,8] : [8,size-15+i]]);
    for(const pair of marks) for(const [r,c] of pair) base[r][c]=0;
    base[size-8][8]=1;
    const free=base.map(row=>row.map(value=>value===null)),bits=all.map(value=>value.toString(2).padStart(8,"0")).join("");
    let at=0,up=true;
    for(let right=size-1;right>0;right-=2){
      if(right===6) right--;
      for(let step=0;step<size;step++) for(const c of [right,right-1]){
        const r=up ? size-1-step : step;
        if(free[r][c]) base[r][c]=Number(bits[at++] || 0);
      }
      up=!up;
    }
    let best=null;
    masks.forEach((test,mask)=>{
      const grid=base.map((row,r)=>row.map((value,c)=>free[r][c] && !test(r,c) ? 1-value : value)),code=format(mask);
      marks.forEach((pair,i)=>{for(const [r,c] of pair) grid[r][c]=code>>(14-i)&1;});
      const cost=penalty(grid);
      if(!best || cost<best.cost) best={cost,grid};
    });
    return best.grid;
  }
  // One SVG path; every module is a unit square, runs are joined.
  const path=grid=>grid.map((row,r)=>{let line="";for(let c=0;c<row.length;c++) if(row[c]){let end=c;while(row[end+1]) end++;line+="M"+c+" "+r+"h"+(end-c+1)+"v1H"+c+"z";c=end;}return line;}).join("");
  return {square,path};
})();
