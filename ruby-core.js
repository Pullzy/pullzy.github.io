"use strict";

// The ruby and the voice, free of DOM: who shows a ruby, who left a voice, and the little wave drawn for it.
// In the product a ruby means a checked face. Here it is an example on demo bots and a "demo" ruby on your own profile.
globalThis.PullzyRubyCore=(()=>{
  const longest=15;
  const seed=text=>[...String(text)].reduce((sum,letter)=>(sum*33+letter.codePointAt(0))>>>0,5381);
  // Messages need a checked face, so whoever writes to you has one.
  const shines=(key,{writes=false}={})=>writes || seed(key)%5<3;
  const speaks=key=>seed(key+"voice")%3>0;
  // About fourteen letters a second, the pace of a device reading aloud.
  const seconds=text=>Math.min(longest,Math.max(2,Math.round(String(text).trim().length/14)));
  function wave(key,count=11){
    let value=seed(key) || 1;
    return Array.from({length:count},(_,index)=>{
      value=(value*48271)%2147483647;
      const swell=.45+.55*Math.sin((index+.5)/count*Math.PI);
      return Math.round((.28+.72*value/2147483647)*swell*100)/100;
    });
  }
  return {longest,shines,speaks,seconds,wave};
})();
