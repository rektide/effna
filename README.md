---
type: Experiment
title: effna
description: A luffect-style typed retry over Zena's native operations.
resource: /README.md
status: exploratory
generated:
  by: model:openai/gpt-6.2-astra
  at: 2026-11-19
sources:
  - resource: opencode://ses_e0d605ce5ffejkrk9Bh5BN4qZ0
    title: Compared the two runtimes and ran the typed retry example
  - resource: https://github.com/rektide/luffect/blob/2a44841d0ddc4f6652b87e529ed56b337aca382d/README.md
    title: Expected failures, interruption, and service substitution in Lua
  - resource: https://github.com/elematic/zena/blob/285e71e6e509845634035d55fd5daa2ca3a64524/packages/stdlib/zena/task.zena
    title: Zena's deferred Op, retry policy, and timeout race
---

# effna

How much of [luffect](https://github.com/rektide/luffect) can you express using ordinary [Zena](https://zena-lang.dev/)? The first experiment is a lookup that reports `busy` once and succeeds on retry.

[The example](examples/retry.zena) uses `Op<Result<A, E>>`: a function you can call to start a fresh attempt, returning a future whose value is either a success or an expected error. The distinction matters for retry. Zena's `zena:task` retry catches exceptions; to it, a returned `(false, 'busy')` is an ordinary completed value. Our `retryOnce` inspects that value instead. It installs no exception or cancellation handler.

Run with Zena `0.0.2-preview.1`:

```console
$ zena run examples/retry.zena
built: 0 attempts
found 42 after 2 attempts
```

**Next experiment:** pass the lookup a clock service, then cancel it during a retry delay. A test clock would let us check two luffect properties together: the caller controls time, and interruption prevents the next attempt. That gives us a concrete way to decide whether an explicit service argument is enough before designing a Context API.
