const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json;charset=UTF-8', 'cache-control': 'no-store' } });
async function authUser(req, env) { const token = req.headers.get('authorization')?.replace(/^Bearer\s+/i, ''); if (!token || !env.SUPABASE_URL || !env.SUPABASE_ANON_KEY)
    return null; const r = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, { headers: { authorization: `Bearer ${token}`, apikey: env.SUPABASE_ANON_KEY } }); return r.ok ? await r.json() : null; }
async function stripe(path, env, body) { if (!env.STRIPE_SECRET_KEY)
    throw new Error('Stripe is not configured.'); return fetch(`https://api.stripe.com/v1/${path}`, { method: 'POST', headers: { authorization: `Bearer ${env.STRIPE_SECRET_KEY}`, 'content-type': 'application/x-www-form-urlencoded' }, body }); }
async function supabaseAdmin(env, path, init = {}) { if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY)
    throw new Error('Supabase admin access is not configured.'); return fetch(`${env.SUPABASE_URL}/rest/v1/${path}`, { ...init, headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY, authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`, 'content-type': 'application/json', ...(init.headers || {}) } }); }
function timingSafeEqual(a, b) { if (a.length !== b.length)
    return false; let out = 0; for (let i = 0; i < a.length; i++)
    out |= a.charCodeAt(i) ^ b.charCodeAt(i); return out === 0; }
async function hmacHex(secret, message) { const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message)); return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, '0')).join(''); }
async function verifyStripe(raw, header, secret) { if (!header)
    return false; const parts = Object.fromEntries(header.split(',').map(x => x.split('=', 2))); if (!parts.t || !parts.v1)
    return false; const age = Math.abs(Date.now() / 1000 - Number(parts.t)); if (!Number.isFinite(age) || age > 300)
    return false; return timingSafeEqual(await hmacHex(secret, `${parts.t}.${raw}`), parts.v1); }
async function updateSubscription(env, event) {
    const obj = event.data?.object || {};
    let userId;
    let customer;
    let status = 'inactive';
    let periodEnd = null;
    if (event.type === 'checkout.session.completed') {
        userId = obj.client_reference_id || obj.metadata?.user_id;
        customer = typeof obj.customer === 'string' ? obj.customer : obj.customer?.id;
        status = 'active';
    }
    if (event.type.startsWith('customer.subscription.')) {
        customer = typeof obj.customer === 'string' ? obj.customer : obj.customer?.id;
        status = ['active', 'trialing'].includes(obj.status) ? 'active' : obj.status || 'inactive';
        periodEnd = obj.current_period_end ? new Date(obj.current_period_end * 1000).toISOString() : null;
    }
    if (!userId && customer && env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY) {
        const r = await supabaseAdmin(env, `profiles?stripe_customer_id=eq.${encodeURIComponent(customer)}&select=id`);
        const rows = await r.json();
        userId = rows?.[0]?.id;
    }
    if (!userId)
        return;
    const payload = { stripe_customer_id: customer, subscription_status: status, plan: status === 'active' ? 'pro' : 'free', current_period_end: periodEnd, updated_at: new Date().toISOString() };
    await supabaseAdmin(env, `profiles?id=eq.${encodeURIComponent(userId)}`, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(payload) });
}
export default { async fetch(req, env) {
        const url = new URL(req.url);
        try {
            if (url.pathname === '/api/health')
                return json({ ok: true, demo: env.DEMO_MODE !== 'false' });
            if (url.pathname === '/api/stripe/checkout' && req.method === 'POST') {
                const user = await authUser(req, env);
                if (!user)
                    return json({ error: 'Unauthorized' }, 401);
                const { interval } = await req.json();
                const price = interval === 'annual' ? env.STRIPE_PRICE_ANNUAL : env.STRIPE_PRICE_MONTHLY;
                if (!price)
                    return json({ error: 'Stripe price is not configured.' }, 503);
                const body = new URLSearchParams({ 'mode': 'subscription', 'success_url': `${env.APP_URL}/account?checkout=success`, 'cancel_url': `${env.APP_URL}/pricing`, 'line_items[0][price]': price, 'line_items[0][quantity]': '1', 'client_reference_id': user.id, 'customer_email': user.email, 'metadata[user_id]': user.id });
                const r = await stripe('checkout/sessions', env, body);
                const data = await r.json();
                return json(data, r.status);
            }
            if (url.pathname === '/api/stripe/portal' && req.method === 'POST') {
                const user = await authUser(req, env);
                if (!user)
                    return json({ error: 'Unauthorized' }, 401);
                const r = await supabaseAdmin(env, `profiles?id=eq.${encodeURIComponent(user.id)}&select=stripe_customer_id`);
                const rows = await r.json();
                const customer = rows?.[0]?.stripe_customer_id;
                if (!customer)
                    return json({ error: 'No Stripe customer is attached to this account.' }, 404);
                const sr = await stripe('billing_portal/sessions', env, new URLSearchParams({ customer, return_url: `${env.APP_URL}/account` }));
                return json(await sr.json(), sr.status);
            }
            if (url.pathname === '/api/stripe/webhook' && req.method === 'POST') {
                if (!env.STRIPE_WEBHOOK_SECRET)
                    return json({ error: 'Webhook secret not configured' }, 503);
                const raw = await req.text();
                if (!await verifyStripe(raw, req.headers.get('stripe-signature'), env.STRIPE_WEBHOOK_SECRET))
                    return json({ error: 'Invalid signature' }, 400);
                const event = JSON.parse(raw);
                await updateSubscription(env, event);
                return json({ received: true });
            }
            if (url.pathname.startsWith('/api/'))
                return json({ error: 'Not found' }, 404);
            return env.ASSETS.fetch(req);
        }
        catch (error) {
            return json({ error: error?.message || 'Unexpected server error' }, 500);
        }
    } };
