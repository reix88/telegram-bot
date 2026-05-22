<h1>Telegram Bot Encoder</h1>

<h3>Инструкция:</h3>
Подробное пошаговое руководство по запуску — в файле <a href="SETUP.md"><b>SETUP.md</b></a>.

Кратко:
<pre>
git clone https://github.com/reix88/telegram-bot.git
cd telegram-bot
npm install
cp .env.example .env   # затем впиши токен от @BotFather
npm start
</pre>
    
<h3>Возможности:</h3>
  - Кодирование и декодирование текста в 5 форматах: <b>Binary, HEX, Base64, Morse, ROT13</b>.<br>
  - Удобный выбор формата через inline-кнопки в чате.<br>
  - Команды: <code>/start</code>, <code>/help</code>, <code>/encode &lt;текст&gt;</code>, <code>/decode &lt;код&gt;</code>.<br>
  - Бот ведёт лог в <b>log.txt</b> (JSON-строки с временем, пользователем и текстом).
  
<h3>Действующий бот в Телеграме:</h3>
  - Ссылка: <a href="https://t.me/bincode_bot">Encoder</a><br>
  - Скрин:

![Alt text](img/bot.png?raw=true "Screen")
  
<b>(p.s)</b> Бота можно залить и на удаленный сервер.
