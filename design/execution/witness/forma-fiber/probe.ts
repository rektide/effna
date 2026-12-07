import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { Effect } from "effect";
import effectPackage from "effect/package.json";
import { defaultBuiltins } from "./packages/ts/src/Builtins.ts";
import { evaluate, isKList, isKMap, makePreludeLayer, printKValue } from "./packages/ts/src/Evaluator.ts";
import type { KValue } from "./packages/ts/src/Evaluator.ts";
import { inferSourceStr } from "./packages/ts/src/Type.ts";

assert.equal(effectPackage.version, process.argv[2], "Forma host Effect version");
console.log(`Forma host Effect ${effectPackage.version}`);

async function readSource(name: string) {
  return readFile(new URL(name, import.meta.url), "utf8");
}

function runGuest(source: string) {
  const evaluation = evaluate(source, { builtins: defaultBuiltins, stepLimit: 10_000 });
  return Effect.runPromise(Effect.provide(evaluation, makePreludeLayer(defaultBuiltins)));
}

const fiber = await readSource("fiber.lisp");
const fiberType = await Effect.runPromise(inferSourceStr(fiber));
assert.equal(fiberType, "List<Result<Int, String>>");
const { value: fiberValue } = await runGuest(fiber);
assert.deepEqual(fiberValue, [
  new Map<string, KValue>([[":_tag", "Ok"], [":value", 21]]),
  new Map<string, KValue>([[":_tag", "Err"], [":value", "nope"]]),
]);
console.log(`fiber: ${fiberType} = ${printKValue(fiberValue)}`);

const race = await readSource("read-race.lisp");
await Effect.runPromise(inferSourceStr(race));
const { value: replays } = await runGuest(race);
assert(isKMap(replays));

function checkReplay(
  name: string,
  expected: ReadonlyArray<readonly [phase: string, trace: readonly string[]]>,
  expectedExit: { ":_tag": string; ":value"?: string },
) {
  let replay = replays.get(`:${name}`);
  let terminal: KValue | undefined;
  const observed: string[] = [];

  for (const [index, [phase, trace]] of expected.entries()) {
    const label = `${name}[${index}]`;
    assert(replay !== undefined && isKMap(replay), `${label}: replay record`);
    assert.equal(replay.get(":_tag"), "Next", `${label}: missing step`);
    const step = replay.get(":step");
    assert(step !== undefined && isKMap(step), `${label}: step record`);
    const state = step.get(":state");
    assert(state !== undefined && isKMap(state), `${label}: state record`);
    assert.equal(state.get(":_tag"), phase, `${label}: phase`);
    const emitted = step.get(":trace");
    assert(emitted !== undefined && isKList(emitted), `${label}: trace list`);
    assert.deepEqual(emitted, trace, `${label}: trace`);
    observed.push(...emitted.map(String));
    assert.equal(state.has(":exit"), phase === "Done", `${label}: exit visibility`);
    if (phase === "Done") {
      terminal = state.get(":exit");
      assert(terminal !== undefined && isKMap(terminal), `${label}: terminal exit record`);
      assert.deepEqual(Object.fromEntries(terminal), expectedExit, `${label}: terminal exit`);
    }
    replay = replay.get(":rest");
  }

  assert(replay !== undefined && isKMap(replay), `${name}: end record`);
  assert.equal(replay.get(":_tag"), "End", `${name}: extra steps`);
  assert(terminal !== undefined, `${name}: terminal exit missing`);
  console.log(`${name}: ${observed.join(" -> ")} ${printKValue(terminal)}`);
}

checkReplay("stopped", [
  ["Offered", ["offer:accepted"]],
  ["Offered", ["offer:rejected"]],
  ["Stopped", ["stop"]],
  ["Stopped", ["offer:rejected"]],
  ["Stopped", ["close:rejected"]],
  ["Releasing", ["native:settled", "release:start"]],
  ["Done", ["release:close", "exit:published"]],
  ["Done", ["close:rejected"]],
], { ":_tag": "Interrupted" });

checkReplay("happy", [
  ["Offered", ["offer:accepted"]],
  ["Offered", ["offer:rejected"]],
  ["Releasing", ["native:settled", "release:start"]],
  ["Done", ["release:close", "exit:published"]],
], { ":_tag": "Success", ":value": "chunk" });
