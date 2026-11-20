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

**Incrementally frame records across arbitrary chunk boundaries.**

4.1.4 operation boundary: [encoding/Ndjson](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Ndjson.ts), [encoding/JsonArray](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/JsonArray.ts), [encoding/Csv](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Csv.ts), [encoding/Sse](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Sse.ts), [encoding/SchemaBinary](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/SchemaBinary.ts).

Upstream witness: [encoding/Ndjson.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/encoding/Ndjson.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Split an NDJSON document inside both a UTF-8 character and a record delimiter; collect the original records exactly once. A malformed complete record must fail the stream.

## effna-wire-documents

**Parse and print structured text with the selected format's grammar.**

4.1.4 operation boundary: [encoding/Ini](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Ini.ts), [encoding/Json5](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Json5.ts), [encoding/Jsonc](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Jsonc.ts), [encoding/Toml](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Toml.ts), [encoding/Xml](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Xml.ts), [encoding/Yaml](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Yaml.ts).

Upstream witness: [encoding/Toml.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/encoding/Toml.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Decode comments in JSONC and a TOML table with quoted dotted keys. Preserve the literal key on round trip; do not implement both by a plain JSON parser.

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
