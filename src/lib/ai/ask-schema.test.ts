import { test } from "node:test";
import assert from "node:assert/strict";
import { askSchema } from "./ask-schema.ts";

const ok = { query: "What is the EPA?", agent: "guidance", history: [] };

test("a normal request is accepted", () => {
  assert.equal(askSchema.safeParse(ok).success, true);
});

test("an unknown agent is rejected", () => {
  assert.equal(askSchema.safeParse({ ...ok, agent: "hacker" }).success, false);
});

test("an empty or whitespace-only question is rejected", () => {
  assert.equal(askSchema.safeParse({ ...ok, query: "" }).success, false);
  assert.equal(askSchema.safeParse({ ...ok, query: "   " }).success, false);
});

test("an enormous question is rejected", () => {
  assert.equal(askSchema.safeParse({ ...ok, query: "x".repeat(10001) }).success, false);
});

test("history must be an array of role and content", () => {
  assert.equal(askSchema.safeParse({ ...ok, history: "nope" }).success, false);
  assert.equal(askSchema.safeParse({ ...ok, history: [{ role: "user" }] }).success, false);
  assert.equal(
    askSchema.safeParse({ ...ok, history: [{ role: "user", content: "hi" }] }).success,
    true,
  );
});

test("too much history is rejected", () => {
  const history = Array.from({ length: 51 }, () => ({ role: "user", content: "hi" }));
  assert.equal(askSchema.safeParse({ ...ok, history }).success, false);
});

test("a missing field is rejected", () => {
  assert.equal(askSchema.safeParse({ agent: "guidance", history: [] }).success, false);
});