"use strict";
self.addEventListener("notificationclick",event=>{
  event.notification.close();
  event.waitUntil((async()=>{
    const clients = await self.clients.matchAll({type:"window",includeUncontrolled:true});
    const current = clients.find(client=>new URL(client.url).origin===self.location.origin);
    if(current) return current.focus();
    return self.clients.openWindow(new URL("./",self.location.href).href);
  })());
});
