const SUPABASE_URL = "https://prvsutyicrawtzqjsega.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_hlHASxlkWPw08Jp-1taL9A_hQUoM5Um";
const APP_ORIGIN = "https://trilha-concursos.trilhaapp.workers.dev";
const PRICE_CENTS = 999; // promocao de lancamento (preco oficial R$ 15)
const PRODUCT_DESCRIPTION = "Trilha — acesso vitalício";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
  });
}

function cors(response, origin) {
  const headers = new Headers(response.headers);
  if (origin === APP_ORIGIN) {
    headers.set("access-control-allow-origin", APP_ORIGIN);
    headers.set("vary", "Origin");
  }
  headers.set("access-control-allow-methods", "GET, POST, OPTIONS");
  headers.set("access-control-allow-headers", "authorization, content-type");
  return new Response(response.body, { status: response.status, headers });
}

async function readJson(request) {
  try { return await request.json(); } catch { return null; }
}

async function authenticate(request) {
  const auth = request.headers.get("authorization") || "";
  if (!auth.startsWith("Bearer ")) return null;
  const response = await fetch(SUPABASE_URL + "/auth/v1/user", {
    headers: { apikey: SUPABASE_PUBLISHABLE_KEY, authorization: auth }
  });
  if (!response.ok) return null;
  const user = await response.json();
  return user?.id ? user : null;
}

async function db(env, path, options = {}) {
  const response = await fetch(SUPABASE_URL + "/rest/v1/" + path, {
    method: options.method || "GET",
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY,
      "content-type": "application/json",
      prefer: options.prefer || "return=representation",
      ...(options.headers || {})
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body)
  });
  const text = await response.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!response.ok) throw new Error("Supabase database error: " + response.status + " " + text);
  return data;
}

async function userAccess(env, userId) {
  const [attemptRows, grants] = await Promise.all([
    db(env, "attempts?select=id&user_id=eq." + encodeURIComponent(userId) + "&limit=1"),
    db(env, "access_entitlements?select=active,source&user_id=eq." + encodeURIComponent(userId) + "&active=eq.true&limit=1")
  ]);
  const hasAccess = Array.isArray(grants) && grants.length > 0;
  const hasUsedTrial = Array.isArray(attemptRows) && attemptRows.length > 0;
  return { hasAccess, hasUsedTrial, canStartExam: hasAccess || !hasUsedTrial, trialAvailable: !hasUsedTrial, source: hasAccess ? grants[0].source : null };
}

async function verifyPayment(env, payload) {
  const orderNsu = String(payload.order_nsu || "");
  const transactionNsu = String(payload.transaction_nsu || "");
  const slug = String(payload.invoice_slug || payload.slug || "");
  if (!orderNsu || !transactionNsu || !slug) return { verified: false, reason: "missing_payment_reference" };

  const orders = await db(env, "billing_orders?select=id,user_id,amount_cents,status&order_nsu=eq." + encodeURIComponent(orderNsu) + "&limit=1");
  if (!Array.isArray(orders) || !orders.length) return { verified: false, reason: "order_not_found" };
  const order = orders[0];
  if (![999,1500].includes(order.amount_cents)) return { verified: false, reason: "amount_mismatch" };
  if (order.status === "paid") {
    await db(env, "access_entitlements", {
      method: "POST",
      prefer: "resolution=merge-duplicates,return=representation",
      body: { user_id: order.user_id, active: true, source: "purchase", updated_at: new Date().toISOString() }
    });
    return { verified: true, alreadyPaid: true, userId: order.user_id };
  }

  const checkResponse = await fetch("https://api.checkout.infinitepay.io/payment_check", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": env.INFINITEPAY_API_KEY },
    body: JSON.stringify({
      handle: env.INFINITEPAY_HANDLE || "logaz",
      order_nsu: orderNsu,
      transaction_nsu: transactionNsu,
      slug
    })
  });
  const check = await checkResponse.json().catch(() => null);
  if (!checkResponse.ok || !check?.success || check.paid !== true || ![999,1500].includes(Number(check.amount))) {
    return { verified: false, reason: "payment_not_confirmed" };
  }

  await db(env, "access_entitlements", {
    method: "POST",
    prefer: "resolution=merge-duplicates,return=representation",
    body: { user_id: order.user_id, active: true, source: "purchase", updated_at: new Date().toISOString() }
  });
  await db(env, "billing_orders?order_nsu=eq." + encodeURIComponent(orderNsu), {
    method: "PATCH",
    body: { status: "paid", transaction_nsu: transactionNsu, invoice_slug: slug, paid_at: new Date().toISOString() }
  });
  return { verified: true, alreadyPaid: false, userId: order.user_id };
}

