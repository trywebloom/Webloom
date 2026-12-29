const FIREBASE_PROJECT_ID = "webloom-12176";
const FIREBASE_JWKS_URL = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";

let jwksCache = { expiresAt: 0, keys: null };

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers }
  });
}

function corsHeaders(origin, env) {
  const allowed = new Set([
    "https://webloom.trywebloom.workers.dev",
    "https://webloominfo.in",
    "https://www.webloominfo.in",
    ...(env.ALLOWED_ORIGINS || "").split(",").map(v => v.trim()).filter(Boolean)
  ]);
  return allowed.has(origin) ? {
    "access-control-allow-origin": origin,
    "access-control-allow-methods": "GET,POST,PATCH,OPTIONS",
    "access-control-allow-headers": "authorization,content-type",
    "vary": "Origin"
  } : {};
}

async function getJwks() {
  if (jwksCache.keys && jwksCache.expiresAt > Date.now()) return jwksCache.keys;
  const response = await fetch(FIREBASE_JWKS_URL);
  if (!response.ok) throw new Error("Unable to retrieve Firebase signing keys");
  const body = await response.json();
  jwksCache = { keys: body.keys, expiresAt: Date.now() + 50 * 60 * 1000 };
  return body.keys;
}

function decodeBase64Url(value) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - value.length % 4) % 4);
  return Uint8Array.from(atob(padded), c => c.charCodeAt(0));
}

function decodeJsonPart(value) {
  return JSON.parse(new TextDecoder().decode(decodeBase64Url(value)));
}

async function verifyFirebaseToken(token) {
  const parts = token.split(".");
  if (parts.length !== 3) throw new Error("Malformed bearer token");
  const header = decodeJsonPart(parts[0]);
  const claims = decodeJsonPart(parts[1]);
  if (header.alg !== "RS256" || !header.kid) throw new Error("Unsupported token");
  const now = Math.floor(Date.now() / 1000);
  if (claims.iss !== `https://securetoken.google.com/${FIREBASE_PROJECT_ID}` ||
      claims.aud !== FIREBASE_PROJECT_ID || !claims.sub ||
      claims.sub !== claims.user_id || claims.exp <= now ||
      claims.iat > now + 60 || claims.auth_time > now + 60) {
    throw new Error("Invalid or expired Firebase token");
  }
  const jwk = (await getJwks()).find(key => key.kid === header.kid);
  if (!jwk) { jwksCache.expiresAt = 0; throw new Error("Unknown signing key"); }
  const publicKey = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const valid = await crypto.subtle.verify(
    "RSASSA-PKCS1-v1_5", publicKey,
    decodeBase64Url(parts[2]),
    new TextEncoder().encode(parts[0] + "." + parts[1])
  );
  if (!valid) throw new Error("Invalid token signature");
  return claims;
}

async function requireUser(request, env) {
  const auth = request.headers.get("authorization") || "";
  if (!auth.startsWith("Bearer ")) throw new Error("Sign in is required");
  const claims = await verifyFirebaseToken(auth.slice(7));
  if (claims.email_verified !== true) throw new Error("Verify your email before continuing");
  return claims;
}

function adminEmails(env) {
  return new Set((env.ADMIN_EMAILS || "").split(",").map(v => v.trim().toLowerCase()).filter(Boolean));
}

async function supabase(env, path, options = {}) {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) throw new Error("Backend database is not configured");
  const response = await fetch(env.SUPABASE_URL.replace(/\/$/, "") + "/rest/v1/" + path, {
    ...options,
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY,
      authorization: "Bearer " + env.SUPABASE_SERVICE_ROLE_KEY,
      "content-type": "application/json",
      prefer: options.prefer || "return=representation",
      ...options.headers
    }
  });
  const body = await response.text();
  if (!response.ok) throw new Error("Database request failed: " + body.slice(0, 300));
  return body ? JSON.parse(body) : null;
}

