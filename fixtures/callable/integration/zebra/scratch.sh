# Sourced by the two local checks; they set `here` to this directory.
root=$(cd "$here/../.." && pwd)
zena=$(command -v "${ZENA:-zena}")
zena=$(cd "$(dirname "$zena")" && pwd)/$(basename "$zena")
case $("$zena" --version) in
  'zena 0.0.2-preview.1 '*) ;;
  *) echo 'Expected Zena 0.0.2-preview.1' >&2; exit 2 ;;
esac
for tool in git tar python3 strace timeout; do
  command -v "$tool" >/dev/null
done

upstream=${ZENA_CHECKOUT:-$HOME/archive/elematic/zena}
pin=7e040feb3c2d78aa2479640be43fb4dfecd51946 # v0.0.2-preview.1
scratch_root=${TMPDIR:-$HOME/.cache/opencode/tmp}
mkdir -p "$scratch_root"
scratch=$(mktemp -d "$(cd "$scratch_root" && pwd)/effna-zebra.XXXXXX")
printf 'Scratch: %s\n' "$scratch"
git -C "$upstream" archive --output="$scratch/upstream.tar" "$pin" \
  packages/zebra packages/terminal packages/workflow

snapshot_zebra() {
  mkdir "$scratch/$1"
  tar -xf "$scratch/upstream.tar" -C "$scratch/$1"
}

enable_effna() {
  mkdir "$scratch/$1/packages/effna"
  cp -R "$root/packages/effna/src" "$root/packages/effna/zena-package.json" "$scratch/$1/packages/effna/"
  (cd "$scratch/$1" && git apply "$here/effna.patch")
}

build_check() (
  cd "$scratch/$1/packages/zebra"
  cp "$here/$2.zena" .
  timeout --kill-after=5s 120s "$zena" build --no-cache -o "$scratch/$1/$2.wasm" "$2.zena"
)

trace_check() (
  module=$1
  trace=$2
  calls=$3
  shift 3
  LC_ALL=C NO_COLOR=1 ZEBRA_CACHE=none timeout --kill-after=5s 60s \
    strace -f -s 1024 -e "trace=$calls" -o "$trace" \
    "$zena" run --allow-spawn --dir . "$module" "$@"
)
