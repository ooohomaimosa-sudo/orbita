ОРБИТА: настройка Firebase (бесплатно)
1. Realtime Database создана. Authentication → Sign-in method:
   включи ДВА способа: Email/Password и Anonymous.
2. Authentication → Users: пользователь с твоей почтой (вход админа).
3. Realtime Database → Rules. Замени ВСЁ на этот текст и нажми Publish:

{
  "rules": {
    "live": {
      ".read": true,
      ".write": "auth != null && auth.token.email == 'ooohomaimosa@gmail.com'"
    },
    "nicks": {
      "$n": {
        ".read": true,
        ".write": "auth != null && ((!data.exists() && newData.val() == auth.uid) || (data.val() == auth.uid && !newData.exists()))"
      }
    },
    "events": {
      ".read": true,
      ".write": "auth != null && auth.token.email == 'ooohomaimosa@gmail.com'"
    },
    "users": {
      ".read": true,
      ".indexOn": ["pts", "country", "lg", "streak"],
      "$u": { ".write": "auth != null && auth.uid == $u" }
    },
    "evprog": {
      "$u": {
        ".read": "auth != null && auth.uid == $u",
        ".write": "auth != null && auth.uid == $u"
      }
    },
    "gifts": {
      "$u": {
        ".read": "auth != null && auth.uid == $u",
        ".write": "auth != null && (auth.token.email == 'ooohomaimosa@gmail.com' || (auth.uid == $u && !newData.exists()))"
      }
    }
  }
}

4. Выложи папку на HTTPS-хостинг. Вход админа: 5 тапов по «Орбита» → пароль.
Примечание: очки игроки пишут сами, поэтому от взлома через консоль браузера
рейтинг защищён не полностью. Для строгой защиты нужен сервер.
