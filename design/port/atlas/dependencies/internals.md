---
type: ArchitectureInventory
title: "Upstream implementation notes by ticket"
description: "Pinned paths and port boundaries, as published to Beads."
resource: /design/port/atlas/dependencies/internals.md
status: draft
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e08bcc178ffedVnH9dAJj9hwEj", title: Pinned source audit and Beads decomposition }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md", title: Upstream guide at the audited revision }
---


# Implementation notes by ticket

These are the notes on the live Beads children. Follow the contract link for the original acceptance case and existing Effna evidence. [Review method](README.md) · [Prerequisite graph](waves.md)

## Value protocols and algebra

### effna-values-composition

[Compose ordinary functions in data-first and piped form](../strata/values.md#effna-values-composition)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

dual chooses direct execution from argument count or a supplied predicate; its curried form closes over arguments and invokes body once with self prepended. pipe delegates to pipeArguments, which applies each step once in order. Preserve dispatch, argument order and single invocation.

Evidence: [packages/effect/src/Function.ts#L114-L160](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Function.ts#L114-L160), [packages/effect/src/Function.ts#L1082-L1083](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Function.ts#L1082-L1083), [packages/effect/src/Pipeable.ts#L567-L596](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Pipeable.ts#L567-L596)

**Port boundary.** Acceptance is ambiguous about an extra argument beyond declared arity: specialized arity-2 and arity-3 direct paths discard extras, unlike the predicate and default paths. A declared third parameter on dual(3) is passed in either form; arbitrary extra forwarding is not an upstream guarantee. Native closures and function calls suffice.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-values-guards

[Narrow values and dispatch on the first matching case](../strata/values.md#effna-values-guards)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Match.value starts unmatched as Result.fail(input); tag builds a discriminator guard and adds a When case. ValueMatcher.add evaluates the first matching handler, stores Result.succeed, and returns unchanged on subsequent additions. Filter.tagged returns success(input) or failure(input), retaining the rejected value. Preserve the matched state independently of handler return truthiness.

Evidence: [packages/effect/src/internal/matcher.ts#L84-L105](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/matcher.ts#L84-L105), [packages/effect/src/internal/matcher.ts#L233-L236](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/matcher.ts#L233-L236), [packages/effect/src/internal/matcher.ts#L390-L407](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/matcher.ts#L390-L407), [packages/effect/src/internal/matcher.ts#L486-L508](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/matcher.ts#L486-L508), [packages/effect/src/Filter.ts#L501-L516](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Filter.ts#L501-L516)

**Port boundary.** A minimal tagged sum and discriminator suffice for this behavior; the entire pattern language and effectful filters are not required. Static narrowing may reject a literally duplicated exhaustive tag case even though runtime matching short-circuits.

**Direct prerequisites (dependent → prerequisite):**

- `effna-values-result`: The concrete tagged Filter exposes its accepted or rejected input as Result success/failure; Match.value likewise stores unmatched versus matched state in Result, preventing a second handler from running.

### effna-values-identity

[Give tagged data structural equality and compatible hashing](../strata/values.md#effna-values-identity)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Data.TaggedClass adds _tag to assigned fields. Equal.equals compares identity first, then object hashes, then structural fields or custom equality; Hash hashes structural keys and their values. HashMap set hashes the key and get hashes the lookup key before traversing its root. Preserve compatible equality and hashing, including the tag, and use equality to resolve collisions.

Evidence: [packages/effect/src/Data.ts#L50-L59](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Data.ts#L50-L59), [packages/effect/src/Data.ts#L94-L101](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Data.ts#L94-L101), [packages/effect/src/Equal.ts#L177-L205](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Equal.ts#L177-L205), [packages/effect/src/Equal.ts#L239-L254](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Equal.ts#L239-L254), [packages/effect/src/Equal.ts#L280-L291](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Equal.ts#L280-L291), [packages/effect/src/Hash.ts#L150-L160](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Hash.ts#L150-L160), [packages/effect/src/Hash.ts#L429-L435](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Hash.ts#L429-L435), [packages/effect/src/internal/hashMap.ts#L943-L949](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/hashMap.ts#L943-L949), [packages/effect/src/internal/hashMap.ts#L1029-L1034](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/hashMap.ts#L1029-L1034)

**Port boundary.** effna-collections-hash is the upstream integration for key storage, but a smaller equality-aware key store suffices for this acceptance; a native reference-identity map alone does not. Hash collisions do not prove equality. Cached hashes also assume values are not mutated after hashing.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-values-ordering

[Derive comparisons and equivalences for products](../strata/values.md#effna-values-ordering)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Order.Tuple loops through field orders and returns the first nonzero comparison, or zero after all ties. Order.flip exchanges both operands, so reversal includes the second-field tie breaker. Preserve lexicographic order and distinguish reversing the product from reversing just one component.

Evidence: [packages/effect/src/Order.ts#L116-L120](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Order.ts#L116-L120), [packages/effect/src/Order.ts#L279-L281](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Order.ts#L279-L281), [packages/effect/src/Order.ts#L531-L544](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Order.ts#L531-L544)

**Port boundary.** Native comparison functions and a tuple loop suffice; a general equality/hash protocol or reducer API is not required.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-values-combine

[Fold values under associative combination with the declared initial value](../strata/values.md#effna-values-combine)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

String.ReducerConcat supplies concatenation and empty string to Reducer.make. Its default combineAll initializes the accumulator once and applies combine left-to-right. Associativity and the identity allow concatenating separately folded adjacent segments without reordering.

Evidence: [packages/effect/src/String.ts#L1599-L1603](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/String.ts#L1599-L1603), [packages/effect/src/Reducer.ts#L120-L137](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Reducer.ts#L120-L137)

**Port boundary.** Native strings, iteration and an associative operation with an identity suffice; Reducer.make does not enforce the algebraic laws and allows an overriding combineAll, so laws remain caller obligations.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-values-optional

[Represent presence independently of a payload and short-circuit absence](../strata/values.md#effna-values-optional)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Option.some stores its payload in a Some node; isNone checks the tag. Option.map returns None without calling f, otherwise wraps f(self.value), even when that value is false or zero. Preserve the discriminator instead of using payload truthiness.

Evidence: [packages/effect/src/internal/option.ts#L85-L100](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/option.ts#L85-L100), [packages/effect/src/Option.ts#L1124-L1130](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Option.ts#L1124-L1130)

**Port boundary.** A native tagged union and function application suffice; pipeable syntax is optional. UndefinedOr cannot distinguish presence of undefined from absence without an additional discriminator.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-values-result

[Sequence successes with a separate failure branch](../strata/values.md#effna-values-result)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Result.flatMap tests isFailure and constructs fail(self.failure), only invoking the mapper on success. Result.flip turns that failure into succeed(self.failure), retaining the error payload. Preserve the branch and do not evaluate the mapper eagerly.

Evidence: [packages/effect/src/Result.ts#L1314-L1321](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Result.ts#L1314-L1321), [packages/effect/src/Result.ts#L1490-L1497](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Result.ts#L1490-L1497)

**Port boundary.** The public operation is named flip upstream, not swap. A tagged success/failure union and branching suffice; fibers and exception machinery are unnecessary.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-values-opaque

[Distinguish nominal domain values over one underlying representation](../strata/values.md#effna-values-opaque)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Brand.make builds a schema filter and delegates to check; check runs the checks, maps issues to BrandError, and the direct constructor throws on failure while result/option provide nonthrowing alternatives. Brand.nominal merely casts and always accepts. Preserve checked construction and compile-time separation of brand identities, not runtime tagging of the representation.

Evidence: [packages/effect/src/Brand.ts#L235-L240](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Brand.ts#L235-L240), [packages/effect/src/Brand.ts#L243-L261](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Brand.ts#L243-L261), [packages/effect/src/Brand.ts#L283-L297](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Brand.ts#L283-L297)

**Port boundary.** Upstream reuses schema check machinery (effna-schema-refine) and Result/Option, but a native nominal wrapper and a predicate-checked constructor suffice for this acceptance; nominal alone does not validate. Static separation depends on Zena's type system and needs a compile-fail fixture.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-values-inspection

[Expose printable views without revealing secret values](../strata/values.md#effna-values-inspection)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Redacted.make creates a wrapper and stores the secret in a private WeakMap rather than as an ordinary property. Its toJSON delegates to toString, which emits a redaction marker; explicit Redacted.value reads the registry and throws when absent. Preserve the distinction between default serialization and deliberate reveal.

Evidence: [packages/effect/src/Redacted.ts#L192-L214](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Redacted.ts#L192-L214), [packages/effect/src/Redacted.ts#L247-L251](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Redacted.ts#L247-L251), [packages/effect/src/internal/redacted.ts#L1-L15](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/redacted.ts#L1-L15)

**Port boundary.** A secret wrapper plus inspection/serialization hooks and explicit access suffice; this is not encryption or a guarantee against a caller deliberately revealing or logging the unwrapped value. Labels appear in output and must not contain secrets.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-values-scalar

[Compute and compare numeric values with explicit partial operations](../strata/values.md#effna-values-scalar)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Both BigInt.divide and Number.divide test the divisor for zero before division, returning Option.none for zero and Some of the quotient otherwise. Preserve the zero check before native division; BigInt's unsafe division throws while Number's can produce infinity.

Evidence: [packages/effect/src/BigInt.ts#L186-L192](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/BigInt.ts#L186-L192), [packages/effect/src/Number.ts#L170-L175](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Number.ts#L170-L175)

**Port boundary.** Only a zero divisor is excluded: Number.divide does not reject all possible infinite quotients from other non-finite or overflowing inputs. Native integer arithmetic and the Option branch suffice.

**Direct prerequisites (dependent → prerequisite):**

- `effna-values-optional`: The safe division API represents a zero-divisor result as None and a quotient as Some, so acceptance must inspect an explicit absence branch.

### effna-values-truth

[Combine and fold truth values](../strata/values.md#effna-values-truth)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Boolean.every returns false on the first false and true on exhaustion; some returns true on the first true and false on exhaustion. implies computes self ? that : true, so false implies false is true. Preserve exhaustion identities and short-circuiting.

Evidence: [packages/effect/src/Boolean.ts#L365-L368](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Boolean.ts#L365-L368), [packages/effect/src/Boolean.ts#L393-L400](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Boolean.ts#L393-L400), [packages/effect/src/Boolean.ts#L425-L432](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Boolean.ts#L425-L432)

**Port boundary.** Native booleans and iterable loops suffice; these functions do not require the general reducer abstraction.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-values-text

[Slice, normalize and match text including literal regexp characters](../strata/values.md#effna-values-text)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

RegExp.escape prefixes regex metacharacters, including dot, with a backslash. linesIterator constructs a stripped LinesIterator: next scans to CR or LF, consumes CRLF together, and slices before the break. Preserve literal escaping and the separate scan/end positions.

Evidence: [packages/effect/src/RegExp.ts#L82-L82](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/RegExp.ts#L82-L82), [packages/effect/src/String.ts#L1065-L1069](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/String.ts#L1065-L1069), [packages/effect/src/String.ts#L1280-L1315](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/String.ts#L1280-L1315), [packages/effect/src/String.ts#L1331-L1342](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/String.ts#L1331-L1342)

**Port boundary.** Native text, regex replacement and iterator primitives suffice. The upstream escape routine is a specific metacharacter replacement, not a claim of full modern RegExp.escape behavior in every embedding context.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-values-precision

[Calculate exact decimals and ratios without floating point drift](../strata/values.md#effna-values-precision)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

BigDecimal.fromString parses digit text into a bigint coefficient and decimal scale; sum aligns scales using powers of ten and adds coefficients; equals delegates to exact comparison. Rational.make reduces sign and gcd, and comparison cross-multiplies positive denominators. Preserve integer arithmetic and scale rather than converting to floating point.

Evidence: [packages/effect/src/BigDecimal.ts#L149-L156](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/BigDecimal.ts#L149-L156), [packages/effect/src/BigDecimal.ts#L324-L345](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/BigDecimal.ts#L324-L345), [packages/effect/src/BigDecimal.ts#L692-L710](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/BigDecimal.ts#L692-L710), [packages/effect/src/BigDecimal.ts#L1215-L1218](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/BigDecimal.ts#L1215-L1218), [packages/effect/src/BigDecimal.ts#L1377-L1405](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/BigDecimal.ts#L1377-L1405), [packages/effect/src/Rational.ts#L100-L108](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Rational.ts#L100-L108), [packages/effect/src/Rational.ts#L175-L176](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Rational.ts#L175-L176), [packages/effect/src/Rational.ts#L765-L770](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Rational.ts#L765-L770), [packages/effect/src/Rational.ts#L813-L816](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Rational.ts#L813-L816)

**Port boundary.** Native arbitrary-precision integers, powers of ten and gcd suffice; safe parsers and constructors use effna-values-optional, but exact construction/comparison need not depend on the whole Option API. This case does not establish exactness for arbitrary decimal division.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-values-byte-size

[Compare byte buffers and represent exact byte counts](../strata/values.md#effna-values-byte-size)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

ByteSize's kB and KiB units use 1000 and 1024 factors. fromStringUnsafe parses quantity and unit, scaleDecimal performs integer multiplication and requires zero remainder before division, rejecting fractional bytes; fromString lifts thrown errors to None. Bytes.concat sums lengths, allocates once, and copies chunks in order at accumulating offsets. Preserve exact conversion and fresh ordered output.

Evidence: [packages/effect/src/ByteSize.ts#L22-L23](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ByteSize.ts#L22-L23), [packages/effect/src/ByteSize.ts#L154-L170](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ByteSize.ts#L154-L170), [packages/effect/src/ByteSize.ts#L208-L218](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ByteSize.ts#L208-L218), [packages/effect/src/ByteSize.ts#L252-L276](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ByteSize.ts#L252-L276), [packages/effect/src/Bytes.ts#L38-L50](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Bytes.ts#L38-L50)

**Port boundary.** Exact integer arithmetic, byte arrays and a failure signal suffice; the safe upstream parser uses effna-values-optional but the acceptance does not mandate that particular error representation. Fractional quantities yielding whole bytes are valid; fractional byte counts are not.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-values-versions

[Order semantic versions and match ranges](../strata/values.md#effna-values-versions)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

SemVer.compareCore compares numeric major, minor and patch then prerelease identifiers; absence of prerelease sorts after a prerelease. SemVerRange.matches uses a compiled matcher: expanded bounds compare through compareCore, all bounds in a set must pass, and prereleases have an additional admission rule. Preserve numeric precedence, upper-bound comparison and prerelease admission separately.

Evidence: [packages/effect/src/SemVer.ts#L152-L179](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SemVer.ts#L152-L179), [packages/effect/src/SemVerRange.ts#L542-L573](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SemVerRange.ts#L542-L573), [packages/effect/src/SemVerRange.ts#L625-L630](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SemVerRange.ts#L625-L630)

**Port boundary.** Component parsing and comparison plus a bound predicate suffice for this case; upstream parse returns effna-values-result, but constructing versions and ranges directly avoids requiring the complete Result API. Default range matching excludes most prereleases even when numeric bounds pass.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.


## In-memory collections and structural editing

### effna-collections-sequence

[Traverse, partition and slice ordered finite sequences](../strata/collections.md#effna-collections-sequence)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Chunk.splitAt returns take and drop; each normalizes the count, returns empty/original at endpoints, and creates slices or subtrees inside. append delegates to appendAll, which shares unchanged branches and constructs/rebalances concat nodes instead of updating the original. Preserve element order and persistent old views.

Evidence: [packages/effect/src/Chunk.ts#L720-L723](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Chunk.ts#L720-L723), [packages/effect/src/Chunk.ts#L767-L784](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Chunk.ts#L767-L784), [packages/effect/src/Chunk.ts#L826-L843](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Chunk.ts#L826-L843), [packages/effect/src/Chunk.ts#L983-L1022](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Chunk.ts#L983-L1022), [packages/effect/src/Chunk.ts#L1992-L1995](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Chunk.ts#L1992-L1995)

**Port boundary.** A copied native array can satisfy this acceptance without implementing a balanced rope. Unsafe array-backed constructors can expose mutations through external aliases; the persistent guarantee assumes their backing is not changed.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-collections-iterate

[Traverse a lazy source without demanding its tail](../strata/collections.md#effna-collections-iterate)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Iterable.map creates an iterator whose next pulls one source item and invokes f only for that item. take tracks its own count and stops pulling after two; NonEmptyIterable.unprepend pulls once and returns that same advanced iterator for the tail. Preserve demand boundaries and iterator identity.

Evidence: [packages/effect/src/Iterable.ts#L585-L605](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Iterable.ts#L585-L605), [packages/effect/src/Iterable.ts#L1495-L1514](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Iterable.ts#L1495-L1514), [packages/effect/src/NonEmptyIterable.ts#L86-L95](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/NonEmptyIterable.ts#L86-L95)

**Port boundary.** Native iterator/closure primitives suffice; the branded nonempty assertion is not runtime proof and unprepend throws if empty. Upstream take does not forward iterator return/cleanup; do not infer a resource-finalization guarantee.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-collections-products

[Read and update nested fields without mutating the original](../strata/collections.md#effna-collections-products)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Optic key paths read by walking fields and update by shallow-copying each ancestor then assigning the replacement. OptionalImpl.modify reads through getResult and only replaces on success, otherwise returns the original. at checks own-property existence on both read and replace, preventing creation of a missing key.

Evidence: [packages/effect/src/Optic.ts#L348-L374](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Optic.ts#L348-L374), [packages/effect/src/Optic.ts#L980-L1005](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Optic.ts#L980-L1005), [packages/effect/src/Optic.ts#L1052-L1073](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Optic.ts#L1052-L1073), [packages/effect/src/Optic.ts#L1202-L1211](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Optic.ts#L1202-L1211)

**Port boundary.** A copy-on-write nested setter and a missing-focus branch suffice, rather than the entire optic or schema API. optionalKey has different semantics from at and can add a property; acceptance must choose a genuinely missing-failing focus.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-collections-hash

[Keep persistent hash-keyed collections across updates and hash collisions](../strata/collections.md#effna-collections-hash)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

HashMap remove hashes the key and descends a persistent tree. CollisionNode locates the exact key with Equal.equals even when hashes coincide; it returns a new leaf for the survivor or copies the entries on removal unless an authorized edit token permits mutation. removeHash returns a new immutable map/root, retaining the old one.

Evidence: [packages/effect/src/internal/hashMap.ts#L230-L235](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/hashMap.ts#L230-L235), [packages/effect/src/internal/hashMap.ts#L308-L335](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/hashMap.ts#L308-L335), [packages/effect/src/internal/hashMap.ts#L402-L438](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/hashMap.ts#L402-L438), [packages/effect/src/internal/hashMap.ts#L1124-L1154](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/hashMap.ts#L1124-L1154)

**Port boundary.** Compatible hash and equality are necessary for key behavior (the relevant subset of effna-values-identity), but the latter's tagged data and all its protocols are not necessary; copy-on-write collision buckets suffice without a HAMT.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-collections-mutable

[Apply keyed and ordered in-place updates](../strata/collections.md#effna-collections-mutable)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

MutableHashMap keeps a native backing map and hash-to-key buckets. set changes the same object; object keys use a hash bucket and getRefKey compares equality to choose the existing reference or append a distinct colliding key. get first checks direct identity, otherwise hashes and searches its bucket. An alias observes mutation without overwriting the other unequal key.

Evidence: [packages/effect/src/MutableHashMap.ts#L148-L152](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/MutableHashMap.ts#L148-L152), [packages/effect/src/MutableHashMap.ts#L267-L285](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/MutableHashMap.ts#L267-L285), [packages/effect/src/MutableHashMap.ts#L444-L478](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/MutableHashMap.ts#L444-L478)

**Port boundary.** Native mutable map plus equality-aware collision buckets suffice. This implementation is independent of effna-collections-hash's persistent tree; effna-values-identity supplies a reusable hash/equality protocol but only its smaller key-comparison mechanism is needed.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-collections-trie

[Index strings by prefix and persistent update](../strata/collections.md#effna-collections-trie)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Trie.insert descends a ternary character tree. remove locates the key and replaces the terminal node with one omitting value but retaining left, mid and right children; it then path-copies ancestors and prunes only childless valueless nodes. Therefore a longer descendant and the old trie survive prefix removal.

Evidence: [packages/effect/src/internal/trie.ts#L173-L207](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/trie.ts#L173-L207), [packages/effect/src/internal/trie.ts#L465-L519](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/trie.ts#L465-L519), [packages/effect/src/internal/trie.ts#L523-L570](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/trie.ts#L523-L570)

**Port boundary.** A persistent radix tree or copied native string map can satisfy this case; generic hash collections are not a prerequisite. Empty string has a separate root value.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-collections-graph

[Traverse weighted and directed graphs and compute paths](../strata/collections.md#effna-collections-graph)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Graph.dijkstra validates endpoints and nonnegative costs, uses CSR outgoing edges and a minimum heap, and relaxes a neighbor when a cheaper distance is found. It retains predecessors to reconstruct the path; identical existing endpoints return Some distance zero and no edges, while an unreachable target returns None. Preserve nonnegative-weight precondition and absence distinct from zero.

Evidence: [packages/effect/src/Graph.ts#L6412-L6458](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Graph.ts#L6412-L6458), [packages/effect/src/Graph.ts#L6460-L6505](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Graph.ts#L6460-L6505), [packages/effect/src/Graph.ts#L6507-L6525](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Graph.ts#L6507-L6525)

**Port boundary.** Graph topology and weighted adjacency are needed, but the full snapshot/mutation lifecycle of effna-collections-graph-edit is not. A simple priority queue or linear minimum selection suffices; missing vertices throw rather than returning disconnected.

**Direct prerequisites (dependent → prerequisite):**

- `effna-values-optional`: The public shortest-path result distinguishes an unreachable existing target as None from a successful zero-distance path as Some.

### effna-collections-ring

[Assign keys to weighted nodes on a consistent hash ring](../strata/collections.md#effna-collections-ring)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

HashRing.addMany generates weighted virtual points from hashes of node key and replica index, then sorts points deterministically. get hashes input and binary-searches nearby positions; remove filters only the removed node's points. Since surviving points stay in place, keys formerly owned by survivors retain their nearest point except tie-sensitive details.

Evidence: [packages/effect/src/HashRing.ts#L135-L170](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/HashRing.ts#L135-L170), [packages/effect/src/HashRing.ts#L173-L185](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/HashRing.ts#L173-L185), [packages/effect/src/HashRing.ts#L258-L270](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/HashRing.ts#L258-L270), [packages/effect/src/HashRing.ts#L317-L324](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/HashRing.ts#L317-L324), [packages/effect/src/HashRing.ts#L409-L436](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/HashRing.ts#L409-L436)

**Port boundary.** The hash and stable node-key primitives suffice; neither a persistent hash map nor a cryptographic hash is required. Upstream selects the nearest position in linear hash space, not simply the clockwise successor of a wrapped ring; do not assume the usual successor algorithm. Acceptance's 'not all' is weaker than preserving every unaffected owner.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-collections-patch

[Describe structured edits and apply them to the intended locations](../strata/collections.md#effna-collections-patch)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

JsonPatch.get recursively escapes each object key into a pointer token. apply tokenizes by splitting on slash before unescaping ~1 to slash, resolves parent and copies the edited container and ancestors for each operation. Consequently a key containing slash remains one segment and applying the generated operations reconstructs the target.

Evidence: [packages/effect/src/JsonPointer.ts#L44-L46](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/JsonPointer.ts#L44-L46), [packages/effect/src/JsonPointer.ts#L81-L83](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/JsonPointer.ts#L81-L83), [packages/effect/src/JsonPatch.ts#L184-L196](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/JsonPatch.ts#L184-L196), [packages/effect/src/JsonPatch.ts#L220-L235](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/JsonPatch.ts#L220-L235), [packages/effect/src/JsonPatch.ts#L287-L295](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/JsonPatch.ts#L287-L295), [packages/effect/src/JsonPatch.ts#L308-L316](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/JsonPatch.ts#L308-L316), [packages/effect/src/JsonPatch.ts#L327-L361](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/JsonPatch.ts#L327-L361), [packages/effect/src/JsonPatch.ts#L369-L403](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/JsonPatch.ts#L369-L403)

**Port boundary.** Native JSON containers, string escaping and copy-on-write path updates suffice. This is the string pointer inside JSON Patch, not the URI-fragment parser. A generic optic or text diff is not required.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-collections-diff

[Produce, invert and apply ordered text edits](../strata/collections.md#effna-collections-diff)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

TextDiff.lines tokenizes preserving line endings, interns tokens and computes matching blocks; editScript emits ordered Delete, Insert and Equal runs. applyText verifies each consumed run against the input and joins inserts/equalities; invert swaps delete and insert runs within changes, retaining equals. This allows both forward and inverse application.

Evidence: [packages/effect/src/TextDiff.ts#L293-L306](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TextDiff.ts#L293-L306), [packages/effect/src/TextDiff.ts#L435-L453](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TextDiff.ts#L435-L453), [packages/effect/src/TextDiff.ts#L477-L498](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TextDiff.ts#L477-L498), [packages/effect/src/TextDiff.ts#L716-L716](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TextDiff.ts#L716-L716), [packages/effect/src/TextDiff.ts#L752-L786](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TextDiff.ts#L752-L786)

**Port boundary.** A line tokenizer, edit runs and validation suffice, independent of JSON patches. Upstream applyText reports a Result (effna-values-result), but a native error channel can provide the acceptance; generic apply checks length but not item equality, unlike applyText. Finite maxEdits can yield a valid nonminimal script.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-collections-graph-edit

[Persist topology and reconcile graph set operations independently of traversal](../strata/collections.md#effna-collections-graph-edit)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

toSnapshot allocates indexed node and edge records, including each parallel edge separately. beginMutation clones node/edge maps and adjacency arrays; removeNodeInternal gathers incoming and outgoing edge IDs, removes their other adjacency references and deletes edges and node. endMutation finalizes; fromSnapshot validates endpoints and hydrates indexed topology, so the old snapshot round-trips independently of topology mutation.

Evidence: [packages/effect/src/Graph.ts#L461-L511](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Graph.ts#L461-L511), [packages/effect/src/Graph.ts#L552-L566](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Graph.ts#L552-L566), [packages/effect/src/Graph.ts#L718-L724](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Graph.ts#L718-L724), [packages/effect/src/Graph.ts#L755-L767](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Graph.ts#L755-L767), [packages/effect/src/Graph.ts#L2700-L2708](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Graph.ts#L2700-L2708), [packages/effect/src/Graph.ts#L2757-L2797](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Graph.ts#L2757-L2797), [packages/effect/src/internal/graph.ts#L163-L202](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/graph.ts#L163-L202)

**Port boundary.** Native maps, edge IDs and copied adjacency suffice; graph pathfinding (effna-collections-graph) is not required. Snapshot records are new but node/edge payloads are not deep-cloned, so subsequent payload mutation is outside this topology guarantee.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-collections-ordering

[Sort and combine ordered sequence data with user-supplied comparisons](../strata/collections.md#effna-collections-ordering)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Chunk.sort converts to an array and delegates to Array.sort, which copies the iterable before native sort with the supplied order. Chunk.zip delegates to zipWith and Array.zipWith, which builds pairs only to min(lengths). The original chunk is not sorted in place.

Evidence: [packages/effect/src/Chunk.ts#L1917-L1923](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Chunk.ts#L1917-L1923), [packages/effect/src/Chunk.ts#L2377-L2384](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Chunk.ts#L2377-L2384), [packages/effect/src/Chunk.ts#L2408-L2414](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Chunk.ts#L2408-L2414), [packages/effect/src/Array.ts#L2163-L2173](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Array.ts#L2163-L2173), [packages/effect/src/Array.ts#L2334-L2351](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Array.ts#L2334-L2351)

**Port boundary.** An input comparator, copy-and-sort and index loop suffice; effna-values-ordering can derive richer product orders but a manually supplied comparator meets this case. Array.zipWith eagerly materializes both inputs and is not the lazy iterable zip.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.


## Descriptions of effectful programs

### effna-program-construct

[Defer pure, synchronous, suspended and user-defined instructions](../strata/program.md#effna-program-construct)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

sync builds a Sync primitive holding a thunk, called only by its evaluator on each run. runLoop catches a thrown instruction as exitDie. try instead suspends a thunk that catches the exception and returns fail(catcher(error)), so it becomes typed failure. Preserve per-run evaluation and the distinct defect versus declared error boundary.

Evidence: [packages/effect/src/internal/effect.ts#L1034-L1056](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L1034-L1056), [packages/effect/src/internal/effect.ts#L1132-L1152](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L1132-L1152), [packages/effect/src/internal/effect.ts#L726-L735](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L726-L735)

**Port boundary.** The counter and try acceptance needs no user-defined Effectable machinery; a lazy native computation plus explicit exception classification suffices.

**Direct prerequisites (dependent → prerequisite):**

- `effna-fiber-evaluate`: The sync thunk's host exception is turned into Die by the interpreter's runLoop catch.

### effna-program-sequence

[Sequence, map, zip and conditionally select work](../strata/program.md#effna-program-sequence)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

flatMap constructs a ContImpl with a success continuation. On failure the fiber's getCont(contE) pops past success-only frames, so the second callback is not invoked and the first cause propagates; on success the continuation constructs the second effect in the same fiber context. Its signature unions error and service requirements, although those unions are type-level rather than an independent runtime operation.

Evidence: [packages/effect/src/internal/effect.ts#L1875-L1890](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L1875-L1890), [packages/effect/src/internal/effect.ts#L738-L758](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L738-L758), [packages/effect/src/internal/effect.ts#L1034-L1045](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L1034-L1045), [packages/effect/src/internal/effect.ts#L792-L806](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L792-L806)

**Port boundary.** Same-context execution suffices for this case; composition of heterogeneous service requirements is a separate type-design issue, not proof that two contexts are merged at runtime.

**Direct prerequisites (dependent → prerequisite):**

- `effna-fiber-continuations`: Success-only bind frames must be skipped on a failure and invoked on success without altering the current fiber context.

### effna-program-generator

[Resume generator syntax and traced or untraced function bodies](../strata/program.md#effna-program-generator)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

fnUntraced captures each invocation's arguments and suspends creation of a fresh iterator. fromIteratorUnsafe advances on success, pushes its success-only continuation for non-Exit yields, and returns a yielded failure directly, so no subsequent generator body step executes. fn selects addSpan only for the name-first form; makeFn wraps that result in useSpan and supplies the parent span, while unnamed fn and fnUntraced do not create this function span.

Evidence: [packages/effect/src/internal/effect.ts#L1320-L1336](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L1320-L1336), [packages/effect/src/internal/effect.ts#L1348-L1373](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L1348-L1373), [packages/effect/src/internal/effect.ts#L1399-L1423](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L1399-L1423), [packages/effect/src/internal/effect.ts#L1489-L1520](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L1489-L1520)

**Port boundary.** The named form's span requires the tracer integration selected by useSpan; unnamed fn still installs a stack frame, which is not the same as creating a function span. Native generator or state-machine syntax can replace this representation.

**Direct prerequisites (dependent → prerequisite):**

- `effna-fiber-continuations`: A yielded non-immediate effect suspends the iterator in a success-only frame, which must be skipped on failure.

### effna-program-recover

[Select typed errors by tag, reason or predicate and recover selectively](../strata/program.md#effna-program-recover)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

catchReason composes catchIf with outer error tag and nested reason tag checks, then calls the matching handler or returns the unchanged error when unmatched without an orElse. Typed catch selects findRecoverableError: if any Die exists it returns the elected cause rather than a typed error, so a bare defect bypasses this handler. The handler's own failure becomes the new result.

Evidence: [packages/effect/src/internal/effect.ts#L177-L200](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L177-L200), [packages/effect/src/internal/effect.ts#L2757-L2771](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L2757-L2771), [packages/effect/src/internal/effect.ts#L3292-L3308](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L3292-L3308)

**Port boundary.** A tagged error/reason matcher and a distinct defect channel suffice for this case; the full cause algebra is not required just to select one nested reason. With an explicit orElse an unmatched reason may instead be handled.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-program-traverse

[Collect, partition and zip independent computations with bounded concurrency](../strata/program.md#effna-program-traverse)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

forEach resolves concurrency and allocates indexed output before invoking the concurrent iterator. Its pump forks non-immediate work and pauses when the live fiber set reaches the budget, resumes pumping when a child exits, and stores successes by original index. Mapper exceptions in the active pump enter failDefect, which interrupts and awaits started siblings uninterruptibly; terminal failure also interrupts live workers and resumes after they finish. Preserve budget, index identity and cleanup on callback throw.

Evidence: [packages/effect/src/internal/effect.ts#L5053-L5079](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L5053-L5079), [packages/effect/src/internal/effect.ts#L5167-L5215](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L5167-L5215), [packages/effect/src/internal/effect.ts#L5224-L5297](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L5224-L5297), [packages/effect/src/internal/effect.ts#L5305-L5320](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L5305-L5320)

**Port boundary.** Immediate Exit results are processed without occupying a running slot; bounded concurrency applies to live asynchronous workers. Native task coordination can implement the pump without a general-purpose race combinator.

**Direct prerequisites (dependent → prerequisite):**

- `effna-fiber-observe`: Worker completion observers free slots and the interruption path waits for started workers and their finalizers.

### effna-program-race

[Arbitrate first completion versus first success](../strata/program.md#effna-program-race)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

race delegates to raceAll, whose observer records failures until all fail but resumes on first success; raceFirst delegates to raceAllFirst, which resumes on the first exit regardless of channel. Both track live detached children, signal losers immediately after settling and install an onExit finalizer that interrupts and awaits all still-live children before the parent returns. Preserve arbitration distinction and loser cleanup before exposing completion.

Evidence: [packages/effect/src/internal/effect.ts#L1690-L1742](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L1690-L1742), [packages/effect/src/internal/effect.ts#L1745-L1793](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L1745-L1793), [packages/effect/src/internal/effect.ts#L1796-L1832](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L1796-L1832), [packages/effect/src/internal/effect.ts#L1836-L1872](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L1836-L1872), [packages/effect/src/internal/effect.ts#L993-L1005](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L993-L1005)

**Port boundary.** Immediate raceFirst completion can stop the fork loop before later contestants start; loser-cleanup acceptance therefore requires an actually started pending loser, not a loser that was never launched.

**Direct prerequisites (dependent → prerequisite):**

- `effna-fiber-observe`: Each competitor observer records completion, and interrupt-all awaits remaining fibers including their finalizers.

### effna-program-memo

[Share an in-flight computation and expire or invalidate cached entries](../strata/program.md#effna-program-memo)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Cache.get reuses an unexpired entry and awaits its single lookup fiber; on a miss EntryImpl forks the lookup immediately, stores the entry, and each caller joins the same fiber. The observer removes interrupted entries or calculates expiry, and per-waiter exit cleanup detaches and interrupts the lookup only when the last waiter leaves. invalidate removes the map entry so a subsequent get constructs another lookup. Preserve entry identity checks against stale completion.

Evidence: [packages/effect/src/Cache.ts#L430-L473](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Cache.ts#L430-L473), [packages/effect/src/Cache.ts#L476-L512](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Cache.ts#L476-L512), [packages/effect/src/Cache.ts#L995-L1001](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Cache.ts#L995-L1001)

**Port boundary.** Cache.invalidate removes the mapping; it does not itself interrupt an in-flight old lookup. Existing waiters may still receive that lookup's result while later gets start a fresh one. Scoped resource ownership effna-scope-cache is a separate capability.

**Direct prerequisites (dependent → prerequisite):**

- `effna-fiber-observe`: A shared lookup fiber exposes completion through poll, join and observer notification to both readers.


## Failure reasons and completed outcomes

### effna-outcome-reasons

[Construct, combine and inspect failure reasons](../strata/outcome.md#effna-outcome-reasons)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Cause.fail and Cause.die construct CauseImpl arrays containing tagged Fail and Die reasons. Cause.combine concatenates in order while deduplicating equal reasons, without defect election; CauseImpl.toJSON maps each reason's toJSON, which preserves its tag and error or defect field. Preserve the distinct reasons and order for a mixed pair.

Evidence: [packages/effect/src/internal/core.ts#L137-L157](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/core.ts#L137-L157), [packages/effect/src/internal/core.ts#L246-L263](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/core.ts#L246-L263), [packages/effect/src/internal/core.ts#L279-L321](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/core.ts#L279-L321), [packages/effect/src/internal/core.ts#L348-L368](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/core.ts#L348-L368)

**Port boundary.** combine removes equal duplicate reasons rather than being an unrestricted concatenation. JSON representation preserves the tagged fields, but arbitrary host Error objects may themselves serialize lossily; no general arbitrary-value round-trip is established. Some other operations explicitly elect defects; combine alone does not.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-outcome-annotate

[Transform and render annotated reasons](../strata/outcome.md#effna-outcome-annotate)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Each ReasonBase stores its own annotation map. reason.annotate copies that map, adds provided keys without overwriting unless requested, and preserves the reason subclass; causeAnnotate maps this over reasons. causeMap transforms only Fail payloads while constructing replacement Fail reasons with each original annotation map, leaving other reasons intact; reasonAnnotations retrieves one reason's map rather than the merged cause-wide view.

Evidence: [packages/effect/src/internal/core.ts#L180-L205](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/core.ts#L180-L205), [packages/effect/src/internal/core.ts#L208-L222](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/core.ts#L208-L222), [packages/effect/src/internal/core.ts#L388-L413](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/core.ts#L388-L413), [packages/effect/src/internal/effect.ts#L250-L285](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L250-L285), [packages/effect/test/CauseMapAnnotations.test.ts#L4-L14](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/CauseMapAnnotations.test.ts#L4-L14)

**Port boundary.** The named test actually maps failure values and checks annotation preservation; it does not demonstrate a general mapAnnotations API or arbitrary per-reason annotation transformation. Cause.annotations merges keys across reasons; use individual reason annotations to retain provenance. Reason.toJSON omits annotations.

**Direct prerequisites (dependent → prerequisite):**

- `effna-outcome-reasons`: Annotations are attached to individual Fail, Die or Interrupt reasons; transformation must preserve each reason's own metadata.

### effna-outcome-exit

[Capture and replay a completed outcome as data](../strata/outcome.md#effna-outcome-exit)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Exit.failCause stores the whole Cause in a tagged Failure primitive; Exit.succeed stores its value in a distinct Success primitive regardless of the value's shape. Effect.exit wraps an already-completed Exit as a successful value, or uses an Exit continuation that turns either channel into a successful Exit value. Replaying the failed Exit as an Effect invokes its failure evaluator and passes the full cause to the failure continuation absent interruption-specific alteration.

Evidence: [packages/effect/src/internal/core.ts#L543-L558](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/core.ts#L543-L558), [packages/effect/src/internal/core.ts#L581-L587](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/core.ts#L581-L587), [packages/effect/src/internal/core.ts#L600-L629](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/core.ts#L600-L629), [packages/effect/src/internal/effect.ts#L3874-L3891](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L3874-L3891)

**Port boundary.** A tagged native result containing a flat cause is sufficient for representation. On actual replay stack annotations can be added, and pending interruption can alter failure reasons; preservation of both reasons assumes an ordinary uninterrupted replay.

**Lead clarification.** Success and failure are observed as data; only the failed branch needs the structured Cause representation. This does not require launching a fiber.

**Direct prerequisites (dependent → prerequisite):**

- `effna-outcome-reasons`: The failed Exit retains the mixed flat Cause and replays its constituent reasons as data rather than squashing to one error.


## Fiber interpreter and scheduler

### effna-fiber-evaluate

[Interpret an instruction to its next instruction, suspension or terminal Exit](../strata/fiber.md#effna-fiber-evaluate)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Effect.sync constructs Sync, whose evaluator calls the thunk; FiberImpl.runLoop saves and installs the current fiber, iterates primitives, and catches a thrown thunk as exitDie so the failure continuation can observe the defect. Its finally restores both the previous running flag and the previous current fiber, including nested run loops. Preserve the exception-to-Die boundary and restoration on every exit, not merely successful execution.

Evidence: [packages/effect/src/internal/effect.ts#L1034-L1045](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L1034-L1045), [packages/effect/src/internal/effect.ts#L675-L736](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L675-L736), [packages/effect/src/internal/effect.ts#L3639-L3684](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L3639-L3684)

**Port boundary.** A native interpreter or trampoline can supply this boundary; scheduler policy and full public Cause combinators are not individually required to catch a synchronous throw.

**Direct prerequisites (dependent → prerequisite):**

- `effna-fiber-continuations`: The cause handler must receive the Die produced by the evaluator: failure dispatch finds its matching continuation on the fiber stack.

### effna-fiber-continuations

[Unwind success, failure and unconditional continuation frames without host recursion](../strata/fiber.md#effna-fiber-continuations)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

flatMap creates a ContImpl; matchCauseEffect creates a frame with failure and success continuations. getCont iteratively pops frames, invokes unconditional contAll and skips frames without the requested channel. ensuring wraps onExit, whose success and failure branches run the finalizer and then restore the original exit; succeedWith limits inline continuation nesting by returning an Exit periodically. Preserve frame order, exactly-once finalization and bounded host stack for deep failure unwinds.

Evidence: [packages/effect/src/internal/effect.ts#L738-L769](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L738-L769), [packages/effect/src/internal/effect.ts#L1875-L1890](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L1875-L1890), [packages/effect/src/internal/effect.ts#L3639-L3684](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L3639-L3684), [packages/effect/src/internal/effect.ts#L4272-L4304](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4272-L4304), [packages/effect/src/internal/effect.ts#L4345-L4360](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4345-L4360)

**Port boundary.** A native stack-safe trampoline plus an unwind/finally stack suffices; the scope-owned finalizer registry effna-scope-drain is distinct from per-effect ensuring. Finalizer failures can change the resulting cause, so the acceptance's outer recovery assumes successful finalizers.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-fiber-dispatch

[Budget execution and dispatch resumed work by priority](../strata/fiber.md#effna-fiber-dispatch)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

MixedScheduler compares currentOpCount against the fiber budget; runLoop counts each instruction and succeedWith counts inlined continuation steps. Automatic yield schedules the saved instruction, marks the resumption, and permits that saved instruction to run before the next budget check, preventing a minimal-budget livelock. PriorityBuckets inserts ascending priority buckets, appends equal-priority tasks, and dispatcher drains each bucket in order. Preserve FIFO ties within each drained batch and saved-work progress.

Evidence: [packages/effect/src/Scheduler.ts#L119-L144](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Scheduler.ts#L119-L144), [packages/effect/src/Scheduler.ts#L198-L214](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Scheduler.ts#L198-L214), [packages/effect/src/Scheduler.ts#L231-L269](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Scheduler.ts#L231-L269), [packages/effect/src/internal/effect.ts#L680-L712](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L680-L712), [packages/effect/src/internal/effect.ts#L760-L784](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L760-L784)

**Port boundary.** Priority ordering applies to each drained snapshot, not a global preemption guarantee over tasks enqueued during a running batch. A native scheduler may replace this implementation if it preserves the acceptance cuts.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-fiber-async

[Suspend for callback or promise completion with single-winner resumption](../strata/fiber.md#effna-fiber-async)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

callback calls callbackOptions; a resumed guard selects one winner. A synchronous resume is returned as the next instruction; an asynchronous resume calls fiber.evaluate after suspension. yieldWith marks the callback spent when interruption resumes the fiber; an asyncFinalizer disables interruption while it aborts the optional controller and runs the registration's cleanup effect before propagating the interrupt cause. Late callbacks are ignored. Preserve the synchronous registration handoff and cleanup-before-terminal-exit cut.

Evidence: [packages/effect/src/internal/effect.ts#L1208-L1247](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L1208-L1247), [packages/effect/src/internal/effect.ts#L1260-L1284](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L1260-L1284), [packages/effect/src/internal/effect.ts#L619-L637](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L619-L637), [packages/effect/src/internal/effect.ts#L594-L614](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L594-L614)

**Port boundary.** AbortController is allocated only when registration accepts a signal; there is nothing to abort otherwise. Cleanup is an Effect and runs on interruption, not on normal completion; synchronous completion bypasses installation. The local shielding used by cleanup is a smaller mechanism than the full nested-mask acceptance in effna-fiber-mask.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-fiber-mask

[Remember interruption while masked and restore the previous interruptibility](../strata/fiber.md#effna-fiber-mask)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

interruptUnsafe accumulates the cause even when interruptible is false, and only resumes a suspended fiber when interruptible. uninterruptibleMask records a restoration frame when entering from interruptible state and supplies interruptible as restore; entering while already masked supplies identity. Restoring calls setFiberInterruptible, which pushes a frame returning to the prior masked state and immediately returns pending interruption; setInterruptible checks pending interruption on later unwind. Preserve pending interruption and both nested restoration directions.

Evidence: [packages/effect/src/internal/effect.ts#L594-L614](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L594-L614), [packages/effect/src/internal/effect.ts#L4663-L4689](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4663-L4689), [packages/effect/src/internal/effect.ts#L4720-L4741](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4720-L4741)

**Port boundary.** A native shield with a remembered pending cancellation and nesting-aware restoration can suffice; ordinary one-shot native shielding alone does not prove restore into an interruptible wait.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-fiber-observe

[Publish terminal Exit to poll, await, join and interrupt waiters](../strata/fiber.md#effna-fiber-observe)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

evaluate stores the final Exit before notifying and clearing its observer array; addObserver immediately calls late subscribers when _exit exists, and otherwise returns a per-observer remover. fiberAwait double-checks the exit and resumes with succeed(exit), whereas fiberJoin resumes with the exit itself, replaying failure. A cancelled await runs its observer-removal cleanup without cancelling other observers. Preserve publication-before-notification and independent removal.

Evidence: [packages/effect/src/internal/effect.ts#L575-L593](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L575-L593), [packages/effect/src/internal/effect.ts#L652-L665](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L652-L665), [packages/effect/src/internal/effect.ts#L865-L874](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L865-L874), [packages/effect/src/internal/effect.ts#L912-L919](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L912-L919), [packages/effect/src/internal/effect.ts#L1208-L1247](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L1208-L1247), [packages/effect/src/internal/effect.ts#L1260-L1274](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L1260-L1274)

**Port boundary.** pollUnsafe returns the stored Exit or undefined; public poll representation can wrap that value. A native multi-waiter completion primitive with detachable waiters can supply the same guarantee without exposing the upstream observer-array representation.

**Direct prerequisites (dependent → prerequisite):**

- `effna-fiber-async`: The traced await and join suspend via callback, using its interruption cleanup to remove just that observer while another remains registered.

- `effna-outcome-exit`: await returns the stored Exit as data; join evaluates that same exit. The representation must distinguish a failed exit from successful delivery of that exit to a waiter.

### effna-fiber-supervise

[Attach children to their actual parent or external scope at fork](../strata/fiber.md#effna-fiber-supervise)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

forkChild patches child-interruption middleware and forkUnsafe registers a non-daemon child with its parent before immediate evaluation; forkDetach uses daemon=true. forkScoped delegates to forkIn, which creates a detached child, then registers a scope finalizer that interrupts and awaits it and removes the finalizer on child completion; an already-closed scope interrupts an unstarted fiber. runLoop defers an interrupt received during the running parent's immediate startup until the primitive returns, so forkIn can register the surviving child first. Preserve registration before the deferred interrupt is delivered.

Evidence: [packages/effect/src/internal/effect.ts#L594-L614](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L594-L614), [packages/effect/src/internal/effect.ts#L687-L724](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L687-L724), [packages/effect/src/internal/effect.ts#L5583-L5640](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L5583-L5640), [packages/effect/src/internal/effect.ts#L5661-L5668](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L5661-L5668), [packages/effect/src/internal/effect.ts#L5695-L5698](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L5695-L5698), [packages/effect/src/internal/effect.ts#L5728-L5743](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L5728-L5743), [packages/effect/src/internal/effect.ts#L5765-L5771](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L5765-L5771)

**Port boundary.** Scope registration follows immediate child evaluation, not precedes startup; its safety here depends on the non-reentrant deferred-interrupt cut and closed-scope check, rather than an assumed atomic registration before launch. Detached children are not parent-owned.

**Direct prerequisites (dependent → prerequisite):**

- `effna-fiber-observe`: Scoped registration attaches an observer to remove the scope finalizer on terminal completion; interruption of the child is awaited before scope closure finishes.

- `effna-scope-drain`: The scoped-child acceptance closes the owning scope, whose registered child finalizer must execute and wait for the child's cleanup.

### effna-fiber-registry

[Own replaceable, keyed or grouped live fibers](../strata/fiber.md#effna-fiber-registry)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

FiberHandle.setUnsafe installs the replacement and adds it to the owned set before interrupting the previous fiber, avoiding finalizer reentry against stale current state. Each observer removes its own fiber and clears the current slot only if identity still matches, so late old completion cannot erase a replacement. make acquires a handle with a scope release that marks it closed then interrupts and awaits all still-owned fibers, including replacements still cleaning up.

Evidence: [packages/effect/src/FiberHandle.ts#L62-L72](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/FiberHandle.ts#L62-L72), [packages/effect/src/FiberHandle.ts#L155-L164](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/FiberHandle.ts#L155-L164), [packages/effect/src/FiberHandle.ts#L332-L376](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/FiberHandle.ts#L332-L376), [packages/effect/src/FiberHandle.ts#L654-L675](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/FiberHandle.ts#L654-L675)

**Port boundary.** This acceptance is specifically for a replaceable handle; keyed FiberMap and grouped FiberSet are related but not required to realize that case. A smaller owned-set plus detachable observation can implement it.

**Direct prerequisites (dependent → prerequisite):**

- `effna-fiber-observe`: The handle's identity-guarded completion observer removes only the finished owned fiber; scope drain also waits for interrupted workers.

- `effna-scope-acquire`: FiberHandle.make uses acquireRelease so the owner scope runs the close action and drains its workers.

### effna-fiber-run

[Bridge sync, promise, callback and fork execution at the runtime boundary](../strata/fiber.md#effna-fiber-run)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

runSyncExitWith fast-paths an existing Exit; otherwise it runs a new fiber with MixedScheduler in sync mode and flushes its dispatcher, then returns the stored exit or Die(AsyncFiberError(fiber)) if still suspended. runPromiseExitWith starts the same kind of fiber and resolves from its completion observer; it does not manufacture completion. Preserve the distinction between flushing runnable dispatch tasks and waiting for timer or I/O completion.

Evidence: [packages/effect/src/internal/effect.ts#L5777-L5802](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L5777-L5802), [packages/effect/src/internal/effect.ts#L5858-L5873](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L5858-L5873), [packages/effect/src/internal/effect.ts#L5900-L5915](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L5900-L5915), [packages/effect/src/Scheduler.ts#L249-L269](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Scheduler.ts#L249-L269)

**Port boundary.** The sync runner's returned Die(AsyncFiberError) is a runner result, not the suspended fiber's terminal exit, and this code does not claim to cancel the fiber. A native equivalent may use a different flush mechanism.

**Direct prerequisites (dependent → prerequisite):**

- `effna-fiber-dispatch`: The synchronous runner flushes queued immediately runnable dispatcher tasks before deciding whether the fiber suspended.

- `effna-fiber-observe`: The asynchronous exit runner registers a completion observer that resolves with the actual terminal Exit.

### effna-fiber-context

[Install fiber-local context and restore it on every exit](../strata/fiber.md#effna-fiber-context)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

provideService updates the current fiber context via updateContext; updateContext saves the old value, installs the new one and pushes an onExitUnsafe restoration before returning the body. OnExit's unconditional frame runs for success or failure and restores the old context; forkUnsafe constructs a child with the parent's then-current context, so later per-fiber replacement does not mutate an existing sibling's pointer. Preserve install-and-register as one interruption-safe interpreter step, and restore before the outer finalizer runs.

Evidence: [packages/effect/src/internal/effect.ts#L2271-L2295](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L2271-L2295), [packages/effect/src/internal/effect.ts#L2429-L2436](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L2429-L2436), [packages/effect/src/internal/effect.ts#L4272-L4304](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4272-L4304), [packages/effect/src/internal/effect.ts#L4323-L4332](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4323-L4332), [packages/effect/src/internal/effect.ts#L5625-L5638](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L5625-L5638), [packages/effect/src/internal/effect.ts#L594-L614](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L594-L614)

**Port boundary.** Sibling isolation relies on persistent/copy-on-write context updates as well as per-fiber context slots; merely inheriting a shared mutable map would not suffice. Scheduler cache changes are refreshed by setContext, and no scope finalizer registry is needed for this local override.

**Direct prerequisites (dependent → prerequisite):**

- `effna-fiber-continuations`: The restoration is an unconditional OnExit frame that must unwind before the outer finalizer even when interruption occurs before the body.


## Ownership and finalization

### effna-scope-drain

[Register finalizers and drain a closing scope](../strata/scope.md#effna-scope-drain)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

scopeAddFinalizerExit registers an open-scope callback or immediately invokes a late callback with the saved closed exit. scopeClose enters uninterruptibly; scopeCloseUnsafe changes state to Closed before invoking releases and returns immediately on repeat. The sequential drain iterates the registration map backwards and yields each finalizer's Exit before starting the next, collecting failures rather than abandoning later releases. Preserve the closed-state linearization and await-before-next cut.

Evidence: [packages/effect/src/internal/effect.ts#L4035-L4057](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4035-L4057), [packages/effect/src/internal/effect.ts#L4079-L4101](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4079-L4101), [packages/effect/src/internal/effect.ts#L4120-L4157](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4120-L4157)

**Port boundary.** A native async finalizer stack plus stored close Exit suffices. A concurrent second close sees Closed and returns immediately; these lines do not promise that it joins an already-running first drain.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-scope-nested

[Detach closed subscopes and join parallel finalizers](../strata/scope.md#effna-scope-nested)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

scopeForkUnsafe creates a child and registers its close callback in the parent keyed by the child; if parent is closed it inherits the closed state. Closing a child removes its parent entry before draining, and its own closed state prevents rerunning. For parallel strategy scopeCloseFinalizers forks each release immediately, then fiberAwaitAll joins the started fibers and combines exits. Preserve detachable parent registration and joining all gated releases.

Evidence: [packages/effect/src/internal/effect.ts#L4042-L4057](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4042-L4057), [packages/effect/src/internal/effect.ts#L4079-L4116](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4079-L4116), [packages/effect/src/internal/effect.ts#L4160-L4175](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4160-L4175)

**Port boundary.** Parallel close skips a finalizer keyed by the closing fiber to avoid self-deadlock; it is not unconditional execution of every possible registration. Native task joins could provide parallelism without adopting the full upstream fiber API.

**Direct prerequisites (dependent → prerequisite):**

- `effna-fiber-observe`: The traced parallel branch awaits all finalizer fibers before completing close.

- `effna-scope-drain`: Nested scopes use the same keyed finalizer registration and closed state; their parallel close uses the general scope drain.

### effna-scope-acquire

[Pair successful acquisition with release across interruption](../strata/scope.md#effna-scope-acquire)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

acquireRelease captures context, enters uninterruptibleMask, gets the scope and taps successful acquisition to register release with that captured context and the eventual scope exit. Default acquisition itself is masked, and registration completes before interruption can be delivered on restoring the caller; a failed acquire never executes the tap. Preserve the successful-acquire-to-registration handoff and original release environment.

Evidence: [packages/effect/src/internal/effect.ts#L4241-L4257](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4241-L4257), [packages/effect/src/internal/effect.ts#L4120-L4131](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4120-L4131), [packages/effect/src/internal/effect.ts#L4729-L4741](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4729-L4741)

**Port boundary.** An atomic native cancellation shield can supply the handoff without the entire effna-fiber-mask API. options.interruptible explicitly restores interruptibility for acquisition only; registration still runs under the mask.

**Lead clarification.** The masking handoff is required. effna-fiber-mask is the owner of the more general upstream mechanism; if Zena supplies atomic shielding for the narrow cut, this ticket need not wait for arbitrary mask/restore nesting. Verify that cut independently.

**Direct prerequisites (dependent → prerequisite):**

- `effna-scope-drain`: Successful acquisition registers the release in the scope, which later invokes it once with the stored exit.

### effna-scope-on-exit

[Preserve body and cleanup outcomes on all exit paths](../strata/scope.md#effna-scope-on-exit)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

onExit installs an OnExit frame whose failure branch converts a thrown callback to Die and invokes combineFinalizerCause on the failing body exit and cleanup effect. combineFinalizerCause catches cleanup failure, combines causes and elects defects; if cleanup succeeds it returns the original failure. The outer frame sees the resulting failure, not a success. Preserve the order, propagation and actual defect election rather than assuming both typed errors survive.

Evidence: [packages/effect/src/internal/effect.ts#L184-L200](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L184-L200), [packages/effect/src/internal/effect.ts#L4071-L4077](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4071-L4077), [packages/effect/src/internal/effect.ts#L4272-L4304](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4272-L4304), [packages/effect/src/internal/effect.ts#L4315-L4343](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4315-L4343)

**Port boundary.** Per-effect onExit is not itself the scope registry effna-scope-drain; direct finalizer failure and thrown finalizer construction are distinct paths, both converted into failed effects here.

**Direct prerequisites (dependent → prerequisite):**

- `effna-fiber-continuations`: Nested onExit frames unwind on failure so the outer observer sees the cleanup-adjusted result.

- `effna-outcome-reasons`: combineFinalizerCause operates on both reasons and elects defects after combining. A single typed error slot cannot distinguish the inputs or reproduce the outer observer's cause.

### effna-scope-lease

[Share one scoped acquisition until the last lease is returned](../strata/scope.md#effna-scope-lease)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

RcMap.get enters a mask, increments an existing entry refCount or creates one entry scope and a deferred lookup for the key, then registers the borrower's release before restoring the await. release decrements and keeps resources while count remains positive; at zero it either closes immediately or starts a map-owned TTL fiber which rechecks the deadline, refCount and entry identity before removal and scope close. Reacquisition after expiry creates a fresh entry. Preserve identity checks and timer ownership independent of the last borrower.

Evidence: [packages/effect/src/RcMap.ts#L346-L399](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/RcMap.ts#L346-L399), [packages/effect/src/RcMap.ts#L489-L543](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/RcMap.ts#L489-L543)

**Port boundary.** This keyed acceptance follows RcMap, not necessarily the entire RcRef API. A clock, timer and single-result sharing primitive are smaller requirements than full scheduled recurrence or a general cache.

**Direct prerequisites (dependent → prerequisite):**

- `effna-scope-drain`: Each entry owns a scope for acquired resources and each borrower scope registers its count-decrement finalizer.

### effna-scope-pool

[Lend bounded reusable resources and invalidate broken items](../strata/scope.md#effna-scope-pool)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Pool.get leases an available item or enters a cancellation-aware FIFO waiter loop; leaseItem increments refCount and registers item.release in the borrower scope. invalidate identifies the item, prevents reclaim, and invalidatePoolItem removes it from availability. While still leased it marks invalidated and starts resize immediately; the last release calls invalidatePoolItem again, which removes the item and closes its allocation scope exactly once. resize allocates a fresh item and wakes waiters as each item arrives.

Evidence: [packages/effect/src/Pool.ts#L485-L497](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Pool.ts#L485-L497), [packages/effect/src/Pool.ts#L572-L696](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Pool.ts#L572-L696), [packages/effect/src/Pool.ts#L865-L878](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Pool.ts#L865-L878), [packages/effect/src/Pool.ts#L981-L1006](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Pool.ts#L981-L1006), [packages/effect/src/Pool.ts#L1008-L1045](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Pool.ts#L1008-L1045), [packages/effect/src/Pool.ts#L1056-L1086](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Pool.ts#L1056-L1086)

**Port boundary.** Important acceptance nuance: invalidation can start the replacement before the old lease returns, even at nominal capacity one, because invalidated items stop counting as active. It does not guarantee the second borrower remains parked until release. Native wait queues and a bounded pool state can replace general effna-scope-lease.

**Direct prerequisites (dependent → prerequisite):**

- `effna-scope-drain`: Borrower scopes register lease release and each pool item's allocation scope owns its resource finalizers.

### effna-scope-refresh

[Replace resources under a single owner lifetime](../strata/scope.md#effna-scope-refresh)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

ScopedRef.fromAcquire forks owner and generation scopes, acquires inside the generation, closes on acquisition failure and stores generation plus value. set serializes through a permit, forks a temporary generation, and acquires into it; acquisition failure closes that generation without changing the old pair. On success it closes the previous generation before storing the new pair, and closes the new generation if old close fails. Preserve failure rollback, serialization and owner-close checks.

Evidence: [packages/effect/src/ScopedRef.ts#L56-L72](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ScopedRef.ts#L56-L72), [packages/effect/src/ScopedRef.ts#L87-L100](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ScopedRef.ts#L87-L100), [packages/effect/src/ScopedRef.ts#L182-L205](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ScopedRef.ts#L182-L205)

**Port boundary.** Old release happens before publishing the new pair, not after. If old release itself fails, the newly acquired generation is closed and the old stored pair can point to an already-closed generation; the acceptance only promises preservation on acquisition failure.

**Direct prerequisites (dependent → prerequisite):**

- `effna-scope-nested`: Each generation is a child scope; failed temporary acquisition and successful replacement close the appropriate generation and detach it from the owner.

Also needed via an existing prerequisite path: `effna-scope-drain` — Closing a generation executes its resource finalizers.

### effna-scope-reload

[Refresh a cached acquisition manually or on a schedule](../strata/scope.md#effna-scope-reload)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Resource.manual captures construction context and creates ScopedRef from Exit(acquire), so an initial acquisition is stored even if it fails. Resource.auto then forks a scoped Effect.schedule of ignoreCause(refresh); refresh calls ScopedRef.set with a mapped successful Exit, so a failed refresh fails before replacement and the previous result remains. get flattens the stored Exit. Preserve scoped scheduler lifetime and failed-refresh retention.

Evidence: [packages/effect/src/Resource.ts#L103-L115](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Resource.ts#L103-L115), [packages/effect/src/Resource.ts#L133-L140](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Resource.ts#L133-L140), [packages/effect/src/Resource.ts#L160-L161](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Resource.ts#L160-L161), [packages/effect/src/Resource.ts#L190-L191](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Resource.ts#L190-L191), [packages/effect/src/ScopedRef.ts#L182-L205](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ScopedRef.ts#L182-L205)

**Port boundary.** Schedule controls subsequent executions; its exact initial execution and recurrence count must be checked against Effect.schedule semantics and the selected schedule, not inferred from Resource.auto alone. Initial acquisition is captured as an Exit, unlike refresh failures.

**Direct prerequisites (dependent → prerequisite):**

- `effna-fiber-supervise`: Resource.auto uses forkScoped so the background refresh loop belongs to and ends with the owner scope.

- `effna-scope-refresh`: Resource.refresh delegates replacement and failure rollback to ScopedRef.set.

### effna-scope-cache

[Keep cached entries valid only under scoped ownership](../strata/scope.md#effna-scope-cache)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

ScopedCache.makeWith installs an owner finalizer that sets state Closed then invalidates the detached batch of entry scopes. get rejects Closed; an open miss installs an entry scope and deferred, launches a lookup fiber and has readers await the deferred. The lookup onExit, if the cache has closed by completion, publishes an interrupt instead of its result and closes its entry scope. Shutdown clears the map, closes entry scopes in parallel and waits for those close fibers. Preserve closed-before-cleanup and the late-lookup completion guard.

Evidence: [packages/effect/src/ScopedCache.ts#L166-L191](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ScopedCache.ts#L166-L191), [packages/effect/src/ScopedCache.ts#L281-L343](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ScopedCache.ts#L281-L343), [packages/effect/src/ScopedCache.ts#L346-L371](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ScopedCache.ts#L346-L371), [packages/effect/src/ScopedCache.ts#L785-L797](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ScopedCache.ts#L785-L797), [packages/effect/test/ScopedCache.test.ts#L184-L207](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/ScopedCache.test.ts#L184-L207)

**Port boundary.** Acceptance ambiguity: owner close closes entry scopes but the cited lookup fiber is detached and not explicitly registered in that scope. The upstream test opens the lookup gate after close before awaiting interruption; it does not show pending gets interrupt promptly at close while the gate remains shut. Do not claim that stronger timing guarantee from this witness.

**Lead clarification.** Pass-one wording about pending gets is timing-sensitive. Test rejection of new gets immediately after close and interruption of an in-flight lookup after letting it settle. Do not use this upstream witness to demand prompt interruption while the lookup gate stays shut.

**Direct prerequisites (dependent → prerequisite):**

- `effna-scope-drain`: Owner finalization closes all entry scopes, releasing acquired resources and preventing new gets after state becomes Closed.


## Environment and service construction

### effna-services-lookup

[Resolve service keys and defaults in a dynamically provided environment](../strata/services.md#effna-services-lookup)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Context.get aliases getUnsafe, which looks up service.key; a missing Reference obtains its cached default, while a missing required key throws serviceNotFoundError regardless of similarly shaped values. provideService uses updateContext to install an override and register an on-exit restoration before evaluating the body, so recovery outside it sees the previous context and its default again.

Evidence: [packages/effect/src/Context.ts#L1037-L1049](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Context.ts#L1037-L1049), [packages/effect/src/Context.ts#L1083-L1101](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Context.ts#L1083-L1101), [packages/effect/src/internal/effect.ts#L2281-L2295](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L2281-L2295), [packages/effect/src/internal/effect.ts#L2429-L2433](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L2429-L2433)

**Port boundary.** Keys are identified by their string key, not by service shape or necessarily object identity. Missing required services throw at this low-level lookup; the interpreter converts that throw to a defect.

**Direct prerequisites (dependent → prerequisite):**

- `effna-fiber-context`: Dynamic service override restoration must occur on failure before outer recovery observes the prior environment.

### effna-services-build

[Build static, effectful and dynamically selected layers and compose environments](../strata/services.md#effna-services-build)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Layer.unwrap flatMaps an effect producing a layer into that layer's build. provideWith builds the dependency using the shared memo map and scope, supplies its context to the target build, then projects output: provide uses identity on the target output; provideMerge merges dependency and target contexts. fromBuild forks a layer scope and on failure closes it before returning failure, releasing successful acquisitions in that scope.

Evidence: [packages/effect/src/Layer.ts#L360-L371](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Layer.ts#L360-L371), [packages/effect/src/Layer.ts#L1205-L1207](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Layer.ts#L1205-L1207), [packages/effect/src/Layer.ts#L1361-L1379](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Layer.ts#L1361-L1379), [packages/effect/src/Layer.ts#L1490-L1493](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Layer.ts#L1490-L1493), [packages/effect/src/Layer.ts#L1609-L1617](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Layer.ts#L1609-L1617), [packages/effect/src/Layer.ts#L1698-L1711](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Layer.ts#L1698-L1711)

**Port boundary.** Memoization is the upstream composition choice, but the single-branch build and failure case can be implemented with smaller scope/context primitives; the diamond sharing guarantee is separately effna-services-memo.

**Direct prerequisites (dependent → prerequisite):**

- `effna-scope-nested`: A failed branch closes its child layer scope before propagating failure, releasing resources acquired there.

- `effna-services-lookup`: Dependency contexts are supplied to the target build and either hidden or merged into its output.

### effna-services-memo

[Share layer builds by identity and scope across concurrent branches](../strata/services.md#effna-services-memo)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

MemoMap keys by Layer instance. On first build it creates an entry with a deferred and private scope, counts and registers an observer in the consumer scope, publishes the entry and builds once; an exit handler completes the deferred even when the initiating build is interrupted. Later consumers increment their own scope observer and await the same deferred. A scope finalizer decrements the count; only the last deletes the entry and closes the acquisition scope. Layer.build forks or creates a memo map from current context.

Evidence: [packages/effect/src/Layer.ts#L245-L274](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Layer.ts#L245-L274), [packages/effect/src/Layer.ts#L410-L466](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Layer.ts#L410-L466), [packages/effect/src/Layer.ts#L600-L603](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Layer.ts#L600-L603), [packages/effect/src/Layer.ts#L717-L725](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Layer.ts#L717-L725)

**Port boundary.** Fresh build isolation means no inherited shared CurrentMemoMap or explicitly supplied shared map: build forks a current map and can reuse entries in its parent. Also the initiating build itself performs acquisition; interrupting that builder can complete the shared deferred with interruption, unlike merely cancelling a later waiter.

**Direct prerequisites (dependent → prerequisite):**

- `effna-coord-deferred`: The entry is visible before construction finishes: competing consumers must await the same single published build outcome without one cancelled waiter removing its peers.

- `effna-scope-drain`: Each observer's scope finalizer decrements the shared count and the last closes the shared acquisition scope.

### effna-services-launch

[Keep background layer effects alive until the application exits](../strata/services.md#effna-services-launch)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

effectDiscard constructs an effectContext layer whose effect produces empty Context; launch runs build followed by never under scoped. After build completes the launch remains suspended, and interruption exits scoped so its scope close runs registered finalizers before the launch completes.

Evidence: [packages/effect/src/Layer.ts#L1133-L1134](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Layer.ts#L1133-L1134), [packages/effect/src/Layer.ts#L2255-L2256](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Layer.ts#L2255-L2256), [packages/effect/src/internal/effect.ts#L4220-L4239](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4220-L4239), [packages/effect/src/internal/effect.ts#L4035-L4057](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4035-L4057)

**Port boundary.** The layer's build effect must return after arranging the worker; an effectDiscard wrapping a never-returning acquisition remains in build rather than reaching launch's own never.

**Direct prerequisites (dependent → prerequisite):**

- `effna-services-build`: launch builds the effectDiscard layer before entering the never effect.

Also needed via an existing prerequisite path: `effna-scope-drain` — The enclosing scope must await release when interrupted before launch terminates.

### effna-services-dynamic

[Acquire layers by key and replace live service generations](../strata/services.md#effna-services-dynamic)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

LayerMap.make creates an RcMap whose keyed lookup builds the selected layer with a captured memo map in the entry scope. Its contextEffect delegates to RcMap.get and invalidate to RcMap.invalidate. RcMap removes the keyed entry immediately on invalidation; outstanding borrowers retain it until their final release, while a later get creates a new entry for that key.

Evidence: [packages/effect/src/LayerMap.ts#L184-L211](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/LayerMap.ts#L184-L211), [packages/effect/src/RcMap.ts#L346-L399](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/RcMap.ts#L346-L399), [packages/effect/src/RcMap.ts#L638-L651](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/RcMap.ts#L638-L651)

**Port boundary.** Important identity caveat: LayerMap reuses a memo map; if lookup returns the same Layer instance, an old still-borrowed memoized layer may be shared by the fresh RcMap entry. RcMap entry invalidation alone does not prove a distinct service generation for that case; test acceptance against actual layer identity/fresh semantics.

**Direct prerequisites (dependent → prerequisite):**

- `effna-scope-lease`: Keyed ref-counted scopes keep an invalidated old entry alive for existing borrowers while removing it from future RcMap lookup.

- `effna-services-build`: Each keyed lookup builds the selected layer into the entry's scope.

### effna-services-managed

[Reuse and dispose a layer-backed imperative runtime](../strata/services.md#effna-services-managed)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

ManagedRuntime.make creates a memo map, owner scope and separate layer/fiber subscopes. contextEffect starts buildFiber only when absent, then all callers await it and successful context is cached. disposeEffect marks disposal uninterruptibly, replaces contextEffect with a defect, clears cachedContext, closes the owner scope and completes a deferred; later disposers await it. Run methods use cached context or the contextEffect bridge, so post-disposal access cannot rebuild normally.

Evidence: [packages/effect/src/ManagedRuntime.ts#L325-L345](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ManagedRuntime.ts#L325-L345), [packages/effect/src/ManagedRuntime.ts#L359-L393](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ManagedRuntime.ts#L359-L393), [packages/effect/src/ManagedRuntime.ts#L401-L428](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ManagedRuntime.ts#L401-L428), [packages/effect/src/ManagedRuntime.ts#L450-L453](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ManagedRuntime.ts#L450-L453)

**Port boundary.** An explicitly passed memo map may share builds outside this runtime; default make allocates a fresh one. Disposal also has self-deadlock exemptions for managed disposing fibers, not just a simple global boolean.

**Direct prerequisites (dependent → prerequisite):**

- `effna-services-build`: The shared build fiber constructs the layer into layerScope using buildWithMemoMap.

Also needed via an existing prerequisite path: `effna-fiber-observe` — Concurrent callers await the same build fiber rather than constructing independently.

Also needed via an existing prerequisite path: `effna-scope-nested` — Disposal closes owned scopes, interrupts managed fibers and waits for their resource releases.

### effna-services-batch

[Batch external requests and return results to the right requesters](../strata/services.md#effna-services-batch)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Effect.request creates a callback entry and addEntry queues it in a resolver/batch-key pending batch, retaining a completion callback per requester. RequestResolver.withCache preCheck indexes equal request values: the first entry goes to the resolver, subsequent equal entries join its pending array, and first completion fans the same Exit to each. A custom runAll must associate backend results with entries, including completing a missing id as an explicit failure; batch onExit defects any entry the resolver forgot to complete so nobody hangs.

Evidence: [packages/effect/src/internal/request.ts#L43-L52](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/request.ts#L43-L52), [packages/effect/src/internal/request.ts#L117-L151](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/request.ts#L117-L151), [packages/effect/src/internal/request.ts#L158-L198](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/request.ts#L158-L198), [packages/effect/src/RequestResolver.ts#L1196-L1244](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/RequestResolver.ts#L1196-L1244), [packages/effect/src/RequestResolver.ts#L1246-L1255](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/RequestResolver.ts#L1246-L1255), [packages/effect/src/Request.ts#L472-L478](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Request.ts#L472-L478)

**Port boundary.** Deduplication is not automatic in plain batching; withCache is an optional equality-based wrapper. fromFunctionBatched associates results by position, not id, so out-of-order responses require explicit key matching in a custom resolver. Uncompleted entries become defects, not automatically a domain-specific not-found.

**Direct prerequisites (dependent → prerequisite):**

- `effna-fiber-async`: Each request suspends with a callback and completes or removes its own waiting entry on interruption.

### effna-services-recover

[Recover layer build failures without losing sharing or old releases](../strata/services.md#effna-services-recover)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Layer.catchTag wraps self.build with effect.catchTag and builds a matching fallback using the same memo map and scope. Ordinary fromBuild establishes a child scope and closes it in onExit before the failed build returns, so the catch observes failure after branch cleanup. An unmatched tag bypasses the handler and propagates.

Evidence: [packages/effect/src/Layer.ts#L360-L371](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Layer.ts#L360-L371), [packages/effect/src/Layer.ts#L1993-L2013](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Layer.ts#L1993-L2013), [packages/effect/src/internal/effect.ts#L3046-L3055](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L3046-L3055)

**Port boundary.** The cleanup guarantee follows the fromBuild wrapper of the failing branch; fromBuildUnsafe deliberately omits that wrapper, so it cannot be assumed for arbitrary custom unsafe layers. Shared memoized dependencies can remain live while other observers own them.

**Direct prerequisites (dependent → prerequisite):**

- `effna-services-build`: Recovery wraps the layer build and uses the same build scope/memo map for its fallback.

Also needed via an existing prerequisite path: `effna-scope-nested` — The failed ordinary build's child scope closes before its failure reaches the fallback.


## Time, repetition and retry policy

### effna-time-clock

[Represent elapsed time and sleep against an injectable clock](../strata/time.md#effna-time-clock)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Effect.sleep looks up ClockRef in the current fiber. Live Clock.sleep converts Duration to milliseconds, schedules a timer and returns clearTimeout as interruption cleanup. TestClock.sleep inserts a per-waiter latch in deadline order under acquireUseRelease; cancellation removes only that entry. Advancing pops eligible deadlines and wakes each latch. Duration.nanos stores nanoseconds and toNanosUnsafe preserves a Nanos payload or rounds milliseconds to nanos.

Evidence: [packages/effect/src/internal/effect.ts#L6401-L6432](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L6401-L6432), [packages/effect/src/internal/effect.ts#L6477-L6483](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L6477-L6483), [packages/effect/src/testing/TestClock.ts#L329-L355](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/testing/TestClock.ts#L329-L355), [packages/effect/src/testing/TestClock.ts#L470-L483](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/testing/TestClock.ts#L470-L483), [packages/effect/src/Duration.ts#L730-L730](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Duration.ts#L730-L730), [packages/effect/src/Duration.ts#L1051-L1061](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Duration.ts#L1051-L1061)

**Port boundary.** Nanosecond Duration representation does not imply nanosecond timer scheduling: both live and test sleep convert to millisecond numbers. A native cancellable timer queue and unit conversion suffice without general recurrence machinery.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-time-calendar

[Compute zoned calendar instants and next cron occurrences](../strata/time.md#effna-time-calendar)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

setZoneNamed resolves a named zone and calls setZone, which by default constructs a zoned value using the original epoch milliseconds. Cron.next calls stepCron/searchCron; the search interprets wall candidates in the named zone, resolves gaps and overlaps according to disambiguation and rejects candidates on the wrong side of the input instant. Preserve instant identity on presentation and zone-aware wall-time search over DST transitions.

Evidence: [packages/effect/src/internal/dateTime.ts#L380-L395](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/dateTime.ts#L380-L395), [packages/effect/src/internal/dateTime.ts#L515-L529](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/dateTime.ts#L515-L529), [packages/effect/src/Cron.ts#L869-L871](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Cron.ts#L869-L871), [packages/effect/src/Cron.ts#L902-L905](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Cron.ts#L902-L905), [packages/effect/src/Cron.ts#L937-L967](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Cron.ts#L937-L967)

**Port boundary.** adjustForTimeZone=true intentionally reinterprets wall time and can change the instant; it is not the default zone conversion. A native timezone database and wall-time occurrence search can supply this without an injectable clock.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-time-steps

[Compose recurrence limits, delays and stateful step output](../strata/time.md#effna-time-steps)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Schedule.fromStepWithMetadata allocates metadataFn inside the step-producing effect, creating fresh counters on each evaluation. metadataFn increments attempt at each step; recurs(times) applies a while predicate attempt <= times to forever, and spaced returns the configured duration with its counter output. toStep exposes a per-driver step, while toStepWithMetadata additionally uses the selected Clock and sleeps each returned duration.

Evidence: [packages/effect/src/Schedule.ts#L262-L284](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Schedule.ts#L262-L284), [packages/effect/src/Schedule.ts#L319-L329](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Schedule.ts#L319-L329), [packages/effect/src/Schedule.ts#L358-L368](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Schedule.ts#L358-L368), [packages/effect/src/Schedule.ts#L399-L414](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Schedule.ts#L399-L414), [packages/effect/src/Schedule.ts#L1211-L1212](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Schedule.ts#L1211-L1212), [packages/effect/src/Schedule.ts#L1241-L1244](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Schedule.ts#L1241-L1244)

**Port boundary.** Driving a raw step and inspecting its requested delay needs no actual clock sleep; automatic sleeping is optional effna-time-clock integration. A freshly evaluated step is essential; repeatedly invoking one extracted step intentionally shares its counter.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-time-retry

[Drive retry on failure and repeat on success](../strata/time.md#effna-time-retry)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

retry selects a policy and retryOrElse allocates a fresh metadata-aware step. It executes self first, catches only findRecoverableError, feeds the error to the schedule and loops after the step's delay; Done invokes the fallback with the last error. recurs(2) permits two subsequent attempts. repeatOrElse instead runs self, feeds successful values to the schedule and continues on step success. findRecoverableError rejects causes containing defects, preventing retry of a typed failure combined with a cleanup defect.

Evidence: [packages/effect/src/internal/schedule.ts#L25-L45](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/schedule.ts#L25-L45), [packages/effect/src/internal/schedule.ts#L59-L79](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/schedule.ts#L59-L79), [packages/effect/src/internal/schedule.ts#L169-L175](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/schedule.ts#L169-L175), [packages/effect/src/internal/effect.ts#L177-L200](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L177-L200), [packages/effect/src/Schedule.ts#L1211-L1212](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Schedule.ts#L1211-L1212)

**Port boundary.** A no-delay recurs policy needs no timer; delayed schedules additionally use effna-time-clock. Defect election and recovery discrimination are semantic requirements even if the complete Cause API is represented differently.

**Direct prerequisites (dependent → prerequisite):**

- `effna-time-steps`: The retry and repeat drivers use the recurrence step to decide whether another attempt is permitted.

### effna-time-deadline

[Race work against a deadline and settle loser cleanup](../strata/time.md#effna-time-deadline)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

timeoutOrElse uses timeoutOption; timeoutOption races work mapped to Some against sleep mapped to None using raceFirst. The race selects the first Exit, interrupts losers immediately and installs a parent onExit finalizer to interrupt and await remaining loser fibers; callback single-winner behavior prevents late timer completion replacing the result. Masked loser work can delay that finalizer until it becomes interruptible or finishes.

Evidence: [packages/effect/src/internal/effect.ts#L3945-L3957](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L3945-L3957), [packages/effect/src/internal/effect.ts#L3990-L4009](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L3990-L4009), [packages/effect/src/internal/effect.ts#L1745-L1793](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L1745-L1793), [packages/effect/src/internal/effect.ts#L1208-L1236](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L1208-L1236)

**Port boundary.** If masked work does not finish or restore interruptibility, timeout can remain pending indefinitely; the deadline determines the winner, not a hard bound on cleanup latency.

**Direct prerequisites (dependent → prerequisite):**

- `effna-program-race`: timeoutOption delegates winner election and loser interruption/await to raceFirst.

- `effna-time-clock`: The timeout competitor sleeps on the injected Clock and is cancellable when work wins.

### effna-time-random

[Provide replaceable randomness and deterministic seeded draws](../strata/time.md#effna-time-random)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Random.next obtains the currently installed Random service from the fiber and calls nextDoubleUnsafe. withSeed suspends creation of ISAAC_CSPRNG(seed) and provides that new generator to the body; each creation allocates separate memory, result arrays and counters before seeding. Two separately installed equal seeds therefore start equal independent sequences.

Evidence: [packages/effect/src/Random.ts#L73-L76](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Random.ts#L73-L76), [packages/effect/src/Random.ts#L98-L98](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Random.ts#L98-L98), [packages/effect/src/Random.ts#L316-L322](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Random.ts#L316-L322), [packages/effect/src/Random.ts#L335-L346](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Random.ts#L335-L346)

**Port boundary.** The property needs separate seeded PRNG state plus injection, not a scheduler or clock. Copies of a context that point to the same already-created generator intentionally share mutable state; withSeed creates a new generator per evaluation.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-time-plan

[Observe attempt metadata and apply provider fallback limits](../strata/time.md#effna-time-plan)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

withExecutionPlan suspends per-run state, iterates plan steps, provides the current step's layer to each attempt and updates CurrentMetadata with a global attempt and current step index before instrumentation. makeEventEmitter snapshots that metadata at begin, increments per-step attempts, and end emits success or failure with the same snapshot and elapsed monotonic duration. Failed step results feed the next step through its retry schedule; success ends the loop.

Evidence: [packages/effect/src/internal/executionPlan.ts#L28-L82](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/executionPlan.ts#L28-L82), [packages/effect/src/internal/executionPlan.ts#L131-L187](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/executionPlan.ts#L131-L187), [packages/effect/src/internal/executionPlan.ts#L191-L216](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/executionPlan.ts#L191-L216)

**Port boundary.** Events carry stepIndex, global attempt and stepAttempt, not a provider object or name; identifying the provider requires mapping the index back to the plan. Event handler failures are ignored. Monotonic timing is a smaller clock dependency than the full virtual timer acceptance.

**Direct prerequisites (dependent → prerequisite):**

- `effna-services-build`: Each actual attempt is supplied the current step's provider layer via internalLayer.provide.

- `effna-time-retry`: Per-step attempt and fallback limits are implemented with internalSchedule.retry and scheduleFromStep.


## Shared state and fiber coordination

### effna-coord-refs

[Commit atomic modifications, serializing effectful writers](../strata/coord.md#effna-coord-refs)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

SynchronizedRef.makeUnsafe pairs a backing Ref with a one-permit semaphore. modifyEffect takes that permit, reads inside a suspended effect and writes only in Effect.map on success. withPermit masks acquisition/release and restores the user effect, releasing on exit, so a failing first modifier leaves the old value for the next admitted modifier. Plain Ref.modify instead performs its synchronous read/compute/write in one effect step.

Evidence: [packages/effect/src/SynchronizedRef.ts#L69-L74](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SynchronizedRef.ts#L69-L74), [packages/effect/src/SynchronizedRef.ts#L320-L333](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SynchronizedRef.ts#L320-L333), [packages/effect/src/Ref.ts#L473-L481](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Ref.ts#L473-L481), [packages/effect/src/Semaphore.ts#L372-L388](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Semaphore.ts#L372-L388)

**Port boundary.** A native async mutex with cancellation-safe release and a cell suffices, without exposing the entire weighted semaphore API. This is not a multi-object transaction, and it cannot undo mutation performed inside the user's callback on a mutable referenced object.

**Direct prerequisites (dependent → prerequisite):**

- `effna-coord-permits`: The pinned effectful modifier serializes its read, effect and success-only commit using a one-permit withPermit, whose release-on-failure lets the next writer proceed.

### effna-coord-publish-state

[Publish committed state updates alongside a consistent initial snapshot](../strata/coord.md#effna-coord-publish-state)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

SubscriptionRef.make initializes an unbounded PubSub with replay one, publishes the initial state, and serializes writers using a semaphore. Successful modifyEffect calls setUnsafe, which assigns state and publishes synchronously in the same step. changes creates a Stream.fromPubSub; subscription creates its live cursor and replay window together, and take drains that window before live items. Subscription racing a commit therefore observes the replayed old value plus live update, or the new replayed value, without a gap between subscription and observation.

Evidence: [packages/effect/src/SubscriptionRef.ts#L116-L124](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SubscriptionRef.ts#L116-L124), [packages/effect/src/SubscriptionRef.ts#L166-L166](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SubscriptionRef.ts#L166-L166), [packages/effect/src/SubscriptionRef.ts#L259-L262](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SubscriptionRef.ts#L259-L262), [packages/effect/src/SubscriptionRef.ts#L521-L538](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SubscriptionRef.ts#L521-L538), [packages/effect/src/Stream.ts#L1225-L1225](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Stream.ts#L1225-L1225), [packages/effect/src/Channel.ts#L1669-L1670](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Channel.ts#L1669-L1670), [packages/effect/src/PubSub.ts#L1259-L1269](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/PubSub.ts#L1259-L1269), [packages/effect/src/PubSub.ts#L1327-L1344](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/PubSub.ts#L1327-L1344), [packages/effect/src/PubSub.ts#L1690-L1705](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/PubSub.ts#L1690-L1705), [packages/effect/src/PubSub.ts#L2963-L2974](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/PubSub.ts#L2963-L2974)

**Port boundary.** An atomic register-and-snapshot operation plus per-subscriber update queues is an alternative; bounded lag/backpressure is not required here because this PubSub is unbounded. changes constructs a lazy stream: the subscription boundary is when it runs, not when changes is called. effna-coord-refs overlaps writer serialization but is not called by this implementation.

**Direct prerequisites (dependent → prerequisite):**

- `effna-coord-fanout`: The pinned implementation supplies the snapshot and later updates through replay-one PubSub subscription and a live per-subscriber cursor.

### effna-coord-deferred

[Let multiple fibers await one completion](../strata/coord.md#effna-coord-deferred)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Deferred.await checks the stored effect or registers its resume callback; cancellation removes only that callback. fail delegates through done to the one-shot completion path. doneUnsafe refuses a second completion, stores the first effect, detaches the entire waiter array before resuming it, and makes later awaiters run the stored failure. Detaching before callbacks prevents reentrant cleanup from skipping waiters.

Evidence: [packages/effect/src/Deferred.ts#L124-L128](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Deferred.ts#L124-L128), [packages/effect/src/Deferred.ts#L180-L193](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Deferred.ts#L180-L193), [packages/effect/src/Deferred.ts#L363-L366](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Deferred.ts#L363-L366), [packages/effect/src/Deferred.ts#L400-L403](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Deferred.ts#L400-L403), [packages/effect/src/Deferred.ts#L881-L895](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Deferred.ts#L881-L895)

**Port boundary.** A one-shot cell holding an exit and a cancellable waiter set is sufficient. completeWith can store an effect rather than a memoized exit, but the requested fail path stores an Exit failure.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-coord-latch

[Open, close or release current latch waiters](../strata/coord.md#effna-coord-latch)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Latch.release calls scheduleUnsafe only when closed; scheduleUnsafe moves the current waiter list into a scheduled list and clears the live list without changing _isOpen. await checks _isOpen and otherwise registers in the new list, with cancellation cleanup in either list. Thus a newcomer remains blocked even if released old waiters have not yet run; open explicitly sets the flag before scheduling.

Evidence: [packages/effect/src/Latch.ts#L164-L164](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Latch.ts#L164-L164), [packages/effect/src/Latch.ts#L267-L267](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Latch.ts#L267-L267), [packages/effect/src/internal/effect.ts#L5933-L5964](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L5933-L5964), [packages/effect/src/internal/effect.ts#L5977-L6004](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L5977-L6004)

**Port boundary.** A closed/open bit plus detachable cancellable waiter set is sufficient; release is a notification for current waiters, not a permit transfer or permanent opening.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-coord-permits

[Bound work by permits and return permits on all exits](../strata/coord.md#effna-coord-permits)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Semaphore.takePermits queues a waiter and registers exit cleanup; cancellation removes it and triggers another eligibility scan. A wake merely signals readiness: on resumption the waiter rechecks firstAvailableWaiter and increments taken only at acquisition. withPermits wraps the holder in an on-exit release under an interruption mask. On failure the single held permit is subtracted once and the next live fitting waiter can acquire it, without reserving it twice during wakeup.

Evidence: [packages/effect/src/Semaphore.ts#L241-L288](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Semaphore.ts#L241-L288), [packages/effect/src/Semaphore.ts#L291-L305](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Semaphore.ts#L291-L305), [packages/effect/src/Semaphore.ts#L328-L353](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Semaphore.ts#L328-L353), [packages/effect/src/Semaphore.ts#L372-L388](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Semaphore.ts#L372-L388)

**Port boundary.** Native cancellation-aware semaphore or a protected counter and waiter set suffices. Weighted requests may overtake an earlier request that does not fit; strict FIFO is not guaranteed. Manual release is separate and must not be combined with automatic withPermits release.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-coord-queue

[Offer and take with bounded admission, overflow strategies and cancellable waiters](../strata/coord.md#effna-coord-queue)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

offer tries offerUnsafe; a full suspend queue registers an ordered offer entry whose cancellation cleanup deletes it. take removes the buffered item then releaseCapacity moves the next entry's message into the queue before resuming that producer, so a cancelled earlier producer cannot be admitted and wakeup is not the transfer point. For a full positive-capacity queue, sliding evicts the oldest and admits the new message, whereas dropping returns false and retains the existing item.

Evidence: [packages/effect/src/Queue.ts#L692-L705](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Queue.ts#L692-L705), [packages/effect/src/Queue.ts#L749-L771](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Queue.ts#L749-L771), [packages/effect/src/Queue.ts#L1513-L1514](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Queue.ts#L1513-L1514), [packages/effect/src/Queue.ts#L1647-L1665](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Queue.ts#L1647-L1665), [packages/effect/src/Queue.ts#L2087-L2103](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Queue.ts#L2087-L2103), [packages/effect/src/Queue.ts#L2126-L2164](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Queue.ts#L2126-L2164)

**Port boundary.** A bounded buffer and cancellation-safe admission waitlist suffice without a public semaphore. Taker wakeups are readiness notifications and retry, while a pending offer is admitted into the buffer before its producer resumes.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-coord-end

[Distinguish closing, draining and abrupt queue termination](../strata/coord.md#effna-coord-end)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

end calls failCauseUnsafe with Done; if messages or previously parked offers remain it enters Closing and wakes batch takers. takeN delegates to takeBetween; canTake lowers the minimum to one while closing and takeBetweenUnsafe returns the remainder, finalizing after the last accepted item is delivered. shutdownUnsafe instead clears buffered messages, finalizes immediately and resumes pending producers as unoffered. Preserve the difference between draining termination and abrupt discard.

Evidence: [packages/effect/src/Queue.ts#L1006-L1022](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Queue.ts#L1006-L1022), [packages/effect/src/Queue.ts#L1067-L1067](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Queue.ts#L1067-L1067), [packages/effect/src/Queue.ts#L1228-L1238](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Queue.ts#L1228-L1238), [packages/effect/src/Queue.ts#L1415-L1418](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Queue.ts#L1415-L1418), [packages/effect/src/Queue.ts#L1461-L1470](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Queue.ts#L1461-L1470), [packages/effect/src/Queue.ts#L2039-L2055](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Queue.ts#L2039-L2055), [packages/effect/src/Queue.ts#L2067-L2071](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Queue.ts#L2067-L2071), [packages/effect/src/Queue.ts#L2126-L2138](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Queue.ts#L2126-L2138)

**Port boundary.** A queue state machine can implement this without separate public overflow strategies. In the pinned code, offers already parked before end remain in Closing and can be admitted as capacity becomes free; new offers are refused. Shutdown of a Closing queue retains its existing terminal exit rather than always using interruption.

**Direct prerequisites (dependent → prerequisite):**

- `effna-coord-queue`: Closing and shutdown operate on the queue's buffered messages, pending offers and takeBetween waiters; the acceptance requires draining that same admission state.

### effna-coord-fanout

[Broadcast to independent subscribers with bounded lag and replay](../strata/coord.md#effna-coord-fanout)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

PubSub.publish invokes the bounded backing store and delegates a full result to BackPressureStrategy, which queues the publisher and retries when space appears. Each stored message records subscriber count; polling decrements only that subscriber's share and frees the slot only when the count reaches zero. Closing the slow subscription's scope invokes unsubscribe, decrements its outstanding shares, and calls onPubSubEmptySpaceUnsafe to admit pending publishers. A still-unread fast subscriber's share keeps its copy alive.

Evidence: [packages/effect/src/PubSub.ts#L1079-L1100](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/PubSub.ts#L1079-L1100), [packages/effect/src/PubSub.ts#L1259-L1292](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/PubSub.ts#L1259-L1292), [packages/effect/src/PubSub.ts#L1731-L1757](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/PubSub.ts#L1731-L1757), [packages/effect/src/PubSub.ts#L1838-L1853](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/PubSub.ts#L1838-L1853), [packages/effect/src/PubSub.ts#L1885-L1899](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/PubSub.ts#L1885-L1899), [packages/effect/src/PubSub.ts#L2583-L2627](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/PubSub.ts#L2583-L2627)

**Port boundary.** Per-subscriber cursors or independent queues and shared bounded admission suffice; a work-stealing queue alone cannot implement multicast. If the fast reader has already consumed a particular item it will not receive it again; the guarantee is no loss of its unread shares. Replay is a separate bounded history and is not exercised by this acceptance.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-coord-partitions

[Restore partially acquired permits and preserve partition progress](../strata/coord.md#effna-coord-partitions)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

PartitionedSemaphore keeps free permits, total outstanding demand and keyed waiter sets. take may reserve the currently free portion and park with entry.permits equal to the remainder; releaseUnsafe allocates pending permits across partition iterator entries, retaining a partially satisfied entry. On interruption callback cleanup removes that entry, subtracts its unsatisfied demand and returns permits minus entry.permits through releaseUnsafe, allowing live requests to progress. The reentrancy guard accumulates releases rather than recursively double-granting.

Evidence: [packages/effect/src/PartitionedSemaphore.ts#L142-L207](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/PartitionedSemaphore.ts#L142-L207), [packages/effect/src/PartitionedSemaphore.ts#L209-L277](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/PartitionedSemaphore.ts#L209-L277), [packages/effect/src/PartitionedSemaphore.ts#L279-L298](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/PartitionedSemaphore.ts#L279-L298)

**Port boundary.** A native allocator with keyed wait queues and explicit partial-reservation rollback suffices; ordinary effna-coord-permits uses a different all-at-once acquisition algorithm and is not called here. The partitions share one total capacity, not independent capacities. Requests exceeding capacity wait forever.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.


## Optimistic multi-object transactions

### effna-stm-journal

[Validate reads and commit grouped writes atomically](../strata/stm.md#effna-stm-journal)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

TxRef.get/modify enter Effect.tx, reusing an enclosing transaction, and journal each ref's observed version and tentative value; modify writes only the journal. The outer tx runs the body, validates every observed version, clears and reruns on conflict, and on success applies all written entries in one synchronous commit step. A failed consistent body clears without committing. Thus overlapping account transfers cannot commit a stale read or publish only one journaled write.

Evidence: [packages/effect/src/TxRef.ts#L133-L150](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxRef.ts#L133-L150), [packages/effect/src/TxRef.ts#L182-L200](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxRef.ts#L182-L200), [packages/effect/src/TxRef.ts#L270-L274](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxRef.ts#L270-L274), [packages/effect/src/Effect.ts#L16273-L16334](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts#L16273-L16334), [packages/effect/src/Effect.ts#L16347-L16353](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts#L16347-L16353), [packages/effect/src/Effect.ts#L16381-L16398](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts#L16381-L16398)

**Port boundary.** A target may instead use a native transaction primitive with equivalent grouped atomic commit and isolation. Ordinary side effects and in-place mutations of referenced mutable values are not rolled back by the journal; transaction bodies that can rerun must not rely on them occurring once.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-stm-retry

[Suspend transactions on read dependencies and retry after change](../strata/stm.md#effna-stm-retry)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

TxDeferred.await reads its TxRef and signals txRetry when empty. txRetry flags the attempt and interrupts its body; the outer Effect.tx validates the read set and registers the same keyed wake callback on all read refs in one synchronous step. Changed refs schedule callbacks after commit; wake or cancellation removes the registration from all refs, then tx clears the tentative journal and reruns. A tentative sibling increment is therefore not published while parked and is applied only by the successful rerun.

Evidence: [packages/effect/src/TxDeferred.ts#L115-L116](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxDeferred.ts#L115-L116), [packages/effect/src/TxDeferred.ts#L139-L148](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxDeferred.ts#L139-L148), [packages/effect/src/Effect.ts#L16294-L16329](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts#L16294-L16329), [packages/effect/src/Effect.ts#L16356-L16398](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts#L16356-L16398), [packages/effect/src/Effect.ts#L16437-L16443](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts#L16437-L16443)

**Port boundary.** A versioned wait registration with atomic validation and cancellation removal is the essential extension; an ordinary Deferred cannot roll back a sibling write. Retry may wake on any journaled ref, not only the incomplete deferred, and a retry with no read refs has no change to wake it.

**Direct prerequisites (dependent → prerequisite):**

- `effna-stm-journal`: Rollback of the tentative sibling update, read-dependency validation and exactly one successful grouped commit require the transaction journal and its outer commit boundary.

### effna-stm-containers

[Apply container operations inside a rollbackable transaction](../strata/stm.md#effna-stm-containers)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

TxPriorityQueue.fromIterable sorts into a Chunk stored in a TxRef. take reads that chunk, retries if empty, and journals a dropped-head replacement. TxHashMap.set uses TxRef.update to replace its persistent HashMap. Nested Effect.tx calls reuse the outer transaction, so an abort clears both tentative replacements and a later transaction sees the original priority head and map.

Evidence: [packages/effect/src/TxPriorityQueue.ts#L168-L185](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxPriorityQueue.ts#L168-L185), [packages/effect/src/TxPriorityQueue.ts#L424-L433](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxPriorityQueue.ts#L424-L433), [packages/effect/src/TxHashMap.ts#L299-L305](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxHashMap.ts#L299-L305), [packages/effect/src/TxHashMap.ts#L433-L440](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxHashMap.ts#L433-L440), [packages/effect/src/TxRef.ts#L182-L200](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxRef.ts#L182-L200), [packages/effect/src/Effect.ts#L16273-L16280](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts#L16273-L16280), [packages/effect/src/Effect.ts#L16318-L16329](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts#L16318-L16329)

**Port boundary.** Immutable container values in transactional cells suffice; the complete set/chunk/priority collection APIs are not prerequisites for this specific acceptance. Persistent replacement matters: direct mutation of an object shared with committed state would escape rollback.

**Direct prerequisites (dependent → prerequisite):**

- `effna-stm-journal`: Priority removal and map replacement must share the outer journal so failure discards both writes rather than making one visible.

### effna-stm-channels

[Make enqueue, publication and observation atomic with sibling writes](../strata/stm.md#effna-stm-channels)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

TxSubscriptionRef.set delegates to modify, which journals the new ref value and invokes TxPubSub.publish in the same transaction. Publish reads the transactional subscriber list and offers to every subscriber's TxQueue; a full bounded offer invokes txRetry. The outer journal discards every tentative subscriber enqueue and state change on abort or retry, so only a successful attempt publishes one copy per subscriber.

Evidence: [packages/effect/src/TxSubscriptionRef.ts#L201-L221](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxSubscriptionRef.ts#L201-L221), [packages/effect/src/TxSubscriptionRef.ts#L253-L259](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxSubscriptionRef.ts#L253-L259), [packages/effect/src/TxPubSub.ts#L458-L476](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxPubSub.ts#L458-L476), [packages/effect/src/TxPubSub.ts#L594-L601](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxPubSub.ts#L594-L601), [packages/effect/src/TxQueue.ts#L556-L595](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxQueue.ts#L556-L595), [packages/effect/src/Effect.ts#L16318-L16329](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts#L16318-L16329)

**Port boundary.** The pinned implementation composes per-subscriber TxQueue.offer, a subset of effna-stm-tx-queue; one-shot bulk iterable handling is not needed here. A plain nontransactional broadcast invoked inside an attempt would leak phantom events.

**Direct prerequisites (dependent → prerequisite):**

- `effna-stm-retry`: A full bounded subscriber queue parks the publishing transaction on its read dependencies and retries after space changes.

Also needed via an existing prerequisite path: `effna-stm-journal` — Atomic state publication and subscriber enqueues are journaled writes and are all discarded on abort or retry.

### effna-stm-locks

[Acquire permits and reentrant read/write locks transactionally](../strata/stm.md#effna-stm-locks)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

TxReentrantLock.acquireWrite reads the lock's TxRef and identifies the calling fiber; another writer or another fiber's reader causes txRetry, while the owner increments its write count in a replacement state. releaseWriteFor decrements the owner's count and clears the writer only at zero. A competing transaction awakened by the first release rereads the still-held writer and retries; interrupted parked transactions have no committed count changes and their dependency registrations are removed.

Evidence: [packages/effect/src/TxReentrantLock.ts#L115-L122](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxReentrantLock.ts#L115-L122), [packages/effect/src/TxReentrantLock.ts#L209-L245](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxReentrantLock.ts#L209-L245), [packages/effect/src/TxReentrantLock.ts#L337-L350](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxReentrantLock.ts#L337-L350), [packages/effect/src/TxReentrantLock.ts#L367-L368](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxReentrantLock.ts#L367-L368), [packages/effect/src/Effect.ts#L16356-L16378](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts#L16356-L16378)

**Port boundary.** A transactional owner/count state and retry support suffice for the acceptance; TxSemaphore is a separate interface not exercised. Manual acquireWrite requires matching releaseWrite; scoped writeLock registers an acquisition finalizer (TxReentrantLock.ts#L439-L445).

**Direct prerequisites (dependent → prerequisite):**

- `effna-stm-retry`: A competing writer retries based on the lock ref and is woken after releases, rechecking ownership before entering.

Also needed via an existing prerequisite path: `effna-stm-journal` — The owner and recursion count are replaced as one transactional ref state, so interrupted attempts do not commit lock counts.

### effna-stm-tx-queue

[Retry bounded offers without consuming a one-shot input twice](../strata/stm.md#effna-stm-tx-queue)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

TxQueue.offerAll immediately snapshots its iterable into valuesArray when the operation is constructed, then its transactional effect iterates that array in order calling offer. Each offer checks the transactional queue state and size, appends to TxChunk if space exists, or invokes txRetry when full. The outer transaction discards all tentative appends on retry or abort and replays the captured array once per attempt; only a successful commit makes the ordered batch visible.

Evidence: [packages/effect/src/TxQueue.ts#L371-L384](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxQueue.ts#L371-L384), [packages/effect/src/TxQueue.ts#L556-L595](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxQueue.ts#L556-L595), [packages/effect/src/TxQueue.ts#L625-L645](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxQueue.ts#L625-L645), [packages/effect/src/TxQueue.ts#L681-L710](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxQueue.ts#L681-L710), [packages/effect/src/Effect.ts#L16318-L16329](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts#L16318-L16329), [packages/effect/test/TxQueue.test.ts#L253-L270](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/TxQueue.test.ts#L253-L270)

**Port boundary.** Important acceptance limits: snapshotting is at offerAll construction, not automatically outside an enclosing retried generator. If the generator calls offerAll anew on each attempt with the same exhausted one-shot iterator, later attempts see no items; construct the operation once outside the rerun. The entire offered batch must fit simultaneously in capacity, otherwise atomic retries cannot expose a partial batch for consumers to drain. The cited upstream test uses one input and constructs offer before forking.

**Direct prerequisites (dependent → prerequisite):**

- `effna-stm-retry`: A full bounded offer waits on the queue's read refs and retries after a take commits capacity.

Also needed via an existing prerequisite path: `effna-stm-journal` — All tentative appends must roll back together on failed attempts, then commit atomically in order.


## Pull, Channel, Stream and Sink

### effna-flow-end

[Carry end values separately from ordinary failure across a pull boundary](../strata/flow.md#effna-flow-end)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

A pull is an effect: successful evaluation yields an element, while Cause.done carries the completion value as a failure reason. Pull.catchDone uses filterDoneLeftover, whose filterDone scans every reason: a Done plus any non-interrupt failure strips Done and propagates the rest, while Done alone (possibly with interruption) recovers its value. Preserve the entire mixed cause rather than using the weaker any-Done predicate.

Evidence: [packages/effect/src/Pull.ts#L165-L177](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Pull.ts#L165-L177), [packages/effect/src/Pull.ts#L195-L195](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Pull.ts#L195-L195), [packages/effect/src/Pull.ts#L238-L255](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Pull.ts#L238-L255), [packages/effect/src/Pull.ts#L324-L330](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Pull.ts#L324-L330), [packages/effect/src/Pull.ts#L354-L356](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Pull.ts#L354-L356)

**Port boundary.** A tagged outcome plus structured causes suffices; no stream, channel, or scheduler capability is intrinsically required. This implementation treats Done mixed solely with interruption as completion, not every mixed cause as failure.

**Direct prerequisites (dependent → prerequisite):**

- `effna-outcome-reasons`: Pull.filterDone must remove a Done reason while propagating the other failure from a mixed cause. One end-or-error discriminator loses information.

### effna-flow-pipe

[Compose scoped pull transformations and encode or decode channel elements](../strata/flow.md#effna-flow-pipe)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Channel.pipeTo builds the upstream transform under the shared scope and passes its pull to the downstream transform, rather than draining upstream eagerly. Channel.map applies Effect.map to each successful pull, leaving failure untouched. runHead requests one pull and signals Done; its enclosing run scope must close to release the upstream. Preserve pull laziness and close on early completion.

Evidence: [packages/effect/src/Channel.ts#L350-L367](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Channel.ts#L350-L367), [packages/effect/src/Channel.ts#L2070-L2080](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Channel.ts#L2070-L2080), [packages/effect/src/Channel.ts#L7040-L7048](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Channel.ts#L7040-L7048), [packages/effect/src/Channel.ts#L7703-L7724](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Channel.ts#L7703-L7724), [packages/effect/src/Channel.ts#L8486-L8499](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Channel.ts#L8486-L8499)

**Port boundary.** A scoped demand-driven pull protocol is sufficient; effna-flow-end and effna-flow-lifetime describe related completion and cleanup behaviors, not necessarily prerequisite public modules. ChannelSchema encoding is outside this acceptance case. Early downstream completion need not close upstream immediately until the surrounding execution scope closes.

**Direct prerequisites (dependent → prerequisite):**

- `effna-scope-drain`: runHead returns without exhausting upstream; releasing the gated source depends on the enclosing run scope running the registered finalizer on early exit.

### effna-flow-source

[Lift iterables, paginated effects and callback sources into demand-driven streams](../strata/flow.md#effna-flow-source)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Stream.paginate creates per-run state and a suspended pull; each invocation calls f(state), updates next state or marks done, and emits a nonempty page. Empty pages are skipped recursively before a single successful pull. Stream.callback delegates to Channel.callbackArray; asyncQueue installs queue shutdown in the scope and runs registration in a scoped fiber. Callback code must register its own source-release finalizer; after queue shutdown offerUnsafe rejects later values.

Evidence: [packages/effect/src/Stream.ts#L725-L731](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Stream.ts#L725-L731), [packages/effect/src/Stream.ts#L999-L1007](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Stream.ts#L999-L1007), [packages/effect/src/Stream.ts#L1573-L1594](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Stream.ts#L1573-L1594), [packages/effect/src/Channel.ts#L475-L493](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Channel.ts#L475-L493), [packages/effect/src/Channel.ts#L548-L555](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Channel.ts#L548-L555), [packages/effect/src/Channel.ts#L791-L815](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Channel.ts#L791-L815), [packages/effect/src/Queue.ts#L749-L751](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Queue.ts#L749-L751)

**Port boundary.** Demand, scoped interruption, finalizer registration and a queue suffice; no full buffering/broadcast API is necessary. The no-second-request claim assumes the first page is nonempty and is consumed without a subsequent pull; empty pages cause more requests within the same pull. Callback registration is responsible for unregistering the external source.

**Direct prerequisites (dependent → prerequisite):**

- `effna-scope-drain`: Interrupting the callback stream has to run the upstream source's registered release; abandoning the consumer alone leaves the listener live.

### effna-flow-elements

[Transform, filter, flatten and deduplicate elements across batch boundaries](../strata/flow.md#effna-flow-elements)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

changesWith retains first and last in per-transform state outside the pull callback, suppressing equal adjacent items even across arrays and pulling again when an entire array is filtered. Stream.mapEffect flattens batches then invokes Channel.mapEffect; the ordered concurrent path starts workers but enqueues their joins in input order, and a separate fiber takes and joins them sequentially before emitting. Preserve state across batches and ordered observation despite concurrent work.

Evidence: [packages/effect/src/Stream.ts#L1959-L1972](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Stream.ts#L1959-L1972), [packages/effect/src/Stream.ts#L9800-L9822](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Stream.ts#L9800-L9822), [packages/effect/src/Channel.ts#L2207-L2210](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Channel.ts#L2207-L2210), [packages/effect/src/Channel.ts#L2287-L2327](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Channel.ts#L2287-L2327)

**Port boundary.** A previous-value slot and ordered queue of join handles suffice; unordered:true deliberately changes the ordering guarantee. Queue and fibers need not be exposed as a separate coarse stream-buffer capability.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-flow-buffer

[Buffer, broadcast and group streams with bounded backpressure](../strata/flow.md#effna-flow-buffer)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Channel.buffer constructs a capacity-limited queue, forks a loop that pulls then offers, and returns Queue.take; suspend strategy blocks offers at capacity, so producer lead is bounded (including an in-flight value). Stream.broadcastN creates every subscription before forking the source publisher; each branch closes its own subscription scope on exit, releasing that branch's backpressure while others continue. Preserve shutdown and branch-specific unsubscribe.

Evidence: [packages/effect/src/Channel.ts#L7310-L7331](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Channel.ts#L7310-L7331), [packages/effect/src/Channel.ts#L7342-L7346](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Channel.ts#L7342-L7346), [packages/effect/src/Stream.ts#L9265-L9275](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Stream.ts#L9265-L9275), [packages/effect/src/Stream.ts#L9345-L9364](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Stream.ts#L9345-L9364)

**Port boundary.** Bounded suspending queue and a scoped multicast primitive suffice; dropping, sliding and unbounded policies do not provide the stated lossless bounded-backpressure guarantee. Source may already have pulled one value while blocked offering.

**Direct prerequisites (dependent → prerequisite):**

- `effna-coord-fanout`: broadcastN has a distinct subscription per branch; releasing a lagging branch must release its backpressure while preserving delivery to the surviving subscriber.

- `effna-coord-queue`: Bounded Channel.buffer suspends its producer on offer until take creates capacity; otherwise the gated-consumer test does not bound source lead.

### effna-flow-merge

[Merge, zip, race and switch live producers with explicit halt policy](../strata/flow.md#effna-flow-merge)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Stream.switchMap delegates to Channel.switchMap, which maps children and calls mergeAll with switch enabled and default concurrency one. mergeAll obtains the next child, interrupts the oldest active worker and closes its child scope before forking its replacement. zipWith tracks per-batch cursors, pairs only min remaining counts, and zipWithArray saves unmatched arrays until the other pull arrives; end of either pull prevents a trailing pair.

Evidence: [packages/effect/src/Stream.ts#L2411-L2437](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Stream.ts#L2411-L2437), [packages/effect/src/Channel.ts#L6383-L6389](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Channel.ts#L6383-L6389), [packages/effect/src/Channel.ts#L6504-L6557](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Channel.ts#L6504-L6557), [packages/effect/src/Stream.ts#L3521-L3540](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Stream.ts#L3521-L3540), [packages/effect/src/Stream.ts#L3613-L3645](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Stream.ts#L3613-L3645)

**Port boundary.** Scoped fibers and cancellation, paired pulls and cursors suffice without a general broadcast implementation. A gated finalizer delays replacement: Fiber.interrupt waits. Upstream intentionally discards replaced-worker finalizer failures, so do not infer propagation of those failures from this acceptance.

**Direct prerequisites (dependent → prerequisite):**

- `effna-fiber-observe`: Switching interrupts and waits for the prior worker before replacement. Requesting cancellation while its async finalizer still runs is not that completion cut.

### effna-flow-window

[Group, aggregate and rate-limit by count or time](../strata/flow.md#effna-flow-window)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

grouped uses chunks(rechunk): rechunk accumulates across pulls, emits at the count, and on any terminal cause emits a pending short chunk once while saving the cause for the next pull. groupedWithin instead passes Sink.take(count) and Schedule.spaced to aggregateWithin. Its zero-capacity buffer coordinates a scoped producer, first input opens the timer latch, a scheduled marker ends the current sink input, and leftover is fed before further upstream pulls. Preserve the timer-start boundary and final partial emission.

Evidence: [packages/effect/src/Stream.ts#L7513-L7558](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Stream.ts#L7513-L7558), [packages/effect/src/Stream.ts#L8682-L8688](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Stream.ts#L8682-L8688), [packages/effect/src/Stream.ts#L8720-L8735](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Stream.ts#L8720-L8735), [packages/effect/src/Stream.ts#L9190-L9230](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Stream.ts#L9190-L9230), [packages/effect/src/Stream.ts#L9233-L9262](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Stream.ts#L9233-L9262)

**Port boundary.** A dedicated count/timer accumulator could implement the same behavior without a public sink API; effna-flow-stream-time shares clock primitives but debounce is not a prerequisite. rechunk flushes pending elements even before propagating a non-Done error, not only normal end.

**Direct prerequisites (dependent → prerequisite):**

- `effna-flow-consume`: The pinned groupedWithin directly uses Sink.take to stop at the count and returns its leftover to the next aggregation; the timer may also terminate the sink early.

- `effna-time-clock`: The groupedWithin acceptance explicitly advances time before the count threshold. The clock-driven marker ends the current sink input independently of further elements.

### effna-flow-lifetime

[Scope stream acquisition, recovery and interruption around each run](../strata/flow.md#effna-flow-lifetime)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Channel.scoped provides a forked scope to acquisition and pull; fromTransformBracket closes that scope on pull termination using doneExitFromCause, so a mixed defect is not converted to successful end. Channel.retry wraps repeatLoop: each run forks a fresh scope, closes it on termination and only then uses the retry policy and reconstructs the transform. runHead stops after one result and surrounding scoped execution closes resources on early stop.

Evidence: [packages/effect/src/Channel.ts#L413-L430](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Channel.ts#L413-L430), [packages/effect/src/Channel.ts#L3358-L3379](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Channel.ts#L3358-L3379), [packages/effect/src/Channel.ts#L6241-L6264](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Channel.ts#L6241-L6264), [packages/effect/src/Channel.ts#L7195-L7203](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Channel.ts#L7195-L7203), [packages/effect/src/Channel.ts#L7703-L7724](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Channel.ts#L7703-L7724), [packages/effect/src/Channel.ts#L8486-L8499](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Channel.ts#L8486-L8499), [packages/effect/src/Pull.ts#L238-L255](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Pull.ts#L238-L255)

**Port boundary.** Per-run scope/finalizer and cause-aware cancellation are the smaller foundation; a general stream retry or scheduler is not needed merely to demonstrate one retry. effna-flow-end is a partial semantic overlap: the defect must survive end interpretation.

**Direct prerequisites (dependent → prerequisite):**

- `effna-flow-end`: Termination must distinguish Done from a defect accompanying Done before deciding the exit given to scoped teardown.

- `effna-scope-nested`: Each transformed run borrows its own child scope; ending the current run must close that scope before retry acquires the next one.

### effna-flow-consume

[Fold only the required prefix and pass unused input to a subsequent sink](../strata/flow.md#effna-flow-consume)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Sink.take accumulates until count, slices the unconsumed suffix of the crossing batch, signals Done internally and catches it into [taken,leftover]. Sink.flatMap runs the next sink on a suspended pull that returns that suffix exactly once before resuming the same upstream; it also remembers upstream termination and preserves an unconsumed leftover if the second sink stops immediately. This makes the result invariant to input batch boundaries.

Evidence: [packages/effect/src/Sink.ts#L1207-L1240](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Sink.ts#L1207-L1240), [packages/effect/src/Sink.ts#L1273-L1305](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Sink.ts#L1273-L1305)

**Port boundary.** An indexed batch cursor, terminal marker and continuation suffice; a full channel/stream implementation is not inherently required. Later chunks not yet pulled are supplied by the shared upstream, not by the first sink's single leftover array.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-flow-transform-sink

[Transform sink input, result and leftovers in their respective directions](../strata/flow.md#effna-flow-transform-sink)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Sink.mapInput maps each incoming batch before self.transform. take consumes the transformed batch and returns the transformed suffix as its leftover. mapLeftover maps only the leftover member of the returned End, while map maps only its result member through mapEnd. Therefore result mapping must not remap the suffix; input mapping applies to the whole pulled batch including its eventual leftovers.

Evidence: [packages/effect/src/Sink.ts#L945-L951](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Sink.ts#L945-L951), [packages/effect/src/Sink.ts#L983-L989](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Sink.ts#L983-L989), [packages/effect/src/Sink.ts#L1023-L1036](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Sink.ts#L1023-L1036), [packages/effect/src/Sink.ts#L1080-L1096](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Sink.ts#L1080-L1096), [packages/effect/src/Sink.ts#L1185-L1191](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Sink.ts#L1185-L1191), [packages/effect/src/Sink.ts#L1207-L1239](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Sink.ts#L1207-L1239)

**Port boundary.** The three mapping directions are independent tuple/input operations; an equivalent local take-one fixture suffices if the full general consumer capability is not yet exposed. Leftovers are already input-mapped, not original input values.

**Direct prerequisites (dependent → prerequisite):**

- `effna-flow-consume`: The acceptance explicitly composes a take-one sink and inspects its unconsumed suffix; the take implementation produces that suffix from the crossing transformed batch.

### effna-flow-stream-time

[Schedule stream repetition, debounce and timeout under a clock](../strata/flow.md#effna-flow-stream-time)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

debounce acquires the clock and forks a scoped pull loop; each arriving batch replaces lastArr and moves emitAtMs. The consumer races sleep with an end latch, rechecks the clock after waking, and emits only the last element of the latest batch once the deadline has passed. Interrupting the surrounding scope cancels the fork and waiting pull; there is no detached delayed emitter. Preserve rechecking after newer input and scoped cancellation.

Evidence: [packages/effect/src/Stream.ts#L8337-L8405](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Stream.ts#L8337-L8405), [packages/effect/src/Channel.ts#L413-L430](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Channel.ts#L413-L430)

**Port boundary.** An interruptible clock, latch and scoped task suffice; a complete Schedule API or timed grouping is not required. On upstream end the implementation wakes and emits the pending last element immediately, rather than waiting for silence; acceptance's silence case must keep upstream open.

**Direct prerequisites (dependent → prerequisite):**

- `effna-time-clock`: Debounce computes a moving deadline from the current clock, waits against that clock, and needs a cancellable wait to suppress delayed emissions after interruption.


## Schema language and interpretation

### effna-schema-shape

[Build structural and recursive descriptions with annotations](../strata/schema.md#effna-schema-shape)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Struct and Union create ASTs from member schemas; suspend stores a thunk rather than expanding the recursive definition. Object traversal sends a missing sentinel to the field parser and stepProperty accepts it only for an optional type. Union candidate parsing tries members and fails with AnyOf when none matches; literal discriminator validation rejects a wrong tag. Preserve lazy recursive construction and the missing-versus-present distinction; this does not promise termination on cyclic input values.

Evidence: [packages/effect/src/Schema.ts#L3608-L3610](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Schema.ts#L3608-L3610), [packages/effect/src/Schema.ts#L5032-L5037](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Schema.ts#L5032-L5037), [packages/effect/src/Schema.ts#L5232-L5234](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Schema.ts#L5232-L5234), [packages/effect/src/SchemaAST.ts#L3247-L3285](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SchemaAST.ts#L3247-L3285), [packages/effect/src/SchemaAST.ts#L3911-L3939](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SchemaAST.ts#L3911-L3939)

**Port boundary.** The structural AST and lazy thunk can be built without the public parser; validation is the specific cross-capability requirement. Cycle detection for cyclic runtime inputs is not demonstrated.

**Direct prerequisites (dependent → prerequisite):**

- `effna-schema-parse`: The acceptance validates the recursive union: object and union parsers interpret its descriptions and reject the discriminator.

### effna-schema-parse

[Interpret validation in sync or effectful mode with path-aware issues](../strata/schema.md#effna-schema-parse)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

decodeUnknownEffect resolves a parser for the AST and carries parse options; sync decoding wraps that operation or uses its compiler adapter. Arrays and objects wrap child failures in Pointer nodes. In all-errors mode wrapPropertyKeyIssue accumulates them in a Composite; otherwise it returns a failure immediately. Successful children do not create issue nodes. Preserve nesting and the first/all control flow, including asynchronous child effects.

Evidence: [packages/effect/src/SchemaParser.ts#L270-L281](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SchemaParser.ts#L270-L281), [packages/effect/src/SchemaParser.ts#L566-L574](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SchemaParser.ts#L566-L574), [packages/effect/src/SchemaAST.ts#L2535-L2548](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SchemaAST.ts#L2535-L2548), [packages/effect/src/SchemaAST.ts#L2576-L2612](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SchemaAST.ts#L2576-L2612), [packages/effect/src/SchemaAST.ts#L3247-L3258](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SchemaAST.ts#L3247-L3258)

**Port boundary.** Pointer and Composite are the smaller structured issue representation, not necessarily the formatting capability effna-schema-issues. Concurrent parsing is separately selectable; the acceptance does not require a general concurrency subsystem.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-schema-transform

[Compose bidirectional transformations, defaults and optional key mappings](../strata/schema.md#effna-schema-transform)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

decodeTo links the source and target AST with distinct decode and encode getters; encoding flips the AST so the reverse getter runs and its failure is returned. withDecodingDefaultKey builds an optional encoded input, then uses withDefault; present invalid inputs are still validated rather than caught as defaults. Preserve direction, absence, and getter failures rather than treating a decode as an involution.

Evidence: [packages/effect/src/Schema.ts#L5730-L5756](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Schema.ts#L5730-L5756), [packages/effect/src/Schema.ts#L6079-L6089](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Schema.ts#L6079-L6089), [packages/effect/src/SchemaGetter.ts#L883-L889](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SchemaGetter.ts#L883-L889), [packages/effect/src/SchemaParser.ts#L923-L929](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SchemaParser.ts#L923-L929)

**Port boundary.** Key-level default is absence-only because optionalKey rejects present undefined for a non-undefined schema before the getter. The separate withDecodingDefault accepts absent or undefined; withDefault itself filters undefined.

**Direct prerequisites (dependent → prerequisite):**

- `effna-schema-parse`: The round trip and reverse failure require directional execution of the linked AST; decoding and encoding invoke its parser.

### effna-schema-refine

[Apply checks, brands and effectful filters without discarding schema identity](../strata/schema.md#effna-schema-refine)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Schema.check attaches checks without changing the schema type. collectIssues runs each filter, wraps failures with filter metadata, and stops on first-error or an aborted filter even in all-errors mode. Effectful validation is a separate decoding transformation: SchemaGetter.checkEffect runs a supplied effect at parse time and turns its result into a failure or the unchanged value. Preserve both check ordering and the distinction between synchronous AST filters and effectful getters.

Evidence: [packages/effect/src/Schema.ts#L5255-L5259](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Schema.ts#L5255-L5259), [packages/effect/src/SchemaAST.ts#L5086-L5115](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SchemaAST.ts#L5086-L5115), [packages/effect/src/SchemaGetter.ts#L667-L681](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SchemaGetter.ts#L667-L681), [packages/effect/src/Schema.ts#L5738-L5756](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Schema.ts#L5738-L5756)

**Port boundary.** Effectful filters in this revision are getters in a transformation, not asynchronous SchemaAST.Filter.run. effna-schema-transform is a partial implementation relationship, not a separate mandatory complete bidirectional/defaults acceptance.

**Direct prerequisites (dependent → prerequisite):**

- `effna-schema-parse`: Comparing all-errors and abort, and executing a service-dependent validation at parse time, requires the parser to run checks and effects with parse options.

### effna-schema-model

[Construct schema-backed classes, tagged errors and boundary-specific model projections](../strata/schema.md#effna-schema-model)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Model configures variants with select as default. GeneratedByDb constructs a field only for select and json. VariantSchema.extract walks shared fields, recursively extracts nested variants, omits a field lacking that variant, and builds a Struct; class construction exposes each extracted variant. Thus select retains the required schema while insert omits the database-generated field. Preserve omission, not merely optionality.

Evidence: [packages/effect/src/schema/Model.ts#L30-L40](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/schema/Model.ts#L30-L40), [packages/effect/src/schema/Model.ts#L247-L253](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/schema/Model.ts#L247-L253), [packages/effect/src/schema/VariantSchema.ts#L243-L277](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/schema/VariantSchema.ts#L243-L277), [packages/effect/src/schema/VariantSchema.ts#L538-L560](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/schema/VariantSchema.ts#L538-L560)

**Port boundary.** Struct construction is the smaller common structural substrate (effna-schema-shape); recursive tagged unions and annotations in its full acceptance are not required for this model case.

**Direct prerequisites (dependent → prerequisite):**

- `effna-schema-parse`: Rejecting a select input missing a required generated field requires parsing the extracted select Struct.

### effna-schema-derive

[Derive generators, equivalences, formatters and standard validation adapters](../strata/schema.md#effna-schema-derive)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Arbitrary.schema delegates to the schema compiler; the runner compiles generation and the compiler applies AST filters to generated samples. The Standard Schema adapter invokes decodeUnknownEffect with all errors by default, formats failures, and supports either an immediate result or a Promise. The issue formatter accumulates Pointer segments into property paths. Preserve constraints during generation and do not drop path segments in adapter conversion.

Evidence: [packages/effect/src/Arbitrary.ts#L478-L483](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Arbitrary.ts#L478-L483), [packages/effect/src/internal/arbitrary/runner.ts#L229-L240](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/arbitrary/runner.ts#L229-L240), [packages/effect/src/internal/arbitrary/schema.ts#L188-L204](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/arbitrary/schema.ts#L188-L204), [packages/effect/src/internal/schema/standardSchema.ts#L22-L56](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/schema/standardSchema.ts#L22-L56), [packages/effect/src/SchemaIssue.ts#L1341-L1364](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SchemaIssue.ts#L1341-L1364)

**Port boundary.** Generator compilation and synchronous filter execution are smaller mechanisms than the whole effna-schema-refine acceptance, which also requires service-dependent effects. Derivation is unstable and may throw for unsupported or unproductive recursive schemas.

**Direct prerequisites (dependent → prerequisite):**

- `effna-schema-parse`: The standard adapter validates its input by invoking the schema parser; validation of generated samples likewise needs a validator.

### effna-schema-represent

[Serialize portable schema structure and project it to JSON Schema](../strata/schema.md#effna-schema-represent)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Representation conversion first visits ASTs, allocates identifiers or recursive fallback references, and marks a definition emitted before descending into it. Reviving references creates a slot before resolving its body and returns its wrapper on recursive re-entry. JSON Schema compilation likewise registers definition dependencies before descending and emits $ref for Reference nodes. Preserve shared reference identity and lazy slots through serialization and revival.

Evidence: [packages/effect/src/internal/schema/toRepresentation.ts#L46-L78](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/schema/toRepresentation.ts#L46-L78), [packages/effect/src/internal/schema/toRepresentation.ts#L196-L210](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/schema/toRepresentation.ts#L196-L210), [packages/effect/src/internal/schema/fromRepresentation.ts#L56-L89](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/schema/fromRepresentation.ts#L56-L89), [packages/effect/src/internal/schema/toJsonSchemaDocument.ts#L265-L272](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/schema/toJsonSchemaDocument.ts#L265-L272), [packages/effect/src/internal/schema/toJsonSchemaDocument.ts#L289-L296](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/schema/toJsonSchemaDocument.ts#L289-L296), [packages/effect/src/internal/schema/toJsonSchemaDocument.ts#L384-L391](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/schema/toJsonSchemaDocument.ts#L384-L391)

**Port boundary.** Recursive product descriptions and references overlap effna-schema-shape, but its tagged union and optional-field acceptance is not a prerequisite. Custom declaration and filter revival may need registered revivers; portability is not guaranteed for arbitrary executable behavior.

**Direct prerequisites (dependent → prerequisite):**

- `effna-schema-parse`: The acceptance requires validating the rebuilt recursive schema, which uses the ordinary schema parser.

### effna-schema-compile

[Select compiled decoders while retaining interpreter semantics and fallback](../strata/schema.md#effna-schema-compile)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

JIT enable installs an AST-specific compiler; it declines unsupported ASTs or environments without dynamic functions. The compiler registry resolves an absent compiled decodeEffect to Interpreter.compile, and fast decoding sends invalid results to the detailed parser with the same options. Object interpretation explicitly checks onExcessProperty and wraps unknown keys. Preserve option semantics in generated code and fallback, and do not retry arbitrary runtime exceptions as validation failures.

Evidence: [packages/effect/src/schema/SchemaJITCompiler.ts#L21-L50](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/schema/SchemaJITCompiler.ts#L21-L50), [packages/effect/src/schema/SchemaJITCompiler.ts#L71-L92](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/schema/SchemaJITCompiler.ts#L71-L92), [packages/effect/src/internal/schema/compilerRegistry.ts#L125-L136](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/schema/compilerRegistry.ts#L125-L136), [packages/effect/src/internal/schema/compilerRegistry.ts#L155-L167](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/schema/compilerRegistry.ts#L155-L167), [packages/effect/src/SchemaAST.ts#L3028-L3065](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SchemaAST.ts#L3028-L3065)

**Port boundary.** The fallback path alone does not prove compiled code honors excess-property options; parity needs targeted compiled tests. Compilation itself is optional for a correct interpreter.

**Direct prerequisites (dependent → prerequisite):**

- `effna-schema-parse`: The interpreter is the semantic comparator and runtime fallback when compilation or fast decoding is unavailable.

### effna-schema-canonical

[Derive canonical codecs for non-JSON domain values](../strata/schema.md#effna-schema-canonical)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

toCodecJson derives a new AST recursively, including object fields. Its BigInt case selects the string-tree encoding; BigInt.toCodecStringTree links a checked bigint string with bigintFromString. Directional encode produces JSON-compatible strings and decoding restores bigint. Preserve encoded versus decoded type and recursively derive the field, not just the outer object.

Evidence: [packages/effect/src/Schema.ts#L18330-L18332](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Schema.ts#L18330-L18332), [packages/effect/src/internal/schema/toCodec.ts#L12-L17](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/schema/toCodec.ts#L12-L17), [packages/effect/src/internal/schema/toCodec.ts#L78-L104](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/schema/toCodec.ts#L78-L104), [packages/effect/src/SchemaAST.ts#L2228-L2248](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SchemaAST.ts#L2228-L2248), [packages/effect/src/SchemaAST.ts#L5030-L5037](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SchemaAST.ts#L5030-L5037)

**Port boundary.** The string transformation is a smaller piece related to effna-schema-transform, not its full missing-key defaults acceptance. A JSON-compatible value is not serialized JSON text until a JSON serializer is applied.

**Direct prerequisites (dependent → prerequisite):**

- `effna-schema-parse`: The derived codec must execute encoding and decoding to round-trip the bigint field.

### effna-schema-issues

[Format structured issue trees without losing paths or direction](../strata/schema.md#effna-schema-issues)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Array and object child failures are nested under Pointer and Composite nodes. makeFormatterStandardSchemaV1 traverses them, concatenating path arrays and flattening at formatting time; makeFormatterDefault traverses the same tree and renders a path string for each leaf. Keep the structured tree until formatting so either projection retains the same nested location.

Evidence: [packages/effect/src/SchemaAST.ts#L2535-L2543](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SchemaAST.ts#L2535-L2543), [packages/effect/src/SchemaAST.ts#L2576-L2612](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SchemaAST.ts#L2576-L2612), [packages/effect/src/SchemaAST.ts#L3247-L3254](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SchemaAST.ts#L3247-L3254), [packages/effect/src/SchemaIssue.ts#L1303-L1309](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SchemaIssue.ts#L1303-L1309), [packages/effect/src/SchemaIssue.ts#L1341-L1364](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SchemaIssue.ts#L1341-L1364), [packages/effect/src/SchemaIssue.ts#L1429-L1458](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SchemaIssue.ts#L1429-L1458)

**Port boundary.** Acceptance asks for a tree-formatted output, but the pinned default formatter renders newline-separated leaf messages with paths, not an explicit visual tree. The internal issue value is a tree; a separate tree renderer would be additional work rather than claimed upstream behavior.

**Direct prerequisites (dependent → prerequisite):**

- `effna-schema-parse`: Forcing the nested array/struct failure requires parsing and collecting nested Pointer and Composite issues.


## Wire formats and incremental encoding

### effna-wire-armour

[Encode binary payloads in text alphabets with typed decode errors](../strata/wire.md#effna-wire-armour)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Base64Url.encode encodes byte groups using the URL alphabet and no padding by default; decode validates length and alphabet, then reconstructs bytes from six-bit groups. Hex.decode rejects an odd input length before consuming pairs and validates each nibble. Preserve alphabet substitution, trailing groups and explicit malformed-input failure.

Evidence: [packages/effect/src/encoding/Base64Url.ts#L12-L23](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Base64Url.ts#L12-L23), [packages/effect/src/encoding/Base64Url.ts#L101-L124](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Base64Url.ts#L101-L124), [packages/effect/src/encoding/Base64Url.ts#L133-L150](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Base64Url.ts#L133-L150), [packages/effect/src/encoding/Base64Url.ts#L163-L200](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Base64Url.ts#L163-L200), [packages/effect/src/encoding/Hex.ts#L189-L212](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Hex.ts#L189-L212)

**Port boundary.** Native bytes, bit operations and a failure channel suffice; upstream returns effna-values-result but a native typed error can serve this acceptance. Base64Url decoder ignores nonzero trailing bits, so do not claim canonical encoding validation.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-wire-records

[Incrementally frame JSON records across arbitrary chunk boundaries](../strata/wire.md#effna-wire-records)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Ndjson.decode buffers bytes until CR or LF, carries afterCR across chunks to consume CRLF only once, decodes a complete line with fatal UTF-8 and calls JSON.parse. makeDecodePull emits completed records before surfacing a queued parse error. JsonArray uses structural state, nested/string scanning and per-element JSON.parse rather than splitting at newlines.

Evidence: [packages/effect/src/encoding/Ndjson.ts#L200-L245](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Ndjson.ts#L200-L245), [packages/effect/src/encoding/Ndjson.ts#L345-L423](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Ndjson.ts#L345-L423), [packages/effect/src/encoding/JsonArray.ts#L263-L285](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/JsonArray.ts#L263-L285), [packages/effect/src/encoding/JsonArray.ts#L289-L360](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/JsonArray.ts#L289-L360), [packages/effect/src/encoding/JsonArray.ts#L398-L449](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/JsonArray.ts#L398-L449)

**Port boundary.** Incremental byte accumulation, UTF-8 and JSON primitives plus a pull/error boundary suffice; a particular Channel runtime is not necessary to prove framing. A CRLF cut is handled as one delimiter, and decoded values before a bad line may be observed before failure.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-wire-documents

[Decode sectioned configuration with format-specific key paths](../strata/wire.md#effna-wire-documents)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

TomlParser.parse calls parseKeyPath, which reads a quoted key as one string before looking for a separating dot and assigns along the resulting path. Ini.parse collects section names, then splitSections skips escaped dots and the final segment replaces escaped dots with literals. Preserve quote/escape context before splitting paths.

Evidence: [packages/effect/src/encoding/Toml.ts#L81-L95](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Toml.ts#L81-L95), [packages/effect/src/encoding/Toml.ts#L186-L216](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Toml.ts#L186-L216), [packages/effect/src/encoding/Ini.ts#L31-L43](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Ini.ts#L31-L43), [packages/effect/src/encoding/Ini.ts#L99-L118](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Ini.ts#L99-L118), [packages/effect/src/encoding/Ini.ts#L152-L180](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Ini.ts#L152-L180)

**Port boundary.** Native text scanners and nested maps suffice. Upstream INI unescapes the last section component only; an escaped dot in an earlier component of a longer path is not normalized by this code, so acceptance should specify the input precisely. TOML errors use Result while INI returns a record.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-wire-archives

[Read and write archived entries across stream cuts](../strata/wire.md#effna-wire-archives)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Tar.decode creates a decoder per run and feeds chunks into a byte queue. Decoder waits for a full header block before parsing, records body length and padding, and read returns only available bytes up to remaining; needInput throws truncated on EOF. The encoder writes a header and checks the body length before padding, including zero-sized files. Preserve streamed body consumption and truncation checks.

Evidence: [packages/effect/src/encoding/Tar.ts#L336-L359](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Tar.ts#L336-L359), [packages/effect/src/encoding/Tar.ts#L1125-L1153](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Tar.ts#L1125-L1153), [packages/effect/src/encoding/Tar.ts#L1175-L1233](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Tar.ts#L1175-L1233), [packages/effect/src/encoding/Tar.ts#L1236-L1262](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Tar.ts#L1236-L1262), [packages/effect/src/encoding/Tar.ts#L1335-L1375](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Tar.ts#L1335-L1375)

**Port boundary.** This traces TAR, not ZIP; ZIP has separate framing and compression requirements. Bytes, buffering and a stream/error boundary suffice without a full general stream library. Headers may be emitted before a body later reports truncation; consume the body to establish completeness.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-wire-protobuf

[Read tagged fields and interpret message descriptors](../strata/wire.md#effna-wire-protobuf)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

ProtobufMessage.decode delegates to Binary.decode; readFields reads each tag, looks up its number in descriptor layout, calls reader.skip for an unknown or incompatible field, and then resumes the next tag. skip consumes payload according to wire type and checks length or group boundaries. Reader.byte checks limit and checked varints use it, so an incomplete varint fails instead of consuming a following field.

Evidence: [packages/effect/src/protobuf/ProtobufMessage.ts#L159-L166](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/protobuf/ProtobufMessage.ts#L159-L166), [packages/effect/src/protobuf/internal/binary.ts#L416-L450](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/protobuf/internal/binary.ts#L416-L450), [packages/effect/src/protobuf/ProtobufReader.ts#L208-L233](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/protobuf/ProtobufReader.ts#L208-L233), [packages/effect/src/protobuf/ProtobufReader.ts#L281-L288](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/protobuf/ProtobufReader.ts#L281-L288), [packages/effect/src/protobuf/ProtobufReader.ts#L649-L686](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/protobuf/ProtobufReader.ts#L649-L686)

**Port boundary.** Descriptor field lookup, bounded byte reads and wire-type-aware skipping are sufficient; SchemaBinary is a different format. Unknown occurrences may also be retained for re-encoding, but acceptance only requires preserving known fields.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-wire-binary

[Encode schema-specific binary fields with stable field identity and presence](../strata/wire.md#effna-wire-binary)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

SchemaBinary writes a field ID and wire kind for each present field, omitting missing optional properties, including explicit tags for zero-width payloads. decodeStruct uses an ordered fast path then an ID lookup, tracks all seen IDs including unknown ones, skips unknown payload by wire kind, and independently tracks presence before checking required fields. Preserve IDs, presence and duplicate detection independently of payload length.

Evidence: [packages/effect/src/encoding/SchemaBinary.ts#L3479-L3489](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/SchemaBinary.ts#L3479-L3489), [packages/effect/src/encoding/SchemaBinary.ts#L3515-L3542](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/SchemaBinary.ts#L3515-L3542), [packages/effect/src/encoding/SchemaBinary.ts#L4521-L4550](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/SchemaBinary.ts#L4521-L4550), [packages/effect/src/encoding/SchemaBinary.ts#L4589-L4607](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/SchemaBinary.ts#L4589-L4607), [packages/effect/src/encoding/SchemaBinary.ts#L4610-L4678](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/SchemaBinary.ts#L4610-L4678)

**Port boundary.** The actual toCodec compiles schema layouts; an already supplied field layout plus primitive framing suffices for this acceptance, without the entire effna-schema-compile capability. Strict unknown-field mode rejects even the first unknown; skip behavior requires a non-strict setting. SchemaBinary's field format is not Protobuf.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-wire-csv

[Stream CSV records with quoting and positioned syntax errors](../strata/wire.md#effna-wire-csv)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Csv creates a fresh Parser with carried field, quote state and record/line counters. QUOTED appends text including newlines; a quote switches to QUOTE_IN_QUOTED, where a second quote appends one literal quote, even across chunks. Invalid syntax throws CsvError with record, record-start line and field-number column; end rejects an unfinished quote.

Evidence: [packages/effect/src/encoding/Csv.ts#L202-L235](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Csv.ts#L202-L235), [packages/effect/src/encoding/Csv.ts#L260-L297](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Csv.ts#L260-L297), [packages/effect/src/encoding/Csv.ts#L328-L379](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Csv.ts#L328-L379), [packages/effect/src/encoding/Csv.ts#L388-L405](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Csv.ts#L388-L405)

**Port boundary.** A resumable text parser and error delivery suffice; no full stream abstraction is required. Upstream line is the record's starting line and column is the 1-based field index, not the character position of the syntax error.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-wire-sse

[Parse event-stream lines and preserve event IDs across messages](../strata/wire.md#effna-wire-sse)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Sse.makeParser buffers partial lines; a CR sets discardTrailingNewline so a subsequent LF, even in the next chunk, is skipped. Blank lines dispatch accumulated data once and clear only event name/data. An id line updates lastEventId, which remains for later dispatches unless reset.

Evidence: [packages/effect/src/encoding/Sse.ts#L277-L308](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Sse.ts#L277-L308), [packages/effect/src/encoding/Sse.ts#L310-L365](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Sse.ts#L310-L365), [packages/effect/src/encoding/Sse.ts#L374-L411](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Sse.ts#L374-L411)

**Port boundary.** A stateful line scanner and callback suffice; Sse.decode consumes strings, so byte-to-text UTF-8 decoding must be supplied separately when input is bytes. Blank events without data are not dispatched by default.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-wire-json-dialects

[Apply the selected relaxed JSON grammar](../strata/wire.md#effna-wire-json-dialects)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Jsonc.parse scans past quoted strings, replaces only outside-string comments with whitespace, and hands the result to strict JSON.parse. Json5.parse calls the internal JSON5 parser, whose object parser permits identifier keys and parses them separately. Therefore comment markers inside strings survive, and an unquoted key is JSON5-only.

Evidence: [packages/effect/src/encoding/Jsonc.ts#L28-L79](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Jsonc.ts#L28-L79), [packages/effect/src/encoding/Jsonc.ts#L113-L121](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Jsonc.ts#L113-L121), [packages/effect/src/encoding/Json5.ts#L46-L50](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Json5.ts#L46-L50), [packages/effect/src/internal/jsonParser.ts#L193-L216](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/jsonParser.ts#L193-L216), [packages/effect/src/internal/jsonParser.ts#L275-L301](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/jsonParser.ts#L275-L301)

**Port boundary.** Native strict JSON plus a quote-aware comment scanner and a JSON5 parser suffice; neither requires streaming NDJSON framing. Error values use effna-values-result upstream, but native typed parse failure suffices here.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-wire-xml

[Tokenize and decode XML across stream boundaries](../strata/wire.md#effna-wire-xml)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Xml.decodeString supplies makeChannel a factory that creates a new TextInput and Parser for each transform run. TextInput carries a terminal high surrogate across chunks; Parser.feed retains token state and end flushes pending input and rejects an unfinished element. Channel emits parser events and creates a fresh machine each run.

Evidence: [packages/effect/src/encoding/Xml.ts#L418-L428](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Xml.ts#L418-L428), [packages/effect/src/encoding/Xml.ts#L721-L778](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Xml.ts#L721-L778), [packages/effect/src/encoding/Xml.ts#L1200-L1241](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Xml.ts#L1200-L1241), [packages/effect/src/encoding/Xml.ts#L1970-L2003](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Xml.ts#L1970-L2003)

**Port boundary.** Incremental token state and a per-run factory suffice; a channel is upstream integration, not itself the parsing guarantee. Event chunk grouping may vary with splits; compare reconstructed elements and text, not necessarily identical batch boundaries.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-wire-yaml

[Parse YAML block and flow collections and scalar folding](../strata/wire.md#effna-wire-yaml)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

FlowParser.parseValue recurses into sequence or mapping parsing, each consuming delimiters and nested values. YamlParser.parseBlockScalar identifies content indentation and folding style; ordinary adjacent lines join with a space, whereas blank lines and more-indented content preserve newline breaks. Chomping then determines trailing breaks.

Evidence: [packages/effect/src/encoding/Yaml.ts#L248-L277](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Yaml.ts#L248-L277), [packages/effect/src/encoding/Yaml.ts#L299-L345](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Yaml.ts#L299-L345), [packages/effect/src/encoding/Yaml.ts#L587-L652](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Yaml.ts#L587-L652), [packages/effect/src/encoding/Yaml.ts#L718-L723](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Yaml.ts#L718-L723)

**Port boundary.** A recursive flow scanner and indentation-aware scalar parser suffice, independent of JSON5 or TOML. Upstream documents an explicit YAML subset; this acceptance does not prove full YAML 1.2 coverage.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.


## Configuration, diagnostics and deterministic testing

### effna-observe-config

[Resolve nested configuration, defaults, errors and secrets](../strata/observe.md#effna-observe-config)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Config.schema derives a string-tree codec, loads the cursor at the full nested path, and wraps decode errors in a Pointer. It returns a semantic-absence Result only when no relevant provider input exists; malformed present data fails the Effect. withDefault maps only the inner absent Result to a fallback, not the failed Effect. Preserve this two-channel distinction and the full path.

Evidence: [packages/effect/src/Config.ts#L499-L509](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Config.ts#L499-L509), [packages/effect/src/Config.ts#L867-L896](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Config.ts#L867-L896)

**Port boundary.** The pinned implementation uses schema string-tree decoding and SchemaIssue pointers, but a port can implement integer parsing, presence and path-carrying errors directly without the entire effna-schema-canonical or effna-schema-parse acceptance. Config.orElse is different: it catches all ConfigErrors.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-observe-logs

[Filter and annotate structured log and error events using fiber-local context](../strata/observe.md#effna-observe-logs)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

logWithLevel compares the event level against the fiber's cached minimum before invoking any logger, passing event time, cause, message and fiber. Scoped annotations copy the current annotation record into fiber context and install a finalizer that restores affected keys. A logger can read annotations from the passed fiber. Preserve filtering before delivery and scope-local restoration rather than a process-global mutable annotation map.

Evidence: [packages/effect/src/internal/effect.ts#L6644-L6665](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L6644-L6665), [packages/effect/src/internal/effect.ts#L6731-L6771](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L6731-L6771), [packages/effect/src/observability/OtlpLogger.ts#L229-L238](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/OtlpLogger.ts#L229-L238)

**Port boundary.** Fiber-local context and restoration are shared primitives; the export-specific OTLP logger cited to show annotation lookup is not required for a simple in-memory logger.

**Direct prerequisites (dependent → prerequisite):**

- `effna-fiber-context`: The event's annotations and minimum level come from the executing fiber. On leaving the annotation region, restoration is observable in later logs and unrelated fibers.

### effna-observe-spans

[Nest spans across asynchronous calls and end them with the observed exit](../strata/observe.md#effna-observe-spans)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

withSpan delegates to useSpan and provides the new span as parent only inside the wrapped effect. makeSpanUnsafe selects an explicit parent or the currently propagating fiber span. useSpan registers endSpan on the fiber's exit; endSpan checks whether it is already ended before recording the actual Exit. Preserve dynamic parent restoration, propagation across async boundaries, and one terminal transition.

Evidence: [packages/effect/src/internal/effect.ts#L6091-L6103](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L6091-L6103), [packages/effect/src/internal/effect.ts#L6248-L6257](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L6248-L6257), [packages/effect/src/internal/effect.ts#L6260-L6280](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L6260-L6280), [packages/effect/src/internal/effect.ts#L6314-L6340](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L6314-L6340)

**Port boundary.** A fiber context and exit finalizer are smaller primitives than a telemetry exporter; the acceptance uses an in-memory tracer and does not need OTLP.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-observe-metric

[Accumulate typed measurements by instrument and label set](../strata/observe.md#effna-observe-metric)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Metric.update obtains the current context and calls updateUnsafe. Metric's hook merges its static and contextual attributes into a series key, looks the key up in the context registry, and creates hooks only for a new series. Counter hooks add updates into their private count, and snapshotUnsafe reads each registered hook. Preserve a stable per-instrument/attribute identity and distinct accumulators.

Evidence: [packages/effect/src/Metric.ts#L1698-L1721](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Metric.ts#L1698-L1721), [packages/effect/src/Metric.ts#L1744-L1765](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Metric.ts#L1744-L1765), [packages/effect/src/Metric.ts#L1775-L1804](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Metric.ts#L1775-L1804), [packages/effect/src/Metric.ts#L2777-L2787](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Metric.ts#L2777-L2787), [packages/effect/src/Metric.ts#L3277-L3282](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Metric.ts#L3277-L3282)

**Port boundary.** A map keyed by metric identity and normalized label set suffices. The default registry is shared by contexts without an override, so tests requiring isolation must provide a fresh registry (Metric.ts lines 1650-1667).

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-observe-export

[Serialize and flush observations to telemetry consumers](../strata/observe.md#effna-observe-export)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

OtlpTracer constructs an exporter whose body wraps serialized spans in resourceSpans; ending a sampled span pushes makeOtlpSpan, preserving trace, span and parent IDs. The shared exporter builds an HTTP request from buffered data and runs it through client.execute. Its scope finalizer initiates a final export and awaits export fibers subject to a shutdown timeout. Preserve resource wrapping, IDs and finalization ordering.

Evidence: [packages/effect/src/observability/OtlpTracer.ts#L80-L109](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/OtlpTracer.ts#L80-L109), [packages/effect/src/observability/OtlpTracer.ts#L283-L292](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/OtlpTracer.ts#L283-L292), [packages/effect/src/observability/OtlpTracer.ts#L385-L400](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/OtlpTracer.ts#L385-L400), [packages/effect/src/observability/OtlpExporter.ts#L223-L239](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/OtlpExporter.ts#L223-L239), [packages/effect/src/observability/OtlpExporter.ts#L253-L266](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/OtlpExporter.ts#L253-L266)

**Port boundary.** An injected in-memory HTTP client is sufficient; a network stack is optional. Final flush is bounded and skipped when disabled, so this is not unconditional delivery under transport failure.

**Direct prerequisites (dependent → prerequisite):**

- `effna-observe-spans`: The acceptance creates and ends a span and requires its original trace and span identity to be exported; OtlpTracer is the tracer supplying those operations.

### effna-observe-devtools

[Exchange runtime observations over the devtools socket](../strata/observe.md#effna-observe-devtools)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

The client wraps the current tracer, sends a snapshot at start and another after the original end, copying traceId and spanId in each. Its stream uses an NDJSON schema duplex on the socket; disconnect closes the stream scope before retrying, while finalization sets closing, interrupts the queue and awaits or interrupts the fiber. The server decodes requests and shuts down both per-connection queues when the stream ends. Preserve identity across frames and distinguish connection release from client-layer shutdown.

Evidence: [packages/effect/src/devtools/DevToolsClient.ts#L48-L65](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/devtools/DevToolsClient.ts#L48-L65), [packages/effect/src/devtools/DevToolsClient.ts#L84-L107](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/devtools/DevToolsClient.ts#L84-L107), [packages/effect/src/devtools/DevToolsClient.ts#L201-L239](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/devtools/DevToolsClient.ts#L201-L239), [packages/effect/src/devtools/DevToolsServer.ts#L64-L95](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/devtools/DevToolsServer.ts#L64-L95)

**Port boundary.** A test duplex transport and NDJSON framing are enough; full host socket or complete schema-port acceptance is not necessary. Disconnect releases the current connection but the still-open client retries; permanent shutdown requires closing its scope.

**Direct prerequisites (dependent → prerequisite):**

- `effna-observe-spans`: The integration wraps a live tracer and reports the same span at start and end, so creation, identity and ending of spans are needed.

### effna-observe-test-services

[Provide controlled time, captured console output and schema test helpers](../strata/observe.md#effna-observe-test-services)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

TestClock.sleep registers a timestamped latch, awaits it, and removes it on release; adjust moves virtual time via run, which pops and wakes due sleepers in order before advancing to the target. layer supplies the test clock and scheduler in a local context; withLive provides the captured original clock to a subeffect. Preserve wake ordering and context substitution so the outer original clock is not overwritten.

Evidence: [packages/effect/src/testing/TestClock.ts#L325-L364](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/testing/TestClock.ts#L325-L364), [packages/effect/src/testing/TestClock.ts#L468-L489](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/testing/TestClock.ts#L468-L489), [packages/effect/src/testing/TestClock.ts#L529-L535](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/testing/TestClock.ts#L529-L535), [packages/effect/src/testing/TestClock.ts#L571-L577](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/testing/TestClock.ts#L571-L577)

**Port boundary.** A virtual clock, sleeper queue, scoped context override and fiber suspension suffice; TestConsole and schema test helpers are outside this acceptance. Layer closure itself finalizes warnings; restoration follows contextual provision, not a global clock mutation.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-observe-test-runner

[Run scoped tests with shared layer fixtures or live services](../strata/observe.md#effna-observe-test-runner)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

The Vitest layer helper creates one scope, builds its layer with a memo map and caches the context effect; all block tests receive that context. It closes the scope once via afterAll or after the last non-retried test. The standalone live tester uses scoped execution without providing TestEnv, unlike effect tests that install TestClock and TestConsole. Preserve suite-wide cache, failure-safe scope release and the live/test distinction.

Evidence: [packages/vitest/src/internal/internal.ts#L340-L345](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/vitest/src/internal/internal.ts#L340-L345), [packages/vitest/src/internal/internal.ts#L389-L407](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/vitest/src/internal/internal.ts#L389-L407), [packages/vitest/src/internal/internal.ts#L418-L458](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/vitest/src/internal/internal.ts#L418-L458), [packages/vitest/src/internal/internal.ts#L487-L493](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/vitest/src/internal/internal.ts#L487-L493)

**Port boundary.** The test service layer is an integration option, not a hard prerequisite to a live test or shared fixture. A live test nested inside an already test-clock-provided context may still inherit it; exclusion or explicit live clock is needed. The named suite releases in afterAll, whereas an anonymous block may release immediately after its last test.

**Direct prerequisites (dependent → prerequisite):**

- `effna-scope-drain`: The shared fixture's lifetime spans tests; teardown closes the suite scope once after failures as well as successes.

### effna-observe-scrape

[Expose tagged metric series in Prometheus text format](../strata/observe.md#effna-observe-scrape)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

PrometheusMetrics.format snapshots the current registry, groups series by sanitized metric name and renders each counter with its own labels and value. Label formatting escapes backslash, quote and newline before embedding quoted values. Preserve per-series samples and escaping in that order.

Evidence: [packages/effect/src/observability/PrometheusMetrics.ts#L108-L112](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/PrometheusMetrics.ts#L108-L112), [packages/effect/src/observability/PrometheusMetrics.ts#L129-L152](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/PrometheusMetrics.ts#L129-L152), [packages/effect/src/observability/PrometheusMetrics.ts#L248-L255](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/PrometheusMetrics.ts#L248-L255), [packages/effect/src/observability/PrometheusMetrics.ts#L292-L314](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/PrometheusMetrics.ts#L292-L314), [packages/effect/src/observability/PrometheusMetrics.ts#L390-L397](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/PrometheusMetrics.ts#L390-L397)

**Port boundary.** Text formatting can be exercised without running an HTTP server; a Prometheus parser is test-side verification rather than an implementation prerequisite.

**Direct prerequisites (dependent → prerequisite):**

- `effna-observe-metric`: The scrape obtains the two independently accumulated labeled counter samples via Metric.snapshotUnsafe.

### effna-observe-metric-export

[Maintain per-series checkpoints across delta metric exports](../strata/observe.md#effna-observe-metric-export)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Each export snapshots current series, creates per-series next-state maps, computes delta against last acknowledged values, and returns a serialized body plus onSuccess. The exporter runs onSuccess only after client.execute succeeds. Its snapshot sequence check prevents an older completion from replacing a newer checkpoint. Preserve acknowledgment-based advancement, per-series keys and the monotonic completion guard.

Evidence: [packages/effect/src/observability/OtlpMetrics.ts#L118-L135](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/OtlpMetrics.ts#L118-L135), [packages/effect/src/observability/OtlpMetrics.ts#L143-L174](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/OtlpMetrics.ts#L143-L174), [packages/effect/src/observability/OtlpMetrics.ts#L371-L402](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/OtlpMetrics.ts#L371-L402), [packages/effect/src/observability/OtlpExporter.ts#L223-L245](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/OtlpExporter.ts#L223-L245)

**Port boundary.** The exporter temporarily disables itself for 60 seconds after an unhandled failed transport; the successful retry must account for that window. Concurrent snapshots may overlap and report duplicate delta ranges; the sequence guard prevents checkpoint regression, not exactly-once delivery. Shared transport buffering is narrower than the full span-focused effna-observe-export acceptance.

**Direct prerequisites (dependent → prerequisite):**

- `effna-observe-metric`: The exporter snapshots series and computes each delta from its independent cumulative counter state.

### effna-observe-log-export

[Encode log records with event time and propagated span context](../strata/observe.md#effna-observe-log-export)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

The OTLP logger creates a record synchronously on each logger invocation before buffering. It converts options.date milliseconds to event nanoseconds, separately reads clock nanoseconds for observed time, captures fiber annotations, and obtains the nearest propagation-enabled cached span for traceId and spanId. Export batches already-formed records. Preserve timestamp sources and event-time correlation rather than reading current context at flush.

Evidence: [packages/effect/src/observability/OtlpLogger.ts#L78-L106](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/OtlpLogger.ts#L78-L106), [packages/effect/src/observability/OtlpLogger.ts#L227-L267](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/OtlpLogger.ts#L227-L267)

**Port boundary.** Observed time is captured when the logger makes the record, not when the later batch is sent. The two can differ if the input event timestamp and observation clock differ; delayed batching alone does not establish that difference.

**Direct prerequisites (dependent → prerequisite):**

- `effna-observe-logs`: The logger receives an event date, fiber annotations and message from the log delivery mechanism.

- `effna-observe-spans`: The log record reads the current propagating span identity to correlate a nested log.


## Host capabilities and process lifecycle

### effna-host-files

[Normalize paths and perform scoped file operations with structured platform errors](../strata/host.md#effna-host-files)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

The Node FileSystem open factory effectifies fs.open and wraps the descriptor in acquireRelease, invoking fs.close on scope release; File.read calls fs.read on that descriptor and advances its own position. The errno adapter maps ENOENT to NotFound and EACCES/EPERM to PermissionDenied. Path's POSIX normalize processes lexical slash and dot segments without an I/O call. Preserve descriptor ownership and distinct structured error tags.

Evidence: [packages/platform/node-shared/src/NodeFileSystem.ts#L248-L269](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/platform/node-shared/src/NodeFileSystem.ts#L248-L269), [packages/platform/node-shared/src/NodeFileSystem.ts#L280-L286](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/platform/node-shared/src/NodeFileSystem.ts#L280-L286), [packages/platform/node-shared/src/NodeFileSystem.ts#L358-L374](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/platform/node-shared/src/NodeFileSystem.ts#L358-L374), [packages/platform/node-shared/src/internal/utils.ts#L6-L21](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/platform/node-shared/src/internal/utils.ts#L6-L21), [packages/effect/src/Path.ts#L317-L350](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Path.ts#L317-L350), [packages/effect/src/Path.ts#L543-L556](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Path.ts#L543-L556)

**Port boundary.** Native path string operations, host error mapping and scoped descriptor cleanup suffice. Lexical normalization does not resolve symlinks or establish containment. A close failure is converted to a defect by this adapter.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-host-stdio

[Provide substitutable standard streams and terminal input](../strata/host.md#effna-host-stdio)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Stdio describes stdin as a byte stream and stdout/stderr as independent sinks; make accepts supplied implementations, and layerTest overrides defaults with injected input and capture sinks. NodeTerminal.readInput turns keypresses into UserInput queue entries, while the stdin end handler ends the queue and scope cleanup removes listeners; EOF is a Done signal, not a fabricated character.

Evidence: [packages/effect/src/Stdio.ts#L88-L94](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Stdio.ts#L88-L94), [packages/effect/src/Stdio.ts#L134-L144](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Stdio.ts#L134-L144), [packages/effect/src/Stdio.ts#L166-L175](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Stdio.ts#L166-L175), [packages/platform/node-shared/src/NodeStdio.ts#L29-L65](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/platform/node-shared/src/NodeStdio.ts#L29-L65), [packages/platform/node-shared/src/NodeTerminal.ts#L124-L161](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/platform/node-shared/src/NodeTerminal.ts#L124-L161)

**Port boundary.** Injected reader/writer interfaces and an explicit end marker suffice; full stream and sink APIs are one implementation. Terminal.readInput's Node adapter creates an interval without a fallback try/catch, unlike Runtime.makeRunMain's keepalive.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-host-main

[Translate program exit and shutdown into process teardown](../strata/host.md#effna-host-main)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Runtime.makeRunMain forks the main fiber and gives a platform hook its fiber and teardown. Node's hook interrupts that fiber on SIGINT/SIGTERM and observes its completed exit before removing listeners and calling teardown. Finalizers belonging to the program's scope must finish as part of fiber completion; defaultTeardown maps success to zero and other failures to their error code, with interruption-specific handling.

Evidence: [packages/effect/src/Runtime.ts#L183-L198](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Runtime.ts#L183-L198), [packages/effect/src/Runtime.ts#L289-L308](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Runtime.ts#L289-L308), [packages/platform/node-shared/src/NodeRuntime.ts#L38-L60](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/platform/node-shared/src/NodeRuntime.ts#L38-L60)

**Port boundary.** A host signal hook, cancellable task with joined finalizers, and exit-code mapping suffice. The runner does not automatically scope arbitrary resource acquisition; the main must arrange its scope. Node only calls process.exit for signals or nonzero code.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-host-process

[Describe, spawn and pipe child processes under a lifetime](../strata/host.md#effna-host-process)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

The Node spawner flattens a pipeline, spawns each command, and supplies the preceding handle's selected stdout stream as the next child's stdin. spawnCommand uses acquireRelease, closing feeder scope concurrently with process release; exitCode returns a non-null numeric code as a success even when nonzero. For a referenced running child, release sends a termination signal and waits, optionally escalating to SIGKILL after a configured timeout.

Evidence: [packages/platform/node-shared/src/NodeChildProcessSpawner.ts#L584-L610](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/platform/node-shared/src/NodeChildProcessSpawner.ts#L584-L610), [packages/platform/node-shared/src/NodeChildProcessSpawner.ts#L677-L708](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/platform/node-shared/src/NodeChildProcessSpawner.ts#L677-L708), [packages/platform/node-shared/src/NodeChildProcessSpawner.ts#L733-L756](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/platform/node-shared/src/NodeChildProcessSpawner.ts#L733-L756), [packages/platform/node-shared/src/NodeChildProcessSpawner.ts#L777-L801](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/platform/node-shared/src/NodeChildProcessSpawner.ts#L777-L801)

**Port boundary.** OS spawn/pipes and scoped termination suffice; general effna-host-stdio injection is not required. The acceptance's unconditional no-orphan claim exceeds this adapter: explicitly unreferenced children are skipped, termination errors are ignored during cleanup, default termination can wait indefinitely, and escalation has a finite grace wait rather than proof every descendant is gone.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-host-address

[Parse network identifiers and resolve hostnames via a replaceable resolver](../strata/host.md#effna-host-address)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

IpNetwork.fromString parses a required CIDR prefix and make rejects nonzero host bits. contains checks address family then masks candidate bytes and compares them to the canonical network bytes; first and last addresses derive from network and complement mask, respectively. AddressResolver.make accepts a supplied Dns service and passes hostname lookups to that service, allowing a fake without consulting system DNS.

Evidence: [packages/effect/src/net/IpNetwork.ts#L160-L168](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/net/IpNetwork.ts#L160-L168), [packages/effect/src/net/IpNetwork.ts#L181-L194](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/net/IpNetwork.ts#L181-L194), [packages/effect/src/net/IpNetwork.ts#L261-L270](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/net/IpNetwork.ts#L261-L270), [packages/effect/src/net/IpNetwork.ts#L389-L403](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/net/IpNetwork.ts#L389-L403), [packages/effect/src/net/IpNetwork.ts#L416-L433](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/net/IpNetwork.ts#L416-L433), [packages/effect/src/net/AddressResolver.ts#L156-L157](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/net/AddressResolver.ts#L156-L157), [packages/effect/src/net/AddressResolver.ts#L175-L201](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/net/AddressResolver.ts#L175-L201)

**Port boundary.** CIDR parsing/masking is pure and needs no resolver. Fake DNS injection is shared with effna-host-resolver, but neither entire public capability must precede the other. Strict fromString rejects a noncanonical host address; fromAddress is a separate canonicalizing operation. /0 has no immediately outside address in its family.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-host-socket

[Expose scoped connection lifetimes and datagram message boundaries](../strata/host.md#effna-host-socket)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Node dgram emits one message event per packet and forwards each payload and source to ReaderState.push, which creates a separate Datagram object; reader pulls can batch objects without concatenating their payloads. For a stream-backed Socket, scoped release cancels the native reader; its pull translates the resulting done into a SocketCloseError rather than an empty success. The WebSocket adapter explicitly fails pending pulls on close and scope release.

Evidence: [packages/platform/node-shared/src/NodeDatagramSocket.ts#L563-L580](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/platform/node-shared/src/NodeDatagramSocket.ts#L563-L580), [packages/platform/node-shared/src/NodeDatagramSocket.ts#L592-L612](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/platform/node-shared/src/NodeDatagramSocket.ts#L592-L612), [packages/effect/src/socket/DatagramSocket.ts#L637-L645](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/socket/DatagramSocket.ts#L637-L645), [packages/effect/src/socket/DatagramSocket.ts#L677-L689](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/socket/DatagramSocket.ts#L677-L689), [packages/effect/src/socket/DatagramSocket.ts#L883-L894](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/socket/DatagramSocket.ts#L883-L894), [packages/effect/src/socket/Socket.ts#L1103-L1115](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/socket/Socket.ts#L1103-L1115), [packages/effect/src/socket/Socket.ts#L1330-L1365](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/socket/Socket.ts#L1330-L1365)

**Port boundary.** Native packet-oriented sockets and cancellable scoped readers suffice; batches preserve each packet as a separate object. The datagram receive queue has finite capacity and dropping/sliding overflow, so it does not promise lossless delivery under arbitrary overload. Socket close is a typed failure rather than normal Done in this API.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-host-workers

[Bridge worker requests, ownership transfer and termination](../strata/host.md#effna-host-workers)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

The low-level Worker API is a message transport, not itself a request correlator. RpcClient.makeProtocolWorker assigns entries keyed by request id and records client, worker and latch; responses route by requestId and Exit removes the entry. When backing.run fails, its handler removes entries belonging to that worker, opens their latches and sends ClientProtocolError to the corresponding clients. NodeWorker's exit listener completes the run failure, so outstanding RPCs settle even if replies arrive out of order or a worker exits.

Evidence: [packages/effect/src/workers/Worker.ts#L38-L79](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workers/Worker.ts#L38-L79), [packages/effect/src/rpc/RpcClient.ts#L1530-L1563](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/RpcClient.ts#L1530-L1563), [packages/effect/src/rpc/RpcClient.ts#L1571-L1600](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/RpcClient.ts#L1571-L1600), [packages/effect/src/rpc/RpcClient.ts#L1632-L1653](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/RpcClient.ts#L1632-L1653), [packages/platform/node/src/NodeWorker.ts#L33-L66](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/platform/node/src/NodeWorker.ts#L33-L66), [packages/platform/node/src/NodeWorker.ts#L69-L103](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/platform/node/src/NodeWorker.ts#L69-L103), [packages/effect/src/rpc/RpcClient.ts#L280-L304](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/RpcClient.ts#L280-L304)

**Port boundary.** A request-id map and transport failure notification suffice without all of effna-rpc-session. Correlation/settlement are supplied by the RPC worker protocol, not raw Worker.send/run; consumers using raw messages must implement them. Node thread termination is awaited via its promise, whereas the child-process kill fallback does not itself wait for an exit acknowledgement.

**Lead clarification.** Test reverse replies with the request-correlation protocol installed on top of the worker transport. Do not require a raw Worker to supply that correlation itself.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-host-resolver

[Resolve normalized host endpoints through injectable network services](../strata/host.md#effna-host-resolver)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

AddressResolver.make closes over the injected dns object. resolve first converts an unparsed target with Host.hostPortFromInput and propagates its NetAddressError; only a successfully parsed hostname goes to dns.lookup. It maps each usable IP to an InetAddress using the original port, and handles IP literals without DNS.

Evidence: [packages/effect/src/net/AddressResolver.ts#L156-L166](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/net/AddressResolver.ts#L156-L166), [packages/effect/src/net/AddressResolver.ts#L175-L211](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/net/AddressResolver.ts#L175-L211), [packages/effect/test/net/AddressResolver.test.ts#L40-L57](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/net/AddressResolver.test.ts#L40-L57)

**Port boundary.** A validated host-port parser and injected lookup function suffice without general CIDR support from effna-host-address. DNS-returned link-local IPv6 addresses are filtered because lookup does not supply a scope; an all-link-local answer is an error.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-host-keepalive

[Keep a main process alive for unfinished Effect work](../strata/host.md#effna-host-keepalive)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

makeRunMain creates a long interval inside a try block on the main fiber, registers an observer to clear it when the fiber completes, and then calls the host hook and runs the main effect. Thus an asynchronous main has a host event-loop handle until completion triggers teardown; an unavailable or throwing setInterval is caught so main initialization continues.

Evidence: [packages/effect/src/Runtime.ts#L289-L308](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Runtime.ts#L289-L308), [packages/platform/node-shared/src/NodeRuntime.ts#L38-L51](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/platform/node-shared/src/NodeRuntime.ts#L38-L51), [packages/effect/test/EffectKeepAlive.test.ts#L4-L38](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/EffectKeepAlive.test.ts#L4-L38), [packages/effect/test/EffectKeepAlive.test.ts#L41-L69](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/EffectKeepAlive.test.ts#L41-L69)

**Port boundary.** A native host keepalive handle and completion cleanup suffice; the capability overlaps effna-host-main but need not provide a complete process signal adapter. Catching timer creation failure prevents a crash, not early process exit when the host supplies no other keepalive. The cited upstream test mocks timers and uses Effect.void; it does not itself demonstrate an asynchronous-only process surviving.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.


## Cryptographic services and JOSE envelopes

### effna-crypto-cipher

[Delegate encryption and randomness to capability-bearing providers](../strata/crypto.md#effna-crypto-cipher)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Aead.layerWebCryptoWith validates arguments and selects the key's implementation. For AES-GCM it imports a key with encrypt/decrypt usage, supplies nonce and optional additionalData with a 128-bit tag, and invokes subtle encrypt/decrypt. The decrypt promise yields bytes only on provider success and maps authentication failure to DecryptionFailed. Preserve authenticated associated data and never emit failed-decrypt plaintext.

Evidence: [packages/effect/src/crypto/Aead.ts#L370-L431](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/crypto/Aead.ts#L370-L431)

**Port boundary.** An audited native AEAD provider, key, nonce and authenticated failure boundary suffice; service injection and random key generation are integration choices for this test. Supplied implementations and ChaCha paths are separate and must independently enforce authentication-before-release. Nonce uniqueness remains a caller responsibility.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-crypto-keys

[Derive, wrap and import keys with distinct usage constraints](../strata/crypto.md#effna-crypto-keys)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

KeyWrap's AES-KW path imports the wrapping key for wrapKey/unwrapKey, wraps target bytes as an extractable temporary key, and delegates integrity checking on unwrap to WebCrypto before rebuilding the typed target key. Password.hash derives with a random salt; verify decodes stored algorithm/salt/hash, re-derives using the submitted password, and compares via timingSafeEqual. Preserve usage restrictions and fail wrong-key unwrap before returning key material.

Evidence: [packages/effect/src/crypto/KeyWrap.ts#L416-L480](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/crypto/KeyWrap.ts#L416-L480), [packages/effect/src/crypto/KeyWrap.ts#L497-L515](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/crypto/KeyWrap.ts#L497-L515), [packages/effect/src/crypto/Password.ts#L230-L247](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/crypto/Password.ts#L230-L247)

**Port boundary.** An audited AES-KW or authenticated wrapping provider and password KDF plus secure comparison suffice; effna-crypto-cipher's AEAD API is not used by AES-KW. RSA-OAEP follows another branch. Password verification relies on trusted stored cost parameters or separate cost limits, not only constant-time comparison.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-crypto-sign

[Compute digests and verify keyed integrity and signatures](../strata/crypto.md#effna-crypto-sign)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Signature.layerWebCrypto resolves the private/public key, delegates sign and verify with algorithm parameters, and returns false for a wrong signature length before provider verification. Digest's SHA-256 uses webCryptoDigest, which delegates to subtle.digest when no built-in implementation is supplied. Verify changed data against the original signature and independently compare digest output with a known vector.

Evidence: [packages/effect/src/crypto/Signature.ts#L512-L545](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/crypto/Signature.ts#L512-L545), [packages/effect/src/crypto/Digest.ts#L82-L85](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/crypto/Digest.ts#L82-L85), [packages/effect/src/crypto/Digest.ts#L159-L164](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/crypto/Digest.ts#L159-L164), [packages/effect/src/crypto/internal/digest.ts#L5-L15](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/crypto/internal/digest.ts#L5-L15)

**Port boundary.** Audited provider signing/verification and hashing suffice; key generation/injection and a generic effect runtime are not intrinsically required. Provider verify returns a boolean for invalid signatures, while provider errors can fail separately; neither implies all algorithms behave identically.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-crypto-jose

[Resolve keys and validate signed or encrypted token envelopes](../strata/crypto.md#effna-crypto-jose)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Jwt.verify first invokes Jws.verify before decoding claims. Jws.parse splits compact segments and verifies the original encoded header.payload bytes; key algorithm must match the protected alg, then Signature or Mac verify gates release of the payload. Jwt.checkClaims validates registered claim types and rejects exp at or before current time minus tolerance. The key-set variant additionally checks a nonempty asymmetric algorithm allowlist before key resolution and verifies resolved-key algorithm.

Evidence: [packages/effect/src/jose/Jws.ts#L156-L171](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/jose/Jws.ts#L156-L171), [packages/effect/src/jose/Jws.ts#L179-L195](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/jose/Jws.ts#L179-L195), [packages/effect/src/jose/Jws.ts#L267-L281](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/jose/Jws.ts#L267-L281), [packages/effect/src/jose/Jws.ts#L300-L311](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/jose/Jws.ts#L300-L311), [packages/effect/src/jose/Jwt.ts#L188-L203](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/jose/Jwt.ts#L188-L203), [packages/effect/src/jose/Jwt.ts#L223-L226](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/jose/Jwt.ts#L223-L226), [packages/effect/src/jose/Jwt.ts#L331-L349](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/jose/Jwt.ts#L331-L349), [packages/effect/src/jose/Jwt.ts#L361-L383](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/jose/Jwt.ts#L361-L383)

**Port boundary.** Base64url decoding (the relevant part of effna-wire-armour), a trusted key and clock, and claims parsing are also necessary; full armour, key-wrapping and JWE are not. Direct Jwt.verify has no separate algorithms option: it binds alg to the supplied key. Explicit allowlisting is offered by verifyWithKeySet; exp is checked when present, not automatically required.

**Direct prerequisites (dependent → prerequisite):**

- `effna-crypto-sign`: Signed token acceptance requires signature or MAC verification over the compact signing input before claims are trusted; upstream Jws dispatches to Signature.verify or Mac.verify and rejects false.


## HTTP messages, transport and routing

### effna-http-message

[Construct and interpret HTTP messages without losing wire distinctions](../strata/http.md#effna-http-message)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

UrlParams stores ordered key/value pairs: append adds another pair, getAll collects matching values and serialization uses URLSearchParams. HttpServerResponse.stream wraps a stream body; toWeb appends every cookie as a Set-Cookie field and converts the stream to a ReadableStream. Empty uses Body.empty while a zero-length Uint8Array is a separate body variant and becomes a present byte body in toWeb. Preserve multiplicity and body variant through the wire adapter.

Evidence: [packages/effect/src/http/UrlParams.ts#L263-L275](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/UrlParams.ts#L263-L275), [packages/effect/src/http/UrlParams.ts#L405-L412](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/UrlParams.ts#L405-L412), [packages/effect/src/http/UrlParams.ts#L453-L454](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/UrlParams.ts#L453-L454), [packages/effect/src/http/HttpServerResponse.ts#L474-L490](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpServerResponse.ts#L474-L490), [packages/effect/src/http/HttpServerResponse.ts#L1027-L1042](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpServerResponse.ts#L1027-L1042), [packages/effect/src/http/HttpServerResponse.ts#L1075-L1088](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpServerResponse.ts#L1075-L1088), [packages/effect/src/http/HttpServerResponse.ts#L1104-L1115](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpServerResponse.ts#L1104-L1115), [packages/effect/src/http/HttpBody.ts#L285-L297](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpBody.ts#L285-L297)

**Port boundary.** A multimap, distinct optional body representation and native stream adapter suffice; the empty response defaults to status 204, so compare with an explicit body-permitting status when testing absent versus present empty body.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-http-client

[Transform requests, execute transport and decode or classify responses](../strata/http.md#effna-http-client)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

HttpClient.make constructs an AbortController, gives the transport its signal, and aborts it if interrupted before a response; FetchHttpClient passes that signal to fetch and wraps the returned response without filtering status. filterStatus transforms the response effect and constructs a StatusCodeError containing both response and request on a rejected status. Preserve transport success separately from status classification and propagate cancellation into the in-flight transport.

Evidence: [packages/effect/src/http/HttpClient.ts#L613-L619](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpClient.ts#L613-L619), [packages/effect/src/http/HttpClient.ts#L699-L725](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpClient.ts#L699-L725), [packages/effect/src/http/HttpClient.ts#L726-L744](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpClient.ts#L726-L744), [packages/effect/src/http/FetchHttpClient.ts#L119-L150](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/FetchHttpClient.ts#L119-L150), [packages/effect/src/http/HttpClientResponse.ts#L284-L301](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpClientResponse.ts#L284-L301)

**Port boundary.** The fake transport can supply a native response and honor AbortSignal; the full message acceptance including multiple cookies and streamed output is unnecessary. After headers arrive, body lifetime is a separate scope/reader concern, not established by pre-response interruption alone.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-http-router

[Match method and path and execute middleware around the selected handler](../strata/http.md#effna-http-router)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

HttpRouter.asHttpEffect looks up request method and URL, fails RouteNotFound when no match exists and otherwise places route and params in context before running the selected handler. FindMyWay.find consults a per-method exact static path map before parameter matching. Global middleware wraps the resulting handler once per registered middleware function. Preserve literal precedence, method isolation and a single around-effect exit observation.

Evidence: [packages/effect/src/http/HttpRouter.ts#L205-L231](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpRouter.ts#L205-L231), [packages/effect/src/http/HttpRouter.ts#L233-L268](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpRouter.ts#L233-L268), [packages/effect/src/http/FindMyWay/internal/router.ts#L325-L328](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/FindMyWay/internal/router.ts#L325-L328), [packages/effect/src/http/FindMyWay/internal/router.ts#L392-L406](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/FindMyWay/internal/router.ts#L392-L406)

**Port boundary.** A route trie or exact-map plus parameter fallback and a middleware wrapper suffice. Global middleware surrounds the whole lookup, including failures; route-specific middleware has a different installation scope. HEAD may intentionally fall back to GET.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-http-files

[Serve static content with conditional response metadata](../strata/http.md#effna-http-files)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

The static handler resolves and stats the requested path before serving it, returning not found on absent files unless configured SPA fallback applies. HttpPlatform.fileResponse stats that same path and derives its ETag from its file info. For conditional requests serveFile builds the response metadata, compares If-None-Match, and returns a bodyless 304 with selected headers on a match; otherwise it proceeds with the file response. Preserve path-specific stat and validators, and avoid sending the response body on 304.

Evidence: [packages/effect/src/http/HttpStaticServer.ts#L117-L145](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpStaticServer.ts#L117-L145), [packages/effect/src/http/HttpStaticServer.ts#L195-L212](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpStaticServer.ts#L195-L212), [packages/effect/src/http/HttpStaticServer.ts#L501-L517](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpStaticServer.ts#L501-L517), [packages/effect/src/http/HttpStaticServer.ts#L520-L543](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpStaticServer.ts#L520-L543), [packages/effect/src/http/HttpPlatform.ts#L95-L124](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpPlatform.ts#L95-L124)

**Port boundary.** A fake filesystem, metadata-derived validator and response constructor suffice; full HTTP router and streamed-cookie acceptance are not required. SPA fallback intentionally may serve an index for qualifying missing extensionless HTML requests.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-http-multipart

[Frame streamed multipart fields and scoped files](../strata/http.md#effna-http-multipart)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Multipart.makeConfig passes fiber-configured part and body limits to MultipartParser.make. The underlying delimiter search retains a possible needle suffix and prepends it to the next chunk, so split boundaries are recognized. On each delimiter the parser emits the completed field once, then resets part state. When a part exceeds maxPartSize it stops and calls onError; the higher-level stream converts that limit into FileTooLarge instead of silently succeeding.

Evidence: [packages/effect/src/http/MultipartParser.ts#L100-L107](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/MultipartParser.ts#L100-L107), [packages/effect/src/http/MultipartParser/internal/search.ts#L88-L116](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/MultipartParser/internal/search.ts#L88-L116), [packages/effect/src/http/MultipartParser/internal/search.ts#L118-L145](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/MultipartParser/internal/search.ts#L118-L145), [packages/effect/src/http/MultipartParser/internal/multipart.ts#L95-L106](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/MultipartParser/internal/multipart.ts#L95-L106), [packages/effect/src/http/MultipartParser/internal/multipart.ts#L112-L148](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/MultipartParser/internal/multipart.ts#L112-L148), [packages/effect/src/http/Multipart.ts#L471-L481](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/Multipart.ts#L471-L481), [packages/effect/src/http/Multipart.ts#L551-L565](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/Multipart.ts#L551-L565), [packages/effect/src/http/Multipart.ts#L595-L606](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/Multipart.ts#L595-L606)

**Port boundary.** Chunked byte input and a delimiter matcher are enough; disk persistence and scoped temporary-file cleanup are outside this specific acceptance. MaxPartSize counts parser chunks including part headers, so it should not be described as a pure payload-byte limit without qualification.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.


## Schema-first HTTP contracts

### effna-api-declare

[Define endpoints with separate path, query, body, success and error schemas](../strata/api.md#effna-api-declare)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

HttpApiSchema.status annotates each error schema with its status. The builder derives parameter, query, header and payload decoders, runs them before invoking the non-raw business handler, and builds an encoder union of declared error schemas. Each response transformation selects its own annotated error status and constructs the response with that status. Preserve separate schemas and status annotations rather than flattening errors into one generic status.

Evidence: [packages/effect/src/http-api/HttpApiSchema.ts#L143-L160](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiSchema.ts#L143-L160), [packages/effect/src/http-api/HttpApiBuilder.ts#L945-L969](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiBuilder.ts#L945-L969), [packages/effect/src/http-api/HttpApiBuilder.ts#L972-L995](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiBuilder.ts#L972-L995), [packages/effect/src/http-api/HttpApiBuilder.ts#L1014-L1023](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiBuilder.ts#L1014-L1023), [packages/effect/src/http-api/HttpApiBuilder.ts#L1051-L1058](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiBuilder.ts#L1051-L1058), [packages/effect/src/http-api/HttpApiBuilder.ts#L1406-L1415](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiBuilder.ts#L1406-L1415), [packages/effect/src/http-api/HttpApiBuilder.ts#L1453-L1468](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiBuilder.ts#L1453-L1468), [packages/effect/src/http-api/HttpApiBuilder.ts#L1513-L1529](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiBuilder.ts#L1513-L1529)

**Port boundary.** Declaration itself is independent of execution, but its acceptance is not. Raw handlers bypass payload decoding, and middleware runs around the decode/handler effect; do not infer that malformed inputs bypass middleware.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

Reviewed, not a blocker: `effna-api-execute` — The status and malformed-input cases do need to exercise the builder, but a minimal local handler suffices. A fully generated client and the in-memory client/server execution bridge are not prerequisites to declaring or testing the endpoint.

### effna-api-execute

[Derive mutually compatible handlers and clients including in-memory execution](../strata/api.md#effna-api-execute)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

HttpApiTest.groups constructs a router-backed handler, then creates an in-memory HttpClient whose requests are converted to server requests in child scopes and whose server responses become client responses. HttpApiClient derives per-status success and error decoders; a declared error response is decoded and then failed as the typed error, while an undeclared status uses fallback. Preserve the same endpoint status/schema mapping at both sides and scope ownership of any streamed response.

Evidence: [packages/effect/src/http-api/HttpApiTest.ts#L113-L144](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiTest.ts#L113-L144), [packages/effect/src/http-api/HttpApiClient.ts#L1050-L1085](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiClient.ts#L1050-L1085), [packages/effect/src/http-api/HttpApiClient.ts#L1088-L1109](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiClient.ts#L1088-L1109), [packages/effect/src/http-api/HttpApiClient.ts#L1125-L1129](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiClient.ts#L1125-L1129), [packages/effect/src/http-api/HttpApiBuilder.ts#L1406-L1414](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiBuilder.ts#L1406-L1414)

**Port boundary.** A shared endpoint descriptor, status-dispatched codec and local request/response bridge are the smaller foundation. The full effna-api-declare acceptance also tests malformed input and multiple distinct errors, not necessary for the stated one-error round trip; avoid a circular coarse edge.

**Direct prerequisites (dependent → prerequisite):**

- `effna-api-declare`: The generated handler and client both use the declared error/status/schema mapping: without that shared contract a not-found result cannot round-trip as the specified typed error. The declaration can be verified on the builder side alone.

### effna-api-security

[Supply authenticated context from endpoint middleware](../strata/api.md#effna-api-security)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

The builder applies each endpoint middleware around its handler effect. For security middleware it derives credential decoders, then passes the decoded credential and wrapped handler to the configured service; an authenticating service can reject without evaluating the handler or provide an authenticated context before evaluating it. Preserve credential extraction, authorization-before-handler and service scoping.

Evidence: [packages/effect/src/http-api/HttpApiBuilder.ts#L568-L602](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiBuilder.ts#L568-L602), [packages/effect/src/http-api/HttpApiBuilder.ts#L972-L976](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiBuilder.ts#L972-L976), [packages/effect/src/http-api/HttpApiBuilder.ts#L1089-L1103](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiBuilder.ts#L1089-L1103), [packages/effect/src/http-api/HttpApiBuilder.ts#L1120-L1151](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiBuilder.ts#L1120-L1151)

**Port boundary.** Credential extraction alone is not authentication: missing bearer or API-key input becomes an empty redacted credential, and the user-provided middleware must reject it. A direct middleware/handler test suffices without the full generated-client effna-api-execute behavior.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-api-openapi

[Derive machine-readable paths, schemas and documentation routes](../strata/api.md#effna-api-openapi)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

OpenApi.fromApi builds a document by visiting groups and endpoints. For each endpoint it creates an operation, translates route parameters and assigns that operation at its path and method; security middleware registers named schemes and combines stacked middleware as AND with alternatives within each as OR. Collected schema ASTs are converted together into a representation and OpenAPI JSON Schema multi-document, then definitions are installed as components. Preserve operation-local security and shared reference targets.

Evidence: [packages/effect/src/http-api/OpenApi.ts#L312-L326](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/OpenApi.ts#L312-L326), [packages/effect/src/http-api/OpenApi.ts#L342-L373](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/OpenApi.ts#L342-L373), [packages/effect/src/http-api/OpenApi.ts#L421-L438](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/OpenApi.ts#L421-L438), [packages/effect/src/http-api/OpenApi.ts#L547-L575](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/OpenApi.ts#L547-L575), [packages/effect/src/http-api/OpenApi.ts#L643-L655](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/OpenApi.ts#L643-L655), [packages/effect/src/http-api/OpenApi.ts#L717-L761](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/OpenApi.ts#L717-L761)

**Port boundary.** Static endpoint, schema and security descriptors plus JSON Schema reference allocation suffice. Actual auth enforcement (effna-api-security), handler dispatch (effna-api-execute), and recursive validation rebuild (effna-schema-represent) exceed this documentation acceptance.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.


## SQL statements, sessions and derived access

### effna-sql-compile

[Compile composable SQL fragments with distinct values and identifiers](../strata/sql.md#effna-sql-compile)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

The sql constructor treats a string call as an identifier and a tagged template as segments. templateSegments preserves explicit fragments and segments but converts ordinary interpolations to Parameter. Compiler iteration writes identifier output via dialect onIdentifier, writes placeholders for parameters and pushes values to binds in encounter order. SQLite's compiler uses ? and escapes identifiers with double-quote syntax. Preserve the separation between untrusted values, explicitly quoted identifiers and deliberately raw literals.

Evidence: [packages/effect/src/sql/Statement.ts#L645-L659](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/sql/Statement.ts#L645-L659), [packages/effect/src/sql/Statement.ts#L730-L749](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/sql/Statement.ts#L730-L749), [packages/effect/src/sql/Statement.ts#L948-L982](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/sql/Statement.ts#L948-L982), [packages/effect/src/sql/Statement.ts#L1190-L1200](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/sql/Statement.ts#L1190-L1200), [packages/effect/src/sql/Statement.ts#L1701-L1701](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/sql/Statement.ts#L1701-L1701)

**Port boundary.** An ordered segment compiler and dialect quoting function suffice; no database connection is necessary. sql.unsafe and sql.literal deliberately allow raw SQL and do not provide parameterization of their literal text.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-sql-session

[Reserve a session across transactions and scope streaming cursors](../strata/sql.md#effna-sql-session)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

The transaction wrapper reads an existing transaction connection from context for nested scopes, increments its savepoint depth, and uses that same connection for SAVEPOINT and failure rollback. Top-level acquisition is scoped and closes after transaction finalization. Statement.stream acquires a scoped connection and delegates streaming to the driver. In mysql2, queryStream keeps its permit during cancellation, destroys the stream, awaits statement.cancel and releases only afterward; cancellation waits for query settlement and KILL completion or destroys the connection on timeout. Preserve both transaction affinity and cancellation-before-reuse at the driver boundary.

Evidence: [packages/effect/src/sql/SqlClient.ts#L713-L739](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/sql/SqlClient.ts#L713-L739), [packages/effect/src/sql/SqlClient.ts#L740-L757](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/sql/SqlClient.ts#L740-L757), [packages/effect/src/sql/SqlClient.ts#L783-L804](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/sql/SqlClient.ts#L783-L804), [packages/effect/src/sql/Statement.ts#L1532-L1553](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/sql/Statement.ts#L1532-L1553), [packages/sql/mysql2/src/MysqlClient.ts#L574-L617](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/sql/mysql2/src/MysqlClient.ts#L574-L617), [packages/sql/mysql2/src/MysqlClient.ts#L625-L670](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/sql/mysql2/src/MysqlClient.ts#L625-L670)

**Port boundary.** The generic executeStream interface does not itself guarantee the driver has cancelled and acknowledged the cursor; mysql2 implements a concrete guarded cancellation, while several other drivers report executeStream unimplemented. A fake connection and scoped cancellation handshake suffice to exercise this acceptance.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-sql-schema

[Validate query inputs and outputs and batch model operations](../strata/sql.md#effna-sql-schema)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

SqlResolver.findById encodes and partitions request IDs, executes the batch once, decodes the entire result array before completing requests, and matches each decoded row by ResultId through the request map. Returned order is therefore independent of request order, while unfilled keys complete with NoSuchElement. A bad row fails decoding rather than being mistaken for a missing key. Preserve decode-before-completion and key-based matching.

Evidence: [packages/effect/src/sql/SqlResolver.ts#L242-L259](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/sql/SqlResolver.ts#L242-L259), [packages/effect/src/sql/SqlResolver.ts#L261-L294](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/sql/SqlResolver.ts#L261-L294)

**Port boundary.** A per-key map, injected batched execute callback and row validator suffice; a real SQL connection, full statement compiler, or the complete all-errors nested-path schema acceptance are not needed. Missing IDs fail rather than yielding an empty collection in findById.

**Direct prerequisites (dependent → prerequisite):**

- `effna-services-batch`: SqlResolver.findById relies on collecting independent requests and correlating their completions, including missing keys. Decode failure must not strand any pending request.

### effna-sql-migrate

[Discover, order and record migrations durably](../strata/sql.md#effna-sql-migrate)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

fromRecord parses numbered names and sorts by id. The migrator reads the latest recorded id, rejects duplicate ids and selects only newer migrations. On transactional dialects it inserts required rows before running the migrations but executes the entire run with sql.withTransaction, so a failed migration rolls back the records. On ClickHouse it executes without a transaction and inserts each record only after that migration succeeds. Preserve the appropriate atomicity or success-before-record policy.

Evidence: [packages/effect/src/sql/Migrator.ts#L192-L215](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/sql/Migrator.ts#L192-L215), [packages/effect/src/sql/Migrator.ts#L263-L305](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/sql/Migrator.ts#L263-L305), [packages/effect/src/sql/Migrator.ts#L307-L327](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/sql/Migrator.ts#L307-L327), [packages/effect/src/sql/Migrator.ts#L350-L355](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/sql/Migrator.ts#L350-L355), [packages/effect/src/sql/Migrator.ts#L447-L459](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/sql/Migrator.ts#L447-L459)

**Port boundary.** The transactional branch needs a transaction with rollback, a narrower primitive than effna-sql-session's combined nested-savepoint and cursor-interruption acceptance; ClickHouse uses a nontransactional alternative. Selection uses the highest recorded id, not a set of all previously applied ids, so missing earlier migrations are not backfilled.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.


## Persistent records and admission policies

### effna-persistence-kv

[Address durable entries and preserve namespace, encoding and expiry](../strata/persistence.md#effna-persistence-kv)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

KeyValueStore.prefix wraps get/set/remove with prefix+key, isolating distinct noncolliding namespaces. Persistence.make selects backing storage by storeId and maps persistable keys through PrimaryKey.value; single get returns undefined on backing miss or deserializes the Exit. The KVS backing JSON-decodes value and expiry, deletes expired records and returns undefined, but reports malformed JSON as PersistenceError. Preserve namespace separation, expiry-as-miss and decode-error distinction for single get.

Evidence: [packages/effect/src/persistence/KeyValueStore.ts#L344-L366](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/KeyValueStore.ts#L344-L366), [packages/effect/src/persistence/Persistence.ts#L152-L165](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/Persistence.ts#L152-L165), [packages/effect/src/persistence/Persistence.ts#L209-L216](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/Persistence.ts#L209-L216), [packages/effect/src/persistence/Persistence.ts#L1083-L1119](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/Persistence.ts#L1083-L1119)

**Port boundary.** Raw prefix concatenation requires noncolliding prefixes/key combinations; it is not an intrinsically collision-free tuple encoding. getMany intentionally treats schema decode failure as a miss and schedules removal (Persistence.ts#L175-L207), unlike single get. Memory backing is process-local; durability requires a durable backend.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-persistence-cache

[Reuse successful lookups across in-memory cache lifetimes](../strata/persistence.md#effna-persistence-cache)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

PersistedCache.make opens a Persistence store by storeId, then creates an independent in-memory Cache. A memory miss reads the persistent store and replays a present Exit; a persistent miss invokes lookup, captures its Exit and stores it with persistent TTL. inMemoryTTL independently controls memory expiry, so another cache or a later memory miss can reuse the persistent result until persistent expiry.

Evidence: [packages/effect/src/persistence/PersistedCache.ts#L88-L115](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/PersistedCache.ts#L88-L115), [packages/effect/src/persistence/Persistence.ts#L152-L165](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/Persistence.ts#L152-L165), [packages/effect/src/persistence/Persistence.ts#L209-L216](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/Persistence.ts#L209-L216), [packages/effect/src/persistence/Persistence.ts#L265-L281](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/Persistence.ts#L265-L281)

**Port boundary.** The implementation stores failure Exits too, subject to configured TTL, not only successful lookups. SchemaError on persistent get is deliberately converted to miss and triggers a new lookup; other persistence failures are not generally suppressed.

**Direct prerequisites (dependent → prerequisite):**

- `effna-persistence-kv`: Persistent reads and TTL writes supply cross-cache reuse and eventual expiration.

- `effna-program-memo`: The front Cache stores each lookup result with an independent in-memory TTL.

### effna-persistence-queue

[Offer and process durable work with completion acknowledgement](../strata/persistence.md#effna-persistence-queue)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

PersistedQueue factory encodes offered values and delegates to a named store; take opens a scope around store.take, decoding and invoking the handler so the store's finalizer sees its Exit. The memory store marks an item processing and registers a finalizer: success marks completed, ordinary failure returns it to pending after retry delay unless attempts are exhausted, and interruption is returned without consuming an attempt. Redis uses persistent pending/lock records, requeues buffered items on shutdown and periodically resets expired locks; its finalizer acknowledges or retries.

Evidence: [packages/effect/src/persistence/PersistedQueue.ts#L252-L295](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/PersistedQueue.ts#L252-L295), [packages/effect/src/persistence/PersistedQueue.ts#L297-L322](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/PersistedQueue.ts#L297-L322), [packages/effect/src/persistence/PersistedQueue.ts#L670-L724](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/PersistedQueue.ts#L670-L724), [packages/effect/src/persistence/PersistedQueue.ts#L852-L885](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/PersistedQueue.ts#L852-L885), [packages/effect/src/persistence/PersistedQueue.ts#L1038-L1081](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/PersistedQueue.ts#L1038-L1081)

**Port boundary.** A memory store survives reopening only while the same store instance lives; process restart requires Redis/SQL or another durable backend. Delivery is at-least-once around crash-before-ack, not exactly-once processing; exhausted or dead-lettered items do not retry.

**Direct prerequisites (dependent → prerequisite):**

- `effna-scope-drain`: A scoped take registers finalization keyed to the handler's Exit, which acknowledges or returns the item for retry.

### effna-persistence-limit

[Admit or delay work against a keyed rate budget](../strata/persistence.md#effna-persistence-limit)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

RateLimiter.consume defaults to fixed-window and passes key, token count, limit and refill rate to its store. The memory fixedWindow uses a map keyed separately per key, creates or resets that key's counter when its own expiresAt passes, and rejects a count over limit without committing it. Advancing the injected clock permits the expired key to reopen without clearing other counters.

Evidence: [packages/effect/src/persistence/RateLimiter.ts#L98-L115](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/RateLimiter.ts#L98-L115), [packages/effect/src/persistence/RateLimiter.ts#L140-L170](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/RateLimiter.ts#L140-L170), [packages/effect/src/persistence/RateLimiter.ts#L741-L750](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/RateLimiter.ts#L741-L750), [packages/effect/src/persistence/RateLimiter.ts#L771-L793](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/RateLimiter.ts#L771-L793)

**Port boundary.** A keyed counter and clock suffice in one process. Cross-process limits need atomic backend updates, not merely the KV get/set acceptance effna-persistence-kv. The alternate token-bucket and delay modes have different mechanics.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-persistence-breaker

[Trip, probe and recover a failing service](../strata/persistence.md#effna-persistence-breaker)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

CircuitBreaker.execute calls store.admit before invoking the service, classifies its Exit and records the outcome with the admission generation. The memory store increments a closed-state failure streak and opens at the consecutive threshold, recording openUntil and advancing generation. admit rejects while now is earlier than openUntil; after expiry it enters HalfOpen and marks a single probe. record ignores stale generations, closes on probe success and reopens on probe failure.

Evidence: [packages/effect/src/persistence/CircuitBreaker.ts#L529-L573](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/CircuitBreaker.ts#L529-L573), [packages/effect/src/persistence/CircuitBreaker.ts#L688-L693](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/CircuitBreaker.ts#L688-L693), [packages/effect/src/persistence/CircuitBreaker.ts#L1158-L1178](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/CircuitBreaker.ts#L1158-L1178), [packages/effect/src/persistence/CircuitBreaker.ts#L1181-L1242](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/CircuitBreaker.ts#L1181-L1242), [packages/effect/src/persistence/CircuitBreaker.ts#L1244-L1277](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/CircuitBreaker.ts#L1244-L1277)

**Port boundary.** Default onStoreError is allow and callers can request onRejection=allow; rejection-before-service holds under the normal failing admission policy and a functioning store. Shared distributed breaker semantics require an atomic store; a simple persisted KV interface alone is insufficient.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.


## RPC contracts and conversations

### effna-rpc-contract

[Describe and document callable schema-checked procedures and middleware](../strata/rpc.md#effna-rpc-contract)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Rpc.make stores the tag and per-procedure payload, success, error and middleware metadata; RpcGroup.make indexes procedures by tag. OpenRpc.fromRpcGroup walks that map, converts each payload and exit schema into representations, then emits a method named for that procedure with its own params and result descriptors. At execution the server looks up the tag, decodes its payload using that RPC's schema, and applies only its middleware set via service lookup.

Evidence: [packages/effect/src/rpc/Rpc.ts#L976-L1025](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/Rpc.ts#L976-L1025), [packages/effect/src/rpc/RpcGroup.ts#L411-L417](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/RpcGroup.ts#L411-L417), [packages/effect/src/rpc/RpcGroup.ts#L297-L305](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/RpcGroup.ts#L297-L305), [packages/effect/src/rpc/OpenRpc.ts#L418-L456](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/OpenRpc.ts#L418-L456), [packages/effect/src/rpc/OpenRpc.ts#L495-L550](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/OpenRpc.ts#L495-L550), [packages/effect/src/rpc/RpcServer.ts#L545-L559](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/RpcServer.ts#L545-L559), [packages/effect/src/rpc/RpcServer.ts#L610-L626](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/RpcServer.ts#L610-L626), [packages/effect/src/rpc/RpcServer.ts#L992-L1019](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/RpcServer.ts#L992-L1019)

**Port boundary.** Schema descriptors and a service map suffice; a live transport is unnecessary for documentation. Group.middleware applies to all members already in that group, not just the next one; construct/compose groups accordingly. Duplicate tags overwrite in the group map, so distinct descriptions require distinct tags.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-rpc-session

[Multiplex calls, streaming replies and interrupts across one logical session](../strata/rpc.md#effna-rpc-session)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

For each streaming call the client allocates a request id, scoped queue and map entry; chunks are dispatched to the matching id, with optional acknowledgements, and Exit ends or fails only that queue. Closing one stream's scope shuts its queue, removes its entry and sends Interrupt with that id. The server indexes fibers by client and request id, interrupts only the matching handler, and closes its handler scope on exit; the other request's fiber and queue remain independent. Preserve per-call finalization and id routing.

Evidence: [packages/effect/src/rpc/RpcClient.ts#L451-L478](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/RpcClient.ts#L451-L478), [packages/effect/src/rpc/RpcClient.ts#L544-L595](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/RpcClient.ts#L544-L595), [packages/effect/src/rpc/RpcServer.ts#L194-L234](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/RpcServer.ts#L194-L234), [packages/effect/src/rpc/RpcServer.ts#L348-L380](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/RpcServer.ts#L348-L380), [packages/effect/src/rpc/RpcServer.ts#L414-L449](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/RpcServer.ts#L414-L449), [packages/effect/src/rpc/RpcServer.ts#L457-L510](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/RpcServer.ts#L457-L510)

**Port boundary.** A local in-memory transport, per-request task and queues suffice; neither a wire codec nor an OpenRPC document is required to test cancellation. Interrupt send has a one-second timeout and the server returns immediately after interruptUnsafe: client cancellation is not an acknowledgement that the server finalizer has already finished. A test must explicitly observe that finalizer, and an uninterruptible handler can delay it.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-rpc-wire

[Encode and frame RPC messages for stream or worker transports](../strata/rpc.md#effna-rpc-wire)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

The NDJSON serializer makes a fresh parser state per transport, keeps an incremental TextDecoder and trailing string buffer, and appends incoming chunks. It scans complete newline-delimited frames, parses each nonempty line once, then retains only the unconsumed suffix; encode appends a newline per message. A split frame is held until its delimiter arrives and multiple concatenated frames are emitted in order, preserving ids and payloads as JSON fields.

Evidence: [packages/effect/src/rpc/RpcSerialization.ts#L160-L230](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/RpcSerialization.ts#L160-L230), [packages/effect/src/rpc/RpcSerialization.ts#L147-L157](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/RpcSerialization.ts#L147-L157)

**Port boundary.** An incremental UTF-8 decoder, bounded buffer and newline framing are sufficient; worker transport and session dispatch are not prerequisites. Plain json serializer has no framing. Decoding checks JSON syntax but this framing layer alone does not validate the RPC envelope or guarantee delivery exactly once across retries; no unterminated trailing frame is emitted.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.


## Typed GraphQL operations and resolution

### effna-graphql-call

[Execute typed operations with middleware, errors, pages and test handlers](../strata/graphql.md#effna-graphql-call)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

layerTest builds methods from named handlers; a test call suspends the handler with supplied variables. pages starts without after, extracts pageInfo, and only requests another page with the previous endCursor when hasNextPage; missing or unchanged cursors fail. For real responses strict decode constructs ResponseError from the GraphQL errors unchanged, including their path/extensions; a failed HTTP status without GraphQL errors becomes TransportError.

Evidence: [packages/effect/src/graphql/GraphQLClient.ts#L628-L673](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/graphql/GraphQLClient.ts#L628-L673), [packages/effect/src/graphql/GraphQLClient.ts#L841-L851](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/graphql/GraphQLClient.ts#L841-L851), [packages/effect/src/graphql/GraphQLClient.ts#L892-L898](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/graphql/GraphQLClient.ts#L892-L898), [packages/effect/src/graphql/GraphQLClient.ts#L904-L925](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/graphql/GraphQLClient.ts#L904-L925), [packages/effect/src/graphql/GraphQLClientError.ts#L47-L55](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/graphql/GraphQLClientError.ts#L47-L55), [packages/effect/src/internal/graphql.ts#L26-L36](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/graphql.ts#L26-L36), [packages/effect/src/internal/graphql.ts#L219-L246](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/graphql.ts#L219-L246)

**Port boundary.** layerTest returns handler effects directly and does not exercise the real protocol decoder; test error preservation with a real or fake protocol response separately. Cursor-loop state, schema/value checks, and distinct error variants suffice without subscription or batching.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-graphql-transport

[Run single results and subscriptions over selected transports](../strata/graphql.md#effna-graphql-transport)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

The graphql-ws operation acquires a registration, awaits connection acknowledgement, registers an id-specific queue and sends subscribe. Its scope finalizer removes the operation, sends complete if still active, and closes an idle socket according to idleTimeout. Incoming messages are routed only to an existing id on that connection, so a late next for the removed id is dropped.

Evidence: [packages/effect/src/graphql/GraphQLProtocol.ts#L835-L876](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/graphql/GraphQLProtocol.ts#L835-L876), [packages/effect/src/graphql/GraphQLProtocol.ts#L966-L1001](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/graphql/GraphQLProtocol.ts#L966-L1001)

**Port boundary.** A multiplexed session, id registry, stream cancellation and cleanup suffice. Releasing a subscriber tears down the operation immediately, but the shared socket remains open until idle timeout or layer scope closure; acceptance should distinguish operation teardown from immediate connection close. This traces WebSocket, not SSE.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-graphql-batch

[Coalesce keyed and aliased GraphQL operations](../strata/graphql.md#effna-graphql-batch)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

GraphQLResolver.aliased encodes each request's variables, groups equal encodings, assigns each distinct slice a unique prefix and renders one document with renamed selections and variables. It splits the response using prefix plus each selected response key, not response field iteration order, and completes the entries associated with each slice. Preserve alias identity through request rendering, response splitting and per-entry completion.

Evidence: [packages/effect/src/graphql/GraphQLResolver.ts#L525-L599](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/graphql/GraphQLResolver.ts#L525-L599), [packages/effect/src/internal/graphql.ts#L140-L154](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/graphql.ts#L140-L154), [packages/effect/src/internal/graphql.ts#L279-L303](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/graphql.ts#L279-L303)

**Port boundary.** Mock/custom methods without the raw executor fall back to separate calls, so layerTest alone cannot demonstrate the single-document guarantee. Concurrent request collection and transport are necessary smaller mechanisms; neither the full subscription transport nor every general request-resolver feature is required.

**Direct prerequisites (dependent → prerequisite):**

- `effna-graphql-call`: An actual operation method supplies the template, variable encoding, raw execution and strict per-slice result decoding used to send one aliased request and complete its callers.

- `effna-services-batch`: Aliasing renders one document for concurrent requests, then must fan the response back to the correct entries. Correlation and completing all waiters remain required even with a local transport.


## Command definitions and interactive terminals

### effna-cli-parse

[Parse typed arguments and flags and dispatch the chosen command](../strata/cli.md#effna-cli-parse)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Command.runWith lexes argv, extracts globals from the tree, recursively parses the selected command, and rejects globals outside the active lineage. withSubcommands parses parent context and child configuration before its effectful handle dispatches to the selected child. Parser and typed parse errors return before that child handler; active setting values are parsed and supplied as services before the program executes.

Evidence: [packages/effect/src/cli/Command.ts#L1096-L1125](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/Command.ts#L1096-L1125), [packages/effect/src/cli/Command.ts#L2111-L2156](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/Command.ts#L2111-L2156), [packages/effect/src/cli/Command.ts#L2200-L2229](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/Command.ts#L2200-L2229), [packages/effect/src/cli/internal/parser.ts#L53-L85](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/internal/parser.ts#L53-L85), [packages/effect/src/cli/internal/help.ts#L34-L78](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/internal/help.ts#L34-L78)

**Port boundary.** Native token scanning, typed validation and an explicit dispatch boundary suffice without help or prompts. A malformed required child value fails before dispatch. Caution: runWith constructs commandImpl.handle before parsing setting values; a root handler with eager construction-time side effects could run before a malformed global setting is rejected, although the selected subcommand dispatch is wrapped in an effect.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-cli-help

[Derive help and completions from the effective command tree](../strata/cli.md#effna-cli-help)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

runWith resolves the parsed command path and handles an action flag before executing command handlers. Help follows that lineage, obtains the selected command's help, inherited shared flags and active global flags, excluding hidden flags. Completion generation instead recursively constructs command descriptors from local config and inherited shared context flags, then renders a shell script without invoking the command handler.

Evidence: [packages/effect/src/cli/Command.ts#L2139-L2146](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/Command.ts#L2139-L2146), [packages/effect/src/cli/Command.ts#L2158-L2167](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/Command.ts#L2158-L2167), [packages/effect/src/cli/Command.ts#L2195-L2198](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/Command.ts#L2195-L2198), [packages/effect/src/cli/internal/help.ts#L34-L78](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/internal/help.ts#L34-L78), [packages/effect/src/cli/internal/help.ts#L149-L194](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/internal/help.ts#L149-L194), [packages/effect/src/cli/internal/completions/descriptor.ts#L107-L133](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/internal/completions/descriptor.ts#L107-L133), [packages/effect/src/cli/internal/completions/descriptor.ts#L153-L174](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/internal/completions/descriptor.ts#L153-L174), [packages/effect/src/cli/GlobalFlag.ts#L233-L254](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/GlobalFlag.ts#L233-L254)

**Port boundary.** Acceptance discrepancy: completion descriptors propagate contextConfig shared flags, but do not read command globalFlags or built-ins; the --completions action uses that descriptor directly. Thus inherited actual GlobalFlag entries are not established by this implementation. Shell-specific generators need separate scope inspection to prove sibling isolation. Command tree/lineage is a partial relationship to effna-cli-parse, not a need to execute its full parser for direct generation.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-cli-prompt

[Run interactive prompt state transitions against terminal capabilities](../strata/cli.md#effna-cli-prompt)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Prompt.Select builds a loop from an initial selection index and handlers. Up/down changes that index with wraparound; enter submits the chosen value unless disabled. runLoop renders, takes terminal input, advances state or submits, and always displays cursorShow in its ensuring finalizer. Prompt.run scopes terminal input and maps input termination to QuitError, not a default choice.

Evidence: [packages/effect/src/cli/Prompt.ts#L1255-L1269](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/Prompt.ts#L1255-L1269), [packages/effect/src/cli/Prompt.ts#L1301-L1311](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/Prompt.ts#L1301-L1311), [packages/effect/src/cli/Prompt.ts#L1526-L1547](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/Prompt.ts#L1526-L1547), [packages/effect/src/cli/Prompt.ts#L1549-L1593](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/Prompt.ts#L1549-L1593), [packages/effect/src/cli/Prompt.ts#L3531-L3546](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/Prompt.ts#L3531-L3546), [packages/effect/src/cli/Prompt.ts#L3639-L3662](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/Prompt.ts#L3639-L3662)

**Port boundary.** A scripted input source, state machine and guaranteed cursor cleanup suffice. Prompt itself explicitly ensures cursorShow and scopes readInput; restoration of raw terminal mode depends on the concrete terminal implementation/finalizer and is not proven by this source. Cancellation is input termination/interruption, not an ordinary select-process key.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.


## Reactive graph and UI-facing state

### effna-reactive-registry

[Track dependencies and invalidate only affected active computations](../strata/reactive.md#effna-reactive-registry)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Registry.subscribe ensures and builds a node, adds a listener and schedules removal when the last use leaves. A node's build gives its read a lifetime with a fresh read set; readTracked links each observed parent to the child, then dropUnread removes parent edges not used by this build. Switching the selector rebuilds the derived atom and detaches its old input, so subsequent invalidation of that input cannot reach it. Removing an unused node disposes its lifetime, runs registered finalizers and detaches remaining parent edges.

Evidence: [packages/effect/src/reactivity/AtomRegistry.ts#L441-L468](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/AtomRegistry.ts#L441-L468), [packages/effect/src/reactivity/AtomRegistry.ts#L525-L549](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/AtomRegistry.ts#L525-L549), [packages/effect/src/reactivity/AtomRegistry.ts#L700-L713](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/AtomRegistry.ts#L700-L713), [packages/effect/src/reactivity/AtomRegistry.ts#L740-L762](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/AtomRegistry.ts#L740-L762), [packages/effect/src/reactivity/AtomRegistry.ts#L799-L840](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/AtomRegistry.ts#L799-L840), [packages/effect/src/reactivity/AtomRegistry.ts#L905-L948](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/AtomRegistry.ts#L905-L948), [packages/effect/src/reactivity/AtomRegistry.ts#L970-L1009](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/AtomRegistry.ts#L970-L1009), [packages/effect/src/reactivity/AtomRegistry.ts#L1207-L1233](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/AtomRegistry.ts#L1207-L1233)

**Port boundary.** A dynamic dependency graph with per-build read-set reconciliation and scoped subscriptions suffices. Disposal is scheduled, and keepAlive or idle TTL can retain an unmounted node; unmount alone is not necessarily immediate resource release.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-reactive-results

[Preserve async result state across refresh and hydration](../strata/reactive.md#effna-reactive-results)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Hydration.dehydrate walks existing registry nodes, selects serializable atoms, reads and encodes them by key, normally skipping Initial results. hydrate preloads encoded values by key; ensureNode decodes a matching key and forwards it through initialValueTarget to the target node. A serializable effect atom configured skipInitialRun can preserve a nonwaiting, noninitial seed through the first build and consume that skip before running its producer. Subsequent invalidation or refresh may run it.

Evidence: [packages/effect/src/reactivity/Hydration.ts#L94-L136](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/Hydration.ts#L94-L136), [packages/effect/src/reactivity/Hydration.ts#L166-L175](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/Hydration.ts#L166-L175), [packages/effect/src/reactivity/AtomRegistry.ts#L475-L503](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/AtomRegistry.ts#L475-L503), [packages/effect/src/reactivity/AtomRegistry.ts#L740-L781](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/AtomRegistry.ts#L740-L781), [packages/effect/src/reactivity/AtomRegistry.ts#L1021-L1034](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/AtomRegistry.ts#L1021-L1034), [packages/effect/src/reactivity/Atom.ts#L1705-L1725](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/Atom.ts#L1705-L1725)

**Port boundary.** Important discrepancy: hydration alone does not suppress the first producer run by default; skipInitialRun must be explicitly enabled and Initial or waiting seeds cannot skip. Dehydrate calls node.value and can itself build a stale producer. A plain value atom may need no asynchronous producer or AsyncResult machinery.

**Direct prerequisites (dependent → prerequisite):**

- `effna-reactive-registry`: Hydration stores encoded entries by serialization key and applies the decoded seed to the matching registry node and its initial-value target.

### effna-reactive-remote

[Turn remote queries and mutations into invalidatable atom families](../strata/reactive.md#effna-reactive-remote)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

AtomRpc.query builds a family key from tag, payload and options, creates a runtime RPC atom, and wraps it with withReactivity when keys are supplied. That wrapper registers a scoped key handler that refreshes the source and subscribes to its value. Both views of the same registry atom receive the refreshed value. mutation wraps a successful RPC in Reactivity.mutation, which invalidates supplied hashes; the service invokes matching registered handlers once per invalidation and does not visit unrelated keys.

Evidence: [packages/effect/src/reactivity/AtomRpc.ts#L211-L221](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/AtomRpc.ts#L211-L221), [packages/effect/src/reactivity/AtomRpc.ts#L234-L255](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/AtomRpc.ts#L234-L255), [packages/effect/src/reactivity/AtomRpc.ts#L275-L299](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/AtomRpc.ts#L275-L299), [packages/effect/src/reactivity/Atom.ts#L859-L867](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/Atom.ts#L859-L867), [packages/effect/src/reactivity/Atom.ts#L1438-L1457](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/Atom.ts#L1438-L1457), [packages/effect/src/reactivity/Reactivity.ts#L161-L179](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/Reactivity.ts#L161-L179), [packages/effect/src/reactivity/Reactivity.ts#L196-L224](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/Reactivity.ts#L196-L224), [packages/effect/src/reactivity/AtomRegistry.ts#L441-L463](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/AtomRegistry.ts#L441-L463)

**Port boundary.** A fake request function and local keyed invalidation can test the behavior without a network transport or all of effna-rpc-session. Mutation invalidates only after success, not on failure; shared observation assumes the views actually share an atom/node and unrelated query has nonoverlapping invalidation keys. The cited AtomRpc witness establishes construction/retention, not this whole multi-view acceptance.

**Direct prerequisites (dependent → prerequisite):**

- `effna-reactive-registry`: Views must subscribe to the atom node, and withReactivity refreshes that source and forwards its changed value to their listeners.


## Addressed entities and shard ownership

### effna-cluster-entity

[Address entity handlers by type and identity, locally and through proxies](../strata/cluster.md#effna-cluster-entity)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Entity.makeTestClient registers the entity layer, then a ResourceMap keyed by entityId builds a separate activation context and no-serialization RPC client/server for each identity; repeated calls to A reuse its activation while B gets a different one. EntityProxy.toRpcGroup creates a prefixed RPC carrying entityId and the original payload, success and error schemas; EntityProxyServer forwards entityId and payload to the matching entity client. The handler, not the cluster, owns each counter's state.

Evidence: [packages/effect/src/cluster/Entity.ts#L682-L715](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/Entity.ts#L682-L715), [packages/effect/src/cluster/Entity.ts#L721-L772](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/Entity.ts#L721-L772), [packages/effect/src/cluster/EntityProxy.ts#L66-L87](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/EntityProxy.ts#L66-L87), [packages/effect/src/cluster/EntityProxyServer.ts#L110-L130](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/EntityProxyServer.ts#L110-L130)

**Port boundary.** A keyed in-memory activation map and typed local dispatch suffice for counter isolation; the proxy case additionally needs an RPC-shaped encode/decode round trip, but not real multi-runner sharding. makeTestClient uses no serialization, so alone it does not prove proxy wire preservation. Resource lifetime and handler-defined state persistence determine behavior after activation eviction.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-cluster-shards

[Register runners and acquire, renew and release shard ownership](../strata/cluster.md#effna-cluster-shards)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Sharding recomputes assignments from healthy-runner hash rings and marks the local assigned set. The acquisition loop requests locks from RunnerStorage, resets pending messages for acquired shards, then rechecks health and assignment before adding to acquiredShards. A lost or unassigned lock moves from acquired to releasing; shard release interrupts and joins entity work, stops singletons, then releases storage ownership. Outgoing routing consults the current shard assignment for the entity address. SQL lock-table mode conditionally replaces only the same owner or an expired lock, and refresh validates held ownership.

Evidence: [packages/effect/src/cluster/Sharding.ts#L316-L331](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/Sharding.ts#L316-L331), [packages/effect/src/cluster/Sharding.ts#L447-L475](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/Sharding.ts#L447-L475), [packages/effect/src/cluster/Sharding.ts#L643-L684](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/Sharding.ts#L643-L684), [packages/effect/src/cluster/Sharding.ts#L744-L751](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/Sharding.ts#L744-L751), [packages/effect/src/cluster/Sharding.ts#L1370-L1398](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/Sharding.ts#L1370-L1398), [packages/effect/src/cluster/Sharding.ts#L1571-L1593](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/Sharding.ts#L1571-L1593), [packages/effect/src/cluster/SqlRunnerStorage.ts#L353-L371](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/SqlRunnerStorage.ts#L353-L371), [packages/effect/src/cluster/SqlRunnerStorage.ts#L692-L727](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/SqlRunnerStorage.ts#L692-L727)

**Port boundary.** A shared ownership store and routable runners are necessary to demonstrate a real two-runner handoff; an in-memory single-runner mock cannot establish exclusion. Important discrepancy: ShardingRegistrationEvent only reports local EntityRegistered and SingletonRegistered, not shard assignment or movement (ShardingRegistrationEvent.ts#L1-L24); inspect assignments/locks separately. SQL advisory and lease modes differ; lease expiry alone is not fencing against a paused former owner.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-cluster-messages

[Persist, correlate and retire requests and replies](../strata/cluster.md#effna-cluster-messages)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

SQL saveReply updates the matching request's last reply and, for a terminal reply, processed status, then inserts the reply in the same database transaction. repliesFor loads terminal and unacknowledged chunk replies by request id. unprocessedMessages selects the owned shards' unprocessed rows only when no terminal or unacked reply exists, last-read claim has expired or reset, and deliver_at is null or due; it claims selected rows with last_read. Resetting shard claims on reacquisition makes eligible work recoverable after handoff.

Evidence: [packages/effect/src/cluster/SqlMessageStorage.ts#L610-L668](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/SqlMessageStorage.ts#L610-L668), [packages/effect/src/cluster/SqlMessageStorage.ts#L735-L765](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/SqlMessageStorage.ts#L735-L765), [packages/effect/src/cluster/SqlMessageStorage.ts#L772-L785](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/SqlMessageStorage.ts#L772-L785), [packages/effect/src/cluster/SqlMessageStorage.ts#L826-L878](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/SqlMessageStorage.ts#L826-L878), [packages/effect/src/cluster/SqlMessageStorage.ts#L997-L998](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/SqlMessageStorage.ts#L997-L998), [packages/effect/src/cluster/Sharding.ts#L654-L665](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/Sharding.ts#L654-L665)

**Port boundary.** Durable atomic database operations and time-aware claims suffice without a complete cluster transport. A chunk reply is not the same as a completed request: it suppresses redelivery until acknowledged, while an exit marks processed. Work can be retried after a claim expires; this is not exactly-once execution of arbitrary handler side effects.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-cluster-runner

[Connect runner endpoints and advertise routable peers](../strata/cluster.md#effna-cluster-runner)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Runners.makeRpc caches an RPC client by runner address. For an outgoing request it serializes the envelope, calls the destination's Effect or Stream RPC, decodes each reply with the original RPC schema and invokes message.respond; transport RpcClientError becomes RunnerUnavailable. RunnerServer constructs an incoming request from that envelope with a responder that serializes the reply, then routes it through local sharding or storage-backed reply handling. Correlation travels in requestId; the envelope carries the target entity address.

Evidence: [packages/effect/src/cluster/Runners.ts#L648-L662](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/Runners.ts#L648-L662), [packages/effect/src/cluster/Runners.ts#L683-L695](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/Runners.ts#L683-L695), [packages/effect/src/cluster/Runners.ts#L698-L760](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/Runners.ts#L698-L760), [packages/effect/src/cluster/RunnerServer.ts#L58-L93](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/RunnerServer.ts#L58-L93), [packages/effect/src/cluster/RunnerServer.ts#L94-L125](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/RunnerServer.ts#L94-L125), [packages/effect/src/cluster/Envelope.ts#L117-L118](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/Envelope.ts#L117-L118), [packages/effect/src/cluster/Reply.ts#L155-L170](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/Reply.ts#L155-L170)

**Port boundary.** A replaceable request/reply transport with explicit unavailable failure suffices; a full cluster membership system is not necessary for this direct runner-to-runner test. Wording discrepancy: the traced request has an entity target address and requestId, not a separate reply-address field; replies are correlated through the call/responder and requestId. Volatile defects can be sent as failure replies, not necessarily RunnerUnavailable.

**Lead clarification.** Test the target entity address and correlation by requestId through the responder. A separate reply-address field is not part of the traced envelope.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-cluster-singleton

[Run recurring and singleton jobs under shard ownership](../strata/cluster.md#effna-cluster-singleton)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Singleton.make delegates registration to Sharding. registerSingleton hashes name and group to a shard, stores a scoped interruptible run, and starts it only if the local shard is acquired. Reconciliation stops a singleton whose shard is no longer acquired. In a cooperative release runShardRelease joins shard interruptions, starts singleton synchronization, awaits stopping singleton fibers and their teardown, then releases the ownership lock; the new owner can acquire and start after release.

Evidence: [packages/effect/src/cluster/Singleton.ts#L48-L57](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/Singleton.ts#L48-L57), [packages/effect/src/cluster/Sharding.ts#L447-L460](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/Sharding.ts#L447-L460), [packages/effect/src/cluster/Sharding.ts#L1882-L1912](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/Sharding.ts#L1882-L1912), [packages/effect/src/cluster/Sharding.ts#L1914-L1958](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/Sharding.ts#L1914-L1958), [packages/effect/src/cluster/Sharding.ts#L1964-L1992](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/Sharding.ts#L1964-L1992), [packages/effect/src/cluster/Sharding.ts#L643-L684](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/Sharding.ts#L643-L684)

**Port boundary.** The fixed handoff test can use a shared exclusive ownership primitive and cancellable job rather than full ClusterCron. No global exactly-once or split-brain guarantee follows under process pauses, expired leases, failed storage or uninterruptible side effects without external fencing; finalizers may delay the handoff.

**Direct prerequisites (dependent → prerequisite):**

- `effna-cluster-shards`: The singleton's mapped shard must have an acquired owner and cooperative handoff waits for job teardown before releasing that shard lock.


## Durable workflow execution

### effna-workflow-replay

[Resume a workflow with recorded activity outcomes](../strata/workflow.md#effna-workflow-replay)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Workflow derives execution identity from workflow tag and payload idempotency key. Activity execution delegates to the engine with activity name and attempt. ClusterWorkflowEngine sends a persisted activity RPC keyed by name/attempt at the entity address derived from executionId; the cluster's request deduplication and stored replies let a repeated invocation recover the previous completed result. Interrupted or suspended attempts can instead be reset and re-executed. The workflow body is replayed, not resumed at a saved instruction pointer.

Evidence: [packages/effect/src/workflow/Workflow.ts#L344-L345](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workflow/Workflow.ts#L344-L345), [packages/effect/src/workflow/Activity.ts#L325-L342](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workflow/Activity.ts#L325-L342), [packages/effect/src/cluster/ClusterWorkflowEngine.ts#L172-L185](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/ClusterWorkflowEngine.ts#L172-L185), [packages/effect/src/cluster/ClusterWorkflowEngine.ts#L221-L252](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/ClusterWorkflowEngine.ts#L221-L252), [packages/effect/src/cluster/ClusterWorkflowEngine.ts#L762-L807](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/ClusterWorkflowEngine.ts#L762-L807), [packages/effect/src/cluster/ClusterWorkflowEngine.ts#L950-L964](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/ClusterWorkflowEngine.ts#L950-L964), [packages/effect/src/cluster/SqlMessageStorage.ts#L735-L765](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/SqlMessageStorage.ts#L735-L765), [packages/effect/src/cluster/SqlMessageStorage.ts#L772-L785](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/SqlMessageStorage.ts#L772-L785)

**Port boundary.** A standalone durable workflow engine can instead supply its own activity outcome journal; cluster placement and proxy are not inherent. This guarantee starts once A's outcome is durably recorded: a crash between the external side effect and recording can repeat it, so external idempotency or an atomic integration is still needed. Distinguish abandonment/suspension from a durable terminal workflow interrupt before claiming the same execution can resume.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

Reviewed, not a blocker: `effna-cluster-messages` — The cluster adapter uses persisted request/reply deduplication to implement activity caching. The portable engine's acceptance requires a durable activity-result journal, not runner messaging, retention or delayed delivery. Keep the adapter call path as implementation evidence.

### effna-workflow-wait

[Persist sleeps and externally resolvable waits](../strata/workflow.md#effna-workflow-wait)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

DurableDeferred.await registers its name in the workflow instance, asks the engine for a recorded exit and marks the workflow suspended and interrupts its current fiber when none exists. A token encodes workflow name, execution id and deferred name. External done decodes that identity and sends deferredDone; the cluster engine records a persisted deferred RPC keyed by that name for the execution and triggers resume. On replay deferredResult looks up the matching execution and name, returning the stored or pending completion to the await.

Evidence: [packages/effect/src/workflow/DurableDeferred.ts#L156-L180](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workflow/DurableDeferred.ts#L156-L180), [packages/effect/src/workflow/DurableDeferred.ts#L462-L477](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workflow/DurableDeferred.ts#L462-L477), [packages/effect/src/workflow/DurableDeferred.ts#L560-L583](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workflow/DurableDeferred.ts#L560-L583), [packages/effect/src/workflow/DurableDeferred.ts#L641-L684](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workflow/DurableDeferred.ts#L641-L684), [packages/effect/src/workflow/Workflow.ts#L989-L1002](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workflow/Workflow.ts#L989-L1002), [packages/effect/src/cluster/ClusterWorkflowEngine.ts#L639-L676](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/ClusterWorkflowEngine.ts#L639-L676), [packages/effect/src/cluster/ClusterWorkflowEngine.ts#L813-L887](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/ClusterWorkflowEngine.ts#L813-L887), [packages/effect/src/cluster/ClusterWorkflowEngine.ts#L973-L982](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/ClusterWorkflowEngine.ts#L973-L982)

**Port boundary.** A named persistent completion and restartable execution runner suffice; durable clock scheduling is not exercised by this acceptance. Replay returns to the wait by re-executing workflow code, not by serializing a suspended native fiber. Completion identity includes workflow and deferred name as well as execution id.

**Direct prerequisites (dependent → prerequisite):**

- `effna-workflow-replay`: After the original run suspends, the engine must replay the workflow under the same execution identity and recover recorded prior activity outcomes before the deferred await can return.

### effna-workflow-jobs

[Delegate workflow jobs to persisted workers](../strata/workflow.md#effna-workflow-jobs)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

DurableQueue.process makes a named PersistedQueue, derives an idempotency key from execution identity and payload, creates a uniquely named durable deferred, and offers the payload plus its token under that id before awaiting the deferred. A worker takes an item, runs the handler to Exit, and calls DurableDeferred.done with the item's token. That token identifies workflow, execution and deferred name, so the engine records and wakes the intended waiter rather than another concurrent execution.

Evidence: [packages/effect/src/workflow/DurableQueue.ts#L130-L157](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workflow/DurableQueue.ts#L130-L157), [packages/effect/src/workflow/DurableQueue.ts#L219-L255](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workflow/DurableQueue.ts#L219-L255), [packages/effect/src/workflow/DurableQueue.ts#L301-L338](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workflow/DurableQueue.ts#L301-L338), [packages/effect/src/workflow/Activity.ts#L257-L280](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workflow/Activity.ts#L257-L280), [packages/effect/src/workflow/DurableDeferred.ts#L462-L477](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workflow/DurableDeferred.ts#L462-L477), [packages/effect/src/workflow/DurableDeferred.ts#L641-L684](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workflow/DurableDeferred.ts#L641-L684)

**Port boundary.** A transactional persisted job queue and completion-token store can implement the same contract without cluster sharding. Deterministic job ids prevent duplicate queue entries only to the extent the queue backend honors offer idempotency; worker execution and external effects are not automatically exactly once.

**Direct prerequisites (dependent → prerequisite):**

- `effna-persistence-queue`: The pinned implementation offers the work to PersistedQueue and consumes it with queue.take, providing the persisted worker handoff.

- `effna-workflow-wait`: The queued token names the durable deferred which the worker completes and the workflow awaits.


## Typed event journal and replica synchronization

### effna-eventlog-journal

[Commit typed events and resolve replica row updates](../strata/eventlog.md#effna-eventlog-journal)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

The in-memory journal deduplicates incoming entries by ID both against existing entries and within overlapping batches. ConflictIndex sorts incoming anchors and pairs each with stored entries of the same event and primary key whose IDs are newer. EventRow.handler decodes the operation and resolves newer conflicts: newer set/remove wins, while newer patches override matching fields and preserve unrelated earlier changes. The journal commits IDs and ordered entries only after the replay effect succeeds. Preserve stable unique IDs, deterministic ordering and exactly the chosen per-field rule.

Evidence: [packages/effect/src/eventlog/EventJournal.ts#L662-L700](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventJournal.ts#L662-L700), [packages/effect/src/eventlog/internal/conflicts.ts#L45-L53](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/internal/conflicts.ts#L45-L53), [packages/effect/src/eventlog/internal/conflicts.ts#L64-L80](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/internal/conflicts.ts#L64-L80), [packages/effect/src/eventlog/internal/conflicts.ts#L92-L107](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/internal/conflicts.ts#L92-L107), [packages/effect/src/eventlog/EventRow.ts#L493-L509](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventRow.ts#L493-L509), [packages/effect/src/eventlog/EventRow.ts#L688-L714](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventRow.ts#L688-L714)

**Port boundary.** Convergence depends on applying this compatible deterministic conflict rule and successful projection handlers; arbitrary external side effects are not automatically idempotent or transactional. EventRow merging is top-level, not nested-field CRDT semantics.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-eventlog-replicate

[Resume event exchange from per-replica checkpoints](../strata/eventlog.md#effna-eventlog-replicate)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

The remote consume loop requests changes from journal.nextRemoteSequence for that remote, writes each batch through writeFromRemote, and retries failed consumption. The journal deduplicates IDs before replay and advances the sequence after the replay effect succeeds. Upload uses withRemoteUncommited, records returned acknowledgements, and removes pending entries only after successful use. Thus acknowledged entries are not re-applied in the normal committed replay path; preserve per-peer identity, durable commit/checkpoint order and retry safety.

Evidence: [packages/effect/src/eventlog/EventLog.ts#L1415-L1427](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventLog.ts#L1415-L1427), [packages/effect/src/eventlog/EventLog.ts#L1475-L1490](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventLog.ts#L1475-L1490), [packages/effect/src/eventlog/EventLog.ts#L1505-L1520](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventLog.ts#L1505-L1520), [packages/effect/src/eventlog/EventJournal.ts#L662-L675](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventJournal.ts#L662-L675), [packages/effect/src/eventlog/EventJournal.ts#L682-L700](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventJournal.ts#L682-L700), [packages/effect/src/eventlog/EventJournal.ts#L715-L733](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventJournal.ts#L715-L733)

**Port boundary.** In-memory journal state does not survive restart; use durable journal storage for that stronger requirement. Projection and journal commits are not necessarily atomic: a crash between them can replay a handler, so exactly-once external effects are not guaranteed (EventLog.ts lines 590-608).

**Direct prerequisites (dependent → prerequisite):**

- `effna-eventlog-journal`: Resume relies on journal entry identity and duplicate suppression before replay when a batch overlaps an already applied batch.

### effna-eventlog-secure

[Authenticate sessions and replicate encrypted entries](../strata/eventlog.md#effna-eventlog-secure)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Hello issues a connection-bound expiring challenge. Authenticate consumes it, verifies the Ed25519 signature over a canonical payload containing remote ID, challenge and keys, checks the bound signing key, and only then marks the identity authenticated. Encrypted changes use AES-GCM with store ID and entry IDs as associated data; decrypt verifies the AEAD and checks decoded IDs before offering entries to the journal, whose sequence advances only after replay succeeds. Preserve verification-before-authorization and decrypt-before-cursor advancement.

Evidence: [packages/effect/src/eventlog/EventLogServer.ts#L144-L175](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventLogServer.ts#L144-L175), [packages/effect/src/eventlog/EventLogServer.ts#L178-L224](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventLogServer.ts#L178-L224), [packages/effect/src/eventlog/EventLogSessionAuth.ts#L404-L424](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventLogSessionAuth.ts#L404-L424), [packages/effect/src/eventlog/EventLogSessionAuth.ts#L506-L527](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventLogSessionAuth.ts#L506-L527), [packages/effect/src/eventlog/EventLogEncryption.ts#L88-L98](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventLogEncryption.ts#L88-L98), [packages/effect/src/eventlog/EventLogEncryption.ts#L171-L209](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventLogEncryption.ts#L171-L209), [packages/effect/src/eventlog/EventLogRemote.ts#L439-L457](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventLogRemote.ts#L439-L457), [packages/effect/src/eventlog/EventJournal.ts#L682-L699](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventJournal.ts#L682-L699)

**Port boundary.** The session-auth signature signs the challenge payload, not each encrypted journal entry; entry integrity uses AEAD. The opaque server cannot decrypt/verify entry plaintext, and its storage sequence may advance on an authenticated upload independently of a receiver's cursor. Already-known complete batches skip decryption, so a blanket claim that every altered redundant ciphertext is rejected is not supported. First-key binding is trust-on-first-use unless identity authorization is separately supplied.

**Direct prerequisites (dependent → prerequisite):**

- `effna-eventlog-replicate`: A receive-side replica cursor must only advance after authenticated encrypted changes are decoded and committed.


## Model services and structured tool interaction

### effna-ai-generate

[Normalize model responses, stream parts and decode structured output](../strata/ai.md#effna-ai-generate)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

LanguageModel.make forwards provider stream parts unless incremental request fallback is needed; fallback is allowed only before a non-metadata part is emitted, preventing duplicated already-delivered content. generateObject requests JSON, derives a codec, joins response text parts in order, parses JSON and validates the result; schema failures become structured-output errors. Preserve stream order and never rely on a type assertion as validation.

Evidence: [packages/effect/src/ai/LanguageModel.ts#L1019-L1055](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/LanguageModel.ts#L1019-L1055), [packages/effect/src/ai/LanguageModel.ts#L1425-L1444](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/LanguageModel.ts#L1425-L1444), [packages/effect/src/ai/LanguageModel.ts#L2658-L2696](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/LanguageModel.ts#L2658-L2696)

**Port boundary.** JSON parsing plus runtime object validation and ordered streaming suffice for this acceptance. The upstream uses schema machinery, but the complete recursive-union and path-aggregation acceptances of effna-schema-shape and effna-schema-parse are broader.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-ai-tools

[Validate tool arguments and dispatch to typed handlers](../strata/ai.md#effna-ai-tools)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Toolkit.handle selects its own named tool, constructs its parameter decoder, and runs decoding before calling the handler. A failed decode returns a parameter validation error or failure result according to failureMode, without executing the handler. LanguageModel's streaming call passes part.id into toolkit.handle and constructs tool-result with the same id. Preserve pre-dispatch validation and correlation across asynchronous results.

Evidence: [packages/effect/src/ai/Toolkit.ts#L416-L434](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/Toolkit.ts#L416-L434), [packages/effect/src/ai/Toolkit.ts#L437-L461](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/Toolkit.ts#L437-L461), [packages/effect/src/ai/Toolkit.ts#L487-L510](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/Toolkit.ts#L487-L510), [packages/effect/src/ai/Toolkit.ts#L521-L538](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/Toolkit.ts#L521-L538), [packages/effect/src/ai/LanguageModel.ts#L1717-L1735](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/LanguageModel.ts#L1717-L1735)

**Port boundary.** A named-handler registry and per-tool decoder suffice; full model generation or schema interpretation is not required for direct dispatch. Correlated response construction is performed by LanguageModel, not Toolkit.handle alone.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-ai-chat

[Accumulate and restore prompt history across turns](../strata/ai.md#effna-ai-chat)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Chat.export encodes its history and fromExport decodes it before constructing a chat. generateText serializes turns with a semaphore, concatenates prior history and new prompt once, calls the model, then commits the prompt and converted response parts. Streaming records completed rounds and appends partial parts in a release finalizer. Tool-call/result pairing is preserved by prompt conversion and shouldContinue matches IDs. Preserve order, atomic turn sequencing and the distinction between streamed partial and successful nonstreaming turns.

Evidence: [packages/effect/src/ai/Chat.ts#L446-L449](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/Chat.ts#L446-L449), [packages/effect/src/ai/Chat.ts#L455-L466](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/Chat.ts#L455-L466), [packages/effect/src/ai/Chat.ts#L469-L509](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/Chat.ts#L469-L509), [packages/effect/src/ai/Chat.ts#L511-L553](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/Chat.ts#L511-L553), [packages/effect/src/ai/Chat.ts#L731-L734](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/Chat.ts#L731-L734)

**Port boundary.** The acceptance can use already-formed tool call and result parts; executing tools is not required. On streaming interruption partial output is committed by release, whereas generateText commits only after success: no universal all-or-nothing turn.

**Direct prerequisites (dependent → prerequisite):**

- `effna-ai-generate`: A third chat turn invokes LanguageModel.generateText on the restored prompt and incorporates its response.

### effna-ai-specialists

[Group named decisions and return a typed answer per decision](../strata/ai.md#effna-ai-specialists)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Decision.make rejects an empty decisions object. DecisionModel.make encodes input, invokes the provider once with the keyed decisions, settles returned answers against those keys, and copies input/output usage. decide then requires all answers; decideSettled retains individual outcomes. Preserve named identity, validation and usage without dispatching each decision separately.

Evidence: [packages/effect/src/ai/Decision.ts#L681-L698](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/Decision.ts#L681-L698), [packages/effect/src/ai/DecisionModel.ts#L600-L605](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/DecisionModel.ts#L600-L605), [packages/effect/src/ai/DecisionModel.ts#L614-L653](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/DecisionModel.ts#L614-L653)

**Port boundary.** A keyed provider interface and typed answer validators suffice; schema encoding is used upstream but the full canonical bigint codec acceptance is not necessary.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-ai-embedding

[Batch embedding inputs and validate vector count](../strata/ai.md#effna-ai-embedding)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

EmbeddingModel.make batches single-input requests through a grouped resolver and independently exposes embedMany. Empty embedMany immediately returns an empty result without invoking the provider. For nonempty input, mapProviderResults first compares result count to input count and fails with invalidProviderResponse, then maps vectors in index order. Preserve the count check before completing any request.

Evidence: [packages/effect/src/ai/EmbeddingModel.ts#L188-L192](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/EmbeddingModel.ts#L188-L192), [packages/effect/src/ai/EmbeddingModel.ts#L235-L251](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/EmbeddingModel.ts#L235-L251), [packages/effect/src/ai/EmbeddingModel.ts#L264-L285](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/EmbeddingModel.ts#L264-L285), [packages/effect/src/ai/EmbeddingModel.ts#L289-L305](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/EmbeddingModel.ts#L289-L305)

**Port boundary.** The acceptance's explicit two-item embedMany can call a fake provider directly; a general request-batching engine is needed only for grouping independent embed calls.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-ai-tokens

[Count or truncate prompts using the selected model tokenizer](../strata/ai.md#effna-ai-tokens)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Tokenizer.make normalizes raw inputs to Prompt and passes them to the selected tokenize function. truncate walks messages backward, tokenizes each candidate suffix, retains it only when tokens.length is within the budget, and returns retained messages in original order. Preserve token-based accounting rather than substituting character count.

Evidence: [packages/effect/src/ai/Tokenizer.ts#L154-L164](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/Tokenizer.ts#L154-L164), [packages/effect/src/ai/Tokenizer.ts#L166-L190](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/Tokenizer.ts#L166-L190)

**Port boundary.** This implementation drops whole oldest messages; it does not truncate individual text to fill the remaining budget. A model-specific tokenizer is injected, not supplied by this constructor.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-ai-credentials

[Exchange and cache workload tokens across concurrent model requests](../strata/ai.md#effna-ai-credentials)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

WorkloadIdentity.make exchanges a freshly loaded identity token through a fixed validated token endpoint, validates the response and caches the access token under one key. Cache.get shares the entry's lookup fiber among concurrent awaiters; it only interrupts that fiber when the last waiter leaves. Success TTL expires early for skew and failure has zero TTL, so an expired entry triggers a new exchange. Preserve single-flight ownership and secret-safe endpoint handling.

Evidence: [packages/effect/src/ai/WorkloadIdentity.ts#L207-L215](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/WorkloadIdentity.ts#L207-L215), [packages/effect/src/ai/WorkloadIdentity.ts#L234-L249](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/WorkloadIdentity.ts#L234-L249), [packages/effect/src/ai/WorkloadIdentity.ts#L275-L309](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/WorkloadIdentity.ts#L275-L309), [packages/effect/src/Cache.ts#L435-L468](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Cache.ts#L435-L468), [packages/effect/src/Cache.ts#L476-L506](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Cache.ts#L476-L506)

**Port boundary.** One interrupted waiter does not cancel refresh while another waits; if all waiters interrupt, upstream deliberately cancels the lookup. A single-key cache and clock suffice, not a general HTTP implementation or every cache feature.

**Direct prerequisites (dependent → prerequisite):**

- `effna-program-memo`: The access-token cache coalesces in-flight exchanges and expires its entries. A plain stored token without shared lookup cannot satisfy the two-waiter cancellation case.

### effna-ai-mcp

[Discover and invoke tools through a negotiated MCP session](../strata/ai.md#effna-ai-mcp)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

McpClient initializes its selected protocol, checks the negotiated response and sends initialized for legacy sessions; listTools and callTool send named protocol requests. Server registration stores the tool, and core lookup distinguishes unknown names before invoking the registered handler, whose InvalidParams becomes InvalidToolInput. In the stdio transport a request installs an id-keyed Deferred and deletes it in ensuring even on interruption or failure. Preserve JSON-RPC correlation, session lifecycle and error distinctions.

Evidence: [packages/effect/src/ai/McpClient.ts#L381-L411](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/McpClient.ts#L381-L411), [packages/effect/src/ai/McpClient.ts#L589-L610](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/McpClient.ts#L589-L610), [packages/effect/src/ai/McpClient.ts#L960-L980](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/McpClient.ts#L960-L980), [packages/effect/src/ai/McpServer.ts#L1230-L1266](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/McpServer.ts#L1230-L1266), [packages/effect/src/ai/internal/mcpCore.ts#L567-L587](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/internal/mcpCore.ts#L567-L587)

**Port boundary.** The waiter cleanup evidence is the stdio transport; other transports have different lifecycle mechanics. Malformed tool inputs must be rejected by the installed handler/validation path, not assumed from merely registering an arbitrary raw handler.

**Direct prerequisites (dependent → prerequisite):**

- `effna-ai-mcp-version`: The described MCP session initializes the selected protocol and validates its negotiated result before tool calls.

### effna-ai-ui

[Translate model progress into ordered AG-UI events](../strata/ai.md#effna-ai-ui)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

AgUi.fromStreamParts maps text-start, text-delta and text-end to corresponding TEXT_MESSAGE events using the original part id, with sequential mapEffect and flattenIterable preserving order. A finish closes the step, not a synthetic full text message; the run wrapper may close still-open message boundaries and add RUN_FINISHED at stream end. Preserve ID and suppress duplicate completion when an end has already appeared.

Evidence: [packages/effect/src/ai/AgUi.ts#L220-L244](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/AgUi.ts#L220-L244), [packages/effect/src/ai/AgUi.ts#L290-L307](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/AgUi.ts#L290-L307), [packages/effect/src/ai/AgUi.ts#L388-L396](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/AgUi.ts#L388-L396), [packages/effect/src/ai/AgUi.ts#L457-L476](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/AgUi.ts#L457-L476)

**Port boundary.** The translator consumes response parts as values, so a fake stream suffices; real model generation is optional. If the input lacks text-end, run lifecycle cleanup can synthesize an end boundary, not an additional complete message.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-ai-mcp-registry

[Register MCP resources, prompts and skills with request-specific visibility](../strata/ai.md#effna-ai-mcp-registry)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Resource registration associates both a per-request visible predicate for resources/list and an invocation wrapper for resources/read. The visibility gate runs its check using request services; list filtering removes hidden descriptors and direct invocation maps the hidden signal to the same not-found error as an absent resource. Preserve the gate on reads as well as lists and evaluate it separately for each request context.

Evidence: [packages/effect/src/ai/McpServer.ts#L654-L673](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/McpServer.ts#L654-L673), [packages/effect/src/ai/McpServer.ts#L912-L950](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/McpServer.ts#L912-L950), [packages/effect/src/ai/McpServer.ts#L1191-L1206](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/McpServer.ts#L1191-L1206), [packages/effect/src/ai/internal/mcpCore.ts#L551-L565](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/internal/mcpCore.ts#L551-L565), [packages/effect/src/ai/internal/mcpCore.ts#L610-L623](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/internal/mcpCore.ts#L610-L623)

**Port boundary.** A request-context-aware registry and direct read dispatcher suffice to test visibility; a transport, protocol version negotiation and tool calling are not intrinsically necessary. Resource lookup uses a URI rather than a tool name.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-ai-mcp-version

[Negotiate capabilities and adapt the protocol version at session setup](../strata/ai.md#effna-ai-mcp-version)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

Each client binds its transport protocol version; initialization advertises that version and capabilities, checks the returned version and records the result. On the server the selected protocol and negotiated profile come from the specific session/client state, and its client capabilities and identity populate request context. Routing selects the adapter before decoding versioned payloads. Preserve client/session isolation and do not cache one global negotiated profile.

Evidence: [packages/effect/src/ai/McpClient.ts#L290-L318](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/McpClient.ts#L290-L318), [packages/effect/src/ai/McpClient.ts#L381-L412](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/McpClient.ts#L381-L412), [packages/effect/src/ai/McpServer.ts#L1976-L2014](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/McpServer.ts#L1976-L2014), [packages/effect/src/ai/McpServer.ts#L2137-L2146](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/McpServer.ts#L2137-L2146), [packages/effect/src/ai/McpServer.ts#L2167-L2169](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/McpServer.ts#L2167-L2169)

**Port boundary.** Protocol selection and per-session profiles are smaller than all of effna-ai-mcp's discovery, tool execution and waiter management. This client selects an explicit version; it checks support rather than automatically choosing another advertised version. Modern discovery is request-scoped and differs from the legacy initialize flow.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.


## Messaging platform abstraction

### effna-chat-dispatch

[Route normalized thread events and interactions through registered handlers](../strata/chat.md#effna-chat-dispatch)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

ChatTest.deliver calls the provided ChatHandler with a normalized event. ChatHandler.layer drops the bot's own MessageCreated events by default and otherwise invokes the consumer in a fresh scope. To reply, consumer code passes event.thread to Chat.post; Chat routes by thread.platform to the registered adapter, and the fake adapter validates and stores the message under that thread. Preserve the whole thread address through delivery and reply and apply the consumer's event predicate before its business handler.

Evidence: [packages/effect/src/chat/ChatHandler.ts#L79-L101](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/chat/ChatHandler.ts#L79-L101), [packages/effect/src/chat/ChatTest.ts#L641-L669](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/chat/ChatTest.ts#L641-L669), [packages/effect/src/chat/ChatTest.ts#L851-L868](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/chat/ChatTest.ts#L851-L868), [packages/effect/src/chat/Chat.ts#L75-L94](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/chat/Chat.ts#L75-L94), [packages/effect/src/chat/Chat.ts#L107-L115](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/chat/Chat.ts#L107-L115), [packages/effect/src/chat/ChatEvent.ts#L36-L48](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/chat/ChatEvent.ts#L36-L48)

**Port boundary.** The pinned ChatHandler is one consumer-provided callback, not a general built-in registered event-pattern dispatcher. Apart from its self-message filter, nonmatching-event selection must be implemented by the consumer; do not claim automatic filtering. Interactions use a separate handler interface.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.

### effna-chat-render

[Represent rich message bodies and interactive content portably](../strata/chat.md#effna-chat-render)

**Upstream implementation — Effect 4.1.4 (`82904fe2`)**

ChatInteraction.button creates a tagged Button retaining its declared id and encoded optional value. Slack's message body sends the supplied Markdown as a markdown block and actions as a separate actions block; its escaper recognizes inline code spans and passes them through while treating outside text under its mention-safety rules. The Slack actions encoder places each button id in action_id, and inbound interaction decoding reads that action_id. Preserve code boundaries, appropriate literal escaping and the identifier across the platform mapping.

Evidence: [packages/effect/src/chat/ChatUi.ts#L40-L57](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/chat/ChatUi.ts#L40-L57), [packages/effect/src/chat/ChatInteraction.ts#L825-L849](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/chat/ChatInteraction.ts#L825-L849), [packages/chat/slack/src/internal/escape.ts#L89-L111](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/chat/slack/src/internal/escape.ts#L89-L111), [packages/chat/slack/src/internal/escape.ts#L136-L183](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/chat/slack/src/internal/escape.ts#L136-L183), [packages/chat/slack/src/internal/text.ts#L204-L228](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/chat/slack/src/internal/text.ts#L204-L228), [packages/chat/slack/src/internal/actions.ts#L61-L86](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/chat/slack/src/internal/actions.ts#L61-L86), [packages/chat/slack/src/internal/interactions.ts#L203-L208](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/chat/slack/src/internal/interactions.ts#L203-L208)

**Port boundary.** Common ChatMarkdown handles streamed posting and fence splitting, not a general rich-text AST renderer or universal escape function. Literal formatting must already be escaped as valid Markdown or be produced by an adapter-specific conversion; Slack richText.escapeMarkdown provides one literal-text conversion (packages/chat/slack/src/internal/richText.ts#L132-L175). Vendor rendering and capabilities differ, so portable identical appearance is not established.

**Direct prerequisites (dependent → prerequisite):**

No whole-ticket prerequisite. See the implementation and port boundary above.
