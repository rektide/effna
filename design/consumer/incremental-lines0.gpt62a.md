---
type: Design
title: Validate NDJSON as file bytes arrive
description: Acceptance cases for incremental text decoding, line framing, and stopping reads after a bad record.
resource: /design/consumer/incremental-lines0.gpt62a.md
status: proposed
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-21 }
sources:
  - { resource: "opencode://ses_e05499a46ffeh9thlPHDvm13vP", title: Ran pinned decodeText and splitLines on one-byte chunks, including split CRLF, incomplete UTF-8 and EOF }
  - { resource: /integration/ndjson/input.zena, title: Current descriptor reader buffers a whole file }
  - { resource: /integration/ndjson/validate.zena, title: Existing typed record errors and physical line numbers }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Stream.ts", title: Pinned public text decoding and line splitting operations }
---

The file-count limit bounds open descriptors; it does not bound bytes retained
per file. Replace the whole-file read with a fixed-size pull from the already
scoped descriptor. Keep only the unfinished line and enough state to resume
decoding or framing it. Validate each complete nonblank line. For an invalid
record, publish the physical line number and stop requesting more chunks.
Bytes already in that chunk can have been read from the host; a promise to
stop pulling is testable, while a promise to read no byte past a bad line is not.

Use a scripted source for deterministic chunk boundaries and a separate real
descriptor check for release. On pinned Effect, decoding and splitting one
byte at a time preserved a multibyte `é`, treated split CRLF as one terminator,
emitted a blank line between terminators, and emitted an unterminated final
record. Empty input produced no lines and a trailing LF added no empty record.
Two cases need explicit policy: upstream also recognizes a lone CR and replaces
incomplete UTF-8 at EOF with U+FFFD. Confirm what the Zena checker promises
before claiming equivalence for these inputs. In the paired malformed-record
test, put the forbidden later pull in its own gated chunk. Retain the per-file
result order and close-on-cancellation checks when running multiple files.
