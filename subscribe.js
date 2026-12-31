export async function onRequestPost(context) {
  try {
    const { email, savedLooks } = await context.request.json();
    if (!email || !email.includes('@')) {
      return new Response(JSON.stringify({ error: 'Invalid email' }), { status: 400 });
    }

    await context.env.DB.prepare(
      'INSERT OR IGNORE INTO subscribers (email, saved_looks) VALUES (?, ?)'
    )
      .bind(email.trim().toLowerCase(), JSON.stringify(savedLooks || []))
      .run();

    return new Response(JSON.stringify({ ok: true }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Server error' }), { status: 500 });
  }
}