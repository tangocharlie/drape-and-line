export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const isSubscribeRoute =
      url.pathname === '/api/subscribe' || url.pathname === '/api/worker';

    if (isSubscribeRoute && request.method === 'GET') {
      return Response.json({
        ok: true,
        hasDB: Boolean(env.DB),
        message: 'worker.js is live'
      });
    }

    if (isSubscribeRoute && request.method === 'POST') {
      try {
        const { email, savedLooks = [], currentDesign = {} } = await request.json();
        if (!email || !email.includes('@')) {
          return Response.json({ error: 'Invalid email' }, { status: 400 });
        }

        await env.DB.prepare(
          `INSERT INTO subscribers (email, saved_looks, current_design)
           VALUES (?, ?, ?)
           ON CONFLICT(email) DO UPDATE SET
             saved_looks = excluded.saved_looks,
             current_design = excluded.current_design`
        )
          .bind(
            email.trim().toLowerCase(),
            JSON.stringify(savedLooks),
            JSON.stringify(currentDesign)
          )
          .run();

        return Response.json({ ok: true });
      } catch (err) {
        return Response.json(
          { error: err?.message || 'Server error' },
          { status: 500 }
        );
      }
    }

    if (url.pathname === '/api/track-click' && request.method === 'POST') {
      return new Response(null, { status: 204 });
    }

    return env.ASSETS.fetch(request);
  }
};
