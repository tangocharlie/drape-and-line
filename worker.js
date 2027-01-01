export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Health check endpoint
    if (url.pathname === '/api/subscribe' && request.method === 'GET') {
      return Response.json({
        ok: true,
        hasDB: Boolean(env.DB),
        message: 'worker.js is live'
      });
    }

    // Email & design capture endpoint
    if (url.pathname === '/api/subscribe' && request.method === 'POST') {
      try {
        const body = await request.json().catch(() => null);
        const email = body?.email?.trim().toLowerCase();

        if (!email || !email.includes('@')) {
          return Response.json({ error: 'Invalid email address' }, { status: 400 });
        }

        const savedLooks = Array.isArray(body.savedLooks) ? body.savedLooks : [];
        const currentDesign =
          body.currentDesign && typeof body.currentDesign === 'object'
            ? body.currentDesign
            : {};

        await env.DB.prepare(
          `INSERT INTO subscribers (email, saved_looks, current_design)
           VALUES (?, ?, ?)
           ON CONFLICT(email) DO UPDATE SET
             saved_looks = excluded.saved_looks,
             current_design = excluded.current_design`
        )
          .bind(email, JSON.stringify(savedLooks), JSON.stringify(currentDesign))
          .run();

        return Response.json({ ok: true });
      } catch (err) {
        return Response.json(
          { error: err?.message || 'Server error' },
          { status: 500 }
        );
      }
    }

    // Click tracking endpoint
    if (url.pathname === '/api/track-click' && request.method === 'POST') {
      return new Response(null, { status: 204 });
    }

    // Serve static frontend assets for all other routes
    return env.ASSETS.fetch(request);
  }
};
