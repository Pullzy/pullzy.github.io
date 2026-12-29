"use strict";

// Every screen fits the window. A list that is longer than its place is cut into pages instead of scrolling. Free of DOM.
globalThis.PullzyFitCore=(()=>{
  // `items` are {top,bottom} in reading order; things side by side share a row and stay on the same page.
  // A heading (`glue`) moves on together with what follows it. Returns the page number of each item.
  // An item taller than the place gets a page of its own.
  function pages(items,room){
    const rows=[];
    for(const [index,item] of items.entries()){
      const row=rows[rows.length-1];
      if(row && Math.abs(item.top-row.top)<2) Object.assign(row,{bottom:Math.max(row.bottom,item.bottom),glue:row.glue && Boolean(item.glue),to:index});
      else rows.push({top:item.top,bottom:item.bottom,glue:Boolean(item.glue),from:index,to:index});
    }
    const result=[];
    let page=0,first=0;
    for(let at=0;at<rows.length;at++){
      if(at>first && rows[at].bottom-rows[first].top>room+1){
        const back=rows[at-1].glue && at-1>first ? at-1 : at;
        page++;first=back;
        for(let index=rows[back].from;index<rows[at].from;index++) result[index]=page;
      }
      for(let index=rows[at].from;index<=rows[at].to;index++) result[index]=page;
    }
    return result;
  }
  const count=list=>list.length ? list[list.length-1]+1 : 1;
  const step=(page,by,total)=>Math.max(0,Math.min(total-1,page+by));
  // A clearly sideways finger turns the page; anything else is a tap.
  const swipe=(dx,dy)=>Math.abs(dx)<44 || Math.abs(dx)<Math.abs(dy)*1.4 ? 0 : dx<0 ? 1 : -1;
  return {pages,count,step,swipe};
})();
