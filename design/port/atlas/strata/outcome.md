---
type: ArchitectureInventory
title: "Failure reasons and completed outcomes"
description: "Cause holds flat Fail, Die and Interrupt reasons with annotations. Exit holds either a value or the complete Cause. Neither observation nor pretty-printing should implicitly throw a typed error."
resource: /design/port/atlas/strata/outcome.md
status: draft
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e08bcc178ffedVnH9dAJj9hwEj", title: Pinned source audit and Beads decomposition }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md", title: Upstream guide at the audited revision }
---

# Failure reasons and completed outcomes

`effna-outcome` · [Atlas](../README.md)

Cause holds flat Fail, Die and Interrupt reasons with annotations. Exit holds either a value or the complete Cause. Neither observation nor pretty-printing should implicitly throw a typed error.

**Open Zena question:** Where do native cancellation and native throws become Effect reasons, and can observers still distinguish their identity?

## effna-outcome-reasons

**Construct, combine and inspect failure reasons.**

4.1.4 operation boundary: [Cause](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Cause.ts), [internal/core](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/core.ts).

Upstream witness: [Cause.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Cause.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Combine a fail and a die and inspect reasons in order; neither may turn into the other or disappear in serialization.

## effna-outcome-annotate

**Transform and render annotated reasons.**

4.1.4 operation boundary: [Cause](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Cause.ts).

Upstream witness: [CauseMapAnnotations.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/CauseMapAnnotations.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Attach different contexts to two reasons and transform annotations; inspecting each reason must recover its own metadata.

## effna-outcome-exit

**Capture and replay a completed outcome as data.**

4.1.4 operation boundary: [Exit](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Exit.ts), [internal/core](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/core.ts).

Upstream witness: [Exit.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Exit.test.ts).

Effna: Partial/adapted. Scoped worker exits retain result/error identity and distinguish cancellation. Not a failed Exit containing arbitrary flat reasons. Evidence: [test/exit_test.zena](https://github.com/rektide/effna/blob/9db1d51a7e7be75519a1dbfa5af8950fd2392584/test/exit_test.zena).

**Acceptance:** Wrap a mixed cause in a failed exit, observe it without throwing, then replay it; keep both reasons. A successful value resembling an error stays a success.
