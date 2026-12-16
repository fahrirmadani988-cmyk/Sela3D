import { getCache } from "@vercel/functions";
import { createHash } from "node:crypto";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";
import { palettes, shapes, encodeRecipe, decodeRecipe } from "../ui/recipe.mjs";
const origin = "https://sela3d.vercel.app";
const vec = (lo, hi) => z.array(z.number().min(lo).max(hi)).length(3);
const object = z.object({
  shape: z.enum(shapes),
  name: z.string().max(40).default("Mesh"),
  position: vec(-50, 50).default([0, 1, 0]),
  rotation: vec(-360, 360).default([0, 0, 0]),
  scale: vec(0.01, 30).default([1, 1, 1]),
  color: z
    .string()
    .regex(/^#[a-fA-F0-9]{6}$/)
    .default("#ae8972"),
});
const answer = (value) => ({
  content: [{ type: "text", text: JSON.stringify(value) }],
  structuredContent: value,
});
function createServer() {
  const server = new McpServer({ name: "sela3d", version: "3.0.0" });
  const annotations = {
    readOnlyHint: true,
    destructiveHint: false,
    openWorldHint: false,
  };
  server.registerTool(
    "create_scene",
    {
      description:
        "Buat tautan adegan Sela 3D. Sumbu Y ke atas, rotasi XYZ dalam derajat. Kubus dasar memiliki sisi 2. Tidak mengubah proyek yang sedang dibuka.",
      inputSchema: {
        name: z.string().max(48).default("Adegan baru"),
        objects: z.array(object).min(1).max(36),
      },
      annotations,
    },
    (recipe) => {
      const url = origin + "/#scene=" + encodeRecipe(recipe);
      return answer({ url, objects: recipe.objects.length });
    },
  );
  server.registerTool(
    "create_animation",
    {
      description:
        "Buat animasi Sela 3D 5 detik pada 24 fps. object adalah indeks objek mulai dari 0. Urutkan frame 0–120 secara menaik. Transformasi absolut, rotasi XYZ derajat. Komponen kosong mengikuti objek awal.",
      inputSchema: {
        name: z.string().max(48).default("Animasi"),
        objects: z.array(object).min(1).max(36),
        motion: z
          .array(
            z.object({
              object: z.number().int().min(0).max(35),
              keys: z
                .array(
                  z.object({
                    frame: z.number().int().min(0).max(120),
                    position: vec(-50, 50).optional(),
                    rotation: vec(-1440, 1440).optional(),
                    scale: vec(0.01, 30).optional(),
                  }),
                )
                .min(2)
                .max(16),
            }),
          )
          .min(1)
          .max(12),
      },
      annotations,
    },
    (recipe) =>
      answer({
        url: origin + "/#scene=" + encodeRecipe(recipe),
        tracks: recipe.motion.length,
        frames: 120,
        fps: 24,
      }),
  );
  server.registerTool(
    "inspect_scene",
    {
      description:
        "Baca resep dari tautan create_scene tanpa mengakses jaringan.",
      inputSchema: {
        url: z
          .string()
          .startsWith(origin + "/#scene=")
          .max(24500),
      },
      annotations,
    },
    ({ url }) => answer(decodeRecipe(url)),
  );
  server.registerTool(
    "get_palette",
    {
      description: "Lima warna material lembut untuk model 3D.",
      inputSchema: { name: z.enum(Object.keys(palettes)) },
      annotations,
    },
    ({ name }) => answer({ name, colors: palettes[name] }),
  );
  return server;
}
const known = new Set([
  "initialize",
  "notifications/initialized",
  "tools/list",
  "ping",
  "tools/call",
]);
const tools = new Set([
  "create_scene",
  "get_palette",
  "inspect_scene",
  "create_animation",
]);
function label(body) {
  if (!known.has(body?.method)) return "other";
  if (body.method !== "tools/call") return body.method;
  return tools.has(body.params?.name) ? body.params.name : "tools/call";
}
const memory = new Map();
function cache() {
  // Node's test server has no Vercel runtime cache.
  if (process.env.VERCEL) return getCache({ namespace: "mcp-log-v3" });
  return {
    get: (k) => memory.get(k),
    set: (k, v) => {
      if (memory.size >= 200) memory.delete(memory.keys().next().value);
      memory.set(k, v);
    },
  };
}
async function rows(key) {
  const records = await cache().get(key);
  return Array.isArray(records)
    ? records.filter((x) => x.at > Date.now() - 1800000)
    : [];
}
async function append(key, event) {
  const log = await rows(key);
  await cache().set(key, [event, ...log].slice(0, 30), { ttl: 1800 });
}
export default async function mcp(req, res) {
  const start = Date.now();
  res.setHeader("Cache-Control", "no-store");
  const site = req.headers.origin;
  if (site && ![origin, "https://sela.invalid", "null"].includes(site))
    return res.writeHead(403).end();
  if (site) res.setHeader("Access-Control-Allow-Origin", site);
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type, X-Sela-Log, MCP-Protocol-Version, Accept",
  );
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  if (req.method === "OPTIONS") return res.writeHead(204).end();
  const token = req.headers["x-sela-log"];
  const key =
    typeof token === "string" && /^[a-f0-9]{48}$/.test(token)
      ? createHash("sha256").update(token).digest("hex")
      : null;
  if (req.method === "GET" && key && req.url.split("?")[1] === "logs") {
    try {
      res.setHeader("Content-Type", "application/json");
      return res.end(JSON.stringify({ log: await rows(key) }));
    } catch {
      return res.writeHead(503).end();
    }
  }
  if (req.method !== "POST") return res.writeHead(405, { Allow: "POST" }).end();
  if (+req.headers["content-length"] > 65536) return res.writeHead(413).end();
  let body = req.body;
  if (body === undefined) {
    let buf = [],
      size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      if (size > 65536) return res.writeHead(413).end();
      buf.push(chunk);
    }
    try {
      body = JSON.parse(Buffer.concat(buf).toString("utf8"));
    } catch {
      return res.writeHead(400).end();
    }
  }
  const server = createServer();
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  let failed = false;
  // Flush a paired activity before the client sends the next request.
  let logged = false;
  async function record() {
    if (logged) return;
    logged = true;
    const event = {
      at: start,
      action: label(body),
      ms: Date.now() - start,
      status: res.statusCode,
      ok: !failed && res.statusCode < 400,
    };
    if (process.env.VERCEL) console.info("sela.mcp", JSON.stringify(event));
    if (key)
      await append(key, event).catch(() =>
        console.warn("mcp.cache unavailable"),
      );
  }
  const original = transport.send.bind(transport);
  transport.send = async (msg, ...args) => {
    if (msg.error || msg.result?.isError) failed = true;
    if ("id" in msg) await record();
    return original(msg, ...args);
  };
  if (
    body?.method === "notifications/initialized" &&
    body?.jsonrpc === "2.0" &&
    body.id === undefined
  ) {
    res.statusCode = 202;
    await record();
  }
  res.once("close", () => {
    server.close().catch(() => {});
  });
  try {
    await server.connect(transport);
    await transport.handleRequest(req, res, body);
  } catch {
    failed = true;
    if (!res.headersSent) res.writeHead(500).end();
  } finally {
    await record();
  }
}
