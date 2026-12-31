export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Handle email & saved-looks submissions from /api/subscribe
    if (url.pathname === '/api/subscribe' && request.method === 'POST') {
      try {
        const { email, savedLooks = [], currentDesign = {} } = await request.json();
        if (!email || !email.includes('@')) {
          return Response.json({ error: 'Invalid email' }, { status: 400 });
        }

        await env.DB.prepare(
          'INSERT INTO subscribers (email, saved_looks, current_design) VALUES (?, ?, ?)'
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

    // Acknowledge affiliate click beacons without failing
    if (url.pathname === '/api/track-click' && request.method === 'POST') {
      return new Response(null, { status: 204 });
    }

    // Serve index.html and any other static assets
    return env.ASSETS.fetch(request);
  }
};