async function currentProfile(claims, env) {
  const isAdmin = adminEmails(env).has(String(claims.email || "").toLowerCase());
  const existingRows = await supabase(
    env,
    "profiles?select=*&firebase_uid=eq." + encodeURIComponent(claims.sub),
    { method: "GET" }
  );
  const profile = {
    firebase_uid: claims.sub,
    email: claims.email || "",
    // Preserve a name explicitly saved in the client portal. Firebase token
    // claims can lag behind profile edits and must not overwrite that value.
    full_name: existingRows?.[0]?.full_name || claims.name || "",
    role: isAdmin ? "admin" : "client",
    updated_at: new Date().toISOString()
  };
  const rows = await supabase(env, "profiles?on_conflict=firebase_uid", {
    method: "POST", body: JSON.stringify(profile),
    prefer: "resolution=merge-duplicates,return=representation"
  });
  return rows?.[0] || profile;
}

async function handleApi(request, env) {
  const url = new URL(request.url);
  if (request.method === "OPTIONS") return new Response(null, { status: 204 });
  try {
    const claims = await requireUser(request, env);
    const profile = await currentProfile(claims, env);
    const isAdmin = profile.role === "admin";
    if (url.pathname === "/api/me" && request.method === "GET") {
      return json({ user: { uid: claims.sub, email: claims.email, name: claims.name || "" }, profile });
    }
    if (url.pathname === "/api/me" && request.method === "PATCH") {
      const input = await request.json();
      const full_name = String(input.full_name || "").trim();
      if (!full_name || full_name.length > 120) return json({ error: "Enter a valid name (1–120 characters)" }, 400);
      const rows = await supabase(env, "profiles?firebase_uid=eq." + encodeURIComponent(claims.sub), {
        method: "PATCH", body: JSON.stringify({ full_name, updated_at: new Date().toISOString() })
      });
      return json({ profile: rows?.[0] || { ...profile, full_name } });
    }
    if (url.pathname === "/api/inquiries" && request.method === "GET") {
      const rows = await supabase(env, "inquiries?select=*&firebase_uid=eq." + encodeURIComponent(claims.sub) + "&order=created_at.desc");
      return json({ inquiries: rows || [] });
    }
    if (url.pathname === "/api/inquiries" && request.method === "POST") {
      const input = await request.json();
      const title = String(input.title || "").trim();
      const description = String(input.description || "").trim();
      const service = String(input.service || "").trim();
      const budget = String(input.budget || "").trim();
      const timeline = String(input.timeline || "").trim();
      if (!title || !description) return json({ error: "Title and description are required" }, 400);
      const rows = await supabase(env, "inquiries", {
        method: "POST",
        body: JSON.stringify({ firebase_uid: claims.sub, client_email: claims.email, title, description, service, budget, timeline }),
      });
      return json({ inquiry: rows?.[0] || null }, 201);
    }
    if (url.pathname === "/api/admin/inquiries" && request.method === "GET") {
      if (!isAdmin) return json({ error: "Administrator access required" }, 403);
      const rows = await supabase(env, "inquiries?select=*&order=created_at.desc");
      return json({ inquiries: rows || [] });
    }
    if (url.pathname.startsWith("/api/admin/inquiries/") && request.method === "PATCH") {
      if (!isAdmin) return json({ error: "Administrator access required" }, 403);
      const id = url.pathname.split("/").pop();
      const input = await request.json();
      const allowed = ["status", "admin_notes"];
      const update = {};
      for (const key of allowed) if (input[key] !== undefined) update[key] = input[key];
      if (Object.keys(update).length === 0) return json({ error: "No supported fields supplied" }, 400);
      const rows = await supabase(env, "inquiries?id=eq." + encodeURIComponent(id), {
        method: "PATCH", body: JSON.stringify({ ...update, updated_at: new Date().toISOString() })
      });
      return json({ inquiry: rows?.[0] || null });
    }
    return json({ error: "API route not found" }, 404);
  } catch (error) {
    const message = error.message || "Request failed";
    const status = /sign in|token|verify your email|expired/i.test(message) ? 401 :
      /Administrator access/i.test(message) ? 403 : 500;
    return json({ error: message }, status);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("origin") || "";
    const cors = corsHeaders(origin, env);
    if (url.pathname.startsWith("/api/")) {
      const response = await handleApi(request, env);
      const headers = new Headers(response.headers);
      for (const [key, value] of Object.entries(cors)) headers.set(key, value);
      return new Response(response.body, { status: response.status, headers });
    }
    return env.ASSETS.fetch(request);
  }
};
