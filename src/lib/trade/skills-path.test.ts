import { test } from "node:test";
import assert from "node:assert/strict";
import { buildLearningPath, CATALOG, digitalFluency, GOALS } from "./skills-path.ts";

const CORE = [
  "sh_computer_online_essentials",
  "sh_application_essentials",
  "sh_cyber_security_basics",
  "sh_online_safety_wellbeing",
];
const world1 = CATALOG.filter((c) => c.world === 1).map((c) => c.id);

test("catalogue ids are unique and start with sh_", () => {
  const ids = CATALOG.map((c) => c.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.every((id) => id.startsWith("sh_")));
});

test("every goal has courses in its track", () => {
  for (const g of GOALS) assert.ok(CATALOG.some((c) => c.track === g.track), g.key);
});

test("new + digital goal starts with the four core courses and shows six steps", () => {
  const steps = buildLearningPath({ goal: "digital", knowledge: "new", completed: [] });
  assert.equal(steps.length, 6);
  assert.deepEqual(steps.slice(0, 4).map((s) => s.course.id), CORE);
});

test("new + trades starts with the digital core, then the trades track", () => {
  const steps = buildLearningPath({ goal: "trades", knowledge: "new", completed: [] });
  assert.equal(steps.length, 6);
  assert.deepEqual(steps.slice(0, 4).map((s) => s.course.id), CORE);
  assert.equal(steps[4].course.track, "trades");
});

test("some + customer starts with two refreshers, then the track", () => {
  const steps = buildLearningPath({ goal: "customer", knowledge: "some", completed: [] });
  assert.equal(steps.length, 5);
  assert.equal(steps[0].course.id, "sh_cyber_security_basics");
  assert.equal(steps[1].course.id, "sh_digital_communication");
  assert.equal(steps[2].course.track, "customer");
});

test("confident skips the digital courses", () => {
  const steps = buildLearningPath({ goal: "trades", knowledge: "confident", completed: [] });
  assert.equal(steps.length, 4);
  assert.ok(steps.every((s) => s.course.track === "trades"));
});

test("completed courses are left out", () => {
  const steps = buildLearningPath({
    goal: "digital",
    knowledge: "new",
    completed: ["sh_computer_online_essentials"],
  });
  assert.equal(steps.length, 6);
  assert.notEqual(steps[0].course.id, "sh_computer_online_essentials");
});

test("an unknown goal gives an empty path", () => {
  assert.deepEqual(buildLearningPath({ goal: "nope" as never, knowledge: "new", completed: [] }), []);
});

test("digital fluency levels at the thresholds", () => {
  const level = (n: number) => digitalFluency(world1.slice(0, n)).level;
  assert.deepEqual([0, 1, 2, 3, 4, 6, 7, 8].map(level), [1, 1, 2, 2, 3, 3, 4, 4]);
});

test("digital fluency suggests the first unfinished course", () => {
  const f = digitalFluency(["sh_computer_online_essentials"]);
  assert.equal(f.count, 1);
  assert.equal(f.nextCourse?.id, "sh_application_essentials");
});