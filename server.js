require('dotenv').config();

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const { BOT_TOKEN, CHAT_ID, PORT = 5000, TELEGRAM_API = 'https://api.telegram.org' } = process.env;
if (!BOT_TOKEN || !CHAT_ID) throw new Error('.env faylida BOT_TOKEN va CHAT_ID kerak');

const page = path.join(__dirname, 'public', 'index.html');
let sent = [];

const reply = (res, code, body) => {
  res.writeHead(code, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
};

http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/') {
  res.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8'
  });
  return res.end(fs.readFileSync(page));
}

if (req.method === 'GET' && req.url === '/snow.js') {
  res.writeHead(200, {
    'Content-Type': 'application/javascript'
  });
  return res.end(
    fs.readFileSync(path.join(__dirname, 'public', 'snow.js'))
  );
}

  try {
    let raw = '';
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > 10000) return reply(res, 413, { ok: false });
    }
    const data = JSON.parse(raw);
    const [name, email, comment] = ['name', 'email', 'comment'].map((k) => String(data[k] ?? '').trim());
    if (data.website) return reply(res, 200, { ok: true }); // spam bot
    if (!name || name.length > 60 || !comment || comment.length > 1000 ||
        email.length > 100 || !/^\S+@\S+\.\S+$/.test(email)) return reply(res, 400, { ok: false });

    // at most 5 messages per minute in total
    sent = sent.filter((time) => Date.now() - time < 60000);
    if (sent.length >= 5) return reply(res, 429, { ok: false });
    sent.push(Date.now());

    const tg = await fetch(`${TELEGRAM_API}/bot${BOT_TOKEN}/sendMessage`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    chat_id: CHAT_ID,
    text: `Portfoliodan yangi xabar

Ism: ${name}
Email: ${email}

${comment}`
  }),
  signal: AbortSignal.timeout(8000),
});

const result = await tg.json();

console.log('Telegram javobi:', result);

reply(res, tg.ok ? 200 : 502, {
  ok: tg.ok,
  error: result.description
});
 } catch (error) {
  console.error('Server xatosi:', error);
  reply(res, 500, {
    ok: false,
    error: error.message
  });
}
}).listen(PORT, () => console.log(`http://localhost:${PORT}`));
