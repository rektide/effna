---
type: ArchitectureInventory
title: "HTTP messages, transport and routing"
description: "HTTP owns request/response bodies, routing, middleware and handler scope. A host binds sockets or fetch; the schema-first API layer imposes a contract on these otherwise untyped messages."
resource: /design/port/atlas/strata/http.md
status: draft
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e08bcc178ffedVnH9dAJj9hwEj", title: Pinned source audit and Beads decomposition }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md", title: Upstream guide at the audited revision }
---

# HTTP messages, transport and routing

`effna-http` · [Atlas](../README.md)

HTTP owns request/response bodies, routing, middleware and handler scope. A host binds sockets or fetch; the schema-first API layer imposes a contract on these otherwise untyped messages.

**Open Zena question:** How are streamed bodies cancelled and released when a caller uses only the headers?

## effna-http-message

**Construct and interpret HTTP messages without losing wire distinctions.**

4.1.4 operation boundary: [http/Cookies](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/Cookies.ts), [http/Headers](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/Headers.ts), [http/HttpBody](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpBody.ts), [http/HttpIncomingMessage](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpIncomingMessage.ts), [http/HttpMethod](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpMethod.ts), [http/HttpStatus](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpStatus.ts), [http/Mime](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/Mime.ts), [http/Url](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/Url.ts), [http/UrlParams](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/UrlParams.ts), [http/HttpServerRequest](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpServerRequest.ts), [http/HttpServerResponse](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpServerResponse.ts), [http/HttpServerRespondable](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpServerRespondable.ts), [http/Template](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/Template.ts), [http/ProblemDetails](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/ProblemDetails.ts).

Upstream witness: [http/HttpServerResponse.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/http/HttpServerResponse.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Send two cookies and repeated query parameters with a streamed response; preserve both cookie fields and parameter values. Distinguish no body from a present empty body.

## effna-http-client

**Transform requests, execute transport and decode or classify responses.**

4.1.4 operation boundary: [http/FetchHttpClient](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/FetchHttpClient.ts), [http/HttpClient](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpClient.ts), [http/HttpClientRequest](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpClientRequest.ts), [http/HttpClientResponse](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpClientResponse.ts), [http/HttpClientError](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpClientError.ts).

Upstream witness: [http/HttpClient.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/http/HttpClient.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Fake a 404 carrying valid JSON: transport succeeds, status filtering fails with the response attached. Interrupting an in-flight request must cancel the transport.

## effna-http-router

**Match method and path and execute middleware around the selected handler.**

4.1.4 operation boundary: [http/FindMyWay](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/FindMyWay.ts), [http/HttpRouter](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpRouter.ts), [http/HttpEffect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpEffect.ts), [http/HttpServer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpServer.ts), [http/HttpServerError](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpServerError.ts), [http/HttpMiddleware](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpMiddleware.ts), [http/HttpTraceContext](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpTraceContext.ts).

Upstream witness: [http/HttpRouter.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/http/HttpRouter.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Register literal and parameter routes, send the literal URL, and verify literal selection; unmatched method/path must not invoke either handler. Middleware sees the selected exit once.

## effna-http-files

**Serve static content with conditional response metadata.**

4.1.4 operation boundary: [http/Etag](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/Etag.ts), [http/HttpStaticServer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpStaticServer.ts), [http/HttpPlatform](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpPlatform.ts).

Upstream witness: [http/HttpStaticServer.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/http/HttpStaticServer.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Request one file with a matching ETag and without it; only the latter sends the full body. A nonexistent file must not use another file's metadata.

## effna-http-multipart

**Frame streamed multipart fields and scoped files.**

4.1.4 operation boundary: [http/Multipart](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/Multipart.ts), [http/MultipartParser](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/MultipartParser.ts).

Upstream witness: [http/Multipart.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/http/Multipart.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Split a delimiter across chunks and send an oversized part. Decode the first valid field once and signal the configured limit instead of silently truncating the file.
