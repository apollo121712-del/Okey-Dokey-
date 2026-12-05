/* Okidoki Family Messenger - Background Push Service Worker (FCM v21) */
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

var FIREBASE_CONFIG = {
  apiKey: 'AIzaSyCG2vvlsKJ2wQ4FuvWk58hnYrhLBqkeMHk',
  authDomain: 'okidoki-4b1ae.firebaseapp.com',
  databaseURL: 'https://okidoki-4b1ae-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'okidoki-4b1ae',
  messagingSenderId: '593440473393',
  appId: '1:593440473393:web:e82ea07356fdc2cc5b7010'
};

self.addEventListener('install', function() {
  self.skipWaiting();
});

self.addEventListener('activate', function(event) {
  event.waitUntil(self.clients.claim());
});

if (!firebase.apps.length) {
  firebase.initializeApp(FIREBASE_CONFIG);
}

var messaging = firebase.messaging();

messaging.onBackgroundMessage(function(payload) {
  var data = (payload && payload.data) ? payload.data : {};
  var isCall = data.isCall === '1' || data.isCall === 'true';
  var title = data.title || (isCall ? '📹 오키도키 영상통화 요청' : '오키도키 새 메시지');
  var body = data.body || (isCall ? '가족이 영상통화를 걸어왔어요!' : '새 메시지가 도착했어요.');
  var tag = data.tag || (isCall ? ('okidoki-call-' + (data.callId || Date.now())) : ('okidoki-msg-' + Date.now()));
  var vibrate = isCall ? [500, 200, 500, 200, 500, 200, 500] : [240, 100, 240, 100, 280];

  return self.registration.showNotification(title, {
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
  });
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
