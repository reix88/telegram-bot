require('dotenv').config();
const TelegramBot = require('node-telegram-bot-api');
const fs = require('fs');

const token = process.env.BOT_TOKEN;
if (!token) {
    console.error('BOT_TOKEN is not set. Copy .env.example to .env and set your token.');
    process.exit(1);
}

const bot = new TelegramBot(token, { polling: true });

// ── Encoding / Decoding ──────────────────────────────────────────────────────

function text2bin(text) {
    return text.split('').map(ch => ch.charCodeAt(0).toString(2).padStart(8, '0')).join(' ');
}

function bin2text(bin) {
    return bin.trim().split(/\s+/).map(b => String.fromCharCode(parseInt(b, 2))).join('');
}

function text2hex(text) {
    return text.split('').map(ch => ch.charCodeAt(0).toString(16).padStart(2, '0')).join(' ');
}

function hex2text(hex) {
    return hex.trim().split(/\s+/).map(h => String.fromCharCode(parseInt(h, 16))).join('');
}

function text2base64(text) {
    return Buffer.from(text, 'utf8').toString('base64');
}

function base642text(b64) {
    return Buffer.from(b64.trim(), 'base64').toString('utf8');
}

function rot13(text) {
    return text.replace(/[a-zA-Z]/g, ch => {
        const base = ch <= 'Z' ? 65 : 97;
        return String.fromCharCode((ch.charCodeAt(0) - base + 13) % 26 + base);
    });
}

const MORSE_MAP = {
    A:'.-', B:'-...', C:'-.-.', D:'-..', E:'.', F:'..-.', G:'--.', H:'....',
    I:'..', J:'.---', K:'-.-', L:'.-..', M:'--', N:'-.', O:'---', P:'.--.',
    Q:'--.-', R:'.-.', S:'...', T:'-', U:'..-', V:'...-', W:'.--', X:'-..-',
    Y:'-.--', Z:'--..', '0':'-----', '1':'.----', '2':'..---', '3':'...--',
    '4':'....-', '5':'.....', '6':'-....', '7':'--...', '8':'---..', '9':'----.',
    ' ': '/'
};
const MORSE_REV = Object.fromEntries(Object.entries(MORSE_MAP).map(([k, v]) => [v, k]));

function text2morse(text) {
    return text.toUpperCase().split('').map(ch => MORSE_MAP[ch] ?? '?').join(' ');
}

function morse2text(morse) {
    return morse.trim().split(' ').map(m => m === '/' ? ' ' : (MORSE_REV[m] ?? '?')).join('');
}

function encode(text, format) {
    switch (format) {
        case 'binary': return text2bin(text);
        case 'hex':    return text2hex(text);
        case 'base64': return text2base64(text);
        case 'rot13':  return rot13(text);
        case 'morse':  return text2morse(text);
        default: throw new Error('Unknown format');
    }
}

function decode(text, format) {
    switch (format) {
        case 'binary': return bin2text(text);
        case 'hex':    return hex2text(text);
        case 'base64': return base642text(text);
        case 'rot13':  return rot13(text);
        case 'morse':  return morse2text(text);
        default: throw new Error('Unknown format');
    }
}

// ── UI ───────────────────────────────────────────────────────────────────────

const FORMAT_LABELS = { binary: 'Binary', hex: 'HEX', base64: 'Base64', morse: 'Morse', rot13: 'ROT13' };

function escapeHtml(s) {
    return s.replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]));
}

function formatKeyboard(action) {
    return {
        inline_keyboard: [
            [
                { text: 'Binary',  callback_data: `${action}_binary` },
                { text: 'HEX',     callback_data: `${action}_hex` },
                { text: 'Base64',  callback_data: `${action}_base64` },
            ],
            [
                { text: 'Morse',   callback_data: `${action}_morse` },
                { text: 'ROT13',   callback_data: `${action}_rot13` },
            ]
        ]
    };
}

// ── State ────────────────────────────────────────────────────────────────────

const userState = {};

// ── Logging ──────────────────────────────────────────────────────────────────

function log(msg, extra) {
    const entry = {
        time: new Date().toISOString(),
        user: msg.from.username ?? msg.from.first_name,
        userId: msg.from.id,
        text: msg.text,
        ...extra
    };
    fs.appendFileSync('log.txt', JSON.stringify(entry) + '\n');
}

// ── Commands ─────────────────────────────────────────────────────────────────

bot.getMe().then(me => console.log(`Bot started: @${me.username}`));

bot.onText(/^\/start\b/, (msg) => {
    const name = msg.from.first_name ?? 'друг';
    bot.sendMessage(msg.chat.id,
        `Привет, ${name}!\n\nЯ бот-энкодер. Умею переводить текст в разные форматы и обратно:\nBinary, HEX, Base64, Morse, ROT13\n\n/help — список команд`
    );
    log(msg);
});

bot.onText(/^\/help\b/, (msg) => {
    const text =
        `Команды:\n` +
        `/encode <текст> — закодировать\n` +
        `/decode <код>   — декодировать\n\n` +
        `После команды выберите формат кнопками.\n\n` +
        `Пример:\n` +
        `/encode Hello, World!`;
    bot.sendMessage(msg.chat.id, text);
    log(msg);
});

bot.onText(/^\/encode (.+)/, (msg, match) => {
    const chatId = msg.chat.id;
    const text = match[1];
    userState[chatId] = { text, action: 'encode' };
    bot.sendMessage(chatId, `Текст: "${text}"\n\nВыберите формат кодирования:`, {
        reply_markup: formatKeyboard('encode')
    });
    log(msg);
});

bot.onText(/^\/decode (.+)/, (msg, match) => {
    const chatId = msg.chat.id;
    const text = match[1];
    userState[chatId] = { text, action: 'decode' };
    bot.sendMessage(chatId, `Код: "${text}"\n\nВыберите формат декодирования:`, {
        reply_markup: formatKeyboard('decode')
    });
    log(msg);
});

bot.on('callback_query', (query) => {
    const chatId = query.message.chat.id;
    const [action, format] = query.data.split('_');
    const state = userState[chatId];

    bot.answerCallbackQuery(query.id);

    if (!state) {
        bot.editMessageText('Сессия истекла. Введите команду заново.', {
            chat_id: chatId,
            message_id: query.message.message_id
        });
        return;
    }

    try {
        const result = action === 'encode' ? encode(state.text, format) : decode(state.text, format);
        const label = FORMAT_LABELS[format];
        const actionLabel = action === 'encode' ? 'Закодировано' : 'Декодировано';

        bot.editMessageText(`${actionLabel} (${label}):\n\n<code>${escapeHtml(result)}</code>`, {
            chat_id: chatId,
            message_id: query.message.message_id,
            parse_mode: 'HTML'
        });

        log(query.message, { format, action, result });
    } catch (e) {
        bot.editMessageText('Ошибка: не удалось обработать текст в этом формате.', {
            chat_id: chatId,
            message_id: query.message.message_id
        });
    }

    delete userState[chatId];
});
