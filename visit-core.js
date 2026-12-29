"use strict";

// A new visit to the demo, free of DOM: who you are stays, everyone you met starts over, so matches never pile up.
globalThis.PullzyVisitCore=(()=>{
  const pause=30*60000;
  // Closing the page ends a visit; so does staying away for half an hour, because phones bring closed tabs back.
  const fresh=({open=false,left=0,now=0}={})=>!open || left>0 && now-left>pause;
  // What came from meeting people. Blocked and reported people stay away, and your profile, city, filters and settings stay.
  const met=["matches","likes","passed","incoming","revealedLikes","held","heldCities","secondLook","unmatched","profileNotes","ratedProfiles","profilePhotoHearts","openedProfilePhotos"];
  function restart(state){
    const next={...state,support:{appointments:[],consent:{}},lastPass:null,lastNudge:null,votes:0,tables:[],guests:{}};
    for(const key of met) next[key]={};
    return next;
  }
  return {pause,met,fresh,restart};
})();
