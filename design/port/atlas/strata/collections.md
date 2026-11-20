---
type: ArchitectureInventory
title: "In-memory collections and structural editing"
description: "These modules own traversal, update, lookup and sharing laws of concrete containers. Mutable variants expose mutation; persistent variants leave earlier versions usable. Concurrent access is a separate contract."
resource: /design/port/atlas/strata/collections.md
status: draft
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e08bcc178ffedVnH9dAJj9hwEj", title: Pinned source audit and Beads decomposition }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md", title: Upstream guide at the audited revision }
---

# In-memory collections and structural editing

`effna-collections` · [Atlas](../README.md)

These modules own traversal, update, lookup and sharing laws of concrete containers. Mutable variants expose mutation; persistent variants leave earlier versions usable. Concurrent access is a separate contract.

**Open Zena question:** Which Zena iterators are reusable and which consume their source?

## effna-collections-sequence

**Traverse, partition and slice ordered finite sequences.**

4.1.4 operation boundary: [Array](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Array.ts), [Chunk](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Chunk.ts), [Tuple](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Tuple.ts).

Upstream witness: [Chunk.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Chunk.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Split and rejoin a chunk at zero, at its length and inside it. Append to a persistent chunk: its previous length and elements remain unchanged.

## effna-collections-iterate

**Traverse a lazy source without demanding its tail.**

4.1.4 operation boundary: [Iterable](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Iterable.ts), [NonEmptyIterable](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/NonEmptyIterable.ts).

Upstream witness: [Iterable.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Iterable.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Take two values from an infinite mapped iterable; count mapper calls. A nonempty iterator must expose its head without discarding the following value.

## effna-collections-products

**Read and update nested fields without mutating the original.**

4.1.4 operation boundary: [Record](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Record.ts), [Struct](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Struct.ts), [Optic](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Optic.ts).

Upstream witness: [Optic.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Optic.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Update a nested focus in a record; the old record must remain unchanged and an optional missing focus must not fabricate a value.

## effna-collections-hash

**Keep persistent hash-keyed collections across updates and hash collisions.**

4.1.4 operation boundary: [HashMap](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/HashMap.ts), [HashSet](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/HashSet.ts).

Upstream witness: [HashMap.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/HashMap.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Keep two unequal keys with the same hash, remove one, and read both from the old map and only the survivor from the new map.

## effna-collections-mutable

**Apply keyed and ordered in-place updates.**

4.1.4 operation boundary: [MutableHashMap](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/MutableHashMap.ts), [MutableHashSet](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/MutableHashSet.ts), [MutableList](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/MutableList.ts), [MutableRef](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/MutableRef.ts).

Upstream witness: [MutableHashMap.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/MutableHashMap.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Retain an alias to a mutable map; changing a colliding key is visible through the alias but not at the other key.

## effna-collections-trie

**Index strings by prefix and persistent update.**

4.1.4 operation boundary: [Trie](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Trie.ts).

Upstream witness: [Trie.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Trie.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Insert a prefix and a longer key; removing the prefix must preserve descendants and the old trie.

## effna-collections-graph

**Traverse weighted and directed graphs and compute paths.**

4.1.4 operation boundary: [Graph](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Graph.ts).

Upstream witness: [Pathfinding.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Pathfinding.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Find a cheaper indirect path than the direct edge; distinguish a disconnected vertex from a zero-length path.

## effna-collections-ring

**Assign keys to weighted nodes on a consistent hash ring.**

4.1.4 operation boundary: [HashRing](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/HashRing.ts).

Upstream witness: [HashRing.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/HashRing.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Remove one node; keys previously assigned to surviving nodes should not all be redistributed.

## effna-collections-patch

**Describe structured edits and apply them to the intended locations.**

4.1.4 operation boundary: [JsonPointer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/JsonPointer.ts), [JsonPatch](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/JsonPatch.ts), [Differ](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Differ.ts).

Upstream witness: [JsonPatch.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/JsonPatch.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Apply a pointer containing escaped slash to a nested field, not two path segments; apply the resulting patch to reproduce the target.

## effna-collections-diff

**Produce, invert and apply ordered text edits.**

4.1.4 operation boundary: [TextDiff](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TextDiff.ts).

Upstream witness: [TextDiff.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/TextDiff.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Diff a replacement spanning two lines; applying the script yields the new text and applying its inverse restores the original.

## effna-collections-graph-edit

**Persist topology and reconcile graph set operations independently of traversal.**

4.1.4 operation boundary: [Graph](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Graph.ts).

Upstream witness: [Graph.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Graph.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Snapshot a graph with parallel edges, remove a vertex in a mutation session, and round-trip the old snapshot; no dangling edges in the new graph and both parallel edges retained in the old.

## effna-collections-ordering

**Sort and combine ordered sequence data with user-supplied comparisons.**

4.1.4 operation boundary: [Array](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Array.ts), [Chunk](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Chunk.ts).

Upstream witness: [Chunk.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Chunk.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Sort values by a derived order then zip sequences of unequal lengths; pairs use sorted order and stop at the shorter input, with the original still available.
