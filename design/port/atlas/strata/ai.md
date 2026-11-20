---
type: ArchitectureInventory
title: "Model services and structured tool interaction"
description: "Provider-independent prompts, responses and tool schemas describe a model conversation. Provider layers translate those contracts; chat commits history and transport protocols stream incremental events. Model quality is external."
resource: /design/port/atlas/strata/ai.md
status: draft
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e08bcc178ffedVnH9dAJj9hwEj", title: Pinned source audit and Beads decomposition }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md", title: Upstream guide at the audited revision }
---

# Model services and structured tool interaction

`effna-ai` · [Atlas](../README.md)

Provider-independent prompts, responses and tool schemas describe a model conversation. Provider layers translate those contracts; chat commits history and transport protocols stream incremental events. Model quality is external.

**Open Zena question:** What constitutes a completed turn when interruption arrives between tool execution and the model's final response?

## effna-ai-generate

**Normalize model responses, stream parts and decode structured output.**

4.1.4 operation boundary: [ai/LanguageModel](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/LanguageModel.ts), [ai/Model](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/Model.ts), [ai/Prompt](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/Prompt.ts), [ai/Response](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/Response.ts), [ai/ResponseIdTracker](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/ResponseIdTracker.ts), [ai/AiError](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/AiError.ts), [ai/IdGenerator](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/IdGenerator.ts), [ai/Telemetry](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/Telemetry.ts), [ai/OpenAiStructuredOutput](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/OpenAiStructuredOutput.ts), [ai/AnthropicStructuredOutput](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/AnthropicStructuredOutput.ts).

Upstream witness: [Using LanguageModel for text, objects, and streams](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md#L419) · [worked example](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/ai-docs/src/71_ai/10_language-model.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Use a deterministic fake model emitting multiple text parts and a finish part; preserve order. A generated object violating its schema must fail rather than pass as typed data.

## effna-ai-tools

**Validate tool arguments and dispatch to typed handlers.**

4.1.4 operation boundary: [ai/Tool](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/Tool.ts), [ai/Toolkit](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/Toolkit.ts).

Upstream witness: [Defining and using AI tools](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md#L422) · [worked example](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/ai-docs/src/71_ai/20_tools.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Offer two tools, select one by name and submit malformed arguments. Its handler must not run; a valid call returns a result correlated to the original call id.

## effna-ai-chat

**Accumulate and restore prompt history across turns.**

4.1.4 operation boundary: [ai/Chat](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/Chat.ts).

Upstream witness: [Stateful chat sessions](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md#L425) · [worked example](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/ai-docs/src/71_ai/30_chat.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Export a two-turn session, import it, then generate a third response; the fake model sees prior turns once and in order, with tool call/result associations intact.

## effna-ai-specialists

**Group named decisions and return a typed answer per decision.**

4.1.4 operation boundary: [ai/Decision](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/Decision.ts), [ai/DecisionModel](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/DecisionModel.ts).

Upstream witness: [ai/DecisionModel.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/ai/DecisionModel.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Submit two named decisions in one provider call. Preserve keys and usage in the returned answers; an empty decision list must fail construction.

## effna-ai-embedding

**Batch embedding inputs and validate vector count.**

4.1.4 operation boundary: [ai/EmbeddingModel](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/EmbeddingModel.ts).

Upstream witness: [ai/EmbeddingModel.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/ai/EmbeddingModel.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Batch two inputs and return just one vector; require InvalidOutputError rather than silently misaligning results. Empty input must bypass the provider.

## effna-ai-tokens

**Count or truncate prompts using the selected model tokenizer.**

4.1.4 operation boundary: [ai/Tokenizer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/Tokenizer.ts).

Upstream witness: [ai/Tokenizer.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/ai/Tokenizer.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Encode a prompt whose text length differs from its token count; base the truncation budget on tokens, not character length.

## effna-ai-credentials

**Exchange and cache workload tokens across concurrent model requests.**

4.1.4 operation boundary: [ai/WorkloadIdentity](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/WorkloadIdentity.ts).

Upstream witness: [ai/WorkloadIdentity.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/ai/WorkloadIdentity.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Gate an exchange while two requests wait. Only one identity token is exchanged; an interrupted waiter cannot cancel the shared refresh. Expire the cached token and require a fresh exchange.

## effna-ai-mcp

**Discover and invoke tools through a negotiated MCP session.**

4.1.4 operation boundary: [ai/McpClient](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/McpClient.ts), [ai/McpClientError](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/McpClientError.ts), [ai/McpProtocol](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/McpProtocol.ts), [ai/McpSchema](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/McpSchema.ts), [ai/McpServer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/McpServer.ts), [ai/McpTest](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/McpTest.ts).

Upstream witness: [ai/McpClient.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/ai/McpClient.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** List a registered tool, call it with valid input, and compare unknown-tool and malformed-parameter responses; complete the session without a leaked request waiter.

## effna-ai-ui

**Translate model progress into ordered AG-UI events.**

4.1.4 operation boundary: [ai/AgUi](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/AgUi.ts), [ai/AgUiSchema](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/AgUiSchema.ts), [ai/AgUiServer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/AgUiServer.ts).

Upstream witness: [ai/AgUi.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/ai/AgUi.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Stream a partial response then finish it: correlate start, deltas and end to one message, with no extra synthetic complete message.

## effna-ai-mcp-registry

**Register MCP resources, prompts and skills with request-specific visibility.**

4.1.4 operation boundary: [ai/McpServer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/McpServer.ts), [ai/McpSchema](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/McpSchema.ts).

Upstream witness: [ai/McpServer/Visibility.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/ai/McpServer/Visibility.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** List resources from two clients with different visibility contexts; a hidden entry is unavailable to the unauthorized caller even by direct name. A visible entry remains callable.

## effna-ai-mcp-version

**Negotiate capabilities and adapt the protocol version at session setup.**

4.1.4 operation boundary: [ai/McpProtocol](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/McpProtocol.ts), [ai/McpSchema](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/McpSchema.ts), [ai/McpServer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/McpServer.ts).

Upstream witness: [ai/McpServer/ProtocolAdapters.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/ai/McpServer/ProtocolAdapters.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Connect two clients advertising different supported versions. Inspect initialization and the operations offered to each; do not use one client’s negotiated capabilities for the other.
