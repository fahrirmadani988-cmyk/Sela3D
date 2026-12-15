import { createRemoteJWKSet, jwtVerify } from "jose";
import { getCache } from "@vercel/functions";
import { createHash } from "node:crypto";
const jwks = createRemoteJWKSet(
  new URL("https://www.googleapis.com/oauth2/v3/certs"),
);
const hash = (s) => createHash("sha256").update(s).digest("hex");
const valid = (s) => typeof s === "string" && /^[a-f0-9]{64}$/.test(s);
const origin = "https://sela3d.vercel.app";
export async function verifiedProfile(token, nonce, client, keys = jwks) {
  const { payload } = await jwtVerify(token, keys, {
    issuer: ["https://accounts.google.com", "accounts.google.com"],
    audience: client,
    algorithms: ["RS256"],
    requiredClaims: ["sub", "iat", "exp"],
    maxTokenAge: "5m",
  });
  if (
    payload.nonce !== nonce ||
    !valid(nonce) ||
    payload.email_verified !== true
  )
    throw Error("invalid");
  return {
    name: String(payload.name || "Pengguna Google").slice(0, 60),
    uid: hash("sela3d:" + payload.sub),
    expires: payload.exp * 1000,
  };
}
export default async function auth(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const site = req.headers.origin;
  if (site && ![origin, "https://sela.invalid", "null"].includes(site))
    return res.status(403).end();
  if (site) res.setHeader("Access-Control-Allow-Origin", site);
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  if (req.method === "OPTIONS") return res.status(204).end();
  const client = process.env.GOOGLE_CLIENT_ID || "";
  if (req.method === "GET") return res.json({ client });
  if (
    req.method !== "POST" ||
    !client ||
    !req.headers["content-type"]?.startsWith("application/json")
  )
    return res.status(400).end();
  const { challenge, proof, credential } = req.body || {};
  try {
    const cache = getCache({ namespace: "login-v1" });
    if (valid(proof)) {
      const id = hash(proof),
        profile = await cache.get(id);
      if (!profile || profile.expires < Date.now())
        return res.status(202).json({ waiting: true });
      await cache.delete(id);
      return res.json(profile);
    }
    if (
      site !== origin ||
      !valid(challenge) ||
      typeof credential !== "string" ||
      credential.length > 10000
    )
      return res.status(400).end();
    const profile = await verifiedProfile(credential, challenge, client);
    await cache.set(challenge, profile, { ttl: 180 });
    return res.json({ ok: true });
  } catch {
    return res.status(401).json({ ok: false });
  }
}
