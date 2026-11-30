#!/bin/sh
# Try the signature against real interpreter nodes without changing the package.
set -eu
root=$(cd "$(dirname "$0")/../../../.." && pwd)
mkdir -p "$root/.test-agent"
dir=$(mktemp -d "$root/.test-agent/flatmap-XXXXXX")
trap 'rm -rf "$dir"' EXIT
cp -R "$root/packages/effna/src" "$dir/src"
cd "$dir"
cat >> src/internal/kernel.zena <<'EOF'

export function bind<A,B,E,I extends anyref,J extends anyref>(p: Effect<A,E,I>, f: (a:A) => Effect<B,E,J>): Effect<B,E,I | J> {
  return new Effect<B,E,I | J>.[create](new Bind(p.[raw](), (v:anyref): Node => f(unpack<A>(v)).[raw]()));
}
EOF
for mode in distinct missing same never; do
  case $mode in
    distinct|missing) next=Logger; body='service(logger)';;
    same) next=Reader; body='succeed<i32,never,Reader>(42)';;
    never) next=never; body='succeed<i32,never,never>(42)';;
  esac
  context="make(reader,'text')"
  if [ "$mode" = distinct ]; then context="add<Reader,Logger,i32>($context,logger,42)"; fi
  cat > "$mode.zena" <<EOF
import {bind, Effect, runSyncAttempt, SyncExit, service, succeed} from './src/internal/kernel.zena';
import {Service, add, make} from './src/context.zena';
import {Success} from './src/exit.zena';
final class Reader {}
final class Logger {}
let reader = new Service<Reader,String>('reader');
let logger = new Service<Logger,i32>('logger');
function next(text: String): Effect<i32,never,$next> { return $body; }
export function main(): void {
  let load = bind(service(reader), next);
  let result = runSyncAttempt(load, $context);
  if (!(result is SyncExit<i32,never>) || !(result.exit is Success<i32>)) { throw new Error('unsuccessful read'); }
  console.log((result.exit as Success<i32>).value);
}
EOF
  status=0
  zena run --no-cache "$mode.zena" > log 2>&1 || status=$?
  case $mode in
    distinct) test "$status" = 0 && grep -qx 42 log || { cat log; exit 1; };;
    missing) test "$status" = 1 && grep -q "'Reader | Logger' does not satisfy constraint 'Reader'" log || { cat log; exit 1; };;
    *) test "$status" = 1 && grep -q 'zir unsupported: closure wrapper' log || { cat log; exit 1; };;
  esac
  echo "$mode: reproduced preview.1 result"
done
