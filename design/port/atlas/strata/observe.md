---
type: ArchitectureInventory
title: "Configuration, diagnostics and deterministic testing"
description: "Config reads typed settings via a replaceable provider; logging, spans and metrics observe execution without replacing its outcome. Test services substitute controlled time and I/O. Exporters convey observations, not application results."
resource: /design/port/atlas/strata/observe.md
status: draft
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e08bcc178ffedVnH9dAJj9hwEj", title: Pinned source audit and Beads decomposition }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md", title: Upstream guide at the audited revision }
---

# Configuration, diagnostics and deterministic testing

`effna-observe` · [Atlas](../README.md)

Config reads typed settings via a replaceable provider; logging, spans and metrics observe execution without replacing its outcome. Test services substitute controlled time and I/O. Exporters convey observations, not application results.

**Open Zena question:** Which diagnostic context crosses native async boundaries, and which test hooks must be installed per runner?

## effna-observe-config

**Resolve nested configuration, defaults, errors and secrets.**

4.1.4 operation boundary: [Config](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Config.ts), [ConfigProvider](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ConfigProvider.ts).

Upstream witness: [Config.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Config.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Supply a missing integer then a present malformed integer. A missing-data fallback must not turn malformed data into a valid setting; retain the path to the bad value.

## effna-observe-logs

**Filter and annotate structured log and error events using fiber-local context.**

4.1.4 operation boundary: [Logger](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Logger.ts), [LogLevel](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/LogLevel.ts), [Console](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Console.ts), [ErrorReporter](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ErrorReporter.ts).

Upstream witness: [Logger.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Logger.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Emit debug and warning events under a minimum warning level. Only warning is delivered with its annotations; annotations do not leak into a subsequent unrelated run.

## effna-observe-spans

**Nest spans across asynchronous calls and end them with the observed exit.**

4.1.4 operation boundary: [Tracer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Tracer.ts), [Effect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts).

Upstream witness: [Tracer.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Tracer.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Run a failing child inside a parent span; record parent id, error exit and one end event. A sibling outside withSpan cannot inherit the ended child as current span.

## effna-observe-metric

**Accumulate typed measurements by instrument and label set.**

4.1.4 operation boundary: [Metric](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Metric.ts).

Upstream witness: [Metric.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Metric.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Update the same counter under two label sets and take a snapshot; values are independent, while repeated updates of one series accumulate.

## effna-observe-export

**Serialize and flush observations to telemetry consumers.**

4.1.4 operation boundary: [observability/Otlp](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/Otlp.ts), [observability/OtlpExporter](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/OtlpExporter.ts), [observability/OtlpLogger](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/OtlpLogger.ts), [observability/OtlpMetrics](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/OtlpMetrics.ts), [observability/OtlpProxy](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/OtlpProxy.ts), [observability/OtlpResource](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/OtlpResource.ts), [observability/OtlpSerialization](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/OtlpSerialization.ts), [observability/OtlpTracer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/OtlpTracer.ts), [observability/PrometheusMetrics](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/PrometheusMetrics.ts).

Upstream witness: [Setting up tracing with Otlp modules](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md#L310) · [worked example](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/ai-docs/src/08_observability/20_otlp-tracing.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Emit a span with a resource attribute through an in-memory HTTP transport; close the exporter before its regular interval and verify a decodable final batch with the original IDs.

## effna-observe-devtools

**Exchange runtime observations over the devtools socket.**

4.1.4 operation boundary: [devtools/DevTools](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/devtools/DevTools.ts), [devtools/DevToolsClient](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/devtools/DevToolsClient.ts), [devtools/DevToolsSchema](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/devtools/DevToolsSchema.ts), [devtools/DevToolsServer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/devtools/DevToolsServer.ts).

Upstream witness: [devtools/DevToolsClient.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/devtools/DevToolsClient.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Connect a test peer, create and end a span; decode corresponding protocol events, preserving the span identity. Disconnect must release the session.

## effna-observe-test-services

**Provide controlled time, captured console output and schema test helpers.**

4.1.4 operation boundary: [testing/TestClock](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/testing/TestClock.ts), [testing/TestConsole](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/testing/TestConsole.ts), [testing/TestSchema](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/testing/TestSchema.ts).

Upstream witness: [TestClock.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/TestClock.test.ts).

Effna: Partial/adapted. Manual-clock deadlines and FIFO ties; not TestConsole or the upstream test-service environment. Evidence: [test/clock_test.zena](https://github.com/rektide/effna/blob/9db1d51a7e7be75519a1dbfa5af8950fd2392584/test/clock_test.zena).

**Acceptance:** Run a fiber sleeping a minute; before adjustment it is pending, after advancing a minute it completes without real delay. Restoring the layer restores the original clock.

## effna-observe-test-runner

**Run scoped tests with shared layer fixtures or live services.**

4.1.4 operation boundary: [Layer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Layer.ts), [testing/TestClock](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/testing/TestClock.ts).

Upstream witness: [Testing services with shared layers](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md#L315) · [worked example](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/ai-docs/src/09_testing/20_layer-tests.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Two tests using a shared layer see one acquisition; teardown after the suite releases once even on failure. The live test must not accidentally use the test clock.

## effna-observe-scrape

**Expose tagged metric series in Prometheus text format.**

4.1.4 operation boundary: [observability/PrometheusMetrics](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/PrometheusMetrics.ts).

Upstream witness: [observability/PrometheusMetrics.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/observability/PrometheusMetrics.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Record a counter under two distinct labels including a quote; scrape and parse the output, verifying escaped labels and independent samples.

## effna-observe-metric-export

**Maintain per-series checkpoints across delta metric exports.**

4.1.4 operation boundary: [observability/OtlpMetrics](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/OtlpMetrics.ts).

Upstream witness: [observability/OtlpMetrics.test.ts — retains delta checkpoints after a failed export](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/observability/OtlpMetrics.test.ts#L8).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Fail the transport for one batch, add more samples, then export successfully. Its delta must still include unacknowledged measurements; reverse completion order must not regress the checkpoint.

## effna-observe-log-export

**Encode log records with event time and propagated span context.**

4.1.4 operation boundary: [observability/OtlpLogger](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/OtlpLogger.ts).

Upstream witness: [observability/OtlpLogger.test.ts — keeps event time separate from observed time](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/observability/OtlpLogger.test.ts#L70).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Emit a log under nested spans at one time and batch it later. Check event time separately from observation time, and correlate it to the nearest propagating span.
