// Runs the real signalling rules against an in-memory store. Netlify Blobs and team login are not exercised.
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createHandler } from "../netlify/functions/interview-room.mjs";
import { memoryStore } from "./memory-store.mjs";

const url = "https://preview.example/.netlify/functions/interview-room";
const member = { deploy: { context: "deploy-preview" }, user: { id: "team-member" } };
const id = "a".repeat(32), host = "b".repeat(64), guest = "c".repeat(64), packet = "A".repeat(60);
const guestHash = createHash("sha256").update(guest).digest("hex");
const setup = () => {
  const store = memoryStore(), handler = createHandler(() => store);
  const send = (body, context = member, origin = "https://preview.example") => handler(new Request(url, { method: "POST", headers: { "Content-Type": "application/json", origin }, body: JSON.stringify(body) }), context);
  return { store, send, create: () => send({ action: "create", id, token: host, guestHash, offer: packet }) };
};
test("refuses production, visitors without a team login, and other origins", async () => {
  const { send } = setup(), body = { action: "poll", id, token: host };
  assert.equal((await send(body, { ...member, deploy: { context: "production" } })).status, 403);
  assert.equal((await send(body, { deploy: { context: "deploy-preview" } })).status, 403);
  assert.equal((await send(body, member, "https://other.example")).status, 403);
});
test("passes one offer and one answer, then refuses reuse", async () => {
  const { send, create } = setup();
  assert.equal((await create()).status, 201);
  assert.equal((await create()).status, 409);
  assert.equal((await (await send({ action: "offer", id, token: guest })).json()).offer, packet);
  assert.equal((await send({ action: "answer", id, token: guest, answer: packet })).status, 200);
  assert.equal((await send({ action: "answer", id, token: guest, answer: packet })).status, 409);
  assert.equal((await (await send({ action: "poll", id, token: host })).json()).answer, packet);
});
test("keeps roles apart and rejects unknown tokens", async () => {
  const { send, create } = setup(); await create();
  assert.equal((await send({ action: "poll", id, token: guest })).status, 400);
  assert.equal((await send({ action: "offer", id, token: host })).status, 400);
  assert.equal((await send({ action: "poll", id, token: "d".repeat(64) })).status, 404);
});
test("deletes a room when it expires or the host closes it", async t => {
  const { send, create, store } = setup(); await create();
  assert.equal((await send({ action: "close", id, token: host })).status, 200);
  assert.equal(store.size(), 0);
  await create();
  t.mock.timers.enable({ apis: ["Date"], now: Date.now() + 6 * 60 * 1000 });
  assert.equal((await send({ action: "poll", id, token: host })).status, 410);
  assert.equal(store.size(), 0);
});
