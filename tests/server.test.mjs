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
  assert.equal((await client.listTools()).tools.length, 4);
  const call = (name, args) => client.callTool({ name, arguments: args });
  const motion = [
    {
      object: 0,
      keys: [
        { frame: 0, position: [0, 1, 0] },
        { frame: 120, rotation: [0, 360, 0] },
      ],
    },
  ];
  const animated = await call("create_animation", {
    objects: [{ shape: "cube" }],
    motion,
  });
  assert.deepEqual(decodeRecipe(animated.structuredContent.url).motion, motion);
  assert.ok(
    (
      await call("create_animation", {
        objects: [{ shape: "cube" }],
        motion: [{ ...motion[0], object: 2 }],
      })
    ).isError,
  );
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
test("Private log scopes and redaction", async (t) => {
  const server = createServer(mcp);
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  t.after(() => server.close());
  const url = "http://127.0.0.1:" + server.address().port + "/mcp";
  const scope = "a".repeat(48);
  const headers = {
    "X-Sela-Log": scope,
    Accept: "application/json, text/event-stream",
    "Content-Type": "application/json",
  };
  const response = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 12,
      method: "tools/call",
      params: {
        name: "create_scene",
        arguments: { name: "PRIVATE-TEST", objects: [{ shape: "cube" }] },
      },
    }),
  });
  assert.equal(response.status, 200);
  await response.text();
  const logs = async (key) =>
    (
      await (
        await fetch(url + "?logs", { headers: { "X-Sela-Log": key } })
      ).json()
    ).log;
  assert.deepEqual(await logs("b".repeat(48)), []);
  const mine = await logs(scope);
  assert.equal(mine[0].action, "create_scene");
  assert.equal(mine[0].ok, true);
  assert.doesNotMatch(JSON.stringify(mine), /PRIVATE-TEST|cube|aaaa/);
  assert.equal((await fetch(url + "?logs")).status, 405);
  assert.equal(
    (
      await fetch(url + "?logs", {
        headers: { ...headers, origin: "https://invalid.example" },
      })
    ).status,
    403,
  );
});
