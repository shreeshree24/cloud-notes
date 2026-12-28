import test from "node:test";
import assert from "node:assert";
import { handler } from "./lambda.mjs";

let notes = [];
const db = { load: async () => notes, save: async (n) => (notes = n) };
const quiet = () => {};

test("adds a note", async () => {
  const r = await handler({ httpMethod: "POST", body: '{"text":"hi"}' }, db, quiet);
  assert.strictEqual(r.statusCode, 201);
  assert.strictEqual(notes.length, 1);
});
test("rejects an empty note", async () => {
  const r = await handler({ httpMethod: "POST", body: "{}" }, db, quiet);
  assert.strictEqual(r.statusCode, 400);
});
test("blocks without permission", async () => {
  const r = await handler({ httpMethod: "GET" }, db, quiet, { allow: [] });
  assert.strictEqual(r.statusCode, 403);
});
