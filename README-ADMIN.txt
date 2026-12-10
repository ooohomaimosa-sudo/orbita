ОРБИТА 2: настройка админки (Firebase, бесплатно)
1. console.firebase.google.com → Создать проект.
2. Build → Realtime Database → Создать (любой регион).
3. Build → Authentication → Sign-in method → включи Email/Password.
   Users → Add user: твоя почта и пароль. Это вход в админ-панель.
4. Realtime Database → Rules, вставь (замени почту на свою) и Publish:
   { "rules": { "live": { ".read": true,
       ".write": "auth != null && auth.token.email == 'ТВОЯ@ПОЧТА'" } } }
5. Project settings → скопируй Web API Key. Database URL — на вкладке Data.
6. В index.html найди строку  const CFG={apiKey:'',databaseURL:'',adminEmail:''};
   и впиши: apiKey, databaseURL (https://...firebaseio.com), adminEmail.
7. Выложи папку на HTTPS-хостинг. Вход: 5 тапов по «Орбита» на главном экране → пароль.
Иконка: меняется во вкладке браузера и в iOS-закладке; иконку уже установленной
на домашний экран PWA система менять не позволяет.
