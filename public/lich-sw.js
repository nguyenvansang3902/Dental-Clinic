self.addEventListener("push",event=>{
 if(event.data)event.waitUntil(self.registration.showNotification(event.data.text(),{tag:"vts-calendar"}))
})
self.addEventListener("notificationclick",event=>{
 event.notification.close()
 event.waitUntil(self.clients.openWindow("/quan-tri"))
})
