"use strict";

for(const [locale,copy] of Object.entries({
  tr:{pageNext:"Devam et",pageBack:"Geri",pageOf:(now,all)=>"Sayfa "+now+" / "+all,deckInfo:"Düğmeler ne yapar?",travelGlobe:"Dünya",travelCities:"Şehirler",heartsTab:"Kalpler",
    matchMore:name=>name+" için seçenekler"},
  en:{pageNext:"Next",pageBack:"Back",pageOf:(now,all)=>"Page "+now+" of "+all,deckInfo:"What do the buttons do?",travelGlobe:"Globe",travelCities:"Cities",heartsTab:"Hearts",
    matchMore:name=>"Options for "+name}
})) Object.assign(window.ZippySocial[locale],copy);

// One window, one screen: lists turn pages, long screens have views of their own, nothing hides under the bottom bar.
window.PullzyFit=(()=>{
  const core=window.PullzyFitCore,pagers=[];
  const make=(tag,className,text)=>{const node=document.createElement(tag);if(className) node.className=className;if(text) node.textContent=text;return node;};

  function bar(go){
    const nav=make("div","fit-pager"),back=make("button","fit-back"),where=make("span","fit-where"),next=make("button","fit-next");
    back.type=next.type="button";nav.hidden=true;
    where.setAttribute("role","status");
    back.addEventListener("click",()=>go(-1));
    next.addEventListener("click",()=>go(1));
    nav.append(back,where,next);
    return {nav,paint(page,total){
      nav.hidden=total<2;
      back.setAttribute("aria-label",t("pageBack"));
      next.textContent=nav.classList.contains("is-quiet") ? "" : t("pageNext");
      next.setAttribute("aria-label",t("pageNext"));
      back.setAttribute("aria-disabled",String(page===0));
      next.setAttribute("aria-disabled",String(page===total-1));
      where.setAttribute("aria-label",t("pageOf")(page+1,total));
      where.classList.toggle("is-long",total>6);
      if(total>6) where.textContent=(page+1)+" / "+total;
      else if(where.children.length!==total) where.replaceChildren(...Array.from({length:total},()=>make("i")));
      [...where.children].forEach((dot,index)=>dot.classList.toggle("is-here",index===page));
    }};
  }
  function swipes(node,go){
    let from=null;
    node.addEventListener("touchstart",event=>{const {clientX:x,clientY:y}=event.touches[0];from=event.touches.length===1 && !event.target.closest(".profile-gallery,input[type=range],textarea") ? {x,y} : null;},{passive:true});
    node.addEventListener("touchend",event=>{
      if(!from) return;
      const {clientX,clientY}=event.changedTouches[0],by=core.swipe(clientX-from.x,clientY-from.y);
      from=null;
      if(by) go(by);
    },{passive:true});
  }

  // `leaves` are the parts that move from page to page; a wrapper whose parts are all elsewhere steps aside too.
  function pager(list,leaves=()=>[...list.children],steady=false){
    let page=0,total=1,wait=0,wanted=null;
    const go=by=>{if(list.contains(document.activeElement)) document.activeElement.blur();page=core.step(page,by,total);lay();};
    const control=bar(go);
    list.classList.add("fit-list");
    list.after(control.nav);
    function lay(){
      wait=0;
      if(!list.clientWidth) return;
      const items=leaves();
      list.classList.remove("fit-tall");
      list.style.minHeight="";
      control.nav.hidden=true;
      for(const item of list.querySelectorAll(".fit-off")) item.classList.remove("fit-off");
      const measure=()=>{
        // Offsets, not painted boxes: a screen that is still sliding in measures the same.
        return items.filter(item=>item.offsetParent).map(item=>{let top=0;for(let node=item;node && node!==list;node=node.offsetParent) top+=node.offsetTop;return {item,top:top-(parseFloat(getComputedStyle(item).marginTop) || 0),bottom:top+item.offsetHeight,glue:/^(H\d|SUMMARY)$/.test(item.tagName)};});
      };
      const style=getComputedStyle(list),space=()=>list.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom);
      let rows=measure(),room=space(),places=core.pages(rows,room);
      if(core.count(places)>1){
        control.nav.hidden=false;
        rows=measure();room=space();
        places=core.pages(rows,room);
      }
      total=core.count(places);
      // In a dialog as tall as its content every page keeps the height of the fullest one, so the buttons below do not move.
      if(steady && total>1) list.style.minHeight=Math.min(list.clientHeight,innerHeight)+"px";
      // Whatever is being typed in stays in view, also when the keyboard takes half of the window.
      const typing=document.activeElement;
      if(!wanted && list.contains(typing) && typing.matches("input,textarea,select")) wanted=typing;
      if(wanted){
        const found=rows.findIndex(({item})=>item.contains(wanted) || wanted.contains(item));
        if(found>=0) page=places[found];
        wanted=null;
      }
      page=Math.min(page,total-1);
      rows.forEach(({item},index)=>item.classList.toggle("fit-off",places[index]!==page));
      for(const wrap of list.querySelectorAll("[data-fit-wrap]")) wrap.classList.toggle("fit-off",rows.length>0 && !rows.some(({item},index)=>places[index]===page && wrap.contains(item)));
      const here=rows.filter((row,index)=>places[index]===page);
      list.classList.toggle("fit-tall",here.length>0 && Math.max(...here.map(row=>row.bottom))-here[0].top>space()+2);
      list.scrollTop=0;
      control.paint(page,total);
    }
    const plan=()=>{wait ||= requestAnimationFrame(lay);};
    new MutationObserver(plan).observe(list,{childList:true});
    const sizes=new ResizeObserver(plan);
    sizes.observe(list);
    swipes(list,go);
    const self={list,plan,back(){if(page<1 || !list.clientWidth) return false;go(-1);return true;},first(){page=0;plan();},reveal(node){wanted=node;lay();},next(){if(page>=total-1 || !list.clientWidth) return false;go(1);return true;}};
    pagers.push(self);
    return self;
  }

  // A small tour inside a dialog: as many cards at a time as fit, always starting from the first.
  function tour(id,dialog){
    const box=el(id);
    for(const wrap of box.children) wrap.dataset.fitWrap="";
    const pages=pager(box,()=>[...box.children].flatMap(wrap=>[...wrap.children]).flatMap(node=>node.id==="view-expanded-profile" ? [...node.children] : [node]),true);
    new MutationObserver(()=>{if(dialog.open) pages.first();}).observe(dialog,{attributes:true,attributeFilter:["open"]});
    new MutationObserver(pages.plan).observe(box,{subtree:true,childList:true,attributes:true,attributeFilter:["hidden"]});
  }

  // Travel is either the globe or the list of cities.
  function travelView(view){
    el("travel").dataset.view=view;
    el("atlas-country-search").placeholder=t("citySearch");
    for(const button of document.querySelectorAll("[data-travel-view]")) button.setAttribute("aria-pressed",String(button.dataset.travelView===view));
    if(view==="globe") window.ZippyTravel?.redraw();
  }
  // Matches and hearts share the screen, each under its own tab.
  function hearts(open){
    el("inbox").dataset.view=open ? "hearts" : "matches";
    for(const button of el("inbox").querySelectorAll(".hub-switch button")){
      const here=open ? "hubHearts" in button.dataset : button.dataset.nav==="inbox";
      if(here) button.setAttribute("aria-current","page"); else button.removeAttribute("aria-current");
    }
  }
  function enter(name){
    if(name==="setup"){for(const step of steps) step.first();}
    el(name).scrollTop=0;
    if(name==="inbox") hearts(false);
    if(name==="travel") travelView("globe");
    for(const {list,first} of pagers) if(el(name).contains(list)) first();
  }

  // Unmatch, block and report stay one tap away, folded into the corner of each card.
  function fold(entry){
    const actions=entry.querySelector(".connection-actions");
    if(!actions || entry.querySelector(".match-more")) return;
    const more=make("details","match-more"),open=make("summary");
    open.append(make("i"));
    open.setAttribute("aria-label",t("matchMore")(entry.querySelector("strong")?.textContent || ""));
    more.append(open,actions);
    entry.append(more);
  }
  const folds=()=>{for(const entry of el("inbox-list").querySelectorAll(".match-entry")) fold(entry);};
  new MutationObserver(folds).observe(el("inbox-list"),{childList:true});
  document.addEventListener("click",event=>{for(const more of document.querySelectorAll(".match-more[open]")) if(!more.contains(event.target)) more.open=false;});
  document.addEventListener("keydown",event=>{if(event.key==="Escape") for(const more of document.querySelectorAll(".match-more[open]")){more.open=false;more.querySelector("summary").focus();}});
  for(const id of ["inbox-list","incoming-likes","conversation-list","reserve-list","tables-list","city-results","support-situations"]) pager(el(id));
  // Among cities turning the page is only looking on; the one big button leads to Discover.
  el("city-results").nextElementSibling.classList.add("is-quiet");
  tour("help-tour",el("help"));
  tour("deck-help-tour",el("deck-help"));
  tour("premium-tour",el("premium-menu"));
  tour("legal-text",el("legal"));
  tour("profile-view-tour",el("profile-view"));
  const settings=pager(document.querySelector("#settings-menu .settings-list")),filters=pager(el("filter-pages"));
  for(const [dialog,pages] of [[el("settings-menu"),settings],[el("discovery-filter-menu"),filters]])
    new MutationObserver(()=>{if(dialog.open) pages.first();}).observe(dialog,{attributes:true,attributeFilter:["open"]});
  for(const id of ["filter-pages","tables-list"]) (el(id).nextElementSibling)?.classList.add("is-quiet");
  // Editing the profile: each step shows as many questions as fit.
  const steps=[...document.querySelectorAll(".setup-page")].map(step=>pager(step,()=>[...step.children].flatMap(node=>node.id==="setup-details" ? [node.firstElementChild,...(node.open ? node.lastElementChild.children : [])] : [node])));
  el("setup-details").dataset.fitWrap="";
  el("setup-details").addEventListener("toggle",()=>steps[0].reveal(el("setup-details").open ? el("setup-details").lastElementChild : el("setup-details").firstElementChild));
  el("profile-edit-tabs").addEventListener("click",()=>steps.forEach(step=>step.first()));
  el("setup-form").addEventListener("submit",event=>{
    if(!document.body.classList.contains("onboarding-setup") || !steps.some(step=>step.next())) return;
    event.preventDefault();event.stopImmediatePropagation();
  },true);
  el("setup-back").addEventListener("click",event=>{
    if(document.body.classList.contains("onboarding-setup") && steps.some(step=>step.back())) event.stopImmediatePropagation();
  },true);
  addEventListener("resize",()=>pagers.forEach(({plan})=>plan()));
  pager(el("quick-fields"),undefined,true);
  el("deck-info").addEventListener("click",()=>el("deck-help").showModal());
  for(const button of document.querySelectorAll("[data-travel-view]")) button.addEventListener("click",()=>travelView(button.dataset.travelView));
  for(const button of document.querySelectorAll("[data-hub-hearts]")) button.addEventListener("click",()=>{if(activeScreen!=="inbox") show("inbox");hearts(true);});

  // The chat's own options: every choice closes the sheet first, so what it opens stands alone.
  const sheet=el("chat-details");
  el("chat-menu-open").addEventListener("click",()=>sheet.showModal());
  sheet.addEventListener("click",event=>{
    const button=event.target.closest("button");
    if(event.target===sheet || button && button.id!=="chat-notify") sheet.close();
  },true);

  // The keyboard of a phone covers the page; the visible part is what the screen gets.
  const view=window.visualViewport;
  function room(){
    const small=view && view.scale<1.02 && innerHeight-view.height>90;
    document.documentElement.style.setProperty("--fit-height",small ? Math.round(view.height)+"px" : "");
    document.body.classList.toggle("keyboard-open",Boolean(small));
    if(small){window.scrollTo(0,0);if(activeScreen==="chat") el("chat-log").scrollTop=el("chat-log").scrollHeight;}
  }
  view?.addEventListener("resize",room);
  const reveal=node=>pagers.find(({list})=>list.contains(node))?.reveal(node);
  return {enter,hearts,travelView,reveal,pager};
})();
updateLanguage();