async function hmacSha1Hex(key, message) {
  const cryptoKey = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(key), { name: "HMAC", hash: "SHA-1" }, false, ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", cryptoKey, new TextEncoder().encode(message));
  return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, "0")).join("");
}

async function findOrCreateUserByEmail(env, email, name) {
  const headers = {
    apikey: env.SUPABASE_SERVICE_ROLE_KEY,
    authorization: "Bearer " + env.SUPABASE_SERVICE_ROLE_KEY,
    "content-type": "application/json"
  };
  const createRes = await fetch(SUPABASE_URL + "/auth/v1/admin/users", {
    method: "POST",
    headers,
    body: JSON.stringify({
      email,
      email_confirm: true,
      password: crypto.randomUUID() + crypto.randomUUID(),
      user_metadata: { full_name: name || "", source: "kiwify" }
    })
  });
  if (createRes.ok) {
    const created = await createRes.json();
    if (created?.id) return created.id;
  }
  // User probably already exists: page through admin list to find by email.
  for (let page = 1; page <= 20; page++) {
    const listRes = await fetch(SUPABASE_URL + "/auth/v1/admin/users?page=" + page + "&per_page=200", { headers });
    if (!listRes.ok) break;
    const data = await listRes.json().catch(() => null);
    const users = Array.isArray(data?.users) ? data.users : [];
    const match = users.find(u => (u.email || "").toLowerCase() === email);
    if (match) return match.id;
    if (users.length < 200) break;
  }
  return null;
}

async function handleKiwifyWebhook(request, env) {
  const token = String(env.KIWIFY_WEBHOOK_TOKEN || "");
  if (!token) return json({ error: "kiwify_not_configured" }, 503);
  const rawBody = await request.text();
  const signature = new URL(request.url).searchParams.get("signature") || "";
  const expected = await hmacSha1Hex(token, rawBody);
  if (!signature || signature.toLowerCase() !== expected) return json({ error: "invalid_signature" }, 401);
  let payload;
  try { payload = JSON.parse(rawBody); } catch { return json({ error: "invalid_json" }, 400); }

  const eventType = String(payload.webhook_event_type || "");
  const email = String(payload.Customer?.email || "").trim().toLowerCase();
  const name = String(payload.Customer?.full_name || "").slice(0, 120);
  const orderId = String(payload.order_id || "");
  const amountCents = Number(payload.Commissions?.charge_amount || 0);

  if (eventType === "order_approved" && payload.order_status === "paid") {
    if (!email || !orderId) return json({ error: "missing_customer" }, 400);
    const userId = await findOrCreateUserByEmail(env, email, name);
    if (!userId) return json({ error: "user_lookup_failed" }, 500);
    await db(env, "access_entitlements", {
      method: "POST",
      prefer: "resolution=merge-duplicates,return=representation",
      body: { user_id: userId, active: true, source: "kiwify", updated_at: new Date().toISOString() }
    });
    await db(env, "billing_orders", {
      method: "POST",
      prefer: "resolution=ignore-duplicates,return=minimal",
      body: {
        user_id: userId,
        order_nsu: "kiwify_" + orderId,
        amount_cents: amountCents || 1990,
        status: "paid",
        paid_at: new Date().toISOString()
      }
    }).catch(() => null);
    return json({ received: true, granted: true });
  }

  if (eventType === "order_refunded" || eventType === "chargeback") {
    if (email) {
      const userId = await findOrCreateUserByEmail(env, email, name).catch(() => null);
      if (userId) {
        await db(env, "access_entitlements?user_id=eq." + encodeURIComponent(userId) + "&source=eq.kiwify", {
          method: "PATCH",
          prefer: "return=minimal",
          body: { active: false, updated_at: new Date().toISOString() }
        }).catch(() => null);
      }
    }
    return json({ received: true, revoked: true });
  }

  return json({ received: true, ignored: eventType || "unknown" });
}

