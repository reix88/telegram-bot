# Инструкция по запуску бота

Это пошаговое руководство: от чистой системы до работающего бота в Telegram.

> **Как это работает:** бот запускается на твоём компьютере и подключается к Telegram через polling — то есть сам периодически спрашивает у Telegram «есть ли новые сообщения?». Пока программа в терминале работает — бот в Telegram отвечает. Закрыл терминал → бот «уснул».

---

## 1. Установи Node.js

Нужна версия **18 или выше**.

**Windows / macOS:**
- Скачай с https://nodejs.org → раздел LTS → установщик
- Запусти, прокликай «Далее»

**Linux (Ubuntu / Debian):**
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
```

Проверка установки (в любой системе):
```bash
node -v
npm -v
```
Должны появиться номера версий.

---

## 2. Получи токен бота у BotFather

1. Открой Telegram, найди в поиске **@BotFather** (с синей галочкой).
2. Напиши ему `/newbot`.
3. Введи **имя** бота (любое, например: `My Encoder Bot`).
4. Введи **username** — должен заканчиваться на `bot` (например: `my_encoder_bot`).
5. BotFather пришлёт сообщение с токеном вида:
   ```
   1234567890:AAEhBzZ...your-token...
   ```
6. **Сохрани токен** — он понадобится на шаге 5. Никому его не показывай и не публикуй в git.

---

## 3. Скачай проект

```bash
git clone https://github.com/reix88/telegram-bot.git
cd telegram-bot
```

Если у тебя уже есть папка с проектом — просто перейди в неё:
```bash
cd path/to/telegram-bot
```

---

## 4. Установи зависимости

```bash
npm install
```

Эта команда прочитает `package.json` и скачает нужные библиотеки (`node-telegram-bot-api`, `dotenv`) в папку `node_modules`. Делается один раз.

---

## 5. Настрой токен

Создай файл `.env` из шаблона:

**Linux / macOS:**
```bash
cp .env.example .env
```

**Windows (PowerShell):**
```powershell
Copy-Item .env.example .env
```

Открой `.env` в любом редакторе и впиши свой токен:
```
BOT_TOKEN=1234567890:AAEhBzZ...your-token...
```

Файл `.env` уже в `.gitignore` — токен не утечёт в репозиторий.

---

## 6. Запусти бота

```bash
npm start
```

Если всё хорошо, в терминале появится:
```
Bot started: @my_encoder_bot
```

Теперь открой Telegram, найди своего бота по username и напиши `/start`. Бот ответит.

**Важно:** пока окно терминала открыто и `npm start` работает — бот в Telegram отвечает. Закроешь терминал или нажмёшь `Ctrl+C` — бот перестанет отвечать.

---

## 7. Как остановить

В терминале с запущенным ботом нажми `Ctrl+C`.

---

## Запуск в фоне (опционально)

Если не хочешь держать терминал открытым:

**Простой вариант — `nohup` (Linux / macOS):**
```bash
nohup npm start > bot.log 2>&1 &
```
Бот будет работать, даже если закроешь терминал. Чтобы остановить:
```bash
pkill -f "node bot.js"
```

**Production-вариант — pm2:**
```bash
npm install -g pm2
pm2 start bot.js --name encoder-bot
pm2 save
pm2 startup   # автозапуск при включении компьютера
```
Полезные команды pm2:
```bash
pm2 list             # посмотреть статус
pm2 logs encoder-bot # логи
pm2 stop encoder-bot # остановить
pm2 restart encoder-bot
```

---

## Возможные проблемы

### `BOT_TOKEN is not set`
Ты не создал файл `.env` или не вписал в него токен. Вернись к шагу 5.

### `Error: Cannot find module 'node-telegram-bot-api'`
Не выполнен `npm install`. Запусти его в папке проекта.

### `ETELEGRAM: 409 Conflict: terminated by other getUpdates request`
Бот уже запущен где-то ещё (другой терминал, сервер). Telegram разрешает только один polling-инстанс на токен. Закрой второй экземпляр.

### `ETELEGRAM: 401 Unauthorized`
Токен неправильный. Проверь `.env`, скопируй токен заново у @BotFather.

### Бот в Telegram не отвечает, но в терминале нет ошибок
- Убедись, что пишешь именно своему боту (по username).
- В групповых чатах боты по умолчанию видят только команды `/...`, а не любой текст.

---

## Что дальше

- Все настройки бота (имя, описание, аватарка, команды в меню) меняются через @BotFather: `/mybots` → выбрать бота.
- Чтобы добавить команды в меню Telegram — `/setcommands` у @BotFather, пример:
  ```
  start - Приветствие
  help - Список команд
  encode - Закодировать текст
  decode - Декодировать код
  ```
- Логи использования бот пишет в `log.txt` (одна JSON-строка на событие).
