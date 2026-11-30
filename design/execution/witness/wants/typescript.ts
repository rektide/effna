// Type-check with the Effect checkout from conformance/README.md. No I/O is needed.
import * as E from '../../../../conformance/.deps/effect/packages/effect/src/Effect.ts';
import * as C from '../../../../conformance/.deps/effect/packages/effect/src/Context.ts';

interface Reader { readonly reader: unique symbol }
interface Logger { readonly logger: unique symbol }
interface RecordData { rows: number }
const reader = C.Service<Reader, string>('reader');
const logger = C.Service<Logger, (message: string) => void>('logger');

type Same<T, U> = (<X>() => X extends T ? 1 : 2) extends (<X>() => X extends U ? 1 : 2) ? true : false;
type Expect<T extends true> = T;

function example(readFile: E.Effect<string, number, Reader>, parseAndLog: (s: string) => E.Effect<RecordData, string, Logger>) {
  const load = E.flatMap(readFile, parseAndLog);
  type Load = Expect<Same<typeof load, E.Effect<RecordData, number | string, Reader | Logger>>>;

  const report = E.match(load, {
    onFailure: error => typeof error === 'number' ? error.toFixed(0) : error.trim(),
    onSuccess: data => `rows: ${data.rows}`,
  });
  const local = E.provideService(report, reader, 'memory');
  type Local = Expect<Same<typeof local, E.Effect<string, never, Logger>>>;
  // @ts-expect-error Logger is still required.
  E.runSync(local);
  return E.runSync(E.provideService(local, logger, () => {}));
}
