import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { generateKeyPair, SignJWT } from "jose";
import { verifiedProfile } from "../api/auth.mjs";
import mcp from "../api/mcp.mjs";
import { decodeRecipe } from "../ui/recipe.mjs";
test("Google ID verification with local test keys", async () => {
  const { privateKey, publicKey } = await generateKeyPair("RS256");
  const nonce = "c".repeat(64);
  const token = await new SignJWT({
    nonce,
    name: "Sela Test",
    email_verified: true,
  })
    .setProtectedHeader({ alg: "RS256" })
    .setIssuer("https://accounts.google.com")
    .setSubject("123")
    .setAudience("test")
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(privateKey);
  const p = await verifiedProfile(token, nonce, "test", publicKey);
  assert.equal(p.name, "Sela Test");
  assert.equal(p.uid.length, 64);
  await assert.rejects(verifiedProfile(token, nonce, "other", publicKey));
  await assert.rejects(
    verifiedProfile(token, "a".repeat(64), "test", publicKey),
  );
});
test("MCP client round trip", async (t) => {
  let url = process.env.SELA_TEST_MCP;
  if (!url) {
    const server = createServer(mcp);
    await new Promise((r) => server.listen(0, "127.0.0.1", r));
    t.after(() => server.close());
    url = "http://127.0.0.1:" + server.address().port + "/mcp";
  }
  const client = new Client({ name: "Sela Test", version: "1.0.0" });
  await client.connect(new StreamableHTTPClientTransport(new URL(url)));
  t.after(() => client.close());
  assert.equal((await client.listTools()).tools.length, 3);
  const call = (name, args) => client.callTool({ name, arguments: args });
  const paint = await call("get_palette", { name: "tanah" });
  assert.equal(paint.structuredContent.colors.length, 5);
  const result = await call("create_scene", {
    name: "Bumi",
    objects: [{ shape: "sphere", color: paint.structuredContent.colors[0] }],
  });
  const link = result.structuredContent.url;
  const summary = await call("inspect_scene", { url: link });
  assert.deepEqual(decodeRecipe(link), summary.structuredContent);
  assert.equal(summary.structuredContent.objects[0].shape, "sphere");
  assert.equal(
    (await call("create_scene", { objects: [{ shape: "unknown" }] })).isError,
    true,
  );
});
