#!/bin/sh
set -eu

: "${ZHAKRAM_CHECKOUT:?Point to the prepared zhakram checkout}"
: "${ZENA_FORK_CHECKOUT:?Point to the prepared Zena compiler fork checkout}"
zhakram_root=$(cd "$ZHAKRAM_CHECKOUT" && pwd)
fork_root=$(cd "$ZENA_FORK_CHECKOUT" && pwd)
here=$(CDPATH='' cd "$(dirname "$0")" && pwd)
test "$(git -C "$zhakram_root" rev-parse HEAD)" = 5e90e7d211b7b482c40a4e5e34f926c3cfc57af3
test "$(git -C "$fork_root" rev-parse HEAD)" = 92ab26cedddf71f8cdf2b96412e9964436d55aa8
zhakram="$zhakram_root/node_modules/.bin/zhakram"
export JCO="$zhakram_root/node_modules/.bin/jco"
export ZENA_CLI="$fork_root/packages/cli/lib/cli.js"
if [ ! -x "$zhakram" ] || [ ! -x "$JCO" ] || [ ! -r "$ZENA_CLI" ]; then
  echo 'Prepared toolchain missing: need the zhakram/jco bins and built fork CLI.' >&2
  exit 2
fi

scratch=$(mktemp -d "${TMPDIR:-$HOME/.cache/opencode/tmp}/effna-component.XXXXXX")
printf 'Scratch: %s\n' "$scratch"
cp -R "$here"/. "$scratch/"
ln -s "$here/../../packages/effna/src" "$scratch/packages/effna"
ln -s "$zhakram_root/node_modules" "$scratch/node_modules"
cd "$scratch"

build() { "$zhakram" build "$1" --world effna:qualification/probe@0.1.0 --wit wit -o "$2"; }
build guest-control.zena control.component.wasm
"$zhakram" transpile control.component.wasm -o control-out
actual=$("$zhakram" run control-out --call run)
test "$actual" = 42
printf 'Package-importing positive control: %s\n' "$actual"

if build guest-effna.zena effna.component.wasm > effna-build.log 2>&1; then
  echo 'Effna now builds; the recorded blocker no longer holds. Try the guest runtime next.' >&2
  exit 1
fi
grep -m 1 'packages/effna/effect.zena:.*Expected .let. or .var. after .export.. Got Function' effna-build.log || {
  cat effna-build.log >&2
  exit 1
}
echo 'Known blocker reproduced: public Effna source fails to parse before componentization.'
