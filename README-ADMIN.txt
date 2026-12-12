ОРБИТА: настройка Firebase (бесплатно)

1. Authentication → Sign-in method: включи Email/Password и Anonymous.
2. Authentication → Users: пользователь с твоей почтой (вход владельца).
3. Realtime Database → Rules. Замени ВСЁ на этот текст и нажми Publish:

{
  "rules": {
    "live": {
      ".read": true,
      ".write": "auth != null && (auth.token.email == 'ooohomaimosa@gmail.com' || root.child('staff').child(auth.uid).exists())"
    },
    "staff": {
      ".read": true,
      "$u": { ".write": "auth != null && auth.token.email == 'ooohomaimosa@gmail.com'" }
    },
    "nicks": {
      "$n": {
        ".read": true,
        ".write": "auth != null && (auth.token.email == 'ooohomaimosa@gmail.com' || (!data.exists() && newData.val() == auth.uid) || (data.val() == auth.uid && !newData.exists()))"
      }
    },
    "events": {
      ".read": true,
      ".write": "auth != null && auth.token.email == 'ooohomaimosa@gmail.com'"
    },
    "users": {
      ".read": true,
      ".indexOn": ["pts", "country", "lg", "streak"],
      "$u": { ".write": "auth != null && (auth.uid == $u || auth.token.email == 'ooohomaimosa@gmail.com')" }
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
        ".write": "auth != null && (auth.token.email == 'ooohomaimosa@gmail.com' || root.child('staff').child(auth.uid).exists() || (auth.uid == $u && !newData.exists()))"
      }
    },
    "polls": {
      ".read": "auth != null && (auth.token.email == 'ooohomaimosa@gmail.com' || root.child('staff').child(auth.uid).exists())",
      "$p": { "$u": { ".write": "auth != null && (auth.uid == $u || auth.token.email == 'ooohomaimosa@gmail.com')" } }
    }
  }
}

4. Выложи папку на HTTPS-хостинг.
5. Вход владельца: 5 тапов по «Орбита» → пароль. Первый вход владельца
   отмечает твой игровой аккаунт как «Владелец».
6. Админы: в панели владельца → «Админы» → ник игрока. Админ заходит
   тем же способом (5 тапов), пароль ему не нужен.

Что НЕ настроено: уведомления на закрытое приложение (FCM) требуют облачной
функции Firebase (тариф Blaze) и ключей проекта. Сейчас оповещения приходят
всем, у кого игра открыта или свёрнута во вкладке.
Очки игроки пишут сами, поэтому от накрутки через консоль браузера рейтинг
защищён не полностью.

АККАУНТЫ (версия 7)
- Игрок создаёт аккаунт: ник + пароль. Вход: кнопка «Войти в аккаунт» внизу экрана регистрации (ник + пароль).
- Внутри для каждого игрока создаётся скрытый email вида pXXXX@orbita-game.app, он хранится в users/<uid>/em.
- Старые аккаунты без пароля: Профиль -> «Пароль» -> задать пароль. Без этого выйти из аккаунта нельзя.
- Пароль восстановить нельзя. Если игрок забыл пароль: владелец освобождает ник (5 нажатий на заголовок экрана регистрации -> пароль владельца -> «Освободить ник»), игрок регистрируется заново.
- Для этого нужно обновить правила (выше): nicks и users должны быть доступны на запись владельцу.
- После выкладки файлов загрузи index.html и sw.js (версия кэша orbita-v7).
