---
type: ArchitectureInventory
title: "Value protocols and algebra"
description: "These values can be compared, combined, inspected or refined without running a fiber. Their laws are used by collections and diagnostics; those consumers own storage and rendering policy."
resource: /design/port/atlas/strata/values.md
status: draft
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e08bcc178ffedVnH9dAJj9hwEj", title: Pinned source audit and Beads decomposition }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md", title: Upstream guide at the audited revision }
---

# Value protocols and algebra

`effna-values` · [Atlas](../README.md)

These values can be compared, combined, inspected or refined without running a fiber. Their laws are used by collections and diagnostics; those consumers own storage and rendering policy.

**Open Zena question:** Which protocols can Zena express statically across separately compiled packages?

## effna-values-composition

**Compose ordinary functions in data-first and piped form.**

4.1.4 operation boundary: [Function](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Function.ts), [Pipeable](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Pipeable.ts).

Upstream witness: [Function.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Function.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Pass an extra argument through a dual function; direct and curried invocations must agree without evaluating a step twice.

## effna-values-guards

**Narrow values and dispatch on the first matching case.**

4.1.4 operation boundary: [Predicate](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Predicate.ts), [Filter](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Filter.ts), [Match](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Match.ts).

Upstream witness: [Match.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Match.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Use two overlapping tagged cases with side effects; only the first handler runs. A failed Filter must carry its rejected value.

## effna-values-identity

**Give tagged data structural equality and compatible hashing.**

4.1.4 operation boundary: [Equal](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Equal.ts), [Hash](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Hash.ts), [Data](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Data.ts), [Symbol](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Symbol.ts).

Upstream witness: [Equal.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Equal.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Build two equal records separately, use one as a key and retrieve with the other; a different tag must remain distinguishable.

## effna-values-ordering

**Derive comparisons and equivalences for products.**

4.1.4 operation boundary: [Order](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Order.ts), [Ordering](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Ordering.ts), [Equivalence](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Equivalence.ts).

Upstream witness: [Order.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Order.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Compare pairs with equal first fields; the tie must use the second order, including when reversed.

## effna-values-combine

**Fold values under associative combination with the declared initial value.**

4.1.4 operation boundary: [Combiner](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Combiner.ts), [Reducer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Reducer.ts).

Upstream witness: [Reducer.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Reducer.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Fold zero, one and three strings with the concatenation reducer; splitting the input into two folds must preserve the ordered result.

## effna-values-optional

**Represent presence independently of a payload and short-circuit absence.**

4.1.4 operation boundary: [Option](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Option.ts), [UndefinedOr](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/UndefinedOr.ts).

Upstream witness: [Option.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Option.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Map a present falsy payload; its callback runs, whereas mapping None never calls it.

## effna-values-result

**Sequence successes with a separate failure branch.**

4.1.4 operation boundary: [Result](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Result.ts).

Upstream witness: [Result.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Result.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Flat-map a failure then swap success/failure; the mapper must not run and the original error must survive.

## effna-values-opaque

**Distinguish nominal domain values over one underlying representation.**

4.1.4 operation boundary: [Brand](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Brand.ts), [Newtype](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Newtype.ts).

Upstream witness: [Brand.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Brand.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** A checked constructor rejects an invalid value; a type fixture must reject substituting a distinct nominal value of the same representation.

## effna-values-inspection

**Expose printable views without revealing secret values.**

4.1.4 operation boundary: [Inspectable](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Inspectable.ts), [Formatter](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Formatter.ts), [Redactable](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Redactable.ts), [Redacted](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Redacted.ts).

Upstream witness: [Redacted.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Redacted.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Store a secret within structured output; inspection must conceal it while explicit value access still recovers it.

## effna-values-scalar

**Compute and compare numeric values with explicit partial operations.**

4.1.4 operation boundary: [Number](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Number.ts), [BigInt](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/BigInt.ts).

Upstream witness: [BigInt.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/BigInt.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Divide an integer by zero via the safe operation and check absence; do not accept an infinity as a valid quotient.

## effna-values-truth

**Combine and fold truth values.**

4.1.4 operation boundary: [Boolean](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Boolean.ts).

Upstream witness: [Boolean.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Boolean.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Fold empty inputs with every and some; require true and false respectively. Distinguish implication from conjunction on two false inputs.

## effna-values-text

**Slice, normalize and match text including literal regexp characters.**

4.1.4 operation boundary: [String](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/String.ts), [RegExp](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/RegExp.ts).

Upstream witness: [String.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/String.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Escape an input containing a dot and use it in a pattern; only a literal dot matches. Split a CRLF text with linesIterator without returning the CR as content.

## effna-values-precision

**Calculate exact decimals and ratios without floating point drift.**

4.1.4 operation boundary: [BigDecimal](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/BigDecimal.ts), [Rational](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Rational.ts).

Upstream witness: [BigDecimal.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/BigDecimal.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Add exact decimal 0.1 and 0.2 and compare to parsed 0.3; compare two rational values with different common factors as equal.

## effna-values-byte-size

**Compare byte buffers and represent exact byte counts.**

4.1.4 operation boundary: [ByteSize](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ByteSize.ts), [Bytes](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Bytes.ts).

Upstream witness: [ByteSize.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/ByteSize.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Distinguish one KiB from one kB; parse a fractional-byte count and require rejection rather than rounding. Concatenating buffers preserves length and byte order.

## effna-values-versions

**Order semantic versions and match ranges.**

4.1.4 operation boundary: [SemVer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SemVer.ts), [SemVerRange](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SemVerRange.ts).

Upstream witness: [SemVerRange.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/SemVerRange.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Check a prerelease versus its final release and a major-version upper bound; lexical string order must not decide membership.
