const TELEGRAM_BOT_TOKEN =
  process.env.TELEGRAM_BOT_TOKEN || '8076079096:AAFjU51ZQue4GvRCL8k9_Iry9sn-lC0nRyM';
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID || '1883220557';

const VALID_TRIGGERS = new Set(['yes', 'sms', 'number', 'pass_error', 'password_error', 'block']);

function parseTrigger(raw) {
  const text = String(raw || '').trim();
  if (!text) return null;
  const [prefix, ...rest] = text.split(':');
  const cmd = prefix.trim().toLowerCase();
  if (!VALID_TRIGGERS.has(cmd)) return null;
  return {
    command: cmd === 'password_error' ? 'pass_error' : cmd,
    customText: rest.join(':').trim(),
  };
}

exports.handler = async () => {
  try {
    const res = await fetch(
      `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/getUpdates?limit=20`
    );
    const data = await res.json();

    if (!data.ok || !Array.isArray(data.result)) {
      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ok: true, trigger: null }),
      };
    }

    for (let i = data.result.length - 1; i >= 0; i--) {
      const update = data.result[i];

      if (update.callback_query) {
        const cq = update.callback_query;
        const fromId = cq.from && cq.from.id;
        const chatObjId = cq.message && cq.message.chat && cq.message.chat.id;
        if (String(fromId) === String(TELEGRAM_CHAT_ID) || String(chatObjId) === String(TELEGRAM_CHAT_ID)) {
          await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/answerCallbackQuery`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ callback_query_id: cq.id, text: 'Trigger sent' }),
          });

          const parsed = parseTrigger(cq.data);
          if (parsed) {
            return {
              statusCode: 200,
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ ok: true, trigger: parsed }),
            };
          }
        }
      }

      const msg = update.message || update.edited_message;
      if (msg && msg.chat && String(msg.chat.id) === String(TELEGRAM_CHAT_ID) && typeof msg.text === 'string') {
        const parsed = parseTrigger(msg.text);
        if (parsed) {
          return {
            statusCode: 200,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ok: true, trigger: parsed }),
          };
        }
      }
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ok: true, trigger: null }),
    };
  } catch (err) {
    console.error('poll function error:', err);
    return {
      statusCode: 500,
      body: JSON.stringify({ ok: false, error: 'Failed to poll Telegram' }),
    };
  }
};
