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
  const server = new McpServer({ name: "sela3d", version: "0.2.0" });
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
export default async function mcp(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.headers.origin && req.headers.origin !== origin)
    return res.writeHead(403).end();
  if (req.method !== "POST") return res.writeHead(405, { Allow: "POST" }).end();
  if (+req.headers["content-length"] > 65536) return res.writeHead(413).end();
  const server = createServer();
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  res.once("close", () => {
    server.close().catch(() => {});
  });
  await server.connect(transport);
  await transport.handleRequest(req, res, req.body);
}