async function handleApi(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;

  if (path === "/api/health" && request.method === "GET") {
    const key = String(env.SUPABASE_SERVICE_ROLE_KEY || "");
    return json({ ok: true, service: "trilha-api", supabaseKeyConfigured: Boolean(key), supabaseKeyType: key.startsWith("sb_secret_") ? "secret" : key.startsWith("eyJ") ? "legacy_jwt" : key ? "other" : "missing", supabaseKeyLength: key.length, availableBindings: Object.keys(env).filter(name => /SUPABASE|SECRET|KEY/i.test(name)) });
  }

  if (path === "/api/infinitepay-webhook" && request.method === "POST") {
    const payload = await readJson(request);
    if (!payload) return json({ error: "invalid_json" }, 400);
    try {
      const result = await verifyPayment(env, payload);
      // InfinitePay webhooks are unsigned. Only payment_check can authorize access.
      return json({ received: true, verified: result.verified });
    } catch (error) {
      return json({ error: "webhook_processing_failed" }, 500);
    }
  }

  if (path === "/api/kiwify-webhook" && request.method === "POST") {
    try { return await handleKiwifyWebhook(request, env); }
    catch (error) {
      console.error("Trilha kiwify webhook failed:", error?.message || error);
      return json({ error: "webhook_processing_failed" }, 500);
    }
  }

  const user = await authenticate(request);
  if (!user) return json({ error: "unauthorized" }, 401);

  if (path === "/api/access" && request.method === "GET") {
    try { return json(await userAccess(env, user.id)); }
    catch { return json({ error: "access_lookup_failed" }, 500); }
  }

  if (path === "/api/create-checkout" && request.method === "POST") {
    try {
      const access = await userAccess(env, user.id);
      if (!access.hasUsedTrial) return json({ error: "complete_free_exam_first", message: "Conclua sua primeira prova gratuita antes de comprar." }, 403);
      if (access.hasAccess) return json({ error: "already_has_access" }, 409);

      const orderNsu = "trilha_" + crypto.randomUUID().replace(/-/g, "");
      await db(env, "billing_orders", {
        method: "POST",
        body: { user_id: user.id, order_nsu: orderNsu, amount_cents: PRICE_CENTS, status: "pending" }
      });

      const checkoutResponse = await fetch("https://api.checkout.infinitepay.io/links", {
        method: "POST",
        headers: { "content-type": "application/json", "x-api-key": env.INFINITEPAY_API_KEY },
        body: JSON.stringify({
          order_nsu: orderNsu,
          redirect_url: new URL(request.url).origin + "/?payment=return",
          webhook: { url: new URL(request.url).origin + "/api/infinitepay-webhook", events: ["paid"] },
          items: [{ quantity: 1, price: PRICE_CENTS, description: PRODUCT_DESCRIPTION }],
          options: { single_payment: true, assured_installments: 3, valid_until: new Date(Date.now() + 30 * 86400000).toISOString() }
        })
      });
      const checkout = await checkoutResponse.json().catch(() => null);
      const checkoutUrl = checkout?.url || checkout?.checkout_url;
      if (!checkoutResponse.ok || !checkoutUrl) {
        await db(env, "billing_orders?order_nsu=eq." + encodeURIComponent(orderNsu), {
          method: "PATCH", body: { status: "failed" }
        });
        return json({ error: "checkout_creation_failed" }, 502);
      }
      await db(env, "billing_orders?order_nsu=eq." + encodeURIComponent(orderNsu), {
        method: "PATCH", body: { checkout_url: checkoutUrl }
      });
      return json({ url: checkoutUrl });
    } catch (error) {
      return json({ error: "checkout_creation_failed" }, 500);
    }
  }

  if (path === "/api/confirm-return" && request.method === "POST") {
    const payload = await readJson(request);
    if (!payload) return json({ error: "invalid_json" }, 400);
    try {
      const result = await verifyPayment(env, payload);
      if (!result.verified || result.userId !== user.id) return json({ paid: false }, 402);
      return json({ paid: true, access: await userAccess(env, user.id) });
    } catch {
      return json({ error: "payment_confirmation_failed" }, 500);
    }
  }


  if (path === "/api/admin/stats" && request.method === "GET") {
    if ((user.email || "").toLowerCase() !== "loganpenalva123@gmail.com") {
      return json({ error: "forbidden" }, 403);
    }
    try {
      const [profiles, attempts, entitlements, orders] = await Promise.all([
        fetch(SUPABASE_URL + "/auth/v1/admin/users?per_page=1000", {headers:{apikey:env.SUPABASE_SERVICE_ROLE_KEY,authorization:"Bearer "+env.SUPABASE_SERVICE_ROLE_KEY}}).then(async r=>{const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error("auth users "+r.status);return d.users||[];}),
        db(env, "attempts?select=id,created_at"),
        db(env, "access_entitlements?select=active,source"),
        db(env, "billing_orders?select=status,amount_cents,created_at&order=created_at.desc&limit=200")
      ]);
      const today = new Date().toDateString();
      const paid = orders.filter(o => o.status === "paid");
      return json({
        users: profiles.length,
        attempts: attempts.length,
        attemptsToday: attempts.filter(a => new Date(a.created_at).toDateString() === today).length,
        gifts: entitlements.filter(e => e.active && e.source === "gift").length,
        activeAccess: entitlements.filter(e => e.active).length,
        paidOrders: paid.length,
        pendingOrders: orders.filter(o => o.status === "pending").length,
        revenueCents: paid.reduce((s, o) => s + (o.amount_cents || 0), 0),
        recentOrders: orders.slice(0, 10)
      });
    } catch (error) {
      console.error("Trilha admin stats failed:", error?.message || error);
      return json({ error: "admin_stats_failed" }, 500);
    }
  }

if (path === "/api/my-attempts" && request.method === "DELETE") {
    try {
      const access = await userAccess(env, user.id);
      if (!access.hasAccess) return json({ error: "reset_requires_access", message: "O reset fica disponível depois de desbloquear o acesso vitalício." }, 403);
      await db(env, "attempts?user_id=eq." + encodeURIComponent(user.id), { method: "DELETE", prefer: "return=minimal" });
      return json({ deleted: true, access: await userAccess(env, user.id) });
    } catch (error) {
      console.error("Trilha attempts reset failed:", error?.message || error);
      return json({ error: "reset_failed" }, 500);
    }
  }

  if (path === "/api/attempts" && request.method === "POST") {
    const payload = await readJson(request);
    const rawChoices = Array.isArray(payload?.answers) ? payload.answers : payload?.answers?.choices;
    const rawIds = Array.isArray(payload?.answers?.questionIds) ? payload.answers.questionIds : [];
    if (!payload || !payload.exam_id || !payload.exam_title || !Array.isArray(rawChoices) || rawChoices.length < 1 || rawChoices.length > 60) {
      return json({ error: "invalid_attempt" }, 400);
    }
    try {
      const access = await userAccess(env, user.id);
      if (!access.canStartExam) return json({ error: "payment_required" }, 403);
      const correct = Number(payload.correct);
      const total = rawChoices.length;
      const percent = Number(payload.percent);
      const points = Number(payload.points);
      if (!Number.isInteger(correct) || correct < 0 || correct > total || percent !== Math.round(correct / total * 100) || points !== correct * 10) {
        return json({ error: "invalid_result" }, 400);
      }
      await db(env, "attempts", {
        method: "POST",
        body: {
          user_id: user.id, exam_id: String(payload.exam_id).slice(0, 120),
          exam_title: String(payload.exam_title).slice(0, 200),
          level: payload.level === "Ensino Superior" ? "Ensino Superior" : "Ensino Médio",
          answers: {
            choices: rawChoices.map(value => Number.isInteger(value) && value >= -1 && value <= 4 ? value : -1),
            questionIds: rawChoices.map((_, i) => typeof rawIds[i] === "string" ? rawIds[i].slice(0, 40) : null)
          },
          correct, total, percent, points
        }
      });
      return json({ saved: true, access: await userAccess(env, user.id) }, 201);
    } catch (error) {
      console.error("Trilha attempt save failed:", error?.message || error);
      return json({
        error: "attempt_save_failed",
        detail: String(error?.message || "unknown_error").slice(0, 500)
      }, 500);
    }
  }

  return json({ error: "not_found" }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("origin");
    if (request.method === "OPTIONS") {
      return cors(new Response(null, { status: 204 }), origin);
    }
    if (url.pathname === "/.well-known/assetlinks.json") {
      return new Response(JSON.stringify([{
        relation: ["delegate_permission/common.handle_all_urls"],
        target: {
          namespace: "android_app",
          package_name: "dev.workers.trilhaapp.trilha_concursos.twa",
          sha256_cert_fingerprints: ["37:12:5F:37:FD:CF:C5:D8:8E:16:53:55:B2:43:FA:87:C7:50:5F:B7:E9:54:42:BB:2D:E0:4E:3D:CD:0C:E4:51"]
        }
      }]), { headers: { "content-type": "application/json" } });
    }
    if (new URL(request.url).pathname.startsWith("/api/")) {
      return cors(await handleApi(request, env), origin);
    }
    return env.ASSETS.fetch(request);
  }
};
