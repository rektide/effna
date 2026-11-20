---
type: ArchitectureInventory
title: "Messaging platform abstraction"
description: "Chat adapters translate external events to normalized threads, interactions and messages. Routing and formatting preserve conversation identity; concrete vendor clients own transport and credentials."
resource: /design/port/atlas/strata/chat.md
status: draft
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e08bcc178ffedVnH9dAJj9hwEj", title: Pinned source audit and Beads decomposition }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md", title: Upstream guide at the audited revision }
---

# Messaging platform abstraction

`effna-chat` · [Atlas](../README.md)

Chat adapters translate external events to normalized threads, interactions and messages. Routing and formatting preserve conversation identity; concrete vendor clients own transport and credentials.

**Open Zena question:** How should adapter-specific capabilities be advertised without changing common handler behavior?

## effna-chat-dispatch

**Route normalized thread events and interactions through registered handlers.**

4.1.4 operation boundary: [chat/Chat](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/chat/Chat.ts), [chat/ChatAdapter](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/chat/ChatAdapter.ts), [chat/ChatError](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/chat/ChatError.ts), [chat/ChatEvent](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/chat/ChatEvent.ts), [chat/ChatHandler](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/chat/ChatHandler.ts), [chat/ChatInteraction](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/chat/ChatInteraction.ts), [chat/ChatThread](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/chat/ChatThread.ts), [chat/ChatTest](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/chat/ChatTest.ts).

Upstream witness: [chat/Chat.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/chat/Chat.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Deliver messages from two threads using a test adapter; replies retain their originating thread and a nonmatching event must not trigger the handler.

## effna-chat-render

**Represent rich message bodies and interactive content portably.**

4.1.4 operation boundary: [chat/ChatMarkdown](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/chat/ChatMarkdown.ts), [chat/ChatMessage](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/chat/ChatMessage.ts), [chat/ChatUi](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/chat/ChatUi.ts).

Upstream witness: [chat/ChatMarkdown.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/chat/ChatMarkdown.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Render a message containing inline code, literal formatting characters and a button; preserve the literal text and stable interaction identifier.
