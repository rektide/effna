---
type: ArchitectureInventory
title: "Command definitions and interactive terminals"
description: "CLI describes parameter grammars, parses argv and dispatches subcommands; it also derives help and completion data. Terminal capabilities and stdio implement physical interaction."
resource: /design/port/atlas/strata/cli.md
status: draft
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e08bcc178ffedVnH9dAJj9hwEj", title: Pinned source audit and Beads decomposition }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md", title: Upstream guide at the audited revision }
---

# Command definitions and interactive terminals

`effna-cli` · [Atlas](../README.md)

CLI describes parameter grammars, parses argv and dispatches subcommands; it also derives help and completion data. Terminal capabilities and stdio implement physical interaction.

**Open Zena question:** How should noninteractive sessions report or skip prompts without blocking?

## effna-cli-parse

**Parse typed arguments and flags and dispatch the chosen command.**

4.1.4 operation boundary: [cli/Argument](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/Argument.ts), [cli/Flag](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/Flag.ts), [cli/GlobalFlag](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/GlobalFlag.ts), [cli/Param](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/Param.ts), [cli/Primitive](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/Primitive.ts), [cli/CliConfig](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/CliConfig.ts), [cli/CliError](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/CliError.ts), [cli/CommandSpec](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/CommandSpec.ts), [cli/Command](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/Command.ts).

Upstream witness: [cli/Command.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/cli/Command.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Run a subcommand with an inherited global flag then repeat with a malformed required value. The handler runs exactly once in the first invocation and never in the second.

## effna-cli-help

**Derive help and completions from the effective command tree.**

4.1.4 operation boundary: [cli/HelpDoc](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/HelpDoc.ts), [cli/Completions](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/Completions.ts), [cli/CliOutput](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/CliOutput.ts).

Upstream witness: [cli/Help.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/cli/Help.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Request help and completion for a nested command; show its flags and inherited globals, not another branch's options, without running the handler.

## effna-cli-prompt

**Run interactive prompt state transitions against terminal capabilities.**

4.1.4 operation boundary: [cli/Prompt](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/Prompt.ts), [cli/TerminalCapabilities](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/TerminalCapabilities.ts).

Upstream witness: [cli/Prompt.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/cli/Prompt.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Feed a selection movement and confirmation to a test terminal; obtain the selected value. Cancellation restores terminal state without accepting the default.
