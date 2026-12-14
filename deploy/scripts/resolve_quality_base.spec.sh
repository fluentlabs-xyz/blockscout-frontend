#!/usr/bin/env bash
set -euo pipefail

script_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
test_dir="$(mktemp -d)"
trap 'rm -rf "$test_dir"' EXIT

cat > "$test_dir/git" <<'MOCK'
#!/usr/bin/env bash
printf '%s\n' "$*" >> "$QUALITY_TEST_FETCH_LOG"
MOCK
chmod +x "$test_dir/git"

assert_base() {
    local head_ref="$1" base_ref="$2" ref_name="$3" expected="$4"
    local result
    : > "$test_dir/env"
    : > "$test_dir/fetch"
    result="$(PATH="$test_dir:$PATH" GITHUB_HEAD_REF="$head_ref" GITHUB_BASE_REF="$base_ref" \
        GITHUB_REF_NAME="$ref_name" GITHUB_ENV="$test_dir/env" QUALITY_TEST_FETCH_LOG="$test_dir/fetch" \
        bash "$script_dir/resolve_quality_base.sh")"
    [[ "$result" == "$expected" ]]
    [[ "$(cat "$test_dir/env")" == "QUALITY_BASE_REF=$expected" ]]
    if [[ "$expected" == origin/main ]]; then
        [[ ! -s "$test_dir/fetch" ]]
    else
        [[ "$(cat "$test_dir/fetch")" == \
            "fetch --no-tags https://github.com/blockscout/frontend.git refs/tags/$expected:refs/tags/$expected" ]]
    fi
}

assert_base '' '' v2.12.1-patched v2.12.1
assert_base feat/example v2.12.1-patched 42/merge v2.12.1
assert_base feat/example main 42/merge origin/main
assert_base v2.12.1-patched main 42/merge v2.12.1
assert_base v2.12.1-patched v2.13.0-patched 42/merge v2.13.0
printf 'Quality comparison base: 5 cases passed.\n'
