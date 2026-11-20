---
type: ArchitectureInventory
title: "Cryptographic services and JOSE envelopes"
description: "These APIs select algorithms, keys and encodings at validated service boundaries. Authentication failures must not release unauthenticated data; key custody and provider implementation remain host responsibilities."
resource: /design/port/atlas/strata/crypto.md
status: draft
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e08bcc178ffedVnH9dAJj9hwEj", title: Pinned source audit and Beads decomposition }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md", title: Upstream guide at the audited revision }
---

# Cryptographic services and JOSE envelopes

`effna-crypto` · [Atlas](../README.md)

These APIs select algorithms, keys and encodings at validated service boundaries. Authentication failures must not release unauthenticated data; key custody and provider implementation remain host responsibilities.

**Open Zena question:** Which audited host/provider supports the required algorithms and key formats?

## effna-crypto-cipher

**Delegate encryption and randomness to capability-bearing providers.**

4.1.4 operation boundary: [crypto/Aead](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/crypto/Aead.ts), [crypto/Cipher](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/crypto/Cipher.ts), [crypto/WebCrypto](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/crypto/WebCrypto.ts), [crypto/CryptoError](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/crypto/CryptoError.ts), [crypto/SecureRandom](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/crypto/SecureRandom.ts).

Upstream witness: [crypto/Aead.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/crypto/Aead.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Round-trip an authenticated ciphertext, then change its associated data: decryption must fail with no plaintext output.

## effna-crypto-keys

**Derive, wrap and import keys with distinct usage constraints.**

4.1.4 operation boundary: [crypto/Kdf](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/crypto/Kdf.ts), [crypto/KeyAgreement](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/crypto/KeyAgreement.ts), [crypto/KeyFormat](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/crypto/KeyFormat.ts), [crypto/KeyWrap](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/crypto/KeyWrap.ts), [crypto/Password](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/crypto/Password.ts).

Upstream witness: [crypto/KeyWrap.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/crypto/KeyWrap.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Wrap and unwrap a key under the intended wrapping key; another key cannot unwrap it. A password verifier must reject a different password.

## effna-crypto-sign

**Compute digests and verify keyed integrity and signatures.**

4.1.4 operation boundary: [crypto/Digest](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/crypto/Digest.ts), [crypto/Mac](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/crypto/Mac.ts), [crypto/Signature](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/crypto/Signature.ts).

Upstream witness: [crypto/Signature.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/crypto/Signature.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Verify signed bytes, change one byte and require verification failure. Check digest against a pinned known vector independently of the signing round trip.

## effna-crypto-jose

**Resolve keys and validate signed or encrypted token envelopes.**

4.1.4 operation boundary: [jose/JoseError](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/jose/JoseError.ts), [jose/Jwe](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/jose/Jwe.ts), [jose/Jwk](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/jose/Jwk.ts), [jose/Jwks](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/jose/Jwks.ts), [jose/Jws](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/jose/Jws.ts), [jose/Jwt](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/jose/Jwt.ts).

Upstream witness: [jose/Jwt.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/jose/Jwt.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Validate a signed token with the matching key and allowed algorithm; reject a wrong key or expired claims, even if the payload alone parses.
