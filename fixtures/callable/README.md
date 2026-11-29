---
type: TestArchive
title: Callable Effna behavior fixtures
description: Retained expectations and consumer probes from the retired function-based package.
resource: /fixtures/callable/README.md
status: historical
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-28 }
sources:
  - { resource: "opencode://ses_ddbb6d889ffeupTiGZIDa0f2E9", title: Retired the callable representation and separated its behavioral evidence from active tests }
---

# Callable behavior fixtures

These tests, upstream references and sample callers preserve the old contracts for future ports. They are outside the workspace, CI discovery and the source archive. For example, [bounded file traversal](conformance/bounded-files-reference.ts) checks that a slot is released only after cleanup; [semaphore tests](packages/effna/test/semaphore_test.zena) cover cancellation during admission. Select and port a case when its public operation exists again.

The paths below this directory mirror their old locations. To run the original suite with its corresponding implementation, use a checkout of `4dfbe7edc2666f915f01c17a0806361f2e0f8f8a` and that revision’s conformance setup. The [active probes](../../conformance/README.md) exercise the interpreted public package.
