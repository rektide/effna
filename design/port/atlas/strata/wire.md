---
type: ArchitectureInventory
title: "Wire formats and incremental encoding"
description: "These codecs turn values or chunks into bytes, text or frames. They own exact framing, malformed-input reporting and format-specific escaping, not sockets or schema domain policy."
resource: /design/port/atlas/strata/wire.md
status: draft
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e08bcc178ffedVnH9dAJj9hwEj", title: Pinned source audit and Beads decomposition }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md", title: Upstream guide at the audited revision }
---

# Wire formats and incremental encoding

`effna-wire` · [Atlas](../README.md)

These codecs turn values or chunks into bytes, text or frames. They own exact framing, malformed-input reporting and format-specific escaping, not sockets or schema domain policy.

**Open Zena question:** Which byte and text representations preserve incremental, not just whole-buffer, decoding?

## effna-wire-armour

**Encode binary payloads in text alphabets with typed decode errors.**

4.1.4 operation boundary: [encoding/Base64](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Base64.ts), [encoding/Base64Url](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Base64Url.ts), [encoding/Hex](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Hex.ts), [encoding/EncodingError](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/EncodingError.ts).

Upstream witness: [encoding/Hex.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/encoding/Hex.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Round-trip bytes requiring non-alphanumeric Base64 characters with the URL alphabet; malformed hex must fail rather than silently drop the last nibble.

## effna-wire-records

**Incrementally frame JSON records across arbitrary chunk boundaries.**

4.1.4 operation boundary: [encoding/Ndjson](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Ndjson.ts), [encoding/JsonArray](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/JsonArray.ts).

Upstream witness: [encoding/Ndjson.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/encoding/Ndjson.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Split an NDJSON document inside both a UTF-8 character and a record delimiter; collect the original records exactly once. A malformed complete record must fail the stream. For JSON arrays a newline inside an array is not a record delimiter.

## effna-wire-documents

**Decode sectioned configuration with format-specific key paths.**

4.1.4 operation boundary: [encoding/Ini](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Ini.ts), [encoding/Toml](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Toml.ts).

Upstream witness: [encoding/Ini.test.ts — supports quoted values, comments, and escaped section dots](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/encoding/Ini.test.ts#L31).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Parse a quoted TOML key containing a dot and an escaped section dot in INI. Preserve the literal key rather than introducing a second nesting level.

## effna-wire-archives

**Read and write archived entries across stream cuts.**

4.1.4 operation boundary: [encoding/Tar](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Tar.ts), [encoding/Zip](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Zip.ts).

Upstream witness: [encoding/Tar.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/encoding/Tar.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Stream two entries including an empty file, split in their headers, and recover names and contents; truncated input must not fabricate a complete payload.

## effna-wire-protobuf

**Read tagged fields and interpret message descriptors.**

4.1.4 operation boundary: [protobuf/ProtobufReader](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/protobuf/ProtobufReader.ts), [protobuf/ProtobufWriter](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/protobuf/ProtobufWriter.ts), [protobuf/ProtobufDescriptor](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/protobuf/ProtobufDescriptor.ts), [protobuf/ProtobufDescriptorProto](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/protobuf/ProtobufDescriptorProto.ts), [protobuf/ProtobufMessage](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/protobuf/ProtobufMessage.ts).

Upstream witness: [protobuf/ProtobufReader.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/protobuf/ProtobufReader.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Decode a message with an unknown field between two known fields; preserve known values and do not shift the next field boundary. Reject an incomplete varint.

## effna-wire-binary

**Encode schema-specific binary fields with stable field identity and presence.**

4.1.4 operation boundary: [encoding/SchemaBinary](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/SchemaBinary.ts).

Upstream witness: [encoding/SchemaBinary.test.ts — distinguishes absent optionals from present zero-width values](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/encoding/SchemaBinary.test.ts#L183).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Reorder frame fields and skip an unknown field; distinguish an absent optional from a present zero-width value. A repeated unknown field ID is rejected, not silently overwritten.

## effna-wire-csv

**Stream CSV records with quoting and positioned syntax errors.**

4.1.4 operation boundary: [encoding/Csv](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Csv.ts).

Upstream witness: [encoding/Csv.test.ts — reports syntax errors with record, line and column](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/encoding/Csv.test.ts#L46).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Split a quoted field containing a newline and escaped quote across chunks. Decode one field with that literal content; malformed quoting must report record, line and column.

## effna-wire-sse

**Parse event-stream lines and preserve event IDs across messages.**

4.1.4 operation boundary: [encoding/Sse](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Sse.ts).

Upstream witness: [encoding/Sse.test.ts — retains the last event ID for later events](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/encoding/Sse.test.ts#L37).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Split CRLF between chunks and send a second event without an id. Dispatch each event once and retain the last event id for the second.

## effna-wire-json-dialects

**Apply the selected relaxed JSON grammar.**

4.1.4 operation boundary: [encoding/Json5](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Json5.ts), [encoding/Jsonc](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Jsonc.ts).

Upstream witness: [encoding/Jsonc.test.ts — accepts comments wherever JSON accepts whitespace](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/encoding/Jsonc.test.ts#L16).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Decode a JSONC comment between tokens but preserve comment markers inside a string. A JSON5-only unquoted key must be accepted by JSON5 without making it legal in JSONC.

## effna-wire-xml

**Tokenize and decode XML across stream boundaries.**

4.1.4 operation boundary: [encoding/Xml](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Xml.ts).

Upstream witness: [encoding/Xml.test.ts — decodes documents split at every index with fresh state per run](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/encoding/Xml.test.ts#L66).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Split a complete document at every possible character boundary, then reuse the decoder for another run. Reconstruct identical elements and text with fresh state on every run.

## effna-wire-yaml

**Parse YAML block and flow collections and scalar folding.**

4.1.4 operation boundary: [encoding/Yaml](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Yaml.ts).

Upstream witness: [encoding/Yaml.test.ts — preserves paragraph and indentation breaks in folded block scalars](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/encoding/Yaml.test.ts#L53).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Use nested flow collections and a folded block with a paragraph break. Preserve the break instead of normalizing all lines to spaces.
