/* Okidoki Family Messenger - Native Background Push Service Worker (v22) */
self.addEventListener('install', function() {
  self.skipWaiting();
});

self.addEventListener('activate', function(event) {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', function(event) {
  var payload = {};
  try {
    if (event.data) {
      payload = event.data.json();
    }
  } catch (e) {
    try {
      payload = { data: { body: event.data ? event.data.text() : '' } };
    } catch (e2) {}
  }

  var data = (payload && payload.data) ? payload.data : {};
  var notif = (payload && payload.notification) ? payload.notification : {};
  var isCall = data.isCall === '1' || data.isCall === 'true';

  var title = data.title || notif.title || (isCall ? '📹 오키도키 영상통화 요청' : '오키도키 새 메시지');
  var body = data.body || notif.body || (isCall ? '가족이 영상통화를 걸어왔어요!' : '새 메시지가 도착했어요.');
  var tag = data.tag || (isCall ? ('okidoki-call-' + (data.callId || Date.now())) : ('okidoki-msg-' + Date.now()));
  var vibrate = isCall ? [500, 200, 500, 200, 500, 200, 500] : [240, 100, 240, 100, 280];

  event.waitUntil(
    self.registration.showNotification(title, {
      body: body,
      vibrate: vibrate,
      renotify: true,
      requireInteraction: isCall,
      silent: false,
      tag: tag,
      data: {
        url: data.url || './',
        chatId: data.chatId || '',
        callId: data.callId || ''
      }
    })
  );
});

self.addEventListener('notificationclick', function(event) {
  event.notification.close();
  var targetUrl = (event.notification && event.notification.data && event.notification.data.url) ? event.notification.data.url : './';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(clientList) {
      for (var i = 0; i < clientList.length; i++) {
        var client = clientList[i];
        if (client.url && 'focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
