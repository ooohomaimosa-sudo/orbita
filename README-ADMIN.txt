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
      ".indexOn": ["pts", "country", "lg", "plg", "streak"],
      "$u": { ".write": "auth != null && (auth.uid == $u || auth.token.email == 'ooohomaimosa@gmail.com')" }
    },
    "friends": {
      "$u": {
        ".read": "auth != null",
        "$f": { ".write": "auth != null && (auth.uid == $u || (auth.uid == $f && (!newData.exists() || root.child('freq').child(auth.uid).child($u).exists())))" }
      }
    },
    "freq": {
      "$to": {
        ".read": "auth != null && auth.uid == $to",
        "$from": {
          ".read": "auth != null && (auth.uid == $from || auth.uid == $to)",
          ".write": "auth != null && ((auth.uid == $from && newData.exists()) || ((auth.uid == $from || auth.uid == $to) && !newData.exists()))"
        }
      }
    },
    "rooms": {
      "$r": {
        ".read": "auth != null",
        ".write": "auth != null && !data.exists()",
        "p": { "$u": { ".write": "auth != null && auth.uid == $u" } },
        "j": { "$u": { ".write": "auth != null && auth.uid == $u" } },
        "st": { ".write": "auth != null && !data.exists() && (root.child('rooms').child($r).child('host').val() == auth.uid || root.child('rooms').child($r).child('j').child(auth.uid).exists())" }
      }
    },
    "tracks": {
      ".read": "auth != null",
      ".indexOn": ["created"],
      "$t": { ".write": "auth != null && (newData.child('uid').val() == auth.uid || (data.child('uid').val() == auth.uid && !newData.exists()) || root.child('staff').child(auth.uid).exists() || auth.token.email == 'ooohomaimosa@gmail.com')" }
    },
    "tdata": {
      "$t": {
        ".read": "auth != null",
        ".write": "auth != null && (root.child('tracks').child($t).child('uid').val() == auth.uid || root.child('staff').child(auth.uid).exists() || auth.token.email == 'ooohomaimosa@gmail.com')"
      }
    },
    "bans": {
      ".read": "auth != null && (auth.token.email == 'ooohomaimosa@gmail.com' || root.child('staff').child(auth.uid).exists())",
      "$u": {
        ".read": "auth != null && auth.uid == $u",
        ".write": "auth != null && (auth.token.email == 'ooohomaimosa@gmail.com' || root.child('staff').child(auth.uid).exists())"
      }
    },
    "kicks": {
      "$u": {
        ".read": "auth != null && auth.uid == $u",
        ".write": "auth != null && (auth.token.email == 'ooohomaimosa@gmail.com' || root.child('staff').child(auth.uid).exists() || (auth.uid == $u && !newData.exists()))"
      }
    },
    "invites": {
      "$to": {
        ".read": "auth != null && auth.uid == $to",
        "$id": { ".write": "auth != null && ((newData.exists() && newData.child('from').val() == auth.uid) || (!newData.exists() && auth.uid == $to) || auth.token.email == 'ooohomaimosa@gmail.com')" }
      }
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

ВЕРСИЯ 8
- Друзья: в правила добавлены узлы friends и freq (см. выше), а в users.indexOn добавлено plg. Без этого друзья и награды лиги не заработают.
- Награды лиги: в конце недели лучшие 10 игроков лиги получают награды при следующем заходе в игру.
- Новогодний режим (с 1 декабря по 20 января): новогодняя музыка на главном экране, новогодняя иконка вкладки и «Добавить на экран домой».
  Иконку уже установленного на телефон приложения сайт менять не может.
- Файлы menu-newyear.m4a, icon-ny-*.png, apple-touch-icon-ny.png загружай вместе с index.html и sw.js.

ВЕРСИЯ 9: СОВМЕСТНАЯ ИГРА
- В правила добавлены узлы rooms и invites (см. выше). Без них режим «Играть вместе» не заработает.
- Игрок: Рейтинг -> Друзья -> «Играть вместе»: выбирает мелодию и сложность, отмечает друзей и начинает. Друзья получают приглашение и жмут «Присоединиться».
- Админ: панель владельца -> «Состязание для игроков»: мелодия, сложность, кому показать (кто в сети сейчас / все игроки, пока открыто / по никам) и «Запустить состязание».
  «Играть самому» запускает уровень и для админа. «Снять приглашение для всех» убирает баннер у тех, кто ещё не присоединился.
- Во время уровня сверху показан топ-3 состязания, на итоговом экране ещё и место игрока. Очки: 10 за каждый бас и 100 за прохождение.
- В состязании доступны только мелодии из медиатеки: чужие загруженные песни есть только на устройстве владельца.

ВЕРСИЯ 10 (ОБЯЗАТЕЛЬНО ОБНОВИ ПРАВИЛА: узлы rooms/j, rooms/st, tracks, tdata, bans, kicks выше)
- ПАРОЛИ: Firebase Console -> Build -> Authentication -> Sign-in method -> Email/Password -> Enable -> Save.
  Anonymous тоже оставь включённым: на нём работают старые аккаунты без пароля.
- Совместная игра теперь с лобби. Создатель комнаты ждёт игроков 5 минут (у админа можно выбрать 3/5/10/15). Когда кто-то заходит,
  у всех идёт общий отсчёт 20 секунд (кнопка «Начать сейчас» у создателя: 4 секунды), потом все стартуют вместе. Опоздавшие не заходят.
  Во время гонки видны корабли других игроков с никами. Если за время ожидания никто не пришёл, можно сыграть одному.
  Раньше игроки получали «сессия закрыта» из-за того, что комнату читали без входа. Это исправлено, но нужны правила rooms из этого файла.
- Музыка от игроков: хранится в Realtime Database (узлы tracks и tdata). Лимит одного трека примерно 7 МБ (около 3,5 минуты).
  Бесплатная квота базы около 1 ГБ: это примерно 100-150 треков. Если место кончится, удали лишние треки (владелец и админы могут удалять).
- Баны: панель админа -> «Баны и кик». Ник, срок (1 час, 1 день, 7, 30 дней, навсегда или свои часы) и причина. Игрок видит окно
  «Вы заблокированы» с причиной и временем до разбана; в рейтинге он остаётся. «Кикнуть из игры» выводит игрока на главный экран с сообщением.
  Проверка идёт раз в 15 секунд. Защита работает в приложении игрока: тот, кто умеет править код в браузере, может её обойти.
- Событие с котлом теперь идёт 4 дня: пятница, суббота, воскресенье, понедельник.
- Загрузи index.html и sw.js (кэш orbita-v10), menu-music.m4a и menu-newyear.m4a.
- Если игра пишет про запрет регистрации (ADMIN_ONLY): Authentication -> Settings -> User actions -> включи «Enable create (sign-up)».

ВЕРСИЯ 13
- Адвент-календарь: с 17 по 31 декабря 2026, 15 окошек, суперприз за все (кнопка «Адвент» справа на главном экране). Данные хранятся в профиле, новых правил Firebase не нужно.
- 1 января 2027 (по времени игрока) автоматически идёт лимитированный новогодний абьюз: монеты x10, магнит, щит, бонусы каждые 40 секунд. Админ ничего запускать не должен.
- Гонка: уровень грузится в ожидании, корабли стоят на старте, отсчёт после захода игрока 10 секунд.

ВЕРСИЯ 14
- Космический пропуск (в декабре-феврале «Зимний», летом «Летний»): 30 бесплатных наград за ключи, 1 ключ за каждый пройденный уровень. Обновляется каждый месяц. Данные хранятся в профиле игрока.
- Побег от пришельцев: 7 уровней подряд без потери жизни. Ошибка при прогрессе: сброс и пауза 30 минут. Приз 10 000 монет делится между победителями (вы и боты, число победителей случайное).
- Панель админа: «Выдать себе» (монеты, очки, зелья, усилители, ключи, VIP, все скины, рамки, цвета) и кнопки сброса событий.
- Новых правил Firebase не требуется.
