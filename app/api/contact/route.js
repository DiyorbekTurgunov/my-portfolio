
let sent = [];

export async function POST(request) {
    try {
        const data = await request.json();

        const name = String(data.name ?? '').trim();
        const email = String(data.email ?? '').trim();
        const comment = String(data.comment ?? '').trim();

        // Spam botlardan himoya
        if (data.website) {
            return Response.json({ ok: true });
        }

        // Ma'lumotlarni tekshirish
        if (
            !name ||
            name.length > 60 ||
            !comment ||
            comment.length > 1000 ||
            email.length > 100 ||
            !/^\S+@\S+\.\S+$/.test(email)
        ) {
            return Response.json(
                { ok: false },
                { status: 400 }
            );
        }

        // Bir daqiqada maksimal 5 ta xabar
        sent = sent.filter(
            (time) => Date.now() - time < 60000
        );

        if (sent.length >= 5) {
            return Response.json(
                { ok: false },
                { status: 429 }
            );
        }

        const {
            BOT_TOKEN,
            CHAT_ID,
            TELEGRAM_API = 'https://api.telegram.org'
        } = process.env;

        if (!BOT_TOKEN || !CHAT_ID) {
            throw new Error(
                '.env faylida BOT_TOKEN va CHAT_ID kerak'
            );
        }

        const tg = await fetch(
            `${TELEGRAM_API}/bot${BOT_TOKEN}/sendMessage`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    chat_id: CHAT_ID,
                    text: `Portfoliodan yangi xabar

Ism: ${name}
Email: ${email}

${comment}`
                }),
                signal: AbortSignal.timeout(8000)
            }
        );

        const result = await tg.json();

        console.log('Telegram javobi:', result);

        if (!tg.ok || !result.ok) {
            return Response.json(
                {
                    ok: false,
                    error: result.description || 'Telegram xatosi'
                },
                { status: 502 }
            );
        }

        sent.push(Date.now());

        return Response.json({ ok: true });

    } catch (error) {
        console.error('Contact API xatosi:', error);

        return Response.json(
            {
                ok: false,
                error: error.message
            },
            { status: 500 }
        );
    }
}
